// Anuncie: mídia kit do Portal O Novorizontino, do Tigre FC e do Bom dia, Tigre.
// Valores sob consulta (o mídia kit com os números atualizados vai por e-mail). Regra editorial: patrocinador
// não interfere na cobertura; conteúdo patrocinado é sempre identificado (ver /politica-editorial).
import type { Metadata } from 'next';
import Link from 'next/link';
import SeloImprensa from '@/components/portal/SeloImprensa';

export const metadata: Metadata = {
  title: 'Anuncie no Portal O Novorizontino | Mídia kit e cotas de patrocínio',
  description: 'Coloque a sua marca na cobertura do FURIA Novorizontino na Série A: lance a lance, Tigre FC, e-mail Bom dia, Tigre, banners, conteúdo de marca e Instagram.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/anuncie' },
};

const EMAIL = 'comoquefazmarketing@gmail.com';
const mailto = (assunto: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(assunto)}`;

const MOTIVOS: [string, string][] = [
  ['A primeira Série A', 'Em 2027, o Tigre estreia na elite do futebol brasileiro. A torcida nunca acompanhou tanto o clube, e a região inteira está de olho.'],
  ['Torcida de Novo Horizonte e região', 'O portal fala com o torcedor da cidade e das cidades vizinhas, o público que compra no comércio local.'],
  ['Atenção todos os dias, não só no jogo', 'Mercado, bastidores, e-mail toda manhã e um jogo que o torcedor abre a cada rodada: a marca aparece o ano inteiro.'],
  ['Jornalismo com credibilidade', `Cobertura feita por jornalista com registro profissional, com política editorial pública e ouvida até pela imprensa internacional, ao lado do UOL. Marca ao lado de notícia checada.`],
];

const COTAS: { nome: string; destaque?: boolean; texto: string; itens: string[] }[] = [
  { nome: 'Lance a lance', destaque: true, texto: 'A narração ao vivo de todos os jogos do Tigre, com a assinatura da sua marca.',
    itens: ['"Lance a lance apresentado por" em todos os jogos', 'Marca na central do jogo e na matéria de resultado', 'Menção nos avisos de gol e de fim de jogo'] },
  { nome: 'Tigre FC', destaque: true, texto: 'O fantasy do torcedor do Tigre: escalação, palpite e ranking a cada rodada.',
    itens: ['Prêmio da rodada com a sua marca', 'Liga com o nome do patrocinador', 'Marca no ranking e nas notificações da rodada'] },
  { nome: 'Bom dia, Tigre', texto: 'O e-mail de notícias do Tigre, enviado só para quem pediu para receber.',
    itens: ['"Oferecimento" no topo do e-mail', 'Bloco de destaque com link para a sua loja', 'Edições especiais em dia de jogo'] },
  { nome: 'Banners no portal', texto: 'Espaço fixo na home e nas matérias, em computador e celular.',
    itens: ['Banner na home e nas notícias', 'Período mensal ou por campanha', 'Link direto para o seu site ou WhatsApp'] },
  { nome: 'Conteúdo de marca', texto: 'Matéria ou vídeo produzido pela redação sobre a sua marca, sempre identificado como patrocinado.',
    itens: ['Texto ou vídeo com a linguagem da torcida', 'Publicação no portal e nas redes', 'Identificação clara de conteúdo patrocinado'] },
  { nome: 'Instagram e estádio', texto: 'Presença no @o_novorizontino e na cobertura feita do Jorjão em dia de jogo.',
    itens: ['Posts e stories com a sua marca', 'Ativações em dia de jogo', 'Cobertura de eventos do clube'] },
];

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_70%_0%,rgba(245,196,0,.22),transparent_60%)]" />
        <div aria-hidden className="absolute -right-24 top-10 h-[520px] w-24 rotate-[28deg] bg-[#F5C400]/80" />
        <div aria-hidden className="absolute right-16 top-0 h-[520px] w-6 rotate-[28deg] bg-[#F5C400]/40" />
        <div className="relative mx-auto max-w-5xl px-4 py-16">
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Mídia kit 2027</p>
          <h1 className="mt-2 max-w-3xl text-5xl font-black uppercase italic leading-[0.95] tracking-tighter md:text-7xl">
            Sua marca no ano mais <span className="text-[#F5C400]">importante</span> do Tigre
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-zinc-300">O Portal O Novorizontino, o jogo Tigre FC e o e-mail Bom dia, Tigre falam todos os dias com a torcida do FURIA Novorizontino. Em 2027, a temporada da primeira Série A.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={mailto('Quero o mídia kit do Portal O Novorizontino')} className="bg-[#F5C400] px-6 py-4 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white">Pedir o mídia kit</a>
            <a href="#cotas" className="border border-[#F5C400]/50 px-6 py-4 text-xs font-black uppercase tracking-widest text-[#F5C400] transition hover:bg-[#F5C400]/10">Ver as cotas</a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-14">
        <SeloImprensa />
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-14">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter">Por que anunciar aqui</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {MOTIVOS.map(([t, p], i) => (
            <div key={t} className="rounded-2xl border border-white/10 bg-[#0b0b0b] p-6">
              <span className="font-black text-[#F5C400]">0{i + 1}</span>
              <h3 className="mt-1 text-xl font-black uppercase italic">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{p}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="cotas" className="mx-auto max-w-5xl scroll-mt-24 px-4 pt-16">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter">Cotas e formatos</h2>
        <p className="mt-2 text-sm text-zinc-400">Valores sob consulta. Dá para combinar formatos num pacote para a temporada, por mês ou por campanha.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {COTAS.map((c) => (
            <div key={c.nome} className={`flex flex-col rounded-2xl border p-6 ${c.destaque ? 'border-[#F5C400]/60 bg-[#F5C400]/[0.06]' : 'border-white/10 bg-[#0b0b0b]'}`}>
              {c.destaque && <span className="mb-2 w-fit bg-[#F5C400] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-black">Exclusivo do portal</span>}
              <h3 className="text-2xl font-black uppercase italic tracking-tight">{c.nome}</h3>
              <p className="mt-2 text-sm text-zinc-300">{c.texto}</p>
              <ul className="mt-4 space-y-2 text-sm text-zinc-400">
                {c.itens.map((it) => <li key={it} className="flex gap-2"><span className="text-[#F5C400]">▸</span>{it}</li>)}
              </ul>
              <a href={mailto(`Interesse na cota ${c.nome}`)} className="mt-auto pt-6 text-xs font-black uppercase tracking-widest text-[#F5C400] hover:text-white">Quero esta cota →</a>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-16">
        <div className="rounded-2xl border border-white/10 bg-[#0b0b0b] p-6 md:p-8">
          <h2 className="text-2xl font-black uppercase italic tracking-tighter">Marca do lado certo da notícia</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">Anunciantes e patrocinadores não interferem na cobertura, e todo conteúdo patrocinado aparece identificado. É isso que mantém a confiança da torcida, e é essa confiança que a sua marca recebe. Veja a <Link className="text-[#F5C400]" href="/politica-editorial">política editorial</Link>.</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-12 text-center">
        <h2 className="text-4xl font-black uppercase italic tracking-tighter md:text-5xl">Vamos conversar?</h2>
        <p className="mx-auto mt-3 max-w-xl text-zinc-400">Mande um e-mail contando o que a sua marca quer alcançar. A gente responde com o mídia kit, os números atualizados e uma proposta.</p>
        <a href={mailto('Quero anunciar no Portal O Novorizontino')} className="mt-6 inline-block bg-[#F5C400] px-8 py-4 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white">{EMAIL}</a>
        <p className="mt-4 text-xs text-zinc-500">Prefere apoiar como torcedor? Veja os planos em <Link className="text-[#F5C400]" href="/apoie">Apoie o Portal</Link>.</p>
      </section>
    </main>
  );
}
