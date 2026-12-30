// Medição dos minijogos do Jorjão (Pênaltis, Faltas e Goleiro): partidas, sequência, tempo de placa legível e fluidez.
// Sem dado pessoal: "carga" é um código sorteado a cada abertura do jogo.
import { sql, sqlTransacao } from '@/lib/db';

export const MODOS_MINI = ['penalti', 'falta', 'goleiro'] as const;
export type ModoMini = (typeof MODOS_MINI)[number];
export type SessaoMini = { carga: string; modo: ModoMini; iniciadas: number; terminadas: number; acertos: number; melhor: number; tela: number; placa: number; fps: number; celular: boolean };

let pronto: Promise<void> | null = null;
const garantir = () => (pronto ??= sqlTransacao([
  { query: `CREATE TABLE IF NOT EXISTS tfc_minijogo (carga uuid PRIMARY KEY, modo text NOT NULL, criado_em timestamptz NOT NULL DEFAULT now(),
      iniciadas int NOT NULL DEFAULT 0, terminadas int NOT NULL DEFAULT 0, acertos int NOT NULL DEFAULT 0, melhor int NOT NULL DEFAULT 0,
      tela int NOT NULL DEFAULT 0, placa int NOT NULL DEFAULT 0, fps int NOT NULL DEFAULT 0, celular boolean NOT NULL DEFAULT false)` },
  { query: `CREATE INDEX IF NOT EXISTS tfc_minijogo_dia ON tfc_minijogo (criado_em)` },
]).then(() => undefined).catch((e) => { pronto = null; throw e; }));

const COLUNAS = ['iniciadas', 'terminadas', 'acertos', 'melhor', 'tela', 'placa'] as const;
const TETO: Record<(typeof COLUNAS)[number], number> = { iniciadas: 200, terminadas: 200, acertos: 1000, melhor: 1000, tela: 1800, placa: 1800 };
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Confere e limita o que veio do navegador; null se não servir. */
export function lerSessaoMini(b: Record<string, unknown>): SessaoMini | null {
  if (!UUID.test(String(b.carga ?? '')) || !MODOS_MINI.includes(b.modo as ModoMini)) return null;
  const num = (v: unknown, max: number) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
  const s = { carga: String(b.carga), modo: b.modo as ModoMini, fps: num(b.fps, 240), celular: b.celular === true } as SessaoMini;
  for (const c of COLUNAS) s[c] = num(b[c], TETO[c]);
  s.terminadas = Math.min(s.terminadas, s.iniciadas); s.placa = Math.min(s.placa, s.tela);
  return s;
}
/** A mesma abertura só cresce: o último envio completa os anteriores. */
export async function gravarSessaoMini(s: SessaoMini) {
  await garantir();
  await sql(`INSERT INTO tfc_minijogo (carga, modo, iniciadas, terminadas, acertos, melhor, tela, placa, fps, celular)
    VALUES ($1::uuid, $2, $3::int, $4::int, $5::int, $6::int, $7::int, $8::int, $9::int, $10::boolean)
    ON CONFLICT (carga) DO UPDATE SET ${COLUNAS.map((c) => `${c} = GREATEST(tfc_minijogo.${c}, EXCLUDED.${c})`).join(', ')}, fps = EXCLUDED.fps`,
  [s.carga, s.modo, s.iniciadas, s.terminadas, s.acertos, s.melhor, s.tela, s.placa, s.fps, String(s.celular)]);
}

export type ResumoMini = { modo: ModoMini; aberturas: number; jogaram: number; partidas: number; terminadas: number; repetiram: number; placa: number; tela: number; fpsCelular: number | null; lentos: number; celulares: number };
export async function resumoMini(dias = 7): Promise<ResumoMini[]> {
  await garantir();
  const l = await sql(`SELECT modo, count(*)::int AS aberturas, count(*) FILTER (WHERE iniciadas > 0)::int AS jogaram, sum(iniciadas)::int AS partidas, sum(terminadas)::int AS terminadas,
      count(*) FILTER (WHERE iniciadas > 1)::int AS repetiram, sum(placa)::int AS placa, sum(tela)::int AS tela,
      round(avg(fps) FILTER (WHERE celular AND fps > 0))::int AS fps, count(*) FILTER (WHERE celular AND fps BETWEEN 1 AND 29)::int AS lentos, count(*) FILTER (WHERE celular AND fps > 0)::int AS celulares
    FROM tfc_minijogo WHERE criado_em > now() - make_interval(days => $1::int) GROUP BY modo`, [dias]);
  return MODOS_MINI.map((modo) => { const x = l.find((y) => y.modo === modo), n = (k: string) => Number(x?.[k] ?? 0);
    return { modo, aberturas: n('aberturas'), jogaram: n('jogaram'), partidas: n('partidas'), terminadas: n('terminadas'), repetiram: n('repetiram'), placa: n('placa'), tela: n('tela'), fpsCelular: x?.fps ? Number(x.fps) : null, lentos: n('lentos'), celulares: n('celulares') }; });
}
