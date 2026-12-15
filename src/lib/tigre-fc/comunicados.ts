// Comunicados do grupo de imprensa do clube (WhatsApp), lidos pela Evolution API.
// O grupo é só de administradores: tudo o que chega nele é comunicado oficial.
// Guardamos SÓ o texto do comunicado: nunca nome, número ou foto de quem está no grupo.
// O comunicado entra no Radar como fonte oficial, ganha rascunho de matéria e o Felipe é avisado na hora.
// Nada é publicado sozinho: a matéria espera o OK do jornalista.
import { createHash } from 'node:crypto';
import { sql, garantirSchema } from '@/lib/db';
import { kv, kvDisponivel } from '@/lib/kv';
import { perguntarJson, iaDisponivel } from './ia';
import { avisarResponsavel } from './duda';

const URL_BASE = (process.env.EVOLUTION_API_URL ?? '').replace(/\/+$/, '');
const CHAVE = process.env.EVOLUTION_API_KEY ?? '';
const INSTANCIA = process.env.EVOLUTION_INSTANCE ?? '';
/** Nome do grupo a vigiar (sem diferenciar maiúsculas). O endereço do grupo é descoberto pelo nome. */
const NOME_GRUPO = /imprensa\s+novorizontino/i;
const FONTE = 'Comunicado oficial do clube à imprensa';
const LINK_OFICIAL = 'https://www.instagram.com/furianovorizontino/';

export const comunicadosDisponivel = /^https:\/\//.test(URL_BASE) && Boolean(CHAVE && INSTANCIA);

/** Endereço (JID) do grupo de imprensa: variável IMPRENSA_GRUPO_JID ou descoberto pelo nome do grupo na Evolution. */
export async function grupoImprensa(): Promise<string | null> {
  const fixo = (process.env.IMPRENSA_GRUPO_JID ?? '').trim();
  if (fixo.endsWith('@g.us')) return fixo;
  if (kvDisponivel) {
    const salvo = await kv(['GET', 'tfc:imprensa:jid']).catch(() => null);
    if (typeof salvo === 'string' && salvo.endsWith('@g.us')) return salvo;
  }
  if (!comunicadosDisponivel) return null;
  try {
    const r = await fetch(`${URL_BASE}/group/fetchAllGroups/${encodeURIComponent(INSTANCIA)}?getParticipants=false`, {
      headers: { apikey: CHAVE }, signal: AbortSignal.timeout(10000), cache: 'no-store',
    });
    if (!r.ok) return null;
    const grupos = (await r.json()) as { id?: string; subject?: string }[];
    const g = Array.isArray(grupos) ? grupos.find((x) => x.id?.endsWith('@g.us') && NOME_GRUPO.test(x.subject ?? '')) : undefined;
    if (!g?.id) return null;
    if (kvDisponivel) await kv(['SET', 'tfc:imprensa:jid', g.id, 'EX', String(7 * 86400)]).catch(() => null);
    return g.id;
  } catch { return null; }
}

type Mensagem = {
  key?: { remoteJid?: string; fromMe?: boolean; id?: string };
  message?: Record<string, unknown> & {
    conversation?: string;
    extendedTextMessage?: { text?: string };
    imageMessage?: { caption?: string };
    videoMessage?: { caption?: string };
    documentMessage?: { caption?: string };
  };
  messageTimestamp?: number | string;
};

/** Texto da mensagem (texto puro, legenda de foto, vídeo ou documento). */
export function textoDa(m: Mensagem): string {
  const msg = m.message ?? {};
  return String(msg.conversation ?? msg.extendedTextMessage?.text ?? msg.imageMessage?.caption ?? msg.videoMessage?.caption
    ?? msg.documentMessage?.caption ?? '').trim();
}

