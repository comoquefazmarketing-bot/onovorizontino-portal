// Bate-Bola da Torcida: comentários das matérias, com o mesmo login do Tigre FC (Neon).
// Moderação: palavrão e link são barrados na hora; 3 denúncias de torcedores diferentes ocultam o comentário;
// conta banida não comenta e some da lista; excluir a conta apaga os comentários (ON DELETE CASCADE).
import { sql, garantirSchema } from '@/lib/db';
import { nivelDe, rotuloPatente } from './progresso';

export const COMENT_MAX = 1000;
const DENUNCIAS_PARA_OCULTAR = 3;
const PALAVROES = /\b(porra|caralho|puta|merda|fdp|vagabund\w*|arrombad\w*|viad\w*|otari\w*|idiota|corno|desgracad\w*)\b/;
const LINK = /(https?:\/\/|www\.|\b[\w-]+\.(com|net|org|br|io|gg|me|ly)\b)/i;
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const slugValido = (s: string) => /^[a-z0-9][a-z0-9-]{1,160}$/.test(s);

function nomeCurto(nome: string) {
  const p = (nome || 'Torcedor').trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
}

export type ComentarioPublico = {
  id: string; parentId: string | null; autorId: string; nome: string; avatar: string | null;
  patente: string; texto: string; criadoEm: string; meu: boolean;
};

export async function listarComentarios(slug: string, uid: string | null): Promise<ComentarioPublico[]> {
  await garantirSchema();
  const linhas = await sql(
    `SELECT c.id, c.parent_id, c.usuario_id, c.texto, c.criado_em, u.nome, u.apelido, u.avatar_url, u.xp_total, u.fundador
       FROM tfc_comentarios c JOIN tfc_usuarios u ON u.id = c.usuario_id
      WHERE c.slug = $1 AND c.status = 'ok' AND NOT u.banido
      ORDER BY c.criado_em ASC LIMIT 400`, [slug]);
  return linhas.map((l) => ({
    id: l.id!, parentId: l.parent_id, autorId: l.usuario_id!,
    nome: l.apelido || nomeCurto(l.nome ?? 'Torcedor'), avatar: l.avatar_url,
    patente: l.fundador === 't' || (l.fundador as unknown) === true ? 'Fundador' : rotuloPatente(nivelDe(Number(l.xp_total ?? 0)).nivel),
    texto: l.texto!, criadoEm: l.criado_em!, meu: uid === l.usuario_id,
  }));
}

export async function postarComentario(uid: string, slug: string, textoBruto: string, parentId: string | null) {
  await garantirSchema();
  const texto = textoBruto.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, COMENT_MAX);
  if (texto.length < 2) return { ok: false as const, motivo: 'Escreva um pouco mais.' };
  const t = norm(texto);
  if (PALAVROES.test(t)) return { ok: false as const, motivo: 'Aqui a resenha é com respeito. Tira o palavrão e manda de novo.' };
  if (LINK.test(texto)) return { ok: false as const, motivo: 'Links não são permitidos nos comentários.' };
  const [u] = await sql(`SELECT banido FROM tfc_usuarios WHERE id = $1`, [uid]);
  if (!u || u.banido === 't' || u.banido === 'true') return { ok: false as const, motivo: 'Sua conta não pode comentar.' };
  if (parentId) {
    const [p] = await sql(`SELECT slug, parent_id FROM tfc_comentarios WHERE id = $1 AND status = 'ok'`, [parentId]);
    if (!p || p.slug !== slug) return { ok: false as const, motivo: 'Esse comentário não existe mais.' };
    if (p.parent_id) parentId = p.parent_id; // respostas ficam em um nível só
  }
  const [repetido] = await sql(
    `SELECT 1 FROM tfc_comentarios WHERE usuario_id = $1 AND slug = $2 AND texto = $3 AND criado_em > now() - interval '10 minutes'`,
    [uid, slug, texto]);
  if (repetido) return { ok: false as const, motivo: 'Você já mandou esse comentário.' };
  const [novo] = await sql(
    `INSERT INTO tfc_comentarios (slug, usuario_id, parent_id, texto) VALUES ($1, $2, $3, $4) RETURNING id`,
    [slug, uid, parentId, texto]);
  return { ok: true as const, id: novo.id };
}

export async function apagarComentario(uid: string, id: string, admin: boolean) {
  await garantirSchema();
  const r = admin
    ? await sql(`UPDATE tfc_comentarios SET status = 'apagado' WHERE id = $1 RETURNING id`, [id])
    : await sql(`UPDATE tfc_comentarios SET status = 'apagado' WHERE id = $1 AND usuario_id = $2 RETURNING id`, [id, uid]);
  return { ok: r.length > 0 };
}

export async function denunciarComentario(uid: string, id: string) {
  await garantirSchema();
  const [c] = await sql(`SELECT usuario_id FROM tfc_comentarios WHERE id = $1 AND status = 'ok'`, [id]);
  if (!c) return { ok: false, motivo: 'Esse comentário não existe mais.' };
  if (c.usuario_id === uid) return { ok: false, motivo: 'Não dá para denunciar o próprio comentário.' };
  const novo = await sql(
    `INSERT INTO tfc_comentario_denuncias (comentario_id, usuario_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING 1`, [id, uid]);
  if (!novo.length) return { ok: true, jaDenunciado: true };
  const [r] = await sql(
    `UPDATE tfc_comentarios SET denuncias = denuncias + 1,
            status = CASE WHEN denuncias + 1 >= ${DENUNCIAS_PARA_OCULTAR} THEN 'oculto' ELSE status END
      WHERE id = $1 RETURNING status`, [id]);
  return { ok: true, oculto: r?.status === 'oculto' };
}
