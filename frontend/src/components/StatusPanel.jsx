import { useEffect, useState } from "react";

export function StatusPanel({ onIngestStarted, onStatusUpdate }) {
  const [status, setStatus] = useState({ indexed_chunks: 0 });
  const [ingesting, setIngesting] = useState(false);
  const [ingestState, setIngestState] = useState(null);
  const [showPurgeConfirm, setShowPurgeConfirm] = useState(false);
  const [purging, setPurging] = useState(false);

  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:8080/api/status");
      const data = await res.json();
      setStatus(data);
      if (onStatusUpdate) onStatusUpdate(data.indexed_chunks);
      
      const pRes = await fetch("http://localhost:8080/api/ingest/progress");
      const pData = await pRes.json();
      setIngestState(pData);
      
      if (pData.is_running && !ingesting) {
        setIngesting(true);
      } else if (!pData.is_running && ingesting) {
        setIngesting(false);
        onIngestStarted(); // reload
      }
    } catch (e) {
      console.error("Polling failed", e);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 1500);
    return () => clearInterval(interval);
  }, [ingesting]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 1500);
    return () => clearInterval(interval);
  }, [ingesting]);

  const handlePurge = async () => {
    setPurging(true);
    try {
      await fetch("http://localhost:8080/api/clear", { method: "DELETE" });
      setStatus({ indexed_chunks: 0 });
      onIngestStarted(); // notify parent to reload
    } catch (e) {
      console.error(e);
    }
    setPurging(false);
    setShowPurgeConfirm(false);
  };

  return (
    <>
      {/* Purge Confirmation Modal */}
      {showPurgeConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="surveillance-panel p-8 max-w-md w-full border border-red-500/50 shadow-[0_0_30px_rgba(220,38,38,0.2)]">
            <h2 className="text-xl font-mono text-red-500 font-bold mb-4 flex items-center gap-2">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              WARNING: PURGE DATABASE
            </h2>
            <p className="font-sans text-sm text-red-200/80 mb-6">
              This action will instantly delete all extracted video chunks and perfectly wipe the local ChromaDB semantic vector space. Are you absolutely sure?
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowPurgeConfirm(false)}
                className="flex-1 px-4 py-2 border border-surveillance-text text-surveillance-text hover:bg-surveillance-text/10 uppercase font-mono text-sm transition-colors"
                disabled={purging}
              >
                Cancel
              </button>
              <button 
                onClick={handlePurge}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-mono text-sm uppercase transition-colors"
                disabled={purging}
              >
                {purging ? "Wiping..." : "Confirm Purge"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ingestion Progress Overlay Modal */}
      {ingestState && ingestState.is_running && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in p-4">
          <div className="surveillance-panel p-8 max-w-lg w-full border border-surveillance-amber shadow-[0_0_30px_rgba(255,145,0,0.15)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-surveillance-amber/10 rounded-full blur-3xl"></div>
            <h2 className="text-xl font-mono text-surveillance-highlight mb-4 flex items-center gap-3">
              <svg className="w-6 h-6 animate-spin text-surveillance-amber" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              SYSTEM INGESTION RUNNING
            </h2>
            <div className="w-full bg-black h-2 rounded overflow-hidden mb-3 border border-surveillance-text/20">
              <div 
                className="bg-surveillance-amber h-full transition-all duration-500 ease-out" 
                style={{ width: `${ingestState.progress_percent}%` }}
              ></div>
            </div>
            <p className="text-surveillance-amber font-mono text-sm tracking-wide">[{ingestState.progress_percent}%] {ingestState.message}</p>
            <p className="text-surveillance-text font-mono text-xs opacity-70 mt-2 line-clamp-2">{ingestState.details}</p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-6 font-mono text-sm border-t border-surveillance-amber-dim pt-4 mt-8 w-full max-w-5xl">
        <div className="flex flex-col">
          <span className="text-surveillance-text opacity-50 text-xs">SYSTEM STATUS</span>
          <span className="text-green-500 flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            ONLINE
          </span>
        </div>
        
        <div className="flex flex-col">
          <span className="text-surveillance-text opacity-50 text-xs">VECTORS INDEXED</span>
          <span className="text-surveillance-highlight text-lg leading-none">{status.indexed_chunks}</span>
        </div>
        
        <div className="ml-auto flex gap-3">
          <button 
            onClick={() => setShowPurgeConfirm(true)}
            disabled={ingesting || purging}
            className="text-red-500 border border-red-900/50 bg-red-950/20 hover:bg-red-900/40 hover:border-red-500 hover:text-red-400 px-6 py-2 rounded transition-colors uppercase tracking-widest text-xs font-bold disabled:opacity-50"
          >
            PURGE DB
          </button>
        </div>
      </div>
    </>
  );
}
