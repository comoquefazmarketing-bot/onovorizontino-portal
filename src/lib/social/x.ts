// Postagem automática no X (@ONovorizontino): cada matéria nova do portal vira um post.
// Autenticação: OAuth 2.0 com o token do próprio perfil (apps criados depois de 1º/12/2026 não têm OAuth 1.0a).
// Fica DESLIGADA até estas variáveis estarem na Vercel:
//   X_CLIENT_ID, X_CLIENT_SECRET (Chaves OAuth 2.0 do app) e X_REFRESH_TOKEN (gerado em "Token de acesso").
// O token de acesso vale ~2 h e é renovado sozinho; o X troca o refresh token a cada renovação,
// por isso o atual fica guardado no Redis. Se X_REFRESH_TOKEN mudar na Vercel, o novo passa a valer.
// Para pausar sem apagar as chaves: X_AUTOPOST=off. Teto diário: X_LIMITE_DIA (padrão 10).
// Regras: só posta matéria já publicada (agendadas esperam a hora), nunca repete,
// não posta o acervo antigo e não responde ninguém. Um post por rodada (o agendador roda a cada 10 min).
import crypto from 'node:crypto';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { pausado } from '@/lib/rede/pausa';
import { todasMaterias } from '@/lib/materias-auto';
import type { MateriaEstatica } from '@/data/materias-estaticas';
import { registrar } from '@/lib/tigre-fc/automacao';
import { iaDisponivel, perguntarJson } from '@/lib/tigre-fc/ia';
import { CLUBE } from '@/data/clube';
import type { Partida } from '@/lib/tigre-fc/rodada';
import type { AoVivo, Lance } from '@/lib/central-jogo';

const SITE = 'https://www.onovorizontino.com.br';
const CLIENT_ID = process.env.X_CLIENT_ID ?? '';
const CLIENT_SECRET = process.env.X_CLIENT_SECRET ?? '';
const REFRESH_ENV = process.env.X_REFRESH_TOKEN ?? '';
const K_POSTADAS = 'x:postadas';
const K_INICIO = 'x:inicio';
const K_TOKEN = 'x:oauth2'; // { access, expira, refresh, semente }
const JANELA_MS = 48 * 3600 * 1000; // só matérias das últimas 48 h
// Matérias já publicadas que devem ir para o X uma vez, mesmo sendo do acervo (estreia do perfil).
const ESTREIA = ['como-o-jorjao-pode-ficar-serie-a-2027-estadio-jorge-ismael-de-biasi'];
const LIMITE_DIA = Number(process.env.X_LIMITE_DIA ?? 10);

export function xConfigurado() {
  return Boolean(CLIENT_ID && CLIENT_SECRET && REFRESH_ENV);
}

type Token = { access: string; expira: number; refresh: string; semente: string };
const hash = (t: string) => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);

/** Devolve um token de acesso válido, renovando com o refresh token quando preciso. */
async function tokenDeAcesso(): Promise<string> {
  const salvo = (await kv(['GET', K_TOKEN])) as string | null;
  let t: Token | null = salvo ? JSON.parse(salvo) : null;
  // Refresh token novo na Vercel (gerado de novo no console): recomeça por ele.
  if (!t || t.semente !== hash(REFRESH_ENV)) t = { access: '', expira: 0, refresh: REFRESH_ENV, semente: hash(REFRESH_ENV) };
  if (t.access && Date.now() < t.expira - 120_000) return t.access;

  const res = await fetch('https://api.x.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`,
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: t.refresh, client_id: CLIENT_ID }),
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  const r = (await res.json().catch(() => ({}))) as { access_token?: string; refresh_token?: string; expires_in?: number; error_description?: string; error?: string };
  if (!res.ok || !r.access_token) {
    throw new Error(`renovar token do X falhou (${res.status}): ${r.error_description ?? r.error ?? ''} — gere um novo token de acesso no console e atualize X_REFRESH_TOKEN`);
  }
  const novo: Token = { access: r.access_token, expira: Date.now() + (r.expires_in ?? 7200) * 1000, refresh: r.refresh_token ?? t.refresh, semente: t.semente };
  await kv(['SET', K_TOKEN, JSON.stringify(novo)]);
  return novo.access;
}

