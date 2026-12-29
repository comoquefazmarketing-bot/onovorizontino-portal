// O que a matéria sugere ao leitor para ele continuar no portal:
// - a PRÓXIMA matéria (card com contagem no fim do texto, estilo "a seguir" do YouTube);
// - duas matérias para o "Leia também" no meio do texto;
// - o JOGADOR do elenco de quem a matéria fala (botão "Escale ele no Tigre FC").
// Tudo é calculado na hora, a partir das matérias publicadas: não mexe no texto de nenhuma matéria.
import { materiasPublicadas, type MateriaEstatica } from '@/data/materias-estaticas';
import { assuntosDaMateria } from '@/data/assuntos';
import { ELENCO_2027, type Atleta2027 } from '@/data/tigre-fc-2027';

export type Sugestao = { slug: string; titulo: string; categoria: string; capa: string | null };

type Base = { slug: string; titulo: string; categoria?: string | null; resumo_ia?: string | null; palavras_chave?: string[]; conteudo?: string | null };

// Nomes que se confundem (outros jogadores com o mesmo nome, dois Lucas Ribeiro no elenco) ficam de fora do botão.
const AMBIGUOS = new Set(['patrick', 'juninho', 'hector-bianchi', 'paulo-henrique', 'cesar-augusto', 'lucas-ribeiro', 'lucas-ribeiro-zagueiro', 'eduardo']);
const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Nome mais longo primeiro: "Carlos Eduardo" é testado antes de nomes que caberiam dentro dele.
const ALVOS = ELENCO_2027.filter((a) => !AMBIGUOS.has(a.id))
  .sort((a, b) => b.nome.length - a.nome.length)
  .map((a) => ({ a, re: new RegExp(`(^|[^\\p{L}\\d])${escapar(a.nome)}(?![\\p{L}\\d])`, 'giu') }));

const semTags = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');

/** Jogadores do elenco citados num texto, com o número de menções. */
function citados(texto: string) {
  let resto = texto;
  const mapa = new Map<string, { a: Atleta2027; n: number }>();
  for (const { a, re } of ALVOS) {
    const n = (resto.match(re) ?? []).length;
    if (n) { mapa.set(a.id, { a, n }); resto = resto.replace(re, '$1 '); }
  }
  return mapa;
}

/**
 * Jogador principal da matéria: citado no título ou nas palavras-chave, ou
 * citado pelo menos 3 vezes no texto e mais que qualquer outro. Sem um claro, não há botão.
 */
export function jogadorDaMateria(m: Base): Atleta2027 | null {
  const topo = citados(`${m.titulo} ${(m.palavras_chave ?? []).join(' ')}`);
  const corpo = citados(semTags(m.conteudo ?? ''));
  const noTopo = [...topo.values()].sort((x, y) => (corpo.get(y.a.id)?.n ?? 0) - (corpo.get(x.a.id)?.n ?? 0));
  if (noTopo.length) return noTopo[0].a;
  const ordem = [...corpo.values()].sort((x, y) => y.n - x.n);
  if (ordem[0] && ordem[0].n >= 3 && (!ordem[1] || ordem[0].n > ordem[1].n)) return ordem[0].a;
  return null;
}

const DIA = 86_400_000;

/** Nota de parentesco entre duas matérias: mesmo assunto, mesma categoria, mesmo jogador, e um pouco de novidade. */
function parentesco(atual: { assuntos: Set<string>; categoria: string | null; jogadores: Set<string> }, c: MateriaEstatica, agora: number) {
  let nota = 0;
  for (const a of assuntosDaMateria(c)) if (atual.assuntos.has(a.slug)) nota += 3;
  if (atual.categoria && c.categoria === atual.categoria) nota += 2;
  for (const id of citados(`${c.titulo} ${(c.palavras_chave ?? []).join(' ')}`).keys()) if (atual.jogadores.has(id)) nota += 4;
  const dias = Math.max(0, (agora - new Date(c.criado_em).getTime()) / DIA);
  nota += Math.max(0, 3 - dias / 5); // até 3 pontos para as mais novas (zera em ~15 dias)
  return nota;
}

const paraSugestao = (m: MateriaEstatica): Sugestao => ({ slug: m.slug, titulo: m.titulo, categoria: m.categoria, capa: m.imagem_capa ?? null });

