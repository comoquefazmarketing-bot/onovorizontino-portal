// Convite da home para o escritório de vidro (/escritorio). Imagens paradas da própria cena 3D, que se revezam só com CSS:
// a home não carrega o 3D. O texto só promete o que a página entrega: olhar uma equipe de agentes de IA num espaço virtual.
import Image from 'next/image';
import Link from 'next/link';

const CENAS = [
  { src: '/img/escritorio/visita/studio.webp', nome: 'Game Studio' },
  { src: '/img/escritorio/visita/redacao.webp', nome: 'Redação' },
  { src: '/img/escritorio/visita/marketing.webp', nome: 'Marketing & Hype' },
];

export default function ConviteEscritorio() {
  return (
    <section aria-labelledby="convite-escritorio" className="mx-auto max-w-7xl px-4 py-12">
      <style>{`
        @keyframes ce-troca { 0%,30%{opacity:1} 36%,94%{opacity:0} 100%{opacity:1} }
        .ce-cena { opacity:0; animation:ce-troca 15s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .ce-cena { animation:none } .ce-cena:first-child { opacity:1 } }
      `}</style>
      <Link href="/escritorio" className="group grid overflow-hidden rounded-2xl border border-gold/30 bg-panel transition-colors hover:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan lg:grid-cols-[1.5fr_1fr]">
        <div className="relative aspect-[16/10] overflow-hidden bg-black lg:aspect-auto lg:min-h-[440px]" aria-hidden="true">
          {CENAS.map((c, i) => (
            <div key={c.src} className="ce-cena absolute inset-0" style={{ animationDelay: `${i * 5 - 15}s` }}>
              <Image src={c.src} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.03]" />
              <span className="absolute bottom-3 left-3 rounded-md bg-black/80 px-2.5 py-1 text-xs font-bold text-white">{c.nome}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
          <h2 id="convite-escritorio" className="text-balance text-3xl font-black leading-[1.05] text-white sm:text-4xl">Você acompanha o Tigre. <span className="text-gold">Agora veja quem trabalha por trás.</span></h2>
          <p className="text-base leading-relaxed text-ink/80">Trocamos as paredes por vidro. Espie a redação que segue o FURIA Novorizontino, o estúdio onde nascem os jogos do Tigre FC e a sala que pensa as marcas parceiras.</p>
          <span className="cta-gold-pulse mt-1 inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-center text-base font-black text-black sm:self-start">Espiar o escritório por dentro</span>
          <p className="text-sm text-muted">Grátis, sem cadastro, direto no navegador. Escritório virtual em 3D com a nossa equipe de agentes de IA.</p>
        </div>
      </Link>
    </section>
  );
}
