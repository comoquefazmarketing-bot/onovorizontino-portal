// Grade principal do hub (padrão console): o campo 3D do Time dos Sonhos em destaque e os 3 minigames ao lado.
import Link from 'next/link';
import TimeDosSonhos from '../pre-temporada/TimeDosSonhos';

const JOGOS = [
  { href: '/tigre-fc/penaltis', icone: '⚽', nome: 'Pênaltis no Jorjão', info: '5 cobranças', xp: '+15 XP/gol' },
  { href: '/tigre-fc/faltas', icone: '🎯', nome: 'Faltas com Barreira', info: 'Efeito Magnus', xp: '+20 XP/gol' },
  { href: '/tigre-fc/goleiro', icone: '🧤', nome: 'Goleiro no Jorjão', info: '5 defesas', xp: '+15 XP/defesa' },
];

export default function BentoArena() {
  return (
    <div id="time-dos-sonhos">
      <TimeDosSonhos lateral={JOGOS.map((j) => (
        <Link key={j.href} href={j.href} className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-[#0D1117] p-4 transition duration-200 hover:border-yellow-500 focus-visible:border-yellow-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 motion-safe:hover:scale-[1.015] sm:p-5">
          <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-white/10 text-3xl transition-colors group-hover:bg-yellow-500">{j.icone}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-black uppercase italic leading-tight">{j.nome}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-zinc-300">{j.info}
              <span className="rounded bg-yellow-500/15 px-2 py-0.5 text-xs font-black text-yellow-400">{j.xp}</span>
            </span>
          </span>
          <span aria-hidden className="text-2xl font-black text-zinc-500 transition group-hover:translate-x-1 group-hover:text-yellow-500">›</span>
        </Link>
      ))} />
    </div>
  );
}
