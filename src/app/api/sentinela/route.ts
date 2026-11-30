// Recebe o que o navegador do visitante relata (layout vazando, erro de script, imagem quebrada). Sem dado pessoal:
// só a página, um resumo técnico do problema e a largura da tela.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { registrarRelato, TIPOS_SENTINELA, type TipoSentinela } from '@/lib/tigre-fc/sentinela';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!(await dentroDoLimite(`sentinela:${idCliente(req)}`, 20, 3600))) return new NextResponse(null, { status: 204 });
  let b: Record<string, unknown>;
  try { b = JSON.parse(await req.text()); } catch { return new NextResponse(null, { status: 400 }); }
  const tipo = String(b.tipo ?? '') as TipoSentinela;
  if (!TIPOS_SENTINELA.includes(tipo)) return new NextResponse(null, { status: 400 });
  const largura = Number.isFinite(Number(b.largura)) ? Math.max(200, Math.min(4000, Math.round(Number(b.largura)))) : null;
  try { await registrarRelato(tipo, String(b.pagina ?? '/'), String(b.detalhe ?? ''), largura); } catch { /* best effort */ }
  return new NextResponse(null, { status: 204 });
}
