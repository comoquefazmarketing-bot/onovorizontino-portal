import type { Metadata } from 'next';
import Link from 'next/link';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';

export const metadata: Metadata = { title: 'Entrar | Tigre FC', robots: { index: false } };

const ERROS: Record<string, string> = {
  config: 'O login está sendo ligado agora. Volte em alguns minutos.',
  cancelado: 'Login cancelado. Quando quiser, é só tentar de novo.',
  'sessao-expirada': 'O tempo do login expirou. Tente de novo.',
  google: 'O Google não respondeu. Tente de novo em instantes.',
  banco: 'Nosso servidor não respondeu. Tente de novo em instantes.',
  bloqueado: 'Esta conta está bloqueada no Tigre FC.',
  'muitas-tentativas': 'Muitas tentativas de login seguidas. Espere alguns minutos.',
};

const VANTAGENS = [
  ['⚡', 'XP e patentes', 'Do Filhote ao Imortal: cada ação no portal sobe seu nível.'],
  ['🎯', 'Missões da semana', 'Complete as 3 e abra o baú de +100 XP.'],
  ['🏆', 'Ranking da pré-temporada', 'Quem chega na frente na estreia do Paulistão?'],
  ['🐯', 'Selo de Fundador', 'Quem jogar a estreia do FURIA Novorizontino leva um selo que nunca mais volta.'],
];

export default async function Entrar({ searchParams }: { searchParams: Promise<{ erro?: string; volta?: string }> }) {
  const { erro, volta } = await searchParams;
  return (
    <main className="relative min-h-[calc(100dvh-var(--shell-top))] overflow-hidden bg-black text-white">
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/85 to-black" />
      <div className="relative mx-auto flex max-w-md flex-col items-center px-6 py-14 text-center">
        <img src="/img/tigre-fc-icone-192.webp" alt="Tigre FC" className="h-24 w-24 rounded-full shadow-[0_0_60px_rgba(245,196,0,.35)]" />
        <p className="mt-6 text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Tigre FC · Temporada 2027</p>
        <h1 className="mt-3 text-4xl font-black uppercase italic leading-none tracking-tighter">Entre em campo</h1>
        <p className="mt-4 text-zinc-400">Uma conta, um toque. Usamos só seu nome, e-mail e foto do Google.</p>

        {erro && ERROS[erro] && (
          <p role="alert" className="mt-6 w-full rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{ERROS[erro]}</p>
        )}

        <BotaoGoogle volta={volta} className="mt-8 w-full" />

        <ul className="mt-10 w-full space-y-3 text-left">
          {VANTAGENS.map(([icone, titulo, texto]) => (
            <li key={titulo} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[.04] p-4 backdrop-blur">
              <span className="text-2xl" aria-hidden>{icone}</span>
              <div>
                <p className="text-sm font-black uppercase italic">{titulo}</p>
                <p className="text-sm text-zinc-400">{texto}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 text-xs leading-relaxed text-zinc-500">
          Ao entrar você aceita os <Link href="/termos-de-uso" className="text-yellow-500">Termos de Uso</Link> e a{' '}
          <Link href="/politica-de-privacidade" className="text-yellow-500">Política de Privacidade</Link>. O Tigre FC é
          recreativo: sem apostas e sem dinheiro.
        </p>
      </div>
    </main>
  );
}
