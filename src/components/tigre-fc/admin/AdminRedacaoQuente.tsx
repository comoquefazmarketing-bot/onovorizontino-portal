'use client';
// Redação Quente: rascunhos de notícia confirmada. Publica sozinha ou espera o toque do Felipe, e ele pode tirar do ar.
import { useCallback, useEffect, useState } from 'react';
import type { ModoQuente, PainelQuente } from '@/lib/redacao-quente';

const MODOS: { id: ModoQuente; nome: string; diz: string }[] = [
  { id: 'desligada', nome: 'Desligada', diz: 'Não escreve nem publica.' },
  { id: 'rascunhos', nome: 'Rascunhos', diz: 'Escreve e espera você aqui. Nada vai para o portal, X ou e-mail sem a sua aprovação.' },
  { id: 'sozinha', nome: 'Publica sozinha', diz: 'Publica o que passar em todas as regras e avisa você. X e e-mail esperam 30 min.' },
];
const SITUACAO: Record<string, string> = { escrevendo: 'Escrevendo', falhou: 'Tenta de novo', ensaio: 'Esperando sua aprovação', rascunho: 'Segurada para você', publicada: 'No ar', retirada: 'Fora do ar' };
const botao = 'min-h-11 rounded-lg px-4 text-sm font-bold disabled:opacity-50';

