'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { Poll } from '@/lib/types';

const COLOURS = [
  '#06b6d4', // cyan-500
  '#3b82f6', // blue-500
  '#8b5cf6', // violet-500
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#ec4899', // pink-500
  '#14b8a6', // teal-500
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: { name: string } }>;
  total: number;
}

function CustomTooltip({ active, payload, total }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const { value, payload: { name } } = payload[0];
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="rounded-xl border border-white/10 bg-slate-900/95 px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-300 font-medium mb-0.5">{name}</p>
      <p className="text-cyan-400 font-bold">{value} votos · {pct}%</p>
    </div>
  );
}

export default function ResultsChart({ poll }: { poll: Poll }) {
  const data = poll.options.map((o) => ({
    name: o.text,
    votos: o.voteCount,
  }));

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#475569', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip total={poll.totalVotes} />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="votos" radius={[6, 6, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLOURS[i % COLOURS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Legend with percentages */}
      <div className="mt-3 space-y-2">
        {poll.options.map((opt, i) => {
          const pct = poll.totalVotes > 0 ? Math.round((opt.voteCount / poll.totalVotes) * 100) : 0;
          return (
            <div key={opt.id} className="flex items-center gap-2">
              <div className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: COLOURS[i % COLOURS.length] }} />
              <span className="flex-1 text-xs text-slate-300 truncate">{opt.text}</span>
              <div className="flex items-center gap-2 text-xs">
                <div className="w-24 h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pct}%`, backgroundColor: COLOURS[i % COLOURS.length] }}
                  />
                </div>
                <span className="w-10 text-right font-mono text-slate-400">{pct}%</span>
                <span className="w-10 text-right text-slate-600">{opt.voteCount}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
