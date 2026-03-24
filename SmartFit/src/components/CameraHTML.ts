export const CameraHTML = `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <style>
        body { margin: 0; padding: 0; background: black; overflow: hidden; }
        video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); } /* Mirror effect */
    </style>
</head>
<body>
    <video id="video" autoplay playsinline muted></video>
    <canvas id="canvas" style="display:none;"></canvas>

    <script>
        const video = document.getElementById('video');
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');
        
        let isProcessing = false;
        let backendUrl = '';
        let currentExercise = 'squat';
        let processingInterval = null;

        // Initialize Camera
        async function initCamera() {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'user', frameRate: { ideal: 15 } }, 
                    audio: false 
                });
                video.srcObject = stream;
            } catch (err) {
                log("Camera Error: " + err.message);
            }
        }

        function log(msg) {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'log', message: msg }));
        }

        // Called from React Native
        window.setConfig = (url, exercise) => {
            backendUrl = url;
            currentExercise = exercise;
        };

        window.startProcessing = () => {
            if (isProcessing) return;
            isProcessing = true;
            processingInterval = setInterval(processFrame, 400); // ~2.5 FPS
            log("Processing started");
        };

        window.stopProcessing = () => {
            isProcessing = false;
            if (processingInterval) clearInterval(processingInterval);
            log("Processing stopped");
        };

        async function processFrame() {
            if (!isProcessing || !backendUrl) return;

            // Draw frame to canvas
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            // Get Blob (better than Base64 for fetch)
            canvas.toBlob(async (blob) => {
                const formData = new FormData();
                formData.append('file', blob, 'frame.jpg');
                formData.append('exercise', currentExercise);

                try {
                    const response = await fetch(backendUrl + '/analyze', {
                        method: 'POST',
                        body: formData
                    });
                    const data = await response.json();
                    
                    // Send result back to RN
                    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'stats', data }));
                } catch (err) {
                    // Fail silently or log
                    // log("API Error");
                }
            }, 'image/jpeg', 0.5);
        }

        initCamera();
    </script>
</body>
</html>
`;
