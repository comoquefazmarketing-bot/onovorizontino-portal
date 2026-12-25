// Guardião: decide se uma ação da rede pode acontecer. Regras puras, sem banco, para dar para testar e explicar.
// O nível vem do TIPO da ação, nunca de quem pede: um agente não consegue se dar mais autonomia.
export type Nivel = 'N0' | 'N1' | 'N2' | 'N3' | 'N4';
export type Prioridade = 'P0' | 'P1' | 'P2' | 'P3';
export type Decisao = 'permitida' | 'adiada' | 'aguarda_aprovacao' | 'vetada';

export const PRIORIDADES = ['P0', 'P1', 'P2', 'P3'] as const;
export const NIVEL_DA_ACAO: Record<string, Nivel> = {
  'ler': 'N0',
  'rascunho.salvar': 'N1',
  'avisar.felipe': 'N2',
  'materia.publicar': 'N3', 'social.postar': 'N3', 'mensagem.terceiro': 'N3', 'codigo.merge': 'N3',
  'conteudo.apagar': 'N4', 'config.alterar': 'N4', 'gasto.fazer': 'N4', 'usuario.alterar': 'N4', 'regra.alterar': 'N4',
};
/** Ação desconhecida é tratada como a mais perigosa. */
export const nivelDaAcao = (tipo: string): Nivel => (Object.hasOwn(NIVEL_DA_ACAO, tipo) ? NIVEL_DA_ACAO[tipo] : 'N4');

export const LIMITES = { avisosHora: 12, avisosDia: 60, avisosDiaP0: 100, silencioInicio: 23, silencioFim: 7 };
export const emSilencio = (hora: number) => hora >= LIMITES.silencioInicio || hora < LIMITES.silencioFim;

export function decidir(p: { tipo: string; prioridade: Prioridade; pausaGeral: boolean; hora: number; avisosHora: number; avisosDia: number }): { nivel: Nivel; decisao: Decisao; motivo: string } {
  const nivel = nivelDaAcao(p.tipo);
  const r = (decisao: Decisao, motivo: string) => ({ nivel, decisao, motivo });
  if (nivel === 'N0' || nivel === 'N1') return r('permitida', 'só leitura ou rascunho interno');
  if (nivel === 'N3' || nivel === 'N4') {
    if (p.pausaGeral) return r('vetada', 'rede pausada');
    return r('aguarda_aprovacao', nivel === 'N4' ? 'exige aprovação e confirmação dupla' : 'exige aprovação do Felipe');
  }
  // N2: fala só com o Felipe. Emergência passa pela pausa e pelo silêncio, mas ainda tem teto.
  if (p.prioridade === 'P0') return p.avisosDia >= LIMITES.avisosDiaP0 ? r('vetada', 'teto diário de emergência') : r('permitida', 'emergência');
  if (p.pausaGeral) return r('adiada', 'rede pausada');
  if (emSilencio(p.hora)) return r('adiada', 'horário de silêncio (23h às 7h)');
  if (p.avisosHora >= LIMITES.avisosHora) return r('adiada', 'teto de avisos por hora');
  if (p.avisosDia >= LIMITES.avisosDia) return r('adiada', 'teto de avisos por dia');
  return r('permitida', 'dentro dos limites');
}
