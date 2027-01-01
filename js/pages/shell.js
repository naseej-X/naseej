'use strict';
/* ================= views ================= */
function viewLoading() {
  return `<div class="loading"><div>${LOGO}<p>${tr("جارٍ تحميل بياناتك…")}</p></div></div>`;
}
function viewShell() {
  const tabs = [['home',tr("اليوم")], ['goals',tr("الأهداف"),1], ['today',tr("العادات")], ['tasks',tr("المهام")], ['calendar',tr("التقويم")], ['build',tr("منطقة البناء"),1], ['stats',tr("الإحصائيات"),1], ['profile',tr("الإعدادات"),1], ['more',IS_EN ? 'More' : 'المزيد',2]];
  const at = S.ui.tab, on = id => at === id || (id === 'more' && ['goals', 'build', 'stats', 'profile'].includes(at)), t = todayKey(), hij = S.profile.hijri && F_HIJRI ? fmtK(F_HIJRI, t) : '';
  const p = S.profile;
  return `<button type="button" class="skip" data-act="skip">${tr("تخطَّ إلى المحتوى")}</button><header class="top${at === 'home' ? ' is-home' : ''}"><div class="top-start"><div class="brand">${LOGO}<span class="brand-txt">${tr("نسيج")}</span></div><button type="button" class="lang-b" data-act="lang" data-v="${IS_EN ? 'ar' : 'en'}" data-fk="lang-b" lang="${IS_EN ? 'ar' : 'en'}" aria-label="${IS_EN ? tr("العربية") : 'English'}">${IS_EN ? tr("ع") : 'EN'}</button><button type="button" class="pchip" data-act="profiles" data-fk="pchip" aria-haspopup="dialog" aria-label="${esc(tr("البروفايل الحالي: ") + p.name + tr(". تبديل البروفايلات وتعديلها وإضافتها"))}">${avatarHtml(p.avatar, 'av-s')}<span class="pchip-name">${esc(p.name)}</span>${SV.chev}</button></div><button type="button" class="srch-b" data-act="search" data-fk="srch-b" aria-haspopup="dialog" aria-label="${tr("بحث")}">${SV.find}</button>${streakChip()}<div class="status" id="status"></div>${at === 'home' ? `<div class="top-day"><h1>${tr("يومك")}</h1><p class="note">${fmtK(F_DAY, t)}${hij ? tr("، ") + hij : ''}</p></div>` : ''}</header><div class="sband${at === 'home' ? '' : ' is-s'}" aria-hidden="true"></div>
  <nav class="tabs" aria-label="${tr("الأقسام")}">${tabs.map(([id, nm, w]) => `<button type="button" class="tab${w ? w === 2 ? ' t-m' : ' t-w' : ''}" data-act="tab" data-v="${id}" data-fk="tab-${id}"${on(id) ? ' aria-current="page"' : ''}>${TAB_ICON[id === 'today' ? 'habits' : id]}<span>${nm}</span></button>`).join('')}</nav>
  <main class="view" id="view">${viewTab()}${ownerFooter()}</main>${asBar()}`;
}
function viewTab() {
  switch (S.ui.tab) {
    case 'home': return viewHome();
    case 'build': return lazy('build', () => viewBuild(), `<section class="pane">${lzBox()}</section>`);
    case 'more': return viewMore();
    case 'today': case 'habits': return viewToday();
    case 'tasks': return viewTasks();
    case 'goals': return viewGoals();
    case 'calendar': return viewCalendar();
    case 'stats': return viewStats();
    case 'profile': return viewProfile();
    default: return viewHome();
  }
}

