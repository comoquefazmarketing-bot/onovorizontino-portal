// Ligas do torcedor. GET: minhas ligas + patrocinadas. POST { acao: 'criar' | 'entrar', ... }.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { minhasLigas, ligasPatrocinadas, criarLiga, entrarNaLiga } from '@/lib/tigre-fc/rodada';
import { validarApelido, buscarUsuario } from '@/lib/tigre-fc/jogador';
import { requisitoCriarLiga, NIVEL_CRIAR_LIGA } from '@/lib/tigre-fc/progresso';

const NIVEL_MIN = Math.max(1, Number(process.env.TIGRE_FC_NIVEL_LIGA) || NIVEL_CRIAR_LIGA);

async function requisito(uid: string, email: string | null) {
  const u = await buscarUsuario(uid);
  const r = requisitoCriarLiga(u?.xp ?? 0, NIVEL_MIN);
  return ehAdmin(email) ? { ...r, liberado: true } : r;
}

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  try {
    const [minhas, patrocinadas, req2] = await Promise.all([
      s ? minhasLigas(s.uid) : [], ligasPatrocinadas(), s ? requisito(s.uid, s.email).catch(() => null) : null,
    ]);
    return NextResponse.json({ logado: Boolean(s), minhas, patrocinadas, requisito: req2 });
  } catch {
    return NextResponse.json({ logado: Boolean(s), minhas: [], patrocinadas: [], erro: 'indisponivel' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google para jogar em ligas.' }, { status: 401 });
  if (!(await dentroDoLimite(`ligas:${s.uid}`, 30, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Espere um pouco e tente de novo.' }, { status: 429 });
  let b: { acao?: string; nome?: string; escudo?: string; codigo?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.acao === 'criar') {
      const rq = await requisito(s.uid, s.email);
      if (!rq.liberado) {
        return NextResponse.json({ ok: false, motivo: `Para criar liga é preciso chegar ao nível ${rq.nivelMin}. Faltam ${rq.xpFalta} XP. Enquanto isso, você pode entrar na liga de um amigo pelo código.` }, { status: 403 });
      }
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
