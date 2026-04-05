import Link from 'next/link';
import { ShieldCheck, Eye, Link2, Fingerprint, ArrowRight, TrendingUp, Layers, CheckCircle2 } from 'lucide-react';
import { getPolls } from '@/lib/store';
import { getStats } from '@/lib/blockchain';

export default async function HomePage() {
  const polls = getPolls();
  const stats = getStats();
  const activePolls = polls.filter((p) => p.status === 'active' && p.endsAt > Date.now());

  return (
    <main className="relative">
      {/* Grid background */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px]" />

      {/* Hero */}
      <section className="relative mx-auto max-w-5xl px-4 pt-24 pb-20 text-center sm:px-6">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xs font-medium text-cyan-400">
            {stats.totalVotes.toLocaleString('es-ES')} votos registrados en la blockchain
          </span>
        </div>

        <h1 className="mb-4 text-4xl sm:text-6xl font-bold tracking-tight text-white">
          Vota con{' '}
          <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
            total confianza
          </span>
        </h1>

        <p className="mx-auto mb-8 max-w-2xl text-base text-slate-400 leading-relaxed sm:text-lg">
          SAVES es un sistema de voto anónimo y verificable que usa criptografía de clave pública,
          compromisos criptográficos y blockchain para garantizar la integridad sin comprometer
          tu privacidad.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/polls"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all hover:from-cyan-500 hover:to-blue-500 hover:shadow-cyan-500/30"
          >
            Ver encuestas activas
            <ArrowRight size={15} />
          </Link>
          <Link
            href="/blockchain"
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-300 transition-all hover:border-white/20 hover:text-white"
          >
            <Layers size={15} />
            Explorar blockchain
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Votos emitidos', value: stats.totalVotes.toLocaleString('es-ES'), icon: TrendingUp, colour: 'text-cyan-400' },
            { label: 'Bloques en la cadena', value: stats.totalBlocks.toLocaleString('es-ES'), icon: Layers, colour: 'text-blue-400' },
            { label: 'Encuestas activas', value: activePolls.length.toString(), icon: Eye, colour: 'text-violet-400' },
            { label: 'Integridad', value: stats.isValid ? '✓ Válida' : '✗ Error', icon: CheckCircle2, colour: stats.isValid ? 'text-emerald-400' : 'text-red-400' },
          ].map(({ label, value, icon: Icon, colour }) => (
            <div key={label} className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 text-center">
              <Icon size={18} className={`mx-auto mb-2 ${colour}`} />
              <p className={`text-xl font-bold sm:text-2xl ${colour}`}>{value}</p>
              <p className="mt-0.5 text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">¿Cómo funciona?</h2>
          <p className="mt-2 text-sm text-slate-500">Cuatro pasos para un voto seguro, anónimo y verificable</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              icon: Fingerprint,
              title: 'Autenticación sin identidad',
              desc: 'Tu certificado digital (DNIe o FNMT) firma un desafío criptográfico. El servidor verifica la firma sin recibir datos personales.',
              colour: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20',
              iconColour: 'text-cyan-400',
            },
            {
              step: '02',
              icon: ShieldCheck,
              title: 'Voto con compromiso',
              desc: 'Tu voto se combina con un factor cegador aleatorio para crear un hash criptográfico. El servidor no conoce tu elección.',
              colour: 'from-blue-500/20 to-blue-500/5 border-blue-500/20',
              iconColour: 'text-blue-400',
            },
            {
              step: '03',
              icon: Link2,
              title: 'Registro en blockchain',
              desc: 'El compromiso y el nullifier (que previene el doble voto) se registran en un bloque enlazado criptográficamente.',
              colour: 'from-violet-500/20 to-violet-500/5 border-violet-500/20',
              iconColour: 'text-violet-400',
            },
            {
              step: '04',
              icon: Eye,
              title: 'Verificación pública',
              desc: 'Cualquiera puede verificar que su voto existe en la cadena con su recibo. Los datos son públicos pero nadie sabe a quién pertenecen.',
              colour: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20',
              iconColour: 'text-emerald-400',
            },
          ].map(({ step, icon: Icon, title, desc, colour, iconColour }) => (
            <div key={step} className={`relative rounded-2xl border bg-gradient-to-b p-5 ${colour}`}>
              <span className="absolute top-4 right-4 font-mono text-xs text-slate-700 font-bold">{step}</span>
              <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black/20 ${iconColour}`}>
                <Icon size={18} />
              </div>
              <h3 className="mb-2 text-sm font-semibold text-white">{title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Active polls preview */}
      {activePolls.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Encuestas activas</h2>
            <Link href="/polls" className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
              Ver todas <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activePolls.slice(0, 3).map((poll) => (
              <Link
                key={poll.id}
                href={`/polls/${poll.id}`}
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 transition-all hover:border-cyan-500/30 hover:bg-white/[0.05]"
              >
                <span className="mb-2 inline-block rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
                  {poll.category}
                </span>
                <p className="text-sm font-medium text-white line-clamp-2 group-hover:text-cyan-100 transition-colors mb-2">
                  {poll.title}
                </p>
                <p className="text-xs text-slate-600">{poll.totalVotes} votos emitidos</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Guarantees */}
      <section className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 sm:p-10">
          <h2 className="mb-8 text-center text-xl font-bold text-white sm:text-2xl">
            Garantías del sistema
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              { title: 'Anonimato garantizado', desc: 'Los nullifiers impiden el doble voto sin revelar quién eres. El servidor nunca conoce la relación entre tu identidad y tu voto.', icon: '🔒' },
              { title: 'Verificabilidad individual', desc: 'Puedes probar matemáticamente que tu voto fue contabilizado usando el hash de compromiso de tu recibo.', icon: '✅' },
              { title: 'Auditoría pública', desc: 'Toda la cadena de bloques es pública. Cualquier observador puede verificar la integridad sin acceder a datos personales.', icon: '🌐' },
              { title: 'Sin punto único de fallo', desc: 'La estructura de Merkle permite verificar la inclusión de cualquier voto sin descargar toda la cadena.', icon: '⛓️' },
            ].map(({ title, desc, icon }) => (
              <div key={title} className="flex gap-3">
                <span className="text-xl">{icon}</span>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-1">{title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
