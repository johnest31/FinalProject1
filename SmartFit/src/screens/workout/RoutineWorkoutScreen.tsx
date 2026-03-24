import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import NativeCamera from '../../components/NativeCamera';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Database } from '../../utils/Database';

type RoutineWorkoutProp = NativeStackNavigationProp<RootStackParamList, 'RoutineWorkout'>;

const GUIDE_IMAGES: { [key: string]: any } = {
    squats: require('../../assets/images/guide_squats.png'),
    pushups: require('../../assets/images/guide_pushups.png'),
    situps: require('../../assets/images/guide_situps.png'),
    pullups: require('../../assets/images/guide_pullups.png'),
    bicepcurls: require('../../assets/images/guide_bicepcurls.png'),
    benchpress: require('../../assets/images/guide_benchpress.png'),
    tricepextension: require('../../assets/images/guide_tricepextension.png'),
    shoulderpress: require('../../assets/images/guide_shoulderpress.png'),
    deadlifts: require('../../assets/images/guide_deadlifts.png'),
    lunges: require('../../assets/images/guide_lunges.png'),
    rows: require('../../assets/images/guide_rows.png'),
    plank: require('../../assets/images/guide_plank.jpg'),
    cobrastretch: require('../../assets/images/guide_cobrastretch.jpg'),
    downwarddog: require('../../assets/images/guide_downwarddog.jpg'),
};

const mapPlanToCameraType = (planName: string) => {
    let raw = planName.toLowerCase().replace(/[^a-z]/g, '');
    if (raw === 'tricepextensions') return 'tricepextension';
    return raw;
};

