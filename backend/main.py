from fastapi import FastAPI, BackgroundTasks, UploadFile, File, Form
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import subprocess
import io
import os
from ingest import ingest_folder, INGESTION_STATE
from search import search as run_search

app = FastAPI()

# Need CORS for local testing with separate frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SearchRequest(BaseModel):
    query: str
    n_results: int = 5

class ExplainRequest(BaseModel):
    query: str
    chunk_path: str
    similarity_score: float = 0.0

@app.post("/api/search")
def search_endpoint(req: SearchRequest):
    results = run_search(req.query, req.n_results)
    return {"results": results, "query": req.query}

@app.post("/api/explain")
async def explain_match(req: ExplainRequest):
    import google.generativeai as genai
    import asyncio
    from pathlib import Path

    fname = Path(req.chunk_path).stem
    pct = f"{req.similarity_score * 100:.0f}%"

    prompt = (
        f'A multimodal semantic video search system matched a 90-second video clip to the search query "{req.query}" '
        f"with a cosine similarity score of {pct}.\n\n"
        f"The clip filename is: {fname}\n\n"
        "In exactly 2 sentences, explain what was likely detected in this video clip that caused it to match the search query. "
        "Sentence 1: describe the probable subject/action/scene visible in the clip. "
        "Sentence 2: explain why that matches the search query semantically. "
        "Be specific and concrete. Do not use phrases like 'Based on the filename' or 'I cannot view'. "
        "Write as if you are the AI system confidently describing what it found."
    )

    def run_gemini():
        import time as _time
        model = genai.GenerativeModel("models/gemini-flash-lite-latest")
        for attempt in range(3):
            try:
                response = model.generate_content(prompt)
                return response.text.strip()
            except Exception as e:
                err = str(e)
                if "429" in err or "quota" in err.lower() or "rate" in err.lower():
                    wait = 4 ** attempt  # 1s, 4s, 16s
                    print(f"[explain] Rate limited, retrying in {wait}s (attempt {attempt+1})")
                    _time.sleep(wait)
                else:
                    raise
        raise Exception("Rate limit persisted after 3 retries")

    try:
        loop = asyncio.get_event_loop()
        explanation = await asyncio.wait_for(
            loop.run_in_executor(None, run_gemini),
            timeout=30.0
        )
        return {"explanation": explanation, "source": "semantic"}
    except asyncio.TimeoutError:
        return {"explanation": "Response timed out — click RETRY to try again.", "source": "error"}
    except Exception as e:
        print(f"[explain] Error: {e}")
        return {"explanation": f"AI inference error: {str(e)[:100]}", "source": "error"}


@app.post("/api/ingest")
def ingest_endpoint(background_tasks: BackgroundTasks):
    background_tasks.add_task(ingest_folder)
    return {"status": "ingestion started"}

@app.post("/api/upload")
async def upload_video(files: list[UploadFile] = File(...)):
    """Accepts multiple video files and writes them to data/videos/"""
    saved_files = []
    
    # Ensure directory exists just in case
    upload_dir = "../data/videos"
    os.makedirs(upload_dir, exist_ok=True)
    
    for file in files:
        if not file.filename.endswith(".mp4"):
            continue
            
        file_path = os.path.join(upload_dir, file.filename)
        with open(file_path, "wb") as buffer:
            # Chunking the read to avoid blowing up memory on huge files
            while chunk := await file.read(1024 * 1024):  # 1MB chunks
                buffer.write(chunk)
        
        saved_files.append(file.filename)
        
    return {"message": f"Successfully uploaded {len(saved_files)} files", "files": saved_files}

@app.get("/api/ingest/progress")
def get_ingest_progress():
    return INGESTION_STATE

@app.delete("/api/clear")
def clear_database():
    import shutil
    try:
        from ingest import chroma_client
        chroma_client.delete_collection("pawsearch")
        chroma_client.get_or_create_collection("pawsearch")
    except Exception as e:
        print("Clear err", e)
    
    for d in ["../data/chunks", "../data/archive"]:
        if os.path.exists(d):
            shutil.rmtree(d)
            os.makedirs(d, exist_ok=True)
            
    return {"status": "cleared"}

@app.get("/api/thumbnail")
def get_thumbnail(path: str):
    """Extract first frame of chunk as JPEG thumbnail."""
    if not os.path.exists(path):
        return {"error": "File not found"}
        
    result = subprocess.run([
        "ffmpeg", "-i", path, "-vframes", "1",
        "-f", "image2", "-vcodec", "mjpeg", "pipe:1"
    ], capture_output=True)
    return StreamingResponse(io.BytesIO(result.stdout), media_type="image/jpeg")

@app.get("/api/clip")
def serve_clip(path: str):
    if not os.path.exists(path):
        return {"error": "File not found"}
    return FileResponse(path, media_type="video/mp4")

@app.get("/api/status")
def get_status():
    from chromadb import PersistentClient
    client = PersistentClient(path="../data/chroma_db")
    col = client.get_or_create_collection("pawsearch")
    return {"indexed_chunks": col.count()}

# Serve React frontend if dist exists
dist_dir = "../frontend/dist"
if os.path.exists(dist_dir):
    app.mount("/", StaticFiles(directory=dist_dir, html=True), name="static")
