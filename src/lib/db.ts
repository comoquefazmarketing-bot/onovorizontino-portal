// Cliente mínimo para Neon Postgres via HTTP (mesmo protocolo do @neondatabase/serverless), sem dependências.
// A integração Neon da Vercel cria DATABASE_URL (prefixo "DATABASE"). Aceita também POSTGRES_URL / STORAGE_URL.

const CONN = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? process.env.STORAGE_URL ?? '';

export const dbDisponivel = /^postgres(ql)?:\/\//.test(CONN);

export type Linha = Record<string, string | null>;
type Param = string | number | boolean | null;

function endpoints(): string[] {
  const host = new URL(CONN.replace(/^postgres(ql)?:/, 'https:')).hostname;
  // Driver oficial troca o 1º rótulo do host por "api."; versões antigas usavam o host direto.
  return [`https://${host.replace(/^[^.]+\./, 'api.')}/sql`, `https://${host}/sql`];
}

async function enviar(body: unknown): Promise<unknown> {
  if (!dbDisponivel) throw new Error('DB não configurado');
  let ultimoErro: unknown;
  for (const url of endpoints()) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Neon-Connection-String': CONN,
          'Neon-Raw-Text-Output': 'true',
          'Neon-Array-Mode': 'false',
        },
        body: JSON.stringify(body),
        cache: 'no-store',
        signal: AbortSignal.timeout(6000),
      });
      if (res.status === 404) { ultimoErro = new Error('404'); continue; }
      const data = (await res.json()) as { message?: string };
      if (!res.ok) throw new Error(data?.message ?? `DB ${res.status}`);
      return data;
    } catch (e) {
      ultimoErro = e;
      // Erro de SQL (resposta do servidor) não adianta tentar no outro endpoint.
      if (e instanceof Error && !/fetch failed|404|ENOTFOUND|timeout|aborted/i.test(e.message)) throw e;
    }
  }
  throw ultimoErro instanceof Error ? ultimoErro : new Error('DB indisponível');
}

const txt = (p: Param) => (p === null ? null : String(p));

/** Executa uma query parametrizada ($1, $2…). Valores voltam como texto. */
export async function sql(query: string, params: Param[] = []): Promise<Linha[]> {
  const r = (await enviar({ query, params: params.map(txt) })) as { rows?: Linha[] };
  return r.rows ?? [];
}

/** Várias queries numa transação só. */
export async function sqlTransacao(qs: { query: string; params?: Param[] }[]): Promise<Linha[][]> {
  const r = (await enviar({ queries: qs.map((q) => ({ query: q.query, params: (q.params ?? []).map(txt) })) })) as {
    results?: { rows?: Linha[] }[];
  };
  return (r.results ?? []).map((x) => x.rows ?? []);
}

let schemaPronto: Promise<void> | null = null;

