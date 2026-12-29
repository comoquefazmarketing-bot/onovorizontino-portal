import type { Metadata } from 'next';
import SalaGR from '@/components/escritorio/SalaGR';

// Interno: os números só saem de /api/gr-imports/metricas com login de admin.
export const metadata: Metadata = { title: 'Painel GR Imports | Admin', robots: { index: false, follow: false, nocache: true } };
const PREVIA = process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development';

export default function Page() {
  return <SalaGR demo={PREVIA} />;
}
