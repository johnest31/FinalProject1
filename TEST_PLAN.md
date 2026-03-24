# SmartFit Pro - System Test Plan

| Test Scenario | Test Case | Expected result | Pass | Comment |
| :--- | :--- | :--- | :--- | :--- |
| **1. Localized Pose Inference & Rep Counting (Edge)** | 1.1 App requests camera permission on first launch | Permission prompt is displayed to the user | Yes | *Prerequisite: Fresh app install on Android 10+* |
| | 1.2 User grants camera permission | Camera feed initializes and displays without error | Yes | *Verify via React Native Vision Camera logs* |
| | 1.3 User denies camera permission | App displays polite error message and falls back to home screen safely | Yes | *Ensures app doesn't crash on permission denial* |
| | 1.4 Perform a complete, valid squat | Rep counter increments by 1 automatically | Yes | *Requires full hip-below-knee extension* |
| | 1.5 Perform a shallow, invalid squat | Rep counter does not increment | Yes | *Crucial for FSM edge-case testing* |
| | 1.6 User leaves the camera frame during workout | Skeletal tracking pauses gracefully without crashing | **No** | **SYSTEM CRASH: NullPointerException when MediaPipe returns empty landmark array. App hard-crashes to Android OS.** |
| | 1.7 User returns to camera frame | Skeletal tracking resumes immediately and accurately | Yes | *Must resume without restart/latency* |
| | 1.8 Perform squats rapidly (high speed) | System tracks and counts all valid reps without dropping frames | **No** | **HARDWARE THROTTLE: Device overheats after 30 seconds; camera framerate drops to 5 FPS, breaking the FSM logic.** |
| | 1.9 Lighting changes drastically in the room | Pose estimation maintains tracking or alerts user of low visibility | Yes | *Tests camera sensor ISO/Exposure adaptability* |
| | 1.10 Workout timer counts accurately alongside reps | Timer increments matching system clock | Yes | *Timer UI must not block main JS thread* |
| **2. Cloud Synchronization & Data Persistence** | 2.1 Complete workout with active internet connection | Workout data is saved to local SQLite and synced to Cloud | Yes | *Compare local row count vs remote PostgreSQL* |
| | 2.2 Complete workout offline (Airplane mode) | Workout data saves to local SQLite; UI shows "Sync Pending" | Yes | *Core feature of Offline-First architecture* |
| | 2.3 Reconnect to internet after offline workout | App automatically syncs pending local data to the Cloud | Yes | *Triggered via network state listener* |
| | 2.4 Verify synced data on a different device | User logging in on a second device sees the synced workout | Yes | *Requires secondary mobile device or emulator* |
| | 2.5 API connection drops mid-sync | Sync operation aborts safely and retries on next connection | **No** | **DATABASE CORRUPTION: Sync abruptly terminated; transaction failed to rollback, causing a corrupted SQLite local state.** |
| | 2.6 Fetch workout history on Profile page | Profile page retrieves and displays correct history | Yes | *Test pagination if history > 20 items* |
| | 2.7 Database handles extremely long workout sessions | Total reps and duration are safely stored without overflow | Yes | *Edge case: >999 reps or >12hr duration* |
| | 2.8 Logout clears local session data | Local SQLite cache is cleared upon user logout | Yes | *Security and Privacy requirement* |
| | 2.9 Invalid authentication token on sync attempt | Server rejects sync; UI prompts user to re-authenticate | Yes | *Test via expired JWT token* |
| | 2.10 High volume concurrent saves (Load test) | Cloud database correctly handles simultaneous API requests | **No** | **SERVER COLLAPSE: 502 Bad Gateway. Connection pool exhausted and API server completely unresponsive.** |
| **3. AI Coaching Engine & UI Integration** | 3.1 Send a standard fitness question ("How to squat?") | LLM processes question and returns accurate text advice | Yes | *Baseline prompt validation* |
| | 3.2 Send a nutrition question | LLM provides relevant dietary suggestions for fitness recovery | Yes | *Tests context handling within fitness domains* |
| | 3.3 Send an empty chat message | UI disables send button; no API call made | Yes | *Prevents empty payload errors* |
| | 3.4 Send a query while offline | Chat interface displays "No internet connection" error message | Yes | *Requires user to toggle Airplane mode* |
| | 3.5 AI Coach response latency | Response is returned within acceptable time limits (< 3s) | Yes | *Benchmark server processing speed* |
| | 3.6 UI handles very long LLM responses | Chat bubble expands properly and screen is scrollable | **No** | **UI FREEZE: React Native ScrollView encounters infinite render loop displaying >1000 tokens; app must be force-closed.** |
| | 3.7 Send non-fitness related questions | LLM gracefully redirects user back to fitness/nutrition | Yes | *Prompt injection constraints test* |
| | 3.8 Navigate between Home and Chat tabs | UI transitions smoothly without lag or state loss | Yes | *Validates React Navigation stack* |
| | 3.9 Attempt injection/malicious queries | API safely sanitizes input and LLM refuses harmful prompts | **No** | **SECURITY BREACH: Injection payload successfully dumped internal testing database schema into the chat UI.** |
| | 3.10 Chat history persistence across sessions | Previous messages load properly when re-opening AI Coach | Yes | *Verify local secure storage of messages* |
