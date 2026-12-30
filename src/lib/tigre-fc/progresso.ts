// Regras puras de progressão do Tigre FC (sem I/O): XP por ação, níveis, patentes e missões semanais.
// Fonte: docs/TIGRE-FC-ARQUITETURA-GAME.md §2.

export type Acao = 'primeiro_login' | 'login_diario' | 'voto_mercado' | 'time_sonhos' | 'leitura' | 'bau_semanal'
  | 'escalou_rodada' | 'sequencia_5' | 'cravou_placar' | 'leitura_perfeita' | 'tigre_do_dia' | 'tigre_do_dia_rapido' | 'boato_palpite' | 'boato_acerto'
  | 'duelo_aceito' | 'duelo_vitoria' | 'convite_amigo' | 'convite_aceito' | 'app_instalado' | 'mandar_moral' | 'enquete' | 'nota_jogo'
  | 'primeiros_passos' | 'celular_cadastrado' | 'bomdia_email'
  | 'penalti_gol' | 'penalti_bonus' | 'falta_gol' | 'defesa_jorjao' | 'desafio_dia' | 'convite_ativo' | 'convite_estreia' | 'seq_3' | 'seq_7' | 'seq_14' | 'seq_30';

export const ACOES: Record<Acao, { xp: number; limiteDia?: number; rotulo: string }> = {
  primeiro_login: { xp: 50, rotulo: 'Boas-vindas ao Tigre FC' },
  login_diario:   { xp: 5, limiteDia: 1, rotulo: 'Check-in do dia' },
  voto_mercado:   { xp: 10, limiteDia: 3, rotulo: 'Voto no Mercado da Torcida' },
  time_sonhos:    { xp: 20, limiteDia: 1, rotulo: 'Time dos Sonhos compartilhado' },
  leitura:        { xp: 5, limiteDia: 5, rotulo: 'Matéria lida até o fim' },
  bau_semanal:    { xp: 100, rotulo: 'Baú das missões da semana' },
  escalou_rodada: { xp: 50, rotulo: 'Escalação da rodada' },
  sequencia_5:    { xp: 100, rotulo: 'Marco de 5 rodadas escaladas' },
  cravou_placar:  { xp: 40, rotulo: 'Placar cravado' },
  leitura_perfeita: { xp: 80, rotulo: 'Leitura perfeita (11/11)' },
  tigre_do_dia:   { xp: 30, rotulo: 'Acertou o Quem é o Tigre?' },
  tigre_do_dia_rapido: { xp: 20, rotulo: 'Bônus: Tigre do dia em até 3 chutes' },
  boato_palpite:  { xp: 5, limiteDia: 5, rotulo: 'Palpite no Vem ou Não Vem?' },
  boato_acerto:   { xp: 25, rotulo: 'Acertou um boato do mercado' },
  duelo_aceito:   { xp: 10, limiteDia: 5, rotulo: 'Duelo marcado' },
  duelo_vitoria:  { xp: 40, rotulo: 'Venceu um duelo 1×1' },
  // Convite 2.0: 25 XP quando o amigo entra e 75 quando ele começa a jogar (convite_ativo).
  convite_amigo:  { xp: 25, limiteDia: 10, rotulo: 'Amigo entrou pelo seu convite' },
  convite_aceito: { xp: 25, rotulo: 'Entrou pelo convite de um amigo' },
  app_instalado:  { xp: 30, rotulo: 'Instalou o Tigre FC na tela de início' },
  mandar_moral:   { xp: 5, limiteDia: 3, rotulo: 'Mandou moral pra um torcedor' },
  enquete:        { xp: 5, limiteDia: 3, rotulo: 'Votou numa enquete do portal' },
  nota_jogo:      { xp: 15, rotulo: 'Deu as notas da torcida no jogo' },
  primeiros_passos: { xp: 60, rotulo: 'Completou os primeiros passos' },
  // Missões "Torcedor conectado": uma vez por conta (ref 'v1'), só o servidor concede.
  celular_cadastrado: { xp: 100, rotulo: 'Missão: celular cadastrado' },
  bomdia_email:   { xp: 100, rotulo: 'Missão: Bom dia, Tigre no e-mail' },
  penalti_gol:    { xp: 15, limiteDia: 5, rotulo: 'Gol no Pênalti no Jorjão' },
  falta_gol:      { xp: 20, limiteDia: 5, rotulo: 'Gol no Faltas no Jorjão' },
  defesa_jorjao:  { xp: 15, limiteDia: 5, rotulo: 'Defesa no Goleiro no Jorjão' },
  penalti_bonus:  { xp: 25, limiteDia: 1, rotulo: 'Bônus: 4 ou 5 gols no Pênalti' },
  desafio_dia:    { xp: 40, limiteDia: 1, rotulo: 'Desafio do dia no Jorjão' },
  convite_ativo:  { xp: 75, rotulo: 'Seu convidado começou a jogar' },
  convite_estreia: { xp: 25, rotulo: 'Estreia no Tigre FC (convite)' },
  // Sequência de dias com check-in: cada marco paga uma vez por sequência (ref = dia em que a sequência começou).
  seq_3:  { xp: 15, rotulo: 'Sequência de 3 dias' },
  seq_7:  { xp: 50, rotulo: 'Sequência de 7 dias' },
  seq_14: { xp: 100, rotulo: 'Sequência de 14 dias' },
  seq_30: { xp: 200, rotulo: 'Sequência de 30 dias' },
};

