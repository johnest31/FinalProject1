---
description: how to reset the localtunnel and update the app URL
---

Localtunnel is a free service and may drop every few hours. If you see a "Connection Error" or a "503" error, follow these steps:

### 1. Reset the Tunnel
In a terminal, run:
```powershell
npx localtunnel --port 8000
```
This will output a new URL like `your url is: https://creative-penguins-jump.loca.lt`.

### 2. Update the App Code
Copy the new URL and update it in these two files:

*   **File**: `frontend/src/screens/WorkoutScreen.tsx`
    ```tsx
    const BACKEND_URL = 'https://[YOUR-NEW-URL].loca.lt';
    ```
*   **File**: `frontend/src/screens/HomeScreen.tsx`
    ```tsx
    const BACKEND_URL = 'https://[YOUR-NEW-URL].loca.lt';
    ```

### 3. Refresh Expo
Once saved, shake your phone and tap **"Reload"** in the Expo Go app.

> [!TIP]
> Always use the `https` version of the URL given by localtunnel to ensure the camera works!