export async function postarNoX(texto: string): Promise<{ ok: boolean; id?: string; status: number; motivo?: string }> {
  if (await pausado('social')) return { ok: false, status: 0, motivo: 'rede pausada' };
  const res = await fetch('https://api.x.com/2/tweets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${await tokenDeAcesso()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: texto }),
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
  const corpo = (await res.json().catch(() => ({}))) as { data?: { id: string }; detail?: string; title?: string };
  if (res.ok && corpo.data?.id) return { ok: true, id: corpo.data.id, status: res.status };
  return { ok: false, status: res.status, motivo: corpo.detail ?? corpo.title ?? `HTTP ${res.status}` };
}

const HASHTAGS: Record<string, string> = {
  Mercado: '#MercadoDaBola',
  'Brasileirão': '#SérieA',
  'Paulistão': '#Paulistão',
  Base: '#Copinha',
};

/** Texto do post: chamada (da IA) ou título, link e hashtags, dentro de 280 caracteres (o X conta todo link como 23). */
export function textoDoPost(m: Pick<MateriaEstatica, 'titulo' | 'slug' | 'categoria'>, chamada?: string | null) {
  const link = `${SITE}/noticias/${m.slug}`;
  const tags = ['#FURIANovorizontino', HASHTAGS[m.categoria]].filter(Boolean).join(' ');
  const espaco = 280 - 23 - tags.length - 4; // 2 quebras + 2 quebras
  const base = chamada && chamada.length <= espaco ? chamada : m.titulo;
  const titulo = base.length > espaco ? `${base.slice(0, espaco - 1).trimEnd()}…` : base;
  return `${titulo}\n\n${link}\n\n${tags}`;
}

// ── Chamadas escritas pela IA ────────────────────────────────────────────────
// A IA só reescreve o que já está na matéria/nos dados: todo número do texto dela precisa existir nos fatos,
// sem link, sem hashtag e sem nome que não esteja nos fatos. Se falhar qualquer regra, vai o texto padrão.
const numeros = (t: string) => t.match(/\d+/g) ?? [];
function confere(texto: unknown, fatos: string, max: number): string | null {
  if (typeof texto !== 'string') return null;
  const t = texto.replace(/\s+\n/g, '\n').trim();
  if (t.length < 15 || t.length > max || /https?:|www\.|#|@/.test(t)) return null;
  const nf = new Set(numeros(fatos));
  if (numeros(t).some((n) => !nf.has(n))) return null;
  return t;
}

const REGRAS_IA = `Você escreve posts do X (antigo Twitter) do Portal O Novorizontino, perfil de jornalismo independente sobre o ${CLUBE}.
Regras: português do Brasil; tom de torcedor bem informado, direto e com energia, sem exagero; no máximo 1 emoji;
use SÓ os fatos recebidos (nunca invente número, nome, data, placar, fonte ou declaração); boato ou apuração continua atribuído à fonte, como nos fatos;
negociação em andamento fica no futuro/condicional; sem hashtags, sem links, sem @menções. Responda só JSON.`;

async function chamadaDaMateria(m: MateriaEstatica): Promise<string | null> {
  if (!iaDisponivel) return null;
  const chave = `x:chamada:${m.slug}`;
  const salvo = (await kv(['GET', chave]).catch(() => null)) as string | null;
  if (salvo) return salvo === '-' ? null : salvo;
  const fatos = `Título: ${m.titulo}\nResumo: ${m.resumo_ia ?? ''}\nCategoria: ${m.categoria}`;
  const r = await perguntarJson<{ chamada?: string }>(REGRAS_IA,
    `Escreva a chamada do post para esta matéria (até 170 caracteres; um gancho que dê vontade de clicar, sem repetir o título palavra por palavra).\n${fatos}\nFormato: {"chamada":"..."}`,
    { maxTokens: 300 });
  const ok = confere(r?.chamada, fatos, 170);
  await kv(['SET', chave, ok ?? '-', 'EX', 7 * 86400]).catch(() => null);
  return ok;
}

// ── Posts de rotina (bom dia e dia de jogo): cada um uma vez só, com teto próprio ──
const LIMITE_ROTINA = Number(process.env.X_LIMITE_ROTINA ?? 30);
const diaSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const horaSP = () => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()));
const ligado = () => process.env.X_AUTOPOST !== 'off' && xConfigurado() && kvDisponivel;

async function postarUmaVez(chave: string, texto: string): Promise<string | null> {
  if (!ligado() || (await pausado('social'))) return null;
  const kFeito = `x:feito:${chave}`;
  if ((await kv(['SET', kFeito, '1', 'NX', 'EX', 7 * 86400])) !== 'OK') return null;
  const kDia = `x:rotina:${diaSP()}`;
  if (Number((await kv(['GET', kDia])) ?? 0) >= LIMITE_ROTINA) { await kv(['DEL', kFeito]).catch(() => null); return null; }
  const r = await postarNoX(texto.length > 280 ? `${texto.slice(0, 279)}…` : texto).catch((e) => ({ ok: false, status: 0, motivo: (e as Error).message }));
  if (r.ok || r.status === 403) await kvPipeline([['INCR', kDia], ['EXPIRE', kDia, 172800]]);
  else await kv(['DEL', kFeito]).catch(() => null); // tenta de novo na próxima rodada
  const msg = r.ok ? `X: postou ${chave}` : `X: ${chave} falhou (${r.status}) ${(r.motivo ?? '').slice(0, 80)}`;
  await registrar(msg).catch(() => null);
  return msg;
}

