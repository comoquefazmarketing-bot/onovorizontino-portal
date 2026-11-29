// Avatar da Duda (personagem original do Tigre FC): tigresa aurinegra com headset, em moldura hexagonal.
export default function AvatarDuda({ tamanho = 56, className = '' }: { tamanho?: number; className?: string }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" className={className} role="img" aria-label="Duda">
      <defs>
        <linearGradient id="duda-borda" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE680" /><stop offset=".5" stopColor="#F5C400" /><stop offset="1" stopColor="#B88A00" />
        </linearGradient>
        <radialGradient id="duda-fundo" cx=".5" cy=".35" r=".75">
          <stop offset="0" stopColor="#2A2410" /><stop offset="1" stopColor="#07080A" />
        </radialGradient>
        <linearGradient id="duda-pelo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD23F" /><stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
        <clipPath id="duda-hex"><polygon points="25,3 75,3 98,50 75,97 25,97 2,50" /></clipPath>
      </defs>
      <polygon points="25,3 75,3 98,50 75,97 25,97 2,50" fill="url(#duda-borda)" />
      <g clipPath="url(#duda-hex)">
        <polygon points="27,8 73,8 93,50 73,92 27,92 7,50" fill="url(#duda-fundo)" />
        {/* orelhas */}
        <path d="M27 36 L31 17 L44 28 Z" fill="url(#duda-pelo)" /><path d="M31 22 L33 30 L39 28 Z" fill="#111" />
        <path d="M73 36 L69 17 L56 28 Z" fill="url(#duda-pelo)" /><path d="M69 22 L67 30 L61 28 Z" fill="#111" />
        {/* cabeça */}
        <ellipse cx="50" cy="52" rx="27" ry="25" fill="url(#duda-pelo)" />
        {/* listras */}
        <path d="M50 27 L46 37 L50 35 L54 37 Z" fill="#111" />
        <path d="M24 48 L33 50 L25 54 Z" fill="#111" /><path d="M76 48 L67 50 L75 54 Z" fill="#111" />
        <path d="M27 60 L34 59 L28 64 Z" fill="#111" /><path d="M73 60 L66 59 L72 64 Z" fill="#111" />
        {/* focinho */}
        <ellipse cx="50" cy="63" rx="13" ry="10" fill="#FFF7E0" />
        {/* olhos */}
        <ellipse cx="40" cy="50" rx="4.2" ry="5" fill="#111" /><ellipse cx="60" cy="50" rx="4.2" ry="5" fill="#111" />
        <circle cx="41.4" cy="48.3" r="1.5" fill="#fff" /><circle cx="61.4" cy="48.3" r="1.5" fill="#fff" />
        {/* nariz e sorriso */}
        <path d="M46 58 Q50 55 54 58 Q50 62 46 58 Z" fill="#111" />
        <path d="M44 65 Q50 70 56 65" stroke="#111" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* headset */}
        <path d="M22 50 Q22 22 50 22 Q78 22 78 50" stroke="#18181B" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <rect x="17" y="45" width="9" height="15" rx="4" fill="#18181B" stroke="#F5C400" strokeWidth="1.5" />
        <rect x="74" y="45" width="9" height="15" rx="4" fill="#18181B" stroke="#F5C400" strokeWidth="1.5" />
        <path d="M22 59 Q26 72 39 71" stroke="#18181B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <circle cx="40" cy="71" r="2.8" fill="#F5C400" />
      </g>
    </svg>
  );
}
