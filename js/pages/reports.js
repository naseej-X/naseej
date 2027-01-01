'use strict';
/* ================= year map ================= */
let YM = null;
function yearSection(L, thread, T) {
  const t = todayKey(), ws = S.profile.weekStart || 0, end = addDays(t, 6 - (dowOf(t) - ws + 7) % 7), a = addDays(end, -(53 * 7 - 1)), CS = 13, W = 53 * CS, H = 7 * CS + 18;
  let cells = '', labs = '', act = 0, full = 0, lm = '', ll = -9;
  YM = { L, T };
  for (let i = 0; i < 371; i++) {
    const k = addDays(a, i);
    if (k > t) break;
    const col = Math.floor(i / 7), row = i % 7, x = IS_EN ? col * CS : W - (col + 1) * CS;
    const ds = dayStats(k, L, T);
    if (ds.n && ds.ratio > 0) act++;
    if (ds.n && ds.done === ds.n) full++;
    const lv = restOf(k) ? 'r' : !ds.n ? 'x' : ds.ratio <= 0 ? '0' : ds.ratio < .34 ? '1' : ds.ratio < .67 ? '2' : ds.ratio < 1 ? '3' : '4';
    cells += `<rect class="y${lv}" x="${x + 1}" y="${row * CS + 17}" width="11" height="11" rx="2.5" data-yd="${k}"/>`;
    if (row === 0 && monthOf(k) !== lm) { lm = monthOf(k); if (col - ll >= 3 && col < 51) { labs += `<text x="${IS_EN ? x + 1 : x + CS - 1}" y="11">${esc(F_MSHORT ? F_MSHORT.format(parseKey(k)) : lm)}</text>`; ll = col; } }
  }
  return `<section class="section ymap c-${thread}"><h2 class="h3">${tr("سنتك في لمحة")}</h2><p class="note">${tr("أيام فيها إنجاز: ")}<b>${act}</b>${tr(" · أيام مكتملة: ")}<b>${full}</b></p>
    <div class="ym-box" id="ym-box"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${tr("خريطة الإنجاز اليومي في آخر 12 شهراً")}">${labs}${cells}</svg></div>
    <div class="ym-leg" aria-hidden="true"><span>${tr("أقل")}</span>${['0', '1', '2', '3', '4'].map(v => `<svg width="12" height="12"><rect class="y${v}" width="11" height="11" rx="2.5"/></svg>`).join('')}<span>${tr("أكثر")}</span><svg width="12" height="12"><rect class="yr" width="11" height="11" rx="2.5"/></svg><span>${tr("راحة")}</span></div><p class="note ym-info" id="ym-info" aria-live="polite">${tr("اضغط على أي مربع لترى يومه.")}</p></section>`;
}
function yearPick(k) {
  const el = $('#ym-info');
  if (!el || !YM) return;
  const ds = dayStats(k, YM.L, YM.T);
  document.querySelectorAll('.ymap .is-sel').forEach(x => x.classList.remove('is-sel'));
  const r = document.querySelector(`[data-yd="${k}"]`); if (r) r.classList.add('is-sel');
  el.innerHTML = `${esc(fmtK(F_DAY, k))}: ${restOf(k) ? tr("يوم راحة") : ds.n ? `${ds.done}${tr(" من ")}${ds.n} (${pct(ds.ratio)})` : tr("لا شيء مجدول")} <button type="button" class="ym-go" data-act="goto-day" data-k="${k}">${tr("افتح اليوم")}</button>`;
}

