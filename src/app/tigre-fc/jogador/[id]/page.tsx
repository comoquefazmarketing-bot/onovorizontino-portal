import type { Metadata } from 'next';
import PerfilPublico from '@/components/tigre-fc/jogador/PerfilPublico';

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: 'Perfil do torcedor | Tigre FC', robots: { index: false } };

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <PerfilPublico id={id} />;
}