const confronto = (p: Partida) => (p.mando === 'casa' ? `${CLUBE} x ${p.adversario}` : `${p.adversario} x ${CLUBE}`);
const tagsJogo = (p: Partida) => `#FURIANovorizontino${p.competicao.startsWith('paulistao') ? ' #Paulistão' : p.competicao.startsWith('serie-a') || p.competicao.startsWith('brasileirao') ? ' #SérieA' : ''}`;

/** Bom dia, Tigre: entre 8h e 10h, 1× por dia, com a contagem regressiva para o próximo jogo (até 60 dias antes). */
export async function bomDiaX(): Promise<string | null> {
  if (!ligado()) return null;
  const h = horaSP(); if (h < 8 || h >= 10) return null;
  const chave = `bomdia:${diaSP()}`;
  if (await kv(['EXISTS', `x:feito:${chave}`])) return null;
  const { listarPartidas } = await import('@/lib/tigre-fc/rodada');
  const { nomeCompeticao } = await import('@/lib/tigre-fc/pontuacao');
  const agora = Date.now();
  const prox = (await listarPartidas()).filter((p) => !p.simulacao && new Date(p.inicio).getTime() > agora - 3 * 3600e3)
    .sort((a, b) => a.inicio.localeCompare(b.inicio))[0];
  if (!prox) return null;
  const dJogo = new Date(prox.inicio).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const dias = Math.round((Date.parse(dJogo) - Date.parse(diaSP())) / 86400e3);
  if (dias < 0 || dias > 60) return null;
  const data = new Date(prox.inicio).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' });
  const hora = prox.horarioConfirmado ? new Date(prox.inicio).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' }) : null;
  const comp = nomeCompeticao(prox.competicao);
  const fatos = `Dias até o jogo: ${dias}\nJogo: ${confronto(prox)}\nCompetição: ${comp}, rodada ${prox.rodada}\nData: ${data}${hora ? `\nHorário (Brasília): ${hora}` : '\nHorário: ainda não confirmado'}${prox.local ? `\nLocal: ${prox.local}` : ''}`;
  const padrao = dias === 0
    ? `É DIA DE JOGO! 🐯\n\n${confronto(prox)}${hora ? ` · ${hora}` : ''}\n${comp}${prox.local ? ` · ${prox.local}` : ''}`
    : `Bom dia, Tigre! ☀️\n\nFaltam ${dias} ${dias === 1 ? 'dia' : 'dias'} para ${confronto(prox)}, ${data}, pelo ${comp}.`;
  let texto = padrao;
  if (iaDisponivel) {
    const r = await perguntarJson<{ post?: string }>(REGRAS_IA,
      `Escreva o post de bom dia da torcida (até 200 caracteres). ${dias === 0 ? 'Hoje é dia de jogo.' : `Destaque que faltam ${dias} dias.`} Não cite horário se ele não estiver confirmado.\n${fatos}\nFormato: {"post":"..."}`,
      { maxTokens: 300 });
    const ok = confere(r?.post, fatos, 200);
    if (ok && ok.includes(String(dias))) texto = ok;
  }
  return postarUmaVez(chave, `${texto}\n\n${SITE}/jogo/${encodeURIComponent(prox.id)}\n\n${tagsJogo(prox)}`);
}

/** Dia de jogo: início, gols, expulsões, intervalo e fim viram post (fatos da ESPN, sem IA, para sair na hora). */
export async function lancesNoX(p: Partida, novos: Lance[]) {
  if (!ligado() || p.simulacao) return;
  const link = `${SITE}/jogo/${encodeURIComponent(p.id)}`;
  for (const l of novos) {
    if (!['inicio', 'gol', 'gol-contra', 'vermelho', 'intervalo', 'fim'].includes(l.chave)) continue;
    const abre = l.chave === 'gol' && l.nosso ? 'GOOOL DO TIGRE! 🐯\n\n' : l.chave === 'fim' ? 'FIM DE JOGO 🏁\n\n' : '';
    const texto = `${abre}${l.minuto ? `${l.minuto} · ` : ''}${l.frase}\n\nLance a lance: ${link}\n\n${tagsJogo(p)}`;
    await postarUmaVez(`lance:${p.id}:${l.id}`, texto);
  }
}

