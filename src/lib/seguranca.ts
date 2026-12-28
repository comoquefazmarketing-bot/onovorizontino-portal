// Utilitários de segurança do servidor: segredos (comparação em tempo constante, falha fechada),
// limite de taxa via Redis e identificação de cliente sem guardar IP em claro.
import { createHash, timingSafeEqual } from 'crypto';
import type { NextRequest } from 'next/server';
import { kvPipeline, kvDisponivel } from '@/lib/kv';

function igual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Confere um segredo vindo em Authorization: Bearer, x-admin-secret, x-webhook-secret ou x-cron-secret.
 * FALHA FECHADA: se nenhuma das variáveis estiver configurada, ninguém passa.
 */
export function segredoConfere(req: NextRequest, variaveis: string[], corpo?: string | null): boolean {
  const segredos = variaveis.map((v) => process.env[v]).filter((s): s is string => Boolean(s && s.length >= 16));
  if (!segredos.length) return false;
  const recebidos = [
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, ''),
    req.headers.get('x-admin-secret'), req.headers.get('x-webhook-secret'), req.headers.get('x-cron-secret'), corpo,
  ].filter((s): s is string => Boolean(s));
  return recebidos.some((r) => segredos.some((s) => igual(r, s)));
}

/**
 * Chamada do agendador da Vercel: ela manda o CRON_SECRET do projeto, qualquer que seja o tamanho. Sem a variável, ninguém passa.
 * Só para rotas de cron com trava própria (idempotentes); as demais usam segredoConfere, que exige 16 caracteres.
 */
export function cronConfere(req: NextRequest): boolean {
  const segredo = (process.env.CRON_SECRET ?? '').trim();
  return Boolean(segredo) && igual((req.headers.get('authorization') ?? '').trim(), `Bearer ${segredo}`);
}

/** Identificador do cliente (hash do IP, nunca o IP em claro). */
export function idCliente(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'anon';
  return createHash('sha256').update(`${ip}:${process.env.AUTH_SECRET ?? 'tfc'}`).digest('hex').slice(0, 20);
}

/**
 * Limite de taxa (janela fixa). Retorna true se ainda pode. Sem Redis, deixa passar (disponibilidade),
 * já que as regras de negócio (chaves únicas, limites diários de XP) continuam valendo no banco.
 */
export async function dentroDoLimite(chave: string, max: number, janelaSeg: number): Promise<boolean> {
  if (!kvDisponivel) return true;
  try {
    const k = `tfc:rl:${chave}:${Math.floor(Date.now() / 1000 / janelaSeg)}`;
    const [n] = (await kvPipeline([['INCR', k], ['EXPIRE', k, janelaSeg + 5]])) as [number];
    return Number(n) <= max;
  } catch { return true; }
}
