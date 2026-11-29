// Cliente mínimo da API da Anthropic (Claude) para a Duda, sem dependências.
// Opcional: sem ANTHROPIC_API_KEY a Duda continua funcionando com respostas prontas (faqLocal).
// Teto diário de chamadas no Redis (IA_LIMITE_DIA, padrão 400) para o custo nunca fugir do controle.
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { diaSP } from './progresso';

// Aceita os nomes mais comuns da variável (e ignora espaços/aspas coladas por engano).
const CHAVE = (process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_KEY || process.env.CLAUDE_KEY || '').trim().replace(/^["']|["']$/g, '');
const MODELO = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
const LIMITE_DIA = Number(process.env.IA_LIMITE_DIA ?? 400) || 400;

export const iaDisponivel = CHAVE.length >= 20;

async function dentroDoTeto(): Promise<boolean> {
  if (!kvDisponivel) return true; // sem Redis não há como contar; as rotas já têm limite por usuário
  try {
    const k = `tfc:ia:dia:${diaSP()}`;
    const [n] = (await kvPipeline([['INCR', k], ['EXPIRE', k, 2 * 86400]])) as [number];
    return Number(n) <= LIMITE_DIA;
  } catch { return true; }
}

/** Pede um JSON ao modelo. Devolve null se a IA não estiver configurada, passar do teto, demorar ou falhar. */
export async function perguntarJson<T>(sistema: string, usuario: string, o: { maxTokens?: number; timeoutMs?: number } = {}): Promise<T | null> {
  if (!iaDisponivel || !(await dentroDoTeto())) return null;
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': CHAVE, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: MODELO, max_tokens: o.maxTokens ?? 700, temperature: 0.2, system: sistema,
        messages: [{ role: 'user', content: usuario }],
      }),
      signal: AbortSignal.timeout(o.timeoutMs ?? 15000),
      cache: 'no-store',
    });
    if (!r.ok) return null;
    const d = (await r.json()) as { content?: { type: string; text?: string }[] };
    const texto = (d.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
    return extrairJson<T>(texto);
  } catch { return null; }
}

/** Pega o primeiro objeto JSON do texto (o modelo às vezes embrulha em ```json). */
export function extrairJson<T>(texto: string): T | null {
  const i = texto.indexOf('{'), f = texto.lastIndexOf('}');
  if (i < 0 || f <= i) return null;
  try { return JSON.parse(texto.slice(i, f + 1)) as T; } catch { return null; }
}
