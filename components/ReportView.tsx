import React from 'react';
import { AssetDefinition, ProbabilityStats, SelectionPath, SessionConfig, ThresholdConfig } from '../types';

interface ReportViewProps {
  asset: AssetDefinition;
  selection: SelectionPath;
  stats: ProbabilityStats | null;
  aiAnalysis: string;
  sessionTimes: SessionConfig;
  lookbackPeriod: number;
  thresholds: ThresholdConfig;
}

const ReportView: React.FC<ReportViewProps> = ({ asset, selection, stats, aiAnalysis, sessionTimes, lookbackPeriod, thresholds }) => {
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div id="print-report" className="p-8 bg-white text-slate-900 max-w-[210mm] mx-auto">
      {/* Header */}
      <div className="border-b-2 border-slate-900 pb-4 mb-8 flex justify-between items-end">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 uppercase">Quant Terminal Analysis</h1>
            <p className="text-sm text-slate-500 mt-1">Algo-Driven Market Probability Report</p>
        </div>
        <div className="text-right">
            <div className="text-2xl font-mono font-bold text-slate-900">{asset.ticker}</div>
            <div className="text-xs text-slate-500 uppercase tracking-wider">{asset.name}</div>
            <div className="text-xs text-slate-400 mt-1">{date}</div>
        </div>
      </div>

      {/* Session Configuration */}
      <div className="mb-6">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 pb-1">1. Session Configuration</h2>
          <div className="flex gap-4 text-xs font-mono border-b border-slate-100 pb-4 mb-2">
              <div className="px-3 py-1 bg-slate-100 rounded">ASIA: {sessionTimes.asia.start} - {sessionTimes.asia.end}</div>
              <div className="px-3 py-1 bg-slate-100 rounded">LONDON: {sessionTimes.london.start} - {sessionTimes.london.end}</div>
              <div className="px-3 py-1 bg-slate-100 rounded">NEW YORK: {sessionTimes.ny.start} - {sessionTimes.ny.end}</div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-xs text-slate-500 font-mono">
              <div>Volatility Baseline: <span className="font-bold text-slate-900">{lookbackPeriod}-Day</span> Avg</div>
              <div>Asia Ref Level: <span className="font-bold text-slate-900">{thresholds.asiaRetrace}</span></div>
              <div>London Ref Level: <span className="font-bold text-slate-900">{thresholds.londonRetrace}</span></div>
          </div>
      </div>

      {/* Market Conditions Grid */}
      <div className="mb-8">
        <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-200 pb-1">2. Scenario Parameters</h2>
        <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded border border-slate-200">
            <div>
                <span className="block text-xs font-bold text-slate-400 uppercase">Asia Range Status</span>
                <span className="block font-medium">{selection.asiaRange || 'N/A'}</span>
            </div>
            <div>
                <span className="block text-xs font-bold text-slate-400 uppercase">London Open Relative</span>
                <span className="block font-medium">{selection.londonOpen || 'N/A'}</span>
            </div>
            <div>
                <span className="block text-xs font-bold text-slate-400 uppercase">London Sweep Action</span>
                <span className="block font-medium">{selection.londonSweep || 'N/A'}</span>
            </div>
            <div>
                <span className="block text-xs font-bold text-slate-400 uppercase">New York Open Relative</span>
                <span className="block font-medium">{selection.nyOpen || 'N/A'}</span>
            </div>
        </div>
      </div>

      {/* Statistical Output */}
      {stats ? (
          <div className="mb-8">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-200 pb-1">3. Historical Probability (N={stats.sampleSize})</h2>
            
            <div className="flex gap-6 mb-6">
                {/* Win Rates */}
                <div className="flex-1 border border-slate-200 rounded p-4">
                    <h3 className="text-xs font-bold text-center mb-4 uppercase">Session Direction Bias</h3>
                    <div className="flex items-center justify-around">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-emerald-600">{stats.bullishProbability}%</div>
                            <div className="text-xs text-slate-500">Bullish</div>
                        </div>
                        <div className="h-10 w-px bg-slate-200"></div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-red-600">{stats.bearishProbability}%</div>
                            <div className="text-xs text-slate-500">Bearish</div>
                        </div>
                    </div>
                </div>

                 {/* Sweep Stats */}
                 <div className="flex-1 border border-slate-200 rounded p-4">
                    <h3 className="text-xs font-bold text-center mb-4 uppercase">Liquidity Objective</h3>
                    <div className="flex items-center justify-around">
                        <div className="text-center">
                            <div className="text-3xl font-bold text-slate-700">{stats.sweepHighFirst}%</div>
                            <div className="text-xs text-slate-500">Sweep High 1st</div>
                        </div>
                        <div className="h-10 w-px bg-slate-200"></div>
                        <div className="text-center">
                            <div className="text-3xl font-bold text-slate-700">{stats.sweepLowFirst}%</div>
                            <div className="text-xs text-slate-500">Sweep Low 1st</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Hourly Table */}
            <h3 className="text-xs font-bold mb-2">Hourly Performance breakdown</h3>
            <table className="w-full text-sm text-left border border-slate-200">
                <thead className="bg-slate-100 text-slate-600 font-bold">
                    <tr>
                        <th className="p-2 border-b border-slate-200">Hour (EST)</th>
                        <th className="p-2 border-b border-slate-200">Win Rate</th>
                        <th className="p-2 border-b border-slate-200">Rel. Volume</th>
                    </tr>
                </thead>
                <tbody>
                    {stats.hourlyStats.map((h, i) => (
                        <tr key={i} className="border-b border-slate-100 last:border-0">
                            <td className="p-2 font-mono text-slate-500">{h.hour}</td>
                            <td className="p-2">
                                <span className={`font-bold ${h.winRate > 50 ? 'text-emerald-600' : 'text-red-600'}`}>
                                    {h.winRate}%
                                </span>
                            </td>
                            <td className="p-2 text-slate-600">{h.volume}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
      ) : (
          <div className="p-4 bg-slate-100 text-slate-500 text-center mb-8 rounded">No statistical data available for incomplete scenario.</div>
      )}

      {/* AI Analysis */}
      <div className="mb-8">
         <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 border-b border-slate-200 pb-1">4. Strategic Insight</h2>
         <div className="prose prose-sm max-w-none text-slate-800 whitespace-pre-line">
            {aiAnalysis || "No AI analysis generated for this report."}
         </div>
      </div>

      {/* Footer */}
      <div className="mt-12 pt-4 border-t border-slate-200 text-[10px] text-slate-400 flex justify-between">
        <span>Generated by NQ Quant Backtester</span>
        <span>CONFIDENTIAL - FOR TRADING EDUCATION ONLY</span>
      </div>
    </div>
  );
};

export default ReportView;