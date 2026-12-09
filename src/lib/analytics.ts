// Google Analytics 4 do portal. O ID de medição (G-XXXXXXXXXX) não é segredo: fica no HTML de qualquer site.
// Defina NEXT_PUBLIC_GA_ID na Vercel ou preencha GA_ID_PADRAO. Vazio = Analytics desligado.
const GA_ID_PADRAO = 'G-J10P2E3X5X'; // propriedade "O Novorizontino" (conta Como Que Faz)
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || GA_ID_PADRAO).trim();
// Propriedades extras que recebem os mesmos dados (G-YC3V6DB85J = propriedade "Felipe", com o histórico desde 30/11).
export const GA_IDS_EXTRAS = ['G-YC3V6DB85J'].filter((id) => id && id !== GA_ID);
export const CHAVE_CONSENTIMENTO = 'on_cookies_medicao'; // 'sim' | 'nao'

type Gtag = (...args: unknown[]) => void;

// Envia um evento ao GA4 quando o leitor aceitou a medição. Sem consentimento ou sem ID, não faz nada.
export function registrarEvento(nome: string, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === 'undefined' || !GA_ID) return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag === 'function') gtag('event', nome, params);
}
