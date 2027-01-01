'use strict';
/* ================= goals ================= */
const GOAL_TYPES = [['num',tr("رقم مستهدف"),tr("مثل قراءة 12 كتاباً أو ادخار مبلغ")], ['steps',tr("مراحل وخطوات"),tr("تقسيم الهدف إلى خطوات صغيرة")], ['habit',tr("مرتبط بعادة"),tr("يتقدّم تلقائياً كلما أنجزت العادة")], ['tasks',tr("مرتبط بمهام"),tr("يتقدّم كلما أنجزت مهامه")]];
const GOAL_TYPE_NAME = Object.fromEntries(GOAL_TYPES.map(x => [x[0], x[1]]));
const GOAL_CATS = [['personal',tr("شخصي"),'🌱'], ['study',tr("دراسة"),'🎓'], ['health',tr("صحة"),'💪'], ['work',tr("عمل"),'💼'], ['money',tr("مالي"),'💰'], ['faith',tr("روحاني"),'🕌']];
const GOAL_CAT = Object.fromEntries(GOAL_CATS.map(x => [x[0], x]));
const GOAL_ICONS = ['🎯','🌱','🎓','💪','💼','💰','🕌','🏆','⭐','🚀','📚','📖','✍️','🧠','🗣️','🏃','🧘','🍎','❤️','🏠','✈️','📿','🎨','🎵'];
const goalList = () => (S.all[S.pid] && S.all[S.pid].goals) || [];
function setGoals(list) { slot().goals = list; persist(['goals']); }
const cleanId = v => String(v || '').replace(/[^\w-]/g, '').slice(0, 30);
const numIn = (v, lo, hi) => { const n = Math.round((+v || 0) * 100) / 100; return Math.min(hi, Math.max(lo, n)); };
function normGoal(g) {
  if (!g || typeof g !== 'object' || !String(g.name || '').trim()) return null;
  const seen = new Set();
  const steps = (Array.isArray(g.steps) ? g.steps : []).filter(x => x && String(x.t || '').trim()).slice(0, 50).map(x => {
    let id = cleanId(x.id);
    while (!id || seen.has(id)) id = 's_' + Math.random().toString(36).slice(2, 9);
    seen.add(id);
    return { id, t:String(x.t).trim().slice(0, 100), d:x.d ? 1 : 0 };
  });
  return {
    id: cleanId(g.id) || 'g_' + Math.random().toString(36).slice(2, 10),
    name: String(g.name).trim().slice(0, 60),
    icon: String(g.icon || '🎯').slice(0, 8),
    color: THREAD_IDS.includes(g.color) ? g.color : 'madder',
    cat: GOAL_CAT[g.cat] ? g.cat : 'personal',
    why: String(g.why || '').trim().slice(0, 200),
    start: KEY_RE.test(g.start) ? g.start : todayKey(),
    due: KEY_RE.test(g.due) ? g.due : '',
    type: GOAL_TYPE_NAME[g.type] ? g.type : 'steps',
    target: numIn(g.target, 1, 1e7) || 1,
    unit: String(g.unit || '').trim().slice(0, 16),
    cur: numIn(g.cur, 0, 1e7),
    steps,
    hid: cleanId(g.hid),
    doneAt: KEY_RE.test(g.doneAt) ? g.doneAt : '',
    manual: g.manual ? 1 : 0,
    keep: g.keep ? 1 : 0,
    hist: (Array.isArray(g.hist) ? g.hist : []).filter(x => Array.isArray(x) && KEY_RE.test(x[0])).slice(-60).map(x => [x[0], numIn(x[1], 0, 100)]),
    created: Number.isFinite(+g.created) && +g.created > 0 ? Math.round(+g.created) : 0
  };
}
function normGoals(v) { return Array.isArray(v) ? v.map(normGoal).filter(Boolean).slice(0, 200) : []; }
const fmtNum = n => { const r = Math.round(n * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };
function goalTasks(id) {
  const out = inboxList().filter(x => x.g === id).map(x => ({ ...x, k:'' }));
  return out.concat(allTasks().filter(x => x.g === id));
}
function habitDoneCount(h, from) {
  const t = todayKey();
  let k = from > h.start ? from : h.start, n = 0, guard = 0;
  while (k <= t && guard++ < 4000) { if (isDone(h, k)) n++; k = addDays(k, 1); }
  return n;
}
function goalProg(g) {
  let cur = 0, tot = 0;
  if (g.type === 'num') { cur = g.cur; tot = g.target; }
  else if (g.type === 'steps') { tot = g.steps.length; cur = g.steps.filter(x => x.d).length; }
  else if (g.type === 'habit') { const h = S.habits.find(x => x.id === g.hid); tot = g.target; cur = h ? habitDoneCount(h, g.start) : 0; }
  else { const ts = goalTasks(g.id); tot = ts.length; cur = ts.filter(x => x.d).length; }
  const p = tot > 0 ? Math.min(1, cur / tot) : 0;
  return { cur, tot, p };
}
function goalPace(g, pr) {
  if (!g.due || g.doneAt) return null;
  const t = todayKey(), total = Math.max(1, daysBetween(g.start, g.due));
  const el = Math.min(total, Math.max(0, daysBetween(g.start, t)));
  const left = daysBetween(t, g.due), exp = el / total;
  return { left, exp, ok: pr.p >= exp - 0.05 };
}
const daysLeftText = n => n === 0 ? tr("الموعد اليوم") : n < 0 ? tr("انتهى الموعد") : n === 1 ? tr("متبقٍ يوم واحد") : n === 2 ? tr("متبقٍ يومان") : tr("متبقٍ ") + n + (n % 100 >= 3 && n % 100 <= 10 ? tr(" أيام") : tr(" يوماً"));
function goalUnit(g) {
  if (g.type === 'num') return g.unit;
  if (g.type === 'steps') return tr("خطوات");
  if (g.type === 'habit') return tr("مرة");
  return tr("مهام");
}
/* completes a goal when it reaches 100%, and reopens it if the progress drops again */
let goalsChecking = false;
function checkGoals() {
  if (goalsChecking || !S.profile) return;
  const list = goalList();
  if (!list.length) return;
  let changed = false;
  const won = [];
  const next = list.map(g => {
    const pr = goalProg(g);
    let n = g;
    if (g.keep && pr.p < 1) n = { ...n, keep:0 };
    if (!n.doneAt && !n.keep && pr.tot > 0 && pr.p >= 1) { n = { ...n, doneAt:todayKey(), manual:0 }; won.push(n); }
    else if (n.doneAt && !n.manual && pr.p < 1) n = { ...n, doneAt:'' };
    if (n !== g) changed = true;
    return n;
  });
  if (!changed) return;
  goalsChecking = true;
  try { setGoals(next); } finally { goalsChecking = false; }
  softRender();
  if (won.length) toast(`${tr("🎉 أحسنت! أنجزت هدف «")}${won[0].name}»`);
}
let goalsCheckT = 0;
function checkGoalsSoon() { clearTimeout(goalsCheckT); goalsCheckT = setTimeout(checkGoals, 0); }
/* the old single "goal" line of a profile becomes its first goal */
function migrateGoals() {
  const ids = [];
  profilesList().forEach(([pid, d]) => {
    if (!d.profile || !d.profile.goal) return;
    if (!(d.goals && d.goals.length)) {
      d.goals = [normGoal({ id:'g_first_' + pid, name:d.profile.goal, type:'steps', start:todayKey(), created:Date.now() })].filter(Boolean);
      ids.push(docId(pid, 'goals'));
    }
    d.profile = { ...d.profile, goal:'' };
    ids.push(docId(pid, 'profile'));
  });
  if (ids.length) persistIds(ids);
}
function ringSvg(p, size) {
  const r = 26, c = 2 * Math.PI * r, off = c * (1 - p);
  return `<svg class="g-ring" viewBox="0 0 64 64" width="${size || 64}" height="${size || 64}" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="g-ring-bg"/><circle cx="32" cy="32" r="${r}" class="g-ring-fg" stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}" transform="rotate(-90 32 32)"/><text x="32" y="36.5" text-anchor="middle">${Math.round(p * 100)}${tr("٪")}</text></svg>`;
}
function goalCard(g) {
  const pr = goalProg(g), pace = goalPace(g, pr), cat = GOAL_CAT[g.cat], done = !!g.doneAt;
  const unit = goalUnit(g);
  let progTxt = pr.tot ? `${fmtNum(pr.cur)}${tr(" من ")}${fmtNum(pr.tot)}${unit ? ' ' + esc(unit) : ''}` : (g.type === 'steps' ? tr("أضف خطوات للهدف") : g.type === 'tasks' ? tr("أضف مهام للهدف") : '');
  if (g.type === 'habit' && !S.habits.some(h => h.id === g.hid)) progTxt = tr("العادة المرتبطة محذوفة. عدّل الهدف لاختيار عادة أخرى.");
  const meta = [];
  if (done) meta.push(`<span class="g-badge is-ok">${tr("أُنجز ")}${esc(fmtK(F_DATE, g.doneAt))}</span>`);
  else if (pace) {
    meta.push(`<span class="g-due">${daysLeftText(pace.left)}</span>`);
    if (pace.left >= 0 && pr.tot) meta.push(`<span class="g-badge ${pace.ok ? 'is-ok' : 'is-late'}">${pace.ok ? tr("في الطريق الصحيح") : tr("متأخر عن الخطة")}</span>`);
  }
  let need = '';
  if (!done && pace && pace.left > 0 && pr.tot && pr.cur < pr.tot) {
    const rem = pr.tot - pr.cur;
    if (g.type === 'num' || g.type === 'habit') {
      const per = rem / pace.left;
      need = per >= 1 || g.type === 'habit'
        ? `${tr("تحتاج ")}${fmtNum(per)} ${esc(unit || '')}${tr(" يومياً لتصل في الموعد")}`
        : `${tr("تحتاج ")}${fmtNum(rem / Math.max(1, pace.left / 7))} ${esc(unit || '')}${tr(" أسبوعياً لتصل في الموعد")}`;
    } else need = `${tr("تبقّى ")}${fmtNum(rem)} ${g.type === 'steps' ? tr("من الخطوات") : tr("من المهام")}${tr(" قبل الموعد")}`;
  }
  let ctl = '';
  if (!done && g.type === 'num') {
    ctl = `<div class="g-num"><button type="button" class="ibtn g-step" data-act="g-dec" data-id="${g.id}" data-fk="gdec-${g.id}" aria-label="${tr("إنقاص التقدم")}"${g.cur <= 0 ? ' disabled' : ''}>−</button>
      <input class="inp g-cur" type="number" inputmode="decimal" min="0" step="any" id="gcur-${g.id}" data-gid="${g.id}" data-fk="gcur-${g.id}" value="${fmtNum(g.cur)}" aria-label="${esc(tr("التقدم الحالي في ") + g.name)}">
      <button type="button" class="ibtn g-step" data-act="g-inc" data-id="${g.id}" data-fk="ginc-${g.id}" aria-label="${tr("زيادة التقدم")}">+</button></div>`;
  } else if (g.type === 'steps') {
    ctl = g.steps.length ? `<ul class="tlist g-steps">${g.steps.map(x => `<li class="trow${x.d ? ' is-done' : ''}"><button type="button" class="tchk" data-act="g-step" data-id="${g.id}" data-s="${x.id}" data-fk="gs-${g.id}-${x.id}" aria-pressed="${!!x.d}" aria-label="${esc(tr("إنجاز خطوة: ") + x.t)}">${SV.check}</button><span class="ttxt">${esc(x.t)}</span></li>`).join('')}</ul>` : '';
    if (!done) ctl += `<div class="task-add g-add"><input class="inp" id="gsn-${g.id}" data-fk="gsn-${g.id}" data-gstep="${g.id}" type="text" maxlength="100" autocomplete="off" placeholder="${tr("خطوة جديدة…")}" aria-label="${esc(tr("خطوة جديدة في ") + g.name)}"><button type="button" class="btn btn-ghost btn-sm" data-act="g-step-add" data-id="${g.id}" data-fk="gsa-${g.id}">${SV.plus}${tr("إضافة")}</button></div>`;
  } else if (g.type === 'tasks') {
    const ts = goalTasks(g.id).sort((a, b) => a.d - b.d);
    ctl = ts.length ? `<ul class="tlist g-steps">${ts.slice(0, 8).map(x => `<li class="trow${x.d ? ' is-done' : ''}"><button type="button" class="tchk" data-act="${x.k ? 'task-toggle' : 'inbox-done'}" data-id="${x.id}" data-k="${x.k}" data-fk="gt-${x.k}-${x.id}" aria-pressed="${!!x.d}" aria-label="${esc(tr("إنجاز مهمة: ") + x.t)}">${SV.check}</button><span class="ttxt">${esc(x.t)}</span><span class="tdate">${x.k ? esc(fmtK(F_DATE, x.k)) : tr("بلا موعد")}</span></li>`).join('')}</ul>${ts.length > 8 ? `<p class="note">${'\u0648'}${ts.length - 8}${tr(" مهام أخرى في صفحة المهام.")}</p>` : ''}` : '';
    if (!done) ctl += `<div class="task-add g-add"><input class="inp" id="gtn-${g.id}" data-fk="gtn-${g.id}" data-gtask="${g.id}" type="text" maxlength="120" autocomplete="off" placeholder="${tr("مهمة جديدة لهذا الهدف…")}" aria-label="${esc(tr("مهمة جديدة في ") + g.name)}"><button type="button" class="btn btn-ghost btn-sm" data-act="g-task-add" data-id="${g.id}" data-fk="gta-${g.id}">${SV.plus}${tr("إضافة")}</button></div>`;
  }
  return `<article class="gcard c-${g.color}${done ? ' is-done' : ''}">
    <div class="g-top">${ringSvg(pr.p)}
      <div class="g-head"><p class="g-cat">${cat[2]} ${cat[1]} · ${GOAL_TYPE_NAME[g.type]}</p><h3 class="g-name"><span aria-hidden="true">${esc(g.icon)}</span> ${esc(g.name)}</h3></div>
      <button type="button" class="btn btn-ghost btn-sm g-edit" data-act="g-edit" data-id="${g.id}" data-fk="gedit-${g.id}" aria-label="${esc(tr("تعديل ") + g.name)}">${tr("تعديل")}</button></div>
    ${g.why ? `<p class="g-why">«${esc(g.why)}»</p>` : ''}
    <div class="g-bar" aria-hidden="true"><i style="width:${Math.round(pr.p * 100)}%"></i>${pace && !done && pr.tot ? `<b style="inset-inline-start:${Math.round(Math.min(1, pace.exp) * 100)}%" title="${tr("أين يُفترض أن تكون الآن")}"></b>` : ''}</div>
    <p class="g-prog">${progTxt}</p>
    ${meta.length ? `<div class="g-meta">${meta.join('')}</div>` : ''}
    ${need ? `<p class="g-need">${need}</p>` : ''}
    ${ctl}
  </article>`;
}
function viewGoals() {
  const all = goalList(), f = S.ui.gcat || 'all';
  const act = all.filter(g => !g.doneAt), done = all.filter(g => g.doneAt).sort((a, b) => a.doneAt < b.doneAt ? 1 : -1);
  const cats = GOAL_CATS.filter(c => act.some(g => g.cat === c[0]));
  const shown = act.filter(g => f === 'all' || g.cat === f)
    .sort((a, b) => (a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : (a.created || 0) - (b.created || 0));
  const prs = act.map(goalProg), avg = act.length ? Math.round(prs.reduce((s, x) => s + x.p, 0) / act.length * 100) : 0;
  const onTrack = act.filter((g, i) => { const pc = goalPace(g, prs[i]); return pc && pc.left >= 0 && prs[i].tot && pc.ok; }).length;
  let html = `<section class="pane with-side"><div class="main-col"><div class="pane-head"><h1 class="h2">${tr("الأهداف")}</h1><button type="button" class="btn btn-primary btn-sm" data-act="g-new" data-fk="g-new">${SV.plus}${tr("هدف جديد")}</button></div>`;
  if (!all.length) {
    return html + `</div><div class="empty"><p class="g-empty-ico" aria-hidden="true">🎯</p><p>${tr("حدّد هدفاً واحداً تريد الوصول إليه، وقسّمه إلى خطوات أو اربطه بعادة أو مهام، وتابع تقدّمك نحوه.")}</p><button type="button" class="btn btn-primary" data-act="g-new">${SV.plus}${tr("إضافة أول هدف")}</button></div></section>`;
  }
  html += `<div class="sums g-sums c-madder"><div class="sum"><b>${act.length}</b><span>${tr("أهداف نشطة")}</span></div><div class="sum"><b>${avg}${tr("٪")}</b><span>${tr("متوسط التقدّم")}</span></div><div class="sum"><b>${done.length}</b><span>${tr("أهداف منجزة")}</span></div></div>`;
  if (onTrack) html += `<p class="note" style="margin-top:10px">${onTrack === 1 ? tr("هدف واحد") : onTrack === 2 ? tr("هدفان") : onTrack % 100 >= 3 && onTrack % 100 <= 10 ? onTrack + tr(" أهداف") : onTrack + tr(" هدفاً")}${tr(" في الطريق الصحيح حسب الموعد.")}</p>`;
  if (cats.length > 1) html += `<div class="chips" role="group" aria-label="${tr("تصفية حسب التصنيف")}" style="margin-top:14px"><button type="button" data-act="g-cat" data-v="all" data-fk="gc-all" aria-pressed="${f === 'all'}">${tr("الكل")}</button>${cats.map(c => `<button type="button" data-act="g-cat" data-v="${c[0]}" data-fk="gc-${c[0]}" aria-pressed="${f === c[0]}"><span aria-hidden="true">${c[2]}</span>${c[1]}</button>`).join('')}</div>`;
  html += shown.length ? goalsBody(shown) : (act.length ? ("<p class=\"note\" style=\"margin-top:14px\">" + tr("لا أهداف نشطة في هذا التصنيف.") + "</p>") : ("<p class=\"note\" style=\"margin-top:14px\">" + tr("كل أهدافك منجزة. أضف هدفاً جديداً.") + "</p>"));
  if (done.length) html += `<details class="tsec g-done"${S.ui.gDoneOpen ? ' open' : ''}><summary data-act="g-done-toggle">${tr("🏆 المنجزة (")}${done.length})</summary><div class="ggrid">${done.map(goalCard).join('')}</div></details>`;
  return html + '</div>' + goalsSide(act) + '</section>';
}
function todayGoalHtml() {
  const act = goalList().filter(g => !g.doneAt);
  if (!act.length) return '';
  const g = act.slice().sort((a, b) => (a.due || '9999') < (b.due || '9999') ? -1 : 1)[0];
  const p = Math.round(goalProg(g).p * 100);
  return `<button type="button" class="goal-chip c-${g.color}" data-act="tab" data-v="goals" data-fk="goal-chip"><span aria-hidden="true">${esc(g.icon)}</span><span class="gc-name">${esc(g.name)}</span><span class="gc-p">${p}${tr("٪")}</span></button>`;
}
function goalUpdate(id, fn) {
  setGoals(goalList().map(g => {
    if (g.id !== id) return g;
    const n = normGoal(fn({ ...g, steps:g.steps.map(x => ({ ...x })) })) || g;
    /* one point a day, for the progress curve */
    if (n.type === 'num' || n.type === 'steps') { const t = todayKey(); n.hist = n.hist.filter(x => x[0] !== t).concat([[t, Math.round(goalProg(n).p * 100)]]).slice(-60); }
    return n;
  }));
}
function goalSetCur(id, v) {
  goalUpdate(id, g => ({ ...g, cur: numIn(v, 0, 1e7) }));
  checkGoals();
  render();
}
function goalStepToggle(id, sid) {
  goalUpdate(id, g => ({ ...g, steps: g.steps.map(x => x.id === sid ? { ...x, d:x.d ? 0 : 1 } : x) }));
  checkGoals();
  render();
}
function goalStepAdd(id) {
  const inp = $('#gsn-' + id), txt = String(inp ? inp.value : '').trim();
  if (!txt) { if (inp) inp.focus(); return; }
  const g = goalList().find(x => x.id === id);
  if (!g || g.steps.length >= 50) { toast(tr("وصل عدد الخطوات إلى الحد الأعلى")); return; }
  goalUpdate(id, x => ({ ...x, steps: [...x.steps, { id:'s_' + Math.random().toString(36).slice(2, 9), t:txt.slice(0, 100), d:0 }] }));
  checkGoals();
  render();
  const i2 = $('#gsn-' + id);
  if (i2) i2.focus({ preventScroll:true });
}
function goalTaskAdd(id) {
  const inp = $('#gtn-' + id);
  if (!addInbox(inp ? inp.value : '', id)) { if (inp) inp.focus(); return; }
  checkGoals();
  render();
  const i2 = $('#gtn-' + id);
  if (i2) i2.focus({ preventScroll:true });
  toast(tr("أُضيفت المهمة إلى الهدف، وتجدها في صفحة المهام ضمن «بلا موعد»"));
}

/* ----- goal editor ----- */
let GD = null;
function openGoal(id) {
  const g = id ? goalList().find(x => x.id === id) : null;
  if (id && !g) return;
  const used = {}; goalList().forEach(x => { used[x.color] = (used[x.color] || 0) + 1; });
  const col = THREAD_IDS.reduce((b, c) => (used[c] || 0) < (used[b] || 0) ? c : b, THREAD_IDS[0]);
  const h = g ? clone(g) : { id:null, name:'', icon:'🌱', color:col, cat:'personal', why:'', start:todayKey(), due:'', type:'num', target:10, unit:'', cur:0, steps:[], hid:'', doneAt:'', manual:0, keep:0, created:0 };
  h.stepsTxt = h.steps.map(x => x.t).join('\n');
  GD = { mode: g ? 'edit' : 'add', h, iconSet: !!g };
  const d = $('#dlg-goal');
  renderGD();
  if (!d.open) d.showModal();
  const ti = $('#gd-name');
  if (ti && !g) ti.focus(); else { const cb = d.querySelector('[data-act="gd-close"]'); if (cb) cb.focus(); }
}
function closeGoal() { const d = $('#dlg-goal'); if (d.open) d.close(); GD = null; }
function renderGD(src) {
  const d = $('#dlg-goal'), b = d.querySelector('.sheet-body'), st = b ? b.scrollTop : 0;
  const fk = src && src.dataset ? src.dataset.fk : null;
  d.innerHTML = goalDialogHtml();
  const nb = d.querySelector('.sheet-body');
  if (nb) nb.scrollTop = st;
  if (fk) { const el = d.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (el) { try { el.focus({ preventScroll:true }); } catch (e) { hush(e); } } }
}
function goalDialogHtml() {
  const h = GD.h, add = GD.mode === 'add', hs = active();
  let typeFields = '';
  if (h.type === 'num') typeFields = `<div class="row2"><label class="field"><span class="lbl">${tr("الرقم المستهدف")}</span><input class="inp" id="gd-target" data-fk="gd-target" type="number" inputmode="decimal" min="1" step="any" value="${esc(String(h.target))}"></label><label class="field"><span class="lbl">${tr("الوحدة (اختياري)")}</span><input class="inp" id="gd-unit" data-fk="gd-unit" type="text" maxlength="16" placeholder="${tr("كتاب، ريال، كم…")}" value="${esc(h.unit)}"></label></div>
      <label class="field"><span class="lbl">${tr("التقدّم الحالي")}</span><input class="inp" id="gd-cur" data-fk="gd-cur" type="number" inputmode="decimal" min="0" step="any" value="${esc(String(h.cur))}"></label>`;
  else if (h.type === 'steps') typeFields = `<label class="field"><span class="lbl">${tr("الخطوات (كل خطوة في سطر)")}</span><textarea class="inp" id="gd-steps" data-fk="gd-steps" rows="5" placeholder="${tr("مثال:&#10;اختيار الدورة&#10;إنهاء الوحدة الأولى&#10;التطبيق العملي")}">${esc(h.stepsTxt)}</textarea></label><p class="note">${tr("تستطيع أيضاً إضافة الخطوات ووضع علامة الإنجاز عليها من بطاقة الهدف.")}</p>`;
  else if (h.type === 'habit') typeFields = hs.length
    ? `<label class="field"><span class="lbl">${tr("العادة")}</span><select class="inp" id="gd-hid" data-fk="gd-hid"><option value="">${tr("اختر عادة…")}</option>${hs.map(x => `<option value="${x.id}"${x.id === h.hid ? ' selected' : ''}>${esc(x.icon + ' ' + x.name)}</option>`).join('')}</select></label>
      <label class="field"><span class="lbl">${tr("عدد مرات الإنجاز المستهدف")}</span><input class="inp" id="gd-target" data-fk="gd-target" type="number" inputmode="numeric" min="1" step="1" value="${esc(String(h.target))}"></label><p class="note">${tr("يُحسب كل يوم تُنجز فيه العادة بعد بداية الهدف.")}</p>`
    : ("<p class=\"note\">" + tr("لا توجد عادات بعد. أضف عادة أولاً من صفحة العادات، أو اختر طريقة قياس أخرى.") + "</p>");
  else typeFields = ("<p class=\"note\">" + tr("بعد حفظ الهدف، أضف مهامه من بطاقته أو من صفحة المهام. يتقدّم الهدف كلما أنجزت مهمة منها.") + "</p>");
  return `<div class="sheet">
    <header class="sheet-head"><h2 id="gd-title">${add ? tr("هدف جديد") : tr("تعديل الهدف")}</h2><button type="button" class="ibtn" data-act="gd-close" aria-label="${tr("إغلاق")}">${SV.close}</button></header>
    <div class="sheet-body">
      <label class="field"><span class="lbl">${tr("الهدف")}</span><input class="inp" id="gd-name" data-fk="gd-name" type="text" maxlength="60" autocomplete="off" placeholder="${tr("مثال: قراءة 12 كتاباً هذه السنة")}" value="${esc(h.name)}"></label>
      <label class="field"><span class="lbl">${tr("لماذا هذا الهدف؟ (اختياري)")}</span><input class="inp" id="gd-why" data-fk="gd-why" type="text" maxlength="200" autocomplete="off" placeholder="${tr("دافعك الذي يذكّرك لماذا بدأت")}" value="${esc(h.why)}"></label>
      <fieldset class="field"><legend class="lbl">${tr("طريقة قياس التقدّم")}</legend><div class="types g-types">${GOAL_TYPES.map(([v, n, ds]) => `<button type="button" class="type" data-act="gd-type" data-v="${v}" data-fk="gdt-${v}" aria-pressed="${h.type === v}"><span class="t-name">${n}</span><span class="t-desc">${ds}</span></button>`).join('')}</div></fieldset>
      ${typeFields}
      <div class="row2"><label class="field"><span class="lbl">${tr("تاريخ البداية")}</span><input class="inp" type="date" id="gd-start" data-fk="gd-start" value="${h.start}"></label><label class="field"><span class="lbl">${tr("الموعد النهائي (اختياري)")}</span><input class="inp" type="date" id="gd-due" data-fk="gd-due" value="${h.due}"></label></div>
      <fieldset class="field"><legend class="lbl">${tr("التصنيف")}</legend><div class="seg">${GOAL_CATS.map(([v, n, ic]) => `<button type="button" data-act="gd-cat" data-v="${v}" data-fk="gdc-${v}" aria-pressed="${h.cat === v}"><span aria-hidden="true">${ic}</span> ${n}</button>`).join('')}</div></fieldset>
      <fieldset class="field"><legend class="lbl">${tr("الرمز")}</legend><div class="emoji-grid">${GOAL_ICONS.map((x, i) => `<button type="button" class="emo" data-act="gd-icon" data-v="${x}" data-fk="gdi-${i}" aria-pressed="${x === h.icon}">${x}</button>`).join('')}</div></fieldset>
      <fieldset class="field"><legend class="lbl">${tr("اللون")}</legend><div class="swatches">${THREADS.map(([id, nm]) => `<button type="button" class="sw c-${id}" data-act="gd-color" data-v="${id}" data-fk="gdcol-${id}" aria-pressed="${id === h.color}" aria-label="${nm}" title="${nm}"></button>`).join('')}</div></fieldset>
      <p class="err" id="gd-err" role="alert"></p>
    </div>
    <footer class="sheet-foot">${add ? '' : `<button type="button" class="btn btn-danger" data-act="gd-delete">${tr("حذف")}</button>${h.doneAt ? ("<button type=\"button\" class=\"btn btn-ghost\" data-act=\"gd-reopen\">" + tr("إعادة فتح") + "</button>") : ("<button type=\"button\" class=\"btn btn-ghost\" data-act=\"gd-complete\">" + tr("تم الإنجاز") + "</button>")}`}<button type="button" class="btn btn-primary" data-act="gd-save">${tr("حفظ الهدف")}</button></footer>
  </div>`;
}
function saveGoal() {
  if (!GD) return;
  const h = GD.h, err = $('#gd-err'), fail = (m, f) => { err.textContent = m; const i = f && $(f); if (i) i.focus(); };
  if (!String(h.name || '').trim()) return fail(tr("اسم الهدف مطلوب."), '#gd-name');
  if (!KEY_RE.test(h.start)) return fail(tr("تاريخ البداية مطلوب."), '#gd-start');
  if (h.due && h.due < h.start) return fail(tr("الموعد النهائي يلزم أن يكون بعد تاريخ البداية."), '#gd-due');
  if ((h.type === 'num' || h.type === 'habit') && !(+h.target > 0)) return fail(tr("الرقم المستهدف يلزم أن يكون أكبر من صفر."), '#gd-target');
  if (h.type === 'habit' && !active().some(x => x.id === h.hid)) return fail(tr("اختر العادة المرتبطة بالهدف."), '#gd-hid');
  const list = goalList().slice();
  if (GD.mode === 'add' && list.length >= 200) return fail(tr("وصل عدد الأهداف إلى الحد الأعلى (200)."));
  const old = h.id ? list.find(x => x.id === h.id) : null;
  const lines = String(h.stepsTxt || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 50);
  const prev = old ? old.steps : [];
  const steps = lines.map((t, i) => { const m = prev.find(x => x.t === t) || null; return { id: m ? m.id : 's_' + Math.random().toString(36).slice(2, 9) + i, t, d: m ? m.d : 0 }; });
  const n = normGoal({ ...h, steps, id: h.id || 'g_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3), created: h.created || Date.now() });
  if (!n) return fail(tr("تعذّر حفظ الهدف."));
  const i = list.findIndex(x => x.id === n.id);
  if (i >= 0) list[i] = n; else list.push(n);
  setGoals(list);
  closeGoal();
  checkGoals();
  render();
  toast(tr("تم حفظ الهدف"));
}
async function deleteGoal() {
  if (!GD || !GD.h.id) return;
  const g = goalList().find(x => x.id === GD.h.id);
  if (!g) return;
  if (!(await confirmBox(`${tr("حذف هدف «")}${g.name}${tr("»؟ تبقى المهام والعادات المرتبطة به كما هي.")}`, tr("حذف")))) return;
  setGoals(goalList().filter(x => x.id !== g.id));
  closeGoal();
  render();
  toast(tr("حُذف الهدف"));
}
function setGoalDone(on) {
  if (!GD || !GD.h.id) return;
  const id = GD.h.id;
  goalUpdate(id, g => on ? { ...g, doneAt:todayKey(), manual:1, keep:0 } : { ...g, doneAt:'', manual:0, keep:1 });
  closeGoal();
  render();
  toast(on ? tr("🎉 أحسنت! انتقل الهدف إلى المنجزة") : tr("أُعيد فتح الهدف"));
}
