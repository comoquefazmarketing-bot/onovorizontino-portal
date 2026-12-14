// "Bom dia, Tigre": resumo diário (página /bom-dia, aviso no celular às 7h e e-mail para quem se inscreveu).
// Prefêrencias de aviso por tema e a inscrição por e-mail (com consentimento) ficam aqui.
import { createHmac } from 'node:crypto';
import { sql, sqlTransacao, garantirSchema } from '@/lib/db';
import { materiasPublicadas } from '@/data/materias-estaticas';
import { MERCADO_2027, MERCADO_ATUALIZADO_EM } from '@/data/mercado-2027';
import { diaSP } from './tigre-fc/progresso';

export const TEMAS_AVISO = {
  bomdia: 'Bom dia, Tigre (resumo às 7h)',
  jogo: 'Dia de jogo, escalação e resultados',
  social: 'Seguidores, moral e rivais',
  duelos: 'Duelos 1×1',
  mercado: 'Mercado e Vem ou Não Vem',
} as const;
export type TemaAviso = keyof typeof TEMAS_AVISO;

/** Tema de um aviso pela chave (usado para respeitar a escolha do torcedor no push). */
export function temaDaChave(chave: string): TemaAviso {
  if (chave.startsWith('bomdia:')) return 'bomdia';
  if (/^(seguir|moral|convite|ranking|ultrapass)/.test(chave)) return 'social';
  if (chave.startsWith('duelo:')) return 'duelos';
  if (/^(boato|mercado)/.test(chave)) return 'mercado';
  return 'jogo';
}

let pronto: Promise<void> | null = null;
export function garantirBomDia() {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `ALTER TABLE tfc_usuarios ADD COLUMN IF NOT EXISTS avisos_off text NOT NULL DEFAULT ''` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_newsletter (
          email text PRIMARY KEY, criado_em timestamptz NOT NULL DEFAULT now(), ativo boolean NOT NULL DEFAULT true,
          ultimo_envio date, origem text)` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_newsletter_convites (email text PRIMARY KEY, enviado_em timestamptz NOT NULL DEFAULT now())` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_apoio_interesse (
          id bigserial PRIMARY KEY, usuario_id uuid REFERENCES tfc_usuarios(id) ON DELETE CASCADE, email text,
          plano text NOT NULL, criado_em timestamptz NOT NULL DEFAULT now(), UNIQUE (usuario_id))` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

export async function temasDesligados(usuarioId: string): Promise<TemaAviso[]> {
  await garantirBomDia();
  const [l] = await sql(`SELECT avisos_off FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
  return (l?.avisos_off ?? '').split(',').filter((t): t is TemaAviso => t in TEMAS_AVISO);
}
export async function salvarTemasDesligados(usuarioId: string, temas: string[]) {
  await garantirBomDia();
  const ok = [...new Set(temas.filter((t) => t in TEMAS_AVISO))];
  await sql(`UPDATE tfc_usuarios SET avisos_off = $2 WHERE id = $1`, [usuarioId, ok.join(',')]);
  return ok;
}
/** Dos torcedores, quem quer push deste tema. */
export async function filtrarPorTema(usuarios: string[], tema: TemaAviso) {
  if (!usuarios.length) return usuarios;
  await garantirBomDia();
  const off = await sql(`SELECT id FROM tfc_usuarios WHERE id = ANY($1::uuid[]) AND ($2 = ANY(string_to_array(avisos_off, ',')))`, [`{${usuarios.join(',')}}`, tema]);
  const fora = new Set(off.map((l) => l.id!));
  return usuarios.filter((u) => !fora.has(u));
}

// ── Resumo do dia ──────────────────────────────────────────────────────────
export async function resumoDoDia() {
  const agora = Date.now();
  const materias = [...materiasPublicadas()].sort((a, b) => b.criado_em.localeCompare(a.criado_em));
  const ultimas24 = materias.filter((m) => agora - new Date(m.criado_em).getTime() < 26 * 3600e3);
  const destaques = (ultimas24.length >= 3 ? ultimas24 : materias).slice(0, 5);
  let proxima: { id: string; adversario: string; mando: string; inicio: string; dias: number } | null = null;
  let top: { nome: string; xp: number }[] = [];
  try {
    const { partidaDaVez } = await import('./tigre-fc/rodada');
    const p = await partidaDaVez();
    if (p) proxima = { id: p.id, adversario: p.adversario, mando: p.mando, inicio: p.inicio, dias: Math.max(0, Math.ceil((new Date(p.inicio).getTime() - agora) / 864e5)) };
    const { rankingXp } = await import('./tigre-fc/jogador');
    top = (await rankingXp(3)).map((r) => ({ nome: r.nome, xp: r.xp }));
  } catch { /* segue sem */ }
  const negociando = MERCADO_2027.filter((m) => m.tipo === 'negociacao').map((m) => m.nome);
  return { dia: diaSP(), destaques, novas: ultimas24.length, proxima, top, mercado: { negociando, atualizado: MERCADO_ATUALIZADO_EM } };
}

