// Ligas do torcedor. GET: minhas ligas + patrocinadas. POST { acao: 'criar' | 'entrar', ... }.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { minhasLigas, ligasPatrocinadas, criarLiga, entrarNaLiga } from '@/lib/tigre-fc/rodada';
import { validarApelido } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  try {
    const [minhas, patrocinadas] = await Promise.all([s ? minhasLigas(s.uid) : [], ligasPatrocinadas()]);
    return NextResponse.json({ logado: Boolean(s), minhas, patrocinadas });
  } catch {
    return NextResponse.json({ logado: Boolean(s), minhas: [], patrocinadas: [], erro: 'indisponivel' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google para jogar em ligas.' }, { status: 401 });
  let b: { acao?: string; nome?: string; escudo?: string; codigo?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.acao === 'criar') {
      const nome = (b.nome ?? '').replace(/\s+/g, ' ').trim();
      if (nome.length < 3 || nome.length > 30) return NextResponse.json({ ok: false, motivo: 'O nome da liga precisa ter de 3 a 30 caracteres.' }, { status: 400 });
      const v = validarApelido(nome.slice(0, 20));
      if (!v.ok && !/caracteres/.test(v.motivo)) return NextResponse.json({ ok: false, motivo: 'Esse nome não é permitido. Escolha outro.' }, { status: 400 });
      const r = await criarLiga(s.uid, { nome, escudo: b.escudo ?? 'garra-ouro' });
      return NextResponse.json(r, { status: r.ok ? 200 : 409 });
    }
    if (b.acao === 'entrar') {
      const r = await entrarNaLiga(s.uid, b.codigo ?? '');
      return NextResponse.json(r, { status: r.ok ? 200 : 404 });
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Servidor indisponível. Tente de novo.' }, { status: 503 });
  }
}
