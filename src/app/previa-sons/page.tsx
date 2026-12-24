// Página temporária de prévia dos sons do Tigre FC (no ar hoje x nova versão). Apagar ao pôr a versão nova no ar,
// junto com src/lib/tigre-fc/som-antigo.ts.
import type { Metadata } from 'next';
import PreviaSons from './PreviaSons';

export const metadata: Metadata = {
  title: 'Prévia dos sons do Tigre FC',
  robots: { index: false, follow: false },
};

export default function Page() {
  return <PreviaSons />;
}
