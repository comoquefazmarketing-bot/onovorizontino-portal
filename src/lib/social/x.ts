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
import { todasMaterias } from '@/lib/materias-auto';
import type { MateriaEstatica } from '@/data/materias-estaticas';
import { registrar } from '@/lib/tigre-fc/automacao';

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

/** Texto do post: título, link e hashtags, dentro de 280 caracteres (o X conta todo link como 23). */
export function textoDoPost(m: Pick<MateriaEstatica, 'titulo' | 'slug' | 'categoria'>) {
  const link = `${SITE}/noticias/${m.slug}`;
  const tags = ['#FURIANovorizontino', HASHTAGS[m.categoria]].filter(Boolean).join(' ');
  const espaco = 280 - 23 - tags.length - 4; // 2 quebras + 2 quebras
  const titulo = m.titulo.length > espaco ? `${m.titulo.slice(0, espaco - 1).trimEnd()}…` : m.titulo;
  return `${titulo}\n\n${link}\n\n${tags}`;
}

/** Uma rodada: posta no máximo uma matéria nova. Retorna o que fez (ou por que não fez). */
export async function rodarX(): Promise<string | null> {
  if (process.env.X_AUTOPOST === 'off') return null;
  if (!xConfigurado() || !kvDisponivel) return null;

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

    const dia = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
    const kDia = `x:dia:${dia}`;
    if (Number((await kv(['GET', kDia])) ?? 0) >= LIMITE_DIA) return null;

    const agora = Date.now();
    const estreia = [];
    for (const slug of ESTREIA) {
      const m = materias.find((x) => x.slug === slug);
      if (m && !(await kv(['SISMEMBER', 'x:estreia', slug]))) estreia.push(m);
    }
    const novas = materias
      .filter((m) => agora - new Date(m.criado_em).getTime() < JANELA_MS)
      .sort((a, b) => a.criado_em.localeCompare(b.criado_em));
    for (const m of [...estreia, ...novas]) {
      const daEstreia = estreia.includes(m);
      if (!daEstreia && (await kv(['SISMEMBER', K_POSTADAS, m.slug]))) continue;
      if (daEstreia) await kv(['SADD', 'x:estreia', m.slug]); // tenta uma vez só
      const r = await postarNoX(textoDoPost(m));
      // Duplicado (403) também conta como postado, para não insistir.
      if (r.ok || r.status === 403) {
        await kvPipeline([['SADD', K_POSTADAS, m.slug], ['INCR', kDia], ['EXPIRE', kDia, 172800]]);
      }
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
  return r;
}
