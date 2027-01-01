/* A copy of the data, opening without internet, the protection policy, and the keyboard. */
const fs = require('fs'), path = require('path');
const { start, checks, until, seed, ROOT, P } = require('./lib');
const lang = process.argv[2] || 'ar', shots = process.argv[3];
(async () => {
  const T = checks('device ' + lang), w = await start(), { st } = w, all = [];
  const dev = async x => { const p = await w.device({ lang, ...x }); all.push(p); return p; };
  const names = p => p.evaluate(() => Object.values(S.all).filter(x => x.profile).map(x => x.profile.name).join());
  const tab = (p, t) => p.evaluate(t => { S.ui.tab = t; render(); }, t);
  const load = async (p, text) => { await p.setInputFiles('#file-data', { name:'x.json', mimeType:'application/json', buffer:Buffer.from(text) }); await p.waitForTimeout(200); };
  const asked = p => p.evaluate(() => document.querySelector('#dlg-confirm').open), yes = p => p.click('#dlg-confirm .btn-danger, #dlg-confirm .btn-primary');

  /* ----- copy ----- */
  seed(st, { 'log-2026-12':{ days:{ '2026-12-15':{ h1:1, _t:[{ id:'t1', t:'مهمة', d:0 }] } } }, goals:{ list:[{ id:'g1', name:'هدف', type:'steps', start:'2026-01-01', steps:[] }] } });
  const a = await dev({ user:'u-a' }); await tab(a, 'profile');
  const [dl] = await Promise.all([a.waitForEvent('download'), a.click('[data-act="data-save"]')]);
  const text = fs.readFileSync(await dl.path(), 'utf8'), o = JSON.parse(text);
  T('file name', /^naseej-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()));
  T('everything is in it', o.app === 'naseej' && o.profiles.main.habits.length === 3 && o.profiles.main.logs['2026-12']['2026-12-15'].h1 === 1 && o.profiles.main.goals.length === 1);
  T('nothing about the account in it', !/u-a|@x\.co|unsynced/.test(text));
  await load(a, text); T('same data: nothing to do', !await asked(a) && await names(a) === 'نورة');
  if (shots) { await a.evaluate(() => document.querySelector('[data-act="data-save"]').scrollIntoView({ block:'center' })); await a.waitForTimeout(3500); await a.screenshot({ path:path.join(shots, `copy-${lang}.png`) }); }
  for (const bad of ['', 'x', '[]', '{}', '{"app":"naseej"}', '{"app":"naseej","profiles":{"__proto__":{},"main":{"profile":null}}}', '{"app":"other","profiles":{"main":{}}}']) { await load(a, bad); T('refuses ' + bad.slice(0, 30), !await asked(a) && await names(a) === 'نورة'); }
  await a.evaluate(() => { setVal('2026-12-15', 'h1', 0); setVal('2026-12-15', 'h2', 1); });
  await load(a, text); T('asks first', await asked(a)); await yes(a);
  T('comes back beside the current one', await until(async () => (await names(a)).split(',').length === 2));
  T('the current one is not touched', await a.evaluate(() => { const l = S.all.main.logs['2026-12']['2026-12-15']; return l.h2 === 1 && !l.h1; }));
  T('the copy is complete', await a.evaluate(() => S.pid !== 'main' && getVal('2026-12-15', 'h1') === 1 && S.habits.length === 3 && goalList().length === 1));
  T('and reaches the account', await until(() => [...st.db.keys()].filter(k => /profile$/.test(k)).length === 2));
  const evil = JSON.parse(text); evil.profiles.main.profile.name = '<img src=x onerror="window.__bad=1">'; evil.profiles.main.habits[0].name = '<svg onload="window.__bad=1">'; evil.profiles.main.profile.avatar = { kind:'image', value:'https://x.test/a.png' };
  await load(a, JSON.stringify(evil)); await yes(a); await a.waitForTimeout(400); for (const t of ['home', 'today', 'profile']) { await tab(a, t); await a.waitForTimeout(60); }
  T('a harmful file cannot run anything', !await a.evaluate(() => window.__bad) && !await a.$('img[src*="x.test"]'));

  /* guest, on a clean device */
  const g = await dev({}); await g.evaluate(() => localStorage.setItem('naseej.guest', '1')); await g.reload(); await g.waitForTimeout(300);
  await g.evaluate(() => { S.ui.ob = null; S.all.main = normSlot({ profile:{ name:'ضيف' }, habits:[{ id:'q', name:'نوم' }] }); setActive('main'); persistIds(docIdsOf('main')); }); await tab(g, 'profile');
  await load(g, text); await yes(g); await g.waitForTimeout(300);
  T('guest can restore', (await names(g)).split(',').length === 2); await g.reload(); await g.waitForTimeout(300); T('and it stays', (await names(g)).split(',').length === 2);

  /* ----- without internet ----- */
  st.db.clear(); st.ver.clear(); seed(st);
  const s = await dev({ user:'u-a', serviceWorkers:'allow' });
  T('ready for offline', await until(() => s.evaluate(async () => !!(await navigator.serviceWorker.getRegistration() || {}).active && (await (await caches.open((await caches.keys()).find(k => /^naseej-v-/.test(k)))).keys()).length >= 55 && !!await caches.match('lib/firebase-12.19.0/firebase-auth-compat.js', { ignoreSearch:true })), 8000));
  await s.reload(); await s.waitForTimeout(300); st.up = false; await s.context().setOffline(true); await s.reload(); await s.waitForTimeout(500);
  T('opens with no internet', await s.evaluate(() => S.profile && S.profile.name === 'نورة' && S.habits.length === 3));
  for (const t of ['build', 'tasks', 'calendar', 'profile', 'home']) { await tab(s, t); await until(() => s.evaluate(() => !document.querySelector('.lz'))); T('offline part: ' + t, await s.evaluate(() => !document.querySelector('.lz') && document.querySelector('#view').innerText.length > 60)); }
  await s.evaluate(() => { setVal('2026-12-15', 'h1', 1); render(); }); if (shots) await s.screenshot({ path:path.join(shots, `offline-${lang}.png`) });
  await s.reload(); await s.waitForTimeout(500); T('edit kept after closing', await s.evaluate(() => getVal('2026-12-15', 'h1') === 1));
  st.up = true; await s.context().setOffline(false);
  T('and saved when back', await until(() => (((st.db.get(P + 'log-2026-12') || { days:{} }).days)['2026-12-15'] || {}).h1 === 1, 8000));
  st.patch = (x, n) => n !== 'index.html' ? x : x.toString().replace('<title>', '<meta name="t-new"><title>'); await s.reload(); T('a new version shows at once', !!await s.$('meta[name="t-new"]')); st.patch = null;

  /* ----- protection ----- */
  const c = await dev({}); const hit = await c.evaluate(async () => {
    const e = document.createElement('script'); e.textContent = 'window.__x = 1'; document.body.append(e);
    const d = document.createElement('div'); d.innerHTML = '<img src="data:," onerror="window.__y=1">'; document.body.append(d);
    await new Promise(r => setTimeout(r, 200));
    return { x:window.__x, y:window.__y, out:await fetch('https://example.com/?q=1').then(() => 'sent', () => 'blocked') };
  });
  T('foreign scripts do not run', !hit.x && !hit.y && hit.out === 'blocked', hit); c.errs.length = 0;
  const sent = await w.browser.newContext(), d = await sent.newPage(); await d.route('http://127.0.0.1:*/**', r => r.fulfill({ body:'got ' + r.request().postData() })); await d.goto(w.url + 'desktop.html');
  await d.evaluate(() => { const f = document.createElement('form'); f.method = 'POST'; f.action = 'http://127.0.0.1:5555/'; f.innerHTML = '<input name="state" value="1">'; document.body.append(f); f.submit(); });
  T('the Windows program still gets its sign-in', await until(async () => /got state=1/.test(await d.content().catch(() => ''))));

  /* ----- parts ----- */
  const one = async (x, f) => { st.asked = []; const p = await dev(x); await f(p); await p.close(); };
  await one({ user:'u-a' }, async p => { await until(() => p.evaluate(() => S.profile && !S.sync.loading)); T('English only for English', st.asked.includes('lang/en.js') === (lang === 'en')); T('account service for accounts', st.asked.some(f => /firebase/.test(f)));
    T('the first page is light', !st.asked.some(f => /assistant\/(reply|understand)|shapes\/(tasks|previews|calendar)/.test(f)), st.asked);
    await p.click('[data-fk="asb"]'); T('assistant opens when asked', await until(() => p.evaluate(() => !!document.querySelector('#as-in')))); await p.keyboard.press('Escape');
    await tab(p, 'tasks'); T('tasks', await until(() => p.evaluate(() => READY.tasks && !document.querySelector('.lz')))); });
  await one({}, async p => { await p.evaluate(() => localStorage.setItem('naseej.guest', '1')); st.asked = []; await p.reload(); await p.waitForTimeout(3200); T('a guest does not fetch the account service', !st.asked.some(f => /firebase/.test(f)) && st.asked.some(f => /assistant\/reply/.test(f)), st.asked); });
  st.broken = /shapes\/calendar/; await one({ user:'u-a' }, async p => { await until(() => p.evaluate(() => S.profile && !S.sync.loading)); await p.evaluate(() => { S.profile.cv = CV_IDS[1]; S.ui.tab = 'calendar'; render(); }); T('a part that fails says so', await until(() => p.evaluate(() => { const e = document.querySelector('.lz'); return e && !/…/.test(e.textContent); })) && await p.evaluate(() => !!document.querySelector('.tabs'))); st.broken = null; await tab(p, 'home'); await tab(p, 'calendar'); T('and opens on the next try', await until(() => p.evaluate(() => !document.querySelector('.lz')))); });
  st.patch = (x, n) => n === 'js/pages/goals.js' ? x + '\nwindow.__evil = 1;' : x; await one({}, async p => { T('a changed file is refused', await p.evaluate(() => !window.__evil && !!document.querySelector('#load-err'))); p.errs.length = 0; }); st.patch = null;

  /* ----- keyboard ----- */
  const k = await dev({ user:'u-a', vp:{ width:1280, height:800 } });
  await k.keyboard.press('Tab'); T('skip link first', await k.evaluate(() => document.activeElement.className === 'skip' && document.activeElement.getBoundingClientRect().width > 40));
  if (shots) await k.screenshot({ path:path.join(shots, `skip-${lang}.png`) });
  await k.keyboard.press('Enter'); T('goes to the content', await k.evaluate(() => document.activeElement.id === 'view'));
  for (const t of ['home', 'goals', 'today', 'tasks', 'calendar', 'stats', 'profile', 'build']) {
    await tab(k, t); await k.evaluate(() => document.activeElement.blur()); const weak = new Set(); let n = 0;
    for (let i = 0; i < 45; i++) { await k.keyboard.press('Tab'); const r = await k.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const c = getComputedStyle(e); return { ok:(c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) >= 2) || c.boxShadow !== 'none', n:e.tagName + '.' + (e.getAttribute('class') || '') + '#' + e.id }; }); if (!r) continue; n++; if (!r.ok) weak.add(r.n); }
    T('focus always visible: ' + t, n > 5 && !weak.size, [n, ...weak]);
  }
  if (shots) { await tab(k, 'today'); await k.evaluate(() => { const b = document.querySelectorAll('#view button')[3]; b.focus({ focusVisible:true }); }); await k.screenshot({ path:path.join(shots, `focus-${lang}.png`) }); }

  T('no errors', all.every(p => !p.errs.length), all.flatMap(p => p.errs));
  await w.close(); T.end();
})();
