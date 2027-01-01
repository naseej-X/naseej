'use strict';
/* ================= charts ================= */
const pct = v => Math.round(v * 100) + tr("٪");
const pointsAr = n => n === 1 ? tr("نقطة واحدة") : n === 2 ? tr("نقطتان") : (n % 100 >= 3 && n % 100 <= 10) ? n + tr(" نقاط") : n + tr(" نقطة");
const shortDate = k => { const d = parseKey(k); return d.getDate() + '/' + (d.getMonth() + 1); };
/* ----- trend line chart ----- */
const TRENDS = [['d30',tr("30 يوماً"),30], ['d90',tr("3 أشهر"),90], ['d180',tr("6 أشهر"),180], ['d365',tr("سنة"),365]];
let TR = null;
function trendData(L, T, N) {
  const t = todayKey(), pts = [];
  for (let i = N - 1; i >= 0; i--) {
    const k = addDays(t, -i), ds = dayStats(k, L, T);
    pts.push({ k, v: ds.n ? ds.ratio : null, a: rangeRate(L, addDays(k, -6), k, T), n: ds.n, done: ds.done });
  }
  return pts;
}
function trendSection(L, thread, T) {
  const r = trendCur(), N = r[2];
  const pts = trendData(L, T, N);
  const W = 640, H = 200, PT = 12, PB = 26, PX = 8, ph = H - PT - PB;
  const X = i => { const f = (N === 1 ? 0 : i / (N - 1)) * (W - 2 * PX); return r2(IS_EN ? PX + f : W - PX - f); };
  const Y = v => r2(PT + (1 - v) * ph);
  const path = key => { let d = '', pen = false; pts.forEach((p, i) => { const v = p[key]; if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + X(i) + ' ' + Y(v); pen = true; }); return d; };
  const area = (() => { let d = '', seg = []; const flush = () => { if (seg.length > 1) d += 'M' + seg[0][0] + ' ' + (PT + ph) + seg.map(q => 'L' + q[0] + ' ' + q[1]).join('') + 'L' + seg[seg.length - 1][0] + ' ' + (PT + ph) + 'Z'; seg = []; };
    pts.forEach((p, i) => { if (p.v == null) flush(); else seg.push([X(i), Y(p.v)]); }); flush(); return d; })();
  const ticks = [0, Math.round((N - 1) / 3), Math.round(2 * (N - 1) / 3), N - 1];
  const has = pts.some(p => p.v != null);
  const vals = pts.filter(p => p.v != null), avg = vals.length ? vals.reduce((a, p) => a + p.v, 0) / vals.length : null;
  const best = vals.length ? vals.reduce((b, p) => p.v > b.v ? p : b) : null;
  TR = { pts, X, Y, N };
  const last = pts.length - 1;
  const sel = (() => { for (let i = last; i >= 0; i--) if (pts[i].v != null) return i; return last; })();
  return `<div class="trend c-${thread}">
    <div class="perf-head"><h2 class="h3">${tr("اتجاه أدائك")}</h2><div class="seg seg--sm" role="group" aria-label="${tr("مدة الرسم الخطي")}">${TRENDS.map(([v, nm]) => `<button type="button" data-act="trend" data-v="${v}" data-fk="tr-${v}" aria-pressed="${r[0] === v}">${nm}</button>`).join('')}</div></div>
    ${has ? `<div class="tr-box"><svg class="tr-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" tabindex="0" role="img" aria-label="${tr("رسم خطي لنسبة الإنجاز اليومية ومتوسط 7 أيام خلال ")}${r[1]}">
      ${[0, .5, 1].map(v => `<line x1="0" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" class="tr-grid"/>`).join('')}
      <path d="${area}" class="tr-area"/>
      <path d="${path('v')}" class="tr-line" vector-effect="non-scaling-stroke"/>
      <path d="${path('a')}" class="tr-avg" vector-effect="non-scaling-stroke"/>
      <line class="tr-cursor" x1="${X(sel)}" x2="${X(sel)}" y1="${PT}" y2="${PT + ph}" vector-effect="non-scaling-stroke"/>
      <rect class="tr-hit" x="0" y="0" width="${W}" height="${H}"/>
    </svg>
    <span class="tr-dot" style="left:${(X(sel) / W * 100).toFixed(2)}%;top:${((pts[sel].v == null ? 0 : Y(pts[sel].v)) / H * 100).toFixed(2)}%${pts[sel].v == null ? ';display:none' : ''}"></span>
    <div class="tr-y" aria-hidden="true"><span style="top:${(Y(1) / H * 100).toFixed(1)}%">${tr("100٪")}</span><span style="top:${(Y(.5) / H * 100).toFixed(1)}%">${tr("50٪")}</span><span style="top:${(Y(0) / H * 100).toFixed(1)}%">${tr("0٪")}</span></div>
    <div class="tr-x" aria-hidden="true">${ticks.map(i => `<span style="left:${(X(i) / W * 100).toFixed(1)}%">${esc(shortDate(pts[i].k))}</span>`).join('')}</div></div>
    <p class="tr-info" id="tr-info" aria-live="polite">${trInfo(sel)}</p>
    <div class="ch-legend" aria-hidden="true"><span><i class="tl"></i>${tr("نسبة الإنجاز اليومية")}</span><span><i class="ta"></i>${tr("متوسط 7 أيام")}</span></div>
    <div class="sums sums--2"><div class="sum"><b>${avg == null ? '—' : pct(avg)}</b><span>${tr("متوسط الفترة")}</span></div><div class="sum"><b>${best ? pct(best.v) : '—'}</b><span>${best ? tr("أفضل يوم: ") + esc(fmtK(F_DATE, best.k)) : tr("أفضل يوم")}</span></div></div>`
    : ("<p class=\"note\" style=\"margin-top:10px\">" + tr("يظهر الرسم بعد أول يوم فيه عادات أو مهام مجدولة.") + "</p>")}
  </div>`;
}
function trInfo(i) {
  const p = TR && TR.pts[i];
  if (!p) return '';
  return `${esc(fmtK(F_DAY, p.k))}: ${p.v == null ? tr("لا شيء مجدول") : `${pct(p.v)} (${p.done}${tr(" من ")}${p.n})`}${p.a != null ? `${tr(" · متوسط 7 أيام ")}${pct(p.a)}` : ''}`;
}
function trSelect(i) {
  if (!TR) return;
  i = Math.max(0, Math.min(TR.N - 1, i));
  const box = document.querySelector('.tr-box');
  if (!box) return;
  const p = TR.pts[i], x = TR.X(i);
  const cur = box.querySelector('.tr-cursor'); if (cur) { cur.setAttribute('x1', x); cur.setAttribute('x2', x); }
  const dot = box.querySelector('.tr-dot');
  if (dot) { if (p.v == null) dot.style.display = 'none'; else { dot.style.display = ''; dot.style.left = (x / 640 * 100).toFixed(2) + '%'; dot.style.top = (TR.Y(p.v) / 200 * 100).toFixed(2) + '%'; } }
  const info = document.getElementById('tr-info'); if (info) info.innerHTML = trInfo(i);
  TR.sel = i;
}
function trFromEvent(e) {
  const svg = e.target.closest && e.target.closest('.tr-svg');
  if (!svg || !TR) return;
  const r = svg.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width;
  const q = (fx * 640 - 8) / (640 - 16);
  trSelect(Math.round((IS_EN ? q : 1 - q) * (TR.N - 1)));
}
document.addEventListener('pointermove', trFromEvent);
document.addEventListener('pointerdown', trFromEvent);
document.addEventListener('keydown', e => {
  if (!e.target.classList || !e.target.classList.contains('tr-svg') || !TR) return;
  const i = TR.sel == null ? TR.N - 1 : TR.sel;
  const fwd = IS_EN ? 'ArrowRight' : 'ArrowLeft', back = IS_EN ? 'ArrowLeft' : 'ArrowRight';
  if (e.key === fwd) { e.preventDefault(); trSelect(i + 1); }
  else if (e.key === back) { e.preventDefault(); trSelect(i - 1); }
});

