// Redação Reserva (pedido do Felipe, 02/01/2027: "os redatores são os mais importantes. Coloquem 2, 3 backups para eles
// não ficarem parados nunca"). Os redatores Igor, Dani e Beto são rotinas do Claude e param quando o limite do plano estoura.
// A reserva roda no próprio site, com a cadeia de IA Gemini → Claude pela API → AI Gateway da Vercel (src/lib/tigre-fc/ia.ts),
// e entra só quando nenhum redator deu sinal de vida há REDACAO_RESERVA_HORAS (padrão 3 h), das 9h às 23h.
// Sinal de vida: matéria nova no código (commit dos redatores) ou ronda/relatório deles na mesa do escritório.
//
// Camadas, nesta ordem, uma matéria por passada e no máximo uma a cada 60 min:
//   1. Texto pronto da Redação Quente (passou em tudo e esperava aprovação pela pausa do AdSense).
//   2. Redação Quente escrevendo agora: fato consumado confirmado por 2+ grandes portais.
//   3. Termômetro: anúncio oficial do clube (site oficial), faixa verde.
// Agendadores: cron da Vercel (/api/cron/redacao-reserva, 15 min) e, se ele falhar, o agendador do GitHub (10 min).
// Regra do Felipe (02/01): só sai sozinho o que é do FURIA Novorizontino, anúncio oficial ou confirmado por dois veículos,
// com as fontes citadas. Especulação e fonte única nunca saem por aqui. Teto de 10 matérias por dia somando todos.
// Desligar: REDACAO_RESERVA=off na Vercel, pausa da rede (Redação) no escritório, ou Redação Quente "desligada" no Radar.
import { sql, garantirSchema } from '@/lib/db';
import { kv, kvDisponivel } from '@/lib/kv';
import { materiasPublicadas } from '@/data/materias-estaticas';
import { todasMaterias } from '@/lib/materias-auto';
import { lerItensMesa } from '@/lib/escritorio-relatorios';
import { pausado } from '@/lib/rede/pausa';
import { iaDisponivel, provedorIa } from '@/lib/tigre-fc/ia';
import { mesmaNoticia } from '@/lib/termometro';
import { publicarVerdes } from '@/lib/publicacao-auto';
import { publicarEnsaioReserva, rodarQuente } from '@/lib/redacao-quente';
import { avisarResponsavel } from '@/lib/tigre-fc/duda';
import type { CategoriaRadar } from '@/lib/tigre-fc/radar';

const HORAS_SILENCIO = Math.max(1, Number(process.env.REDACAO_RESERVA_HORAS ?? 3) || 3);
const TETO_DIA = 10;
const INTERVALO_MIN = 60;
const HORA_INICIO = 9, HORA_FIM = 23;
const REDATORES = ['igor', 'dani', 'beto'];
const K_ULTIMA = 'redacao:reserva:ultima', K_TRAVA = 'redacao:reserva:trava';

export const reservaLigada = () => (process.env.REDACAO_RESERVA ?? 'on').trim().toLowerCase() !== 'off';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** "Tem que ter a ver com o nosso time" (Felipe, 02/01). */
export const sobreONossoTime = (t: string) => /novorizontino|\bfuria\b|\btigre\b|jorjao|jorge ismael/.test(norm(t));

const horaSP = () => Number(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hourCycle: 'h23' }));
const diaSP = (d: Date | number) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

/** Último sinal de vida dos redatores: matéria nova no código ou ronda/relatório na mesa. */
export async function sinalDosRedatores() {
  const agora = Date.now();
  const ultimaMateria = materiasPublicadas().reduce((max, m) => Math.max(max, Date.parse(m.criado_em) || 0), 0);
  let ultimaRonda = 0;
  try {
    for (const [k, v] of Object.entries(await lerItensMesa())) {
      if (!/^(ronda|rel)_/.test(k) || !REDATORES.some((r) => k.toLowerCase().includes(r)) || !v || typeof v !== 'object') continue;
      const em = Date.parse(String((v as Record<string, unknown>).em ?? ''));
      if (Number.isFinite(em) && em <= agora) ultimaRonda = Math.max(ultimaRonda, em);
    }
  } catch { /* sem mesa: vale só a matéria */ }
  const ultimo = Math.max(ultimaMateria, ultimaRonda);
  return { ultimaMateria: ultimaMateria ? new Date(ultimaMateria).toISOString() : null, ultimaRonda: ultimaRonda ? new Date(ultimaRonda).toISOString() : null,
    horasSemSinal: ultimo ? Math.round(((agora - ultimo) / 36e5) * 10) / 10 : null, parados: !ultimo || agora - ultimo > HORAS_SILENCIO * 36e5 };
}

async function publicadasHoje(): Promise<number> {
  const hoje = diaSP(Date.now());
  return (await todasMaterias()).filter((m) => Date.parse(m.criado_em) <= Date.now() && diaSP(Date.parse(m.criado_em)) === hoje).length;
}