function viewToday() {
  const p = S.profile, t = todayKey(), k = S.ui.day, isT = k === t;
  const list = active(), ds = dayStats(k, list), tasks = tasksOf(k);
  const hr = new Date().getHours();
  const greet = (hr >= 4 && hr < 12) ? tr("صباح الخير") : tr("مساء الخير");
  const hij = (p.hijri && F_HIJRI) ? fmtK(F_HIJRI, k) : '';
  const complete = ds.n > 0 && ds.done === ds.n;
  let cap = '';
  if (ds.n) cap = complete ? (isT ? tr("اكتمل نسيج اليوم") : tr("اكتمل نسيج هذا اليوم")) : (isT ? tr("أنجزت ") : tr("أُنجز ")) + ds.done + tr(" من ") + ds.n;
  const shown = list.filter(x => canDo(x, k));
  const ordered = TIMES.flatMap(([id]) => ds.sched.filter(x => x.time === id));
  const items = ordered.map(x => ({ id:x.id, color:x.color, f:fracOf(x, k) }))
    .concat(tasks.map(x => ({ id:'task-' + x.id, color:'kohl', f:x.d ? 1 : 0 })));
  const label = ds.n ? `${tr("نسيج ")}${isT ? tr("اليوم") : tr("هذا اليوم")}: ${ds.done}${tr(" من ")}${ds.n}${tr(" مكتملة")}` : tr("نسيج فارغ");
  let html = `<div class="today"><div class="today-side"><section class="hello"><button type="button" class="hello-av" data-act="profiles" data-fk="hello-av" aria-label="${tr("تبديل البروفايل")}">${avatarHtml(p.avatar, 'av-m')}</button><div><p class="greet">${greet}${tr("،")}</p><h1 class="name">${esc(p.name)}</h1></div></section>`;
  html += `<div class="dates"><span>${esc(fmtK(F_DAY, k))}</span>${hij ? `<span class="hijri">${esc(hij)}</span>` : ''}${isT ? '' : ("<button type=\"button\" class=\"back-today\" data-act=\"go-today\" data-fk=\"go-today\">" + tr("العودة إلى اليوم") + "</button>")}</div>`;
  html += todayGoalHtml();
  html += prayStrip(k);
  html += `<div class="band-wrap">${bandSvg(items, {complete, label})}${cap ? `<div class="band-cap"><strong>${cap}</strong><span>${Math.round(ds.ratio * 100)}${tr("٪")}</span></div>` : ''}</div>`;
  if (getSkin() === 'quest') html += questPanel();
  html += weekStrip(k);
  html += habitsSide(k);
  html += '</div><div class="today-main">';
  if (S.ui.manage) return html + viewHabits() + '</div></div>';
  const rest = restOf(k);
  if (isT) html += riskBanner() + monthReportCard() + weekReviewCard();
  if (rest) {
    const r = REST_OF[rest];
    html += `<div class="rest-on"><span class="rest-ico" aria-hidden="true">${r[2]}</span><div><b>${r[1]}</b><p class="note">${tr("لا تُحسب العادات في هذا اليوم، وتبقى سلاسلك محفوظة.")}</p></div><button type="button" class="btn btn-ghost btn-sm" data-act="rest-off" data-fk="rest-off">${tr("إلغاء")}</button></div>`;
  } else if (!list.length) {
    html += `<div class="empty"><p>${tr("البداية بعادة واحدة صغيرة تكفي.")}</p><button type="button" class="btn btn-primary" data-act="add-habit">${SV.plus}${tr("إضافة عادة")}</button></div>`;
  } else if (!shown.length) {
    html += `<div class="empty"><p>${isT ? tr("لا عادات مجدولة اليوم.") : tr("لا عادات مجدولة في هذا اليوم.")}</p></div>`;
  } else {
    const groups = TIMES.map(([id, nm]) => ({ nm, items: shown.filter(x => x.time === id) })).filter(g => g.items.length);
    html += habitsBody(groups, k);
  }
  if (list.length) html += `<div class="row-btns" style="margin-top:14px"><button type="button" class="btn btn-ghost btn-sm" data-act="go-manage" data-fk="go-manage">${tr("تعديل العادات أو إضافتها")}</button>${rest ? '' : ("<button type=\"button\" class=\"btn btn-ghost btn-sm\" data-act=\"rest\" data-fk=\"rest\">" + tr("🌴 يوم راحة أو عذر") + "</button>")}</div>`;
  html += moodSection(k);
  return html + '</div></div>';
}
function toggleTask(id, kk) {
  const k = kk || S.ui.day, before = dayStats(k);
  setTasks(k, tasksOf(k).map(x => x.id === id ? { ...x, d:x.d ? 0 : 1 } : { ...x }));
  render();
  const after = dayStats(k);
  if (after.td > before.td) celebrate(before, after, k === todayKey());
}
function deleteTask(id, kk) {
  const k = kk || S.ui.day;
  setTasks(k, tasksOf(k).filter(x => x.id !== id).map(x => ({ ...x })));
  render();
  toast(tr("حُذفت المهمة"));
}
function weekStrip(k) {
  const t = todayKey();
  const ws = S.profile.weekStart || 0;
  const start = addDays(k, -((dowOf(k) - ws + 7) % 7));
  const days = Array.from({length:7}, (_, i) => addDays(start, i));
  const prev = addDays(k, -7);
  const nextStart = addDays(start, 7);
  const canNext = nextStart <= t;
  const next = canNext ? (addDays(k, 7) > t ? t : addDays(k, 7)) : '';
  const list = active();
  return `<div class="week"><button type="button" class="wk-nav" data-act="day" data-k="${prev}" data-fk="wk-prev" aria-label="${tr("الأسبوع السابق")}">${SV.prev}</button>
  <ol class="wk-days">${days.map(d => {
    const sel = d === k, past = d <= t;
    const ds = past ? dayStats(d, list) : { n:0, done:0, ratio:0 };
    const lab = fmtK(F_DAY, d) + (past && ds.n ? `${tr("، ")}${ds.done}${tr(" من ")}${ds.n}` : '');
    return `<li><button type="button" class="wd${sel ? ' is-sel' : ''}${d === t ? ' is-today' : ''}" data-act="day" data-k="${d}" data-fk="wd-${d}" aria-label="${esc(lab)}"${sel ? ' aria-current="date"' : ''}${past ? '' : ' disabled'}><span class="wd-i" aria-hidden="true">${DAY_INIT[dowOf(d)]}</span><span class="wd-n" aria-hidden="true">${parseKey(d).getDate()}</span>${miniDia(ds.ratio, ds.n, past)}</button></li>`;
  }).join('')}</ol>
  <button type="button" class="wk-nav" data-act="day" data-k="${next}" data-fk="wk-next" aria-label="${tr("الأسبوع التالي")}"${canNext ? '' : ' disabled'}>${SV.next}</button></div>`;
}
function habitRow(h, k) {
  const v = getVal(k, h.id), T = targetOf(h), f = Math.min(1, v / T), done = v >= T, isC = h.kind === 'count';
  const st = streakOf(h), risk = k === todayKey() && missedOnce(h);
  let meta = '';
  if (risk) meta += `<span class="risk-t">${tr("فاتتك المرة الماضية، لا تفوّتها مرتين")}</span>`;
  if (isC) meta += `<span class="cnt">${v} / ${T}${h.unit ? ' ' + esc(h.unit) : ''}</span>`;
  if (st > 0) meta += `<span class="streak" title="${tr("السلسلة الحالية")}">${SV.flame}${daysAr(st)}</span>`;
  const du = durOf(h);
  if (du && !done) meta += `<button type="button" class="tmr" data-act="timer" data-id="${h.id}" data-fk="tmr-${h.id}" aria-label="${esc(tr("مؤقت ") + du + tr(" دقيقة لـ ") + h.name)}">${SV.timer}<span>${du}${tr(" د")}</span></button>`;
  if (isC && v > 0) meta += `<button type="button" class="minus" data-act="dec" data-id="${h.id}" data-fk="dec-${h.id}" aria-label="${tr("إنقاص واحد من ")}${esc(h.name)}">−1</button>`;
  const label = isC ? `${tr("إضافة واحد إلى ")}${h.name}${tr("، المسجّل ")}${v}${tr(" من ")}${T}` : `${tr("إنجاز ")}${h.name}`;
  return `<li data-di="${h.id}" class="hrow c-${h.color}${done ? ' is-done' : ''}${risk ? ' is-risk' : ''}">
    <button type="button" class="tog" data-act="tap" data-id="${h.id}" data-fk="tap-${h.id}" aria-label="${esc(label)}"${isC ? '' : ` aria-pressed="${done}"`}>${togSvg(h, f, v, done)}</button>
    <div class="h-main"><p class="h-name"><span class="h-ico" aria-hidden="true">${esc(h.icon)}</span><span class="h-txt">${esc(h.name)}</span></p><p class="h-meta">${meta}</p>${h.note ? `<button type="button" class="h-note${S.ui.notes && S.ui.notes[h.id] ? ' is-open' : ''}" data-act="note" data-id="${h.id}" data-fk="note-${h.id}" aria-expanded="${!!(S.ui.notes && S.ui.notes[h.id])}"><span>${esc(h.note)}</span></button>` : ''}</div>
    ${strandSvg(h, k)}
  </li>`;
}

