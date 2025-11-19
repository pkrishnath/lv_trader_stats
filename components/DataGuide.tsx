import React from 'react';

interface DataGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const DataGuide: React.FC<DataGuideProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950 rounded-t-xl">
            <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Data Export & Setup Guide
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-8">
            
            {/* Section 1: Timeframe */}
            <section className="space-y-3">
                <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-wider">1. TradingView Timeframe Selection</h4>
                <div className="bg-slate-950 p-4 rounded border border-slate-800 flex gap-4">
                    <div className="flex-1">
                        <p className="text-sm text-slate-300 mb-2">For accurate intraday session analysis, you must export high-resolution data.</p>
                        <ul className="space-y-2 text-sm">
                            <li className="flex items-center gap-2 text-emerald-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                <strong>Recommended: 1 Minute (1m)</strong>
                            </li>
                            <li className="flex items-center gap-2 text-yellow-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                <span>Acceptable: 5 Minute (5m)</span>
                            </li>
                            <li className="flex items-center gap-2 text-red-400">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                <span>Avoid: 1 Hour or Daily (Too imprecise)</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* Section 2: Export Steps */}
            <section className="space-y-3">
                <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-wider">2. How to Export</h4>
                <ol className="list-decimal list-inside text-sm text-slate-300 space-y-2 marker:text-slate-500">
                    <li>Open your asset chart (e.g., NQ1!) in TradingView.</li>
                    <li>Set timeframe to <strong>1 Minute</strong>.</li>
                    <li>Click the dropdown menu on the top-right (hamburger icon) -> <strong>Export Chart Data...</strong></li>
                    <li>Format: <strong>ISO Time</strong> (Important for parsing).</li>
                    <li>Click Export and save as CSV.</li>
                </ol>
            </section>

            {/* Section 3: Google Drive */}
            <section className="space-y-3">
                <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-wider">3. Google Drive Integration</h4>
                <div className="bg-indigo-900/20 p-4 rounded border border-indigo-500/30">
                    <p className="text-sm text-slate-300 mb-3">The Python script generator includes a <strong>Google Drive Mode</strong>.</p>
                    <ol className="list-decimal list-inside text-sm text-slate-300 space-y-2 marker:text-indigo-500">
                        <li>Upload your exported CSV to your Google Drive.</li>
                        <li>Recommended path: <code>My Drive/TradingData/</code></li>
                        <li>Rename file to match ticker: <code>NQ_1min.csv</code></li>
                        <li>Enable <strong>"Drive Mode"</strong> in the Python Script viewer.</li>
                        <li>Paste the script into a Google Colab notebook.</li>
                    </ol>
                </div>
            </section>
        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-950 rounded-b-xl text-right">
            <button onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-sm font-medium transition-colors">
                Close Guide
            </button>
        </div>
      </div>
    </div>
  );
};

export default DataGuide;