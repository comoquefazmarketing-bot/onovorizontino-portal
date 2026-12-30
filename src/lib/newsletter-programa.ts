// Programação automática dos e-mails do Bom dia, Tigre (roda a cada 10 min pelo agendador do GitHub).
//  · 7h–10h  manhã: resumo do dia (+ evento da agenda, se houver)
//  · 10h–19h matéria nova: alerta com resumo e botão "Ler a matéria" (no máximo 1 por dia, 2 h depois do último e-mail)
//  · 19h–22h noite: "Boa noite, Tigre" com o evento da noite, as matérias do dia que ainda não foram e o Tigre FC
// Teto: 3 e-mails por dia por inscrito, nada entre 22h e 7h e o limite diário do Resend (cota no Redis).
// Cada campanha guarda quem já recebeu (tfc_news_envios); se o tempo da rodada acabar, a próxima continua de onde parou.
import { sql } from '@/lib/db';
import { kv, kvDisponivel } from '@/lib/kv';
import type { MateriaEstatica } from '@/data/materias-estaticas';
import { liberadaParaEnvio, todasMaterias } from '@/lib/materias-auto';
import { eventoDo } from '@/data/agenda-newsletter';
import { diaSP } from '@/lib/tigre-fc/progresso';
import { pausado } from '@/lib/rede/pausa';
import { garantirBomDia, enviarNewsletter, resumoDoDia, tokenSaida } from '@/lib/bom-dia';
import { SITE, esc, pausa, enviarEmail, cotaRestante, moldura, botao, utm, emailConfigurado } from '@/lib/email';

const TEMPO_RODADA = 40_000;
const horaSP = () => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date()));

/** Matérias publicadas nas últimas 36 h que ainda não foram por e-mail. */
async function materiasPendentes(): Promise<MateriaEstatica[]> {
  const agora = Date.now();
  const recentes = (await todasMaterias()).filter((m) => liberadaParaEnvio(m) && agora - new Date(m.criado_em).getTime() < 36 * 3600e3)
    .sort((a, b) => b.criado_em.localeCompare(a.criado_em));
  if (!recentes.length) return [];
  const ja = new Set((await sql(`SELECT slug FROM tfc_news_materias WHERE slug = ANY($1::text[])`, [`{${recentes.map((m) => `"${m.slug}"`).join(',')}}`])).map((l) => l.slug!));
  return recentes.filter((m) => !ja.has(m.slug));
}

const cartaoMateria = (m: MateriaEstatica, campanha: string) => {
  const link = utm(`/noticias/${m.slug}`, campanha);
  return `<div style="margin:0 0 22px">
    ${m.imagem_capa ? `<a href="${link}"><img src="${m.imagem_capa.startsWith('http') ? m.imagem_capa : SITE + m.imagem_capa}" alt="" width="508" style="width:100%;height:auto;display:block;border:0"></a>` : ''}
    <p style="color:#F5C400;font-size:11px;letter-spacing:2px;margin:12px 0 4px">${esc(m.categoria.toUpperCase())}</p>
    <h2 style="color:#fff;font-size:20px;line-height:1.25;margin:0 0 8px"><a style="color:#fff;text-decoration:none" href="${link}">${esc(m.titulo)}</a></h2>
    <p style="margin:0;color:#ccc">${esc(m.resumo_ia)}</p>
    ${botao('Ler a matéria', link)}</div>`;
};

