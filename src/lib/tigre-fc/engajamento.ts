// Engajamento do Tigre FC: primeiros passos, funil e a régua de lembretes.
//
// Régua (roda na automação, das 10h às 21h de Brasília): no máximo 1 lembrete por torcedor por dia, o mais importante:
//   1. escalação pendente: a rodada abre e o jogo está a 48 h, ou a 6 h, e ele ainda não escalou
//      (o "faltam 2h" continua em automacao.ts);
//   2. baú da semana pronto: completou os 3 desafios e ainda não abriu o perfil para pegar o XP;
//   3. baú quase completo: falta 1 desafio e a semana fecha em até 30 h;
//   4. primeiros passos: o próximo passo que falta (só depois de 1 dia de conta);
//   5. matéria nova que ele ainda não abriu (pela trilha), se ele não desligou a personalização.
// Canais: aviso no app (sino) + celular para quem ativou; e-mail só para quem se inscreveu no Bom dia, Tigre,
// só para os tipos 1 e 2 e respeitando o teto de 3 e-mails por dia por pessoa. Quem desliga o tema
// "Lembretes do jogo" em Perfil → Avisos não recebe nada daqui.
import { sql, garantirSchema } from '@/lib/db';
import { salvarAvisos, type NovoAviso } from './social';
import { listarPartidas } from './rodada';
import { missoesDaSemana, semanaSP, diaSP } from './progresso';
import { abriuPagina, limparTrilha } from './trilha';

// ── Primeiros passos ──────────────────────────────────────────────────────────
export type Passo = { id: string; titulo: string; feito: boolean; link: string; cta: string };

export async function primeirosPassos(usuarioId: string): Promise<Passo[]> {
  await garantirSchema();
  const [l] = await sql(
    `SELECT
       EXISTS (SELECT 1 FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'time_sonhos') AS sonhos,
       EXISTS (SELECT 1 FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'leitura') AS leu,
       EXISTS (SELECT 1 FROM tfc_escalacoes e JOIN tfc_partidas p ON p.id = e.partida_id AND NOT p.simulacao WHERE e.usuario_id = $1) AS escalou,
       EXISTS (SELECT 1 FROM tfc_liga_membros m JOIN tfc_ligas g ON g.id = m.liga_id AND NOT g.simulacao WHERE m.usuario_id = $1) AS liga`,
    [usuarioId]);
  const sim = (v: unknown) => v === true || v === 't';
  return [
    { id: 'entrou', titulo: 'Entrar no Tigre FC', feito: true, link: '/tigre-fc/perfil', cta: 'Feito' },
    { id: 'sonhos', titulo: 'Montar e compartilhar o Time dos Sonhos', feito: sim(l?.sonhos), link: '/tigre-fc#time-dos-sonhos', cta: 'Montar' },
    { id: 'leitura', titulo: 'Ler uma matéria do portal até o fim', feito: sim(l?.leu), link: '/noticias', cta: 'Ler' },
    { id: 'escalou', titulo: 'Escalar o time para a rodada', feito: sim(l?.escalou), link: '/tigre-fc/escalar', cta: 'Escalar' },
    { id: 'liga', titulo: 'Entrar numa liga com a turma', feito: sim(l?.liga), link: '/tigre-fc/ligas', cta: 'Ver ligas' },
  ];
}

