// Alerta no WhatsApp do responsável via Evolution API (opcional).
// Variáveis: EVOLUTION_API_URL, EVOLUTION_API_KEY, EVOLUTION_INSTANCE e DUDA_WHATSAPP (número com DDI, só dígitos).
// O destino vem só das variáveis de ambiente: nada do que o usuário escreve muda para onde a mensagem vai.
const URL_BASE = (process.env.EVOLUTION_API_URL ?? '').replace(/\/+$/, '');
const CHAVE = process.env.EVOLUTION_API_KEY ?? '';
const INSTANCIA = process.env.EVOLUTION_INSTANCE ?? '';
const NUMEROS = (process.env.DUDA_WHATSAPP ?? '').split(',').map((n) => n.replace(/\D/g, '')).filter((n) => n.length >= 10);

export const whatsappDisponivel = /^https:\/\//.test(URL_BASE) && Boolean(CHAVE && INSTANCIA && NUMEROS.length);

export async function enviarWhatsapp(texto: string): Promise<boolean> {
  if (!whatsappDisponivel) return false;
  let ok = false;
  for (const number of NUMEROS) {
    try {
      const r = await fetch(`${URL_BASE}/message/sendText/${encodeURIComponent(INSTANCIA)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: CHAVE },
        // "text" é o formato da Evolution v2; "textMessage" o da v1.
        body: JSON.stringify({ number, text: texto.slice(0, 3500), textMessage: { text: texto.slice(0, 3500) } }),
        signal: AbortSignal.timeout(8000),
        cache: 'no-store',
      });
      ok = ok || r.ok;
    } catch { /* tenta o próximo */ }
  }
  return ok;
}