/** Monta o e-mail de uma campanha (matéria nova ou noite). */
async function montar(tipo: string, dia: string, campanha: string, slugs: string[]) {
  const todas = await todasMaterias();
  const materias = slugs.map((s) => todas.find((m) => m.slug === s)).filter((m): m is MateriaEstatica => Boolean(m));
  if (tipo === 'materia') {
    const assunto = `📰 ${materias[0]?.titulo ?? 'Matéria nova no portal'}${materias.length > 1 ? ` (+${materias.length - 1})` : ''}`;
    const corpo = `<h1 style="color:#fff;margin:0 0 18px">📰 Saiu agora no portal</h1>${materias.map((m) => cartaoMateria(m, campanha)).join('')}`;
    return { assunto, corpo };
  }
  const evento = eventoDo(dia, 'noite');
  const r = await resumoDoDia();
  const outras = materias.length ? [] : r.destaques.slice(0, 3);
  const assunto = evento?.assunto ?? `🌙 Boa noite, Tigre: ${materias[0]?.titulo ?? (r.proxima ? `faltam ${r.proxima.dias} dias para a estreia` : 'o resumo do dia')}`;
  const corpo = `<h1 style="color:#fff;margin:0 0 14px">🌙 Boa noite, Tigre!</h1>
    ${evento ? `<div style="border:1px solid #F5C400;padding:16px;margin:0 0 20px"><p style="color:#F5C400;font-weight:bold;margin:0 0 8px">${esc(evento.titulo)}</p><p style="margin:0">${esc(evento.texto)}</p>${botao(evento.cta.texto, utm(evento.cta.link, campanha))}</div>` : ''}
    ${r.proxima ? `<p>Faltam <b>${r.proxima.dias} dias</b> para ${esc(r.proxima.mando === 'casa' ? 'FURIA Novorizontino x ' + r.proxima.adversario : r.proxima.adversario + ' x FURIA Novorizontino')}.</p>` : ''}
    ${materias.length ? `<p style="color:#F5C400;font-weight:bold;margin-top:18px">Hoje no portal</p>${materias.map((m) => cartaoMateria(m, campanha)).join('')}` : ''}
    ${outras.length ? `<p style="color:#F5C400;font-weight:bold;margin-top:18px">Para ler hoje à noite</p>${outras.map((m) => `<p style="margin:6px 0"><a style="color:#fff" href="${utm(`/noticias/${m.slug}`, campanha)}">${esc(m.titulo)}</a></p>`).join('')}` : ''}
    <div style="background:#151515;padding:16px;margin-top:18px">
      <p style="color:#F5C400;font-weight:bold;margin:0 0 6px">Tigre FC</p>
      ${r.top.length ? `<p style="margin:0 0 6px">Top 3 do ranking: ${r.top.map((t, i) => `${i + 1}º ${esc(t.nome)} (${t.xp} XP)`).join(' · ')}</p>` : ''}
      <p style="margin:0">Já respondeu o Quem é o Tigre? de hoje? Vale XP antes da meia-noite.</p>
      ${botao('Jogar o Quem é o Tigre?', utm('/tigre-fc/quem-e', campanha))}</div>`;
  return { assunto, corpo };
}

