'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, AlertCircle, Download, Copy, Check, Shield } from 'lucide-react';
import CertificateAuth, { type AuthResult } from './CertificateAuth';
import type { Poll, VoteReceipt } from '@/lib/types';
import { computeCommitment, computeNullifier, generateBlindingFactor } from '@/lib/clientCrypto';

type VoteStep = 'auth' | 'select' | 'confirm' | 'done' | 'error';

export default function VoteForm({ poll }: { poll: Poll }) {
  const [step, setStep] = useState<VoteStep>('auth');
  const [auth, setAuth] = useState<AuthResult | null>(null);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<VoteReceipt | null>(null);
  const [error, setError] = useState<string>('');
  const [copied, setCopied] = useState(false);

  function handleAuth(result: AuthResult) {
    setAuth(result);
    setStep('select');
  }

  async function submitVote() {
    if (!auth || !selectedId) return;
    setLoading(true);
    setError('');

    try {
      const blindingFactor = generateBlindingFactor();
      const nullifier = await computeNullifier(auth.voterHash, poll.id);
      const commitment = await computeCommitment(poll.id, selectedId, blindingFactor);

      const res = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollId: poll.id,
          choiceId: selectedId,
          voterHash: auth.voterHash,
          nullifier,
          commitment,
          blindingFactor,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Error al votar');

      setReceipt(data as VoteReceipt);
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      setStep('error');
    } finally {
      setLoading(false);
    }
  }

  function copyReceipt() {
    if (!receipt) return;
    navigator.clipboard.writeText(JSON.stringify(receipt, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadReceipt() {
    if (!receipt) return;
    const blob = new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recibo_voto_${receipt.txId.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const selectedOption = poll.options.find((o) => o.id === selectedId);

  // ── STEP: Authentication ────────────────────────────────────────────────────
  if (step === 'auth') {
    return <CertificateAuth onAuthenticated={handleAuth} />;
  }

  // ── STEP: Select vote ───────────────────────────────────────────────────────
  if (step === 'select') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs text-emerald-400 mb-5">
          <CheckCircle2 size={13} />
          <span>Autenticado · selecciona tu voto</span>
        </div>

        <div className="space-y-2">
          {poll.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => setSelectedId(opt.id)}
              className={`w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition-all border ${
                selectedId === opt.id
                  ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-300 shadow-lg shadow-cyan-500/5'
                  : 'border-white/[0.07] bg-white/[0.02] text-slate-300 hover:border-white/20 hover:bg-white/[0.04]'
              }`}
            >
              <span className={`mr-2 inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px] font-bold ${
                selectedId === opt.id ? 'border-cyan-400 bg-cyan-400 text-slate-900' : 'border-slate-600'
              }`}>
                {selectedId === opt.id ? '✓' : ''}
              </span>
              {opt.text}
            </button>
          ))}
        </div>

        <button
          onClick={() => setStep('confirm')}
          disabled={!selectedId}
          className="w-full rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-2.5 text-sm font-semibold text-white transition-all hover:from-cyan-500 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Continuar
        </button>
      </div>
    );
  }

  // ── STEP: Confirm ───────────────────────────────────────────────────────────
  if (step === 'confirm') {
    return (
      <div className="space-y-4">
        <div>
          <p className="text-sm text-slate-400 mb-3">Confirma tu voto:</p>
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 px-4 py-3">
            <p className="text-base font-semibold text-cyan-300">{selectedOption?.text}</p>
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.05] bg-black/20 p-3 text-xs text-slate-500 space-y-1">
          <div className="flex items-start gap-1.5">
            <Shield size={10} className="shrink-0 text-slate-600 mt-0.5" />
            <span>Se generará un compromiso criptográfico del voto antes de enviarlo.</span>
          </div>
          <div className="flex items-start gap-1.5">
            <Shield size={10} className="shrink-0 text-slate-600 mt-0.5" />
            <span>El servidor solo recibe el hash, no tu identidad ni opción en texto plano.</span>
          </div>
          <div className="flex items-start gap-1.5">
            <Shield size={10} className="shrink-0 text-slate-600 mt-0.5" />
            <span>Recibirás un recibo para verificar tu voto en la blockchain.</span>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2">
            <AlertCircle size={13} className="shrink-0 text-red-400" />
            <p className="text-xs text-red-300">{error}</p>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => setStep('select')}
            className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm font-medium text-slate-400 hover:text-white hover:border-white/20 transition-all"
          >
            Volver
          </button>
          <button
            onClick={submitVote}
            disabled={loading}
            className="flex-[2] flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-2.5 text-sm font-semibold text-white transition-all hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Enviando...
              </>
            ) : (
              'Confirmar voto'
            )}
          </button>
        </div>
      </div>
    );
  }

  // ── STEP: Error ─────────────────────────────────────────────────────────────
  if (step === 'error') {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5 text-center">
        <AlertCircle size={32} className="mx-auto mb-3 text-red-400" />
        <p className="font-semibold text-red-300 mb-1">Error al votar</p>
        <p className="text-xs text-slate-400 mb-4">{error}</p>
        <button
          onClick={() => { setStep('select'); setError(''); }}
          className="rounded-lg bg-white/5 px-4 py-2 text-sm text-slate-300 hover:bg-white/10 transition-all"
        >
          Reintentar
        </button>
      </div>
    );
  }

  // ── STEP: Done ──────────────────────────────────────────────────────────────
  if (step === 'done' && receipt) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-center">
          <CheckCircle2 size={32} className="mx-auto mb-2 text-emerald-400" />
          <p className="font-semibold text-emerald-300 mb-1">¡Voto registrado en la blockchain!</p>
          <p className="text-xs text-slate-400">Bloque #{receipt.blockIndex} · {new Date(receipt.timestamp).toLocaleString('es-ES')}</p>
        </div>

        <div className="rounded-xl border border-white/[0.06] bg-black/20 p-3 space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2">Recibo de voto</p>
          {[
            ['TX ID', receipt.txId],
            ['Bloque', `#${receipt.blockIndex}`],
            ['Hash del bloque', receipt.blockHash.slice(0, 20) + '...'],
            ['Compromiso', receipt.commitment.slice(0, 20) + '...'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between">
              <span className="text-[10px] text-slate-600">{label}</span>
              <span className="font-mono text-[10px] text-slate-400">{value}</span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-slate-500 text-center">
          Guarda este recibo para verificar tu voto en cualquier momento.
        </p>

        <div className="flex gap-2">
          <button
            onClick={copyReceipt}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 py-2 text-xs text-slate-400 hover:text-white hover:border-white/20 transition-all"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
          <button
            onClick={downloadReceipt}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/5 py-2 text-xs text-cyan-400 hover:bg-cyan-500/10 transition-all"
          >
            <Download size={12} />
            Descargar recibo
          </button>
        </div>
      </div>
    );
  }

  return null;
}
