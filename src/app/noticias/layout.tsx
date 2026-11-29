import type { ReactNode } from 'react';

// O header global agora vem do AppShell (src/app/layout.tsx).
export default function NoticiasLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
