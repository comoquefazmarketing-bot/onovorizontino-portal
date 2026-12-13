// Enquete da matéria. GET ?slug= (resultado + meu voto) · POST { slug, opcao }.
import { NextRequest, NextResponse } from 'next/server';
import { getMateriaEstatica } from '@/data/materias-estaticas';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { resultado, votar, visitanteEnquete } from '@/lib/enquetes';
import { darXp } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';
const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const ip = (req: NextRequest) => (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') ?? '';
  const m = getMateriaEstatica(slug);
  if (!m?.enquete) return NextResponse.json({ erro: 'sem-enquete' }, { status: 404 });
  const s = lerSessao(req);
  try { return NextResponse.json(await resultado(slug, m.enquete.opcoes.length, visitanteEnquete(s?.uid ?? null, ip(req), req.headers.get('user-agent') ?? '')), sem); }
  catch { return NextResponse.json({ erro: 'indisponivel' }, { status: 503 }); }
}

export async function POST(req: NextRequest) {
  let b: { slug?: string; opcao?: number };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const slug = String(b.slug ?? '');
  const m = getMateriaEstatica(slug);
  const opcao = Number(b.opcao);
  if (!m?.enquete || !Number.isInteger(opcao) || opcao < 0 || opcao >= m.enquete.opcoes.length) return NextResponse.json({ ok: false }, { status: 400 });
  if (!(await dentroDoLimite(`enquete:${idCliente(req)}`, 30, 600))) return NextResponse.json({ ok: false, motivo: 'Calma! Tente de novo em instantes.' }, { status: 429 });
  const s = lerSessao(req);
  const quem = visitanteEnquete(s?.uid ?? null, ip(req), req.headers.get('user-agent') ?? '');
  try {
    const novo = await votar(slug, opcao, quem);
    const xp = novo && s ? (await darXp(s.uid, 'enquete', slug).catch(() => ({ ganho: 0 }))).ganho : 0;
    return NextResponse.json({ ok: true, xp, ...(await resultado(slug, m.enquete.opcoes.length, quem)) }, sem);
  } catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}
