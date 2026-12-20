// Server Component — destaque "Nova era": a parceria FURIA × Novorizontino como o grande evento da home.
// Usa as artes de escudos fornecidas pelo portal (public/tigre-fc/novorizontino-furia*.png).
import Link from 'next/link';

const MARCOS = [
  { data: '07.11', ano: '2026', titulo: 'Acesso inédito', texto: 'Virada por 2 a 1 sobre o Fortaleza no Jorjão.' },
  { data: '14.11', ano: '2026', titulo: 'Campeão da Série B', texto: '1 a 0 no Criciúma e a taça vem para Novo Horizonte.' },
  { data: '26.11', ano: '2026', titulo: 'Parceria com a FURIA', texto: 'O clube passa a se chamar FURIA Novorizontino.' },
  { data: 'JAN', ano: '2027', titulo: 'Estreia do novo nome', texto: 'Paulistão, e depois a primeira Série A da história.' },
];

const DIVISAO = [
  { quem: 'Novorizontino', o_que: 'Futebol: elenco, comissão técnica e departamento de futebol' },
  { quem: 'FURIA', o_que: 'Marca, marketing, patrocínios, comunicação, conteúdo e comercial' },
];

export default function NovaEraFuria() {
  return (
    <section className="relative w-full overflow-hidden bg-black">
      {/* Fundo: camisa aurinegra com a pantera, escurecida */}
      <img src="/tigre-fc/novorizontino-furia-camisa.webp" alt="" aria-hidden loading="lazy"
        className="absolute inset-0 h-full w-full object-cover opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-b from-black via-black/70 to-black" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(245,196,0,.18),transparent_60%)]" />
      <div className="absolute inset-x-0 top-0 h-[3px] bg-yellow-500" />

      <div className="relative mx-auto max-w-6xl px-5 py-16 md:py-24">
        {/* Selo */}
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-yellow-500" />
          <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-[0.25em] text-yellow-500 sm:tracking-[0.45em]">Nova era · Temporada 2027</span>
          <span className="h-px w-10 bg-yellow-500" />
        </div>

        {/* Escudos frente a frente */}
        <div className="mx-auto mt-8 max-w-xl overflow-hidden rounded-2xl border border-white/10 shadow-[0_0_60px_rgba(245,196,0,.15)]">
          <img src="/tigre-fc/novorizontino-furia.webp" alt="Escudos do Grêmio Novorizontino e da FURIA" loading="lazy"
            className="block w-full" />
        </div>

        {/* Título: quebra em duas linhas, nunca estoura a largura */}
        <h2 className="mt-8 text-center font-black uppercase italic leading-[0.9] tracking-tighter text-white"
          style={{ fontSize: 'clamp(2.4rem, 7.5vw, 6rem)' }}>
          FURIA{' '}<br /><span className="text-yellow-500">Novorizontino</span>
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-center text-lg leading-relaxed text-zinc-300">
          Campeão da Série B e garantido na elite, o Grêmio Novorizontino anunciou parceria com a FURIA, organização brasileira
          conhecida mundialmente nos esports. O novo nome estreia em janeiro, no Paulistão.
        </p>

        {/* Quem cuida do quê */}
        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
          {DIVISAO.map((d) => (
            <div key={d.quem} className={`rounded-2xl border p-5 backdrop-blur ${d.quem === 'FURIA' ? 'border-white/25 bg-white/[.06]' : 'border-yellow-500/30 bg-yellow-500/[.06]'}`}>
              <div className={`text-[10px] font-black uppercase tracking-[0.3em] ${d.quem === 'FURIA' ? 'text-white' : 'text-yellow-500'}`}>{d.quem}</div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">{d.o_que}</p>
            </div>
          ))}
        </div>

        {/* Linha do tempo horizontal */}
        <ol className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Marcos da nova era">
          {MARCOS.map((m, i) => (
            <li key={m.titulo} className="relative rounded-2xl border border-white/10 bg-zinc-950/80 p-5">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black italic text-yellow-500">{m.data}</span>{' '}
                <span className="text-[10px] font-bold text-zinc-500">{m.ano}</span>{' '}
                <span aria-hidden className="ml-auto text-[10px] font-black text-white/20">0{i + 1}</span>
              </div>
              <p className="mt-2 text-lg font-black uppercase italic leading-tight text-white">{m.titulo}</p>
              <p className="mt-1 text-sm leading-relaxed text-zinc-400">{m.texto}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/noticias/novorizontino-anuncia-parceria-furia-novo-nome-2027"
            className="bg-yellow-500 px-6 py-4 text-[11px] font-black uppercase tracking-widest text-black transition-colors hover:bg-white">
            Entenda a parceria →
          </Link>
          <Link href="/noticias/novorizontino-campeao-serie-b-2026-acesso-serie-a"
            className="border border-white/20 px-6 py-4 text-[11px] font-black uppercase tracking-widest text-white transition-colors hover:border-yellow-500">
            Relembre o título
          </Link>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-yellow-500" />
    </section>
  );
}
