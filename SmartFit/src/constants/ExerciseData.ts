export interface ExerciseInfo {
    name: string;
    category: 'Bodyweight' | 'Weighted' | 'Flexibility';
    description: string;
    posture: string[];
    aiFocus: string;
    image: any;
}

export const EXERCISE_DATA: { [key: string]: ExerciseInfo } = {
    'push-ups': {
        name: 'Push-ups',
        category: 'Bodyweight',
        description: 'A classic upper body exercise targeting the chest, shoulders, and triceps.',
        posture: [
            'Place hands slightly wider than shoulder-width.',
            'Keep your body in a straight line from head to heels.',
            'Lower your chest until elbows are at 90 degrees.',
            'Push back up to the starting position.'
        ],
        aiFocus: 'The AI tracks your elbow angle (90° for down, 160° for up).',
        image: require('../assets/images/guide_pushups.png')
    },
    'squats': {
        name: 'Squats',
        category: 'Bodyweight',
        description: 'The fundamental lower body move for building strong legs and glutes.',
        posture: [
            'Stand with feet shoulder-width apart.',
            'Lower your hips as if sitting back into a chair.',
            'Keep your chest up and back straight.',
            'Lower until thighs are parallel to the floor.'
        ],
        aiFocus: 'The AI tracks your knee angle (90° for depth).',
        image: require('../assets/images/guide_squats.png')
    },
    'sit-ups': {
        name: 'Sit-ups',
        category: 'Bodyweight',
        description: 'Core-strengthening exercise that targets the abdominal muscles.',
        posture: [
            'Lie on your back with knees bent and feet flat.',
            'Place hands behind your head or across your chest.',
            'Lift your torso towards your knees using your core.',
            'Lower back down with control.'
        ],
        aiFocus: 'The AI tracks your hip angle (60° for a full sit-up).',
        image: require('../assets/images/guide_situps.png')
    },
    'pull-ups': {
        name: 'Pull-ups',
        category: 'Bodyweight',
        description: 'Elite upper body exercise for the back and biceps.',
        posture: [
            'Hang from a bar with an overhand grip.',
            'Pull your chest up towards the bar.',
            'Keep your core engaged and avoid swinging.',
            'Lower back down until arms are fully extended.'
        ],
        aiFocus: 'The AI monitors the vertical movement and elbow flexion.',
        image: require('../assets/images/guide_pullups.png')
    },
    'bicep curls': {
        name: 'Bicep Curls',
        category: 'Weighted',
        description: 'Isolation exercise for building the front of the upper arm.',
        posture: [
            'Hold dumbbells at your sides with palms forward.',
            'Keep your elbows tucked into your ribs.',
            'Curl the weights up towards your shoulders.',
            'Lower back down slowly.'
        ],
        aiFocus: 'The AI tracks your elbow angle (45° for full curl).',
        image: require('../assets/images/guide_bicepcurls.png')
    },
    'bench press': {
        name: 'Bench Press',
        category: 'Weighted',
        description: 'The primary movement for overall chest development.',
        posture: [
            'Lie flat on the bench with feet on the ground.',
            'Lower the bar/dumbbells to your mid-chest.',
            'Keep your elbows at a 45-degree angle to your body.',
            'Push the weight back up until arms are straight.'
        ],
        aiFocus: 'The AI tracks elbow range of motion while horizontal.',
        image: require('../assets/images/guide_benchpress.png')
    },
    'tricep extensions': {
        name: 'Tricep Extensions',
        category: 'Weighted',
        description: 'Isolation move to build the back of the arms.',
        posture: [
            'Hold a weight overhead with both hands.',
            'Lower the weight behind your head by bending elbows.',
            'Keep your upper arms stationary and vertical.',
            'Extend your arms back to the starting position.'
        ],
        aiFocus: 'The AI tracks the overhead elbow angle (60° to 160°).',
        image: require('../assets/images/guide_tricepextension.png')
    },
    'shoulder press': {
        name: 'Shoulder Press',
        category: 'Weighted',
        description: 'Builds broad shoulders and upper body stability.',
        posture: [
            'Start with weights at shoulder height.',
            'Press the weights straight up over your head.',
            'Avoid arching your lower back.',
            'Lower back to shoulder height with control.'
        ],
        aiFocus: 'The AI monitors the full vertical extension of the arms.',
        image: require('../assets/images/guide_shoulderpress.png')
    },
    'deadlifts': {
        name: 'Deadlifts',
        category: 'Weighted',
        description: 'The ultimate power move for the posterior chain.',
        posture: [
            'Stand with feet hip-width apart.',
            'Hinge at the hips and bend knees to grab the weight.',
            'Keep your back flat and chest up.',
            'Stand up by pulling the weight up along your legs.'
        ],
        aiFocus: 'The AI monitors hip and knee extension synchronization.',
        image: require('../assets/images/guide_deadlifts.png')
    },
    'lunges': {
        name: 'Lunges',
        category: 'Weighted',
        description: 'Unilateral leg exercise for balance and strength.',
        posture: [
            'Step forward with one leg.',
            'Lower your hips until both knees are at 90 degrees.',
            'Keep your torso upright and core engaged.',
            'Push back to the starting position.'
        ],
        aiFocus: 'The AI tracks the lead knee angle (90° depth).',
        image: require('../assets/images/guide_lunges.png')
    },
    'rows': {
        name: 'Rows',
        category: 'Weighted',
        description: 'Targeted exercise for middle-back thickness.',
        posture: [
            'Bend at the waist with a flat back.',
            'Pull the weights up towards your lower ribs.',
            'Squeeze your shoulder blades at the top.',
            'Lower with control.'
        ],
        aiFocus: 'The AI monitors the elbow movement relative to the torso.',
        image: require('../assets/images/guide_rows.png')
    },
    'plank': {
        name: 'Plank',
        category: 'Flexibility',
        description: 'Isometric core exercise for structural stability.',
        posture: [
            'Rest on your forearms and toes.',
            'Keep your body in a straight line from head to heels.',
            'Do not let your hips sag or hike up.',
            'Breathe steadily while holding the position.'
        ],
        aiFocus: 'The AI verifies horizontal alignment and holds a timer.',
        image: require('../assets/images/guide_plank.jpg')
    },
    'cobra stretch': {
        name: 'Cobra Stretch',
        category: 'Flexibility',
        description: 'A yoga pose to stretch the chest and strengthen the spine.',
        posture: [
            'Lie face down on the floor.',
            'Place hands under shoulders and push up.',
            'Keep your hips and thighs on the floor.',
            'Look forward or slightly up to deepen the stretch.'
        ],
        aiFocus: 'The AI verifies the curve of the torso and hip contact.',
        image: require('../assets/images/guide_cobrastretch.jpg')
    },
    'downward dog': {
        name: 'Downward Dog',
        category: 'Flexibility',
        description: 'Total body stretch that targets the hamstrings and back.',
        posture: [
            'Start on hands and knees, then lift hips up.',
            'Form an inverted V-shape with your body.',
            'Keep arms and legs straight, pressing heels down.',
            'Relax your neck and look back at your legs.'
        ],
        aiFocus: 'The AI verifies the inverted V angle of the hips.',
        image: require('../assets/images/guide_downwarddog.jpg')
    }
};
