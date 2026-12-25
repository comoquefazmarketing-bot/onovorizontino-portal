// Lance a lance automático (sem ninguém digitar): roda a cada leitura nova da ESPN (Central do Jogo e automação).
//  · avisa no sino e no celular: início, gols, expulsões, intervalo e fim (cada lance uma vez só)
//  · no apito final, publica a matéria do resultado com gols, cartões, substituições, números e o lance a lance
import { kv, kvDisponivel } from '@/lib/kv';
import { pausado } from '@/lib/rede/pausa';
import { sql } from '@/lib/db';
import { CLUBE } from '@/data/clube';
import { nomeCompeticao } from '@/lib/tigre-fc/pontuacao';
import type { Partida } from '@/lib/tigre-fc/rodada';
import type { AoVivo, Lance } from '@/lib/central-jogo';
import { salvarMateriaAuto } from '@/lib/materias-auto';

const AVISA = new Set(['inicio', 'gol', 'gol-contra', 'vermelho', 'intervalo', 'fim']);
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export async function depoisDaLeitura(p: Partida, ref: number, v: AoVivo) {
  if (p.simulacao) return;
  if (v.estado !== 'post' && v.escalacao) await import('@/lib/social/x').then((x) => x.escalacaoNoX(p, v)).catch(() => null);
  if (v.estado === 'in' || v.estado === 'post') await avisarLances(p, ref, v);
  if (v.estado === 'post') await publicarResultado(p, v);
}

async function avisarLances(p: Partida, ref: number, v: AoVivo) {
  if (!kvDisponivel) return;
  const chave = `tfc:lances:avisados:${ref}`;
  const importantes = [...v.lances].reverse().filter((l) => AVISA.has(l.chave));
  if (!importantes.length) return;
  // Primeira leitura com o jogo já andando: marca o passado como visto e só avisa o lance mais recente
  const ja = Number(await kv(['SCARD', chave]).catch(() => 0));
  const novos: Lance[] = [];
  if (!ja && importantes.length > 1) {
    await kv(['SADD', chave, ...importantes.slice(0, -1).map((l) => l.id)]).catch(() => null);
  }
  for (const l of importantes.slice(ja ? 0 : -1)) {
    if (Number(await kv(['SADD', chave, l.id]).catch(() => 0)) === 1) novos.push(l);
  }
  await kv(['EXPIRE', chave, 7 * 86400]).catch(() => null);
  if (!novos.length) return;
  await import('@/lib/social/x').then((x) => x.lancesNoX(p, novos)).catch(() => null);
  const quem = await sql(`SELECT id FROM tfc_usuarios WHERE NOT banido AND NOT bot LIMIT 5000`);
  if (!quem.length) return;
  const { salvarAvisos } = await import('@/lib/tigre-fc/social');
  for (const l of novos) {
    const icone = l.chave === 'gol' || l.chave === 'gol-contra' ? '⚽' : l.chave === 'vermelho' ? '🟥' : l.chave === 'fim' ? '🏁' : '⏱️';
    await salvarAvisos(quem.map((q) => ({ usuario: q.id!, chave: `jogo:${p.id}:${l.id}`, icone, texto: `${l.minuto ? `${l.minuto} · ` : ''}${l.frase.replace(/^\S+\s/, '')}`, link: `/jogo/${p.id}` })));
  }
}