/** XP que dá para pegar todo dia, na ordem em que aparece para o jogador ("XP do dia"). */
export const XP_DO_DIA: { acao: Acao; titulo: string; link: string; cta: string; bonus?: Acao }[] = [
  { acao: 'login_diario',  titulo: 'Check-in do dia',               link: '/tigre-fc/perfil',          cta: 'Feito ao entrar' },
  { acao: 'tigre_do_dia',  titulo: 'Acerte o Quem é o Tigre?',      link: '/tigre-fc/quem-e',          cta: 'Jogar', bonus: 'tigre_do_dia_rapido' },
  { acao: 'desafio_dia',   titulo: 'Desafio do dia no Jorjão',      link: '/tigre-fc/minijogos',       cta: 'Jogar' },
  { acao: 'voto_mercado',  titulo: 'Vote no Mercado da Torcida',    link: '/tigre-fc#mercado',         cta: 'Votar' },
  { acao: 'boato_palpite', titulo: 'Palpite no Vem ou Não Vem?',    link: '/tigre-fc/vem-ou-nao-vem',  cta: 'Palpitar' },
  { acao: 'leitura',       titulo: 'Leia matérias até o fim',       link: '/noticias',                 cta: 'Ler' },
  { acao: 'time_sonhos',   titulo: 'Compartilhe o Time dos Sonhos', link: '/tigre-fc#time-dos-sonhos', cta: 'Montar' },
  { acao: 'mandar_moral',  titulo: 'Mande moral para 3 torcedores',  link: '/tigre-fc/ranking',         cta: 'Ver torcedores' },
];

export const MARCOS_SEQUENCIA: { dias: number; acao: Acao }[] = [
  { dias: 3, acao: 'seq_3' }, { dias: 7, acao: 'seq_7' }, { dias: 14, acao: 'seq_14' }, { dias: 30, acao: 'seq_30' },
];

/** Segunda-feira (AAAA-MM-DD) da semana de um dia AAAA-MM-DD. */
export function semanaDoDia(dia: string) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/**
 * Sequência de dias seguidos com check-in, com uma folga por semana: um dia sem check-in não quebra a sequência
 * se for o único da semana (segunda a domingo). Dois dias seguidos sem check-in, ou duas faltas na mesma semana, zeram.
 * `dias` conta só os dias com check-in; `inicio` é o primeiro dia da sequência (ref dos marcos).
 * Se hoje ainda não teve check-in, conta até ontem (hoje ainda não é falta).
 */
export function calcularSequencia(diasComCheckin: Set<string>, hoje: string) {
  const menos = (d: string) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10); };
  let cursor = diasComCheckin.has(hoje) ? hoje : menos(hoje);
  let dias = 0; let inicio: string | null = null;
  const folgas = new Set<string>();
  let folgaEstaSemana = false;
  for (let i = 0; i < 400; i++) {
    if (diasComCheckin.has(cursor)) { dias++; inicio = cursor; cursor = menos(cursor); continue; }
    const semana = semanaDoDia(cursor);
    const anterior = menos(cursor);
    if (!folgas.has(semana) && diasComCheckin.has(anterior)) {
      folgas.add(semana); if (semana === semanaDoDia(hoje)) folgaEstaSemana = true;
      cursor = anterior; continue;
    }
    break;
  }
  return { dias, inicio, folgaUsadaNaSemana: folgaEstaSemana || folgas.has(semanaDoDia(hoje)) };
}

