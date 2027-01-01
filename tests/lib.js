/* Serves the real files and plays the part of Firebase, so several "devices" can share one account.
   Everything happens on this computer; nothing reaches the real account service. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png' };

/* runs in the page in place of the Firebase files */
function fakeFirebase() {
  const E = c => Object.assign(new Error(c), { code:c }), K = 'fake.user';
  let cb = null, cur = JSON.parse(localStorage.getItem(K) || 'null');
  const set = u => { cur = u; if (u) localStorage.setItem(K, JSON.stringify(u)); else localStorage.removeItem(K); if (cb) cb(u && mk(u)); };
  const mk = u => ({ ...u, metadata:{ lastSignInTime:new Date().toISOString() }, async delete() { set(null); } });
  const auth = {
    get currentUser() { return cur && mk(cur); }, useDeviceLanguage() {}, getRedirectResult:async () => ({}),
    onAuthStateChanged(f) { cb = f; setTimeout(() => f(cur && mk(cur)), 20); },
    async createUserWithEmailAndPassword(e) { if (/taken/.test(e)) throw E('auth/email-already-in-use'); set({ uid:'u-' + e.split('@')[0], email:e }); },
    async signInWithEmailAndPassword(e, p) { if (p !== 'secret1') throw E('auth/wrong-password'); set({ uid:'u-' + e.split('@')[0], email:e }); },
    async signInWithPopup() { set({ uid:'u-goo', email:'g@x.co', displayName:'سارة' }); }, async sendPasswordResetEmail() {}, async signOut() { set(null); }
  };
  const net = async (op, a) => { if (!navigator.onLine) throw E('unavailable'); const r = await window.__fs(op, a); if (!navigator.onLine) throw E('unavailable'); return r; };
  const one = (id, d) => ({ id, exists:!!d, data:() => d && JSON.parse(JSON.stringify(d)) });
  const doc = p => ({ p, id:p.split('/').pop(), set:d => net('commit', { w:[[p, d]] }), delete:() => net('commit', { w:[[p, null]] }) });
  const subs = new Set();
  window.__push = (p, d) => { if (navigator.onLine) subs.forEach(s => s(p, d)); };
  const collection = base => ({
    async get() { const l = await net('list', { base }); return { docs:l.map(([id, d]) => one(id, d)) }; },
    onSnapshot(f) {
      const known = new Map(); let on = true, first = true;
      const pull = async () => {
        if (!on || !navigator.onLine) return;
        const now = new Map(await window.__fs('list', { base })), ch = [];
        if (!on) return;
        now.forEach((d, id) => { const s = JSON.stringify(d); if (known.get(id) !== s) { ch.push({ type:known.has(id) ? 'modified' : 'added', doc:one(id, d) }); known.set(id, s); } });
        [...known.keys()].forEach(id => { if (!now.has(id)) { known.delete(id); ch.push({ type:'removed', doc:one(id, {}) }); } });
        if (ch.length || first) { first = false; f({ docs:[...now].map(([id, d]) => one(id, d)), metadata:{ fromCache:false }, docChanges:() => ch }); }
      };
      subs.add(pull); window.addEventListener('online', pull); pull();
      return () => { on = false; subs.delete(pull); };
    }
  });
  /* like Firestore: what was read must still be the same when writing, otherwise it starts again */
  const runTransaction = async fn => {
    for (let i = 0; i < 5; i++) {
      const read = {}, w = [];
      const r = await fn({ async get(ref) { const [v, d] = await net('get', { p:ref.p }); read[ref.p] = v; return one(ref.id, d); }, set(ref, d) { w.push([ref.p, d]); }, delete(ref) { w.push([ref.p, null]); } });
      if (await net('commit', { w, read })) return r;
    }
    throw E('aborted');
  };
  const a = () => auth; a.GoogleAuthProvider = class { setCustomParameters() {} };
  const fs = { doc, collection, runTransaction, enableNetwork:async () => {}, disableNetwork:async () => {} };
  window.firebase = { apps:[], initializeApp() { this.apps.push(1); }, auth:a, firestore:() => fs };
}

/* the pretend Firebase has its own fingerprint, so the lists in load.js, sw.js and the page are corrected to match */
const sha = t => crypto.createHash('sha256').update(t).digest('base64'), v = h => '?v=' + h.replace(/\W/g, '').slice(0, 10);
const FB = ['app', 'auth', 'firestore'].map(x => `lib/firebase-12.19.0/firebase-${x}-compat.js`), fakeOf = f => /app-compat/.test(f) ? `(${fakeFirebase})()` : '/* */';
function served(f, real) {
  const raw = fs.readFileSync(path.join(ROOT, f));
  if (real || !/^(index\.html|sw\.js|js\/load\.js)$/.test(f)) return !real && FB.includes(f) ? fakeOf(f) : raw;
  const swap = (t, a, b) => t.replaceAll(a, b).replaceAll(v(a), v(b));
  const fix = t => FB.reduce((t, x) => swap(t, sha(fs.readFileSync(path.join(ROOT, x))), sha(fakeOf(x))), t);
  if (f === 'js/load.js') return fix(raw.toString());
  const l = fs.readFileSync(path.join(ROOT, 'js/load.js')), t = swap(raw.toString(), sha(l), sha(fix(l.toString())));
  return f === 'index.html' ? t : fix(t).replace(/('':)'[^']*'/, `$1'${sha(served('index.html'))}'`);
}

