import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import os

class PoseAnalyzer:
    def __init__(self, model_path="pose_landmarker.task"):
        self.model_path = model_path
        self.current_exercise = "squat"
        
        # Rep counting state
        self.counters = {"squat": 0, "pushup": 0, "situp": 0}
        self.states = {"squat": "UP", "pushup": "UP", "situp": "DOWN"}
        
        # Initialize MediaPipe Tasks
        if os.path.exists(self.model_path):
            base_options = python.BaseOptions(model_asset_path=self.model_path)
            options = vision.PoseLandmarkerOptions(
                base_options=base_options,
                running_mode=vision.RunningMode.IMAGE,
                num_poses=1,
                min_pose_detection_confidence=0.5,
                min_pose_presence_confidence=0.5,
                min_tracking_confidence=0.5
            )
            self.detector = vision.PoseLandmarker.create_from_options(options)
            self.use_mock = False
            print(f"Pose Landmarker initialized with {self.model_path}")
        else:
            print(f"Model file {self.model_path} not found. Using partial mock.")
            self.use_mock = True

    def set_exercise(self, exercise_name):
        if exercise_name in self.counters:
            self.current_exercise = exercise_name
            return True
        return False

    def reset_counters(self):
        for k in self.counters:
            self.counters[k] = 0
            self.states[k] = "UP"
        self.states["situp"] = "DOWN"

    def calculate_angle(self, a, b, c):
        a = np.array(a)
        b = np.array(b)
        c = np.array(c)
        radians = np.arctan2(c[1]-b[1], c[0]-b[0]) - np.arctan2(a[1]-b[1], a[0]-b[0])
        angle = np.abs(radians*180.0/np.pi)
        if angle > 180.0:
            angle = 360 - angle
        return angle

    def process_frame(self, image_bytes):
        # Convert bytes to numpy array
        nparr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if image is None:
            return {"error": "Could not decode image"}

        if self.use_mock:
            return {
                "reps": self.counters[self.current_exercise],
                "state": self.states[self.current_exercise],
                "feedback": "Model missing - Mock Mode",
                "landmarks": []
            }

        # Convert to MediaPipe Image
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=image_rgb)

        # Detect
        detection_result = self.detector.detect(mp_image)

        if not detection_result.pose_landmarks:
            return {
                "reps": self.counters[self.current_exercise],
                "state": self.states[self.current_exercise],
                "feedback": "No pose detected",
                "landmarks": []
            }

        # Tasks API returns a list of poses, each pose is a list of normalized landmarks
        landmarks = detection_result.pose_landmarks[0]
        
        # Analyze
        analysis = self.analyze_exercise(landmarks, self.current_exercise)
        
        return {
            "landmarks": [
                {"x": lm.x, "y": lm.y, "z": lm.z, "visibility": lm.visibility} 
                for lm in landmarks
            ],
            **analysis
        }

    def analyze_exercise(self, landmarks, exercise):
        # Helper to get point and visibility
        def get_point(idx):
            lm = landmarks[idx]
            return [lm.x, lm.y], lm.visibility

        feedback = "Keep it up!"
        angle = 0
        state = self.states[exercise]
        
        try:
            if exercise == "squat":
                # Hip (23), Knee (25), Ankle (27)
                hip, v_hip = get_point(23)
                knee, v_knee = get_point(25)
                ankle, v_ankle = get_point(27)
                
                # Check visibility
                if v_hip < 0.6 or v_knee < 0.6 or v_ankle < 0.6:
                    return { "reps": self.counters[exercise], "state": state, "angle": 0, "feedback": "Adjust Camera" }

                angle = self.calculate_angle(hip, knee, ankle)
                
                # Stricter thresholds
                if angle > 165: self.states["squat"] = "UP"
                if angle < 85 and state == "UP": self.states["squat"] = "DOWN" # Deeper squat
                if angle > 165 and state == "DOWN":
                    self.states["squat"] = "UP"
                    self.counters["squat"] += 1
                    feedback = "Great Rep!"
                elif angle < 85:
                    feedback = "Nice depth"
                elif state == "DOWN" and angle > 85:
                    feedback = "Push up!"
                
            elif exercise == "pushup":
                # Shoulder (11), Elbow (13), Wrist (15)
                shoulder, v_sh = get_point(11)
                elbow, v_el = get_point(13)
                wrist, v_wr = get_point(15)

                if v_sh < 0.6 or v_el < 0.6 or v_wr < 0.6:
                     return { "reps": self.counters[exercise], "state": state, "angle": 0, "feedback": "Adjust Camera" }

                angle = self.calculate_angle(shoulder, elbow, wrist)
                
                if angle > 165: self.states["pushup"] = "UP"
                if angle < 80 and state == "UP": self.states["pushup"] = "DOWN" # Deeper pushup
                if angle > 165 and state == "DOWN":
                    self.states["pushup"] = "UP"
                    self.counters["pushup"] += 1
                    feedback = "Strong Push!"
                elif angle < 80:
                    feedback = "Hold it"

            elif exercise == "situp":
                # Shoulder (11), Hip (23), Knee (25)
                shoulder, v_sh = get_point(11)
                hip, v_hip = get_point(23)
                knee, v_knee = get_point(25)

                if v_sh < 0.6 or v_hip < 0.6 or v_knee < 0.6:
                     return { "reps": self.counters[exercise], "state": state, "angle": 0, "feedback": "Adjust Camera" }

                angle = self.calculate_angle(shoulder, hip, knee)
                
                # Situp logic usually involves changing angle between torso and legs
                if angle > 125: self.states["situp"] = "DOWN" # Lying down
                if angle < 55 and state == "DOWN": self.states["situp"] = "UP" # Sitting up
                if angle > 125 and state == "UP": 
                    self.states["situp"] = "DOWN"
                    self.counters["situp"] += 1
                    feedback = "Abs on fire!"
        except Exception as e:
            feedback = f"Processing error: {str(e)}"

        return {
            "reps": self.counters[exercise],
            "state": self.states[exercise],
            "angle": angle,
            "feedback": feedback
        }

# Singleton instance
pose_analyzer = PoseAnalyzer()
