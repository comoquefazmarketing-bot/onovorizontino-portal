import { NextRequest, NextResponse } from 'next/server';
import { COOKIE_SESSAO, origemDe } from '@/lib/tigre-fc/sessao';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const res = NextResponse.redirect(`${origemDe(req)}/tigre-fc`, 303);
  res.cookies.delete(COOKIE_SESSAO);
  return res;
}
