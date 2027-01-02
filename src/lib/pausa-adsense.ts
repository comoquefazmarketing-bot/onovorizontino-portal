// Pausa das matérias automáticas enquanto o AdSense revisa o portal (pedido do Felipe, 31/12/2026:
// "faça tudo o que for preciso para nos adequarmos no padrão do AdSense").
// Com true: o Termômetro não publica sozinho (o item segue no Radar) e a Redação Quente só faz rascunho, que espera
// o toque do Felipe. Lance a lance e matéria de resultado dos jogos continuam. Para voltar, troque para false.
// Exceção (02/01/2027): a Redação Reserva (src/lib/redacao-reserva.ts) passa por esta pausa quando os redatores param.
export const PAUSA_ADSENSE = true;
