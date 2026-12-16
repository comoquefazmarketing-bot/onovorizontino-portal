// Dados das páginas de jogador (/elenco/[id]): matérias que citam o atleta, números do Tigre FC, scouts e notas da torcida.
import { sql, garantirSchema } from '@/lib/db';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';
import { materiasPublicadas } from '@/data/materias-estaticas';
import { MERCADO_2027 } from '@/data/mercado-2027';
import { notaMediaAtleta } from './central-jogo';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const atleta = (id: string) => ELENCO_2027.find((a) => a.id === id) ?? null;

export function materiasDoAtleta(nome: string, limite = 8) {
  const re = new RegExp(`(^|[^a-z0-9])${norm(nome).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`);
  return [...materiasPublicadas()]
    .filter((m) => re.test(norm(`${m.titulo} ${m.resumo_ia ?? ''} ${m.conteudo.replace(/<[^>]+>/g, ' ')}`)))
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em))
    .slice(0, limite);
}

export const mercadoDoAtleta = (nome: string, id?: string) =>
  MERCADO_2027.find((m) => norm(m.nome) === norm(nome) && (!m.atletaId || m.atletaId === id)) ?? null;

export async function numerosDoAtleta(id: string) {
  const vazio = { escalacoes: 0, capitao: 0, jogos: 0, minutos: 0, gols: 0, assist: 0, amarelos: 0, vermelhos: 0, nota: { media: null as number | null, votos: 0, jogos: 0 } };
  try {
    await garantirSchema();
    const [e] = await sql(`SELECT count(*) FILTER (WHERE $1 = ANY(string_to_array(e.atletas, ','))) AS esc, count(*) FILTER (WHERE e.capitao_id = $1) AS cap
      FROM tfc_escalacoes e JOIN tfc_partidas p ON p.id = e.partida_id WHERE NOT p.simulacao`, [id]);
    const [s] = await sql(`SELECT count(*) FILTER (WHERE s.minutos > 0) AS jogos, COALESCE(sum(s.minutos),0) AS min, COALESCE(sum(s.gols),0) AS g, COALESCE(sum(s.assist),0) AS a,
      COALESCE(sum(s.amarelo),0) AS am, COALESCE(sum(s.vermelho),0) AS vm FROM tfc_scouts s JOIN tfc_partidas p ON p.id = s.partida_id WHERE s.atleta_id = $1 AND NOT p.simulacao`, [id]);
    const nota = await notaMediaAtleta(id).catch(() => vazio.nota);
    return { escalacoes: Number(e?.esc ?? 0), capitao: Number(e?.cap ?? 0), jogos: Number(s?.jogos ?? 0), minutos: Number(s?.min ?? 0), gols: Number(s?.g ?? 0), assist: Number(s?.a ?? 0), amarelos: Number(s?.am ?? 0), vermelhos: Number(s?.vm ?? 0), nota };
  } catch { return vazio; }
}
