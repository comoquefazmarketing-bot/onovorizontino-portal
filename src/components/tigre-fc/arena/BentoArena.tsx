'use client';
// Grade principal do hub (padrão console): Time dos Sonhos em destaque com o campinho salvo e os 3 minigames ao lado.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ELENCO_2027, FORMACOES } from '@/data/tigre-fc-2027';
import type { Escolha } from '../pre-temporada/SeletorFifa';

const STORAGE = 'tfc27:time-dos-sonhos'; // mesma chave do TimeDosSonhos
type Salvo = { formacao: string; escolhas: Record<string, Escolha>; capitao: string | null };
const VAZIO: Salvo = { formacao: '4-3-3', escolhas: {}, capitao: null };

const JOGOS = [
  { href: '/tigre-fc/penaltis', icone: '⚽', nome: 'Pênaltis no Jorjão', info: '5 cobranças', xp: '+15 XP/gol' },
  { href: '/tigre-fc/faltas', icone: '🎯', nome: 'Faltas com Barreira', info: 'Efeito Magnus', xp: '+20 XP/gol' },
  { href: '/tigre-fc/goleiro', icone: '🧤', nome: 'Goleiro no Jorjão', info: '5 defesas', xp: '+15 XP/defesa' },
];
const TILE = 'group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0D1117] transition duration-200 hover:border-yellow-500 focus-visible:border-yellow-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 motion-safe:hover:scale-[1.015] motion-safe:focus-visible:scale-[1.015]';

export default function BentoArena() {
  const [time, setTime] = useState<Salvo>(VAZIO);
  useEffect(() => {
    const ler = () => {
      try {
        const d = { ...VAZIO, ...JSON.parse(localStorage.getItem(STORAGE) ?? '{}') } as Salvo;
        setTime(FORMACOES[d.formacao] && d.escolhas ? d : VAZIO);
      } catch { setTime(VAZIO); }
    };
    // O próprio TimeDosSonhos salva sem avisar: relê quando a grade volta à tela
    ler();
    const alvo = document.getElementById('desafios');
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) ler(); });
    if (alvo) io.observe(alvo);
    window.addEventListener('tfc27:nuvem', ler);
    return () => { io.disconnect(); window.removeEventListener('tfc27:nuvem', ler); };
  }, []);

  const slots = FORMACOES[time.formacao].map((s) => {
    const e = time.escolhas[s.id];
    const atleta = e?.tipo === 'elenco' ? ELENCO_2027.find((a) => a.id === e.id) : undefined;
    return { ...s, nome: atleta?.nome ?? (e?.tipo === 'sonho' ? e.nome : ''), foto: atleta?.foto ?? (e?.tipo === 'sonho' ? e.foto : undefined) };
  });
  const escalados = slots.filter((s) => s.nome).length;

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <Link href="/tigre-fc#time-dos-sonhos" className={`${TILE} flex flex-col lg:col-span-3`}>
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <span className="relative flex items-start justify-between gap-3 p-5 pb-0">
          <span>
            <span className="block text-xl font-black uppercase italic leading-tight sm:text-2xl">⚡ Time dos Sonhos</span>
            <span className="mt-1 block text-sm font-bold text-yellow-400">Série A 2027 · {time.formacao}</span>
          </span>
          <span className="shrink-0 rounded-lg bg-black/70 px-3 py-1.5 text-sm font-black tabular-nums">{escalados}/11 <span className="font-bold text-zinc-400">escalados</span></span>
        </span>
        <span aria-hidden className="relative mx-5 mt-4 block min-h-[300px] flex-1 overflow-hidden rounded-xl border border-white/25"
          style={{ background: 'repeating-linear-gradient(0deg, #17512b 0 12.5%, #1b5d32 12.5% 25%)' }}>
          <span className="absolute inset-x-0 top-1/2 border-t border-white/30" />
          <span className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30" />
          <span className="absolute left-1/2 top-0 h-[15%] w-2/5 -translate-x-1/2 border border-t-0 border-white/30" />
          <span className="absolute bottom-0 left-1/2 h-[15%] w-2/5 -translate-x-1/2 border border-b-0 border-white/30" />
          {slots.map((s) => (
            <span key={s.id} className="absolute flex w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: `${10 + s.x * .8}%`, top: `${6 + s.y * .82}%` }}>
              <span className={`grid h-9 w-9 place-items-center overflow-hidden rounded-full border-2 text-[10px] font-black ${s.nome ? (time.capitao === s.id ? 'border-yellow-400 bg-[#0D1117]' : 'border-white bg-[#0D1117]') : 'border-dashed border-white/50 bg-black/30 text-white/80'}`}>
                {s.foto ? <img src={s.foto} alt="" loading="lazy" className="h-full w-full object-cover object-top" /> : s.nome ? s.nome[0] : s.posicao}
              </span>
              {s.nome && <span className="mt-0.5 max-w-full truncate rounded bg-black/75 px-1 text-[10px] font-bold leading-4">{s.nome.split(' ').at(-1)}</span>}
            </span>
          ))}
        </span>
        <span className="relative m-5 mt-4 rounded-xl bg-yellow-500 py-4 text-center text-sm font-black uppercase tracking-wide text-black transition-colors group-hover:bg-yellow-400">Montar / Escalar time</span>
      </Link>
      <div className="grid gap-4 lg:col-span-2 lg:grid-rows-3">
        {JOGOS.map((j) => (
          <Link key={j.href} href={j.href} className={`${TILE} flex items-center gap-4 p-4 sm:p-5`}>
            <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-white/10 text-3xl transition-colors group-hover:bg-yellow-500">{j.icone}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-black uppercase italic leading-tight">{j.nome}</span>
              <span className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-zinc-300">{j.info}
                <span className="rounded bg-yellow-500/15 px-2 py-0.5 text-xs font-black text-yellow-400">{j.xp}</span>
              </span>
            </span>
            <span aria-hidden className="text-2xl font-black text-zinc-500 transition group-hover:translate-x-1 group-hover:text-yellow-500">›</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
