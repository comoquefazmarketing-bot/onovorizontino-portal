'use client';
// Atualiza dados do jogador quando ele volta para a aba (ex.: leu uma matéria e voltou ao Tigre FC),
// quando a página sai do cache de voltar/avançar do navegador e quando ganha XP na própria tela.
// Assim perfil, ranking e ligas mostram o XP novo sem precisar recarregar.
import { useEffect, useRef } from 'react';

export function useAoVoltar(atualizar: () => void, intervaloMin = 4000) {
  const ref = useRef(atualizar);
  ref.current = atualizar;
  useEffect(() => {
    let ultimo = Date.now();
    const disparar = () => {
      if (Date.now() - ultimo < intervaloMin) return;
      ultimo = Date.now();
      ref.current();
    };
    const visivel = () => { if (document.visibilityState === 'visible') disparar(); };
    const doCache = (e: PageTransitionEvent) => { if (e.persisted) disparar(); };
    // Ganhou XP aqui mesmo: espera o servidor gravar e o ranking espelhar
    const ganhouXp = () => { setTimeout(() => { ultimo = 0; disparar(); }, 1200); };
    document.addEventListener('visibilitychange', visivel);
    window.addEventListener('focus', visivel);
    window.addEventListener('pageshow', doCache);
    window.addEventListener('tfc:xp', ganhouXp);
    return () => {
      document.removeEventListener('visibilitychange', visivel);
      window.removeEventListener('focus', visivel);
      window.removeEventListener('pageshow', doCache);
      window.removeEventListener('tfc:xp', ganhouXp);
    };
  }, [intervaloMin]);
}