/** Monta a matéria do resultado (também usada no replay, sem gravar). */
export function montarMateria(p: Partida, v: AoVivo, nomeComp?: string) {
  const nov = v.placarNov ?? 0, adv = v.placarAdv ?? 0;
  const casa = p.mando === 'casa';
  const confronto = casa ? `${CLUBE} ${nov} x ${adv} ${p.adversario}` : `${p.adversario} ${adv} x ${nov} ${CLUBE}`;
  const comp = nomeComp ?? nomeCompeticao(p.competicao);
  const fase = p.rodada > 0 ? `pela ${p.rodada}ª rodada do ${comp}` : `pelo ${comp}`;
  const cronologia = [...v.lances].reverse();
  const nomesGol = (nosso: boolean) => cronologia.filter((l) => l.chave === 'gol' && l.nosso === nosso).map((l) => `${(l.frase.match(/(?:TIGRE!|:)\s(.+?) marca/) ?? [])[1] ?? 'gol'}${l.minuto ? ` (${l.minuto})` : ''}`);
  const nossos = nomesGol(true), deles = nomesGol(false);
  const autores = [...new Set(nossos.map((n) => n.replace(/\s\(.+\)$/, '')))];
  const resultado = nov > adv ? 'vitória' : nov < adv ? 'derrota' : 'empate';
  const titulo = nov > adv
    ? `${confronto}: ${autores.length ? `${autores.slice(0, 2).join(' e ')} ${autores.length > 1 ? 'marcam' : 'marca'} e o Tigre vence` : 'Tigre vence'} ${fase}`
    : nov < adv ? `${confronto}: Tigre perde ${fase}` : `${confronto}: Tigre empata ${fase}`;
  const data = new Date(p.inicio).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'long' });
  const resumo = `${resultado === 'vitória' ? 'Vitória' : resultado === 'derrota' ? 'Derrota' : 'Empate'} do ${CLUBE} ${fase}: ${confronto.replace(`${CLUBE} `, 'Tigre ').replace(` ${CLUBE}`, ' Tigre')}${p.local ? `, em ${p.local}` : ''}. ${nossos.length ? `Gols do Tigre: ${nossos.join(', ')}.` : ''} Veja os lances, os números e dê a sua nota aos jogadores.`.replace(/\s+/g, ' ').trim();
  const cartoes = cronologia.filter((l) => l.chave === 'amarelo' || l.chave === 'vermelho');
  const subs = cronologia.filter((l) => l.chave === 'substituicao' && l.nosso);
  const conteudo = `<p>Fim de jogo ${fase}: <b>${esc(confronto)}</b>${p.local ? `, em ${esc(p.local)}` : ''}, neste ${data}. ${resultado === 'vitória' ? 'Vitória do Tigre.' : resultado === 'derrota' ? 'Derrota do Tigre.' : 'Empate.'}</p>
${nossos.length || deles.length ? `<h2>Os gols</h2><ul>${nossos.map((g) => `<li>⚽ Tigre: ${esc(g)}</li>`).join('')}${deles.map((g) => `<li>⚽ ${esc(p.adversario)}: ${esc(g)}</li>`).join('')}</ul>` : '<p>O jogo terminou sem gols.</p>'}
${v.estatisticas.length ? `<h2>Os números do jogo</h2><table><thead><tr><th>Tigre</th><th></th><th>${esc(p.adversario)}</th></tr></thead><tbody>${v.estatisticas.map((s) => `<tr><td>${esc(s.nov)}</td><td>${esc(s.nome)}</td><td>${esc(s.adv)}</td></tr>`).join('')}</tbody></table>` : ''}
${cartoes.length ? `<h2>Cartões</h2><ul>${cartoes.map((l) => `<li>${esc(l.minuto)} ${esc(l.frase)}</li>`).join('')}</ul>` : ''}
${subs.length ? `<h2>As mudanças do Tigre</h2><ul>${subs.map((l) => `<li>${esc(l.minuto)} ${esc(l.frase.replace(/^🔄\s/, ''))}</li>`).join('')}</ul>` : ''}
<h2>Lance a lance</h2><ol>${cronologia.map((l) => `<li><b>${esc(l.minuto || '')}</b> ${esc(l.frase)}</li>`).join('')}</ol>
<p>Dê a sua nota de 0 a 10 para cada jogador na <a href="/jogo/${p.id}">Central do Jogo</a> (vale XP no Tigre FC) e confira a <a href="/tabela">tabela do Tigre no Paulistão</a>.</p>
<p><em>Dados da partida: ESPN. Texto gerado automaticamente pelo Portal O Novorizontino a partir dos dados oficiais do jogo.</em></p>`;
  const slug = slugify(`${casa ? `${CLUBE}-${nov}-x-${adv}-${p.adversario}` : `${p.adversario}-${adv}-x-${nov}-${CLUBE}`}-${comp}${p.rodada > 0 ? `-rodada-${p.rodada}` : ''}`);
  return { slug, titulo, resumo, conteudo, palavras: [`${CLUBE} x ${p.adversario}`, `${p.adversario} x Novorizontino`, `resultado Novorizontino`, comp, ...autores] };
}

async function publicarResultado(p: Partida, v: AoVivo) {
  if (v.placarNov === null || v.placarAdv === null) return;
  if (await pausado('redacao')) return; // antes da trava: ao religar, a matéria ainda pode sair
  if (kvDisponivel && (await kv(['SET', `tfc:materia-jogo:${p.id}`, '1', 'NX', 'EX', 30 * 86400]).catch(() => null)) !== 'OK') return;
  const m = montarMateria(p, v);
  const nova = await salvarMateriaAuto({ ...m, categoria: 'Jogo', imagem: `/capa/jogo/${p.id}`, partidaId: p.id });
  if (nova) {
    const { registrar } = await import('@/lib/tigre-fc/automacao');
    await registrar(`Matéria do jogo publicada: ${m.titulo}`).catch(() => null);
  }
}
