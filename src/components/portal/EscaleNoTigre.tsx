'use client';
// Da matéria para o jogo: quando a matéria fala de um jogador do elenco, um botão leva o leitor a escalar
// esse jogador no Tigre FC. A escalação abre com ele já no time; entrar com o Google só é pedido na hora de salvar.
import Link from 'next/link';
import { registrarEvento } from '@/lib/analytics';

type Props = { origem: string; id: string; nome: string; foto?: string; posicao: string };

const POSICAO: Record<string, string> = { GOL: 'Goleiro', ZAG: 'Zagueiro', LAT: 'Lateral', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante' };

export default function EscaleNoTigre({ origem, id, nome, foto, posicao }: Props) {
  const href = `/tigre-fc/escalar?jogador=${encodeURIComponent(id)}`;
  return (
    <Link href={href} onClick={() => registrarEvento('materia_para_jogo', { destino: 'escalar', materia: origem, jogador: id })}
      className="group relative mt-10 block overflow-hidden rounded-xl border border-[#F5C400]/50 bg-[#0b0b0b]
        transition-colors hover:border-[#F5C400] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C400]/60">
      {/* Faixas diagonais douradas ao fundo, na linguagem das artes do portal */}
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.12]"
        style={{ backgroundImage: 'repeating-linear-gradient(115deg, #F5C400 0 2px, transparent 2px 22px)' }} />
      <div aria-hidden="true" className="absolute -right-10 top-0 h-full w-2/3 bg-gradient-to-l from-[#F5C400]/25 via-[#F5C400]/5 to-transparent" />
      <div className="relative flex items-end gap-3 pl-4 pr-3 pt-4 sm:pl-6">
        <div className="min-w-0 flex-1 pb-4">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">Tigre FC · grátis</p>
          <p className="mt-1 text-[26px] font-black uppercase italic leading-[0.9] tracking-tighter text-white sm:text-4xl">
            Escale {nome}<br /><span className="text-[#F5C400]">no seu time</span>
          </p>
          <p className="mt-2 text-[12px] leading-snug text-zinc-400">{POSICAO[posicao] ?? 'Jogador'} do elenco. Ele já entra na sua escalação; você completa o resto.</p>
          <span className="mt-3 inline-flex items-center gap-2 bg-[#F5C400] px-4 py-2.5 text-[11px] font-black uppercase tracking-widest text-black transition-colors group-hover:bg-white">
            Escalar agora <span aria-hidden="true">→</span>
          </span>
        </div>
        {foto && (
          <span className="relative h-36 w-28 shrink-0 self-end sm:h-44 sm:w-36">
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/4 rounded-t-full bg-[#F5C400]/15" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto} alt={nome} loading="lazy" decoding="async"
              className="absolute inset-x-0 bottom-0 h-full w-full object-contain object-bottom drop-shadow-[0_10px_20px_rgba(0,0,0,.7)]" />
          </span>
        )}
      </div>
    </Link>
  );
}
