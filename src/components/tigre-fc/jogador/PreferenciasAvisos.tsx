'use client';
// Escolha dos temas de aviso no celular: o torcedor recebe só o que quer (o sino continua mostrando tudo).
import { useEffect, useState } from 'react';

type R = { logado: boolean; temas?: Record<string, string>; desligados?: string[] };
export default function PreferenciasAvisos() {
  const [r, setR] = useState<R | null>(null);
  useEffect(() => { fetch('/api/tigre-fc/preferencias', { cache: 'no-store' }).then((x) => x.json()).then(setR).catch(() => undefined); }, []);
  if (!r?.logado || !r.temas) return null;
  const off = new Set(r.desligados ?? []);
  const trocar = async (t: string) => {
    const novo = new Set(off); if (novo.has(t)) novo.delete(t); else novo.add(t);
    setR({ ...r, desligados: [...novo] });
    await fetch('/api/tigre-fc/preferencias', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ desligados: [...novo] }) }).catch(() => undefined);
  };
  return (
    <section className="mt-3 border border-white/10 bg-black/60 p-4" style={{ clipPath: 'polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)' }}>
      <h2 className="text-lg font-black uppercase italic">Avisos no celular</h2>
      <p className="text-xs text-zinc-500">Escolha o que quer receber. O sino do Tigre FC continua mostrando tudo.</p>
      <ul className="mt-3 space-y-2">
        {Object.entries(r.temas).map(([t, rot]) => {
          const ligado = !off.has(t);
          return (
            <li key={t}>
              <button type="button" role="switch" aria-checked={ligado} onClick={() => trocar(t)} className="flex w-full items-center justify-between gap-3 text-left text-sm">
                <span className={ligado ? 'text-white' : 'text-zinc-500'}>{rot}</span>
                <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${ligado ? 'bg-yellow-500' : 'bg-zinc-700'}`}>
                  <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${ligado ? 'left-[22px]' : 'left-0.5'}`} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
