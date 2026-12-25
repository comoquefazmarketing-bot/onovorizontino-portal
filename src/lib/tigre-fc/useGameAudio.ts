'use client';
// Gerenciador de áudio do Tigre FC para os componentes React: dá acesso aos sons das 3 camadas (UI, recompensas e
// jogo), diz se o som está ligado e alterna o mudo global (a escolha fica guardada no aparelho).
//   const { som, ligado, alternar } = useGameAudio();
//   <button onClick={() => { som.encaixe(); ... }}>
import { useCallback, useEffect, useState } from 'react';
import { ambiente, arquibancada, ligarSom, som, somLigado } from './som';

export function useGameAudio() {
  const [ligado, setLigado] = useState(true);
  useEffect(() => {
    setLigado(somLigado());
    const mudou = (e: Event) => setLigado((e as CustomEvent<boolean>).detail);
    window.addEventListener('tfc:som', mudou);
    return () => window.removeEventListener('tfc:som', mudou);
  }, []);
  const alternar = useCallback(() => ligarSom(!somLigado()), []);
  return { som, ligado, alternar, ligar: ligarSom, arquibancada, ambiente };
}
