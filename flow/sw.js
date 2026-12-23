/* بيعرض إشعارات الجهاز بس، ومش بيخزّن أي حاجة */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close(); const go = e.notification.data || '';
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => { const c = l.find(x => x.url.startsWith(self.registration.scope)); if (c) { c.postMessage({ open: go }); return c.focus(); } return self.clients.openWindow('./'); }));
});
