// Página do jogador (como ge e Transfermarkt): ficha, números da temporada, notas da torcida, Tigre FC e todas as matérias.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import Link from 'next/link';
import { permanentRedirect } from 'next/navigation';
import { ELENCO_2027, POSICAO_LABEL, STATUS_LABEL } from '@/data/tigre-fc-2027';
import { CLUBE } from '@/data/clube';
import { atleta, materiasDoAtleta, mercadoDoAtleta, numerosDoAtleta } from '@/lib/elenco-publico';
import { jsonLdSeguro } from '@/lib/html-seguro';

type Props = { params: Promise<{ id: string }> };
const SITE = 'https://www.onovorizontino.com.br';
export const revalidate = 600;
export function generateStaticParams() { return ELENCO_2027.map((a) => ({ id: a.id })); }

const contrato = (c: string) => { if (!c) return ''; const [y, m] = c.split('-'); return `${['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][Number(m) - 1]}/${y}`; };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = atleta((await params).id);
  if (!a) return { title: 'Jogador não encontrado | Portal O Novorizontino' };
  const pos = a.detalhe?.split('·')[0].trim() || POSICAO_LABEL[a.posicao];
  const titulo = `${a.nome}, ${pos.toLowerCase()} do ${CLUBE}: números, notas e notícias`;
  const descricao = `Tudo sobre ${a.nome}${a.numero ? `, camisa ${a.numero}` : ''} do ${CLUBE}: contrato, números da temporada, notas da torcida e as últimas notícias.`;
  // Enquanto o jogador não entrou em campo a página é quase só números zerados: fica fora do Google
  // (o AdSense e o Google tratam como página de pouco conteúdo). Volta sozinha ao índice no primeiro jogo dele.
  const n = await numerosDoAtleta(a.id);
  // Exceção (mercado): jogador com pelo menos 2 matérias do portal sobre ele, ou com a chegada/negociação no Placar do
  // Mercado, já tem conteúdo de verdade na página. É agora que a torcida busca "nome + Novorizontino".
  const temConteudo = materiasDoAtleta(a.nome).length >= 2 || Boolean(mercadoDoAtleta(a.nome, a.id));
  const semNumeros = n.jogos === 0 && !temConteudo;
  return {
    ...(semNumeros ? { robots: { index: false, follow: true } } : {}),
    title: `${titulo} | Portal O Novorizontino`,
    description: descricao,
    alternates: { canonical: `${SITE}/elenco/${a.id}` },
    // Sem foto do jogador, o link compartilhado sai com a imagem padrão do portal.
    ...compartilhamento({ titulo, descricao, url: `${SITE}/elenco/${a.id}`, tipo: 'profile', imagem: a.foto ? `${SITE}${a.foto}` : undefined }),
  };
}

function Num({ v, r }: { v: string | number; r: string }) {
  return <div className="rounded-xl border border-white/10 bg-white/[.03] p-3 text-center"><span className="block text-2xl font-black tabular-nums text-white">{v}</span><span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{r}</span></div>;
}

