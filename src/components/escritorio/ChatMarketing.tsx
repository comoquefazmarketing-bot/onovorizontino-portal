'use client';
// Janela de conversa com o Marketing (Maya, Léo, Breno) ou o Game Studio (Kenji, Chloe, Marcus). As respostas leem os números reais no servidor.
import { useEffect, useRef, useState } from 'react';
import { CFO, CLARA, GAME_STUDIO, MARKETING } from '@/data/escritorio';
import { MARCAS, type MarcaId } from './marcas';
import type { Mensagem } from '@/lib/marketing-chat';

/** Mesmo teto do servidor (/api/admin/marketing-chat). */
const MAX_TEXTO = 6000;

const SETOR = { id: 'setor', nome: 'Os três', cargo: 'Marketing & Patrocínios', cor: '#111111' };
const STUDIO = { id: 'studio', nome: 'Os três', cargo: 'Game Studio', cor: '#111111' };
/** Sugestões quando a conversa está no painel da GR Imports. */
const SUGESTOES_GR: Record<string, string[]> = {
  'mkt-exposicao': ['Quanto vale a exposição da GR nesta semana?', 'O que rende mais para a GR: home ou matérias?'],
  'mkt-conversao': ['Como levar mais gente ao WhatsApp da GR?', 'Qual é o horário de pico da GR?'],
  'mkt-contas': ['Escreva o relatório da semana para a GR', 'Que ativação oferecer à GR na estreia?'],
  setor: ['Qual o plano da semana para a GR Imports?', 'O que melhorar na placa da GR?'],
};
const TODOS = [...MARKETING, ...GAME_STUDIO, CFO, CLARA];
/** Quem abre no Game Studio: os ids gs-… e "studio". */
export const doStudio = (id: string) => id === 'studio' || id.startsWith('gs-');
const SUGESTOES: Record<string, string[]> = {
  'mkt-exposicao': ['Quanto vale a exposição desta semana?', 'Qual local rende mais para a Bonani?'],
  'mkt-conversao': ['Qual é o horário de pico?', 'Como gerar mais pedidos no WhatsApp?'],
  'mkt-contas': ['Monte uma proposta de renovação', 'Que ativação oferecer na estreia?'],
  'gs-design': ['Crie um minigame de pênalti no Jorjão', 'Como prender o torcedor em 30 segundos?'],
  'gs-arte': ['Como deixar a camisa virtual um objeto de desejo?', 'Dirija a cena de entrada no Jorjão'],
  'gs-liveops': ['Monte o passe de temporada do Tigre FC', 'Missão relâmpago para a estreia'],
  cfo: ['Vale a pena o n8n na Hostinger?', 'Como pagar uniforme, microfones e canopla?'],
  clara: ['O que vence nos próximos dias?', 'Confira os lançamentos do livro-caixa'],
  studio: ['Qual minigame lançar antes da estreia?', 'Um jogo para a Hora da Esfiha da Bonani'],
  setor: ['Qual o plano comercial da semana?', 'Compare a entrega da Bonani e da GR Imports'],
};
// Fica na memória da página: fechar o painel não apaga a conversa, recarregar apaga
const conversas: Record<string, Mensagem[]> = {};

