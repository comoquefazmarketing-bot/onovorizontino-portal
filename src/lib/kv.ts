// Cliente mínimo para Redis via REST (Upstash / Vercel KV), sem dependências.
// Variáveis aceitas (integração Upstash da Vercel): prefixo KV_, UPSTASH_REDIS_ ou STORAGE_.

const URL   = process.env.KV_REST_API_URL   ?? process.env.UPSTASH_REDIS_REST_URL   ?? process.env.STORAGE_REST_API_URL   ?? process.env.STORAGE_KV_REST_API_URL;
const TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.STORAGE_REST_API_TOKEN ?? process.env.STORAGE_KV_REST_API_TOKEN;

export const kvDisponivel = Boolean(URL && TOKEN);

type Cmd = (string | number)[];

/** Executa vários comandos de uma vez. Retorna o `result` de cada um, na ordem. */
export async function kvPipeline(cmds: Cmd[]): Promise<unknown[]> {
  if (!kvDisponivel) throw new Error('KV não configurado');
  const res = await fetch(`${URL}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds.map((c) => c.map(String))),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`KV ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string }[];
  return data.map((d) => {
    if (d.error) throw new Error(d.error);
    return d.result;
  });
}

export async function kv(cmd: Cmd): Promise<unknown> {
  const [r] = await kvPipeline([cmd]);
  return r;
}
