import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Screens
import LoginScreen from '../screens/auth/LoginScreen';
import HomeScreen from '../screens/main/HomeScreen';
import WorkoutCategoryScreen from '../screens/workout/WorkoutCategoryScreen';
import WorkoutConfigScreen from '../screens/workout/WorkoutConfigScreen';
import ActiveWorkoutScreen from '../screens/workout/ActiveWorkoutScreen';
import WorkoutSummaryScreen from '../screens/workout/WorkoutSummaryScreen';
import AICoachScreen from '../screens/coach/AICoachScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import IntakeScreen from '../screens/training/IntakeScreen';
import PersonalizedPlanScreen from '../screens/training/PersonalizedPlanScreen';
import RoutineWorkoutScreen from '../screens/workout/RoutineWorkoutScreen';
import ExerciseLibraryScreen from '../screens/main/ExerciseLibraryScreen';

export type RootStackParamList = {
    Login: undefined;
    MainApp: undefined;
    WorkoutCategory: undefined;
    WorkoutConfig: { category: string };
    AICoach: undefined;
    Profile: undefined;
    ActiveWorkout: { exerciseType: string };
    WorkoutSummary: { reps: number; exerciseType: string };
    Intake: undefined;
    PersonalizedPlan: { userIntake: any };
    RoutineWorkout: { dayPlan: any; uncompletedIndices?: number[]; dayName: string };
    ExerciseLibrary: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="Login"
                screenOptions={{
                    headerShown: false,
                    cardStyle: { backgroundColor: '#050510' }
                }}
            >
                <Stack.Screen name="Login" component={LoginScreen} />
                <Stack.Screen name="MainApp" component={HomeScreen} />
                <Stack.Screen name="WorkoutCategory" component={WorkoutCategoryScreen} />
                <Stack.Screen name="WorkoutConfig" component={WorkoutConfigScreen} />
                <Stack.Screen name="ActiveWorkout" component={ActiveWorkoutScreen} />
                <Stack.Screen name="WorkoutSummary" component={WorkoutSummaryScreen} />
                <Stack.Screen name="AICoach" component={AICoachScreen} />
                <Stack.Screen name="Profile" component={ProfileScreen} />
                <Stack.Screen name="Intake" component={IntakeScreen} />
                <Stack.Screen name="PersonalizedPlan" component={PersonalizedPlanScreen} />
                <Stack.Screen name="RoutineWorkout" component={RoutineWorkoutScreen} />
                <Stack.Screen name="ExerciseLibrary" component={ExerciseLibraryScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};
