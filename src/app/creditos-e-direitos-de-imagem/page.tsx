import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Créditos e direitos de imagem | Portal O Novorizontino',
  description: 'De onde vêm as imagens, os dados e as informações do Portal O Novorizontino e do Tigre FC, de quem são as marcas e como pedir correção ou retirada.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/creditos-e-direitos-de-imagem' },
  openGraph: {
    title: 'Créditos e direitos de imagem | Portal O Novorizontino',
    description: 'Como creditamos fotos, artes, vídeos e marcas, e como pedir correção ou retirada.',
    url: 'https://www.onovorizontino.com.br/creditos-e-direitos-de-imagem',
    type: 'website',
  },
};

const SECOES: { id?: string; titulo: string; conteudo: string }[] = [
  {
    titulo: '1. Nosso compromisso',
    conteudo: `O Portal O Novorizontino é um veículo independente da torcida. Toda imagem que não é produção própria aparece com o crédito do autor ou da fonte, e é usada só para informar: nunca para vender produto nem para sugerir que o clube, a FURIA ou os atletas patrocinam o portal.

Se você é dono de uma imagem ou marca publicada aqui e quer corrigir o crédito ou pedir a retirada, veja o item 7: atendemos rápido.

Jornalista responsável: Felipe Makarios (Felipe Tadeu da Motta), Registro Profissional MTE 0100721/SP.`,
  },
  {
    titulo: '2. De onde vêm as imagens',
    conteudo: `• Produção própria: artes, montagens e cards criados pelo portal e pelo Tigre FC.
• Fotos oficiais de divulgação do clube: creditadas ao fotógrafo e ao clube (por exemplo, "Foto: Higor Basso / Novorizontino").
• Imagens de entidades e agências: creditadas à fonte (por exemplo, "CBF/Divulgação").
• Artes de divulgação de terceiros, como organizadores de caravanas e eventos: creditadas a quem divulgou.
• Vídeos: exibidos pelo próprio player do YouTube, a partir do canal oficial de quem publicou. O vídeo, o áudio e os direitos continuam do canal.

O crédito aparece junto da imagem: na capa da matéria, no texto e nas artes de compartilhar.`,
  },
  {
    titulo: '3. Marcas e escudos',
    conteudo: `O nome e o escudo do FURIA Novorizontino (antigo Grêmio Novorizontino) pertencem ao clube. "FURIA" e os elementos visuais da FURIA pertencem à FURIA. Os escudos e nomes dos adversários pertencem aos respectivos clubes.

Usamos essas marcas apenas para identificar os times em notícias, tabelas, placares e no jogo da torcida, sem conotação comercial, como permite a Lei de Propriedade Industrial (Lei 9.279/1996, art. 132, IV). O portal não é oficial e não tem vínculo com o clube nem com a FURIA.`,
  },
  {
    id: 'tigre-fc',
    titulo: '4. Fotos, escudo e dados no Tigre FC',
    conteudo: `O Tigre FC é um jogo gratuito, sem apostas e sem dinheiro envolvido, feito pelo portal para a torcida. Não é oficial e não tem vínculo com o FURIA Novorizontino nem com a FURIA.

• Fotos dos atletas e da comissão técnica: fotos oficiais de divulgação publicadas pelo clube na página de elenco do site oficial (gremionovorizontino.com.br/elenco). Os direitos de imagem continuam dos atletas, do clube e dos fotógrafos.
• Escudo do FURIA Novorizontino e marca FURIA: pertencem aos titulares e aparecem só para identificar o time (ver item 3).
• Lista do elenco, números e posições: página oficial do clube, conferida a cada mudança.
• Placar, gols, cartões, substituições e minutos jogados, usados na pontuação: dados públicos da ESPN.
• Avatares, cards, arena e demais artes do jogo: produção própria.

Qualquer pedido do clube, da FURIA, de um atleta ou de seu representante sobre o uso da imagem é atendido prontamente, inclusive com a troca da foto por uma silhueta.`,
  },
  {
    titulo: '5. Fontes de informação',
    conteudo: `• Notícias: apuração própria, com entrevistas e documentos. Quando a informação vem de outro veículo, do clube ou de rede social, a fonte é citada no texto e, sempre que possível, com link.
• O radar de notícias que ajuda a redação acompanha o Google Notícias e o site oficial do clube. Ele só sugere pautas: nada é publicado sem revisão do jornalista responsável, e a nota sempre cita a fonte original.
• Rumores de mercado são tratados como rumores: com a fonte identificada e nunca apresentados como fato.
• Assistentes de IA ajudam na revisão, na organização de dados, em resumos de resultado gerados a partir dos dados da partida e no atendimento do Tigre FC (a "Duda"). As matérias apuradas e assinadas são do jornalista responsável.`,
  },
  {
    titulo: '6. Fotógrafos e criadores',
    conteudo: `Respeitamos o direito do autor de ter o nome indicado na obra (Lei 9.610/1998). Se você fez uma foto ou arte publicada aqui e o crédito está faltando ou errado, fale com a gente que corrigimos.`,
  },
  {
    titulo: '7. Como pedir correção ou retirada',
    conteudo: `Mande um e-mail para comoquefazmarketing@gmail.com ou uma mensagem no WhatsApp (17) 98803-1679 com:
• o link da página;
• qual imagem ou marca;
• quem você representa e o que precisa (corrigir o crédito ou retirar).

Respondemos em até 48 horas. Em pedidos de retirada feitos pelo titular, a imagem sai do ar enquanto o caso é analisado.`,
  },
  {
    titulo: '8. Uso do nosso conteúdo',
    conteudo: `Textos, artes e cards produzidos pelo portal podem ser compartilhados com crédito ao Portal O Novorizontino e link para a matéria original. As regras completas estão nos Termos de Uso.`,
  },
];

