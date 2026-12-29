// Tigre FC 2027 — Pré-temporada: elenco confirmado, Time dos Sonhos e Mercado da Torcida.
// Funciona sem banco: elenco vem de src/data/tigre-fc-2027.ts; votos usam Redis (KV) quando configurado.
import PlacarTorcida from '@/components/tigre-fc/jogador/PlacarTorcida';
import type { Metadata } from 'next';
import Link from 'next/link';
import BannerBonani from '@/components/patrocinio/BannerBonani';
import EspacoPatrocinado from '@/components/patrocinio/EspacoPatrocinado';
import ArenaHero from '@/components/tigre-fc/arena/ArenaHero';
import CardFifa from '@/components/tigre-fc/pre-temporada/CardFifa';
import TimeDosSonhos from '@/components/tigre-fc/pre-temporada/TimeDosSonhos';
import MercadoTorcida from '@/components/tigre-fc/pre-temporada/MercadoTorcida';
import Adversarios from '@/components/tigre-fc/pre-temporada/Adversarios';
import BarraJogador from '@/components/tigre-fc/jogador/BarraJogador';
import AbrirNoTopo from '@/components/tigre-fc/jogador/AbrirNoTopo';
import CardQuemE from '@/components/tigre-fc/quem-e/CardQuemE';
import MateriasDoPortal from '@/components/tigre-fc/MateriasDoPortal';
import ContagemJogo from '@/components/tigre-fc/ContagemJogo';
import TutorialTigreFc, { BotaoComoJogar } from '@/components/tigre-fc/jogador/TutorialTigreFc';
import {
  ELENCO_2027, VAGAS_ABERTAS, TECNICO_2027, ATUALIZADO_EM,
} from '@/data/tigre-fc-2027';

export const metadata: Metadata = {
  title: 'Tigre FC 2027 — Monte o Time dos Sonhos do Novorizontino | O Novorizontino',
  description:
    'Pré-temporada do Tigre FC: veja quem está garantido no FURIA Novorizontino para 2027, monte seu time dos sonhos para a Série A e vote nos reforços que a torcida quer.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/tigre-fc' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  openGraph: {
    title: 'Tigre FC 2027 — Monte o Time dos Sonhos',
    description: 'Quem o FURIA Novorizontino deve contratar para a Série A? Monte seu time e vote.',
    url: 'https://www.onovorizontino.com.br/tigre-fc',
    images: [{ url: 'https://www.onovorizontino.com.br/tigre-fc/card-og', width: 1200, height: 630 }],
    locale: 'pt_BR', type: 'website',
  },
};

// A faixa de matérias do portal se atualiza sozinha
export const revalidate = 60;

const WHATS = 'https://wa.me/5517988031679';

const SETORES: { titulo: string; posicoes: string[] }[] = [
  { titulo: 'Goleiros', posicoes: ['GOL'] },
  { titulo: 'Defensores', posicoes: ['LAT', 'ZAG'] },
  { titulo: 'Meio-campo', posicoes: ['VOL', 'MEI'] },
  { titulo: 'Ataque', posicoes: ['ATA'] },
];

const ROADMAP = [
  { quando: 'Agora', titulo: 'Pré-temporada', texto: 'Time dos Sonhos, Mercado da Torcida, Quem é o Tigre? e Vem ou Não Vem? Tudo vira XP e card para compartilhar.' },
  { quando: 'Dezembro', titulo: 'Elenco fechando', texto: 'Cada reforço anunciado ganha card no jogo. O ranking de pedidos vira matéria semanal no portal.' },
  { quando: 'Janeiro', titulo: 'Tigre FC no Paulistão', texto: 'Ranking zerado, escalação a cada rodada e palpite de placar na estreia do FURIA Novorizontino.' },
  { quando: 'Série A', titulo: 'Tigre FC na elite', texto: 'Ligas patrocinadas, divisões por temporada e o desafio contra torcedores dos outros 19 clubes.' },
];

