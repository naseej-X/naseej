'use strict';
/* ================= day streak and patches, never miss twice ================= */
/* counted from the logs every time, so it is the same on every device: a day counts with one finished habit;
   rest days and days with nothing planned are skipped; every 7 days earn a patch (3 at most) that covers one missed day */
function dayStreak() {
  const t = todayKey(), act = active();
  let k = null;
  Object.keys(S.logs).forEach(mk => { if (!k || mk < k) k = mk; });
  const o = { run:0, best:0, patches:0, today:false, marks:{}, last:0 };
  if (!k) return o;
  k += '-01';
  for (let g = 0; k <= t && g < 4000; k = addDays(k, 1), g++) {
    const rec = dayRec(k);
    if (rec && S.habits.some(h => (+rec[h.id] || 0) >= targetOf(h))) {
      o.run++; o.marks[k] = 'on';
      if (o.run > o.best) o.best = o.run;
      if (o.run % 7 === 0 && o.patches < 3) o.patches++;
      if (k === t) o.today = true;
    } else if (k !== t && act.some(h => isSched(h, k))) {
      if (o.run && o.patches) { o.patches--; o.marks[k] = 'patch'; } else { o.run = 0; o.marks[k] = 'miss'; }
    } else if (rec && rec._r) o.marks[k] = 'rest';
  }
  return o;
}
function streakChip() {
  const s = dayStreak();
  return `<button type="button" class="stk${s.today ? ' is-on' : ''}" data-act="sheet" data-v="streak" data-fk="stk" aria-haspopup="dialog" aria-label="${esc(tr("سلسلة الأيام: ") + daysAr(s.run) + tr("، الرقع: ") + s.patches)}">${SV.flame}<b>${s.run}</b>${s.patches ? `<span class="stk-p">🧵${s.patches}</span>` : ''}</button>`;
}
const shareBtn = (c, x) => `<button type="button" class="btn btn-ghost" data-act="share" data-c="${c}" data-fk="share-${c}" ${x || ''} aria-haspopup="dialog">${tr("شارك")}</button>`;
function sheetStreak() {
  const s = dayStreak(), t = todayKey(), days = Array.from({ length:14 }, (_, i) => addDays(t, i - 13)), nx = 7 - s.run % 7;
  const nm = { on:tr("محسوب"), patch:tr("أنقذته رقعة"), miss:tr("فائت"), rest:tr("يوم راحة") };
  return [tr("سلسلة الأيام"), `<div class="stk-big${s.today ? ' is-on' : ''}">${SV.flame}<b>${daysAr(s.run)}</b><span>${s.today ? tr("يومك محسوب اليوم 👏") : s.run ? tr("أنجز عادة واحدة اليوم لتستمر السلسلة.") : tr("أنجز عادة واحدة اليوم لتبدأ سلسلتك.")}</span></div>
    <div class="sums sums--2 c-saffron"><div class="sum"><b>${daysAr(s.best)}</b><span>${tr("أطول سلسلة")}</span></div><div class="sum"><b>${s.patches}/3 🧵</b><span>${s.patches < 3 ? `${tr("الرقعة القادمة بعد ")}${daysAr(nx)}` : tr("وصلت إلى أعلى عدد من الرقع")}</span></div></div>
    <ol class="stk-d">${days.map(k => { const m = s.marks[k] || ''; return `<li class="m-${m || 'none'}" title="${esc(fmtK(F_DATE, k) + (nm[m] ? tr("، ") + nm[m] : ''))}"><i>${m === 'on' ? '✓' : m === 'patch' ? '🧵' : m === 'rest' ? '🌴' : m === 'miss' ? '✕' : ''}</i><span>${parseKey(k).getDate()}</span></li>`; }).join('')}</ol>
    <ul class="stk-r"><li>${tr("يُحسب اليوم إذا أنجزت عادة واحدة على الأقل.")}</li><li>${tr("كل 7 أيام متصلة تكسبك رقعة، وتُستخدم تلقائياً إذا فاتك يوم.")}</li><li>${tr("أيام الراحة والأيام بلا عادات لا تكسر السلسلة.")}</li><li>${tr("الرقع تحمي سلسلة الأيام هذه، ولكل عادة سلسلتها الخاصة.")}</li></ul>`, s.run ? shareBtn('days') : ''];
}
/* a habit kept up until its last planned day, which was missed: today decides whether it is missed twice */
function missedOnce(h) {
  const t = todayKey();
  if (isWk(h) || !isSched(h, t) || isDone(h, t)) return false;
  let k = t, seen = 0;
  for (let g = 0; g < 21; g++) {
    k = addDays(k, -1);
    if (k < h.start) return false;
    if (!isSched(h, k)) continue;
    if (isDone(h, k)) return seen === 1;
    if (++seen > 1) return false;
  }
  return false;
}
function riskBanner() {
  const l = active().filter(missedOnce), s = dayStreak(), y = addDays(todayKey(), -1);
  let h = s.marks[y] === 'patch' ? `<p class="risk risk--p"><span aria-hidden="true">🧵</span><span>${tr("رقعة أنقذت سلسلتك أمس. سلسلتك الآن: ")}<b>${daysAr(s.run)}</b></span></p>` : '';
  if (l.length) h += `<p class="risk"><span aria-hidden="true">🎯</span><span>${tr("لا تفوّت مرتين: ")}<b>${l.slice(0, 3).map(x => esc(x.name)).join(tr("، "))}</b>${l.length > 3 ? ` +${l.length - 3}` : ''}</span></p>`;
  return h;
}

