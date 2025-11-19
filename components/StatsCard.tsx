import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ProbabilityStats } from '../types';

interface StatsCardProps {
  stats: ProbabilityStats | null;
  loading?: boolean;
  assetName: string;
  isSimulated?: boolean;
}

const StatsCard: React.FC<StatsCardProps> = ({ stats, loading, assetName, isSimulated = true }) => {
  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-slate-900 rounded-lg border border-slate-800 animate-pulse">
        <span className="text-slate-500 font-mono">Calculating {assetName} probabilities...</span>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-slate-900 rounded-lg border border-slate-800 p-6 text-center">
        <svg className="w-12 h-12 text-slate-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <h3 className="text-slate-300 font-semibold">No Data Selected</h3>
        <p className="text-slate-500 text-sm mt-2">Select a complete path to view historical probabilities.</p>
      </div>
    );
  }

  const sweepData = [
    { name: 'Sweep High First', value: stats.sweepHighFirst },
    { name: 'Sweep Low First', value: stats.sweepLowFirst },
  ];

  const COLORS = ['#10b981', '#ef4444']; // Emerald, Red

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 flex flex-col shadow-xl">
      <div className="flex justify-between items-start mb-4">
        <div>
            <h3 className="text-xl font-bold text-white">Probabilities</h3>
            <div className="text-xs text-slate-400 font-mono mt-1 flex items-center gap-2">
                <span>{assetName}</span>
                <span className="text-slate-600">|</span>
                <span className={isSimulated ? "text-yellow-500" : "text-emerald-400"}>
                    {isSimulated ? "Simulated Data" : "Imported Data"}
                </span>
            </div>
        </div>
        <div className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-xs font-bold uppercase tracking-wider">
            N={stats.sampleSize}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Visual Chart */}
        <div className="flex flex-col items-center justify-center bg-slate-950/50 rounded-lg p-2 border border-slate-800/50 h-48">
           <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={sweepData}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={55}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {sweepData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="text-[10px] font-mono flex gap-4">
                <span className="text-emerald-500">High: {stats.sweepHighFirst}%</span>
                <span className="text-red-500">Low: {stats.sweepLowFirst}%</span>
            </div>
        </div>

        {/* Prediction Metrics Table (Requested) */}
        <div className="bg-white text-slate-900 rounded overflow-hidden border border-slate-300 font-mono text-xs">
            <div className="bg-indigo-100 px-3 py-2 font-bold text-indigo-900 border-b border-indigo-200 uppercase tracking-wider">
                Prediction Metrics
            </div>
            <div className="divide-y divide-slate-200">
                <div className="flex justify-between px-3 py-2">
                    <span className="font-semibold text-slate-600">First High Sweep %</span>
                    <span className="font-bold">{stats.sweepHighFirst}%</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                    <span className="font-semibold text-slate-600">First Low Sweep %</span>
                    <span className="font-bold">{stats.sweepLowFirst}%</span>
                </div>
                <div className="flex justify-between px-3 py-2 bg-slate-50">
                    <span className="font-semibold text-slate-600">Med Pen ↑ (w/ High)</span>
                    <span className="font-bold">{stats.medianPenetrationHigh} pts</span>
                </div>
                <div className="flex justify-between px-3 py-2 bg-slate-50">
                    <span className="font-semibold text-slate-600">Med Pen ↓ (w/ Low)</span>
                    <span className="font-bold">{stats.medianPenetrationLow} pts</span>
                </div>
                <div className="flex justify-between px-3 py-2">
                    <span className="font-semibold text-slate-600">Sweep Both %</span>
                    <span className="font-bold">{stats.sweepBoth}%</span>
                </div>
                 <div className="flex justify-between px-3 py-2 text-red-600">
                    <span className="font-semibold">Fail High → Low %</span>
                    <span className="font-bold">{stats.failHighToLow}%</span>
                </div>
                <div className="flex justify-between px-3 py-2 text-emerald-600">
                    <span className="font-semibold">Fail Low → High %</span>
                    <span className="font-bold">{stats.failLowToHigh}%</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
