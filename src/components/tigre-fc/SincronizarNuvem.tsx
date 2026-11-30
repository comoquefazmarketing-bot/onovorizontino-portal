'use client';

// Save na nuvem: com o torcedor logado, sobe para a conta o que ele monta no aparelho e traz de volta
// em outro celular ou computador. Regra: o que mudou neste aparelho desde a última sincronização vale;
// se nada mudou aqui e a conta tem algo mais novo, a conta vale. Avisa as telas com o evento 'tfc27:nuvem'.
import { useEffect } from 'react';

const CHAVES = [/^tfc27:time-dos-sonhos$/, /^tfc27:quem-e:stats$/, /^tfc27:quem-e:\d{1,6}$/, /^tfc27:meus-pedidos$/];
const META = 'tfc27:nuvem-meta';
type Meta = Record<string, { em: number; h: string }>;
type Item = { chave: string; valor: string; em: number };

const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return `${s.length}:${h}`; };
const lerMeta = (): Meta => { try { return JSON.parse(localStorage.getItem(META) ?? '{}') as Meta; } catch { return {}; } };
const gravarMeta = (m: Meta) => { try { localStorage.setItem(META, JSON.stringify(m)); } catch { /* sem storage */ } };
const chavesLocais = () => {
  const r: string[] = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && CHAVES.some((x) => x.test(k))) r.push(k); } } catch { /* */ }
  return r;
};

export default function SincronizarNuvem() {
  useEffect(() => {
    let logado = false;
    let vivo = true;

    const subir = (keepalive = false) => {
      if (!logado) return;
      const meta = lerMeta();
      const itens: Item[] = [];
      for (const k of chavesLocais()) {
        const v = localStorage.getItem(k);
        if (v == null || v.length > 30000) continue;
        const h = hash(v);
        if (meta[k]?.h !== h) itens.push({ chave: k, valor: v, em: Date.now() });
      }
      if (!itens.length) return;
      fetch('/api/tigre-fc/nuvem', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive,
        body: JSON.stringify({ itens: itens.slice(0, 10) }),
      }).then((r) => {
        if (!r.ok) return;
        const m = lerMeta();
        for (const it of itens.slice(0, 10)) m[it.chave] = { em: it.em, h: hash(it.valor) };
        gravarMeta(m);
      }).catch(() => { /* tenta de novo na próxima */ });
    };

    (async () => {
      try {
        const r = await fetch('/api/tigre-fc/nuvem', { cache: 'no-store' });
        const d = (await r.json()) as { logado: boolean; itens: Item[] };
        if (!vivo || !d.logado) return;
        logado = true;
        const meta = lerMeta();
        const mudou: string[] = [];
        for (const it of d.itens ?? []) {
          if (!CHAVES.some((x) => x.test(it.chave))) continue;
          const local = localStorage.getItem(it.chave);
          const m = meta[it.chave];
          const localIntacto = local == null || (m ? m.h === hash(local) : true);
          if (local === it.valor) { meta[it.chave] = { em: it.em, h: hash(it.valor) }; continue; }
          if (localIntacto && it.em > (m?.em ?? 0)) {
            try { localStorage.setItem(it.chave, it.valor); } catch { continue; }
            meta[it.chave] = { em: it.em, h: hash(it.valor) };
            mudou.push(it.chave);
          }
        }
        gravarMeta(meta);
        if (mudou.length) window.dispatchEvent(new CustomEvent('tfc27:nuvem', { detail: mudou }));
        subir();
      } catch { /* sem rede: segue local */ }
    })();

    const t = setInterval(() => subir(), 20000);
    const aoSair = () => { if (document.visibilityState === 'hidden') subir(true); };
    document.addEventListener('visibilitychange', aoSair);
    window.addEventListener('pagehide', () => subir(true));
    return () => { vivo = false; clearInterval(t); document.removeEventListener('visibilitychange', aoSair); };
  }, []);
  return null;
}
