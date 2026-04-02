import { useState, useEffect } from 'react';
import { SearchBar } from './components/SearchBar';
import { ResultCard } from './components/ResultCard';
import { StatusPanel } from './components/StatusPanel';
import { Uploader } from './components/Uploader';
import { TutorialBlock } from './components/TutorialBlock';
import { AboutModal } from './components/AboutModal';

function App() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState(null);
  const [indexedCount, setIndexedCount] = useState(-1);
  const [tutorialMode, setTutorialMode] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [lastQuery, setLastQuery] = useState("");

  useEffect(() => {
    // Initial status check to determine demo mode
    fetch("http://localhost:8080/api/status")
      .then(r => r.json())
      .then(d => setIndexedCount(d.indexed_chunks))
      .catch(() => setIndexedCount(0));
  }, []);

  const handleSearch = async (query) => {
    setLoading(true);
    setSearched(true);
    setError(null);
    setResults([]);
    setLastQuery(query);
    
    try {
      const res = await fetch("http://localhost:8080/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, n_results: 6 })
      });
      
      if (!res.ok) throw new Error("Search request failed");
      const data = await res.json();
      setResults(data.results || []);
    } catch (err) {
      console.error(err);
      setError("Failed to communicate with search backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleIngestStarted = () => {
    console.log("Ingestion started - vectors should increase shortly");
  };

  const handleIngest = async () => {
    try {
      await fetch("http://localhost:8080/api/ingest", { method: "POST" });
    } catch (e) {
      console.error("Ingest trigger error", e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-950 p-6 overscroll-none">
      <header className="w-full max-w-5xl flex justify-between items-end mb-16 border-b border-surveillance-amber-dim pb-4 mt-8">
        <div className="flex items-center gap-4">
          <img src="/logo.png" alt="PawSearch Logo" className="w-12 h-12 object-contain drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
          <div>
            <h1 className="text-4xl font-sans font-black tracking-tight text-surveillance-highlight drop-shadow-md">
              PAWSEARCH
            </h1>
            <p className="font-mono text-[10px] md:text-xs text-surveillance-text mt-1 opacity-70 tracking-widest uppercase">
              Natural Language Video Intelligence &nbsp;·&nbsp; Multimodal RAG
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowAbout(true)}
            className="hidden md:block font-mono text-xs font-bold text-surveillance-text hover:text-surveillance-amber transition-colors uppercase tracking-widest"
          >
            [ HOW IT WORKS ]
          </button>
          
          <div className="flex items-center gap-2 border-l border-surveillance-amber-dim pl-4">
            <span className={`font-mono text-xs font-bold transition-colors uppercase tracking-wider ${tutorialMode ? 'text-cyan-400' : 'text-surveillance-text'}`}>
              TUTORIAL MODE
            </span>
            <button 
              onClick={() => setTutorialMode(!tutorialMode)}
              className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${tutorialMode ? 'bg-cyan-500' : 'bg-surveillance-panel border border-surveillance-amber-dim'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${tutorialMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
            </button>
          </div>
        </div>
      </header>

      <main className="w-full max-w-4xl flex-1 flex flex-col gap-16 mt-8">
        
        {/* STEP 1: Upload Flow */}
        <div className="w-full flex flex-col gap-4 animate-fade-in delay-100">
          <h2 className="font-mono text-surveillance-highlight tracking-widest uppercase mb-2 border-b border-surveillance-amber-dim/50 pb-3 flex items-center">
            <span className="text-cyan-500 mr-3 font-bold">STEP 01 //</span> INGESTION PIPELINE
          </h2>
          <TutorialBlock title="Chunking & Upload" visible={tutorialMode}>
            Raw footage is too long for AI to understand at once. When you upload a video, the backend uses FFmpeg to cut it into bite-sized 90-second <strong>chunks</strong> so the AI can pinpoint the exact moment an activity happens.
          </TutorialBlock>
          
          <div className="flex flex-col gap-4 w-full relative z-10">
            <Uploader />
            <button 
              onClick={handleIngest} 
              className="w-full text-surveillance-highlight border border-surveillance-amber-dim bg-surveillance-amber-dim/20 hover:bg-surveillance-panel hover:text-surveillance-amber py-4 rounded transition-colors uppercase tracking-widest text-sm font-bold shadow-lg shadow-black/50"
            >
              TRIGGER MANUAL INGEST
            </button>
          </div>
        </div>

        {/* STEP 2: Search Flow */}
        <div className="w-full flex flex-col gap-4 animate-fade-in delay-200">
          <h2 className="font-mono text-surveillance-highlight tracking-widest uppercase mb-2 border-b border-surveillance-amber-dim/50 pb-3 flex items-center">
            <span className="text-cyan-500 mr-3 font-bold">STEP 02 //</span> SEMANTIC RETRIEVAL
          </h2>
          <TutorialBlock title="Semantic Search & Vector Space" visible={tutorialMode}>
            When you type "white cat walking," you aren't searching for file names. A <strong>Transformer model</strong> coverts your sentence into an embedding vector (a coordinate in high-dimensional <strong>Vector Space</strong>). The system then measures the <strong>Cosine Distance</strong> to find which video chunk is mathematically closest to your text!
          </TutorialBlock>
          <SearchBar onSearch={handleSearch} loading={loading} disabled={indexedCount <= 0} />
        </div>

        {/* Results Area */}
        {loading && (
          <div className="flex flex-col gap-4 mt-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-full h-40 bg-surveillance-panel rounded-xl border border-surveillance-amber-dim/30 animate-pulse flex">
                <div className="w-[380px] min-w-[380px] bg-slate-800/50 rounded-l-xl" />
                <div className="flex-1 p-5 flex flex-col gap-3">
                  <div className="h-3 w-32 bg-slate-700/60 rounded" />
                  <div className="h-4 w-56 bg-slate-700/40 rounded" />
                  <div className="h-1 w-full bg-slate-800 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        )}
        
        {error && (
          <div className="text-center font-mono text-red-500 mt-8 border border-red-900/50 bg-red-950/20 p-4 rounded">
            ERROR: {error}
          </div>
        )}

        {!loading && searched && results.length === 0 && !error && (
          <div className="text-center font-mono opacity-60 mt-12 text-lg">
            NO MATCHING VECTORS FOUND — TRY A DIFFERENT QUERY
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="mt-12 w-full animate-fade-in">
            <div className="border-b border-surveillance-text/30 pb-2 mb-6 flex flex-col md:flex-row md:items-baseline justify-between gap-4">
              <h2 className="text-2xl font-mono tracking-wider text-surveillance-highlight">
                <span className="text-green-500 font-bold">{results.length}</span> MATCHES FOUND
              </h2>
              <span className="text-surveillance-text font-mono text-sm uppercase opacity-70">
                Ranked by Vector Similarity
              </span>
            </div>
            
            <TutorialBlock title="Decoding the Results" visible={tutorialMode}>
              The <strong>Match %</strong> tells us how close the video's embedding vector was to your search text's vector. A high percentage means a high <strong>Cosine Similarity</strong>—they occupy almost the exact same point in the vector space, meaning the AI natively <em>"saw"</em> exactly what you asked for!
            </TutorialBlock>

            <div className="flex flex-col gap-4">
              {results.map((r, i) => (
                <ResultCard 
                  key={i} 
                  result={r} 
                  query={lastQuery} 
                  rank={i}
                  topScore={results[0]?.similarity_score || 1}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      <div className="w-full max-w-5xl">
        <TutorialBlock title="Ingestion & Vector Database (RAG)" visible={tutorialMode}>
          Clicking "Ingest" below triggers the <strong>Multimodal Model</strong>. It natively watches each video chunk and outputs a massive list of numbers (an embedding) representing the visual content. We store these vectors in a local <strong>ChromaDB Vector Database</strong> so they can be semantically searched instantly later.
        </TutorialBlock>
      </div>

      <StatusPanel 
        onIngestStarted={handleIngestStarted} 
        onStatusUpdate={(c) => setIndexedCount(c)}
      />

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </div>
  );
}

export default App;
