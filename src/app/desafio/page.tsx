// Desafio das 7 pistas: a torcida acha as respostas dentro das matérias do portal.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import DesafioPistas from '@/components/portal/DesafioPistas';

const url = 'https://www.onovorizontino.com.br/desafio';
const titulo = 'Desafio das 7 pistas: você conhece o FURIA Novorizontino?';
const descricao = 'Sete perguntas sobre o Tigre, e cada resposta está numa matéria do portal. Descubra quantas você acerta de primeira e desafie um amigo.';
export const metadata: Metadata = {
  title: `${titulo} | Portal O Novorizontino`, description: descricao, alternates: { canonical: url },
  ...compartilhamento({ titulo, descricao, url, imagem: 'https://www.onovorizontino.com.br/img/desafio/desafio-og.jpg' }),
};

export default function Page() {
  return (
    <main className="min-h-screen bg-[#070707] pb-24 text-white">
      <div className="mx-auto max-w-2xl px-4 pt-10">
        <p className="inline-block bg-[#F5C400] px-3 py-1 text-[11px] font-black uppercase tracking-widest text-black">Desafio da torcida</p>
        <h1 className="mt-3 text-5xl font-black uppercase italic leading-[.95] tracking-tighter sm:text-6xl">7 pistas <span className="text-[#F5C400]">do Tigre</span></h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-300">Responda de cabeça ou ache a resposta na matéria. Só conta como cravada quem acerta no primeiro chute.</p>
        <DesafioPistas />
      </div>
    </main>
  );
}
