// Trilha do torcedor logado: que páginas do próprio portal ele abriu e quando (pixel próprio, primeira parte).
// Serve só para personalizar lembretes e e-mails e para o painel do funil. Regras:
//  • só usuários logados no Tigre FC; visitante anônimo fica só na contagem agregada (metricas.ts);
//  • o torcedor desliga em Perfil → Privacidade (tfc_usuarios.rastreio_off);
//  • só o caminho da página (sem parâmetros) e a hora; apagado depois de 90 dias;
//  • nada fora do portal: nenhum pixel de terceiros.
import { sql, garantirSchema } from '@/lib/db';

export const DIAS_RETENCAO = 90;

/** Grava uma página vista. Ignora repetição da mesma página pelo mesmo torcedor em 10 minutos. */
export async function registrarTrilha(usuarioId: string, caminho: string) {
  await garantirSchema();
  await sql(
    `INSERT INTO tfc_trilha (usuario_id, caminho)
     SELECT $1::uuid, $2::text WHERE EXISTS (SELECT 1 FROM tfc_usuarios WHERE id = $1::uuid AND NOT rastreio_off AND NOT bot)
       AND NOT EXISTS (SELECT 1 FROM tfc_trilha WHERE usuario_id = $1::uuid AND caminho = $2::text AND criado_em > now() - interval '10 minutes')`,
    [usuarioId, caminho.slice(0, 200)]);
}

export async function rastreioDesligado(usuarioId: string) {
  await garantirSchema();
  const [l] = await sql(`SELECT rastreio_off FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
  return l?.rastreio_off === 't' || (l?.rastreio_off as unknown) === true;
}

/** Liga ou desliga. Ao desligar, apaga a trilha já gravada desse torcedor. */
export async function definirRastreio(usuarioId: string, desligado: boolean) {
  await garantirSchema();
  await sql(`UPDATE tfc_usuarios SET rastreio_off = $2 WHERE id = $1`, [usuarioId, desligado]);
  if (desligado) await sql(`DELETE FROM tfc_trilha WHERE usuario_id = $1`, [usuarioId]);
}

/** O torcedor já abriu esta página (desde `desde`)? */
export async function abriuPagina(usuarioId: string, caminho: string, desde = '30 days') {
  const [l] = await sql(`SELECT 1 AS ok FROM tfc_trilha WHERE usuario_id = $1 AND caminho = $2 AND criado_em > now() - $3::interval LIMIT 1`, [usuarioId, caminho, desde]);
  return Boolean(l);
}

export const limparTrilha = () => sql(`DELETE FROM tfc_trilha WHERE criado_em < now() - interval '${DIAS_RETENCAO} days'`);

/** Páginas mais vistas por torcedores logados (painel do admin). */
export async function paginasMaisVistas(dias = 7, limite = 15) {
  await garantirSchema();
  return (await sql(
    `SELECT caminho, count(*)::int AS vistas, count(DISTINCT usuario_id)::int AS torcedores FROM tfc_trilha
      WHERE criado_em > now() - make_interval(days => $1::int) GROUP BY caminho ORDER BY vistas DESC LIMIT $2::int`, [dias, limite]))
    .map((l) => ({ caminho: l.caminho!, vistas: Number(l.vistas), torcedores: Number(l.torcedores) }));
}
