// Admin de patrocínio. GET ?desde=AAAA-MM-DD&ate=AAAA-MM-DD[&formato=csv]: cadastro + relatório.
// POST { acao: 'salvar' | 'espaco' | 'liga', ... }. Só e-mails de TIGRE_FC_ADMINS.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { ESPACOS, atribuirEspaco, chaveValida, ehEspaco, listarPatrocinadores, relatorio, salvarPatrocinador, vincularLiga } from '@/lib/patrocinio';

export const dynamic = 'force-dynamic';
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const txt = (v: unknown, max: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const urlOk = (u: string) => !u || /^https:\/\//.test(u) || u.startsWith('/');

function negar(req: NextRequest) {
  const s = lerSessao(req);
  return !s || !ehAdmin(s.email);
}

export async function GET(req: NextRequest) {
  if (negar(req)) return NextResponse.json({ ok: false, motivo: 'Só o admin.' }, { status: 403 });
  const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const q = req.nextUrl.searchParams;
  const ate = DATA.test(q.get('ate') ?? '') ? q.get('ate')! : hoje;
  const desde = DATA.test(q.get('desde') ?? '') ? q.get('desde')! : new Date(Date.now() - 29 * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  try {
    const [cad, rel] = await Promise.all([listarPatrocinadores(), relatorio(desde, ate)]);
    if (q.get('formato') === 'csv') {
      const nome = new Map(cad.patrocinadores.map((p) => [p.id, p.nome]));
      for (const l of cad.ligas) nome.set(`liga:${l.id}`, `${l.patrocinadorNome ?? 'Liga'} (liga ${l.nome})`);
      const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
      const linhas = [['Patrocinador', 'Espaço', 'Impressões', 'Visitantes únicos (soma diária)', 'Cliques', 'Pessoas que clicaram', 'CTR'].map(esc).join(';'),
        ...rel.linhas.map((l) => [nome.get(l.patrocinador) ?? l.patrocinador, ESPACOS[l.espaco] ?? l.espaco, l.impressoes, l.unicos, l.cliques, l.clicantes,
          l.impressoes ? `${((l.cliques / l.impressoes) * 100).toFixed(2).replace('.', ',')}%` : '0%'].map(esc).join(';'))];
      return new NextResponse('﻿' + linhas.join('\n'), { headers: {
        'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="patrocinio-${desde}-a-${ate}.csv"`, 'Cache-Control': 'no-store' } });
    }
    return NextResponse.json({ ok: true, desde, ate, espacosDisponiveis: ESPACOS, ...cad, ...rel });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 160) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (negar(req)) return NextResponse.json({ ok: false, motivo: 'Só o admin.' }, { status: 403 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.acao === 'salvar') {
      const nome = txt(b.nome, 60), link = txt(b.link, 400), logo = txt(b.logo, 400), cota = txt(b.cota, 30);
      if (!nome) return NextResponse.json({ ok: false, motivo: 'Informe o nome.' }, { status: 400 });
      if (!urlOk(link) || !urlOk(logo)) return NextResponse.json({ ok: false, motivo: 'Links precisam começar com https://' }, { status: 400 });
      const id = await salvarPatrocinador({ id: b.id ? String(b.id) : undefined, nome, link, logo, cota, ativo: b.ativo !== false });
      return NextResponse.json({ ok: true, id });
    }
    if (b.acao === 'espaco') {
      const espaco = String(b.espaco ?? ''), p = b.patrocinador ? String(b.patrocinador) : null;
      if (!ehEspaco(espaco) || espaco === 'liga' || (p && !chaveValida(p))) return NextResponse.json({ ok: false }, { status: 400 });
      await atribuirEspaco(espaco, p);
      return NextResponse.json({ ok: true });
    }
    if (b.acao === 'liga') {
      const p = b.patrocinador ? String(b.patrocinador) : null;
      if (!/^[0-9a-f-]{36}$/.test(String(b.liga ?? '')) || (p && !chaveValida(p))) return NextResponse.json({ ok: false }, { status: 400 });
      await vincularLiga(String(b.liga), p);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 160) }, { status: 500 });
  }
}
