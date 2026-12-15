// "Quem é o Tigre?" — desafio diário estilo Wordle com o elenco 2027.
// O jogador do dia é sorteado de forma determinística pela data de Brasília; a resposta fica só no servidor.
import { ELENCO_2027, type Atleta2027, type Posicao } from '@/data/tigre-fc-2027';
import { diaSP } from './progresso';

export const MAX_TENTATIVAS = 6;
const INICIO = '2026-11-29'; // desafio #1

export type Estado = 'certo' | 'perto' | 'errado';
export type Comparacao = {
  posicao: { valor: Posicao; estado: Estado };
  numero: { valor: number | null; estado: Estado; seta: 'acima' | 'abaixo' | null };
  contrato: { valor: number; estado: Estado; seta: 'acima' | 'abaixo' | null };
  situacao: { valor: Atleta2027['status']; estado: Estado };
};

const SETOR: Record<Posicao, string> = { GOL: 'def', ZAG: 'def', LAT: 'def', VOL: 'meio', MEI: 'meio', ATA: 'ata' };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Número do desafio de um dia (1 = 29/11/2026). */
export function numeroDoDia(dia = diaSP()) {
  return Math.floor((Date.parse(`${dia}T12:00:00Z`) - Date.parse(`${INICIO}T12:00:00Z`)) / 86400000) + 1;
}

/** Jogador do desafio n. Cada ciclo embaralha o elenco inteiro: ninguém repete antes de todos saírem. */
export function jogadorDoDesafio(n: number): Atleta2027 {
  // Só entra no sorteio quem tem o fim do contrato divulgado (a pista do contrato precisa de um ano).
  const lista = ELENCO_2027.filter((a) => a.contratoAte);
  const ciclo = Math.floor((n - 1) / lista.length);
  const ordem = [...lista].sort((a, b) => hash(`tigre:${ciclo}:${a.id}`) - hash(`tigre:${ciclo}:${b.id}`));
  return ordem[(((n - 1) % lista.length) + lista.length) % lista.length];
}

const ano = (a: Atleta2027) => Number(a.contratoAte.slice(0, 4));

export function comparar(palpite: Atleta2027, alvo: Atleta2027): Comparacao {
  const nP = palpite.numero ?? null, nA = alvo.numero ?? null;
  let numero: Comparacao['numero'];
  if (nP === nA) numero = { valor: nP, estado: 'certo', seta: null };
  else if (nP === null || nA === null) numero = { valor: nP, estado: 'errado', seta: null };
  else numero = { valor: nP, estado: Math.abs(nP - nA) <= 5 ? 'perto' : 'errado', seta: nA > nP ? 'acima' : 'abaixo' };
  const cP = ano(palpite), cA = ano(alvo);
  return {
    posicao: { valor: palpite.posicao, estado: palpite.posicao === alvo.posicao ? 'certo' : SETOR[palpite.posicao] === SETOR[alvo.posicao] ? 'perto' : 'errado' },
    numero,
    contrato: { valor: cP, estado: cP === cA ? 'certo' : 'errado', seta: cP === cA || !cP ? null : cA > cP ? 'acima' : 'abaixo' },
    situacao: { valor: palpite.status, estado: palpite.status === alvo.status ? 'certo' : 'errado' },
  };
}

/** Desfoque da foto conforme as tentativas já usadas (px). */
export const DESFOQUE = [26, 20, 14, 9, 5, 2];

/** Fim do dia em Brasília (próximo desafio). */
export function proximoDesafio() {
  const amanha = new Date(Date.parse(`${diaSP()}T12:00:00Z`) + 86400000).toISOString().slice(0, 10);
  return `${amanha}T00:00:00-03:00`;
}
