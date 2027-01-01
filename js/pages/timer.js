'use strict';
/* ================= habit timer ================= */
let TM = null;
try { const o = JSON.parse(localStorage.getItem('naseej.timer') || 'null'); if (o && o.hid && o.total > 0 && KEY_RE.test(o.k)) TM = o; } catch (e) { hush(e); }
function tmSave() { try { if (TM) localStorage.setItem('naseej.timer', JSON.stringify(TM)); else localStorage.removeItem('naseej.timer'); } catch (e) { hush(e); } }
const tmLeft = () => TM ? (TM.end ? Math.max(0, (TM.end - Date.now()) / 1000) : TM.left) : 0;
const tmFmt = sec => { sec = Math.ceil(sec); const m = Math.floor(sec / 60), x = sec % 60; return pad(m) + ':' + pad(x); };
const tmHabit = () => TM && S.all[TM.pid] ? (S.all[TM.pid].habits || []).find(h => h.id === TM.hid) : null;
function timerOpen(hid) {
  const h = S.habits.find(x => x.id === hid);
  if (!h) return;
  if (TM && TM.end && (TM.hid !== hid || TM.pid !== S.pid)) { const o = tmHabit(); toast(tr("يعمل مؤقت آخر") + (o ? tr(" لـ«") + o.name + '»' : '') + tr(". أنهِه أولاً.")); timerShow(); return; }
  if (!TM || TM.hid !== hid || TM.pid !== S.pid) { const sec = durOf(h) * 60; TM = { pid:S.pid, hid, k:S.ui.day, total:sec, end:null, left:sec }; tmSave(); }
  timerShow();
}
function timerShow() {
  const d = $('#dlg-timer'), h = tmHabit();
  if (!TM || !h) { TM = null; tmSave(); tmTick(); return; }
  d.innerHTML = `<div class="sheet tm-sheet c-${h.color}">
    <header class="sheet-head"><h2 id="tm-title">${esc(h.icon)} ${esc(h.name)}</h2><button type="button" class="ibtn" data-act="tm-close" aria-label="${tr("إغلاق")}">${SV.close}</button></header>
    <div class="sheet-body tm-body"><div class="tm-ring"><svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><circle cx="60" cy="60" r="54" class="tm-bg"/><circle cx="60" cy="60" r="54" class="tm-fg" id="tm-arc" stroke-dasharray="339.29" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg><div class="tm-time" id="tm-time" role="timer" aria-live="off">00:00</div></div>
      <p class="note" id="tm-sub" style="text-align:center"></p>
      <div class="tm-btns"><button type="button" class="btn btn-primary" data-act="tm-main" id="tm-main"></button><button type="button" class="btn btn-ghost" data-act="tm-reset">${tr("إعادة")}</button></div></div>
    <footer class="sheet-foot"><button type="button" class="btn btn-ghost" data-act="tm-cancel">${tr("إلغاء المؤقت")}</button><button type="button" class="btn btn-ghost" data-act="tm-done">${tr("إنهاء وتسجيل الآن")}</button></footer></div>`;
  if (!d.open) d.showModal();
  tmTick();
}
function tmTick() {
  const pill = $('#timer-pill'), d = $('#dlg-timer');
  if (!TM) { if (pill) pill.hidden = true; return; }
  const left = tmLeft(), h = tmHabit();
  if (TM.end && left <= 0) { tmFinish(); return; }
  if (d && d.open) {
    const t = $('#tm-time'), a = $('#tm-arc'), m = $('#tm-main'), sub = $('#tm-sub');
    if (t) t.textContent = tmFmt(left);
    if (a) a.setAttribute('stroke-dashoffset', r2(339.29 * (1 - left / TM.total)));
    if (m) m.textContent = TM.end ? tr("إيقاف مؤقت") : (left < TM.total ? tr("متابعة") : tr("ابدأ"));
    if (sub) sub.textContent = TM.end ? tr("يعمل المؤقت، ويمكن إغلاق هذه النافذة.") : (left < TM.total ? tr("متوقف مؤقتاً") : tr("عند الانتهاء تُسجّل العادة تلقائياً."));
  }
  if (pill) {
    const show = !(d && d.open) && (TM.end || TM.left < TM.total);
    pill.hidden = !show;
    if (show) pill.innerHTML = `${SV.timer}<span>${h ? esc(h.icon) : ''}</span><b>${tmFmt(left)}</b>${TM.end ? '' : '<span>⏸</span>'}`;
  }
}
setInterval(tmTick, 500);
function tmMain() {
  if (!TM) return;
  if (TM.end) { TM.left = tmLeft(); TM.end = null; }
  else { TM.end = Date.now() + TM.left * 1000; if (window.Notification && Notification.permission === 'default' && notifOn()) { try { Notification.requestPermission(); } catch (e) { hush(e); } } }
  tmSave(); tmTick();
}
function tmBeep() {
  try {
    const C2 = window.AudioContext || window.webkitAudioContext; if (!C2) return;
    const ac = new C2(), t0 = ac.currentTime;
    [0, 0.35, 0.7].forEach(dt => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, t0 + dt); g.gain.exponentialRampToValueAtTime(0.25, t0 + dt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.28); o.connect(g).connect(ac.destination); o.start(t0 + dt); o.stop(t0 + dt + 0.3); });
    setTimeout(() => { try { ac.close(); } catch (e) { hush(e); } }, 1500);
  } catch (e) { hush(e); }
}
function tmFinish() {
  const o = TM, h = tmHabit();
  TM = null; tmSave();
  const d = $('#dlg-timer');
  if (d && d.open) d.close();
  if (h) withPid(o.pid, () => { const v = getVal(o.k, h.id); if (h.kind === 'count') setVal(o.k, h.id, v + 1); else if (v < 1) setVal(o.k, h.id, 1); });
  tmBeep();
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { hush(e); }
  if (h && document.visibilityState !== 'visible' && notifSupported() && Notification.permission === 'granted') showNote('⏱ ' + h.name, tr("انتهى المؤقت وسُجّلت العادة ✓"), 'naseej-timer');
  render();
  tmTick();
  if (h) toast(tr("⏱ انتهى المؤقت، وسُجّلت «") + h.name + '»');
}
