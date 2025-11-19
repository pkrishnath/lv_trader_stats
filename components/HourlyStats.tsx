import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine, CartesianGrid } from 'recharts';
import { HourlyStat } from '../types';

interface HourlyStatsProps {
  data: HourlyStat[];
}

const HourlyStats: React.FC<HourlyStatsProps> = ({ data }) => {
  // Defensive render
  if (!data || data.length === 0) {
      return (
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 flex flex-col h-64 shadow-xl items-center justify-center">
             <p className="text-slate-500 text-sm">No hourly data available</p>
        </div>
      );
  }

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 flex flex-col h-64 shadow-xl">
      <div className="flex justify-between items-start mb-4">
        <div>
            <h3 className="text-lg font-bold text-white">Hourly Win Rate</h3>
            <p className="text-xs text-slate-400 font-mono mt-1">Performance by Time of Day (EST)</p>
        </div>
      </div>

      <div className="flex-1 min-h-0 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
            <XAxis 
                dataKey="hour" 
                tick={{ fill: '#94a3b8', fontSize: 10 }} 
                axisLine={false}
                tickLine={false}
            />
            <YAxis 
                tick={{ fill: '#94a3b8', fontSize: 10 }} 
                axisLine={false}
                tickLine={false}
                domain={[0, 100]}
                width={30}
                hide={false} 
            />
            <Tooltip 
                cursor={{ fill: '#1e293b' }}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', fontSize: '12px' }}
                itemStyle={{ color: '#f1f5f9' }}
                formatter={(value: number) => [`${value}%`, 'Win Rate']}
            />
            <ReferenceLine y={50} stroke="#64748b" strokeDasharray="3 3" />
            <Bar dataKey="winRate" radius={[4, 4, 0, 0]}>
                {data.map((entry, index) => (
                    <Cell 
                        key={`cell-${index}`} 
                        fill={entry.winRate >= 50 ? '#10b981' : '#ef4444'} 
                        fillOpacity={0.9}
                    />
                ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default HourlyStats;