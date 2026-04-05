import { getChain, getStats, isChainValid } from '@/lib/blockchain';
import BlockCard from '@/components/BlockCard';
import { Layers, CheckCircle2, AlertTriangle, Hash, Clock } from 'lucide-react';

export const metadata = { title: 'Blockchain · SAVES' };

export default function BlockchainPage() {
  const chain = getChain();
  const stats = getStats();
  const valid = isChainValid(chain);

  // Show last 50 blocks reversed (newest first)
  const displayed = [...chain].reverse().slice(0, 50);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">Explorador de blockchain</h1>
            <p className="mt-1 text-sm text-slate-500">
              Todos los bloques son públicos y verificables criptográficamente
            </p>
          </div>
          <div className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
            valid
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              : 'border-red-500/30 bg-red-500/10 text-red-400'
          }`}>
            {valid ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
            {valid ? 'Cadena válida' : 'Error de integridad'}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total bloques', value: stats.totalBlocks, icon: Layers, colour: 'text-blue-400' },
          { label: 'Votos registrados', value: stats.totalVotes, icon: Hash, colour: 'text-cyan-400' },
          { label: 'Encuestas', value: stats.totalPolls, icon: Hash, colour: 'text-violet-400' },
          {
            label: 'Último bloque',
            value: new Date(stats.lastBlockTime).toLocaleDateString('es-ES'),
            icon: Clock,
            colour: 'text-slate-400',
          },
        ].map(({ label, value, icon: Icon, colour }) => (
          <div key={label} className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4">
            <Icon size={14} className={`mb-1.5 ${colour}`} />
            <p className={`text-lg font-bold ${colour}`}>{value}</p>
            <p className="text-[10px] text-slate-600">{label}</p>
          </div>
        ))}
      </div>

      {/* Last block hash */}
      <div className="mb-6 rounded-xl border border-white/[0.05] bg-white/[0.015] p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Hash del último bloque</p>
        <p className="font-mono text-xs text-slate-400 break-all">{stats.lastBlockHash}</p>
      </div>

      {/* Protocol info */}
      <div className="mb-6 rounded-xl border border-cyan-500/10 bg-cyan-500/[0.03] p-4">
        <p className="text-[11px] text-slate-500 leading-relaxed">
          <strong className="text-slate-400">Protocolo:</strong> Cada bloque contiene el hash del bloque anterior, creando una cadena inmutable.
          Los votos se almacenan como compromisos criptográficos <code className="text-slate-400">SHA256(commitment:pollId:choiceId:r)</code>.
          Los nullifiers <code className="text-slate-400">SHA256(nullifier:voterHash:pollId)</code> previenen el doble voto sin revelar la identidad del votante.
        </p>
      </div>

      {/* Block list */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayed.map((block) => (
          <BlockCard key={block.index} block={block} />
        ))}
      </div>

      {chain.length > 50 && (
        <p className="mt-6 text-center text-xs text-slate-600">
          Mostrando los últimos 50 de {chain.length} bloques
        </p>
      )}
    </main>
  );
}
