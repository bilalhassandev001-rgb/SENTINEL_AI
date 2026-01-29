import React, { useState, useRef, useEffect } from 'react';

interface InputFormProps {
  onAnalyze: (text: string, imageFile: File | null) => void;
  isAnalyzing: boolean;
}

const SUGGESTIONS = [
  "Simulate how this leak could escalate",
  "What is the worst-case outcome here?",
  "Analyze the failure chain in this image",
  "Identify immediate vs. long-term risks",
  "Check this scene for safety hazards"
];

export const InputForm: React.FC<InputFormProps> = ({ onAnalyze, isAnalyzing }) => {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Suggestion Logic
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [userHasInteracted, setUserHasInteracted] = useState(false);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    if (userHasInteracted || isAnalyzing) return;

    const interval = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setSuggestionIndex((prev) => (prev + 1) % SUGGESTIONS.length);
        setIsFading(false);
      }, 300); // Wait for fade out
    }, 4000);

    return () => clearInterval(interval);
  }, [userHasInteracted, isAnalyzing]);

  const handleSuggestionClick = () => {
    setText(SUGGESTIONS[suggestionIndex]);
    setUserHasInteracted(true);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (!userHasInteracted) setUserHasInteracted(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setUserHasInteracted(true);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text && !file) return;
    onAnalyze(text, file);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 overflow-hidden flex flex-col">
      <div className="h-2 w-full bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600"></div>
      <div className="p-6 md:p-8 flex-grow flex flex-col">
        <h2 className="text-lg font-black text-slate-100 mb-8 flex items-center uppercase tracking-widest">
          <span className="bg-slate-800 p-2.5 rounded-xl mr-4 border border-slate-700 shadow-xl">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
             </svg>
          </span>
          Terminal
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Text Input */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label htmlFor="report" className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
                Environment Report
              </label>
              
              {!userHasInteracted && !isAnalyzing && (
                 <button
                   type="button"
                   onClick={handleSuggestionClick}
                   className={`text-[11px] text-cyan-500 hover:text-cyan-400 font-black transition-opacity duration-300 flex items-center gap-1.5 ${isFading ? 'opacity-0' : 'opacity-100'}`}
                 >
                   <span>AUTO-FILL:</span>
                   <span className="border-b border-cyan-500/30">
                     "{SUGGESTIONS[suggestionIndex]}"
                   </span>
                 </button>
              )}
            </div>
            <textarea
              id="report"
              className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-5 text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500/50 transition-all h-40 resize-none text-base leading-relaxed font-light shadow-inner"
              placeholder="Input textual diagnostics..."
              value={text}
              onChange={handleTextChange}
              disabled={isAnalyzing}
            />
          </div>

          {/* Image Input */}
          <div className="space-y-3">
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest ml-1">
              Visual Telemetry
            </label>
            
            {!file ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed border-slate-800 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer bg-slate-950/30 hover:bg-slate-900/50 hover:border-cyan-600/50 transition-all group min-h-[160px] ${isAnalyzing ? 'pointer-events-none opacity-50' : ''}`}
              >
                <div className="w-14 h-14 rounded-2xl bg-slate-900 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-2xl border border-slate-800">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-500 group-hover:text-cyan-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-sm font-black text-slate-400 group-hover:text-slate-200 uppercase tracking-widest">Upload Scan</p>
              </div>
            ) : (
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 group shadow-2xl">
                <img src={previewUrl!} alt="Preview" className="w-full h-56 object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent pointer-events-none"></div>
                <button
                  type="button"
                  onClick={clearFile}
                  disabled={isAnalyzing}
                  className="absolute top-4 right-4 p-2.5 bg-slate-900/90 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all backdrop-blur-xl shadow-2xl ring-1 ring-white/10"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                <div className="absolute bottom-4 left-5 pointer-events-none">
                    <p className="text-xs text-white/60 font-mono truncate max-w-[240px] tracking-tight">{file.name}</p>
                </div>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={(!text && !file) || isAnalyzing}
              className={`w-full py-5 px-8 rounded-2xl font-black text-xs tracking-[0.25em] uppercase flex items-center justify-center space-x-4 transition-all transform duration-300 shadow-2xl
                ${(!text && !file) || isAnalyzing 
                  ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed border border-slate-700/50 shadow-none' 
                  : 'bg-white text-slate-950 hover:bg-cyan-500 hover:text-white shadow-cyan-900/20 active:scale-[0.98]'
                }`}
            >
              {isAnalyzing ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Computing...</span>
                </>
              ) : (
                <>
                  <span>Initialize Analysis</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};