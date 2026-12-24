'use client';
// Convite do Desafio das 7 pistas. Na matéria que guarda uma resposta, chama de volta direto para a pista dela.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PISTAS, lerProgresso, resolvidas, type Progresso } from '@/data/desafio';
import { registrarEvento } from '@/lib/analytics';

export default function ChamadaDesafio({ slug, className = '' }: { slug?: string; className?: string }) {
  const [p, setP] = useState<Progresso>({});
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setP(lerProgresso()); }, []);
  const feitas = resolvidas(p);
  const aqui = PISTAS.find((x) => x.slug === slug && !p[x.id]?.ok);
  if (feitas === PISTAS.length) return null; // já terminou: não insiste
  const titulo = aqui ? 'A resposta de uma pista está nesta matéria' : feitas ? `Faltam ${PISTAS.length - feitas} pistas` : 'Você conhece mesmo o Tigre?';
  return (
    <Link href={aqui ? `/desafio#pista-${aqui.id}` : '/desafio'} onClick={() => registrarEvento('desafio_chamada', { origem: slug ?? 'home' })}
      className={`group flex flex-wrap items-center gap-4 sm:flex-nowrap rounded-xl border border-[#F5C400]/40 bg-[#0d0d0d] p-4 transition-colors hover:border-[#F5C400] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C400] sm:p-5 ${className}`}>
      <span aria-hidden="true" className="shrink-0 text-5xl font-black italic leading-none text-[#F5C400]">7</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-black uppercase tracking-widest text-[#F5C400]">Desafio das 7 pistas</span>
        <span className="mt-0.5 block text-lg font-black uppercase italic leading-tight text-white">{titulo}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-zinc-400">{aqui ? aqui.pergunta : 'Sete perguntas, sem cadastro.'}</span>
      </span>
      <span className="w-full shrink-0 bg-[#F5C400] px-4 py-3 text-center sm:w-auto text-[11px] font-black uppercase tracking-widest text-black group-hover:bg-white">{aqui ? 'Responder' : 'Jogar'}</span>
    </Link>
  );
}
