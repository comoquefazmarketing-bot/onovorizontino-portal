// Postagem automática no X (@ONovorizontino): cada matéria nova do portal vira um post.
// Fica DESLIGADA até as 4 chaves estarem na Vercel (X_API_KEY, X_API_SECRET, X_ACCESS_TOKEN, X_ACCESS_SECRET).
// Para pausar sem apagar as chaves: X_AUTOPOST=off. Teto diário: X_LIMITE_DIA (padrão 10).
// Regras: só posta matéria já publicada (agendadas esperam a hora), nunca repete,
// não posta o acervo antigo e não responde ninguém. Um post por rodada (o agendador roda a cada 10 min).
import crypto from 'node:crypto';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { todasMaterias } from '@/lib/materias-auto';
import type { MateriaEstatica } from '@/data/materias-estaticas';

const SITE = 'https://www.onovorizontino.com.br';
const CHAVES = {
  key: process.env.X_API_KEY ?? '',
  secret: process.env.X_API_SECRET ?? '',
  token: process.env.X_ACCESS_TOKEN ?? '',
  tokenSecret: process.env.X_ACCESS_SECRET ?? '',
};
const K_POSTADAS = 'x:postadas';
const K_INICIO = 'x:inicio';
const JANELA_MS = 48 * 3600 * 1000; // só matérias das últimas 48 h
const LIMITE_DIA = Number(process.env.X_LIMITE_DIA ?? 10);

export function xConfigurado() {
  return Boolean(CHAVES.key && CHAVES.secret && CHAVES.token && CHAVES.tokenSecret);
}

const pct = (s: string) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

/** Cabeçalho OAuth 1.0a (contexto do usuário). O corpo JSON não entra na assinatura. */
function oauth(metodo: string, url: string) {
  const p: Record<string, string> = {
    oauth_consumer_key: CHAVES.key,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: CHAVES.token,
    oauth_version: '1.0',
  };
  const params = Object.keys(p).sort().map((k) => `${pct(k)}=${pct(p[k])}`).join('&');
  const base = [metodo.toUpperCase(), pct(url), pct(params)].join('&');
  const chave = `${pct(CHAVES.secret)}&${pct(CHAVES.tokenSecret)}`;
  p.oauth_signature = crypto.createHmac('sha1', chave).update(base).digest('base64');
  return 'OAuth ' + Object.keys(p).sort().map((k) => `${pct(k)}="${pct(p[k])}"`).join(', ');
}

export async function postarNoX(texto: string): Promise<{ ok: boolean; id?: string; status: number; motivo?: string }> {
  const url = 'https://api.x.com/2/tweets';
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: oauth('POST', url), 'Content-Type': 'application/json' },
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
    const novas = materias
      .filter((m) => agora - new Date(m.criado_em).getTime() < JANELA_MS)
      .sort((a, b) => a.criado_em.localeCompare(b.criado_em));
    for (const m of novas) {
      if (await kv(['SISMEMBER', K_POSTADAS, m.slug])) continue;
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
