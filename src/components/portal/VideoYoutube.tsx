// Vídeo do YouTube numa matéria: só aceita o código do vídeo (11 caracteres) e usa o modo de privacidade
// (youtube-nocookie). O HTML das matérias continua sem iframes; o vídeo entra por este campo próprio.
export const idYoutubeValido = (id?: string | null) => Boolean(id && /^[\w-]{11}$/.test(id));

export default function VideoYoutube({ id, titulo, aoVivo }: { id: string; titulo: string; aoVivo?: boolean }) {
  if (!idYoutubeValido(id)) return null;
  return (
    <figure className="not-prose my-8">
      {aoVivo && (
        <figcaption className="mb-3 flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.3em] text-red-400">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" /></span>
          Ao vivo no YouTube
        </figcaption>
      )}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_20px_60px_rgba(0,0,0,.6)]">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`}
          title={titulo}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Não carregou? <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer" className="font-bold text-[#F5C400]">Assista direto no YouTube ↗</a>
      </p>
    </figure>
  );
}
