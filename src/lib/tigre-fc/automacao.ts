// Automação da operação do Tigre FC: horários, escalação oficial, placar, scouts, cálculo de pontos e
// encerramento de boatos — sem ninguém precisar abrir o admin. Disparada por tráfego (after()),
// pelo agendador do GitHub e pelo cron diário da Vercel. Tudo idempotente e protegido por trava no Redis.
import { sql, garantirSchema } from '@/lib/db';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { emEconomia, descarregarFila } from '@/lib/economia';
import { ELENCO_2027, FORMACOES } from '@/data/tigre-fc-2027';
import { fontesAtivas, type Fonte, type JogoFonte } from './fontes';
import { avisosDoRankingXp, salvarAvisos } from './social';
import { listarPartidas, salvarResultado, processarPartida, travarPartidasIniciadas, type Partida } from './rodada';
import { resolverBoato } from './boatos';
import { diaSP } from './progresso';
import type { Scout } from './pontuacao';
import { conferirRodada, deveSegurar, textoConferencia, conferenciaLigada } from './conferencia';

const MIN = 60_000;
const norm = (s: string | null | undefined) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

// ── Registro (últimos 50 eventos, para o painel do admin) ───────────────────
export async function registrar(msg: string) {
  if (!kvDisponivel) return;
  try { await kvPipeline([['LPUSH', 'tfc:auto:log', JSON.stringify({ t: new Date().toISOString(), msg })], ['LTRIM', 'tfc:auto:log', 0, 49]]); } catch { /* ok */ }
}

/** Executa no máximo 1× por `seg` segundos (trava no Redis). Sem Redis, não executa tarefas com custo de API. */
export async function aCada(chave: string, seg: number): Promise<boolean> {
  if (!kvDisponivel) return false;
  try { return (await kv(['SET', `tfc:auto:t:${chave}`, '1', 'NX', 'EX', seg])) === 'OK'; } catch { return false; }
}

/**
 * Junta as rodadas dos robôs numa faixa de horário (15 min de dia, 30 min de 0h às 7h), não importa quem chama
 * (cron da Vercel, GitHub, cron-job.org ou visita). Assim o banco (Neon) fica parado entre uma faixa e outra e
 * pode desligar sozinho, o que economiza as horas de computação do mês. Sem Redis, roda normalmente.
 */
export async function naFaixa(chave: string): Promise<boolean> {
  if (!kvDisponivel) return true;
  const agora = Date.now();
  const h = Number(new Date(agora).toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hourCycle: 'h23' }));
  const min = emEconomia() ? 60 : h < 7 ? 30 : 15; // modo economia até 01/01: 1 rodada por hora
  const faixa = Math.floor(agora / (min * MIN));
  try { return (await kv(['SET', `tfc:faixa:${chave}:${min}:${faixa}`, '1', 'NX', 'EX', min * 120])) === 'OK'; } catch { return true; }
}

// ── Elenco ↔ nomes da API ──────────────────────────────────────────────────
type Ref = { nome: string; numero?: number | null };
const INDICE = ELENCO_2027.map((a) => ({ id: a.id, numero: a.numero ?? null, nomes: [norm(a.nome), norm(a.id.replace(/-/g, ' '))] }));

// Apelidos aprendidos pela Duda (nome da API → id do elenco), guardados no Redis.
const ALIASES = new Map<string, string>();
const IDS = new Set(ELENCO_2027.map((a) => a.id));
export const normNome = norm;
export async function carregarAliases() {
  if (!kvDisponivel) return ALIASES;
  try {
    const flat = ((await kv(['HGETALL', 'tfc:alias'])) as string[] | null) ?? [];
    ALIASES.clear();
    for (let i = 0; i + 1 < flat.length; i += 2) if (IDS.has(flat[i + 1])) ALIASES.set(flat[i], flat[i + 1]);
  } catch { /* segue sem */ }
  return ALIASES;
}
export async function salvarAlias(nome: string, id: string) {
  if (!IDS.has(id) || !kvDisponivel) return false;
  ALIASES.set(norm(nome), id);
  try { await kv(['HSET', 'tfc:alias', norm(nome), id]); return true; } catch { return false; }
}

