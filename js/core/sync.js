'use strict';
/* ================= saving ================= */
function saveLocal() {
  try {
    tabCatchUp();
    const profiles = {};
    profilesList().forEach(([pid, d]) => { profiles[pid] = { profile:d.profile, habits:d.habits, logs:d.logs, events:d.events || [], inbox:d.inbox || [], goals:d.goals || [] }; });
    const uns = C.uid ? [...C.unsynced] : [];
    let raw = null;
    if (!Object.keys(profiles).length && !uns.length) localStorage.removeItem(lsKey());
    else localStorage.setItem(lsKey(), raw = JSON.stringify({ v:2, profiles, unsynced:uns, ...(uns.length ? { base:Object.fromEntries([...C.base].filter(([id]) => C.unsynced.has(id))) } : {}) }));
    TAB = { key:lsKey(), raw };
    return true;
  } catch (e) { hush(e); return false; }
}
let saveT = 0;
function saveLocalSoon() { clearTimeout(saveT); saveT = setTimeout(saveLocal, 400); }
function readStore(key) {
  let raw = null;
  try { raw = localStorage.getItem(key); } catch (e) { hush(e); }
  return parseStore(raw);
}
function parseStore(raw) {
  const all = {};
  let uns = [], base = {};
  try {
    const o = JSON.parse(raw || 'null');
    if (o && o.v === 2 && o.profiles && typeof o.profiles === 'object') {
      for (const [pid, d] of Object.entries(o.profiles)) { if (!PID_RE.test(pid)) continue; const sl = normSlot(d); if (sl.profile) all[pid] = sl; }
      if (Array.isArray(o.unsynced)) uns = o.unsynced.filter(x => typeof x === 'string' && x.length < 80);
      if (o.base && typeof o.base === 'object') base = o.base;
    } else if (o && o.profile) {
      const sl = normSlot(o);
      if (sl.profile) all.main = sl;
    }
  } catch (e) { hush(e); }
  return { all, uns, base, raw };
}
function loadLocal() {
  const r = readStore(lsKey());
  TAB = { key:lsKey(), raw:r.raw };
  if (Object.keys(r.all).length || r.uns.length) { S.all = r.all; C.unsynced = new Set(r.uns); }
  C.srv = new Map(); C.base = new Map();
  if (C.uid) {
    docIdsAll().forEach(id => { const d = docData(id); if (d && !C.unsynced.has(id)) C.srv.set(id, clone(d)); });
    r.uns.forEach(id => { const d = normDoc(id, r.base[id]); if (d) C.base.set(id, d); });
  }
  pickActive(true);
}
/* ----- merging: two devices can change the same document; only the parts each one changed are taken ----- */
function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => same(a[k], b[k]));
}
/* b: what both started from (may be missing), l: this device, s: the account. On a true clash this device wins; an edit beats a deletion */
function merge3(b, l, s) {
  if (same(l, s) || same(s, b)) return l;
  if (same(l, b)) return s;
  if (l === undefined || l === null) return s;
  if (s === undefined || s === null) return l;
  const arr = Array.isArray(l);
  if (arr !== Array.isArray(s) || typeof l !== 'object' || typeof s !== 'object') return l;
  if (!arr) {
    if ('kind' in l && 'value' in l) return l;
    const o = {}, B = b && typeof b === 'object' ? b : {};
    new Set([...Object.keys(l), ...Object.keys(s)]).forEach(k => { const v = merge3(B[k], l[k], s[k]); if (v !== undefined) o[k] = v; });
    return o;
  }
  const B = Array.isArray(b) ? b : [], all = [...l, ...s];
  if (all.every(x => typeof x === 'string')) return [...l.filter(x => s.includes(x) || !B.includes(x)), ...s.filter(x => !l.includes(x) && !B.includes(x))];
  if (!all.every(x => x && typeof x === 'object' && x.id)) return l;
  const at = a => new Map(a.map(x => [x.id, x])), mb = at(B), ml = at(l), ms = at(s);
  /* keep the order of whoever moved things; what the other side added goes after the item it followed there */
  const moved = !same(l.filter(x => mb.has(x.id)).map(x => x.id), B.filter(x => ml.has(x.id)).map(x => x.id));
  const [one, two] = moved ? [l, s] : [s, l], ids = one.map(x => x.id);
  two.forEach((x, i) => { if (!ids.includes(x.id)) ids.splice(i ? ids.indexOf(two[i - 1].id) + 1 : 0, 0, x.id); });
  return ids.map(id => merge3(mb.get(id), ml.get(id), ms.get(id))).filter(Boolean);
}