function viewStats() {
  const t = todayKey(), cur = monthOf(t), list = active(), anyT = hasAnyTasks();
  if (!list.length && !anyT) return `<section class="pane"><h1 class="h2">${tr("الإحصائيات")}</h1><div class="empty"><p>${tr("تظهر الإحصائيات والرسوم البيانية بعد إضافة أول عادة أو مهمة.")}</p><button type="button" class="btn btn-primary" data-act="add-habit">${SV.plus}${tr("إضافة عادة")}</button></div></section>`;
  if (S.ui.stat === 'tasks' && !anyT) S.ui.stat = 'all';
  if (S.ui.stat !== 'all' && S.ui.stat !== 'tasks' && !list.some(h => h.id === S.ui.stat)) S.ui.stat = 'all';
  const isTasks = S.ui.stat === 'tasks';
  const selH = S.ui.stat === 'all' || isTasks ? null : list.find(h => h.id === S.ui.stat);
  const L = selH ? [selH] : (isTasks ? [] : list);
  const T = !selH;
  let start = list.reduce((m, h) => h.start < m ? h.start : m, t);
  const ft = firstTaskDay();
  if (ft && ft < start) start = ft;
  const earliest = monthOf(start);
  let mk = S.ui.month;
  if (mk > cur) mk = cur;
  if (mk < earliest) mk = earliest;
  S.ui.month = mk;
  const first = mk + '-01', nDays = daysIn(mk), last = mk + '-' + pad(nDays);
  const ws = S.profile.weekStart || 0;
  const lead = (dowOf(first) - ws + 7) % 7;
  let cells = orderDays(ws).map(d => `<div class="rug-h" aria-hidden="true">${DAY_INIT[d]}</div>`).join('');
  for (let i = 0; i < lead; i++) cells += '<div class="rc rc-blank" aria-hidden="true"></div>';
  let perfect = 0, schedDays = 0, tn = 0, td = 0, tdays = 0;
  for (let d = 1; d <= nDays; d++) {
    const k = mk + '-' + pad(d);
    cells += rugCell(k, L, t, T);
    if (k <= t) {
      const ds = dayStats(k, L, T);
      if (ds.n) { schedDays++; if (ds.done === ds.n) perfect++; }
      if (ds.tn) { tdays++; tn += ds.tn; td += ds.td; }
    }
  }
  const to = last < t ? last : t;
  const rate = first <= to ? rangeRate(L, first, to, T) : null;
  const pc = rate == null ? '—' : Math.round(rate * 100) + tr("٪");
  let sums;
  if (selH) {
    sums = [[pc, tr("نسبة الإنجاز في هذا الشهر")], [`${perfect}${tr(" من ")}${schedDays}`, tr("أيام الإنجاز")], [streakTxt(selH, streakOf(selH)), tr("السلسلة الحالية")]];
  } else if (isTasks) {
    sums = [[pc, tr("نسبة إنجاز المهام في هذا الشهر")], [`${td}${tr(" من ")}${tn}`, tr("مهام منجزة")], [String(tdays), tr("أيام فيها مهام")]];
  } else {
    let best = null;
    list.forEach(h => { const s = streakOf(h); if (!best || streakLen(h, s) > streakLen(best.h, best.s)) best = { s, h }; });
    sums = [[pc, tr("نسبة الإنجاز في هذا الشهر (عادات ومهام)")], [`${perfect}${tr(" من ")}${schedDays}`, tr("أيام مكتملة")],
      tn ? [`${td}${tr(" من ")}${tn}`, tr("مهام منجزة هذا الشهر")] : [best && best.s ? streakTxt(best.h, best.s) : '0', tr("أطول سلسلة حالية"), best && best.s ? `${esc(best.h.icon)} ${esc(best.h.name)}` : '']];
  }
  const thread = selH ? selH.color : (isTasks ? 'kohl' : 'madder');
  return `<section class="pane">
    <h1 class="h2">${tr("الإحصائيات")}</h1>
    <div class="chips" role="group" aria-label="${tr("عرض حسب العادة أو المهام")}" style="margin-top:12px"><button type="button" data-act="stat" data-v="all" data-fk="stat-all" aria-pressed="${!selH && !isTasks}">${tr("الكل")}</button>${anyT ? `<button type="button" data-act="stat" data-v="tasks" data-fk="stat-tasks" aria-pressed="${isTasks}"><span aria-hidden="true">📝</span>${tr("المهام")}</button>` : ''}${list.map(h => `<button type="button" data-act="stat" data-v="${h.id}" data-fk="stat-${h.id}" aria-pressed="${!!selH && selH.id === h.id}"><span aria-hidden="true">${esc(h.icon)}</span>${esc(h.name)}</button>`).join('')}</div>
    ${yearSection(L, thread, T)}
    <div class="st-grid"><div class="st-col">${trendSection(L, thread, T)}${periodBtn()}</div><div class="st-col">${statsReviewSection()}
    <div class="mnav"><button type="button" class="ibtn" data-act="m-prev" data-fk="m-prev" aria-label="${tr("الشهر السابق")}"${mk <= earliest ? ' disabled' : ''}>${SV.prev}</button><h2 class="h2">${esc(fmtMonth(mk))}</h2><button type="button" class="ibtn" data-act="m-next" data-fk="m-next" aria-label="${tr("الشهر التالي")}"${mk >= cur ? ' disabled' : ''}>${SV.next}</button></div>
    <div class="sums c-${thread}">${sums.map(([b, s, sub]) => `<div class="sum"><b>${b}</b><span>${s}</span>${sub ? `<span class="sum-sub">${sub}</span>` : ''}</div>`).join('')}</div>
    ${moodStatsSection()}
    </div></div>
  </section>`;
}