export function mapearAtleta(r: Ref): string | null {
  const n = norm(r.nome);
  if (!n) return null;
  const exato = INDICE.find((a) => a.nomes.includes(n));
  if (exato) return exato.id;
  const apelido = ALIASES.get(n);
  if (apelido) return apelido;
  // Fora do nome exato, camisa diferente desclassifica (ex.: "Mayk #77" ≠ "Maykon Jesus #66").
  const numeroOk = (a: (typeof INDICE)[number]) => !r.numero || !a.numero || a.numero === r.numero;
  const partes = n.split(' ');
  const ultimo = partes[partes.length - 1];
  const tokens = (x: string) => x.split(' ');
  const unico = (lista: typeof INDICE) => (lista.length === 1 ? lista[0].id : null);
  // "J. Lora" / "L. Oyama": inicial + sobrenome (palavra inteira)
  if (partes.length >= 2 && partes[0].length === 1) {
    const r1 = unico(INDICE.filter((a) => numeroOk(a) && a.nomes.some((x) => tokens(x).includes(ultimo) && x.startsWith(partes[0]))));
    if (r1) return r1;
  }
  // Sobrenome (palavra inteira, 3+ letras) que só um atleta tem
  if (ultimo.length >= 3) {
    const r2 = unico(INDICE.filter((a) => numeroOk(a) && a.nomes.some((x) => tokens(x).includes(ultimo))));
    if (r2) return r2;
  }
  // Todas as palavras de um nome contidas no outro (palavras inteiras): "Rômulo Simão" ↔ "Rômulo"
  const r3 = unico(INDICE.filter((a) => numeroOk(a) && a.nomes.some((x) => {
    const tx = tokens(x).filter((t) => t.length >= 3), tn = partes.filter((t) => t.length >= 3);
    return tx.length > 0 && tn.length > 0 && (tx.every((t) => tn.includes(t)) || tn.every((t) => tx.includes(t)));
  })));
  if (r3) return r3;
  // Último recurso: camisa única no elenco + primeira palavra igual
  if (r.numero) {
    const r4 = unico(INDICE.filter((a) => a.numero === r.numero && a.nomes.some((x) => tokens(x)[0] === partes[0])));
    if (r4) return r4;
  }
  return null;
}

type Refs = Partial<Record<Fonte['nome'], number>>;
type PartidaAuto = Partida & { refs: Refs; autoStatus: string | null; autoEm: string | null; passadas: number };

const IGNORAR = new Set(['red', 'bull', 'sp', 'fc', 'ec', 'ac', 'ca', 'clube', 'esporte', 'sport', 'club']);
function mesmoAdversario(nosso: string, api: string) {
  const a = norm(api);
  return norm(nosso).split(' ').filter((t) => t.length > 2 && !IGNORAR.has(t)).some((t) => a.includes(t));
}

async function guardarNaoMapeados(partidaId: string, refs: Ref[]) {
  if (!kvDisponivel || !refs.length) return;
  const k = `tfc:auto:naomap:${partidaId}`, kn = `tfc:auto:naomapn:${partidaId}`;
  // naomap: só nomes (painel); naomapn: "nome|camisa" (a Duda usa a camisa para aprender o apelido com segurança)
  try { await kvPipeline([['SADD', k, ...refs.map((r) => r.nome)], ['EXPIRE', k, 30 * 86400], ['SADD', kn, ...refs.map((r) => `${r.nome}|${r.numero ?? ''}`)], ['EXPIRE', kn, 30 * 86400]]); } catch { /* ok */ }
}

