import { CLUBE } from '@/data/clube';
// Tigre FC — Temporada 2027 (pré-temporada)
// Dados editoriais mantidos no código enquanto o novo banco não está no ar.
// Para incluir um reforço anunciado: adicione um item em ELENCO_2027 com status 'reforco'.

export type Posicao = 'GOL' | 'ZAG' | 'LAT' | 'VOL' | 'MEI' | 'ATA';

export type StatusAtleta =
  | 'renovado'   // renovação anunciada para 2027
  | 'contrato'   // vínculo já ia até o fim de 2027 ou depois
  | 'definir'    // elenco campeão da Série B com contrato até o fim de 2026: situação a definir
  | 'reforco'    // contratação anunciada para 2027
  | 'integrado'; // treina com o elenco por decisão do clube, sem contratação anunciada

export interface Atleta2027 {
  id: string;
  nome: string;
  posicao: Posicao;
  detalhe?: string;          // ex.: "Lateral-direito"
  numero?: number;
  foto?: string;             // caminho em /public
  status: StatusAtleta;
  contratoAte: string;       // AAAA-MM; vazio ('') quando o clube não divulgou a duração do vínculo
}

/** Data da última conferência do elenco (saídas e renovações). */
export const ATUALIZADO_EM = '29/12/2026';
/** Data da situação da Série A 2027 em SERIE_A_2027 (lista separada do elenco). */
export const SERIE_A_ATUALIZADO_EM = '03/12/2026';

export const TECNICO_2027 = {
  nome: 'Enderson Moreira',
  foto: '/tigre-fc/atletas/enderson-moreira.webp',
  contratoAte: '2027-12',
};

const F = '/tigre-fc/atletas';

