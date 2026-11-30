'use client';

// Bate-Bola da Torcida: comentários das matérias com o login do Tigre FC (Google, cookie próprio).
// Dados em /api/comentarios (Neon). Atualiza sozinho a cada 30 s enquanto a aba está aberta.
import { useCallback, useEffect, useState, useTransition } from 'react';

type Comentario = {
  id: string; parentId: string | null; autorId: string; nome: string; avatar: string | null;
  patente: string; texto: string; criadoEm: string; meu: boolean;
};
type Resposta = { ok: boolean; logado: boolean; admin?: boolean; eu?: { nome: string; avatar: string | null } | null; comentarios: Comentario[]; motivo?: string };

const MAX = 1000;

function tempoRelativo(iso: string) {
  const d = new Date(iso);
  const min = Math.floor((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h`;
  const dias = Math.floor(h / 24);
  if (dias < 7) return `${dias}d`;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

export default function ComentariosNoticia({ slug }: { slug: string }) {
  const [dados, setDados] = useState<Resposta | null>(null);
  const [texto, setTexto] = useState('');
  const [respondendoA, setRespondendoA] = useState<Comentario | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, startTransition] = useTransition();
  const [volta, setVolta] = useState(`/noticias/${slug}#comentarios`);

  const recarregar = useCallback(async () => {
    try {
      const r = await fetch(`/api/comentarios?slug=${encodeURIComponent(slug)}`, { cache: 'no-store' });
      const j = (await r.json()) as Resposta;
      setDados(j);
      if (!j.ok && j.motivo) setErro(j.motivo);
    } catch {
      setErro('Não foi possível carregar os comentários.');
    }
  }, [slug]);

  useEffect(() => {
    setVolta(`${window.location.pathname}#comentarios`);
    recarregar();
    const t = setInterval(() => { if (document.visibilityState === 'visible') recarregar(); }, 30000);
    return () => clearInterval(t);
  }, [recarregar]);

  const enviar = async (corpo: Record<string, unknown>) => {
    const r = await fetch('/api/comentarios', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    return (await r.json().catch(() => ({ ok: false }))) as { ok: boolean; motivo?: string; oculto?: boolean; jaDenunciado?: boolean };
  };

  const postar = () => {
    if (texto.trim().length < 2) return;
    setErro(null);
    startTransition(async () => {
      const r = await enviar({ acao: 'postar', slug, texto: texto.trim(), parentId: respondendoA?.id ?? null });
      if (!r.ok) { setErro(r.motivo ?? 'Erro ao publicar o comentário.'); return; }
      setTexto('');
      setRespondendoA(null);
      await recarregar();
    });
  };

  const apagar = async (id: string) => {
    if (!confirm('Apagar este comentário?')) return;
    const r = await enviar({ acao: 'apagar', id });
    if (!r.ok) setErro(r.motivo ?? 'Não foi possível apagar.');
    await recarregar();
  };

  const denunciar = async (id: string) => {
    if (!confirm('Denunciar este comentário?')) return;
    const r = await enviar({ acao: 'denunciar', id });
    if (!r.ok) { setErro(r.motivo ?? 'Não foi possível denunciar.'); return; }
    setAviso(r.oculto ? 'Denúncia registrada. O comentário foi ocultado.' : 'Denúncia registrada. Obrigado por ajudar a manter o respeito.');
    await recarregar();
  };

  const comentarios = dados?.comentarios ?? [];
  const raizes = comentarios.filter((c) => !c.parentId);
  const respostasDe = (id: string) => comentarios.filter((c) => c.parentId === id);
  const logado = Boolean(dados?.logado);

  return (
    <section id="comentarios" className="border-t border-white/5 bg-zinc-900/20 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[#F5C400] text-[10px] font-black uppercase tracking-[0.5em]">Bate-Bola da Torcida</h2>
          <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">
            {comentarios.length} {comentarios.length === 1 ? 'comentário' : 'comentários'}
          </span>
        </div>

        {aviso && <p role="status" className="mb-4 text-xs font-bold text-emerald-400">{aviso}</p>}

        {dados === null ? null : logado ? (
          <div className="mb-8 rounded-xl border border-white/5 bg-black/40 p-4">
            {respondendoA && (
              <div className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#F5C400]">
                <span>↳ Respondendo {respondendoA.nome}</span>
                <button type="button" onClick={() => setRespondendoA(null)} className="text-zinc-500 hover:text-white">(cancelar)</button>
              </div>
            )}
            <label htmlFor="coment-texto" className="sr-only">Seu comentário</label>
            <textarea
              id="coment-texto"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              maxLength={MAX}
              rows={3}
              placeholder={respondendoA ? 'Sua resposta, torcedor…' : 'Mete sua opinião, torcedor…'}
              className="w-full bg-zinc-950 text-zinc-200 text-sm rounded-md p-3 border border-white/5 focus:border-[#F5C400]/50 focus:outline-none resize-none placeholder-zinc-600"
            />
            <div className="flex items-center justify-between mt-3 gap-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-600">{texto.length}/{MAX}</span>
              <button
                type="button"
                onClick={postar}
                disabled={enviando || texto.trim().length < 2}
                className="bg-[#F5C400] disabled:bg-zinc-800 disabled:text-zinc-600 text-black text-[10px] font-black px-5 py-3 uppercase tracking-[0.2em] italic hover:bg-yellow-400 transition-colors disabled:cursor-not-allowed"
              >
                {enviando ? 'Postando…' : 'Postar'}
              </button>
            </div>
            {erro && <p className="mt-2 text-xs text-red-400 font-bold">{erro}</p>}
            <p className="mt-3 text-[10px] text-zinc-600">Resenha com respeito: sem palavrão e sem links. Comentários com 3 denúncias saem do ar.</p>
          </div>
        ) : (
          <div className="mb-8 rounded-xl border border-[#F5C400]/20 bg-black/40 p-6 text-center">
            <p className="text-zinc-300 text-sm mb-4">
              Entre com a sua conta do <strong>Tigre FC</strong> pra comentar no bate-bola. É o mesmo login do jogo.
            </p>
            <a
              href={`/api/auth/google?volta=${encodeURIComponent(volta)}`}
              className="inline-block bg-[#F5C400] text-black text-[10px] font-black px-6 py-3.5 uppercase tracking-[0.3em] italic hover:bg-yellow-400 transition-colors"
            >
              Entrar com Google
            </a>
            {erro && <p className="mt-3 text-xs text-red-400 font-bold">{erro}</p>}
          </div>
        )}

        {dados === null ? (
          <p className="text-zinc-500 text-sm">Carregando…</p>
        ) : raizes.length === 0 ? (
          <p className="text-zinc-500 text-sm italic">Seja o primeiro a comentar.</p>
        ) : (
          <ul className="space-y-6">
            {raizes.map((c) => (
              <li key={c.id} className="rounded-xl border border-white/5 bg-black/30 p-4">
                <Item c={c} logado={logado} admin={Boolean(dados.admin)} onResponder={() => setRespondendoA(c)} onApagar={() => apagar(c.id)} onDenunciar={() => denunciar(c.id)} />
                {respostasDe(c.id).length > 0 && (
                  <ul className="mt-4 ml-6 pl-4 border-l-2 border-[#F5C400]/20 space-y-4">
                    {respostasDe(c.id).map((r) => (
                      <li key={r.id}>
                        <Item c={r} logado={logado} admin={Boolean(dados.admin)} onResponder={() => setRespondendoA(c)} onApagar={() => apagar(r.id)} onDenunciar={() => denunciar(r.id)} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function Item({ c, logado, admin, onResponder, onApagar, onDenunciar }: {
  c: Comentario; logado: boolean; admin: boolean; onResponder: () => void; onApagar: () => void; onDenunciar: () => void;
}) {
  return (
    <article className="flex gap-3">
      <div className="shrink-0">
        {c.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.avatar} alt="" width={40} height={40} referrerPolicy="no-referrer" className="w-10 h-10 rounded-full object-cover ring-1 ring-[#F5C400]/30" />
        ) : (
          <div aria-hidden="true" className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-[#F5C400] font-black text-sm">
            {c.nome?.[0]?.toUpperCase() ?? '?'}
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <header className="flex items-center gap-2 flex-wrap">
          <span className="text-white font-black uppercase italic text-sm tracking-tight">{c.nome}</span>
          <span className="text-[9px] font-black uppercase tracking-widest text-[#F5C400]/80 bg-[#F5C400]/10 px-1.5 py-0.5 rounded">{c.patente}</span>
          <span className="text-zinc-600 text-xs" aria-hidden="true">·</span>
          <time dateTime={c.criadoEm} className="text-zinc-500 text-xs">{tempoRelativo(c.criadoEm)}</time>
        </header>
        <p className="text-zinc-300 text-sm leading-relaxed mt-1 whitespace-pre-wrap break-words">{c.texto}</p>
        {logado && (
          <footer className="flex items-center gap-4 mt-2">
            <button type="button" onClick={onResponder} className="py-1 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-[#F5C400] transition-colors">Responder</button>
            {(c.meu || admin) && (
              <button type="button" onClick={onApagar} className="py-1 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-red-400 transition-colors">Apagar</button>
            )}
            {!c.meu && (
              <button type="button" onClick={onDenunciar} className="py-1 text-[10px] font-black uppercase tracking-widest text-zinc-600 hover:text-zinc-300 transition-colors">Denunciar</button>
            )}
          </footer>
        )}
      </div>
    </article>
  );
}
