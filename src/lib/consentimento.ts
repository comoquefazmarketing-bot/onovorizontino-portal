// Escolhas de cookies do leitor (LGPD), guardadas no navegador. Uma chave por finalidade:
// medição (GA4, CHAVE_CONSENTIMENTO em analytics.ts) e publicidade (AdSense, CHAVE_PUBLICIDADE em adsense.ts).
// Hook para componentes client: lê a escolha e se atualiza quando o leitor decide (nesta aba ou em outra).
import { useSyncExternalStore } from 'react';

export type EscolhaCookie = 'sim' | 'nao' | null;
const EVENTO = 'on-consentimento';
// Cópia em memória: com o armazenamento bloqueado (aba anônima), a escolha vale ao menos até fechar a página.
const memoria = new Map<string, 'sim' | 'nao'>();

function assinar(aviso: () => void) {
  window.addEventListener(EVENTO, aviso);
  window.addEventListener('storage', aviso);
  return () => { window.removeEventListener(EVENTO, aviso); window.removeEventListener('storage', aviso); };
}

export function lerEscolhaCookie(chave: string): EscolhaCookie {
  const m = memoria.get(chave);
  if (m) return m;
  try { const v = localStorage.getItem(chave); return v === 'sim' || v === 'nao' ? v : null; } catch { return null; }
}

/** undefined = ainda não lido (servidor e primeiro render); depois 'sim', 'nao' ou null (não respondeu). */
export function useEscolhaCookie(chave: string): EscolhaCookie | undefined {
  return useSyncExternalStore(assinar, () => lerEscolhaCookie(chave), () => undefined);
}

export function gravarEscolhasCookie(escolhas: Record<string, 'sim' | 'nao'>) {
  for (const [chave, v] of Object.entries(escolhas)) memoria.set(chave, v);
  try { for (const [chave, v] of Object.entries(escolhas)) localStorage.setItem(chave, v); } catch { /* navegador sem armazenamento */ }
  window.dispatchEvent(new Event(EVENTO));
}