/* ----- two tabs of one browser share the same copy. TAB is that copy as this tab last saw it: when another tab has written since,
   only what it changed is taken, so neither tab wipes what the other one wrote ----- */
let TAB = { key:'', raw:null };
function tabCatchUp() {
  const key = lsKey(), raw = localStorage.getItem(key);
  if (TAB.key !== key || !raw || raw === TAB.raw) return false;
  const was = parseStore(TAB.raw), now = parseStore(raw), first = !profilesList().length;
  TAB = { key, raw };
  let ch = false;
  new Set([...Object.keys(was.all), ...Object.keys(now.all)]).forEach(pid => {
    const here = hasPid(docId(pid, 'profile'));
    if (was.all[pid] && !now.all[pid]) { if (here) { dropPid(pid); ch = true; } return; }
    if (was.all[pid] && !here) return;
    new Set([...docIdsOf(pid, was.all), ...docIdsOf(pid, now.all)]).forEach(id => {
      const e = docEmpty(id), b = docData(id, was.all) || e, l = docData(id) || e, s = docData(id, now.all) || e;
      if (same(b, s)) return;
      const m = normDoc(id, merge3(b, l, s));
      if (!same(m || e, l)) { putDoc(id, m); ch = true; }
    });
  });
  /* not in the account yet: this tab helps send it, in case the other one is closed first */
  if (C.uid) now.uns.forEach(id => {
    if (C.unsynced.has(id)) return;
    C.unsynced.add(id);
    const b = normDoc(id, now.base[id]); if (b) C.base.set(id, b); else C.base.delete(id);
    if (S.sync.mode === 'cloud' && !S.sync.loading) { C.dirty.add(id); scheduleFlush(700); }
  });
  if (first && ch) S.ui.ob = null;
  if (!S.ui.ob && !(S.all[S.pid] && S.all[S.pid].profile)) pickActive(false);
  return ch;
}
window.addEventListener('storage', e => {
  if (!['cloud', 'local'].includes(S.sync.mode) || (e.key !== null && e.key !== lsKey()) || TAB.key !== lsKey()) return;
  try {
    /* the other tab moved the guest's data to an account, or removed it */
    if (!localStorage.getItem(lsKey())) { if (!C.uid && TAB.raw) location.reload(); return; }
    if (tabCatchUp()) liveRender();
  } catch (x) { hush(x); }
});

