'use strict';
/* ================= shared sheet: task details, view picker, streak, month report ================= */
let SH = null;
function openSheet(o) { SH = o; renderSheet(true); const d = $('#dlg-sheet'); if (SH && !d.open) d.showModal(); }
function closeSheet() { asVoiceStop(); const d = $('#dlg-sheet'); if (d.open) d.close(); SH = null; }
function renderSheet(force) {
  const d = $('#dlg-sheet');
  if (!SH || !S.profile) { if (d.open) d.close(); return; }
  const ae = document.activeElement, inD = d.contains(ae);
  if (!force && inD && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
  const r = SH.t === 'task' ? sheetTask() : SH.t === 'shape' ? [SHAPES[SH.s].name, shPicker(SH.s)] : SH.t === 'habit' ? sheetHabit() : SH.t === 'goal' ? sheetGoal() : SH.t === 'day' ? sheetDay() : SH.t === 'mon' ? sheetMon() : SH.t === 'asst' ? lazy('assistant', () => sheetAsst(), [tr("لحظة"), lzBox()]) : SH.t === 'pray' ? sheetPray() : SH.t === 'bz' ? lazy('build', () => sheetBz(), [tr("لحظة"), lzBox()]) : SH.t === 'bzshop' ? lazy('build', () => sheetBzShop(), [tr("لحظة"), lzBox()]) : SH.t === 'streak' ? sheetStreak() : SH.t === 'srch' ? sheetSearch() : SH.t === 'share' ? sheetShare() : sheetPeriod();
  if (!r) { closeSheet(); return; }
  const mv = d.open && MVSH === SH.t + (SH.id || '') ? mvSnap(d) : null, b0 = d.querySelector('.sheet-body'), top = b0 ? b0.scrollTop : 0, fk = inD && ae.dataset ? ae.dataset.fk : null;
  d.innerHTML = `<div class="sheet"><header class="sheet-head"><h2 id="sh-title">${r[0]}</h2><button type="button" class="ibtn" data-act="sheet-close" aria-label="${tr("إغلاق")}">${SV.close}</button></header><div class="sheet-body">${r[1]}</div>${r[2] ? `<footer class="sheet-foot">${r[2]}</footer>` : ''}</div>`;
  d.querySelector('.sheet-body').scrollTop = top;
  if (fk) { const e = d.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (e) e.focus({ preventScroll:true }); }
  MVSH = SH.t + (SH.id || '');
  if (SH.t === 'share') scDraw();
  mvPlay(d, mv);
}
let MVSH = '';
function sheetTask() {
  const { k, id } = SH, x = findTask(k, id);
  if (!x) return null;
  const t = todayKey(), v = tvCur(), at = `data-id="${id}" data-k="${k}"`, r = x.rid && repList().find(y => y.id === x.rid);
  const tg = goalList().filter(g => (!g.doneAt && g.type === 'tasks') || g.id === x.g);
  const seg = (lab, arr) => `<div class="field"><span class="lbl">${lab}</span><div class="seg seg--sm">${arr}</div></div>`;
  const mt = x.h || x.d ? [] : taskMates({ ...x, k }), mi = mt.indexOf(id);
  const body = `<label class="field"><span class="lbl">${tr("المهمة")}</span><input class="inp" id="td-name" data-fk="td-name" type="text" maxlength="120" value="${esc(x.t)}"></label>
    ${r ? `<p class="note">🔁 ${esc(repText(r))}</p>` : ''}
    ${seg(tr("الموعد"), [[t, tr("اليوم")], [addDays(t, 1), tr("غداً")], ['ib', tr("بلا موعد")]].map(([d, n]) => `<button type="button" data-act="td-date" data-v="${d}" data-fk="tdd-${d}" aria-pressed="${k === d}">${n}</button>`).join(''))}
    <div class="row2"><label class="field"><span class="lbl">${tr("التاريخ")}</span><input class="inp" id="td-date" data-fk="td-date" type="date" value="${k === 'ib' ? '' : k}"></label><label class="field"><span class="lbl">${tr("الوقت (اختياري)")}</span><input class="inp" id="td-time" data-fk="td-time" type="time" value="${x.h || ''}"></label></div>
    ${seg(tr("الأولوية"), `<button type="button" data-act="td-set" data-f="i" data-v="${x.i ? 0 : 1}" data-fk="td-i" aria-pressed="${!!x.i}">${tr("⭐ مهمة")}</button><button type="button" data-act="td-set" data-f="w" data-v="${x.w ? 0 : 1}" data-fk="td-w" aria-pressed="${!!x.w}">${tr("أعمل عليها الآن")}</button>`)}
    ${mt.length > 1 ? seg(tr("مكانها في القائمة"), `<button type="button" data-act="td-mv" data-v="-1" data-fk="td-up"${mi === 0 ? ' disabled' : ''}>${tr("قدّمها")}</button><button type="button" data-act="td-mv" data-v="1" data-fk="td-dn"${mi === mt.length - 1 ? ' disabled' : ''}>${tr("أخّرها")}</button>`) : ''}
    ${v === 'r135' || x.z ? seg(tr("الحجم"), [['l', tr("كبيرة")], ['m', tr("متوسطة")], ['s', tr("صغيرة")]].map(([z, n]) => `<button type="button" data-act="td-set" data-f="z" data-v="${x.z === z ? '' : z}" data-fk="td-z-${z}" aria-pressed="${x.z === z}">${n}</button>`).join('')) : ''}
    ${tg.length ? `<label class="field"><span class="lbl">${tr("الهدف")}</span><select class="inp" id="td-goal" data-fk="td-goal"><option value="">${tr("بلا هدف")}</option>${tg.map(g => `<option value="${g.id}"${x.g === g.id ? ' selected' : ''}>${esc(g.icon + ' ' + g.name)}</option>`).join('')}</select></label>` : ''}
    <div class="field"><span class="lbl">${tr("الخطوات")}</span>${stepsHtml(x, k, true)}</div>`;
  return [tr("تفاصيل المهمة"), body, `<button type="button" class="btn btn-danger" data-act="tk-del" ${at}>${tr("حذف")}</button><button type="button" class="btn btn-primary" data-act="tk-tick" ${at}>${x.d ? tr("إلغاء الإنجاز") : SV.check + tr("أنجزتها")}</button>`];
}
/* values typed in the sheet are saved without redrawing it at once, so the click that follows is not lost */
function sheetChange(id, val) {
  if (!SH || SH.t !== 'task') return;
  if (id === 'td-date') { if (!KEY_RE.test(val)) return; SH.id = taskMoveTo(SH.k, SH.id, val); if (findTask(val, SH.id)) SH.k = val; }
  else if (id === 'td-name') { if (val.trim()) taskSet(SH.k, SH.id, { t:val.trim().slice(0, 120) }); }
  else if (id === 'td-time') taskSet(SH.k, SH.id, { h:RM_RE.test(val) ? val : '' });
  else if (id === 'td-goal') taskSet(SH.k, SH.id, { g:val });
  SH.hold = true;
  render();
  if (SH) SH.hold = false;
  setTimeout(() => { if (SH) renderSheet(); }, 350);
}
function tdPatch(p) { if (SH && SH.t === 'task') { taskSet(SH.k, SH.id, p); render(); renderSheet(true); } }
function tdMove(to) { if (SH && SH.t === 'task') { SH.id = taskMoveTo(SH.k, SH.id, to); if (findTask(to, SH.id)) SH.k = to; render(); renderSheet(true); } }

/* ================= drag and drop (pointer events, mouse and touch) ================= */
let DR = null;
document.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('[data-drag]');
  if (g && e.button === 0) {
    const it = g.closest('[data-di]');
    if (!it) return;
    e.preventDefault();
    dragStart(it, e, g.dataset.drag === 'sort');
    return;
  }
  const s = e.target.closest && e.target.closest('[data-swipe]');
  if (s && e.button === 0 && !e.target.closest('.tck')) { DR = { sw:s, x0:e.clientX, x:e.clientX, pid:e.pointerId }; return; }
  /* a long press picks up a habit or a task */
  const li = e.button === 0 && !DR && e.target.closest && e.target.closest(HOLD);
  if (li && li.parentElement.querySelectorAll(':scope > li[data-di]').length + (li.closest('[data-drop]') ? 1 : 0) > 1) {
    holdEnd();
    HO = { li, x:e.clientX, y:e.clientY, pid:e.pointerId, t:setTimeout(() => { const o = HO; HO = null; if (!o || !o.li.isConnected) return; if (fxOn('vib')) { try { if (navigator.vibrate) navigator.vibrate(12); } catch (x) { hush(x); } } dragStart(o.li, { clientX:o.x, clientY:o.y, pointerId:o.pid }, false, true); }, 380) };
  }
});
const HOLD = '#app .hv > li[data-di],#app .groups .hlist > li[data-di],#app .tlines > li[data-di],#app .tcards > li[data-di]';
let HO = null;
function holdEnd() { if (HO) { clearTimeout(HO.t); HO = null; } }
document.addEventListener('pointermove', e => { if (HO && e.pointerId === HO.pid && Math.hypot(e.clientX - HO.x, e.clientY - HO.y) > 8) holdEnd(); });
['pointerup', 'pointercancel', 'scroll'].forEach(n => document.addEventListener(n, holdEnd, true));
document.addEventListener('touchmove', e => { if (DR && !DR.sw && e.cancelable) e.preventDefault(); }, { passive:false });
document.addEventListener('contextmenu', e => { if (DR && !DR.sw || HO && e.target.closest && e.target.closest(HOLD) && matchMedia('(pointer:coarse)').matches) e.preventDefault(); });
function dragStart(it, e, sort, held) {
    const r = it.getBoundingClientRect(), gh = it.cloneNode(true);
    gh.classList.add('drag-gh');
    Object.assign(gh.style, { width:r.width + 'px', left:r.left + 'px', top:r.top + 'px' });
    $('#app').appendChild(gh);
    it.classList.add('is-drag');
    gh.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    document.body.classList.add('is-dragging');
    DR = { it, gh, sort, held, hab:!it.dataset.di.includes('|'), z0:it.closest('[data-drop]'), ids:dragIds(it), x0:e.clientX, y0:e.clientY, x:e.clientX, y:e.clientY, zone:null, pid:e.pointerId };
    DR.raf = requestAnimationFrame(dragScroll);
}
const dragIds = it => [...it.parentElement.children].map(x => x.dataset.di).filter(Boolean);
/* the other rows slide out of the way */
function dragInto(o) {
  const r = o.getBoundingClientRect(), p = o.parentElement, L = [...p.children].filter(x => x !== DR.it && x.dataset.di), at = L.map(x => x.getBoundingClientRect());
  const row = Math.abs(r.top - DR.it.getBoundingClientRect().top) < 4, aft = row ? (DR.x > r.left + r.width / 2) === IS_EN : DR.y > r.top + r.height / 2, ref = aft ? o.nextSibling : o;
  if (ref === DR.it || ref === DR.it.nextSibling) return;
  p.insertBefore(DR.it, ref);
  if (!reduceMotion()) L.forEach((x, i) => { const b = x.getBoundingClientRect(), dx = at[i].left - b.left, dy = at[i].top - b.top; if (dx || dy) mvRun(x, [{ transform:`translate(${dx}px,${dy}px)` }, { transform:'none' }], 180, 0); });
}
function dragScroll() {
  if (!DR || DR.sw) return;
  const h = innerHeight, v = DR.y < 90 ? -9 : DR.y > h - 110 ? 9 : 0;
  if (v) { scrollBy(0, v); dragOver(); }
  DR.raf = requestAnimationFrame(dragScroll);
}
function dragOver() {
  const el = document.elementFromPoint(DR.x, DR.y);
  const o = el && el.closest('[data-di]');
  if (o && o !== DR.it && o.parentElement === DR.it.parentElement && !(o.getAnimations && o.getAnimations().length)) dragInto(o);
  if (DR.sort || DR.hab) return;
  const z = el && el.closest('[data-drop]');
  if (z !== DR.zone) { if (DR.zone) DR.zone.classList.remove('is-over'); DR.zone = z; if (z) z.classList.add('is-over'); }
}
document.addEventListener('pointermove', e => {
  if (!DR || e.pointerId !== DR.pid) return;
  DR.x = e.clientX; DR.y = e.clientY;
  if (DR.sw) { const dx = DR.x - DR.x0; DR.sw.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`; DR.sw.dataset.dir = dx > 80 ? 'ok' : dx < -80 ? 'no' : ''; return; }
  DR.gh.style.transform = `translate(${DR.x - DR.x0}px,${DR.y - DR.y0}px)`;
  dragOver();
});
function dragEnd(e) {
  if (!DR || e.pointerId !== DR.pid) return;
  const o = DR, ok = e.type === 'pointerup';
  DR = null;
  if (o.sw) {
    const dx = o.x - o.x0, key = o.sw.dataset.swipe, i = key.indexOf('|');
    o.sw.style.transform = ''; o.sw.dataset.dir = '';
    if (Math.abs(dx) > 12) document.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture:true, once:true, signal:AbortSignal.timeout ? AbortSignal.timeout(250) : undefined });
    if (ok && dx > 80) taskTick(key.slice(0, i), key.slice(i + 1)); else if (ok && dx < -80) taskTomorrow(key.slice(0, i), key.slice(i + 1));
    return;
  }
  cancelAnimationFrame(o.raf);
  o.gh.remove(); o.it.classList.remove('is-drag');
  if (o.zone) o.zone.classList.remove('is-over');
  document.body.classList.remove('is-dragging');
  if (o.held) { const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener('click', stop, { capture:true, once:true }); setTimeout(() => document.removeEventListener('click', stop, true), 250); }
  const ids = dragIds(o.it), moved = ids.join() !== o.ids.join();
  if (!ok) render();
  else if (o.sort) habitsReorder(ids);
  else if (o.hab) { if (moved) { habitsPlace(ids); toast(tr("حُفظ ترتيب العادات")); } }
  else if (o.zone && o.zone !== o.z0) taskDrop(o.it.dataset.di, o.zone.dataset.drop);
  else if (moved) tasksReorder(ids);
}
document.addEventListener('pointerup', dragEnd);
document.addEventListener('pointercancel', dragEnd);
/* put some of the habits in a new order, in the places they already had */
function habitsPlace(ids) {
  const q = ids.map(id => S.habits.find(h => h.id === id)).filter(Boolean), set = new Set(q.map(h => h.id));
  S.habits = S.habits.map(h => set.has(h.id) ? q.shift() : h);
  persist(['habits']);
  render();
}
/* tasks keep their day and hour; those without an hour follow the order given by hand */
function tasksPlace(k, ids) {
  const l = (k === 'ib' ? inboxList() : tasksOf(k)).map(x => ({ ...x })), q = ids.map(id => l.find(x => x.id === id)).filter(Boolean), set = new Set(q.map(x => x.id)), r = l.map(x => set.has(x.id) ? q.shift() : x);
  if (k === 'ib') setInbox(r); else setTasks(k, r);
}
function tasksReorder(keys) {
  const by = {};
  keys.forEach(x => { const i = x.indexOf('|'), k = x.slice(0, i); (by[k] = by[k] || []).push(x.slice(i + 1)); });
  for (const k in by) tasksPlace(k, by[k]);
  render();
  const e = document.querySelector(`#view [data-di="${CSS.escape(keys[0])}"]`);
  toast(e && dragIds(e).join() === keys.join() ? tr("حُفظ ترتيب المهام") : tr("تترتب المهام حسب يومها ووقتها أولاً"));
}
const taskMates = x => { const q = ['mix', 'matrix'].includes(tvCur()); return (x.k === 'ib' ? inboxList() : tasksOf(x.k)).map(y => ({ ...y, k:x.k })).filter(y => !y.h && !y.d && (!q || quadOf(y) === quadOf(x))).map(y => y.id); };
function taskShift(d) {
  const x = SH && SH.t === 'task' && findTask(SH.k, SH.id);
  if (!x) return;
  const ids = taskMates({ ...x, k:SH.k }), i = ids.indexOf(x.id), j = i + d;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  tasksPlace(SH.k, ids);
  render(); renderSheet(true);
}
function habitsReorder(ids) {
  const by = Object.fromEntries(S.habits.map(h => [h.id, h])), act = ids.map(id => by[id]).filter(Boolean);
  if (act.length !== active().length || active().every((h, i) => h === act[i])) { render(); return; }
  S.habits = act.concat(S.habits.filter(h => h.archived));
  persist(['habits']);
  render();
  toast(tr("حُفظ ترتيب العادات"));
}
function taskTomorrow(k, id) { taskMoveTo(k, id, addDays(todayKey(), 1)); render(); toast(tr("نُقلت المهمة إلى الغد")); }
