import React from 'react';
import { SafetyAnalysisResult } from '../types';

interface AnalysisViewProps {
  result: SafetyAnalysisResult;
  visualization?: string | null;
  isGeneratingVisual?: boolean;
  onReset: () => void;
}

const PostureBadge: React.FC<{ posture: string }> = ({ posture = "" }) => {
  let colorClass = 'bg-slate-800 text-slate-400 border-slate-700';
  let dotColor = 'bg-slate-500';

  if (posture.includes('High')) {
    colorClass = 'bg-red-500/10 text-red-500 border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.1)]';
    dotColor = 'bg-red-500';
  } else if (posture.includes('Moderate')) {
    colorClass = 'bg-amber-500/10 text-amber-500 border-amber-500/20 shadow-[0_0_40px_rgba(245,158,11,0.1)]';
    dotColor = 'bg-amber-500';
  } else if (posture.includes('Low')) {
    colorClass = 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.1)]';
    dotColor = 'bg-emerald-500';
  }

  return (
    <div className={`inline-flex items-center gap-6 px-8 py-4 rounded-2xl border ${colorClass} transition-all duration-700`}>
      <span className={`relative flex h-4 w-4`}>
        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`}></span>
        <span className={`relative inline-flex rounded-full h-4 w-4 ${dotColor}`}></span>
      </span>
      <span className="font-black uppercase tracking-[0.3em] text-lg">{posture || "Processing"}</span>
    </div>
  );
};

const TimelineNode: React.FC<{ title: string; description: string; isLast?: boolean; colorClass: string; textColorClass: string; dotColorClass: string }> = ({ 
  title, 
  description, 
  isLast, 
  colorClass,
  textColorClass,
  dotColorClass
}) => (
  <div className="relative pl-12 md:pl-0 md:flex gap-12 pb-12 md:pb-0 last:pb-0 group">
    {!isLast && (
      <div className="absolute left-5 top-14 bottom-0 w-px bg-gradient-to-b from-slate-700 to-transparent md:hidden"></div>
    )}
    
    {!isLast && (
       <div className="hidden md:block absolute top-14 left-1/2 w-px h-16 bg-gradient-to-b from-slate-700 to-transparent -ml-px z-0"></div>
    )}

    <div className="w-full relative z-10">
      <div className={`flex items-start md:items-center gap-8 bg-slate-900/40 p-8 md:p-10 rounded-[2.5rem] border border-slate-800/60 transition-all duration-500 hover:border-slate-600/50 ${isLast ? 'bg-slate-800/20 border-slate-700/40 shadow-2xl ring-1 ring-white/5' : ''}`}>
         <div className={`shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center border-2 ${colorClass} bg-slate-950 shadow-2xl`}>
            {isLast ? (
               <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${textColorClass}`} viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
               </svg>
            ) : (
               <div className={`w-3 h-3 rounded-full ${dotColorClass} shadow-[0_0_10px_currentColor]`}></div>
            )}
         </div>

         <div className="flex-1">
           <h4 className={`text-sm font-black uppercase tracking-[0.2em] mb-3 ${textColorClass}`}>
             {title}
           </h4>
           <p className="text-lg text-slate-300 leading-relaxed font-light">{description}</p>
         </div>
      </div>
    </div>
  </div>
);


