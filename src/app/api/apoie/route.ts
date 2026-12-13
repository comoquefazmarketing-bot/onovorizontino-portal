// Lista de espera do Apoiador do Portal (sem cobrança). POST { plano, email? } · GET: total e o meu plano.
import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { garantirBomDia } from '@/lib/bom-dia';

const PLANOS = ['apoiador', 'resenha', 'camisa12'];
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i;

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  try {
    await garantirBomDia();
    const [t] = await sql(`SELECT count(*) AS n FROM tfc_apoio_interesse`);
    const [m] = s ? await sql(`SELECT plano FROM tfc_apoio_interesse WHERE usuario_id = $1`, [s.uid]) : [];
    return NextResponse.json({ total: Number(t?.n ?? 0), meu: m?.plano ?? null, logado: Boolean(s) }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch { return NextResponse.json({ total: 0, meu: null, logado: Boolean(s) }); }
}

export async function POST(req: NextRequest) {
  if (!(await dentroDoLimite(`apoie:${idCliente(req)}`, 10, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas.' }, { status: 429 });
  let b: { plano?: string; email?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const plano = String(b.plano ?? '');
  if (!PLANOS.includes(plano)) return NextResponse.json({ ok: false }, { status: 400 });
  const s = lerSessao(req);
  const email = String(b.email ?? '').trim().toLowerCase();
  if (!s && !EMAIL.test(email)) return NextResponse.json({ ok: false, motivo: 'Entre com o Google ou informe um e-mail.' }, { status: 400 });
  try {
    await garantirBomDia();
    if (s) await sql(`INSERT INTO tfc_apoio_interesse (usuario_id, plano) VALUES ($1, $2) ON CONFLICT (usuario_id) DO UPDATE SET plano = EXCLUDED.plano`, [s.uid, plano]);
    else await sql(`INSERT INTO tfc_apoio_interesse (email, plano) VALUES ($1, $2)`, [email, plano]);
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}
