import React, { useState, useEffect } from 'react';
import { SelectionPath, MarketCondition, ProbabilityStats, AssetDefinition, SessionConfig, ThresholdConfig, UploadedDataRow } from './types';
import { DECISION_TREE, getStatsForPath, ASSETS, DEFAULT_SESSION_TIMES } from './constants';
import TreeVisualizer from './components/TreeVisualizer';
import ScenarioBuilder from './components/ScenarioBuilder';
import StatsCard from './components/StatsCard';
import HourlyStats from './components/HourlyStats';
import CodeViewer from './components/CodeViewer';
import ReportView from './components/ReportView';
import DataGuide from './components/DataGuide';
import SettingsModal from './components/SettingsModal';
import DataSourceModal from './components/DataSourceModal';
import { analyzeScenario } from './services/geminiService';

const App: React.FC = () => {
  const [selection, setSelection] = useState<SelectionPath>({});
  const [selectedAsset, setSelectedAsset] = useState<AssetDefinition>(ASSETS[0]); // Default NQ
  const [sessionTimes, setSessionTimes] = useState<SessionConfig>(DEFAULT_SESSION_TIMES);
  const [lookbackPeriod, setLookbackPeriod] = useState<number>(20); // Default 20 days
  const [thresholds, setThresholds] = useState<ThresholdConfig>({ asiaRetrace: 0.5, londonRetrace: 0.5 });
  
  // Data State
  const [uploadedData, setUploadedData] = useState<UploadedDataRow[] | null>(null);
  const [currentStats, setCurrentStats] = useState<ProbabilityStats | null>(null);
  
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showScript, setShowScript] = useState(false);
  const [showDataGuide, setShowDataGuide] = useState(false);
  const [showDataSource, setShowDataSource] = useState(false);

  const handleSelectionUpdate = (key: keyof SelectionPath, value: MarketCondition) => {
    const newSelection = { ...selection, [key]: value };
    // Clear downstream logic simplified for Pre-London
    setSelection(newSelection);
  };

  // Dynamic Stats Fetcher
  useEffect(() => {
    const pathValues = Object.values(selection).join('-') || 'ROOT';
    // Pass uploadedData to generator
    const stats = getStatsForPath(pathValues, selectedAsset.ticker, uploadedData || undefined);
    setCurrentStats(stats);
    
    // AI Analysis Trigger
    if (selection.asiaRange && selection.londonOpen) {
        setIsAnalyzing(true);
        const timer = setTimeout(async () => {
            const analysis = await analyzeScenario(selection, selectedAsset, sessionTimes, lookbackPeriod, thresholds);
            setAiAnalysis(analysis);
            setIsAnalyzing(false);
        }, 1000);
        return () => clearTimeout(timer);
    }
  }, [selection, selectedAsset, sessionTimes, lookbackPeriod, thresholds, uploadedData]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500 selection:text-white app-interface">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
                <span className="font-bold text-lg tracking-tight text-slate-100 block leading-none">NQ Quant Backtester</span>
                <span className="text-[10px] text-slate-500 font-mono uppercase">Interactive Probability Model</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
             {/* Data Source Button */}
             <button
                onClick={() => setShowDataSource(true)}
                className={`group flex items-center gap-2 px-3 py-1.5 rounded border text-xs font-bold uppercase tracking-wider transition-all ${uploadedData ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500 hover:bg-yellow-500/20'}`}
             >
                <span className={`w-1.5 h-1.5 rounded-full ${uploadedData ? 'bg-emerald-500' : 'bg-yellow-500 animate-pulse'}`}></span>
                {uploadedData ? 'Data: Imported' : 'Data: Simulated'}
             </button>

             <button
                onClick={() => setShowDataGuide(true)}
                className="text-xs font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-1"
             >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Help
             </button>

            {/* Asset Selector */}
            <div className="relative group">
                <select 
                    className="appearance-none bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-md py-2 pl-3 pr-8 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer hover:bg-slate-700 transition-colors"
                    value={selectedAsset.ticker}
                    onChange={(e) => {
                        const asset = ASSETS.find(a => a.ticker === e.target.value);
                        if (asset) setSelectedAsset(asset);
                    }}
                >
                    {ASSETS.map(a => (
                        <option key={a.ticker} value={a.ticker}>{a.ticker} - {a.name}</option>
                    ))}
                </select>
            </div>

            <div className="h-6 w-px bg-slate-800 mx-1"></div>

            <button 
              onClick={() => setShowScript(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-all border border-transparent hover:border-slate-700"
            >
              <svg className="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
              Python Script
            </button>

            <button 
                onClick={handlePrint}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-md text-sm font-medium shadow-lg shadow-indigo-900/20 transition-all flex items-center gap-2"
            >
                PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="max-w-[1800px] mx-auto px-4 py-6 h-[calc(100vh-4rem)] overflow-hidden">
        <div className="grid grid-cols-12 gap-6 h-full">
          
          {/* Left: Inputs */}
          <div className="col-span-3 bg-slate-900/50 rounded-xl border border-slate-800 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-800 bg-slate-900">
              <h2 className="font-semibold text-slate-200">Scenario Builder</h2>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <ScenarioBuilder 
                selection={selection} 
                onUpdate={handleSelectionUpdate} 
                sessionTimes={sessionTimes}
                onUpdateTimes={setSessionTimes}
                lookbackPeriod={lookbackPeriod}
                onUpdateLookback={setLookbackPeriod}
                thresholds={thresholds}
                onUpdateThresholds={setThresholds}
              />
            </div>
          </div>

          {/* Center: Visualizer */}
          <div className="col-span-6 flex flex-col gap-6 h-full overflow-hidden">
            <TreeVisualizer data={DECISION_TREE} selection={selection} />
            
            <div className="bg-slate-900 rounded-xl border border-slate-800 p-5 flex-1 overflow-y-auto custom-scrollbar">
               <div className="flex items-center gap-2 mb-3">
                  <div className={`w-2 h-2 rounded-full ${isAnalyzing ? 'bg-indigo-500 animate-ping' : 'bg-indigo-500'}`}></div>
                  <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider">AI Quantitative Analysis</h3>
               </div>
               <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed whitespace-pre-line">
                   {aiAnalysis || <span className="text-slate-500 italic">Configure scenarios to generate AI analysis...</span>}
               </div>
            </div>
          </div>

          {/* Right: Stats */}
          <div className="col-span-3 flex flex-col gap-6 h-full overflow-y-auto custom-scrollbar pr-1">
            <StatsCard 
                stats={currentStats} 
                assetName={selectedAsset.ticker} 
                isSimulated={!uploadedData}
            />
            {currentStats && <HourlyStats data={currentStats.hourlyStats} />}
          </div>
        
        </div>
      </main>

      {/* Modals */}
      <CodeViewer 
        isOpen={showScript} 
        onClose={() => setShowScript(false)} 
        selection={selection}
        asset={selectedAsset}
        times={sessionTimes}
        lookback={lookbackPeriod}
        thresholds={thresholds}
      />
      
      <DataGuide 
        isOpen={showDataGuide}
        onClose={() => setShowDataGuide(false)}
      />

      <DataSourceModal
        isOpen={showDataSource}
        onClose={() => setShowDataSource(false)}
        onDataLoaded={setUploadedData}
      />

      <ReportView 
        asset={selectedAsset}
        selection={selection}
        stats={currentStats}
        aiAnalysis={aiAnalysis}
        sessionTimes={sessionTimes}
        lookbackPeriod={lookbackPeriod}
        thresholds={thresholds}
      />

    </div>
  );
};

export default App;
