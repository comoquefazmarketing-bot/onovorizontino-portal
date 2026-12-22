// Escritório dos agentes (só admin). GET: status ao vivo dos robôs do site + direções salvas.
// POST { acao: 'direcao', agente, texto } | { acao: 'concluir' | 'apagar', id } | { acao: 'radar-varrer' | 'duda-resumo' }.
// Lido só quando a página abre ou o chefe toca em "Atualizar" (sem polling). Nada aqui publica ou envia para fora.
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { painelDuda, montarResumo, avisarResponsavel } from '@/lib/tigre-fc/duda';
import { resumoRadar, varrerRadar, limparRadar } from '@/lib/tigre-fc/radar';
import { statusAutomacao } from '@/lib/tigre-fc/automacao';
import { autoPublicacaoLigada } from '@/lib/publicacao-auto';
import { xConfigurado } from '@/lib/social/x';
import { emailConfigurado } from '@/lib/email';
import { diaSP } from '@/lib/tigre-fc/progresso';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { dentroDoLimite } from '@/lib/seguranca';
import { AGENTES } from '@/data/escritorio';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const K_DIRECOES = 'escritorio:direcoes';
const negado = () => NextResponse.json({ ok: false }, { status: 403 });
const MIN = 60_000;

type Status = { status: 'trabalhando' | 'parado' | 'erro' | 'aguardando'; texto: string; numero?: string };
type Direcao = { id: string; agente: string; texto: string; em: string; feita: boolean };

