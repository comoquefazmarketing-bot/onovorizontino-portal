// Relatórios que as tarefas agendadas deixam na mesa do Felipe no escritório (a forma de chegar ainda vai ser ligada).
export const K_RELATORIOS = 'escritorio:relatorios';
export type Relatorio = { id: string; agente: string; titulo: string; resumo: string; em: string; link?: string; precisaVoce?: boolean };

/** Só links do Claude (Docs e artefatos), do Google Docs e do próprio portal. */
export function linkPermitido(u: string) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:' || x.username || x.password || x.port) return false;
    const h = x.hostname.toLowerCase();
    return h === 'claude.ai' || h === 'docs.google.com' || h === 'www.onovorizontino.com.br' || h === 'onovorizontino.com.br';
  } catch { return false; }
}
