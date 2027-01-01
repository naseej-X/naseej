/* Times-a-week habits, search and share cards. The clock stands at Wednesday 16 December 2026; weeks start on Sunday. */
const fs = require('fs'), path = require('path');
const { start, checks, until, seed, habit, P } = require('./lib');
const lang = process.argv[2] || 'ar', shots = process.argv[3], en = lang === 'en';
(async () => {
  const T = checks('batch ' + lang), w = await start(), { st } = w, D = d => `2026-12-${String(d).padStart(2, '0')}`;
  const wk = (id, name, n, x) => habit(id, name, { wk:n, ...x }), days = {};
  const put = (d, o) => { days[D(d)] = { ...days[D(d)], ...o }; };
  [1, 3, 5, 6, 8, 10, 13, 15].forEach(d => put(d, { w1:1 })); [7, 9, 14].forEach(d => put(d, { w2:1 })); [10, 11, 12, 13, 14, 15].forEach(d => put(d, { h1:1 }));
  put(15, { _t:[{ id:'t1', t:'تلخيص قِراءة الفصل', d:0 }, { id:'t2', t:'<b>قراءه</b>', d:1 }] });
  seed(st, { 'log-2026-12':{ days }, habits:{ list:[habit('h1', 'قراءة'), wk('w1', 'النادي', 3, { icon:'🏋️', start:'2026-11-29' }), wk('w2', 'أكلم أهلي', 2, { icon:'📞', color:'madder', start:'2026-11-29' }), wk('w3', 'سباحة', 2, { icon:'🏊', color:'teal', start:D(13), kind:'count', target:2, unit:'جولة' })] },
    goals:{ list:[{ id:'g1', name:'قراءة 12 كتاب', icon:'🎯', type:'num', target:12, cur:12, start:'2026-01-01', doneAt:D(15) }, { id:'g2', name:'ادخار', type:'num', target:10, cur:4, start:'2026-01-01' }] },
    events:{ list:[{ id:'e1', title:'نادي القراءة', date:D(3), endDate:D(3), start:'20:00', end:'21:00', rep:'weekly', color:'indigo' }] } });
  const open = async x => { const p = await w.device({ lang, user:'u-a', go:false, ...x }); await p.clock.setFixedTime(new Date('2026-12-16T12:00:00+03:00')); await p.goto(w.url); await p.waitForFunction(() => S.profile && S.habits.length >= 4); return p; };
  const p = await open(), E = (f, a) => p.evaluate(f, a), shot = async (n, q = p) => { if (shots) await q.waitForTimeout(700), await q.screenshot({ path:path.join(shots, `${n}-${lang}.png`) }); };
  const tab = t => E(t => { S.ui.tab = t; render(); }, t), H = (id, f) => E(([id, f]) => new Function('h', 'return ' + f)(S.habits.find(x => x.id === id)), [id, f]);

  /* ----- times a week ----- */
  T('kept', await H('w1', 'h.wk') === 3 && await H('h1', "!('wk' in h)"));
  T('weeks in a row', await H('w1', 'streakOf(h)') === 2, await H('w1', 'streakOf(h)'));
  T('a full week is 100%', await H('w1', "rangeRate([h],'2026-11-29','2026-12-12')") === 1);
  T('a spare day is not a miss', await H('w1', `isSched(h,'${D(14)}')`) === false && await H('w1', `isOpen(h,'${D(16)}')`));
  T('a short week loses what it lacks', await H('w2', "rangeRate([h],'2026-11-29','2026-12-05')") === 0 && await H('w2', "rangeRate([h],'2026-12-06','2026-12-12')") === 1);
  T('count habits too', await H('w3', `isOpen(h,'${D(16)}')`) && await H('w3', 'streakOf(h)') === 0);
  T('every mix of days adds up', await E(() => {
    const h = normHabit({ id:'zz', name:'z', start:'2026-10-04', wk:1 }); S.habits.push(h); let bad = 0;
    for (let n = 1; n <= 6; n++) for (let m = 0; m < 128; m++) { h.wk = n; const K = wkDays('2026-10-14'); S.logs['2026-10'] = {}; K.forEach((k, i) => { if (m >> i & 1) S.logs['2026-10'][k] = { zz:1 }; }); const d = K.filter(k => isDone(h, k)).length, s = K.filter(k => isSched(h, k)).length; if (s !== Math.max(n, d)) bad++; }
    S.habits.pop(); delete S.logs['2026-10']; return bad;
  }) === 0);
  T('rest days lower the number asked for', await E(() => { const h = { ...S.habits[1], id:'q', wk:6 }; [13, 14, 15].forEach(d => { const k = '2026-12-' + d; S.logs['2026-12'][k] = { ...S.logs['2026-12'][k], _r:'rest' }; }); const n = wkInfo(h, '2026-12-16').need; [13, 14, 15].forEach(d => delete S.logs['2026-12']['2026-12-' + d]._r); return n; }) === 4);
  T('first part-week asks for less', await E(() => wkInfo({ id:'q', wk:3, start:'2026-12-17', days:ALL, kind:'check' }, '2026-12-17').need) === 1);
  await tab('today'); const row = id => `.hv-wk[data-di="${id}"]`;
  T('cards', await p.locator('.hv-wk').count() === 3 && /2\/3/.test(await p.textContent(row('w1'))) && await p.locator(row('w1') + ' .on').count() === 2);
  await E(() => { document.querySelector('.hv-wk').scrollIntoView(); scrollBy(0, -60); }); await shot('weekly');
  await p.click(row('w1') + ' .hv-chk'); await p.waitForTimeout(400);
  T('tap completes the week', /3\/3/.test(await p.textContent(row('w1'))) && await H('w1', 'streakOf(h)') === 3);
  T('no longer asked for tomorrow', await H('w1', `!isOpen(h,'${D(17)}') && canDo(h,'${D(17)}')`));
  T('reaches the account', await until(() => st.db.get(P + 'log-2026-12').days[D(16)]?.w1 === 1));
  for (const v of ['list', 'rings', 'garden', 'hive', 'arcs', 'beads', 'stars', 'stamps', 'sadu']) { await E(v => { S.ui.tab = 'today'; setShape('hv', v); render(); }, v); T('with shape ' + v, await p.locator('.hv-wk').count() === 3); }
  for (const t of ['home', 'stats', 'goals', 'tasks', 'cal', 'build', 'profile']) { await tab(t); await p.waitForTimeout(60); T('no sideways ' + t, await E(() => document.documentElement.scrollWidth <= innerWidth)); }

  await E(() => openHabit()); await p.fill('#hd-name', 'مشي'); await p.click('[data-fk="hd-wk-1"]'); for (let i = 0; i < 5; i++) if (await p.isEnabled('[data-fk="hd-wkn-u"]')) await p.click('[data-fk="hd-wkn-u"]');
  T('six at most', /6/.test(await p.textContent('.wk-set'))); await p.click('[data-fk="hd-wkn-d"]'); await p.click('[data-fk="hd-wkn-d"]'); await p.locator('.wk-set').scrollIntoViewIfNeeded(); await shot('setup'); await p.click('[data-act="hd-save"]');
  T('added', await E(() => S.habits[4].wk === 4 && S.habits[4].days.length === 7)); await E(() => openHabit(S.habits[4].id)); await p.click('[data-fk="hd-wk-0"]'); await p.click('[data-act="hd-save"]');
  T('back to set days', await E(() => !('wk' in S.habits[4]))); T('and in the account', await until(() => { const l = st.db.get(P + 'habits').list; return l.length === 5 && !('wk' in l[4]) && l[1].wk === 3; }));

  /* ----- search ----- */
  await tab('today'); await p.click('[data-act="search"]'); T('ready to type', await E(() => document.activeElement.id === 'sr-in'));
  await p.keyboard.type('قراءه'); const txt = () => p.textContent('#sr-out');
  T('all kinds, any spelling', await p.locator('.sr-g').count() === 4 && await p.locator('.sr-g li').count() === 5, await txt()); await shot('search');
  T('marks what was found', (await p.locator('.sr-g mark').allTextContents()).includes('قِراءة') && !await p.$('.sr-g b b'));
  T('next date of a repeating event', /17/.test(await p.locator('[data-act="ev-edit"]').last().textContent()));
  await p.fill('#sr-in', 'زززز'); T('nothing found', await p.locator('.sr-g').count() === 0 && (await txt()).length > 5);
  for (const bad of ['(', '[', '\\', '*', '   ', 'َ', '<img src=x>']) await p.fill('#sr-in', bad); T('odd letters are safe', !p.errs.length, p.errs);
  for (const [a, q, d] of [['hv-open', 'قراءة', '#dlg-sheet .sums'], ['tk-open', 'تلخيص', '#dlg-sheet[open]'], ['g-open', 'ادخار', '#dlg-sheet .gv-sh'], ['ev-edit', 'نادي القر', '#dlg-event[open]']]) { await E(() => openSearch()); await p.fill('#sr-in', q); await p.click(`#sr-out [data-act="${a}"]`); await p.waitForTimeout(100); T('opens ' + a, !!await p.$(d)); await E(() => document.querySelectorAll('dialog[open]').forEach(x => x.close())); }
  await E(() => { const k = S.ui.day; setTasks(k, Array.from({ length:9 }, (_, i) => ({ id:'m' + i, t:'كثير ' + i, d:0 }))); openSearch(); }); await p.fill('#sr-in', 'كثير'); T('first six', await p.locator('.sr-g li').count() === 6); await p.click('[data-act="sr-all"]'); T('then all', await p.locator('.sr-g li').count() === 9); await E(() => closeSheet());

  /* ----- share cards ----- */
  const card = async (n, o) => {
    await E(o => withPart('share', () => openSheet({ t:'share', ...o })), o); T('picture ' + n, await until(() => E(() => READY.share && !!SC_BLOB)));
    const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-act="sc-save"]')]), b = fs.readFileSync(await d.path());
    T('file ' + n, d.suggestedFilename() === 'naseej.png' && b.readUInt32BE(16) === 1080 && b.readUInt32BE(20) === 1920 && b.length > 20000); if (shots) fs.writeFileSync(path.join(shots, `card-${n}-${lang}.png`), b);
  };
  await card('habit', { c:'habit', id:'h1' }); await card('weekhabit', { c:'habit', id:'w1' }); await card('days', { c:'days' }); await card('goal', { c:'goal', id:'g1' }); await card('week', { c:'week', off:0 });
  await shot('share'); const a1 = await E(() => scData()[1].title); await p.click('[data-fk="sc-n0"]'); const a2 = await E(() => scData()[1].title); T('name can be hidden', /نورة/.test(a1) && !/نورة/.test(a2), [a1, a2]);
  await E(() => closeSheet()); await E(() => openSheet({ t:'goal', id:'g1' })); await p.click('#dlg-sheet [data-act="share"]'); T('button in a finished goal', await until(() => p.$('#sc-c'))); await E(() => openSheet({ t:'goal', id:'g2' })); T('not in an open goal', !await p.$('#dlg-sheet [data-act="share"]')); await E(() => openSheet({ t:'share', c:'goal', id:'g2' })); T('closes when there is nothing to show', await E(() => !$('#dlg-sheet').open));
  /* a phone that can share files: only after the tap */
  await E(() => { window.__sh = []; navigator.canShare = () => true; navigator.share = async x => { window.__sh.push(x.files[0].name); }; openSheet({ t:'share', c:'days' }); }); await until(() => E(() => !!SC_BLOB)); T('nothing sent by itself', await E(() => window.__sh.length === 0)); await p.click('[data-act="sc-send"]'); T('sent after the tap', await until(() => E(() => window.__sh.length === 1)));

  /* other sizes */
  const pages = [p]; for (const [n, vp] of [['small', { width:320, height:640 }], ['ipad', { width:820, height:1180 }], ['pc', { width:1440, height:900 }]]) {
    const q = await open({ vp }); pages.push(q); await q.evaluate(() => { S.ui.tab = 'today'; render(); }); await q.waitForTimeout(150); T('fits ' + n, await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.top > *, .top-start > *')].every(e => { const r = e.getBoundingClientRect(); return !r.width || r.left >= -1 && r.right <= innerWidth + 1; }))); await q.evaluate(() => { const e = document.querySelector('.hv-wk'); if (innerWidth < 900) { e.scrollIntoView(); scrollBy(0, -130); } }); await shot(n, q); }
  pages.forEach(x => T('no errors', !x.errs.length, x.errs)); await w.close(); T.end();
})().catch(e => { console.error(e); process.exit(1); });
