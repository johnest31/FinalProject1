export type Keypoint = { x: number; y: number; score: number };

export const calculateAngle = (a: Keypoint, b: Keypoint, c: Keypoint): number => {
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs((radians * 180.0) / Math.PI);
    if (angle > 180.0) {
        angle = 360.0 - angle;
    }
    return angle;
};

// Common mapping for MoveNet
// 5: L_Shoulder, 6: R_Shoulder
// 7: L_Elbow,    8: R_Elbow
// 9: L_Wrist,    10: R_Wrist
// 11: L_Hip,     12: R_Hip
// 13: L_Knee,    14: R_Knee
// 15: L_Ankle,   16: R_Ankle

export type ExerciseState = {
    stage: 'up' | 'down';
    reps: number;
    isHolding?: boolean;
    feedback?: string;
};

export const checkSquat = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const hip = keypoints[12];
    const knee = keypoints[14];
    const ankle = keypoints[16];

    if (hip.score < 0.3 || knee.score < 0.3 || ankle.score < 0.3) return { ...state, feedback: "Position body in view" };

    const angle = calculateAngle(hip, knee, ankle);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'up' ? "Squat Down" : "Stand up";

    if (angle < 90 && state.stage === 'up') {
        newStage = 'down';
        feedback = "Perfect depth! Now stand up";
    } else if (angle > 160 && state.stage === 'down') {
        newStage = 'up';
        newReps += 1;
        feedback = "Good rep!";
    } else if (state.stage === 'up' && angle < 140 && angle > 100) {
        feedback = "Go lower!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkPushUp = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const elbow = keypoints[8];
    const wrist = keypoints[10];

    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return { ...state, feedback: "Show arms clearly" };

    const angle = calculateAngle(shoulder, elbow, wrist);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'up' ? "Lower chest" : "Push up";

    if (angle < 90 && state.stage === 'up') {
        newStage = 'down';
        feedback = "Great! Now push up";
    } else if (angle > 160 && state.stage === 'down') {
        newStage = 'up';
        newReps += 1;
        feedback = "Solid work!";
    } else if (state.stage === 'up' && angle < 140 && angle > 100) {
        feedback = "Go lower!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkSitUp = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const hip = keypoints[12];
    const knee = keypoints[14];

    if (shoulder.score < 0.3 || hip.score < 0.3 || knee.score < 0.3) return { ...state, feedback: "Lie down in view" };

    const angle = calculateAngle(shoulder, hip, knee);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'down' ? "Sit up" : "Go down";

    if (angle < 60 && state.stage === 'down') {
        newStage = 'up';
        feedback = "Perfect! Return down";
    } else if (angle > 140 && state.stage === 'up') {
        newStage = 'down';
        newReps += 1;
        feedback = "Good sit up!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkBicepCurl = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const elbow = keypoints[8];
    const wrist = keypoints[10];

    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return { ...state, feedback: "Arm must be visible" };

    const angle = calculateAngle(shoulder, elbow, wrist);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'down' ? "Curl weight up" : "Lower weight";

    if (angle < 45 && state.stage === 'down') {
        newStage = 'up';
        feedback = "Nice squeeze! Now lower";
    } else if (angle > 150 && state.stage === 'up') {
        newStage = 'down';
        newReps += 1;
        feedback = "Great rep!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkBenchPress = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const elbow = keypoints[8];
    const wrist = keypoints[10];

    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return { ...state, feedback: "Keep arms in view" };

    const angle = calculateAngle(shoulder, elbow, wrist);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'up' ? "Lower bar" : "Push up";

    if (angle < 90 && state.stage === 'up') {
        newStage = 'down';
        feedback = "Touch chest! Now push";
    } else if (angle > 160 && state.stage === 'down') {
        newStage = 'up';
        newReps += 1;
        feedback = "Great bench!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkTricepExtension = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const elbow = keypoints[8];
    const wrist = keypoints[10];

    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return { ...state, feedback: "Arms must be visible" };

    const angle = calculateAngle(shoulder, elbow, wrist);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'up' ? "Lower weight" : "Extend arms";

    if (angle < 60 && state.stage === 'up') {
        newStage = 'down';
        feedback = "Deep stretch! Now extend";
    } else if (angle > 160 && state.stage === 'down') {
        newStage = 'up';
        newReps += 1;
        feedback = "Solid extension!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkShoulderPress = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const elbow = keypoints[8];
    const wrist = keypoints[10];

    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return { ...state, feedback: "Full arm visibility needed" };

    const angle = calculateAngle(shoulder, elbow, wrist);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'up' ? "Lower weight" : "Press up";

    if (angle < 90 && state.stage === 'up') {
        newStage = 'down';
        feedback = "Now drive it up!";
    } else if (angle > 150 && state.stage === 'down') {
        newStage = 'up';
        newReps += 1;
        feedback = "Strong press!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkPullUp = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const elbow = keypoints[8];
    const wrist = keypoints[10];

    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return { ...state, feedback: "Position arms in view" };

    const angle = calculateAngle(shoulder, elbow, wrist);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'down' ? "Pull up!" : "Lower down";

    if (angle < 60 && state.stage === 'down') {
        newStage = 'up';
        feedback = "Chin over bar! Now lower";
    } else if (angle > 150 && state.stage === 'up') {
        newStage = 'down';
        newReps += 1;
        feedback = "Solid pull up!";
    } else if (state.stage === 'down' && angle > 80 && angle < 120) {
        feedback = "Pull higher!";
    }

    return { stage: newStage, reps: newReps, feedback };
};


export const checkDeadlift = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const hip = keypoints[12];
    const knee = keypoints[14];

    if (shoulder.score < 0.3 || hip.score < 0.3 || knee.score < 0.3) return { ...state, feedback: "Full body view needed" };

    const angle = calculateAngle(shoulder, hip, knee);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'up' ? "Hinge down" : "Stand up";

    if (angle < 90 && state.stage === 'up') {
        newStage = 'down';
        feedback = "Perfect hinge! Stand up";
    } else if (angle > 160 && state.stage === 'down') {
        newStage = 'up';
        newReps += 1;
        feedback = "Great pull!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkLunge = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const hip = keypoints[12];
    const knee = keypoints[14];
    const ankle = keypoints[16];

    if (hip.score < 0.3 || knee.score < 0.3 || ankle.score < 0.3) return { ...state, feedback: "Legs must be visible" };

    const angle = calculateAngle(hip, knee, ankle);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'up' ? "Step down" : "Push up";

    if (angle < 90 && state.stage === 'up') {
        newStage = 'down';
        feedback = "Good depth! Push up";
    } else if (angle > 160 && state.stage === 'down') {
        newStage = 'up';
        newReps += 1;
        feedback = "Excellent rep!";
    } else if (state.stage === 'up' && angle < 140 && angle > 100) {
        feedback = "Go lower!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

export const checkRow = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const elbow = keypoints[8];
    const wrist = keypoints[10];

    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return { ...state, feedback: "Arm must be visible" };

    const angle = calculateAngle(shoulder, elbow, wrist);
    let newStage = state.stage;
    let newReps = state.reps;
    let feedback = state.stage === 'down' ? "Pull row" : "Lower bar";

    if (angle < 90 && state.stage === 'down') {
        newStage = 'up';
        feedback = "Nice pull! Lower down";
    } else if (angle > 150 && state.stage === 'up') {
        newStage = 'down';
        newReps += 1;
        feedback = "Good row!";
    }

    return { stage: newStage, reps: newReps, feedback };
};

// --- Time-Based (Hold) Exercises ---

export const checkPlank = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const hip = keypoints[12];
    const knee = keypoints[14];

    if (shoulder.score < 0.3 || hip.score < 0.3 || knee.score < 0.3) {
        return { ...state, isHolding: false, feedback: "Stay in camera view" };
    }

    const angle = calculateAngle(shoulder, hip, knee);
    const isHolding = angle > 160;
    const feedback = isHolding ? "Hold it! Pure core power" : "Straighten your back";

    return { ...state, isHolding, feedback };
};

export const checkCobraStretch = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const hip = keypoints[12];
    const knee = keypoints[14];

    if (shoulder.score < 0.3 || hip.score < 0.3 || knee.score < 0.3) {
        return { ...state, isHolding: false, feedback: "Side view works best" };
    }

    const angle = calculateAngle(shoulder, hip, knee);
    const isHolding = angle > 90 && angle < 150;
    const feedback = isHolding ? "Hold that stretch!" : "Lift your chest";

    return { ...state, isHolding, feedback };
};

export const checkDownwardDog = (keypoints: Keypoint[], state: ExerciseState): ExerciseState => {
    const shoulder = keypoints[6];
    const hip = keypoints[12];
    const knee = keypoints[14];

    if (shoulder.score < 0.3 || hip.score < 0.3 || knee.score < 0.3) {
        return { ...state, isHolding: false, feedback: "Full body must be visible" };
    }

    const angle = calculateAngle(shoulder, hip, knee);
    const isHolding = angle > 45 && angle < 130;
    const feedback = isHolding ? "Hold it! Feel the stretch" : "Hips higher!";

    return { ...state, isHolding, feedback };
};
