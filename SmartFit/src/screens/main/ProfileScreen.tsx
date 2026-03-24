import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    ImageBackground,
    LayoutAnimation,
    Platform,
    UIManager
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import { Database, WorkoutLog, User } from '../../utils/Database';
import { WeeklyPlan } from '../../utils/TrainingLogic';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Alert } from 'react-native';

type ProfileNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Profile'>;

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ProfileScreen = () => {
    const navigation = useNavigation<ProfileNavigationProp>();
    const isFocused = useIsFocused(); // Re-fetch when screen is focused

    const [activeTab, setActiveTab] = useState<'History' | 'Plan'>('History');
    const [markedDates, setMarkedDates] = useState<{ [date: string]: any }>({});
    const [recentLogs, setRecentLogs] = useState<WorkoutLog[]>([]);
    const [savedPlan, setSavedPlan] = useState<WeeklyPlan | null>(null);
    const [dailyProgress, setDailyProgress] = useState<{ [dayName: string]: { completed: number[], sets: { [idx: number]: number } } }>({});
    const [nextRoutineDetails, setNextRoutineDetails] = useState<{ day: any, uncompleted: number[] } | null>(null);
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const loadData = async () => {
            if (isFocused) {
                // Load User Data
                const currentUser = await Database.getCurrentUser();
                setUser(currentUser);

                // Load History Data
                const dates = await Database.getStreakDates();
                setMarkedDates(dates);
                
                const allLogs = await Database.getWorkouts();
                setRecentLogs(allLogs.slice(0, 5)); // Show 5 most recent for history

                // Load AI Plan Data
                const plan = await Database.getPersonalizedPlan();
                setSavedPlan(plan);

                if (plan) {
                    // Load progress for each day
                    const progress: { [dayName: string]: { completed: number[], sets: { [idx: number]: number } } } = {};
                    let foundNext = false;

                    for (const day of plan.days) {
                        const detail = await Database.getDetailedDayProgress(day.dayName);
                        progress[day.dayName] = { completed: detail.completedIndices, sets: detail.setProgress };

                        if (!foundNext && day.type === 'Workout' && detail.completedIndices.length < day.exercises.length) {
                            const uncompleted = day.exercises.map((_: any, i: number) => i).filter((i: number) => !detail.completedIndices.includes(i));
                            setNextRoutineDetails({ day, uncompleted });
                            foundNext = true;
                        }
                    }
                    setDailyProgress(progress);
                    if (!foundNext) setNextRoutineDetails(null);
                }
            }
        };
        loadData();
    }, [isFocused]);

    const handleTabSwitch = (tab: 'History' | 'Plan') => {
        // LayoutAnimation causes overlay bugs with the Calendar component on Android
        if (Platform.OS === 'ios') {
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        }
        setActiveTab(tab);
    };

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to log out?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Logout", 
                    style: "destructive",
                    onPress: async () => {
                        await Database.setCurrentUser(null);
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    }
                }
            ]
        );
    };

    const renderHistoryTab = () => (
        <View>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Workout Streak</Text>
                <View style={styles.streakCount}>
                    <Text style={styles.streakEmoji}>🔥</Text>
                    <Text style={styles.streakText}>{Object.keys(markedDates).length} Days</Text>
                </View>
            </View>

            <View style={styles.glassCalendarContainer}>
                <Calendar
                    theme={{
                        backgroundColor: 'transparent',
                        calendarBackground: 'transparent',
                        textSectionTitleColor: '#A0A0C0',
                        selectedDayBackgroundColor: '#00D1FF',
                        selectedDayTextColor: '#050510',
                        todayTextColor: '#00D1FF',
                        dayTextColor: '#FFFFFF',
                        textDisabledColor: 'rgba(255, 255, 255, 0.2)',
                        monthTextColor: '#00D1FF',
                        arrowColor: '#00D1FF',
                        textMonthFontWeight: 'bold',
                        textDayHeaderFontWeight: '600',
                    }}
                    markedDates={markedDates}
                />
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Recent Activity</Text>
            
            {recentLogs.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No workouts recorded yet. Get started!</Text>
                </View>
            ) : (
                recentLogs.map((log, index) => (
                    <View key={log.id || index} style={styles.glassLogCard}>
                        <View style={styles.logIconContainer}>
                            <Text style={styles.logIcon}>⚡</Text>
                        </View>
                        <View style={styles.logTextContainer}>
                            <Text style={styles.logTitle}>{log.exerciseType.toUpperCase()}</Text>
                            <Text style={styles.logSubtitle}>{log.date}</Text>
                        </View>
                        <View style={styles.repsBadge}>
                            <Text style={styles.repsText}>{log.reps} REPS</Text>
                        </View>
                    </View>
                ))
            )}
        </View>
    );

    const renderPlanTab = () => {
        if (!savedPlan) {
            return (
                <View style={[styles.emptyContainer, { marginTop: 60 }]}>
                    <Text style={styles.emptyText}>You haven't created an AI Plan yet!</Text>
                    <TouchableOpacity 
                        style={styles.createPlanBtn}
                        onPress={() => navigation.navigate('Intake' as never)}
                    >
                        <Text style={styles.createPlanBtnText}>Create Plan</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        return (
            <View>
                {/* Full Routine Overview */}
                <View style={styles.routineHeaderCard}>
                    <Text style={styles.routineHeaderTitle}>Personalized Program</Text>
                    <View style={styles.tagRow}>
                        <View style={styles.tag}><Text style={styles.tagText}>{savedPlan.style}</Text></View>
                        <View style={styles.tag}><Text style={styles.tagText}>{savedPlan.split.replace('_', ' ').toUpperCase()}</Text></View>
                        <View style={styles.tag}><Text style={styles.tagText}>{savedPlan.difficulty}</Text></View>
                    </View>
                    <Text style={styles.aiExplanation}>{savedPlan.aiExplanation}</Text>
                </View>

                {/* Continue Next Session Button */}
                {nextRoutineDetails && (
                    <TouchableOpacity 
                        style={styles.startRoutineBtn} 
                        onPress={() => navigation.navigate('RoutineWorkout', {
                            dayPlan: nextRoutineDetails.day,
                            uncompletedIndices: nextRoutineDetails.uncompleted,
                            dayName: nextRoutineDetails.day.dayName
                        })}
                    >
                        <Text style={styles.startRoutineBtnText}>
                            {nextRoutineDetails.uncompleted.length < nextRoutineDetails.day.exercises.length 
                                ? `Resume ${nextRoutineDetails.day.dayName}` 
                                : `Start ${nextRoutineDetails.day.dayName}`}
                        </Text>
                    </TouchableOpacity>
                )}

                <Text style={styles.weeklyScheduleTitle}>Weekly Schedule</Text>

                {savedPlan.days.map((day, dayIdx) => {
                    const dayData = dailyProgress[day.dayName] || { completed: [], sets: {} };
                    const isFullyCompleted = day.type === 'Workout' && dayData.completed.length === day.exercises.length;
                    const isRestDay = day.type === 'Rest';

                    return (
                        <View key={dayIdx} style={[styles.dayCard, isRestDay && styles.restDayCard]}>
                            <View style={styles.dayHeader}>
                                <View>
                                    <Text style={styles.dayName}>{day.dayName}</Text>
                                    <Text style={styles.dayFocus}>{day.focus}</Text>
                                </View>
                                {isFullyCompleted && <Text style={styles.completedCheck}>✅</Text>}
                                {isRestDay && <Text style={styles.restIcon}>🧘</Text>}
                            </View>

                            {!isRestDay && day.exercises.map((ex, exIdx) => {
                                const setsDone = dayData.sets[exIdx] || 0;
                                const totalSets = parseInt(ex.sets) || 1;
                                const isDone = dayData.completed.includes(exIdx);
                                const progressPercent = Math.min(100, (setsDone / totalSets) * 100);
                                
                                return (
                                    <View key={exIdx} style={styles.exerciseRow}>
                                        <View style={[styles.statusDot, isDone && styles.statusDotDone, (!isDone && setsDone > 0) && styles.statusDotPartial]} />
                                        <View style={styles.exerciseInfo}>
                                            <Text style={[styles.exerciseName, isDone && styles.completedText]}>{ex.name}</Text>
                                            <Text style={styles.exerciseSub}>
                                                {setsDone} / {totalSets} Sets • {ex.reps} Reps
                                            </Text>
                                            <View style={styles.miniProgressBarBg}>
                                                <View style={[styles.miniProgressBarFill, { width: `${progressPercent}%`, backgroundColor: isDone ? '#00FF88' : '#00D1FF' }]} />
                                            </View>
                                        </View>
                                        {isDone && <Text style={styles.doneText}>DONE</Text>}
                                    </View>
                                );
                            })}
                        </View>
                    );
                })}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            <ImageBackground 
                source={require('../../assets/images/bg_profile.jpg')} 
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
            >
                <View style={styles.darkDimmer} />

                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Text style={styles.backButtonText}>←</Text>
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>Progress Tracker</Text>
                        <Text style={styles.headerUserEmail}>{user?.email}</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Text style={styles.logoutIcon}>🚪</Text>
                    </TouchableOpacity>
                </View>

                {/* Tabs */}
                <View style={styles.tabContainer}>
                    <TouchableOpacity 
                        style={[styles.tab, activeTab === 'History' && styles.activeTab]} 
                        onPress={() => handleTabSwitch('History')}
                    >
                        <Text style={[styles.tabText, activeTab === 'History' && styles.activeTabText]}>Activity History</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.tab, activeTab === 'Plan' && styles.activeTab]} 
                        onPress={() => handleTabSwitch('Plan')}
                    >
                        <Text style={[styles.tabText, activeTab === 'Plan' && styles.activeTabText]}>My Weekly Plan</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {activeTab === 'History' ? renderHistoryTab() : renderPlanTab()}
                </ScrollView>
            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050510' },
    darkDimmer: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5, 5, 20, 0.55)' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 60, paddingHorizontal: 24, paddingBottom: 10,
    },
    backButton: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255, 255, 255, 0.05)',
        justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    backButtonText: { color: '#FFFFFF', fontSize: 22, fontWeight: '300' },
    headerTitleContainer: {
        alignItems: 'center',
    },
    headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', letterSpacing: -0.5 },
    headerUserEmail: { color: '#00D1FF', fontSize: 12, fontWeight: '600', opacity: 0.8 },
    logoutButton: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255, 69, 58, 0.1)',
        justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255, 69, 58, 0.2)',
    },
    logoutIcon: { fontSize: 18 },
    
    tabContainer: {
        flexDirection: 'row',
        marginHorizontal: 24,
        marginBottom: 20,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 16,
        padding: 4,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 14,
    },
    activeTab: {
        backgroundColor: 'rgba(0, 209, 255, 0.15)',
    },
    tabText: {
        color: '#A0A0C0',
        fontWeight: 'bold',
        fontSize: 14,
    },
    activeTabText: {
        color: '#00D1FF',
    },

    scrollContent: { padding: 24, paddingTop: 10, paddingBottom: 60 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    sectionTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', letterSpacing: -0.5 },
    streakCount: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 107, 0, 0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255, 107, 0, 0.3)' },
    streakEmoji: { fontSize: 16, marginRight: 6 },
    streakText: { color: '#FF6B00', fontWeight: 'bold', fontSize: 14 },
    glassCalendarContainer: { backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 28, padding: 12, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', marginBottom: 32, overflow: 'hidden' },
    emptyContainer: { padding: 40, alignItems: 'center', justifyContent: 'center' },
    emptyText: { color: '#A0A0C0', fontSize: 14, textAlign: 'center' },
    
    glassLogCard: { flexDirection: 'row', backgroundColor: 'rgba(255, 255, 255, 0.07)', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', alignItems: 'center', marginBottom: 16 },
    logIconContainer: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(0, 209, 255, 0.15)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
    logIcon: { fontSize: 22 },
    logTextContainer: { flex: 1 },
    logTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    logSubtitle: { color: '#A0A0C0', fontSize: 12, fontWeight: '500' },
    repsBadge: { backgroundColor: '#00D1FF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, elevation: 10, shadowColor: '#00D1FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10 },
    repsText: { color: '#050510', fontSize: 13, fontWeight: '900' },

    createPlanBtn: { backgroundColor: '#00D1FF', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, marginTop: 24 },
    createPlanBtnText: { color: '#000', fontWeight: 'bold', fontSize: 16 },

    routineHeaderCard: {
        backgroundColor: 'rgba(0, 209, 255, 0.05)',
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(0, 209, 255, 0.2)',
        marginBottom: 24,
    },
    routineHeaderTitle: { color: '#00D1FF', fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
    tagRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
    tag: { 
        backgroundColor: 'rgba(255, 255, 255, 0.08)', 
        paddingHorizontal: 10, paddingVertical: 4, 
        borderRadius: 8, marginRight: 8, marginBottom: 8,
        borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    tagText: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold', letterSpacing: 0.5 },
    aiExplanation: { color: '#A0A0C0', fontSize: 13, lineHeight: 20, fontStyle: 'italic' },

    weeklyScheduleTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginBottom: 20, marginTop: 10 },
    
    dayCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        marginBottom: 16,
    },
    restDayCard: { opacity: 0.6, borderColor: 'transparent', backgroundColor: 'rgba(255, 255, 255, 0.02)' },
    dayHeader: { 
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.05)'
    },
    dayName: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold' },
    dayFocus: { color: '#00D1FF', fontSize: 13, fontWeight: '600', marginTop: 2 },
    completedCheck: { fontSize: 18 },
    restIcon: { fontSize: 18 },

    exerciseRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255, 255, 255, 0.2)', marginRight: 12 },
    statusDotDone: { backgroundColor: '#00FF88' },
    statusDotPartial: { backgroundColor: '#FFD100' },
    exerciseInfo: { flex: 1 },
    exerciseName: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
    completedText: { color: '#A0A0C0', textDecorationLine: 'line-through' },
    exerciseSub: { color: '#666', fontSize: 12, marginTop: 2, marginBottom: 6 },
    miniProgressBarBg: { height: 4, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderRadius: 2, overflow: 'hidden', width: '80%' },
    miniProgressBarFill: { height: '100%', borderRadius: 2 },
    doneText: { color: '#00FF88', fontSize: 10, fontWeight: 'bold' },

    planTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
    planSubtitle: { color: '#00D1FF', fontSize: 14, fontWeight: '600', marginBottom: 24 },
    
    startRoutineBtn: { backgroundColor: '#00D1FF', paddingVertical: 18, borderRadius: 20, alignItems: 'center', marginBottom: 30 },
    startRoutineBtnText: { color: '#000', fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },
    allDoneBadge: { backgroundColor: 'rgba(0, 255, 136, 0.2)', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: '#00FF88' },
    allDoneBadgeText: { color: '#00FF88', fontSize: 16, fontWeight: 'bold' },
});

export default ProfileScreen;
