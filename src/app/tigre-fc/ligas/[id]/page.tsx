import type { Metadata } from 'next';
import LigaDetalhe from '@/components/tigre-fc/ligas/LigaDetalhe';

export const metadata: Metadata = { title: 'Liga | Tigre FC', robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ nova?: string }> }) {
  const [{ id }, { nova }] = await Promise.all([params, searchParams]);
  return <LigaDetalhe id={id} nova={nova === '1'} />;
}
