'use strict';
/* ================= normalisation ================= */
function normAvatar(a) {
  if (a && a.kind === 'image' && typeof a.value === 'string' && a.value.length < 250000 && IMG_RE.test(a.value)) return {kind:'image', value:a.value};
  const v = a && a.kind === 'emoji' && a.value ? String(a.value).slice(0, 8) : AV_ICONS[0];
  return {kind:'emoji', value:v};
}
function normTypes(list) {
  let t = PROFILES.map(x => x.id).filter(id => (list || []).includes(id));
  if (t.length > 1) t = t.filter(id => id !== 'custom');
  return t.length ? t : ['custom'];
}
function toggleType(list, id) {
  let t = [...(list || [])];
  if (id === 'custom') t = t.includes('custom') ? [] : ['custom'];
  else { t = t.filter(x => x !== 'custom'); t = t.includes(id) ? t.filter(x => x !== id) : [...t, id]; }
  return PROFILES.map(x => x.id).filter(x => t.includes(x));
}
function typesLabel(list) {
  const ts = PROFILES.filter(x => (list || []).includes(x.id) && x.id !== 'custom');
  return ts.length ? ts.map(x => x.icon + ' ' + x.name).join(tr("، ")) : tr("🧶 مخصص");
}
/* suggested habits of the chosen types, each habit listed once under the first type that offers it */
function suggestedFor(list) {
  const seen = new Set(), out = [];
  PROFILES.filter(x => (list || []).includes(x.id)).forEach(t => {
    const hs = t.habits.filter(h => !seen.has(h.name));
    hs.forEach(h => seen.add(h.name));
    if (hs.length) out.push({ t, hs });
  });
  return out;
}
function findTpl(name) { for (const x of PROFILES) { const h = x.habits.find(y => y.name === name); if (h) return h; } return null; }
const habitsCountText = n => n === 1 ? tr("عادة واحدة") : n === 2 ? tr("عادتان") : (n % 100 >= 3 && n % 100 <= 10) ? n + tr(" عادات") : n + tr(" عادة");
function normProfile(p) {
  if (!p || typeof p !== 'object') return null;
  return {
    name: String(p.name || '').slice(0, 40),
    avatar: normAvatar(p.avatar),
    types: normTypes(Array.isArray(p.types) ? p.types : (p.type ? [p.type] : [])),
    goal: String(p.goal || '').slice(0, 80),
    weekStart: [0, 1, 6].includes(+p.weekStart) ? +p.weekStart : 0,
    hijri: p.hijri !== false,
    tv: TV_IDS.includes(p.tv) ? p.tv : 'mix',
    hv: HV_IDS.includes(p.hv) ? p.hv : 'sadu',
    gv: GV_IDS.includes(p.gv) ? p.gv : 'ticket',
    cv: CV_IDS.includes(p.cv) ? p.cv : 'std',
    created: KEY_RE.test(p.created) ? p.created : todayKey(),
    createdAt: Number.isFinite(+p.createdAt) && +p.createdAt > 0 ? Math.round(+p.createdAt) : 0,
    ...(p.bz ? { bz:normBz(p.bz) } : {})
  };
}
function normHabit(h) {
  if (!h || typeof h !== 'object' || !h.id || !String(h.name || '').trim()) return null;
  let days = Array.isArray(h.days) ? [...new Set(h.days.map(Number).filter(d => d >= 0 && d <= 6 && Number.isInteger(d)))].sort((a, b) => a - b) : [...ALL];
  if (!days.length) days = [...ALL];
  const wk = parseInt(h.wk, 10);
  if (wk >= 1 && wk <= 6) days = [...ALL];
  return {
    id: String(h.id).replace(/[^\w-]/g, '').slice(0, 40) || newId(),
    name: String(h.name).trim().slice(0, 40),
    icon: String(h.icon || '✨').slice(0, 8),
    color: THREAD_IDS.includes(h.color) ? h.color : 'madder',
    kind: h.kind === 'count' ? 'count' : 'check',
    target: Math.min(999, Math.max(1, parseInt(h.target, 10) || 1)),
    unit: String(h.unit || '').trim().slice(0, 16),
    days,
    time: TIME_NAME[h.time] ? h.time : 'any',
    start: KEY_RE.test(h.start) ? h.start : todayKey(),
    archived: !!h.archived,
    note: String(h.note || '').trim().slice(0, 300),
    remind: /^([01]\d|2[0-3]):[0-5]\d$/.test(h.remind) ? h.remind : '',
    dur: Math.min(600, Math.max(0, parseInt(h.dur, 10) || 0)),
    pray: PRAYERS.some(x => x[0] === h.pray) ? h.pray : '',
    poff: Math.min(180, Math.max(-180, parseInt(h.poff, 10) || 0)),
    ...(wk >= 1 && wk <= 6 ? { wk } : {})
  };
}
function normLogs(L) {
  const out = {};
  if (!L || typeof L !== 'object') return out;
  for (const [mk, days] of Object.entries(L)) {
    if (!/^\d{4}-\d{2}$/.test(mk) || !days || typeof days !== 'object') continue;
    for (const [k, vals] of Object.entries(days)) {
      if (!KEY_RE.test(k) || monthOf(k) !== mk || !vals || typeof vals !== 'object') continue;
      for (const [hid, v] of Object.entries(vals)) {
        if (hid === '_t') {
          const ts = normTasks(v);
          if (ts.length) { const m = out[mk] || (out[mk] = {}); (m[k] || (m[k] = {}))._t = ts; }
          continue;
        }
        if (hid === '_r' || hid === '_n' || hid === '_m') {
          let x = null;
          if (hid === '_r' && REST_IDS.includes(v)) x = v;
          else if (hid === '_m' && [1, 2, 3, 4, 5].includes(+v)) x = +v;
          else if (hid === '_n' && String(v || '').trim()) x = String(v).slice(0, 500);
          if (x != null) { const m = out[mk] || (out[mk] = {}); (m[k] || (m[k] = {}))[hid] = x; }
          continue;
        }
        if (hid.charAt(0) === '_') continue;
        const n = Math.round(+v);
        if (n > 0 && isFinite(n)) {
          const m = out[mk] || (out[mk] = {});
          (m[k] || (m[k] = {}))[hid] = Math.min(9999, n);
        }
      }
    }
  }
  return out;
}
function normSlot(o) {
  return {
    profile: normProfile(o && o.profile),
    habits: Array.isArray(o && o.habits) ? o.habits.map(normHabit).filter(Boolean) : [],
    logs: normLogs(o && o.logs),
    events: normEvents(o && o.events),
    inbox: normTasks(o && o.inbox, 300),
    goals: normGoals(o && o.goals)
  };
}

