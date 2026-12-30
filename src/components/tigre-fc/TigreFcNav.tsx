'use client';
// Menu único do Tigre FC no padrão console: 4 abas com L1/R1 (anterior/próxima) e o sino de avisos.
// Fora do hub, a aba aberta mostra as telas dela numa segunda linha; nas telas de minigame, não (o jogo precisa da altura).
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Avisos from './Avisos';
import BotaoSom from './BotaoSom';

type Aba = { href: string; rotulo: string; telas: string[]; sub?: { href: string; rotulo: string }[] };
const ABAS: Aba[] = [
  { href: '/tigre-fc', rotulo: 'Jogar', telas: ['/tigre-fc/penaltis', '/tigre-fc/faltas', '/tigre-fc/goleiro', '/tigre-fc/quem-e'] },
  { href: '/tigre-fc#time-dos-sonhos', rotulo: 'Meu elenco', telas: ['/tigre-fc/escalar', '/tigre-fc/resultado'], sub: [
    { href: '/tigre-fc#time-dos-sonhos', rotulo: 'Time dos sonhos' }, { href: '/tigre-fc/escalar', rotulo: 'Escalar rodada' }] },
  { href: '/tigre-fc#mercado', rotulo: 'Mercado', telas: ['/tigre-fc/vem-ou-nao-vem'], sub: [
    { href: '/tigre-fc#mercado', rotulo: 'Pedir reforços' }, { href: '/tigre-fc/vem-ou-nao-vem', rotulo: 'Vem ou não vem?' }] },
  { href: '/tigre-fc/ranking', rotulo: 'Ranking & Ligas', telas: ['/tigre-fc/ranking', '/tigre-fc/minijogos', '/tigre-fc/ligas', '/tigre-fc/perfil', '/tigre-fc/jogador', '/tigre-fc/duelo'], sub: [
    { href: '/tigre-fc/ranking', rotulo: 'Ranking' }, { href: '/tigre-fc/minijogos', rotulo: 'Minijogos' }, { href: '/tigre-fc/ligas', rotulo: 'Ligas' }, { href: '/tigre-fc/perfil', rotulo: 'Perfil' }] },
];
const BOTAO_LR = 'hidden h-7 shrink-0 items-center rounded-md border border-white/25 px-2 text-[10px] font-black text-zinc-300 transition-colors hover:border-yellow-500 hover:text-yellow-500 md:flex';

export default function TigreFcNav() {
  const p = usePathname() ?? '/tigre-fc';
  const atual = p === '/tigre-fc' ? 0 : ABAS.findIndex((a) => a.telas.some((t) => p.startsWith(t)));
  const vizinha = (d: number) => ABAS[(Math.max(0, atual) + d + ABAS.length) % ABAS.length];
  const sub = ABAS[atual]?.sub;
  return (
    <nav aria-label="Tigre FC" className="relative z-40 tfc-nav border-b">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 px-4 py-2 md:flex-nowrap">
        <Link href="/tigre-fc" className="flex shrink-0 items-center gap-2" aria-label="Tigre FC · início">
          <img src="/img/tigre-fc-logo-128.webp" alt="" className="h-8 w-8 object-contain" />
          <span className="text-sm font-black uppercase italic tracking-tight">Tigre <span className="text-yellow-500">FC</span></span>
        </Link>
        <div className="order-last flex w-full min-w-0 items-center justify-center gap-3 md:order-none md:w-auto md:flex-1">
          <Link href={vizinha(-1).href} aria-label={`Aba anterior: ${vizinha(-1).rotulo}`} className={BOTAO_LR}>L1</Link>
          <ul className="grid w-full grid-cols-4 gap-1 md:flex md:w-auto">
            {ABAS.map((a, i) => (
              <li key={a.href}>
                <Link href={a.href} aria-current={i === atual ? 'page' : undefined}
                  className={`flex min-h-11 items-center justify-center border-b-2 px-1 py-2 text-center text-[11px] font-black uppercase leading-tight transition-colors md:whitespace-nowrap md:px-5 md:text-xs md:tracking-widest ${i === atual ? 'border-yellow-500 text-yellow-500' : 'border-transparent text-zinc-400 hover:border-white/30 hover:text-white'}`}>
                  {a.rotulo}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={vizinha(1).href} aria-label={`Próxima aba: ${vizinha(1).rotulo}`} className={BOTAO_LR}>R1</Link>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <BotaoSom className="!h-10 !w-10" />
          <Avisos />
        </div>
      </div>
      {sub && (
        <ul className="mx-auto flex max-w-7xl justify-center gap-1 border-t border-white/10 px-4">
          {sub.map((s) => (
            <li key={s.href}>
              <Link href={s.href} aria-current={p.startsWith(s.href) ? 'page' : undefined}
                className={`flex min-h-10 items-center px-3 text-xs font-bold transition-colors ${p.startsWith(s.href) ? 'text-white' : 'text-zinc-500 hover:text-white'}`}>{s.rotulo}</Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
