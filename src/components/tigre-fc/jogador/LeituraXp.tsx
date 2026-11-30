'use client';
// XP de leitura: a matéria conta quando o torcedor chega ao fim do texto e já passou 20 s na página.
// Chegou ao fim uma vez, está valendo: pode seguir rolando até os comentários que o XP cai quando completar o tempo.
// No fim da matéria aparece um card mostrando a situação (faltando tempo, +XP, já contada, limite do dia, entrar).
import { registrarEvento } from '@/lib/analytics';
import { useEffect, useRef, useState } from 'react';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';

const MINIMO_MS = 20000;
type Estado =
  | { tipo: 'carregando' } | { tipo: 'deslogado'; xp: number } | { tipo: 'lendo'; xp: number; restam: number }
  | { tipo: 'ganhou'; xp: number } | { tipo: 'ja' } | { tipo: 'limite'; limite: number } | { tipo: 'erro' };

export default function LeituraXp({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [volta, setVolta] = useState(`/noticias/${slug}`);

  useEffect(() => {
    setVolta(window.location.pathname);
    const inicio = Date.now();
    let vivo = true, chegou = false, feito = false;
    let timer: ReturnType<typeof setTimeout> | undefined, tique: ReturnType<typeof setInterval> | undefined;
    let xp = 5;

    const conceder = async () => {
      if (feito || !vivo) return;
      feito = true; clearInterval(tique);
      registrarEvento('leitura_completa', { materia: slug });
      const r = await fetch('/api/tigre-fc/xp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'leitura', ref: slug }) })
        .then((x) => x.json()).catch(() => null) as { ok?: boolean; ganho?: number; motivo?: string } | null;
      if (!vivo) return;
      if (r?.ganho) { setEstado({ tipo: 'ganhou', xp: r.ganho }); mostrarXp(r.ganho); }
      else if (r?.motivo === 'ja') setEstado({ tipo: 'ja' });
      else if (r?.motivo === 'limite') setEstado({ tipo: 'limite', limite: 5 });
      else setEstado({ tipo: 'erro' });
    };
    const chegouAoFim = () => {
      if (chegou || feito) return;
      chegou = true;
      const falta = MINIMO_MS - (Date.now() - inicio);
      if (falta <= 0) { conceder(); return; }
      setEstado({ tipo: 'lendo', xp, restam: Math.ceil(falta / 1000) });
      tique = setInterval(() => setEstado({ tipo: 'lendo', xp, restam: Math.max(1, Math.ceil((MINIMO_MS - (Date.now() - inicio)) / 1000)) }), 1000);
      timer = setTimeout(conceder, falta + 50);
    };

    const el = ref.current;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) chegouAoFim(); });
    // Rolagem muito rápida pode pular o fim sem o observador ver: passou da posição, também vale
    const aoRolar = () => { if (el && el.getBoundingClientRect().top < window.innerHeight) chegouAoFim(); };

    fetch(`/api/tigre-fc/xp?leitura=${encodeURIComponent(slug)}`, { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      if (!vivo) return;
      xp = d.xp ?? 5;
      if (!d.logado) { setEstado({ tipo: 'deslogado', xp }); return; }
      if (d.ja) { setEstado({ tipo: 'ja' }); return; }
      if (d.hoje >= d.limite) { setEstado({ tipo: 'limite', limite: d.limite }); return; }
      setEstado({ tipo: 'lendo', xp, restam: 0 });
      if (el) { obs.observe(el); window.addEventListener('scroll', aoRolar, { passive: true }); aoRolar(); }
    }).catch(() => vivo && setEstado({ tipo: 'erro' }));

    return () => { vivo = false; obs.disconnect(); clearTimeout(timer); clearInterval(tique); window.removeEventListener('scroll', aoRolar); };
  }, [slug]);

  return (
    <div ref={ref} className="mt-10">
      {estado.tipo === 'lendo' && (
        <div role="status" className="flex items-center gap-3 rounded-2xl border border-yellow-500/30 bg-yellow-500/[.06] px-4 py-3 text-sm text-zinc-200">
          <Icone />
          {estado.restam > 0
            ? <span>Leitura quase completa: em <b className="tabular-nums text-yellow-400">{estado.restam}s</b> você ganha <b className="text-yellow-400">+{estado.xp} XP</b> no Tigre FC.</span>
            : <span>Leia até aqui e ganhe <b className="text-yellow-400">+{estado.xp} XP</b> no Tigre FC.</span>}
        </div>
      )}
      {estado.tipo === 'ganhou' && (
        <div role="status" className="flex items-center gap-3 rounded-2xl border border-yellow-500 bg-yellow-500/15 px-4 py-3 text-sm font-bold text-white shadow-[0_0_30px_rgba(245,196,0,.25)]">
          <Icone /> <span>Leitura concluída: <span className="text-yellow-400">+{estado.xp} XP</span> no seu Tigre FC.</span>
        </div>
      )}
      {estado.tipo === 'ja' && (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.03] px-4 py-3 text-sm text-zinc-400">
          <Icone /> Você já ganhou o XP desta matéria. Cada matéria vale uma vez.
        </div>
      )}
      {estado.tipo === 'limite' && (
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[.03] px-4 py-3 text-sm text-zinc-400">
          <Icone /> Você já leu {estado.limite} matérias hoje e bateu o limite de XP de leitura. Amanhã tem mais.
        </div>
      )}
      {estado.tipo === 'deslogado' && (
        <a href={`/api/auth/google?volta=${encodeURIComponent(volta)}`}
          className="flex items-center gap-3 rounded-2xl border border-yellow-500/40 bg-yellow-500/[.06] px-4 py-3 text-sm text-zinc-200 hover:bg-yellow-500/10">
          <Icone /> <span>Entre com Google e ganhe <b className="text-yellow-400">+{estado.xp} XP</b> no Tigre FC por matéria lida até o fim.</span>
        </a>
      )}
    </div>
  );
}

function Icone() {
  return (
    <svg className="shrink-0 text-yellow-400" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d="M12 2 4 6v6c0 5 3.4 8.6 8 10 4.6-1.4 8-5 8-10V6l-8-4Z" /><path d="m9 12 2 2 4-4" />
    </svg>
  );
}