/** Próximo marco da sequência (ou null depois dos 30 dias). */
export const proximoMarco = (dias: number) => {
  const m = MARCOS_SEQUENCIA.find((x) => x.dias > dias);
  return m ? { dias: m.dias, xp: ACOES[m.acao].xp, falta: m.dias - dias } : null;
};

/** Missões que valem uma vez só por conta (aparecem no topo do XP do dia até serem cumpridas). */
export const MISSOES_UNICAS: { acao: Acao; titulo: string; texto: string; icone: string }[] = [
  { acao: 'celular_cadastrado', titulo: 'Cadastre seu celular', texto: 'Notícias quentes do Tigre por SMS ou WhatsApp', icone: '📲' },
  { acao: 'bomdia_email', titulo: 'Bom dia, Tigre no e-mail', texto: 'O resumo da manhã no seu e-mail', icone: '☀️' },
];

/** Ações que o navegador pode reportar (as outras só o servidor concede). */
export const ACOES_CLIENTE: Acao[] = ['time_sonhos', 'leitura', 'app_instalado', 'penalti_gol', 'penalti_bonus', 'falta_gol', 'defesa_jorjao'];

// ── Níveis ─────────────────────────────────────────────────────────────────
/** XP acumulado necessário para chegar ao nível n (nível 1 = 0 XP). */
export const xpDoNivel = (n: number) => (n <= 1 ? 0 : Math.round(100 * Math.pow(n - 1, 1.5)));

export function nivelDe(xp: number) {
  let n = 1;
  while (xp >= xpDoNivel(n + 1)) n++;
  const base = xpDoNivel(n), prox = xpDoNivel(n + 1);
  return { nivel: n, xpNoNivel: xp - base, xpParaProximo: prox - base, pct: Math.min(100, Math.round(((xp - base) / (prox - base)) * 100)) };
}

export type Raridade = 'prata' | 'ouro' | 'neon' | 'lenda';

export const PATENTES: { min: number; nome: string; raridade: Raridade; cor: string }[] = [
  { min: 50, nome: 'Imortal',                 raridade: 'lenda', cor: '#F5C400' },
  { min: 40, nome: 'Lenda de Novo Horizonte', raridade: 'lenda', cor: '#F5C400' },
  { min: 30, nome: 'Fera do Jorjão',          raridade: 'neon',  cor: '#22D3EE' },
  { min: 20, nome: 'Garra Aurinegra',         raridade: 'neon',  cor: '#FACC15' },
  { min: 10, nome: 'Tigre da Arquibancada',   raridade: 'ouro',  cor: '#EAB308' },
  { min: 5,  nome: 'Tigre de Várzea',         raridade: 'prata', cor: '#D97706' },
  { min: 1,  nome: 'Filhote',                 raridade: 'prata', cor: '#A1A1AA' },
];

/** Patente exclusiva do criador do jogo. Não vem de nível: é presa à conta. Não dá ponto nem XP. */
export const PATENTE_FUNDADOR = { min: 0, nome: 'Fundador', raridade: 'lenda' as Raridade, cor: '#F5C400' };
export const patenteDoJogador = (nivel: number, fundador?: boolean) => (fundador ? PATENTE_FUNDADOR : patenteDe(nivel));
/** Rótulo para listas: "Fundador" ou "Garra Aurinegra II". */
export const rotuloDoJogador = (nivel: number, patente?: string) => (patente === PATENTE_FUNDADOR.nome ? PATENTE_FUNDADOR.nome : rotuloPatente(nivel));

export const patenteDe = (nivel: number) => PATENTES.find((p) => nivel >= p.min) ?? PATENTES[PATENTES.length - 1];

/**
 * Divisão dentro da patente (I → II → III, a III é a mais alta), como nos games de ranked:
 * a faixa de níveis da patente é dividida em 3. Imortal não tem divisão (é o topo).
 */
