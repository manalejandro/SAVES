'use client';

import { useState } from 'react';
import { CheckCircle2, AlertCircle, Search, Loader2, Shield, Clock, Hash } from 'lucide-react';
import type { VerifyResult } from '@/lib/types';
import { computeCommitment } from '@/lib/clientCrypto';

export default function VerifyPage() {
  const [pollId, setPollId] = useState('');
  const [choiceId, setChoiceId] = useState('');
  const [blindingFactor, setBlindingFactor] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [commitment, setCommitment] = useState('');

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      // Compute commitment client-side so user can see it
      const comm = await computeCommitment(pollId.trim(), choiceId.trim(), blindingFactor.trim());
      setCommitment(comm);

      const res = await fetch('/api/blockchain/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pollId: pollId.trim(),
          choiceId: choiceId.trim(),
          blindingFactor: blindingFactor.trim(),
        }),
      });

      const data = await res.json();
      setResult(data as VerifyResult);
    } catch {
      setResult({ valid: false, message: 'Error de conexión. Inténtalo de nuevo.' });
    } finally {
      setLoading(false);
    }
  }

  function loadFromJSON(e: React.ChangeEvent<HTMLTextAreaElement>) {
    try {
      const receipt = JSON.parse(e.target.value);
      if (receipt.pollId) setPollId(receipt.pollId);
      if (receipt.verificationData?.choiceId) setChoiceId(receipt.verificationData.choiceId);
      if (receipt.verificationData?.blindingFactor) setBlindingFactor(receipt.verificationData.blindingFactor);
    } catch {
      /* invalid JSON, ignore */
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20">
          <Shield size={22} className="text-cyan-400" />
        </div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Verificar voto</h1>
        <p className="mt-2 text-sm text-slate-500">
          Comprueba criptográficamente que tu voto está registrado en la blockchain
        </p>
      </div>

      {/* Paste receipt */}
      <div className="mb-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
        <p className="mb-2 text-xs font-semibold text-slate-400">Pegar recibo JSON (opcional)</p>
        <textarea
          onChange={loadFromJSON}
          rows={3}
          placeholder='{"pollId":"...","verificationData":{"choiceId":"...","blindingFactor":"..."}}'
          className="w-full rounded-xl border border-white/10 bg-black/20 px-3 py-2 font-mono text-[11px] text-slate-400 placeholder-slate-700 outline-none resize-none transition-all focus:border-cyan-500/40"
        />
        <p className="mt-1.5 text-[10px] text-slate-600">Los datos se rellenarán automáticamente</p>
      </div>

      {/* Form */}
      <form onSubmit={handleVerify} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white mb-4">Datos del recibo</h2>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-400">
            ID de la encuesta <span className="text-red-400">*</span>
          </label>
          <input
            value={pollId}
            onChange={(e) => setPollId(e.target.value)}
            placeholder="poll_jornada"
            required
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 font-mono text-sm text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/50"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-400">
            ID de la opción votada <span className="text-red-400">*</span>
          </label>
          <input
            value={choiceId}
            onChange={(e) => setChoiceId(e.target.value)}
            placeholder="jornada_favor"
            required
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 font-mono text-sm text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/50"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-400">
            Factor cegador (blindingFactor) <span className="text-red-400">*</span>
          </label>
          <input
            value={blindingFactor}
            onChange={(e) => setBlindingFactor(e.target.value)}
            placeholder="a3f9c2d1..."
            required
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 font-mono text-sm text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/50"
          />
          <p className="mt-1 text-[10px] text-slate-600">
            Encuentra estos datos en el archivo <code className="text-slate-500">recibo_voto_*.json</code> que descargaste al votar.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-2.5 text-sm font-semibold text-white transition-all hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Verificando...
            </>
          ) : (
            <>
              <Search size={14} />
              Verificar en blockchain
            </>
          )}
        </button>
      </form>

      {/* Result */}
      {result && (
        <div className={`mt-6 rounded-2xl border p-5 ${
          result.valid
            ? 'border-emerald-500/30 bg-emerald-500/5'
            : 'border-red-500/30 bg-red-500/5'
        }`}>
          <div className="flex items-start gap-3 mb-4">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
              result.valid ? 'bg-emerald-500/20' : 'bg-red-500/20'
            }`}>
              {result.valid
                ? <CheckCircle2 size={18} className="text-emerald-400" />
                : <AlertCircle size={18} className="text-red-400" />
              }
            </div>
            <div>
              <p className={`font-semibold text-sm ${result.valid ? 'text-emerald-300' : 'text-red-300'}`}>
                {result.valid ? 'Voto verificado ✓' : 'No encontrado'}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">{result.message}</p>
            </div>
          </div>

          {result.valid && (
            <div className="space-y-2 rounded-xl border border-white/[0.05] bg-black/20 p-3">
              {[
                { label: 'Bloque', value: `#${result.blockIndex}`, icon: Hash },
                { label: 'TX ID', value: result.txId ?? '', icon: Hash },
                { label: 'Fecha', value: result.timestamp ? new Date(result.timestamp).toLocaleString('es-ES') : '', icon: Clock },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Icon size={9} />
                    {label}
                  </span>
                  <span className="font-mono text-[10px] text-slate-300">{value}</span>
                </div>
              ))}
            </div>
          )}

          {commitment && (
            <div className="mt-3 rounded-xl border border-white/[0.04] bg-black/10 p-3">
              <p className="text-[9px] text-slate-600 mb-1 font-semibold uppercase tracking-wider">Compromiso calculado</p>
              <p className="font-mono text-[10px] text-slate-500 break-all">{commitment}</p>
            </div>
          )}
        </div>
      )}

      {/* Info box */}
      <div className="mt-6 rounded-xl border border-white/[0.04] bg-white/[0.015] p-4">
        <p className="text-[11px] font-semibold text-slate-400 mb-2">¿Cómo funciona la verificación?</p>
        <p className="text-[10px] text-slate-600 leading-relaxed">
          El sistema recalcula el compromiso <code className="text-slate-500">SHA256("commitment:" + pollId + ":" + choiceId + ":" + blindingFactor)</code> y
          lo busca en la blockchain. Si está presente, tu voto fue registrado.
          Nadie puede falsificar este hash sin conocer el factor cegador que solo tú tienes.
        </p>
      </div>
    </main>
  );
}