export default function AdminRedacaoQuente({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [d, setD] = useState<PainelQuente | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [confirmar, setConfirmar] = useState('');

  const carregar = useCallback(() => fetch('/api/admin/redacao-quente', { cache: 'no-store' }).then((r) => r.json())
    .then((x) => { if (!x.ok) throw new Error(); setD(x); setFalhou(false); }).catch(() => setFalhou(true)), []);
  useEffect(() => { carregar(); }, [carregar]);

  async function acao(corpo: Record<string, string>, ok: string) {
    setOcupado(true); setConfirmar('');
    try {
      const r = await fetch('/api/admin/redacao-quente', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }).then((x) => x.json());
      avisar(Boolean(r.ok), r.ok ? ok : r.motivo ?? 'Não deu certo agora. Tente de novo.');
      await carregar();
    } catch { avisar(false, 'Sem conexão. Tente de novo.'); } finally { setOcupado(false); }
  }
  /** Primeiro toque pergunta, segundo confirma. */
  const doisToques = (chave: string, corpo: Record<string, string>, ok: string) => (confirmar === chave ? acao(corpo, ok) : setConfirmar(chave));

  return (
    <section className="rounded-2xl border border-orange-400/40 bg-orange-400/[.05] p-4" aria-label="Redação Quente">
      <h2 className="text-base font-black text-orange-200">Redação Quente</h2>
      <p className="mt-1 text-sm text-zinc-300">Notícia muito quente, confirmada por 2 grandes portais ou mais. Até 2 por dia, das 6h às 23h, com 1.500 palavras.</p>
      {falhou && <p role="alert" className="mt-3 text-sm text-red-300">Não consegui carregar. <button type="button" onClick={carregar} className="min-h-11 font-bold underline">Tentar de novo</button></p>}
      {!d ? !falhou && <p className="mt-3 text-sm text-zinc-400">Carregando…</p> : <>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Modo da Redação Quente">
          {MODOS.map((m) => (
            <button key={m.id} type="button" disabled={ocupado} aria-pressed={d.modo === m.id}
              onClick={() => (d.modo === m.id && !d.freada ? undefined : m.id === 'sozinha' ? doisToques('ligar', { acao: 'modo', modo: 'sozinha' }, 'Redação Quente publica sozinha.') : acao({ acao: 'modo', modo: m.id }, `Redação Quente: ${m.nome.toLowerCase()}.`))}
              className={`${botao} ${d.modo === m.id ? 'bg-orange-300 text-black' : 'border border-white/25 text-white'}`}>{m.id === 'sozinha' && confirmar === 'ligar' ? 'Toque para confirmar' : m.nome}</button>
          ))}
        </div>
        <p className="mt-2 text-sm text-zinc-300">{MODOS.find((m) => m.id === d.modo)?.diz}</p>

        {d.freada && <p role="status" className="mt-2 text-sm font-bold text-amber-200">Parada pela pausa da rede. Para voltar, toque no modo que você quer.</p>}

        <h3 className="mt-5 text-sm font-black text-white">Textos</h3>
        {!d.textos.length && <p className="mt-1 text-sm text-zinc-400">Nenhum texto ainda. O primeiro aparece quando uma notícia passar nas regras.</p>}
        <ul className="mt-1 divide-y divide-white/10">
          {d.textos.map((t) => (
            <li key={t.id} className="py-3">
              <p className="text-sm font-bold text-white">{t.materia?.titulo ?? t.titulo}</p>
              <p className="mt-0.5 text-sm text-zinc-400">{SITUACAO[t.situacao] ?? t.situacao}{t.portais && ` · ${t.portais}`}</p>
              {t.motivo && <p className="mt-1 text-sm text-amber-200">{t.motivo}</p>}
              {t.materia && <details className="mt-1">
                <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-orange-200">Ler o texto</summary>
                <div className="max-w-prose space-y-3 rounded-lg bg-zinc-950 p-4 text-base leading-relaxed text-zinc-200">
                  <p className="font-bold">{t.materia.resumo}</p>
                  {t.materia.secoes.map((s, i) => <div key={i} className="space-y-3">{s.intertitulo && <h4 className="pt-2 font-black text-white">{s.intertitulo}</h4>}{s.paragrafos.map((p, j) => <p key={j}>{p}</p>)}</div>)}
                  <p className="text-sm">Fontes: {t.fontes.map((f, i) => <span key={i}>{i > 0 && ', '}<a href={f.link} target="_blank" rel="noopener noreferrer" className="underline">{f.nome}</a></span>)}</p>
                </div>
              </details>}
              <div className="mt-2 flex flex-wrap gap-2">
                {t.situacao === 'publicada' && t.slug && <a href={`/noticias/${t.slug}`} target="_blank" rel="noopener noreferrer" className={`${botao} inline-flex items-center border border-white/25 text-white`}>Ver no site</a>}
                {t.situacao === 'publicada' && <button type="button" disabled={ocupado} onClick={() => doisToques(`tirar:${t.id}`, { acao: 'tirar', id: t.id }, 'Matéria fora do ar.')} className={`${botao} bg-red-600 text-white`}>{confirmar === `tirar:${t.id}` ? 'Confirmar: tirar do ar' : 'Tirar do ar'}</button>}
                {t.materia && (t.situacao === 'ensaio' || t.situacao === 'rascunho') && <button type="button" disabled={ocupado} onClick={() => doisToques(`pub:${t.id}`, { acao: 'publicar', id: t.id }, 'Matéria no ar. X e e-mail esperam 30 min.')} className={`${botao} bg-green-500 text-black`}>{confirmar === `pub:${t.id}` ? 'Confirmar: portal agora, X e e-mail em 30 min' : 'Aprovar e publicar'}</button>}
              </div>
            </li>
          ))}
        </ul>

        <details className="mt-4">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold text-orange-200">O que as regras diriam dos últimos 7 dias ({d.semana.filter((s) => s.apta).length} passariam para a escrita)</summary>
          <ul className="divide-y divide-white/10">
            {d.semana.map((s) => <li key={s.id} className="py-2 text-sm"><span className="font-bold text-white">{s.titulo}</span><span className={`block ${s.apta ? 'text-green-300' : 'text-zinc-400'}`}>{s.apta ? `Passaria · ${s.portais.join(', ')}` : `Esperaria você · ${s.motivos.join('; ')}`}</span></li>)}
          </ul>
          {!d.semana.length && <p className="text-sm text-zinc-400">Nenhuma notícia de grande portal nesse período.</p>}
        </details>
      </>}
    </section>
  );
}
