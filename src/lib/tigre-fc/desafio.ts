// Desafio do dia e pontos do ranking semanal dos minijogos do Jorjão: regras puras, iguais no jogo e no servidor.
import { diaSP } from './progresso';
import type { ModoMini } from './minijogo';

const FINS = ['gol', 'defesa', 'trave', 'fora', 'barreira'] as const;
/** Um lance da partida. No Goleiro só `f` interessa. */
export type Lance = { f: (typeof FINS)[number]; verde?: boolean; kmh?: number; seca?: boolean; efeito?: boolean };
export const LANCES = 5, MELHORES_DA_SEMANA = 10;
export const PAGINA_MODO: Record<ModoMini, { nome: string; link: string }> = {
  penalti: { nome: 'Pênaltis', link: '/tigre-fc/penaltis' }, falta: { nome: 'Faltas', link: '/tigre-fc/faltas' }, goleiro: { nome: 'Goleiro', link: '/tigre-fc/goleiro' },
};

const certo = (m: ModoMini, l: Lance) => l.f === (m === 'goleiro' ? 'defesa' : 'gol');
export const acertosDe = (m: ModoMini, ls: Lance[]) => ls.filter((l) => certo(m, l)).length;
function seguidosDe(m: ModoMini, ls: Lance[]) { let n = 0, melhor = 0; for (const l of ls) { n = certo(m, l) ? n + 1 : 0; melhor = Math.max(melhor, n); } return melhor; }
/** Cada acerto vale 10; o 2º seguido soma 2, o 3º soma 4, o 4º 6 e o 5º 8. Partida perfeita: 70. */
export function pontosDe(m: ModoMini, ls: Lance[]) { let n = 0, p = 0; for (const l of ls) { n = certo(m, l) ? n + 1 : 0; if (n) p += 10 + (n - 1) * 2; } return p; }

export type Desafio = { modo: ModoMini; texto: string; cumpriu: (ls: Lance[]) => boolean };
const total = (modo: ModoMini, n: number, texto: string): Desafio => ({ modo, texto, cumpriu: (ls) => acertosDe(modo, ls) >= n });
const seguidos = (modo: ModoMini, n: number, texto: string): Desafio => ({ modo, texto, cumpriu: (ls) => seguidosDe(modo, ls) >= n });
const gols = (modo: ModoMini, n: number, texto: string, vale: (l: Lance) => boolean | undefined): Desafio => ({ modo, texto, cumpriu: (ls) => ls.filter((l) => l.f === 'gol' && vale(l)).length >= n });
/** Um por dia, na ordem, igual para toda a torcida; o modo muda todo dia. */
const DESAFIOS: Desafio[] = [
  total('penalti', 3, 'Faça 3 gols numa partida de Pênaltis'),
  total('goleiro', 3, 'Faça 3 defesas numa partida de Goleiro'),
  total('falta', 2, 'Faça 2 gols numa partida de Faltas'),
  gols('penalti', 2, 'Faça 2 gols de pênalti com o anel no verde', (l) => l.verde),
  seguidos('goleiro', 3, 'Faça 3 defesas seguidas na mesma partida'),
  gols('falta', 1, 'Faça um gol de falta com folha seca', (l) => l.seca),
  seguidos('penalti', 2, 'Faça 2 gols de pênalti seguidos'),
  total('goleiro', 4, 'Faça 4 defesas numa partida de Goleiro'),
  gols('falta', 1, 'Faça um gol de falta a 110 km/h ou mais', (l) => (l.kmh ?? 0) >= 110),
  gols('penalti', 1, 'Faça um gol de pênalti a 100 km/h ou mais', (l) => (l.kmh ?? 0) >= 100),
  seguidos('goleiro', 2, 'Faça 2 defesas seguidas na mesma partida'),
  gols('falta', 1, 'Faça um gol de falta com efeito', (l) => l.efeito),
];
export function desafioDoDia(dia = diaSP()): Desafio {
  const n = Math.floor(Date.parse(`${dia}T12:00:00Z`) / 86400000);
  return DESAFIOS[n % DESAFIOS.length];
}

/** Confere a lista de lances que veio do navegador; null se não for uma partida inteira. */
export function lerLances(v: unknown): Lance[] | null {
  if (!Array.isArray(v) || v.length !== LANCES) return null;
  const ls = v.map((x): Lance | null => (x && FINS.includes(x.f)
    ? { f: x.f, verde: x.verde === true, kmh: Math.min(140, Math.max(0, Number(x.kmh) || 0)), seca: x.seca === true, efeito: x.efeito === true } : null));
  return ls.every((l) => l !== null) ? (ls as Lance[]) : null;
}
