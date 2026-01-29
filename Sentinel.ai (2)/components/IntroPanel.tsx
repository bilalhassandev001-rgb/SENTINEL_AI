import React from 'react';

interface IntroPanelProps {
  onDismiss: () => void;
}

export const IntroPanel: React.FC<IntroPanelProps> = ({ onDismiss }) => {
  return (
    <div className="mb-6 bg-gradient-to-r from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-5 relative shadow-lg animate-[fadeIn_0.5s_ease-out]">
      <button 
        onClick={onDismiss}
        className="absolute top-3 right-3 text-slate-500 hover:text-white transition-colors p-1"
        aria-label="Dismiss intro"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      
      <div className="flex items-start gap-4">
        <div className="hidden sm:flex shrink-0 w-10 h-10 rounded-full bg-cyan-900/30 items-center justify-center border border-cyan-500/20">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
           </svg>
        </div>
        <div>
          <h3 className="text-white font-bold text-base mb-1">Welcome to Sentinel.AI</h3>
          <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
            Sentinel is your expert risk reasoning engine. 
            <span className="text-cyan-400 font-medium"> Upload an image</span> or <span className="text-cyan-400 font-medium">describe a situation</span> to simulate how hidden risks might escalate into failures.
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 font-medium uppercase tracking-wide flex-wrap">
             <span>Get Started:</span>
             <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300 border border-slate-700">Type a query</span>
             <span>or</span>
             <span className="bg-slate-800 px-2 py-0.5 rounded text-slate-300 border border-slate-700">Tap a suggestion</span>
          </div>
        </div>
      </div>
    </div>
  );
};
