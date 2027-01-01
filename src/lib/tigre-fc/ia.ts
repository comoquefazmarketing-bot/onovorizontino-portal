// Cliente mínimo de IA para a Duda, sem dependências. Dois provedores:
// • Gemini (Google AI Studio, tem faixa grátis): GEMINI_API_KEY (ou GOOGLE_API_KEY / GOOGLE_GENERATIVE_AI_API_KEY).
//   Modelo: GEMINI_MODEL, padrão gemini-flash-latest, com reserva gemini-3.1-flash-lite (cota, 5xx ou modelo aposentado).
// • Claude (Anthropic, pago): ANTHROPIC_API_KEY. Segundo cérebro: assume quando o Gemini falha e vice-versa (erro de cota/saldo).
// • Reserva: AI Gateway da Vercel (US$5/mês grátis por time, sem cartão). Entra quando o Gemini/Claude falha
//   (ex.: 429 da faixa grátis do Google). Na Vercel autentica sozinho (token OIDC); fora dela, AI_GATEWAY_API_KEY.
//   Modelo: AI_GATEWAY_MODEL (padrão google/gemini-2.5-flash-lite, que a cota grátis aceita). Desligar: IA_GATEWAY=off.
// Opcional: sem chave a Duda continua funcionando com respostas prontas (faqLocal).
// Teto diário de chamadas no Redis (IA_LIMITE_DIA, padrão 400). Limite estourado, erro ou demora → resposta pronta.
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { diaSP } from './progresso';

const limpa = (v: string | undefined) => (v ?? '').trim().replace(/^["']|["']$/g, '');
const GEMINI = limpa(process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GOOGLE_API_KEY || process.env.GEMINI_KEY
  || process.env.GOOGLE_GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY);
const CLAUDE = limpa(process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY || process.env.ANTHROPIC_KEY || process.env.CLAUDE_KEY);
const MODELOS_GEMINI = [...new Set([limpa(process.env.GEMINI_MODEL), 'gemini-flash-latest', 'gemini-3.1-flash-lite'].filter(Boolean))];
const MODELO_CLAUDE = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';
const LIMITE_DIA = Number(process.env.IA_LIMITE_DIA ?? 400) || 400;
const GATEWAY_KEY = limpa(process.env.AI_GATEWAY_API_KEY);
const MODELO_GATEWAY = limpa(process.env.AI_GATEWAY_MODEL) || 'google/gemini-2.5-flash-lite';
const GATEWAY = process.env.IA_GATEWAY !== 'off' && (GATEWAY_KEY.length >= 20 || process.env.VERCEL === '1');

export const provedorIa: 'gemini' | 'claude' | 'gateway' | null =
  GEMINI.length >= 20 ? 'gemini' : CLAUDE.length >= 20 ? 'claude' : GATEWAY ? 'gateway' : null;
export const iaDisponivel = provedorIa !== null;

async function dentroDoTeto(): Promise<boolean> {
  if (!kvDisponivel) return true; // sem Redis não há como contar; as rotas já têm limite por usuário
  try {
    const k = `tfc:ia:dia:${diaSP()}`;
    const [n] = (await kvPipeline([['INCR', k], ['EXPIRE', k, 2 * 86400]])) as [number];
    return Number(n) <= LIMITE_DIA;
  } catch { return true; }
}

async function textoGemini(sistema: string, usuario: string, maxTokens: number, timeoutMs: number, temperatura: number, preferido?: string, exclusivo?: boolean): Promise<string | null> {
  for (const modelo of exclusivo && preferido ? [preferido] : preferido ? [...new Set([preferido, ...MODELOS_GEMINI])] : MODELOS_GEMINI) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistema }] },
        contents: [{ role: 'user', parts: [{ text: usuario }] }],
        generationConfig: { temperature: temperatura, maxOutputTokens: Math.max(maxTokens, 1024), responseMimeType: 'application/json' },
      }),
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    });
    if (r.status === 404 || r.status === 429 || r.status >= 500) { console.warn(`[ia] gemini ${modelo} ${r.status}`); continue; } // aposentado, cota ou fora do ar: tenta o próximo da lista
    if (!r.ok) { console.warn(`[ia] gemini ${r.status}`); return null; } // 429 (limite grátis), 403 etc.: cai na resposta pronta
    const d = (await r.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
    return (d.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? '').join('');
  }
  return null;
}

