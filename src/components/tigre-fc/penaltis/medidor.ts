// Medidor de uma abertura do minijogo e recorde de acertos seguidos (guardado só no aparelho).
import type { ModoMini } from '@/lib/tigre-fc/minijogo';

const chave = (m: ModoMini) => `tfc:recorde:${m}`;
export const lerRecorde = (m: ModoMini) => { try { return Math.max(0, Math.floor(Number(localStorage.getItem(chave(m))) || 0)); } catch { return 0; } };
export const guardarRecorde = (m: ModoMini, n: number) => { try { localStorage.setItem(chave(m), String(n)); } catch { /* navegação privada: vale até fechar */ } };

export const novoId = (): string => crypto.randomUUID?.() ?? '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16));

export function criarMedidor(modo: ModoMini, el: Element) {
  const carga = novoId();
  const n = { iniciadas: 0, terminadas: 0, acertos: 0, melhor: 0 };
  let tela = 0, placa = 0, quadros = 0, tempo = 0, ultimo = 0, vista = true, antes = '';
  const io = new IntersectionObserver((e) => { vista = e[e.length - 1].intersectionRatio >= .5; }, { threshold: [0, .5, 1] }); io.observe(el);
  const enviar = () => {
    const corpo = JSON.stringify({ carga, modo, ...n, tela: Math.round(tela), placa: Math.round(placa), fps: tempo > 3 ? Math.round(quadros / tempo) : 0, celular: matchMedia('(pointer: coarse)').matches });
    if (corpo === antes) return; antes = corpo;
    try { if (navigator.sendBeacon?.('/api/tigre-fc/minijogo', new Blob([corpo], { type: 'text/plain' }))) return; } catch { /* cai no fetch */ }
    fetch('/api/tigre-fc/minijogo', { method: 'POST', body: corpo, keepalive: true }).catch(() => null);
  };
  const sumiu = () => { if (document.visibilityState === 'hidden') enviar(); };
  document.addEventListener('visibilitychange', sumiu); window.addEventListener('pagehide', enviar);
  return {
    n, enviar,
    /** Chamado a cada quadro; `legivel` diz se a placa inteira dá para ler agora. */
    quadro(legivel: () => boolean) {
      const agora = performance.now(), dt = (agora - ultimo) / 1000; ultimo = agora;
      if (dt > 1) return; // primeira vez ou volta de outra aba
      quadros++; tempo += dt;
      if (vista) { tela += dt; if (legivel()) placa += dt; }
    },
    fechar() { enviar(); io.disconnect(); document.removeEventListener('visibilitychange', sumiu); window.removeEventListener('pagehide', enviar); },
  };
}
