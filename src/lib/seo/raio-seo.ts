// Raio-SEO da Redação: a IA revisa um rascunho de matéria ANTES de publicar e devolve título e descrição para o
// Google, slug, palavras-chave, links internos (elenco, assuntos e matérias do portal) e alertas das regras
// editoriais. Nada é publicado nem alterado: é só uma sugestão para o editor. Matéria publicada não se mexe.
// Também escreve a leitura do painel de SEO (o que fazer na semana) a partir dos números, sem inventar dado.
import { perguntarJson, iaDisponivel } from '@/lib/tigre-fc/ia';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';
import { ASSUNTOS } from '@/data/assuntos';
import { todasMaterias } from '@/lib/materias-auto';
import { CLUBE } from '@/data/clube';
import type { PainelSeo } from '@/lib/metricas';

const SITE = 'https://www.onovorizontino.com.br';
const limpar = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
export const slugDe = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90).replace(/-+$/, '');

export type Alerta = { nivel: 'erro' | 'atencao' | 'ok'; texto: string };
export type RaioSeo = {
  palavras: number;
  checagens: Alerta[];
  ia: null | {
    titulo_seo: string; descricao_seo: string; slug: string; palavras_chave: string[];
    links_internos: { trecho: string; url: string }[]; perguntas: { pergunta: string; resposta: string }[];
    alertas: string[]; nota: number; resumo: string;
  };
  iaDisponivel: boolean;
};

/** Checagens que não precisam de IA (regras do portal e do Google). */
export function checagensLocais(titulo: string, texto: string): { palavras: number; checagens: Alerta[] } {
  const t = limpar(texto);
  const palavras = t ? t.split(' ').length : 0;
  const c: Alerta[] = [];
  c.push(palavras >= 1500 ? { nivel: 'ok', texto: `${palavras} palavras: matéria robusta.` }
    : palavras >= 800 ? { nivel: 'atencao', texto: `${palavras} palavras. O padrão do portal é matéria robusta; dá para explorar mais ângulos, contexto e análise.` }
      : { nivel: 'erro', texto: `${palavras} palavras: curta para o padrão do portal (robusta, com análise e pontos de vista).` });
  c.push(titulo.length >= 30 && titulo.length <= 70 ? { nivel: 'ok', texto: `Título com ${titulo.length} caracteres.` }
    : { nivel: 'atencao', texto: `Título com ${titulo.length} caracteres. No Google cabem uns 60; o título SEO sugerido resolve.` });
  if (!/novorizontino|tigre/i.test(titulo)) c.push({ nivel: 'atencao', texto: 'O título não cita Novorizontino nem Tigre: é o que a torcida digita no Google.' });
  if (!/(segundo|de acordo com|informou|informa|apurou|disse|afirmou|confirmou|publicou|fonte)/i.test(t)) c.push({ nivel: 'erro', texto: 'Não achei atribuição de fonte ("segundo…", "de acordo com…"). Toda informação e especulação precisa da fonte.' });
  if (!/(foto|imagem|crédito|divulgação|reprodução)\s*[:·]/i.test(t)) c.push({ nivel: 'atencao', texto: 'Não achei crédito de imagem ("Foto: …"). O portal sempre credita imagens.' });
  if (/(sub-1[1-7]|sub 1[1-7]|\b1[0-7] anos\b)/i.test(t)) c.push({ nivel: 'erro', texto: 'O texto fala de atleta de base ou de idade menor de 18 anos: confira que não há nome nem foto de menor de idade.' });
  if (/@|\(\d{2}\)\s?\d{4,5}-?\d{4}/.test(t)) c.push({ nivel: 'erro', texto: 'Há e-mail ou telefone no texto: nunca publicar nomes ou telefones de prints, nem e-mail sem consentimento.' });
  if (!/href=/i.test(texto)) c.push({ nivel: 'atencao', texto: 'Sem links. Links para elenco, assuntos e matérias do portal ajudam o Google e seguram o leitor.' });
  return { palavras, checagens: c };
}

async function alvosInternos() {
  const materias = (await todasMaterias()).slice(0, 40).map((m) => `${m.titulo} → ${SITE}/noticias/${m.slug}`);
  const elenco = ELENCO_2027.map((a) => `${a.nome} → ${SITE}/elenco/${a.id}`);
  const assuntos = ASSUNTOS.map((a) => `${a.nome} → ${SITE}/assunto/${a.slug}`);
  const fixas = [`Tabela do Paulistão → ${SITE}/tabela`, `Mercado do Tigre → ${SITE}/mercado`, `Elenco 2027 → ${SITE}/elenco`, `Página do time → ${SITE}/novorizontino`, `Tigre FC → ${SITE}/tigre-fc`, `Como chegar a Novo Horizonte → ${SITE}/novo-horizonte`];
  return [...fixas, ...assuntos, ...elenco, ...materias];
}

const REGRAS = `Regras editoriais do Portal O Novorizontino (obrigatórias):
- Nunca inventar dado. Use apenas o que está no texto enviado.
- Especulação sempre atribuída à fonte. Negociações e patrocínios em andamento no futuro ("a marca vai ser…").
- Nunca nome ou foto de menor de idade. Nunca nomes ou telefones de prints de WhatsApp. Nenhum e-mail sem consentimento.
- Matérias robustas, com contexto, análise e pontos de vista. Sempre a fonte das imagens e das informações.
- O clube se chama ${CLUBE} (antes Grêmio Novorizontino). O portal é mídia independente, não é o site oficial.
- SEO honesto (regras do Google): nada de palavra-chave repetida à força, título enganoso ou promessa que o texto não cumpre.`;