async function start({ real } = {}) {
  const st = { up:true, firebase:true, db:new Map(), ver:new Map(), writes:0, lag:0, asked:[] }, pages = new Set();
  const srv = http.createServer((q, r) => {
    if (!st.up) return q.socket.destroy();
    const u = new URL(q.url, 'http://x'), f = path.normalize(path.join(ROOT, u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname)));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream');
    const n = path.relative(ROOT, f); st.asked.push(n);
    if (FB.includes(n) && !st.firebase || st.broken && st.broken.test(n)) { r.writeHead(503); return r.end(); }
    let t = served(n, real); if (st.patch) t = st.patch(t, n);
    r.end(t);
  });
  await new Promise(r => srv.listen(0, 'localhost', r));
  const url = `http://localhost:${srv.address().port}/`, browser = await chromium.launch();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const db = {
    async list({ base }) { await wait(st.lag); return [...st.db].filter(([k]) => k.startsWith(base + '/')).map(([k, d]) => [k.split('/').pop(), d]); },
    async get({ p }) { await wait(st.lag); return [st.ver.get(p) || 0, st.db.get(p) || null]; },
    async commit({ w, read = {} }) {
      await wait(st.lag);
      if (Object.entries(read).some(([p, v]) => (st.ver.get(p) || 0) !== v)) return false;
      for (const [p, d] of w) { st.writes++; st.ver.set(p, (st.ver.get(p) || 0) + 1); if (d) st.db.set(p, d); else st.db.delete(p); }
      if (w.length) pages.forEach(p => p.evaluate(() => window.__push && window.__push()).catch(() => {}));
      return true;
    }
  };
  /* one call = one device: its own storage */
  async function device({ lang = 'ar', vp = { width:390, height:844 }, user, go = true, ...x } = {}) {
    const c = await browser.newContext({ viewport:vp, locale:lang === 'en' ? 'en-US' : 'ar-SA', timezoneId:'Asia/Riyadh', serviceWorkers:'block', ...x });
    await c.exposeFunction('__fs', (op, a) => db[op](a));
    /* nothing outside this computer */
    await c.route(u => !(real ? /^(localhost|127\.0\.0\.1)$/ : /^localhost$/).test(u.hostname), r => r.abort());
    if (user) await c.addInitScript(u => { if (location.protocol === 'http:' && !localStorage.getItem('t.in')) { localStorage.setItem('t.in', '1'); localStorage.setItem('fake.user', JSON.stringify(u)); } }, { uid:user, email:user + '@x.co' });
    const p = await c.newPage();
    p.setDefaultTimeout(5000); p.errs = [];
    p.on('pageerror', e => p.errs.push(String(e.stack || e)));
    p.on('console', m => { if (/Content Security Policy/i.test(m.text())) p.errs.push(m.text()); });
    pages.add(p); p.on('close', () => pages.delete(p));
    if (go) { await p.goto(url); await p.waitForTimeout(250); }
    return p;
  }
  const close = async () => { await browser.close(); srv.close(); srv.closeAllConnections(); };
  return { st, url, device, close, browser, wait };
}

/* counts checks; a failed check never stops the rest */
function checks(name) {
  let ok = 0; const bad = [];
  const T = (n, c, x) => { if (c) ok++; else { bad.push(n); console.log(`  FAIL ${n}`, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
  T.end = () => { console.log(`${name}: ${ok} ok, ${bad.length} failed`); process.exitCode = bad.length ? 1 : 0; };
  return T;
}
async function until(f, ms = 5000) { const t = Date.now(); for (;;) { const v = await f(); if (v || Date.now() - t > ms) return v; await new Promise(r => setTimeout(r, 60)); } }
/* an account that already holds one profile */
const DAY = '2026-12-15', P = 'users/u-a/data/';
const habit = (id, name, x = {}) => ({ id, name, icon:'📖', color:'indigo', days:[0, 1, 2, 3, 4, 5, 6], time:'morning', type:'check', target:1, start:'2026-01-01', ...x });
function seed(st, extra = {}) {
  const put = (k, d) => { st.db.set(P + k, d); st.ver.set(P + k, 1); };
  put('profile', { name:'نورة', avatar:{ kind:'emoji', value:'🌴' }, types:['study'], weekStart:0, hijri:true, created:'2026-01-01' });
  put('habits', { list:[habit('h1', 'قراءة'), habit('h2', 'مشي'), habit('h3', 'ماء')] });
  for (const [k, d] of Object.entries(extra)) put(k, d);
}
module.exports = { start, checks, until, seed, habit, DAY, P, ROOT };
