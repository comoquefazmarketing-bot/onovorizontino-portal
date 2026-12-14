'use client';
// Escolha do plano de apoio. Com link do Mercado Pago, registra o interesse (para casar o pagamento com o perfil)
// e leva o torcedor ao checkout da assinatura; sem link, entra na lista de espera.
import { useEffect, useState } from 'react';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';

export type Plano = { id: string; nome: string; preco: string; destaque?: boolean; itens: string[]; link?: string };
export default function ApoieForm({ planos }: { planos: Plano[] }) {
  const [info, setInfo] = useState<{ total: number; meu: string | null; logado: boolean } | null>(null);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { fetch('/api/apoie', { cache: 'no-store' }).then((r) => r.json()).then(setInfo).catch(() => undefined); }, []);
  const escolher = async (plano: string) => {
    const link = planos.find((p) => p.id === plano)?.link;
    const r = await fetch('/api/apoie', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plano, email }) })
      .then((x) => x.json()).catch(() => null) as { ok?: boolean; motivo?: string } | null;
    if (link) {
      if (r?.ok) { setMsg('Abrindo o Mercado Pago…'); window.location.assign(link); }
      else setMsg(r?.motivo ?? 'Não deu agora. Tente de novo.');
      return;
    }
    if (r?.ok) { setInfo((i) => (i ? { ...i, meu: plano, total: i.meu ? i.total : i.total + 1 } : i)); setMsg('Você está na lista! Vamos avisar assim que o apoio abrir.'); }
    else setMsg(r?.motivo ?? 'Não deu agora. Tente de novo.');
  };
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-3">
        {planos.map((p) => (
          <div key={p.id} className={`flex flex-col rounded-3xl border p-6 ${p.destaque ? 'border-[#F5C400] bg-gradient-to-b from-[#F5C400]/20 to-transparent' : 'border-white/10 bg-white/[.03]'}`}>
            {p.destaque && <span className="mb-2 w-fit rounded-sm bg-[#F5C400] px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-black">Mais escolhido</span>}
            <h3 className="text-2xl font-black uppercase italic">{p.nome}</h3>
            <p className="mt-1 text-3xl font-black text-[#F5C400]">{p.preco}<span className="text-sm text-zinc-400">/mês</span></p>
            <ul className="mt-4 flex-1 space-y-2 text-sm text-zinc-300">{p.itens.map((i) => <li key={i}>✓ {i}</li>)}</ul>
            <button type="button" onClick={() => escolher(p.id)} disabled={!info?.logado && !email}
              className={`mt-6 py-3 text-[12px] font-black uppercase tracking-widest disabled:opacity-40 ${info?.meu === p.id ? 'bg-green-500 text-black' : 'bg-[#F5C400] text-black hover:bg-white'}`}>
              {p.link ? `Apoiar com ${p.preco}/mês` : info?.meu === p.id ? '✓ Na lista de espera' : 'Entrar na lista'}
            </button>
          </div>
        ))}
      </div>
      {info && !info.logado && (
        <div className="mx-auto mt-6 max-w-md text-center">
          <p className="text-sm text-zinc-400">Entre com o Google (o selo já vai para o seu perfil do Tigre FC) ou deixe seu e-mail e escolha o plano.{planos.some((p) => p.link) ? ' Use o mesmo e-mail da sua conta do Mercado Pago, para a gente reconhecer o seu apoio.' : ''}</p>
          <BotaoGoogle volta="/apoie" texto="Entrar com Google" className="mt-3" />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ou seu@email.com" className="mt-3 w-full rounded-lg border border-white/15 bg-black px-4 py-3 text-white" />
        </div>
      )}
      {msg && <p role="status" className="mt-4 text-center font-bold text-[#F5C400]">{msg}</p>}
      {info && info.total > 0 && <p className="mt-4 text-center text-[11px] font-bold uppercase tracking-widest text-zinc-500">{info.total} {info.total === 1 ? 'torcedor já está' : 'torcedores já estão'} na lista</p>}
    </div>
  );
}
