// Catálogo do Tigre FC (estilo streaming): capas dos jogos do Jorjão e todos os outros jeitos de ganhar XP.
import Link from 'next/link';
import { ACOES } from '@/lib/tigre-fc/progresso';

const JOGOS = [
  { href: '/tigre-fc/penaltis', capa: '/img/tigre-fc/capa-penaltis.webp', nome: 'Pênaltis no Jorjão', chamada: '5 cobranças. Só você e o goleiro.', xp: `+${ACOES.penalti_gol.xp} XP por gol` },
  { href: '/tigre-fc/faltas', capa: '/img/tigre-fc/capa-faltas.webp', nome: 'Faltas com Barreira', chamada: 'Curve o dedo e vença a barreira.', xp: `+${ACOES.falta_gol.xp} XP por gol` },
  { href: '/tigre-fc/goleiro', capa: '/img/tigre-fc/capa-goleiro.webp', nome: 'Goleiro no Jorjão', chamada: 'Feche o gol do Tigre.', xp: `+${ACOES.defesa_jorjao.xp} XP por defesa` },
];

const OUTROS = [
  { href: '/tigre-fc/escalar', icone: '📋', nome: 'Escale a rodada', xp: ACOES.escalou_rodada.xp, cor: 'from-yellow-500 to-amber-800' },
  { href: '/tigre-fc/ranking', icone: '⚔️', nome: 'Duelo 1×1', xp: ACOES.duelo_vitoria.xp, cor: 'from-red-500 to-rose-900' },
  { href: '/tigre-fc/quem-e', icone: '🕵️', nome: 'Quem é o Tigre?', xp: ACOES.tigre_do_dia.xp, cor: 'from-violet-500 to-indigo-900' },
  { href: '/tigre-fc/perfil', icone: '🤝', nome: 'Chame um amigo', xp: ACOES.convite_amigo.xp + ACOES.convite_ativo.xp, cor: 'from-emerald-500 to-emerald-900' },
  { href: '#time-dos-sonhos', icone: '⭐', nome: 'Time dos Sonhos', xp: ACOES.time_sonhos.xp, cor: 'from-sky-500 to-blue-900' },
  { href: '#mercado', icone: '🗳️', nome: 'Vote em reforços', xp: ACOES.voto_mercado.xp, cor: 'from-fuchsia-500 to-purple-900' },
  { href: '/tigre-fc/vem-ou-nao-vem', icone: '📡', nome: 'Vem ou Não Vem?', xp: ACOES.boato_palpite.xp, cor: 'from-lime-500 to-green-900' },
  { href: '/noticias', icone: '📰', nome: 'Leia matérias', xp: ACOES.leitura.xp, cor: 'from-zinc-500 to-zinc-900' },
  { href: '/tigre-fc/perfil', icone: '🔥', nome: 'Check-in diário', xp: ACOES.login_diario.xp, cor: 'from-orange-500 to-red-900' },
];

const FILA = 'no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-3 sm:-mx-6 sm:gap-4 sm:scroll-px-6 sm:px-6';
const CARTAO = 'group relative shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 transition duration-300 hover:border-yellow-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 motion-safe:hover:-translate-y-1';

export default function Catalogo() {
  return (
    <div>
      <h2 className="mb-3 text-2xl font-black uppercase italic tracking-tight">Jogue agora no <span className="text-yellow-500">Jorjão</span></h2>
      <div data-livre className={FILA}>
        {JOGOS.map((j) => (
          <Link key={j.href} href={j.href} className={`${CARTAO} aspect-[4/5] w-[78%] sm:w-[calc((100%-2rem)/3)]`}>
            <img src={j.capa} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-500 motion-safe:group-hover:scale-110" />
            <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <span className="absolute left-3 top-3 rounded-full bg-yellow-500 px-3 py-1 text-xs font-black uppercase text-black">{j.xp}</span>
            <span className="absolute inset-x-0 bottom-0 block p-4">
              <span className="block text-2xl font-black uppercase italic leading-none">{j.nome}</span>
              <span className="mt-1 block text-sm text-zinc-300">{j.chamada}</span>
              <span className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-white px-5 text-sm font-black uppercase text-black group-hover:bg-yellow-500">▶ Jogar</span>
            </span>
          </Link>
        ))}
      </div>

      <h3 className="mb-1 mt-5 text-lg font-black uppercase italic">Não é só escalar: <span className="text-yellow-500">ganhe XP de várias formas</span></h3>
      <p className="mb-3 text-sm text-zinc-400">Some pontos todo dia e suba de patente.</p>
      <div data-livre className={FILA}>
        {OUTROS.map((o) => (
          <Link key={o.nome} href={o.href} className={`${CARTAO} flex h-44 w-36 flex-col justify-between bg-gradient-to-br p-3 sm:w-44 ${o.cor}`}>
            <span aria-hidden className="absolute -right-3 -top-2 text-8xl opacity-30 transition motion-safe:group-hover:scale-110">{o.icone}</span>
            <span aria-hidden className="text-3xl">{o.icone}</span>
            <span className="relative">
              <span className="block text-base font-black uppercase italic leading-tight">{o.nome}</span>
              <span className="mt-1 inline-block rounded bg-black/60 px-2 py-0.5 text-xs font-black text-yellow-400">+{o.xp} XP</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