/** Escalação confirmada (os 11 titulares da ESPN), uma vez por jogo. */
export async function escalacaoNoX(p: Partida, v: AoVivo) {
  if (!ligado() || p.simulacao || !v.escalacao) return;
  const tit = v.escalacao.jogadores.filter((j) => j.titular);
  if (tit.length !== 11) return;
  const link = `${SITE}/jogo/${encodeURIComponent(p.id)}`;
  const cab = `📋 ESCALAÇÃO CONFIRMADA\n\n${CLUBE}${v.escalacao.formacao ? ` (${v.escalacao.formacao})` : ''} contra o ${p.adversario}:\n`;
  const pe = `\n\n${link}\n\n${tagsJogo(p)}`;
  let nomes = tit.map((j) => j.nome).join(', ');
  if (cab.length + nomes.length + pe.length - link.length + 23 > 280) nomes = tit.map((j) => j.nome.split(' ').pop()).join(', ');
  await postarUmaVez(`escalacao:${p.id}`, `${cab}${nomes}.${pe}`);
}

/** Uma rodada: posta no máximo uma matéria nova. Retorna o que fez (ou por que não fez). */
export async function rodarX(): Promise<string | null> {
  if (process.env.X_AUTOPOST === 'off') return null;
  if (!xConfigurado() || !kvDisponivel || (await pausado('social'))) return null;

  const trava = await kv(['SET', 'x:trava', '1', 'NX', 'EX', 120]);
  if (trava !== 'OK') return null;
  try {
    const materias = await todasMaterias(); // já filtra as agendadas
    // Primeira vez: marca o acervo como já postado, para não despejar matérias antigas no perfil.
    if (!(await kv(['EXISTS', K_INICIO]))) {
      const slugs = materias.map((m) => m.slug);
      await kvPipeline([['SET', K_INICIO, new Date().toISOString()], ...(slugs.length ? [['SADD', K_POSTADAS, ...slugs]] : [])]);
      return `X: ligado; ${slugs.length} matérias antigas ficaram de fora`;
    }

    if (await kv(['EXISTS', 'x:pausa'])) return null;
    const dia = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
    const kDia = `x:dia:${dia}`;
    if (Number((await kv(['GET', kDia])) ?? 0) >= LIMITE_DIA) return null;

    const agora = Date.now();
    const estreia = [];
    for (const slug of ESTREIA) {
      const m = materias.find((x) => x.slug === slug);
      if (m && !(await kv(['SISMEMBER', 'x:estreia2', slug]))) estreia.push(m);
    }
    const novas = materias
      .filter((m) => agora - new Date(m.criado_em).getTime() < JANELA_MS)
      .sort((a, b) => a.criado_em.localeCompare(b.criado_em));
    for (const m of [...estreia, ...novas]) {
      const daEstreia = estreia.includes(m);
      if (!daEstreia && (await kv(['SISMEMBER', K_POSTADAS, m.slug]))) continue;
      const r = await postarNoX(textoDoPost(m, await chamadaDaMateria(m).catch(() => null)));
      // Duplicado (403) também conta como postado, para não insistir.
      if (r.ok || r.status === 403) {
        await kvPipeline([['SADD', K_POSTADAS, m.slug], ['SADD', 'x:estreia2', m.slug], ['INCR', kDia], ['EXPIRE', kDia, 172800]]);
      }
      // Sem crédito (402) ou limite de taxa (429): espera 1 h antes de tentar de novo.
      if (r.status === 402 || r.status === 429) await kv(['SET', 'x:pausa', String(r.status), 'EX', 3600]);
      return r.ok ? `X: postou "${m.titulo.slice(0, 60)}"` : `X: falhou (${r.status}) ${(r.motivo ?? '').slice(0, 80)}`;
    }
    return null;
  } finally {
    await kv(['DEL', 'x:trava']).catch(() => null);
  }
}

/** Chamada a cada visita do site: roda no máximo uma vez a cada 5 minutos. */
export async function rodarXSeHora() {
  if (process.env.X_AUTOPOST === 'off' || !xConfigurado() || !kvDisponivel) return null;
  if ((await kv(['SET', 'x:relogio', '1', 'NX', 'EX', 300])) !== 'OK') return null;
  const r = await rodarX();
  if (r) await registrar(r).catch(() => null);
  await bomDiaX().catch((e) => registrar(`X bom dia: ${(e as Error).message}`).catch(() => null));
  return r;
}
