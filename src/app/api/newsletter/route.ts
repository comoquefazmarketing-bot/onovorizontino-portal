// Inscrição no "Bom dia, Tigre" por e-mail. Exige consentimento explícito.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { inscreverNewsletter } from '@/lib/bom-dia';

export async function POST(req: NextRequest) {
  if (!(await dentroDoLimite(`news:${idCliente(req)}`, 5, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Tente mais tarde.' }, { status: 429 });
  let b: { email?: string; aceito?: boolean; origem?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  if (!b.aceito) return NextResponse.json({ ok: false, motivo: 'Marque que aceita receber o resumo por e-mail.' }, { status: 400 });
  try { const r = await inscreverNewsletter(String(b.email ?? ''), String(b.origem ?? 'site')); return NextResponse.json(r, { status: r.ok ? 200 : 400 }); }
  catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}
