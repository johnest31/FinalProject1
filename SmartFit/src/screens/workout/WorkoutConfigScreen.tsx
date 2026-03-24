import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
    Login: undefined;
    MainApp: undefined;
    WorkoutConfig: undefined;
    AICoach: undefined;
    ActiveWorkout: { exerciseType: string };
};

type WorkoutConfigProp = NativeStackNavigationProp<RootStackParamList, 'WorkoutConfig'>;

export const EXERCISE_TYPES = [
    { id: 'squats', category: 'bodyweight', title: 'Squats', icon: '🦵', desc: 'Lower body strength and mobility', focus: 'Legs / Glutes' },
    { id: 'pushups', category: 'bodyweight', title: 'Push-Ups', icon: '🤲', desc: 'Upper body and core stability', focus: 'Chest / Triceps' },
    { id: 'situps', category: 'bodyweight', title: 'Sit-Ups', icon: '🔥', desc: 'Core strength and endurance', focus: 'Abs' },
    { id: 'pullups', category: 'bodyweight', title: 'Pull-Ups', icon: '🧗‍♂️', desc: 'Back and bicep strength', focus: 'Back / Biceps' },
    
    { id: 'bicepcurls', category: 'weighted', title: 'Bicep Curls', icon: '💪', desc: 'Arm strength and muscle growth', focus: 'Biceps' },
    { id: 'benchpress', category: 'weighted', title: 'Bench Press', icon: '🏋️‍♂️', desc: 'Upper body power', focus: 'Chest / Triceps' },
    { id: 'tricepextension', category: 'weighted', title: 'Tricep Extension', icon: '⚡', desc: 'Isolate and build triceps', focus: 'Triceps' },
    { id: 'shoulderpress', category: 'weighted', title: 'Shoulder Press', icon: '🏋️‍♀️', desc: 'Shoulder strength and stability', focus: 'Shoulders' },
    { id: 'deadlifts', category: 'weighted', title: 'Deadlifts', icon: '🏗️', desc: 'Overall posterior chain', focus: 'Back / Legs' },
    { id: 'lunges', category: 'weighted', title: 'Lunges', icon: '🚶‍♂️', desc: 'Unilateral leg strength', focus: 'Legs' },
    { id: 'rows', category: 'weighted', title: 'Rows', icon: '🚣‍♂️', desc: 'Thick back construction', focus: 'Back' },
];

const WorkoutConfigScreen = () => {
    const navigation = useNavigation<WorkoutConfigProp>();
    const [selectedExercise, setSelectedExercise] = useState<string | null>(null);

    const route = useRoute<any>();
    const category = route.params?.category || 'bodyweight';

    const startWorkout = () => {
        if (selectedExercise) {
            navigation.navigate('ActiveWorkout', { exerciseType: selectedExercise });
        }
    };

    const filteredExercises = EXERCISE_TYPES.filter(ex => ex.category === category);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Text style={styles.backButtonText}>←</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>
                        {category === 'bodyweight' ? 'Calisthenics' : 'Weighted'} Exercises
                    </Text>
                    <View style={{ width: 40 }} />
                </View>

                {filteredExercises.map((ex) => {
                    const isSelected = selectedExercise === ex.id;
                    return (
                        <TouchableOpacity
                            key={ex.id}
                            style={[styles.card, isSelected && styles.cardSelected]}
                            onPress={() => setSelectedExercise(ex.id)}
                        >
                            <View style={[styles.iconContainer, isSelected && styles.iconContainerSelected]}>
                                <Text style={styles.icon}>{ex.icon}</Text>
                            </View>
                            <View style={styles.textContainer}>
                                <Text style={styles.cardTitle}>{ex.title}</Text>
                                <Text style={styles.cardDesc}>{ex.desc}</Text>
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>{ex.focus}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {/* Start Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.startButton, !selectedExercise && styles.startButtonDisabled]}
                    disabled={!selectedExercise}
                    onPress={startWorkout}
                >
                    <Text style={[styles.startButtonText, !selectedExercise && styles.startButtonTextDisabled]}>
                        Start Workout
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050510',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: 24,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#202050',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#101030',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#202050',
    },
    backButtonText: {
        color: '#00D1FF',
        fontSize: 20,
        lineHeight: 22,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    scrollContent: {
        padding: 24,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: '#101030',
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        borderWidth: 2,
        borderColor: '#202050',
    },
    cardSelected: {
        borderColor: '#00D1FF',
        backgroundColor: '#0A1A30',
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 16,
        backgroundColor: '#202050',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    iconContainerSelected: {
        backgroundColor: '#00D1FF20',
    },
    icon: {
        fontSize: 28,
    },
    textContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    cardTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    cardDesc: {
        color: '#A0A0C0',
        fontSize: 13,
        marginBottom: 10,
    },
    badge: {
        alignSelf: 'flex-start',
        backgroundColor: '#202050',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        color: '#00D1FF',
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    footer: {
        padding: 24,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: '#202050',
        backgroundColor: '#050510',
    },
    startButton: {
        backgroundColor: '#00D1FF',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 8,
    },
    startButtonDisabled: {
        backgroundColor: '#202050',
        shadowOpacity: 0,
        elevation: 0,
    },
    startButtonText: {
        color: '#050510',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    startButtonTextDisabled: {
        color: '#A0A0C0',
    },
});

export default WorkoutConfigScreen;
