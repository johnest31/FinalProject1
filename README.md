# SmartFit Pro: High-Performance AI Fitness
A professional-grade mobile fitness platform built with **React Native CLI** and **MediaPipe AI**.

## 1. Problem Statement
Many fitness apps rely on basic video tutorials or simple sensors that fail to provide technical feedback on body mechanics. Modern fitness tracking requires "low-level" access to hardware to process high-definition video at high frame rates. Previous "low-code" solutions (like Expo) often struggle with the latency and native module requirements of real-time pose estimation. SmartFit Pro bridges this gap by using a raw native architecture to deliver elite-level biomechanical analysis.

## 2. Objectives
*   **High-Speed Tracking**: Achieve 30+ FPS pose estimation using a native C++ build chain.
*   **Biomechanical Precision**: Utilize 33-point body landmark detection for accurate form correction.
*   **Local-First Intelligence**: Transition from server-based processing to **On-Device AI** to ensure privacy and offline functionality.
*   **Academic Excellence**: Demonstrate advanced full-stack engineering, from Gradle C++ layers to cloud-based LLM integration.

## 3. Technology Stack

### CURRENT (Local Development)
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React Native CLI (v0.76.9) | Hardware-level performance & Native Modules |
| **Logic** | TypeScript | Type-safe mobile development |
| **AI Inference** | Python + MediaPipe | Real-time pose landmark extraction |
| **API** | FastAPI | High-speed async communication |
| **Database** | SQLite | Persistent workout history and user data |

### FUTURE (Scaling & Production)
| Phase | Solution | Impact |
| :--- | :--- | :--- |
| **On-Device AI** | MediaPipe TFLite + `react-native-vision-camera` | Eliminates lag; works without a laptop/server |
| **Cloud Migration** | AWS / Azure Hosting | Makes the app accessible globally via a static URL |
| **Persistent Data** | PostgreSQL / MongoDB | Scales to thousands of concurrent users |
| **Distribution** | Release APK / Play Store | Allows anyone to install and use the app |

## 4. Scaling Strategy: Moving Outside the Laptop
To make SmartFit Pro a "real-world" product accessible to other people:
1.  **AI Miniaturization**: We will use the TFLite (TensorFlow Lite) version of MediaPipe. This allows the AI to run **directly on the phone's chip**, removing the need for the Python backend during a workout.
2.  **Cloud Deployment**: The "AI Coach" (Chatbot) and User Database will be hosted on a cloud server (e.g., AWS EC2). This gives the app a permanent public URL.
3.  **Global Distribution**: We will generate a **Signed APK**. You can share this file with anyone, or upload it to the Google Play Store, and it will work on any Android device anywhere in the world.

## 5. Project Scope: Inclusions & Exclusions
A clear boundary is essential for academic evaluation. Below are the current parameters of the SmartFit Pro project.

### Inclusions (What we ARE doing)
*   **Native Core Architecture**: Development using React Native CLI (v0.76.9) to allow for low-level hardware and C++ optimization.
*   **Real-Time Biometric Analysis**: Landmark detection using MediaPipe (33 points) for postural feedback.
*   **Optimized Video Pipeline**: High-FPS (30+) camera feed processing using `react-native-vision-camera`.
*   **Exercise State Logic**: Implementation of a Finite State Machine (FSM) to detect Squats, Pushups, and Situps.
*   **Contextual AI Coaching**: An LLM-integrated chat interface for providing personalized fitness and nutrition advice.
*   **Local Data Persistence**: On-device storage using SQLite for session history and user progress tracking.
*   **Wireless Debugging Pipeline**: A fully configured Android-to-PC wireless development environment.

### Exclusions (What we ARE NOT doing)
*   **iOS Compatibility**: Strictly excluded due to hardware development limitations (development is limited to Windows/Android).
*   **Production Cloud Hosting**: Core real-time processing is kept local to avoid latency; no real-time video streaming to the cloud is planned.
*   **Multiplayer / Social Networking**: Features like "Leaderboards" or "Friends" are out of scope to focus on technical AI accuracy.
*   **Advanced Biometric Sensors**: Integration with heart-rate monitors or smartwatches is not part of the current scope.
*   **Payment Gateway Integration**: No subscription or monetization models will be developed.
*   **Legal / Medical Liability Advice**: The AI Coach will include a disclaimer that it is for informational use only and not a medical authority.

---

## 6. How to Run (Step-by-Step)

To run the full SmartFit Pro system, you need **two separate terminal windows** (one for the AI Backend and one for the Mobile Frontend).

### Step 1: Start the AI Backend (Python)
1.  Open your command prompt and navigate to the backend:
    ```powershell
    cd "c:\Users\User\Desktop\Mobile App Demo\backend"
    ```
2.  Activate the environment and start the server:
    ```powershell
    .\venv\Scripts\activate
    python main.py
    ```
    *Keep this window open. The server should say: `Uvicorn running on http://0.0.0.0:8000`.*

### Step 2: Prepare the Mobile Connection (ADB)
Before starting the app, ensures your phone can "talk" to your laptop.
1.  Connect your phone via **Wireless Debugging** (Settings -> Developer Options).
2.  In a new terminal, run:
    ```powershell
    adb connect <YOUR_PHONE_IP>:<PORT>
    adb reverse tcp:8081 tcp:8081
    ```

### Step 3: Start the Mobile App (React Native)
1.  Open another terminal and navigate to the SmartFit directory:
    ```powershell
    cd "c:\Users\User\Desktop\Mobile App Demo\SmartFit"
2.  **Environment Setup** (Run these every time if not in your System Variables):
    ```powershell
    $env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot"
    $env:Path = "$env:JAVA_HOME\bin;" + $env:Path
    ```
3.  **Launch the Metro Bundler**:
    ```powershell
    npx react-native start --reset-cache
    ```
4.  **Install & Run on Phone** (In another tab if the bundler is running):
    ```powershell
    npx react-native run-android
    ```

---

## 7. 🛠 Troubleshooting & "Red/Gray Screen" Fixes
If you encounter errors on your phone, follow these steps in order:

*   **"Unable to load script" (Red/Gray Screen)**:
    1.  Ensure `adb reverse tcp:8081 tcp:8081` was run.
    2.  Shake the phone -> **Settings** -> **Debug server host for device**.
    3.  Enter your laptop's IP and port (e.g., `192.168.100.20:8081`).
    4.  Shake again -> **Reload**.
*   **"Port 8081 already in use"**:
    ```powershell
    taskkill /F /IM node.exe
    ```
*   **"NativeModules.CameraView could not be found"**:
    1.  Ensure you added `plugins: [['react-native-worklets-core/plugin']]` to `babel.config.js`.
    2.  Run `cd android && gradlew clean` to clear old artifacts.
    3.  Rebuild with `npx react-native run-android`.
*   **Camera Build Failures**:
    Camera libraries require **Kotlin 1.8+** and **JDK 17**. Check your `android/build.gradle` matches the recommended Kotlin version if errors persist.