const durOf = h => { if (h.dur) return h.dur; const m = /(\d{1,3})\s*(?:دقيقة|دقائق|دقيقه|min|mins|minutes?)/i.exec(h.name || ''); const n = m ? +m[1] : 0; return n >= 1 && n <= 240 ? n : 0; };
const MOODS = [[1, '😞', tr("سيئ")], [2, '😕', tr("متعب")], [3, '😐', tr("عادي")], [4, '🙂', tr("جيد")], [5, '😄', tr("رائع")]];
function moodSection(k) {
  if (k > todayKey()) return '';
  const r = dayRec(k) || {}, cur = r._m || 0;
  return `<section class="mood"><h2 class="ghead">${k === todayKey() ? tr("كيف كان يومك؟") : tr("مزاج هذا اليوم")}</h2>
    <div class="mood-row" role="group" aria-label="${tr("المزاج")}">${MOODS.map(([v, e, n]) => `<button type="button" class="mood-b" data-act="mood" data-v="${v}" data-fk="mood-${v}" aria-pressed="${cur === v}"><span class="mood-e" aria-hidden="true">${e}</span><span>${n}</span></button>`).join('')}</div>
    <label class="field" style="margin-top:10px"><span class="lbl">${tr("ملاحظة اليوم (اختياري)")}</span><textarea class="inp" id="day-note" data-fk="day-note" data-k="${k}" rows="2" maxlength="500" placeholder="${tr("ماذا حدث اليوم؟ ما الذي ساعدك أو أعاقك؟")}">${esc(r._n || '')}</textarea></label>
  </section>`;
}
let noteT = 0, notePend = null;
function noteFlush() { clearTimeout(noteT); if (!notePend) return; const [k, v] = notePend; notePend = null; const cur = (dayRec(k) || {})._n || ''; if (cur !== v) setDayMeta(k, '_n', v); }
async function pickRest(k) {
  const v = await choiceBox(tr("اختر سبب هذا اليوم. لن تُحسب العادات فيه، وتبقى سلاسلك كما هي."), REST.map(([id, n, e]) => [id, e + ' ' + n]), 'btn-ghost');
  if (!v || !REST_OF[v]) return;
  setDayMeta(k, '_r', v);
  render();
  toast(REST_OF[v][2] + tr(" سُجّل ") + REST_OF[v][1] + tr("، وسلاسلك محفوظة"));
}
/* ----- weekly review ----- */
function weekRange(off) {
  const t = todayKey(), ws = S.profile.weekStart || 0;
  const a = addDays(addDays(t, -((dowOf(t) - ws + 7) % 7)), -7 * off);
  return [a, addDays(a, 6)];
}
function weekReview(off) {
  const t = todayKey(), [a, b0] = weekRange(off), [pa, pb] = weekRange(off + 1), list = active();
  const b = b0 > t ? t : b0;
  const rate = rangeRate(list, a, b, true), prev = rangeRate(list, pa, pb, true);
  const hs = list.map(h => [h, rangeRate([h], a, b, false)]).filter(x => x[1] != null);
  const best = hs.length ? hs.reduce((m, x) => x[1] > m[1] ? x : m) : null;
  let worst = hs.length > 1 ? hs.reduce((m, x) => x[1] < m[1] ? x : m) : null;
  if (worst && (worst[0] === best[0] || worst[1] >= best[1] || worst[1] >= 0.85)) worst = null;
  let tasks = 0, full = 0, bestDay = null, rests = 0;
  const moods = [];
  for (let k = a, g = 0; k <= b && g < 8; k = addDays(k, 1), g++) {
    const ds = dayStats(k, list);
    tasks += ds.td;
    if (ds.n && ds.done === ds.n) full++;
    if (ds.n && (!bestDay || ds.ratio > bestDay[1])) bestDay = [k, ds.ratio];
    const r = dayRec(k);
    if (r && r._m) moods.push(r._m);
    if (restOf(k)) rests++;
  }
  return { a, b, rate, prev, best, worst, tasks, full, bestDay, rests, mood: moods.length ? moods.reduce((x, y) => x + y, 0) / moods.length : null };
}
function weekReviewHtml(off, head) {
  const share = `<div class="row-btns">${shareBtn('week', `data-off="${off}"`)}</div>`;
  const w = weekReview(off);
  if (w.rate == null) return `<p class="note">${tr("لا بيانات كافية لهذا الأسبوع.")}</p>`;
  const d = w.prev == null ? null : Math.round((w.rate - w.prev) * 100);
  const dTxt = d == null ? tr("أول أسبوع بسجل") : d > 0 ? `↑ ${pointsAr(d)}${tr(" عن الأسبوع السابق")}` : d < 0 ? `↓ ${pointsAr(-d)}${tr(" عن الأسبوع السابق")}` : tr("مثل الأسبوع السابق");
  const mood = w.mood == null ? null : MOODS[Math.max(0, Math.min(4, Math.round(w.mood) - 1))];
  const li = [];
  if (w.best) li.push(`<li><span aria-hidden="true">🏆</span>${tr("أفضل عادة: ")}<b>${esc(w.best[0].icon + ' ' + w.best[0].name)}</b> ${pct(w.best[1])}</li>`);
  if (w.worst) li.push(`<li><span aria-hidden="true">🎯</span>${tr("تحتاج اهتماماً: ")}<b>${esc(w.worst[0].icon + ' ' + w.worst[0].name)}</b> ${pct(w.worst[1])}</li>`);
  li.push(`<li><span aria-hidden="true">✅</span>${tr("أيام مكتملة: ")}<b>${w.full}</b></li>`);
  if (w.tasks) li.push(`<li><span aria-hidden="true">📝</span>${tr("مهام منجزة: ")}<b>${w.tasks}</b></li>`);
  if (w.bestDay && w.bestDay[1] > 0) li.push(`<li><span aria-hidden="true">⭐</span>${tr("أفضل يوم: ")}<b>${esc(fmtK(F_DAY, w.bestDay[0]))}</b></li>`);
  if (mood) li.push(`<li><span aria-hidden="true">${mood[1]}</span>${tr("متوسط المزاج: ")}<b>${mood[2]}</b></li>`);
  if (w.rests) li.push(`<li><span aria-hidden="true">🌴</span>${tr("أيام راحة: ")}<b>${w.rests}</b></li>`);
  return `${head || ''}<p class="wrev-range note">${esc(fmtK(F_DATE, w.a))} – ${esc(fmtK(F_DATE, w.b))}</p>
    <div class="wrev-big"><b>${pct(w.rate)}</b><span class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${dTxt}</span></div>
    <ul class="wrev-l">${li.join('')}</ul>${share}`;
}
const wrKey = a => 'naseej.wr.' + S.pid + '.' + a;
function weekReviewCard() {
  const t = todayKey(), [a] = weekRange(1), [cs] = weekRange(0);
  if (daysBetween(cs, t) > 2) return '';
  try { if (localStorage.getItem(wrKey(a))) return ''; } catch (e) { hush(e); }
  if (weekReview(1).rate == null) return '';
  return `<section class="wrev wrev--card">${weekReviewHtml(1, `<div class="wrev-h"><h2>${tr("مراجعة أسبوعك")}</h2><button type="button" class="ibtn" data-act="wr-hide" data-v="${a}" data-fk="wr-hide" aria-label="${tr("إخفاء المراجعة")}">${SV.close}</button></div>`)}</section>`;
}