export default async function Page({ params }: Props) {
  const a = atleta((await params).id);
  // Jogador que saiu do elenco (ou endereço errado) vai para a lista do elenco, em vez de dar página não encontrada no Google.
  if (!a) permanentRedirect('/elenco');
  const [n, materias] = [await numerosDoAtleta(a.id), materiasDoAtleta(a.nome)];
  const merc = mercadoDoAtleta(a.nome, a.id);
  const pos = a.detalhe ?? POSICAO_LABEL[a.posicao];
  const ld = {
    '@context': 'https://schema.org', '@type': 'Person', name: a.nome, jobTitle: `Jogador de futebol (${POSICAO_LABEL[a.posicao]})`,
    url: `${SITE}/elenco/${a.id}`, ...(a.foto ? { image: `${SITE}${a.foto}` } : {}),
    memberOf: { '@type': 'SportsTeam', name: CLUBE, sport: 'Futebol' },
  };
  return (
    <main className="min-h-screen bg-[#050505] pb-20 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <section className="relative overflow-hidden border-b border-white/10">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(245,196,0,.22),transparent_55%)]" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 pt-8 sm:flex-row sm:items-end">
          {a.foto && <img src={a.foto} alt={`${a.nome}, do ${CLUBE}`} className="h-64 w-auto object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,.6)] sm:h-80" />}
          <div className="pb-8 text-center sm:text-left">
            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]"><Link href="/elenco" className="hover:underline">Elenco 2027</Link> · {pos}</p>
            <h1 className="mt-1 text-5xl font-black uppercase italic leading-none tracking-tighter sm:text-7xl">{a.nome}</h1>
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              {a.numero && <span className="rounded-sm bg-[#F5C400] px-2 py-1 text-xs font-black text-black">Camisa {a.numero}</span>}
              <span className="rounded-sm border border-white/20 px-2 py-1 text-xs font-bold text-zinc-300">{a.contratoAte ? `Contrato até ${contrato(a.contratoAte)}` : 'Contrato não divulgado'}</span>
              <span className="rounded-sm border border-white/20 px-2 py-1 text-xs font-bold text-zinc-300">{STATUS_LABEL[a.status]}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4">
        {merc && (
          <p className="mt-6 rounded-xl border border-orange-400/40 bg-orange-400/10 p-4 text-sm text-zinc-200">
            <b className="text-orange-300">Mercado:</b> {merc.detalhe ?? (merc.tipo === 'saida' ? `de saída${merc.clube ? ` para o ${merc.clube}` : ''}` : 'em negociação')}. Fonte: {merc.fonte}. <Link href="/mercado" className="font-bold text-[#F5C400]">Ver o Placar do Mercado →</Link>
          </p>
        )}

        <h2 className="mt-8 text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Temporada 2027</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          <Num v={n.jogos} r="Jogos" /><Num v={n.minutos} r="Minutos" /><Num v={n.gols} r="Gols" /><Num v={n.assist} r="Assist." /><Num v={n.amarelos} r="Amarelos" /><Num v={n.vermelhos} r="Vermelhos" />
        </div>
        {n.jogos === 0 && <p className="mt-2 text-xs text-zinc-500">Os números começam a contar na estreia do Paulistão, em 10 de janeiro.</p>}

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#F5C400]/40 bg-gradient-to-br from-[#F5C400]/10 to-transparent p-5">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">Notas da torcida</p>
            {n.nota.media !== null
              ? <p className="mt-1"><span className="text-5xl font-black tabular-nums">{n.nota.media.toFixed(1)}</span> <span className="text-sm text-zinc-400">média em {n.nota.jogos} {n.nota.jogos === 1 ? 'jogo' : 'jogos'} · {n.nota.votos} votos</span></p>
              : <p className="mt-2 text-sm text-zinc-400">Depois de cada jogo, a torcida dá nota de 0 a 10 na <Link href="/jogo" className="font-bold text-[#F5C400]">Central do Jogo</Link>.</p>}
          </div>
          <div className="rounded-2xl border border-white/10 p-5">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">No Tigre FC</p>
            <p className="mt-1 text-sm text-zinc-300">Escalado <b className="text-white">{n.escalacoes}</b> {n.escalacoes === 1 ? 'vez' : 'vezes'} pela torcida, <b className="text-white">{n.capitao}</b> como capitão.</p>
            <Link href="/tigre-fc/escalar" className="mt-3 inline-block bg-[#F5C400] px-4 py-2 text-[11px] font-black uppercase tracking-widest text-black">Escalar {a.nome}</Link>
          </div>
        </div>

        <h2 className="mt-10 text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Notícias sobre {a.nome}</h2>
        {materias.length ? (
          <ul className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10">
            {materias.map((m) => (
              <li key={m.slug}><Link href={`/noticias/${m.slug}`} className="flex gap-3 p-3 hover:bg-white/5">
                {m.imagem_capa && <img src={m.imagem_capa} alt="" className="h-16 w-28 shrink-0 rounded-md object-cover" loading="lazy" />}
                <span><span className="text-[9px] font-black uppercase tracking-widest text-[#F5C400]">{m.categoria}</span><span className="block font-black uppercase italic leading-tight">{m.titulo}</span></span>
              </Link></li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm text-zinc-500">Ainda não há matérias sobre {a.nome} no portal.</p>}
        <p className="mt-6 text-[10px] text-zinc-600">Foto: divulgação do clube.</p>
      </div>
    </main>
  );
}
