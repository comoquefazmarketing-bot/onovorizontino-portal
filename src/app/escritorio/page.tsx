import type { Metadata } from 'next';
import EscritorioVisita from '@/components/escritorio/EscritorioVisita';

// Público e só de visita. O escritório de trabalho, com comandos e dados, é o /admin/escritorio.
export const metadata: Metadata = {
  title: 'Nosso Escritório | O Novorizontino',
  description: 'Visite em 3D a redação, o estúdio de games do Tigre FC e a inteligência de mídia do portal O Novorizontino.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/escritorio' },
  // Fora do Google e do menu: é bastidor, não conteúdo editorial (pedido de revisão do AdSense, 31/12/2026).
  robots: { index: false, follow: false },
};

export default function Page() {
  return <EscritorioVisita />;
}
