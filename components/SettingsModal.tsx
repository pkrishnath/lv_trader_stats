import React from 'react';
import { SessionConfig } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionTimes: SessionConfig;
  onUpdateTimes: (times: SessionConfig) => void;
  lookbackPeriod: number;
  onUpdateLookback: (days: number) => void;
}

const TimeInput = ({ label, value, onChange }: { label: string, value: string, onChange: (val: string) => void }) => (
    <div className="flex flex-col gap-1">
        <label className="text-[10px] text-slate-500 uppercase font-mono">{label}</label>
        <input 
            type="time" 
            value={value || ''} 
            onChange={(e) => onChange(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all"
        />
    </div>
);

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, sessionTimes, onUpdateTimes, lookbackPeriod, onUpdateLookback }) => {
  if (!isOpen) return null;
  // Safety check to prevent crash if sessionTimes is undefined
  if (!sessionTimes || !sessionTimes.asia || !sessionTimes.london || !sessionTimes.ny) return null;

  const updateTime = (session: keyof SessionConfig, type: 'start' | 'end', value: string) => {
      onUpdateTimes({
          ...sessionTimes,
          [session]: {
              ...sessionTimes[session],
              [type]: value
          }
      });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950 rounded-t-xl">
            <h3 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                Model Configuration
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
            
            {/* Lookback Setting */}
            <section>
                <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-wider mb-3">Volatility Baseline</h4>
                <div className="bg-slate-950 p-4 rounded border border-slate-800">
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-slate-400">Lookback Period (Days)</label>
                        <div className="flex items-center gap-3">
                            <input 
                                type="number" 
                                value={lookbackPeriod} 
                                onChange={(e) => onUpdateLookback(Number(e.target.value))}
                                className="bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 w-32"
                                min="5"
                                max="200"
                            />
                            <span className="text-xs text-slate-500">
                                Controls the moving average used to define "Above Average" volatility.
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Session Times */}
            <section>
                <h4 className="text-indigo-400 font-bold uppercase text-xs tracking-wider mb-3">Session Timings (Exchange Time)</h4>
                <div className="space-y-3">
                    {/* Asia */}
                    <div className="bg-slate-950 p-3 rounded border border-slate-800 flex items-center gap-4">
                        <div className="w-20 text-xs font-bold text-yellow-500 uppercase">Asia</div>
                        <div className="flex-1 grid grid-cols-2 gap-4">
                            <TimeInput label="Start" value={sessionTimes.asia.start} onChange={(v) => updateTime('asia', 'start', v)} />
                            <TimeInput label="End" value={sessionTimes.asia.end} onChange={(v) => updateTime('asia', 'end', v)} />
                        </div>
                    </div>

                    {/* London */}
                    <div className="bg-slate-950 p-3 rounded border border-slate-800 flex items-center gap-4">
                        <div className="w-20 text-xs font-bold text-blue-500 uppercase">London</div>
                        <div className="flex-1 grid grid-cols-2 gap-4">
                            <TimeInput label="Start" value={sessionTimes.london.start} onChange={(v) => updateTime('london', 'start', v)} />
                            <TimeInput label="End" value={sessionTimes.london.end} onChange={(v) => updateTime('london', 'end', v)} />
                        </div>
                    </div>

                    {/* New York */}
                    <div className="bg-slate-950 p-3 rounded border border-slate-800 flex items-center gap-4">
                        <div className="w-20 text-xs font-bold text-rose-500 uppercase">New York</div>
                        <div className="flex-1 grid grid-cols-2 gap-4">
                            <TimeInput label="Start" value={sessionTimes.ny.start} onChange={(v) => updateTime('ny', 'start', v)} />
                            <TimeInput label="End" value={sessionTimes.ny.end} onChange={(v) => updateTime('ny', 'end', v)} />
                        </div>
                    </div>
                </div>
            </section>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 rounded-b-xl text-right">
            <button onClick={onClose} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-md text-sm font-medium transition-colors shadow-lg shadow-indigo-900/20">
                Apply Settings
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;