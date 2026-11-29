// Regras puras de pontuação da rodada (sem I/O). Fonte: docs/TIGRE-FC-ARQUITETURA-GAME.md §1.
// Quatro eixos: scouts dos atletas (capitão ×2), palpite de placar, herói da rodada e leitura de jogo.
import type { Posicao } from '@/data/tigre-fc-2027';

export const PONTOS = {
  GOL: 8, ASSIST: 5, TITULAR_60MIN: 2, SEM_GOL_SOFRIDO: 5, RESERVA_ENTROU: 3,
  CARTAO_AMARELO: -2, CARTAO_VERMELHO: -5,
  PLACAR_EXATO: 15, RESULTADO_CERTO: 5, HEROI: 10,
  ACERTOU_TITULAR: 1, ACERTOU_FORMACAO: 3, LEITURA_PERFEITA: 15,
} as const;

export type Scout = {
  atletaId: string; titular: boolean; minutos: number;
  gols: number; assist: number; amarelo: number; vermelho: number;
};

export type PartidaResultado = {
  placarNov: number; placarAdv: number;
  formacaoOficial: string | null; titularesOficiais: string[]; // vazio = ainda não informada
};

export type EscalacaoUsuario = {
  formacao: string; atletas: string[]; capitaoId: string; heroiId: string; palpiteNov: number; palpiteAdv: number;
  /** Banco de até 5 reservas: cada um que entrar em campo soma os próprios scouts (inclui +3 por ter entrado). */
  reservas?: string[];
};

export const MAX_RESERVAS = 5;

/** tipo + atleta (ou '') + pontos. Eventos com 0 pontos servem de marcador (participação, conquistas). */
export type EventoPontos = { tipo: string; atletaId: string; pontos: number };

const DEFESA: Posicao[] = ['GOL', 'ZAG', 'LAT'];

export function pontosAtleta(s: Scout | undefined, posicao: Posicao | undefined, golsSofridos: number): number {
  if (!s || s.minutos <= 0) return 0;
  let p = s.gols * PONTOS.GOL + s.assist * PONTOS.ASSIST + s.amarelo * PONTOS.CARTAO_AMARELO + s.vermelho * PONTOS.CARTAO_VERMELHO;
  if (s.titular && s.minutos >= 60) p += PONTOS.TITULAR_60MIN;
  if (!s.titular) p += PONTOS.RESERVA_ENTROU;
  if (posicao && DEFESA.includes(posicao) && golsSofridos === 0 && s.minutos >= 60) p += PONTOS.SEM_GOL_SOFRIDO;
  return p;
}

/** Craque(s) da rodada: maior pontuação de scout entre os atletas do Novorizontino (empate: todos). */
export function craquesDaRodada(scouts: Scout[], posicoes: Record<string, Posicao>, golsSofridos: number): string[] {
  let max = 0; let ids: string[] = [];
  for (const s of scouts) {
    const p = pontosAtleta(s, posicoes[s.atletaId], golsSofridos);
    if (p > max) { max = p; ids = [s.atletaId]; } else if (p === max && p > 0) ids.push(s.atletaId);
  }
  return max > 0 ? ids : [];
}

const sinal = (a: number, b: number) => Math.sign(a - b);

export function calcularEscalacao(
  esc: EscalacaoUsuario, r: PartidaResultado, scouts: Map<string, Scout>, posicoes: Record<string, Posicao>, craques: string[],
): EventoPontos[] {
  const ev: EventoPontos[] = [{ tipo: 'PARTICIPOU', atletaId: '', pontos: 0 }];

  for (const id of esc.atletas) {
    const p = pontosAtleta(scouts.get(id), posicoes[id], r.placarAdv);
    if (p !== 0) ev.push({ tipo: 'ATLETA', atletaId: id, pontos: p });
    if (id === esc.capitaoId) {
      if (p !== 0) ev.push({ tipo: 'CAPITAO', atletaId: id, pontos: p });
      if ((scouts.get(id)?.gols ?? 0) > 0) ev.push({ tipo: 'MARCA_CAPITAO_GOL', atletaId: '', pontos: 0 });
      if (craques.includes(id)) ev.push({ tipo: 'MARCA_CAPITAO_CRAQUE', atletaId: '', pontos: 0 });
    }
  }

  for (const id of esc.reservas ?? []) {
    const s = scouts.get(id);
    if (!s || s.minutos <= 0) continue;
    const p = pontosAtleta(s, posicoes[id], r.placarAdv);
    if (p !== 0) ev.push({ tipo: 'RESERVA', atletaId: id, pontos: p });
  }

  if (esc.palpiteNov === r.placarNov && esc.palpiteAdv === r.placarAdv) ev.push({ tipo: 'PLACAR_EXATO', atletaId: '', pontos: PONTOS.PLACAR_EXATO });
  else if (sinal(esc.palpiteNov, esc.palpiteAdv) === sinal(r.placarNov, r.placarAdv)) ev.push({ tipo: 'RESULTADO_CERTO', atletaId: '', pontos: PONTOS.RESULTADO_CERTO });

  if (craques.includes(esc.heroiId)) ev.push({ tipo: 'HEROI', atletaId: esc.heroiId, pontos: PONTOS.HEROI });

  if (r.titularesOficiais.length === 11) {
    const oficiais = new Set(r.titularesOficiais);
    const acertos = esc.atletas.filter((id) => oficiais.has(id)).length;
    if (acertos) ev.push({ tipo: 'LEITURA_TITULARES', atletaId: '', pontos: acertos * PONTOS.ACERTOU_TITULAR });
    if (r.formacaoOficial && r.formacaoOficial === esc.formacao) ev.push({ tipo: 'LEITURA_FORMACAO', atletaId: '', pontos: PONTOS.ACERTOU_FORMACAO });
    if (acertos === 11) ev.push({ tipo: 'LEITURA_PERFEITA', atletaId: '', pontos: PONTOS.LEITURA_PERFEITA });
  }
  return ev;
}

