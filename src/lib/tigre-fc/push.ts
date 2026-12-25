// Notificação no celular (Web Push), sem biblioteca: assinatura VAPID (ES256) com o crypto do Node.
// O push vai SEM conteúdo; o service worker (public/sw-tigre.js) busca o último aviso e mostra.
// Chaves VAPID derivadas do AUTH_SECRET (nada novo para configurar; trocar o AUTH_SECRET invalida as inscrições).
import { createHmac, createECDH, createPrivateKey, sign, type KeyObject } from 'crypto';
import { sql, garantirSchema } from '@/lib/db';
import { kv, kvDisponivel } from '@/lib/kv';
import { pausado } from '@/lib/rede/pausa';

const SEGREDO = process.env.AUTH_SECRET ?? '';
export const pushDisponivel = SEGREDO.length >= 16;
const CONTATO = 'mailto:contato@onovorizontino.com.br';

// Só os serviços de push oficiais (evita o servidor ser usado para chamar URLs arbitrárias)
const HOSTS_PUSH = [/^fcm\.googleapis\.com$/, /^updates\.push\.services\.mozilla\.com$/, /^push\.services\.mozilla\.com$/,
  /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/, /^android\.googleapis\.com$/];
export function endpointValido(url: string) {
  try { const u = new URL(url); return u.protocol === 'https:' && HOSTS_PUSH.some((r) => r.test(u.hostname)); } catch { return false; }
}

const b64u = (b: Buffer) => b.toString('base64url');
let cache: { publica: string; chave: KeyObject } | null = null;
const N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');

/** Par de chaves P-256 derivado do AUTH_SECRET. */
export function chavesVapid() {
  if (cache) return cache;
  const semente = createHmac('sha256', SEGREDO).update('tigre-fc:vapid:v1').digest();
  const d = (BigInt(`0x${semente.toString('hex')}`) % (N - 1n)) + 1n;
  const dBuf = Buffer.from(d.toString(16).padStart(64, '0'), 'hex');
  const ecdh = createECDH('prime256v1'); ecdh.setPrivateKey(dBuf);
  const pub = ecdh.getPublicKey(); // 65 bytes, não comprimida
  const chave = createPrivateKey({ key: { kty: 'EC', crv: 'P-256', d: b64u(dBuf), x: b64u(pub.subarray(1, 33)), y: b64u(pub.subarray(33, 65)) }, format: 'jwk' });
  cache = { publica: b64u(pub), chave };
  return cache;
}

export function jwtVapid(aud: string, agora = Math.floor(Date.now() / 1000)) {
  const { chave } = chavesVapid();
  const h = b64u(Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const p = b64u(Buffer.from(JSON.stringify({ aud, exp: agora + 12 * 3600, sub: CONTATO })));
  const s = sign('sha256', Buffer.from(`${h}.${p}`), { key: chave, dsaEncoding: 'ieee-p1363' });
  return `${h}.${p}.${b64u(s)}`;
}

async function enviar(endpoint: string): Promise<'ok' | 'expirou' | 'erro'> {
  if (!endpointValido(endpoint)) return 'expirou';
  try {
    const r = await fetch(endpoint, {
      method: 'POST', signal: AbortSignal.timeout(8000),
      headers: { TTL: '86400', Urgency: 'normal', 'Content-Length': '0', Authorization: `vapid t=${jwtVapid(new URL(endpoint).origin)}, k=${chavesVapid().publica}` },
    });
    if (r.status === 404 || r.status === 410) return 'expirou';
    return r.ok ? 'ok' : 'erro';
  } catch { return 'erro'; }
}

export async function inscrever(usuarioId: string, sub: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }) {
  if (!sub.endpoint || !endpointValido(sub.endpoint)) return false;
  await garantirSchema();
  await sql(
    `INSERT INTO tfc_push (endpoint, usuario_id, p256dh, auth) VALUES ($1, $2, $3, $4)
     ON CONFLICT (endpoint) DO UPDATE SET usuario_id = EXCLUDED.usuario_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth`,
    [sub.endpoint.slice(0, 1000), usuarioId, (sub.keys?.p256dh ?? '').slice(0, 200), (sub.keys?.auth ?? '').slice(0, 100)]);
  // Limite de aparelhos por torcedor
  await sql(`DELETE FROM tfc_push WHERE usuario_id = $1 AND endpoint NOT IN (SELECT endpoint FROM tfc_push WHERE usuario_id = $1 ORDER BY criado_em DESC LIMIT 5)`, [usuarioId]);
  return true;
}

export async function sair(usuarioId: string, endpoint: string) {
  await sql(`DELETE FROM tfc_push WHERE usuario_id = $1 AND endpoint = $2`, [usuarioId, endpoint]);
}

export async function temInscricao(usuarioId: string) {
  await garantirSchema();
  const [c] = await sql(`SELECT count(*) AS n FROM tfc_push WHERE usuario_id = $1`, [usuarioId]);
  return Number(c?.n ?? 0) > 0;
}

/** Manda um push para cada aparelho desses torcedores (no máximo 1 a cada 3 min por torcedor). */
export async function notificar(usuarios: string[]) {
  if (!pushDisponivel || !usuarios.length) return 0;
  await garantirSchema();
  let alvo = [...new Set(usuarios)];
  // Rede pausada: a torcida não recebe push, mas os alertas da Duda continuam chegando ao admin
  if (await pausado('push')) {
    const emails = (process.env.TIGRE_FC_ADMINS ?? '').split(',').map((s) => s.trim().toLowerCase().replace(/"/g, '')).filter(Boolean);
    const admins = new Set((await sql(`SELECT id FROM tfc_usuarios WHERE lower(email) = ANY($1::text[])`, [`{${emails.map((e) => `"${e}"`).join(',')}}`])).map((l) => l.id!));
    alvo = alvo.filter((u) => admins.has(u));
    if (!alvo.length) return 0;
  }
  if (kvDisponivel) {
    const livres: string[] = [];
    for (const u of alvo) if (await kv(['SET', `tfc:push:ult:${u}`, '1', 'NX', 'EX', 180]).catch(() => 'OK')) livres.push(u);
    alvo = livres;
  }
  if (!alvo.length) return 0;
  const subs = await sql(`SELECT endpoint FROM tfc_push WHERE usuario_id = ANY($1::uuid[])`, [`{${alvo.join(',')}}`]);
  let ok = 0; const mortos: string[] = [];
  for (let i = 0; i < subs.length; i += 20) {
    const res = await Promise.all(subs.slice(i, i + 20).map(async (s) => [s.endpoint!, await enviar(s.endpoint!)] as const));
    for (const [e, r] of res) { if (r === 'ok') ok++; else if (r === 'expirou') mortos.push(e); }
  }
  if (mortos.length) await sql(`DELETE FROM tfc_push WHERE endpoint = ANY($1::text[])`, [`{${mortos.map((m) => `"${m.replace(/"/g, '')}"`).join(',')}}`]).catch(() => undefined);
  return ok;
}
