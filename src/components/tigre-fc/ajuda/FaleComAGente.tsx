'use client';
// "Fale com a gente": perguntas rápidas + conversa com a Duda (assistente virtual, respostas na hora).
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AvatarDuda from './AvatarDuda';

type Msg = { id: number; texto: string; resposta: string | null; respondidoPor: string | null; status: string; avaliacao: number | null; criadoEm: string; respondidoEm: string | null };

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const hora = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

const RAPIDAS = [
  'Como funciona a pontuação?',
  'Por que fiz esses pontos na última rodada?',
  'Até que horas posso mudar a escalação?',
  'Como ativo as notificações no iPhone?',
  'Como crio uma liga com meus amigos?',
  'Tem prêmio?',
];

export default function FaleComAGente() {
  const [logado, setLogado] = useState<boolean | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const fim = useRef<HTMLDivElement>(null);

  const carregar = useCallback(async () => {
    try {
      const r = await fetch('/api/tigre-fc/suporte', { cache: 'no-store' });
      if (r.status === 401) { setLogado(false); return; }
      const d = await r.json();
      setLogado(true); setMsgs((d.mensagens ?? []).slice().reverse());
    } catch { setLogado(true); }
  }, []);
  useEffect(() => { carregar(); }, [carregar]);
  // Resposta que ficou para depois (IA lenta): confere de novo sozinho
  useEffect(() => {
    if (!msgs.some((m) => m.status === 'pendente')) return;
    const t = setTimeout(carregar, 8000);
    return () => clearTimeout(t);
  }, [msgs, carregar]);
  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs.length, enviando]);

  async function enviar(t = texto) {
    const limpo = t.trim();
    if (limpo.length < 4 || enviando) return;
    setEnviando(true); setErro(null);
    const temp: Msg = { id: -Date.now(), texto: limpo, resposta: null, respondidoPor: null, status: 'pendente', avaliacao: null, criadoEm: new Date().toISOString(), respondidoEm: null };
    setMsgs((m) => [...m, temp]); setTexto('');
    try {
      const r = await fetch('/api/tigre-fc/suporte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texto: limpo }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.mensagem) { setErro(d.motivo ?? 'Não deu para enviar.'); setMsgs((m) => m.filter((x) => x.id !== temp.id)); setTexto(limpo); }
      else setMsgs((m) => m.map((x) => (x.id === temp.id ? d.mensagem : x)));
    } catch { setErro('Sem conexão. Tente de novo.'); setMsgs((m) => m.filter((x) => x.id !== temp.id)); setTexto(limpo); }
    setEnviando(false);
  }

  async function avaliar(id: number, nota: 1 | -1) {
    setMsgs((m) => m.map((x) => (x.id === id ? { ...x, avaliacao: nota } : x)));
    await fetch('/api/tigre-fc/suporte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'avaliar', id, nota }) }).catch(() => null);
  }

  return (
    <main className="min-h-screen bg-black px-4 pb-16 pt-6 text-white">
      <div className="mx-auto max-w-2xl">
        <div className="relative overflow-hidden border border-yellow-500/30 bg-[#07080a] p-4 sm:p-6" style={{ clipPath: corte(22) }}>
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[.07]" style={{ backgroundImage: 'repeating-linear-gradient(0deg,#fff 0 1px,transparent 1px 4px)' }} />
          <div className="relative flex items-center gap-4">
            <AvatarDuda tamanho={72} className="shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Fale com a gente</p>
              <h1 className="text-[clamp(1.7rem,8vw,2.6rem)] font-black uppercase italic leading-[.9] tracking-tight">Duda · Suporte</h1>
              <p className="mt-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-green-400"><span className="h-2 w-2 animate-pulse rounded-full bg-green-400" /> Online 24h · assistente virtual (IA)</p>
            </div>
          </div>
        </div>

        {logado === false && (
          <div className="mt-6 border border-white/10 bg-white/[.03] p-5 text-center" style={{ clipPath: corte(14) }}>
            <p className="text-sm text-zinc-300">Entre com sua conta Google para falar com a Duda. As regras completas estão em <Link href="/tigre-fc/sobre" className="font-bold text-yellow-500 underline">Como jogar</Link>.</p>
            <a href="/api/auth/google?volta=/tigre-fc/ajuda" className="mt-4 inline-block rounded-xl bg-yellow-500 px-6 py-3 text-xs font-black uppercase tracking-widest text-black">Entrar com Google</a>
          </div>
        )}

        {logado && (
          <>
            <section aria-label="Conversa" className="mt-6 space-y-4">
              {!msgs.length && (
                <p className="border border-white/10 bg-white/[.03] p-4 text-sm text-zinc-300" style={{ clipPath: corte(12) }}>
                  Oi! Eu sou a Duda, assistente virtual do Tigre FC. Pergunta sobre regras, pontos da sua rodada, escalação, ligas, duelos ou notificações que eu respondo na hora. Problemas e sugestões também chegam na equipe.
                </p>
              )}
              {msgs.map((m) => (
                <div key={m.id} className="space-y-2">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-yellow-500 px-4 py-3 text-sm font-semibold text-black">
                    <p className="whitespace-pre-wrap break-words">{m.texto}</p>
                    <p className="mt-1 text-right text-[10px] font-black uppercase tracking-widest text-black/50">{hora(m.criadoEm)}</p>
                  </div>
                  <div className="max-w-[90%] rounded-2xl rounded-bl-sm border border-white/10 bg-zinc-900 px-4 py-3 text-sm text-zinc-100">
                    {m.resposta ? (
                      <>
                        <p className="whitespace-pre-wrap break-words">{m.resposta}</p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                            {m.respondidoPor === 'equipe' ? 'Equipe Tigre FC' : 'Duda · resposta automática'}{m.respondidoEm ? ` · ${hora(m.respondidoEm)}` : ''}
                            {m.status === 'escalado' ? ' · encaminhado à equipe' : ''}
                          </p>
                          {m.respondidoPor !== 'equipe' && m.id > 0 && (
                            m.avaliacao ? <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{m.avaliacao === 1 ? 'Valeu! 👍' : 'Anotado, a equipe vai ver 👀'}</span> : (
                              <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                                Ajudou?
                                <button type="button" onClick={() => avaliar(m.id, 1)} className="rounded-md px-2 py-1 hover:bg-white/10" aria-label="Ajudou">👍</button>
                                <button type="button" onClick={() => avaliar(m.id, -1)} className="rounded-md px-2 py-1 hover:bg-white/10" aria-label="Não ajudou">👎</button>
                              </span>
                            )
                          )}
                        </div>
                      </>
                    ) : (
                      <p className="flex items-center gap-2 text-zinc-400"><span className="flex gap-1"><i className="h-2 w-2 animate-bounce rounded-full bg-yellow-500" /><i className="h-2 w-2 animate-bounce rounded-full bg-yellow-500 [animation-delay:.15s]" /><i className="h-2 w-2 animate-bounce rounded-full bg-yellow-500 [animation-delay:.3s]" /></span> Duda está digitando…</p>
                    )}
                  </div>
                </div>
              ))}
              <div ref={fim} />
            </section>

            <div className="mt-5 flex flex-wrap gap-2">
              {RAPIDAS.map((q) => (
                <button key={q} type="button" disabled={enviando} onClick={() => enviar(q)}
                  className="rounded-full border border-yellow-500/30 bg-yellow-500/[.06] px-3 py-2 text-[11px] font-bold text-yellow-200 transition-colors hover:bg-yellow-500/15 disabled:opacity-40">{q}</button>
              ))}
            </div>

            <form className="sticky bottom-3 mt-4 flex items-end gap-2 border border-white/15 bg-zinc-950/95 p-2" style={{ clipPath: corte(10) }}
              onSubmit={(e) => { e.preventDefault(); enviar(); }}>
              <label htmlFor="duda-texto" className="sr-only">Sua mensagem</label>
              <textarea id="duda-texto" value={texto} onChange={(e) => setTexto(e.target.value.slice(0, 800))} rows={2} maxLength={800}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } }}
                placeholder="Escreva sua dúvida, problema ou sugestão…" className="min-h-[3rem] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none" />
              <button type="submit" disabled={enviando || texto.trim().length < 4}
                className="shrink-0 rounded-lg bg-yellow-500 px-5 py-3 text-xs font-black uppercase tracking-widest text-black disabled:opacity-40">{enviando ? '…' : 'Enviar'}</button>
            </form>
            {erro && <p role="alert" className="mt-2 text-sm text-red-300">{erro}</p>}
            <p className="mt-3 text-[11px] text-zinc-500">A Duda é uma assistente virtual com IA e responde com base nas regras oficiais e nos seus dados do jogo. As mensagens podem ser processadas por um serviço de IA de terceiros (Google Gemini). Assuntos que precisam de uma pessoa são encaminhados à equipe. Não envie senhas, documentos nem dados pessoais. Veja a <Link href="/politica-de-privacidade" className="underline hover:text-yellow-500">Política de Privacidade</Link> e os <Link href="/termos-de-uso" className="underline hover:text-yellow-500">Termos de Uso</Link>.</p>
          </>
        )}
      </div>
    </main>
  );
}
