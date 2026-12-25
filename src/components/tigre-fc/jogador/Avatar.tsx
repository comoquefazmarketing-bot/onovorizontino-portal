import { MOLDURA, type Painel } from './tipos';
import GorroNatal from '@/components/natal/GorroNatal';

export default function Avatar({ src, nome, raridade = 'prata', tamanho = 56 }: { src: string | null; nome: string; raridade?: Painel['patente']['raridade']; tamanho?: number }) {
  return (
    <span className={`relative inline-block shrink-0 rounded-full bg-gradient-to-br p-[3px] ${MOLDURA[raridade]} ${raridade === 'lenda' || raridade === 'neon' ? 'shadow-[0_0_24px_rgba(245,196,0,.45)]' : ''}`}
      style={{ width: tamanho, height: tamanho }}>
      {src
        ? <img src={src} alt="" referrerPolicy="no-referrer" className="h-full w-full rounded-full bg-zinc-900 object-cover" />
        : <span className="flex h-full w-full items-center justify-center rounded-full bg-zinc-900 font-black text-yellow-500" style={{ fontSize: tamanho / 2.6 }}>{nome.slice(0, 1).toUpperCase()}</span>}
      <GorroNatal />
    </span>
  );
}
