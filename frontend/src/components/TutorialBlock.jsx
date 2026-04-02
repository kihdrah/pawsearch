export function TutorialBlock({ title, children, visible }) {
  if (!visible) return null;
  
  return (
    <div className="bg-cyan-900/10 border border-cyan-500/30 border-l-4 border-l-cyan-400 p-5 my-6 shadow-[0_0_15px_rgba(0,255,204,0.1)] rounded-r-lg backdrop-blur-sm animate-fade-in relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/5 rounded-full blur-3xl transform translate-x-12 -translate-y-12"></div>
      
      <div className="flex items-center gap-3 mb-3">
        <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h4 className="text-cyan-400 uppercase font-mono tracking-widest text-sm font-bold">{title}</h4>
      </div>
      
      <div className="space-y-3 font-sans text-sm text-cyan-100/80 leading-relaxed tracking-wide relative z-10">
        {children}
      </div>
    </div>
  );
}
