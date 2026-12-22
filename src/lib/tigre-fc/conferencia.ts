// Rafa · Conferência da rodada (contratado em 22/12, aprovado pelo Felipe).
// Antes de os pontos de uma partida serem calculados, confere o que veio da estatística oficial (ESPN):
// jogadores sem reconhecer, gols que não batem com o placar, titulares faltando, jogo sem estatística.
// Se algo grave não bater, segura o fechamento por até 3 h (a Duda costuma aprender o apelido nesse tempo)
// e avisa o responsável no sino. Depois disso o ranking fecha de qualquer jeito, com o aviso do que ficou.
// Só confere e avisa: nunca muda ponto, placar ou scout. Desliga com TIGRE_FC_CONFERENCIA=off.

export type JogadorConferido = { nome: string; minutos: number; titular: boolean; gols: number; reconhecido: boolean };
export type Problema = { nivel: 'grave' | 'atencao'; texto: string };
export type Conferencia = { ok: boolean; graves: number; problemas: Problema[] };

/** Prazo máximo que a conferência segura o fechamento, contado do início do jogo (110 min de jogo + 3 h). */
export const SEGURA_ATE_MIN = 110 + 180;

export const conferenciaLigada = () => (process.env.TIGRE_FC_CONFERENCIA ?? 'on').toLowerCase() !== 'off';

export function conferirRodada(d: { placarNov: number; placarAdv: number; jogadores: JogadorConferido[] }): Conferencia {
  const problemas: Problema[] = [];
  const jogaram = d.jogadores.filter((j) => j.minutos > 0);

  if (!jogaram.length) problemas.push({ nivel: 'grave', texto: 'a estatística oficial ainda não trouxe os minutos dos jogadores' });

  const semNome = jogaram.filter((j) => !j.reconhecido);
  if (semNome.length) problemas.push({ nivel: 'grave', texto: `${semNome.length === 1 ? 'jogador não reconhecido' : `${semNome.length} jogadores não reconhecidos`}: ${semNome.map((j) => j.nome).join(', ')} (quem escalou fica sem os pontos dele)` });

  const golsDosNossos = jogaram.reduce((s, j) => s + j.gols, 0);
  if (golsDosNossos > d.placarNov) problemas.push({ nivel: 'grave', texto: `os gols dos jogadores (${golsDosNossos}) passam do placar do Novorizontino (${d.placarNov})` });
  else if (jogaram.length && golsDosNossos < d.placarNov) problemas.push({ nivel: 'atencao', texto: `${d.placarNov - golsDosNossos} gol sem autor na estatística (pode ser gol contra)` });

  const titulares = jogaram.filter((j) => j.titular).length;
  if (jogaram.length && titulares !== 11) problemas.push({ nivel: 'atencao', texto: `a estatística marca ${titulares} titulares, não 11` });

  const graves = problemas.filter((p) => p.nivel === 'grave').length;
  return { ok: problemas.length === 0, graves, problemas };
}

/** Segura o fechamento? Só com problema grave e dentro do prazo. */
export function deveSegurar(c: Conferencia, inicioIso: string, agora = Date.now()) {
  return conferenciaLigada() && c.graves > 0 && agora < new Date(inicioIso).getTime() + SEGURA_ATE_MIN * 60_000;
}

export function textoConferencia(adversario: string, c: Conferencia, segurou: boolean) {
  const lista = c.problemas.map((p) => `${p.nivel === 'grave' ? '•' : '◦'} ${p.texto}`).join('\n');
  const curto = segurou
    ? `Rafa segurou o fechamento de ${adversario}: ${c.problemas[0].texto}. Confira no admin.`
    : `Rafa: ranking de ${adversario} fechou com ressalva: ${c.problemas[0].texto}.`;
  const completo = `${segurou ? `Rafa segurou o fechamento da rodada contra ${adversario} (tenta de novo em 10 min, por até 3 h).` : `Rafa conferiu a rodada contra ${adversario} e o ranking fechou com ressalvas.`}\n${lista}`;
  return { curto, completo };
}
