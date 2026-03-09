from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Optional

app = FastAPI()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the actual frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for loop configurations
# Key: videoId, Value: LoopConfig
loops_db: Dict[str, dict] = {}

class LoopConfig(BaseModel):
    videoId: str
    startTime: int
    endTime: int

@app.get("/")
def read_root():
    return {"message": "YouTube Loop Master API is running"}

@app.get("/loops/{video_id}")
def get_loop(video_id: str):
    if video_id in loops_db:
        return loops_db[video_id]
    raise HTTPException(status_code=404, detail="Loop configuration not found")

@app.post("/loops")
def save_loop(config: LoopConfig):
    loops_db[config.videoId] = config.model_dump()
    return {"message": "Loop configuration saved successfully", "config": loops_db[config.videoId]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