// ── 1. Calendário: horário, estádio e id do jogo em cada fonte (a cada 3 h) ─
async function sincronizarCalendario(fontes: Fonte[], partidas: PartidaAuto[], forcar = false) {
  // O intervalo é por combinação de fontes: ligar uma fonte nova sincroniza na hora. O admin pode forçar.
  if (!forcar && !(await aCada(`calendario:${fontes.map((f) => f.nome).join('+')}`, 3 * 3600))) return;
  const horarioFeito = new Set<string>();
  for (const fonte of fontes) {
    let jogos: JogoFonte[];
    try { jogos = await fonte.calendario(); } catch (e) { await registrar(`Calendário (${fonte.nome}): ${(e as Error).message}`); continue; }
    for (const j of jogos) {
      const p = partidas.find((x) => diaSP(new Date(x.inicio)) === diaSP(new Date(j.inicio)) && mesmoAdversario(x.adversario, j.rival));
      if (!p) continue;
      const refs = { ...p.refs, [fonte.nome]: j.ref };
      p.refs = refs;
      const mudouHorario = !horarioFeito.has(p.id) && j.horarioDefinido && p.status === 'agendada'
        && (!p.horarioConfirmado || Math.abs(new Date(p.inicio).getTime() - new Date(j.inicio).getTime()) > MIN);
      await sql(
        `UPDATE tfc_partidas SET fonte_evento = $2, local = COALESCE($3, local)
           ${mudouHorario ? ', inicio = $4::timestamptz, horario_confirmado = true' : ''}
         WHERE id = $1`,
        mudouHorario ? [p.id, JSON.stringify(refs), j.local, j.inicio] : [p.id, JSON.stringify(refs), j.local]);
      if (mudouHorario) {
        horarioFeito.add(p.id);
        await registrar(`Horário confirmado (${fonte.nome}): ${p.adversario} em ${new Date(j.inicio).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`);
      }
    }
  }
}

// ── 2. Escalação oficial (de 75 min antes até 30 min depois do início) ─────
async function sincronizarEscalacao(fontes: Fonte[], p: PartidaAuto) {
  if (p.titularesOficiais.length === 11) return;
  const t = new Date(p.inicio).getTime(), agora = Date.now();
  if (agora < t - 75 * MIN || agora > t + 30 * MIN) return;
  if (!(await aCada(`lineup:${p.id}`, 6 * 60))) return;
  for (const fonte of fontes) {
    const ref = p.refs[fonte.nome]; if (!ref) continue;
    try {
      const esc = await fonte.escalacao(ref, p.mando === 'casa');
      if (!esc) continue;
      const ids = esc.titulares.map((x) => mapearAtleta({ nome: x.nome, numero: x.numero }));
      const titulares = ids.filter((x): x is string => Boolean(x));
      const faltamRef = esc.titulares.filter((_, i) => !ids[i]);
      const faltam = faltamRef.map((x) => x.nome);
      if (titulares.length !== 11) {
        await guardarNaoMapeados(p.id, faltamRef);
        await registrar(`Escalação de ${p.adversario} (${fonte.nome}): ${titulares.length}/11 reconhecidos — ${faltam.join(', ')}.`);
        return;
      }
      const formacao = esc.formacao && FORMACOES[esc.formacao] ? esc.formacao : null;
      await sql(`UPDATE tfc_partidas SET titulares_oficiais = $2, formacao_oficial = COALESCE($3, formacao_oficial) WHERE id = $1 AND status <> 'processada'`,
        [p.id, titulares.join(','), formacao]);
      await registrar(`Escalação oficial de ${p.adversario} carregada (${fonte.nome}${formacao ? `, ${formacao}` : ''}).`);
      return;
    } catch (e) { await registrar(`Escalação ${p.adversario} (${fonte.nome}): ${(e as Error).message}`); }
  }
}