export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, visualization, isGeneratingVisual, onReset }) => {
  if (!result) return null;

  return (
    <div className="space-y-12 w-full animate-fade-in">
      
      {/* 1. Header Card: Primary Diagnosis */}
      <div className="bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl p-10 md:p-16 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 blur-[120px] -mr-48 -mt-48"></div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 mb-12">
          <PostureBadge posture={result.riskPosture} />
          <div className="flex items-center gap-3">
             <span className="text-[10px] text-slate-600 font-black tracking-[0.5em] uppercase bg-slate-950 px-5 py-2.5 rounded-full border border-slate-800/50">L.E.P.S. ACTIVE</span>
          </div>
        </div>
        <div className="bg-slate-950/80 p-8 md:p-12 rounded-[2rem] border-l-8 border-slate-700 shadow-inner ring-1 ring-white/5">
           <h3 className="text-[10px] text-slate-500 uppercase font-black mb-4 tracking-[0.4em]">Integrated Risk Synthesis</h3>
           <p className="text-white text-2xl md:text-3xl font-light leading-tight tracking-tight">{result.riskPostureJustification}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
        
        {/* 2. Logic & Evidence (Left Column) */}
        <div className="xl:col-span-5 space-y-12">
           
           <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 shadow-2xl p-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-cyan-500/5 blur-[60px]"></div>
              <h3 className="text-xs uppercase tracking-[0.4em] font-black text-cyan-600 mb-8 flex items-center gap-4">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                 </svg>
                 Causal Logic
              </h3>
              <p className="text-lg text-slate-300 leading-relaxed font-light">
                 {result.plausibilityReasoning}
              </p>
           </div>

           <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 shadow-2xl p-10">
              <h3 className="text-xs uppercase tracking-[0.4em] font-black text-amber-600 mb-8 flex items-center gap-4">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
                 Observable Signals
              </h3>
              <ul className="space-y-6">
                 {(result.earlyWarningIndicators || []).map((indicator, idx) => (
                    <li key={idx} className="flex items-start gap-6 bg-slate-950/50 p-6 rounded-2xl border border-slate-800/40 group hover:border-amber-600/30 transition-all">
                       <span className="text-amber-500 mt-2 shrink-0 bg-amber-500/10 p-1.5 rounded-full ring-4 ring-amber-500/5"><div className="w-2 h-2 bg-amber-500 rounded-full"></div></span>
                       <span className="text-lg text-slate-300 font-light group-hover:text-white transition-colors">{indicator}</span>
                    </li>
                 ))}
              </ul>
           </div>

           {(isGeneratingVisual || visualization) && (
            <div className="bg-slate-900 rounded-[2.5rem] border border-slate-800 shadow-2xl overflow-hidden group border-purple-900/10">
               <div className="p-8 border-b border-slate-800/50 flex justify-between items-center bg-slate-950/20">
                  <h3 className="text-xs uppercase tracking-[0.4em] font-black text-purple-500 flex items-center gap-4">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                     </svg>
                     Rendered Simulation
                  </h3>
               </div>
               <div className="bg-black flex items-center justify-center min-h-[400px]">
                  {isGeneratingVisual ? (
                     <div className="flex flex-col items-center">
                        <div className="w-14 h-14 border-[6px] border-slate-900 border-t-purple-600 rounded-full animate-spin mb-6"></div>
                        <span className="text-xs text-slate-600 font-black tracking-[0.5em] animate-pulse">GENERATING OUTCOME MAP...</span>
                     </div>
                  ) : visualization ? (
                     <img src={visualization} alt="Outcome Map" className="w-full max-h-[800px] object-cover opacity-80 transition-opacity hover:opacity-100" />
                  ) : null}
               </div>
            </div>
           )}

        </div>

        {/* 3. Escalation Pathway (Right Column) */}
        <div className="xl:col-span-7">
           <div className="bg-slate-900 rounded-[3rem] border border-slate-800 shadow-2xl p-10 md:p-16 h-full relative overflow-hidden">
              <div className="absolute bottom-0 right-0 w-full h-full bg-gradient-to-br from-transparent via-transparent to-blue-500/5"></div>
              <h3 className="text-xs uppercase tracking-[0.4em] font-black text-slate-600 mb-14 pb-8 border-b border-slate-800/80 flex items-center gap-4">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                 </svg>
                 Escalation Sequence
              </h3>
              
              <div className="space-y-10 md:space-y-12">
                 <TimelineNode 
                    title="Emergent Condition" 
                    description={result.escalationPathway.immediate}
                    colorClass="border-emerald-600 shadow-emerald-900/10"
                    textColorClass="text-emerald-500"
                    dotColorClass="bg-emerald-500"
                 />
                 <TimelineNode 
                    title="Compounding Vectors" 
                    description={result.escalationPathway.nearTerm}
                    colorClass="border-cyan-600 shadow-cyan-900/10"
                    textColorClass="text-cyan-500"
                    dotColorClass="bg-cyan-500"
                 />
                 <TimelineNode 
                    title="Systemic Failure" 
                    description={result.escalationPathway.longTerm}
                    colorClass="border-orange-600 shadow-orange-900/10"
                    textColorClass="text-orange-500"
                    dotColorClass="bg-orange-500"
                 />
                 <TimelineNode 
                    title="Terminal Outcome" 
                    description={result.escalationPathway.worstCredibleOutcome}
                    colorClass="border-red-600 shadow-red-900/20"
                    textColorClass="text-red-500"
                    dotColorClass="bg-red-500"
                    isLast={true}
                 />
              </div>

              {/* Reset Action */}
              <div className="mt-20 pt-12 border-t border-slate-800 flex justify-center">
                <button 
                  onClick={onReset}
                  className="group relative inline-flex items-center gap-4 px-12 py-5 bg-white text-slate-950 rounded-[2.5rem] font-black text-xs tracking-[0.3em] uppercase hover:bg-cyan-500 hover:text-white transition-all shadow-2xl active:scale-95"
                >
                  <span>New Analysis Request</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transition-transform group-hover:rotate-180 duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};