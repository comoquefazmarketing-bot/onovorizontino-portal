// Páginas de assunto (/assunto/[slug]): juntam todas as matérias de um tema, como as "tags" dos grandes portais.
// Uma matéria entra no assunto se o título, o resumo, as palavras-chave ou a categoria casarem com o padrão.
import { materiasPublicadas, type MateriaEstatica } from '@/data/materias-estaticas';

export type Assunto = { slug: string; nome: string; descricao: string; padrao: RegExp; categoria?: string };

export const ASSUNTOS: Assunto[] = [
  { slug: 'mercado', nome: 'Mercado da bola', descricao: 'Contratações, renovações, negociações, especulações e saídas do FURIA Novorizontino.', padrao: /mercado|contrata|reforç|renova|negocia|acerta|encaminhad|saída|saidas|se despede|deixa o/i, categoria: 'Mercado' },
  { slug: 'paulistao-2027', nome: 'Paulistão 2027', descricao: 'Tudo sobre o FURIA Novorizontino no Campeonato Paulista de 2027: tabela, jogos e preparação.', padrao: /paulist|corinthians|estreia/i },
  { slug: 'serie-a-2027', nome: 'Série A 2027', descricao: 'A primeira Série A da história do Tigre: elenco, planejamento e expectativa.', padrao: /série a|serie a|elite/i },
  { slug: 'serie-b-2026', nome: 'Série B 2026', descricao: 'A campanha do título da Série B de 2026 e o acesso inédito à elite.', padrao: /série b|serie b|acesso|campeão|campea/i },
  { slug: 'furia', nome: 'FURIA', descricao: 'A parceria com a FURIA, o novo nome do clube e as notícias da organização.', padrao: /furia/i, categoria: 'FURIA' },
  { slug: 'camisa-2027', nome: 'Camisa 2027', descricao: 'Os uniformes de 2027 do FURIA Novorizontino: lançamento, detalhes, preços e repercussão.', padrao: /camisa|uniforme|manto|escudo/i },
  { slug: 'patrocinio', nome: 'Patrocínio e finanças', descricao: 'Patrocinadores, naming rights, balanço e as finanças do clube.', padrao: /patrocin|naming|balanço|balanco|financ|trident|mondelez/i },
  { slug: 'pre-temporada', nome: 'Pré-temporada 2027', descricao: 'Reapresentação, exames, treinos e a preparação do FURIA Novorizontino para a temporada de 2027.', padrao: /pré-temporada|pre-temporada|reapresenta|exames|treino/i },
  { slug: 'enderson-moreira', nome: 'Enderson Moreira', descricao: 'O técnico do Tigre: permanência, trabalho e declarações.', padrao: /enderson/i },
  { slug: 'torcida', nome: 'Torcida', descricao: 'A torcida aurinegra: repercussão, opinião, caravanas e o dia a dia de quem vive o Tigre.', padrao: /torcida|torcedor|opinião|opiniao/i, categoria: 'Torcida' },
  { slug: 'base', nome: 'Categorias de base', descricao: 'Sub-14, sub-17, sub-20 e as revelações do Novorizontino.', padrao: /\bbase\b|sub-1\d|sub-20/i, categoria: 'Base' },
  { slug: 'jorjao', nome: 'Estádio Jorjão', descricao: 'O Estádio Dr. Jorge Ismael de Biasi, a casa do Tigre em Novo Horizonte.', padrao: /jorjão|jorjao|ismael de biasi/i },
];

export function assuntoPorSlug(slug: string) {
  return ASSUNTOS.find((a) => a.slug === slug) ?? null;
}

const texto = (m: MateriaEstatica) => `${m.titulo} ${m.resumo_ia} ${(m.palavras_chave ?? []).join(' ')}`;

export function materiasDoAssunto(a: Assunto): MateriaEstatica[] {
  return materiasPublicadas()
    .filter((m) => (a.categoria && m.categoria === a.categoria) || a.padrao.test(texto(m)))
    .sort((x, y) => y.criado_em.localeCompare(x.criado_em));
}

/** Assuntos de uma matéria (para os botões no fim do texto). */
export function assuntosDaMateria(m: { titulo: string; resumo_ia?: string | null; categoria?: string | null; palavras_chave?: string[] }) {
  const t = `${m.titulo} ${m.resumo_ia ?? ''} ${(m.palavras_chave ?? []).join(' ')}`;
  return ASSUNTOS.filter((a) => (a.categoria && m.categoria === a.categoria) || a.padrao.test(t)).slice(0, 5);
}

/** Busca simples nas matérias publicadas (título, resumo, palavras-chave e texto). */
export function buscarMaterias(q: string, limite = 30) {
  const termos = q.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/\s+/).filter((t) => t.length > 1).slice(0, 6);
  if (!termos.length) return [];
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return materiasPublicadas()
    .map((m) => {
      const titulo = norm(m.titulo), resumo = norm(`${m.resumo_ia} ${(m.palavras_chave ?? []).join(' ')}`), corpo = norm(m.conteudo.replace(/<[^>]+>/g, ' '));
      let pontos = 0;
      for (const t of termos) {
        if (!titulo.includes(t) && !resumo.includes(t) && !corpo.includes(t)) return null;
        pontos += (titulo.includes(t) ? 5 : 0) + (resumo.includes(t) ? 2 : 0) + (corpo.includes(t) ? 1 : 0);
      }
      return { m, pontos };
    })
    .filter((x): x is { m: MateriaEstatica; pontos: number } => Boolean(x))
    .sort((a, b) => b.pontos - a.pontos || b.m.criado_em.localeCompare(a.m.criado_em))
    .slice(0, limite).map((x) => x.m);
}
