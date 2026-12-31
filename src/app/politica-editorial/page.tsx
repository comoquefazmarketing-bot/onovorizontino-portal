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
  ['Independência', 'O Portal O Novorizontino é um veículo independente da torcida. Não tem vínculo com o FURIA Novorizontino, com a FURIA ou com a Federação Paulista, e nenhum deles aprova o que publicamos. Se um dia houver parceria comercial com o clube ou com a FURIA, ela será informada nesta página.'],
  ['Apuração e fontes', 'Toda informação traz a fonte: comunicado oficial, entrevista, documento público ou veículo de imprensa. Quando a notícia nasce de outro veículo, ele é citado e, sempre que possível, linkado. Fatos confirmados, negociações em andamento e especulações aparecem separados, com o grau de certeza de cada um.'],
  ['Mercado da bola, boatos e especulações', 'Boato não vira notícia sem checagem. Especulação só é publicada com a origem identificada e com o aviso de que não há confirmação do clube. Negociação em andamento é tratada como em andamento até o anúncio oficial. Quando checamos uma história e ela não se sustenta, publicamos a checagem.'],
  ['Informação nova, matéria nova', 'Quando um assunto avança, publicamos uma nova matéria com a informação nova, em vez de reescrever a anterior. Assim o leitor vê a sequência dos fatos, e cada texto mostra o que se sabia na data em que foi publicado.'],
  ['Opinião', 'Textos de opinião aparecem marcados como Opinião e representam a visão de quem assina, não a do clube.'],
  ['Curadoria e edição humana', `O portal é conduzido por jornalista com registro profissional. A escolha das pautas, a apuração com as fontes, a checagem e a edição final são feitas pelo jornalista responsável, ${JR.nome} (MTE ${JR.registro}), que aprova reportagens, análises, entrevistas e qualquer especulação de mercado antes da publicação e responde por todo o conteúdo do portal. Ferramentas de inteligência artificial são usadas só como apoio: pesquisa, organização de dados, revisão de texto e produção de artes.`],
  ['Publicação automática', 'Para chegar mais rápido, dois tipos de texto podem ser publicados de forma automática: (1) a narração lance a lance e a matéria de resultado dos jogos do Tigre, feitas a partir dos dados da partida; e (2) notas curtas sobre fatos oficiais, anunciados pelo clube, pela FURIA ou pelas federações, ou confirmados por mais de um veículo de imprensa. Antes de publicar, cada notícia passa por um termômetro que avalia a fonte, a confirmação e a relevância; boatos, especulações e notícias das categorias de base nunca são publicados automaticamente. O texto automático usa apenas o que está na fonte, que é sempre citada. Todo conteúdo automático é revisado pela redação depois de publicado, várias vezes ao dia.'],
  ['Imagens e categorias de base', 'Fotos e vídeos de terceiros são creditados aos autores. Não publicamos imagens que identifiquem crianças nem destacamos individualmente atletas menores de idade das categorias de base. Não criamos imagens falsas de pessoas reais. Pedidos de retirada são atendidos pela página de créditos e direitos de imagem.'],
  ['Publicidade, patrocínio e apoio dos leitores', 'Anunciantes, patrocinadores e apoiadores não interferem nas notícias. Conteúdo patrocinado, quando houver, aparece identificado como tal. O apoio dos leitores, pelos planos mensais ou por Pix, ajuda a manter o portal e não compra cobertura.'],
  ['Correções e direito de resposta', 'Quando erramos um fato, corrigimos o erro e registramos a correção na página de Correções, com data e explicação. Erros em textos automáticos seguem a mesma regra. Pessoas e instituições citadas podem pedir espaço para resposta pelo e-mail da redação.'],
];

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <div className="mx-auto max-w-3xl px-4 pt-10">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter md:text-5xl">Política editorial</h1>
        <p className="mt-4 text-zinc-300">Como apuramos, checamos, corrigimos e publicamos as notícias do FURIA Novorizontino.</p>
        <p className="mt-2 text-xs font-bold uppercase tracking-widest text-zinc-500">Atualizada em 14 de dezembro de 2026</p>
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
