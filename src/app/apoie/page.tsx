// Apoiador do Portal: modelo de apoio recorrente (inspirado em The Athletic/Patreon). Por enquanto, lista de espera sem cobrança.
import type { Metadata } from 'next';
import ApoieForm, { type Plano } from '@/components/portal/ApoieForm';

export const metadata: Metadata = {
  title: 'Apoie o Portal O Novorizontino | Jornalismo independente do Tigre',
  description: 'Seja Apoiador do Portal O Novorizontino: selo no perfil do Tigre FC, patente exclusiva, liga de apoiadores e conteúdo antecipado.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/apoie' },
};

const PLANOS: Plano[] = [
  { id: 'apoiador', nome: 'Apoiador', preco: 'R$ 5', itens: ['Selo de Apoiador no perfil do Tigre FC', 'Seu nome no mural de apoiadores', 'Ajuda a manter o portal independente'] },
  { id: 'resenha', nome: 'Sócio da Resenha', preco: 'R$ 10', destaque: true, itens: ['Tudo do Apoiador', 'Patente exclusiva no Tigre FC', 'Liga dos Apoiadores com premiação simbólica', 'Bastidores e análises antes de todo mundo'] },
  { id: 'camisa12', nome: 'Camisa 12', preco: 'R$ 20', itens: ['Tudo do Sócio da Resenha', 'Vota nas pautas especiais do portal', 'Card exclusivo de Camisa 12 no perfil', 'Agradecimento nas transmissões e vídeos'] },
];

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] pb-20 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,196,0,.2),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 py-14 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Jornalismo independente do Tigre</p>
          <h1 className="mt-2 text-5xl font-black uppercase italic tracking-tighter md:text-6xl">Apoie o Portal</h1>
          <p className="mx-auto mt-4 max-w-xl text-zinc-300">O Portal O Novorizontino e o Tigre FC são feitos por torcedor, para torcedor, e seguem gratuitos. O apoio mensal vai ajudar a ir mais longe: mais cobertura no estádio, mais vídeos e mais novidades no jogo.</p>
          <p className="mt-3 text-sm font-bold text-[#F5C400]">Lista de espera: ninguém paga nada agora. Vamos avisar quando o apoio abrir.</p>
        </div>
      </section>
      <div className="mx-auto max-w-5xl px-4 pt-10"><ApoieForm planos={PLANOS} /></div>
    </main>
  );
}
