// Olheiro do Tigre FC — busca jogadores pelo nome e devolve foto, clube e posição.
// 1º: elenco do Novorizontino (fotos locais). 2º: TheSportsDB (base aberta de esportes).
// Defina BUSCA_JOGADOR_EXTERNA=off para usar só o elenco local.
import { NextRequest, NextResponse } from 'next/server';
import { ELENCO_2027, type Posicao } from '@/data/tigre-fc-2027';

export const revalidate = 86400;

// Chave própria (Patreon) em THESPORTSDB_KEY; sem ela, tenta as chaves públicas de teste
const CHAVES = [process.env.THESPORTSDB_KEY, '123', '3'].filter(Boolean) as string[];
const EXTERNA = process.env.BUSCA_JOGADOR_EXTERNA !== 'off';

export interface ResultadoJogador {
  id: string;
  nome: string;
  clube: string;
  posicao: Posicao;
  nacionalidade?: string;
  foto?: string; // sempre servida pelo proxy /api/tigre-fc/foto (mesma origem)
  fonte: 'elenco' | 'thesportsdb';
}

function normalizar(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function mapearPosicao(p?: string): Posicao {
  const t = (p ?? '').toLowerCase();
  if (t.includes('goal')) return 'GOL';
  if (t.includes('left-back') || t.includes('right-back') || t.includes('full') || t.includes('wing-back')) return 'LAT';
  if (t.includes('back') || t.includes('defen')) return 'ZAG';
  if (t.includes('defensive mid')) return 'VOL';
  if (t.includes('wing') || t.includes('forward') || t.includes('striker') || t.includes('attack')) return 'ATA';
  if (t.includes('mid')) return 'MEI';
  return 'ATA';
}

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (q.length < 3) return NextResponse.json({ resultados: [] });

  const nq = normalizar(q);
  const locais: ResultadoJogador[] = ELENCO_2027
    .filter((a) => normalizar(a.nome).includes(nq))
    .map((a) => ({ id: `elenco-${a.id}`, nome: a.nome, clube: 'FURIA Novorizontino', posicao: a.posicao, nacionalidade: undefined, foto: a.foto, fonte: 'elenco' }));

  let externos: ResultadoJogador[] = [];
  let externa: string = EXTERNA ? 'sem-resultado' : 'desligada';
  if (EXTERNA) {
    for (const chave of CHAVES) {
      try {
        const r = await fetch(`https://www.thesportsdb.com/api/v1/json/${chave}/searchplayers.php?p=${encodeURIComponent(q)}`, {
          next: { revalidate: 86400 },
          headers: { 'User-Agent': 'onovorizontino.com.br (Tigre FC)' },
          signal: AbortSignal.timeout(4000),
        });
        if (!r.ok) { externa = `http-${r.status}`; continue; }
        const d = (await r.json()) as { player?: Record<string, string | null>[] | null };
        const lista = (d.player ?? []).filter((p) => (p.strSport ?? '') === 'Soccer' && p.strStatus !== 'Retired');
        if (!lista.length) { externa = 'sem-resultado'; continue; }
        externa = 'ok';
        externos = lista.slice(0, 10).map((p) => {
          const img = p.strCutout || p.strRender || p.strThumb || '';
          return {
            id: `tsdb-${p.idPlayer}`,
            nome: p.strPlayer ?? q,
            clube: p.strTeam && p.strTeam !== '_Retired Soccer' ? p.strTeam : 'Sem clube',
            posicao: mapearPosicao(p.strPosition ?? undefined),
            nacionalidade: p.strNationality ?? undefined,
            foto: img ? `/api/tigre-fc/foto?u=${encodeURIComponent(img)}` : undefined,
            fonte: 'thesportsdb' as const,
          };
        });
        break;
      } catch (e) { externa = `erro-${(e as Error)?.name ?? 'rede'}`; }
    }
  }

  // Remove duplicados do Novorizontino que também vieram da base externa
  const nomesLocais = new Set(locais.map((l) => normalizar(l.nome)));
  const resultados = [...locais, ...externos.filter((e) => !(nomesLocais.has(normalizar(e.nome)) && /novorizontino/i.test(e.clube)))];
  return NextResponse.json({ resultados, externa });
}
