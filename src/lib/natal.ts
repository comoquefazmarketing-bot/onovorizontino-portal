// Decoração de Natal (25/12/2026): árvore no escritório e gorro nos agentes e nos perfis do Tigre FC.
// Liga sozinha até o Dia de Reis e some depois, sem precisar de outro deploy.
// Para desligar antes: NEXT_PUBLIC_NATAL=off na Vercel (vale no próximo deploy). Para forçar ligado: NEXT_PUBLIC_NATAL=on.
export const NATAL_FIM = Date.parse('2027-01-07T00:00:00-03:00');

export function natalAtivo(agora: number = Date.now()): boolean {
  const chave = process.env.NEXT_PUBLIC_NATAL;
  if (chave === 'off') return false;
  if (chave === 'on') return true;
  return agora < NATAL_FIM;
}