// ── Funil (painel do admin) ───────────────────────────────────────────────────
export async function funilGeral() {
  await garantirSchema();
  const [f] = await sql(
    `WITH u AS (SELECT id, criado_em, ultimo_acesso FROM tfc_usuarios WHERE NOT banido AND NOT bot)
     SELECT
       (SELECT count(*) FROM u)::int AS entrou,
       (SELECT count(DISTINCT x.usuario_id) FROM tfc_xp_eventos x JOIN u ON u.id = x.usuario_id WHERE x.acao = 'time_sonhos')::int AS sonhos,
       (SELECT count(DISTINCT x.usuario_id) FROM tfc_xp_eventos x JOIN u ON u.id = x.usuario_id WHERE x.acao = 'leitura')::int AS leitura,
       (SELECT count(DISTINCT e.usuario_id) FROM tfc_escalacoes e JOIN u ON u.id = e.usuario_id JOIN tfc_partidas p ON p.id = e.partida_id AND NOT p.simulacao)::int AS escalou,
       (SELECT count(DISTINCT m.usuario_id) FROM tfc_liga_membros m JOIN u ON u.id = m.usuario_id JOIN tfc_ligas g ON g.id = m.liga_id AND NOT g.simulacao)::int AS liga,
       (SELECT count(*) FROM u WHERE ultimo_acesso > now() - interval '7 days')::int AS ativos7,
       (SELECT count(*) FROM u WHERE criado_em > now() - interval '7 days')::int AS novos7,
       (SELECT count(DISTINCT p.usuario_id) FROM tfc_push p JOIN u ON u.id = p.usuario_id)::int AS push,
       (SELECT count(*) FROM tfc_avisos WHERE chave LIKE 'lembrete:%' AND criado_em > now() - interval '7 days')::int AS lembretes7`);
  const n = (k: string) => Number((f as Record<string, unknown>)?.[k] ?? 0);
  return {
    etapas: [
      { id: 'entrou', nome: 'Entrou no Tigre FC', n: n('entrou') },
      { id: 'sonhos', nome: 'Montou o Time dos Sonhos', n: n('sonhos') },
      { id: 'leitura', nome: 'Leu uma matéria até o fim', n: n('leitura') },
      { id: 'escalou', nome: 'Escalou numa rodada', n: n('escalou') },
      { id: 'liga', nome: 'Entrou numa liga', n: n('liga') },
    ],
    ativos7: n('ativos7'), novos7: n('novos7'), comPush: n('push'), lembretes7: n('lembretes7'),
  };
}

// ── Régua de lembretes ────────────────────────────────────────────────────────
type Lembrete = { tipo: 'escalacao' | 'bau' | 'bau-quase' | 'passo' | 'materia'; chave: string; icone: string; texto: string; link: string;
  email?: { assunto: string; titulo: string; texto: string; cta: string } };

const horaSP = () => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()));

/** A matéria mais nova publicada nas últimas 24 h (para o lembrete de leitura). */
async function materiaDoDia() {
  const { todasMaterias } = await import('@/lib/materias-auto');
  const m = (await todasMaterias().catch(() => []))[0];
  return m && Date.now() - Date.parse(m.criado_em) < 24 * 3600e3 ? m : null;
}