// Elenco conforme a página oficial do clube (gremionovorizontino.com.br/elenco, 28/11/2026), 36 atletas (33 após as saídas de Iván, Renato Palm e Marlon).
// Em 05/12/2026 a diretoria confirmou 10 saídas (Placar): Alvariño, Nicolas Careca, Hélio Borges, Carlinhos,
// Diego Mathias, Maykon Jesus, Carlão, Vinícius Paiva, Titi Ortiz e Jhilmar Lora. Marlon se despediu em 01/12/2026, Iván Alvariño anunciou a saída em 28/11/2026 e Renato Palm, a aposentadoria em 25/11/2026. Sem quem já saiu
// (Dantas → Athletico-PR em jul/26; Mayk → Remo em mar/26). Contratos conforme base do portal (abr/26)
// e anúncios de renovação de nov/26. Atualize o status à medida que o clube anunciar renovações e saídas.
// Conferido em 14/12/2026 com o Placar do Mercado (src/data/mercado-2027.ts): as 12 saídas (10 da Placar + Marlon e Renato Palm)
// estão fora; nenhuma outra saída ou renovação de jogador foi anunciada desde então. Léo Naldi: compra junto ao Vitória
// encaminhada, segundo o ge (sem anúncio oficial). Ronald Barcellos: sem anúncio de saída; o vínculo até nov/2026 vem
// da base do portal (abr/26), confirmar com o clube. Reforços anunciados: Jefferson Maciel (zagueiro, ex-Avaí, 14/12/2026,
// contrato para 2027 e 2028; número ainda não divulgado; foto da divulgação do clube) e Carlos Eduardo (atacante, ex-Mirassol,
// 14/12/2026, pré-contrato; duração do vínculo e número não divulgados; foto da divulgação do clube no Instagram, recorte com fundo transparente).
// Conferido em 17/12/2026 (site oficial do clube, texto da reapresentação de 16/12; X do clube; Itatiaia; Mais Goiás; Placar):
// reforços Lucas Ribeiro (zagueiro, ex-Goiás, oficial 15/12, contrato não divulgado; homônimo do goleiro, por isso o id
// lucas-ribeiro-zagueiro), Marcelo Hermes (lateral-esquerdo, ex-Criciúma, já integra o elenco segundo o clube, contrato
// não divulgado) e Perotti (centroavante, ex-Sport, pré-contrato para 2027 e 2028, X do clube 16/12). Kauan Alemão
// (zagueiro) volta do empréstimo ao Athletico-PR e integra o elenco, segundo o clube. Ronald Barcellos renovou, segundo o
// site do clube (duração não divulgada). Robson saiu do elenco: recusou a renovação e não se reapresentou (Placar, com
// informação de Lucas Rossafa, 15/12; ge citado pela Band); o clube não publicou comunicado. Os reforços sem foto oficial
// de estúdio ficam com o card sem foto até a divulgação do clube.
// Conferido em 18/12/2026: Dedo (Matheus) e Leleti (Leonardo Garcia), da FURIA na Kings League e campeões da Kings World
// Cup Nations com a Seleção, treinam com o elenco na pré-temporada do Paulistão desde 17/12, segundo o site do clube.
// O clube não falou em contrato nem em inscrição em competição oficial; por isso o status 'integrado' e contrato vazio.
// Posições: Dedo é defensor (Bahia Notícias e TV Sim, 17/12; Flashscore), Leleti é atacante (Bahia Notícias 17/12; O Povo, jul/26).
// Fotos de Dedo e Leleti: recorte da foto do treino de 17/12 no site do clube (crédito Ozzair Jr. / FURIA Novorizontino); quem é quem confirmado pelo Felipe.
// Conferido em 19/12/2026: Rômulo saiu do elenco. No site do clube (18/12, planejamento de 2027), o executivo Edgard Montemor
// diz: "a gente perdeu ali o Rômulo que tem contrato com o Palmeiras". Lucas Ribeiro aparece duas vezes porque são dois
// jogadores: o goleiro (camisa 1 em 2026) e o zagueiro ex-Goiás, reforço anunciado em 15/12.
// Fotos (20/12/2026): todas 600×600 com fundo branco. Dedo, Leleti e Carlos Eduardo tinham fundo transparente e
// ganharam fundo branco. Miguel Contiero e Kauan Alemão: card oficial do elenco no site do clube (MIGUEL.jpg e ALEMAO.jpg,
// jun/2026), metade esquerda. Marcelo Hermes: foto da reapresentação de 16/12 (legenda do clube; Juan Rodrigues /
// FURIA Novorizontino), com o fundo removido. Perotti e Lucas Ribeiro (zagueiro): artes "Bem-vindo à FURIA Novorizontino"
// do clube (com o nome de cada um), recortadas e com o fundo removido.
// 21/12/2026: Neto Moura (volante, ex-Mirassol), oficial no Instagram do clube; contrato e número não divulgados; foto:
// arte "Bem-vindo à FURIA Novorizontino" do clube, recortada e com o fundo removido.
// 22/12/2026: Patrick saiu do jogo a pedido do Felipe: acordo verbal com o São Paulo (UOL, 21/12, 1,2 milhão de euros,
// falta o aval da Portuguesa); o clube ainda não anunciou. Eduardo (meia, ex-Mirassol) e Gui Negão seguem fora até anúncio oficial.
// 22/12/2026: Eduardo (meia, ex-Mirassol), oficial no anúncio do clube de 22/12; contrato e número não divulgados; foto:
// card "Bem-vindo à FURIA Novorizontino" do clube, recortado e com o fundo removido. Gui Negão segue fora até anúncio oficial.
// 29/12/2026: Matheus Bianqui renovou em definitivo até dez/2029 (oGol, 28/12; Bem Paraná, 22/12).
// 29/12/2026: Vinícius (meia-atacante, ex-Náutico), oficial no Instagram do clube em 29/12; contrato e número não divulgados;
// posição principal ponta esquerda (Transfermarkt), por isso no setor de atacantes; foto: card "Bem-vindo à FURIA Novorizontino"
// do clube, recortado e com o fundo removido (incluído a pedido do Felipe).
const a = (id: string, nome: string, posicao: Posicao, numero: number | undefined, status: StatusAtleta, contratoAte: string, extra: Partial<Atleta2027> = {}): Atleta2027 =>
  ({ id, nome, posicao, numero, status, contratoAte, ...extra, foto: extra.foto === undefined ? `${F}/${id}.webp` : (extra.foto || undefined) });

