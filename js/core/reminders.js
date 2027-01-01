'use strict';
/* ================= reminders ================= */
const RM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const notifSupported = () => typeof window !== 'undefined' && 'Notification' in window;
function notifOn() { try { return localStorage.getItem('naseej.notify') === '1'; } catch (e) { return false; } }
async function showNote(title, body, tag, more) {
  const opts = { body, tag, icon:'icons/icon-192.png', lang:LANG, dir:IS_EN ? 'ltr' : 'rtl' };
  try {
    if (!DESK && 'serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) { await reg.showNotification(title, { ...opts, ...more }); return true; }
    }
  } catch (e) { hush(e); }
  try { const n = new Notification(title, opts); n.onclick = () => window.focus(); return true; } catch (e) { return false; }
}
/* what the open profile is reminded of, over n days from k: { k, m: minute of that day, late: last minute it is still worth showing, … }
   ahead: also the repeating tasks that are not in the list until their day comes */
function remindsOn(k, n, ahead) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const d = addDays(k, i);
    active().forEach(h => {
      const pm = habitPrayMin(h, d);
      if ((!h.remind && pm == null) || !isOpen(h, d)) return;
      const m = pm != null ? pm : mins(h.remind);
      out.push({ k:d, m, late:m + 120, key:S.pid + ':' + h.id, title:`${h.icon} ${h.name}`, say:`${tr("حان وقت «")}${h.name}»`, body:h.note || tr("حان وقت عادتك. سجّلها في نسيج."), tag:'naseej-' + h.id, done:`${S.pid}~${h.id}~${d}` });
    });
    const T = tasksOf(d), R = ahead && i ? repList().filter(r => r.h && r.rl !== d && repDue(r, d) && !T.some(x => x.rid === r.id)).map(r => ({ id:r.id.slice(-18) + '-' + d, t:r.t, h:r.h })) : [];
    T.concat(R).forEach(x => {
      const m = x.h && !x.d ? mins(x.h) : null;
      if (m != null) out.push({ k:d, m, late:m + 120, key:S.pid + ':' + x.id + '@' + x.h, title:'📝 ' + x.t, say:`${tr("حان وقت «")}${x.t}»`, body:tr("حان وقت مهمتك."), tag:'naseej-' + x.id, done:`${S.pid}~@${x.id}~${d}` });
    });
  }
  /* events: "rm" minutes before the start (all-day events count from 9 am) */
  for (let i = 0; i < n + 7; i++) { const o0 = addDays(k, i); eventsOn(o0).forEach(o => {
    if (o.ev.rm == null || o.occ !== o0) return;
    const st = o.ev.allDay ? 540 : mins(o.ev.start), at = i * 1440 + st - o.ev.rm, d = Math.floor(at / 1440), m = at - d * 1440, left = i - d;
    if (d < 0 || d >= n || left > 7) return;
    /* the day is named as it will be read on the day of the reminder */
    const w = `${left === 0 ? tr("اليوم") : left === 1 ? tr("بكرة") : fmtK(F_DAY, o.occ)} ${evWhen(o.ev)}`;
    out.push({ k:addDays(k, d), m, late:Math.max(m + 30, Math.min(m + 120, left * 1440 + st)), key:S.pid + ':' + o.ev.id + '@' + o.occ + st + '-' + o.ev.rm, title:evIco(o.ev.title) + ' ' + o.ev.title, say:`${o.ev.title}: ${w}`, body:w, tag:'naseej-' + o.ev.id });
  }); }
  return out;
}
function checkReminders() {
  if (!S.profile || !notifActive()) return;
  const now = new Date(), k = todayKey(), nm = now.getHours() * 60 + now.getMinutes();
  let sent = {};
  try { sent = JSON.parse(localStorage.getItem('naseej.notified') || '{}') || {}; } catch (e) { hush(e); }
  if (sent.k !== k || !Array.isArray(sent.ids)) sent = { k, ids:[] };
  let changed = false;
  remindsOn(k, 1).forEach(r => {
    if (nm < r.m || nm > r.late || sent.ids.includes(r.key)) return;
    sent.ids.push(r.key); changed = true;
    showNote(r.title, r.body, r.tag, r.done ? { data:{ done:r.done }, actions:[{ action:'done', title:tr("✓ تم") }] } : null);
    if (document.visibilityState === 'visible') toast('⏰ ' + r.say);
  });
  if (changed) { try { localStorage.setItem('naseej.notified', JSON.stringify(sent)); } catch (e) { hush(e); } }
}
setInterval(checkReminders, 30000);
setTimeout(checkReminders, 4000);
async function enableNotif() {
  if (!notifSupported()) { toast(onIos() && !isApp() ? tr("في الآيفون: أضف نسيج إلى الشاشة الرئيسية وافتحه منها، ثم فعّل التذكيرات.") : tr("المتصفح هنا لا يدعم الإشعارات. ملف التقويم يعمل بدلاً منها.")); return; }
  let p = Notification.permission;
  if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
  if (p !== 'granted') { toast(tr("لم يُسمح بالإشعارات. يمكن السماح بها من إعدادات المتصفح لهذا الموقع.")); render(); return; }
  try { localStorage.setItem('naseej.notify', '1'); } catch (e) { hush(e); }
  render();
  pushBad = false;
  toast(pushReady() && await pushSync() ? tr("التذكيرات مفعّلة، وتوصلك حتى لو نسيج مقفل") : pushCan() && guestOn() ? tr("التذكيرات مفعّلة وأنت فاتح نسيج. ادخل بحساب عشان توصلك وهو مقفل.") : tr("التذكيرات مفعّلة، وتصل ما دام نسيج مفتوحاً"));
  checkReminders();
}
function foldLine(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const parts = []; let cur = '', n = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length, lim = parts.length ? 74 : 75;
    if (n + b > lim) { parts.push(cur); cur = ''; n = 0; }
    cur += ch; n += b;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}
