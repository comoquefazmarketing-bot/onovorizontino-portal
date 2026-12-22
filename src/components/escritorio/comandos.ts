// Comandos do chefe (voz ou texto) para movimentar a equipe no escritório. Só mexe na cena 3D: nenhum agente
// real recebe ordem por aqui. Ex.: "Redação, vai pro telão", "Rita, vem aqui", "pausa a apuração", "todo mundo pra mesa".
import { AGENTES, SETORES } from '@/data/escritorio';
import type { Destino } from '@/lib/escritorio3d';

export type Comando = { ids: string[]; acao: Destino | 'pausa' | 'retomar'; quem: string; onde: string };

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const tem = (t: string, ...ps: string[]) => ps.some((p) => new RegExp(`(^| )${p}`).test(t));

const EQUIPES: { id: string; chaves: string[] }[] = [
  { id: 'redacao', chaves: ['redacao'] },
  { id: 'operacoes', chaves: ['operac', 'tigre fc'] },
  { id: 'conteudo', chaves: ['conteudo', 'audiencia'] },
  { id: 'apuracao', chaves: ['apuracao', 'revisao'] },
  { id: 'diretoria', chaves: ['diretoria', 'gabinete'] },
];

const ONDE: Record<string, string> = { telao: 'para o telão', reuniao: 'para a sala de reunião', chefe: 'para a sua sala', lounge: 'para a descompressão', cafe: 'para a copa', mesa: 'de volta para a mesa', pausa: 'em pausa', retomar: 'de volta ao trabalho' };

export function interpretar(bruto: string): Comando | null {
  const t = norm(bruto);
  if (!t) return null;
  // quem
  const ids = new Set<string>(); const nomes: string[] = [];
  for (const a of AGENTES) if (new RegExp(`(^| )${norm(a.nome)}( |$)`).test(t)) { ids.add(a.id); nomes.push(a.nome); }
  for (const e of EQUIPES) if (tem(t, ...e.chaves)) { AGENTES.filter((a) => a.setor === e.id).forEach((a) => ids.add(a.id)); nomes.push(SETORES.find((s) => s.id === e.id)?.nome ?? e.id); }
  if (tem(t, 'supervisor', 'supervisora', 'chefes')) { AGENTES.filter((a) => a.supervisor).forEach((a) => ids.add(a.id)); nomes.push('supervisores'); }
  if (!ids.size && tem(t, 'todo', 'todos', 'geral', 'pessoal', 'galera', 'equipe', 'time', 'turma', 'voces', 'gente')) { AGENTES.forEach((a) => ids.add(a.id)); nomes.push('todo mundo'); }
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
