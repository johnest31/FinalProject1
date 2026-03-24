# System Architecture Documentation (Launch State)

## 1. Context Diagram

The Context Diagram defines the high-level boundaries of the SmartFit Pro system in its final production state, where it operates as a **Hybrid-Edge Ecosystem**.

**Method:** To identify the system boundaries for launch, we focused on the transition from "tethered" development to "untethered" production. The system is now split between the **Edge Device** (Mobile) performing the heavy lifting and the **Cloud Infrastructure** providing persistence.

*   **System Boundary**: The system encompasses the standalone Android App (carrying its own AI models) and the Cloud-based API.
*   **External Entities**:
    *   **User**: Interacts directly with the mobile UI for workout guidance.
    *   **Mobile Hardware**: Camera (Video feed) and NPU/GPU (AI Processing).
    *   **Cloud Backend**: Managed services for database, LLM chat, and authentication.
*   **Major Data Flows**:
    *   *Direct Hardware Flow*: Raw Video → Local AI (MediaPipe TFLite) → UI Overlay.
    *   *Cloud Sync Flow*: Completed Session Data → Cloud API → Global History Database.
    *   *Asynchronous AI Flow*: User Questions → Cloud AI Coach → Advice.

---

## 2. Data Flow Diagram (DFD) - Level 1 (Production)

The Data Flow Diagram (DFD) maps the lifecycle of information as a user interacts with the system, progressing from raw hardware signals to long-term data storage.

### Method Used to Create the DFD

To ensure the diagram clearly represents the system’s functional structure, a **Top-Down Leveling Approach** was applied:

1.  **Contextual Analysis (Level-0)**: We first identified the primary external entities (the User, the Camera Sensor, and the Cloud Services Provider).
2.  **Process Decomposition (Level-1)**: We then decomposed the system into three main, independent functional areas: Real-Time Inference (the core workout loop), Data Persistence (saving the workout), and AI Coaching (natural language interactions).
3.  **Data Flow Mapping**: For each process, we explicitly defined the data inputs (e.g., video frames, text queries) and the exact outputs returned (e.g., spatial coordinates, text advice).
4.  **Logical Organization**: We organized the flows based on latency requirements. Processes requiring zero latency (pose inference) were assigned to local processing (Edge), while processes requiring historical context (history syncing) were assigned to remote data stores (Cloud).

### DFD Description & Component Breakdown

The resulting diagram illustrates how data moves within the launch architecture, utilizing the following structural elements:

1.  **Process 1: Localized Pose Inference (Edge Processing Loop)**
    *   *External Input*: Raw, continuous 30+ FPS video stream from the **Mobile Camera Entity**.
    *   *Action*: The mobile app passes the frames through the embedded **MediaPipe Inference Engine**. The engine extracts a 33-point skeletal array. This array is fed into a **Finite State Machine (FSM)** which applies biomechanical logic to determine if a repetition was completed.
    *   *Outputs*: Real-time UI updates (rep counter incrementing) and visual skeletal overlays sent back to the **User Entity**.
    *   *Internal Data Store*: The total reps are temporarily cached in the *Local Session Data Store*.
2.  **Process 2: Cloud Synchronization (Transactional)**
    *   *Inputs*: Upon workout completion, the final aggregated statistics (total reps, duration, exercise type) are pulled from the *Local Session Data Store*.
    *   *Action*: The mobile app packages this data into a secure HTTP POST payload and sends it through the API Gateway.
    *   *Data Store Output*: The payload is permanently committed to the remote **SQL Database (Data Store)** housed in the cloud.
3.  **Process 3: AI Coaching & LLM Integration**
    *   *Inputs*: Natural language queries (e.g., "Why do my knees hurt when squatting?") from the **User Entity**.
    *   *Action*: The mobile edge client routes this query to the Cloud Backend. The backend queries the **LLM Service (External Entity/Process)**.
    *   *Outputs*: The synthesized contextual advice flows back down to the edge device and is rendered in the Chat UI for the User.

By organizing the DFD using this method, the system clearly isolates immediate, high-bandwidth operations (like processing camera frames) from slower, transactional operations (like saving data to the cloud).

---

## 3. User Interface (UI) and User Experience (UX)

The launch UI/UX is designed for **Autonomy** and **Ubiquity**.

*   **Offline-First Experience**: The UX is engineered to allow a full workout without an active internet connection. Rep counts and feedback remain functional, with a "Sync Pending" notification for when the user returns to Wi-Fi.
*   **Seamless Feedback**: High-performance C++ overlays ensure that the landmark tracking "sticks" to the body without the lag associated with network-based processing.
*   **Cross-Device Continuity**: By using a Cloud-based account system, the user can review their progress on any device, moving beyond the "local-only" development phase.

---

## 4. Hardware and Software Requirements

The following requirements were established to ensure the platform can execute real-time, 30+ FPS pose estimation without degrading user experience through lag or device overheating.

### Method Used to Determine Requirements

To provide a clear and justified list of necessary components, we utilized the following methods:

1.  **Performance Analysis & Benchmarking**: During initial development, the MediaPipe inferencing loop was profiled. We monitored frame drops and thermal throttling when running the C++ Native Camera bridge. Devices with less than 4GB RAM consistently failed to maintain the required 30 FPS target for smooth FSM rep counting.
2.  **Referencing Similar Systems**: We reviewed standard hardware guidelines from Google's official TensorFlow Lite documentation and other edge-AI fitness applications (e.g., Peloton, Apple Fitness+). The consensus demands modern neural processing capabilities (NPUs) or strong multi-core CPUs found in mid-to-high-tier smartphones from late 2020 onward.
3.  **Dependency Mapping**: Software requirements were determined by strictly mapping the required build chains (React Native 0.76+, Android API 33+) which enforce specific minimum OS versions.