export async function rodarLembretes(): Promise<{ avisos: number; emails: number; diag?: string }> {
  const h = horaSP();
  if (h < 10 || h >= 21) return { avisos: 0, emails: 0 };
  await garantirSchema();
  const { garantirBomDia, filtrarPorTema, tokenSaida } = await import('@/lib/bom-dia');
  await garantirBomDia();
  const dia = diaSP();
  const agora = Date.now();

  // Rodada aberta mais próxima (não travada, até 72 h)
  const prox = (await listarPartidas()).find((p) => !p.travada && Date.parse(p.inicio) > agora && Date.parse(p.inicio) - agora < 72 * 3600e3);
  const horas = prox ? (Date.parse(prox.inicio) - agora) / 3600e3 : null;
  const estagio = horas === null ? null : horas <= 6 && horas > 2.5 ? '6h' : horas <= 48 && horas > 24 ? '48h' : null;

  const semana = semanaSP();
  const missoes = missoesDaSemana(semana.num);
  const fimSemana = Date.parse(`${semana.fim}T23:59:59-03:00`);
  const materia = await materiaDoDia();

  // Torcedores ativos nos últimos 30 dias que ainda não receberam lembrete hoje
  const candidatos = await sql(
    `SELECT u.id, u.email, (u.criado_em < now() - interval '1 day') AS antigo, u.rastreio_off FROM tfc_usuarios u
      WHERE NOT u.banido AND NOT u.bot AND u.ultimo_acesso > now() - interval '30 days'
        AND NOT EXISTS (SELECT 1 FROM tfc_avisos a WHERE a.usuario_id = u.id AND (a.chave LIKE 'lembrete:%') AND a.criado_em >= $1::date)
      ORDER BY u.ultimo_acesso DESC LIMIT 500`, [dia]);
  const permitidos = new Set(await filtrarPorTema(candidatos.map((c) => c.id!), 'lembretes').catch(() => candidatos.map((c) => c.id!)));

  const [jaHoje] = await sql(`SELECT count(DISTINCT usuario_id)::int AS n FROM tfc_avisos WHERE chave LIKE 'lembrete:%' AND criado_em >= $1::date`, [dia]);
  const motivos: Record<string, number> = {};
  const avisos: NovoAviso[] = [];
  const emails: { email: string; l: Lembrete }[] = [];
  for (const c of candidatos) {
    const uid = c.id!;
    if (!permitidos.has(uid)) continue;
    let l: Lembrete | null = null;
    // Só vale um lembrete que ele ainda não recebeu (o mesmo aviso não volta)
    const recebidos = new Set((await sql(`SELECT chave FROM tfc_avisos WHERE usuario_id = $1 AND chave LIKE 'lembrete:%' AND criado_em > now() - interval '60 days'`, [uid])).map((x) => x.chave!));
    const novo = (x: Lembrete | null) => (x && !recebidos.has(x.chave) ? x : null);

    // 1. Escalação pendente
    if (prox && estagio) {
      const [e] = await sql(`SELECT 1 AS ok FROM tfc_escalacoes WHERE usuario_id = $1 AND partida_id = $2`, [uid, prox.id]);
      if (!e) {
        const jogo = prox.mando === 'casa' ? `FURIA Novorizontino x ${prox.adversario}` : `${prox.adversario} x FURIA Novorizontino`;
        const quando = estagio === '48h' ? 'em 2 dias' : 'daqui a poucas horas';
        l = novo({ tipo: 'escalacao', chave: `lembrete:esc:${prox.id}:${estagio}`, icone: '🎯', link: `/tigre-fc/escalar?partida=${encodeURIComponent(prox.id)}`,
          texto: `${jogo} é ${quando} e você ainda não escalou. Monte seu time, escolha o capitão e crave o placar!`,
          email: { assunto: `🎯 Seu time para ${jogo} ainda está vazio`, titulo: `${jogo} é ${quando}`,
            texto: 'Você ainda não escalou para a rodada. Leva 1 minuto: escolha os 11, o capitão e o herói e crave o placar. A escalação trava no apito inicial.', cta: 'Escalar agora' } });
      }
    }

    // 2 e 3. Baú da semana
    if (!l) {
      const cont = await sql(`SELECT acao, count(*)::int AS n FROM tfc_xp_eventos WHERE usuario_id = $1 AND criado_em >= $2::timestamptz GROUP BY acao`, [uid, semana.inicio]);
      const por = Object.fromEntries(cont.map((x) => [x.acao!, Number(x.n)]));
      const faltam = missoes.filter((m) => (por[m.acao] ?? 0) < m.meta);
      if (!(por.bau_semanal > 0)) {
        if (faltam.length === 0) {
          l = novo({ tipo: 'bau', chave: `lembrete:bau:${semana.id}`, icone: '🎁', link: '/tigre-fc/perfil',
            texto: 'Seu baú da semana está pronto! Abra o perfil e pegue +100 XP.',
            email: { assunto: '🎁 Seu baú de +100 XP está pronto', titulo: 'Você completou os desafios da semana',
              texto: 'O baú de +100 XP já é seu. É só abrir o seu perfil no Tigre FC para receber.', cta: 'Abrir o baú' } });
        } else if (faltam.length === 1 && fimSemana - agora < 30 * 3600e3) {
          const m = faltam[0];
          l = novo({ tipo: 'bau-quase', chave: `lembrete:bau-quase:${semana.id}`, icone: '⏳', link: m.link,
            texto: `Falta só 1 desafio para o baú de +100 XP: ${m.titulo.charAt(0).toLowerCase()}${m.titulo.slice(1)}. A semana fecha domingo à noite!` });
        }
      }
    }

    // 4. Próximo dos primeiros passos (depois de 1 dia de conta, um lembrete por passo)
    if (!l && (c.antigo === 't' || (c.antigo as unknown) === true)) {
      const passos = await primeirosPassos(uid);
      const falta = passos.find((p) => !p.feito && p.id !== 'escalou' && !recebidos.has(`lembrete:passo:${p.id}`));
      if (falta) {
        l = { tipo: 'passo', chave: `lembrete:passo:${falta.id}`, icone: '🧭', link: falta.link,
          texto: `Próximo passo no Tigre FC: ${falta.titulo.charAt(0).toLowerCase()}${falta.titulo.slice(1)}. Complete os primeiros passos e ganhe +60 XP.` };
      }
    }

    // 5. Matéria nova que ele não abriu (só com a personalização ligada)
    const rastreioOff = c.rastreio_off === 't' || (c.rastreio_off as unknown) === true;
    if (!l && materia && !rastreioOff && !(await abriuPagina(uid, `/noticias/${materia.slug}`, '2 days'))) {
      l = novo({ tipo: 'materia', chave: `lembrete:materia:${materia.slug}`.slice(0, 170), icone: '📰', link: `/noticias/${materia.slug}`,
        texto: `Saiu agora: ${materia.titulo}` });
    }

    if (!l) { motivos.nada = (motivos.nada ?? 0) + 1; continue; }
    motivos[l.tipo] = (motivos[l.tipo] ?? 0) + 1;
    avisos.push({ usuario: uid, chave: l.chave, icone: l.icone, texto: l.texto.slice(0, 280), link: l.link });
    if (l.email && c.email) emails.push({ email: String(c.email).toLowerCase(), l });
  }

  const nAvisos = avisos.length ? await salvarAvisos(avisos) : 0;

  // E-mail: só inscritos ativos no Bom dia, Tigre, máximo de 3 por pessoa por dia, dentro da cota do Resend
  let nEmails = 0;
  if (emails.length && process.env.RESEND_API_KEY && process.env.NEWSLETTER_REMETENTE) {
    const { enviarEmail, cotaRestante, moldura, botao, utm, esc, SITE, pausa } = await import('@/lib/email');
    for (const { email, l } of emails.slice(0, 40)) {
      if ((await cotaRestante()) <= 0) break;
      const [ins] = await sql(`SELECT 1 AS ok FROM tfc_newsletter WHERE email = $1 AND ativo`, [email]);
      if (!ins) continue;
      const [hoje] = await sql(`SELECT count(*)::int AS n FROM tfc_news_envios WHERE email = $1 AND enviado_em >= $2::date`, [email, dia]);
      if (Number(hoje?.n ?? 0) >= 3) continue;
      const campanha = `lembrete:${dia}:${l.tipo}`;
      const [nova] = await sql(`INSERT INTO tfc_news_envios (campanha, email) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING email`, [campanha, email]);
      if (!nova) continue;
      const e = l.email!;
      const html = moldura(`<h1 style="color:#fff;margin:0 0 14px">${esc(e.titulo)}</h1><p>${esc(e.texto)}</p>${botao(e.cta, utm(l.link, campanha))}`,
        `${SITE}/api/newsletter/sair?e=${encodeURIComponent(email)}&t=${tokenSaida(email)}`, 'TIGRE FC · PORTAL O NOVORIZONTINO');
      if (await enviarEmail(email, e.assunto, html)) nEmails++;
      else await sql(`DELETE FROM tfc_news_envios WHERE campanha = $1 AND email = $2`, [campanha, email]);
      await pausa(600);
    }
  }

  // Faxina da trilha (uma vez por dia basta, mas é barata)
  if (h === 10) await limparTrilha().catch(() => null);
  const diag = `candidatos ${candidatos.length} · permitidos ${permitidos.size} · já lembrados hoje ${Number(jaHoje?.n ?? 0)} · jogo ${prox ? `${prox.adversario} em ${Math.round(horas!)}h` : 'nenhum em 72h'} (${estagio ?? 'fora da janela'}) · matéria do dia ${materia ? 'sim' : 'não'} · ${Object.entries(motivos).map(([k, v]) => `${k} ${v}`).join(', ') || 'sem candidatos'}`;
  return { avisos: nAvisos, emails: nEmails, diag };
}
