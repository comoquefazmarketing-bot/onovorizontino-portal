// As marcas do setor de Marketing & Patrocínios. O painel é um só (SetorMarketing.tsx); aqui fica o que muda de uma para a outra.
// Cada marca lê a própria tabela: os números nunca se misturam.
import type { Metricas } from '@/lib/sponsor';
import type { MetricasGr } from '@/lib/gr-imports';

export type MarcaId = 'bonani' | 'gr';
type Soma = { impressoes: number; segundos: number; cliques: number };
export type Numeros = Soma & { desde: string | null; horas: { impressoes: number; cliques: number }[]; locais: (Soma & { nome: string; semLink?: boolean })[]; contatos: { nome: string; emoji: string; n: number }[]; materias: { pagina: string; impressoes: number; cliques: number }[] };
export type Marca = {
  nome: string; curto: string; portal: string; url: (dias: number) => string; ler: (d: unknown) => Numeros;
  /** Só onde há botão: texto do CTR sem a placa que não tem link. */
  ondeHaBotao?: string; notaPdf: string;
  ativo: string; valor: string; botao: string;
  pdf: { fundo: string; cor: string; texto: string; logo: string };
};

export const MARCAS: Record<MarcaId, Marca> = {
  bonani: {
    nome: 'Bonani Pizzas & Esfihas', curto: 'Bonani', portal: 'Portal O Novorizontino e Tigre FC',
    url: (dias) => `/api/sponsor-metrics?sponsor=bonani&days=${dias}`,
    ler: (d) => { const m = d as Metricas; return { ...m, materias: [],
      locais: [{ nome: 'Home', ...m.locais.home }, { nome: 'Escalação', ...m.locais.escalar }, { nome: 'Estádio 3D', semLink: true, ...m.locais.arena_3d }],
      contatos: [{ nome: 'cliques no WhatsApp', emoji: '💬', n: m.whatsapp }, { nome: 'cliques no cardápio', emoji: '📋', n: m.cardapio }, { nome: 'toques no telefone', emoji: '📞', n: m.telefone }] }; },
    ondeHaBotao: 'Home e Escalação', notaPdf: 'No Estádio 3D, a placa aparece ao redor do gramado e não tem link. ',
    ativo: 'bg-yellow-400', valor: 'text-yellow-300', botao: 'text-yellow-300',
    pdf: { fundo: '#0a0a0a', cor: '#f5c400', texto: '#141414', logo: '/img/logo-o-novorizontino-transparente.png' },
  },
  gr: {
    nome: 'GR Imports', curto: 'GR Imports', portal: 'Portal O Novorizontino',
    url: (dias) => `/api/gr-imports/metricas?days=${dias}`,
    ler: (d) => { const m = d as MetricasGr, t = m.porTipo; return { ...m,
      locais: [{ nome: 'Home', ...m.locais.home }, { nome: 'Matérias', ...m.locais.materia_travessia },
        // Card que saiu do ar em 29/12/2026: só aparece se o período tiver número dele, para a soma fechar
        ...(m.locais.materia_card.impressoes || m.locais.materia_card.cliques ? [{ nome: 'Card antigo das matérias', ...m.locais.materia_card }] : [])],
      contatos: [{ nome: 'cliques no WhatsApp', emoji: '💬', n: t.clique_whatsapp }, { nome: 'cliques no site', emoji: '🛵', n: t.clique_catalogo },
        { nome: 'orçamento, oficina e rota', emoji: '📍', n: t.clique_orcamento + t.clique_assistencia + t.clique_rota }] }; },
    notaPdf: '',
    ativo: 'bg-violet-300', valor: 'text-violet-300', botao: 'text-violet-300',
    pdf: { fundo: '#120b1f', cor: '#8b5cf6', texto: '#ffffff', logo: '/img/patrocinadores/gr-imports-horizontal.webp' },
  },
};
