import React, { useState, useEffect } from 'react';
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
    UIManager,
    Image,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { generateWorkout, WeeklyPlan, WorkoutDay } from '../../utils/TrainingLogic';
import { Database } from '../../utils/Database';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

type PersonalizedPlanNavigationProp = NativeStackNavigationProp<RootStackParamList, 'PersonalizedPlan'>;
type PersonalizedPlanRouteProp = RouteProp<RootStackParamList, 'PersonalizedPlan'>;

const EXERCISE_IMAGES: { [key: string]: any } = {
    'push-ups': require('../../assets/images/guide_pushups.png'),
    'pull-ups': require('../../assets/images/guide_pullups.png'),
    'rows': require('../../assets/images/guide_rows.png'),
    'squats': require('../../assets/images/guide_squats.png'),
    'lunges': require('../../assets/images/guide_lunges.png'),
    'sit-ups': require('../../assets/images/guide_situps.png'),
    'bench press': require('../../assets/images/guide_benchpress.png'),
    'shoulder press': require('../../assets/images/guide_shoulderpress.png'),
    'tricep extensions': require('../../assets/images/guide_tricepextension.png'),
    'bicep curls': require('../../assets/images/guide_bicepcurls.png'),
    'deadlifts': require('../../assets/images/guide_deadlifts.png'),
    'plank': require('../../assets/images/guide_plank.jpg'),
    'cobra stretch': require('../../assets/images/guide_cobrastretch.jpg'),
    'downward dog': require('../../assets/images/guide_downwarddog.jpg'),
};

const getExerciseImage = (name: string) => {
    return EXERCISE_IMAGES[name.toLowerCase()] || null;
};

const ExpandableDayCard = ({ day }: { day: WorkoutDay }) => {
    const [expanded, setExpanded] = useState(false);

    const toggleExpand = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setExpanded(!expanded);
    };

    if (day.type === 'Rest') {
        return (
            <View style={[styles.dayCard, styles.restCard]}>
                <Text style={styles.dayName}>{day.dayName}</Text>
                <Text style={styles.restText}>Recovery & Mobility</Text>
            </View>
        );
    }

    return (
        <TouchableOpacity style={styles.dayCard} onPress={toggleExpand} activeOpacity={0.8}>
            <View style={styles.dayHeader}>
                <View>
                    <Text style={styles.dayName}>{day.dayName}</Text>
                    <Text style={styles.dayFocus}>{day.focus} • {day.duration} min</Text>
                </View>
                <Text style={styles.expandIcon}>{expanded ? '−' : '+'}</Text>
            </View>

            {expanded && (
                <View style={styles.exerciseList}>
                    {day.exercises.map((ex, index) => {
                        const image = getExerciseImage(ex.name);
                        return (
                            <View key={index} style={styles.exerciseItem}>
                                {image && (
                                    <View style={styles.guideThumbContainer}>
                                        <Image source={image} style={styles.guideThumb} />
                                    </View>
                                )}
                                <View style={styles.exerciseInfoContainer}>
                                    <Text style={styles.exerciseName}>{ex.name}</Text>
                                    <Text style={styles.exerciseDetails}>
                                        Rest: {ex.rest}
                                    </Text>
                                </View>
                                <View style={styles.repBadge}>
                                    <Text style={styles.repText}>{ex.sets} × {ex.reps}</Text>
                                </View>
                            </View>
                        );
                    })}
                </View>
            )}
        </TouchableOpacity>
    );
};

