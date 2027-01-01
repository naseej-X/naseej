/* Reminders while Naseej is closed: what the device leaves in the account, and what the service worker shows. */
const { start, checks, until, seed, habit, P } = require('./lib');
const lang = process.argv[2] || 'ar', en = lang === 'en', KEY = 'B' + 'A'.repeat(86), NOW = '2026-12-16T12:00:00+03:00', at = s => Date.parse(s + ':00+03:00');
(async () => {
  const T = checks('push ' + lang), w = await start(), { st } = w, doc = () => st.db.get(P + 'push'), Q = () => JSON.parse((doc() || { q:'[]' }).q), due = t => Q().filter(x => x[2].includes(t)).map(x => x[0]);
  seed(st, { habits:{ list:[habit('h1', 'قراءة', { remind:'20:00', note:'صفحتين' }), habit('h2', 'مشي', { remind:'08:00', days:[0, 1] }), habit('h3', 'ماء'), habit('h4', 'النادي', { remind:'18:00', wk:2 }), habit('h5', 'ورد', { pray:'fajr', poff:10 })] },
    inbox:{ list:[{ id:'r1', t:'راتب', d:0, r:'w', rs:'2026-12-15', rl:'2026-12-15', h:'09:00' }] }, 'log-2026-12':{ days:{ '2026-12-17':{ _t:[{ id:'t1', t:'تقرير', d:0, h:'10:30' }, { id:'t2', t:'منتهية', d:1, h:'11:00' }] } } },
    events:{ list:[{ id:'e1', title:'طبيب', date:'2026-12-18', endDate:'2026-12-18', start:'16:00', end:'17:00', rep:'', color:'indigo', rm:1440 }, { id:'e2', title:'سفر', date:'2026-12-31', endDate:'2026-12-31', allDay:true, start:'00:00', end:'00:00', rep:'', color:'indigo', rm:1440 }] } });
  const init = ([id, KEY]) => {
    const ls = localStorage, mk = e => ({ endpoint:e, options:{}, toJSON:() => ({ endpoint:e, keys:{ p256dh:'B' + 'p'.repeat(86), auth:'a'.repeat(22) } }), async unsubscribe() { ls.removeItem('t.sub'); } });
    const pm = { async getSubscription() { const e = ls.getItem('t.sub'); return e ? mk(e) : null; }, async subscribe(o) { if (!o.userVisibleOnly || o.applicationServerKey.length !== 65) throw new Error('bad'); const e = 'https://fcm.googleapis.com/fcm/send/' + id + Math.random(); ls.setItem('t.sub', e); return mk(e); } }, reg = { pushManager:pm, active:null, showNotification:async () => {} };
    Object.defineProperty(navigator, 'serviceWorker', { value:Object.assign(new EventTarget(), { ready:Promise.resolve(reg), register:async () => reg, getRegistration:async () => reg, startMessages() {} }) });
    Object.defineProperty(Notification, 'permission', { get:() => 'granted' });
  };
  const open = async (id, key = KEY, on = true) => {
    const p = await w.device({ lang, user:'u-a', go:false }); await p.addInitScript(init, [id]); if (on) await p.addInitScript(() => localStorage.setItem('naseej.notify', '1'));
    await p.clock.setFixedTime(new Date(NOW)); await p.goto(w.url); await p.waitForFunction(() => typeof S !== 'undefined' && S.profile && !S.sync.loading); await p.evaluate(k => { PUSH_KEY = k; return pushSync(); }, key); return p;
  };
  const sync = p => p.evaluate(() => pushSync());

  const off = await open('o', ''); T('no key, nothing happens', !doc() && !await off.evaluate(() => pushCan())); await off.close();
  const a = await open('a'); T('the device is on the list', doc() && Object.values(doc().subs).length === 1 && Object.values(doc().subs)[0].l === lang, doc());
  T('the first one', doc().next === Math.min(...Q().map(x => x[0])) && doc().next > at('2026-12-16T12:00') && Q().every((x, i, l) => !i || l[i - 1][0] <= x[0]));
  T('daily habit, 14 days', due('قراءة').length === 14 && due('قراءة')[0] === at('2026-12-16T20:00'), due('قراءة').length); T('only its days', due('مشي').length === 4 && due('مشي')[0] === at('2026-12-20T08:00'), due('مشي'));
  T('no time, no reminder', !due('ماء').length); T('times a week', due('النادي').length > 4); T('task', due('تقرير').join() === String(at('2026-12-17T10:30')) && !due('منتهية').length);
  T('repeating task of a day to come', due('راتب').join() === [at('2026-12-22T09:00'), at('2026-12-29T09:00')].join(), due('راتب')); T('event, a day before', due('طبيب').join() === String(at('2026-12-17T16:00')) && !due('سفر').length);
  const ev = Q().find(x => x[2].includes('طبيب')), hb = Q().find(x => x[2].includes('قراءة')); T('named as on its day', ev[3].startsWith(en ? 'Tomorrow' : 'بكرة') || /omorrow/.test(ev[3]), ev); T('note and button', hb[3] === 'صفحتين' && hb[5] === 'main~h1~2026-12-16');
  T('the task of a day to come can be ticked', /^main~@r1-2026-12-22~2026-12-22$/.test(Q().find(x => x[2].includes('راتب'))[5]));
  T('local list agrees', await a.evaluate(() => { const l = remindsOn(todayKey(), 1); return l.length === 2 && l.every(x => x.k === todayKey()); }));

  /* done today, edited, nothing new */
  await a.evaluate(() => { setVal(todayKey(), 'h1', 1); render(); }); await sync(a); T('done: no reminder today', due('قراءة').length === 13);
  let n = st.ver.get(P + 'push'); await a.evaluate(() => { setVal(todayKey(), 'h3', 1); render(); }); await sync(a); await sync(a); T('nothing changed, nothing written', st.ver.get(P + 'push') === n);
  await a.evaluate(() => { S.habits[0].remind = '21:15'; persist(['habits']); render(); }); T('by itself after an edit', await until(() => due('قراءة')[0] === at('2026-12-17T21:15'), 5000));

  /* a second device, with a city for the prayers */
  const b = await open('b', ''); await b.evaluate(() => { localStorage.setItem('naseej.pray', JSON.stringify({ city:'riyadh', lat:24.71, lng:46.68, method:'auto', asr:'std', adj:{} })); }); await b.reload(); await b.waitForFunction(() => S.profile && !S.sync.loading); await b.evaluate(k => { PUSH_KEY = k; return pushSync(); }, KEY);
  T('two devices', Object.keys(doc().subs).length === 2); const fajr = due('ورد').length; T('prayer times', fajr === 13, fajr);
  await a.evaluate(() => { S.habits[0].remind = '21:30'; persist(['habits']); }); await sync(a); T('kept by a device without a city', due('ورد').length === fajr && due('قراءة')[0] === at('2026-12-17T21:30'), due('ورد').length);

  /* two profiles, each device watches its own */
  await a.evaluate(() => { S.all.pwork1 = normSlot({ profile:{ name:'عمل', createdAt:2 }, habits:[{ id:'w1', name:'اجتماع', remind:'07:00', start:'2026-01-01' }] }); setActive('pwork1'); persistIds(docIdsOf('pwork1')); render(); }); await sync(a);
  T('each has its own', new Set(Object.values(doc().subs).map(x => x.pid)).size === 2 && Q().some(x => x[1] === 'pwork1' && x[2].includes('اجتماع')) && Q().some(x => x[1] === 'main' && x[2].includes('قراءة')));
  T('other data is not disturbed', await until(() => b.evaluate(() => S.habits.length === 5 && !S.all.push && profilesList().length === 2), 4000));

  /* off, on, out */
  await a.evaluate(() => { S.ui.tab = 'calendar'; render(); }); await a.click('[data-act="notif-toggle"]'); T('off: gone from the list', await until(() => Object.keys(doc().subs).length === 1, 4000) && await until(() => a.evaluate(() => !localStorage.getItem('t.sub')), 2000));
  await a.click('[data-act="notif-toggle"]'); T('on again', await until(() => Object.keys(doc().subs).length === 2, 4000)); T('says it reaches when closed', await until(() => a.evaluate(() => /مقفل|closed/.test(document.getElementById('toast').textContent)), 2000));
  await a.evaluate(() => signOutNow()); T('signed out: gone', await until(() => Object.keys(doc().subs).length === 1, 4000) && await until(() => a.evaluate(() => !localStorage.getItem('t.sub') && !localStorage.getItem('naseej.push')), 2000));
  await b.evaluate(() => { confirmBox = async () => true; return deleteAccount(); }).catch(e => T('delete', false, String(e))); T('account deleted: nothing left', await until(() => ![...st.db.keys()].some(k => k.startsWith(P)), 4000), [...st.db.keys()]);

  /* the service worker itself */
  const c = await w.browser.newContext({ serviceWorkers:'allow', permissions:['notifications'] }), s = await c.newPage(); await s.goto(w.url); await s.evaluate(() => navigator.serviceWorker.ready);
  const sw = c.serviceWorkers()[0]; await sw.evaluate(() => { self.seen = []; Object.defineProperty(self.registration, 'showNotification', { value:async (t, o) => { self.seen.push({ t, ...o }); } }); });
  const push = d => sw.evaluate(async d => { const e = new PushEvent('push', { data:d }); self.dispatchEvent(e); await new Promise(r => setTimeout(r, 50)); return self.seen.pop(); }, d);
  const x = await push(JSON.stringify({ t:'📖 قراءة', b:'نص', g:'naseej-h1', d:'main~h1~2026-12-16', l:'ar' })), y = await push(JSON.stringify({ t:'Gym', l:'en' })), z = await push('not json');
  T('shown by the service worker', x && x.t === '📖 قراءة' && x.tag === 'naseej-h1' && x.data.done === 'main~h1~2026-12-16' && x.actions.length === 1 && x.dir === 'rtl', x);
  T('no button when there is nothing to tick', y && !y.actions && y.dir === 'ltr', y); T('unreadable still shows a name', z && z.t === 'نسيج', z);
  T('no errors', ![off, a, b].some(p => p.errs.length), [off, a, b].flatMap(p => p.errs)); await w.close(); T.end();
})().catch(e => { console.error(e); process.exit(1); });
