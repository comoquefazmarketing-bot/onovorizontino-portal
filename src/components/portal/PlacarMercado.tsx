// Server Component — "Placar do Mercado": chegadas × saídas do FURIA Novorizontino para 2027.
// Lê src/data/mercado-2027.ts. variante "home" mostra um resumo; "pagina" mostra tudo.
import Link from 'next/link';
import AbasMercado from './AbasMercado';
import EspeculacoesMercado from './EspeculacoesMercado';
import { ESPECULACOES_2027, MISTERIO_MERCADO, MERCADO_2027, MERCADO_ATUALIZADO_EM, MERCADO_PROJECAO, ROTULO_STATUS, type Movimento } from '@/data/mercado-2027';

const corStatus: Record<Movimento['status'], string> = {
  oficial: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-300',
  diretoria: 'border-red-400/40 bg-red-500/10 text-red-300',
  encaminhado: 'border-orange-400/40 bg-orange-500/10 text-orange-300',
  negociacao: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400',
  aberto: 'border-white/20 bg-white/5 text-zinc-300',
  aposentadoria: 'border-white/20 bg-white/5 text-zinc-300',
};

function dataCurta(iso: string) {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

function Linha({ m, soPc = false }: { m: Movimento; soPc?: boolean }) {
  const some = soPc ? 'max-md:hidden' : '';
  const seta = m.tipo === 'saida' ? '→' : '←';
  const corpo = (
    <div className="flex items-start gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-base font-black uppercase italic leading-tight text-white">{m.nome}</p>
        <p className="mt-0.5 text-xs text-zinc-400">
          {m.posicao}
          {m.clube && <> · <span className="text-zinc-300">{seta} {m.clube}</span></>}
        </p>
        {m.detalhe && <p className="mt-0.5 text-xs text-zinc-500">{m.detalhe}</p>}
      </div>
      <span className={`shrink-0 rounded-full border px-2 py-1 text-[9px] font-black uppercase tracking-wider ${corStatus[m.status]}`}>
        {ROTULO_STATUS[m.status]}
      </span>
    </div>
  );
  return m.materia
    ? <li className={some}><Link href={`/noticias/${m.materia}`} className="block rounded-lg px-2 transition-colors hover:bg-white/[.04]">{corpo}</Link></li>
    : <li className={`px-2 ${some}`}>{corpo}</li>;
}

export default function PlacarMercado({ variante = 'home' }: { variante?: 'home' | 'pagina' }) {
  const chegadas = MERCADO_2027.filter((m) => m.tipo === 'chegada');
  const saidas = MERCADO_2027.filter((m) => m.tipo === 'saida');
  const negociacoes = MERCADO_2027.filter((m) => m.tipo === 'negociacao');
  const renovacoes = MERCADO_2027.filter((m) => m.tipo === 'renovacao');
  const limite = variante === 'home' ? 6 : Infinity;

  return (
    <section className="relative w-full overflow-hidden bg-bg" aria-labelledby="placar-mercado-titulo">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-yellow-500" />
      <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-yellow-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Mercado da bola · 2027</span>
          <span className="h-px w-10 bg-yellow-500" />
        </div>
        <h2 id="placar-mercado-titulo" className="mt-4 text-center font-black uppercase italic leading-none tracking-tighter text-white"
          style={{ fontSize: 'clamp(2rem, 6vw, 4rem)' }}>
          Placar do <span className="text-yellow-500">Mercado</span>
        </h2>

        {/* Placar: chegadas × saídas */}
        <div className="mx-auto mt-8 flex max-w-xl items-stretch justify-center overflow-hidden rounded-2xl border border-white/10 bg-panel shadow-[0_0_50px_rgba(245,196,0,.10)]">
          <div className="flex-1 px-4 py-5 text-center">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-300">Chegadas</div>
            <div className="mt-1 text-6xl font-black italic leading-none text-white tabular-nums md:text-7xl">{chegadas.length}</div>
          </div>
          <div className="flex items-center bg-black/40 px-4 text-2xl font-black text-zinc-600">×</div>
          <div className="flex-1 px-4 py-5 text-center">
            <div className="text-[10px] font-black uppercase tracking-[0.25em] text-red-300">Saídas</div>
            <div className="mt-1 text-6xl font-black italic leading-none text-white tabular-nums md:text-7xl">{saidas.length}</div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-zinc-500">
          {negociacoes.length} {negociacoes.length === 1 ? 'caso' : 'casos'} em negociação ou em aberto · atualizado em {dataCurta(MERCADO_ATUALIZADO_EM)}
        </p>
        {renovacoes.length > 0 && (
          <div className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center justify-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-emerald-300">Ficam</span>
            {renovacoes.map((m) => {
              const rotulo = <><b className="text-white">{m.nome}</b> · {m.detalhe ?? 'renovou'}</>;
              const classe = 'rounded-full border border-emerald-400/25 bg-emerald-400/5 px-3 py-1 text-xs text-zinc-300';
              return m.materia
                ? <Link key={m.nome} href={`/noticias/${m.materia}`} className={`${classe} hover:bg-emerald-400/10`}>{rotulo}</Link>
                : <span key={m.nome} className={classe} title={`Fonte: ${m.fonte}`}>{rotulo}</span>;
            })}
          </div>
        )}

        <AbasMercado
          totalEspeculacoes={ESPECULACOES_2027.length}
          especulacoes={<EspeculacoesMercado itens={ESPECULACOES_2027} misterio={MISTERIO_MERCADO} />}
          mercado={
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-emerald-400/20 bg-panel p-4">
            <h3 className="px-2 text-[11px] font-black uppercase tracking-[0.25em] text-emerald-300">Chegadas</h3>
            {chegadas.length ? (
              <>
              <ul className="mt-1 divide-y divide-white/5">{chegadas.slice(0, limite).map((m, i) => <Linha key={m.nome} m={m} soPc={variante === 'home' && i >= 3} />)}</ul>
              {chegadas.length > limite && (
                <Link href="/mercado" className="mt-2 block px-2 py-2 text-xs font-black uppercase tracking-widest text-yellow-500 hover:text-white">
                  Ver as {chegadas.length} chegadas →
                </Link>
              )}
              </>
            ) : (
              <div className="px-2 py-5">
                <p className="text-sm leading-relaxed text-zinc-400">Nenhum reforço anunciado ainda.</p>
                <Link href={`/noticias/${MERCADO_PROJECAO.materia}`} className="mt-3 block rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3 text-sm leading-relaxed text-zinc-200 hover:bg-emerald-400/10">
                  <span className="mb-1 block text-[9px] font-black uppercase tracking-widest text-emerald-300">Exclusivo</span>
                  {MERCADO_PROJECAO.texto}
                </Link>
              </div>
            )}
          </div>
          <div className="rounded-2xl border border-yellow-500/25 bg-panel p-4">
            <h3 className="px-2 text-[11px] font-black uppercase tracking-[0.25em] text-yellow-400">Em negociação · em aberto</h3>
            <ul className="mt-1 divide-y divide-white/5">{negociacoes.slice(0, limite).map((m, i) => <Linha key={m.nome} m={m} soPc={variante === 'home' && i >= 3} />)}</ul>
            {negociacoes.length > limite && (
              <Link href="/mercado" className="mt-2 block px-2 py-2 text-xs font-black uppercase tracking-widest text-yellow-500 hover:text-white">
                Ver os {negociacoes.length} casos →
              </Link>
            )}
          </div>
          <div className="rounded-2xl border border-red-400/20 bg-panel p-4">
            <h3 className="px-2 text-[11px] font-black uppercase tracking-[0.25em] text-red-300">Saídas</h3>
            <ul className="mt-1 divide-y divide-white/5">{saidas.slice(0, limite).map((m, i) => <Linha key={m.nome} m={m} soPc={variante === 'home' && i >= 3} />)}</ul>
            {saidas.length > limite && (
              <Link href="/mercado" className="mt-2 block px-2 py-2 text-xs font-black uppercase tracking-widest text-yellow-500 hover:text-white">
                Ver as {saidas.length} saídas →
              </Link>
            )}
          </div>
        </div>
          }
        />

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {variante === 'home' && (
            <Link href="/mercado" className="bg-yellow-500 px-6 py-4 text-[11px] font-black uppercase tracking-widest text-black transition-colors hover:bg-white">
              Ver o mercado completo →
            </Link>
          )}
        </div>
        <p className="mx-auto mt-4 max-w-2xl text-center text-[11px] leading-relaxed text-zinc-500">
          Só entra no placar o que tem fonte: anúncio do clube, confirmação da diretoria à imprensa ou apuração de veículo. "Oficial" = anunciado pelo clube. "Confirmado" = saída confirmada pela diretoria ou pelo jogador. "Encaminhado" = apurado pela imprensa, sem anúncio do clube.
          Boatos não entram na contagem: aparecem só na aba Especulações, identificados como tal.
        </p>
      </div>
    </section>
  );
}
