import { useState, useRef } from "react";

export function Uploader() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true);
    } else if (e.type === "dragleave") {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFiles = async (files) => {
    const mp4Files = files.filter(f => f.name.toLowerCase().endsWith(".mp4"));
    if (mp4Files.length === 0) {
      setMessage("Please select .mp4 files only");
      return;
    }

    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    for (const file of mp4Files) {
      formData.append("files", file);
    }

    try {
      const res = await fetch("http://localhost:8080/api/upload", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(`SUCCESS: ${data.files.length} FILE(S) UPLOADED. CLICK "TRIGGER MANUAL INGEST" WHEN READY.`);
      } else {
        setMessage("UPLOAD FAILED.");
      }
    } catch (e) {
      console.error(e);
      setMessage("ERROR UPLOADING FILES.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div 
      className={`surveillance-panel p-8 flex flex-col items-center justify-center text-center w-full min-h-[160px] border-dashed border-2 cursor-pointer transition-colors ${isDragging ? "border-green-500 bg-green-500/10" : "border-surveillance-amber-dim bg-black/40 hover:bg-black/60"}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current && fileInputRef.current.click()}
    >
      <input 
        type="file" 
        multiple 
        accept="video/mp4" 
        className="hidden" 
        ref={fileInputRef}
        onChange={(e) => handleFiles(Array.from(e.target.files))}
      />
      
      {uploading ? (
        <div className="text-surveillance-highlight font-mono animate-pulse flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-600 animate-ping"></div>
          UPLOADING VECTORS...
        </div>
      ) : message ? (
        <div className={`font-mono ${message.includes("SUCCESS") ? "text-green-500" : "text-red-500"}`}>
          {message}
        </div>
      ) : (
        <>
          <div className="text-surveillance-amber mb-2">
            <svg className="w-10 h-10 opacity-80 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <h3 className="font-mono text-surveillance-highlight text-lg">UPLOAD VIDEO FEED</h3>
          <p className="font-sans text-xs text-surveillance-text mt-1 opacity-80 uppercase tracking-widest">
            Drag & Drop .MP4 Files Here
          </p>
        </>
      )}
    </div>
  );
}