/** Analisa um rascunho. Sem IA configurada (ou se ela falhar), devolve só as checagens locais. */
export async function raioSeo(titulo: string, texto: string): Promise<RaioSeo> {
  const base = checagensLocais(titulo, texto);
  if (!iaDisponivel) return { ...base, ia: null, iaDisponivel: false };
  const alvos = await alvosInternos();
  const sistema = `Você é o editor de SEO do Portal O Novorizontino (notícias do ${CLUBE}, em português do Brasil).
${REGRAS}
Responda SÓ com um JSON: {"titulo_seo": até 60 caracteres, com o termo que a torcida busca no começo;
"descricao_seo": 130 a 155 caracteres, factual, com o principal da notícia; "slug": minúsculo, sem acento, com hífens, até 8 palavras;
"palavras_chave": 4 a 8 buscas reais que a matéria responde; "links_internos": até 6 itens {"trecho": frase exata do texto onde pôr o link, "url": uma URL da lista abaixo, nunca outra};
"perguntas": até 4 {"pergunta","resposta"} que o PRÓPRIO texto responde (resposta tirada do texto; se não houver, lista vazia);
"alertas": problemas das regras editoriais ou fatos sem fonte no texto, em frases curtas; "nota": 0 a 100 de prontidão para o Google; "resumo": uma frase com o que melhorar primeiro}.`;
  const usuario = `TÍTULO: ${titulo}\n\nTEXTO:\n${limpar(texto).slice(0, 12000)}\n\nURLs permitidas para links internos (nome → url):\n${alvos.join('\n')}`;
  const r = await perguntarJson<NonNullable<RaioSeo['ia']>>(sistema, usuario, { maxTokens: 1400, timeoutMs: 25000 });
  if (!r) return { ...base, ia: null, iaDisponivel: true };
  const permitidas = new Set(alvos.map((a) => a.split(' → ')[1]));
  const textoLimpo = limpar(texto).toLowerCase();
  return {
    ...base,
    iaDisponivel: true,
    ia: {
      titulo_seo: String(r.titulo_seo ?? '').slice(0, 80),
      descricao_seo: String(r.descricao_seo ?? '').slice(0, 170),
      slug: slugDe(String(r.slug || r.titulo_seo || titulo)),
      palavras_chave: (Array.isArray(r.palavras_chave) ? r.palavras_chave : []).map(String).slice(0, 8),
      // Só link para página que existe no portal e trecho que existe no texto (a IA não inventa URL nem frase).
      links_internos: (Array.isArray(r.links_internos) ? r.links_internos : [])
        .filter((l) => l && permitidas.has(String(l.url)) && textoLimpo.includes(String(l.trecho ?? '').toLowerCase().trim()) && String(l.trecho ?? '').trim().length > 2)
        .slice(0, 6).map((l) => ({ trecho: String(l.trecho), url: String(l.url) })),
      perguntas: (Array.isArray(r.perguntas) ? r.perguntas : []).filter((q) => q?.pergunta && q?.resposta).slice(0, 4).map((q) => ({ pergunta: String(q.pergunta), resposta: String(q.resposta) })),
      alertas: (Array.isArray(r.alertas) ? r.alertas : []).map(String).slice(0, 8),
      nota: Math.max(0, Math.min(100, Number(r.nota) || 0)),
      resumo: String(r.resumo ?? '').slice(0, 300),
    },
  };
}

export type Analise = { prioridades: { titulo: string; porque: string; acao: string }[]; leitura: string };

/** Leitura do painel de SEO pela IA: até 5 prioridades da semana, só a partir dos números enviados. */
export async function analisarPainel(d: PainelSeo): Promise<Analise | null> {
  const ultimos = d.porDia.slice(-14);
  const dados = {
    meta_estreia: d.meta, semana: d.semana, fatia_busca_28d_pct: d.fatiaBusca28, origens_28d: d.origens28,
    paginas_que_o_google_traz_28d: d.entradasBusca, paginas_que_as_ias_trazem_28d: d.entradasIa,
    dias: ultimos, materias_14d: d.materias.map((m) => ({ titulo: m.titulo, pv: m.pv, palavras: m.palavras, tem_titulo_e_descricao_seo: m.temSeo, categoria: m.categoria })),
  };
  const sistema = `Você é o analista de audiência do Portal O Novorizontino (mídia independente do ${CLUBE}). Meta: ser o 1º no Google nas buscas sobre o time
e bater a meta da semana da estreia (10 a 16/01/2027: 750 visitantes e 4.000 páginas vistas).
Use SÓ os números enviados; não invente dado nem cite número que não está lá. Seja direto, em português do Brasil.
Recomende apenas táticas aceitas pelo Google (conteúdo útil e original, links internos, matérias novas sobre o que a torcida busca); nunca conteúdo em massa sem valor, texto escondido ou compra de links.
Lembre: matéria publicada não se altera (informação nova vira matéria nova).
Responda SÓ com JSON: {"leitura": 2 frases sobre como o portal está, "prioridades": até 5 itens {"titulo": curto, "porque": baseado nos números, "acao": o que fazer esta semana}}.`;
  return perguntarJson<Analise>(sistema, JSON.stringify(dados), { maxTokens: 1200, timeoutMs: 25000 });
}