// ── 3. Resultado, scouts e pontos (do fim do jogo; 2ª passada 3 h depois) ──
async function sincronizarResultado(fontes: Fonte[], p: PartidaAuto) {
  const t = new Date(p.inicio).getTime(), agora = Date.now();
  if (agora < t + 110 * MIN) return; // jogo ainda rolando
  if (p.status === 'processada' && !p.autoStatus) return; // admin processou manualmente: não mexe
  if (p.passadas >= 2) return;
  if (p.passadas === 1 && p.autoEm && agora < new Date(p.autoEm).getTime() + 3 * 3600_000) return;
  if (agora > t + 72 * 3600_000) return;
  if (!(await aCada(`resultado:${p.id}`, 10 * 60))) return;

  for (const fonte of fontes) {
    const ref = p.refs[fonte.nome]; if (!ref) continue;
    try {
      const r = await fonte.resultado(ref, p.mando === 'casa');
      if (!r || !r.encerrado || r.placarNov === null || r.placarAdv === null) continue;
      const comMinutos = r.jogadores.filter((j) => j.minutos > 0);
      if (!comMinutos.length && agora < t + 6 * 3600_000) { await registrar(`${p.adversario}: ${r.placarNov}×${r.placarAdv}, aguardando estatísticas (${fonte.nome}).`); continue; }

      const scouts: Scout[] = []; const faltam: string[] = []; const faltamRef: Ref[] = [];
      for (const j of comMinutos) {
        const id = mapearAtleta({ nome: j.nome, numero: j.numero });
        if (!id) { faltam.push(j.nome); faltamRef.push({ nome: j.nome, numero: j.numero }); continue; }
        scouts.push({ atletaId: id, titular: j.titular, minutos: j.minutos, gols: j.gols, assist: j.assist, amarelo: j.amarelo, vermelho: j.vermelho });
      }
      await guardarNaoMapeados(p.id, faltamRef);
      // Rafa · Conferência da rodada: confere antes de calcular; segura por até 3 h se algo grave não bater
      const conf = conferenciaLigada() ? conferirRodada({
        placarNov: r.placarNov, placarAdv: r.placarAdv,
        jogadores: r.jogadores.map((j) => ({ nome: j.nome, minutos: j.minutos, titular: j.titular, gols: j.gols, reconhecido: Boolean(mapearAtleta({ nome: j.nome, numero: j.numero })) })),
      }) : null;
      if (conf && deveSegurar(conf, p.inicio)) {
        const { curto, completo } = textoConferencia(p.adversario, conf, true);
        await registrar(`Conferência (Rafa): ${p.adversario} segurado — ${conf.problemas.map((x) => x.texto).join('; ')}.`);
        const { avisarResponsavel } = await import('./duda');
        await avisarResponsavel(`rafa:segurou:${p.id}`, curto, completo, '🧐').catch(() => 0);
        return;
      }
      await salvarResultado(p.id, {
        placarNov: r.placarNov, placarAdv: r.placarAdv, formacaoOficial: p.formacaoOficial,
        titularesOficiais: p.titularesOficiais.length === 11 ? p.titularesOficiais : scouts.filter((s) => s.titular).map((s) => s.atletaId),
        scouts,
      });
      const res = await processarPartida(p.id);
      await sql(`UPDATE tfc_partidas SET auto_status = $2, auto_em = now(), auto_passadas = auto_passadas + 1 WHERE id = $1`,
        [p.id, !comMinutos.length ? 'sem-scouts' : faltam.length ? 'parcial' : 'ok']);
      if (conf && !conf.ok) {
        const { curto, completo } = textoConferencia(p.adversario, conf, false);
        await registrar(`Conferência (Rafa): ${p.adversario} fechou com ressalva — ${conf.problemas.map((x) => x.texto).join('; ')}.`);
        const { avisarResponsavel } = await import('./duda');
        await avisarResponsavel(`rafa:ressalva:${p.id}:${p.passadas}`, curto, completo, '🧐').catch(() => 0);
      }
      await registrar(`Pontos de ${p.adversario} ${p.passadas ? 'recalculados' : 'calculados'} (${fonte.nome}): ${r.placarNov}×${r.placarAdv}, ${res.escalacoes} escalações, ${scouts.length} jogadores${faltam.length ? `, sem reconhecer: ${faltam.join(', ')}` : ''}${!comMinutos.length ? ' (sem estatísticas)' : ''}.`);
      return;
    } catch (e) { await registrar(`Resultado ${p.adversario} (${fonte.nome}): ${(e as Error).message}`); }
  }
}

