// Link para matéria agendada (ainda fora do ar) vira texto comum até ela sair.
// Sem isso, o Google e os leitores encontram o link antes da hora e recebem 404 ("Não encontrado" no Search Console).
// O texto da matéria não muda: só o <a> some enquanto o destino não está publicado e volta sozinho depois.
import { MATERIAS_ESTATICAS, estaPublicada } from '@/data/materias-estaticas';

const LINK_NOTICIA = /<a\b[^>]*\bhref\s*=\s*["'](?:https?:\/\/(?:www\.)?onovorizontino\.com\.br)?\/noticias\/([a-z0-9-]+)\/?(?:[?#][^"']*)?["'][^>]*>([\s\S]*?)<\/a\s*>/gi;

export function desligarLinksAgendados(html: string, agora = Date.now()): string {
  if (!html || !html.includes('/noticias/')) return html;
  const agendadas = new Set(MATERIAS_ESTATICAS.filter((m) => !estaPublicada(m, agora)).map((m) => m.slug));
  if (!agendadas.size) return html;
  return html.replace(LINK_NOTICIA, (inteiro, slug: string, texto: string) => (agendadas.has(slug) ? texto : inteiro));
}
