import { useState } from 'react';

function getMatchTier(rank, score, topScore) {
  const ratio = topScore > 0 ? score / topScore : 0;
  if (rank === 0)          return { label: 'BEST MATCH',     color: 'text-emerald-400 border-emerald-500 bg-emerald-950/40', bar: 'bg-emerald-500' };
  if (ratio >= 0.95)       return { label: 'STRONG MATCH',   color: 'text-emerald-400 border-emerald-600 bg-emerald-950/30', bar: 'bg-emerald-500' };
  if (ratio >= 0.85)       return { label: 'LIKELY MATCH',   color: 'text-yellow-400 border-yellow-600 bg-yellow-950/40',   bar: 'bg-yellow-500' };
  return                          { label: 'POSSIBLE MATCH', color: 'text-cyan-400 border-cyan-700 bg-cyan-950/30',          bar: 'bg-cyan-500'   };
}

export function ResultCard({ result, query, rank, topScore }) {
  const [explainLoading, setExplainLoading] = useState(false);
  const [explanation, setExplanation] = useState(null);
  const [explainSource, setExplainSource] = useState(null);

  const handleExplain = async () => {
    if (!query) return;
    setExplainLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, chunk_path: result.chunk_path, similarity_score: result.similarity_score })
      });
      const data = await res.json();
      setExplanation(data.explanation);
      setExplainSource(data.source || "semantic");
    } catch {
      setExplanation("Network error — please check the backend is running.");
      setExplainSource("error");
    }
    setExplainLoading(false);
  };

  const rawPct   = Math.max(0, result.similarity_score * 100).toFixed(1);
  const tier     = getMatchTier(rank, result.similarity_score, topScore);
  const barWidth = topScore > 0 ? Math.round((result.similarity_score / topScore) * 100) : 0;
  const sourceFilename = (result.source_video || '').split('/').pop() || 'SOURCE_FILE';
  const caption  = result.caption || '';

  return (
    <div className="w-full bg-[#0b1520] border border-slate-700/40 rounded-2xl overflow-hidden
                    hover:border-cyan-700/50 transition-all duration-200 shadow-lg hover:shadow-cyan-900/10">
      <div className="flex flex-col md:flex-row">

        {/* ── LEFT: Video Player ─────────────────────────────── */}
        <div className="relative md:w-[360px] md:min-w-[360px] aspect-video bg-black flex-shrink-0 overflow-hidden">
          <video
            controls
            poster={`http://localhost:8080${result.thumbnail_url}`}
            className="w-full h-full object-cover"
            src={`http://localhost:8080/api/clip?path=${encodeURIComponent(result.chunk_path)}`}
            preload="none"
          />
          {/* Rank pill */}
          <div className="absolute top-2.5 left-2.5">
            <span className="font-mono text-[10px] font-bold bg-black/80 text-slate-300 border border-slate-600 px-2 py-0.5 rounded-full">
              #{rank + 1}
            </span>
          </div>
          {/* Timestamp bar */}
          <div className="absolute bottom-0 inset-x-0 px-3 py-1.5 bg-gradient-to-t from-black/90 to-transparent">
            <span className="font-mono text-[10px] text-cyan-300/80 tracking-wide">
              ⏱ {result.start_time_fmt} → {result.end_time_fmt}
            </span>
          </div>
        </div>

        {/* ── RIGHT: Metadata panel ───────────────────────────── */}
        <div className="flex-1 flex flex-col p-5 gap-4 min-w-0">

          {/* Row 1: Tier badge + score */}
          <div className="flex items-center justify-between gap-3">
            <span className={`font-mono text-xs font-bold px-3 py-1 rounded-full border ${tier.color}`}>
              {tier.label}
            </span>
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${tier.bar}`} style={{ width: `${barWidth}%` }} />
              </div>
              <span className="font-mono text-xs text-slate-400">{rawPct}%</span>
              <div className="relative group cursor-help">
                <span className="text-[10px] border border-slate-700 text-slate-500 px-1.5 py-0.5 rounded font-mono">?</span>
                <div className="hidden group-hover:block absolute right-0 top-6 w-72 p-3 bg-slate-900 border border-cyan-800/50
                                rounded-lg text-xs font-sans text-slate-300 leading-relaxed z-20 shadow-xl">
                  <p className="text-cyan-400 font-mono font-bold mb-1 text-[10px] uppercase">Cosine Similarity</p>
                  Your search query and this video clip were both converted into high-dimensional
                  mathematical vectors by the AI embedding model. This % is how geometrically
                  close those two vectors are — higher = more semantically aligned content.
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: AI Scene Caption (if available — the WOW moment) */}
          {caption ? (
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-3.5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[9px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
                  ◈ AI SCENE ANALYSIS
                </span>
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest border border-slate-700 px-1.5 py-0.5 rounded">
                  VISION MODEL
                </span>
              </div>
              <p className="text-sm font-sans text-slate-200 leading-relaxed italic">"{caption}"</p>
            </div>
          ) : (
            <div className="bg-slate-800/30 border border-slate-700/30 rounded-xl p-3 flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-600 italic">
                AI scene analysis not available. Re-ingest this video to generate a description.
              </span>
            </div>
          )}

          {/* Row 3: Source file + timestamp */}
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 truncate max-w-[70%]" title={sourceFilename}>
              <span className="text-slate-600 mr-1">FILE</span>{sourceFilename}
            </span>
            <span className="text-slate-600 whitespace-nowrap">90s clip</span>
          </div>

          {/* Row 4: AI Match Explainer */}
          <div className="mt-auto pt-2 border-t border-slate-800">
            {!explanation ? (
              <button
                onClick={handleExplain}
                disabled={explainLoading}
                className="w-full py-2.5 px-4 rounded-xl font-mono text-xs font-bold tracking-widest uppercase transition-all
                  border border-slate-700 bg-slate-800/40 text-slate-400
                  hover:bg-slate-700/60 hover:text-slate-200 hover:border-slate-500
                  disabled:opacity-50 disabled:cursor-not-allowed
                  flex items-center justify-center gap-2"
              >
                {explainLoading ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{animationDelay:'0ms'}}/>
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{animationDelay:'150ms'}}/>
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" style={{animationDelay:'300ms'}}/>
                    <span className="ml-2">AI REASONING...</span>
                  </>
                ) : (
                  <>◇ WHY DID THIS MATCH? — AI EXPLANATION</>
                )}
              </button>
            ) : (
              <div className="rounded-xl border overflow-hidden border-slate-700/50">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/60 border-b border-slate-700/40">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest">◇ AI MATCH REASONING</span>
                  <span className={`ml-auto text-[9px] font-mono px-2 py-0.5 rounded-full uppercase font-semibold ${
                    explainSource === 'error' ? 'bg-red-900/50 text-red-400' : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {explainSource === 'error' ? 'ERROR' : 'SEMANTIC INFERENCE'}
                  </span>
                  {explainSource !== 'error' && (
                    <button onClick={() => { setExplanation(null); setExplainSource(null); }}
                      className="ml-1 text-slate-600 hover:text-slate-300 text-[11px] transition-colors" title="Clear">✕</button>
                  )}
                </div>
                <div className="px-4 py-3 bg-slate-900/60">
                  <p className="text-sm font-sans text-slate-200 leading-relaxed">{explanation}</p>
                  {explainSource === 'error' && (
                    <button onClick={() => { setExplanation(null); setExplainSource(null); }}
                      className="mt-2 text-[10px] font-mono text-cyan-600 hover:text-cyan-400 uppercase tracking-widest">↺ RETRY</button>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
