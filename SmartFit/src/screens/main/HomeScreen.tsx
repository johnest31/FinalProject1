import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    ImageBackground,
} from 'react-native';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Database } from '../../utils/Database';

type RootStackParamList = {
    Login: undefined;
    MainApp: undefined;
    WorkoutCategory: undefined;
    WorkoutConfig: { category: string };
    AICoach: undefined;
    Profile: undefined;
    Intake: undefined;
    ExerciseLibrary: undefined;
};

type HomeScreenProp = NativeStackNavigationProp<RootStackParamList, 'MainApp'>;

const HomeScreen = () => {
    const navigation = useNavigation<HomeScreenProp>();
    const isFocused = useIsFocused();
    const [dailyGoal, setDailyGoal] = useState({ completed: 0, total: 5, active: false });

    useEffect(() => {
        const loadProgress = async () => {
            if (isFocused) {
                const plan = await Database.getPersonalizedPlan();
                if (plan) {
                    let activeDay = null;
                    for (const day of plan.days) {
                        if (day.type === 'Workout') {
                            const { completedIndices } = await Database.getDetailedDayProgress(day.dayName);
                            if (completedIndices.length < day.exercises.length) {
                                activeDay = { day, completed: completedIndices.length };
                                break;
                            }
                        }
                    }
                    if (activeDay) {
                        setDailyGoal({ 
                            completed: activeDay.completed, 
                            total: activeDay.day.exercises.length,
                            active: true 
                        });
                    } else {
                        // All days complete or rest day
                        setDailyGoal({ completed: 1, total: 1, active: true });
                    }
                }
            }
        };
        loadProgress();
    }, [isFocused]);

    const percent = dailyGoal.active && dailyGoal.total > 0 
        ? Math.round((dailyGoal.completed / dailyGoal.total) * 100) 
        : 0;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <ImageBackground 
                source={require('../../assets/images/bg_home.jpg')} 
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
            >
                {/* Fixed Overlay for dark readability */}
                <View style={styles.darkDimmer} />

                <ScrollView contentContainerStyle={styles.scrollContent}>

                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.greeting}>Ready to train?</Text>
                            <Text style={styles.title}>Welcome back</Text>
                        </View>
                        <TouchableOpacity 
                            style={styles.profileAvatar}
                            onPress={() => navigation.navigate('Profile')}
                        >
                            <Text style={styles.avatarText}>SF</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Weekly Progress - Glassmorphism Card */}
                    <View style={styles.glassCard}>
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardTitle}>Daily Goal</Text>
                            <Text style={styles.percentText}>{percent}%</Text>
                        </View>
                        <View style={styles.progressBarBg}>
                            <View style={[styles.progressBarFill, { width: `${percent}%` }]} />
                        </View>
                        <Text style={styles.progressText}>
                            {dailyGoal.active ? `${dailyGoal.completed} / ${dailyGoal.total} Workouts completed` : 'Create a plan to track daily goals'}
                        </Text>
                    </View>

                    {/* AI Personalized Plan CTA */}
                    <TouchableOpacity
                        style={styles.ctaCard}
                        onPress={() => navigation.navigate('Intake')}
                    >
                        <View style={styles.ctaTextContainer}>
                            <Text style={styles.ctaTitle}>Create AI Plan</Text>
                            <Text style={styles.ctaSubtitle}>
                                Get a 100% personalized workout routine based on your goals.
                            </Text>
                        </View>
                        <View style={styles.ctaIconContainer}>
                            <Text style={styles.ctaIcon}>🤖</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Quick Actions */}
                    <Text style={styles.sectionTitle}>Start Workout</Text>

                    <TouchableOpacity
                        style={styles.actionCard}
                        onPress={() => navigation.navigate('WorkoutCategory')}
                    >
                        <View style={styles.actionIconContainer}>
                            <Text style={styles.actionIcon}>⚡</Text>
                        </View>
                        <View style={styles.actionTextContainer}>
                            <Text style={styles.actionTitle}>AI Workout Tracker</Text>
                            <Text style={styles.actionSubtitle}>
                                Real-time pose assessment & rep counting
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, { marginTop: 16 }]}
                        onPress={() => navigation.navigate('AICoach')}
                    >
                        <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(255, 215, 0, 0.15)' }]}>
                            <Text style={styles.actionIcon}>💬</Text>
                        </View>
                        <View style={styles.actionTextContainer}>
                            <Text style={styles.actionTitle}>Talk to AI Coach</Text>
                            <Text style={styles.actionSubtitle}>
                                Get personalized workout recommendations
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, { marginTop: 16 }]}
                        onPress={() => navigation.navigate('ExerciseLibrary')}
                    >
                        <View style={[styles.actionIconContainer, { backgroundColor: 'rgba(0, 255, 127, 0.15)' }]}>
                            <Text style={styles.actionIcon}>📖</Text>
                        </View>
                        <View style={styles.actionTextContainer}>
                            <Text style={styles.actionTitle}>Learn Proper Form</Text>
                            <Text style={styles.actionSubtitle}>
                                Exercise Wiki with visual posture guides
                            </Text>
                        </View>
                    </TouchableOpacity>

                </ScrollView>
            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050510',
    },
    darkDimmer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(5, 5, 16, 0.6)', // Creates a sophisticated look over the image
    },
    scrollContent: {
        padding: 24,
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 40,
    },
    greeting: {
        color: '#A0A0C0',
        fontSize: 16,
        marginBottom: 4,
        letterSpacing: 0.5,
    },
    title: {
        color: '#FFFFFF',
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    profileAvatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: 'rgba(16, 16, 48, 0.8)',
        borderWidth: 1.5,
        borderColor: 'rgba(0, 209, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    avatarText: {
        color: '#00D1FF',
        fontWeight: 'bold',
        fontSize: 18,
    },
    glassCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.07)',
        borderRadius: 28,
        padding: 24,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        marginBottom: 40,
        overflow: 'hidden',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    cardTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    percentText: {
        color: '#00D1FF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    progressBarBg: {
        height: 10,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 5,
        overflow: 'hidden',
        marginBottom: 12,
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: '#00D1FF',
        borderRadius: 5,
    },
    progressText: {
        color: '#A0A0C0',
        fontSize: 14,
        fontWeight: '500',
    },
    sectionTitle: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
        letterSpacing: -0.5,
    },
    actionCard: {
        flexDirection: 'row',
        backgroundColor: 'rgba(16, 16, 48, 0.7)',
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.08)',
        alignItems: 'center',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
    },
    actionIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: 'rgba(0, 209, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    actionIcon: {
        fontSize: 26,
    },
    actionTextContainer: {
        flex: 1,
    },
    actionTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    actionSubtitle: {
        color: '#A0A0C0',
        fontSize: 13,
        lineHeight: 18,
    },
    ctaCard: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0, 209, 255, 0.1)',
        borderRadius: 24,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(0, 209, 255, 0.3)',
        alignItems: 'center',
        marginBottom: 30,
        elevation: 8,
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
    },
    ctaTextContainer: {
        flex: 1,
        marginRight: 16,
    },
    ctaTitle: {
        color: '#00D1FF',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    ctaSubtitle: {
        color: '#FFFFFF',
        opacity: 0.8,
        fontSize: 13,
        lineHeight: 18,
    },
    ctaIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: 'rgba(0, 209, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    ctaIcon: {
        fontSize: 24,
    },
});

export default HomeScreen;
