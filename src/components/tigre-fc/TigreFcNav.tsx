'use client';
// Menu único de todas as telas do Tigre FC: mesma cara em qualquer página do jogo, com o sino de avisos.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Avisos from './Avisos';
import BotaoSom from './BotaoSom';

const ABAS: { href: string; rotulo: string; ativo: (p: string) => boolean }[] = [
  { href: '/tigre-fc', rotulo: 'Início', ativo: (p) => p === '/tigre-fc' },
  { href: '/tigre-fc/escalar', rotulo: 'Escalar', ativo: (p) => p.startsWith('/tigre-fc/escalar') },
  { href: '/tigre-fc#desafios', rotulo: 'Jogar', ativo: () => false },
  { href: '/tigre-fc/penaltis', rotulo: 'Pênaltis', ativo: (p) => p.startsWith('/tigre-fc/penaltis') },
  { href: '/tigre-fc/faltas', rotulo: 'Faltas', ativo: (p) => p.startsWith('/tigre-fc/faltas') },
  { href: '/tigre-fc/goleiro', rotulo: 'Goleiro', ativo: (p) => p.startsWith('/tigre-fc/goleiro') },
  { href: '/tigre-fc/ranking', rotulo: 'Ranking', ativo: (p) => p.startsWith('/tigre-fc/ranking') },
  { href: '/tigre-fc/ligas', rotulo: 'Ligas', ativo: (p) => p.startsWith('/tigre-fc/ligas') },
  { href: '/tigre-fc/quem-e', rotulo: 'Quem é?', ativo: (p) => p.startsWith('/tigre-fc/quem-e') },
  { href: '/tigre-fc/vem-ou-nao-vem', rotulo: 'Vem ou não vem', ativo: (p) => p.startsWith('/tigre-fc/vem-ou-nao-vem') },
  { href: '/tigre-fc/perfil', rotulo: 'Perfil', ativo: (p) => p.startsWith('/tigre-fc/perfil') },
  { href: '/tigre-fc/sobre', rotulo: 'Como jogar', ativo: (p) => p.startsWith('/tigre-fc/sobre') },
  { href: '/tigre-fc/ajuda', rotulo: 'Ajuda', ativo: (p) => p.startsWith('/tigre-fc/ajuda') },
];

export default function TigreFcNav() {
  const p = usePathname() ?? '/tigre-fc';
  return (
    <nav aria-label="Tigre FC" className="relative z-40 tfc-nav border-b">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
        <Link href="/tigre-fc" className="flex shrink-0 items-center gap-2" aria-label="Tigre FC · início">
          <img src="/img/tigre-fc-logo-128.webp" alt="" className="h-8 w-8 object-contain" />
          <span className="hidden text-sm font-black uppercase italic tracking-tight sm:block">Tigre <span className="text-yellow-500">FC</span></span>
        </Link>
        <ul className="no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {ABAS.map((a) => {
            const on = a.ativo(p);
            return (
              <li key={a.href} className="shrink-0">
                <Link href={a.href} aria-current={on ? 'page' : undefined}
                  className={`flex min-h-11 items-center rounded-lg px-4 py-2 text-[11px] font-black uppercase tracking-widest transition-colors ${on ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:bg-white/5 hover:text-white'}`}>
                  {a.rotulo}
                  {a.rotulo === 'Jogar' && <span className="ml-1.5 rounded bg-yellow-500 px-1.5 py-0.5 text-[9px] leading-none text-black">Novo</span>}
                </Link>
              </li>
            );
          })}
        </ul>
        <BotaoSom className="!h-10 !w-10" />
        <Avisos />
      </div>
    </nav>
  );
}
