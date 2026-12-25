'use client';

// Sentinela da Duda no navegador: relata, sem dado pessoal, o que dá errado na tela do visitante:
// elemento vazando para fora da tela no celular, erro de script e imagem que não carrega.
// Cada problema é relatado no máximo uma vez por dia por aparelho.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { arquivoDoPortal, erroDeFora } from '@/lib/tigre-fc/sentinela-ruido';

const DIA = () => new Date().toISOString().slice(0, 10);
const jaRelatado = (k: string) => {
  try {
    const raw = JSON.parse(localStorage.getItem('tfc:sentinela') ?? '{}') as Record<string, string>;
    if (raw[k] === DIA()) return true;
    const limpo = Object.fromEntries(Object.entries(raw).filter(([, d]) => d === DIA()));
    limpo[k] = DIA();
    localStorage.setItem('tfc:sentinela', JSON.stringify(limpo));
    return false;
  } catch { return false; }
};

function relatar(tipo: 'layout' | 'erro' | 'imagem', detalhe: string) {
  const pagina = window.location.pathname;
  if (jaRelatado(`${tipo}|${tipo === 'imagem' ? '' : pagina}|${detalhe}`)) return;
  const corpo = JSON.stringify({ tipo, pagina, detalhe: detalhe.slice(0, 220), largura: window.innerWidth });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon('/api/sentinela', new Blob([corpo], { type: 'text/plain' }));
    else fetch('/api/sentinela', { method: 'POST', body: corpo, keepalive: true }).catch(() => {});
  } catch { /* nunca atrapalha a página */ }
}

function descrever(el: Element) {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : '';
  const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter((c) => c && !c.includes(':') && !c.includes('[')).slice(0, 3).map((c) => `.${c}`).join('') : '';
  const texto = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 50);
  const secao = el.closest('section[id], [id]:not([id=""])');
  return `${tag}${id}${cls}${texto ? ` "${texto}"` : ''}${secao && secao !== el ? ` na seção #${secao.id}` : ''}`;
}

const CORTA = /^(hidden|clip|auto|scroll)$/;

function procurarVazamento() {
  const W = document.documentElement.clientWidth;
  if (W > 820) return; // o problema que importa é o do celular
  const todos = document.body.querySelectorAll('body *');
  const n = Math.min(todos.length, 4000);
  for (let i = 0; i < n; i++) {
    const el = todos[i] as HTMLElement;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0 || r.right <= W + 2 || r.left >= W) continue;
    const st = getComputedStyle(el);
    if (st.position === 'fixed' || st.visibility === 'hidden' || st.opacity === '0') continue;
    // Pula o que está dentro de uma área que corta ou rola de propósito (carrossel, tabela com rolagem, brilhos)
    let pai = el.parentElement, cortado = false;
    while (pai && pai !== document.body && pai !== document.documentElement) {
      const ps = getComputedStyle(pai);
      if (CORTA.test(ps.overflowX) || ps.position === 'fixed') { cortado = true; break; }
      pai = pai.parentElement;
    }
    if (cortado || el.closest('[data-livre], [aria-hidden="true"]')) continue;
    // Relata o elemento mais alto que vaza (o pai dele cabe na tela)
    const p = el.parentElement;
    if (p && p.getBoundingClientRect().right > W + 2 && p !== document.body) continue;
    relatar('layout', `${descrever(el)} passa ${Math.round(r.right - W)}px da borda`);
    return;
  }
}

export default function Sentinela() {
  const pathname = usePathname();

  useEffect(() => {
    const erro = (e: ErrorEvent) => {
      const f = e.filename ?? '';
      // Só conta erro de script do próprio site: arquivo com endereço do nosso domínio. Scripts que o navegador do
      // Instagram/Facebook, extensões ou o próprio navegador injetam chegam sem arquivo, com nome solto ou de outra origem.
      if (!e.message || !arquivoDoPortal(f, window.location.origin) || erroDeFora(`${e.message} ${f}`)) return;
      const arquivo = `${f.split('/').pop()?.split('?')[0] || 'página'}:${e.lineno}`;
      relatar('erro', `${e.message.slice(0, 200 - arquivo.length)} (${arquivo})`);
    };
    const promessa = (e: PromiseRejectionEvent) => {
      const m = e.reason instanceof Error ? e.reason.message : String(e.reason ?? '');
      if (!m || /abort|Load failed|Failed to fetch|NetworkError/i.test(m)) return; // queda de rede do visitante
      if (erroDeFora(m)) return; // script injetado pelo navegador de um app ou por extensão
      relatar('erro', `Promessa rejeitada: ${m}`);
    };
    const imagem = (e: Event) => {
      const t = e.target;
      if (!(t instanceof HTMLImageElement) || !t.currentSrc && !t.src) return;
      try {
        const u = new URL(t.currentSrc || t.src, window.location.href);
        const origem = u.pathname.startsWith('/_next/image') ? new URL(u.searchParams.get('url') ?? '/', window.location.href) : u;
        relatar('imagem', origem.host === window.location.host ? `${origem.pathname.split('/').slice(0, 3).join('/')}/…` : origem.host);
      } catch { /* */ }
    };
    window.addEventListener('error', erro);
    window.addEventListener('unhandledrejection', promessa);
    document.addEventListener('error', imagem, true);
    return () => {
      window.removeEventListener('error', erro);
      window.removeEventListener('unhandledrejection', promessa);
      document.removeEventListener('error', imagem, true);
    };
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      const ric = (window as Window & { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback;
      if (ric) ric(procurarVazamento); else procurarVazamento();
    }, 3500);
    return () => clearTimeout(t);
  }, [pathname]);

  return null;
}
