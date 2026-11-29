import type { Metadata } from 'next';
import FaleComAGente from '@/components/tigre-fc/ajuda/FaleComAGente';

export const metadata: Metadata = { title: 'Fale com a gente | Tigre FC', robots: { index: false } };

export default function Page() {
  return <FaleComAGente />;
}
