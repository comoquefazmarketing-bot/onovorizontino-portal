// Chamado do Apoie no fim de cada matéria: os três planos mensais (levam à página /apoie, que registra o interesse
// e abre o checkout do Mercado Pago) e o Pix avulso com a chave para copiar.
import Link from 'next/link';
import PixCopiar from './PixCopiar';
import { CHAVE_PIX, PLANOS_APOIO } from '@/data/apoie';

export default function ApoieChamada() {
  return (
    <aside aria-label="Apoie o Portal" className="relative mt-10 overflow-hidden rounded-2xl border border-[#F5C400]/30 bg-[#0b0b0b] p-5 md:p-7">
      <div aria-hidden className="absolute -right-10 -top-24 h-64 w-14 rotate-[28deg] bg-[#F5C400]/70" />
      <div aria-hidden className="absolute right-12 -top-24 h-64 w-4 rotate-[28deg] bg-[#F5C400]/30" />
      <div className="relative">
        <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Jornalismo independente do Tigre</p>
        <h2 className="mt-1 text-2xl font-black uppercase italic tracking-tighter md:text-3xl">Curtiu? Ajude o portal a ir mais longe</h2>
        <p className="mt-2 max-w-xl text-sm text-zinc-400">O Portal O Novorizontino e o Tigre FC são gratuitos e feitos por torcedor. Com o seu apoio, tem mais cobertura no estádio, mais vídeo e mais novidade no jogo.</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          {PLANOS_APOIO.map((p) => (
            <Link key={p.id} href={`/apoie?plano=${p.id}#planos`}
              className={`group rounded-xl border p-4 transition ${p.destaque ? 'border-[#F5C400] bg-[#F5C400]/10' : 'border-white/10 hover:border-[#F5C400]/60'}`}>
              <span className="block text-[11px] font-black uppercase tracking-widest text-zinc-400">{p.nome}</span>
              <span className="mt-1 block text-2xl font-black italic text-white">{p.preco}<span className="text-sm font-bold text-zinc-500">/mês</span></span>
              <span className="mt-2 block text-[11px] font-black uppercase tracking-widest text-[#F5C400] group-hover:text-white">Quero apoiar →</span>
            </Link>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-2 rounded-xl border border-white/10 bg-black/60 p-3 sm:flex-row sm:items-center">
          <span className="text-xs font-bold text-zinc-300">Prefere Pix, do valor que quiser?</span>
          <PixCopiar chave={CHAVE_PIX} />
        </div>
      </div>
    </aside>
  );
}
