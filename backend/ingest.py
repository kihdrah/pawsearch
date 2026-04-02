import os
import subprocess
import google.generativeai as genai
import chromadb
from pathlib import Path
import base64
import shutil
from dotenv import load_dotenv

load_dotenv()

CHUNK_DURATION = 90  # seconds
CHUNK_DIR = "../data/chunks"
VIDEO_DIR = "../data/videos"
DB_DIR = "../data/chroma_db"
ARCHIVE_DIR = "../data/archive"

os.makedirs(CHUNK_DIR, exist_ok=True)
os.makedirs(VIDEO_DIR, exist_ok=True)
os.makedirs(ARCHIVE_DIR, exist_ok=True)

INGESTION_STATE = {
    "is_running": False,
    "progress_percent": 0,
    "message": "Idle",
    "details": ""
}

genai.configure(api_key=os.environ.get("GEMINI_API_KEY", ""))
chroma_client = chromadb.PersistentClient(path=DB_DIR)

def generate_caption(chunk_path: str) -> str:
    """Extract a keyframe at 5s and generate a scene description via Gemini Vision."""
    import base64, time
    try:
        # Extract representative frame at 5s (falls back to first frame)
        frame_result = subprocess.run([
            "ffmpeg", "-i", chunk_path, "-ss", "5", "-vframes", "1",
            "-vf", "scale=640:-1", "-f", "image2", "-vcodec", "mjpeg", "pipe:1"
        ], capture_output=True, timeout=15)

        if not frame_result.stdout:
            frame_result = subprocess.run([
                "ffmpeg", "-i", chunk_path, "-vframes", "1",
                "-vf", "scale=640:-1", "-f", "image2", "-vcodec", "mjpeg", "pipe:1"
            ], capture_output=True, timeout=15)

        if not frame_result.stdout:
            return ""

        img_b64 = base64.b64encode(frame_result.stdout).decode("utf-8")
        model = genai.GenerativeModel("models/gemini-flash-lite-latest")
        response = model.generate_content([
            "Describe this video frame in one precise, specific sentence. "
            "Mention: the main subject (animal species, color/breed if visible), "
            "their exact action or posture, and the setting or environment. "
            "Example: 'An orange tabby cat sits upright on a white tiled floor near a ceramic food bowl.'",
            {"mime_type": "image/jpeg", "data": img_b64}
        ])
        time.sleep(1.5)  # avoid rate limiting on successive calls
        return response.text.strip()
    except Exception as e:
        print(f"[caption] Skipped for {Path(chunk_path).name}: {e}")
        return ""

def chunk_video(video_path: str) -> list[dict]:
    """Split video into 90-second chunks using FFmpeg."""
    video_name = Path(video_path).stem
    output_pattern = f"{CHUNK_DIR}/{video_name}_chunk_%04d.mp4"
    
    # Create absolute path output pattern for ffmpeg
    abs_output_pattern = str(Path(CHUNK_DIR).resolve() / f"{video_name}_chunk_%04d.mp4")
    abs_video_path = str(Path(video_path).resolve())
    
    # We use quiet run output unless check=True throws
    subprocess.run([
        "ffmpeg", "-y", "-i", abs_video_path,
        "-c", "copy",
        "-map", "0",
        "-segment_time", str(CHUNK_DURATION),
        "-f", "segment",
        "-reset_timestamps", "1",
        abs_output_pattern
    ], check=True, capture_output=True)
    
    chunks = sorted(Path(CHUNK_DIR).glob(f"{video_name}_chunk_*.mp4"))
    return [
        {
            "path": str(c.resolve()),
            "start_time": i * CHUNK_DURATION,
            "end_time": (i + 1) * CHUNK_DURATION,
            "video_source": abs_video_path
        }
        for i, c in enumerate(chunks)
    ]

def embed_video_chunk(chunk_path: str) -> list[float]:
    """Get Gemini Embedding 2 vector for a video chunk."""
    with open(chunk_path, "rb") as f:
        video_data = base64.b64encode(f.read()).decode("utf-8")
    
    result = genai.embed_content(
        model="models/gemini-embedding-2-preview",
        content={
            "parts": [{
                "inline_data": {
                    "mime_type": "video/mp4",
                    "data": video_data
                }
            }]
        }
    )
    return result["embedding"]

def format_time(seconds: int) -> str:
    h, m, s = seconds // 3600, (seconds % 3600) // 60, seconds % 60
    return f"{h:02d}:{m:02d}:{s:02d}"

def ingest_folder(video_dir: str = VIDEO_DIR):
    """Full ingestion pipeline: chunk all videos, embed, store."""
    collection = chroma_client.get_or_create_collection("pawsearch")
    
    INGESTION_STATE["is_running"] = True
    INGESTION_STATE["progress_percent"] = 5
    INGESTION_STATE["message"] = "Scanning for videos..."
    INGESTION_STATE["details"] = f"Checking directory: {video_dir}"
    
    videos = list(Path(video_dir).glob("*.mp4"))
    if not videos:
        INGESTION_STATE["is_running"] = False
        INGESTION_STATE["progress_percent"] = 100
        INGESTION_STATE["message"] = "No new videos found."
        INGESTION_STATE["details"] = "All videos have already been processed."
        return
        
    for v_idx, video in enumerate(videos):
        INGESTION_STATE["message"] = f"Processing video {v_idx + 1} of {len(videos)}"
        INGESTION_STATE["details"] = f"FFmpeg is chunking {video.name}"
        
        try:
            chunks = chunk_video(str(video))
            total_chunks = len(chunks)
            
            for c_idx, chunk in enumerate(chunks):
                # Update progress
                base_pct = 10 + (v_idx / len(videos)) * 80
                chunk_pct = (c_idx / max(1, total_chunks)) * (80 / len(videos))
                INGESTION_STATE["progress_percent"] = int(base_pct + chunk_pct)
                INGESTION_STATE["message"] = f"Indexing chunks (Video {v_idx + 1}/{len(videos)})"
                INGESTION_STATE["details"] = f"Gemini Embedding generation ({c_idx + 1}/{total_chunks})"
                
                # Skip if already embedded
                existing = collection.get(ids=[chunk["path"]])
                if existing["ids"]:
                    continue
                
                embedding = embed_video_chunk(chunk["path"])

                # Generate scene caption via Gemini Vision (best-effort)
                INGESTION_STATE["details"] = f"Generating AI scene description ({c_idx + 1}/{total_chunks})"
                caption = generate_caption(chunk["path"])
                
                collection.add(
                    ids=[chunk["path"]],
                    embeddings=[embedding],
                    metadatas=[{
                        "chunk_path": chunk["path"],
                        "start_time": chunk["start_time"],
                        "end_time": chunk["end_time"],
                        "source_video": chunk["video_source"],
                        "start_time_fmt": format_time(chunk["start_time"]),
                        "end_time_fmt": format_time(chunk["end_time"]),
                        "caption": caption
                    }]
                )
            
            # Successfully processed all chunks; archive the source video
            INGESTION_STATE["details"] = "Archiving completed file..."
            shutil.move(str(video), str(Path(ARCHIVE_DIR) / video.name))
            
        except Exception as e:
            INGESTION_STATE["details"] = f"Error processing {video.name}: {e}"
            print(f"Error processing {video.name}: {e}")
            
    INGESTION_STATE["is_running"] = False
    INGESTION_STATE["progress_percent"] = 100
    INGESTION_STATE["message"] = "Ingestion Complete"
    INGESTION_STATE["details"] = "Vector Database is fully synced."
