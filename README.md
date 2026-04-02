<div align="center">

# 🐾 PawSearch

### Natural Language Video Intelligence — Multimodal RAG in Action

**Search your videos like Google. Describe what's happening — AI finds the exact moment.**

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_DB-FF6B35?style=flat-square)](https://www.trychroma.com)
[![Gemini](https://img.shields.io/badge/Gemini-Multimodal_Embeddings-4285F4?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev)

*Built by [Hardhik Potharaju](https://www.linkedin.com/in/hardhikp/) · Product Manager @ Adobe*

</div>

---

## What is PawSearch?

PawSearch is a **personal AI project** that demonstrates the full Multimodal RAG (Retrieval-Augmented Generation) pipeline applied to video search.

Instead of manually scrubbing footage or relying on metadata tags, you simply describe what you're looking for in plain English:

> *"orange cat sitting on the floor"* → AI finds the exact 90-second window

No keyword matching. No tags. Pure semantic understanding powered by multimodal AI embeddings.

**Built to demonstrate:** Applied AI product thinking, full-stack ML system design, and end-to-end RAG architecture — from raw video to natural language search.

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
│  🗄️  ChromaDB Vector Store ──────► Persisted locally               │
└─────────────────────────────────────────────────────────────────────┘
                                │
                                │  SEARCH PIPELINE
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│  💬 Natural Language Query                                          │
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
| **90-second chunk size** | Balances temporal precision with embedding cost. Under 60s loses action context; over 120s dilutes match specificity. |
| **Local-first architecture** | All video data stays on-device. No cloud egress costs, full privacy by default, offline capable. |
| **RAG over fine-tuning** | Zero labelled training data required. Generalizes to any new video library instantly without retraining. |
| **Cosine similarity** | Directionally measures semantic alignment regardless of vector magnitude — ideal for embedding space search. |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS |
| Backend API | FastAPI (Python 3.10+) |
| AI Embeddings | Google Gemini Embedding API (`gemini-embedding-2-preview`) |
| AI Vision | Google Gemini Vision (`gemini-flash-lite-latest`) |
| Vector Database | ChromaDB (local persistent) |
| Video Processing | FFmpeg |

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- **Python 3.10+** — [python.org/downloads](https://www.python.org/downloads/)
- **Node.js 18+** — [nodejs.org](https://nodejs.org/)
- **FFmpeg** — Install via Homebrew: `brew install ffmpeg`
- **Google Gemini API Key** — Get one free at [aistudio.google.com](https://aistudio.google.com/)

---

### 1. Clone the Repository

```bash
git clone https://github.com/kihdrah/pawsearch.git
cd pawsearch
```

### 2. Set Up the Backend

```bash
cd pawsearch/backend

# Create and activate a Python virtual environment
python3 -m venv venv
source venv/bin/activate          # macOS/Linux
# venv\Scripts\activate           # Windows

# Install Python dependencies
pip install -r requirements.txt

# Configure your Gemini API key
cp .env.example .env
# Open .env and replace 'your_gemini_api_key_here' with your actual key
```

### 3. Set Up the Frontend

```bash
cd pawsearch/frontend
npm install
```

### 4. Run the Application

**Terminal 1 — Start the backend:**
```bash
cd pawsearch/backend
source venv/bin/activate
uvicorn main:app --reload --port 8080
```

**Terminal 2 — Start the frontend:**
```bash
cd pawsearch/frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Usage

### Step 1: Upload a Video
Drag and drop an `.mp4` file into the upload zone.

### Step 2: Index Your Videos
Click **"Index My Videos"** — the system will:
1. Chunk the video into 90-second clips (FFmpeg)
2. Generate a multimodal embedding for each clip (Gemini)
3. Generate an AI scene description per clip (Gemini Vision)
4. Store everything in the local vector database (ChromaDB)

*This takes 1–2 minutes per video on the first run.*

### Step 3: Search
Type a natural language description of what you're looking for. Results are ranked by cosine similarity and annotated with:
- **Match tier** (BEST / STRONG / LIKELY / POSSIBLE)
- **AI Scene Analysis** — what the AI saw in the clip
- **Match Explanation** — why the AI matched this clip to your query

---

## Project Structure

```
pawsearch/
├── backend/
│   ├── main.py          # FastAPI app & API endpoints
│   ├── ingest.py        # Video chunking, embedding, captioning pipeline
│   ├── search.py        # Vector similarity search
│   ├── requirements.txt # Python dependencies
│   └── .env.example     # Environment variable template
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                    # Main app + search state
│   │   └── components/
│   │       ├── ResultCard.jsx         # YouTube-style result card
│   │       ├── Uploader.jsx           # Drag & drop video upload
│   │       ├── SearchBar.jsx          # Search input
│   │       ├── StatusPanel.jsx        # Ingestion progress + purge
│   │       ├── AboutModal.jsx         # How It Works modal
│   │       └── TutorialBlock.jsx      # Tutorial mode explainers
│   ├── public/logo.png
│   └── package.json
│
└── data/                # Auto-created on first run (gitignored)
    ├── videos/          # Uploaded source videos
    ├── chunks/          # 90-second video clips
    ├── archive/         # Processed source videos
    └── chroma_db/       # Local vector database
```

---

## What "Multimodal RAG" Means

Traditional search engines match keywords. PawSearch uses **Retrieval-Augmented Generation (RAG)** applied to video:

1. **Retrieval** — The AI embedding model "watches" each video clip and converts what it sees into a mathematical vector. When you search, your query becomes a vector too. The system finds clips whose vectors are geometrically closest to your query vector.

2. **Augmented** — Retrieved clips are augmented with contextual metadata: AI scene descriptions, timestamps, and similarity scores.

3. **Generation** — A language model generates a human-readable explanation of *why* the retrieved clip matched your search intent.

This is the same architectural pattern used in enterprise AI products like Google's NotebookLM, GitHub Copilot, and Adobe Firefly's asset search — applied to personal video.

---

## Roadmap

- [ ] Sliding window chunking with overlap for better boundary detection
- [ ] Hybrid search: vector similarity + keyword on AI captions
- [ ] Sub-clip timestamp precision (pinpoint seconds, not 90s windows)
- [ ] Auto-ingest file watcher (agentic pipeline)
- [ ] Multi-collection support for video library namespacing
- [ ] Cloud deployment guide (Railway + Vercel)

---

## About

Built by **[Hardhik Potharaju](https://www.linkedin.com/in/hardhikp/)** — Product Manager at Adobe with a focus on AI/ML products.

This project was built to go beyond strategy and roadmaps into hands-on understanding of the AI stack that powers modern intelligent products. Every architectural decision in this codebase reflects product thinking: *why* this technology, *what tradeoffs* were made, and *how* a user experiences the underlying AI.

> *"The best AI PMs understand the stack deeply enough to make the right tradeoffs — not just describe the vision."*

---

<div align="center">

⭐ **Star this repo if it was useful** · [Connect on LinkedIn](https://www.linkedin.com/in/hardhikp/)

</div>
