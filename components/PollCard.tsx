import Link from 'next/link';
import { Clock, Users, Tag, CheckCircle2, Lock } from 'lucide-react';
import type { Poll } from '@/lib/types';

function timeLeft(endsAt: number): string {
  const diff = endsAt - Date.now();
  if (diff <= 0) return 'Cerrada';
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  if (days > 0) return `${days}d ${hours}h restantes`;
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return `${hours}h ${mins}m restantes`;
}

function topOption(poll: Poll): string {
  if (poll.totalVotes === 0) return '-';
  const top = [...poll.options].sort((a, b) => b.voteCount - a.voteCount)[0];
  const pct = Math.round((top.voteCount / poll.totalVotes) * 100);
  return `${top.text} · ${pct}%`;
}

const categoryColours: Record<string, string> = {
  Laboral: 'border-violet-500/40 text-violet-400 bg-violet-500/10',
  Democracia: 'border-blue-500/40 text-blue-400 bg-blue-500/10',
  Tecnología: 'border-cyan-500/40 text-cyan-400 bg-cyan-500/10',
  Vivienda: 'border-amber-500/40 text-amber-400 bg-amber-500/10',
  General: 'border-slate-500/40 text-slate-400 bg-slate-500/10',
};

export default function PollCard({ poll }: { poll: Poll }) {
  const isActive = poll.status === 'active' && poll.endsAt > Date.now();
  const colours = categoryColours[poll.category] ?? categoryColours['General'];

  return (
    <Link
      href={`/polls/${poll.id}`}
      className="group block rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 transition-all duration-200 hover:border-cyan-500/30 hover:bg-white/[0.05] hover:shadow-lg hover:shadow-cyan-500/5"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${colours}`}>
          <Tag size={9} />
          {poll.category}
        </span>
        {isActive ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Activa
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-500/30 bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
            <Lock size={9} />
            Cerrada
          </span>
        )}
      </div>

      {/* Title */}
      <h3 className="text-sm font-semibold text-white leading-snug mb-3 line-clamp-2 group-hover:text-cyan-100 transition-colors">
        {poll.title}
      </h3>

      {/* Description */}
      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">
        {poll.description}
      </p>

      {/* Mini bar (top option) */}
      {poll.totalVotes > 0 && (
        <div className="mb-4">
          <div className="flex justify-between text-[10px] text-slate-500 mb-1">
            <span>Opción más votada</span>
            <span>{topOption(poll)}</span>
          </div>
          <div className="h-1 w-full rounded-full bg-white/5">
            <div
              className="h-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
              style={{
                width: `${Math.round(
                  (Math.max(...poll.options.map((o) => o.voteCount)) / poll.totalVotes) * 100
                )}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between text-[10px] text-slate-600">
        <span className="flex items-center gap-1">
          <Users size={10} />
          {poll.totalVotes} votos
        </span>
        <span className="flex items-center gap-1">
          {isActive ? <Clock size={10} /> : <CheckCircle2 size={10} />}
          {isActive ? timeLeft(poll.endsAt) : 'Finalizada'}
        </span>
      </div>
    </Link>
  );
}
