// Comandos do chefe (voz ou texto). Movimento: "Redação, vai pro telão", "Rita, vem aqui", "pausa a apuração".
// Pedido: quando a frase diz quem mas não para onde ("Redação, vamos focar na meta"), vira direção no quadro e,
// se pedir algo que o robô do site faz de verdade (varrer notícias, resumo, rodar o Tigre FC, checar o site), ele faz.
import { AGENTES, SETORES, type AcaoRealId } from '@/data/escritorio';
import type { Destino } from '@/lib/escritorio3d';

export type Comando = { ids: string[]; acao: Destino | 'pausa' | 'retomar'; quem: string; onde: string };

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const tem = (t: string, ...ps: string[]) => ps.some((p) => new RegExp(`(^| )${p}`).test(t));

const EQUIPES: { id: string; chaves: string[] }[] = [
  { id: 'redacao', chaves: ['redacao'] },
  { id: 'operacoes', chaves: ['operac', 'tigre fc'] },
  { id: 'conteudo', chaves: ['conteudo', 'audiencia', 'instagram'] },
  { id: 'apuracao', chaves: ['apuracao', 'revisao'] },
  { id: 'diretoria', chaves: ['diretoria', 'gabinete'] },
];

const ONDE: Record<string, string> = { telao: 'para o telão', reuniao: 'para a sala de reunião', chefe: 'para a sua sala', lounge: 'para a descompressão', cafe: 'para a copa', mesa: 'de volta para a mesa', pausa: 'em pausa', retomar: 'de volta ao trabalho' };

function quem(t: string) {
  const ids = new Set<string>(); const nomes: string[] = [];
  for (const a of AGENTES) if (new RegExp(`(^| )${norm(a.nome)}( |$)`).test(t)) { ids.add(a.id); nomes.push(a.nome); }
  for (const e of EQUIPES) if (tem(t, ...e.chaves)) { AGENTES.filter((a) => a.setor === e.id).forEach((a) => ids.add(a.id)); nomes.push(SETORES.find((s) => s.id === e.id)?.nome ?? e.id); }
  if (tem(t, 'supervisor', 'supervisora', 'chefes')) { AGENTES.filter((a) => a.supervisor).forEach((a) => ids.add(a.id)); nomes.push('supervisores'); }
  if (!ids.size && tem(t, 'todo', 'todos', 'geral', 'pessoal', 'galera', 'equipe', 'time', 'turma', 'voces', 'gente')) { AGENTES.forEach((a) => ids.add(a.id)); nomes.push('todo mundo'); }
  return { ids, nomes };
}

export function interpretar(bruto: string): Comando | null {
  const t = norm(bruto);
  if (!t) return null;
  const { ids, nomes } = quem(t);
  if (!ids.size) return null;
  // para onde / o quê
  let acao: Comando['acao'] | null = null;
  if (tem(t, 'telao', 'tela')) acao = 'telao';
  else if (tem(t, 'reuniao', 'reunir', 'reunam')) acao = 'reuniao';
  else if (tem(t, 'minha sala', 'sala do chefe', 'aqui', 'presidencia', 'comigo', 'vem ca', 'venham')) acao = 'chefe';
  else if (tem(t, 'cafe', 'copa', 'cafezinho')) acao = 'cafe';
  else if (tem(t, 'descompress', 'descans', 'videogame', 'video game', 'puff', 'lounge', 'jogar', 'relax')) acao = 'lounge';
  else if (tem(t, 'pausa', 'pausar', 'parem', 'para tudo', 'congela')) acao = 'pausa';
  else if (tem(t, 'continu', 'retom', 'despaus', 'volta ao trabalho', 'voltem ao trabalho', 'trabalhar')) acao = 'retomar';
  else if (tem(t, 'mesa', 'baia', 'volta', 'voltem', 'voltar', 'lugar', 'escritorio', 'trabalh')) acao = 'mesa';
  if (!acao) return null;
  return { ids: [...ids], acao, quem: nomes.join(', '), onde: ONDE[acao] };
}

export type Pedido = { ids: string[]; quem: string; agente: string; texto: string; acaoReal: AcaoRealId | null; foco: boolean };

// Palavras que pedem algo que o robô do site faz de verdade
const ACOES: { id: AcaoRealId; chaves: string[] }[] = [
  { id: 'radar-varrer', chaves: ['varr', 'noticia', 'busca', 'procur'] },
  { id: 'duda-resumo', chaves: ['resumo', 'balanco', 'relatorio'] },
  { id: 'auto-rodar', chaves: ['roda', 'rodar', 'atualiz', 'process'] },
  { id: 'saude-site', chaves: ['saude', 'checa', 'confer', 'verific'] },
];

/** Frase com quem, mas sem para onde: vira direção no quadro (e ação real, se for uma que o robô faz). */
export function interpretarPedido(bruto: string): Pedido | null {
  const t = norm(bruto);
  if (!t) return null;
  const { ids, nomes } = quem(t);
  if (!ids.size) return null;
  const lista = [...ids];
  const acaoReal = ACOES.find((a) => tem(t, ...a.chaves) && AGENTES.some((ag) => ids.has(ag.id) && ag.acao?.id === a.id))?.id ?? null;
  const foco = tem(t, 'meta', 'foco', 'focar', 'concentr');
  const texto = bruto.trim().replace(/\s+/g, ' ').slice(0, 480);
  return { ids: lista, quem: nomes.join(', '), agente: lista.length === 1 ? lista[0] : 'equipe', texto: lista.length === 1 || norm(texto).startsWith(norm(nomes[0])) ? texto : `${nomes.join(', ')}: ${texto}`, acaoReal, foco };
}
