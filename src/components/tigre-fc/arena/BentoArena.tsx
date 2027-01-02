// Campo 3D do Time dos Sonhos em destaque no hub (os minigames ficam no Catálogo).
import TimeDosSonhos from '../pre-temporada/TimeDosSonhos';

// Grade principal do hub (padrão console): o campo 3D do Time dos Sonhos em destaque e os 3 minigames ao lado.
import Link from 'next/link';
import TimeDosSonhos from '../pre-temporada/TimeDosSonhos';

const JOGOS = [
  { href: '/tigre-fc/penaltis', img: '/img/tigre-fc/capa-penaltis-uefa.png', nome: 'Pênaltis no Jorjão', xp: '+15 XP/gol' },
  { href: '/tigre-fc/faltas', img: '/img/tigre-fc/capa-faltas-uefa.png', nome: 'Faltas com Barreira', xp: '+20 XP/gol' },
  { href: '/tigre-fc/goleiro', img: '/img/tigre-fc/capa-goleiro-uefa.png', nome: 'Goleiro no Jorjão', xp: '+15 XP/defesa' },
];

export default function BentoArena() {
  return (
    <div id="time-dos-sonhos" className="grid gap-6 md:grid-cols-2">
      <TimeDosSonhos />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {JOGOS.map((j) => (
          <Link key={j.href} href={j.href} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border border-white/10 transition-transform duration-500 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-yellow-500">
            <img src={j.img} alt={j.nome} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-transparent p-4 flex flex-col justify-end">
              <span className="mb-2 w-fit rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-black uppercase text-white tracking-widest border border-white/20">
                {j.xp}
              </span>
              <span className="text-sm font-black uppercase italic leading-tight text-white mb-3">
                {j.nome}
              </span>
              <span className="flex items-center justify-center rounded-lg border border-yellow-500/50 bg-black/50 py-2 text-xs font-black uppercase tracking-widest text-white transition-colors group-hover:bg-yellow-500 group-hover:text-black">
                ▶ Jogar
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

