import React, { useState, useEffect } from 'react';
import { SelectionPath, AssetDefinition, SessionConfig, ThresholdConfig } from '../types';
import { generatePythonScript } from '../utils/pythonGenerator';

interface CodeViewerProps {
  isOpen: boolean;
  onClose: () => void;
  // Context required to regenerate code
  selection: SelectionPath;
  asset: AssetDefinition;
  times: SessionConfig;
  lookback: number;
  thresholds: ThresholdConfig;
}

type DataSource = 'local' | 'drive' | 'live' | 'databento';

const CodeViewer: React.FC<CodeViewerProps> = ({ isOpen, onClose, selection, asset, times, lookback, thresholds }) => {
  const [dataSource, setDataSource] = useState<DataSource>('local');
  const [code, setCode] = useState("");
  const [databentoKey, setDatabentoKey] = useState("");

  useEffect(() => {
    if (isOpen) {
        const newCode = generatePythonScript(selection, asset, times, lookback, dataSource, databentoKey, thresholds);
        setCode(newCode);
    }
  }, [isOpen, dataSource, selection, asset, times, lookback, databentoKey, thresholds]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950 rounded-t-xl">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                </svg>
             </div>
             <div>
                <h3 className="text-lg font-semibold text-slate-100">Python Statistical Model</h3>
                <p className="text-xs text-slate-500 font-mono">scipy.stats analysis generator</p>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
             {/* Data Source Toggle */}
             <div className="flex items-center bg-slate-950 rounded-md border border-slate-800 p-1">
                <button 
                    onClick={() => setDataSource('local')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors ${dataSource === 'local' ? 'bg-slate-700 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Local CSV
                </button>
                <button 
                    onClick={() => setDataSource('drive')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors ${dataSource === 'drive' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Drive
                </button>
                <button 
                    onClick={() => setDataSource('live')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${dataSource === 'live' ? 'bg-emerald-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <span className={`w-1.5 h-1.5 rounded-full bg-white ${dataSource === 'live' ? 'animate-pulse' : ''}`}></span>
                    Live (Yahoo)
                </button>
                <button 
                    onClick={() => setDataSource('databento')}
                    className={`px-3 py-1 text-xs font-medium rounded transition-colors flex items-center gap-1 ${dataSource === 'databento' ? 'bg-orange-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    <span className={`w-1.5 h-1.5 rounded-full bg-white ${dataSource === 'databento' ? 'animate-pulse' : ''}`}></span>
                    Databento
                </button>
             </div>

            <button 
                onClick={handleCopy}
                className="px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded transition-colors flex items-center gap-2"
            >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                Copy
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#0d1117] relative">
            
            {/* Databento API Input Banner */}
            {dataSource === 'databento' && (
                <div className="bg-orange-900/20 border-b border-orange-500/30 p-3 flex items-center gap-3 justify-center backdrop-blur-sm sticky top-0 z-10">
                    <span className="text-xs font-bold text-orange-500 uppercase">API KEY REQUIRED:</span>
                    <input 
                        type="password" 
                        placeholder="Paste your Databento API Key here..."
                        value={databentoKey}
                        onChange={(e) => setDatabentoKey(e.target.value)}
                        className="bg-slate-900 border border-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded w-96 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/50 transition-all"
                    />
                    <span className="text-[10px] text-slate-500">Key is injected into code below but not saved.</span>
                </div>
            )}

            <div className="flex-1 overflow-auto p-6 custom-scrollbar">
                <pre className="text-sm font-mono leading-relaxed">
                    <code className="language-python text-slate-300">
                        {code.split('\n').map((line, i) => (
                            <div key={i} className="table-row">
                                <span className="table-cell text-slate-700 select-none pr-4 text-right w-8 border-r border-slate-800/50 mr-4">{i + 1}</span>
                                <span className="table-cell pl-4">{line}</span>
                            </div>
                        ))}
                    </code>
                </pre>
            </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950 rounded-b-xl text-xs text-slate-500 flex justify-between items-center">
            <span className="flex items-center gap-2">
                {dataSource === 'drive' && (
                    <>
                        <svg className="w-3 h-3 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" /></svg>
                        <span className="text-yellow-500/80">Ensure CSV is in 'My Drive/TradingData/'</span>
                    </>
                )}
                {dataSource === 'live' && (
                    <>
                        <svg className="w-3 h-3 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" /></svg>
                        <span className="text-emerald-500/80">Downloads last 5 days via yfinance (limited)</span>
                    </>
                )}
                {dataSource === 'databento' && (
                    <>
                        <svg className="w-3 h-3 text-orange-500" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" /></svg>
                        <span className="text-orange-500/80">Requires valid GLBX.MDP3 subscription.</span>
                    </>
                )}
                {dataSource === 'local' && (
                    <span>Using local file path</span>
                )}
            </span>
            <div className="flex gap-2 items-center">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Ready to run</span>
            </div>
        </div>

      </div>
    </div>
  );
};

export default CodeViewer;