const RoutineWorkoutScreen = () => {
    const route = useRoute<any>();
    const navigation = useNavigation<RoutineWorkoutProp>();
    
    // Day plan info
    const { dayPlan, uncompletedIndices, dayName } = route.params;
    
    // The exercises we actually need to do (filters out already completed ones)
    const [exerciseList, setExerciseList] = useState<any[]>([]);
    
    // Current Progress
    const [currentExerciseIdx, setCurrentExerciseIdx] = useState(0);
    const [currentSetIdx, setCurrentSetIdx] = useState(1);
    
    // We update this continuously
    const [reps, setReps] = useState(0);
    
    // Which exercises are actually done successfully in this session
    const [completedIndices, setCompletedIndices] = useState<number[]>([]);

    // Phases: 'intro' (show exercise overview) -> 'get_ready' (camera launch) -> 'active' (tracking) -> 'rest' (between sets) -> 'done'
    const [phase, setPhase] = useState<'intro' | 'get_ready' | 'active' | 'rest' | 'done'>('intro');
    const [timer, setTimer] = useState(0);
    
    // Keep exact reference of target reps
    const [targetReps, setTargetReps] = useState(0);
    
    useEffect(() => {
        if (!dayPlan || !dayPlan.exercises) {
            setPhase('done');
            return;
        }
        
        // If uncompletedIndices passed, we filter the dayPlan to ONLY those indices
        // But for easier tracking, we'll keep the full array and just map over the uncompleted indices
        let indicesToDo = uncompletedIndices;
        if (!indicesToDo || indicesToDo.length === 0) {
            indicesToDo = dayPlan.exercises.map((_: any, idx: number) => idx);
        }
        setExerciseList(indicesToDo);
        
        if (indicesToDo.length === 0) {
            setPhase('done');
        }
    }, [dayPlan, uncompletedIndices]);

    // Handle Timers for get_ready / rest
    useEffect(() => {
        if (phase === 'get_ready' || phase === 'rest') {
            if (timer > 0) {
                const t = setTimeout(() => setTimer(timer - 1), 1000);
                return () => clearTimeout(t);
            } else {
                if (phase === 'get_ready') {
                    setPhase('active');
                    // Reset reps when entering active
                    setReps(0);
                }
                // If rest reaches 0, we just wait for user to click "Start Next Set" or we can auto-start
            }
        }
    }, [phase, timer]);

    const activeExerciseIndex = exerciseList[currentExerciseIdx];
    const activeExercise = dayPlan?.exercises?.[activeExerciseIndex];
    
    useEffect(() => {
        const fetchSets = async () => {
            if (activeExercise) {
                setTargetReps(parseInt(activeExercise.reps) || 0);
                const { setProgress } = await Database.getDetailedDayProgress(dayName);
                setCurrentSetIdx((setProgress[activeExerciseIndex] || 0) + 1);
            }
        };
        fetchSets();
    }, [activeExercise, activeExerciseIndex, dayName]);

    // Triggered by NativeCamera every time a rep completes
    const handleRepCompleted = useCallback((newRepCount: number) => {
        if (phase === 'active') {
            setReps(newRepCount);
            if (newRepCount >= targetReps && targetReps > 0) {
                handleSetCompleted();
            }
        }
    }, [phase, targetReps]);

    const handleSetCompleted = async () => {
        if (!activeExercise) return;
        
        // Save the set to database for history
        const camType = mapPlanToCameraType(activeExercise.name);
        await Database.saveWorkout(camType, targetReps);
        
        const totalSets = parseInt(activeExercise.sets) || 1;
        // Update the granular plan progress
        await Database.updateExerciseSetProgress(dayName, activeExerciseIndex, currentSetIdx, totalSets);
        
        if (currentSetIdx < totalSets) {
            // More sets to do!
            setCurrentSetIdx(prev => prev + 1);
            setPhase('rest');
            setTimer(parseInt(activeExercise.rest) || 60); // Rest timer
        } else {
            // Exercise fully completed
            setCompletedIndices(prev => [...prev, activeExerciseIndex]);
            moveToNextExercise();
        }
    };

    const moveToNextExercise = () => {
        if (currentExerciseIdx + 1 < exerciseList.length) {
            setCurrentExerciseIdx(currentExerciseIdx + 1);
            setCurrentSetIdx(1);
            setReps(0);
            setPhase('intro');
        } else {
            // Entire routine (or uncompleted parts) finished!
            finishRoutine();
        }
    };

    const skipExercise = () => {
        Alert.alert(
            "Skip Exercise?",
            "This exercise will not be marked as complete. You can finish it later.",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Skip", 
                    style: "destructive", 
                    onPress: () => {
                        moveToNextExercise();
                    }
                }
            ]
        );
    };

    const finishRoutine = async () => {
        // Save the progress
        // We need to merge newly completed indices with previously completed ones
        const previouslyCompleted = await Database.getRoutineDayProgress(dayName);
        const newlyMerged = Array.from(new Set([...previouslyCompleted, ...completedIndices]));
        
        await Database.saveRoutineDayProgress(dayName, newlyMerged);
        
        setPhase('done');
    };

    const resumeNextSet = () => {
        setPhase('get_ready');
        setTimer(5);
    };

    const abortRoutine = () => {
        Alert.alert(
            "End Session?",
            "Your progress so far will be saved.",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "End Now", 
                    style: "destructive", 
                    onPress: async () => {
                        const previouslyCompleted = await Database.getRoutineDayProgress(dayName);
                        const newlyMerged = Array.from(new Set([...previouslyCompleted, ...completedIndices]));
                        await Database.saveRoutineDayProgress(dayName, newlyMerged);
                        navigation.goBack();
                    }
                }
            ]
        );
    };

    if (phase === 'done') {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={styles.doneTitle}>ROUTINE COMPLETE</Text>
                <Text style={styles.doneSub}>Great job today! Progress has been saved.</Text>
                <TouchableOpacity style={styles.btn} onPress={() => navigation.goBack()}>
                    <Text style={styles.btnText}>Return to Profile</Text>
                </TouchableOpacity>
            </View>
        );
    }

    if (!activeExercise) return null;

    const camType = mapPlanToCameraType(activeExercise.name);
    const totalSets = parseInt(activeExercise.sets) || 1;
    const isTimeBased = ['plank', 'cobrastretch', 'downwarddog'].includes(camType);

    return (
        <View style={styles.container}>
            {/* Camera Component: We use a key to force it to remount and reset perfectly when exercise or set changes */}
            {(phase === 'active' || phase === 'get_ready') && (
                <NativeCamera
                    key={`${camType}-${currentSetIdx}-${currentExerciseIdx}`}
                    exerciseType={camType}
                    onRep={handleRepCompleted}
                />
            )}

            {/* Overlays */}
            {phase === 'intro' && (
                <View style={[StyleSheet.absoluteFill, styles.overlay]}>
                    <Image source={GUIDE_IMAGES[camType]} style={styles.guideBg} resizeMode="cover" />
                    <View style={styles.dimmer}>
                        <Text style={styles.phaseTitle}>GET READY</Text>
                        <Text style={styles.exerciseNameBig}>{activeExercise.name.toUpperCase()}</Text>
                        <Text style={styles.exerciseParams}>{activeExercise.sets} Sets × {activeExercise.reps} {isTimeBased ? 'SEC' : 'REPS'}</Text>
                        
                        <TouchableOpacity style={styles.btnStartNext} onPress={() => {
                            setPhase('get_ready');
                            setTimer(5);
                        }}>
                            <Text style={styles.btnStartNextText}>Start Exercise</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={[styles.btnSkip, { marginTop: 24 }]} onPress={skipExercise}>
                            <Text style={styles.btnSkipText}>Skip This Exercise</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {phase === 'get_ready' && (
                <View style={[StyleSheet.absoluteFill, styles.overlay]}>
                    <View style={styles.dimmerReady}>
                        <Image source={GUIDE_IMAGES[camType]} style={styles.guideThumbSmall} />
                        <Text style={styles.phaseTitle}>GET IN POSITION</Text>
                        <Text style={styles.exerciseNameBig}>SET {currentSetIdx} OF {totalSets}</Text>
                        <Text style={styles.timerHuge}>{timer}</Text>
                    </View>
                </View>
            )}

            {phase === 'rest' && (
                <View style={[StyleSheet.absoluteFill, styles.overlay]}>
                    <View style={styles.dimmerRest}>
                        <Text style={styles.phaseTitle}>REST</Text>
                        <Text style={styles.restSub}>Prepare for Set {currentSetIdx + 1}</Text>
                        <Text style={styles.timerHuge}>{timer > 0 ? timer : 'GO'}</Text>
                        
                        <TouchableOpacity style={styles.btnStartNext} onPress={resumeNextSet}>
                            <Text style={styles.btnStartNextText}>Start Next Set Early</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {phase === 'active' && (
                <>
                <View style={styles.hudTop}>
                    <TouchableOpacity style={styles.btnAbort} onPress={abortRoutine}>
                        <Text style={styles.btnAbortText}>✕</Text>
                    </TouchableOpacity>
                    <View style={styles.hudBadge}>
                        <Text style={styles.hudBadgeText}>SET {currentSetIdx}/{totalSets}</Text>
                    </View>
                    <TouchableOpacity style={styles.btnSkipSmall} onPress={skipExercise}>
                        <Text style={styles.btnSkipSmallText}>SKIP</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.hudBottom}>
                    <View style={styles.statsCard}>
                         <Text style={styles.exCardName}>{activeExercise.name.toUpperCase()}</Text>
                         <Text style={styles.repCount}>{reps} <Text style={styles.repTarget}>/ {targetReps} {isTimeBased ? 'SEC' : 'REPS'}</Text></Text>
                    </View>
                </View>
                </>
            )}

        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    overlay: { zIndex: 10, justifyContent: 'center', alignItems: 'center' },
    guideBg: { position: 'absolute', width: '100%', height: '100%' },
    dimmer: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5, 5, 16, 0.9)', justifyContent: 'center', alignItems: 'center' },
    dimmerReady: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5, 5, 16, 0.7)', justifyContent: 'center', alignItems: 'center' },
    dimmerRest: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0, 50, 20, 0.85)', justifyContent: 'center', alignItems: 'center' },
    
    phaseTitle: { color: '#00D1FF', fontSize: 18, fontWeight: 'bold', letterSpacing: 4, marginBottom: 16 },
    exerciseNameBig: { color: '#FFF', fontSize: 36, fontWeight: '900', textAlign: 'center', paddingHorizontal: 20 },
    exerciseParams: { color: '#A0A0C0', fontSize: 20, fontWeight: '600', marginTop: 12, marginBottom: 40 },
    timerLarge: { color: '#00D1FF', fontSize: 64, fontWeight: '900', marginTop: 30 },
    timerHuge: { color: '#FFF', fontSize: 100, fontWeight: '900', marginTop: 10 },
    restSub: { color: '#FFF', fontSize: 20, marginBottom: 10 },
    
    guideThumbSmall: {
        width: 140,
        height: 140,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#00D1FF',
        marginBottom: 20,
    },
    
    btnStartNext: { backgroundColor: '#00D1FF', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 20, marginTop: 40 },
    btnStartNextText: { color: '#000', fontSize: 18, fontWeight: 'bold' },
    btnSkip: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#FF4444', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 16 },
    btnSkipText: { color: '#FF4444', fontSize: 16, fontWeight: 'bold' },
    
    // HUD Active
    hudTop: { position: 'absolute', top: 60, left: 24, right: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 },
    btnAbort: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#FF4444' },
    btnAbortText: { color: '#FF4444', fontSize: 20 },
    hudBadge: { backgroundColor: 'rgba(0, 209, 255, 0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: '#00D1FF' },
    hudBadgeText: { color: '#00D1FF', fontWeight: 'bold', fontSize: 14 },
    btnSkipSmall: { backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#A0A0C0' },
    btnSkipSmallText: { color: '#FFF', fontSize: 12, fontWeight: 'bold' },

    hudBottom: { position: 'absolute', bottom: 40, left: 24, right: 24, zIndex: 10 },
    statsCard: { backgroundColor: 'rgba(16, 16, 48, 0.85)', borderRadius: 24, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(0, 209, 255, 0.3)' },
    exCardName: { color: '#00D1FF', fontSize: 16, fontWeight: 'bold', letterSpacing: 2, marginBottom: 8 },
    repCount: { color: '#FFF', fontSize: 84, fontWeight: '900', lineHeight: 90 },
    repTarget: { color: '#A0A0C0', fontSize: 42, fontWeight: '600' },

    // Done
    doneTitle: { color: '#00FF88', fontSize: 32, fontWeight: '900', marginBottom: 12 },
    doneSub: { color: '#FFF', fontSize: 16, marginBottom: 30 },
    btn: { backgroundColor: '#00D1FF', paddingHorizontal: 32, paddingVertical: 16, borderRadius: 20 },
    btnText: { color: '#000', fontSize: 18, fontWeight: 'bold' }
});

export default RoutineWorkoutScreen;