/** Tira emojis e marcações do WhatsApp (*negrito*, _itálico_) de uma linha. */
function limpa(s: string) {
  return s.replace(/[*_~`]/g, '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
}

const SISTEMA = `Você é redator do Portal O Novorizontino, cobertura do FURIA Novorizontino. Recebe um comunicado oficial que o clube enviou à imprensa.
Use SOMENTE as informações do comunicado. Não invente números, datas, valores, nomes, falas ou detalhes. Não copie o texto: reescreva em linguagem jornalística, em português do Brasil, sem emojis.
Responda só com JSON: {"manchete": "título jornalístico até 110 caracteres", "resumo": "uma frase até 200 caracteres", "titulo": "título da matéria", "texto": "matéria em 3 a 6 parágrafos curtos, separados por linha em branco; o primeiro diz o que o clube anunciou e quando; atribua ao clube ('o clube anunciou', 'segundo o comunicado')"}`;

/** Processa uma mensagem recebida pelo webhook. Devolve o que foi feito (para o log). */
export async function receberMensagem(m: Mensagem): Promise<string> {
  const jid = m.key?.remoteJid ?? '';
  if (!jid.endsWith('@g.us')) return 'ignorada: não é grupo';
  const grupo = await grupoImprensa();
  if (!grupo || jid !== grupo) return 'ignorada: outro grupo';
  const texto = textoDa(m);
  if (texto.length < 40) return 'ignorada: texto curto';
  const ts = Number(m.messageTimestamp ?? 0) * 1000;
  if (ts && Date.now() - ts > 24 * 3600e3) return 'ignorada: antiga';

  await garantirSchema();
  const id = 'imp-' + createHash('sha1').update(m.key?.id || texto).digest('hex').slice(0, 14);
  const [ja] = await sql(`SELECT id FROM tfc_radar WHERE id = $1`, [id]);
  if (ja) return 'ignorada: já registrada';

  // Manchete e rascunho pela IA; sem IA, a primeira linha útil vira manchete
  const linhas = texto.split('\n').map(limpa).filter((l) => l.length > 3);
  let manchete = (linhas.find((l) => l.length >= 25) ?? linhas[0] ?? 'Comunicado do clube').slice(0, 140);
  let resumo = (linhas.slice(1).join(' ') || manchete).slice(0, 200);
  let rascunho: { titulo: string; texto: string } | null = null;
  if (iaDisponivel) {
    const r = await perguntarJson<{ manchete: string; resumo: string; titulo: string; texto: string }>(SISTEMA,
      `Comunicado oficial enviado à imprensa:\n${texto.slice(0, 4000)}`, { maxTokens: 1400, timeoutMs: 25000 }).catch(() => null);
    if (r?.manchete) manchete = String(r.manchete).slice(0, 140);
    if (r?.resumo) resumo = String(r.resumo).slice(0, 200);
    if (r?.titulo && r?.texto) rascunho = { titulo: String(r.titulo).slice(0, 120), texto: String(r.texto).slice(0, 3500) };
  }

  await sql(
    `INSERT INTO tfc_radar (id, titulo, link, fonte, oficial, publicado_em, categoria, prioridade, furo, relevante, resumo, por_ia,
       termometro, faixa, motivos, descricao, rascunho)
     VALUES ($1,$2,$3,$4,true,$5,'oficial',5,false,true,$6,$7,100,'amarelo',$8,$9,$10) ON CONFLICT (id) DO NOTHING`,
    [id, manchete, LINK_OFICIAL, FONTE, ts ? new Date(ts).toISOString() : new Date().toISOString(), resumo, Boolean(rascunho),
      JSON.stringify({ motivos: ['Comunicado oficial do clube à imprensa'], travas: ['Espera o OK do jornalista'] }),
      texto.slice(0, 4000), rascunho ? JSON.stringify(rascunho) : null]);

  await avisarResponsavel(`imprensa:${id}`, `📣 Comunicado oficial do clube: ${manchete}`,
    `📣 *Comunicado oficial do clube à imprensa*\n${manchete}\n\n${resumo}\n\n${rascunho ? 'Rascunho pronto no Radar do admin. ' : ''}Abra o Radar: https://www.onovorizontino.com.br/admin/tigre-fc`, '📣');
  return `registrada: ${manchete}`;
}
