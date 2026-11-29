// Painel admin do Tigre FC. Só sessões com e-mail em TIGRE_FC_ADMINS.
// GET ?acao=partidas | partida&id=  ·  POST { acao, ... }
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import {
  listarPartidas, buscarPartida, criarPartida, removerPartida, buscarScouts, salvarResultado, processarPartida,
  contarEscalacoes, criarLiga, fecharCompeticao,
} from '@/lib/tigre-fc/rodada';
import { reconstruirRanking } from '@/lib/tigre-fc/jogador';
import { statusSimulacao, criarSimulacao, fecharSimulacao, apagarSimulacao } from '@/lib/tigre-fc/simulacao';
import { COMPETICOES } from '@/lib/tigre-fc/pontuacao';
import type { Scout } from '@/lib/tigre-fc/pontuacao';

export const dynamic = 'force-dynamic';

const proibido = () => NextResponse.json({ ok: false, motivo: 'Acesso restrito ao admin.' }, { status: 403 });
const erro = (e: unknown) => NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 200) }, { status: 500 });
const int = (v: unknown, min = 0, max = 99) => Math.max(min, Math.min(max, Math.trunc(Number(v) || 0)));

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return proibido();
  const q = req.nextUrl.searchParams;
  try {
    if (q.get('acao') === 'simulacao') return NextResponse.json(await statusSimulacao());
    if (q.get('acao') === 'partida') {
      const id = q.get('id') ?? '';
      const [partida, scouts, escalacoes] = await Promise.all([buscarPartida(id), buscarScouts(id), contarEscalacoes(id)]);
      return NextResponse.json({ partida, scouts, escalacoes });
    }
    const partidas = await listarPartidas(true);
    const contagens = await Promise.all(partidas.map((p) => contarEscalacoes(p.id)));
    return NextResponse.json({ partidas: partidas.map((p, i) => ({ ...p, escalacoes: contagens[i] })) });
  } catch (e) { return erro(e); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return proibido();
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    switch (b.acao) {
      case 'criar-partida': {
        const competicao = String(b.competicao ?? '');
        if (!COMPETICOES.some((c) => c.id === competicao)) return NextResponse.json({ ok: false, motivo: 'Competição inválida.' }, { status: 400 });
        const adversario = String(b.adversario ?? '').trim().slice(0, 60);
        const inicio = String(b.inicio ?? '');
        if (!adversario || Number.isNaN(Date.parse(inicio))) return NextResponse.json({ ok: false, motivo: 'Preencha adversário e data/hora.' }, { status: 400 });
        const id = await criarPartida({ competicao, rodada: int(b.rodada, 1, 60), adversario, mando: String(b.mando), inicio });
        return NextResponse.json({ ok: true, id });
      }
      case 'remover-partida':
        await removerPartida(String(b.id)); return NextResponse.json({ ok: true });
      case 'salvar-resultado': {
        const scouts = (Array.isArray(b.scouts) ? b.scouts : []).map((x: Record<string, unknown>): Scout => ({
          atletaId: String(x.atletaId), titular: Boolean(x.titular), minutos: int(x.minutos, 0, 130),
          gols: int(x.gols, 0, 9), assist: int(x.assist, 0, 9), amarelo: int(x.amarelo, 0, 2), vermelho: int(x.vermelho, 0, 1),
        })).filter((x) => x.minutos > 0);
        const placar = (v: unknown) => (v === null || v === '' || v === undefined ? null : int(v, 0, 20));
        await salvarResultado(String(b.id), {
          placarNov: placar(b.placarNov), placarAdv: placar(b.placarAdv),
          formacaoOficial: b.formacaoOficial ? String(b.formacaoOficial) : null,
          titularesOficiais: Array.isArray(b.titularesOficiais) ? b.titularesOficiais.map(String) : [], scouts,
        });
        return NextResponse.json({ ok: true });
      }
      case 'processar':
        return NextResponse.json({ ok: true, ...(await processarPartida(String(b.id))) });
      case 'criar-liga-patrocinada': {
        const nome = String(b.nome ?? '').trim().slice(0, 40);
        const patrocinador = String(b.patrocinador ?? '').trim().slice(0, 60);
        const logo = String(b.logo ?? '').trim();
        const link = String(b.link ?? '').trim();
        if (!nome || !patrocinador) return NextResponse.json({ ok: false, motivo: 'Nome da liga e patrocinador são obrigatórios.' }, { status: 400 });
        const urlOk = (u: string) => !u || /^https:\/\//.test(u) || u.startsWith('/');
        if (!urlOk(logo) || !urlOk(link)) return NextResponse.json({ ok: false, motivo: 'Logo e link precisam começar com https://' }, { status: 400 });
        const r = await criarLiga(null, { nome, escudo: 'garra-ouro', tipo: 'patrocinada', patrocinador: { nome: patrocinador, logo: logo || undefined, link: link || undefined } });
        return NextResponse.json(r);
      }
      case 'fechar-competicao':
        return NextResponse.json({ ok: true, torcedores: await fecharCompeticao(String(b.competicao)) });
      // Simulação com bots (jogo-teste isolado do real)
      case 'simulacao-criar':
        return NextResponse.json(await criarSimulacao(s.uid));
      case 'simulacao-fechar':
        return NextResponse.json(await fecharSimulacao());
      case 'simulacao-apagar':
        return NextResponse.json(await apagarSimulacao());
      case 'reconstruir-ranking-xp':
        return NextResponse.json({ ok: true, jogadores: await reconstruirRanking() });
      default:
        return NextResponse.json({ ok: false }, { status: 400 });
    }
  } catch (e) { return erro(e); }
}
