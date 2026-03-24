import { UserIntake } from '../screens/training/IntakeScreen';

export interface ExerciseInfo {
    name: string;
    sets: string;
    reps: string;
    rest: string;
}

export interface WorkoutDay {
    dayNumber: number;
    dayName: string;
    type: 'Workout' | 'Rest';
    duration: number; // in minutes
    exercises: ExerciseInfo[];
    focus: string;
}

export interface WeeklyPlan {
    days: WorkoutDay[];
    split: string;
    style: string;
    difficulty: string;
    aiExplanation: string;
}

// Exercise dictionary restricted to only Vision-trackable movements
const EXERCISES = {
    push_bodyweight: ['Push-ups'],
    pull_bodyweight: ['Pull-ups', 'Rows'], // Inverted rows are tracked via the 'Rows' logic
    legs_bodyweight: ['Squats', 'Lunges'],
    core_bodyweight: ['Sit-ups'],
    
    push_dumbbells: ['Bench Press', 'Shoulder Press', 'Tricep Extensions', 'Push-ups'],
    pull_dumbbells: ['Rows', 'Bicep Curls', 'Pull-ups'],
    legs_dumbbells: ['Deadlifts', 'Squats', 'Lunges'],
    core_dumbbells: ['Sit-ups'],
    
    push_gym: ['Bench Press', 'Shoulder Press', 'Tricep Extensions'],
    pull_gym: ['Rows', 'Bicep Curls', 'Pull-ups'],
    legs_gym: ['Deadlifts', 'Squats', 'Lunges'],
    core_gym: ['Sit-ups'],
};

const FLEXIBILITY_MOVES = ['Plank', 'Cobra Stretch', 'Downward Dog'];

export const generateWorkout = (user: UserIntake): WeeklyPlan => {
    const { goal, experience, days, equipment, preference, time } = user;

    // Step 1: Decide Split based on Availability & Experience
    let split = 'full_body';
    if (days >= 5) {
        split = 'ppl'; // Push Pull Legs
    } else if (days === 4) {
        split = 'upper_lower';
    } else {
        split = 'full_body';
    }

    // Step 2: Determine Training Style
    let style: string = preference;
    if (goal === 'Build muscle' && preference !== 'Calisthenics') style = 'Gym / Bodybuilding';
    if (goal === 'Gain strength') style = 'Powerlifting';
    if (goal === 'Lose fat') style = 'Conditioning & High Intensity';

    return buildProgram(user, split, style);
};

const getExercisesForBodyPart = (bodyPart: 'push' | 'pull' | 'legs' | 'core', equipment: string, preference: string, count: number): string[] => {
    let pool: string[] = [];
    
    if (preference === 'Calisthenics' || equipment === 'None') {
        pool = EXERCISES[`${bodyPart}_bodyweight` as keyof typeof EXERCISES] || EXERCISES[`push_bodyweight`];
    } else if (equipment === 'Dumbbells') {
        pool = [...EXERCISES[`${bodyPart}_dumbbells` as keyof typeof EXERCISES], ...EXERCISES[`${bodyPart}_bodyweight` as keyof typeof EXERCISES]];
    } else {
        // Full Gym or Mixed
        pool = EXERCISES[`${bodyPart}_gym` as keyof typeof EXERCISES] || [];
        if (pool.length === 0) pool = EXERCISES[`${bodyPart}_bodyweight` as keyof typeof EXERCISES];
    }

    // Shuffle and pick
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
};

