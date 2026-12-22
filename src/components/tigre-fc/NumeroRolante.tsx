// Número que rola dígito por dígito, como placar de estádio. Só transform (GPU).
export default function NumeroRolante({ valor }: { valor: number }) {
  const digitos = String(Math.max(0, Math.trunc(valor))).split('');
  return (
    <span className="tfc-rolante">
      <span className="sr-only">{valor}</span>
      {digitos.map((d, i) => (
        <span key={digitos.length - i} aria-hidden className="tfc-rolante-casa">
          <span className="tfc-rolante-fita" style={{ transform: `translateY(-${Number(d) * 10}%)` }}>
            {'0123456789'.split('').map((n) => <span key={n}>{n}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}
