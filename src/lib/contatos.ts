// Contatos da torcida (celular para SMS e WhatsApp), com aceite separado por canal (LGPD).
// Missão "Torcedor conectado" do Tigre FC: 100 XP pelo celular e 100 XP pelo Bom dia, Tigre no e-mail,
// cada um uma vez só por conta. O número nunca aparece em ranking, perfil público, painel ou relatório:
// só o servidor lê, e as telas recebem o número mascarado.
// Ainda não há envio de SMS nem de WhatsApp: a base é montada agora e confirmada quando houver provedor.
import { createHmac } from 'node:crypto';
import { sql, garantirSchema } from '@/lib/db';
import { garantirBomDia, inscreverNewsletter } from '@/lib/bom-dia';
import { darXp } from '@/lib/tigre-fc/jogador';

/** Versão do texto de aceite mostrado na tela (guardada com cada aceite, como prova). */
export const VERSAO_ACEITE = '2026-12-27';
export const XP_MISSAO = 100;

/** O banco devolve texto: boolean vem como 't' / 'f'. */
const sim = (v: unknown) => v === true || v === 't' || v === 'true';

const DDDS = new Set([
  11, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 27, 28, 31, 32, 33, 34, 35, 37, 38, 41, 42, 43, 44, 45, 46, 47, 48, 49,
  51, 53, 54, 55, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 73, 74, 75, 77, 79, 81, 82, 83, 84, 85, 86, 87, 88, 89,
  91, 92, 93, 94, 95, 96, 97, 98, 99,
]);

/** Celular brasileiro no formato +55DDD9XXXXXXXX, ou null se não for um celular válido. */
export function normalizarCelular(bruto: string): string | null {
  let d = String(bruto ?? '').replace(/\D/g, '');
  if (d.length === 13 && d.startsWith('55')) d = d.slice(2);
  if (d.length === 12 && d.startsWith('0')) d = d.slice(1);
  if (d.length !== 11) return null;
  if (!DDDS.has(Number(d.slice(0, 2))) || d[2] !== '9') return null;
  const assinante = d.slice(3);
  if (/^(\d)\1{7}$/.test(assinante) || assinante === '12345678' || assinante === '87654321') return null;
  return `+55${d}`;
}

/** (17) 9••••-1234: o que as telas mostram. */
export const mascarar = (c: string) => `(${c.slice(3, 5)}) 9••••-${c.slice(-4)}`;

