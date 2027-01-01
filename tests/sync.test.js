/* One account open on two devices at once: nothing either of them does may erase the other's work. */
const { start, checks, until, seed, habit, DAY, P } = require('./lib');
(async () => {
  const T = checks('sync'), w = await start(), { st } = w, LOG = P + 'log-2026-12';
  const fresh = async extra => { st.db.clear(); st.ver.clear(); seed(st, extra); const a = await w.device({ user:'u-a' }), b = await w.device({ user:'u-a' }); return [a, b]; };
  const day = (x, k = DAY) => ((st.db.get(LOG) || { days:{} }).days[k] || {})[x];
  const val = (p, h, k = DAY) => p.evaluate(([h, k]) => getVal(k, h), [h, k]), set = (p, h, v, k = DAY) => p.evaluate(([h, v, k]) => { setVal(k, h, v); render(); }, [h, v, k]);
  const names = p => p.evaluate(() => S.habits.map(h => h.name).join());
  const quiet = p => until(() => p.evaluate(() => !C.dirty.size && !C.inflight.size && !C.unsynced.size));
  const done = async (...l) => { for (const p of l) { T('no errors', !p.errs.length, p.errs); await p.context().close(); } };

  let [a, b] = await fresh();
  T('both open', await names(a) === 'قراءة,مشي,ماء' && await names(b) === await names(a));
  await set(a, 'h1', 1);
  T('shows on the other device by itself', await until(async () => await val(b, 'h1') === 1));
  await Promise.all([set(a, 'h2', 1), set(b, 'h3', 1)]);
  T('same moment, same day: both kept', await until(() => day('h1') === 1 && day('h2') === 1 && day('h3') === 1), st.db.get(LOG));
  T('both devices agree', await until(async () => await val(a, 'h3') === 1 && await val(b, 'h2') === 1));
  await set(a, 'h1', 0);
  T('unticking reaches the other', await until(async () => await val(b, 'h1') === 0) && day('h1') === undefined);
  await quiet(a); await quiet(b); await w.wait(300); const n = st.writes; await w.wait(1200);
  T('no endless writing', st.writes === n, st.writes - n);

  /* offline on one of them */
  await a.context().setOffline(true); await set(a, 'h1', 1); await w.wait(900);
  T('says offline', await a.evaluate(() => document.querySelector('.sync, #sync, [class*=is-local]') !== null && C.unsynced.size > 0));
  await b.evaluate(() => { S.habits.find(h => h.id === 'h2').name = 'هرولة'; persist(['habits']); setVal('2026-12-14', 'h2', 1); setVal('2026-12-15', 'h2', 0); render(); });
  await a.evaluate(() => { S.habits.find(h => h.id === 'h1').name = 'كتاب'; S.habits = S.habits.filter(h => h.id !== 'h3'); S.all[S.pid].habits = S.habits; persist(['habits']); render(); });
  await quiet(b); await a.context().setOffline(false);
  T('offline edits join', await until(() => day('h1') === 1 && day('h2', '2026-12-14') === 1 && day('h2') === undefined), st.db.get(LOG));
  T('names and deletion from both sides', await until(async () => await names(a) === 'كتاب,هرولة' && await names(b) === 'كتاب,هرولة'), [await names(a), await names(b)]);

  /* closed while offline, opened later */
  await a.context().setOffline(true); await set(a, 'h1', 0); await set(a, 'h2', 1, '2026-12-13'); await w.wait(300);
  const keep = await a.evaluate(() => localStorage.getItem('naseej.v1:u-a')); await a.goto('about:blank'); await set(b, 'h1', 1, '2026-12-12'); await quiet(b);
  await a.context().setOffline(false); await a.goto(w.url);
  T('kept what was saved on the device', !!keep && await until(() => day('h1') === undefined && day('h2', '2026-12-13') === 1 && day('h1', '2026-12-12') === 1), st.db.get(LOG));

  /* tasks: two added, one ticked, one removed */
  await a.evaluate(() => { setTasks('2026-12-20', [{ id:'t1', t:'أ', d:0 }, { id:'t2', t:'ب', d:0 }]); });
  await until(() => b.evaluate(() => tasksOf('2026-12-20').length === 2));
  await Promise.all([a.evaluate(() => setTasks('2026-12-20', [{ id:'t1', t:'أ', d:1 }, { id:'t2', t:'ب', d:0 }, { id:'t3', t:'ج', d:0 }])), b.evaluate(() => setTasks('2026-12-20', [{ id:'t1', t:'أ', d:0 }, { id:'t4', t:'د', d:0 }]))]);
  const tl = p => p.evaluate(() => tasksOf('2026-12-20').map(x => x.id + x.d).sort().join());
  T('task lists join', await until(async () => await tl(a) === 't11,t30,t40' && await tl(b) === 't11,t30,t40'), [await tl(a), await tl(b)]);

  /* order */
  await quiet(a); await quiet(b);
  await a.evaluate(() => { S.habits.reverse(); persist(['habits']); }); await until(async () => await names(b) === 'هرولة,كتاب');
  T('order follows', await names(b) === 'هرولة,كتاب', await names(b));

  /* writing while something arrives */
  await b.evaluate(() => { const i = document.createElement('input'); i.id = 'zz'; document.querySelector('#app').append(i); i.focus(); });
  await b.keyboard.type('نص'); await set(a, 'h2', 1, '2026-12-11'); await until(async () => await val(b, 'h2', '2026-12-11') === 1);
  T('does not disturb typing', await b.evaluate(() => (document.querySelector('#zz') || {}).value) === 'نص');

  /* a second profile made and deleted */
  await a.evaluate(() => { S.all.px12345 = normSlot({ profile:{ name:'سعد' }, habits:[{ id:'z', name:'نوم' }] }); persistIds(docIdsOf('px12345')); });
  T('new profile appears', await until(() => b.evaluate(() => !!(S.all.px12345 && S.all.px12345.profile && S.all.px12345.habits.length))));
  await b.evaluate(() => { setActive('px12345'); render(); }); await quiet(a);
  await a.evaluate(() => { const ids = docIdsOf('px12345'); delete S.all.px12345; persistIds(ids); });
  T('deleted one goes, without staying on it', await until(() => b.evaluate(() => !(S.all.px12345 && S.all.px12345.profile) && S.pid === 'main' && S.profile.name === 'نورة')));
  await w.wait(900); T('and does not come back', ![...st.db.keys()].some(k => /px12345/.test(k)), [...st.db.keys()]);
  await done(a, b);

  /* slow connection: edits while a save is on its way */
  [a, b] = await fresh(); st.lag = 250;
  await set(a, 'h1', 1); await w.wait(850); await set(a, 'h2', 1); await set(b, 'h3', 1); await w.wait(200); await set(a, 'h1', 0);
  T('edits during a save', await until(() => day('h1') === undefined && day('h2') === 1 && day('h3') === 1, 8000), st.db.get(LOG));
  st.lag = 0; await quiet(a); await quiet(b); await w.wait(300);
  T('agree at the end', await val(a, 'h1') === 0 && await val(b, 'h1') === 0 && await val(b, 'h2') === 1 && await val(a, 'h3') === 1);
  await done(a, b);

  /* what an older version left unsaved on the device, with no record of what it started from */
  st.db.clear(); st.ver.clear(); seed(st, { 'log-2026-12':{ days:{ [DAY]:{ h1:1 } } } });
  a = await w.device({ user:'u-a', go:false }); await a.addInitScript(s => { if (!localStorage.getItem('o')) { localStorage.setItem('o', '1'); localStorage.setItem('naseej.v1:u-a', s); } }, JSON.stringify({ v:2, profiles:{ main:{ profile:st.db.get(P + 'profile'), habits:[habit('h1', 'قراءة')], logs:{ '2026-12':{ [DAY]:{ h2:1 } } } } }, unsynced:['log-2026-12'] }));
  await a.goto(w.url); T('older leftovers join', await until(() => day('h1') === 1 && day('h2') === 1) && await names(a) === 'قراءة,مشي,ماء');
  await done(a);
  T.end(); await w.close();
})();