### 4.1. Hardware Requirements

| Component | Minimum Requirement | Recommended Specification | Justification for Specification |
| :--- | :--- | :--- | :--- |
| **Processor (Mobile CPU)** | Octa-core (e.g., Snapdragon 600 series or equivalent) | High-performance Octa-core with dedicated NPU (e.g., Snapdragon 8+ Gen 1, Google Tensor) | Required for rapid matrix multiplication in the MediaPipe TFLite model. NPUs dramatically reduce battery drain during inference. |
| **Memory (RAM)** | 4 GB | 8 GB or higher | 4GB is the absolute minimum to keep the OS, React Native UI thread, and computer vision bridge in memory simultaneously without crashing. |
| **Camera Sensor** | 1080p, 30 FPS capability | 1080p+, 60 FPS capability, wide-angle lens | High framerates are necessary for the Finite State Machine (FSM) to accurately track the bottom of a fast squat or pushup. |
| **Storage** | 200 MB available space | 1 GB available space | Base installation of the React Native app payload and bundled TFLite `.tflite` model files. local SQLite storage requires minimal space. |
| **Cloud Server (Backend)** | 1 vCPU, 1 GB RAM (e.g., AWS t3.micro) | 2 vCPUs, 4 GB RAM (e.g., AWS t3.medium) | Minimal horsepower needed since edge devices handle the heavy AI lifting. The server only handles lightweight REST API requests and database queries. |

### 4.2. Software Requirements

| Category | Minimum Requirement | Recommended Specification | Justification for Specification |
| :--- | :--- | :--- | :--- |
| **Mobile OS** | Android 10.0 (API Level 29) | Android 13.0+ (API Level 33+) | The `react-native-vision-camera` module requires modern Camera2 / CameraX Android APIs only available reliably on Android 10 and above. |
| **Mobile Framework** | React Native 0.74 | React Native 0.76.9+ (New Architecture) | Required for the C++ JSI (JavaScript Interface) to communicate synchronously with the camera sensor without crossing the old asynchronous React Native bridge. |
| **AI/ML Engine** | MediaPipe Tasks Vision (TFLite) | Latest MediaPipe Pose Landmarker | Explicitly required for the 33-point biomechanical tracking capability. |
| **Backend Language** | Python 3.9 | Python 3.11+ | Provides async/await performance boosts for FastAPI and handles LLM text parsing efficiently. |
| **Database Systems** | SQLite 3 (Edge) / PostgreSQL 12 (Cloud) | PostgreSQL 15+ (Cloud) | SQLite manages offline-first session caching. PostgreSQL handles long-term global data integrity and relational history. |

---

## 5. Architecture Type: Hybrid Edge-Cloud Architecture

The SmartFit Pro launch architecture is a **Hybrid Edge-Cloud system**. 

### Why this Architecture?
Unlike a traditional Monolith or a standard Client-Server setup, this architecture distributes the workload based on **resource requirements**:

*   **The Edge (Mobile Device)**: Handles **Latency-Sensitive** tasks. Real-time computer vision requires millisecond-level response times. By moving AI inference to the device (Edge), we eliminate internet lag and server costs.
*   **The Cloud (Remote Server)**: Handles **Compute-Heavy/Persistent** tasks. User history, global leaderboards, and the sophisticated AI Coach (LLM) reside in the cloud where they have access to larger databases and more powerful processing power for chat.

**Conclusion on Non-Monolithic Nature:**
The system remains a **distributed system**. It is even more decoupled than before, as the "Brain" (AI) is now partially migrated to the client for performance, while the "Memory" (Database) remains centralized for accessibility and scale.

---

## 6. Architecture Graph (Launch State)

```mermaid
graph TD
    %% Define Styles
    classDef mobile fill:#0e7a0d,stroke:#fff,stroke-width:2px,color:#fff;
    classDef cloud fill:#1f4287,stroke:#fff,stroke-width:2px,color:#fff;
    classDef database fill:#622569,stroke:#fff,stroke-width:2px,color:#fff;

    subgraph MobileDevice [SmartFit Pro Mobile App]
        direction TB
        UI[Native UI Layer]
        
        subgraph Engine [On-Device Edge AI]
            TF[TFLite Model \n Pose Landmark Extraction]
            FSM[Exercise Logic \n Rep Counting]
        end
        
        LocalState[Local Session Cache]
    end
    
    class MobileDevice mobile;

    subgraph CloudInfra [Cloud Backend (AWS/Azure)]
        direction TB
        Gateway[API Gateway]
        LLM[AI Coach LLM \n Nutrition/Fitness Advice]
    end

    class CloudInfra cloud;

    subgraph PersistentStorage [Global Data Tier]
        DB[(Cloud Database \n Global History & Profiles)]
    end

    class PersistentStorage database;

    %% On-Device High-Speed Loop (Edge)
    Camera[Mobile Camera Feed] --> TF
    TF --> FSM
    FSM --> UI
    FSM --> LocalState

    %% Sync & Long-Term Flow (Cloud)
    LocalState -- "Sync Workout (HTTPS)" --> Gateway
    UI -- "Ask AI Coach" --> Gateway
    Gateway <--> DB
    Gateway <--> LLM
```
