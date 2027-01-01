import type { Metadata } from 'next';
import Escritorio from '@/components/escritorio/Escritorio';
import SubmeterFila from './SubmeterFila';

// Interno: só para os admins do Tigre FC. /admin está fora do robots.txt e do sitemap.
export const metadata: Metadata = { title: 'Escritório | O Novorizontino', robots: { index: false, follow: false, nocache: true } };

// Na prévia da Vercel (protegida pelo link de acesso) o login do Google não funciona: a página abre em
// modo demonstração, só com a lista fixa e sem salvar nada. Em produção, só com login de admin.
const PREVIA = process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development';

export default function Page() {
  return (
    <>
      <SubmeterFila previa={PREVIA} />
      <Escritorio previa={PREVIA} />
    </>
  );
}
