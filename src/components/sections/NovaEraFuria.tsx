// Server Component — faixa editorial "Nova Era": título da Série B, acesso e parceria com a FURIA.
// Cobertura independente: não usa escudo nem marca da FURIA (marca e comunicação do clube são geridas por ela).
import Link from 'next/link';

const MARCOS = [
  { data: '07.11.2026', titulo: 'Acesso inédito', texto: 'Virada por 2 a 1 sobre o Fortaleza no Jorjão garante o Tigre na Série A.' },
  { data: '14.11.2026', titulo: 'Campeão da Série B', texto: '1 a 0 sobre o Criciúma, fora de casa, e a taça vem para Novo Horizonte.' },
  { data: '26.11.2026', titulo: 'Parceria com a FURIA', texto: 'Clube anuncia acordo e passa a se chamar FURIA Novorizontino em 2027.' },
];

export default function NovaEraFuria() {
  return (
    <section className="relative w-full overflow-hidden bg-black border-y border-white/10">
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-yellow-500" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

        {/* Texto principal */}
        <div>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-[2px] bg-yellow-500" />
            <span className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.4em]">
              Nova era · Temporada 2027
            </span>
          </div>

          <h2
            className="font-black uppercase italic leading-none tracking-tighter text-white mb-6"
            style={{ fontSize: 'clamp(2.6rem, 6vw, 5.5rem)' }}
          >
            FURIA<br />
            <span className="text-yellow-500">NOVORIZONTINO.</span>
          </h2>

          <p className="text-zinc-300 text-lg leading-relaxed mb-4 max-w-xl">
            Campeão da Série B e garantido na elite, o Grêmio Novorizontino anunciou parceria com a FURIA.
            O clube estreia com o novo nome em janeiro, no Campeonato Paulista.
          </p>
          <p className="text-zinc-500 leading-relaxed mb-8 max-w-xl">
            A gestão do futebol continua com a diretoria atual. A FURIA assume marca, marketing,
            patrocínios, comunicação, conteúdo e desenvolvimento comercial.
          </p>

          <Link
            href="/noticias/novorizontino-anuncia-parceria-furia-novo-nome-2027"
            className="group inline-flex items-center gap-3 w-fit"
          >
            <div className="bg-yellow-500 group-hover:bg-white transition-colors px-6 py-3 flex items-center gap-3">
              <span className="text-black text-[11px] font-black uppercase tracking-widest">
                Entenda a parceria
              </span>
              <span className="text-black font-black transition-transform group-hover:translate-x-1 duration-300">→</span>
            </div>
          </Link>
        </div>

        {/* Linha do tempo */}
        <ol className="space-y-4" aria-label="Marcos de novembro de 2026">
          {MARCOS.map((m) => (
            <li key={m.data} className="border border-white/10 bg-zinc-950 p-5 flex gap-5 items-start">
              <span className="text-yellow-500 text-[10px] font-black uppercase tracking-widest whitespace-nowrap pt-1">
                {m.data}
              </span>
              <div>
                <p className="text-white font-black uppercase italic text-xl leading-tight">{m.titulo}</p>
                <p className="text-zinc-400 text-sm leading-relaxed mt-1">{m.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-yellow-500" />
    </section>
  );
}
