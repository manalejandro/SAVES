import { getPoll } from '@/lib/store';
import { notFound } from 'next/navigation';
import { Clock, Users, Tag, Lock, ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import VoteForm from '@/components/VoteForm';
import ResultsChart from '@/components/ResultsChart';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const poll = getPoll(id);
  return { title: poll ? `${poll.title} · SAVES` : 'Encuesta · SAVES' };
}

function timeLeft(endsAt: number): string {
  const diff = endsAt - Date.now();
  if (diff <= 0) return 'Finalizada';
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  if (days > 0) return `${days}d ${hours}h restantes`;
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return `${hours}h ${mins}m restantes`;
}

export default async function PollPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const poll = getPoll(id);

  if (!poll) notFound();

  const isActive = poll.status === 'active' && poll.endsAt > Date.now();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Back */}
      <Link href="/polls" className="mb-6 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
        <ArrowLeft size={13} />
        Volver a encuestas
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left: Poll info + results */}
        <div>
          {/* Header */}
          <div className="mb-6 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-slate-400">
                <Tag size={9} />
                {poll.category}
              </span>
              {isActive ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Activa
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-500/30 bg-slate-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-slate-500">
                  <Lock size={9} />
                  Cerrada
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold text-white sm:text-2xl mb-3">{poll.title}</h1>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">{poll.description}</p>

            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Users size={11} />
                {poll.totalVotes} votos emitidos
              </span>
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {isActive ? timeLeft(poll.endsAt) : `Cerró el ${new Date(poll.endsAt).toLocaleDateString('es-ES')}`}
              </span>
            </div>
          </div>

          {/* Results */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-6">
            <h2 className="mb-4 text-sm font-semibold text-white">
              {isActive ? 'Resultados parciales' : 'Resultados finales'}
            </h2>
            {poll.totalVotes > 0 ? (
              <ResultsChart poll={poll} />
            ) : (
              <p className="text-center py-8 text-sm text-slate-600">Aún no hay votos</p>
            )}
          </div>

          {/* Blockchain info */}
          {poll.blockHash && (
            <div className="mt-4 rounded-xl border border-white/[0.04] bg-white/[0.015] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-2">Registrada en blockchain</p>
              <div className="flex items-center gap-2">
                <p className="font-mono text-[10px] text-slate-500 truncate flex-1">{poll.blockHash}</p>
                <Link
                  href="/blockchain"
                  className="shrink-0 flex items-center gap-1 text-[10px] text-cyan-500 hover:text-cyan-400 transition-colors"
                >
                  <ExternalLink size={10} />
                  Ver
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right: Vote form */}
        <div>
          <div className="sticky top-20 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5">
            <h2 className="mb-4 text-sm font-semibold text-white">
              {isActive ? 'Emitir voto' : 'Votación cerrada'}
            </h2>

            {isActive ? (
              <VoteForm poll={poll} />
            ) : (
              <div className="rounded-xl border border-white/[0.05] bg-black/20 p-5 text-center">
                <Lock size={24} className="mx-auto mb-2 text-slate-600" />
                <p className="text-sm text-slate-500">Esta encuesta ya no admite votos</p>
                <Link
                  href="/verify"
                  className="mt-3 inline-block text-xs text-cyan-500 hover:text-cyan-400 transition-colors"
                >
                  Verificar mi voto →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
