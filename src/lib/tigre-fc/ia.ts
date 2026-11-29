// Cliente mínimo de IA para a Duda, sem dependências. Dois provedores:
// • Gemini (Google AI Studio, tem faixa grátis): GEMINI_API_KEY (ou GOOGLE_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY).
//   Modelo: GEMINI_MODEL, padrão gemini-3.5-flash-lite (com reservas, até o apelido gemini-flash-latest, se o Google aposentar o modelo).
// • Claude (Anthropic, pago): ANTHROPIC_API_KEY. Usado só se não houver chave do Gemini.
// Opcional: sem chave a Duda continua funcionando com respostas prontas (faqLocal).
// Teto diário de chamadas no Redis (IA_LIMITE_DIA, padrão 400). Limite estourado, erro ou demora → resposta pronta.
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { diaSP } from './progresso';

const limpa = (v: string | undefined) => (v ?? '').trim().replace(/^["']|["']$/g, '');
const GEMINI = limpa(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_KEY
  || process.env.GOOGLE_GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY);
const CLAUDE = limpa(process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_KEY || process.env.CLAUDE_KEY);
const MODELOS_GEMINI = [...new Set([limpa(process.env.GEMINI_MODEL), 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-flash-latest'].filter(Boolean))];
const MODELO_CLAUDE = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
const LIMITE_DIA = Number(process.env.IA_LIMITE_DIA ?? 400) || 400;

export const provedorIa: 'gemini' | 'claude' | null = GEMINI.length >= 20 ? 'gemini' : CLAUDE.length >= 20 ? 'claude' : null;
export const iaDisponivel = provedorIa !== null;

async function dentroDoTeto(): Promise<boolean> {
  if (!kvDisponivel) return true; // sem Redis não há como contar; as rotas já têm limite por usuário
  try {
    const k = `tfc:ia:dia:${diaSP()}`;
    const [n] = (await kvPipeline([['INCR', k], ['EXPIRE', k, 2 * 86400]])) as [number];
    return Number(n) <= LIMITE_DIA;
  } catch { return true; }
}

async function textoGemini(sistema: string, usuario: string, maxTokens: number, timeoutMs: number): Promise<string | null> {
  for (const modelo of MODELOS_GEMINI) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistema }] },
        contents: [{ role: 'user', parts: [{ text: usuario }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: Math.max(maxTokens, 1024), responseMimeType: 'application/json' },
      }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    });
    if (r.status === 404) continue; // modelo aposentado: tenta o próximo da lista
    if (!r.ok) return null;          // 429 (limite grátis), 403 etc.: cai na resposta pronta
    const d = (await r.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
    return (d.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? '').join('');
  }
  return null;
}

async function textoClaude(sistema: string, usuario: string, maxTokens: number, timeoutMs: number): Promise<string | null> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': CLAUDE, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODELO_CLAUDE, max_tokens: maxTokens, temperature: 0.2, system: sistema, messages: [{ role: 'user', content: usuario }] }),
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  if (!r.ok) return null;
  const d = (await r.json()) as { content?: { type: string; text?: string }[] };
  return (d.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
}

/** Pede um JSON ao modelo. Devolve null se a IA não estiver configurada, passar do teto, demorar ou falhar. */
export async function perguntarJson<T>(sistema: string, usuario: string, o: { maxTokens?: number; timeoutMs?: number } = {}): Promise<T | null> {
  if (!provedorIa || !(await dentroDoTeto())) return null;
  const max = o.maxTokens ?? 700, tempo = o.timeoutMs ?? 15000;
  try {
    const texto = provedorIa === 'gemini' ? await textoGemini(sistema, usuario, max, tempo) : await textoClaude(sistema, usuario, max, tempo);
    return texto ? extrairJson<T>(texto) : null;
  } catch { return null; }
}

/** Pega o primeiro objeto JSON do texto (o modelo às vezes embrulha em ```json). */
export function extrairJson<T>(texto: string): T | null {
  const i = texto.indexOf('{'), f = texto.lastIndexOf('}');
  if (i < 0 || f <= i) return null;
  try { return JSON.parse(texto.slice(i, f + 1)) as T; } catch { return null; }
}
