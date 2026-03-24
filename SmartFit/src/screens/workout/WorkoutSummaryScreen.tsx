import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Database } from '../../utils/Database';

type RootStackParamList = {
    MainApp: undefined;
    WorkoutSummary: { reps: number; exerciseType: string };
};

type SummaryProp = NativeStackNavigationProp<RootStackParamList, 'WorkoutSummary'>;

const WorkoutSummaryScreen = () => {
    const route = useRoute<any>();
    const navigation = useNavigation<SummaryProp>();
    
    const [saved, setSaved] = useState(false);

    const { reps, exerciseType } = route.params || { reps: 0, exerciseType: 'unknown' };

    useEffect(() => {
        // Only save if there's actual workout data and we haven't saved yet
        if (reps > 0 && !saved) {
            Database.saveWorkout(exerciseType, reps).then(success => {
                if (success) {
                    console.log("Workout saved to DB!");
                    // Also try to update the weekly plan progress
                    Database.markExerciseAsCompletedInPlan(exerciseType);
                }
            });
            setSaved(true);
        }
    }, [reps, exerciseType, saved]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <View style={styles.content}>
                <Text style={styles.header}>WORKOUT COMPLETE</Text>

                <View style={styles.card}>
                    <Text style={styles.exerciseName}>{exerciseType.toUpperCase()}</Text>
                    <Text style={styles.reps}>{reps}</Text>
                    <Text style={styles.repsLabel}>TOTAL REPS</Text>
                </View>

                <Text style={styles.encouragement}>Great job! Consistency is key.</Text>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.reset({ index: 0, routes: [{ name: 'MainApp' }] })}
                >
                    <Text style={styles.homeButtonText}>Back to Dashboard</Text>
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
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    header: {
        color: '#00D1FF',
        fontSize: 20,
        fontWeight: 'bold',
        letterSpacing: 2,
        marginBottom: 40,
    },
    card: {
        backgroundColor: '#101030',
        borderRadius: 32,
        borderWidth: 2,
        borderColor: '#202050',
        padding: 40,
        alignItems: 'center',
        width: '100%',
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    exerciseName: {
        color: '#A0A0C0',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 2,
        marginBottom: 16,
    },
    reps: {
        color: '#FFFFFF',
        fontSize: 96,
        fontWeight: '900',
        lineHeight: 100,
    },
    repsLabel: {
        color: '#00D1FF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginTop: 8,
    },
    encouragement: {
        color: '#A0A0C0',
        fontSize: 16,
        marginTop: 40,
    },
    footer: {
        padding: 24,
        paddingBottom: 40,
    },
    homeButton: {
        backgroundColor: '#202050',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
    },
    homeButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default WorkoutSummaryScreen;
