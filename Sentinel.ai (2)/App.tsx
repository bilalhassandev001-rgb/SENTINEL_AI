import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InputForm } from './components/InputForm';
import { AnalysisView } from './components/AnalysisView';
import { HistoryView } from './components/HistoryView';
import { IntroPanel } from './components/IntroPanel';
import { analyzeSafetyData, generateRiskVisualization } from './services/geminiService';
import { SafetyAnalysisResult, HistoryRecord } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'analyze' | 'history'>('analyze');
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<SafetyAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [visualization, setVisualization] = useState<string | null>(null);
  const [isGeneratingVisual, setIsGeneratingVisual] = useState(false);
  const [showIntro, setShowIntro] = useState(false);
  
  // Key to force-reset the InputForm component state
  const [formKey, setFormKey] = useState(0);

  // History State with safe loading
  const [history, setHistory] = useState<HistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem('sentinel_history_v2');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to load history:", e);
      return [];
    }
  });

  // Safe History Saving - Quota management
  useEffect(() => {
    try {
      localStorage.setItem('sentinel_history_v2', JSON.stringify(history));
    } catch (e) {
      console.warn("Storage quota exceeded. History might not be fully saved.", e);
      if (history.length > 50) {
        setHistory(prev => prev.slice(0, 40));
      }
    }
  }, [history]);

  // Check for first-time visitor
  useEffect(() => {
    const hasVisited = localStorage.getItem('sentinel_has_visited');
    if (!hasVisited) {
      setShowIntro(true);
    }
  }, []);

  const handleDismissIntro = () => {
    setShowIntro(false);
    localStorage.setItem('sentinel_has_visited', 'true');
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
    setVisualization(null);
    setIsAnalyzing(false);
    setIsGeneratingVisual(false);
    setFormKey(prev => prev + 1); // Force remount of InputForm to clear its internal state
    
    // Smooth scroll back to input area
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToHistory = (
    text: string, 
    image: string | undefined, 
    analysisResult: SafetyAnalysisResult
  ) => {
    const newRecord: HistoryRecord = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      inputText: text,
      inputImage: image,
      analysis: analysisResult,
      visualization: null
    };

    setHistory(prev => [newRecord, ...prev]);
    return newRecord.id;
  };

  const updateHistoryVisualization = (id: string, visualUrl: string) => {
    setHistory(prev => prev.map(record => 
      record.id === id ? { ...record, visualization: visualUrl } : record
    ));
  };

  const deleteRecord = (id: string) => {
    setHistory(prev => prev.filter(r => r.id !== id));
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(',')[1]; 
        resolve(base64Data);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async (text: string, imageFile: File | null) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setVisualization(null);
    
    if (showIntro) handleDismissIntro();
    if (activeTab !== 'analyze') setActiveTab('analyze');

    try {
      let imageBase64: string | undefined = undefined;
      let mimeType: string | undefined = undefined;

      if (imageFile) {
        imageBase64 = await convertFileToBase64(imageFile);
        mimeType = imageFile.type;
      }

      const analysisResult = await analyzeSafetyData(text, imageBase64, mimeType);
      setResult(analysisResult);
      setIsAnalyzing(false); 

      try {
        const recordId = addToHistory(text, imageBase64, analysisResult);
        if (analysisResult.earlyWarningIndicators.length > 0) {
          setIsGeneratingVisual(true);
          generateRiskVisualization(analysisResult.earlyWarningIndicators, analysisResult.escalationPathway.worstCredibleOutcome)
            .then(img => {
              if (img) {
                setVisualization(img);
                updateHistoryVisualization(recordId, img);
              }
            })
            .catch(err => console.error("Visual generation error:", err))
            .finally(() => setIsGeneratingVisual(false));
        }
      } catch (historyErr) {
        console.error("Failed to add to history:", historyErr);
      }
    } catch (err: any) {
      console.error("Error during analysis:", err);
      setError(err.message || "An unexpected error occurred during analysis.");
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 selection:bg-cyan-500/30 selection:text-cyan-200 font-sans text-slate-100 flex flex-col">
      <Header />
      
      <main className="w-full max-w-[2000px] mx-auto px-4 md:px-12 2xl:px-24 py-10 lg:py-16 flex-grow pb-32">
        
        {/* Hero Section */}
        <div className="text-center mb-12 lg:mb-20">
          <h2 className="text-5xl md:text-7xl 2xl:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-slate-100 to-slate-500 mb-8 tracking-tighter">
            SENTINEL<span className="text-cyan-500">.</span>AI
          </h2>
          <p className="text-slate-400 max-w-4xl mx-auto text-lg md:text-xl 2xl:text-2xl leading-relaxed mb-12 font-light">
            An advanced risk reasoning platform that simulates the escalation of environmental, technological, and organizational hazards in real-time.
          </p>
          
          <div className="inline-flex bg-slate-900/50 p-2 rounded-[2rem] border border-slate-800 shadow-2xl backdrop-blur-xl">
            <button
              onClick={() => setActiveTab('analyze')}
              className={`px-12 py-4 rounded-3xl text-sm font-black uppercase tracking-widest transition-all ${
                activeTab === 'analyze' 
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_30px_rgba(8,145,178,0.3)]' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Start Simulation
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-12 py-4 rounded-3xl text-sm font-black uppercase tracking-widest transition-all flex items-center gap-4 ${
                activeTab === 'history' 
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_30px_rgba(8,145,178,0.3)]' 
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              Logs
              <span className="bg-slate-950/80 text-[10px] px-3 py-1 rounded-full text-cyan-400 ring-1 ring-slate-700">{history.length}</span>
            </button>
          </div>
        </div>

        {activeTab === 'analyze' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-start animate-fade-in">
            {/* Sidebar: Optimized for Ultra-wide */}
            <div className="lg:col-span-4 xl:col-span-3 space-y-8 lg:sticky lg:top-24">
              {showIntro && <IntroPanel onDismiss={handleDismissIntro} />}
              <div className="shadow-2xl shadow-cyan-950/40 rounded-3xl overflow-hidden ring-1 ring-white/5">
                <InputForm key={formKey} onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
              </div>
            </div>

            {/* Results: Maximum horizontal space for logic density */}
            <div className="lg:col-span-8 xl:col-span-9 min-h-[600px] w-full min-w-0">
              {error && (
                <div className="bg-red-500/5 border border-red-500/20 rounded-[2.5rem] p-12 md:p-16 text-center animate-pulse mb-12 shadow-2xl">
                  <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-10 ring-8 ring-red-500/5">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <h3 className="text-red-400 font-black text-3xl uppercase tracking-widest mb-4">Critical Fault</h3>
                  <p className="text-red-300/60 mt-4 text-lg max-w-2xl mx-auto leading-relaxed mb-8">{error}</p>
                  <button 
                    onClick={handleReset}
                    className="inline-flex items-center gap-3 px-8 py-3 bg-red-500/20 text-red-400 border border-red-500/30 rounded-2xl font-bold uppercase text-xs tracking-widest hover:bg-red-500/30 transition-all"
                  >
                    Reset Terminal
                  </button>
                </div>
              )}

              {result ? (
                <div className="animate-fade-in pb-12">
                  <AnalysisView 
                    result={result} 
                    visualization={visualization} 
                    isGeneratingVisual={isGeneratingVisual} 
                    onReset={handleReset}
                  />
                </div>
              ) : !isAnalyzing && (
                <div className="h-full min-h-[500px] flex flex-col items-center justify-center text-slate-700 border-2 border-dashed border-slate-800/50 rounded-[3rem] p-16 bg-slate-900/10 backdrop-blur-sm transition-all hover:border-slate-700/50">
                   <div className="w-20 h-20 rounded-3xl bg-slate-900/80 flex items-center justify-center mb-8 shadow-xl border border-slate-800">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                   </div>
                   <p className="text-2xl font-bold text-slate-500 mb-3 tracking-tight">Awaiting Input Diagnostics</p>
                   <p className="text-base text-slate-600 max-w-md text-center">Provide operational data or visual evidence in the command terminal to the left.</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="w-full animate-fade-in max-w-[1400px] mx-auto pb-24">
            <HistoryView history={history} onDelete={deleteRecord} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;