export default function CreditosPage() {
  const dataAtualizacao = '9 de dezembro de 2026';

  return (
    <main
      className="min-h-screen bg-black text-white selection:bg-yellow-500 selection:text-black"
      style={{ fontFamily: "'Barlow Condensed', system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,400;0,600;0,700;0,900;1,700;1,900&display=swap');
      `}</style>

      {/* Botão voltar */}
      <div className="fixed top-6 left-5 z-50">
        <Link
          href="/"
          className="flex items-center gap-2 bg-black/50 hover:bg-yellow-500 border border-white/15 hover:border-yellow-500 backdrop-blur-md px-4 py-2 rounded-full text-white hover:text-black text-[10px] font-black uppercase tracking-widest transition-all duration-300"
        >
          ← Início
        </Link>
      </div>

      {/* Hero */}
      <header className="relative overflow-hidden pt-28 pb-16 px-6 text-center border-b border-white/5">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(245,196,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(245,196,0,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[250px] bg-yellow-500/6 blur-[80px] rounded-full" />

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-3 mb-6 px-5 py-2 rounded-full border border-yellow-500/30 bg-yellow-500/5">
            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
            <span className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em]">
              Respeito a quem cria
            </span>
          </div>

          <h1 className="text-5xl md:text-8xl font-black italic uppercase tracking-tighter leading-[0.85] mb-5">
            Créditos e <span className="text-yellow-500">direitos de imagem</span>
          </h1>

          <p className="text-zinc-400 text-base md:text-lg leading-relaxed max-w-xl mx-auto">
            Última atualização: <strong className="text-white">{dataAtualizacao}</strong>
          </p>
          <p className="text-zinc-500 text-sm mt-2">
            Portal O Novorizontino · Como Que Faz Marketing Digital LTDA · CNPJ 43.945.464/0001-83
          </p>
        </div>
      </header>

      {/* Conteúdo */}
      <div className="max-w-3xl mx-auto px-5 py-14 space-y-10">
        <p className="text-zinc-300 text-base leading-relaxed border-l-4 border-yellow-500 pl-5">
          Imagens, vídeos e marcas têm dono. Aqui explicamos como o <strong className="text-white">Portal O Novorizontino</strong> credita cada um e como pedir correção ou retirada.
        </p>

        {SECOES.map((secao) => (
          <section key={secao.titulo} id={secao.id} className="scroll-mt-24">
            <h2 className="text-xl md:text-2xl font-black italic uppercase tracking-tight text-yellow-500 mb-4 flex items-center gap-3">
              <span className="w-1 h-6 bg-yellow-500 rounded-full flex-shrink-0" />
              {secao.titulo}
            </h2>
            <div className="text-zinc-300 text-sm md:text-base leading-relaxed whitespace-pre-line pl-4">
              {secao.conteudo}
            </div>
          </section>
        ))}

        {/* Footer da página */}
        <footer className="pt-10 border-t border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <p className="text-zinc-600 text-xs font-bold uppercase tracking-widest">
              © {new Date().getFullYear()} Portal O Novorizontino · CNPJ 43.945.464/0001-83
            </p>
            <p className="text-zinc-700 text-xs mt-1">
              Dúvidas? comoquefazmarketing@gmail.com
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/termos-de-uso" className="text-zinc-600 hover:text-yellow-500 text-[10px] font-black uppercase tracking-widest transition-colors no-underline">
              Termos de Uso
            </Link>
            <Link href="/politica-de-privacidade" className="text-zinc-600 hover:text-yellow-500 text-[10px] font-black uppercase tracking-widest transition-colors no-underline">
              Privacidade
            </Link>
            <Link href="/expediente-portal-o-novorizontino" className="text-zinc-600 hover:text-yellow-500 text-[10px] font-black uppercase tracking-widest transition-colors no-underline">
              Expediente
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
