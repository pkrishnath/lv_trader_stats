import React, { useState } from 'react';
import { MarketCondition, SelectionPath, SessionConfig, ThresholdConfig } from '../types';

interface ScenarioBuilderProps {
  selection: SelectionPath;
  onUpdate: (key: keyof SelectionPath, value: MarketCondition) => void;
  sessionTimes: SessionConfig;
  onUpdateTimes: (times: SessionConfig) => void;
  lookbackPeriod: number;
  onUpdateLookback: (days: number) => void;
  thresholds: ThresholdConfig;
  onUpdateThresholds: (t: ThresholdConfig) => void;
}

const InfoTooltip = ({ text }: { text: string }) => (
  <div className="group relative flex items-center ml-1.5 z-10">
    <svg className="w-3.5 h-3.5 text-slate-500 hover:text-indigo-400 cursor-help transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2.5 bg-slate-800 text-[10px] text-slate-200 font-normal leading-relaxed rounded border border-slate-600 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-600"></div>
    </div>
  </div>
);

interface SelectGroupProps {
    label: string;
    value: MarketCondition | undefined;
    options: MarketCondition[];
    onChange: (val: MarketCondition) => void;
    disabled?: boolean;
    info?: string;
    customLabels?: Record<string, string>;
}

const SelectGroup = ({ label, value, options, onChange, disabled, info, customLabels }: SelectGroupProps) => (
  <div className={`space-y-2 ${disabled ? 'opacity-40 pointer-events-none' : ''}`}>
    <div className="flex items-center">
        <label className="text-xs font-bold text-indigo-400 uppercase tracking-wider">{label}</label>
        {info && <InfoTooltip text={info} />}
    </div>
    <div className="grid grid-cols-1 gap-2">
      {options.map((opt: MarketCondition) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`
            px-3 py-3 rounded-md text-left text-sm font-medium transition-all border
            ${value === opt 
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-900/50' 
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:bg-slate-700'
            }
          `}
        >
          {customLabels && customLabels[opt] ? customLabels[opt] : opt}
        </button>
      ))}
    </div>
  </div>
);

