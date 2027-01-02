// Painel da Duda (só admin): alertas, caixa do "Fale com a gente", resumo e ações manuais opcionais.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { painelDuda, rodarDuda, montarResumo, avisarResponsavel, reabrirPendencias } from '@/lib/tigre-fc/duda';
import { caixaDoAdmin, responderComoAdmin, marcarResolvido, validarTexto } from '@/lib/tigre-fc/suporte';
import { salvarAlias, registrar, rodarAutomacao } from '@/lib/tigre-fc/automacao';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';
import { alvoValido, pausar, retomar, pausasAtivas } from '@/lib/rede/pausa';
import { auditar } from '@/lib/rede/barramento';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const negado = () => NextResponse.json({ ok: false }, { status: 403 });

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  try {
    const [painel, caixa, pausas] = await Promise.all([painelDuda(), caixaDoAdmin(), pausasAtivas().catch(() => [])]);
    return NextResponse.json({ ok: true, ...painel, caixa, pausas }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  const c = (await req.json().catch(() => ({}))) as { acao?: string; id?: number; texto?: string; nome?: string; atletaId?: string; alvo?: string };
  try {
    switch (c.acao) {
      case 'pausar':
      case 'retomar': {
        if (!alvoValido(c.alvo)) return NextResponse.json({ ok: false, motivo: 'Setor inválido.' }, { status: 400 });
        if (c.acao === 'pausar') await pausar(c.alvo, 'painel'); else await retomar(c.alvo);
        await auditar(`rede.${c.acao}`, 'admin', `${c.acao === 'pausar' ? 'Pausou' : 'Religou'}: ${c.alvo}`).catch(() => null);
        return NextResponse.json({ ok: true });
      }
      case 'rodar': return NextResponse.json({ ok: true, resultado: await rodarDuda({ forcar: true }) });
      case 'resumo': {
        const r = await montarResumo();
        await avisarResponsavel(`resumo-manual:${Date.now()}`, r.curto, r.texto, '📊');
        return NextResponse.json({ ok: true, texto: r.texto });
      }
      case 'responder': {
        const v = validarTexto(c.texto);
        if (!v.ok) return NextResponse.json({ ok: false, motivo: (v as { motivo: string }).motivo }, { status: 400 });
        return NextResponse.json({ ok: await responderComoAdmin(Number(c.id), v.texto) });
      }
      case 'resolver': await marcarResolvido(Number(c.id)); return NextResponse.json({ ok: true });
      case 'alias': {
        if (!c.nome || !ELENCO_2027.some((a) => a.id === c.atletaId)) return NextResponse.json({ ok: false, motivo: 'Escolha um jogador do elenco.' }, { status: 400 });
        const ok = await salvarAlias(c.nome, c.atletaId!);
        if (ok) await registrar(`Admin associou "${c.nome}" a ${ELENCO_2027.find((a) => a.id === c.atletaId)?.nome}.`);
        // Recalcula na hora o que dependia desse nome (escalação oficial e pontos parciais)
        if (ok && (await reabrirPendencias()) > 0) await rodarAutomacao('admin').catch(() => null);
        return NextResponse.json({ ok });
      }
      default: return NextResponse.json({ ok: false, motivo: 'Ação inválida.' }, { status: 400 });
    }
  } catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 }); }
}
