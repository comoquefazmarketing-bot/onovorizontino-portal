'use client';
// Shell global: header (com Voltar) em todas as páginas + toolbar inferior no celular.
// Reserva espaço para a toolbar e expõe --shell-top para barras "sticky" internas
// ficarem abaixo do header em vez de por cima dele.
import { usePathname } from 'next/navigation';
import PortalHeader from '@/components/layout/PortalHeader';
import BottomNav from './BottomNav';
import Sentinela from './Sentinela';

// Áreas internas que têm interface própria
const SEM_SHELL = ['/admin', '/escritorio'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const semShell = SEM_SHELL.some((p) => pathname === p || pathname.startsWith(p + '/'));
  if (semShell) return <>{children}</>;

  return (
    <>
      <PortalHeader />
      <div className="shell-conteudo">{children}</div>
      <BottomNav />
      <Sentinela />
    </>
  );
}
