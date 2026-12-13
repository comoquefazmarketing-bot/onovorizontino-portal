import type { Metadata } from 'next';
import PainelAoVivo from '@/components/admin/PainelAoVivo';

export const metadata: Metadata = { title: 'Painel ao vivo | Admin', robots: { index: false, follow: false } };

export default function Page() {
  return <PainelAoVivo />;
}
