// Notificação no celular. GET: chave pública + se este torcedor já ativou. POST: inscrever | sair | teste.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { chavesVapid, pushDisponivel, inscrever, sair, temInscricao } from '@/lib/tigre-fc/push';
import { salvarAvisos } from '@/lib/tigre-fc/social';
import { diaSP } from '@/lib/tigre-fc/progresso';

export const dynamic = 'force-dynamic';
const sem = { headers: { 'Cache-Control': 'private, no-store' } };

export async function GET(req: NextRequest) {
  if (!pushDisponivel) return NextResponse.json({ disponivel: false }, sem);
  const s = lerSessao(req);
  return NextResponse.json({ disponivel: true, publica: chavesVapid().publica, ativo: s ? await temInscricao(s.uid).catch(() => false) : false }, sem);
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google primeiro.' }, { status: 401 });
  if (!pushDisponivel) return NextResponse.json({ ok: false, motivo: 'Notificações indisponíveis agora.' }, { status: 503 });
  if (!(await dentroDoLimite(`push:${s.uid}`, 20, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas.' }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.acao === 'inscrever') {
      const ok = await inscrever(s.uid, (b.sub ?? {}) as { endpoint?: string; keys?: { p256dh?: string; auth?: string } });
      if (!ok) return NextResponse.json({ ok: false, motivo: 'Este navegador não é compatível.' }, { status: 400 });
      // Primeira notificação: confirma que está funcionando
      await salvarAvisos([{ usuario: s.uid, chave: `push-ativado:${diaSP()}`, icone: '🔔', link: '/tigre-fc',
        texto: 'Notificações ativadas! Você fica sabendo na hora quando alguém te passar, quando a rodada fechar e antes da escalação travar.' }]);
      return NextResponse.json({ ok: true });
    }
    if (b.acao === 'sair') { await sair(s.uid, String(b.endpoint ?? '')); return NextResponse.json({ ok: true }); }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Servidor indisponível.' }, { status: 503 });
  }
}
