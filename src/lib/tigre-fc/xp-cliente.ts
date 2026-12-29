// Lado do navegador: reporta uma ação ao servidor e mostra o "+XP" estilo game quando houver ganho.
'use client';

export async function ganharXp(acao: 'time_sonhos' | 'leitura' | 'penalti_gol' | 'penalti_bonus' | 'falta_gol' | 'defesa_jorjao', ref?: string): Promise<number> {
  try {
    const r = await fetch('/api/tigre-fc/xp', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao, ref }),
    });
    if (!r.ok) return 0;
    const d = (await r.json()) as { ganho?: number };
    if (d.ganho) mostrarXp(d.ganho);
    return d.ganho ?? 0;
  } catch { return 0; }
}

export function mostrarXp(xp: number, texto = 'XP') {
  if (typeof document === 'undefined' || !xp) return;
  import('./som').then((m) => m.som.moeda()).catch(() => {});
  // Avisa quem estiver ouvindo (ex.: a tela de "subiu de nível") que o XP mudou
  window.dispatchEvent(new CustomEvent('tfc:xp', { detail: xp }));
  const el = document.createElement('div');
  el.textContent = `+${xp} ${texto}`;
  el.setAttribute('role', 'status');
  Object.assign(el.style, {
    position: 'fixed', left: '50%', bottom: 'calc(var(--shell-bottom, 0px) + 24px)', transform: 'translate(-50%, 20px)',
    zIndex: '3000', padding: '10px 18px', borderRadius: '999px', background: '#000', color: '#F5C400',
    border: '1px solid #F5C400', boxShadow: '0 0 30px rgba(245,196,0,.45)', font: '900 14px/1 system-ui, sans-serif',
    letterSpacing: '.12em', textTransform: 'uppercase', opacity: '0', transition: 'all .35s cubic-bezier(.2,1.4,.4,1)',
  } as CSSStyleDeclaration);
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'translate(-50%, 0)'; });
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translate(-50%, -16px)'; }, 2200);
  setTimeout(() => el.remove(), 2700);
}