/** Próxima matéria + duas do "Leia também", sem repetir e sem a própria matéria. */
export function sugestoesDaMateria(m: Base, agora = Date.now()): { proxima: Sugestao | null; leiaTambem: Sugestao[] } {
  const atual = {
    assuntos: new Set(assuntosDaMateria({ titulo: m.titulo, resumo_ia: m.resumo_ia, categoria: m.categoria, palavras_chave: m.palavras_chave }).map((a) => a.slug)),
    categoria: m.categoria ?? null,
    jogadores: new Set(citados(`${m.titulo} ${(m.palavras_chave ?? []).join(' ')}`).keys()),
  };
  const ordem = materiasPublicadas()
    .filter((c) => c.slug !== m.slug && new Date(c.criado_em).getTime() <= agora)
    .map((c) => ({ c, nota: parentesco(atual, c, agora) }))
    .sort((x, y) => y.nota - x.nota || y.c.criado_em.localeCompare(x.c.criado_em))
    .map((x) => x.c);
  // Títulos iguais (a mesma notícia em duas versões) não aparecem lado a lado.
  const vistos = new Set<string>([m.titulo.trim().toLowerCase()]);
  const unicas = ordem.filter((c) => { const t = c.titulo.trim().toLowerCase(); if (vistos.has(t)) return false; vistos.add(t); return true; });
  return { proxima: unicas[0] ? paraSugestao(unicas[0]) : null, leiaTambem: unicas.slice(1, 3).map(paraSugestao) };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** HTML do bloco "Leia também" que entra no meio do texto (fora do estilo "prose" da matéria; cores no style para o estilo de link da matéria não pintar os títulos). */
function blocoLeiaTambem(itens: Sugestao[]) {
  const linhas = itens.map((s) => `
    <a href="/noticias/${encodeURIComponent(s.slug)}" data-leia-tambem="${esc(s.slug)}" class="group flex items-center gap-3 py-3 first:pt-0 last:pb-0" style="color:#fff;text-decoration:none">
      <span class="relative block h-16 w-24 shrink-0 overflow-hidden rounded-md bg-zinc-800">${s.capa ? `<img src="${esc(s.capa)}" alt="" loading="lazy" decoding="async" class="h-full w-full object-cover" style="margin:0" />` : ''}</span>
      <span class="min-w-0 flex-1">
        <span style="color:#F5C400" class="lt-cat block text-[9px] font-black uppercase tracking-[0.25em]">${esc(s.categoria || 'Tigre')}</span>
        <span style="color:#fff" class="lt-titulo mt-0.5 block text-[15px] font-black uppercase italic leading-[1.1] tracking-tight line-clamp-3">${esc(s.titulo)}</span>
      </span>
      <span aria-hidden="true" style="color:#F5C400" class="lt-cat shrink-0 text-lg font-black transition-transform group-hover:translate-x-1">›</span>
    </a>`).join('<span class="block h-px bg-white/10"></span>');
  return `<aside class="not-prose leia-tambem-meio my-8 border-l-4 border-[#F5C400] bg-zinc-900/70 px-4 py-4" aria-label="Leia também">
    <p class="mb-3 text-[10px] font-black uppercase tracking-[0.35em] text-zinc-400">Leia também</p>${linhas}
  </aside>`;
}

const CAIXAS = new Set(['div', 'blockquote', 'ul', 'ol', 'figure', 'table', 'section', 'aside', 'details', 'dl']);

/**
 * Põe o "Leia também" depois do 3º parágrafo do texto (só parágrafos do primeiro nível, nunca dentro de quadro,
 * citação ou lista). Matéria com menos de 5 parágrafos fica sem o bloco, para ele não cair perto do fim.
 */
export function inserirLeiaTambem(html: string, itens: Sugestao[], depoisDe = 3): string {
  if (!itens.length || !html) return html;
  const re = /<(\/?)([a-z][a-z0-9]*)\b[^>]*?(\/?)>/gi;
  let nivel = 0, paragrafos = 0, corte = -1, total = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    const fecha = t[1] === '/', tag = t[2].toLowerCase();
    if (CAIXAS.has(tag) && !t[3]) nivel = Math.max(0, nivel + (fecha ? -1 : 1));
    else if (tag === 'p' && fecha && nivel === 0) {
      total++;
      if (++paragrafos === depoisDe) corte = re.lastIndex;
    }
  }
  if (corte < 0 || total < depoisDe + 2) return html;
  return html.slice(0, corte) + blocoLeiaTambem(itens) + html.slice(corte);
}

/** Divide a matéria no parágrafo do meio (fora de caixas) para o card da GR Imports. Matéria curta: tudo antes, nada depois. */
export function dividirNoMeio(html: string, minimo = 6): [string, string] {
  if (!html) return [html, ''];
  const re = /<(\/?)([a-z][a-z0-9]*)\b[^>]*?(\/?)>/gi;
  const fins: number[] = [];
  let nivel = 0;
  for (let t = re.exec(html); t; t = re.exec(html)) {
    const fecha = t[1] === '/', tag = t[2].toLowerCase();
    if (CAIXAS.has(tag) && !t[3]) nivel = Math.max(0, nivel + (fecha ? -1 : 1));
    else if (tag === 'p' && fecha && nivel === 0) fins.push(re.lastIndex);
  }
  if (fins.length < minimo) return [html, ''];
  // Depois do "Leia também" (3º parágrafo) e nunca antes do 4º
  const corte = fins[Math.max(3, Math.floor(fins.length / 2) - 1)];
  return [html.slice(0, corte), html.slice(corte)];
}
