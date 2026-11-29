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
    ]).then(() => undefined).catch((e) => { schemaPronto = null; throw e; });
  }
  return schemaPronto;
}
