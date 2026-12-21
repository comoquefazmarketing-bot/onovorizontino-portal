import type { Metadata } from 'next';
import PainelSeo from '@/components/admin/PainelSeo';

export const metadata: Metadata = { title: 'SEO e audiência | Admin', robots: { index: false, follow: false } };

export default function Page() {
  return <PainelSeo />;
}
