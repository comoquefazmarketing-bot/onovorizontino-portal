import Link from 'next/link';

// Faixa de créditos no rodapé de todas as páginas do Tigre FC: deixa claro que o jogo é da torcida
// e de onde vêm fotos, escudos e dados. Detalhes em /creditos-e-direitos-de-imagem.
export default function CreditosTigreFc() {
  return (
    <footer className="mx-auto max-w-3xl px-5 pb-8 pt-10 text-center text-[11px] leading-relaxed text-zinc-500">
      <p>
        <strong className="text-zinc-400">Tigre FC</strong> é um jogo gratuito e independente da torcida, feito pelo Portal O Novorizontino.
        Não é oficial e não tem vínculo com o FURIA Novorizontino nem com a FURIA.
      </p>
      <p className="mt-2">
        Fotos dos atletas: divulgação do clube (site oficial do FURIA Novorizontino) · Escudo e marcas: FURIA Novorizontino e FURIA,
        usados só para identificar o time · Dados das partidas: ESPN
      </p>
      <p className="mt-2">
        <Link href="/creditos-e-direitos-de-imagem#tigre-fc" className="font-bold text-yellow-500/80 underline-offset-2 hover:underline">
          Fontes, créditos e pedidos de retirada
        </Link>
      </p>
    </footer>
  );
}
