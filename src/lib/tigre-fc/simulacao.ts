// Simulação com bots: um campeonato de teste com 2 rodadas e 20 torcedores-robô, usando os dados reais
// do último jogo do Novorizontino na ESPN. Serve para o admin ver pontos, card e avisos funcionando antes da estreia.
// Isolada do jogo real: partidas e liga com simulacao = true, bots com bot = true. Não dá XP nem conquistas,
// não aparece na contagem regressiva, no ranking de XP, no ranking geral nem nas ligas reais. "Apagar" remove tudo.
import { sql, garantirSchema } from '@/lib/db';
import { ELENCO_2027, FORMACOES } from '@/data/tigre-fc-2027';
import type { Scout } from './pontuacao';
import { testarEspn } from './fontes';
import { mapearAtleta } from './automacao';
import { salvarResultado, processarPartida } from './rodada';

const NOMES_BOTS = [
  'Tigrão do Jorjão', 'Zé da Arquibancada', 'Dona Cida Aurinegra', 'Juninho Palpiteiro', 'Tio Valdir', 'Garra Amarela',
  'Professor Pardal', 'Fiel de Novo Horizonte', 'Rainha do Escanteio', 'Craque da Várzea', 'Mago do 4-4-2', 'Seu Bené',
  'Miro Olheiro', 'Toninho Cornetão', 'Lu da Charanga', 'Cabeça de Área', 'Carrasco do Bolão', 'Vovó Tigresa',
  'Pé de Coelho', 'Neno Tático',
];
const PALPITES: [number, number][] = [[1, 0], [2, 1], [1, 1], [0, 1], [1, 2], [2, 0], [0, 0], [2, 2], [3, 1], [0, 2]];

const sorteia = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
const embaralha = <T,>(xs: T[]) => [...xs].sort(() => Math.random() - 0.5);

/** Jogo real (último encerrado na ESPN) convertido para o formato do Tigre FC. */
async function jogoReal() {
  const t = await testarEspn();
  if (!t.ok || !('jogadores' in t) || t.placarNov === null || t.placarAdv === null) {
    throw new Error(('motivo' in t && t.motivo) || 'A ESPN não devolveu o último jogo agora. Tente de novo em alguns minutos.');
  }
  const scouts: Scout[] = [];
  for (const j of t.jogadores.filter((x) => x.minutos > 0)) {
    const id = mapearAtleta({ nome: j.nome, numero: j.numero });
    if (id && !scouts.some((s) => s.atletaId === id)) {
      scouts.push({ atletaId: id, titular: j.titular, minutos: j.minutos, gols: j.gols, assist: j.assist, amarelo: j.amarelo, vermelho: j.vermelho });
    }
  }
  return {
    rival: t.rival ?? 'Adversário', placarNov: t.placarNov, placarAdv: t.placarAdv, scouts,
    formacao: t.formacao && FORMACOES[t.formacao] ? t.formacao : null,
    titulares: scouts.filter((s) => s.titular).map((s) => s.atletaId),
  };
}

/** Escalação aleatória, mas com cara de torcedor: respeita as posições da formação e puxa quem costuma jogar. */
function escalacaoDeBot(jogaram: Set<string>) {
  const formacao = sorteia(Object.keys(FORMACOES));
  const usados = new Set<string>();
  const atletas: string[] = [];
  for (const slot of FORMACOES[formacao]) {
    const daPosicao = ELENCO_2027.filter((a) => a.posicao === slot.posicao && !usados.has(a.id));
    const favoritos = daPosicao.filter((a) => jogaram.has(a.id));
    const lista = favoritos.length && Math.random() < 0.65 ? favoritos : daPosicao.length ? daPosicao : ELENCO_2027.filter((a) => !usados.has(a.id));
    const escolhido = sorteia(lista).id;
    usados.add(escolhido); atletas.push(escolhido);
  }
  const reservas = embaralha(ELENCO_2027.filter((a) => !usados.has(a.id))).slice(0, Math.floor(Math.random() * 6)).map((a) => a.id);
  const [pn, pa] = sorteia(PALPITES);
  return { formacao, atletas, reservas, capitaoId: sorteia(atletas), heroiId: sorteia(atletas), palpiteNov: pn, palpiteAdv: pa };
}

async function escalarBots(partidaId: string, bots: string[], jogaram: Set<string>) {
  for (const b of bots) {
    const e = escalacaoDeBot(jogaram);
    await sql(
      `INSERT INTO tfc_escalacoes (usuario_id, partida_id, formacao, atletas, capitao_id, heroi_id, palpite_nov, palpite_adv, reservas)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (usuario_id, partida_id) DO NOTHING`,
      [b, partidaId, e.formacao, e.atletas.join(','), e.capitaoId, e.heroiId, e.palpiteNov, e.palpiteAdv, e.reservas.join(',')]);
  }
}

export async function statusSimulacao() {
  await garantirSchema();
  const partidas = await sql(`SELECT id, rodada, adversario, status, inicio FROM tfc_partidas WHERE simulacao ORDER BY inicio`);
  const [liga] = await sql(`SELECT id FROM tfc_ligas WHERE simulacao LIMIT 1`);
  const [bots] = await sql(`SELECT count(*) AS n FROM tfc_usuarios WHERE bot`);
  return {
    ativa: partidas.length > 0,
    partidas: partidas.map((p) => ({ id: p.id!, rodada: Number(p.rodada), adversario: p.adversario!, status: p.status!, inicio: p.inicio! })),
    ligaId: liga?.id ?? null, bots: Number(bots?.n ?? 0),
  };
}

