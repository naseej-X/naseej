'use strict';
/* ================= calendar ================= */
const REPS = [['none',tr("لا يتكرر")], ['daily',tr("يومياً")], ['weekdays',tr("أيام العمل (الأحد إلى الخميس)")], ['weekly',tr("أسبوعياً")], ['monthly',tr("شهرياً")], ['yearly',tr("سنوياً")]];
const REP_NAME = Object.fromEntries(REPS);
const CAL_VIEWS = [['day',tr("يوم")], ['week',tr("أسبوع")], ['month',tr("شهر")], ['agenda',tr("جدول")]];
const TM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const HOUR_H = 48;
const F_MON = mkFmt([LOC + '-u-ca-gregory-nu-latn', LOC], { month:'long' });
const mins = hm => { const a = String(hm).split(':'); return (+a[0]) * 60 + (+a[1] || 0); };
const hm = m => { m = Math.max(0, Math.min(1439, Math.round(m))); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const addMins = (t, n) => hm(mins(t) + n);
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
function fmtTime(t) { const h = Math.floor(mins(t) / 60), m = mins(t) % 60; return (h % 12 || 12) + (m ? ':' + pad(m) : '') + ' ' + (h < 12 ? tr("ص") : tr("م")); }
function normEvent(e) {
  if (!e || typeof e !== 'object' || !String(e.title || '').trim() || !KEY_RE.test(e.date)) return null;
  const allDay = !!e.allDay;
  const start = TM_RE.test(e.start) ? e.start : '09:00';
  let end = TM_RE.test(e.end) ? e.end : '';
  if (!end || end <= start) end = addMins(start, 60);
  let endDate = allDay && KEY_RE.test(e.endDate) && e.endDate >= e.date ? e.endDate : e.date;
  if (daysBetween(e.date, endDate) > 60) endDate = addDays(e.date, 60);
  return { id: String(e.id || '').replace(/[^\w-]/g, '').slice(0, 30) || 'e_' + Math.random().toString(36).slice(2, 10),
    title: String(e.title).trim().slice(0, 80), date: e.date, endDate, allDay, start, end,
    rep: REP_NAME[e.rep] ? e.rep : 'none', color: THREAD_IDS.includes(e.color) ? e.color : 'indigo',
    place: String(e.place || '').trim().slice(0, 80), note: String(e.note || '').trim().slice(0, 500),
    ex: Array.isArray(e.ex) ? e.ex.filter(x => KEY_RE.test(x)).slice(-200) : [],
    ...(e.rm != null && e.rm !== '' && +e.rm >= 0 ? { rm:Math.min(10080, Math.round(+e.rm)) } : {}) };
}
function normEvents(v) { const seen = new Set(); return (Array.isArray(v) ? v : []).map(normEvent).filter(x => x && !seen.has(x.id) && seen.add(x.id)).slice(0, 500); }
const evList = () => (S.all[S.pid] && S.all[S.pid].events) || [];
function setEvents(list) { slot().events = list; persist(['events']); }
function matchRule(ev, s) {
  if (s < ev.date) return false;
  switch (ev.rep) {
    case 'daily': return true;
    case 'weekdays': return dowOf(s) <= 4;
    case 'weekly': return dowOf(s) === dowOf(ev.date);
    case 'monthly': return s.slice(8) === ev.date.slice(8);
    case 'yearly': return s.slice(5) === ev.date.slice(5);
    default: return s === ev.date;
  }
}
function eventsOn(k) {
  const out = [];
  evList().forEach(ev => {
    const L = ev.allDay ? daysBetween(ev.date, ev.endDate) : 0;
    for (let off = 0; off <= L; off++) {
      const s = addDays(k, -off);
      if (matchRule(ev, s) && !ev.ex.includes(s)) { out.push({ ev, occ:s }); break; }
    }
  });
  return out.sort((a, b) => (b.ev.allDay - a.ev.allDay) || (a.ev.start < b.ev.start ? -1 : a.ev.start > b.ev.start ? 1 : 0) || a.ev.title.localeCompare(b.ev.title));
}
function evWhen(ev) {
  if (ev.allDay) return ev.endDate > ev.date ? tr("طوال اليوم حتى ") + fmtK(F_DATE, ev.endDate) : tr("طوال اليوم");
  return fmtTime(ev.start) + ' – ' + fmtTime(ev.end);
}
function calState() {
  if (!S.ui.cal) {
    let v = 'month';
    try { const x = localStorage.getItem('naseej.calview'); if (CAL_VIEWS.some(c => c[0] === x)) v = x; } catch (e) { hush(e); }
    S.ui.cal = { view:v, k:todayKey() };
  }
  return S.ui.cal;
}
function setCalView(v) { const c = calState(); c.view = v; S.ui.wgTop = null; try { localStorage.setItem('naseej.calview', v); } catch (e) { hush(e); } }
function weekOf(k) { const ws = S.profile.weekStart || 0; const st = addDays(k, -((dowOf(k) - ws + 7) % 7)); return Array.from({ length:7 }, (_, i) => addDays(st, i)); }
function calNav(dir) {
  const c = calState();
  if (c.view === 'day') c.k = addDays(c.k, dir);
  else if (c.view === 'week') c.k = addDays(c.k, 7 * dir);
  else if (c.view === 'month') c.k = addMonths(monthOf(c.k), dir) + '-01';
  else c.k = addDays(c.k, 14 * dir);
}
function evChip(o, cls) {
  const ev = o.ev;
  return `<button type="button" class="chip ${ev.allDay ? 'ev-all' : 'ev-t'} c-${ev.color}${cls || ''}" data-act="ev-edit" data-id="${ev.id}" data-occ="${o.occ}" aria-label="${esc(ev.title + tr("، ") + evWhen(ev))}">${esc(ev.title)}</button>`;
}
function tkChip(x, k, btn) {
  if (!btn) return `<span class="chip tk${x.d ? ' is-done' : ''}">${x.d ? '☑' : '☐'} ${esc(x.t)}</span>`;
  return `<button type="button" class="chip tk${x.d ? ' is-done' : ''}" data-act="task-toggle" data-id="${x.id}" data-k="${k}" aria-pressed="${!!x.d}" aria-label="${esc(tr("إنجاز مهمة: ") + x.t)}">${x.d ? '☑' : '☐'} ${esc(x.t)}</button>`;
}
const notifActive = () => notifSupported() && notifOn() && Notification.permission === 'granted';
/* reminders, Hijri dates, week start and prayer times, all used by the calendar */
function calTools(c) {
  const p = S.profile, sw = (act, on, ic, n) => `<button type="button" class="ctl" role="switch" data-act="${act}" data-fk="${act}" aria-checked="${on}">${ic}<span>${n}</span><i aria-hidden="true"></i></button>`;
  const strip = prayStrip(c.k);
  return `<div class="cal-tools">${sw('notif-toggle', notifActive(), SV.bell, tr("التذكيرات"))}${sw('hijri', p.hijri, '', tr("التاريخ الهجري"))}<label class="ctl"><span>${tr("بداية الأسبوع")}</span><select id="cal-ws" data-fk="cal-ws">${[6, 0, 1].map(w => `<option value="${w}"${p.weekStart === w ? ' selected' : ''}>${DAY_NAMES[w]}</option>`).join('')}</select></label><button type="button" class="ctl" data-act="ics" data-fk="ics" title="${tr("تنزيل ملف التذكيرات")}" aria-label="${tr("تنزيل ملف التذكيرات")}">${SV.download}</button><button type="button" class="ctl" data-act="sheet" data-v="pray" data-fk="pray-set" aria-haspopup="dialog"${strip ? ` title="${tr("إعدادات مواقيت الصلاة")}" aria-label="${tr("إعدادات مواقيت الصلاة")}">🕌${SV.gear}` : `>${tr("🕌 فعّل مواقيت الصلاة")}`}</button></div>
    ${strip ? `${c.k === todayKey() ? '' : `<p class="cal-pd">${tr("مواقيت ")}${esc(fmtK(F_DAY, c.k))}</p>`}<div class="cal-pray">${strip}</div>` : ''}`;
}
/* the Hijri date, or the months a longer view covers */
function calHijri(c) {
  if (!S.profile.hijri || !F_HIJRI || !F_HIJRI_M || c.view === 'agenda') return '';
  if (c.view === 'day') return fmtK(F_HIJRI, c.k);
  const w = c.view === 'week' ? weekOf(c.k) : [monthOf(c.k) + '-01', monthOf(c.k) + '-' + pad(daysIn(monthOf(c.k)))];
  const a = fmtK(F_HIJRI_M, w[0]), b = fmtK(F_HIJRI_M, w[w.length - 1]);
  return a === b ? a : a + ' – ' + b;
}
function viewCalendar() {
  const cv = cvCur();
  if (cv !== 'std') return viewCalShape(cv);
  const c = calState(), t = todayKey();
  let title;
  if (c.view === 'month') title = fmtMonth(monthOf(c.k));
  else if (c.view === 'week') { const w = weekOf(c.k); title = monthOf(w[0]) === monthOf(w[6]) ? fmtMonth(monthOf(w[0])) : fmtK(F_MON, w[0]) + ' – ' + fmtMonth(monthOf(w[6])); }
  else if (c.view === 'day') title = fmtK(F_DAY, c.k);
  else title = tr("الجدول");
  let body;
  if (c.view === 'month') body = calMonth(c, t);
  else if (c.view === 'agenda') body = calAgenda(c, t);
  else body = calGrid(c.view === 'day' ? [c.k] : weekOf(c.k), t);
  return `<section class="pane">
    <div class="cal-top"><button type="button" class="btn btn-ghost btn-sm" data-act="cal-today" data-fk="cal-today">${tr("اليوم")}</button>
      <button type="button" class="ibtn" data-act="cal-nav" data-v="-1" data-fk="cal-prev" aria-label="${tr("السابق")}">${SV.prev}</button>
      <button type="button" class="ibtn" data-act="cal-nav" data-v="1" data-fk="cal-next" aria-label="${tr("التالي")}">${SV.next}</button>
      <h1 class="cal-title">${esc(title)}</h1></div>
    ${calHijri(c) ? `<p class="cal-hij">${esc(calHijri(c))}</p>` : ''}
    <div class="seg seg--sm cal-views" role="group" aria-label="${tr("طريقة العرض")}">${CAL_VIEWS.map(([v, n]) => `<button type="button" data-act="cal-view" data-v="${v}" data-fk="calv-${v}" aria-pressed="${c.view === v}">${n}</button>`).join('')}</div>
    ${calTools(c)}
    ${body}
  </section><button type="button" class="fab" data-act="ev-new" data-fk="ev-new">${SV.plus}${tr("موعد")}</button>`;
}
function calMonth(c, t) {
  const mk = monthOf(c.k), first = mk + '-01', ws = S.profile.weekStart || 0;
  const lead = (dowOf(first) - ws + 7) % 7, rows = Math.ceil((lead + daysIn(mk)) / 7);
  const start = addDays(first, -lead);
  let h = orderDays(ws).map(d => `<div class="mh" aria-hidden="true">${DAY_INIT[d]}</div>`).join('');
  for (let i = 0; i < rows * 7; i++) {
    const k = addDays(start, i), evs = eventsOn(k), ts = tasksOf(k);
    const items = dueOn(k).map(dueChip).concat(evs.map(o => evChip(o)), ts.map(x => tkChip(x, k)));
    const shown = items.slice(0, 3), more = items.length - shown.length;
    h += `<div class="mc${monthOf(k) !== mk ? ' is-out' : ''}${k === t ? ' is-today' : ''}" data-act="cal-open" data-k="${k}">
      <button type="button" class="mc-n" data-act="cal-open" data-k="${k}" data-fk="mc-${k}" aria-label="${esc(fmtK(F_DAY, k) + (items.length ? tr("، ") + items.length + tr(" عناصر") : ''))}">${parseKey(k).getDate()}</button>${S.profile.hijri && F_HIJRI_D ? `<span class="mc-h">${esc(fmtK(F_HIJRI_D, k))}</span>` : ''}
      ${shown.join('')}${more > 0 ? `<button type="button" class="mc-more" data-act="cal-open" data-k="${k}">+${more}${tr(" المزيد")}</button>` : ''}</div>`;
  }
  return `<div class="mgrid">${h}</div>`;
}
function layoutDay(k) {
  const evs = eventsOn(k).filter(o => !o.ev.allDay).map(o => ({ o, s:mins(o.ev.start), e:Math.max(mins(o.ev.end), mins(o.ev.start) + 20) })).sort((a, b) => a.s - b.s || b.e - a.e);
  let cluster = [], cols = [], end = -1;
  const flush = () => { cluster.forEach(x => { x.n = cols.length; }); cluster = []; cols = []; end = -1; };
  evs.forEach(x => {
    if (cluster.length && x.s >= end) flush();
    let ci = cols.findIndex(e => e <= x.s);
    if (ci < 0) { ci = cols.length; cols.push(x.e); } else cols[ci] = x.e;
    x.c = ci; cluster.push(x); end = Math.max(end, x.e);
  });
  flush();
  return evs;
}
function calGrid(days, t) {
  const n = days.length, now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
  const head = `<div class="wg-row wg-head" style="--n:${n}"><div></div>${days.map(d => `<button type="button" class="wg-day${d === t ? ' is-today' : ''}" data-act="cal-goday" data-k="${d}" data-fk="wgd-${d}" aria-label="${esc(fmtK(F_DAY, d))}">${DAY_SHORT[dowOf(d)]}<b>${parseKey(d).getDate()}</b></button>`).join('')}</div>`;
  const allRow = `<div class="wg-row wg-all" style="--n:${n}"><div class="wg-lbl">${tr("طوال اليوم")}</div>${days.map(d => `<div class="wg-allcell">${dueOn(d).map(dueChip).join('')}${eventsOn(d).filter(o => o.ev.allDay).map(o => evChip(o)).join('')}${tasksOf(d).map(x => tkChip(x, d, true)).join('')}</div>`).join('')}</div>`;
  const hours = Array.from({ length:23 }, (_, i) => `<span style="top:${(i + 1) * HOUR_H}px">${fmtTime(pad(i + 1) + ':00')}</span>`).join('');
  const cols = days.map(d => {
    const evs = layoutDay(d).map(x => {
      const top = x.s / 60 * HOUR_H, ht = Math.max(20, (x.e - x.s) / 60 * HOUR_H - 2);
      return `<button type="button" class="wev c-${x.o.ev.color}" data-act="ev-edit" data-id="${x.o.ev.id}" data-occ="${x.o.occ}" style="top:${r2(top)}px;height:${r2(ht)}px;inset-inline-start:calc(${r2(x.c / x.n * 100)}% + 1px);width:calc(${r2(100 / x.n)}% - 3px)" aria-label="${esc(x.o.ev.title + tr("، ") + evWhen(x.o.ev))}"><b>${esc(x.o.ev.title)}</b>${ht > 30 ? `<span>${esc(fmtTime(x.o.ev.start))}${x.o.ev.place ? tr("، ") + esc(x.o.ev.place) : ''}</span>` : ''}</button>`;
    }).join('');
    return `<div class="wg-col" data-act="ev-slot" data-k="${d}" style="height:${24 * HOUR_H}px">${evs}${d === t ? `<div class="now" style="top:${r2(nowM / 60 * HOUR_H)}px"></div>` : ''}</div>`;
  }).join('');
  return `<div class="wg">${head}${allRow}<div class="wg-scroll" id="wg-scroll"><div class="wg-row wg-body" style="--n:${n}"><div class="wg-hours" aria-hidden="true">${hours}</div>${cols}</div></div></div>`;
}
function calAgenda(c, t) {
  let h = '';
  for (let i = 0; i < 60; i++) {
    const k = addDays(c.k, i), evs = eventsOn(k), ts = tasksOf(k), gs = dueOn(k);
    if (!evs.length && !ts.length && !gs.length) continue;
    const d = parseKey(k);
    h += `<div class="ag-day${k === t ? ' is-today' : ''}"><div class="ag-date">${DAY_SHORT[d.getDay()]}<b>${d.getDate()}</b>${esc(fmtK(F_MON, k))}</div><div class="ag-items">
      ${gs.map(dueChip).join('')}${evs.map(o => `<button type="button" class="ag-ev c-${o.ev.color}" data-act="ev-edit" data-id="${o.ev.id}" data-occ="${o.occ}"><b>${esc(o.ev.title)}</b><span>${esc(evWhen(o.ev))}${o.ev.place ? tr("، ") + esc(o.ev.place) : ''}</span></button>`).join('')}
      ${ts.length ? `<ul class="tlist">${ts.map(x => tqRow({ ...x, k })).join('')}</ul>` : ''}</div></div>`;
  }
  return h ? `<div style="margin-top:8px">${h}</div>` : `<div class="empty"><p>${tr("لا مواعيد أو مهام في الشهرين القادمين.")}</p><button type="button" class="btn btn-primary" data-act="ev-new">${SV.plus}${tr("موعد جديد")}</button></div>`;
}
setInterval(() => {
  const el = document.querySelector('.now');
  if (el) { const n = new Date(); el.style.top = r2((n.getHours() * 60 + n.getMinutes()) / 60 * HOUR_H) + 'px'; }
}, 60000);

/* ----- event dialog ----- */
let ED = null;
function openEvent(id, occ, preset) {
  const ev = id ? evList().find(x => x.id === id) : null;
  if (id && !ev) return;
  let h;
  if (ev) h = clone(ev);
  else {
    const p = preset || {}, k = p.k || todayKey();
    let st = p.start;
    if (!st) st = k === todayKey() ? hm(Math.min(23, new Date().getHours() + 1) * 60) : '09:00';
    h = { id:null, title:p.title || '', date:k, endDate:k, allDay:!!p.allDay, start:st, end:addMins(st, 60), rep:'none', color:'indigo', place:'', note:'', ex:[] };
  }
  ED = { mode: ev ? 'edit' : 'add', occ: occ || null, orig: ev ? clone(ev) : null, h };
  const d = $('#dlg-event');
  renderED();
  if (!d.open) d.showModal();
  const ti = $('#ev-title');
  if (ti && !ev) ti.focus(); else { const cb = d.querySelector('[data-act="ev-close"]'); if (cb) cb.focus(); }
}
function closeEvent() { const d = $('#dlg-event'); if (d.open) d.close(); ED = null; }
function renderED(src) {
  const d = $('#dlg-event'), b = d.querySelector('.sheet-body'), st = b ? b.scrollTop : 0;
  const fk = src && src.dataset ? src.dataset.fk : null;
  d.innerHTML = eventDialogHtml();
  const nb = d.querySelector('.sheet-body');
  if (nb) nb.scrollTop = st;
  if (fk) { const el = d.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (el) { try { el.focus({ preventScroll:true }); } catch (e) { hush(e); } } }
}
function eventDialogHtml() {
  const h = ED.h, add = ED.mode === 'add';
  return `<div class="sheet">
    <header class="sheet-head"><h2 id="ed-title">${add ? tr("موعد جديد") : tr("تعديل الموعد")}</h2><button type="button" class="ibtn" data-act="ev-close" aria-label="${tr("إغلاق")}">${SV.close}</button></header>
    <div class="sheet-body">
      <label class="field"><span class="lbl">${tr("العنوان")}</span><input class="inp" id="ev-title" data-fk="ev-title" type="text" maxlength="80" autocomplete="off" placeholder="${tr("مثال: محاضرة الفيزياء")}" value="${esc(h.title)}"></label>
      <label class="switch"><input type="checkbox" id="ev-allday" data-fk="ev-allday"${h.allDay ? ' checked' : ''}><span>${tr("طوال اليوم")}</span></label>
      ${h.allDay
        ? `<div class="row2"><label class="field"><span class="lbl">${tr("من")}</span><input class="inp" type="date" id="ev-date" data-fk="ev-date" value="${h.date}"></label><label class="field"><span class="lbl">${tr("إلى")}</span><input class="inp" type="date" id="ev-end-date" data-fk="ev-end-date" value="${h.endDate}"></label></div>`
        : `<label class="field"><span class="lbl">${tr("التاريخ")}</span><input class="inp" type="date" id="ev-date" data-fk="ev-date" value="${h.date}"></label><div class="row2"><label class="field"><span class="lbl">${tr("من الساعة")}</span><input class="inp" type="time" id="ev-start" data-fk="ev-start" value="${h.start}"></label><label class="field"><span class="lbl">${tr("إلى الساعة")}</span><input class="inp" type="time" id="ev-end" data-fk="ev-end" value="${h.end}"></label></div>`}
      <label class="field"><span class="lbl">${tr("التكرار")}</span><select class="inp" id="ev-rep" data-fk="ev-rep">${REPS.map(([v, n]) => `<option value="${v}"${h.rep === v ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">${tr("التذكير")}</span><select class="inp" id="ev-rm" data-fk="ev-rm">${[['', tr("بلا تذكير")], [0, tr("وقت الموعد")], [10, tr("قبلها بعشر دقائق")], [30, tr("قبلها بنصف ساعة")], [60, tr("قبلها بساعة")], [1440, tr("قبلها بيوم")]].concat(h.rm != null && ![0, 10, 30, 60, 1440].includes(h.rm) ? [[h.rm, asRmTxt(h.rm)]] : []).map(([v, n]) => `<option value="${v}"${String(h.rm == null ? '' : h.rm) === String(v) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>${h.rm != null && !notifActive() ? `<p class="note" style="margin-top:6px">${tr("فعّل التذكيرات من التقويم ليصلك التنبيه، ويصل ما دام نسيج مفتوحاً.")}</p>` : ''}
      ${!add && ED.orig.rep !== 'none' ? ("<p class=\"note\" style=\"margin-top:6px\">" + tr("التعديل يشمل كل مرات تكرار هذا الموعد.") + "</p>") : ''}
      <fieldset class="field"><legend class="lbl">${tr("اللون")}</legend><div class="swatches">${THREADS.map(([id, nm]) => `<button type="button" class="sw c-${id}" data-act="ev-color" data-v="${id}" data-fk="evc-${id}" aria-pressed="${id === h.color}" aria-label="${nm}" title="${nm}"></button>`).join('')}</div></fieldset>
      <label class="field"><span class="lbl">${tr("المكان (اختياري)")}</span><input class="inp" id="ev-place" data-fk="ev-place" type="text" maxlength="80" autocomplete="off" value="${esc(h.place)}"></label>
      <label class="field"><span class="lbl">${tr("الوصف (اختياري)")}</span><textarea class="inp" id="ev-note" data-fk="ev-note" rows="3" maxlength="500">${esc(h.note)}</textarea></label>
      <p class="err" id="ev-err" role="alert"></p>
    </div>
    <footer class="sheet-foot">${add ? '' : ("<button type=\"button\" class=\"btn btn-danger\" data-act=\"ev-delete\">" + tr("حذف") + "</button>")}<button type="button" class="btn btn-primary" data-act="ev-save">${tr("حفظ الموعد")}</button></footer>
  </div>`;
}
function saveEvent() {
  if (!ED) return;
  const h = ED.h, err = $('#ev-err'), fail = (m, f) => { err.textContent = m; const i = f && $(f); if (i) i.focus(); };
  if (!String(h.title || '').trim()) return fail(tr("العنوان مطلوب."), '#ev-title');
  if (!KEY_RE.test(h.date)) return fail(tr("التاريخ مطلوب."), '#ev-date');
  if (h.allDay) {
    if (!KEY_RE.test(h.endDate) || h.endDate < h.date) h.endDate = h.date;
    if (daysBetween(h.date, h.endDate) > 60) return fail(tr("أطول مدة للموعد 60 يوماً."), '#ev-end-date');
  } else {
    if (!TM_RE.test(h.start) || !TM_RE.test(h.end)) return fail(tr("الوقت غير مكتمل."), '#ev-start');
    if (h.end <= h.start) return fail(tr("وقت النهاية يلزم أن يكون بعد وقت البداية."), '#ev-end');
    h.endDate = h.date;
  }
  const list = evList().slice();
  if (ED.mode === 'add' && list.length >= 500) return fail(tr("وصل عدد المواعيد إلى الحد الأعلى (500)."));
  const n = normEvent({ ...h, id: h.id || 'e_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3) });
  if (!n) return fail(tr("تعذّر حفظ الموعد."));
  const i = list.findIndex(x => x.id === n.id);
  if (i >= 0) list[i] = n; else list.push(n);
  setEvents(list);
  closeEvent();
  render();
  toast(tr("تم حفظ الموعد"));
}
function choiceBox(msg, opts, cls) {
  return new Promise(res => {
    const d = $('#dlg-confirm');
    d.innerHTML = `<div class="sheet"><p class="cf-msg">${esc(msg)}</p><div class="sheet-foot"><button type="button" class="btn btn-ghost" data-cf="">${tr("إلغاء")}</button>${opts.map(([v, l]) => `<button type="button" class="btn ${cls || 'btn-danger'}" data-cf="${v}">${esc(l)}</button>`).join('')}</div></div>`;
    let settled = false;
    const done = v => { if (settled) return; settled = true; if (d.open) d.close(); res(v); };
    d.onclick = e => { const b = e.target.closest('[data-cf]'); if (b) done(b.dataset.cf || null); else if (e.target === d) done(null); };
    d.oncancel = e => { e.preventDefault(); done(null); };
    d.showModal();
    const c = d.querySelector('[data-cf=""]');
    if (c) c.focus();
  });
}
async function deleteEvent() {
  if (!ED || !ED.orig) return;
  const ev = evList().find(x => x.id === ED.orig.id);
  if (!ev) return;
  if (ev.rep !== 'none' && ED.occ) {
    const c = await choiceBox(`${tr("حذف «")}${ev.title}${tr("»؟")}`, [['one', tr("هذا الموعد فقط")], ['all', tr("كل المواعيد")]]);
    if (!c) return;
    if (c === 'one') {
      setEvents(evList().map(x => x.id === ev.id ? { ...x, ex:[...x.ex, ED.occ] } : x));
      closeEvent(); render(); toast(tr("حُذف هذا الموعد")); return;
    }
  } else if (!(await confirmBox(`${tr("حذف «")}${ev.title}${tr("»؟")}`, tr("حذف")))) return;
  setEvents(evList().filter(x => x.id !== ev.id));
  closeEvent(); render(); toast(tr("حُذف الموعد"));
}