/* ================= month report ================= */
const monthReport = mk => { const pm = addMonths(mk, -1); return rangeReport(mk + '-01', mk + '-' + pad(daysIn(mk)), pm + '-01', pm + '-' + pad(daysIn(pm))); };
function rangeReport(a, b0, pa, pb) {
  const t = todayKey(), list = active(), b = b0 > t ? t : b0;
  const rate = rangeRate(list, a, b, true), prev = rangeRate(list, pa, pb, true);
  const hs = list.map(h => [h, rangeRate([h], a, b, false)]).filter(x => x[1] != null).sort((x, y) => y[1] - x[1]);
  const wd = Array.from({ length:7 }, () => [0, 0]), moods = [], o = { a, b, rate, prev, best:hs[0] || null, worst:null, tasks:0, full:0, rests:0, run:0 };
  if (hs.length > 1) { const w = hs[hs.length - 1]; if (w[1] < hs[0][1] && w[1] < .85) o.worst = w; }
  let run = 0;
  for (let k = a, g = 0; k <= b && g < 400; k = addDays(k, 1), g++) {
    const ds = dayStats(k, list), r = dayRec(k) || {};
    o.tasks += ds.td;
    if (ds.n) { wd[dowOf(k)][0] += ds.ratio; wd[dowOf(k)][1]++; }
    if (ds.n && ds.done === ds.n) { o.full++; run++; if (run > o.run) o.run = run; } else if (ds.n && k !== t) run = 0;
    if (r._m) moods.push(r._m);
    if (r._r) o.rests++;
  }
  const ws = wd.map((x, i) => [i, x[1] ? x[0] / x[1] : null]).filter(x => x[1] != null).sort((x, y) => y[1] - x[1]);
  if (ws.length > 1 && ws[0][1] - ws[ws.length - 1][1] >= .05) { o.hi = ws[0]; o.lo = ws[ws.length - 1]; }
  o.mood = moods.length ? moods.reduce((x, y) => x + y, 0) / moods.length : null;
  o.goals = goalList().filter(g => g.doneAt >= a && g.doneAt <= b).length;
  return o;
}
function monthTip(o) {
  if (o.worst && o.worst[1] < .35) return `${tr("عادة «")}${esc(o.worst[0].name)}${tr("» لم تثبت بعد. جرّب نسخة أصغر منها، أو اربطها بعادة تلتزم بها.")}`;
  if (o.lo && o.lo[1] < .6) return `${tr("أضعف أيامك: ")}${DAY_NAMES[o.lo[0]]}${tr(". خفّف عاداته، أو حدّد لها وقتاً أبكر.")}`;
  if (o.rate >= .8) return tr("شهر قوي! ثبّت عاداتك الحالية قبل أن تضيف عادة جديدة.");
  if (o.prev != null && o.rate < o.prev - .05) return tr("نزل أداؤك عن الشهر السابق. اختر أهم ثلاث عادات وابدأ بها كل يوم.");
  return tr("ابدأ يومك بأسهل عادة، فالبداية الصغيرة تسحب ما بعدها.");
}
const monthHtml = mk => reportHtml(monthReport(mk), true);
function reportHtml(o, isM) {
  if (o.rate == null) return `<p class="note">${isM ? tr("لا بيانات كافية لهذا الشهر.") : tr("لا بيانات كافية لهذه الفترة.")}</p>`;
  const d = o.prev == null ? null : Math.round((o.rate - o.prev) * 100), m = o.mood == null ? null : MOODS[Math.max(0, Math.min(4, Math.round(o.mood) - 1))];
  const vs = isM ? tr(" عن الشهر السابق") : tr(" عن الفترة السابقة"), li = [], add = (ic, l, v) => li.push(`<li><span aria-hidden="true">${ic}</span>${l}<b>${v}</b></li>`);
  if (o.best && o.best[1] > 0) add('🏆', tr("أفضل عادة: "), `${esc(o.best[0].icon + ' ' + o.best[0].name)} ${pct(o.best[1])}`);
  if (o.worst) add('🎯', tr("تحتاج اهتماماً: "), `${esc(o.worst[0].icon + ' ' + o.worst[0].name)} ${pct(o.worst[1])}`);
  if (o.hi) { add('⭐', tr("أقوى يوم في الأسبوع: "), `${DAY_NAMES[o.hi[0]]} ${pct(o.hi[1])}`); add('🌙', tr("أضعف يوم في الأسبوع: "), `${DAY_NAMES[o.lo[0]]} ${pct(o.lo[1])}`); }
  add('✅', tr("أيام مكتملة: "), o.full);
  if (o.run > 1) add('🔥', tr("أطول أيام مكتملة متتالية: "), o.run);
  if (o.tasks) add('📝', tr("مهام منجزة: "), o.tasks);
  if (o.goals) add('🎉', tr("أهداف تحققت: "), o.goals);
  if (m) add(m[1], tr("متوسط المزاج: "), m[2]);
  if (o.rests) add('🌴', tr("أيام راحة: "), o.rests);
  return `<div class="wrev-big"><b>${pct(o.rate)}</b><span class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d == null ? isM ? tr("أول شهر بسجل") : tr("أول فترة بسجل") : d > 0 ? `↑ ${pointsAr(d)}${vs}` : d < 0 ? `↓ ${pointsAr(-d)}${vs}` : isM ? tr("مثل الشهر السابق") : tr("مثل الفترة السابقة")}</span></div><ul class="wrev-l">${li.join('')}</ul><p class="mtip"><span aria-hidden="true">💡</span><span>${monthTip(o)}</span></p>`;
}
const firstMonth = () => { const c = S.profile.created || todayKey(), ks = Object.keys(S.logs).sort(); return ks[0] && ks[0] < monthOf(c) ? ks[0] : monthOf(c); };
/* the report follows the period chosen above the line chart */
const trendCur = () => TRENDS.find(x => x[0] === S.ui.trend) || TRENDS[0];
const PER_NAME = { d30:tr("تقرير آخر 30 يوماً"), d90:tr("تقرير آخر 3 أشهر"), d180:tr("تقرير آخر 6 أشهر"), d365:tr("تقرير آخر سنة") };
const periodBtn = () => `<button type="button" class="btn btn-ghost btn-block" style="margin-top:14px" data-act="sheet" data-v="period" data-fk="mr-open" aria-haspopup="dialog">📋 ${PER_NAME[trendCur()[0]]}</button>`;
function sheetPeriod() {
  const r = trendCur(), t = todayKey(), a = addDays(t, 1 - r[2]);
  return [PER_NAME[r[0]], `<div class="wrev"><p class="note">${esc(fmtK(F_DATE, a))} – ${esc(fmtK(F_DATE, t))}</p>${reportHtml(rangeReport(a, t, addDays(a, -r[2]), addDays(a, -1)))}</div>`];
}
const mrKey = mk => 'naseej.mr.' + S.pid + '.' + mk;
function monthReportCard() {
  const t = todayKey(), mk = addMonths(monthOf(t), -1);
  if (+t.slice(8) > 5 || mk < firstMonth()) return '';
  try { if (localStorage.getItem(mrKey(mk))) return ''; } catch (e) { hush(e); }
  if (monthReport(mk).rate == null) return '';
  return `<section class="wrev wrev--card"><div class="wrev-h"><h2>${tr("تقرير ")}${esc(fmtMonth(mk))}</h2><button type="button" class="ibtn" data-act="mr-hide" data-v="${mk}" data-fk="mr-hide" aria-label="${tr("إخفاء التقرير")}">${SV.close}</button></div>${monthHtml(mk)}</section>`;
}
