// Política editorial do portal (transparência para o leitor e para o Google: E-E-A-T).
import type { Metadata } from 'next';
import Link from 'next/link';
import { JORNALISTA_RESPONSAVEL as JR } from '@/data/expediente';

export const metadata: Metadata = {
  title: 'Política editorial | Portal O Novorizontino',
  description: 'Como o Portal O Novorizontino apura, checa, corrige e publica as notícias do FURIA Novorizontino.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/politica-editorial' },
};

const SECOES: [string, string][] = [
  ['Independência', 'O Portal O Novorizontino é um veículo independente da torcida. Não tem vínculo com o FURIA Novorizontino, com a FURIA ou com a Federação Paulista, e nenhum deles aprova o que publicamos.'],
  ['Apuração e fontes', 'Toda informação traz a fonte: comunicado oficial, entrevista, documento público ou veículo de imprensa. Quando a notícia nasce de outro veículo, ele é citado e, sempre que possível, linkado. Fatos confirmados, negociações em andamento e especulações aparecem separados, com o grau de certeza de cada um.'],
  ['Boatos e especulações', 'Boato não vira notícia sem checagem. No mercado da bola, só publicamos especulação com a origem identificada e deixamos claro que não há confirmação do clube. Quando checamos uma história e ela não se sustenta, publicamos a checagem.'],
  ['Opinião', 'Textos de opinião aparecem marcados como Opinião e representam a visão de quem assina, não a do clube.'],
  ['Uso de inteligência artificial', `Ferramentas de inteligência artificial ajudam na pesquisa, na organização de dados, na redação de rascunhos e na produção de artes. Nenhuma matéria é publicada sem a revisão e a aprovação do jornalista responsável, ${JR.nome} (MTE ${JR.registro}), que responde pelo conteúdo.`],
  ['Imagens', 'Fotos e vídeos de terceiros são creditados aos autores. Não publicamos imagens que identifiquem crianças e não criamos imagens falsas de pessoas reais. Pedidos de retirada são atendidos pela página de créditos e direitos de imagem.'],
  ['Publicidade e patrocínio', 'Anunciantes e patrocinadores não interferem nas notícias. Conteúdo patrocinado, quando houver, aparece identificado como tal.'],
  ['Correções e direito de resposta', 'Quando erramos, corrigimos o texto e registramos a correção na página de Correções, com data e explicação. Pessoas e instituições citadas podem pedir espaço para resposta pelo e-mail da redação.'],
];

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <div className="mx-auto max-w-3xl px-4 pt-10">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter md:text-5xl">Política editorial</h1>
        <p className="mt-4 text-zinc-300">Como apuramos, checamos, corrigimos e publicamos as notícias do FURIA Novorizontino.</p>
        {SECOES.map(([t, p]) => (
          <section key={t} className="mt-8">
            <h2 className="text-xl font-black uppercase italic text-[#F5C400]">{t}</h2>
            <p className="mt-2 leading-relaxed text-zinc-300">{p}</p>
          </section>
        ))}
        <p className="mt-10 text-sm text-zinc-400">
          Jornalista responsável: <Link className="text-[#F5C400]" href="/autor/felipe-makarios">{JR.nome}</Link> · Registro Profissional MTE {JR.registro}. Veja também o <Link className="text-[#F5C400]" href="/expediente-portal-o-novorizontino">expediente</Link>, as <Link className="text-[#F5C400]" href="/correcoes">correções</Link> e os <Link className="text-[#F5C400]" href="/creditos-e-direitos-de-imagem">créditos de imagem</Link>.
        </p>
      </div>
    </main>
  );
}
