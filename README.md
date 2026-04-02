<div align="center">

# 🐾 PawSearch

### Natural Language Video Intelligence — Multimodal RAG in Action

**Search your videos like Google. Describe what's happening — AI finds the exact moment.**

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_DB-FF6B35?style=flat-square)](https://www.trychroma.com)
[![Gemini](https://img.shields.io/badge/Gemini-Multimodal_Embeddings-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)

*Built by [Hardhik Potharaju](https://www.linkedin.com/in/hardhikp/) · Senior Product Manager @ Adobe*

</div>

---

## What is PawSearch?

PawSearch is a **personal AI project** that demonstrates the full Multimodal RAG (Retrieval-Augmented Generation) pipeline applied to video search.

Instead of manually scrubbing footage or relying on metadata tags, you simply describe what you're looking for in plain English:

> *"orange cat sitting on the floor"* → AI finds the exact 90-second window

No keyword matching. No tags. Pure semantic understanding powered by multimodal AI embeddings.

---

## ⚡ Quick Start (For Technical Users)

> **Prerequisites:** Python 3.10+, Node.js 18+, FFmpeg, free Gemini API key

```bash
# 1. Clone
git clone https://github.com/kihdrah/pawsearch.git
cd pawsearch

# 2. Backend
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # then open .env and paste your API key

# 3. Frontend (new terminal tab)
cd ../frontend
npm install

# 4. Run both
# Terminal 1:  cd backend && source venv/bin/activate && uvicorn main:app --reload --port 8080
# Terminal 2:  cd frontend && npm run dev

# Open: http://localhost:5173
```

**→ Jump to [Getting Your API Key](#getting-your-api-key-free-2-minutes) if you need one.**

---

## Getting Your API Key (Free — 2 Minutes)

PawSearch uses Google's Gemini AI to understand your videos. The API is **completely free** for personal use.

1. Go to **[aistudio.google.com](https://aistudio.google.com/)** ← click this
2. Sign in with any Google account
3. Click **"Get API Key"** → **"Create API key"**
4. Copy the key (starts with `AIza...`)
5. Open the file `backend/.env` in any text editor
6. Replace `your_gemini_api_key_here` with the key you copied
7. Save the file

That's it. The key is free, gives you generous usage limits, and stays only on your computer.

> **Privacy note:** Your API key and your videos never leave your machine. PawSearch runs entirely locally.

---

## Full Setup Guide

### What You Need (Install Once)

| Tool | What it does | Install |
|---|---|---|
| **Python 3.10+** | Runs the AI backend | [python.org/downloads](https://www.python.org/downloads/) |
| **Node.js 18+** | Runs the web interface | [nodejs.org](https://nodejs.org/) |
| **FFmpeg** | Splits videos into clips | Mac: `brew install ffmpeg` · Windows: [ffmpeg.org](https://ffmpeg.org/download.html) |
| **Gemini API Key** | Powers the AI understanding | [aistudio.google.com](https://aistudio.google.com/) — free |

> **On Windows?** Replace `source venv/bin/activate` with `venv\Scripts\activate` in all commands below.

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/kihdrah/pawsearch.git
cd pawsearch
```

### Step 2 — Set Up the Backend

```bash
cd backend

# Create a Python environment (keeps dependencies isolated)
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install all required packages
pip install -r requirements.txt

# Set up your API key
cp .env.example .env
```

Now open the `.env` file (it's inside the `backend` folder) in any text editor and change:
```
GEMINI_API_KEY=your_gemini_api_key_here
```
to your actual key:
```
GEMINI_API_KEY=AIzaSy...your_real_key_here
```

### Step 3 — Set Up the Frontend

```bash
cd ../frontend
npm install
```

### Step 4 — Run the Application

You need **two terminal windows open at the same time**.

**Terminal 1 — AI Backend:**
```bash
cd backend
source venv/bin/activate        # Windows: venv\Scripts\activate
uvicorn main:app --reload --port 8080
```
You'll see: `Uvicorn running on http://127.0.0.1:8080` ✅

**Terminal 2 — Web Interface:**
```bash
cd frontend
npm run dev
```
You'll see: `Local: http://localhost:5173` ✅

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## How to Use PawSearch

### Step 1 — Upload a Video
Drag and drop any `.mp4` file into the upload area. Home security footage, phone recordings, anything works.

### Step 2 — Index Your Videos
Click **"Index My Videos"**. The system will:
1. Split the video into 90-second clips (FFmpeg)
2. AI "watches" each clip and converts it into a searchable vector (Gemini Embeddings)
3. AI generates a text description of each clip (Gemini Vision)
4. Stores everything locally in a vector database (ChromaDB)

*First run takes 1–3 minutes per video. Progress is shown on screen.*

### Step 3 — Search in Plain English
Type what you're looking for — like you'd describe it to a friend:
- `"orange cat sitting near the bowl"`
- `"cat walking toward the door"`
- `"cat yawning or stretching"`

Results appear ranked by match relevance with:
- **Match tier**: BEST / STRONG / LIKELY / POSSIBLE
- **AI Scene Analysis**: what the AI saw in that clip
- **Inline video player**: watch the exact moment
- **Match Explanation**: why the AI matched this clip to your query

---

## How It Works — The RAG Pipeline

```
┌─────────────────────────────────────────────────────────────────────┐
│                         INGESTION PIPELINE                          │
│                                                                     │
│  📹 Video Upload                                                    │
│       │                                                             │
│       ▼                                                             │
│  ✂️  FFmpeg Chunking ──────► 90-second clips                       │
│       │                                                             │
│       ▼                                                             │
│  🧠 Gemini Multimodal Embedding ──► High-dimensional vector        │
│       │                                                             │
│       ▼                                                             │
│  👁️  Gemini Vision Captioning ──► "Orange cat near food bowl"     │
│       │                                                             │
│       ▼                                                             │
│  🗄️  ChromaDB Vector Store ──────► Persisted locally               │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                │  SEARCH PIPELINE
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│  💬 Natural Language Query ("cat eating from bowl")                 │
│       │                                                             │
│       ▼                                                             │
│  🧠 Gemini Text Embedding ────► Query vector                       │
│       │                                                             │
│       ▼                                                             │
│  📐 Cosine Similarity Search ─► Ranked video clips                 │
│       │                                                             │
│       ▼                                                             │
│  ✨ LLM Match Reasoning ──────► "Why this matched" explanation     │
└─────────────────────────────────────────────────────────────────────┘
```

### Key Product Decisions

| Decision | Rationale |
|---|---|
| **90-second chunk size** | Balances precision with embedding cost. Under 60s loses action context; over 120s dilutes match specificity. |
| **Local-first architecture** | All video data stays on-device. No cloud costs, full privacy, works offline. |
| **RAG over fine-tuning** | Zero labelled training data required. Generalizes to any video library instantly without retraining. |
| **Cosine similarity** | Measures semantic alignment regardless of vector magnitude — ideal for embedding space retrieval. |
| **Captions at ingest time** | One-time cost per clip. Users see AI descriptions instantly in results with no extra wait. |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS |
| Backend API | FastAPI (Python 3.10+) |
| AI Embeddings | Google Gemini Embedding API |
| AI Vision / LLM | Google Gemini Flash Lite |
| Vector Database | ChromaDB (local persistent) |
| Video Processing | FFmpeg |

---

## Troubleshooting

**"ffmpeg: command not found"**
- Mac: run `brew install ffmpeg` (requires [Homebrew](https://brew.sh))
- Windows: download from [ffmpeg.org](https://ffmpeg.org/download.html) and add to PATH

**"ModuleNotFoundError"**
- Make sure you activated the virtual environment: `source venv/bin/activate`
- Then re-run `pip install -r requirements.txt`

**"API key not valid"**
- Double-check the key in `backend/.env` — no extra spaces or quotes
- Make sure you generated the key at [aistudio.google.com](https://aistudio.google.com/) (not Google Cloud Console)

**"Search bar is locked / grey"**
- You need to upload AND index a video first. The search bar unlocks automatically after indexing completes.

**Explanation says "timed out"**
- This is a free-tier API rate limit. Click **RETRY** — it will work on the second attempt.

---

## Roadmap

- [ ] Sliding window chunking with overlap for better boundary detection
- [ ] Hybrid search: vector similarity + keyword on AI captions
- [ ] Sub-clip timestamp precision (pinpoint the exact second)
- [ ] Auto-ingest file watcher (agentic pipeline — no manual trigger needed)
- [ ] Cloud deployment (Railway + Vercel) for hosted demo
- [ ] Multi-collection support for separate video libraries

---

## About

Built by **[Hardhik Potharaju](https://www.linkedin.com/in/hardhikp/)** — Senior Product Manager at Adobe with a focus on AI/ML product development.

This project was built to go beyond strategy and roadmaps into hands-on understanding of the full AI engineering stack — from raw video to natural language retrieval. Every architectural decision reflects product thinking: *why* this technology, *what tradeoffs* were made, and *how* a user experiences the underlying AI.

> *"The best AI PMs understand the stack deeply enough to make the right tradeoffs — not just describe the vision."*

---

<div align="center">

⭐ **Star this repo if it was useful** · [Connect on LinkedIn](https://www.linkedin.com/in/hardhikp/)

</div>
