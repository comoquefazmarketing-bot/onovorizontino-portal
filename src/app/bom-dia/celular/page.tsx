// Página do link "Quero no celular" do e-mail do Bom dia, Tigre: o assinante deixa o celular sem precisar de conta.
import type { Metadata } from 'next';
import CelularPeloEmail from './CelularPeloEmail';

export const metadata: Metadata = { title: 'Torcedor conectado · Bom dia, Tigre', robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ e?: string; t?: string }> }) {
  const { e = '', t = '' } = await searchParams;
  return (
    <main className="mx-auto min-h-[70vh] max-w-md px-5 py-10 text-white">
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">☀️ Bom dia, Tigre · missão especial</p>
      <h1 className="mt-1 text-4xl font-black uppercase italic leading-none">Torcedor <span className="text-yellow-400">conectado</span></h1>
      <p className="mt-3 text-sm text-zinc-300">Receba no celular o que importa do Tigre: escalação, gol e contratação. Quando você entrar no Tigre FC com este mesmo e-mail, ganha <b className="text-yellow-400">+100 XP</b>.</p>
      <div className="mt-6"><CelularPeloEmail e={e} t={t} /></div>
    </main>
  );
}
