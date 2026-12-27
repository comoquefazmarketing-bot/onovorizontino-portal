'use client';
// Convite com recompensa: link pessoal (/tigre-fc?convite=<id>). Quem chega por ele e entra pela primeira vez
// dá +50 XP a quem convidou e ganha +25. CapturarConvite guarda o convite num cookie por 30 dias.
import { comOrigem } from '@/lib/origem';
import { useEffect, useState } from 'react';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function CapturarConvite() {
  useEffect(() => {
    try {
      const c = new URL(window.location.href).searchParams.get('convite');
      if (!c || !UUID.test(c) || document.cookie.includes('tfc_convite=')) return;
      document.cookie = `tfc_convite=${c}; Max-Age=${30 * 86400}; Path=/; SameSite=Lax; Secure`;
    } catch { /* ok */ }
  }, []);
  return null;
}

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

export type NumerosConvite = { entraram: number; ativos: number; esperando: number; selo: string | null; xpEntrada: number; xpAtivo: number; xpAmigo: number };

export default function CardConvite({ meuId, numeros }: { meuId: string; numeros?: NumerosConvite }) {
  const [copiado, setCopiado] = useState(false);
  const [link, setLink] = useState('');
  const [n, setN] = useState<NumerosConvite | null>(numeros ?? null);
  useEffect(() => { setLink(`${window.location.origin}/tigre-fc?convite=${meuId}`); }, [meuId]);
  useEffect(() => {
    if (numeros) return;
    fetch('/api/tigre-fc/convites', { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { if (d?.logado && !d.erro) setN(d as NumerosConvite); }).catch(() => undefined);
  }, [numeros]);
  const total = n ? n.xpEntrada + n.xpAtivo : 100;
  const texto = `Bora jogar o Tigre FC comigo? 🐯 É um fantasy saboouurr Cartola 🫰 só do Novorizontino: escala o time, crava o placar e sobe de patente. 100% grátis, não é bet nem aposta.\n${comOrigem(link, 'whatsapp', 'convite')}`;
  const copiar = async () => { try { await navigator.clipboard.writeText(comOrigem(link, 'link', 'convite')); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { /* sem permissão */ } };
  return (
    <section className="relative mt-3 overflow-hidden border border-green-500/40 bg-[#05100a] p-4 sm:p-5" style={{ clipPath: corte(16) }}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-black uppercase italic">Chame a turma</h2>
        {n?.selo && <span className="text-[10px] font-black uppercase tracking-widest text-green-400">🎖️ {n.selo}</span>}
      </div>
      <p className="mt-1 text-sm text-zinc-300">Cada amigo que entrar e jogar pelo seu link: <b className="text-green-400">até +{total} XP pra você</b> e +{n?.xpAmigo ?? 50} pra ele.</p>
      {n && n.entraram > 0 && (
        <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
          Seus convocados: <span className="text-green-400">{n.ativos} jogando</span>{n.esperando > 0 && <> · {n.esperando} esperando a estreia</>}
        </p>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer"
          className="flex items-center justify-center rounded-xl bg-green-500 py-3 text-[11px] font-black uppercase tracking-widest text-black">Convidar no WhatsApp</a>
        <button type="button" onClick={copiar} className="rounded-xl border border-white/20 py-3 text-[11px] font-black uppercase tracking-widest text-white">{copiado ? 'Link copiado ✓' : 'Copiar meu link'}</button>
      </div>
      <p className="mt-3 text-[11px] text-zinc-500">+{n?.xpEntrada ?? 25} quando o amigo entra e +{n?.xpAtivo ?? 75} quando ele escala a primeira rodada ou faz 3 check-ins na semana. Vale para quem ainda não tem conta. Convite de liga também conta.</p>
    </section>
  );
}
