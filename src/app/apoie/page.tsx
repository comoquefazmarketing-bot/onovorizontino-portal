// Apoiador do Portal: apoio recorrente (inspirado em The Athletic/Patreon), cobrado por assinatura do Mercado Pago.
// Cada plano usa o link de assinatura criado no painel do Mercado Pago (variáveis APOIE_MP_APOIADOR, APOIE_MP_RESENHA
// e APOIE_MP_CAMISA12). Sem o link, o plano continua como lista de espera, sem cobrança.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import ApoieForm, { type Plano } from '@/components/portal/ApoieForm';
import PixApoio from '@/components/portal/PixApoio';

import { CHAVE_PIX } from '@/data/apoie';

export const metadata: Metadata = {
  title: 'Apoie o Portal O Novorizontino | Jornalismo independente do Tigre',
  description: 'Seja Apoiador do Portal O Novorizontino: selo no perfil do Tigre FC, patente exclusiva, liga de apoiadores e conteúdo antecipado.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/apoie' },  ...compartilhamento({ titulo: 'Apoie o Portal O Novorizontino', descricao: 'Seja Apoiador do Portal O Novorizontino: selo no perfil do Tigre FC, patente exclusiva, liga de apoiadores e conteúdo antecipado.', url: 'https://www.onovorizontino.com.br/apoie' }),
};

const PLANOS: Plano[] = [
  { id: 'apoiador', nome: 'Apoiador', preco: 'R$ 5', itens: ['Selo de Apoiador no perfil do Tigre FC', 'Seu nome no mural de apoiadores', 'Ajuda a manter o portal independente'] },
  { id: 'resenha', nome: 'Sócio da Resenha', preco: 'R$ 10', destaque: true, itens: ['Tudo do Apoiador', 'Patente exclusiva no Tigre FC', 'Liga dos Apoiadores com premiação simbólica', 'Bastidores e análises antes de todo mundo'] },
  { id: 'camisa12', nome: 'Camisa 12', preco: 'R$ 20', itens: ['Tudo do Sócio da Resenha', 'Vota nas pautas especiais do portal', 'Card exclusivo de Camisa 12 no perfil', 'Agradecimento nas transmissões e vídeos'] },
];

// Só aceita links do próprio Mercado Pago (o botão leva o torcedor direto para o checkout de assinatura).
function linkMp(v?: string) {
  const u = (v ?? '').trim();
  return /^https:\/\/(www\.mercadopago\.com\.br|mpago\.la|mpago\.li)\//.test(u) ? u : undefined;
}

export const revalidate = 3600;

export default function Page() {
  const links: Record<string, string | undefined> = {
    apoiador: linkMp(process.env.APOIE_MP_APOIADOR),
    resenha: linkMp(process.env.APOIE_MP_RESENHA),
    camisa12: linkMp(process.env.APOIE_MP_CAMISA12),
  };
  const planos = PLANOS.map((p) => ({ ...p, link: links[p.id] }));
  const aberto = planos.some((p) => p.link);
  return (
    <main className="min-h-screen bg-[#050505] pb-20 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,196,0,.2),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 py-14 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Jornalismo independente do Tigre</p>
          <h1 className="mt-2 text-5xl font-black uppercase italic tracking-tighter md:text-6xl">Apoie o Portal</h1>
          <p className="mx-auto mt-4 max-w-xl text-zinc-300">O Portal O Novorizontino e o Tigre FC são feitos por torcedor, para torcedor, e seguem gratuitos. O apoio mensal vai ajudar a ir mais longe: mais cobertura no estádio, mais vídeos e mais novidades no jogo.</p>
          <p className="mt-3 text-sm font-bold text-[#F5C400]">{aberto
            ? 'Assinatura mensal pelo Mercado Pago, no cartão. Dá para cancelar quando quiser, direto no Mercado Pago.'
            : 'Lista de espera: ninguém paga nada agora. Vamos avisar quando o apoio abrir.'}</p>
        </div>
      </section>
      <div id="planos" className="mx-auto max-w-5xl scroll-mt-24 px-4 pt-10"><ApoieForm planos={planos} /><PixApoio chave={CHAVE_PIX} /></div>
    </main>
  );
}
