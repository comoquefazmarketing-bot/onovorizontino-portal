// Server Component — "horário e onde assistir" de cada jogo, em HTML desde o servidor (a Central do Jogo carrega
// no navegador, e o Google precisa ler data, horário, local e transmissão sem esperar o JavaScript).
// Só aparece antes do apito. Horário e transmissão só entram quando forem oficiais; até lá, a página diz isso.
import Link from 'next/link';
import { CLUBE } from '@/data/clube';

type Props = {
  confronto: string; competicao: string; rodada: number; inicio: string; horarioConfirmado: boolean;
  local: string | null; mando: 'casa' | 'fora'; transmissao?: string | null;
};

const TZ = 'America/Sao_Paulo';

export default function GuiaDoJogo(p: Props) {
  const d = new Date(p.inicio);
  const dia = d.toLocaleDateString('pt-BR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const hora = d.toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const local = p.local ?? (p.mando === 'casa' ? 'Jorjão · Novo Horizonte' : null);
  const itens: [string, string][] = [
    ['Data', dia],
    ['Horário', p.horarioConfirmado ? `${hora} (Brasília)` : 'A confirmar pela FPF'],
    ['Local', local ?? 'A confirmar'],
    ['Onde assistir', p.transmissao || 'Transmissão ainda não anunciada'],
  ];
  return (
    <section className="border-b border-white/10 bg-[#050505] text-white">
      <div className="mx-auto max-w-3xl px-4 pb-6 pt-6">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">{p.competicao} · {p.rodada}ª rodada</p>
        <h1 className="mt-2 text-2xl font-black uppercase italic leading-tight md:text-3xl">{p.confronto}: horário e onde assistir</h1>
        <dl className="mt-4 grid grid-cols-2 gap-2">
          {itens.map(([rotulo, valor]) => (
            <div key={rotulo} className="rounded-xl border border-white/10 bg-white/[.03] px-3 py-2.5">
              <dt className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{rotulo}</dt>
              <dd className="mt-0.5 text-sm font-bold first-letter:uppercase text-white">{valor}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-zinc-400">
          {!p.horarioConfirmado || !p.transmissao
            ? 'Esta página é atualizada assim que a FPF e as emissoras confirmarem horário e transmissão. '
            : ''}
          No dia do jogo, o lance a lance do {CLUBE} fica aqui, ao vivo. <Link href="/tabela" className="font-bold text-[#F5C400] hover:underline">Veja a tabela completa</Link>.
        </p>
        {p.mando === 'casa' && (
          <div className="mt-4 rounded-xl border border-[#F5C400]/30 bg-[#F5C400]/[.06] px-3 py-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#F5C400]">Vem ao Jorjão?</p>
            <ul className="mt-1.5 space-y-1 text-sm font-bold">
              <li><Link href="/noticias/como-chegar-novo-horizonte-jorjao-carro-onibus-aviao" className="text-white hover:text-[#F5C400] hover:underline">Como chegar a Novo Horizonte: carro, ônibus e avião</Link></li>
              <li><Link href="/noticias/onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto" className="text-white hover:text-[#F5C400] hover:underline">Onde se hospedar na cidade e na região</Link></li>
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
