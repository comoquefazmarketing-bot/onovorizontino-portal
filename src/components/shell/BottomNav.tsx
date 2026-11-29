'use client';
// Toolbar persistente do celular (thumb zone). Some no desktop, onde o header fixo faz esse papel.
// Altura fixa de 64px + safe-area: o AppShell reserva esse espaço no rodapé de todas as páginas.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type Item = { href: string; label: string; icon: (ativo: boolean) => React.ReactNode; match: (p: string, h: string) => boolean };

const stroke = (ativo: boolean) => (ativo ? '#F5C400' : 'rgba(255,255,255,.55)');

const ITENS: Item[] = [
  {
    href: '/', label: 'Início', match: (p) => p === '/',
    icon: (a) => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={stroke(a)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></svg>),
  },
  {
    href: '/noticias', label: 'Notícias', match: (p) => p.startsWith('/noticias'),
    icon: (a) => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={stroke(a)} strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9h10M7 13h10M7 17h6" /></svg>),
  },
  {
    href: '/tigre-fc', label: 'Tigre FC', match: (p, h) => p === '/tigre-fc' && (h === '' || h === '#elenco'),
    icon: () => null, // botão central destacado
  },
  {
    href: '/tigre-fc#mercado', label: 'Ranking', match: (p, h) => p === '/tigre-fc' && h === '#mercado',
    icon: (a) => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={stroke(a)} strokeWidth="2" strokeLinecap="round"><path d="M8 21V11M12 21V5M16 21v-7" /></svg>),
  },
  {
    href: '/tigre-fc#time-dos-sonhos', label: 'Meu time', match: (p, h) => p === '/tigre-fc' && h === '#time-dos-sonhos',
    icon: (a) => (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={stroke(a)} strokeWidth="2" strokeLinecap="round"><path d="M6 4 3 7l3 3v10h12V10l3-3-3-3-3 2h-6z" /></svg>),
  },
];

export default function BottomNav() {
  const pathname = usePathname() ?? '/';
  const [hash, setHash] = useState('');

  useEffect(() => {
    const ler = () => setHash(window.location.hash);
    ler();
    window.addEventListener('hashchange', ler);
    return () => window.removeEventListener('hashchange', ler);
  }, [pathname]);

  return (
    <nav aria-label="Navegação rápida"
      className="fixed inset-x-0 bottom-0 z-[60] md:hidden border-t border-white/10 bg-black/80 backdrop-blur-xl"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <ul className="mx-auto grid h-16 max-w-md grid-cols-5">
        {ITENS.map((it) => {
          const ativo = it.match(pathname, hash);
          if (it.label === 'Tigre FC') {
            return (
              <li key={it.href} className="relative flex justify-center">
                <Link href={it.href} aria-label="Tigre FC" onClick={() => setHash('')}
                  className="absolute -top-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-black bg-yellow-500 shadow-[0_0_24px_rgba(245,196,0,.55)] transition-transform active:scale-95">
                  <img src="/img/tigre-fc-logo.png" alt="" className="h-11 w-11 object-contain" />
                </Link>
                <span className={`absolute bottom-1.5 text-[9px] font-black uppercase tracking-wider ${ativo ? 'text-yellow-500' : 'text-white/55'}`}>Tigre FC</span>
              </li>
            );
          }
          return (
            <li key={it.href}>
              <Link href={it.href} onClick={() => setHash(it.href.includes('#') ? it.href.slice(it.href.indexOf('#')) : '')}
                aria-current={ativo ? 'page' : undefined}
                className="flex h-16 flex-col items-center justify-center gap-1 active:scale-95 transition-transform">
                {it.icon(ativo)}
                <span className={`text-[9px] font-black uppercase tracking-wider ${ativo ? 'text-yellow-500' : 'text-white/55'}`}>{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
