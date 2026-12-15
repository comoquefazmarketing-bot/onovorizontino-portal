'use client';
// Compartilhar o Ranking da Torcida no padrão do portal: WhatsApp (card do ranking + mensagem de desafio juntos),
// Story do Instagram (o card em 1080×1920), menu do celular e copiar link. O link leva o convite do torcedor:
// amigo que entrar por ele ganha +25 XP e quem convidou, +50.
// O card é gerado assim que a página abre: o celular só abre o compartilhamento com arquivo se ele for chamado
// direto no toque (esperar o card ficar pronto depois do toque faz o iPhone recusar e cair no download).
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { registrarEvento } from '@/lib/analytics';

type Eu = { id?: string; posicao?: number | null; total?: number; xp?: number; patente?: string } | null | undefined;

export default function CompartilharRanking({ eu, logado }: { eu: Eu; logado: boolean | null }) {
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  // Endereço e menu do celular só existem no navegador: lidos depois de montar (evita diferença com o servidor)
  const [origem, setOrigem] = useState('https://www.onovorizontino.com.br');
  const [temMenu, setTemMenu] = useState(false);
  useEffect(() => { setOrigem(window.location.origin); setTemMenu(typeof navigator.share === 'function'); }, []);
  const comPosicao = Boolean(logado && eu?.id && eu?.posicao);
  const pos = eu?.posicao ?? 0;
  const link = `${origem}/tigre-fc/ranking${comPosicao ? `?convite=${eu!.id}` : ''}`;
  const desafio = comPosicao
    ? pos <= 3
      ? `🐯 Tô no PÓDIO do Ranking da Torcida do Tigre FC: #${pos}${eu?.total ? ` de ${eu.total.toLocaleString('pt-BR')}` : ''}, com ${(eu?.xp ?? 0).toLocaleString('pt-BR')} XP. Duvido você me tirar daqui! 😤\n\nEntra pelo meu link e já começa com +25 XP (grátis, não é aposta):`
      : `🐯 Tô em #${pos}${eu?.total ? ` de ${eu.total.toLocaleString('pt-BR')}` : ''} no Ranking da Torcida do Tigre FC, com ${(eu?.xp ?? 0).toLocaleString('pt-BR')} XP. Duvido você me passar! 😤\n\nEntra pelo meu link e já começa com +25 XP (grátis, não é aposta):`
    : '🐯 Já viu o Ranking da Torcida do Tigre FC? O fantasy do FURIA Novorizontino: escala, crava o placar e sobe de patente. Grátis, não é aposta. Duvido você chegar no pódio:';
  const texto = `${desafio}\n${link}`;
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { canShare?: (d: unknown) => boolean }) : null;
  const cardId = comPosicao ? eu!.id! : 'geral';

  // Card pronto de antemão (um por torcedor): o toque em WhatsApp já compartilha imagem + texto na hora.
  const card = useRef<{ id: string; arquivo: File } | null>(null);
  const pedido = useRef<{ id: string; p: Promise<File> } | null>(null);
  function carregarCard(): Promise<File> {
    if (pedido.current?.id === cardId) return pedido.current.p;
    const id = cardId;
    const p = fetch(`/tigre-fc/ranking/card/${id}`, { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error('card'); return r.blob(); })
      .then((blob) => { const arquivo = new File([blob], 'ranking-tigre-fc.png', { type: 'image/png' }); card.current = { id, arquivo }; return arquivo; });
    p.catch(() => { if (pedido.current?.p === p) pedido.current = null; });
    pedido.current = { id, p };
    return p;
  }
  useEffect(() => {
    if (logado === null) return; // espera saber quem é, para não gerar o card errado
    carregarCard().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId, logado]);
  const cardPronto = () => (card.current?.id === cardId ? card.current.arquivo : null);

  // WhatsApp: com o card pronto e celular que aceita arquivo, abre o compartilhamento com a imagem e a mensagem
  // (o torcedor escolhe WhatsApp e o contato). Senão, segue o link do WhatsApp só com o texto, como antes.
  function whatsapp(e: MouseEvent<HTMLAnchorElement>) {
    const arquivo = cardPronto();
    const comImagem = Boolean(arquivo && nav?.share && nav.canShare?.({ files: [arquivo], text: texto }));
    registrarEvento('share', { method: comImagem ? 'whatsapp_card' : 'whatsapp', content_type: 'ranking', item_id: String(pos || 'geral') });
    if (!comImagem) return; // o link wa.me abre normalmente
    e.preventDefault();
    setAviso(null);
    nav!.share({ files: [arquivo!], text: texto }).catch((err: Error) => {
      if (err?.name === 'AbortError') return; // desistiu no menu
      window.location.href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
    });
  }

  async function story() {
    setAviso(null);
    registrarEvento('share', { method: 'story', content_type: 'ranking', item_id: String(pos || 'geral') });
    const pronto = cardPronto();
    if (!pronto) setOcupado(true);
    try {
      const arquivo = pronto ?? await carregarCard();
      const blob: Blob = arquivo;
      if (nav?.canShare?.({ files: [arquivo] })) {
        try {
          await nav.share({ files: [arquivo], text: texto });
          setAviso('Pronto! No Instagram, escolha Story e cole o link no adesivo de link.');
          return;
        } catch (e) { if ((e as Error).name === 'AbortError') return; }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'ranking-tigre-fc.png'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setAviso('Card baixado. Poste no Story e cole o link no adesivo de link.');
    } catch { setAviso('Não deu para gerar o card agora. Tente de novo.'); }
    finally { setOcupado(false); }
  }

  async function mais() {
    setAviso(null);
    registrarEvento('share', { method: nav?.share ? 'menu' : 'copiar', content_type: 'ranking', item_id: String(pos || 'geral') });
    if (nav?.share) { try { await nav.share({ title: 'Tigre FC', text: desafio, url: link }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    copiar();
  }

  async function copiar() {
    try { await navigator.clipboard.writeText(texto); setAviso('Desafio copiado! É só colar.'); }
    catch { setAviso('Não deu para copiar. Segure o endereço na barra e copie.'); }
  }

  const btn = 'inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-[11px] font-black uppercase tracking-widest transition-colors disabled:opacity-50';

  return (
    <div className="mx-auto mt-5 max-w-md">
      <p className="mb-3 text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">{comPosicao ? `Desafie a turma · você é #${pos}` : 'Chame a torcida'}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer"
          onClick={whatsapp}
          className={`${btn} border-[#25D366]/50 bg-[#25D366]/10 text-[#7dfcae] hover:bg-[#25D366]/20`}>
          <Icone d="M20.5 3.5A11 11 0 0 0 3.4 17.1L2 22l5-1.3A11 11 0 0 0 20.5 3.5ZM12 20a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z" cheio />
          WhatsApp
        </a>
        <button type="button" disabled={ocupado} onClick={story} className={`${btn} border-fuchsia-400/50 bg-fuchsia-400/10 text-fuchsia-200 hover:bg-fuchsia-400/20`}>
          <Icone d="M7 2h10a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm5 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
          {ocupado ? 'Gerando…' : 'Instagram'}
        </button>
        <button type="button" onClick={mais} className={`${btn} border-white/15 text-zinc-200 hover:bg-white/10`}>
          <Icone d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14" />
          {temMenu ? 'Mais opções' : 'Copiar'}
        </button>
      </div>
      {aviso && <p role="status" className="mt-3 text-xs font-bold text-emerald-400">{aviso}</p>}
    </div>
  );
}

function Icone({ d, cheio }: { d: string; cheio?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill={cheio ? 'currentColor' : 'none'} stroke={cheio ? 'none' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  );
}