function statsReviewSection() {
  const off = S.ui.wrOff || 1;
  return `<section class="section wrev"><div class="wrev-h"><h2 class="h3" style="margin:0">${off === 1 ? tr("مراجعة الأسبوع الماضي") : tr("مراجعة الأسبوع")}</h2><div class="wr-nav"><button type="button" class="ibtn" data-act="wr-nav" data-v="1" data-fk="wr-prev" aria-label="${tr("الأسبوع السابق")}"${off >= 26 ? ' disabled' : ''}>${SV.prev}</button><button type="button" class="ibtn" data-act="wr-nav" data-v="-1" data-fk="wr-next" aria-label="${tr("الأسبوع التالي")}"${off <= 1 ? ' disabled' : ''}>${SV.next}</button></div></div>${weekReviewHtml(off)}</section>`;
}
function moodStatsSection() {
  const t = todayKey(), by = {}, strip = [], notes = [];
  let sum = 0, n = 0;
  for (let i = 29; i >= 0; i--) {
    const k = addDays(t, -i), r = dayRec(k) || {};
    if (i < 14) strip.push([k, r._m || 0]);
    if (r._n) notes.push([k, r._n]);
    if (!r._m) continue;
    sum += r._m; n++;
    const ds = dayStats(k);
    const b = by[r._m] || (by[r._m] = { n:0, rs:0, rn:0 });
    b.n++;
    if (ds.n) { b.rs += ds.ratio; b.rn++; }
  }
  const head = ("<h2 class=\"h3\">" + tr("المزاج والالتزام") + "</h2>");
  if (!n) return `<section class="section">${head}<p class="note">${tr("سجّل مزاجك من صفحة العادات كل يوم، وسترى هنا علاقته بالتزامك.")}</p></section>`;
  const avg = MOODS[Math.max(0, Math.min(4, Math.round(sum / n) - 1))];
  const rows = MOODS.filter(m => by[m[0]]).reverse().map(([v, e, nm]) => {
    const b = by[v], p = b.rn ? b.rs / b.rn : 0;
    return `<li><span class="md-l"><span aria-hidden="true">${e}</span>${nm}</span><span class="md-bar"><i style="width:${Math.round(p * 100)}%"></i></span><span class="md-v">${pct(p)} · ${daysAr(b.n)}</span></li>`;
  }).join('');
  return `<section class="section">${head}
    <p class="note">${tr("متوسط مزاجك في آخر 30 يوماً: ")}<b>${avg[1]} ${avg[2]}</b> (${daysAr(n)}${tr(" مسجّلة). الأشرطة تبيّن نسبة إنجازك في أيام كل مزاج.")}</p>
    <ul class="md-list">${rows}</ul>
    <div class="md-strip" aria-label="${tr("مزاج آخر 14 يوماً")}">${strip.map(([k, m]) => `<span title="${esc(fmtK(F_DATE, k))}">${m ? MOODS[m - 1][1] : '·'}</span>`).join('')}</div>
    ${notes.length ? `<p class="tsub" style="margin-top:14px">${tr("آخر ملاحظاتك")}</p><ul class="md-notes">${notes.slice(-3).reverse().map(([k, x]) => `<li><span class="note">${esc(fmtK(F_DAY, k))}</span><p>${esc(x)}</p></li>`).join('')}</ul>` : ''}
  </section>`;
}