/** Envia (ou continua enviando) uma campanha para os inscritos que ainda não receberam. */
async function enviarCampanha(id: string, inicio: number): Promise<number> {
  const [c] = await sql(`SELECT id, tipo, dia::text AS dia, slugs FROM tfc_news_campanhas WHERE id = $1`, [id]);
  if (!c) return 0;
  const { assunto, corpo } = await montar(c.tipo!, c.dia!, id, (c.slugs ?? '').split(',').filter(Boolean));
  const faltam = await sql(`SELECT n.email FROM tfc_newsletter n WHERE n.ativo
     AND NOT EXISTS (SELECT 1 FROM tfc_news_envios e WHERE e.campanha = $1 AND e.email = n.email) LIMIT 300`, [id]);
  let n = 0;
  for (const l of faltam) {
    // Pausada no meio do envio: sai sem marcar a campanha como concluída, para quem falta receber depois
    if (Date.now() - inicio > TEMPO_RODADA || (await pausado('email')) || (await cotaRestante()) <= 0) return n; // continua na próxima rodada
    const email = l.email!;
    if (await enviarEmail(email, assunto, moldura(corpo, `${SITE}/api/newsletter/sair?e=${encodeURIComponent(email)}&t=${tokenSaida(email)}`))) {
      n++;
      await sql(`INSERT INTO tfc_news_envios (campanha, email) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [id, email]);
    }
    await pausa(600);
  }
  await sql(`UPDATE tfc_news_campanhas SET concluida = true WHERE id = $1`, [id]);
  return n;
}

async function criarCampanha(id: string, tipo: string, dia: string, slugs: string[]) {
  await sql(`INSERT INTO tfc_news_campanhas (id, tipo, dia, slugs) VALUES ($1, $2, $3::date, $4) ON CONFLICT (id) DO NOTHING`, [id, tipo, dia, slugs.join(',')]);
  for (const s of slugs) await sql(`INSERT INTO tfc_news_materias (slug, campanha) VALUES ($1, $2) ON CONFLICT (slug) DO NOTHING`, [s, id]);
}

/** Uma rodada da programação. Devolve uma linha para o log da automação (ou null se não fez nada). */
export async function rodarProgramaEmails(): Promise<string | null> {
  if (!emailConfigurado() || (await pausado('email'))) return null;
  const hora = horaSP();
  if (hora < 7 || hora >= 22) return null;
  // Trava para duas rodadas não enviarem ao mesmo tempo
  if (kvDisponivel) {
    try { if ((await kv(['SET', 'email:programa:trava', '1', 'NX', 'EX', 55])) !== 'OK') return null; } catch { /* segue */ }
  }
  const inicio = Date.now();
  await garantirBomDia();
  const dia = diaSP();
  const log: string[] = [];

  // Aviso único no Tigre FC (sino + celular) para quem tem conta e ainda não recebe o e-mail: ativa com um toque, sem e-mail extra
  if (hora >= 12 && hora < 20 && kvDisponivel) {
    try {
      if ((await kv(['SET', 'email:aviso-ativar:2026-12', '1', 'NX', 'EX', 40 * 86400])) === 'OK') {
        const quem = await sql(`SELECT u.id FROM tfc_usuarios u WHERE u.email IS NOT NULL AND NOT u.banido AND NOT u.bot
           AND lower(u.email) NOT IN (SELECT email FROM tfc_newsletter WHERE ativo) LIMIT 2000`);
        if (quem.length) {
          const { salvarAvisos } = await import('@/lib/tigre-fc/social');
          await salvarAvisos(quem.map((q) => ({ usuario: q.id!, chave: 'bomdia:ativar-email', icone: '☀️', link: '/tigre-fc/perfil#bom-dia-email',
            texto: 'O Bom dia, Tigre agora chega no e-mail: notícias, mercado e o desafio do dia. Toque para ativar com um clique.' })));
          log.push(`aviso para ativar o e-mail: ${quem.length}`);
        }
      }
    } catch { /* tenta na próxima */ }
  }

  // 1) Manhã
  if (hora < 10) {
    const n = await enviarNewsletter();
    if (n) log.push(`manhã: ${n}`);
    const [falta] = await sql(`SELECT count(*) AS n FROM tfc_newsletter WHERE ativo AND (ultimo_envio IS NULL OR ultimo_envio < $1::date)`, [dia]);
    if (Number(falta?.n ?? 0) === 0) await sql(`UPDATE tfc_news_campanhas SET concluida = true WHERE id = $1`, [`bomdia:${dia}`]);
    if (Number(falta?.n ?? 0) > 0) return log.length ? `E-mails · ${log.join(' · ')}` : null;
  }

  // 2) Campanhas de hoje que ficaram pela metade
  const abertas = await sql(`SELECT id FROM tfc_news_campanhas WHERE dia = $1::date AND NOT concluida AND tipo <> 'bomdia' ORDER BY criado_em`, [dia]);
  for (const a of abertas) {
    const n = await enviarCampanha(a.id!, inicio);
    if (n) log.push(`${a.id}: ${n}`);
    if (Date.now() - inicio > TEMPO_RODADA) return `E-mails · ${log.join(' · ')}`;
  }

  const hoje = await sql(`SELECT id, tipo, criado_em FROM tfc_news_campanhas WHERE dia = $1::date ORDER BY criado_em DESC`, [dia]);
  const ultima = hoje[0] ? new Date(hoje[0].criado_em!).getTime() : 0;
  const temNoite = hoje.some((c) => c.tipo === 'noite');

  // 3) Noite (19h–22h): sempre sai, com o evento do dia e o que ainda não foi
  if (hora >= 19 && !temNoite && hoje.length < 3) {
    const pend = (await materiasPendentes()).slice(0, 4).map((m) => m.slug);
    const id = `noite:${dia}`;
    await criarCampanha(id, 'noite', dia, pend);
    const n = await enviarCampanha(id, inicio);
    log.push(`noite: ${n}`);
  }
  // 4) Matéria nova (10h–19h): 1 alerta por dia, 2 h depois do último e-mail, deixando a vaga da noite
  else if (hora >= 10 && hora < 19 && hoje.filter((c) => c.tipo !== 'noite').length < 2 && Date.now() - ultima >= 2 * 3600e3) {
    const pend = (await materiasPendentes()).slice(0, 3);
    if (pend.length) {
      const id = `materia:${dia}:${pend[0].slug}`.slice(0, 120);
      await criarCampanha(id, 'materia', dia, pend.map((m) => m.slug));
      const n = await enviarCampanha(id, inicio);
      log.push(`matéria nova (${pend.length}): ${n}`);
    }
  }
  return log.length ? `E-mails · ${log.join(' · ')}` : null;
}
