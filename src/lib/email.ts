// Envio de e-mails do portal pelo Resend, com o limite diário do plano grátis (100/dia) controlado no Redis.
import { kv, kvDisponivel } from '@/lib/kv';
import { diaSP } from '@/lib/tigre-fc/progresso';
import { pausado } from '@/lib/rede/pausa';

export const SITE = 'https://www.onovorizontino.com.br';
export const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Teto diário de envios (Resend grátis: 100/dia). Pode subir com EMAIL_LIMITE_DIA se o plano mudar. */
export const LIMITE_DIA = Number(process.env.EMAIL_LIMITE_DIA ?? 95);
/** Para onde vão as respostas dos e-mails (a caixa redacao@ do domínio não recebe). NEWSLETTER_RESPOSTA troca o endereço sem mexer no código. */
export const RESPONDER_PARA = process.env.NEWSLETTER_RESPOSTA || 'comoquefazmarketing@gmail.com';

export function emailConfigurado() {
  return Boolean(process.env.RESEND_API_KEY && process.env.NEWSLETTER_REMETENTE);
}

/** Quantos envios ainda cabem hoje. Sem Redis, deixa enviar (o Resend barra no limite). */
export async function cotaRestante(): Promise<number> {
  if (!kvDisponivel) return LIMITE_DIA;
  try { return Math.max(0, LIMITE_DIA - Number((await kv(['GET', `email:cota:${diaSP()}`])) ?? 0)); } catch { return LIMITE_DIA; }
}

/** Tira da lista um e-mail com bounce, reclamação ou na Suppression do Resend (não recebe mais nada). */
export async function suprimirEmail(email: string, motivo: string) {
  const { sql } = await import('@/lib/db');
  await sql(`UPDATE tfc_newsletter SET ativo = false WHERE lower(email) = lower($1)`, [email]);
  console.info(`[email] suprimido (${motivo}): ${email.replace(/^(.).*@/, '$1***@')}`);
}

/** Manda um e-mail e conta na cota do dia. Devolve true se o Resend aceitou. */
export async function enviarEmail(para: string, assunto: string, html: string): Promise<boolean> {
  const chave = process.env.RESEND_API_KEY, de = process.env.NEWSLETTER_REMETENTE;
  if (!chave || !de || (await pausado('email'))) return false;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ from: de, to: para, reply_to: RESPONDER_PARA, subject: assunto, html }),
  }).catch(() => null);
  if (!res?.ok) {
    const corpo = res ? (await res.text().catch(() => '')).slice(0, 160) : '';
    console.error(`[email] Resend recusou: ${res ? `${res.status} ${corpo}` : 'sem resposta'}`);
    if (/suppress|bounce/i.test(corpo)) await suprimirEmail(para, 'recusado pelo Resend').catch(() => null);
  }
  if (res?.ok && kvDisponivel) {
    const k = `email:cota:${diaSP()}`;
    await kv(['INCR', k]).then(() => kv(['EXPIRE', k, 2 * 86400])).catch(() => null);
  }
  return Boolean(res?.ok);
}

/** Moldura comum dos e-mails (fundo escuro, dourado do Tigre e o link de saída). */
export function moldura(conteudo: string, linkSair: string, rotulo = 'BOM DIA, TIGRE · PORTAL O NOVORIZONTINO') {
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;background:#0b0b0b;color:#eee;padding:26px">
    <p style="color:#F5C400;font-size:11px;letter-spacing:3px;margin:0 0 10px">${rotulo}</p>
    ${conteudo}
    <p style="font-size:11px;color:#888;margin-top:28px">Você recebe porque se inscreveu no Bom dia, Tigre do Portal O Novorizontino. <a style="color:#888" href="${linkSair}">Cancelar inscrição</a></p></div>`;
}

export const botao = (texto: string, link: string) =>
  `<p style="text-align:center;margin:22px 0"><a href="${link}" style="background:#F5C400;color:#000;font-weight:bold;text-decoration:none;padding:13px 24px;display:inline-block">${esc(texto.toUpperCase())}</a></p>`;

/** Adiciona as UTMs da campanha a um link do portal. */
export function utm(link: string, campanha: string) {
  const url = link.startsWith('http') ? link : `${SITE}${link}`;
  return `${url}${url.includes('?') ? '&' : '?'}utm_source=newsletter&utm_medium=email&utm_campaign=${encodeURIComponent(campanha)}`;
}