export const ELENCO_2027: Atleta2027[] = [
  // Goleiros
  a('jordi', 'Jordi', 'GOL', 93, 'contrato', '2027-12'),
  a('cesar-augusto', 'César', 'GOL', 31, 'contrato', '2027-12'),
  a('joao-scapin', 'João Scapin', 'GOL', 12, 'definir', '2026-12'),
  a('lucas-ribeiro', 'Lucas Ribeiro', 'GOL', 1, 'definir', '2026-12'),
  a('paulo-henrique', 'Paulo Henrique', 'GOL', undefined, 'definir', '2026-12'),
  // Laterais
  a('madson', 'Madson', 'LAT', undefined, 'renovado', '2027-12', { detalhe: 'Lateral-direito' }),
  a('sander', 'Sander', 'LAT', 5, 'renovado', '2027-12', { detalhe: 'Lateral-esquerdo' }),
  a('arthur-barbosa', 'Arthur Barbosa', 'LAT', undefined, 'definir', '2026-12', { detalhe: 'Lateral-direito' }),
  a('marcelo-hermes', 'Marcelo Hermes', 'LAT', undefined, 'reforco', '', { detalhe: 'Lateral-esquerdo · ex-Criciúma' }),
  // Zagueiros
  a('jefferson-maciel', 'Jefferson Maciel', 'ZAG', undefined, 'reforco', '2028-12', { detalhe: 'Zagueiro · ex-Avaí' }),
  a('lucas-ribeiro-zagueiro', 'Lucas Ribeiro', 'ZAG', undefined, 'reforco', '', { detalhe: 'Zagueiro · ex-Goiás' }),
  a('eduardo-brock', 'Eduardo Brock', 'ZAG', 14, 'contrato', '2027-12'),
  a('gabriel-bahia', 'Gabriel Bahia', 'ZAG', 26, 'definir', '2026-12'),
  a('dedo', 'Dedo', 'ZAG', undefined, 'integrado', '', { detalhe: 'Defensor · FURIA na Kings League' }),
  a('kauan-alemao', 'Kauan Alemão', 'ZAG', undefined, 'contrato', '', { detalhe: 'Zagueiro · volta de empréstimo ao Athletico-PR' }),
  // Volantes
  a('luis-oyama', 'Luís Oyama', 'VOL', 6, 'renovado', '2027-12'),
  a('juninho', 'Juninho', 'VOL', 50, 'contrato', '2028-12', { detalhe: 'Volante · gol do título' }),
  a('leo-naldi', 'Léo Naldi', 'VOL', 18, 'renovado', '2029-12', { detalhe: 'Volante · comprado do Vitória' }),
  a('neto-moura', 'Neto Moura', 'VOL', undefined, 'reforco', '', { detalhe: 'Volante · ex-Mirassol' }),
  a('miguel-contiero', 'Miguel Contiero', 'VOL', undefined, 'definir', '2026-12'),
  // Meias
  a('diego-galo', 'Diego Galo', 'MEI', 19, 'contrato', '2028-12'),
  a('tavinho', 'Tavinho', 'MEI', 15, 'contrato', '2028-12', { detalhe: 'Meia-atacante' }),
  a('matheus-bianqui', 'Matheus Bianqui', 'MEI', 17, 'renovado', '2029-12', { detalhe: 'Meia · em definitivo, ex-Coritiba' }),
  a('hector-bianchi', 'Hector', 'MEI', 35, 'definir', '2026-12'),
  a('eduardo', 'Eduardo', 'MEI', undefined, 'reforco', '', { detalhe: 'Meia · ex-Mirassol' }),
  // Atacantes
  a('carlos-eduardo', 'Carlos Eduardo', 'ATA', undefined, 'reforco', '', { detalhe: 'Atacante · ex-Mirassol' }),
  a('perotti', 'Perotti', 'ATA', undefined, 'reforco', '2028-12', { detalhe: 'Centroavante · ex-Sport' }),
  a('vinicius', 'Vinícius', 'ATA', undefined, 'reforco', '', { detalhe: 'Meia-atacante · ex-Náutico' }),
  a('leleti', 'Leleti', 'ATA', undefined, 'integrado', '', { detalhe: 'Atacante · FURIA na Kings League' }),
  a('reidiney', 'Reidiney', 'ATA', undefined, 'definir', '2026-12'),
  a('ronald-barcellos', 'Ronald Barcellos', 'ATA', 7, 'renovado', ''),
  a('jardiel', 'Jardiel', 'ATA', 40, 'definir', '2026-12'),
];