const PersonalizedPlanScreen = () => {
    const navigation = useNavigation<PersonalizedPlanNavigationProp>();
    const route = useRoute<PersonalizedPlanRouteProp>();
    
    const { userIntake } = route.params || {};
    const [plan, setPlan] = useState<WeeklyPlan | null>(null);

    useEffect(() => {
        if (!userIntake) return;
        // Generate plan on mount
        const generated = generateWorkout(userIntake);
        setPlan(generated);
    }, [userIntake]);

    if (!plan) return null;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <ImageBackground 
                source={require('../../assets/images/bg_profile.jpg')} 
                style={StyleSheet.absoluteFill}
                resizeMode="cover"
            >
                <View style={styles.darkDimmer} />

                <ScrollView contentContainerStyle={styles.scroll}>
                    {/* Header */}
                    <Text style={styles.title}>Your AI Training Plan</Text>
                    
                    {/* Tags */}
                    <View style={styles.tagsContainer}>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>{plan.style}</Text>
                        </View>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>{plan.difficulty}</Text>
                        </View>
                        <View style={styles.tag}>
                            <Text style={styles.tagText}>{plan.split.replace('_', ' ').toUpperCase()}</Text>
                        </View>
                    </View>

                    {/* AI Explanation Card */}
                    <View style={styles.aiCard}>
                        <View style={styles.aiHeader}>
                            <Text style={styles.aiIcon}>🤖</Text>
                            <Text style={styles.aiTitle}>Why this plan?</Text>
                        </View>
                        <Text style={styles.aiText}>{plan.aiExplanation}</Text>
                    </View>

                    <Text style={styles.sectionTitle}>Weekly Schedule</Text>

                    {/* Days */}
                    {plan.days.map((day) => (
                        <ExpandableDayCard key={day.dayNumber} day={day} />
                    ))}

                    <TouchableOpacity 
                        style={styles.saveBtn} 
                        onPress={async () => {
                            const success = await Database.savePersonalizedPlan(plan);
                            if (success) {
                                navigation.navigate('MainApp');
                            }
                        }}
                    >
                        <Text style={styles.saveBtnText}>Save & Start Training</Text>
                    </TouchableOpacity>

                </ScrollView>
            </ImageBackground>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#050510' },
    darkDimmer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(5, 5, 16, 0.75)',
    },
    scroll: {
        padding: 24,
        paddingTop: 60,
        paddingBottom: 60,
    },
    title: {
        color: '#FFF',
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: -0.5,
        marginBottom: 16,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 24,
    },
    tag: {
        backgroundColor: 'rgba(0, 209, 255, 0.15)',
        borderWidth: 1,
        borderColor: 'rgba(0, 209, 255, 0.4)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
    },
    tagText: {
        color: '#00D1FF',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    aiCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.15)',
        marginBottom: 32,
    },
    aiHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    aiIcon: {
        fontSize: 22,
        marginRight: 8,
    },
    aiTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    aiText: {
        color: '#E0E0E0',
        fontSize: 15,
        lineHeight: 22,
    },
    sectionTitle: {
        color: '#FFF',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    dayCard: {
        backgroundColor: 'rgba(16, 16, 48, 0.8)',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        marginBottom: 12,
    },
    restCard: {
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderColor: 'transparent',
    },
    dayHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dayName: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    dayFocus: {
        color: '#00D1FF',
        fontSize: 14,
        fontWeight: '500',
    },
    restText: {
        color: '#666',
        fontSize: 14,
        fontStyle: 'italic',
    },
    expandIcon: {
        color: '#FFF',
        fontSize: 24,
        fontWeight: 'bold',
        opacity: 0.5,
    },
    exerciseList: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    exerciseItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    exerciseInfoContainer: {
        flex: 1,
    },
    exerciseName: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    exerciseDetails: {
        color: '#A0A0C0',
        fontSize: 13,
    },
    guideThumbContainer: {
        width: 60,
        height: 60,
        borderRadius: 12,
        overflow: 'hidden',
        marginRight: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    guideThumb: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    repBadge: {
        backgroundColor: 'rgba(0, 209, 255, 0.1)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(0, 209, 255, 0.3)',
    },
    repText: {
        color: '#00D1FF',
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    saveBtn: {
        backgroundColor: '#00D1FF',
        borderRadius: 16,
        padding: 18,
        alignItems: 'center',
        marginTop: 32,
        elevation: 6,
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
    },
    saveBtnText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default PersonalizedPlanScreen;
