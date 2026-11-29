// Service worker do Tigre FC: só notificações. O push chega sem conteúdo (nada de dado pessoal
// trafegando pelo serviço de push); o aparelho busca o último aviso no portal e mostra.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  e.waitUntil((async () => {
    let corpo = 'Tem novidade para você no Tigre FC.';
    let link = '/tigre-fc';
    try {
      const r = await fetch('/api/tigre-fc/avisos?ultimo=1', { credentials: 'include', cache: 'no-store' });
      const d = await r.json();
      if (d && d.aviso) { corpo = `${d.aviso.icone} ${d.aviso.texto}`; link = d.aviso.link || link; }
    } catch (_) { /* sem rede: mostra a mensagem genérica */ }
    await self.registration.showNotification('Tigre FC', {
      body: corpo, icon: '/img/icone-192.png', badge: '/img/badge-96.png', tag: 'tigre-fc', renotify: true, data: { link },
    });
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || '/tigre-fc';
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of abertas) { if ('focus' in c) { await c.navigate(link).catch(() => undefined); return c.focus(); } }
    return self.clients.openWindow(link);
  })());
});
