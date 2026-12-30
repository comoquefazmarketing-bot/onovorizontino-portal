// Chat do Felipe com o Marketing e o Game Studio (só admin). POST { quem: 'mkt-…' | 'gs-…' | 'setor' | 'studio', mensagens: [{ de, texto }] }. A conversa com um só fica na memória dele; nada é enviado.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { MARKETING, GAME_STUDIO, CFO, CLARA } from '@/data/escritorio';
import { conversar } from '@/lib/marketing-chat';

export const dynamic = 'force-dynamic';
export const maxDuration = 90;
const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const falha = (motivo: string, status: number) => NextResponse.json({ ok: false, motivo }, { status, ...sem });

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return falha('Só o admin.', 403);
  const c = (await req.json().catch(() => ({}))) as { quem?: string; marca?: string; mensagens?: { de?: unknown; texto?: unknown }[] };
  const ids = [...MARKETING, ...GAME_STUDIO, CFO, CLARA].map((m) => m.id);
  if (c.quem !== 'setor' && c.quem !== 'studio' && !ids.includes(String(c.quem))) return falha('Especialista desconhecido.', 400);
  const historico = (Array.isArray(c.mensagens) ? c.mensagens : []).slice(-12)
    .map((m) => ({ de: ids.includes(String(m?.de)) ? String(m.de) : 'felipe', texto: String(m?.texto ?? '').trim().slice(0, 6000) })).filter((m) => m.texto);
  if (historico.at(-1)?.de !== 'felipe') return falha('Escreva a mensagem.', 400);
  if (!(await dentroDoLimite(`mktchat:${s.uid}`, 40, 3600))) return falha('Muitas mensagens nesta hora. Tente mais tarde.', 429);
  try { const r = await conversar(String(c.quem), historico, c.marca === 'gr' ? 'GR Imports' : 'Bonani'); return NextResponse.json(r, { status: r.ok ? 200 : 503, ...sem }); }
  catch (e) { console.error('[mktchat]', String((e as Error)?.message ?? e).slice(0, 200)); return falha('Não consegui ler os números agora. Tente de novo.', 500); }
}