/* ================= profiles ================= */
function profilesList(all = S.all) {
  return Object.entries(all).filter(([, d]) => d && d.profile)
    .sort((a, b) => (a[1].profile.createdAt || 0) - (b[1].profile.createdAt || 0) || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}
function withPid(pid, fn) { const prev = S.pid; S.pid = pid; try { return fn(); } finally { S.pid = prev; } }
function randPid(taken) { let id; do { id = 'p' + Math.random().toString(36).slice(2, 8).padEnd(6, '0'); } while (taken[id]); return id; }
const newPid = () => randPid(S.all);
function pickActive(fromStorage) {
  const valid = id => !!(id && PID_RE.test(id) && S.all[id] && S.all[id].profile);
  let stored = null;
  try { stored = localStorage.getItem(activeKey()); } catch (e) { hush(e); }
  if (!fromStorage && valid(S.pid)) return;
  if (valid(stored)) { S.pid = stored; return; }
  if (valid(S.pid)) return;
  const list = profilesList();
  S.pid = list.length ? list[0][0] : 'main';
}
function setActive(pid) {
  S.pid = pid;
  try { localStorage.setItem(activeKey(), pid); } catch (e) { hush(e); }
  Object.assign(S.ui, { tab:'home', manage:false, day:todayKey(), follow:true, month:monthOf(todayKey()), stat:'all', bandPrev:null, bandIntro:false, archOpen:false });
}
function nextAvatar() {
  const used = new Set(profilesList().map(([, d]) => d.profile.avatar && d.profile.avatar.value));
  return AV_ICONS.find(e => !used.has(e)) || AV_ICONS[0];
}

/* ================= habit logic ================= */
const active = () => S.habits.filter(h => !h.archived);
const targetOf = h => h.kind === 'count' ? Math.max(1, +h.target || 1) : 1;
function getVal(k, hid) { const m = S.logs[monthOf(k)]; const d = m && m[k]; return (d && +d[hid]) || 0; }
function setVal(k, hid, v) {
  const mk = monthOf(k);
  const m = S.logs[mk] || (S.logs[mk] = {});
  const d = m[k] || (m[k] = {});
  if (v > 0) d[hid] = v; else delete d[hid];
  if (!Object.keys(d).length) delete m[k];
  if (!Object.keys(m).length) delete S.logs[mk];
  persist(['log-' + mk]);
}
/* A habit with "wk" is done that many times a week, on any days. One of its days counts only when it was done, or when the days left
   are just enough for the times left. So spare days never lower the rate, and a week that falls short loses exactly what it lacks. */
const isWk = h => h.wk > 0;
const WKD = new Map();
function wkDays(k) {
  const ws = curWeekStart(), id = ws + k;
  if (!WKD.has(id)) { const a = addDays(k, -((dowOf(k) - ws + 7) % 7)); WKD.set(id, Array.from({ length:7 }, (_, i) => addDays(a, i))); }
  return WKD.get(id);
}
/* the week of k: open = days it can be done on, done = days it was done, need = times asked for (fewer in a first part-week) */
function wkInfo(h, k) {
  const D = wkDays(k), from = D.filter(d => d >= h.start), done = from.filter(d => isDone(h, d)), open = from.filter(d => !restOf(d) || isDone(h, d));
  return { D, done, open, need:Math.min(open.length, from.length < 7 ? Math.max(1, Math.round(h.wk * from.length / 7)) : h.wk) };
}
function wkDue(h, k) {
  if (isDone(h, k)) return true;
  const w = wkInfo(h, k), left = w.need - w.done.filter(d => d < k).length;
  return left > 0 && left >= w.open.filter(d => d >= k).length;
}
const canDo = (h, k) => k >= h.start && (isWk(h) || h.days.includes(dowOf(k))) && !restOf(k);
const isSched = (h, k) => canDo(h, k) && (!isWk(h) || wkDue(h, k));
/* still waiting to be done on day k */
const isOpen = (h, k) => { if (!canDo(h, k) || isDone(h, k)) return false; if (!isWk(h)) return true; const w = wkInfo(h, k); return w.done.length < w.need; };
/* per-day extras stored next to the day's habit values: _r rest/excuse day, _m mood 1-5, _n short note */
const REST = [['rest',tr("يوم راحة"),'🌴'], ['sick',tr("مرض"),'🤒'], ['travel',tr("سفر"),'✈️'], ['busy',tr("ظرف طارئ"),'⏳']];
const REST_IDS = REST.map(x => x[0]);
const REST_OF = Object.fromEntries(REST.map(x => [x[0], x]));
const dayRec = k => { const m = S.logs[monthOf(k)]; return (m && m[k]) || null; };
const restOf = k => { const d = dayRec(k); return d && d._r ? d._r : ''; };
function setDayMeta(k, key, v) {
  const mk = monthOf(k);
  const m = S.logs[mk] || (S.logs[mk] = {});
  const d = m[k] || (m[k] = {});
  if (v) d[key] = v; else delete d[key];
  if (!Object.keys(d).length) delete m[k];
  if (!Object.keys(m).length) delete S.logs[mk];
  persist(['log-' + mk]);
}
const fracOf = (h, k) => Math.min(1, getVal(k, h.id) / targetOf(h));
const isDone = (h, k) => getVal(k, h.id) >= targetOf(h);
function dayStats(k, list, withTasks) {
  const sched = (list || active()).filter(h => isSched(h, k));
  let done = 0, sum = 0;
  sched.forEach(h => { const f = fracOf(h, k); sum += f; if (f >= 1) done++; });
  let tn = 0, td = 0;
  if (withTasks !== false) { const ts = tasksOf(k); tn = ts.length; td = ts.filter(x => x.d).length; }
  const n = sched.length + tn;
  return { n, done: done + td, ratio: n ? (sum + td) / n : 0, sched, tn, td };
}
/* one-day tasks live inside the day's log entry under "_t", so they sync with the rest of the day */
function tasksOf(k) { const m = S.logs[monthOf(k)]; const d = m && m[k]; return d && Array.isArray(d._t) ? d._t : []; }
function setTasks(k, arr) {
  const mk = monthOf(k);
  const m = S.logs[mk] || (S.logs[mk] = {});
  const d = m[k] || (m[k] = {});
  if (arr.length) d._t = arr; else delete d._t;
  if (!Object.keys(d).length) delete m[k];
  if (!Object.keys(m).length) delete S.logs[mk];
  persist(['log-' + mk]);
}
function normTasks(v, max) {
  if (!Array.isArray(v)) return [];
  const seen = new Set();
  return v.filter(x => x && typeof x === 'object' && String(x.t || '').trim()).slice(0, max || 100).map(x => {
    let id = String(x.id || '').replace(/[^\w-]/g, '').slice(0, 30);
    while (!id || seen.has(id)) id = 't_' + Math.random().toString(36).slice(2, 9);
    seen.add(id);
    const o = { id, t: String(x.t).trim().slice(0, 120), d: x.d ? 1 : 0 };
    const g = String(x.g || '').replace(/[^\w-]/g, '').slice(0, 30);
    if (g) o.g = g;
    if (x.i) o.i = 1;
    if (x.u === 1 || x.u === 2) o.u = x.u;
    if (RM_RE.test(x.h)) o.h = x.h;
    if (['l', 'm', 's'].includes(x.z)) o.z = x.z;
    if (x.w) o.w = 1;
    if (Array.isArray(x.s) && x.s.length) {
      const ss = new Set();
      o.s = x.s.filter(y => y && String(y.t || '').trim()).slice(0, 30).map(y => {
        let sid = String(y.id || '').replace(/[^\w-]/g, '').slice(0, 30);
        while (!sid || ss.has(sid)) sid = 's_' + Math.random().toString(36).slice(2, 9);
        ss.add(sid);
        return { id:sid, t:String(y.t).trim().slice(0, 120), d:y.d ? 1 : 0 };
      });
      if (!o.s.length) delete o.s;
    }
    if (TREP_IDS.includes(x.r) && KEY_RE.test(x.rs)) { o.r = x.r; o.rs = x.rs; if (KEY_RE.test(x.rl)) o.rl = x.rl; }
    const rid = String(x.rid || '').replace(/[^\w-]/g, '').slice(0, 30);
    if (rid) o.rid = rid;
    return o;
  });
}
function hasAnyTasks() { for (const m of Object.values(S.logs)) for (const d of Object.values(m)) if (d && Array.isArray(d._t) && d._t.length) return true; return false; }
function firstTaskDay() { let f = null; for (const m of Object.values(S.logs)) for (const [k, d] of Object.entries(m)) if (d && Array.isArray(d._t) && d._t.length && (!f || k < f)) f = k; return f; }
/* weeks in a row; the current week counts once it is complete, and never breaks the row before it ends */
function wkStreak(h, best) {
  const now = wkDays(todayKey())[0];
  let run = 0, top = 0;
  for (let a = wkDays(h.start)[0], g = 0; a <= now && g++ < 600; a = addDays(a, 7)) {
    const w = wkInfo(h, a);
    if (!w.need) continue;
    if (w.done.length >= w.need) { if (++run > top) top = run; } else if (a !== now) run = 0;
  }
  return best ? top : run;
}
const streakTxt = (h, n) => isWk(h) ? weeksAr(n) : daysAr(n);
/* for comparing habits with each other */
const streakLen = (h, n) => isWk(h) ? n * 7 : n;
function streakOf(h) {
  if (isWk(h)) return wkStreak(h);
  let k = todayKey();
  if (isSched(h, k) && !isDone(h, k)) k = addDays(k, -1);
  let n = 0, guard = 0;
  while (k >= h.start && guard++ < 4000) {
    if (isSched(h, k)) { if (isDone(h, k)) n++; else break; }
    k = addDays(k, -1);
  }
  return n;
}
function bestStreakOf(h) {
  if (isWk(h)) return wkStreak(h, true);
  const t = todayKey();
  let k = h.start, run = 0, best = 0, guard = 0;
  while (k <= t && guard++ < 4000) {
    if (isSched(h, k)) {
      if (isDone(h, k)) { run++; if (run > best) best = run; }
      else if (k !== t) run = 0;
    }
    k = addDays(k, 1);
  }
  return best;
}
function rangeRate(list, from, to, withTasks) {
  let n = 0, sum = 0, k = from, guard = 0;
  while (k <= to && guard++ < 400) {
    list.forEach(h => { if (isSched(h, k)) { n++; sum += fracOf(h, k); } });
    if (withTasks) { const ts = tasksOf(k); n += ts.length; sum += ts.filter(x => x.d).length; }
    k = addDays(k, 1);
  }
  return n ? sum / n : null;
}
function habitFromTpl(t) {
  return normHabit({ id:newId(), name:t.name, icon:t.icon, color:t.color, kind:t.kind || 'check', target:t.target || 1,
    unit:t.unit || '', days:t.days || ALL, time:t.time || 'any', start:todayKey(), archived:false });
}
function pickColor() {
  const used = {};
  active().forEach(h => { used[h.color] = (used[h.color] || 0) + 1; });
  return THREAD_IDS.reduce((b, c) => (used[c] || 0) < (used[b] || 0) ? c : b, THREAD_IDS[0]);
}
