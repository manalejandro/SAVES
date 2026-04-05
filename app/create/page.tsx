'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const CATEGORIES = ['General', 'Laboral', 'Democracia', 'Tecnología', 'Vivienda', 'Educación', 'Sanidad', 'Medio Ambiente'];

export default function CreatePollPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [options, setOptions] = useState(['', '']);
  const [endsInDays, setEndsInDays] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function addOption() {
    if (options.length < 8) setOptions([...options, '']);
  }

  function removeOption(i: number) {
    if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i));
  }

  function updateOption(i: number, val: string) {
    const next = [...options];
    next[i] = val;
    setOptions(next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    const validOptions = options.map((o) => o.trim()).filter(Boolean);
    if (validOptions.length < 2) {
      setError('Debes proporcionar al menos 2 opciones válidas.');
      return;
    }
    if (!title.trim()) {
      setError('El título es obligatorio.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/polls', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          options: validOptions,
          category,
          endsAt: Date.now() + endsInDays * 86_400_000,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Error al crear la encuesta');

      router.push(`/polls/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/polls" className="mb-6 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors">
        <ArrowLeft size={13} />
        Volver a encuestas
      </Link>

      <h1 className="mb-1 text-2xl font-bold text-white">Crear encuesta</h1>
      <p className="mb-8 text-sm text-slate-500">La encuesta se registrará en la blockchain al recibir el primer voto.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">
            Pregunta <span className="text-red-400">*</span>
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={300}
            placeholder="¿Cuál es tu pregunta?"
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/50 focus:bg-white/[0.06]"
            required
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-300">Descripción</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="Contexto adicional (opcional)..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-600 outline-none resize-none transition-all focus:border-cyan-500/50 focus:bg-white/[0.06]"
          />
        </div>

        {/* Category + duration */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">Categoría</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#0d0d1f] px-4 py-3 text-sm text-white outline-none transition-all focus:border-cyan-500/50"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Duración: {endsInDays} día{endsInDays !== 1 ? 's' : ''}
            </label>
            <input
              type="range"
              min={1}
              max={90}
              value={endsInDays}
              onChange={(e) => setEndsInDays(Number(e.target.value))}
              className="w-full mt-3 accent-cyan-500"
            />
          </div>
        </div>

        {/* Options */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-300">
            Opciones ({options.length}/8) <span className="text-red-400">*</span>
          </label>
          <div className="space-y-2">
            {options.map((opt, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={opt}
                  onChange={(e) => updateOption(i, e.target.value)}
                  placeholder={`Opción ${i + 1}`}
                  maxLength={200}
                  className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition-all focus:border-cyan-500/50 focus:bg-white/[0.06]"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(i)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-500 hover:border-red-500/30 hover:text-red-400 transition-all"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>

          {options.length < 8 && (
            <button
              type="button"
              onClick={addOption}
              className="mt-2 flex items-center gap-1.5 text-xs text-cyan-500 hover:text-cyan-400 transition-colors"
            >
              <Plus size={12} />
              Añadir opción
            </button>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
            <AlertCircle size={14} className="shrink-0 text-red-400" />
            <p className="text-xs text-red-300">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 py-3 text-sm font-semibold text-white transition-all hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Creando...
            </>
          ) : (
            'Publicar encuesta'
          )}
        </button>
      </form>
    </main>
  );
}
