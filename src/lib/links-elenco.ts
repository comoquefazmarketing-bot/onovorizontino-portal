// Linka a 1ª menção de cada jogador do elenco no texto da matéria para a página dele (/elenco/[id]).
// Ajuda o Google a entender as páginas de jogador e leva o leitor a navegar mais. Nunca mexe em links nem em tags.
import { ELENCO_2027 } from '@/data/tigre-fc-2027';

// Nomes que se confundem com outras pessoas (ex.: Patrick de Paula, Juninho de outros clubes) ficam de fora.
const AMBIGUOS = new Set(['patrick', 'juninho', 'hector-bianchi', 'paulo-henrique', 'cesar-augusto']);
const ALVOS = ELENCO_2027.filter((a) => !AMBIGUOS.has(a.id))
  .map((a) => ({ id: a.id, re: new RegExp(`(^|[^\\p{L}\\d])(${a.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![\\p{L}\\d])`, 'u') }));

export function linkarElenco(html: string, limite = 8): string {
  const feitos = new Set<string>();
  let dentroDeLink = 0;
  // Separa tags e texto; só troca texto fora de <a>, <h1>-<h6> e <figcaption>.
  let bloqueio = 0;
  return html.split(/(<[^>]+>)/g).map((parte) => {
    if (parte.startsWith('<')) {
      if (/^<a[\s>]/i.test(parte)) dentroDeLink++;
      else if (/^<\/a>/i.test(parte)) dentroDeLink = Math.max(0, dentroDeLink - 1);
      else if (/^<(h[1-6]|figcaption)[\s>]/i.test(parte)) bloqueio++;
      else if (/^<\/(h[1-6]|figcaption)>/i.test(parte)) bloqueio = Math.max(0, bloqueio - 1);
      return parte;
    }
    if (dentroDeLink || bloqueio || feitos.size >= limite || !parte.trim()) return parte;
    let texto = parte;
    for (const a of ALVOS) {
      if (feitos.has(a.id) || feitos.size >= limite) continue;
      if (a.re.test(texto)) {
        texto = texto.replace(a.re, `$1<a href="/elenco/${a.id}">$2</a>`);
        feitos.add(a.id);
      }
    }
    return texto;
  }).join('');
}