// ── 4. Boatos: prazo vencido e contratação confirmada ───────────────────────
async function sincronizarBoatos(fontes: Fonte[]) {
  const vencidos = await sql(`SELECT id, jogador FROM tfc_boatos WHERE status = 'aberto' AND prazo IS NOT NULL AND prazo < now() - interval '1 hour'`);
  for (const b of vencidos) { await resolverBoato(b.id!, 'nao_fechou'); await registrar(`Boato encerrado pelo prazo: ${b.jogador} não veio.`); }

  const fonte = fontes.find((f) => f.transferenciasChegando);
  if (!fonte || !(await aCada('transferencias', 12 * 3600))) return;
  const abertos = await sql(`SELECT id, jogador, criado_em FROM tfc_boatos WHERE status = 'aberto'`);
  if (!abertos.length) return;
  const chegadas = await fonte.transferenciasChegando!();
  for (const b of abertos) {
    const alvo = norm(b.jogador);
    const sobrenome = alvo.split(' ').pop()!;
    const veio = chegadas.some((c) => {
      const n = norm(c.nome);
      const bate = n === alvo || alvo.includes(n) || (alvo.includes(' ') && n.split(' ').pop() === sobrenome && n[0] === alvo[0]);
      return bate && new Date(c.data).getTime() >= new Date(b.criado_em!).getTime() - 30 * 86400_000;
    });
    if (veio) { await resolverBoato(b.id!, 'fechou'); await registrar(`Boato confirmado: ${b.jogador} veio! Acertadores ganharam XP.`); }
  }
}

// ── Orquestração ────────────────────────────────────────────────────────────
let rodandoAqui = false;

/** "Faltam 2h": uma vez por partida, entre 2h15 e 1h45 antes do início. */
async function lembretesDeTrava() {
  const agora = Date.now();
  const alvo = (await listarPartidas()).filter((p) => !p.travada && new Date(p.inicio).getTime() - agora <= 135 * MIN && new Date(p.inicio).getTime() - agora > 105 * MIN);
  let total = 0;
  for (const p of alvo) {
    if (!(await aCada(`lembrete:${p.id}`, 6 * 3600))) continue;
    const quem = await sql(
      `SELECT DISTINCT pu.usuario_id FROM tfc_push pu JOIN tfc_usuarios u ON u.id = pu.usuario_id AND NOT u.banido AND NOT u.bot
       WHERE NOT EXISTS (SELECT 1 FROM tfc_escalacoes e WHERE e.usuario_id = pu.usuario_id AND e.partida_id = $1)`, [p.id]);
    if (!quem.length) continue;
    total += await salvarAvisos(quem.map((q) => ({
      usuario: q.usuario_id!, chave: `lembrete:${p.id}`, icone: '⏰', link: `/tigre-fc/escalar?partida=${encodeURIComponent(p.id)}`,
      texto: `Faltam 2h para travar a escalação contra o ${p.adversario}. Monta seu time antes do apito!`,
    })));
  }
  return total;
}

/**
 * Lembrete da noite (20h–22h de Brasília), uma vez por dia: para quem ativou as notificações e ainda tem
 * XP do dia para pegar ou vai perder a sequência de dias seguidos à meia-noite.
 */
async function lembreteXpDoDia() {
  const hora = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()));
  if (hora < 20 || hora >= 22) return 0;
  const dia = diaSP();
  if (!(await aCada(`lembrete-xp:${dia}`, 20 * 3600))) return 0;
  const { xpDoDia } = await import('./jogador');
  const quem = await sql(
    `SELECT DISTINCT pu.usuario_id FROM tfc_push pu JOIN tfc_usuarios u ON u.id = pu.usuario_id AND NOT u.banido AND NOT u.bot LIMIT 1000`);
  const avisos: { usuario: string; chave: string; icone: string; link: string; texto: string }[] = [];
  for (const q of quem) {
    const d = await xpDoDia(q.usuario_id!).catch(() => null);
    if (!d) continue;
    const fezCheckin = d.itens.some((i) => i.acao === 'login_diario' && i.falta === 0);
    if (!fezCheckin && d.sequencia >= 2 && d.folgaUsada) { // com a folga da semana ainda livre, hoje não quebra a sequência
      avisos.push({ usuario: q.usuario_id!, chave: `xp-dia:${dia}`, icone: '🔥', link: '/tigre-fc/perfil#xp-do-dia',
        texto: `Sua sequência de ${d.sequencia} dias acaba à meia-noite! Entra no Tigre FC e garante mais um dia.` });
    } else if (d.falta >= 30) {
      const quemE = d.itens.find((i) => i.acao === 'tigre_do_dia' && i.falta > 0);
      avisos.push({ usuario: q.usuario_id!, chave: `xp-dia:${dia}`, icone: '🎁', link: '/tigre-fc/perfil#xp-do-dia',
        texto: quemE ? `Ainda tem +${d.falta} XP pra pegar hoje. O Quem é o Tigre? tá te esperando 🐯` : `Ainda tem +${d.falta} XP pra pegar hoje no Tigre FC. Zera à meia-noite!` });
    }
  }
  return avisos.length ? salvarAvisos(avisos) : 0;
}

