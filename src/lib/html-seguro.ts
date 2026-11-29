// Higienização do HTML das matérias antes de injetar na página (defesa contra XSS armazenado:
// matéria vinda do banco ou de agente de IA nunca roda script no navegador do torcedor).
// Allowlist simples e conservadora, sem dependências.

const TAGS_PERIGOSAS = /<\s*(script|style|iframe|object|embed|form|textarea|select|svg|math|template|noscript)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const TAGS_SOLTAS = /<\s*\/?\s*(script|style|iframe|object|embed|link|meta|base|form|input|button|textarea|select|svg|math|template|noscript)\b[^>]*>/gi;
const EVENTOS = /\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const URL_RUIM = /\s+(href|src|xlink:href|formaction|action|poster|srcset)\s*=\s*("|')?\s*(javascript|vbscript|data(?!:image\/(png|jpe?g|webp|gif);))[^"'>\s]*\2?/gi;
const ESTILO_RUIM = /\s+style\s*=\s*("[^"]*(expression|javascript|url\s*\()[^"]*"|'[^']*(expression|javascript|url\s*\()[^']*')/gi;

export function htmlSeguro(html: string | null | undefined): string {
  if (!html) return '';
  let s = String(html);
  for (let i = 0; i < 2; i++) s = s.replace(TAGS_PERIGOSAS, '').replace(TAGS_SOLTAS, '');
  s = s.replace(EVENTOS, '').replace(URL_RUIM, '').replace(ESTILO_RUIM, '');
  // Links externos abrem em aba nova sem dar acesso à janela do portal.
  s = s.replace(/<a\b(?![^>]*\brel=)([^>]*\btarget\s*=\s*["']?_blank[^>]*)>/gi, '<a$1 rel="noopener noreferrer">');
  return s;
}

/** JSON-LD seguro dentro de <script>: impede que um título com "</script>" feche a tag. */
export const jsonLdSeguro = (obj: unknown) =>
  JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
