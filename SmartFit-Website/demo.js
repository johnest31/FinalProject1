// Configuration
const video = document.getElementById('videoElement');
const canvas = document.getElementById('canvasElement');
const ctx = canvas.getContext('2d');
const loader = document.getElementById('loader');
const uiOverlay = document.getElementById('uiOverlay');
const fpsCounter = document.getElementById('fpsCounter');

let detector;
let lastFrameTime = performance.now();
let frames = 0;

// Initialize WebCam and Model
async function init() {
    try {
        // 1. Setup Camera
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                facingMode: 'user'
            },
            audio: false,
        });
        video.srcObject = stream;

        // Ensure video is playing before getting dimensions
        await new Promise((resolve) => {
            video.onloadedmetadata = () => {
                resolve();
            };
        });
        video.play();

        // 2. Load Model
        const detectorConfig = { modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING };
        detector = await poseDetection.createDetector(poseDetection.SupportedModels.MoveNet, detectorConfig);

        // 3. Setup Canvas
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Hide loader, show UI
        loader.style.display = 'none';
        uiOverlay.style.display = 'flex';

        // Start prediction loop
        requestAnimationFrame(predictLoop);

    } catch (e) {
        console.error("Error starting AI Demo: ", e);
        loader.innerHTML = `<h2 style="color: #FF3B30">Camera Access Denied</h2><p style="color: #A0A0C0; text-align:center;">Please grant camera permissions to try the demo.</p>`;
    }
}

// Prediction Loop
async function predictLoop() {
    if (video.readyState < 2) {
        requestAnimationFrame(predictLoop);
        return;
    }

    // Fit canvas to window, handle resize gracefully
    const videoRatio = video.videoWidth / video.videoHeight;
    const windowRatio = window.innerWidth / window.innerHeight;
    
    if (windowRatio > videoRatio) {
        // Window is wider
        canvas.style.width = '100vw';
        canvas.style.height = `${100 / videoRatio}vw`;
    } else {
        canvas.style.height = '100vh';
        canvas.style.width = `${100 * videoRatio}vh`;
    }

    // Run inference
    const poses = await detector.estimatePoses(video);
    
    // Draw
    drawCtx();
    if (poses && poses.length > 0) {
        drawSkeleton(poses[0].keypoints);
    }

    // Calculate FPS
    const now = performance.now();
    frames++;
    if (now - lastFrameTime >= 1000) {
        fpsCounter.innerText = frames;
        frames = 0;
        lastFrameTime = now;
    }

    requestAnimationFrame(predictLoop);
}

function drawCtx() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function drawSkeleton(keypoints) {
    const minConfidence = 0.3;
    
    // Joint Colors mapping our Neon Blue aesthetic
    ctx.fillStyle = '#00D1FF';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;

    // Draw Points
    keypoints.forEach(keypoint => {
        if (keypoint.score > minConfidence) {
            ctx.beginPath();
            ctx.arc(keypoint.x, keypoint.y, 6, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
        }
    });

    // Draw Connections (Bone Map for MoveNet)
    const adjacentKeyPoints = poseDetection.util.getAdjacentPairs(poseDetection.SupportedModels.MoveNet);
    
    adjacentKeyPoints.forEach(([i, j]) => {
        const kp1 = keypoints[i];
        const kp2 = keypoints[j];

        if (kp1.score > minConfidence && kp2.score > minConfidence) {
            ctx.beginPath();
            ctx.moveTo(kp1.x, kp1.y);
            ctx.lineTo(kp2.x, kp2.y);
            // Dynamic color logic to make line gradient
            const gradient = ctx.createLinearGradient(kp1.x, kp1.y, kp2.x, kp2.y);
            gradient.addColorStop(0, '#00D1FF');
            gradient.addColorStop(1, '#00FF7F'); // Neon green for motion emphasis
            ctx.strokeStyle = gradient;
            ctx.stroke();
        }
    });
}

// Start
init();
