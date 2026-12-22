/** Resposta tátil curta. O Safari do iPhone não tem vibração: lá a chamada não faz nada. */
export function vibrar(padrao: number | number[] = 30) {
  try { navigator.vibrate?.(padrao); } catch { /* sem suporte */ }
}