/* ----- guest: no account, everything stays in this browser until the person saves it in an account ----- */
const GUEST = 'naseej.guest', GUEST_DATA = LS_PREFIX + 'local';
const guestOn = () => { try { return localStorage.getItem(GUEST) === '1'; } catch (e) { return false; } };
function enterGuest() {
  try { localStorage.setItem(GUEST, '1'); } catch (e) { hush(e); }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(hush); } catch (e) { hush(e); }
  S.sync.mode = 'pending';
  useLocal('guest');
  window.scrollTo(0, 0);
}
/* after signing in from guest use: move the guest's profiles into the account */
async function takeGuest() {
  if (!guestOn()) return;
  const u = FB.user, g = Object.entries(readStore(GUEST_DATA).all), have = profilesList().length;
  let ok = g.length > 0;
  if (ok && have + g.length > MAX_PROFILES) { ok = false; toast(tr("حسابك وصل حد البروفايلات، وبيانات الضيف باقية على هذا الجهاز.")); }
  else if (ok && have) ok = await confirmBox(tr("حسابك فيه بيانات من قبل. نضيف له بيانات الضيف كبروفايل جديد؟"), tr("أضفها"));
  if (FB.user !== u) return;
  try { localStorage.removeItem(GUEST); } catch (e) { hush(e); }
  if (!ok) return;
  let act = null, cur = null;
  try { cur = localStorage.getItem(LS_ACTIVE + 'local'); } catch (e) { hush(e); }
  const ids = g.map(([pid, d]) => {
    const id = S.all[pid] && S.all[pid].profile ? newPid() : pid;
    S.all[id] = d;
    if (!act || pid === cur) act = id;
    docIdsOf(id).forEach(x => { C.dirty.add(x); C.unsynced.add(x); });
    try { const k = 'naseej.badges.local.' + pid, b = localStorage.getItem(k); if (b) { localStorage.setItem('naseej.badges.' + u.uid + '.' + id, b); localStorage.removeItem(k); } } catch (e) { hush(e); }
    return id;
  });
  setActive(act);
  /* the guest copy goes only once the account's copy is really on the device */
  try {
    const raw = localStorage.getItem(GUEST_DATA);
    localStorage.removeItem(GUEST_DATA);
    saveLocal();
    const now = readStore(lsKey()).all;
    if (ids.every(id => now[id])) localStorage.removeItem(LS_ACTIVE + 'local'); else localStorage.setItem(GUEST_DATA, raw);
  } catch (e) { hush(e); }
  toast(tr("انتقلت بياناتك إلى حسابك"));
}
/* cloud documents: the original single profile keeps plain ids (profile, habits, log-YYYY-MM); others are prefixed with their id */
const docId = (pid, kind) => pid === 'main' ? kind : pid + '_' + kind;
function parseDocId(id) { const i = id.indexOf('_'); return i < 0 ? { pid:'main', kind:id } : { pid:id.slice(0, i), kind:id.slice(i + 1) }; }
function docIdsOf(pid, all = S.all) {
  const d = all[pid];
  return ['profile', 'habits', 'events', 'inbox', 'goals', ...Object.keys((d && d.logs) || {}).map(m => 'log-' + m)].map(k => docId(pid, k));
}
const docIdsAll = (all = S.all) => profilesList(all).flatMap(([pid]) => docIdsOf(pid, all));
const docEmpty = id => { const k = parseDocId(id).kind; return k === 'profile' ? null : k.startsWith('log-') ? { days:{} } : { list:[] }; };
/* a document as it comes from the account, cleaned the same way as the data on this device; null when it holds nothing */
function normDoc(id, v) {
  const { kind } = parseDocId(id);
  if (!v || typeof v !== 'object') return null;
  if (kind === 'profile') return normProfile(v);
  if (kind.startsWith('log-')) { const d = normLogs({ [kind.slice(4)]:v.days })[kind.slice(4)]; return d ? { days:d } : null; }
  const list = normSlot({ [kind]:v.list })[kind];
  return Array.isArray(list) && (list.length || kind === 'habits') ? { list } : null;
}
function putDoc(id, v) {
  const { pid, kind } = parseDocId(id), d = S.all[pid] || (S.all[pid] = normSlot(null)), x = clone(v);
  if (kind === 'profile') d.profile = x;
  else if (kind.startsWith('log-')) { if (x) d.logs[kind.slice(4)] = x.days; else delete d.logs[kind.slice(4)]; }
  else d[kind] = x ? x.list : [];
}
const hasPid = id => { const d = S.all[parseDocId(id).pid]; return !!(d && d.profile); };
/* bring the account's version of one document into this device; true when something here changed */
function takeDoc(id, sv) {
  const l = docData(id);
  if (!C.unsynced.has(id)) { if (same(l, sv)) return false; putDoc(id, sv); return true; }
  if (!hasPid(id)) return false;
  const e = docEmpty(id), m = normDoc(id, merge3(C.base.get(id) || e, l || e, sv || e));
  if (sv) C.base.set(id, sv); else C.base.delete(id);
  if (same(m, l)) return false;
  putDoc(id, m);
  return true;
}
function dropPid(pid) {
  const mine = id => parseDocId(id).pid === pid;
  if (pid === S.pid && !S.ui.ob) document.querySelectorAll('dialog[open]').forEach(d => d.close());
  delete S.all[pid];
  [C.dirty, C.failed, C.unsynced].forEach(x => [...x].filter(mine).forEach(id => x.delete(id)));
  [...C.base.keys()].filter(mine).forEach(id => C.base.delete(id));
}
function docData(id, all = S.all) {
  const { pid, kind } = parseDocId(id);
  const d = all[pid];
  if (!d || !d.profile) return null;
  if (kind === 'profile') return d.profile;
  if (kind === 'habits') return { list: d.habits };
  if (kind === 'events') return d.events && d.events.length ? { list: d.events } : null;
  if (kind === 'inbox') return d.inbox && d.inbox.length ? { list: d.inbox } : null;
  if (kind === 'goals') return d.goals && d.goals.length ? { list: d.goals } : null;
  if (kind.startsWith('log-')) { const m = d.logs[kind.slice(4)]; return m && Object.keys(m).length ? { days: m } : null; }
  return null;
}
function persist(kinds) { persistIds(kinds.map(k => docId(S.pid, k))); if (!kinds.includes('goals') && typeof checkGoalsSoon === 'function') checkGoalsSoon(); if (typeof checkBadgesSoon === 'function') checkBadgesSoon(); }
function persistIds(ids) {
  if (C.uid) ids.forEach(id => { if (C.unsynced.has(id)) return; C.unsynced.add(id); const b = C.srv.get(id); if (b) C.base.set(id, b); else C.base.delete(id); });
  saveLocal();
  if (S.sync.mode !== 'cloud' || !C.db) return;
  if (S.sync.loading) return;
  ids.forEach(id => C.dirty.add(id));
  C.failed.forEach(id => C.dirty.add(id));
  C.failed.clear();
  scheduleFlush(700);
}
function scheduleFlush(ms) { clearTimeout(C.timer); C.timer = setTimeout(flush, ms); setStatus(); }
function flush() {
  if (S.sync.mode !== 'cloud' || !C.db) return;
  if (navigator.onLine === false) { C.dirty.forEach(id => C.failed.add(id)); C.dirty.clear(); setStatus(); return; }
  for (const id of [...C.dirty]) {
    if (C.inflight.has(id)) continue;
    C.dirty.delete(id);
    C.inflight.add(id);
    writeDoc(id).then(() => {
      C.inflight.delete(id);
      if (C.dirty.has(id)) scheduleFlush(250);
      setStatus();
    });
  }
  setStatus();
}
const normCode = e => String((e && e.code) || '').replace(/^(auth|firestore)\//, '').replace(/-/g, '_');
async function writeDoc(id, attempt = 0) {
  if (S.sync.mode !== 'cloud' || !C.db) return false;
  const uid = C.uid, gone = !hasPid(id), sent = clone(docData(id)), e0 = docEmpty(id), seen = C.seen.get(id) || 0, base = C.base.get(id);
  try {
    const ref = C.db.doc(colPath() + '/' + id);
    let m = null, lost = false;
    if (gone) await ref.delete();
    else await C.db.tx(async t => {
      const q = await t.get(ref), sv = q.exists ? normDoc(id, q.data()) : null;
      /* the profile was deleted on another device */
      lost = !sv && !!base && parseDocId(id).kind === 'profile';
      if (lost) return;
      m = normDoc(id, merge3(base || e0, sent || e0, sv || e0));
      if (!m) { if (q.exists) t.delete(ref); } else if (!same(m, sv)) t.set(ref, clone(m));
    });
    if (C.uid !== uid) return true;
    if (lost) { dropPid(parseDocId(id).pid); if (!S.ui.ob) pickActive(false); saveLocal(); softRender(); return true; }
    if ((C.seen.get(id) || 0) === seen) { if (m) C.srv.set(id, m); else C.srv.delete(id); }
    C.failed.delete(id);
    if (!gone && hasPid(id)) {
      const now = docData(id), x = same(now, sent) ? m : normDoc(id, merge3(sent || e0, now || e0, m || e0));
      if (!same(x, now)) { putDoc(id, x); softRender(); }
    }
    if (!C.dirty.has(id)) { C.unsynced.delete(id); C.base.delete(id); } else if (m) C.base.set(id, m); else C.base.delete(id);
    saveLocalSoon();
    return true;
  } catch (e) {
    if (C.uid !== uid) return false;
    const code = normCode(e);
    if (code === 'unavailable' && attempt < 1) { await sleep(500 + Math.random() * 1000); return writeDoc(id, attempt + 1); }
    if (['permission_denied', 'unauthenticated', 'invalid_argument'].includes(code)) useLocal('denied', true);
    else {
      C.failed.add(id);
      if (code === 'resource_exhausted') toast(tr("تعذّر الحفظ في الحساب الآن، والبيانات محفوظة على هذا الجهاز"));
    }
    return false;
  }
}
function retrySync() {
  C.failed.forEach(id => C.dirty.add(id));
  C.failed.clear();
  scheduleFlush(50);
}
async function pullAll() {
  if (navigator.onLine === false) throw { code:'unavailable' };
  /* only the server's answer counts: an empty cache must never look like an empty account */
  const snap = await C.db.collection(colPath()).get({ source:'server' });
  const srv = new Map();
  snap.docs.forEach(d => { if (d.exists && PID_RE.test(parseDocId(d.id).pid)) { const v = normDoc(d.id, d.data()); if (v) srv.set(d.id, v); } });
  return srv;
}
function mergeServer(srv) {
  C.srv = srv;
  const pids = new Set([...srv.keys()].filter(id => parseDocId(id).kind === 'profile').map(id => parseDocId(id).pid));
  if (pids.size) {
    /* profiles deleted here while offline stay deleted; the ones deleted elsewhere go */
    profilesList().forEach(([pid]) => { if (!pids.has(pid) && (!C.unsynced.has(docId(pid, 'profile')) || C.base.has(docId(pid, 'profile')))) dropPid(pid); });
    const cut = pid => !(S.all[pid] && S.all[pid].profile) && C.unsynced.has(docId(pid, 'profile'));
    new Set([...docIdsAll(), ...srv.keys()]).forEach(id => { if (!cut(parseDocId(id).pid)) takeDoc(id, srv.get(id) || null); });
    Object.keys(S.all).forEach(pid => { if (!S.all[pid].profile && pid !== S.pid) delete S.all[pid]; });
    C.unsynced.forEach(id => C.dirty.add(id));
  } else docIdsAll().forEach(id => { C.dirty.add(id); C.unsynced.add(id); });
  if (!S.ui.ob) pickActive(true);
}
/* changes from the person's other devices, as they happen */
function startLive() {
  stopLive();
  const uid = C.uid;
  let old = new Set(C.srv.keys());
  try {
    C.off = C.db.collection(colPath()).onSnapshot(snap => {
      if (C.uid !== uid || S.sync.mode !== 'cloud' || S.sync.loading) return;
      let ch = false;
      const take = (id, sv) => {
        const { pid, kind } = parseDocId(id);
        if (!PID_RE.test(pid)) return;
        C.seen.set(id, (C.seen.get(id) || 0) + 1);
        if (sv) C.srv.set(id, sv); else C.srv.delete(id);
        if (!sv && kind === 'profile') { if (hasPid(id)) { dropPid(pid); ch = true; } return; }
        if (takeDoc(id, sv)) ch = true;
      };
      snap.docChanges().forEach(c => take(c.doc.id, c.type === 'removed' ? null : normDoc(c.doc.id, c.doc.data())));
      /* what was deleted elsewhere between the last full read and this first answer */
      if (old && !snap.metadata.fromCache) { const has = new Set(snap.docs.map(d => d.id)); old.forEach(id => { if (!has.has(id) && C.srv.has(id)) take(id, null); }); old = null; }
      if (!ch) return;
      if (!S.ui.ob && !(S.all[S.pid] && S.all[S.pid].profile)) { pickActive(false); setActive(S.pid); }
      saveLocal();
      liveRender();
    }, () => { if (C.uid === uid) C.off = null; });
  } catch (e) { C.off = null; }
}
function stopLive() { if (C.off) { try { C.off(); } catch (e) { hush(e); } } C.off = null; }
/* never redraw under a finger that is dragging, or under the first questions */
let LIVE_T = 0;
function liveRender() {
  if (S.ui.ob || S.sync.mode === 'auth') return;
  const ae = document.activeElement;
  if (document.body.classList.contains('is-dragging') || (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && ae.type !== 'checkbox' && $('#app').contains(ae))) { clearTimeout(LIVE_T); LIVE_T = setTimeout(liveRender, 800); return; }
  softRender();
}
function setStatus() {
  const el = $('#status');
  if (!el) return;
  let cls, html;
  const m = S.sync.mode;
  if (m === 'pending' || S.sync.loading) { cls = 'is-saving'; html = tr("جارٍ التحميل…"); }
  else if (m === 'cloud' && navigator.onLine === false) { cls = 'is-local'; html = tr("بدون إنترنت، محفوظ على الجهاز"); }
  else if (m === 'local') { cls = 'is-local'; html = tr("محفوظ على الجهاز"); }
  else if (C.dirty.size || C.inflight.size) { cls = 'is-saving'; html = tr("جارٍ الحفظ…"); }
  else if (C.failed.size) { cls = 'is-error'; html = ("<button type=\"button\" data-act=\"retry\">" + tr("تعذّر الحفظ، إعادة المحاولة") + "</button>"); }
  else { cls = 'is-cloud'; html = tr("محفوظ في حسابك"); }
  el.className = 'status ' + cls;
  el.innerHTML = '<i aria-hidden="true"></i>' + html;
}
const obStorageNote = () => S.sync.mode === 'cloud' ? tr("يُحفظ البروفايل في حسابك.") : (S.sync.mode === 'local' ? tr("يُحفظ البروفايل على هذا المتصفح.") : '');
