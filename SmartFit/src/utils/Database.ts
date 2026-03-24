import AsyncStorage from '@react-native-async-storage/async-storage';
import { WeeklyPlan } from './TrainingLogic';

export type WorkoutLog = {
    id: string;
    exerciseType: string;
    reps: number;
    date: string; // ISO format
    timestamp: number;
};

export type User = {
    id: string;
    email: string;
    password?: string;
    name?: string;
};

const STORAGE_KEY_PREFIX = '@smartfit_workouts_';
const PLAN_STORAGE_KEY_PREFIX = '@smartfit_ai_plan_';
const USERS_KEY = '@smartfit_users';
const SESSION_KEY = '@smartfit_current_user';

export const Database = {
    // Session & User Management
    getCurrentUser: async (): Promise<User | null> => {
        try {
            const data = await AsyncStorage.getItem(SESSION_KEY);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error("Failed to fetch current user:", error);
            return null;
        }
    },

    setCurrentUser: async (user: User | null): Promise<void> => {
        try {
            if (user) {
                await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user));
            } else {
                await AsyncStorage.removeItem(SESSION_KEY);
            }
        } catch (error) {
            console.error("Failed to set current user:", error);
        }
    },

    getUsers: async (): Promise<User[]> => {
        try {
            const data = await AsyncStorage.getItem(USERS_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error("Failed to fetch users:", error);
            return [];
        }
    },

    saveUser: async (user: User): Promise<void> => {
        try {
            const users = await Database.getUsers();
            const index = users.findIndex(u => u.email === user.email);
            if (index >= 0) {
                users[index] = user;
            } else {
                users.push(user);
            }
            await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
        } catch (error) {
            console.error("Failed to save user:", error);
        }
    },

    validateUser: async (email: string, password: string): Promise<User | null> => {
        const users = await Database.getUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        return user || null;
    },

    // Save a new workout
    saveWorkout: async (exerciseType: string, reps: number): Promise<boolean> => {
        try {
            const user = await Database.getCurrentUser();
            if (!user) return false;

            const newLog: WorkoutLog = {
                id: Date.now().toString(),
                exerciseType,
                reps,
                date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
                timestamp: Date.now(),
            };

            const existingLogs = await Database.getWorkouts();
            existingLogs.unshift(newLog); // Add to beginning

            await AsyncStorage.setItem(`${STORAGE_KEY_PREFIX}${user.id}`, JSON.stringify(existingLogs));
            return true;
        } catch (error) {
            console.error("Failed to save workout:", error);
            return false;
        }
    },

    // Retrieve all workouts
    getWorkouts: async (): Promise<WorkoutLog[]> => {
        try {
            const user = await Database.getCurrentUser();
            if (!user) return [];

            const data = await AsyncStorage.getItem(`${STORAGE_KEY_PREFIX}${user.id}`);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error("Failed to fetch workouts:", error);
            return [];
        }
    },

    // Get unique dates for calendar streak markings
    getStreakDates: async (): Promise<{ [date: string]: any }> => {
        const uid = (await Database.getCurrentUser())?.id;
        if (!uid) return {};

        const logs = await Database.getWorkouts();
        const markedDates: { [date: string]: any } = {};

        logs.forEach(log => {
            // If the date isn't marked yet, mark it as completed
            if (!markedDates[log.date]) {
                markedDates[log.date] = {
                    selected: true,
                    selectedColor: '#00D1FF',
                    marked: true,
                    dotColor: '#00D1FF'
                };
            }
        });

        return markedDates;
    },

    // Save personalized weekly plan
    savePersonalizedPlan: async (plan: WeeklyPlan): Promise<boolean> => {
        try {
            const user = await Database.getCurrentUser();
            if (!user) return false;

            await AsyncStorage.setItem(`${PLAN_STORAGE_KEY_PREFIX}${user.id}`, JSON.stringify(plan));
            return true;
        } catch (error) {
            console.error("Failed to save plan:", error);
            return false;
        }
    },

    // Retrieve personalized weekly plan
    getPersonalizedPlan: async (): Promise<WeeklyPlan | null> => {
        try {
            const user = await Database.getCurrentUser();
            if (!user) return null;

            const data = await AsyncStorage.getItem(`${PLAN_STORAGE_KEY_PREFIX}${user.id}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error("Failed to fetch plan:", error);
            return null;
        }
    },

    // Save progress for a specific routine day
    saveRoutineDayProgress: async (dayName: string, completedExerciseIndices: number[]): Promise<boolean> => {
        try {
            const user = await Database.getCurrentUser();
            if (!user) return false;

            const PROGRESS_KEY = `@smartfit_routine_progress_${dayName}_${user.id}`;
            await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(completedExerciseIndices));
            return true;
        } catch (error) {
            console.error(`Failed to save routine progress for ${dayName}:`, error);
            return false;
        }
    },

    // Retrieve progress for a specific routine day
    getRoutineDayProgress: async (dayName: string): Promise<number[]> => {
        try {
            const user = await Database.getCurrentUser();
            if (!user) return [];

            const PROGRESS_KEY = `@smartfit_routine_progress_${dayName}_${user.id}`;
            const data = await AsyncStorage.getItem(PROGRESS_KEY);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error(`Failed to fetch routine progress for ${dayName}:`, error);
            return [];
        }
    },
 
     // Retrieve detailed progress for a specific routine day (including sets)
     getDetailedDayProgress: async (dayName: string): Promise<{ completedIndices: number[], setProgress: { [idx: number]: number } }> => {
         try {
             const user = await Database.getCurrentUser();
             if (!user) return { completedIndices: [], setProgress: {} };
 
             const COMPLETED_KEY = `@smartfit_routine_progress_${dayName}_${user.id}`;
             const SETS_KEY = `@smartfit_routine_sets_${dayName}_${user.id}`;
             
             const completedData = await AsyncStorage.getItem(COMPLETED_KEY);
             const setsData = await AsyncStorage.getItem(SETS_KEY);
             
             return {
                 completedIndices: completedData ? JSON.parse(completedData) : [],
                 setProgress: setsData ? JSON.parse(setsData) : {}
             };
         } catch (error) {
             console.error(`Failed to fetch detailed progress for ${dayName}:`, error);
             return { completedIndices: [], setProgress: {} };
         }
     },
 
     // Update individual set progress and automatically mark as complete if all sets finished
     updateExerciseSetProgress: async (dayName: string, exerciseIndex: number, setsDone: number, totalSets: number): Promise<boolean> => {
         try {
             const user = await Database.getCurrentUser();
             if (!user) return false;
 
             const COMPLETED_KEY = `@smartfit_routine_progress_${dayName}_${user.id}`;
             const SETS_KEY = `@smartfit_routine_sets_${dayName}_${user.id}`;
 
             // 1. Update set progress
             const { setProgress } = await Database.getDetailedDayProgress(dayName);
             setProgress[exerciseIndex] = setsDone;
             await AsyncStorage.setItem(SETS_KEY, JSON.stringify(setProgress));
 
             // 2. If finished all sets, mark as fully completed
             if (setsDone >= totalSets) {
                 const { completedIndices } = await Database.getDetailedDayProgress(dayName);
                 if (!completedIndices.includes(exerciseIndex)) {
                     completedIndices.push(exerciseIndex);
                     await AsyncStorage.setItem(COMPLETED_KEY, JSON.stringify(completedIndices));
                 }
             }
             return true;
         } catch (error) {
             console.error(`Failed to update set progress for ${dayName}:`, error);
             return false;
         }
     },
 
     // Mark an exercise as completed in the current weekly plan
     markExerciseAsCompletedInPlan: async (exerciseType: string): Promise<boolean> => {
         try {
             const user = await Database.getCurrentUser();
             if (!user) return false;
 
             const plan = await Database.getPersonalizedPlan();
             if (!plan) return false;
 
             // Find the first day that is not fully completed
             for (const day of plan.days) {
                 if (day.type === 'Rest') continue;
 
                 const { completedIndices, setProgress } = await Database.getDetailedDayProgress(day.dayName);
                 if (completedIndices.length < day.exercises.length) {
                     // This is the active day. Check if the exercise matches.
                     const matchIndex = day.exercises.findIndex(ex => 
                         ex.name.toLowerCase().replace(/[^a-z]/g, '') === exerciseType.toLowerCase().replace(/[^a-z]/g, '')
                     );
 
                     if (matchIndex !== -1 && !completedIndices.includes(matchIndex)) {
                         const currentSets = setProgress[matchIndex] || 0;
                         const targetSets = parseInt(day.exercises[matchIndex].sets) || 1;
                         await Database.updateExerciseSetProgress(day.dayName, matchIndex, currentSets + 1, targetSets);
                         return true;
                     }
                     // If it's the active day but exercise doesn't match, we stop searching
                     break;
                 }
             }
             return false;
         } catch (error) {
             console.error("Failed to mark exercise as completed in plan:", error);
             return false;
         }
     },
 
     // Clear all history for current user
    clearHistory: async (): Promise<void> => {
        try {
            const user = await Database.getCurrentUser();
            if (!user) return;

            await AsyncStorage.removeItem(`${STORAGE_KEY_PREFIX}${user.id}`);
        } catch (error) {
            console.error("Failed to clear history:", error);
        }
    }
};
