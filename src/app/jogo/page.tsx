// /jogo leva à Central da partida da vez (rolando, recém-encerrada ou a próxima).
import { redirect } from 'next/navigation';
import { partidaEmFoco } from '@/lib/central-jogo';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const p = await partidaEmFoco().catch(() => null);
  redirect(p ? `/jogo/${p.id}` : '/tabela');
}