export async function rodarAutomacao(origem: string) {
  if (rodandoAqui) return { ok: true, motivo: 'em-andamento' };
  // Agendadores e visitas: 1 rodada por faixa de horário (economia do banco). Admin e cron diário rodam sempre.
  if ((origem === 'http' || origem === 'trafego') && !(await naFaixa('auto'))) return { ok: true, motivo: 'faixa' };
  // Disparo por visita: no máximo 1× por minuto no site inteiro (o resto das visitas não custa nada).
  if (origem === 'trafego' && !(await aCada('trafego', 60))) return { ok: true, motivo: 'recente' };
  if (kvDisponivel) {
    try { if ((await kv(['SET', 'tfc:auto:lock', origem, 'NX', 'EX', 90])) !== 'OK') return { ok: true, motivo: 'em-andamento' }; } catch { /* segue */ }
  }
  rodandoAqui = true;
  const feito: string[] = [];
  try {
    await garantirSchema();
    await carregarAliases();
    // Contagens que esperaram no Redis durante o modo economia (banco já está ligado nesta rodada).
    await descarregarFila().then((n) => { if (n) feito.push(`fila:${n}`); }).catch(() => null);
    if (kvDisponivel) await kvPipeline([['SET', 'tfc:auto:ultimo', new Date().toISOString()], ...(origem === 'http' ? [['SET', 'tfc:auto:ultimo-agendador', new Date().toISOString()]] : [])] as (string | number)[][]).catch(() => null);
    await travarPartidasIniciadas().catch(() => 0);
    const fontes = fontesAtivas();
    await sincronizarBoatos(fontes).then(() => feito.push('boatos')).catch((e) => registrar(`Boatos: ${(e as Error).message}`));
    // Lembrete ~2 h antes da trava para quem ativou a notificação e ainda não escalou
    await lembreteXpDoDia().then((n) => { if (n) { feito.push('lembrete-xp'); registrar(`Lembrete de XP do dia enviado a ${n} torcedor(es).`); } })
      .catch((e) => registrar(`Lembrete de XP: ${(e as Error).message}`));
    // Bom dia, Tigre: aviso no celular às 7h, 1× por dia
    {
      const hora = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()));
      if (hora >= 7 && hora < 10 && (await aCada(`bomdia:${diaSP()}`, 20 * 3600))) {
        const bd = await import('@/lib/bom-dia');
        await bd.avisoBomDia().then((n) => { feito.push('bom-dia'); registrar(`Bom dia, Tigre: ${n} aviso(s).`); }).catch((e) => registrar(`Bom dia: ${(e as Error).message}`));
        // O e-mail da manhã sai pela programação de e-mails (/api/newsletter/programa).
      }
    }
    // Lance a lance: num jogo em andamento (ou que acabou há pouco), lê a ESPN para avisar os lances e publicar o resultado
    try {
      const { partidaEmFoco, aoVivo } = await import('@/lib/central-jogo');
      const foco = await partidaEmFoco();
      if (foco && !foco.simulacao) {
        const ini = new Date(foco.inicio).getTime();
        if (Date.now() > ini - 15 * 60e3 && Date.now() < ini + 5 * 3600e3) await aoVivo(foco.id).then((v) => { if (v) feito.push(`ao-vivo:${v.estado}`); });
      }
    } catch (e) { registrar(`Ao vivo: ${(e as Error).message}`); }
    await lembretesDeTrava().then((n) => { if (n) { feito.push('lembretes'); registrar(`Lembrete de escalação enviado a ${n} torcedor(es).`); } })
      .catch((e) => registrar(`Lembretes: ${(e as Error).message}`));
    // Régua de engajamento (escalação pendente, baú, primeiros passos, matéria nova): a cada ~30 min, 1 por torcedor por dia
    if (await aCada('engajamento', 28 * 60)) {
      await import('./engajamento').then((m) => m.rodarLembretes())
        .then((r) => {
          console.info(`[engajamento] ${r.avisos} aviso(s), ${r.emails} e-mail(s) · ${r.diag ?? ''}`);
          if (r.avisos || r.emails) { feito.push('engajamento'); registrar(`Engajamento: ${r.avisos} aviso(s), ${r.emails} e-mail(s).`); }
        })
        .catch((e) => { console.error('[engajamento] erro:', (e as Error).message); feito.push('engajamento-erro'); registrar(`Engajamento: ${(e as Error).message}`); });
    }
    // Pré-temporada: quem passou quem no ranking de XP, 1× por dia
    if (await aCada('social-xp', 24 * 3600)) {
      await avisosDoRankingXp().then((n) => { feito.push('social'); if (n) registrar(`Avisos de ranking: ${n}`); }).catch((e) => registrar(`Avisos: ${(e as Error).message}`));
    }
    // Duda: vigia, auto-correção, suporte pendente e resumo diário (tem trava própria; roda depois do essencial)
    const duda = () => import('./duda').then((d) => d.rodarDuda()).then((r) => { if (r) feito.push('duda'); }).catch((e) => registrar(`Duda: ${(e as Error).message}`));
    if (!fontes.length) { await duda(); return { ok: true, motivo: 'sem-fonte', feito }; }

    const linhas = await sql(`SELECT id, fonte_evento, auto_status, auto_em, auto_passadas FROM tfc_partidas`);
    const extra = new Map(linhas.map((l) => [l.id!, l]));
    const partidas: PartidaAuto[] = (await listarPartidas()).map((p) => {
      const e = extra.get(p.id);
      let refs: Refs = {};
      try { refs = e?.fonte_evento ? JSON.parse(e.fonte_evento) : {}; } catch { /* vazio */ }
      return { ...p, refs, autoStatus: e?.auto_status ?? null, autoEm: e?.auto_em ?? null, passadas: Number(e?.auto_passadas ?? 0) };
    });
    await sincronizarCalendario(fontes, partidas, origem === 'admin').then(() => feito.push('calendario')).catch((e) => registrar(`Calendário: ${(e as Error).message}`));
    for (const p of partidas) {
      await sincronizarEscalacao(fontes, p).catch((e) => registrar(`Escalação ${p.adversario}: ${(e as Error).message}`));
      await sincronizarResultado(fontes, p).catch((e) => registrar(`Resultado ${p.adversario}: ${(e as Error).message}`));
    }
    feito.push('partidas');
    await duda();
    return { ok: true, feito };
  } finally {
    rodandoAqui = false;
    if (kvDisponivel) { try { await kv(['DEL', 'tfc:auto:lock']); } catch { /* expira sozinho */ } }
  }
}

export async function statusAutomacao() {
  let log: { t: string; msg: string }[] = [];
  let naoMapeados: Record<string, string[]> = {};
  let teamId: string | null = null;
  if (kvDisponivel) {
    try {
      const [l, tid] = (await kvPipeline([['LRANGE', 'tfc:auto:log', 0, 49], ['GET', 'tfc:espn:teamid']])) as [string[], string | null];
      log = (l ?? []).map((x) => JSON.parse(x)); teamId = tid;
      const partidas = await sql(`SELECT id FROM tfc_partidas`);
      const sets = partidas.length ? ((await kvPipeline(partidas.map((p) => ['SMEMBERS', `tfc:auto:naomap:${p.id}`]))) as string[][]) : [];
      naoMapeados = Object.fromEntries(partidas.map((p, i) => [p.id!, sets[i] ?? []]).filter(([, v]) => (v as string[]).length));
    } catch { /* sem Redis */ }
  }
  return { fontes: fontesAtivas().map((f) => f.nome), teamId: process.env.ESPN_TEAM_ID ?? teamId, log, naoMapeados };
}
