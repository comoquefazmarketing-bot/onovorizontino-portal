import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import TigreFcNav from '@/components/tigre-fc/TigreFcNav';
import SubidaDeNivel from '@/components/tigre-fc/subida/SubidaDeNivel';

export const metadata: Metadata = {
  robots: { index: false, follow: true },
};

export default function TigreFcLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TigreFcNav />
      {children}
      <SubidaDeNivel />
    </>
  );
}