/** Cria as tabelas do Tigre FC se ainda não existem (idempotente, 1× por instância). */
export function garantirSchema(): Promise<void> {
  if (!schemaPronto) {
    schemaPronto = sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS tfc_usuarios (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          google_sub text UNIQUE NOT NULL,
          email text, nome text, avatar_url text, apelido text, cidade text,
          xp_total integer NOT NULL DEFAULT 0,
          banido boolean NOT NULL DEFAULT false,
          criado_em timestamptz NOT NULL DEFAULT now(),
          ultimo_acesso timestamptz NOT NULL DEFAULT now())` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_xp_eventos (
          id bigserial PRIMARY KEY,
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          acao text NOT NULL, ref text NOT NULL, xp integer NOT NULL,
          criado_em timestamptz NOT NULL DEFAULT now(),
          UNIQUE (usuario_id, acao, ref))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_xp_eventos_usuario_data ON tfc_xp_eventos (usuario_id, criado_em)` },
      // Perfil editável: foto do Google guardada à parte, para o login não sobrescrever a escolhida.
      { query: `ALTER TABLE tfc_usuarios ADD COLUMN IF NOT EXISTS avatar_google text` },
      { query: `ALTER TABLE tfc_usuarios ADD COLUMN IF NOT EXISTS avatar_personalizado boolean NOT NULL DEFAULT false` },
      { query: `UPDATE tfc_usuarios SET avatar_google = avatar_url WHERE avatar_google IS NULL AND NOT avatar_personalizado` },
      { query: `CREATE UNIQUE INDEX IF NOT EXISTS tfc_usuarios_apelido_unico ON tfc_usuarios (lower(apelido)) WHERE apelido IS NOT NULL` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_avatares (
          usuario_id uuid PRIMARY KEY REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          mime text NOT NULL, dados text NOT NULL, atualizado_em timestamptz NOT NULL DEFAULT now())` },
      // ── Rodadas ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_partidas (
          id text PRIMARY KEY, competicao text NOT NULL, rodada integer NOT NULL,
          adversario text NOT NULL, mando text NOT NULL DEFAULT 'casa', inicio timestamptz NOT NULL,
          status text NOT NULL DEFAULT 'agendada',
          placar_nov integer, placar_adv integer, formacao_oficial text, titulares_oficiais text,
          criado_em timestamptz NOT NULL DEFAULT now(), processado_em timestamptz)` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_escalacoes (
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          partida_id text NOT NULL REFERENCES tfc_partidas(id) ON DELETE CASCADE,
          formacao text NOT NULL, atletas text NOT NULL, capitao_id text NOT NULL, heroi_id text NOT NULL,
          palpite_nov integer NOT NULL, palpite_adv integer NOT NULL,
          salva_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (usuario_id, partida_id))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_escalacoes_partida ON tfc_escalacoes (partida_id)` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_scouts (
          partida_id text NOT NULL REFERENCES tfc_partidas(id) ON DELETE CASCADE, atleta_id text NOT NULL,
          titular boolean NOT NULL DEFAULT false, minutos integer NOT NULL DEFAULT 0,
          gols integer NOT NULL DEFAULT 0, assist integer NOT NULL DEFAULT 0,
          amarelo integer NOT NULL DEFAULT 0, vermelho integer NOT NULL DEFAULT 0,
          PRIMARY KEY (partida_id, atleta_id))` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_pontos_eventos (
          id bigserial PRIMARY KEY,
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          partida_id text NOT NULL REFERENCES tfc_partidas(id) ON DELETE CASCADE,
          tipo text NOT NULL, atleta_id text NOT NULL DEFAULT '', pontos integer NOT NULL,
          UNIQUE (usuario_id, partida_id, tipo, atleta_id))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_pontos_partida ON tfc_pontos_eventos (partida_id)` },
      // ── Ligas ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_ligas (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nome text NOT NULL, codigo text UNIQUE NOT NULL,
          tipo text NOT NULL DEFAULT 'privada', dono_id uuid REFERENCES tfc_usuarios(id) ON DELETE SET NULL,
          escudo text NOT NULL DEFAULT 'garra-ouro', patrocinador_nome text, patrocinador_logo text, patrocinador_link text,
          oculta boolean NOT NULL DEFAULT false, criada_em timestamptz NOT NULL DEFAULT now())` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_liga_membros (
          liga_id uuid NOT NULL REFERENCES tfc_ligas(id) ON DELETE CASCADE,
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          entrou_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (liga_id, usuario_id))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_liga_membros_usuario ON tfc_liga_membros (usuario_id)` },
      // ── Engatilhados: conquistas e divisões ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_conquistas_usuario (
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE, conquista_id text NOT NULL,
          obtida_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (usuario_id, conquista_id))` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_divisoes_usuario (
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE, competicao text NOT NULL,
          divisao text NOT NULL, posicao integer NOT NULL, percentil numeric NOT NULL,
          PRIMARY KEY (usuario_id, competicao))` },
      // Banco de reservas (até 5) na escalação da rodada
      { query: `ALTER TABLE tfc_escalacoes ADD COLUMN IF NOT EXISTS reservas text NOT NULL DEFAULT ''` },
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS local text` },
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS horario_confirmado boolean NOT NULL DEFAULT true` },
      // ── Automação (API-Football) ──
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS api_fixture_id integer` },
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS fonte_evento text` },
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS auto_status text` },
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS auto_em timestamptz` },
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS auto_passadas integer NOT NULL DEFAULT 0` },
      // ── Moderação pela torcida ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_denuncias (
          denunciado uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          denunciante uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          criado_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (denunciado, denunciante))` },
      // ── Vem ou Não Vem? (boatos do mercado) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_boatos (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(), jogador text NOT NULL, posicao text NOT NULL, clube text NOT NULL,
          fonte_nome text NOT NULL, fonte_url text, foto text, prazo timestamptz,
          status text NOT NULL DEFAULT 'aberto', criado_em timestamptz NOT NULL DEFAULT now(), resolvido_em timestamptz)` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_boato_palpites (
          boato_id uuid NOT NULL REFERENCES tfc_boatos(id) ON DELETE CASCADE,
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          vem boolean NOT NULL, criado_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (boato_id, usuario_id))` },
      // ── Simulação com bots (isolada do jogo real) ──
      { query: `ALTER TABLE tfc_usuarios ADD COLUMN IF NOT EXISTS bot boolean NOT NULL DEFAULT false` },
      // Patente exclusiva de Fundador (só a conta do criador do jogo; ver ehFundador em sessao.ts)
      { query: `ALTER TABLE tfc_usuarios ADD COLUMN IF NOT EXISTS fundador boolean NOT NULL DEFAULT false` },
      { query: `ALTER TABLE tfc_partidas ADD COLUMN IF NOT EXISTS simulacao boolean NOT NULL DEFAULT false` },
      { query: `ALTER TABLE tfc_ligas ADD COLUMN IF NOT EXISTS simulacao boolean NOT NULL DEFAULT false` },
      // ── Duelos 1×1 (um torcedor desafia outro para uma rodada) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_duelos (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(), codigo text UNIQUE NOT NULL,
          partida_id text NOT NULL REFERENCES tfc_partidas(id) ON DELETE CASCADE,
          desafiante_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          desafiado_id uuid REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          revanche_de uuid, status text NOT NULL DEFAULT 'aberto',
          pts_desafiante integer, pts_desafiado integer, vencedor_id uuid,
          criado_em timestamptz NOT NULL DEFAULT now(), aceito_em timestamptz, encerrado_em timestamptz)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_duelos_partida ON tfc_duelos (partida_id, status)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_duelos_desafiante ON tfc_duelos (desafiante_id)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_duelos_desafiado ON tfc_duelos (desafiado_id)` },
      // ── Notificação no celular (Web Push) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_push (
          endpoint text PRIMARY KEY, usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          p256dh text, auth text, criado_em timestamptz NOT NULL DEFAULT now(), ultimo_envio timestamptz)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_push_usuario ON tfc_push (usuario_id)` },
      // ── Avisos sociais (ultrapassagens, rodada fechada) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_avisos (
          id bigserial PRIMARY KEY, usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          chave text NOT NULL, icone text NOT NULL DEFAULT '🐯', texto text NOT NULL, link text,
          criado_em timestamptz NOT NULL DEFAULT now(), lido boolean NOT NULL DEFAULT false, UNIQUE (usuario_id, chave))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_avisos_usuario_data ON tfc_avisos (usuario_id, criado_em DESC)` },
      // ── Duda (agente de operação e suporte) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_suporte (
          id bigserial PRIMARY KEY, usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          texto text NOT NULL, categoria text, prioridade text NOT NULL DEFAULT 'normal', resumo text,
          status text NOT NULL DEFAULT 'pendente', resposta text, respondido_por text, tentativas integer NOT NULL DEFAULT 0,
          avaliacao smallint, criado_em timestamptz NOT NULL DEFAULT now(), respondido_em timestamptz)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_suporte_usuario ON tfc_suporte (usuario_id, criado_em DESC)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_suporte_status ON tfc_suporte (status, criado_em)` },
      { query: `ALTER TABLE tfc_suporte ADD COLUMN IF NOT EXISTS rascunho text` },
      // ── Save na nuvem: o que o torcedor monta no aparelho (Time dos Sonhos, Quem é o Tigre, Mercado) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_nuvem (
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          chave text NOT NULL, valor text NOT NULL, atualizado_em timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (usuario_id, chave))` },
      // ── Comentários das matérias (o Bate-Bola da Torcida; antes no Supabase) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_comentarios (
          id bigserial PRIMARY KEY, slug text NOT NULL,
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          parent_id bigint REFERENCES tfc_comentarios(id) ON DELETE CASCADE,
          texto text NOT NULL, status text NOT NULL DEFAULT 'ok', denuncias integer NOT NULL DEFAULT 0,
          criado_em timestamptz NOT NULL DEFAULT now())` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_comentarios_slug ON tfc_comentarios (slug, criado_em)` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_comentario_denuncias (
          comentario_id bigint NOT NULL REFERENCES tfc_comentarios(id) ON DELETE CASCADE,
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          criado_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (comentario_id, usuario_id))` },
      // ── Sentinela: o que o navegador do torcedor relata (layout vazando, erro de script, imagem quebrada) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_sentinela (
          chave text PRIMARY KEY, tipo text NOT NULL, pagina text NOT NULL, detalhe text NOT NULL,
          largura integer, contagem integer NOT NULL DEFAULT 1,
          primeiro_em timestamptz NOT NULL DEFAULT now(), ultimo_em timestamptz NOT NULL DEFAULT now())` },
      // ── Radar da Redação: notícias e possíveis furos sobre o clube (título, link, fonte e resumo próprio) ──
      { query: `CREATE TABLE IF NOT EXISTS tfc_radar (
          id text PRIMARY KEY, titulo text NOT NULL, link text NOT NULL, fonte text NOT NULL,
          oficial boolean NOT NULL DEFAULT false, publicado_em timestamptz, encontrado_em timestamptz NOT NULL DEFAULT now(),
          categoria text NOT NULL DEFAULT 'outro', prioridade smallint NOT NULL DEFAULT 1, furo boolean NOT NULL DEFAULT false,
          relevante boolean NOT NULL DEFAULT true, resumo text, por_ia boolean NOT NULL DEFAULT false,
          status text NOT NULL DEFAULT 'novo', rascunho text)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_radar_lista ON tfc_radar (relevante, status, encontrado_em DESC)` },
      // Trilha do torcedor logado (pixel próprio): página e hora, apagada após 90 dias; desligável no perfil
      { query: `ALTER TABLE tfc_usuarios ADD COLUMN IF NOT EXISTS rastreio_off boolean NOT NULL DEFAULT false` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_trilha (
          id bigserial PRIMARY KEY, usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          caminho text NOT NULL, criado_em timestamptz NOT NULL DEFAULT now())` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_trilha_usuario ON tfc_trilha (usuario_id, criado_em DESC)` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_trilha_data ON tfc_trilha (criado_em)` },
      // Termômetro de Pertinência: nota 0-100, faixa (verde publica sozinho, amarelo vai ao Felipe, cinza só registra)
      { query: `ALTER TABLE tfc_radar ADD COLUMN IF NOT EXISTS termometro smallint, ADD COLUMN IF NOT EXISTS faixa text,
          ADD COLUMN IF NOT EXISTS motivos text, ADD COLUMN IF NOT EXISTS descricao text, ADD COLUMN IF NOT EXISTS publicado_slug text` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_alertas (
          chave text PRIMARY KEY, nivel text NOT NULL, texto text NOT NULL, acao text,
          ocorrencias integer NOT NULL DEFAULT 1, criado_em timestamptz NOT NULL DEFAULT now(),
          visto_em timestamptz NOT NULL DEFAULT now(), resolvido_em timestamptz)` },
    ]).then(() => undefined).catch((e) => { schemaPronto = null; throw e; });
  }
  return schemaPronto;
}