async function textoClaude(sistema: string, usuario: string, maxTokens: number, timeoutMs: number, temperatura: number): Promise<string | null> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': CLAUDE, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: MODELO_CLAUDE, max_tokens: maxTokens, temperature: temperatura, system: sistema, messages: [{ role: 'user', content: usuario }] }),
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  if (!r.ok) return null;
  const d = (await r.json()) as { content?: { type: string; text?: string }[] };
  return (d.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('');
}

// Token do AI Gateway: chave própria, ou o token OIDC que a Vercel põe em cada requisição (o mesmo que o pacote @vercel/oidc lê).
function tokenGateway(): string {
  if (GATEWAY_KEY) return GATEWAY_KEY;
  try {
    const ctx = (globalThis as unknown as Record<symbol, { get?: () => { headers?: Record<string, string> } } | undefined>)[Symbol.for('@vercel/request-context')]?.get?.();
    const h = ctx?.headers?.['x-vercel-oidc-token'];
    if (h) return h;
  } catch { /* fora da Vercel */ }
  return limpa(process.env.VERCEL_OIDC_TOKEN);
}

async function textoGateway(sistema: string, usuario: string, maxTokens: number, timeoutMs: number, temperatura: number): Promise<string | null> {
  const token = tokenGateway();
  if (!token) return null;
  const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({
      model: MODELO_GATEWAY, max_tokens: Math.max(maxTokens, 1024), temperature: temperatura,
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: sistema }, { role: 'user', content: usuario }],
    }),
    signal: AbortSignal.timeout(timeoutMs),
    cache: 'no-store',
  });
  if (!r.ok) { console.warn(`[ia] gateway ${r.status}`); return null; } // 402/429: crédito grátis do mês acabou ou limite → resposta pronta
  const d = (await r.json()) as { choices?: { message?: { content?: string } }[] };
  return d.choices?.[0]?.message?.content ?? null;
}

/** Pede um JSON ao modelo. Devolve null se a IA não estiver configurada, passar do teto, demorar ou falhar. */
export async function perguntarJson<T>(sistema: string, usuario: string, o: { maxTokens?: number; timeoutMs?: number; temperatura?: number; /** Modelo do Gemini a tentar primeiro. */ modelo?: string; /** Só o Gemini nesse modelo, sem modelo reserva nem gateway. */ exclusivo?: boolean } = {}): Promise<T | null> {
  if (!provedorIa || !(await dentroDoTeto())) return null;
  const max = o.maxTokens ?? 700, tempo = o.timeoutMs ?? 15000, temp = o.temperatura ?? 0.2;
  let texto: string | null = null;
  try {
    texto = provedorIa === 'gemini' ? await textoGemini(sistema, usuario, max, tempo, temp, o.modelo, o.exclusivo)
      : provedorIa === 'claude' && !o.exclusivo ? await textoClaude(sistema, usuario, max, tempo, temp) : null;
  } catch { texto = null; }
  // Dois cérebros: se um falhar (cota, saldo, fora do ar), o outro assume na hora.
  if (!texto && !o.exclusivo) {
    try {
      if (provedorIa === 'gemini' && CLAUDE.length >= 20) texto = await textoClaude(sistema, usuario, max, tempo, temp);
      else if (provedorIa === 'claude' && GEMINI.length >= 20) texto = await textoGemini(sistema, usuario, max, tempo, temp, o.modelo);
    } catch { texto = null; }
  }
  // Reserva: se o provedor principal falhou (limite grátis, fora do ar, demora), tenta o AI Gateway da Vercel.
  if (!texto && GATEWAY && !o.exclusivo) {
    try { texto = await textoGateway(sistema, usuario, max, tempo, temp); } catch { texto = null; }
  }
  const json = texto ? extrairJson<T>(texto) : null;
  if (texto && !json) console.warn(`[ia] resposta fora do formato (${texto.length} letras)`); // só o tamanho: o texto pode ter dado interno
  return json;
}

/** Pega o primeiro objeto JSON do texto (o modelo às vezes embrulha em ```json). */
export function extrairJson<T>(texto: string): T | null {
  const i = texto.indexOf('{'), f = texto.lastIndexOf('}');
  if (i < 0 || f <= i) return null;
  try { return JSON.parse(texto.slice(i, f + 1)) as T; } catch { return null; }
}