function buildIcs() {
  const list = active().filter(h => h.remind);
  if (!list.length) return null;
  const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const e2 = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Naseej//Habits//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:' + e2(tr("نسيج - ") + S.profile.name)];
  list.forEach(h => {
    let k = todayKey();
    for (let i = 0; i < 7 && !h.days.includes(dowOf(k)); i++) k = addDays(k, 1);
    const rr = h.days.length === 7 ? 'FREQ=DAILY' : 'FREQ=WEEKLY;BYDAY=' + h.days.map(d => BY[d]).join(',');
    L.push('BEGIN:VEVENT', `UID:naseej-${S.pid}-${h.id}@naseej`, 'DTSTAMP:' + stamp, 'DTSTART:' + k.replace(/-/g, '') + 'T' + h.remind.replace(':', '') + '00', 'DURATION:PT15M', 'RRULE:' + rr,
      'SUMMARY:' + e2(h.icon + ' ' + h.name));
    if (h.note) L.push('DESCRIPTION:' + e2(h.note));
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e2(h.name), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.map(foldLine).join('\r\n') + '\r\n';
}
async function saveFile(name, data, type) {
  if (C.dl) { await C.dl.save({ filename:name, data }); return; }
  const url = URL.createObjectURL(new Blob([data], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
async function downloadIcs() {
  const ics = buildIcs();
  if (!ics) { toast(tr("يلزم تحديد وقت تذكير لعادة واحدة على الأقل من «تعديل» في إدارة العادات.")); return; }
  const name = 'naseej-reminders.ics';
  try {
    await saveFile(name, ics, 'text/calendar;charset=utf-8');
    toast(tr("تم تنزيل ملف التذكيرات. افتحه لإضافتها إلى التقويم."));
  } catch (e) {
    if (!(e && e.code === 'declined')) toast(tr("تعذّر تنزيل الملف هنا."));
  }
}
/* ----- a copy of the person's own data, in one file ----- */
async function dataSave() {
  const profiles = {};
  profilesList().forEach(([pid, d]) => { profiles[pid] = { profile:d.profile, habits:d.habits, logs:d.logs, events:d.events || [], inbox:d.inbox || [], goals:d.goals || [] }; });
  try { await saveFile(`naseej-${todayKey()}.json`, JSON.stringify({ app:'naseej', v:2, saved:new Date().toISOString(), profiles }), 'application/json'); toast(tr("نزلت نسخة من بياناتك")); }
  catch (e) { toast(tr("ما قدرت أنزّل الملف. جرّب من متصفح ثاني.")); }
}
/* nothing already here is changed: a profile that differs comes back beside the current one */
async function dataLoad(file) {
  const bad = () => toast(tr("هذا الملف مو نسخة من نسيج."));
  if (file.size > 2e7) return bad();
  let o = null;
  try { o = JSON.parse(await file.text()); } catch (e) { hush(e); }
  if (!o || o.app !== 'naseej' || !o.profiles || typeof o.profiles !== 'object') return bad();
  const all = Object.entries(o.profiles).filter(([pid]) => PID_RE.test(pid)).map(([pid, d]) => [pid, normSlot(d)]).filter(([, d]) => d.profile);
  if (!all.length) return bad();
  const list = all.filter(([pid, d]) => !(S.all[pid] && S.all[pid].profile && same(S.all[pid], d)));
  if (!list.length) { toast(tr("كل اللي في النسخة موجود عندك.")); return; }
  if (profilesList().length + list.length > MAX_PROFILES) { toast(tr("البروفايلات بتتجاوز الحد. احذف بروفايل ما تحتاجه وجرّب مرة ثانية.")); return; }
  const ok = await confirmBox(`${tr("بنسترجع: ")}${list.map(([, d]) => d.profile.name).join(tr("، "))}${tr(". بياناتك الحالية تبقى مثل ما هي.")}`, tr("استرجع"));
  if (!ok) return;
  const ids = [], added = [];
  list.forEach(([pid, d]) => {
    const taken = S.all[pid] && S.all[pid].profile, id = taken ? newPid() : pid;
    if (taken) d.profile.name = `${d.profile.name.slice(0, 32)} (${tr("نسخة")})`;
    S.all[id] = d; added.push(id);
    ids.push(...docIdsOf(id));
  });
  if (!saveLocal()) { added.forEach(id => delete S.all[id]); saveLocal(); toast(tr("مساحة المتصفح ما تكفي لاسترجاع النسخة.")); return; }
  persistIds(ids);
  setActive(added[0]);
  render();
  window.scrollTo(0, 0);
  toast(tr("رجعت بياناتك"));
}