export function divisaoDe(nivel: number): 1 | 2 | 3 | null {
  const asc = [...PATENTES].reverse();
  const i = asc.findIndex((p, k) => nivel >= p.min && (k === asc.length - 1 || nivel < asc[k + 1].min));
  if (i < 0 || i === asc.length - 1) return null;
  const min = asc[i].min, tam = asc[i + 1].min - min;
  const d = nivel - min;
  return d < Math.ceil(tam / 3) ? 1 : d < Math.ceil((2 * tam) / 3) ? 2 : 3;
}
export const ROMANO = ['', 'I', 'II', 'III'] as const;
/** "Garra Aurinegra II" (ou só "Imortal"). */
export const rotuloPatente = (nivel: number) => { const d = divisaoDe(nivel); return `${patenteDe(nivel).nome}${d ? ` ${ROMANO[d]}` : ''}`; };

// ── Datas no fuso de Brasília (sem horário de verão desde 2019) ─────────────
export function diaSP(d = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}
export const inicioDoDiaSP = (dia: string) => `${dia}T00:00:00-03:00`;

/** Semana ISO (segunda a domingo) no fuso de Brasília. */
export function semanaSP(d = new Date()) {
  const [y, m, dd] = diaSP(d).split('-').map(Number);
  const data = new Date(Date.UTC(y, m - 1, dd));
  const dow = (data.getUTCDay() + 6) % 7; // 0 = segunda
  const segunda = new Date(data); segunda.setUTCDate(data.getUTCDate() - dow);
  const quinta = new Date(segunda); quinta.setUTCDate(segunda.getUTCDate() + 3);
  const ano = quinta.getUTCFullYear();
  const num = Math.floor((quinta.getTime() - Date.UTC(ano, 0, 1)) / 86400000 / 7) + 1;
  const domingo = new Date(segunda); domingo.setUTCDate(segunda.getUTCDate() + 6);
  return { id: `${ano}-S${String(num).padStart(2, '0')}`, num, inicio: inicioDoDiaSP(segunda.toISOString().slice(0, 10)), fim: domingo.toISOString().slice(0, 10) };
}

// ── Missões semanais ───────────────────────────────────────────────────────
export type Missao = { id: string; titulo: string; acao: Acao; meta: number; link: string; cta: string };

const CATALOGO: Missao[] = [
  { id: 'votar3',    titulo: 'Vote em 3 reforços no Mercado da Torcida', acao: 'voto_mercado', meta: 3, link: '/tigre-fc#mercado',         cta: 'Votar' },
  { id: 'sonhos1',   titulo: 'Monte e compartilhe o seu Time dos Sonhos', acao: 'time_sonhos',  meta: 1, link: '/tigre-fc#time-dos-sonhos', cta: 'Montar' },
  { id: 'ler3',      titulo: 'Leia 3 matérias do portal até o fim',      acao: 'leitura',      meta: 3, link: '/noticias',                 cta: 'Ler' },
  { id: 'boatos3',   titulo: 'Dê palpite em 3 boatos do Vem ou Não Vem?', acao: 'boato_palpite', meta: 3, link: '/tigre-fc/vem-ou-nao-vem', cta: 'Palpitar' },
  { id: 'quem3',     titulo: 'Acerte o Quem é o Tigre? em 3 dias',      acao: 'tigre_do_dia', meta: 3, link: '/tigre-fc/quem-e',          cta: 'Jogar' },
  { id: 'presenca4', titulo: 'Faça check-in em 4 dias da semana',         acao: 'login_diario', meta: 4, link: '/tigre-fc/perfil',          cta: 'Ver' },
];

/** 3 missões por semana, girando pelo catálogo. */
export function missoesDaSemana(num: number): Missao[] {
  const inicio = num % CATALOGO.length;
  return [0, 1, 2].map((k) => CATALOGO[(inicio + k) % CATALOGO.length]);
}

// ── Requisito para criar liga ──────────────────────────────────────────────
/** Nível mínimo para criar liga privada (entrar por convite é livre). Ajustável por TIGRE_FC_NIVEL_LIGA. */
export const NIVEL_CRIAR_LIGA = 3;

export function requisitoCriarLiga(xp: number, nivelMin = NIVEL_CRIAR_LIGA) {
  const nv = nivelDe(xp);
  const xpAlvo = xpDoNivel(nivelMin);
  return {
    nivelMin, nivelAtual: nv.nivel, patenteMin: patenteDe(nivelMin).nome, liberado: nv.nivel >= nivelMin,
    xp, xpAlvo, xpFalta: Math.max(0, xpAlvo - xp), pct: Math.min(100, Math.round((xp / Math.max(1, xpAlvo)) * 100)),
  };
}
