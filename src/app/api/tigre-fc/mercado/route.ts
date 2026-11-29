// Mercado da Torcida 2027 — votos de reforços que a torcida quer no Novorizontino.
// GET  → ranking (top 20, só nomes com votos mínimos para evitar trote)
// POST → { nome, posicao, clube } registra 1 voto (limite por IP/dia)
import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { CLUBES_ORIGEM, type Posicao } from '@/data/tigre-fc-2027';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { darXp } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

const K_RANK = 'tfc27:mercado:rank';
const K_META = 'tfc27:mercado:meta';
const POSICOES: Posicao[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'ATA'];
const VOTOS_MINIMOS = Number(process.env.MERCADO_VOTOS_MINIMOS ?? 2);
const LIMITE_DIA = 15;
const BLOQUEADOS = (process.env.MERCADO_BLOQUEADOS ?? '')
  .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

function normalizar(nome: string) {
  return nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function nomeValido(nome: string) {
  if (nome.length < 2 || nome.length > 40) return false;
  if (/https?:|www\.|@|\d{4,}/i.test(nome)) return false;
  return /^[\p{L}\s.'-]+$/u.test(nome);
}

export async function GET() {
  if (!kvDisponivel) return NextResponse.json({ ativo: false, motivo: 'sem-config', ranking: [] });
  try {
    const flat = (await kv(['ZREVRANGE', K_RANK, 0, 49, 'WITHSCORES'])) as string[];
    const pares: { chave: string; votos: number }[] = [];
    for (let i = 0; i < flat.length; i += 2) pares.push({ chave: flat[i], votos: Number(flat[i + 1]) });
    const filtrados = pares
      .filter((p) => p.votos >= VOTOS_MINIMOS && !BLOQUEADOS.some((b) => p.chave.includes(b)))
      .slice(0, 20);
    const metas = filtrados.length
      ? ((await kv(['HMGET', K_META, ...filtrados.map((p) => p.chave)])) as (string | null)[])
      : [];
    const total = Number((await kv(['GET', 'tfc27:mercado:total'])) ?? 0);
    const ranking = filtrados.map((p, i) => {
      const m = metas[i] ? JSON.parse(metas[i] as string) : {};
      return { nome: m.nome ?? p.chave, posicao: m.posicao ?? '', clube: m.clube ?? '', foto: m.foto, votos: p.votos };
    });
    return NextResponse.json({ ativo: true, total, ranking });
  } catch (e) {
    return NextResponse.json({ ativo: false, motivo: 'erro-kv', detalhe: String((e as Error)?.message ?? e).slice(0, 80), ranking: [] });
  }
}

export async function POST(req: NextRequest) {
  if (!kvDisponivel) return NextResponse.json({ ok: false, motivo: 'votacao-offline' }, { status: 503 });

  let body: { nome?: string; posicao?: string; clube?: string; foto?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  const nome = (body.nome ?? '').replace(/\s+/g, ' ').trim();
  const posicao = (body.posicao ?? '') as Posicao;
  const clubeTxt = (body.clube ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const clube = CLUBES_ORIGEM.includes(clubeTxt) || /^[\p{L}\d\s.'&-]{2,40}$/u.test(clubeTxt) ? clubeTxt : 'Outro';
  const fotoTxt = (body.foto ?? '').slice(0, 400);
  const foto = /^\/(api\/tigre-fc\/foto\?u=https%3A%2F%2F(r2|www)\.thesportsdb\.com|tigre-fc\/atletas\/)/.test(fotoTxt) ? fotoTxt : undefined;

  if (!nomeValido(nome) || !POSICOES.includes(posicao)) {
    return NextResponse.json({ ok: false, motivo: 'dados-invalidos' }, { status: 400 });
  }

  const chave = `${normalizar(nome)}|${posicao}`;
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'anon';
  const ipHash = createHash('sha256').update(`${ip}:${process.env.MERCADO_SALT ?? 'tfc27'}`).digest('hex').slice(0, 16);
  const dia = new Date().toISOString().slice(0, 10);

  try {
    const [jaVotou, usados] = (await kvPipeline([
      ['SET', `tfc27:mercado:voto:${dia}:${ipHash}:${chave}`, 1, 'NX', 'EX', 90000],
      ['INCR', `tfc27:mercado:ip:${dia}:${ipHash}`],
      ['EXPIRE', `tfc27:mercado:ip:${dia}:${ipHash}`, 90000],
    ])) as [string | null, number];

    if (jaVotou === null) return NextResponse.json({ ok: true, repetido: true });
    if (usados > LIMITE_DIA) return NextResponse.json({ ok: false, motivo: 'limite-diario' }, { status: 429 });

    const [votos] = (await kvPipeline([
      ['ZINCRBY', K_RANK, 1, chave],
      ['HSETNX', K_META, chave, JSON.stringify({ nome, posicao, clube, foto })],
      ['INCR', 'tfc27:mercado:total'],
    ])) as [string];

    // Torcedor logado ganha XP pelo voto (até 3 por dia, 1 por reforço).
    const sessao = lerSessao(req);
    const xp = sessao ? await darXp(sessao.uid, 'voto_mercado', `${dia}:${chave}`).catch(() => null) : null;
    return NextResponse.json({ ok: true, votos: Number(votos), xp: xp?.ganho ?? 0 });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'erro' }, { status: 500 });
  }
}
