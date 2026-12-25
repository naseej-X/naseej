/* نسيج | تتبّع العادات — © 2026 Abdullah HUDHUD. جميع الحقوق محفوظة. معرّف الملكية: NSJ-8FCD-003C-29A5 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  /* the "done" button logs the habit in the open page without bringing it forward; with no page open, it opens one that logs it */
  const done = e.action === 'done' && e.notification.data && e.notification.data.done;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const app = list.filter(c => !/privacy/.test(new URL(c.url).pathname));
    if (done) {
      if (app.length) return app[0].postMessage({ naseejDone: done });
      return self.clients.openWindow('./?done=' + encodeURIComponent(done));
    }
    for (const c of app) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  }));
});
