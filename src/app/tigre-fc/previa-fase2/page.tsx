// Prévia visual (só fora da produção): Convite 2.0 e a linha da sequência com bônus, com dados de exemplo.
import { notFound } from 'next/navigation';
import CardConvite from '@/components/tigre-fc/jogador/Convite';
import { LinhaSequencia } from '@/components/tigre-fc/jogador/XpDoDia';

export const dynamic = 'force-dynamic';

export default function Page() {
  if (process.env.VERCEL_ENV === 'production') notFound();
  const numeros = { entraram: 3, ativos: 2, esperando: 1, selo: null, xpEntrada: 25, xpAtivo: 75, xpAmigo: 50 };
  return (
    <main className="mx-auto max-w-xl px-4 py-8 text-white">
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Prévia · dados de exemplo</p>
      <h1 className="text-3xl font-black uppercase italic">Convite 2.0 e sequência</h1>

      <h2 className="mt-8 text-sm font-black uppercase tracking-widest text-zinc-400">Card de convite no perfil</h2>
      <CardConvite meuId="00000000-0000-0000-0000-000000000000" numeros={numeros} />
      <CardConvite meuId="00000000-0000-0000-0000-000000000000" numeros={{ ...numeros, entraram: 4, ativos: 3, esperando: 1, selo: 'Recrutador' }} />

      <h2 className="mt-8 text-sm font-black uppercase tracking-widest text-zinc-400">Linha da sequência, dentro do XP do dia</h2>
      {[
        { dias: 2, marco: { dias: 3, xp: 15, falta: 1 }, folgaUsada: false },
        { dias: 5, marco: { dias: 7, xp: 50, falta: 2 }, folgaUsada: true },
        { dias: 12, marco: { dias: 14, xp: 100, falta: 2 }, folgaUsada: false },
      ].map((s) => (
        <div key={s.dias} className="mt-3 border border-yellow-500/40 bg-[#0b0a05] p-4">
          <div className="flex items-baseline justify-between"><span className="text-xl font-black uppercase italic">XP do dia</span>
            <span className="text-[11px] font-black uppercase tracking-widest text-orange-400">🔥 {s.dias} dias seguidos</span></div>
          <div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-full w-1/2 rounded-full bg-yellow-500" /></div>
          <LinhaSequencia dias={s.dias} marco={s.marco} folgaUsada={s.folgaUsada} />
        </div>
      ))}
    </main>
  );
}
