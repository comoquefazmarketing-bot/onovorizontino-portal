// Nome oficial do clube (fonte única). Desde 26/11/2026, com a parceria com a FURIA, o Grêmio Novorizontino
// passa a se chamar FURIA Novorizontino a partir da temporada 2027. Textos históricos (título da Série B 2026,
// notícias antigas) continuam com o nome da época; o nome do portal ("O Novorizontino") não muda.
export const CLUBE = 'FURIA Novorizontino';
export const CLUBE_ANTIGO = 'Grêmio Novorizontino';
/** Qualquer grafia do clube (atual, antiga, slug). */
export const ehClube = (nome: string | null | undefined) => /novorizontino/i.test(nome ?? '');
