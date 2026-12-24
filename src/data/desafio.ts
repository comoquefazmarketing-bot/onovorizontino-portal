// Desafio das 7 pistas (/desafio): cada resposta está numa matéria do portal que já saiu.
// Toda resposta foi conferida no texto da matéria indicada em 23/12/2026. Ao trocar uma pista, conferir de novo.
// Sem prêmio e sem login: o progresso fica só no aparelho do torcedor.
export type Pista = { id: string; tema: string; pergunta: string; opcoes: [string, string, string]; certa: 0 | 1 | 2; slug: string; materia: string; explica: string };

export const CHAVE_DESAFIO = 'on_desafio_7pistas_v1';

export const PISTAS: Pista[] = [
  { id: 'jorjao', tema: 'Paulistão 2027', pergunta: 'Quem é o adversário do primeiro jogo do Tigre no Jorjão em 2027?',
    opcoes: ['Red Bull Bragantino', 'Capivariano', 'Portuguesa'], certa: 1,
    slug: 'estreia-furia-novorizontino-paulistao-2027-sabado-9-janeiro-16h-datas-novas', materia: 'As datas novas do Paulistão',
    explica: 'É o Capivariano, na terça, 12 de janeiro, às 19h.' },
  { id: 'neto-moura', tema: 'Reforço', pergunta: 'Neto Moura é o recordista de jogos do Mirassol. Quantas vezes ele vestiu aquela camisa, segundo o ge?',
    opcoes: ['126', '200', '412'], certa: 1,
    slug: 'neto-moura-oficial-furia-novorizontino-volante-recordista-mirassol', materia: 'Neto Moura é do Tigre',
    explica: 'Foram 200 pelo Mirassol. Os 126 são os jogos de Série A, e os 412, os da carreira inteira.' },
  { id: 'eduardo', tema: 'Reforço', pergunta: 'Eduardo é o maior artilheiro estrangeiro da história de qual clube?',
    opcoes: ['Al-Hilal', 'Porto', 'Nice'], certa: 0,
    slug: 'eduardo-oficial-furia-novorizontino-meia-campeao-libertadores-artilheiro-mirassol', materia: 'Tem campeão no Tigre: Eduardo',
    explica: 'Do Al-Hilal, da Arábia Saudita, onde jogou entre 2015 e 2020 e foi capitão.' },
  { id: 'garra', tema: 'Torcida', pergunta: 'Em que ano nasceu a Garra do Tigre, a organizada mais velha que o clube atual?',
    opcoes: ['1985', '1994', '2010'], certa: 0,
    slug: 'torcida-organizada-novorizontino-guia-garra-do-tigre-furia', materia: 'O guia das torcidas do Tigre',
    explica: 'Em 1985, segundo a própria torcida. O clube atual só foi fundado em 2010.' },
  { id: 'fregues', tema: 'Série A 2027', pergunta: 'Qual destes grandes nunca venceu o clube atual em Novo Horizonte?',
    opcoes: ['Palmeiras', 'Corinthians', 'Santos'], certa: 2,
    slug: 'retrospecto-furia-novorizontino-19-adversarios-serie-a-2027-confrontos', materia: 'O retrospecto contra os 19 adversários',
    explica: 'O Santos: em sete jogos em Novo Horizonte, foram cinco vitórias do Tigre e dois empates.' },
  { id: 'titulo', tema: 'Série B 2026', pergunta: 'Quem saiu do banco e fez o gol do título da Série B, contra o Criciúma?',
    opcoes: ['Matheus Bianqui', 'Juninho', 'Luís Oyama'], certa: 1,
    slug: 'retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', materia: 'Retrospectiva 2026, mês a mês',
    explica: 'Juninho, no 1 a 0 de 14 de novembro. Bianqui e Oyama fizeram os gols do acesso, contra o Fortaleza.' },
  { id: 'itaquera', tema: 'Estreia', pergunta: 'Quantos quilômetros, mais ou menos, separam Novo Horizonte da capital, palco da estreia?',
    opcoes: ['310 km', '410 km', '510 km'], certa: 1,
    slug: 'estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar', materia: 'Como ir a Itaquera na estreia',
    explica: 'Cerca de 410 km. O guia mostra o caminho de carro, de ônibus e de metrô.' },
];

/** Resposta de cada pista: acertou de primeira ou precisou de mais chutes. */
export type Progresso = Record<string, { erros: number[]; ok: boolean }>;

export function lerProgresso(): Progresso {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE_DESAFIO) ?? '{}') as unknown;
    if (!p || typeof p !== 'object') return {};
    return Object.fromEntries(Object.entries(p as Progresso).filter(([id, v]) => PISTAS.some((x) => x.id === id) && v && Array.isArray(v.erros)));
  } catch { return {}; }
}
export function salvarProgresso(p: Progresso) { try { localStorage.setItem(CHAVE_DESAFIO, JSON.stringify(p)); } catch { /* aba anônima: segue sem salvar */ } }
export const resolvidas = (p: Progresso) => PISTAS.filter((x) => p[x.id]?.ok).length;
export const dePrimeira = (p: Progresso) => PISTAS.filter((x) => p[x.id]?.ok && !p[x.id].erros.length).length;
