// Sentinela da Duda: registra o que o navegador dos torcedores relata (layout que vaza da tela no celular,
// erro de script, imagem que não carrega) e confere a saúde do site e das dependências externas.
// A Duda transforma isso em alertas no painel, que fecham sozinhos quando o problema para de aparecer.
import { createHash } from 'node:crypto';
import { sql, garantirSchema } from '@/lib/db';
import { kv, kvDisponivel } from '@/lib/kv';
import { authConfigurado } from './sessao';
import type { Alerta } from './duda';
import { erroDoPortal } from './sentinela-ruido';

export const TIPOS_SENTINELA = ['layout', 'erro', 'imagem'] as const;
export type TipoSentinela = typeof TIPOS_SENTINELA[number];

const limpar = (s: unknown, max: number) => String(s ?? '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export async function registrarRelato(tipo: TipoSentinela, paginaBruta: string, detalheBruto: string, largura: number | null) {
  const pagina = limpar(paginaBruta, 120).split(/[?#]/)[0] || '/';
  if (!pagina.startsWith('/')) return;
  const detalhe = limpar(detalheBruto, 220);
  if (!detalhe) return;
  if (tipo === 'erro' && !erroDoPortal(detalhe)) return; // erro de script que não é do portal (app, extensão, navegador)
  const chave = createHash('sha1').update(`${tipo}|${tipo === 'imagem' ? '' : pagina}|${detalhe}`).digest('hex').slice(0, 20);
  await garantirSchema();
  await sql(
    `INSERT INTO tfc_sentinela (chave, tipo, pagina, detalhe, largura) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (chave) DO UPDATE SET contagem = tfc_sentinela.contagem + 1, ultimo_em = now(),
       largura = COALESCE(EXCLUDED.largura, tfc_sentinela.largura), pagina = EXCLUDED.pagina`,
    [chave, tipo, pagina, detalhe, largura]);
}

/** Alertas a partir do que os navegadores relataram nas últimas 24h. */
export async function alertasDosRelatos(): Promise<Alerta[]> {
  await garantirSchema();
  const l = await sql(
    `SELECT chave, tipo, pagina, detalhe, largura, contagem FROM tfc_sentinela
      WHERE ultimo_em > now() - interval '24 hours' ORDER BY contagem DESC LIMIT 25`);
  const out: Alerta[] = [];
  for (const r of l) {
    const n = Number(r.contagem ?? 1);
    if (r.tipo === 'layout') {
      out.push({ chave: `layout:${r.chave}`, nivel: 'atencao',
        texto: `Layout vazando da tela no celular em ${r.pagina}${r.largura ? ` (tela de ${r.largura}px)` : ''}: ${r.detalhe}. Visto ${n}× nas últimas 24h.`,
        acao: 'Peça para corrigir citando esta página. O alerta fecha sozinho 24h depois da correção.' });
    } else if (r.tipo === 'erro' && n >= 2 && erroDoPortal(String(r.detalhe ?? ''))) {
      out.push({ chave: `erro-js:${r.chave}`, nivel: n >= 10 ? 'critico' : 'atencao',
        texto: `Erro de script em ${r.pagina}: ${r.detalhe}. Aconteceu ${n}× nas últimas 24h.`,
        acao: 'Pode estar quebrando um botão ou uma tela. Peça para investigar citando a página.' });
    } else if (r.tipo === 'imagem' && n >= 3) {
      out.push({ chave: `imagem:${r.chave}`, nivel: 'atencao',
        texto: `Imagens não carregam: ${r.detalhe} (${n} falhas nas últimas 24h, última em ${r.pagina}).`,
        acao: 'O servidor dessas imagens pode estar fora do ar. Peça para trocar a origem das imagens.' });
    }
  }
  return out;
}

async function sondar(url: string, init: RequestInit = {}, ms = 6000): Promise<{ ok: boolean; status: number; erro?: string }> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { ...init, signal: ctl.signal, cache: 'no-store', redirect: 'manual' });
    return { ok: r.status < 500, status: r.status };
  } catch (e) {
    return { ok: false, status: 0, erro: (e as Error)?.name === 'AbortError' ? 'sem resposta em 6 s' : 'não encontrado ou recusou a conexão' };
  } finally { clearTimeout(t); }
}

const PAGINAS = ['/', '/noticias', '/mercado', '/tabela', '/elenco', '/apoie', '/tigre-fc', '/tigre-fc/entrar', '/api/tigre-fc/rodada'];

/** Confere páginas principais, login e dependências externas. Guarda o resultado 10 min no Redis. */
export async function saudeDoSite(): Promise<Alerta[]> {
  const K = 'tfc:sentinela:saude';
  if (kvDisponivel) {
    try { const c = await kv(['GET', K]); if (typeof c === 'string') return JSON.parse(c) as Alerta[]; } catch { /* recalcula */ }
  }
  const out: Alerta[] = [];
  if (!authConfigurado) out.push({ chave: 'login-google', nivel: 'critico', texto: 'Login com Google desligado: ninguém consegue entrar no Tigre FC nem comentar.', acao: 'Confira AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET e AUTH_SECRET na Vercel.' });

  const base = (process.env.AUTH_URL_PRINCIPAL ?? 'https://www.onovorizontino.com.br').replace(/\/$/, '');
  const res = await Promise.all(PAGINAS.map((p) => sondar(base + p)));
  res.forEach((r, i) => {
    if (!r.ok) out.push({ chave: `pagina:${PAGINAS[i]}`, nivel: 'critico', texto: `A página ${PAGINAS[i]} está fora do ar (${r.status ? `erro ${r.status}` : r.erro}).`, acao: 'Veja o último deploy na Vercel. Se o erro começou depois de uma mudança, dá para voltar a versão anterior.' });
  });

  const supa = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (supa) {
    const r = await sondar(`${supa.replace(/\/$/, '')}/rest/v1/`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '' } });
    if (!r.ok) out.push({ chave: 'supabase-fora', nivel: 'atencao', texto: `O Supabase antigo não responde (${r.status ? `erro ${r.status}` : r.erro}). A lista de notícias da home e as matérias antigas, que vêm de lá, não carregam.`, acao: 'Reative o projeto no painel do Supabase ou peça para passar as matérias para o banco do Tigre FC.' });
  }
  if (kvDisponivel) { try { await kv(['SET', K, JSON.stringify(out), 'EX', 600]); } catch { /* sem cache */ } }
  return out;
}

/** Apaga relatos com mais de 30 dias (chamado na faxina diária). */
export const limparRelatos = () => sql(`DELETE FROM tfc_sentinela WHERE ultimo_em < now() - interval '30 days'`);
