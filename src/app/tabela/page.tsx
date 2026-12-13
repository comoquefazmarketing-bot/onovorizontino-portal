// Tabela do FURIA Novorizontino no Paulistão 2027: jogos da 1ª fase (data, mando, horário quando a FPF divulgar),
// participantes e atalhos para a Central do Jogo. Dados oficiais da FPF (tabela de 25/11/2026) + horários do banco.
import type { Metadata } from 'next';
import Link from 'next/link';
import { TABELA_PAULISTAO_2027, PAULISTAO_2027, TAG_PAULISTA_LABEL } from '@/data/tigre-fc-2027';
import { CLUBE } from '@/data/clube';
import { jsonLdSeguro } from '@/lib/html-seguro';

export const revalidate = 600;
const SITE = 'https://www.onovorizontino.com.br';

export const metadata: Metadata = {
  title: `Tabela do ${CLUBE} no Paulistão 2027: jogos, datas e horários | O Novorizontino`,
  description: `Todos os jogos do ${CLUBE} na primeira fase do Paulistão 2027: datas, adversários, mando de campo, horários e os 16 participantes. Estreia contra o Corinthians em 10 de janeiro.`,
  alternates: { canonical: `${SITE}/tabela` },
  openGraph: { title: `Tabela do ${CLUBE} no Paulistão 2027`, url: `${SITE}/tabela`, type: 'website', locale: 'pt_BR' },
};

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

async function horarios() {
  try {
    const { listarPartidas } = await import('@/lib/tigre-fc/rodada');
    const ps = await listarPartidas();
    return new Map(ps.map((p) => [p.id, p]));
  } catch { return new Map(); }
}

export default async function TabelaPage() {
  const partidas = await horarios();
  const jogos = TABELA_PAULISTAO_2027.map((j) => {
    const id = `paulistao-2027-r${j.rodada}-${slug(j.adversario)}`;
    const p = partidas.get(id);
    const hora = p?.horarioConfirmado ? new Date(p.inicio).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }) : null;
    const placar = p && p.placarNov !== null && p.placarAdv !== null ? (j.mando === 'casa' ? `${p.placarNov} × ${p.placarAdv}` : `${p.placarAdv} × ${p.placarNov}`) : null;
    return { ...j, id, hora, local: p?.local ?? (j.mando === 'casa' ? 'Jorjão · Novo Horizonte' : PAULISTAO_2027.find((c) => c.nome === j.adversario)?.cidade ?? null), placar };
  });
  const ld = jogos.map((j) => ({
    '@context': 'https://schema.org', '@type': 'SportsEvent',
    name: j.mando === 'casa' ? `${CLUBE} x ${j.adversario}` : `${j.adversario} x ${CLUBE}`,
    startDate: j.hora ? `${j.data}T${j.hora}:00-03:00` : j.data, sport: 'Futebol', url: `${SITE}/jogo/${j.id}`,
    homeTeam: { '@type': 'SportsTeam', name: j.mando === 'casa' ? CLUBE : j.adversario },
    awayTeam: { '@type': 'SportsTeam', name: j.mando === 'casa' ? j.adversario : CLUBE },
    ...(j.local ? { location: { '@type': 'Place', name: j.local } } : {}),
    superEvent: { '@type': 'SportsEvent', name: 'Campeonato Paulista 2027' },
  }));

  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <div className="mx-auto max-w-4xl px-4 pt-10">
        <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Campeonato Paulista 2027 · 1ª fase</p>
        <h1 className="mt-1 text-4xl font-black uppercase italic leading-none tracking-tighter md:text-6xl">Tabela do Tigre no Paulistão</h1>
        <p className="mt-3 max-w-2xl text-sm text-zinc-400">
          O {CLUBE} estreia contra o Corinthians em 10 de janeiro. Datas e adversários seguem a tabela oficial da FPF; os horários aparecem aqui assim que a federação confirmar. Toque num jogo para abrir a Central do Jogo.
        </p>

        <ol className="mt-8 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10">
          {jogos.map((j) => {
            const [, m, d] = j.data.split('-');
            return (
              <li key={j.id}>
                <Link href={`/jogo/${j.id}`} className="flex items-center gap-4 p-4 hover:bg-white/5">
                  <span className="w-14 shrink-0 text-center">
                    <span className="block text-2xl font-black leading-none">{d}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{MES[Number(m) - 1]} · {j.diaSemana}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#F5C400]">Rodada {j.rodada} · {j.mando === 'casa' ? 'Em casa' : 'Fora'}</span>
                    <span className="block truncate text-lg font-black uppercase italic">{j.mando === 'casa' ? `Tigre x ${j.adversario}` : `${j.adversario} x Tigre`}</span>
                    <span className="block truncate text-xs text-zinc-500">{j.local ?? 'Local a definir'}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    {j.placar ? <span className="text-2xl font-black tabular-nums">{j.placar}</span>
                      : <span className="text-sm font-black text-zinc-300">{j.hora ?? 'Horário a definir'}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>

        <h2 className="mt-12 text-2xl font-black uppercase italic">Os 16 clubes do Paulistão 2027</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PAULISTAO_2027.map((c) => (
            <li key={c.nome} className={`rounded-xl border p-3 ${c.tag === 'casa' ? 'border-[#F5C400] bg-[#F5C400]/10' : 'border-white/10 bg-white/[.03]'}`}>
              <span className="block font-black uppercase italic leading-tight">{c.nome}</span>
              <span className="text-[10px] text-zinc-500">{c.cidade} · {TAG_PAULISTA_LABEL[c.tag]}</span>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid gap-3 sm:grid-cols-3">
          <Link href="/tigre-fc/escalar" className="rounded-2xl border border-[#F5C400]/40 bg-[#F5C400]/10 p-4 hover:bg-[#F5C400]/20"><p className="font-black uppercase italic">Escale o seu time</p><p className="text-xs text-zinc-400">Tigre FC, grátis, valendo ranking</p></Link>
          <Link href="/elenco" className="rounded-2xl border border-white/10 p-4 hover:border-[#F5C400]/60"><p className="font-black uppercase italic">Elenco 2027</p><p className="text-xs text-zinc-400">Jogadores, números e notas</p></Link>
          <Link href="/noticias/novorizontino-campeao-serie-b-2026-acesso-serie-a" className="rounded-2xl border border-white/10 p-4 hover:border-[#F5C400]/60"><p className="font-black uppercase italic">Série B 2026</p><p className="text-xs text-zinc-400">Como o Tigre foi campeão</p></Link>
        </div>
      </div>
    </main>
  );
}