/** Quantos cards "reforço a anunciar" mostrar no elenco (o clube trabalha para fechar o grupo). */
export const VAGAS_ABERTAS = 4;

export const POSICAO_LABEL: Record<Posicao, string> = {
  GOL: 'Goleiro', ZAG: 'Zagueiro', LAT: 'Lateral', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante',
};

/** Título de cada setor no plural ("Laterais", não "Laterals"). */
export const POSICAO_PLURAL: Record<Posicao, string> = {
  GOL: 'Goleiros', ZAG: 'Zagueiros', LAT: 'Laterais', VOL: 'Volantes', MEI: 'Meias', ATA: 'Atacantes',
};

export const STATUS_LABEL: Record<StatusAtleta, string> = {
  renovado: 'Renovou para 2027',
  contrato: 'Contrato até o fim de 2027 ou mais',
  definir:  'Contrato até o fim de 2026 · situação a definir',
  reforco:  'Reforço 2027',
  integrado: 'Integrado ao elenco na pré-temporada',
};

/* ── Formações do Time dos Sonhos ───────────────────────────────────────── */
// Coordenadas em % do campo (x: esquerda→direita, y: ataque no topo → gol embaixo)
export interface Slot { id: string; posicao: Posicao; x: number; y: number }

export const FORMACOES: Record<string, Slot[]> = {
  '4-3-3': [
    { id: 'gol', posicao: 'GOL', x: 50, y: 96 },
    { id: 'ld',  posicao: 'LAT', x: 90, y: 68 }, { id: 'zd', posicao: 'ZAG', x: 66, y: 76 },
    { id: 'ze',  posicao: 'ZAG', x: 34, y: 76 }, { id: 'le', posicao: 'LAT', x: 10, y: 68 },
    { id: 'vol', posicao: 'VOL', x: 50, y: 55 }, { id: 'm1', posicao: 'MEI', x: 72, y: 45 },
    { id: 'm2',  posicao: 'MEI', x: 28, y: 45 },
    { id: 'pd',  posicao: 'ATA', x: 80, y: 20 }, { id: 'ca', posicao: 'ATA', x: 50, y: 13 },
    { id: 'pe',  posicao: 'ATA', x: 20, y: 20 },
  ],
  '4-2-3-1': [
    { id: 'gol', posicao: 'GOL', x: 50, y: 96 },
    { id: 'ld',  posicao: 'LAT', x: 90, y: 68 }, { id: 'zd', posicao: 'ZAG', x: 66, y: 76 },
    { id: 'ze',  posicao: 'ZAG', x: 34, y: 76 }, { id: 'le', posicao: 'LAT', x: 10, y: 68 },
    { id: 'v1',  posicao: 'VOL', x: 64, y: 60 }, { id: 'v2', posicao: 'VOL', x: 36, y: 60 },
    { id: 'md',  posicao: 'MEI', x: 80, y: 35 }, { id: 'mc', posicao: 'MEI', x: 50, y: 33 },
    { id: 'me',  posicao: 'MEI', x: 20, y: 35 }, { id: 'ca', posicao: 'ATA', x: 50, y: 13 },
  ],
  '4-4-2': [
    { id: 'gol', posicao: 'GOL', x: 50, y: 96 },
    { id: 'ld',  posicao: 'LAT', x: 90, y: 68 }, { id: 'zd', posicao: 'ZAG', x: 66, y: 76 },
    { id: 'ze',  posicao: 'ZAG', x: 34, y: 76 }, { id: 'le', posicao: 'LAT', x: 10, y: 68 },
    { id: 'v1',  posicao: 'VOL', x: 62, y: 52 }, { id: 'v2', posicao: 'VOL', x: 38, y: 52 },
    { id: 'md',  posicao: 'MEI', x: 85, y: 40 }, { id: 'me', posicao: 'MEI', x: 15, y: 40 },
    { id: 'a1',  posicao: 'ATA', x: 67, y: 16 }, { id: 'a2', posicao: 'ATA', x: 33, y: 16 },
  ],
  '3-5-2': [
    { id: 'gol', posicao: 'GOL', x: 50, y: 96 },
    { id: 'z1',  posicao: 'ZAG', x: 77, y: 74 }, { id: 'z2', posicao: 'ZAG', x: 50, y: 77 },
    { id: 'z3',  posicao: 'ZAG', x: 23, y: 74 },
    { id: 'ld',  posicao: 'LAT', x: 91, y: 48 }, { id: 'le', posicao: 'LAT', x: 9, y: 48 },
    { id: 'v1',  posicao: 'VOL', x: 64, y: 56 }, { id: 'v2', posicao: 'VOL', x: 36, y: 56 },
    { id: 'mc',  posicao: 'MEI', x: 50, y: 36 },
    { id: 'a1',  posicao: 'ATA', x: 67, y: 16 }, { id: 'a2', posicao: 'ATA', x: 33, y: 16 },
  ],
};