/* ================= sound and vibration ================= */
const fxOn = k => { try { return localStorage.getItem('naseej.fx.' + k) !== '0'; } catch (e) { return true; } };
let FXC = null;
function fx(kind) {
  if (fxOn('vib')) { try { if (navigator.vibrate) navigator.vibrate(kind === 'full' ? [30, 50, 30, 50, 70] : 18); } catch (e) { hush(e); } }
  if (!fxOn('snd')) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    FXC = FXC || new AC();
    if (FXC.state === 'suspended') FXC.resume();
    const t0 = FXC.currentTime + 0.01;
    (kind === 'full' ? [523, 659, 784, 1047] : [660, 880]).forEach((f, i) => {
      const o = FXC.createOscillator(), g = FXC.createGain(), t = t0 + i * (kind === 'full' ? 0.09 : 0.06);
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      o.connect(g).connect(FXC.destination); o.start(t); o.stop(t + 0.26);
    });
  } catch (e) { hush(e); }
}
/* after something is ticked off: a short sound, or the longer one when the whole day is complete */
function celebrate(before, after, isToday) {
  const full = isToday && after.n && after.done === after.n && before.done < before.n;
  fx(full ? 'full' : 'one');
  if (full) toast(tr("اكتمل نسيج اليوم. أحسنت!"));
}
function fxSection() {
  return `<div class="section"><h3>${tr("الصوت والاهتزاز")}</h3><p class="note">${tr("عند إنجاز عادة أو مهمة.")}${navigator.vibrate ? '' : tr(" الاهتزاز غير مدعوم في هذا المتصفح.")}</p>${[['snd', tr("صوت عند الإنجاز")], ['vib', tr("اهتزاز عند الإنجاز")]].filter(x => x[0] === 'snd' || navigator.vibrate).map(([k, n]) => `<label class="switch"><input type="checkbox" data-fx="${k}" data-fk="fx-${k}"${fxOn(k) ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>`;
}

/* ================= install as an app, and "done" from a notification ================= */
let PWA_EV = null;
const isApp = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA_EV = e; if (S.ui.tab === 'profile') softRender(); });
window.addEventListener('appinstalled', () => { PWA_EV = null; softRender(); toast(tr("ثُبّت نسيج على جهازك")); });
const onIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installSection() {
  if (isApp()) return '';
  const ios = onIos();
  return `<div class="section"><h3>${tr("نسيج كتطبيق")}</h3><p class="note">${PWA_EV ? tr("ثبّت نسيج على جهازك ليفتح بأيقونته مثل أي تطبيق.") : ios ? tr("في سفاري: اضغط زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».") : tr("من قائمة المتصفح اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».")}</p>${PWA_EV ? `<div class="row-btns"><button type="button" class="btn btn-primary btn-sm" data-act="install" data-fk="install">${SV.download}${tr("تثبيت نسيج")}</button></div>` : ''}</div>`;
}
let NDONE = null;
try { const q = new URLSearchParams(location.search).get('done'); if (q) { NDONE = q; history.replaceState(null, '', location.pathname); } } catch (e) { hush(e); }
/* "pid~habit~day" sent by the notification button; waits until the data is loaded */
function applyNotifDone() {
  if (!NDONE || !S.profile || S.sync.loading || !(S.sync.mode === 'cloud' || S.sync.mode === 'local')) return;
  const [pid, hid, k] = NDONE.split('~');
  NDONE = null;
  if (!S.all[pid] || !S.all[pid].profile || !KEY_RE.test(k || '') || k > todayKey()) return;
  if (hid.charAt(0) === '@') {
    const x = withPid(pid, () => findTask(k, hid.slice(1)));
    if (!x) return;
    if (!x.d) withPid(pid, () => taskSet(k, x.id, { d:1 }));
    render();
    toast(tr("أُنجزت المهمة: ") + x.t);
    return;
  }
  const h = (S.all[pid].habits || []).find(x => x.id === hid);
  if (!h) return;
  withPid(pid, () => { if (!isDone(h, k)) setVal(k, h.id, h.kind === 'count' ? getVal(k, h.id) + 1 : 1); });
  render();
  toast(tr("سُجّلت العادة: ") + h.name);
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.naseejDone) { NDONE = String(e.data.naseejDone); applyNotifDone(); } });
  try { navigator.serviceWorker.startMessages(); } catch (e) { hush(e); }
}
