// Relatórios na mesa do Felipe no escritório. O canal principal do Claude grava cada um, pelo conector da Vercel,
// no Edge Config "escritorio-mesa" (chave rel_<agente>, um relatório atual por agente). O site só lê, no servidor,
// com ESCRITORIO_MESA_CONFIG (link de leitura), e mostra só para quem está logado como admin.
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

const limpo = (t: unknown, max: number) => String(t ?? '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** Itens crus do Edge Config "escritorio-mesa". Sem a variável, ou com erro, devolve vazio. */
export async function lerItensMesa(): Promise<Record<string, unknown>> {
  const cfg = process.env.ESCRITORIO_MESA_CONFIG;
  if (!cfg) return {};
  let url: URL;
  try { url = new URL(cfg); } catch { return {}; }
  const token = url.searchParams.get('token'); const id = url.pathname.replace(/^\//, '');
  if (!token || !/^ecfg_[a-z0-9]+$/.test(id)) return {};
  try {
    const r = await fetch(`https://edge-config.vercel.com/${id}/items?version=1`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(4000) });
    if (!r.ok) { console.warn('[mesa] leitura do Edge Config falhou', r.status); return {}; }
    return ((await r.json()) as Record<string, unknown>) ?? {};
  } catch { return {}; }
}

/** Lê os relatórios da mesa. Aceita o agente pelo código ("elenco"), pelo nome ("Cris") ou pela chave (rel_elenco). */
export async function lerRelatoriosMesa(agentes: { id: string; nome: string }[], itensProntos?: Record<string, unknown>): Promise<Relatorio[]> {
  const itens = itensProntos ?? (await lerItensMesa());
  const achar = (t: string) => agentes.find((a) => a.id === t || a.nome.toLowerCase() === t.toLowerCase())?.id;
  const lista: Relatorio[] = [];
  for (const [k, v] of Object.entries(itens)) {
    if (!k.startsWith('rel_') || !v || typeof v !== 'object') continue;
    const o = v as Record<string, unknown>;
    const agente = achar(limpo(o.agente, 40)) ?? achar(k.slice(4));
    const titulo = limpo(o.titulo, 120); const resumo = limpo(o.resumo, 800);
    const em = limpo(o.em, 40);
    if (!agente || titulo.length < 3 || !Number.isFinite(Date.parse(em))) continue;
    const link = limpo(o.link, 400);
    lista.push({ id: k, agente, titulo, resumo, em: new Date(em).toISOString(), link: link && linkPermitido(link) ? link : undefined, precisaVoce: o.precisaVoce === true || o.precisa_voce === true });
  }
  return lista.sort((a, b) => b.em.localeCompare(a.em)).slice(0, 30);
}

/** Ronda (25/12, opção 3 do Felipe): cada rotina do Claude grava ronda_<agente> toda vez que roda, mesmo sem entrega,
 *  para o agente aparecer trabalhando. Não substitui o relatório (rel_): a entrega que espera o ok continua amarela. */
export type Ronda = { agente: string; em: string; resumo: string };
export async function lerRondasMesa(agentes: { id: string; nome: string }[], itensProntos?: Record<string, unknown>): Promise<Map<string, Ronda>> {
  const itens = itensProntos ?? (await lerItensMesa());
  const achar = (t: string) => agentes.find((a) => a.id === t || a.nome.toLowerCase() === t.toLowerCase())?.id;
  const mapa = new Map<string, Ronda>();
  for (const [k, v] of Object.entries(itens)) {
    if (!k.startsWith('ronda_') || !v || typeof v !== 'object') continue;
    const o = v as Record<string, unknown>;
    const agente = achar(k.slice(6)) ?? achar(limpo(o.agente, 40));
    const em = limpo(o.em, 40);
    if (!agente || !Number.isFinite(Date.parse(em))) continue;
    const r: Ronda = { agente, em: new Date(em).toISOString(), resumo: limpo(o.resumo, 200) };
    const atual = mapa.get(agente);
    if (!atual || r.em > atual.em) mapa.set(agente, r);
  }
  return mapa;
}