/* ── Série A 2027 ───────────────────────────────────────────────────────── */
// Lista final: Fortaleza venceu o playoff contra o Criciúma (29/11/2026); Botafogo, Internacional, Remo e Chapecoense caíram (fim da Série A 2026, 03/12/2026).
export type SituacaoSerieA = 'subiu' | 'playoff' | 'risco' | 'garantido';

export interface ClubeSerieA { nome: string; uf: string; situacao: SituacaoSerieA }

export const SERIE_A_2027: ClubeSerieA[] = [
  { nome: CLUBE,    uf: 'SP', situacao: 'subiu' },
  { nome: 'Juventude',        uf: 'RS', situacao: 'subiu' },
  { nome: 'Vila Nova',        uf: 'GO', situacao: 'subiu' },
  { nome: 'Fortaleza',        uf: 'CE', situacao: 'subiu' },
  { nome: 'Flamengo',         uf: 'RJ', situacao: 'garantido' },
  { nome: 'Palmeiras',        uf: 'SP', situacao: 'garantido' },
  { nome: 'Cruzeiro',         uf: 'MG', situacao: 'garantido' },
  { nome: 'Fluminense',       uf: 'RJ', situacao: 'garantido' },
  { nome: 'Bahia',            uf: 'BA', situacao: 'garantido' },
  { nome: 'São Paulo',        uf: 'SP', situacao: 'garantido' },
  { nome: 'Red Bull Bragantino', uf: 'SP', situacao: 'garantido' },
  { nome: 'Atlético-MG',      uf: 'MG', situacao: 'garantido' },
  { nome: 'Santos',           uf: 'SP', situacao: 'garantido' },
  { nome: 'Vasco',            uf: 'RJ', situacao: 'garantido' },
  { nome: 'Vitória',          uf: 'BA', situacao: 'garantido' },
  { nome: 'Coritiba',         uf: 'PR', situacao: 'garantido' },
  { nome: 'Athletico-PR',     uf: 'PR', situacao: 'garantido' },
  { nome: 'Corinthians',      uf: 'SP', situacao: 'garantido' },
  { nome: 'Grêmio',           uf: 'RS', situacao: 'garantido' },
  { nome: 'Mirassol',         uf: 'SP', situacao: 'garantido' },
];

export const SITUACAO_LABEL: Record<SituacaoSerieA, string> = {
  subiu:     'Subiu',
  playoff:   'Playoff (uma vaga)',
  risco:     'Luta contra a queda',
  garantido: 'Garantido',
};

/* ── Paulistão 2027 (16 clubes; Juventus e Ferroviária subiram da A2) ──── */
export type TagPaulista = 'grande' | 'interior' | 'subiu' | 'casa';
export interface ClubePaulista { nome: string; cidade: string; tag: TagPaulista }

