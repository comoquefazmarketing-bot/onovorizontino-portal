'use client';
// Animações do ranking (estilo saldo que "rola" até o valor): o pódio sobe do chão e os pontos giram
// de 000 até o número real, como um contador de odômetro. Tudo no navegador, só CSS transform
// (barato no celular); começa quando o placar aparece na tela e respeita "reduzir movimento".
import { useEffect, useRef, useState } from 'react';

/** Liga uma vez quando o elemento entra na tela. `reduzido` = usuário pediu menos movimento. */
export function useEntrada<T extends Element>() {
  const ref = useRef<T | null>(null);
  // O placar só monta no navegador (depois de buscar o ranking), então dá para ler a preferência já no início
  const [reduzido] = useState(() => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches));
  const [ativo, setAtivo] = useState(reduzido);
  useEffect(() => {
    if (reduzido) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setAtivo(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setAtivo(true); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduzido]);
  return { ref, ativo, reduzido };
}

const DIGITOS = '0123456789';

/**
 * Número que gira de 000 até `valor`, dígito por dígito (o da unidade gira mais e para por último).
 * Um texto invisível com o valor final segura a largura e a linha de base, então nada pula no layout.
 */
export function NumeroRolando({ valor, ativo, reduzido = false, atraso = 0, duracao = 1100 }: {
  valor: number; ativo: boolean; reduzido?: boolean; atraso?: number; duracao?: number;
}) {
  const txt = valor.toLocaleString('pt-BR');
  if (reduzido) return <>{txt}</>;
  const chars = txt.split('');
  const totalDig = chars.filter((c) => DIGITOS.includes(c)).length;
  let dig = 0;
  return (
    <span className="relative inline-block">
      <span className="invisible">{txt}</span>
      <span className="sr-only">{txt}</span>
      <span aria-hidden="true" className="absolute inset-0 flex">
        {chars.map((c, i) => {
          if (!DIGITOS.includes(c)) return <span key={i}>{c}</span>;
          const k = totalDig - 1 - dig++; // casas à direita deste dígito (0 = unidade)
          const voltas = Math.max(1, 3 - k);
          const d = Number(c);
          const fita = DIGITOS.repeat(voltas) + DIGITOS.slice(0, d + 1);
          const alvo = voltas * 10 + d;
          const dur = Math.max(450, duracao - k * 140);
          return (
            <span key={i} className="relative block h-full" style={{ clipPath: 'inset(0 -0.4em)' }}>
              <span className="invisible">0</span>
              <span className="absolute inset-x-0 top-0 block will-change-transform" style={{
                transform: ativo ? `translateY(-${(alvo / fita.length) * 100}%)` : 'translateY(0)',
                transition: ativo ? `transform ${dur}ms cubic-bezier(.12,.75,.2,1) ${atraso}ms` : 'none',
              }}>
                {/* um texto só, um dígito por linha: poucos elementos na página, leve no celular */}
                <span className="block text-center" style={{ whiteSpace: 'pre' }}>{fita.split('').join('\n')}</span>
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
