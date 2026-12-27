// Assinatura do Ranking da Torcida: resume o que o card de compartilhar desenha (top 8 com XP, a posição e o XP
// de quem compartilha e o total de torcedores). A tela e o card calculam a mesma assinatura: se a do card não bater
// com a da tela, a tela busca o ranking ao vivo e o card é refeito, para os dois mostrarem a mesma posição e XP.
// Também entra no endereço do card, então dado novo = endereço novo (nada de card velho do cache).
// Puro: roda no navegador e no servidor.

type Linha = { id: string; xp: number };
type Meu = { posicao: number | null; xp: number } | null | undefined;

export const QTD_CARD = 8;

export function assinaturaRanking(top: Linha[], meu: Meu, total: number): string {
  const base = [
    String(total || 0),
    top.slice(0, QTD_CARD).map((l) => `${l.id}:${l.xp}`).join(','),
    meu && meu.posicao ? `${meu.posicao}:${meu.xp}` : '-',
  ].join('|');
  // djb2 em 32 bits: curto para ir no endereço
  let h = 5381;
  for (let i = 0; i < base.length; i++) h = ((h << 5) + h + base.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
