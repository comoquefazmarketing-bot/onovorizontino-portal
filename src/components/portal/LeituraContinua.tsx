'use client';
// Leitura contínua (como Marca e ESPN): ao chegar perto do fim, a próxima matéria carrega embaixo.
// O endereço e o título da aba mudam para a matéria que está na tela, e cada uma conta visita e XP de leitura.
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import LeituraXp from '@/components/tigre-fc/jogador/LeituraXp';

type Materia = { slug: string; titulo: string; categoria: string; resumo: string; capa: string | null; credito: string | null; criado_em: string; conteudo: string; fonte_nome: string | null; fonte_url: string | null };
const MAX = 3;

function contarVisita(caminho: string) {
  const corpo = JSON.stringify({ p: caminho, r: null });
  try { if (navigator.sendBeacon?.('/api/metrica/visita', new Blob([corpo], { type: 'text/plain' }))) return; } catch { /* fetch */ }
  fetch('/api/metrica/visita', { method: 'POST', body: corpo, keepalive: true }).catch(() => null);
}

function Bloco({ m, aoVer }: { m: Materia; aoVer: (m: Materia) => void }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) aoVer(m); }, { rootMargin: '-45% 0px -45% 0px' });
    io.observe(el); return () => io.disconnect();
  }, [m, aoVer]);
  const data = new Date(m.criado_em).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'long', year: 'numeric' });
  return (
    <article ref={ref} className="border-t-4 border-[#F5C400] bg-[#050505]">
      {m.capa && (
        <div className="relative aspect-[16/9] max-h-[60vh] w-full overflow-hidden bg-zinc-900">
          <img src={m.capa} alt={m.titulo} className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/30 to-transparent" />
        </div>
      )}
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Continue lendo · {m.categoria}</p>
        <h2 className="mt-2 text-3xl font-black uppercase italic leading-[0.95] tracking-tighter text-white md:text-5xl">
          <Link href={`/noticias/${m.slug}`} className="hover:text-[#F5C400]">{m.titulo}</Link>
        </h2>
        <p className="mt-3 text-xs font-bold uppercase tracking-widest text-zinc-500">{data}{m.credito ? ` · Capa: ${m.credito}` : ''}</p>
        {m.resumo && <p className="mt-8 border-l-4 border-[#F5C400] pl-5 text-lg font-medium leading-relaxed text-zinc-300">{m.resumo}</p>}
        <div className="materia prose prose-invert prose-lg mt-8 max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-h2:text-2xl prose-h2:text-[#F5C400] prose-p:leading-relaxed prose-p:text-zinc-300 prose-a:text-[#F5C400] prose-a:no-underline hover:prose-a:underline prose-strong:text-white"
          dangerouslySetInnerHTML={{ __html: m.conteudo }} />
        <LeituraXp slug={m.slug} />
        {m.fonte_nome && (
          <p className="mt-8 text-xs font-bold uppercase tracking-widest text-zinc-600">Fonte: {m.fonte_url
            ? <a href={m.fonte_url} target="_blank" rel="noopener noreferrer" className="text-[#F5C400] hover:underline">{m.fonte_nome}</a> : m.fonte_nome}</p>
        )}
        <Link href={`/noticias/${m.slug}#comentarios`} className="mt-6 inline-block text-[11px] font-black uppercase tracking-widest text-[#F5C400] hover:text-white">💬 Comentar esta matéria →</Link>
      </div>
    </article>
  );
}

export default function LeituraContinua({ slug, titulo }: { slug: string; titulo: string }) {
  const [lista, setLista] = useState<Materia[]>([]);
  const [fim, setFim] = useState(false);
  const carregando = useRef(false);
  const sentinela = useRef<HTMLDivElement>(null);
  const atual = useRef(slug);
  const contadas = useRef(new Set([slug]));

  const carregar = useCallback(async () => {
    if (carregando.current || fim || lista.length >= MAX) return;
    carregando.current = true;
    const vistos = [slug, ...lista.map((m) => m.slug)].join(',');
    const d = await fetch(`/api/noticias/proxima?vistos=${encodeURIComponent(vistos)}`).then((r) => r.json()).catch(() => null) as { materia: Materia | null } | null;
    if (d?.materia) setLista((l) => [...l, d.materia!]); else setFim(true);
    carregando.current = false;
  }, [slug, lista, fim]);

  useEffect(() => {
    const el = sentinela.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) carregar(); }, { rootMargin: '600px 0px' });
    io.observe(el); return () => io.disconnect();
  }, [carregar]);

  const aoVer = useCallback((m: Materia | null) => {
    const s = m?.slug ?? slug;
    if (atual.current === s) return;
    atual.current = s;
    try { window.history.replaceState(window.history.state, '', `/noticias/${s}`); } catch { /* ok */ }
    document.title = `${m?.titulo ?? titulo} | Portal O Novorizontino`;
    if (!contadas.current.has(s)) { contadas.current.add(s); contarVisita(`/noticias/${s}`); }
  }, [slug, titulo]);

  // Voltou para a matéria original (rolou para cima): o endereço volta junto.
  useEffect(() => {
    const onScroll = () => { if (lista.length && window.scrollY < 400) aoVer(null); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [lista.length, aoVer]);

  return (
    <div>
      {lista.map((m) => <Bloco key={m.slug} m={m} aoVer={aoVer} />)}
      <div ref={sentinela} className="h-px" />
      {lista.length >= MAX && (
        <div className="py-10 text-center">
          <Link href="/noticias" className="inline-block bg-[#F5C400] px-6 py-4 text-[11px] font-black uppercase tracking-widest text-black hover:bg-white">Ver todas as notícias</Link>
        </div>
      )}
    </div>
  );
}
