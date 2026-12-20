'use client';
// Shell global: header (com Voltar) em todas as páginas + toolbar inferior no celular.
// Reserva espaço para a toolbar e expõe --shell-top para barras "sticky" internas
// ficarem abaixo do header em vez de por cima dele.
import { usePathname } from 'next/navigation';
import PortalHeader from '@/components/layout/PortalHeader';
import BottomNav from './BottomNav';
import Sentinela from './Sentinela';
import Footer from '@/components/layout/Footer';

// Áreas internas que têm interface própria
const SEM_SHELL = ['/admin', '/escritorio'];
// Telas do jogo (escalar, ranking, perfil...) seguem limpas, sem rodapé, para não atrapalhar a jogabilidade.
// O rodapé (Sobre, Expediente, Privacidade, Termos e contato) aparece em todas as outras páginas, matérias incluídas:
// o AdSense confere se o leitor acha essas páginas de qualquer tela do site.
const SEM_RODAPE = ['/tigre-fc/', '/capa', '/escalacao', '/auth'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const semShell = SEM_SHELL.some((p) => pathname === p || pathname.startsWith(p + '/'));
  if (semShell) return <>{children}</>;
  const semRodape = SEM_RODAPE.some((p) => pathname.startsWith(p));

  return (
    <>
      <PortalHeader />
      <div className="shell-conteudo">
        {children}
        {!semRodape && <Footer />}
      </div>
      <BottomNav />
      <Sentinela />
    </>
  );
}
