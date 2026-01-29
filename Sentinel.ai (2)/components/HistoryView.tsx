import React, { useState, useMemo } from 'react';
import { HistoryRecord } from '../types';

interface HistoryViewProps {
  history: HistoryRecord[];
  onDelete: (id: string) => void;
}

const formatDate = (timestamp: number) => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
};

const getPostureColors = (posture: string) => {
  if (posture.includes('High')) {
    return { bg: 'bg-red-500/10', border: 'border-red-500/50', text: 'text-red-400', badge: 'bg-red-500' };
  } else if (posture.includes('Moderate')) {
    return { bg: 'bg-amber-500/10', border: 'border-amber-500/50', text: 'text-amber-400', badge: 'bg-amber-500' };
  } else {
    return { bg: 'bg-emerald-500/10', border: 'border-emerald-500/50', text: 'text-emerald-400', badge: 'bg-emerald-500' };
  }
};

export const HistoryView: React.FC<HistoryViewProps> = ({ history, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPosture, setFilterPosture] = useState<string>('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredHistory = useMemo(() => {
    return history.filter(record => {
      const matchesSearch = 
        record.inputText.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.analysis.escalationPathway.worstCredibleOutcome.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterPosture === 'ALL' || record.analysis.riskPosture.includes(filterPosture);

      return matchesSearch && matchesFilter;
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [history, searchTerm, filterPosture]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.5s_ease-out]">
      
      {/* Controls Header */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-850 p-4 rounded-xl border border-slate-800 shadow-lg">
        <div className="relative w-full md:w-auto md:flex-1 max-w-md">
          <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search scenarios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>
        
        <div className="flex gap-2">
          {['ALL', 'High', 'Moderate', 'Low'].map((level) => (
            <button
              key={level}
              onClick={() => setFilterPosture(level)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all whitespace-nowrap border ${
                filterPosture === level 
                  ? 'bg-slate-700 text-white border-slate-500 shadow-md' 
                  : 'bg-slate-900 text-slate-500 border-slate-800 hover:bg-slate-800'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Records List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredHistory.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500">
            <p className="text-lg font-medium">No records found</p>
            <p className="text-sm opacity-60">Adjust filters or start a new simulation.</p>
          </div>
        ) : (
          filteredHistory.map((record) => {
            const colors = getPostureColors(record.analysis.riskPosture);
            const isExpanded = expandedId === record.id;

            return (
              <div 
                key={record.id} 
                className={`bg-slate-850 rounded-2xl border transition-all duration-300 overflow-hidden shadow-xl hover:shadow-2xl ${
                  isExpanded ? 'border-cyan-500/50 shadow-cyan-900/10 lg:col-span-2' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Card Header (Always Visible) */}
                <div 
                  className="p-5 cursor-pointer flex flex-col gap-4 relative overflow-hidden group"
                  onClick={() => toggleExpand(record.id)}
                >
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${colors.bg.replace('/10', '')} transition-colors`}></div>
                  
                  <div className="flex justify-between items-start pl-3">
                    <div className="flex flex-col gap-1 pr-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{formatDate(record.timestamp)}</span>
                      <h3 className="text-sm font-semibold text-slate-200 line-clamp-1">{record.analysis.escalationPathway.worstCredibleOutcome}</h3>
                    </div>
                    <div className={`shrink-0 px-2 py-1 rounded text-[10px] font-bold border ${colors.bg} ${colors.text} ${colors.border}`}>
                      {record.analysis.riskPosture.replace(' Escalation Potential', '')}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pl-3 mt-1">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500 uppercase">Input Type</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        {record.inputText && <span className="text-xs text-slate-400">Text</span>}
                        {record.inputImage && (
                          <span className="flex items-center gap-1 text-xs text-cyan-400">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                              </svg>
                              Image
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ml-auto transition-transform duration-300" style={{ transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Collapsible Content */}
                <div 
                  className={`grid transition-all duration-500 ease-in-out ${
                    isExpanded ? 'grid-rows-[1fr] opacity-100 border-t border-slate-800' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="p-6 bg-slate-900/30 space-y-6">
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        <div className="space-y-4">
                           <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Input Context</h4>
                              <p className="text-sm text-slate-300 bg-slate-900 p-3 rounded-lg border border-slate-800 italic">
                                "{record.inputText || 'Image Analysis'}"
                              </p>
                              {record.inputImage && (
                                <img src={`data:image/jpeg;base64,${record.inputImage}`} alt="Input" className="mt-3 h-32 rounded-lg object-cover border border-slate-800 opacity-80 hover:opacity-100 transition-opacity" />
                              )}
                           </div>
                        </div>

                        <div className="space-y-4">
                           <div>
                              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Escalation Justification</h4>
                              <p className="text-sm text-slate-300 leading-relaxed">{record.analysis.riskPostureJustification}</p>
                           </div>
                           
                           {record.visualization && (
                             <div>
                                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Simulation Visual</h4>
                                <div className="rounded-lg overflow-hidden border border-slate-700/50 bg-slate-900">
                                  <img src={record.visualization} alt="Hazard Map" className="w-full object-cover" />
                                </div>
                             </div>
                           )}
                        </div>

                      </div>

                      {/* Footer Actions */}
                      <div className="flex justify-end pt-4 border-t border-slate-800 gap-3">
                         <button 
                           onClick={(e) => { e.stopPropagation(); onDelete(record.id); }}
                           className="text-xs text-red-400 hover:text-red-300 hover:underline px-3 py-2"
                         >
                           Delete Simulation Record
                         </button>
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
