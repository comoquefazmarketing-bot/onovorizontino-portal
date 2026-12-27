'use client';
// Inscrição no Bom dia, Tigre por e-mail (com consentimento explícito, LGPD).
import { useState } from 'react';

export default function InscricaoBomDia({ origem = 'site' }: { origem?: string }) {
  const [email, setEmail] = useState('');
  const [aceito, setAceito] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, aceito, origem }) })
      .then((x) => x.json()).catch(() => null) as { ok?: boolean; motivo?: string } | null;
    setMsg(r?.ok ? { ok: true, t: 'Pronto! Amanhã cedo o Bom dia, Tigre chega no seu e-mail.' } : { ok: false, t: r?.motivo ?? 'Não deu agora. Tente de novo.' });
  };
  if (msg?.ok) return (
    <div className="rounded-2xl border border-green-500/40 bg-green-500/10 p-4 text-center">
      <p className="font-bold text-green-300">{msg.t}</p>
      <a href="/tigre-fc/perfil#torcedor-conectado" className="mt-3 inline-block bg-[#F5C400] px-4 py-2.5 text-[12px] font-black uppercase tracking-widest text-black">📲 Quer no celular também? +100 XP</a>
      <p className="mt-2 text-[11px] text-zinc-400">Missão especial do Tigre FC. Pode pular, o e-mail já está garantido.</p>
    </div>
  );
  return (
    <form onSubmit={enviar} className="rounded-2xl border border-[#F5C400]/40 bg-gradient-to-br from-[#F5C400]/10 to-transparent p-5">
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">Grátis, todo dia às 7h</p>
      <h3 className="mt-1 text-xl font-black uppercase italic text-white">Receba o Bom dia, Tigre no e-mail</h3>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" maxLength={200}
          className="flex-1 rounded-lg border border-white/15 bg-black px-4 py-3 text-white placeholder:text-zinc-600 focus:border-[#F5C400] focus:outline-none" />
        <button type="submit" className="rounded-lg bg-[#F5C400] px-5 py-3 text-[12px] font-black uppercase tracking-widest text-black hover:bg-white">Quero receber</button>
      </div>
      <label className="mt-3 flex items-start gap-2 text-xs text-zinc-400">
        <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} className="mt-0.5" />
        <span>Aceito receber o resumo diário do Portal O Novorizontino por e-mail. Posso cancelar quando quiser pelo link no próprio e-mail. Veja a <a href="/politica-de-privacidade" className="underline">Política de Privacidade</a>.</span>
      </label>
      {msg && <p className="mt-2 text-sm font-bold text-red-400">{msg.t}</p>}
    </form>
  );
}
