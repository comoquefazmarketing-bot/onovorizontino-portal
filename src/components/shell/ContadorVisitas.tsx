'use client';
// Conta cada página vista no banco do portal (painel ao vivo do admin). Origem só na 1ª página da sessão.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function ContadorVisitas() {
  const caminho = usePathname();
  useEffect(() => {
    if (!caminho || caminho.startsWith('/admin')) return;
    let r: string | null = null;
    try { if (!sessionStorage.getItem('tfc_entrou')) { r = document.referrer || ''; sessionStorage.setItem('tfc_entrou', '1'); } } catch { r = null; }
    const corpo = JSON.stringify({ p: caminho, r });
    try { if (navigator.sendBeacon?.('/api/metrica/visita', new Blob([corpo], { type: 'text/plain' }))) return; } catch { /* fetch */ }
    fetch('/api/metrica/visita', { method: 'POST', body: corpo, keepalive: true }).catch(() => null);
  }, [caminho]);
  return null;
}