function viewHabits() {
  const list = active(), arch = S.habits.filter(h => h.archived);
  let html = `<section class="section" id="habits-manage"><div class="pane-head"><h2 class="h3" style="margin:0">${tr("إدارة العادات")}</h2><div class="row-btns" style="margin:0"><button type="button" class="btn btn-primary btn-sm" data-act="add-habit" data-fk="add-habit">${SV.plus}${tr("إضافة عادة")}</button><button type="button" class="btn btn-ghost btn-sm" data-act="manage-done" data-fk="manage-done">${tr("تم")}</button></div></div>`;
  if (list.length) {
    html += `<ul class="hlist">${list.map((h, i) => `<li class="mrow c-${h.color}" data-di="${h.id}">
      ${list.length > 1 ? `<span class="grip" data-drag="sort" aria-hidden="true" title="${tr("اسحب لترتيب العادات")}">${SV.grip}</span>` : ''}
      <span class="m-ico" aria-hidden="true">${esc(h.icon)}</span>
      <div class="m-main"><p class="m-name">${esc(h.name)}</p><p class="m-meta">${esc(habitMeta(h))}</p>${h.note ? `<p class="m-note">${esc(h.note)}</p>` : ''}</div>
      <div class="m-act">
        <button type="button" class="ibtn" data-act="up" data-id="${h.id}" data-fk="up-${h.id}" aria-label="${tr("تحريك ")}${esc(h.name)}${tr(" لأعلى")}"${i === 0 ? ' disabled' : ''}>${SV.up}</button>
        <button type="button" class="ibtn" data-act="down" data-id="${h.id}" data-fk="down-${h.id}" aria-label="${tr("تحريك ")}${esc(h.name)}${tr(" لأسفل")}"${i === list.length - 1 ? ' disabled' : ''}>${SV.down}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-act="edit-habit" data-id="${h.id}" data-fk="edit-${h.id}" aria-label="${tr("تعديل ")}${esc(h.name)}">${tr("تعديل")}</button>
      </div></li>`).join('')}</ul>`;
  } else {
    html += `<div class="empty"><p>${tr("لا عادات بعد. البداية بعادة واحدة صغيرة تكفي.")}</p></div>`;
  }
  if (arch.length) {
    html += `<details class="arch"${S.ui.archOpen ? ' open' : ''}><summary data-act="arch-toggle">${tr("العادات المؤرشفة (")}${arch.length})</summary><ul class="hlist">${arch.map(h => `<li class="mrow">
      <span class="m-ico" aria-hidden="true">${esc(h.icon)}</span>
      <div class="m-main"><p class="m-name">${esc(h.name)}</p><p class="m-meta">${tr("مؤرشفة")}</p></div>
      <div class="m-act"><button type="button" class="btn btn-ghost btn-sm" data-act="restore" data-id="${h.id}" data-fk="restore-${h.id}">${tr("استعادة")}</button><button type="button" class="btn btn-danger btn-sm" data-act="purge" data-id="${h.id}" data-fk="purge-${h.id}">${tr("حذف نهائي")}</button></div></li>`).join('')}</ul></details>`;
  }
  return html + '</section>';
}

function rugCell(k, L, t, T) {
  const day = parseKey(k).getDate();
  if (k > t) return `<div class="rc is-future" aria-hidden="true"><span class="rc-n">${day}</span></div>`;
  const ds = dayStats(k, L, T);
  let art = '';
  if (ds.n) {
    if (ds.done === ds.n) art = dia(20, 20, 17, 'th-fill') + dia(20, 20, 6, 'rc-eye');
    else if (ds.ratio > 0) art = dia(20, 20, 4.5 + 10 * ds.ratio, 'th-fill');
    else art = dia(20, 20, 5, 'st-miss');
  }
  const label = fmtK(F_DATE, k) + tr("، ") + (ds.n ? `${ds.done}${tr(" من ")}${ds.n}` : tr("لا شيء مجدول"));
  const lv = ds.n ? (ds.done === ds.n ? ' lv-full' : ds.ratio > 0 ? ' lv-part' : ' lv-none') : '';
  return `<button type="button" class="rc${k === t ? ' is-today' : ''}${lv}" data-act="goto-day" data-k="${k}" data-fk="rc-${k}" aria-label="${esc(label)}"><span class="rc-n" aria-hidden="true">${day}</span><svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">${art}</svg></button>`;
}
