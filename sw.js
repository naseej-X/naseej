/* نسيج | تتبّع العادات — © 2026 Abdullah HUDHUD. جميع الحقوق محفوظة. معرّف الملكية: NSJ-8FCD-003C-29A5 */
/* Opening without internet: the newest page is always asked for first; the saved one is used when there is no answer.
   No personal data goes through here: that is kept by the page itself. */
const CACHE = 'naseej-1', HOME = new URL('./', self.location).href, LIB = HOME + 'lib/';
const PAGES = ['', 'privacy.html', 'privacy-en.html'].map(x => HOME + x);
const FILES = [...PAGES, HOME + 'manifest.json', HOME + 'icons/icon-192.png', ...['app', 'auth', 'firestore'].map(x => `${LIB}firebase-12.19.0/firebase-${x}-compat.js`)];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache:'no-cache' })))));
});
self.addEventListener('activate', e => e.waitUntil(Promise.all([
  self.clients.claim(),
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('naseej-') && k !== CACHE).map(k => caches.delete(k))))
])));
const put = (key, r) => r.ok && r.type !== 'opaque' && !r.redirected ? caches.open(CACHE).then(c => c.put(key, r)).catch(() => {}) : null;
/* newest first, but do not leave the person waiting on a dead connection */
async function page(e, key) {
  const net = fetch(e.request.url, { cache:'no-cache', credentials:'same-origin' }).then(r => { const w = put(key, r.clone()); if (w) e.waitUntil(w); return r; });
  e.waitUntil(net.catch(() => {}));
  const old = await caches.match(key);
  if (!old) return net;
  return Promise.race([net.then(r => r.ok ? r : old, () => old), new Promise(res => setTimeout(() => res(old), 4000))]);
}
async function saved(e, fresh) {
  const key = e.request.url, old = await caches.match(key);
  if (old && !fresh) return old;
  const net = fetch(e.request).then(r => { const w = put(key, r.clone()); if (w) e.waitUntil(w); return r; });
  if (!old) return net;
  e.waitUntil(net.catch(() => {}));
  return old;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (q.mode === 'navigate') {
    let key = u.origin + u.pathname;
    if (key === HOME + 'index.html') key = HOME;
    if (PAGES.includes(key)) e.respondWith(page(e, key));
  } else if (q.url.startsWith(LIB) || u.hostname === 'fonts.gstatic.com') e.respondWith(saved(e, false));
  else if (u.hostname === 'fonts.googleapis.com' || q.url === HOME + 'manifest.json' || q.url.startsWith(HOME + 'icons/')) e.respondWith(saved(e, true));
});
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