let pronto: Promise<void> | null = null;
export function garantirContatos() {
  if (!pronto) {
    pronto = garantirSchema().then(() => sql(`CREATE TABLE IF NOT EXISTS tfc_contatos (
        id bigserial PRIMARY KEY,
        usuario_id uuid UNIQUE REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
        email text UNIQUE,
        celular text UNIQUE NOT NULL,
        aceite_sms boolean NOT NULL DEFAULT false,
        aceite_whatsapp boolean NOT NULL DEFAULT false,
        maior_18 boolean NOT NULL DEFAULT false,
        versao_aceite text NOT NULL,
        origem text,
        aceite_em timestamptz NOT NULL DEFAULT now(),
        atualizado_em timestamptz NOT NULL DEFAULT now(),
        confirmado_em timestamptz,
        saiu_em timestamptz)`)).then(() => undefined).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

export type EstadoContato = {
  cadastrado: boolean; celular: string | null; sms: boolean; whatsapp: boolean;
  bomdia: boolean; xpCelular: boolean; xpEmail: boolean;
};

async function xpJaGanho(usuarioId: string) {
  const l = await sql(`SELECT acao FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao IN ('celular_cadastrado', 'bomdia_email')`, [usuarioId]);
  const set = new Set(l.map((x) => String(x.acao)));
  return { xpCelular: set.has('celular_cadastrado'), xpEmail: set.has('bomdia_email') };
}

/**
 * Estado da missão para o torcedor logado. Também resolve o que ficou pendente:
 * celular deixado pelo link do Bom dia (sem conta) passa para a conta com o mesmo e-mail do Google,
 * e quem já assina o Bom dia com o e-mail da conta ganha os 100 XP do e-mail.
 */
export async function estadoDoTorcedor(usuarioId: string, email: string | null): Promise<EstadoContato> {
  await Promise.all([garantirContatos(), garantirBomDia()]);
  const e = email?.trim().toLowerCase() || null;
  let [c] = await sql(`SELECT * FROM tfc_contatos WHERE usuario_id = $1`, [usuarioId]);
  if (!c && e) {
    [c] = await sql(`UPDATE tfc_contatos SET usuario_id = $1, atualizado_em = now() WHERE email = $2 AND usuario_id IS NULL RETURNING *`, [usuarioId, e]);
  }
  const ativo = Boolean(c && !c.saiu_em && (sim(c.aceite_sms) || sim(c.aceite_whatsapp)));
  const [news] = e ? await sql(`SELECT ativo FROM tfc_newsletter WHERE email = $1`, [e]) : [];
  const bomdia = sim(news?.ativo);
  if (c) await darXp(usuarioId, 'celular_cadastrado', 'v1'); // registro com aceite já existe: a missão conta (uma vez só)
  if (bomdia) await darXp(usuarioId, 'bomdia_email', 'v1');
  return {
    cadastrado: ativo, celular: ativo ? mascarar(String(c!.celular)) : null,
    sms: ativo && sim(c!.aceite_sms), whatsapp: ativo && sim(c!.aceite_whatsapp), bomdia,
    ...(await xpJaGanho(usuarioId)),
  };
}

export type Pedido = { celular?: string; sms?: boolean; whatsapp?: boolean; maior18?: boolean; bomdia?: boolean; origem?: string };
type Resultado = { ok: true; ganho: number; estado?: EstadoContato } | { ok: false; motivo: string };

/** Confere o pedido: celular válido, ao menos um canal ligado e a confirmação de 18 anos. */
function conferir(p: Pedido): { celular: string } | { motivo: string } {
  const celular = normalizarCelular(p.celular ?? '');
  if (!celular) return { motivo: 'Confere o número: celular com DDD, 11 dígitos.' };
  if (!p.sms && !p.whatsapp) return { motivo: 'Liga o SMS, o WhatsApp ou os dois.' };
  if (!p.maior18) return { motivo: 'Os avisos no celular são só para maiores de 18 anos.' };
  return { celular };
}

/** Torcedor logado cadastra ou troca o celular (e, se quiser, liga o Bom dia, Tigre no e-mail da conta). */
export async function cadastrarDoTorcedor(usuarioId: string, email: string | null, p: Pedido): Promise<Resultado> {
  const ok = conferir(p);
  if ('motivo' in ok) return { ok: false, motivo: ok.motivo };
  await garantirContatos();
  const [outro] = await sql(`SELECT usuario_id, email FROM tfc_contatos WHERE celular = $1`, [ok.celular]);
  const meu = outro && (outro.usuario_id === usuarioId || (!outro.usuario_id && email && outro.email === email.toLowerCase()));
  if (outro && !meu) return { ok: false, motivo: 'Esse número já está cadastrado em outra conta.' };
  const origem = String(p.origem ?? 'tigre-fc').slice(0, 40);
  if (outro) {
    await sql(`UPDATE tfc_contatos SET usuario_id = $1, aceite_sms = $3, aceite_whatsapp = $4, maior_18 = true, versao_aceite = $5,
        origem = COALESCE(origem, $6), aceite_em = now(), atualizado_em = now(), saiu_em = NULL WHERE celular = $2`,
      [usuarioId, ok.celular, Boolean(p.sms), Boolean(p.whatsapp), VERSAO_ACEITE, origem]);
  } else {
    // Um registro por conta: trocar de número reescreve o registro (o XP já ganho não se repete).
    await sql(`INSERT INTO tfc_contatos (usuario_id, email, celular, aceite_sms, aceite_whatsapp, maior_18, versao_aceite, origem)
        VALUES ($1, $2, $3, $4, $5, true, $6, $7)
        ON CONFLICT (usuario_id) DO UPDATE SET celular = EXCLUDED.celular, aceite_sms = EXCLUDED.aceite_sms,
          aceite_whatsapp = EXCLUDED.aceite_whatsapp, maior_18 = true, versao_aceite = EXCLUDED.versao_aceite,
          aceite_em = now(), atualizado_em = now(), confirmado_em = NULL, saiu_em = NULL`,
      [usuarioId, email?.toLowerCase() ?? null, ok.celular, Boolean(p.sms), Boolean(p.whatsapp), VERSAO_ACEITE, origem]);
  }
  let ganho = (await darXp(usuarioId, 'celular_cadastrado', 'v1')).ganho;
  if (p.bomdia && email) {
    const r = await inscreverNewsletter(email, 'missao-conectado');
    if (r.ok) ganho += (await darXp(usuarioId, 'bomdia_email', 'v1')).ganho;
  }
  return { ok: true, ganho, estado: await estadoDoTorcedor(usuarioId, email) };
}

/** Desliga os avisos no celular. Os pontos ganhos continuam (sair não tira XP). */
export async function sairDoCelular(usuarioId: string) {
  await garantirContatos();
  await sql(`UPDATE tfc_contatos SET aceite_sms = false, aceite_whatsapp = false, saiu_em = now(), atualizado_em = now() WHERE usuario_id = $1`, [usuarioId]);
}

// ── Link do e-mail do Bom dia, Tigre (para assinante sem conta no Tigre FC) ──
export const tokenCelular = (email: string) =>
  createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc').update(`cel:${email.toLowerCase()}`).digest('base64url').slice(0, 24);

/** Assinante do Bom dia deixa o celular pelo link assinado. Os 100 XP ficam guardados para a conta com o mesmo e-mail. */
export async function cadastrarPeloEmail(email: string, token: string, p: Pedido): Promise<Resultado> {
  const e = email.trim().toLowerCase();
  if (!e || token !== tokenCelular(e)) return { ok: false, motivo: 'Link inválido. Abra de novo pelo seu e-mail do Bom dia, Tigre.' };
  const ok = conferir(p);
  if ('motivo' in ok) return { ok: false, motivo: ok.motivo };
  await garantirContatos();
  const [conta] = await sql(`SELECT id FROM tfc_usuarios WHERE lower(email) = $1 AND NOT banido LIMIT 1`, [e]);
  if (conta?.id) return cadastrarDoTorcedor(String(conta.id), e, { ...p, origem: 'bom-dia-email' });
  const [outro] = await sql(`SELECT email FROM tfc_contatos WHERE celular = $1`, [ok.celular]);
  if (outro && outro.email !== e) return { ok: false, motivo: 'Esse número já está cadastrado com outro e-mail.' };
  await sql(`INSERT INTO tfc_contatos (email, celular, aceite_sms, aceite_whatsapp, maior_18, versao_aceite, origem)
      VALUES ($1, $2, $3, $4, true, $5, 'bom-dia-email')
      ON CONFLICT (email) DO UPDATE SET celular = EXCLUDED.celular, aceite_sms = EXCLUDED.aceite_sms, aceite_whatsapp = EXCLUDED.aceite_whatsapp,
        maior_18 = true, versao_aceite = EXCLUDED.versao_aceite, aceite_em = now(), atualizado_em = now(), confirmado_em = NULL, saiu_em = NULL`,
    [e, ok.celular, Boolean(p.sms), Boolean(p.whatsapp), VERSAO_ACEITE]);
  return { ok: true, ganho: 0 };
}

/** Para o e-mail do Bom dia: este endereço já deixou o celular? (aí o convite não aparece) */
export async function emailsComCelular(emails: string[]): Promise<Set<string>> {
  if (!emails.length) return new Set();
  await garantirContatos();
  const l = await sql(`SELECT c.email AS e1, lower(u.email) AS e2 FROM tfc_contatos c LEFT JOIN tfc_usuarios u ON u.id = c.usuario_id
     WHERE c.saiu_em IS NULL AND (c.email IN (SELECT jsonb_array_elements_text($1::jsonb)) OR lower(u.email) IN (SELECT jsonb_array_elements_text($1::jsonb)))`,
    [JSON.stringify(emails.map((x) => x.toLowerCase()))]);
  const s = new Set<string>();
  for (const x of l) { if (x.e1) s.add(String(x.e1)); if (x.e2) s.add(String(x.e2)); }
  return s;
}

/** Só números (para os agentes e o escritório): nunca devolve contato. */
export async function contagemContatos() {
  await garantirContatos();
  const [l] = await sql(`SELECT count(*) FILTER (WHERE saiu_em IS NULL) AS ativos, count(*) FILTER (WHERE saiu_em IS NULL AND aceite_sms) AS sms,
     count(*) FILTER (WHERE saiu_em IS NULL AND aceite_whatsapp) AS whatsapp, count(*) FILTER (WHERE saiu_em IS NOT NULL) AS sairam FROM tfc_contatos`);
  return { ativos: Number(l?.ativos ?? 0), sms: Number(l?.sms ?? 0), whatsapp: Number(l?.whatsapp ?? 0), sairam: Number(l?.sairam ?? 0) };
}
