// Conversas da equipe no escritório: balões curtos montados só com o que existe de verdade.
// Fontes: o status de cada agente (ao vivo para os robôs do site), as direções abertas do quadro, os números
// do telão (meta da estreia) e as pautas abertas do Radar. As "ideias" são sugestões já discutidas com o Felipe
// para a meta, sempre ditas como ideia: ninguém executa nada por causa de um balão.
import { AGENTES } from '@/data/escritorio';

export type Fala = { id: string; texto: string };
type Ctx = {
  status: Record<string, { texto: string }>;
  direcoes: { agente: string; texto: string; feita: boolean }[];
  telao: { semanaVisitantes: number | null; semanaPaginas: number | null; metaVisitantes: number; metaPaginas: number; diasParaEstreia: number } | null;
  pautas: { titulo: string }[];
  naSala: string[];
};

const IDEIAS = [
  'mostrar as últimas matérias na home, para quem chega ler mais de uma.',
  'convidar para o Tigre FC no fim da leitura, e não na chegada.',
  'ligar cada matéria ao jogo da rodada do Tigre FC.',
  'cobrir a Copinha desde 02/01 para chegar embalado na estreia.',
  'deixar a pré-jogo da estreia contra o Corinthians pronta com antecedência.',
  'levar o ranking do Tigre FC para os grupos da torcida depois de cada rodada.',
];

const sorte = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const curto = (t: string, n = 120) => (t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t);
const nome = (id: string) => AGENTES.find((a) => a.id === id)?.nome ?? id;
const n = (x: number | null | undefined) => (x == null ? '—' : x.toLocaleString('pt-BR'));

/** Uma troca de duas ou três falas. Quem está na sua sala tem prioridade. */
export function proximaConversa(c: Ctx): Fala[] {
  if (c.naSala.length) {
    const v = sorte(c.naSala);
    const outro = c.naSala.find((x) => x !== v);
    const l: Fala[] = [{ id: 'chefe', texto: `Senta aí, ${nome(v)}. Como está o seu trabalho?` }, { id: v, texto: curto(c.status[v]?.texto ?? 'Tudo em dia.') }];
    if (outro) l.push({ id: outro, texto: `Do meu lado: ${curto(c.status[outro]?.texto ?? 'tudo em dia.', 90)}` });
    return l;
  }
  const opcoes: (() => Fala[] | null)[] = [
    // direção aberta no quadro: o supervisor do setor repassa, alguém do time responde com o que está fazendo
    () => {
      const d = sorte(c.direcoes.filter((x) => !x.feita));
      if (!d) return null;
      const alvo = AGENTES.find((a) => a.id === d.agente);
      const sup = alvo ? (AGENTES.find((a) => a.setor === alvo.setor && a.supervisor) ?? alvo) : AGENTES.find((a) => a.id === 'duda')!;
      const time = AGENTES.filter((a) => a.setor === sup.setor && a.id !== sup.id);
      const quem = alvo && alvo.id !== sup.id ? alvo : sorte(time);
      if (!quem) return null;
      return [{ id: sup.id, texto: `${quem.nome}, direção do Felipe no quadro: “${curto(d.texto, 90)}”` }, { id: quem.id, texto: `Entendido. Por aqui: ${curto(c.status[quem.id]?.texto ?? '', 80)}` }];
    },
    // meta da estreia (números do telão) + uma ideia
    () => {
      const t = c.telao; const a = sorte(['canal', 'duda', 'assessor']); const b = sorte(['bomdia', 'fimdesemana', 'x', 'noite', 'automacao']);
      const meta = t ? `Semana: ${n(t.semanaVisitantes)} de ${n(t.metaVisitantes)} visitantes e ${n(t.semanaPaginas)} de ${n(t.metaPaginas)} páginas. Faltam ${t.diasParaEstreia} dias.` : 'Meta da estreia: 750 visitantes e 4.000 páginas na semana de 10/01.';
      return [{ id: a, texto: meta }, { id: b, texto: `Ideia: ${sorte(IDEIAS)}` }];
    },
    // pauta aberta no Radar
    () => {
      const p = sorte(c.pautas); if (!p) return null;
      return [{ id: 'radar', texto: `Pauta aberta no Radar: “${curto(p.titulo, 90)}”` }, { id: 'termometro', texto: 'Ela passa pelo Termômetro antes de qualquer coisa sair.' }];
    },
    // co-criação na mesa: alguém do time traz uma ideia ligada à meta, o supervisor responde com o número real
    () => {
      const a = sorte(AGENTES.filter((x) => !x.supervisor)); const sup = AGENTES.find((x) => x.setor === a.setor && x.supervisor); if (!sup) return null;
      const t = c.telao;
      return [{ id: a.id, texto: `${sup.nome}, ideia para o portal: ${sorte(IDEIAS)}` },
        { id: sup.id, texto: t ? `Faz sentido: estamos em ${n(t.semanaVisitantes)} de ${n(t.metaVisitantes)} visitantes na semana.` : 'Faz sentido para a meta de 750 visitantes na semana da estreia.' }];
    },
    // dois colegas do mesmo setor contando o que estão fazendo
    () => {
      const a = sorte(AGENTES); const b = sorte(AGENTES.filter((x) => x.setor === a.setor && x.id !== a.id)); if (!b) return null;
      return [{ id: a.id, texto: curto(c.status[a.id]?.texto ?? a.statusTexto) }, { id: b.id, texto: curto(c.status[b.id]?.texto ?? b.statusTexto) }];
    },
  ];
  for (let i = 0; i < 6; i++) { const r = sorte(opcoes)(); if (r?.length) return r; }
  return [];
}