const TimeInput = ({ label, value, onChange }: { label: string, value: string, onChange: (val: string) => void }) => (
    <div className="flex flex-col gap-1">
        <label className="text-[10px] text-slate-500 uppercase font-mono">{label}</label>
        <input 
            type="time" 
            value={value} 
            onChange={(e) => onChange(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50"
        />
    </div>
);

const ScenarioBuilder: React.FC<ScenarioBuilderProps> = ({ selection, onUpdate, sessionTimes, onUpdateTimes, lookbackPeriod, onUpdateLookback, thresholds, onUpdateThresholds }) => {
  const [showConfig, setShowConfig] = useState(false);

  const updateTime = (session: keyof SessionConfig, type: 'start' | 'end', value: string) => {
      onUpdateTimes({
          ...sessionTimes,
          [session]: {
              ...sessionTimes[session],
              [type]: value
          }
      });
  };

  const getRefLabels = (refValue: number) => ({
      [MarketCondition.ABOVE_MIDPOINT]: `Above ${refValue} Ref`,
      [MarketCondition.BELOW_MIDPOINT]: `Below ${refValue} Ref`
  });

  return (
    <div className="h-full overflow-y-auto pr-2 space-y-6 custom-scrollbar pb-20">
      
      {/* Global Configuration Toggle Panel */}
      <div className="bg-slate-950/50 rounded border border-slate-800 overflow-hidden shadow-sm">
        <button 
            onClick={() => setShowConfig(!showConfig)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
        >
            <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                GLOBAL CONFIGURATION
            </span>
            <svg className={`w-4 h-4 transition-transform duration-200 ${showConfig ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
        </button>
        
        {showConfig && (
            <div className="p-4 space-y-4 border-t border-slate-800 bg-slate-900 animate-in slide-in-from-top-2 duration-200">
                {/* Lookback & Thresholds */}
                <div className="grid grid-cols-3 gap-3 items-start border-b border-slate-800 pb-3 mb-2">
                    <div className="text-xs font-semibold text-slate-300 pt-2">Model</div>
                    <div className="col-span-2 space-y-2">
                        <div className="flex flex-col gap-1">
                            <label className="text-[10px] text-slate-500 uppercase font-mono">Lookback (Days)</label>
                            <input 
                                type="number" 
                                value={lookbackPeriod} 
                                onChange={(e) => onUpdateLookback(Number(e.target.value))}
                                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-full"
                                min="5"
                                max="200"
                            />
                        </div>
                        <div className="flex gap-2">
                           <div className="flex flex-col gap-1 w-1/2 relative">
                              <label className="text-[10px] text-yellow-500/80 uppercase font-mono flex items-center gap-1">
                                  Asia Ref
                                  <svg className="w-3 h-3 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>
                              </label>
                              <input 
                                  type="number"
                                  step="0.01" 
                                  value={thresholds.asiaRetrace} 
                                  onChange={(e) => onUpdateThresholds({...thresholds, asiaRetrace: Number(e.target.value)})}
                                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-full pl-6"
                              />
                              <span className="absolute left-2 bottom-1 text-slate-500 text-xs select-none">%</span>
                           </div>
                           <div className="flex flex-col gap-1 w-1/2 relative">
                              <label className="text-[10px] text-blue-500/80 uppercase font-mono flex items-center gap-1">
                                  Lon Ref
                                  <svg className="w-3 h-3 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" /></svg>
                              </label>
                              <input 
                                  type="number"
                                  step="0.01" 
                                  value={thresholds.londonRetrace} 
                                  onChange={(e) => onUpdateThresholds({...thresholds, londonRetrace: Number(e.target.value)})}
                                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 w-full pl-6"
                              />
                              <span className="absolute left-2 bottom-1 text-slate-500 text-xs select-none">%</span>
                           </div>
                        </div>
                    </div>
                </div>

                {/* Asia */}
                <div className="grid grid-cols-3 gap-2 items-center">
                    <div className="text-xs font-semibold text-yellow-500">Asia</div>
                    <TimeInput label="Start" value={sessionTimes.asia.start} onChange={(v) => updateTime('asia', 'start', v)} />
                    <TimeInput label="End" value={sessionTimes.asia.end} onChange={(v) => updateTime('asia', 'end', v)} />
                </div>
                {/* Pre-London (New) */}
                <div className="grid grid-cols-3 gap-2 items-center">
                    <div className="text-xs font-semibold text-orange-500">Pre-Lon</div>
                    <TimeInput label="Start" value={sessionTimes.preLondon.start} onChange={(v) => updateTime('preLondon', 'start', v)} />
                    <TimeInput label="End" value={sessionTimes.preLondon.end} onChange={(v) => updateTime('preLondon', 'end', v)} />
                </div>
                {/* London */}
                <div className="grid grid-cols-3 gap-2 items-center">
                    <div className="text-xs font-semibold text-blue-500">London</div>
                    <TimeInput label="Start" value={sessionTimes.london.start} onChange={(v) => updateTime('london', 'start', v)} />
                    <TimeInput label="End" value={sessionTimes.london.end} onChange={(v) => updateTime('london', 'end', v)} />
                </div>
                {/* NY */}
                <div className="grid grid-cols-3 gap-2 items-center">
                    <div className="text-xs font-semibold text-rose-500">New York</div>
                    <TimeInput label="Start" value={sessionTimes.ny.start} onChange={(v) => updateTime('ny', 'start', v)} />
                    <TimeInput label="End" value={sessionTimes.ny.end} onChange={(v) => updateTime('ny', 'end', v)} />
                </div>
            </div>
        )}
      </div>

      {/* Step 1: Asia */}
      <section>
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-yellow-500/20 text-yellow-500 flex items-center justify-center text-xs font-bold border border-yellow-500/50">1</div>
                <div>
                    <h3 className="text-slate-200 font-semibold text-sm">Asia Session</h3>
                    <p className="text-[10px] text-slate-500 font-mono">{sessionTimes.asia.start} - {sessionTimes.asia.end}</p>
                </div>
            </div>
        </div>
        <SelectGroup 
          label="Range vs Average"
          info={`Compares the session's pip/point range (High - Low) to the ${lookbackPeriod}-day historical average.`}
          value={selection.asiaRange}
          options={[MarketCondition.ABOVE_AVERAGE, MarketCondition.BELOW_AVERAGE]}
          onChange={(val: MarketCondition) => onUpdate('asiaRange', val)}
        />
      </section>

      {/* Step 2: Pre-London */}
      <section>
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-orange-500/20 text-orange-500 flex items-center justify-center text-xs font-bold border border-orange-500/50">2</div>
                <div>
                    <h3 className="text-slate-200 font-semibold text-sm">Pre-London (Frankfurt)</h3>
                    <p className="text-[10px] text-slate-500 font-mono">{sessionTimes.preLondon.start} - {sessionTimes.preLondon.end}</p>
                </div>
            </div>
        </div>
        <div className="space-y-6">
            <SelectGroup 
            label={`Open vs Asia (${thresholds.asiaRetrace})`}
            value={selection.preLondonOpen}
            disabled={!selection.asiaRange}
            options={[MarketCondition.ABOVE_MIDPOINT, MarketCondition.BELOW_MIDPOINT]}
            onChange={(val: MarketCondition) => onUpdate('preLondonOpen', val)}
            customLabels={getRefLabels(thresholds.asiaRetrace)}
            />
             <SelectGroup 
            label="Liquidity Sweep"
            value={selection.preLondonSweep}
            disabled={!selection.preLondonOpen}
            options={[
                MarketCondition.SWEEP_HIGH_FIRST, 
                MarketCondition.SWEEP_LOW_FIRST, 
                MarketCondition.NO_SWEEP
            ]}
            onChange={(val: MarketCondition) => onUpdate('preLondonSweep', val)}
            />
        </div>
      </section>

      {/* Step 3: London */}
      <section>
         <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center text-xs font-bold border border-blue-500/50">3</div>
                <div>
                    <h3 className="text-slate-200 font-semibold text-sm">London Session</h3>
                    <p className="text-[10px] text-slate-500 font-mono">{sessionTimes.london.start} - {sessionTimes.london.end}</p>
                </div>
            </div>
        </div>
        <div className="space-y-6">
            <SelectGroup 
            label={`Open vs Pre-Lon`}
            info="Refers to London Open relative to Pre-London range/midpoint."
            value={selection.londonOpen}
            disabled={!selection.preLondonSweep}
            options={[MarketCondition.ABOVE_MIDPOINT, MarketCondition.BELOW_MIDPOINT]}
            onChange={(val: MarketCondition) => onUpdate('londonOpen', val)}
            />
            
            <SelectGroup 
            label="Liquidity Sweep"
            value={selection.londonSweep}
            disabled={!selection.londonOpen}
            options={[
                MarketCondition.SWEEP_HIGH_FIRST, 
                MarketCondition.SWEEP_LOW_FIRST, 
                MarketCondition.NO_SWEEP, 
                MarketCondition.SWEEP_BOTH
            ]}
            onChange={(val: MarketCondition) => onUpdate('londonSweep', val)}
            />
        </div>
      </section>

      {/* Step 4: New York */}
      <section>
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center text-xs font-bold border border-rose-500/50">4</div>
                <div>
                    <h3 className="text-slate-200 font-semibold text-sm">New York Session</h3>
                    <p className="text-[10px] text-slate-500 font-mono">{sessionTimes.ny.start} - {sessionTimes.ny.end}</p>
                </div>
            </div>
        </div>
        <div className="space-y-6">
            <SelectGroup 
            label={`Open vs London (${thresholds.londonRetrace})`}
            value={selection.nyOpen}
            disabled={!selection.londonSweep}
            options={[MarketCondition.ABOVE_MIDPOINT, MarketCondition.BELOW_MIDPOINT]}
            onChange={(val: MarketCondition) => onUpdate('nyOpen', val)}
            customLabels={getRefLabels(thresholds.londonRetrace)}
            />

            <SelectGroup 
            label="Morning Sweep"
            value={selection.nySweep}
            disabled={!selection.nyOpen}
            options={[
                MarketCondition.SWEEP_HIGH_FIRST, 
                MarketCondition.SWEEP_LOW_FIRST, 
                MarketCondition.NO_SWEEP, 
                MarketCondition.SWEEP_BOTH
            ]}
            onChange={(val: MarketCondition) => onUpdate('nySweep', val)}
            />
        </div>
      </section>

    </div>
  );
};

export default ScenarioBuilder;
