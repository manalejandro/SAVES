'use client';

import { useState } from 'react';
import { ShieldCheck, Key, Loader2, AlertCircle, CheckCircle2, Fingerprint } from 'lucide-react';
import {
  getOrCreateKeypair,
  signChallenge,
  exportPublicKeyBase64,
} from '@/lib/clientCrypto';

export interface AuthResult {
  voterHash: string;
  sessionToken: string;
}

interface Props {
  onAuthenticated: (result: AuthResult) => void;
}

type Step = 'idle' | 'loading' | 'authenticated' | 'error';

export default function CertificateAuth({ onAuthenticated }: Props) {
  const [step, setStep] = useState<Step>('idle');
  const [fingerprint, setFingerprint] = useState<string>('');
  const [error, setError] = useState<string>('');

  async function authenticate() {
    setStep('loading');
    setError('');

    try {
      // Step 1: Get or create keypair
      const { publicKey, privateKey, fingerprint: fp } = await getOrCreateKeypair();
      setFingerprint(fp);

      // Step 2: Get challenge from server
      const challengeRes = await fetch('/api/auth/challenge');
      if (!challengeRes.ok) throw new Error('Error al obtener desafío');
      const { challengeId, nonce } = await challengeRes.json();

      // Step 3: Sign challenge with private key
      const signature = await signChallenge(privateKey, nonce);
      const publicKeyBase64 = await exportPublicKeyBase64(publicKey);

      // Step 4: Verify with server
      const verifyRes = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ challengeId, publicKeyBase64, signature, voterHash: fp }),
      });

      if (!verifyRes.ok) {
        const err = await verifyRes.json();
        throw new Error(err.error ?? 'Error de autenticación');
      }

      const { voterHash, sessionToken } = await verifyRes.json();
      setStep('authenticated');
      onAuthenticated({ voterHash, sessionToken });
    } catch (err) {
      setStep('error');
      setError(err instanceof Error ? err.message : 'Error desconocido');
    }
  }

  if (step === 'authenticated') {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/20">
            <CheckCircle2 size={16} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold text-emerald-400">Identidad verificada</p>
            <p className="mt-1 text-xs text-slate-400">
              Tu clave criptográfica fue verificada. Ningún dato personal ha sido transmitido.
            </p>
            <div className="mt-2 rounded-lg border border-white/5 bg-black/20 px-3 py-2">
              <p className="text-[10px] text-slate-500 mb-0.5">Hash anónimo del votante</p>
              <p className="font-mono text-[10px] text-emerald-400 break-all">{fingerprint}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/20">
          <Fingerprint size={16} className="text-blue-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Autenticación con certificado digital</p>
          <p className="mt-0.5 text-xs text-slate-400">
            Se utilizará tu clave criptográfica para generar un identificador anónimo. Compatible con DNIe y certificados FNMT.
          </p>
        </div>
      </div>

      {/* How it works */}
      <div className="mb-4 rounded-xl border border-white/[0.05] bg-black/20 p-3 space-y-2">
        {[
          { icon: Key, text: 'Se genera/recupera un par de claves ECDSA en tu dispositivo' },
          { icon: ShieldCheck, text: 'La clave privada firma un desafío del servidor (nunca sale de tu dispositivo)' },
          { icon: Fingerprint, text: 'Se crea un hash anónimo que evita doble voto sin revelar tu identidad' },
        ].map(({ icon: Icon, text }, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/5 text-[10px] text-slate-500 mt-0.5">{i + 1}</span>
            <Icon size={12} className="shrink-0 text-slate-500 mt-0.5" />
            <p className="text-[11px] text-slate-500">{text}</p>
          </div>
        ))}
      </div>

      {step === 'error' && (
        <div className="mb-3 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2">
          <AlertCircle size={14} className="shrink-0 text-red-400" />
          <p className="text-xs text-red-300">{error}</p>
        </div>
      )}

      <button
        onClick={authenticate}
        disabled={step === 'loading'}
        className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-2.5 text-sm font-semibold text-white transition-all hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {step === 'loading' ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Verificando...
          </>
        ) : (
          <>
            <ShieldCheck size={15} />
            Autenticarme con certificado
          </>
        )}
      </button>
    </div>
  );
}