export default function TigreFC2027Page() {

  return (
    <>
      <main className="min-h-screen bg-black text-white">
        {/* HERO */}
        <section className="relative overflow-hidden border-b border-white/10">
          <ArenaHero />
          <div className="relative mx-auto flex min-h-[80svh] max-w-7xl flex-col justify-end px-6 pb-12 pt-[30svh]">
            <div className="flex items-center gap-3 mb-6">
              <img src="/img/tigre-fc-logo-128.webp" alt="Tigre FC" className="w-12 h-12 object-contain" />
              <span className="tfc-sinal" aria-hidden />
              <span className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.3em]">Pré-temporada 2027</span>
            </div>
            <h1 className="font-black uppercase italic leading-[0.9] tracking-tighter" style={{ fontSize: 'clamp(2.2rem, 10vw, 6rem)' }}>
              O Tigre é Série A.<br /><span className="text-yellow-500">Monte o time dos sonhos.</span>
            </h1>
            <p className="text-zinc-300 text-lg max-w-2xl mt-6 leading-relaxed">
              Escolha os 11, peça reforços e veja o seu time entrar em campo.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/tigre-fc/penaltis" className="btn-arcade rounded-xl font-black uppercase tracking-widest text-xs px-6 py-4">⚽ Cobrar Pênalti no Jorjão</Link>
              <Link href="/tigre-fc/faltas" className="btn-arcade rounded-xl font-black uppercase tracking-widest text-xs px-6 py-4">🧱 Bater Falta no Jorjão</Link>
              <a href="#time-dos-sonhos" className="btn-arcade rounded-xl font-black uppercase tracking-widest text-xs px-6 py-4">⚡ Montar meu time</a>
              <a href="#mercado" className="border border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10 rounded-xl font-black uppercase tracking-widest text-xs px-6 py-4 transition-colors">🗳️ Pedir reforço</a>
              <Link href="/tigre-fc/escalar" className="border border-white/20 text-white hover:border-yellow-500 hover:text-yellow-500 rounded-xl font-black uppercase tracking-widest text-xs px-6 py-4 transition-colors">🎯 Escalar rodada</Link>
              <Link href="/tigre-fc/ligas" className="border border-white/20 text-white hover:border-yellow-500 hover:text-yellow-500 rounded-xl font-black uppercase tracking-widest text-xs px-6 py-4 transition-colors">👥 Ligas</Link>
              <BotaoComoJogar />
            </div>
          </div>
        </section>

        <section id="desafios" aria-labelledby="desafios-titulo" className="mx-auto max-w-7xl scroll-mt-4 px-6 py-8">
          <h2 id="desafios-titulo" className="text-xl font-black uppercase italic tracking-tight">Arena Interativa · <span className="text-yellow-500">Desafios do Jorjão</span></h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {[
              { href: '/tigre-fc/penaltis', icone: '⚽', nome: 'Pênaltis no Jorjão', info: '5 cobranças · +15 XP/gol' },
              { href: '/tigre-fc/faltas', icone: '🎯', nome: 'Faltas com Barreira', info: 'Efeito Magnus · +20 XP/gol' },
              { href: '/tigre-fc/goleiro', icone: '🧤', nome: 'Goleiro no Jorjão', info: '5 defesas · +15 XP/defesa' },
            ].map((d) => (
              <Link key={d.href} href={d.href} className="group flex flex-col gap-4 rounded-2xl border-2 border-yellow-500 bg-black p-5 transition-colors hover:bg-[#0D1117]">
                <span className="flex items-center gap-4">
                  <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-yellow-500 text-3xl">{d.icone}</span>
                  <span>
                    <span className="block text-lg font-black uppercase italic leading-tight">{d.nome}</span>
                    <span className="mt-1 block text-xs font-bold uppercase tracking-widest text-yellow-400">{d.info}</span>
                  </span>
                </span>
                <span className="rounded-xl bg-yellow-500 py-3 text-center text-xs font-black uppercase tracking-widest text-black group-hover:bg-yellow-400">Jogar agora</span>
              </Link>
            ))}
          </div>
          <BannerBonani local="arena_3d" className="mt-4" />
        </section>

        <div data-tutorial="jogador"><BarraJogador /></div>
        <ContagemJogo />
        <CardQuemE />
        <PlacarTorcida variante="hub" />
        <TutorialTigreFc />
        <AbrirNoTopo />

        {/* ELENCO 2027 */}
        <section className="max-w-7xl mx-auto px-6 py-16" id="elenco">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Elenco 2027</div>
              <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">O elenco do Tigre</h2>
              <p className="text-zinc-400 mt-3 max-w-2xl">
                O elenco campeão da Série B com a situação de cada contrato: quem renovou, quem já tem vínculo para 2027 e quem
                termina contrato agora. Os cards com os escudos são as vagas de reforço. Atualizado em {ATUALIZADO_EM}.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950 px-4 py-3">
              <img src={TECNICO_2027.foto} alt={TECNICO_2027.nome} className="w-12 h-12 object-cover rounded-full" />
              <div>
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Técnico · até dez/2027</div>
                <div className="font-black uppercase">{TECNICO_2027.nome}</div>
              </div>
            </div>
          </div>

          {/* Legenda: a cor é a posição; a situação do contrato vem no selo do card */}
          <div className="mb-8 flex flex-wrap gap-2 text-[10px] font-black uppercase tracking-widest">
            {[['Goleiro', '#FF9F0A'], ['Defesa', '#00F0FF'], ['Meio-campo', '#00FF66'], ['Ataque', '#B829FF']].map(([r, c]) => (
              <span key={r} className="rounded-full border px-3 py-1.5" style={{ color: c, borderColor: c, boxShadow: `0 0 12px ${c}66` }}>{r}</span>
            ))}
            <span className="rounded-full border border-white/20 px-3 py-1.5 text-zinc-300">Renovou para 2027</span>
            <span className="rounded-full border border-white/20 px-3 py-1.5 text-zinc-300">Contrato até 2027+</span>
            <span className="rounded-full border border-zinc-400/40 bg-zinc-400/10 px-3 py-1.5 text-zinc-300">Até o fim de 2026 · a definir</span>
            <span className="rounded-full border border-[#D4AF37]/50 bg-black px-3 py-1.5 text-[#D4AF37]">Reforço a anunciar</span>
          </div>

          <div className="space-y-10">
            {SETORES.map((setor) => {
              const atletas = ELENCO_2027.filter((a) => setor.posicoes.includes(a.posicao));
              return (
                <div key={setor.titulo} className="tfc-profundo">
                  <div className="mb-4 flex items-baseline gap-3 border-b border-white/10 pb-2">
                    <h3 className="text-xl font-black uppercase italic">{setor.titulo}</h3>
                    <span className="text-xs font-bold text-zinc-500">{atletas.length} atletas</span>
                  </div>
                  <div data-livre className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto overscroll-x-contain px-6 pb-2 [-webkit-overflow-scrolling:touch] sm:mx-0 sm:snap-none sm:flex-wrap sm:overflow-visible sm:px-0 [&>*]:snap-start">
                    {atletas.map((a) => <CardFifa key={a.id} atleta={a} />)}
                  </div>
                </div>
              );
            })}
            <div>
              <div className="mb-4 flex items-baseline gap-3 border-b border-white/10 pb-2">
                <h3 className="text-xl font-black uppercase italic">Reforços 2027</h3>
                <span className="text-xs font-bold text-zinc-500">a anunciar</span>
              </div>
              <div data-livre className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto overscroll-x-contain px-6 pb-2 [-webkit-overflow-scrolling:touch] sm:mx-0 sm:snap-none sm:flex-wrap sm:overflow-visible sm:px-0 [&>*]:snap-start">
                {Array.from({ length: VAGAS_ABERTAS }).map((_, i) => <CardFifa key={`vaga-${i}`} />)}
              </div>
            </div>
          </div>
        </section>

        {/* TIME DOS SONHOS */}
        <section className="border-y border-white/10 bg-[#05050A]/60" id="time-dos-sonhos">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Time dos Sonhos</div>
            <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter mb-8">Escale o Tigre da Série A</h2>
            <TimeDosSonhos />
          </div>
        </section>

        {/* MERCADO DA TORCIDA */}
        <section className="max-w-7xl mx-auto px-6 py-16" id="mercado">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Mercado da Torcida</div>
              <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter">Quem você quer no Jorjão?</h2>
              <a href="/tigre-fc/vem-ou-nao-vem" className="mt-4 inline-flex items-center gap-3 rounded-2xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm font-black uppercase italic text-green-300 hover:bg-green-500/20">
                📡 Vem ou não vem? Crave os boatos do mercado →
              </a>
            </div>
            {/* Espaço comercial — cota de patrocínio do Mercado (rastreado: impressões e cliques no admin) */}
            <EspacoPatrocinado espaco="mercado-torcida" rotulo="Mercado da Torcida apresentado por" vazio={
              <a href={`${WHATS}?text=${encodeURIComponent('Quero apresentar o Mercado da Torcida do Tigre FC')}`} target="_blank" rel="noopener noreferrer"
                className="block rounded-2xl border border-dashed border-white/20 hover:border-yellow-500 px-4 py-3 text-right transition-colors">
                <div className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Mercado da Torcida apresentado por</div>
                <div className="text-sm font-black uppercase text-zinc-300">Sua marca aqui →</div>
              </a>
            } />
          </div>
          <MercadoTorcida />
        </section>

        {/* Do jogo para o portal: as últimas matérias */}
        <div className="border-t border-white/10"><MateriasDoPortal titulo="As últimas do Tigre no portal" /></div>

        {/* ADVERSÁRIOS 2027 */}
        <section className="border-t border-white/10 bg-[#070707]" id="adversarios">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Temporada 2027</div>
            <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter mb-6">Os adversários do Tigre</h2>
            <Adversarios />
          </div>
        </section>

        {/* O QUE VEM AÍ */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em] mb-2">O que vem aí</div>
          <h2 className="text-4xl md:text-5xl font-black uppercase italic tracking-tighter mb-8">A temporada do Tigre FC</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {ROADMAP.map((r) => (
              <div key={r.titulo} className="rounded-3xl border border-white/10 bg-zinc-950 p-5">
                <div className="text-yellow-500 text-[10px] font-black uppercase tracking-widest">{r.quando}</div>
                <div className="font-black uppercase italic text-xl mt-1">{r.titulo}</div>
                <p className="text-zinc-400 text-sm mt-2 leading-relaxed">{r.texto}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href={`${WHATS}?text=${encodeURIComponent('Quero receber os avisos do Tigre FC')}`} target="_blank" rel="noopener noreferrer"
              className="bg-green-500 hover:bg-green-400 text-black rounded-xl font-black uppercase tracking-widest text-xs px-6 py-4">
              Receber avisos no WhatsApp
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
