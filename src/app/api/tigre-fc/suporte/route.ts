// "Fale com a gente": GET lista as mensagens do torcedor; POST envia (resposta automática da Duda na hora) ou avalia.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { sql } from '@/lib/db';
import { minhasMensagens, enviarMensagem, validarTexto, avaliar } from '@/lib/tigre-fc/suporte';
import { dentroDoLimite } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false, mensagens: [] }, { status: 401 });
  try { return NextResponse.json({ logado: true, mensagens: await minhasMensagens(s.uid) }, { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch { return NextResponse.json({ logado: true, mensagens: [], erro: 'indisponivel' }, { status: 503 }); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre para falar com a gente.' }, { status: 401 });
  const corpo = (await req.json().catch(() => ({}))) as { acao?: string; texto?: string; id?: number; nota?: number };
  try {
    if (corpo.acao === 'avaliar') {
      if (!(await dentroDoLimite(`suporte-av:${s.uid}`, 30, 3600))) return NextResponse.json({ ok: false }, { status: 429 });
      await avaliar(s.uid, Number(corpo.id), corpo.nota === -1 ? -1 : 1);
      return NextResponse.json({ ok: true });
    }
    const v = validarTexto(corpo.texto);
    if (!v.ok) return NextResponse.json({ ok: false, motivo: (v as { motivo: string }).motivo }, { status: 400 });
    if (!(await dentroDoLimite(`suporte:${s.uid}`, 5, 3600)) || !(await dentroDoLimite(`suporte-dia:${s.uid}`, 15, 86400))) {
      return NextResponse.json({ ok: false, motivo: 'Você mandou muitas mensagens seguidas. Aguarde um pouco que a gente já está vendo as anteriores.' }, { status: 429 });
    }
    const [u] = await sql(`SELECT banido FROM tfc_usuarios WHERE id = $1`, [s.uid]);
    if (!u || u.banido === 't') return NextResponse.json({ ok: false, motivo: 'Conta indisponível.' }, { status: 403 });
    return NextResponse.json({ ok: true, mensagem: await enviarMensagem(s.uid, v.texto) });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Não deu para enviar agora. Tente de novo em instantes.' }, { status: 503 });
  }
}
