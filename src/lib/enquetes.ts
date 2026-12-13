// Enquetes das matérias: um voto por torcedor (conta logada) ou por aparelho (hash sem IP guardado).
import { createHmac } from 'node:crypto';
import { sql, sqlTransacao, garantirSchema } from '@/lib/db';

let pronto: Promise<void> | null = null;
function garantir() {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS tfc_enquete_votos (
          slug text NOT NULL, visitante text NOT NULL, opcao integer NOT NULL,
          criado_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (slug, visitante))` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

export const visitanteEnquete = (uid: string | null, ip: string, ua: string) =>
  uid ? `u:${uid}` : `a:${createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc').update(`${ip}|${ua}`).digest('base64url').slice(0, 22)}`;

export async function resultado(slug: string, n: number, visitante: string | null) {
  await garantir();
  const linhas = await sql(`SELECT opcao, count(*) AS n FROM tfc_enquete_votos WHERE slug = $1 GROUP BY opcao`, [slug]);
  const votos = Array.from({ length: n }, (_, i) => Number(linhas.find((l) => Number(l.opcao) === i)?.n ?? 0));
  let meu: number | null = null;
  if (visitante) {
    const [m] = await sql(`SELECT opcao FROM tfc_enquete_votos WHERE slug = $1 AND visitante = $2`, [slug, visitante]);
    meu = m ? Number(m.opcao) : null;
  }
  return { votos, total: votos.reduce((a, b) => a + b, 0), meu };
}

export async function votar(slug: string, opcao: number, visitante: string) {
  await garantir();
  const r = await sql(`INSERT INTO tfc_enquete_votos (slug, visitante, opcao) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING opcao`, [slug, visitante, opcao]);
  return r.length > 0;
}
