/* Two tabs of one browser, faults that reach nobody's catch, and the password meter. */
const path = require('path');
const { start, checks, until, seed, habit } = require('./lib');
const lang = process.argv[2] || 'ar', shots = process.argv[3], en = lang === 'en';
(async () => {
  const T = checks('safety ' + lang), w = await start(), { st } = w, pages = [];
  const g = (p, h) => p.evaluate(h => getVal(todayKey(), h), h), set = (p, h, v = 1) => p.evaluate(([h, v]) => { setVal(todayKey(), h, v); render(); }, [h, v]);
  const open = async x => { const p = await w.device({ lang, ...x }); pages.push(p); return p; };
  const second = async p => { const q = await p.context().newPage(); q.errs = []; q.on('pageerror', e => q.errs.push(String(e.stack || e))); pages.push(q); await q.goto(w.url); await q.waitForFunction(() => S.profile && !S.sync.loading); return q; };
  const shot = async (p, n) => { if (shots) { await p.waitForTimeout(400); await p.screenshot({ path:path.join(shots, `${n}-${lang}.png`) }); } };

  /* ----- a guest with two tabs ----- */
  const a = await open({ go:false }); await a.addInitScript(h => {
    if (localStorage.getItem('t')) return; localStorage.setItem('t', '1'); localStorage.setItem('naseej.guest', '1'); localStorage.setItem('naseej.intro', '1');
    localStorage.setItem('naseej.v1:local', JSON.stringify({ v:2, profiles:{ main:{ profile:{ name:'سارة', createdAt:1 }, habits:h, logs:{}, events:[], inbox:[], goals:[] }, p2aaaaa:{ profile:{ name:'عمل', createdAt:2 }, habits:[h[0]], logs:{} } } }));
  }, [habit('h1', 'قراءة'), habit('h2', 'مشي'), habit('h3', 'ماء')]);
  await a.goto(w.url); await a.waitForFunction(() => S.profile); const b = await second(a);
  await set(a, 'h1'); T('the other tab shows it', await until(async () => await g(b, 'h1') === 1, 3000));
  await set(b, 'h2'); T('and back', await until(async () => await g(a, 'h2') === 1, 3000));
  await set(a, 'h1', 0); T('undone in both', await until(async () => await g(b, 'h1') === 0, 3000));
  /* the second tab has not heard yet when it saves */
  await b.evaluate(() => { window.addEventListener('storage', e => e.stopImmediatePropagation(), true); const o = localStorage.getItem(lsKey()), x = JSON.parse(o), m = monthOf(todayKey()); const d = x.profiles.main.logs[m] || (x.profiles.main.logs[m] = {}); d[todayKey()] = { ...d[todayKey()], h3:1 }; x.profiles.main.habits[0].name = 'كتاب'; localStorage.setItem(lsKey(), JSON.stringify(x)); setVal(todayKey(), 'h1', 1); render(); });
  T('saving takes what came first', await b.evaluate(() => { const x = parseStore(localStorage.getItem(lsKey())).all.main, d = x.logs[monthOf(todayKey())][todayKey()]; return d.h1 === 1 && d.h2 === 1 && d.h3 === 1 && x.habits[0].name === 'كتاب'; }));
  T('first tab has all', await until(async () => await g(a, 'h1') === 1 && await g(a, 'h3') === 1, 3000));
  /* typing is not disturbed */
  await a.evaluate(() => openSheet({ t:'day', k:todayKey() })); await a.evaluate(() => { const i = document.createElement('input'); i.id = 'zz'; document.querySelector('#app').append(i); i.focus(); }); await a.keyboard.type('abc');
  await set(b, 'h2', 0); await until(async () => await g(a, 'h2') === 0, 3000); T('typing stays', await a.evaluate(() => { const i = document.getElementById('zz'); return !i || i.value === 'abc'; })); await a.evaluate(() => { closeSheet(); document.activeElement.blur(); render(); });
  /* profiles */
  await a.evaluate(() => { S.all.p9aaaaa = normSlot({ profile:{ name:'جديد', createdAt:3 }, habits:[{ id:'n1', name:'x' }] }); persistIds(docIdsOf('p9aaaaa')); });
  T('two profiles', await until(() => b.evaluate(() => profilesList().length === 3), 3000));
  const c = await second(a); await c.evaluate(() => { dropPid('p2aaaaa'); saveLocal(); });
  T('a deleted profile goes in the other tab', await until(() => a.evaluate(() => !S.all.p2aaaaa && !!S.all.p9aaaaa), 3000));
  await set(a, 'h2'); T('and stays deleted', await a.evaluate(() => { const x = parseStore(localStorage.getItem(lsKey())).all; return !x.p2aaaaa && !!x.p9aaaaa; }));
  await c.evaluate(() => localStorage.removeItem(lsKey())); T('emptied: the other tab starts again', await until(() => a.evaluate(() => !S.profile).catch(() => false), 4000));

  /* ----- an account, and the first tab closed before it could send ----- */
  seed(st); const d = await open({ user:'u-a' }), e = await second(d), sent = () => [...st.db.entries()].filter(x => x[1].days).flatMap(x => Object.values(x[1].days));
  await set(d, 'h1'); T('account: at once', await until(async () => await g(e, 'h1') === 1, 400)); await d.close();
  T('account: the other tab sends it', await until(() => sent().some(x => x.h1 === 1), 5000), sent());
  T('nothing left waiting', await until(() => e.evaluate(() => !C.unsynced.size && !C.dirty.size), 3000));

  /* ----- faults ----- */
  const p = await open({ user:'u-a' }), bar = () => p.evaluate(() => { const x = document.getElementById('err-box'); return x ? x.className : ''; }), E = f => p.evaluate(f);
  await E(() => { Promise.reject({ code:'unavailable' }); Promise.reject(new TypeError('Failed to fetch')); }); await p.waitForTimeout(150); T('offline is not a fault', await bar() === '' && await E(() => ERRS.length) === 2);
  await E(() => { try { JSON.parse('سري للغاية "x" y'); } catch (e) { hush(e); } hush(new Error('bad "سري" https://a.b/c/js/core/x.js?v=1 me@mail.com users/u-a/data/habits')); });
  T('the log holds no texts', !/سري|mail|u-a/.test(await E(() => JSON.stringify(ERRS))), await E(() => JSON.stringify(ERRS)));
  await E(() => setTimeout(() => { null.x; }, 0)); await p.waitForTimeout(150); T('a fault says so', await bar() === 'err-bar'); T('the page stays', await E(() => !!document.querySelector('header.top')));
  T('in the right language', await E(() => /Something went wrong/.test(document.getElementById('err-box').innerText)) === en); T('fits', await E(() => document.documentElement.scrollWidth <= innerWidth)); await shot(p, 'err-bar');
  await p.click('#err-box .btn-ghost'); T('closes', await bar() === ''); await E(() => setTimeout(() => { null.x; }, 0)); await p.waitForTimeout(150); T('does not nag', await bar() === ''); T('counted together', await E(() => ERRS.some(x => x.k === 'error' && x.n === 2)));
  await p.waitForTimeout(600); await p.reload(); await p.waitForFunction(() => S.profile && !S.sync.loading); await E(() => { S.ui.tab = 'profile'; render(); }); T('kept, and shown in settings', await p.locator('#err-sec').count() === 1); if (shots) await p.locator('#err-sec').scrollIntoViewIfNeeded(); await shot(p, 'err-log');
  await p.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {}); T('report', await E(() => { const t = errText(); return t.includes('TypeError') && t.includes(VERSION) && !/سري/.test(t); }));
  await p.click('[data-act="err-clear"]'); T('cleared', await p.locator('#err-sec').count() === 0 && await E(() => !localStorage.getItem('naseej.errs')));
  await E(() => { window.renderPage = () => { document.getElementById('app').innerHTML = ''; throw new Error('draw'); }; setTimeout(render, 0); }); await p.waitForTimeout(150); T('never an empty page', await bar() === 'err-page'); await shot(p, 'err-page');
  T('refresh brings it back', await (async () => { await p.click('#err-box .btn-primary'); await p.waitForFunction(() => typeof S !== 'undefined' && S.profile && !S.sync.loading); return bar(); })() === '');
  p.errs.length = 0;

  /* ----- password ----- */
  const q = await open({}), score = x => q.evaluate(x => pwScore(x, 'sarah@mail.com'), x);
  for (const [x, n] of [['', 0], ['abc', 1], ['12345678', 1], ['87654321', 1], ['aaaaaaaa', 1], ['password1!', 1], ['abcabcabc', 1], ['sarah2020x', 1], ['kht7mwzr', 2], ['Kht7!mwzrq', 3], ['river lamp yellow nine', 3], ['قهوة الصباح مع أمي', 3]]) T(`meter «${x}»`, await score(x) === n, await score(x));
  await q.evaluate(() => { S.ui.auth = { ...S.ui.auth, step:'pass', mode:'signup', email:'new@mail.com' }; render(); });
  await q.fill('#au-pass', 'abc1234'); T('short', await q.getAttribute('#pw-m', 'data-n') === '1'); await q.click('[data-act="auth-submit"]'); T('seven is refused', /8/.test(await q.textContent('#au-err')) && !(await q.evaluate(() => FB.user)));
  await q.fill('#au-pass', 'kht7mwzr'); T('follows typing, focus stays', await q.getAttribute('#pw-m', 'data-n') === '2' && await q.evaluate(() => document.activeElement.id === 'au-pass')); await shot(q, 'pass');
  await q.evaluate(() => { S.ui.auth.mode = 'signin'; render(); }); T('no meter when signing in', await q.locator('#pw-m').count() === 0);

  pages.filter(x => !x.isClosed()).forEach(x => T('no errors', !x.errs.length, x.errs)); await w.close(); T.end();
})().catch(e => { console.error(e); process.exit(1); });