export const PAULISTAO_2027: ClubePaulista[] = [
  { nome: CLUBE,       cidade: 'Novo Horizonte',        tag: 'casa' },
  { nome: 'Corinthians',         cidade: 'São Paulo',             tag: 'grande' },
  { nome: 'Palmeiras',           cidade: 'São Paulo',             tag: 'grande' },
  { nome: 'Santos',              cidade: 'Santos',                tag: 'grande' },
  { nome: 'São Paulo',           cidade: 'São Paulo',             tag: 'grande' },
  { nome: 'Red Bull Bragantino', cidade: 'Bragança Paulista',     tag: 'interior' },
  { nome: 'Mirassol',            cidade: 'Mirassol',              tag: 'interior' },
  { nome: 'Botafogo-SP',         cidade: 'Ribeirão Preto',        tag: 'interior' },
  { nome: 'Guarani',             cidade: 'Campinas',              tag: 'interior' },
  { nome: 'Noroeste',            cidade: 'Bauru',                 tag: 'interior' },
  { nome: 'Capivariano',         cidade: 'Capivari',              tag: 'interior' },
  { nome: 'Primavera',           cidade: 'Indaiatuba',            tag: 'interior' },
  { nome: 'São Bernardo',        cidade: 'São Bernardo do Campo', tag: 'interior' },
  { nome: 'Portuguesa',          cidade: 'São Paulo',             tag: 'interior' },
  { nome: 'Juventus',            cidade: 'São Paulo',             tag: 'subiu' },
  { nome: 'Ferroviária',         cidade: 'Araraquara',            tag: 'subiu' },
];

/** Jogos do Tigre na 1ª fase do Paulistão 2027: tabela detalhada da FPF de 22/12/2026 (datas, horários e transmissão).
 *  A FPF avisa que datas, horários e locais podem mudar. A partir daqui, a automação corrige sozinha pela fonte do jogo. */
/** transmissao: só quando anunciada oficialmente (FPF, clube ou emissora). Nunca preencher por palpite. */
export interface JogoTabela { rodada: number; data: string; hora?: string; diaSemana: string; adversario: string; mando: 'casa' | 'fora'; local?: string; transmissao?: string }
export const TABELA_PAULISTAO_2027: JogoTabela[] = [
  { rodada: 1, data: '2027-01-09', hora: '16:00', diaSemana: 'sáb', adversario: 'Corinthians',         mando: 'fora', local: 'Neo Química Arena · São Paulo', transmissao: 'TNT e HBO Max' },
  { rodada: 2, data: '2027-01-12', hora: '19:00', diaSemana: 'ter', adversario: 'Capivariano',         mando: 'casa', transmissao: 'HBO Max' },
  { rodada: 3, data: '2027-01-16', hora: '17:00', diaSemana: 'sáb', adversario: 'Red Bull Bragantino', mando: 'casa', transmissao: 'HBO Max' },
  { rodada: 4, data: '2027-01-20', hora: '19:00', diaSemana: 'qua', adversario: 'São Bernardo',        mando: 'fora', transmissao: 'HBO Max' },
  { rodada: 5, data: '2027-01-23', hora: '18:30', diaSemana: 'sáb', adversario: 'Botafogo-SP',         mando: 'fora', transmissao: 'HBO Max' },
  { rodada: 6, data: '2027-01-30', hora: '16:00', diaSemana: 'sáb', adversario: 'Portuguesa',          mando: 'casa', transmissao: 'TNT e HBO Max' },
  { rodada: 7, data: '2027-02-07', hora: '15:00', diaSemana: 'dom', adversario: 'Juventus',            mando: 'fora', transmissao: 'HBO Max' },
  { rodada: 8, data: '2027-02-14', hora: '20:30', diaSemana: 'dom', adversario: 'São Paulo',           mando: 'casa', transmissao: 'TNT e HBO Max' },
];
/** Enquanto a FPF não divulga o horário, a escalação trava neste horário do dia do jogo (antes de qualquer partida). */
export const HORA_TRAVA_PROVISORIA = '11:00';

export const TAG_PAULISTA_LABEL: Record<TagPaulista, string> = {
  casa: 'É nóis', grande: 'Grande da capital', interior: 'Interior', subiu: 'Subiu da A2',
};

/** Clubes de origem aceitos no Mercado da Torcida. */
export const CLUBES_ORIGEM = [
  ...SERIE_A_2027.filter((c) => c.nome !== CLUBE).map((c) => c.nome),
  ...PAULISTAO_2027.filter((c) => !SERIE_A_2027.some((a) => a.nome === c.nome) && c.nome !== 'Red Bull Bragantino').map((c) => c.nome),
  'Clube da Série B', 'Futebol do exterior', 'Sem clube', 'Outro',
];
