import { getPolls } from '@/lib/store';
import PollCard from '@/components/PollCard';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';

export const metadata = {
  title: 'Encuestas · SAVES',
};

export default async function PollsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; category?: string }>;
}) {
  const { status, category } = await searchParams;
  const allPolls = getPolls();

  const polls = allPolls.filter((p) => {
    if (status === 'active') return p.status === 'active' && p.endsAt > Date.now();
    if (status === 'closed') return p.status === 'closed' || p.endsAt <= Date.now();
    if (category) return p.category === category;
    return true;
  });

  const categories = [...new Set(allPolls.map((p) => p.category))];
  const activeCount = allPolls.filter((p) => p.status === 'active' && p.endsAt > Date.now()).length;
  const closedCount = allPolls.length - activeCount;

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Encuestas</h1>
          <p className="mt-1 text-sm text-slate-500">
            {activeCount} activa{activeCount !== 1 ? 's' : ''} · {closedCount} cerrada{closedCount !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/create"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-cyan-500 hover:to-blue-500 transition-all self-start sm:self-auto"
        >
          <Plus size={15} />
          Crear encuesta
        </Link>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { href: '/polls', label: 'Todas', active: !status && !category },
          { href: '/polls?status=active', label: 'Activas', active: status === 'active' },
          { href: '/polls?status=closed', label: 'Cerradas', active: status === 'closed' },
        ].map(({ href, label, active }) => (
          <Link
            key={href}
            href={href}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all border ${
              active
                ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-400'
                : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-white'
            }`}
          >
            {label}
          </Link>
        ))}
        {categories.map((cat) => (
          <Link
            key={cat}
            href={`/polls?category=${cat}`}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all border ${
              category === cat
                ? 'border-violet-500/50 bg-violet-500/10 text-violet-400'
                : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-white'
            }`}
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Grid */}
      {polls.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {polls.map((poll) => (
            <PollCard key={poll.id} poll={poll} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] py-20 text-center">
          <Search size={32} className="mb-3 text-slate-600" />
          <p className="text-slate-400 font-medium">No se encontraron encuestas</p>
          <p className="mt-1 text-xs text-slate-600">Prueba con otros filtros o crea una nueva</p>
          <Link href="/create" className="mt-4 text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
            Crear encuesta →
          </Link>
        </div>
      )}
    </main>
  );
}
