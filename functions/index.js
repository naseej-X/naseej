'use strict';
/* Sends the reminders when Naseej is closed. Runs once a minute.
   The phone works out its own reminders for the coming two weeks and leaves them in users/{uid}/data/push:
     next   when the first one is due (ms)
     q      JSON: [[when, profile, title, text, tag, done], …] in order of time
     subs   { device: { e, p, a, pid, l, t } } the address the browser gave for its notifications
   Whoever owns the account can write anything there, so nothing in it is trusted. */
const { Firestore } = require('@google-cloud/firestore');
const webpush = require('web-push');

const LATE = 30 * 60000, MAX_ITEMS = 15, MAX_SUBS = 10, PAGE = 200, POOL = 20;
/* only the notification services of the browsers themselves */
const HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
function okSub(s) {
  if (!s || typeof s !== 'object' || typeof s.e !== 'string' || s.e.length > 1000 || !/^[\w-]{80,100}$/.test(s.p) || !/^[\w-]{20,30}$/.test(s.a)) return false;
  try { const u = new URL(s.e); return u.protocol === 'https:' && !u.port && !u.username && HOSTS.test(u.hostname); } catch (e) { return false; }
}
function readQueue(q) {
  let l = null;
  try { l = JSON.parse(q); } catch (e) { return []; }
  return Array.isArray(l) ? l.filter(x => Array.isArray(x) && Number.isFinite(x[0]) && typeof x[2] === 'string').sort((a, b) => a[0] - b[0]) : [];
}

async function one(snap, now, send, sum) {
  const d = snap.data(), q = readQueue(d.q), rest = q.filter(x => x[0] > now), due = q.filter(x => x[0] <= now && x[0] > now - LATE).slice(0, MAX_ITEMS);
  const subs = Object.entries(d.subs && typeof d.subs === 'object' ? d.subs : {}), good = subs.filter(x => okSub(x[1])).slice(0, MAX_SUBS);
  /* taken off the list before sending: a second run can never send it again. If the phone has just written, its version stays and the next minute reads it */
  try {
    if (good.length) await snap.ref.update({ q:JSON.stringify(rest), next:rest.length ? rest[0][0] : null }, { lastUpdateTime:snap.updateTime });
    else { await snap.ref.delete({ lastUpdateTime:snap.updateTime }); return; }
  } catch (e) { if ([5, 9].includes(e.code)) { sum.busy++; return; } throw e; }
  const gone = new Set();
  await Promise.all(good.flatMap(([id, s]) => due.filter(x => x[1] === s.pid).map(async x => {
    const body = JSON.stringify({ t:str(x[2], 160), b:str(x[3], 240), g:str(x[4], 80), d:str(x[5], 80), l:s.l === 'en' ? 'en' : 'ar' });
    try { await send({ endpoint:s.e, keys:{ p256dh:s.p, auth:s.a } }, body); sum.sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) gone.add(id); else { sum.failed++; sum.why[e.statusCode || e.code || 'error'] = (sum.why[e.statusCode || e.code || 'error'] || 0) + 1; } }
  })));
  /* the browser took the permission back, or the site was removed from the device */
  if (gone.size) {
    await snap.ref.firestore.runTransaction(async t => {
      const c = await t.get(snap.ref); if (!c.exists) return;
      const now2 = { ...c.data().subs }; gone.forEach(id => { if (now2[id] && now2[id].e === (d.subs[id] || {}).e) delete now2[id]; });
      if (Object.keys(now2).length) t.update(snap.ref, { subs:now2 }); else t.delete(snap.ref);
    });
    sum.gone += gone.size;
  }
}

async function run(db, send, now = Date.now(), until = Date.now() + 40000) {
  const sum = { people:0, sent:0, failed:0, gone:0, busy:0, why:{} };
  for (;;) {
    const r = await db.collectionGroup('data').where('next', '<=', now).orderBy('next').limit(PAGE).get(), list = r.docs.filter(x => x.id === 'push');
    const was = sum.people; sum.people += list.length;
    const work = async () => { for (let s; (s = list.shift());) { try { await one(s, now, send, sum); } catch (e) { sum.failed++; sum.why[e.code || 'error'] = (sum.why[e.code || 'error'] || 0) + 1; } } };
    await Promise.all(Array.from({ length:POOL }, work));
    if (r.size < PAGE || sum.people === was || Date.now() > until) return sum;
  }
}

let db = null;
/* only numbers are logged: no names, no accounts */
async function remind(req, res) {
  try {
    const k = JSON.parse(process.env.PUSH_KEYS);
    /* the data is in Naseej's project, the service in one of its own */
    db = db || new Firestore({ projectId:process.env.DATA_PROJECT });
    const sum = await run(db, (sub, body) => webpush.sendNotification(sub, body, { TTL:1800, urgency:'high', timeout:10000, vapidDetails:{ subject:'mailto:naseej.habits@gmail.com', publicKey:k.pub, privateKey:k.priv } }));
    if (sum.people) console.log(JSON.stringify(sum));
    res.status(200).send('ok');
  } catch (e) { console.error('run failed', e.code || '', e.message); res.status(500).send('error'); }
}
module.exports = { remind, run, okSub, readQueue };