/** Fila do Termômetro: só anúncio oficial do clube, faixa verde, do nosso time, sem base, não coberto em 48 h. */
async function filaOficial() {
  await garantirSchema();
  const recentes = (await todasMaterias()).filter((m) => Date.parse(m.criado_em) > Date.now() - 48 * 3600e3).map((m) => m.titulo);
  const linhas = await sql(`SELECT id, titulo, link, fonte, oficial, categoria, prioridade, furo, resumo, descricao, termometro
    FROM tfc_radar WHERE relevante AND oficial AND faixa = 'verde' AND publicado_slug IS NULL AND status <> 'descartado' AND categoria NOT IN ('base', 'boato')
     AND COALESCE(publicado_em, encontrado_em) > now() - interval '48 hours' ORDER BY termometro DESC LIMIT 20`);
  return linhas
    .filter((x) => sobreONossoTime(`${x.titulo} ${x.descricao ?? ''} ${x.resumo ?? ''} ${x.fonte ?? ''}`) && !recentes.some((t) => mesmaNoticia(t, x.titulo!)))
    .map((x) => ({
      id: x.id!, titulo: x.titulo!, link: x.link!, fonte: x.fonte!, oficial: true, categoria: x.categoria as CategoriaRadar, prioridade: Number(x.prioridade),
      furo: String(x.furo) === 't' || String(x.furo) === 'true', resumo: x.resumo ?? '', descricao: x.descricao ?? '', nota: Number(x.termometro), faixa: 'verde' as const, travas: [],
    }));
}

export type PassadaReserva = { feito: string; camada?: 1 | 2 | 3; slug?: string; sinal?: Awaited<ReturnType<typeof sinalDosRedatores>> };

/** Uma passada. ensaio = true: só diz o que faria, sem publicar nem gravar. */
export async function rodarReserva(o: { ensaio?: boolean; tempoMs?: number } = {}): Promise<PassadaReserva> {
  const fim = Date.now() + (o.tempoMs ?? 270_000);
  if (!reservaLigada()) return { feito: 'desligada (REDACAO_RESERVA=off)' };
  const h = horaSP();
  if (h < HORA_INICIO || h >= HORA_FIM) return { feito: `fora do horário (${HORA_INICIO}h às ${HORA_FIM}h)` };
  const sinal = await sinalDosRedatores();
  if (!sinal.parados) return { feito: `redatores ativos (último sinal há ${sinal.horasSemSinal} h)`, sinal };
  if (await pausado('redacao')) return { feito: 'rede pausada', sinal };
  if (!iaDisponivel) return { feito: 'sem IA configurada', sinal };
  const n = await publicadasHoje();
  if (n >= TETO_DIA) return { feito: `teto de ${TETO_DIA} matérias hoje atingido`, sinal };
  if (kvDisponivel) {
    const ultima = Number(await kv(['GET', K_ULTIMA]).catch(() => 0)) || 0;
    if (Date.now() - ultima < INTERVALO_MIN * 60e3) return { feito: `reserva publicou há menos de ${INTERVALO_MIN} min`, sinal };
  }
  if (o.ensaio) {
    const fila = await filaOficial().catch(() => []);
    return { feito: `ensaio: redatores parados há ${sinal.horasSemSinal ?? '?'} h; IA ${provedorIa}; ${n} matéria(s) hoje; ${fila.length} anúncio(s) oficial(is) na fila`, sinal };
  }
  if (kvDisponivel && (await kv(['SET', K_TRAVA, '1', 'NX', 'EX', 300]).catch(() => 'OK')) !== 'OK') return { feito: 'em andamento', sinal };
  const marcar = async (camada: 1 | 2 | 3, slug: string, titulo: string) => {
    if (kvDisponivel) await kv(['SET', K_ULTIMA, String(Date.now()), 'EX', 86400]).catch(() => null);
    console.info(`[reserva] camada ${camada}: ${slug}`);
    return { feito: `publicada (camada ${camada}): ${titulo}`, camada, slug, sinal };
  };
  try {
    // Camada 1: texto da Quente já conferido, parado pela pausa do AdSense
    const e = await publicarEnsaioReserva(sobreONossoTime).catch(() => ({ ok: false as const }));
    if (e.ok && 'slug' in e && e.slug) return marcar(1, e.slug, e.titulo ?? e.slug);
    // Camada 2: Quente escreve agora (2+ grandes portais)
    if (fim - Date.now() > 120_000) {
      const q = await rodarQuente(Math.min(200_000, fim - Date.now() - 60_000), true).catch((x) => ({ feito: `erro: ${String((x as Error)?.message).slice(0, 80)}` }));
      const m = q.feito.match(/^publicada: (.+)$/);
      if (m) return marcar(2, m[1], m[1]);
    }
    // Camada 3: anúncio oficial do clube pelo Termômetro
    if (fim - Date.now() > 50_000) {
      const fila = await filaOficial();
      if (fila.length) {
        const p = await publicarVerdes(fila, false, true);
        if (p.publicado) {
          await avisarResponsavel(`reserva:${p.slug}`, `🛟 Reserva publicou (anúncio oficial): ${p.titulo}. Os redatores estão parados há ${sinal.horasSemSinal ?? '?'} h.`,
            `🛟 Reserva publicou (anúncio oficial): ${p.titulo}\nhttps://www.onovorizontino.com.br/noticias/${p.slug}\nOs redatores estão parados há ${sinal.horasSemSinal ?? '?'} h.`);
          return marcar(3, p.slug, p.titulo);
        }
        const f = p as { motivo: string; item?: string };
        return { feito: `nada publicado: ${f.motivo}${f.item ? ` (${f.item})` : ''}`, sinal };
      }
    }
    return { feito: 'nada confirmado e do nosso time para publicar agora', sinal };
  } finally { if (kvDisponivel) await kv(['DEL', K_TRAVA]).catch(() => null); }
}