// ── Newsletter por e-mail ──────────────────────────────────────────────────
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;
export const tokenSaida = (email: string) => createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc').update(`news:${email.toLowerCase()}`).digest('base64url').slice(0, 24);
/** Token do link "Quero receber" do convite (inscrição com um clique, só para o e-mail convidado). */
export const tokenEntrada = (email: string) => createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc').update(`news-in:${email.toLowerCase()}`).digest('base64url').slice(0, 24);
export async function inscreverPorConvite(email: string, token: string) {
  const e = email.trim().toLowerCase();
  if (!EMAIL.test(e) || token !== tokenEntrada(e)) return false;
  return (await inscreverNewsletter(e, 'convite')).ok;
}
export async function inscreverNewsletter(email: string, origem: string) {
  const e = email.trim().toLowerCase();
  if (!EMAIL.test(e)) return { ok: false as const, motivo: 'E-mail inválido.' };
  await garantirBomDia();
  await sql(`INSERT INTO tfc_newsletter (email, origem) VALUES ($1, $2) ON CONFLICT (email) DO UPDATE SET ativo = true`, [e, origem.slice(0, 40)]);
  return { ok: true as const };
}
export async function sairNewsletter(email: string, token: string) {
  const e = email.trim().toLowerCase();
  if (token !== tokenSaida(e)) return false;
  await garantirBomDia();
  await sql(`UPDATE tfc_newsletter SET ativo = false WHERE email = $1`, [e]);
  return true;
}