const buildProgram = (user: UserIntake, split: string, style: string): WeeklyPlan => {
    const weeklyDays: WorkoutDay[] = [];
    const totalDays = 7;
    let workoutDaysAssigned = 0;

    let repScheme = '3x10';
    let restTime = '60s';
    if (user.goal === 'Gain strength') { repScheme = '5x5'; restTime = '120s'; }
    if (user.goal === 'Lose fat') { repScheme = '4x15'; restTime = '30s'; }
    if (user.experience === 'Beginner') { repScheme = '3x8'; restTime = '90s'; }

    let stretchScheme = '2x30'; // 2 sets of 30 seconds
    if (user.experience === 'Intermediate') stretchScheme = '2x45';
    if (user.experience === 'Advanced') stretchScheme = '3x60';

    const numExercisesPerDay = user.time <= 30 ? 4 : user.time <= 45 ? 5 : 6;

    for (let i = 1; i <= totalDays; i++) {
        if (workoutDaysAssigned >= user.days) {
            weeklyDays.push({ dayNumber: i, dayName: `Day ${i} (Rest)`, type: 'Rest', duration: 0, exercises: [], focus: 'Recovery' });
            continue;
        }

        let dayName = '';
        let focus = '';
        let exercisesList: ExerciseInfo[] = [];

        if (split === 'full_body') {
            dayName = `Day ${i} (Full Body)`;
            focus = 'Total Body Activation';
            // 2 legs, 1 push, 1 pull, 1 core
            const e1 = getExercisesForBodyPart('legs', user.equipment, user.preference, 2);
            const e2 = getExercisesForBodyPart('push', user.equipment, user.preference, 1);
            const e3 = getExercisesForBodyPart('pull', user.equipment, user.preference, 1);
            const e4 = getExercisesForBodyPart('core', user.equipment, user.preference, 1);
            
            [...e1, ...e2, ...e3, ...e4].slice(0, numExercisesPerDay).forEach(name => {
                exercisesList.push({ name, sets: repScheme.split('x')[0], reps: repScheme.split('x')[1], rest: restTime });
            });
        } 
        else if (split === 'upper_lower') {
            if (workoutDaysAssigned % 2 === 0) {
                dayName = `Day ${i} (Upper Body)`;
                focus = 'Chest, Back, Arms';
                const e1 = getExercisesForBodyPart('push', user.equipment, user.preference, 3);
                const e2 = getExercisesForBodyPart('pull', user.equipment, user.preference, 2);
                [...e1, ...e2].slice(0, numExercisesPerDay).forEach(name => {
                    exercisesList.push({ name, sets: repScheme.split('x')[0], reps: repScheme.split('x')[1], rest: restTime });
                });
            } else {
                dayName = `Day ${i} (Lower Body)`;
                focus = 'Quads, Hamstrings, Glutes';
                const e1 = getExercisesForBodyPart('legs', user.equipment, user.preference, 4);
                const e2 = getExercisesForBodyPart('core', user.equipment, user.preference, 1);
                [...e1, ...e2].slice(0, numExercisesPerDay).forEach(name => {
                    exercisesList.push({ name, sets: repScheme.split('x')[0], reps: repScheme.split('x')[1], rest: restTime });
                });
            }
        }
        else if (split === 'ppl') {
            const cycle = workoutDaysAssigned % 3;
            if (cycle === 0) {
                dayName = `Day ${i} (Push)`;
                focus = 'Chest, Shoulders, Triceps';
                getExercisesForBodyPart('push', user.equipment, user.preference, numExercisesPerDay).forEach(name => {
                    exercisesList.push({ name, sets: repScheme.split('x')[0], reps: repScheme.split('x')[1], rest: restTime });
                });
            } else if (cycle === 1) {
                dayName = `Day ${i} (Pull)`;
                focus = 'Back, Biceps, Rear Delts';
                getExercisesForBodyPart('pull', user.equipment, user.preference, numExercisesPerDay).forEach(name => {
                    exercisesList.push({ name, sets: repScheme.split('x')[0], reps: repScheme.split('x')[1], rest: restTime });
                });
            } else {
                dayName = `Day ${i} (Legs)`;
                focus = 'Quads, Hamstrings, Calves';
                getExercisesForBodyPart('legs', user.equipment, user.preference, numExercisesPerDay).forEach(name => {
                    exercisesList.push({ name, sets: repScheme.split('x')[0], reps: repScheme.split('x')[1], rest: restTime });
                });
            }
        }

        // Add Flexibility routines to the end
        const isFlexGoal = user.goal === 'Flexibility / mobility';
        const isBeginner = user.experience === 'Beginner';
        const isGeneral = user.goal === 'General fitness';

        if (isFlexGoal || isBeginner || isGeneral) {
            const numStretches = isFlexGoal ? 3 : 1;
            const stretches = [...FLEXIBILITY_MOVES].sort(() => 0.5 - Math.random()).slice(0, numStretches);
            stretches.forEach(stretch => {
                exercisesList.push({ name: stretch, sets: stretchScheme.split('x')[0], reps: stretchScheme.split('x')[1], rest: '30s' });
            });
            // Adjust focus name
            if (isFlexGoal) focus += ' + Mobility';
        }

        weeklyDays.push({
            dayNumber: i,
            dayName,
            type: 'Workout',
            duration: user.time,
            exercises: exercisesList,
            focus
        });
        
        workoutDaysAssigned++;
        
        // Ensure rest days are properly spaced if applicable
        if (split === 'upper_lower' && workoutDaysAssigned === 2 && i < 7) {
            i++; // Insert a rest day
            weeklyDays.push({ dayNumber: i, dayName: `Day ${i} (Rest)`, type: 'Rest', duration: 0, exercises: [], focus: 'Recovery' });
        }
    }

    let aiExplanation = `Based on your goal to ${user.goal.toLowerCase()} as an ${user.experience.toLowerCase()} athlete, we've structured a ${split.replace('_', ' ')} routine.`;
    if (user.days <= 3) {
        aiExplanation += " Since you have 3 or fewer days to train, a Full Body split is the most scientifically optimal way to hit every muscle group with enough frequency.";
    } else if (user.days === 4) {
        aiExplanation += " The 4-day Upper/Lower split provides excellent volume and recovery balance to maximize your results.";
    } else {
        aiExplanation += " Training 5+ days allows for a highly targeted Push/Pull/Legs split to drive maximum adaptation and volume without overtraining.";
    }
    if (user.injuries) {
         aiExplanation += ` We noted your constraints: "${user.injuries}". Please modify ranges of motion or swap exercises that trigger pain.`;
    }

    return {
        days: weeklyDays,
        split: split,
        style: style,
        difficulty: user.experience,
        aiExplanation
    };
};
