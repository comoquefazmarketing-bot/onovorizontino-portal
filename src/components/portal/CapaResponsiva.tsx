// Capa de matéria: no celular usa a versão vertical (capaMobile) quando existe; senão, a capa normal com o foco.
import Image from 'next/image';

export default function CapaResponsiva({ src, mobile, alt, foco, externa, placeholderBlur }: {
  src: string; mobile?: string | null; alt: string; foco?: string; externa?: boolean; placeholderBlur?: string;
}) {
  if (mobile) {
    return (
      <picture>
        <source media="(max-width: 639px)" srcSet={mobile} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} fetchPriority="high" decoding="async"
          className="absolute inset-0 h-full w-full object-cover [object-position:var(--foco-m)] sm:[object-position:var(--foco)]"
          style={{ ['--foco' as string]: foco ?? 'center 25%', ['--foco-m' as string]: 'center top' }} />
      </picture>
    );
  }
  return (
    <Image src={src} alt={alt} fill priority sizes="100vw" unoptimized={externa}
      className="object-cover" style={{ objectPosition: foco ?? 'center 25%' }}
      placeholder={placeholderBlur ? 'blur' : 'empty'} blurDataURL={placeholderBlur} />
  );
}
