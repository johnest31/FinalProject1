from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from pose_engine import pose_analyzer
from database import init_db, get_db, WorkoutSession, User
from sqlalchemy.orm import Session
import datetime
from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str

app = FastAPI(title="SmartFit API")

# Initialize database
init_db()

app.mount("/static", StaticFiles(directory="static"), name="static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "SmartFit Backend is running (Tunnel Mode)"}

@app.post("/analyze")
async def analyze_pose(
    file: UploadFile = File(...), 
    exercise: str = Form("squat"),
    db: Session = Depends(get_db)
):
    if exercise not in ["squat", "pushup", "situp"]:
        pose_analyzer.set_exercise("squat")
    else:
        pose_analyzer.set_exercise(exercise)
        
    contents = await file.read()
    result = pose_analyzer.process_frame(contents)
    return result

@app.post("/workout/start")
async def start_workout(exercise: str = Form("squat"), user_id: int = Form(1), db: Session = Depends(get_db)):
    print(f"DEBUG: Starting workout for user {user_id}, exercise {exercise}")
    try:
        pose_analyzer.reset_counters()
        pose_analyzer.set_exercise(exercise)
        new_session = WorkoutSession(user_id=user_id, exercise_type=exercise)
        db.add(new_session)
        db.commit()
        db.refresh(new_session)
        print(f"DEBUG: Session created with ID {new_session.id}")
        return {"status": "started", "session_id": new_session.id}
    except Exception as e:
        print(f"DEBUG ERROR: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/workout/finish")
async def finish_workout(session_id: int = Form(...), db: Session = Depends(get_db)):
    session = db.query(WorkoutSession).filter(WorkoutSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    session.end_time = datetime.datetime.utcnow()
    session.total_reps = pose_analyzer.counters[session.exercise_type]
    db.commit()
    return {"status": "finished", "total_reps": session.total_reps}

@app.get("/history/{user_id}")
async def get_history(user_id: int, db: Session = Depends(get_db)):
    history = db.query(WorkoutSession).filter(WorkoutSession.user_id == user_id).order_by(WorkoutSession.start_time.desc()).all()
    return history

@app.post("/chat")
async def fitness_chat(request: ChatRequest):
    msg = request.message.lower()
    
    # Simple rule-based "AI" responding to fitness queries
    if "squats" in msg or "squat" in msg:
        reply = "To improve your squats, keep your back straight, chest up, and ensure your knees don't go past your toes. Squats are great for building leg and core strength!"
    elif "pushups" in msg or "pushup" in msg:
        reply = "For push-ups, keep your body in a straight line from head to heels. Don't let your hips sag. It's a fantastic upper body exercise."
    elif "situps" in msg or "situp" in msg:
        reply = "When doing sit-ups, try to engage your core rather than pulling your neck. It will help prevent injury and maximize results."
    elif "diet" in msg or "nutrition" in msg:
        reply = "A balanced diet with plenty of protein helps with muscle recovery after your SmartFit sessions. Stay hydrated!"
    else:
        reply = "That's a great question! For specific training advice, try performing a session and I'll track your reps for you. Keep moving!"
        
    return {"reply": reply}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
