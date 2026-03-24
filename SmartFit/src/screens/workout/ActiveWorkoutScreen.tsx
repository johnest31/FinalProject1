import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import NativeCamera from '../../components/NativeCamera';

type RootStackParamList = {
    WorkoutSummary: { reps: number; exerciseType: string };
    MainApp: undefined;
};

type ActiveWorkoutProp = NativeStackNavigationProp<RootStackParamList>;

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
};

const ActiveWorkoutScreen = () => {
    const route = useRoute<any>();
    const navigation = useNavigation<ActiveWorkoutProp>();
    const exerciseType = route.params?.exerciseType || 'squats';

    const [reps, setReps] = useState(0);

    // Flow states: preview (image only) -> instruction (image + text) -> countdown (camera + overlay) -> active
    const [phase, setPhase] = useState<'preview' | 'instruction' | 'countdown' | 'active' | 'absent'>('preview');
    const [counter, setCounter] = useState(4);
    
    // Timer refs for absence detection
    const absenceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const reentryTimerRef = useRef<NodeJS.Timeout | null>(null);
    const lastDetectionRef = useRef<boolean>(true);

    // Handle the sequential countdowns
    useEffect(() => {
        if (phase === 'preview') {
            if (counter > 0) {
                const timer = setTimeout(() => setCounter(counter - 1), 1000);
                return () => clearTimeout(timer);
            } else {
                setPhase('instruction');
                setCounter(4);
            }
        } else if (phase === 'instruction') {
            if (counter > 0) {
                const timer = setTimeout(() => setCounter(counter - 1), 1000);
                return () => clearTimeout(timer);
            } else {
                setPhase('countdown');
                setCounter(5);
            }
        } else if (phase === 'countdown') {
            if (counter > 0) {
                const timer = setTimeout(() => setCounter(counter - 1), 1000);
                return () => clearTimeout(timer);
            } else {
                setPhase('active');
            }
        }
    }, [phase, counter]);

    // Handle realtime body presence detection from NativeCamera
    const handleDetectionUpdate = useCallback((hasBody: boolean) => {
        if (phase === 'preview' || phase === 'instruction' || phase === 'countdown') return;

        // Body status just changed
        if (hasBody !== lastDetectionRef.current) {
            lastDetectionRef.current = hasBody;

            if (hasBody) {
                // Body returned!
                if (absenceTimerRef.current) {
                    clearTimeout(absenceTimerRef.current);
                    absenceTimerRef.current = null;
                }
                
                // If we were showing the absent guide, wait 3 seconds to clear it
                if (phase === 'absent' && !reentryTimerRef.current) {
                    reentryTimerRef.current = setTimeout(() => {
                        setPhase('active');
                        reentryTimerRef.current = null;
                    }, 3000);
                }
            } else {
                // Body lost!
                if (reentryTimerRef.current) {
                    clearTimeout(reentryTimerRef.current);
                    reentryTimerRef.current = null;
                }

                // If currently active, start 8 second timer to show absence guide
                if (phase === 'active' && !absenceTimerRef.current) {
                    absenceTimerRef.current = setTimeout(() => {
                        setPhase('absent');
                        absenceTimerRef.current = null;
                    }, 8000);
                }
            }
        }
    }, [phase]);

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            if (absenceTimerRef.current) clearTimeout(absenceTimerRef.current);
            if (reentryTimerRef.current) clearTimeout(reentryTimerRef.current);
        };
    }, []);

    const endWorkout = () => {
        navigation.replace('WorkoutSummary', { reps, exerciseType });
    };

    const showHUD = phase === 'active' || phase === 'countdown' || phase === 'absent';
    const showGuide = phase === 'preview' || phase === 'instruction' || phase === 'countdown' || phase === 'absent';

    return (
        <View style={styles.container}>
            {/* Underlying Camera via our custom integration */}
            {/* Only render camera during countdown/active/absent */}
            {(phase === 'countdown' || phase === 'active' || phase === 'absent') && (
                <NativeCamera
                    exerciseType={exerciseType}
                    onRep={(newRepCount) => {
                        if (phase === 'active') {
                            setReps(newRepCount);
                        }
                    }}
                    onDetectionUpdate={handleDetectionUpdate}
                />
            )}

            {/* Guides / Overlay */}
            {showGuide && (
                <View style={[StyleSheet.absoluteFill, styles.guideOverlay]}>
                    <Image 
                        source={GUIDE_IMAGES[exerciseType]} 
                        style={styles.guideImage} 
                        resizeMode="cover"
                    />
                    
                    {/* Only show text/dimmer if NOT in pure preview */}
                    {phase !== 'preview' && (
                        <View style={[
                            styles.overlayDimmer,
                            phase === 'instruction' && { backgroundColor: 'rgba(0, 0, 0, 0.4)' }
                        ]}>
                            {phase === 'instruction' ? (
                                <View style={styles.countdownContainer}>
                                    <Text style={styles.countdownTitle}>HOW TO POSITION</Text>
                                    <Text style={styles.countdownSub}>Observe the body and phone angle</Text>
                                    <Text style={styles.instructionCounter}>{counter}</Text>
                                </View>
                            ) : phase === 'countdown' ? (
                                <View style={styles.countdownContainer}>
                                    <Text style={styles.countdownTitle}>GET READY</Text>
                                    <Text style={styles.countdownText}>{counter}</Text>
                                </View>
                            ) : (
                                <View style={styles.countdownContainer}>
                                    <Text style={styles.countdownTitle}>CAMERA LOST YOU</Text>
                                    <Text style={styles.countdownSub}>Step back into frame...</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>
            )}

            {/* Floating HUD Overlay - Hidden during preview/instruction for clarity */}
            {showHUD && (
                <>
                <View style={styles.hudTop}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Text style={styles.backButtonText}>✕</Text>
                    </TouchableOpacity>
                    <View style={styles.timerBadge}>
                        <View style={[styles.dot, phase === 'absent' && { backgroundColor: '#FFB800' }]} />
                        <Text style={[styles.timerText, phase === 'absent' && { color: '#FFB800' }]}>
                            {phase === 'absent' ? 'TRACKING PAUSED' : 'ACTIVE RECORDING'}
                        </Text>
                    </View>
                </View>

                <View style={styles.hudBottom}>
                    <View style={styles.statsCard}>
                        <Text style={styles.exerciseName}>{exerciseType.toUpperCase()}</Text>
                        <Text style={styles.repCount}>{reps}</Text>
                        <Text style={styles.repLabel}>REPS</Text>
                    </View>
                    <TouchableOpacity style={styles.endButton} onPress={endWorkout}>
                        <Text style={styles.endButtonText}>END WORKOUT</Text>
                    </TouchableOpacity>
                </View>
                </>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    guideOverlay: {
        zIndex: 5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    guideImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    overlayDimmer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(5, 5, 16, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    countdownContainer: {
        alignItems: 'center',
        backgroundColor: 'rgba(16, 16, 48, 0.8)',
        padding: 40,
        borderRadius: 30,
        borderWidth: 2,
        borderColor: '#00D1FF',
    },
    countdownTitle: {
        color: '#00D1FF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 4,
        marginBottom: 20,
    },
    countdownSub: {
        color: '#FFFFFF',
        fontSize: 16,
    },
    instructionCounter: {
        color: '#00D1FF',
        fontSize: 48,
        fontWeight: '900',
        marginTop: 20,
    },
    countdownText: {
        color: '#FFFFFF',
        fontSize: 100,
        fontWeight: '900',
    },
    hudTop: {
        position: 'absolute',
        top: 60,
        left: 24,
        right: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(16, 16, 48, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(32, 32, 80, 0.8)',
    },
    backButtonText: {
        color: '#FFF',
        fontSize: 18,
    },
    timerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(16, 16, 48, 0.8)',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(32, 32, 80, 0.8)',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF4444',
        marginRight: 8,
    },
    timerText: {
        color: '#FF4444',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    hudBottom: {
        position: 'absolute',
        bottom: 40,
        left: 24,
        right: 24,
        zIndex: 10,
    },
    statsCard: {
        backgroundColor: 'rgba(16, 16, 48, 0.8)',
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(32, 32, 80, 0.8)',
        marginBottom: 20,
    },
    exerciseName: {
        color: '#00D1FF',
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: 2,
        marginBottom: 8,
    },
    repCount: {
        color: '#FFFFFF',
        fontSize: 84,
        fontWeight: '900',
        lineHeight: 90,
    },
    repLabel: {
        color: '#A0A0C0',
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    endButton: {
        backgroundColor: '#FF4444',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
    },
    endButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});

export default ActiveWorkoutScreen;