export default function ChatMarketing({ demo, quem, trocar, marca = 'bonani' }: { demo: boolean; quem: string; trocar: (id: string) => void; marca?: MarcaId }) {
  const [, redesenhar] = useState(0);
  const [texto, setTexto] = useState('');
  const [esperando, setEsperando] = useState('');
  const [erro, setErro] = useState('');
  const [guardou, setGuardou] = useState('');
  const caixa = useRef<HTMLDivElement>(null);
  const vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const studio = doStudio(quem), financeiro = quem === CFO.id || quem === CLARA.id, PESSOAS = financeiro ? [CFO, CLARA] : studio ? [...GAME_STUDIO, STUDIO] : [...MARKETING, SETOR];
  const p = PESSOAS.find((x) => x.id === quem) ?? PESSOAS[PESSOAS.length - 1], grupo = p.id === 'setor' || p.id === 'studio';
  // Cada marca tem a sua conversa: a da Bonani não se mistura com a da GR
  const chave = studio || financeiro ? p.id : `${marca}:${p.id}`, msgs = conversas[chave] ?? [];
  useEffect(() => { caixa.current?.scrollTo({ top: caixa.current.scrollHeight }); }, [msgs.length, esperando, chave]);

  async function enviar(t: string) {
    const limpo = t.trim();
    if (!limpo || esperando) return;
    if (demo) { setErro('Na prévia não há conversa. No site, com o seu login, funciona.'); return; }
    const id = chave, antes = conversas[id] ?? [], lista = [...antes, { de: 'felipe', texto: limpo }];
    conversas[id] = lista; setTexto(''); setErro(''); setGuardou(''); setEsperando(id);
    try {
      const d = await fetch('/api/admin/marketing-chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quem: p.id, marca, mensagens: lista.slice(-12) }) }).then((r) => r.json());
      if (!d.ok) throw new Error(d.motivo ?? 'Não consegui responder agora.');
      conversas[id] = [...lista, ...(Array.isArray(d.respostas) ? d.respostas : [])];
      if (vivo.current && d.guardou) setGuardou(`${p.nome} guardou na memória: ${d.guardou}`);
    } catch (e) {
      conversas[id] = antes; // devolve o texto ao campo para tentar de novo
      if (vivo.current) { setTexto((x) => x || limpo); setErro(e instanceof SyntaxError || e instanceof TypeError ? 'Não consegui falar com o servidor. Tente de novo.' : (e as Error).message); }
    }
    if (vivo.current) { setEsperando(''); redesenhar((n) => n + 1); }
  }

  return (
    <section className="rounded-2xl border-2 border-black" aria-label={`Conversa com ${p.nome}`}>
      <div className="grid grid-cols-4 gap-1 border-b-2 border-black p-1.5">{PESSOAS.map((x) => (
        <button key={x.id} type="button" aria-pressed={x.id === p.id} onClick={() => { trocar(x.id); setErro(''); setGuardou(''); }} className={`min-h-11 rounded-lg px-1 text-xs font-black ${x.id === p.id ? 'bg-black text-white' : 'bg-white text-black hover:bg-zinc-100'}`}>
          <i aria-hidden className="mr-1 inline-block h-2.5 w-2.5 rounded-full border border-white" style={{ background: x.cor }} />{x.nome}</button>))}</div>
      <div ref={caixa} className="h-64 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
        {!msgs.length && <><p className="text-zinc-600">{p.id === 'studio' ? 'Kenji, Chloe e Marcus respondem juntos' : p.id === 'setor' ? 'Maya, Léo e Breno respondem juntos' : `${p.nome}, ${p.cargo}, responde`} com os números reais {studio || financeiro ? 'do Tigre FC e do portal' : `da ${MARCAS[marca].curto}`}.</p>
          <div className="flex flex-wrap gap-2">{((marca === 'gr' && SUGESTOES_GR[p.id]) || SUGESTOES[p.id] || []).map((s) => <button key={s} type="button" disabled={!!esperando} onClick={() => enviar(s)} className="min-h-11 rounded-xl border-2 border-black px-3 py-2 text-left text-xs font-bold disabled:opacity-50">{s}</button>)}</div></>}
        {msgs.map((m, i) => { const a = TODOS.find((x) => x.id === m.de); return a
          ? <div key={i} className="mr-8 rounded-2xl rounded-tl-sm bg-zinc-100 p-3"><b className="flex items-center gap-1.5"><i aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: a.cor }} />{a.nome}</b><p className="mt-1 whitespace-pre-wrap">{m.texto}</p></div>
          : <p key={i} className="ml-8 whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-yellow-400 p-3 font-medium text-black">{m.texto}</p>; })}
        {esperando === chave && <p className="text-zinc-600 motion-safe:animate-pulse">{grupo ? 'Eles estão' : `${p.nome} está`} olhando os números…</p>}
      </div>
      {guardou && <p role="status" className="px-3 pb-2 text-sm font-bold text-green-800">{guardou}</p>}
      {erro && <p role="alert" className="px-3 pb-2 text-sm font-bold text-red-700">{erro}</p>}
      <form className="border-t-2 border-black p-2" onSubmit={(e) => { e.preventDefault(); enviar(texto); }}>
        {/* Campo grande: briefings longos cabem inteiros. Enter quebra linha; Ctrl ou Cmd + Enter envia. */}
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); enviar(texto); } }}
          maxLength={MAX_TEXTO} rows={6} aria-label={`Mensagem para ${p.nome}`} placeholder={p.id === CLARA.id ? 'Cole os dados da nota ou pergunte de um prazo' : financeiro ? 'Descreva o gasto ou investimento' : studio ? 'Peça um jogo, uma cena ou um sistema' : 'Peça uma estratégia ou um número. Pode colar um briefing inteiro.'}
          className="block max-h-[60vh] min-h-40 w-full resize-y rounded-xl border border-zinc-400 px-3 py-2 text-base leading-relaxed" />
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-xs text-zinc-600">{texto.length.toLocaleString('pt-BR')} de {MAX_TEXTO.toLocaleString('pt-BR')} · Ctrl + Enter envia</span>
          <button type="submit" disabled={!!esperando || !texto.trim()} className="min-h-11 rounded-xl bg-black px-4 text-sm font-black text-yellow-300 disabled:opacity-50">Enviar</button>
        </div>
      </form>
    </section>
  );
}