const SITE = 'https://www.onovorizontino.com.br';
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Envia o e-mail do dia (só se houver RESEND_API_KEY e NEWSLETTER_REMETENTE configurados). */
export async function enviarNewsletter(teste?: string): Promise<number> {
  const chave = process.env.RESEND_API_KEY, de = process.env.NEWSLETTER_REMETENTE;
  if (!chave || !de) return 0;
  await garantirBomDia();
  const r = await resumoDoDia();
  // Teste (admin): manda só para o e-mail informado, sem marcar envio na lista.
  const lista = teste ? [{ email: teste }]
    : await sql(`SELECT email FROM tfc_newsletter WHERE ativo AND (ultimo_envio IS NULL OR ultimo_envio < $1::date) LIMIT 500`, [r.dia]);
  let enviados = 0;
  for (const l of lista) {
    const email = l.email!;
    const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;background:#0b0b0b;color:#eee;padding:24px">
      <h1 style="color:#F5C400;margin:0">☀️ Bom dia, Tigre!</h1>
      ${r.proxima ? `<p>Faltam <b>${r.proxima.dias} dias</b> para ${esc(r.proxima.mando === 'casa' ? 'FURIA Novorizontino x ' + r.proxima.adversario : r.proxima.adversario + ' x FURIA Novorizontino')}.</p>` : ''}
      <h2 style="color:#F5C400;font-size:16px">Notícias</h2>
      ${r.destaques.map((m) => `<p><a style="color:#fff" href="${SITE}/noticias/${m.slug}?utm_source=newsletter&utm_medium=email&utm_campaign=bom-dia">${esc(m.titulo)}</a></p>`).join('')}
      ${r.mercado.negociando.length ? `<p>Mercado: em negociação com ${esc(r.mercado.negociando.join(', '))}. <a style="color:#F5C400" href="${SITE}/mercado">Placar do Mercado</a></p>` : ''}
      <p><a style="color:#F5C400" href="${SITE}/tigre-fc/quem-e">Quem é o Tigre? de hoje</a> · <a style="color:#F5C400" href="${SITE}/tigre-fc/ranking">Ranking</a></p>
      <p style="font-size:11px;color:#888">Você recebe porque se inscreveu no Portal O Novorizontino. <a style="color:#888" href="${SITE}/api/newsletter/sair?e=${encodeURIComponent(email)}&t=${tokenSaida(email)}">Cancelar inscrição</a></p></div>`;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ from: de, to: email, subject: `☀️ Bom dia, Tigre: ${r.destaques[0]?.titulo ?? 'o resumo do dia'}`, html }),
    }).catch(() => null);
    if (!teste) await pausa(600);
    if (res?.ok) { enviados++; if (!teste) await sql(`UPDATE tfc_newsletter SET ultimo_envio = $2::date WHERE email = $1`, [email, r.dia]); }
    else if (teste) throw new Error(`Resend respondeu ${res?.status ?? 'sem resposta'}: ${res ? (await res.text()).slice(0, 200) : ''}`);
  }
  return enviados;
}

/** Aviso das 7h para quem ativou a notificação e não desligou o tema. */
export async function avisoBomDia() {
  await garantirBomDia();
  const r = await resumoDoDia();
  const quem = await sql(`SELECT DISTINCT pu.usuario_id FROM tfc_push pu JOIN tfc_usuarios u ON u.id = pu.usuario_id
     AND NOT u.banido AND NOT u.bot AND NOT ('bomdia' = ANY(string_to_array(u.avisos_off, ','))) LIMIT 2000`);
  if (!quem.length) return 0;
  const partes = [r.novas ? `${r.novas} ${r.novas === 1 ? 'notícia nova' : 'notícias novas'}` : null, r.proxima ? `${r.proxima.dias} dias para ${r.proxima.adversario}` : null].filter(Boolean);
  const { salvarAvisos } = await import('./tigre-fc/social');
  return salvarAvisos(quem.map((q) => ({ usuario: q.usuario_id!, chave: `bomdia:${r.dia}`, icone: '☀️', link: '/bom-dia',
    texto: `Bom dia, Tigre! ${partes.join(' · ')}. Veja o resumo e pegue o XP do dia.` })));
}

const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Convite único do Bom dia, Tigre para quem tem conta no Tigre FC e ainda não se inscreveu.
 * Cada e-mail recebe o convite uma vez só (tfc_newsletter_convites); sem clicar em "Quero receber", não entra na lista.
 */
export async function enviarConvites(): Promise<{ enviados: number; falhas: number }> {
  const chave = process.env.RESEND_API_KEY, de = process.env.NEWSLETTER_REMETENTE;
  if (!chave || !de) return { enviados: 0, falhas: 0 };
  await garantirBomDia();
  const r = await resumoDoDia();
  const lista = await sql(`SELECT DISTINCT ON (lower(u.email)) lower(u.email) AS email, u.nome, u.apelido FROM tfc_usuarios u
     WHERE u.email IS NOT NULL AND NOT u.banido AND NOT u.bot
       AND lower(u.email) NOT IN (SELECT email FROM tfc_newsletter WHERE ativo)
       AND lower(u.email) NOT IN (SELECT email FROM tfc_newsletter_convites)
     ORDER BY lower(u.email) LIMIT 300`);
  let enviados = 0, falhas = 0;
  for (const l of lista) {
    const email = l.email!;
    const nome = esc(String(l.apelido || (l.nome ?? '').split(' ')[0] || 'torcedor'));
    const entrar = `${SITE}/api/newsletter/entrar?e=${encodeURIComponent(email)}&t=${tokenEntrada(email)}`;
    const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;background:#0b0b0b;color:#eee;padding:28px">
      <p style="color:#F5C400;font-size:12px;letter-spacing:3px;margin:0">PORTAL O NOVORIZONTINO · TIGRE FC</p>
      <h1 style="color:#fff;margin:8px 0 16px">☀️ Bom dia, ${nome}!</h1>
      <p>Você joga o Tigre FC, então vai gostar disto: o <b style="color:#F5C400">Bom dia, Tigre</b> é um resumo curto que chega todo dia de manhã no seu e-mail, com as notícias do FURIA Novorizontino, o mercado, a contagem para o próximo jogo e o desafio do dia no Tigre FC.</p>
      ${r.proxima ? `<p>Faltam <b>${r.proxima.dias} dias</b> para ${esc(r.proxima.mando === 'casa' ? 'FURIA Novorizontino x ' + r.proxima.adversario : r.proxima.adversario + ' x FURIA Novorizontino')}.</p>` : ''}
      <p style="color:#F5C400;font-weight:bold;margin-top:20px">Hoje no portal</p>
      ${r.destaques.slice(0, 3).map((m) => `<p style="margin:6px 0"><a style="color:#fff" href="${SITE}/noticias/${m.slug}?utm_source=newsletter&utm_medium=email&utm_campaign=convite">${esc(m.titulo)}</a></p>`).join('')}
      <p style="text-align:center;margin:28px 0"><a href="${entrar}" style="background:#F5C400;color:#000;font-weight:bold;text-decoration:none;padding:14px 28px;display:inline-block">QUERO RECEBER O BOM DIA, TIGRE</a></p>
      <p style="font-size:11px;color:#888">Este é um convite único, enviado porque você tem conta no Tigre FC. Se não clicar no botão, não vamos mandar mais nada por e-mail.</p></div>`;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ from: de, to: email, subject: `☀️ ${String(l.apelido || (l.nome ?? '').split(' ')[0] || 'Torcedor')}, quer receber o Bom dia, Tigre?`, html }),
    }).catch(() => null);
    if (res?.ok) { enviados++; await sql(`INSERT INTO tfc_newsletter_convites (email) VALUES ($1) ON CONFLICT DO NOTHING`, [email]); }
    else falhas++;
    await pausa(600); // limite do Resend: 2 envios por segundo
  }
  return { enviados, falhas };
}
