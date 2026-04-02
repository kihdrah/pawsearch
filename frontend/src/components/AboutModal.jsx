export function AboutModal({ onClose }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-[#0b1520] border border-slate-700/60 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto
                      shadow-[0_0_60px_rgba(6,182,212,0.08)] relative">

        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#0b1520] border-b border-slate-800 px-8 py-5 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-mono font-bold text-slate-100 tracking-widest uppercase">How PawSearch Works</h2>
            <p className="font-mono text-[10px] text-cyan-500 tracking-widest uppercase mt-1">
              Multimodal RAG · Natural Language Video Intelligence
            </p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors mt-1 flex-shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-8 py-6 space-y-8">

          {/* The Problem */}
          <div>
            <p className="text-slate-300 font-sans text-sm leading-relaxed">
              Finding a specific moment in hours of video footage requires manual scrubbing, perfect metadata tagging,
              or expensive custom computer vision. <strong className="text-slate-100">PawSearch replaces all of that</strong> with
              natural language: describe what you're looking for in plain English, and AI retrieves the exact moment —
              powered by a full Multimodal RAG pipeline built entirely from scratch.
            </p>
          </div>

          {/* Pipeline */}
          <div>
            <h3 className="font-mono text-xs text-slate-500 uppercase tracking-widest mb-4">The RAG Pipeline — 5 Steps</h3>
            <div className="space-y-3">
              {[
                {
                  step: '01', title: 'Temporal Chunking', tech: 'FFmpeg',
                  desc: 'Uploaded videos are sliced into precise 90-second clips. This temporal segmentation ensures the system can pinpoint the exact window where a searched action occurs, rather than returning an entire video.'
                },
                {
                  step: '02', title: 'Multimodal Embedding', tech: 'Gemini Embedding API',
                  desc: 'Each video chunk is natively analyzed by a multimodal AI model that watches the clip and converts the visual content — subjects, actions, environment, motion — into a high-dimensional numerical vector (embedding). No manual tags. No frame extraction.'
                },
                {
                  step: '03', title: 'Vector Indexing', tech: 'ChromaDB',
                  desc: 'Embeddings are persistently stored in a local Vector Database. This local-first architecture keeps all video data on-device, enabling instant sub-millisecond retrieval with zero cloud dependency.'
                },
                {
                  step: '04', title: 'Semantic Search', tech: 'Cosine Similarity',
                  desc: 'Your search query is embedded using the identical model. The system computes the cosine similarity between the query vector and every stored video embedding, returning the most semantically aligned clips — regardless of exact word matches.'
                },
                {
                  step: '05', title: 'Generative Match Reasoning', tech: 'LLM Inference',
                  desc: 'On demand, a generative language model contextualizes why a specific clip matched the query — providing a human-readable, actionable explanation of the semantic relationship between your search intent and the video content.'
                }
              ].map(({ step, title, tech, desc }) => (
                <div key={step} className="flex gap-4 p-4 bg-slate-900/50 border border-slate-800/60 rounded-xl group hover:border-cyan-900/50 transition-colors">
                  <div className="flex-shrink-0 font-mono text-2xl font-black text-slate-700 group-hover:text-cyan-900 transition-colors w-8 text-right">{step}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="font-mono text-sm font-bold text-slate-200">{title}</span>
                      <span className="font-mono text-[9px] text-cyan-500 bg-cyan-950/50 border border-cyan-800/50 px-2 py-0.5 rounded-full uppercase tracking-widest">{tech}</span>
                    </div>
                    <p className="text-xs font-sans text-slate-400 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PM Design Decisions */}
          <div>
            <h3 className="font-mono text-xs text-slate-500 uppercase tracking-widest mb-4">Key Product Decisions</h3>
            <div className="space-y-3">
              {[
                { q: 'Why 90-second chunks?', a: 'Balances temporal precision with embedding cost. Under 60s loses context; over 120s dilutes specificity of the match window.' },
                { q: 'Why local-first architecture?', a: 'Avoids cloud egress costs, ensures video privacy by default, and enables offline operation — critical for enterprise or personal use cases.' },
                { q: 'Why RAG over fine-tuning?', a: 'Fine-tuning requires labelled training data and retraining cycles. RAG lets the system generalize to any new video library instantly — zero retraining required.' }
              ].map(({ q, a }) => (
                <div key={q} className="p-3.5 bg-slate-900/30 border border-slate-800/40 rounded-xl">
                  <p className="font-mono text-xs font-bold text-slate-300 mb-1.5">{q}</p>
                  <p className="text-xs font-sans text-slate-500 leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div>
            <h3 className="font-mono text-xs text-slate-500 uppercase tracking-widest mb-3">Tech Stack</h3>
            <div className="flex flex-wrap gap-2">
              {[
                'React + Vite', 'FastAPI (Python)', 'ChromaDB', 'FFmpeg',
                'Gemini Multimodal Embeddings', 'Gemini Vision API', 'Cosine Similarity Search'
              ].map(t => (
                <span key={t} className="font-mono text-[10px] text-slate-400 bg-slate-800 border border-slate-700/50 px-3 py-1.5 rounded-full">
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Attribution */}
          <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row justify-between sm:items-end gap-5">
            <div>
              <p className="font-mono text-[10px] text-slate-600 uppercase tracking-widest mb-1">Designed &amp; Built by</p>
              <p className="font-mono text-lg font-black text-cyan-400 tracking-widest uppercase">Hardhik Potharaju</p>
              <p className="font-sans text-xs text-slate-500 mt-1">Product Manager · Adobe &nbsp;·&nbsp; Passionate about AI/ML Products</p>
              <div className="flex gap-3 mt-3">
                <a
                  href="https://www.linkedin.com/in/hardhikp/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[10px] uppercase tracking-widest text-cyan-600 hover:text-cyan-400
                             border border-cyan-800/50 hover:border-cyan-600 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                  LinkedIn
                </a>
                <a
                  href="https://github.com/kihdrah?tab=repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[10px] uppercase tracking-widest text-slate-500 hover:text-slate-300
                             border border-slate-700 hover:border-slate-500 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
                  GitHub
                </a>
              </div>
            </div>
            <button
              onClick={onClose}
              className="font-mono text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-slate-300
                         border border-slate-700 hover:border-slate-500 px-6 py-2.5 rounded-xl transition-colors w-full sm:w-auto text-center"
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
