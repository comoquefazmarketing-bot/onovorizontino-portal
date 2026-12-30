// Selo "Destaque na imprensa internacional" (pedido do Felipe, 30/12/2026).
// Fonte: reportagem do Meczyki.pl (Polônia), página datada de 25/12/2026, que ouviu o portal ao lado do UOL.
import Link from 'next/link';

const REPORTAGEM = 'https://www.meczyki.pl/newsy/plus/szokujacy-beniaminek-w-mocnej-lidze-takiego-klubu-jeszcze-tam-nie-bylo/321222';
const MATERIA = '/noticias/furia-novorizontino-polonia-meczyki-reportagem-portal-o-novorizontino';

export default function SeloImprensa({ compacto = false }: { compacto?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#F5C400]/40 bg-[#0b0b0b] p-6 md:p-7">
      <div aria-hidden className="absolute right-0 top-0 h-full w-2 bg-[#F5C400]" />
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden className="inline-flex h-4 w-6 flex-col overflow-hidden rounded-[2px] border border-white/20">
          <span className="h-1/2 bg-white" />
          <span className="h-1/2 bg-[#DC143C]" />
        </span>
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">Destaque na imprensa internacional</span>
      </div>
      <p className={`mt-3 font-black uppercase italic leading-tight tracking-tight text-white ${compacto ? 'text-xl' : 'text-2xl md:text-3xl'}`}>
        Meczyki.pl · Polônia
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">
        Em dezembro de 2026, o site esportivo polonês Meczyki.pl publicou uma reportagem sobre o FURIA Novorizontino e ouviu o Portal O Novorizontino, ao lado do UOL, para contar a história do Tigre e de Novo Horizonte.
      </p>
      <div className="mt-4 flex flex-wrap gap-4 text-xs font-black uppercase tracking-widest">
        <Link href={MATERIA} className="text-[#F5C400] hover:text-white">Leia a nossa matéria →</Link>
        <a href={REPORTAGEM} target="_blank" rel="noopener" className="text-zinc-400 hover:text-white">Reportagem original (em polonês) ↗</a>
      </div>
    </div>
  );
}
