import { Hash, Clock, ChevronRight, Activity } from 'lucide-react';
import type { Block } from '@/lib/types';

function shortHash(hash: string) {
  return `${hash.slice(0, 8)}…${hash.slice(-6)}`;
}

const txTypeLabel: Record<string, { label: string; colour: string }> = {
  VOTE: { label: 'VOTO', colour: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10' },
  POLL_CREATE: { label: 'ENCUESTA', colour: 'text-violet-400 border-violet-500/30 bg-violet-500/10' },
  POLL_CLOSE: { label: 'CIERRE', colour: 'text-amber-400 border-amber-500/30 bg-amber-500/10' },
};

export default function BlockCard({ block }: { block: Block }) {
  const typeInfo = txTypeLabel[block.transactions[0]?.type ?? ''] ?? txTypeLabel['VOTE'];
  const isGenesis = block.index === 0;

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 hover:border-white/15 transition-all">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 border border-white/5">
            <Activity size={12} className="text-slate-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              {isGenesis ? 'Bloque Génesis' : `Bloque #${block.index}`}
            </p>
            <p className="text-[10px] text-slate-500">
              {new Date(block.timestamp).toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        {!isGenesis && block.transactions.length > 0 && (
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${typeInfo.colour}`}>
            {typeInfo.label}
          </span>
        )}
      </div>

      {/* Hash */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="rounded-lg border border-white/[0.04] bg-black/20 px-2.5 py-1.5">
          <p className="text-[9px] text-slate-500 mb-0.5">HASH</p>
          <p className="font-mono text-[10px] text-slate-300 truncate">{shortHash(block.hash)}</p>
        </div>
        <div className="rounded-lg border border-white/[0.04] bg-black/20 px-2.5 py-1.5">
          <p className="text-[9px] text-slate-500 mb-0.5">HASH ANTERIOR</p>
          <p className="font-mono text-[10px] text-slate-300 truncate">
            {isGenesis ? '0'.repeat(8) + '…' : shortHash(block.previousHash)}
          </p>
        </div>
      </div>

      {/* Merkle root */}
      <div className="rounded-lg border border-white/[0.04] bg-black/20 px-2.5 py-1.5 mb-3">
        <p className="text-[9px] text-slate-500 mb-0.5">MERKLE ROOT</p>
        <p className="font-mono text-[10px] text-slate-400">{shortHash(block.merkleRoot)}</p>
      </div>

      {/* TX list */}
      {block.transactions.length > 0 && (
        <div className="space-y-1.5">
          {block.transactions.map((tx) => {
            const info = txTypeLabel[tx.type] ?? txTypeLabel['VOTE'];
            return (
              <div key={tx.txId} className="rounded-lg border border-white/[0.04] bg-black/10 px-2.5 py-2">
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-[9px] font-bold ${info.colour.split(' ')[0]}`}>{info.label}</span>
                  <span className="font-mono text-[9px] text-slate-600">{tx.txId.slice(0, 10)}…</span>
                </div>
                {tx.commitment && (
                  <p className="text-[9px] text-slate-600 font-mono truncate">
                    C: {tx.commitment.slice(0, 24)}…
                  </p>
                )}
                {tx.nullifier && (
                  <p className="text-[9px] text-slate-600 font-mono truncate">
                    N: {tx.nullifier.slice(0, 24)}…
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {isGenesis && (
        <p className="text-center text-xs text-slate-600 mt-2">Bloque de inicio de la cadena</p>
      )}
    </div>
  );
}
