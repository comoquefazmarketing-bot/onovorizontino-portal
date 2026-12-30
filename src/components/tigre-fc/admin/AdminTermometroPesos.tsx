'use client';
// Pesos do Termômetro (Fase 3): toda segunda o Termômetro propõe um ajuste aprendido com a audiência e com o que o
// Felipe aprovou ou recusou. Só passa a valer quando ele aprova aqui. As travas nunca mudam.
import { useCallback, useEffect, useState } from 'react';
import type { PainelPesos } from '@/lib/termometro-pesos';

const NOME: Record<string, string> = { oficial: 'Oficial', jogo: 'Jogo', mercado: 'Mercado', bastidores: 'Bastidores', outro: 'Outros' };
const botao = 'min-h-11 rounded-lg px-4 text-sm font-bold disabled:opacity-50';

export default function AdminTermometroPesos({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [d, setD] = useState<PainelPesos | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(() => fetch('/api/admin/termometro-pesos', { cache: 'no-store' }).then((r) => r.json())
    .then((x) => { if (!x.ok) throw new Error(); setD(x); setFalhou(false); }).catch(() => setFalhou(true)), []);
  useEffect(() => { carregar(); }, [carregar]);

  async function decidir(decisao: 'aprovar' | 'recusar') {
    if (!d?.proposta) return;
    setOcupado(true);
    try {
      const r = await fetch('/api/admin/termometro-pesos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: d.proposta.id, decisao }) }).then((x) => x.json());
      avisar(Boolean(r.ok), r.ok ? r.texto : r.motivo ?? 'Não deu certo agora. Tente de novo.');
      await carregar();
    } catch { avisar(false, 'Sem conexão. Tente de novo.'); } finally { setOcupado(false); }
  }

  return (
    <section className="rounded-2xl border border-sky-400/40 bg-sky-400/[.05] p-4" aria-label="Pesos do Termômetro">
      <h2 className="text-base font-black text-sky-200">Pesos do Termômetro</h2>
      <p className="mt-1 text-sm text-zinc-300">Toda segunda o Termômetro compara as visitas de cada tipo de notícia e o que você aprovou ou recusou, e propõe um ajuste. Nada muda sem o seu ok.</p>
      {falhou && <p role="alert" className="mt-3 text-sm text-red-300">Não consegui carregar. <button type="button" onClick={carregar} className="min-h-11 font-bold underline">Tentar de novo</button></p>}
      {!d ? !falhou && <p className="mt-3 text-sm text-zinc-400">Carregando…</p> : <>
        {!d.ligado && <p className="mt-3 text-sm text-zinc-400">O aprendizado roda só no site de produção.</p>}
        <p className="mt-3 text-sm text-zinc-300">Em uso: {d.padrao ? 'os pesos originais de 23/12' : 'o último ajuste que você aprovou'}. {Object.entries(NOME).map(([k, n]) => `${n} ${d.ativos.natureza[k] ?? 0}`).join(' · ')}</p>
        {!d.proposta ? <p className="mt-2 text-sm text-zinc-400">Nenhuma proposta esperando você.</p> : <>
          <h3 className="mt-4 text-sm font-black text-white">Proposta da semana de {d.proposta.semana.split('-').reverse().join('/')}</h3>
          <ul className="mt-1 divide-y divide-white/10">
            {d.proposta.evidencias.map((e) => (
              <li key={e.categoria} className="py-2 text-sm">
                <span className="font-bold text-white">{NOME[e.categoria] ?? e.categoria}: {d.ativos.natureza[e.categoria] ?? 0} → {d.proposta!.pesos.natureza[e.categoria] ?? 0}</span>
                <span className="block text-zinc-400">{e.materias} matéria(s), média de {e.mediaVisitas} visitas na semana · {e.motivo}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={ocupado} onClick={() => decidir('aprovar')} className={`${botao} bg-sky-300 text-black`}>Aprovar ajuste</button>
            <button type="button" disabled={ocupado} onClick={() => decidir('recusar')} className={`${botao} border border-white/25 text-white`}>Manter como está</button>
          </div>
        </>}
      </>}
    </section>
  );
}
