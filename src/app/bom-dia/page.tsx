// Bom dia, Tigre: o resumo do dia (é o link do aviso das 7h e do e-mail).
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import Link from 'next/link';
import { resumoDoDia } from '@/lib/bom-dia';
import BomDiaEmail from '@/components/tigre-fc/jogador/BomDiaEmail';
import InscricaoBomDia from '@/components/portal/InscricaoBomDia';
import { CLUBE } from '@/data/clube';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Bom dia, Tigre: o resumo do dia do FURIA Novorizontino | Portal O Novorizontino',
  description: 'Todo dia às 7h: as notícias do Tigre, o mercado, a contagem para o próximo jogo e o ranking do Tigre FC.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/bom-dia' },  ...compartilhamento({ titulo: 'Bom dia, Tigre: o resumo do dia do FURIA Novorizontino', descricao: 'Todo dia às 7h: as notícias do Tigre, o mercado, a contagem para o próximo jogo e o ranking do Tigre FC.', url: 'https://www.onovorizontino.com.br/bom-dia' }),
};

export default async function Page() {
  const r = await resumoDoDia();
  const data = new Date(`${r.dia}T12:00:00-03:00`).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  return (
    <main className="min-h-screen bg-[#050505] pb-20 text-white">
      <div className="mx-auto max-w-2xl px-4 pt-10">
        <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">{data}</p>
        <h1 className="mt-1 text-5xl font-black uppercase italic tracking-tighter">☀️ Bom dia, Tigre!</h1>
        {r.proxima && (
          <Link href={`/jogo/${r.proxima.id}`} className="mt-6 block rounded-2xl border border-white/10 bg-white/[.03] p-5 hover:border-[#F5C400]/60">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Próximo jogo</p>
            <p className="mt-1 text-2xl font-black uppercase italic">{r.proxima.mando === 'casa' ? `${CLUBE} x ${r.proxima.adversario}` : `${r.proxima.adversario} x ${CLUBE}`}</p>
            <p className="text-sm text-[#F5C400]">{r.proxima.dias === 0 ? 'É hoje!' : `Faltam ${r.proxima.dias} ${r.proxima.dias === 1 ? 'dia' : 'dias'}`} · Central do Jogo →</p>
          </Link>
        )}
        <h2 className="mt-8 text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Notícias</h2>
        <ul className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10">
          {r.destaques.map((m) => (
            <li key={m.slug}><Link href={`/noticias/${m.slug}`} className="flex gap-3 p-3 hover:bg-white/5">
              {m.imagem_capa && <img src={m.imagem_capa} alt="" className="h-16 w-28 shrink-0 rounded-md object-cover" />}
              <span><span className="text-[9px] font-black uppercase tracking-widest text-[#F5C400]">{m.categoria}</span><span className="block font-black uppercase italic leading-tight">{m.titulo}</span></span>
            </Link></li>
          ))}
        </ul>
        {r.mercado.negociando.length > 0 && (
          <Link href="/mercado" className="mt-6 block rounded-2xl border border-orange-400/40 bg-orange-400/10 p-4 text-sm hover:bg-orange-400/20">
            <b className="text-orange-300">Mercado:</b> em negociação com {r.mercado.negociando.join(', ')}. Ver o Placar do Mercado →
          </Link>
        )}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href="/tigre-fc/quem-e" className="rounded-2xl border border-[#F5C400]/40 bg-[#F5C400]/10 p-4 hover:bg-[#F5C400]/20"><span className="text-2xl">🐯</span><p className="font-black uppercase italic">Quem é o Tigre? de hoje</p><p className="text-xs text-zinc-400">+30 XP se acertar</p></Link>
          <Link href="/tigre-fc/ranking" className="rounded-2xl border border-white/10 p-4 hover:border-[#F5C400]/60"><span className="text-2xl">🏆</span><p className="font-black uppercase italic">Ranking da torcida</p><p className="text-xs text-zinc-400">{r.top.map((t, i) => `${i + 1}º ${t.nome}`).join(' · ') || 'Veja quem lidera'}</p></Link>
        </div>
        <div className="mt-8"><BomDiaEmail destaque /></div>
        <div className="mt-8"><InscricaoBomDia origem="bom-dia" /></div>
      </div>
    </main>
  );
}
