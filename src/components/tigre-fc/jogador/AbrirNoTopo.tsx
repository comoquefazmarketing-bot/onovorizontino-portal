'use client';
// O Tigre FC sempre abre no topo. Recarregar não volta para onde a pessoa estava (o iPhone faz isso),
// e links com #seção pulam para ela uma vez e limpam o endereço, para o próximo recarregamento começar do topo.
import { useEffect } from 'react';

export default function AbrirNoTopo() {
  useEffect(() => {
    const anterior = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const hash = window.location.hash;
    if (!hash) {
      window.scrollTo(0, 0);
    } else {
      const alvo = document.getElementById(decodeURIComponent(hash.slice(1)));
      const t = setTimeout(() => {
        alvo?.scrollIntoView({ block: 'start' });
        history.replaceState(history.state, '', window.location.pathname + window.location.search);
      }, 60);
      return () => { clearTimeout(t); history.scrollRestoration = anterior; };
    }
    return () => { history.scrollRestoration = anterior; };
  }, []);
  return null;
}
