// Tigre FC — Temporada 2027 (pré-temporada)
// Dados editoriais mantidos no código enquanto o novo banco não está no ar.
// Para incluir um reforço anunciado: adicione um item em ELENCO_2027 com status 'reforco'.

export type Posicao = 'GOL' | 'ZAG' | 'LAT' | 'VOL' | 'MEI' | 'ATA';

export type StatusAtleta =
  | 'renovado'   // renovação anunciada para 2027
  | 'contrato'   // vínculo já ia até o fim de 2027 ou depois
  | 'reforco';   // contratação anunciada para 2027

export interface Atleta2027 {
  id: string;
  nome: string;
  posicao: Posicao;
  detalhe?: string;          // ex.: "Lateral-direito"
  numero?: number;
  foto?: string;             // caminho em /public
  status: StatusAtleta;
  contratoAte: string;       // AAAA-MM
}

export const ATUALIZADO_EM = '28/11/2026';

export const TECNICO_2027 = {
  nome: 'Enderson Moreira',
  foto: '/tigre-fc/atletas/enderson-moreira.webp',
  contratoAte: '2027-12',
};

const F = '/tigre-fc/atletas';

export const ELENCO_2027: Atleta2027[] = [
  // Goleiros
  { id: 'jordi',         nome: 'Jordi',         posicao: 'GOL', numero: 93, foto: `${F}/jordi.webp`,         status: 'contrato', contratoAte: '2027-12' },
  { id: 'cesar',         nome: 'César',         posicao: 'GOL', numero: 31, foto: `${F}/cesar-augusto.webp`, status: 'contrato', contratoAte: '2027-12' },
  // Laterais
  { id: 'madson',        nome: 'Madson',        posicao: 'LAT', detalhe: 'Lateral-direito',                  status: 'renovado', contratoAte: '2027-12' },
  { id: 'sander',        nome: 'Sander',        posicao: 'LAT', detalhe: 'Lateral-esquerdo', numero: 5, foto: `${F}/sander.webp`, status: 'renovado', contratoAte: '2027-12' },
  // Zagueiros
  { id: 'patrick',       nome: 'Patrick',       posicao: 'ZAG', numero: 4,  foto: `${F}/patrick.webp`,       status: 'contrato', contratoAte: '2027-12' },
  { id: 'eduardo-brock', nome: 'Eduardo Brock', posicao: 'ZAG', numero: 14, foto: `${F}/eduardo-brock.webp`, status: 'contrato', contratoAte: '2027-12' },
  { id: 'dantas',        nome: 'Dantas',        posicao: 'ZAG', numero: 25, foto: `${F}/dantas.webp`,        status: 'contrato', contratoAte: '2028-12' },
  { id: 'kauan-alemao',  nome: 'Kauan Alemão',  posicao: 'ZAG', numero: 21, foto: `${F}/alemao.webp`,        status: 'contrato', contratoAte: '2028-12' },
  // Volantes
  { id: 'luis-oyama',    nome: 'Luís Oyama',    posicao: 'VOL', numero: 6,  foto: `${F}/luis-oyama.webp`,    status: 'renovado', contratoAte: '2027-12' },
  // Meias
  { id: 'juninho',       nome: 'Juninho',       posicao: 'MEI', numero: 50, foto: `${F}/juninho.webp`,       status: 'contrato', contratoAte: '2028-12' },
  { id: 'diego-galo',    nome: 'Diego Galo',    posicao: 'MEI', numero: 19, foto: `${F}/diego-galo.webp`,    status: 'contrato', contratoAte: '2028-12' },
  { id: 'tavinho',       nome: 'Tavinho',       posicao: 'MEI', numero: 15, foto: `${F}/tavinho.webp`,       status: 'contrato', contratoAte: '2028-12' },
  // Atacantes
  { id: 'helio-borges',  nome: 'Hélio Borges',  posicao: 'ATA', numero: 41, foto: `${F}/helio-borges.webp`,  status: 'contrato', contratoAte: '2027-12' },
];

/** Quantos cards "reforço a anunciar" mostrar no elenco (o clube trabalha para fechar o grupo). */
export const VAGAS_ABERTAS = 11;

export const POSICAO_LABEL: Record<Posicao, string> = {
  GOL: 'Goleiro', ZAG: 'Zagueiro', LAT: 'Lateral', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante',
};

export const STATUS_LABEL: Record<StatusAtleta, string> = {
  renovado: 'Renovou para 2027',
  contrato: 'Contrato até o fim de 2027 ou mais',
  reforco:  'Reforço 2027',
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
    { id: 'a1',  posicao: 'ATA', x: 62, y: 16 }, { id: 'a2', posicao: 'ATA', x: 38, y: 16 },
  ],
  '3-5-2': [
    { id: 'gol', posicao: 'GOL', x: 50, y: 96 },
    { id: 'z1',  posicao: 'ZAG', x: 72, y: 74 }, { id: 'z2', posicao: 'ZAG', x: 50, y: 77 },
    { id: 'z3',  posicao: 'ZAG', x: 28, y: 74 },
    { id: 'ld',  posicao: 'LAT', x: 88, y: 48 }, { id: 'le', posicao: 'LAT', x: 12, y: 48 },
    { id: 'v1',  posicao: 'VOL', x: 62, y: 56 }, { id: 'v2', posicao: 'VOL', x: 38, y: 56 },
    { id: 'mc',  posicao: 'MEI', x: 50, y: 36 },
    { id: 'a1',  posicao: 'ATA', x: 62, y: 16 }, { id: 'a2', posicao: 'ATA', x: 38, y: 16 },
  ],
};

/* ── Série A 2027 ───────────────────────────────────────────────────────── */
// Situação em 28/11/2026. Atualize após a última rodada da Série A 2026 e o playoff Fortaleza × Criciúma.
export type SituacaoSerieA = 'subiu' | 'playoff' | 'risco' | 'garantido';

export interface ClubeSerieA { nome: string; uf: string; situacao: SituacaoSerieA }

export const SERIE_A_2027: ClubeSerieA[] = [
  { nome: 'Novorizontino',    uf: 'SP', situacao: 'subiu' },
  { nome: 'Juventude',        uf: 'RS', situacao: 'subiu' },
  { nome: 'Vila Nova',        uf: 'GO', situacao: 'subiu' },
  { nome: 'Fortaleza',        uf: 'CE', situacao: 'playoff' },
  { nome: 'Criciúma',         uf: 'SC', situacao: 'playoff' },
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
  { nome: 'Botafogo',         uf: 'RJ', situacao: 'risco' },
  { nome: 'Corinthians',      uf: 'SP', situacao: 'risco' },
  { nome: 'Grêmio',           uf: 'RS', situacao: 'risco' },
  { nome: 'Mirassol',         uf: 'SP', situacao: 'risco' },
  { nome: 'Internacional',    uf: 'RS', situacao: 'risco' },
];

export const SITUACAO_LABEL: Record<SituacaoSerieA, string> = {
  subiu:     'Subiu',
  playoff:   'Playoff (uma vaga)',
  risco:     'Luta contra a queda',
  garantido: 'Garantido',
};

/** Clubes de origem aceitos no Mercado da Torcida. */
export const CLUBES_ORIGEM = [
  ...SERIE_A_2027.filter((c) => c.nome !== 'Novorizontino').map((c) => c.nome),
  'Clube da Série B', 'Futebol do exterior', 'Sem clube', 'Outro',
];
