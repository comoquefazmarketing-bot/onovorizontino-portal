// Endereço antigo (temporada 2026): leva para a escalação nova.
import { redirect } from 'next/navigation';

export default async function Page({ params }: { params: Promise<{ jogoId: string }> }) {
  const { jogoId } = await params;
  redirect(/^[a-z0-9-]+$/.test(jogoId) && /[a-z]/.test(jogoId) ? `/tigre-fc/escalar?partida=${jogoId}` : '/tigre-fc/escalar');
}
