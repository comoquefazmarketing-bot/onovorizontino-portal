// Vem ou Não Vem? — GET: boatos + ranking Faro de Mercado. POST { acao: 'palpitar' } (torcedor)
// e { acao: 'criar' | 'resolver' } (admin).
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { listarBoatos, palpitar, criarBoato, resolverBoato, rankingFaro } from '@/lib/tigre-fc/boatos';

export const dynamic = 'force-dynamic';
const POSICOES = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'ATA'];
const txt = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const urlOk = (u: string) => !u || /^https:\/\//.test(u) || u.startsWith('/');

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  try {
    const [boatos, faro] = await Promise.all([listarBoatos(s?.uid ?? null), rankingFaro(s?.uid ?? null)]);
    return NextResponse.json({ logado: Boolean(s), admin: ehAdmin(s?.email), boatos, faro, eu: s?.uid ?? null });
  } catch {
    return NextResponse.json({ logado: Boolean(s), boatos: [], faro: [], erro: 'indisponivel' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google para cravar seu palpite.' }, { status: 401 });
  if (!(await dentroDoLimite(`boatos:${s.uid}`, 60, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Espere um pouco e tente de novo.' }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.acao === 'palpitar') {
      const r = await palpitar(s.uid, String(b.id ?? ''), Boolean(b.vem));
      return NextResponse.json(r, { status: r.ok ? 200 : 409 });
    }
    if (!ehAdmin(s.email)) return NextResponse.json({ ok: false, motivo: 'Só o admin.' }, { status: 403 });
    if (b.acao === 'criar') {
      const jogador = txt(b.jogador, 50), clube = txt(b.clube, 50), fonteNome = txt(b.fonteNome, 60);
      const posicao = String(b.posicao ?? ''); const fonteUrl = txt(b.fonteUrl, 300); const foto = txt(b.foto, 400);
      const prazo = txt(b.prazo, 40);
      if (!jogador || !clube || !fonteNome || !POSICOES.includes(posicao)) return NextResponse.json({ ok: false, motivo: 'Preencha jogador, posição, clube e fonte.' }, { status: 400 });
      if (!urlOk(fonteUrl) || !urlOk(foto)) return NextResponse.json({ ok: false, motivo: 'Links precisam começar com https://' }, { status: 400 });
      if (prazo && Number.isNaN(Date.parse(prazo))) return NextResponse.json({ ok: false, motivo: 'Prazo inválido.' }, { status: 400 });
      return NextResponse.json({ ok: true, id: await criarBoato({ jogador, posicao, clube, fonteNome, fonteUrl, foto, prazo }) });
    }
    if (b.acao === 'resolver') {
      const st = String(b.status);
      if (!['fechou', 'nao_fechou', 'cancelado'].includes(st)) return NextResponse.json({ ok: false }, { status: 400 });
      return NextResponse.json({ ok: true, ...(await resolverBoato(String(b.id), st as 'fechou' | 'nao_fechou' | 'cancelado')) });
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 160) }, { status: 500 });
  }
}