const haQuanto = (iso?: string | null) => {
  if (!iso) return null;
  const m = Math.round((Date.now() - Date.parse(iso)) / MIN);
  if (!Number.isFinite(m)) return null;
  return m < 1 ? 'agora há pouco' : m < 60 ? `há ${m} min` : m < 48 * 60 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dias`;
};
const idadeMin = (iso?: string | null) => (iso ? (Date.now() - Date.parse(iso)) / MIN : Infinity);

async function lerDirecoes(): Promise<Direcao[]> {
  if (!kvDisponivel) return [];
  const bruto = (await kv(['HVALS', K_DIRECOES]).catch(() => [])) as string[];
  return (bruto ?? []).map((x) => { try { return JSON.parse(x) as Direcao; } catch { return null; } })
    .filter((d): d is Direcao => !!d).sort((a, b) => b.em.localeCompare(a.em)).slice(0, 120);
}

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  const st: Record<string, Status> = {};
  const [duda, radar, auto, xDia, direcoes] = await Promise.allSettled([
    painelDuda(), resumoRadar(), statusAutomacao(),
    kvDisponivel ? kv(['GET', `x:dia:${diaSP()}`]) : Promise.resolve(null),
    lerDirecoes(),
  ]);

  if (duda.status === 'fulfilled') {
    const p = duda.value as { alertas: { chave: string; nivel: string; texto: string }[]; ultimo: { t?: string } | null; boletim: { t?: string; titulo?: string } | null };
    const criticos = p.alertas.filter((a) => a.nivel === 'critico');
    const ultimo = p.ultimo?.t ?? null;
    st.duda = criticos.length
      ? { status: 'erro', texto: `${criticos.length} alerta(s) crítico(s): ${criticos[0].texto}`.slice(0, 180), numero: String(p.alertas.length) }
      : idadeMin(ultimo) > 30
        ? { status: 'parado', texto: ultimo ? `Último ciclo ${haQuanto(ultimo)}: o agendador pode estar parado` : 'Sem registro do último ciclo', numero: String(p.alertas.length) }
        : { status: 'trabalhando', texto: `Último ciclo ${haQuanto(ultimo)} · ${p.alertas.length} alerta(s) aberto(s)`, numero: String(p.alertas.length) };
    const doSite = p.alertas.filter((a) => /^(layout|erro-js|imagem|pagina|login-google)/.test(a.chave));
    st.sentinela = doSite.some((a) => a.nivel === 'critico')
      ? { status: 'erro', texto: doSite.find((a) => a.nivel === 'critico')!.texto.slice(0, 180), numero: String(doSite.length) }
      : { status: 'trabalhando', texto: doSite.length ? `${doSite.length} aviso(s) do site em aberto` : 'Site sem aviso aberto', numero: String(doSite.length) };
    const bol = p.boletim?.t ?? null;
    st.vigia = { status: idadeMin(bol) > 16 * 60 ? 'parado' : 'trabalhando', texto: bol ? `Último boletim ${haQuanto(bol)}${p.boletim?.titulo ? `: ${p.boletim.titulo}` : ''}`.slice(0, 160) : 'Ainda sem boletim registrado' };
  } else {
    st.duda = { status: 'erro', texto: 'Não consegui ler o painel da Duda agora' };
  }

  if (radar.status === 'fulfilled') {
    const r = radar.value;
    st.radar = { status: 'trabalhando', texto: `${r.novos} novidade(s) para ver · ${r.furos} possível(is) furo(s) nos últimos 7 dias`, numero: String(r.novos) };
    st.termometro = autoPublicacaoLigada()
      ? { status: 'trabalhando', texto: `Publicação sozinha ligada · ${r.publicadas} verde(s) publicado(s) em 7 dias`, numero: String(r.publicadas) }
      : { status: 'parado', texto: 'Publicação sozinha desligada (TERMOMETRO_AUTOPUBLICAR=off): só dá nota' };
  }

  if (auto.status === 'fulfilled') {
    const ult = auto.value.log[0];
    st.automacao = !ult
      ? { status: 'parado', texto: 'Sem registro recente da automação' }
      : idadeMin(ult.t) > 40
        ? { status: 'parado', texto: `Último registro ${haQuanto(ult.t)}: o agendador pode estar parado` }
        : { status: 'trabalhando', texto: `Último registro ${haQuanto(ult.t)}: ${ult.msg}`.slice(0, 180) };
  }

  st.bomdia = emailConfigurado()
    ? { status: 'trabalhando', texto: 'Envio configurado · manda das 7h às 22h para quem pediu' }
    : { status: 'parado', texto: 'Envio de e-mail não configurado na Vercel' };
  st.x = xConfigurado()
    ? { status: 'trabalhando', texto: `Ligado · ${xDia.status === 'fulfilled' && xDia.value ? Number(xDia.value) : 0} post(s) de matéria hoje` }
    : { status: 'parado', texto: 'Desligado: faltam as chaves do X na Vercel' };

  return NextResponse.json({
    ok: true, lidoEm: new Date().toISOString(), status: st,
    direcoes: direcoes.status === 'fulfilled' ? direcoes.value : [],
    redis: kvDisponivel,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  if (!(await dentroDoLimite(`escritorio:${s.uid}`, 30, 600))) return NextResponse.json({ ok: false, motivo: 'Muitas ações seguidas. Tente em alguns minutos.' }, { status: 429 });
  const c = (await req.json().catch(() => ({}))) as { acao?: string; agente?: string; texto?: string; id?: string };
  try {
    if (c.acao === 'direcao') {
      if (!kvDisponivel) return NextResponse.json({ ok: false, motivo: 'Redis não configurado: não há onde guardar a direção.' }, { status: 503 });
      if (!AGENTES.some((a) => a.id === c.agente) && c.agente !== 'equipe') return NextResponse.json({ ok: false, motivo: 'Agente desconhecido.' }, { status: 400 });
      const texto = String(c.texto ?? '').replace(/\s+/g, ' ').trim().slice(0, 500);
      if (texto.length < 3) return NextResponse.json({ ok: false, motivo: 'Escreva a direção.' }, { status: 400 });
      const total = Number(await kv(['HLEN', K_DIRECOES]).catch(() => 0));
      if (total >= 300) return NextResponse.json({ ok: false, motivo: 'Quadro cheio: conclua ou apague direções antigas.' }, { status: 400 });
      const d: Direcao = { id: randomBytes(6).toString('hex'), agente: c.agente!, texto, em: new Date().toISOString(), feita: false };
      await kv(['HSET', K_DIRECOES, d.id, JSON.stringify(d)]);
      return NextResponse.json({ ok: true, direcao: d });
    }
    if (c.acao === 'concluir' || c.acao === 'apagar') {
      if (!/^[0-9a-f]{12}$/.test(String(c.id ?? ''))) return NextResponse.json({ ok: false }, { status: 400 });
      if (c.acao === 'apagar') { await kv(['HDEL', K_DIRECOES, c.id!]); return NextResponse.json({ ok: true }); }
      const atual = (await kv(['HGET', K_DIRECOES, c.id!])) as string | null;
      if (!atual) return NextResponse.json({ ok: false, motivo: 'Direção não encontrada.' }, { status: 404 });
      const d = JSON.parse(atual) as Direcao;
      await kvPipeline([['HSET', K_DIRECOES, d.id, JSON.stringify({ ...d, feita: !d.feita })]]);
      return NextResponse.json({ ok: true });
    }
    if (c.acao === 'radar-varrer') {
      // Mesma ação do painel do Radar: só lê e lista; não chama o Termômetro nem publica.
      await limparRadar(); const r = await varrerRadar();
      return NextResponse.json({ ok: true, texto: `Radar leu ${r.lidos} notícia(s) e achou ${r.novos.length} nova(s).` });
    }
    if (c.acao === 'duda-resumo') {
      const r = await montarResumo();
      await avisarResponsavel(`resumo-manual:${Date.now()}`, r.curto, r.texto, '📊');
      return NextResponse.json({ ok: true, texto: 'Resumo enviado para o seu sino e celular.' });
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 }); }
}