export const ROTULO_EVENTO: Record<string, string> = {
  ATLETA: 'Scouts dos jogadores', RESERVA: 'Reservas que entraram em campo', CAPITAO: 'Bônus do capitão (×2)', PLACAR_EXATO: 'Placar exato',
  RESULTADO_CERTO: 'Resultado certo', HEROI: 'Herói da rodada', LEITURA_TITULARES: 'Titulares acertados',
  LEITURA_FORMACAO: 'Formação acertada', LEITURA_PERFEITA: 'Leitura perfeita (11/11)',
};

export const COMPETICOES: { id: string; nome: string }[] = [
  { id: 'paulistao-2027', nome: 'Paulistão 2027' },
  { id: 'serie-a-2027', nome: 'Série A 2027' },
  { id: 'copa-do-brasil-2027', nome: 'Copa do Brasil 2027' },
];
export const COMPETICAO_ATUAL = 'paulistao-2027';
export const nomeCompeticao = (id: string) => (id === 'simulacao' ? 'Teste' : COMPETICOES.find((c) => c.id === id)?.nome ?? id);

// ── Conquistas (catálogo; regras aplicadas em rodada.ts) ────────────────────
export const CONQUISTAS: { id: string; icone: string; nome: string; texto: string }[] = [
  { id: 'primeiro_passo', icone: '👟', nome: 'Primeiro passo', texto: 'Fez a primeira escalação.' },
  { id: 'fundador', icone: '🐯', nome: 'Fundador', texto: 'Escalou na estreia do FURIA Novorizontino. Edição única.' },
  { id: 'vidente', icone: '🔮', nome: 'Vidente', texto: 'Cravou um placar.' },
  { id: 'nostradamus', icone: '📜', nome: 'Nostradamus', texto: 'Cravou 3 placares.' },
  { id: 'olho_de_olheiro', icone: '🎯', nome: 'Olho de olheiro', texto: 'Acertou os 11 titulares.' },
  { id: 'capitao_certeiro', icone: '⚽', nome: 'Capitão certeiro', texto: 'O capitão fez gol.' },
  { id: 'faixa_no_braco', icone: '🎖️', nome: 'Faixa no braço', texto: 'O capitão foi o craque da rodada.' },
  { id: 'presenca', icone: '🔥', nome: 'Presença de elenco', texto: 'Escalou em 10 rodadas.' },
  { id: 'cartola', icone: '🏆', nome: 'Cartola da torcida', texto: 'Criou uma liga com 10 ou mais membros.' },
  { id: 'mercado_aberto', icone: '🗳️', nome: 'Mercado aberto', texto: 'Pediu 10 reforços no Mercado da Torcida.' },
  { id: 'faro_de_mercado', icone: '📡', nome: 'Faro de mercado', texto: 'Acertou 5 boatos no Vem ou Não Vem?.' },
  { id: 'duelista', icone: '⚔️', nome: 'Duelista', texto: 'Venceu o primeiro duelo 1×1.' },
  { id: 'carrasco', icone: '🗡️', nome: 'Carrasco', texto: 'Venceu 5 duelos 1×1.' },
];

// ── Divisões (fim de competição, por percentil) ────────────────────────────
export const DIVISOES: { id: string; nome: string; ate: number; cor: string }[] = [
  { id: 'elite', nome: 'Elite Aurinegra', ate: 0.01, cor: '#F5C400' },
  { id: 'diamante', nome: 'Diamante', ate: 0.05, cor: '#67E8F9' },
  { id: 'platina', nome: 'Platina', ate: 0.15, cor: '#A5B4FC' },
  { id: 'ouro', nome: 'Ouro', ate: 0.35, cor: '#EAB308' },
  { id: 'prata', nome: 'Prata', ate: 0.65, cor: '#D4D4D8' },
  { id: 'bronze', nome: 'Bronze', ate: 1, cor: '#D97706' },
];
