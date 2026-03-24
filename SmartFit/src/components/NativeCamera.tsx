import React, { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import {
    Camera,
    useCameraDevice,
    useCameraPermission,
    useFrameProcessor,
} from 'react-native-vision-camera';
import { useTensorflowModel } from 'react-native-fast-tflite';
import { useResizePlugin } from 'vision-camera-resize-plugin';
import { Worklets, useSharedValue } from 'react-native-worklets-core';
import Svg, { Circle, Line } from 'react-native-svg';

// ─────────────────────────────────────────────────────────────────
// MoveNet Lightning — 17 COCO keypoints
// Output shape: [1, 1, 17, 3] → flattened [51] as [y, x, score]
// NOTE: Y comes BEFORE X in MoveNet output!
// All values are already normalized 0.0 – 1.0
// ─────────────────────────────────────────────────────────────────
const COCO_SKELETON: [number, number][] = [
    // Face
    [0, 1], [0, 2], [1, 3], [2, 4],
    // Upper body
    [5, 6],                        // shoulders
    [5, 7], [7, 9],                // left arm
    [6, 8], [8, 10],               // right arm
    // Torso
    [5, 11], [6, 12], [11, 12],
    // Lower body
    [11, 13], [13, 15],            // left leg
    [12, 14], [14, 16],            // right leg
];

const COCO_NAMES = [
    'nose', 'left_eye', 'right_eye', 'left_ear', 'right_ear',
    'left_shoulder', 'right_shoulder', 'left_elbow', 'right_elbow',
    'left_wrist', 'right_wrist', 'left_hip', 'right_hip',
    'left_knee', 'right_knee', 'left_ankle', 'right_ankle',
];

type Keypoint = { x: number; y: number; score: number };

import { checkSquat, checkPushUp, checkSitUp, checkBicepCurl, checkBenchPress, checkTricepExtension, checkShoulderPress, checkPullUp, checkDeadlift, checkLunge, checkRow, checkPlank, checkCobraStretch, checkDownwardDog, ExerciseState } from '../utils/ExerciseLogic';

// ─────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────
let lastKeypoints: Keypoint[] | null = null;
const SMOOTHING_FACTOR = 0.8 // Higher = less lag, more jitter. Lower = smoother, more lag.

type NativeCameraProps = {
    exerciseType?: string;
    onRep?: (reps: number) => void;
    onDetectionUpdate?: (hasBody: boolean) => void;
};

const NativeCamera = ({ exerciseType = 'squats', onRep, onDetectionUpdate }: NativeCameraProps) => {
    const { hasPermission, requestPermission } = useCameraPermission();
    const device = useCameraDevice('front');

    const [keypoints, setKeypoints] = useState<Keypoint[]>([]);
    const [debugStr, setDebugStr] = useState('waiting...');
    const [feedback, setFeedback] = useState<string>('');
    const feedbackTimerRef = React.useRef<NodeJS.Timeout | null>(null);
    const lastFeedbackRef = React.useRef<string>('');
    const [frameDims, setFrameDims] = useState({ w: 1, h: 1 });
    const isBusy = useSharedValue(false);

    // Canvas size fallback to screen dimensions
    const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
    const [canvasSize, setCanvasSize] = useState({
        w: Math.round(SCREEN_W),
        h: Math.round(SCREEN_H)
    });

    // Load MoveNet Lightning (single-stage, 17 COCO keypoints)
    const model = useTensorflowModel(
        require('../assets/models/movenet_lightning.tflite'),
    );
    const { resize } = useResizePlugin();

    useEffect(() => {
        if (!hasPermission) requestPermission();
        return () => {
            if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
        };
    }, [hasPermission]);

    // --- CRITICAL FIX: Use refs for callbacks passed into the Worklet-JS bridge ---
    // This prevents stale closures when the parent screen's state (like 'phase') changes.
    const onRepRef = React.useRef(onRep);
    const onDetectionUpdateRef = React.useRef(onDetectionUpdate);

    React.useEffect(() => {
        onRepRef.current = onRep;
    }, [onRep]);

    React.useEffect(() => {
        onDetectionUpdateRef.current = onDetectionUpdate;
    }, [onDetectionUpdate]);
    // ----------------------------------------------------------------------------

    // State ref for exercise tracking within the fast callback
    const exStateRef = React.useRef<ExerciseState>({ stage: 'up', reps: 0 });
    const holdEpochRef = React.useRef<{ startTime: number, accumulatedMs: number }>({ startTime: 0, accumulatedMs: 0 });

    // Bridge: worklet → JS thread
    const onResults = Worklets.createRunOnJS(
        (kps: Keypoint[], dbg: string, fw: number, fh: number) => {

            // Apply Exponential Moving Average (EMA) filtering for smooth tracking
            let smoothedKps = kps;
            if (lastKeypoints && kps.length === 17 && lastKeypoints.length === 17) {
                smoothedKps = kps.map((curr, i) => {
                    const prev = lastKeypoints![i];
                    // Don't smooth if detection suddenly drops or appears (score threshold gap)
                    if (Math.abs(curr.score - prev.score) > 0.4) return curr;

                    return {
                        x: prev.x + SMOOTHING_FACTOR * (curr.x - prev.x),
                        y: prev.y + SMOOTHING_FACTOR * (curr.y - prev.y),
                        score: curr.score // keep raw score
                    };
                });
            }
            lastKeypoints = smoothedKps;

            // --- AI Coaching / Rep Counting ---
            let newState = exStateRef.current;
            if (exerciseType === 'squats') newState = checkSquat(smoothedKps, newState);
            else if (exerciseType === 'pushups') newState = checkPushUp(smoothedKps, newState);
            else if (exerciseType === 'situps') newState = checkSitUp(smoothedKps, newState);
            else if (exerciseType === 'bicepcurls') newState = checkBicepCurl(smoothedKps, newState);
            else if (exerciseType === 'benchpress') newState = checkBenchPress(smoothedKps, newState);
            else if (exerciseType === 'tricepextension') newState = checkTricepExtension(smoothedKps, newState);
            else if (exerciseType === 'shoulderpress') newState = checkShoulderPress(smoothedKps, newState);
            else if (exerciseType === 'pullups') newState = checkPullUp(smoothedKps, newState);
            else if (exerciseType === 'deadlifts') newState = checkDeadlift(smoothedKps, newState);
            else if (exerciseType === 'lunges') newState = checkLunge(smoothedKps, newState);
            else if (exerciseType === 'rows') newState = checkRow(smoothedKps, newState);
            else if (exerciseType === 'plank') newState = checkPlank(smoothedKps, newState);
            else if (exerciseType === 'cobrastretch') newState = checkCobraStretch(smoothedKps, newState);
            else if (exerciseType === 'downwarddog') newState = checkDownwardDog(smoothedKps, newState);

            if (newState.isHolding !== undefined) {
                // Time-Based Tracking
                const now = Date.now();
                if (newState.isHolding) {
                    if (holdEpochRef.current.startTime === 0) {
                        holdEpochRef.current.startTime = now;
                    }
                    const elapsedSinceStart = now - holdEpochRef.current.startTime;
                    const totalSecondsHeld = Math.floor((holdEpochRef.current.accumulatedMs + elapsedSinceStart) / 1000);
                    
                    if (totalSecondsHeld > exStateRef.current.reps && onRepRef.current) {
                        onRepRef.current(totalSecondsHeld);
                        newState.reps = totalSecondsHeld;
                    }
                } else {
                    // Pause accumulation if they break form
                    if (holdEpochRef.current.startTime !== 0) {
                        holdEpochRef.current.accumulatedMs += (now - holdEpochRef.current.startTime);
                        holdEpochRef.current.startTime = 0;
                    }
                }
            } else {
                // Motion Tracking (Reps)
                if (newState.reps > exStateRef.current.reps && onRepRef.current) {
                    onRepRef.current(newState.reps);
                }
            }
            
            exStateRef.current = newState;
            
            // Check body presence for the screen's logic (using shoulders or hips)
            if (onDetectionUpdateRef.current) {
                const hasBody = smoothedKps[5].score > 0.3 || smoothedKps[6].score > 0.3 || 
                                smoothedKps[11].score > 0.3 || smoothedKps[12].score > 0.3;
                onDetectionUpdateRef.current(hasBody);
            }
            // ----------------------------------

            setKeypoints(smoothedKps);
            setDebugStr(dbg);
            
            // Handle feedback persistence (keep visible for 2s)
            const newFeedback = newState.feedback || '';
            if (newFeedback !== '' && newFeedback !== lastFeedbackRef.current) {
                lastFeedbackRef.current = newFeedback;
                setFeedback(newFeedback);
                if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
                feedbackTimerRef.current = setTimeout(() => {
                    setFeedback('');
                    lastFeedbackRef.current = '';
                }, 2000);
            }

            if (fw > 0 && fh > 0) setFrameDims({ w: fw, h: fh });

            // Mark JS thread as ready for next frame (throttle release)
            isBusy.value = false;
        },
    );

    const frameProcessor = useFrameProcessor(
        (frame) => {
            'worklet';
            if (model.state !== 'loaded' || !model.model) return;
            // Throttle: drop frame if JS is still rendering the last one
            if (isBusy.value) return;

            const startMs = performance.now();

            // MoveNet Lightning expects 192×192 RGB.
            // We MUST rotate the image so MoveNet sees an UPRIGHT person. Otherwise it fails to detect accurately.
            // The front camera is also naturally mirrored, we will fix that in the coordinates later.
            const input = resize(frame, {
                scale: { width: 192, height: 192 },
                pixelFormat: 'rgb',
                dataType: 'uint8',
                rotation: '270deg'
            });

            const outputs = model.model.runSync([input]);
            const raw = outputs[0];

            if (!raw || raw.length < 51) {
                // don't lock the thread if there's an error
                return;
            }

            const kps: Keypoint[] = [];
            for (let i = 0; i < 17; i++) {
                // MoveNet format: [y, x, score] (normalized 0..1)
                const y = Number(raw[i * 3 + 0]);
                const rawX = Number(raw[i * 3 + 1]);
                const score = Number(raw[i * 3 + 2]);

                // Mirror horizontally for the front camera: New X = 1.0 - X
                const x = 1.0 - rawX;

                kps.push({ x, y, score });
            }

            // Lock JS thread until these results are rendered
            isBusy.value = true;

            const endMs = performance.now();
            const latency = (endMs - startMs).toFixed(1);

            const nose = kps[0];
            // The aspect ratio to match is portrait, so we swap width and height of the raw sensor frame
            const rotW = frame.height;
            const rotH = frame.width;
            const dbg = `ai:${latency}ms ns:(${nose.x.toFixed(2)},${nose.y.toFixed(2)}) fr:${rotW}x${rotH}`;
            onResults(kps, dbg, rotW, rotH);
        },
        [model.state],
    );

    // ── Loading / Permission states ───────────────────────────────
    if (!hasPermission) {
        return (
            <View style={styles.center}>
                <Text style={styles.text}>Camera permission required.</Text>
            </View>
        );
    }

    if (device == null || model.state === 'loading') {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#00D1FF" />
                <Text style={[styles.text, { marginTop: 10 }]}>
                    Loading AI Engine...
                </Text>
            </View>
        );
    }

    if (model.state === 'error') {
        return (
            <View style={styles.center}>
                <Text style={[styles.text, { color: '#FF4444' }]}>
                    Failed to load AI model
                </Text>
            </View>
        );
    }

    // Is the body being tracked? Check shoulders (5, 6)
    const isTracking =
        keypoints.length >= 7 &&
        (keypoints[5].score > 0.3 || keypoints[6].score > 0.3);

    const W = canvasSize.w;
    const H = canvasSize.h;

    // ── Perfect Aspect Ratio Alignment ────────────────────────────
    // To ensure MoveNet coordinates map 1:1, we force the Camera and SVG
    // into an inner container that perfectly matches the AI frame's aspect ratio.
    const frameAR = frameDims.w / frameDims.h;
    const canvasAR = W / H || 0.666;

    let innerW = Math.ceil(W);
    let innerH = Math.ceil(H);

    // Simulate "cover" scaling manually
    if (frameAR > canvasAR) {
        innerH = Math.ceil(H);
        innerW = Math.ceil(H * frameAR);
    } else {
        innerW = Math.ceil(W);
        innerH = Math.ceil(W / frameAR);
    }

    const leftOffset = -Math.round((innerW - W) / 2);
    const topOffset = -Math.round((innerH - H) / 2);

    const mapX = (mx: number) => mx * innerW;
    const mapY = (my: number) => my * innerH;

    // ── Render ────────────────────────────────────────────────────
    return (
        <View
            style={styles.container}
            onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                if (width > 0 && height > 0) {
                    setCanvasSize({ w: width, h: height });
                }
            }}
        >
            <View style={{
                position: 'absolute',
                left: leftOffset,
                top: topOffset,
                width: innerW,
                height: innerH,
            }}>
                <Camera
                    style={StyleSheet.absoluteFill}
                    device={device}
                    isActive={true}
                    frameProcessor={frameProcessor}
                    pixelFormat="yuv"
                />

                {/* ── Skeleton Overlay ─────────────────────────────── */}
                {innerW > 0 && innerH > 0 && keypoints.length === 17 && (
                    <View style={StyleSheet.absoluteFill} pointerEvents="none">
                        <Svg width={innerW} height={innerH}>
                            {/* Bones */}
                            {COCO_SKELETON.map(([a, b], idx) => {
                                const p1 = keypoints[a];
                                const p2 = keypoints[b];
                                if (p1.score < 0.25 || p2.score < 0.25) return null;
                                return (
                                    <Line
                                        key={`b-${idx}`}
                                        x1={mapX(p1.x)}
                                        y1={mapY(p1.y)}
                                        x2={mapX(p2.x)}
                                        y2={mapY(p2.y)}
                                        stroke="#00D1FF"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        opacity={0.9}
                                    />
                                );
                            })}

                            {/* Joints */}
                            {keypoints.map((p, idx) => {
                                if (p.score < 0.25) return null;
                                const fill =
                                    idx <= 4 ? '#FFD700'    // face = gold
                                        : idx <= 10 ? '#FFFFFF' // arms = white
                                            : '#00FF88';            // lower = green
                                return (
                                    <Circle
                                        key={`j-${idx}`}
                                        cx={mapX(p.x)}
                                        cy={mapY(p.y)}
                                        r={idx <= 4 ? 4 : 6}
                                        fill={fill}
                                        stroke="#000"
                                        strokeWidth="1.5"
                                    />
                                );
                            })}
                        </Svg>
                    </View>
                )}

                {/* ── Status Badge ─────────────────────────────────── */}
                <View style={styles.overlay}>
                    <View
                        style={[
                            styles.badge,
                            isTracking ? styles.activeBadge : styles.inactiveBadge,
                        ]}
                    >
                        <View
                            style={[
                                styles.dot,
                                {
                                    backgroundColor: isTracking
                                        ? '#00D1FF'
                                        : '#FF4444',
                                },
                            ]}
                        />
                        <Text style={styles.badgeText}>
                            {isTracking ? 'AI TRACKING' : 'POSITION BODY'}
                        </Text>
                    </View>
                </View>

                {/* ── Coaching Feedback Overlay ───────────────────── */}
                {isTracking && feedback !== '' && (
                    <View style={styles.feedbackContainer} pointerEvents="none">
                        <View style={styles.feedbackGlass}>
                            <Text style={styles.feedbackText}>{feedback.toUpperCase()}</Text>
                        </View>
                    </View>
                )}

                {/* ── Debug (dev only) ─────────────────────────────── */}
                {__DEV__ && (
                    <View style={styles.debugBox}>
                        <Text style={styles.debugText} numberOfLines={2}>
                            {debugStr}
                        </Text>
                        <Text style={styles.debugText}>
                            canvas:{W.toFixed(0)}×{H.toFixed(0)} pts:{keypoints.length} trk:{isTracking ? 'Y' : 'N'}
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );
};

// ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        borderRadius: 20,
        overflow: 'hidden',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#050510',
    },
    text: {
        color: '#fff',
        fontSize: 15,
        textAlign: 'center',
        paddingHorizontal: 16,
    },
    overlay: {
        position: 'absolute',
        top: 60, // Increased from 16 to be below the "POSITION BODY" cutoff noticed by user
        left: 16,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
    },
    activeBadge: {
        backgroundColor: 'rgba(0, 209, 255, 0.15)',
        borderColor: '#00D1FF',
    },
    inactiveBadge: {
        backgroundColor: 'rgba(255, 68, 68, 0.15)',
        borderColor: '#FF4444',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    debugBox: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        right: 8,
        backgroundColor: 'rgba(0,0,0,0.75)',
        borderRadius: 8,
        padding: 6,
    },
    debugText: {
        color: '#00FF88',
        fontSize: 9,
        fontFamily: 'monospace',
    },
    feedbackContainer: {
        position: 'absolute',
        top: '30%',
        left: 0,
        right: 0,
        alignItems: 'center',
        justifyContent: 'center',
    },
    feedbackGlass: {
        backgroundColor: 'rgba(0, 209, 255, 0.25)',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: 'rgba(0, 209, 255, 0.4)',
        elevation: 10,
        shadowColor: '#00D1FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
    },
    feedbackText: {
        color: '#FFFFFF',
        fontSize: 22,
        fontWeight: '900',
        letterSpacing: 1.5,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 10,
    },
});

export default NativeCamera;
