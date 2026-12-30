// Cron da Vercel, 5h e 8h de Brasília: autoavaliação dos agentes. A segunda chamada só completa quem ficou sem análise. Exige CRON_SECRET (falha fechada).
import { NextRequest, NextResponse } from 'next/server';
import { cronConfere } from '@/lib/seguranca';
import { avaliarEquipe } from '@/lib/agents/cerebro';
import { proporAjuste } from '@/lib/termometro-pesos';
import { limparMemoria } from '@/lib/rede/memoria-fatos';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  if (!cronConfere(req)) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const r = await avaliarEquipe();
    // Fase 3: na segunda, o Termômetro propõe o ajuste da semana pela audiência (só entra com o ok do Felipe); a memória apaga o que passou de 120 dias
    if (new Date().toLocaleDateString('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' }) === 'Mon') {
      await proporAjuste().then((p) => p && console.info(`[termometro] proposta ${p.id}${p.mudou ? '' : ' sem mudança'}`)).catch((e) => console.warn('[termometro]', String((e as Error).message).slice(0, 160)));
      await limparMemoria().catch(() => undefined);
    }
    console.info(`[cerebro] ${r.dia} · ${r.medidos} medidos, ${r.analisados} analisados, ${r.iniciativas} iniciativas${r.faltaram.length ? ` · sem análise: ${r.faltaram.join(', ')}` : ''}`);
    return NextResponse.json({ ok: true, ...r });
  } catch (e) { console.error('[cerebro]', String((e as Error).message).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