/**
 * Cria a simulação: 20 bots, a "Liga dos Bots" (admin + bots), a rodada 1 já jogada e processada
 * (o admin recebe uma escalação sorteada nela) e a rodada 2 aberta para o admin escalar.
 */
export async function criarSimulacao(adminId: string) {
  const atual = await statusSimulacao();
  if (atual.ativa) throw new Error('Já existe uma simulação. Apague a atual antes de criar outra.');
  const jogo = await jogoReal();
  const jogaram = new Set(jogo.scouts.map((s) => s.atletaId));

  const bots: string[] = [];
  for (let i = 0; i < NOMES_BOTS.length; i++) {
    const [u] = await sql(
      `INSERT INTO tfc_usuarios (google_sub, nome, apelido, avatar_url, bot) VALUES ($1, $2, $3, $4, true)
       ON CONFLICT (google_sub) DO UPDATE SET bot = true, apelido = EXCLUDED.apelido RETURNING id`,
      [`bot:sim:${i + 1}`, NOMES_BOTS[i], `🤖 ${NOMES_BOTS[i]}`, `/tigre-fc/avatares/${['garra-amarela', 'garra-branca', 'garra-fogo', 'garra-listrada', 'garra-neon', 'garra-ouro'][i % 6]}.webp`]);
    bots.push(u.id!);
  }

  const sufixo = Date.now().toString(36);
  const r1 = `sim-${sufixo}-r1`, r2 = `sim-${sufixo}-r2`;
  await sql(
    `INSERT INTO tfc_partidas (id, competicao, rodada, adversario, mando, inicio, horario_confirmado, simulacao, local) VALUES
       ($1, 'simulacao', 1, $3, 'casa', now() - interval '26 hours', true, true, 'Jogo-teste'),
       ($2, 'simulacao', 2, $3, 'casa', now() + interval '6 hours', true, true, 'Jogo-teste')`,
    [r1, r2, jogo.rival]);

  const codigo = `BOT${sufixo.slice(-4).toUpperCase()}`;
  const [liga] = await sql(
    `INSERT INTO tfc_ligas (nome, codigo, tipo, dono_id, escudo, oculta, simulacao, criada_em)
     VALUES ('Liga dos Bots (teste)', $1, 'privada', $2, 'garra-ouro', false, true, now() - interval '3 days') RETURNING id`, [codigo, adminId]);
  await sql(`INSERT INTO tfc_liga_membros (liga_id, usuario_id) SELECT $1, unnest($2::uuid[]) ON CONFLICT DO NOTHING`,
    [liga.id!, `{${[adminId, ...bots].join(',')}}`]);

  // Rodada 1: todos escalados (admin com escalação sorteada) e processada na hora
  await escalarBots(r1, [adminId, ...bots], jogaram);
  await salvarResultado(r1, { placarNov: jogo.placarNov, placarAdv: jogo.placarAdv, formacaoOficial: jogo.formacao, titularesOficiais: jogo.titulares, scouts: jogo.scouts });
  const res1 = await processarPartida(r1);

  // Rodada 2: bots já escalados; o admin escala pelo app
  await escalarBots(r2, bots, jogaram);
  return { ok: true, rodada1: r1, rodada2: r2, ligaId: liga.id!, bots: bots.length, rival: jogo.rival, escalacoesR1: res1.escalacoes };
}

/** Encerra a rodada 2 com o mesmo jogo real e calcula tudo (pontos, card, avisos de ultrapassagem). */
export async function fecharSimulacao() {
  const st = await statusSimulacao();
  const r2 = st.partidas.find((p) => p.rodada === 2);
  if (!r2) throw new Error('Não há simulação ativa.');
  const jogo = await jogoReal();
  await sql(`UPDATE tfc_partidas SET inicio = now() - interval '3 hours', status = CASE WHEN status = 'processada' THEN status ELSE 'travada' END WHERE id = $1 AND simulacao`, [r2.id]);
  await salvarResultado(r2.id, { placarNov: jogo.placarNov, placarAdv: jogo.placarAdv, formacaoOficial: jogo.formacao, titularesOficiais: jogo.titulares, scouts: jogo.scouts });
  const res = await processarPartida(r2.id);
  return { ok: true, partida: r2.id, ...res };
}

/** Apaga tudo da simulação: partidas, pontos, escalações, liga, avisos e bots. */
export async function apagarSimulacao() {
  await garantirSchema();
  const ids = (await sql(`SELECT id FROM tfc_partidas WHERE simulacao`)).map((l) => l.id!);
  const ligas = (await sql(`SELECT id FROM tfc_ligas WHERE simulacao`)).map((l) => l.id!);
  for (const id of [...ids, ...ligas]) await sql(`DELETE FROM tfc_avisos WHERE strpos(chave, $1) > 0`, [id]);
  if (ids.length) {
    const arr = `{${ids.join(',')}}`;
    await sql(`DELETE FROM tfc_pontos_eventos WHERE partida_id = ANY($1::text[])`, [arr]);
    await sql(`DELETE FROM tfc_escalacoes WHERE partida_id = ANY($1::text[])`, [arr]);
    await sql(`DELETE FROM tfc_scouts WHERE partida_id = ANY($1::text[])`, [arr]);
    await sql(`DELETE FROM tfc_partidas WHERE id = ANY($1::text[]) AND simulacao`, [arr]);
  }
  await sql(`DELETE FROM tfc_ligas WHERE simulacao`);
  const bots = await sql(`DELETE FROM tfc_usuarios WHERE bot RETURNING id`);
  return { ok: true, partidas: ids.length, bots: bots.length };
}
