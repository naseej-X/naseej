'use strict';
/* ================= reminders while Naseej is closed =================
   This device works out the reminders of the coming two weeks and leaves them in the account (users/{uid}/data/push).
   A small service (tools/reminders.gs) reads what is due every minute and asks the browser's own notification service to show it.
   Needs an account; a guest's reminders still arrive only while Naseej is open.
   The key is the public half, made by setup() in tools/reminders.gs. While it is empty all of this is off. */
let PUSH_KEY = 'BNR_Kw4_AdPAAvhWZYhLiOYVYFjgcorcz2Ve0m9nbrthy2cNPnRkHahPFNEDpGEwSFXPn6yjbh1kxPMfD6g1Ac8';
const PUSH_LS = 'naseej.push', PUSH_DAYS = 14, PUSH_MAX = 400;
let pushT = 0, pushBusy = null, pushAgain = false, pushOffNow = false, pushBad = false;
const pushCan = () => !!PUSH_KEY && !DESK && 'serviceWorker' in navigator && 'PushManager' in window && notifSupported();
const pushReady = () => pushCan() && S.sync.mode === 'cloud' && !S.sync.loading && !!C.db && !pushOffNow && navigator.onLine !== false;
function pushMem() { try { const o = JSON.parse(localStorage.getItem(PUSH_LS) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { hush(e); return {}; } }
function pushKeep(o) { try { if (o) localStorage.setItem(PUSH_LS, JSON.stringify(o)); else localStorage.removeItem(PUSH_LS); } catch (e) { hush(e); } }
const pushRef = () => C.db.doc(colPath() + '/push');
const atMs = (k, m) => { const d = parseKey(k); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, m).getTime(); };
/* every profile some device of this account watches */
function pushQueue(pids, now) {
  const q = [], blind = [];
  pids.forEach(pid => { if (S.all[pid] && S.all[pid].profile) withPid(pid, () => {
    remindsOn(todayKey(), PUSH_DAYS, true).forEach(r => { const t = atMs(r.k, r.m); if (t > now) q.push([t, pid, r.title, r.body, r.tag, r.done || '']); });
    /* tied to a prayer, but this device has no city for the prayer times: what another device worked out stays */
    if (!ptCfg()) active().forEach(h => { if (h.pray && !h.remind) blind.push(h); });
  }); });
  return { q:q.sort((a, b) => a[0] - b[0] || (a[4] < b[4] ? -1 : 1)).slice(0, PUSH_MAX), blind };
}
function pushSoon() { if (!pushReady() || (!notifActive() && !pushMem().dev)) return; clearTimeout(pushT); pushT = setTimeout(pushSync, 1500); }
/* one at a time; asked again meanwhile, it runs once more. True when this device is on the list */
function pushSync() {
  clearTimeout(pushT); pushT = 0;
  if (pushBusy) { pushAgain = true; return pushBusy; }
  pushBusy = pushWork().catch(e => { hush(e); return false; }).then(ok => { pushBusy = null; if (pushAgain) { pushAgain = false; return pushSync(); } return ok; });
  return pushBusy;
}
async function pushWork() {
  if (!pushReady()) return false;
  if (!notifActive()) { if (pushMem().dev) await pushOff(); return false; }
  if (pushBad) return false;
  const uid = C.uid, sub = await pushSub();
  if (!sub || C.uid !== uid || !pushReady()) return false;
  const now = Date.now(), pid = S.pid, edge = atMs(addDays(todayKey(), PUSH_DAYS), 0), old = pushMem(), mine = old.uid === uid ? old : {}, dev = mine.dev || randPid({});
  const cut = mine.h || 0, sig = l => JSON.stringify(l.filter(x => x[0] > now && x[0] < cut));
  const own = pushQueue([pid], now);
  if (mine.dev && mine.e === sub.e && mine.pid === pid && mine.l === LANG && edge <= cut && sig(own.q) === sig(mine.q || [])) return true;
  await C.db.tx(async t => {
    const s = await t.get(pushRef()), d = (s.exists && s.data()) || {}, subs = {};
    Object.entries(d.subs || {}).forEach(([id, x]) => { if (id !== dev && x && x.e !== sub.e && x.t > now - 60 * 864e5) subs[id] = x; });
    subs[dev] = { ...sub, pid, l:LANG, t:mine.h === edge && d.subs && d.subs[dev] ? d.subs[dev].t : now };
    const all = pushQueue([...new Set(Object.values(subs).map(x => x.pid))], now);
    if (all.blind.length) {
      let was = []; try { was = JSON.parse(d.q || '[]'); } catch (e) { hush(e); }
      if (Array.isArray(was)) was.forEach(x => { const h = all.blind.find(h => x[4] === 'naseej-' + h.id), k = h && keyOf(new Date(x[0])); if (h && x[0] > now && withPid(x[1], () => isOpen(h, k))) all.q.push(x); });
      all.q.sort((a, b) => a[0] - b[0]);
    }
    const o = { q:JSON.stringify(all.q), next:all.q.length ? all.q[0][0] : null, subs };
    if (!same(o, d)) t.set(pushRef(), o);
  });
  if (C.uid !== uid) return false;
  pushKeep({ uid, dev, pid, e:sub.e, l:LANG, h:edge, q:own.q });
  return true;
}
/* the address this browser gives for its notifications; asks for one when there is none */
async function pushSub() {
  const bin = atob(PUSH_KEY.replace(/-/g, '+').replace(/_/g, '/')), raw = Uint8Array.from(bin, c => c.charCodeAt(0));
  try {
    const reg = await Promise.race([navigator.serviceWorker.ready, sleep(8000)]);
    if (!reg || !reg.pushManager) return null;
    let s = await reg.pushManager.getSubscription();
    const k = s && s.options && s.options.applicationServerKey;
    if (k && String(new Uint8Array(k)) !== String(raw)) { await s.unsubscribe(); s = null; }
    if (!s) s = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey:raw });
    const j = s.toJSON();
    return { e:j.endpoint, p:j.keys.p256dh, a:j.keys.auth };
  } catch (e) { pushBad = true; hush(e); return null; }
}
/* the address stops working at once, even when the account cannot be reached */
async function pushForget() {
  const had = pushMem().dev; pushKeep(null);
  if (!had || !('serviceWorker' in navigator)) return;
  try { const reg = await navigator.serviceWorker.getRegistration(), s = reg && reg.pushManager && await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) { hush(e); }
}
async function pushOff() {
  const m = pushMem(); clearTimeout(pushT);
  await pushForget();
  if (!m.dev || !C.db || C.uid !== m.uid || navigator.onLine === false) return;
  try {
    await C.db.tx(async t => {
      const s = await t.get(pushRef()); if (!s.exists) return;
      const d = s.data(), subs = { ...d.subs }; delete subs[m.dev];
      if (Object.keys(subs).length) t.set(pushRef(), { ...d, subs }); else t.delete(pushRef());
    });
  } catch (e) { hush(e); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && pushT) pushSync(); });
