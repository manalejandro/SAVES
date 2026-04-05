import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/[0.06] bg-[#050510]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-gradient-to-br from-cyan-500 to-blue-600">
                <ShieldCheck size={14} className="text-white" />
              </div>
              <span className="font-bold text-white text-sm">
                SAV<span className="text-cyan-400">ES</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Sistema Anónimo de Voto Electrónico Seguro. Verificable, transparente y criptográficamente seguro.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Plataforma</h4>
            <ul className="space-y-2">
              {[['Encuestas activas', '/polls'], ['Blockchain', '/blockchain'], ['Verificar voto', '/verify'], ['Crear encuesta', '/create']].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-xs text-slate-500 hover:text-cyan-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Protocolo</h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li>Esquema de compromisos</li>
              <li>Nullifiers anti-doble voto</li>
              <li>Árbol de Merkle</li>
              <li>SHA-256 + ECDSA</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Proyecto</h4>
            <a
              href="https://github.com/manalejandro/saves"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-cyan-400 transition-colors"
            >
              <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
              manalejandro/saves
            </a>
            <p className="mt-3 text-xs text-slate-600">Licencia MIT · Código abierto</p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/[0.04] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            © 2026 SAVES · Todos los datos de voto son públicos y verificables
          </p>
          <p className="text-xs text-slate-700">
            Ningún dato personal es almacenado ni transmitido
          </p>
        </div>
      </div>
    </footer>
  );
}
