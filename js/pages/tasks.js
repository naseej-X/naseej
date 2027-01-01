'use strict';
/* ================= tasks tab ================= */
function allTasks() {
  const out = [];
  for (const m of Object.values(S.logs)) for (const [k, d] of Object.entries(m)) if (d && Array.isArray(d._t)) d._t.forEach(x => out.push({ ...x, k }));
  return out.sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : 0);
}
function addTaskOn(k, txt, g, ex) {
  txt = String(txt || '').trim();
  if (!txt || !KEY_RE.test(k)) return false;
  const ts = tasksOf(k).map(x => ({ ...x }));
  if (ts.length >= 100) { toast(tr("وصل عدد مهام هذا اليوم إلى الحد الأعلى")); return false; }
  const o = { id:taskId(), t:txt.slice(0, 120), d:0, ...ex };
  if (g) o.g = g;
  ts.push(o);
  setTasks(k, ts);
  return true;
}
function moveTask(id, k) {
  const t = todayKey(), x = tasksOf(k).find(y => y.id === id);
  if (!x || k === t) return;
  setTasks(k, tasksOf(k).filter(y => y.id !== id).map(y => ({ ...y })));
  const ts = tasksOf(t).map(y => ({ ...y }));
  ts.push({ ...x, id: ts.some(y => y.id === x.id) ? 't_' + Math.random().toString(36).slice(2, 9) : x.id });
  setTasks(t, ts);
  render();
  toast(tr("نُقلت المهمة إلى اليوم"));
}
function goalTag(x) {
  if (!x.g) return '';
  const g = goalList().find(y => y.id === x.g);
  return g ? `<span class="ttag c-${g.color}" title="${esc(tr("الهدف: ") + g.name)}"><span aria-hidden="true">${esc(g.icon)}</span>${esc(g.name)}</span>` : '';
}
function tqRow(x, o) {
  o = o || {};
  return `<li class="trow${x.d ? ' is-done' : ''}${o.late ? ' is-late' : ''}">
    <button type="button" class="tchk" data-act="task-toggle" data-id="${x.id}" data-k="${x.k}" data-fk="tqc-${x.k}-${x.id}" aria-pressed="${!!x.d}" aria-label="${esc(tr("إنجاز مهمة: ") + x.t)}">${SV.check}</button>
    <span class="ttxt">${x.rid ? `<span class="trep" title="${tr("مهمة متكررة")}" aria-label="${tr("مهمة متكررة")}">${SV.repeat}</span>` : ''}${esc(x.t)}${goalTag(x)}</span>${o.date ? `<span class="tdate">${esc(fmtK(F_DATE, x.k))}</span>` : ''}${stepsBtn(x, x.k)}
    ${o.late ? `<button type="button" class="btn btn-ghost btn-sm tmove" data-act="task-move" data-id="${x.id}" data-k="${x.k}" data-fk="tqm-${x.k}-${x.id}">${tr("لليوم")}</button>` : ''}
    ${x.d ? '' : `<button type="button" class="btn btn-ghost btn-sm tmove" data-act="task-undate" data-id="${x.id}" data-k="${x.k}" data-fk="tqu-${x.k}-${x.id}" title="${tr("إزالة التاريخ")}">${tr("بلا موعد")}</button>`}
    <button type="button" class="ibtn tdel" data-act="task-del" data-id="${x.id}" data-k="${x.k}" data-fk="tqd-${x.k}-${x.id}" aria-label="${esc(tr("حذف مهمة: ") + x.t)}">${SV.close}</button>${stepsHtml(x, x.k)}</li>`;
}
/* ================= task views: one list of tasks, 17 ways to show it ================= */
/* optional task fields: i important, u urgency set by hand (1 yes, 2 no), h "HH:MM", z size l/m/s, w being worked on */
const TV_LIST = [
  ['mix', tr("مربعات وبطاقات"), tr("خانات الأولوية، ومهامها بطاقات بلون الهدف")],
  ['clean', tr("قائمة نظيفة"), tr("بسيطة وهادئة")], ['cards', tr("بطاقات ملوّنة"), tr("بلون هدفها")], ['matrix', tr("مربعات الأولوية"), tr("مهم ومستعجل")],
  ['goals', tr("حسب الهدف"), tr("مجموعات بتقدّمها")], ['focus', tr("مهمة واحدة الآن"), tr("تركيز بلا تشتّت")], ['time', tr("خط زمني"), tr("مرتبة بالساعة")],
  ['pray', tr("حسب الصلوات"), tr("يومك بين الأوقات")], ['week', tr("أسبوع كامل"), tr("سبعة أيام بصفحة")], ['board', tr("لوحة أعمدة"), tr("من عمود لعمود")],
  ['r135', tr("قاعدة 1-3-5"), tr("كبيرة ومتوسطة وصغيرة")], ['weave', tr("خيوط النسيج"), tr("تنتسج حين تنجزها")], ['notes', tr("أوراق لاصقة"), tr("ملوّنة على اللوح")],
  ['paper', tr("دفتر مسطّر"), tr("كأنك تكتب بيدك")], ['bubble', tr("فقاعات"), tr("الأهم أكبر")], ['swipe', tr("بطاقات سحب"), tr("اسحب وأنجز")], ['path', tr("مسار اليوم"), tr("محطة بعد محطة")]
];
const TV_IDS = TV_LIST.map(x => x[0]);
const TV_TIME = ['time', 'pray', 'focus', 'mix'], TV_IMP = ['mix', 'matrix', 'cards', 'bubble', 'focus'];
const tvCur = () => (S.profile && TV_IDS.includes(S.profile.tv)) ? S.profile.tv : 'mix';
function setTv(v) {
  if (!TV_IDS.includes(v) || !S.profile) return;
  S.profile.tv = v;
  persist(['profile']);
}
const goalOf = x => x.g ? goalList().find(g => g.id === x.g) : null;
const thOf = x => { const g = goalOf(x); return g ? 'c-' + g.color : 'c-none'; };
const hashN = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const thAny = x => { const g = goalOf(x); return 'c-' + (g ? g.color : THREAD_IDS[hashN(x.id) % 7]); };
const isUrgent = x => x.u ? x.u === 1 : (x.k !== 'ib' && x.k <= addDays(todayKey(), 1));
const quadOf = x => x.i ? (isUrgent(x) ? 'do' : 'plan') : (isUrgent(x) ? 'quick' : 'later');
const byWhen = (a, b) => { const p = k => k === 'ib' ? '9999' : k; return p(a.k) < p(b.k) ? -1 : p(a.k) > p(b.k) ? 1 : (a.h || '99') < (b.h || '99') ? -1 : (a.h || '99') > (b.h || '99') ? 1 : 0; };
const wideScreen = () => window.matchMedia('(min-width:760px)').matches;

/* change fields of a task; a repeating task keeps importance, time and size for its next copies too */
function taskSet(k, id, patch) {
  const x = findTask(k, id);
  if (!x) return;
  taskUpd(k, id, o => { for (const [f, v] of Object.entries(patch)) { if (v || f === 'd') o[f] = v; else delete o[f]; } return o; });
  if (x.rid && ('i' in patch || 'h' in patch || 'z' in patch)) {
    if (repList().some(r => r.id === x.rid)) setReps(repList().map(r => { const o = { ...r }; if (r.id === x.rid) ['i', 'h', 'z'].forEach(f => { if (f in patch) { if (patch[f]) o[f] = patch[f]; else delete o[f]; } }); return o; }));
  }
}
/* move a task to another day (or "ib", the undated list); returns its id there */
function taskMoveTo(k, id, to) {
  const x = findTask(k, id);
  if (!x || k === to || (to !== 'ib' && !KEY_RE.test(to))) return id;
  const dest = (to === 'ib' ? inboxList() : tasksOf(to)).map(y => ({ ...y }));
  if (dest.length >= (to === 'ib' ? 300 : 100)) { toast(tr("وصلت القائمة إلى الحد الأعلى من المهام")); return id; }
  const nid = dest.some(y => y.id === id) ? taskId() : id;
  const o = { ...x, id:nid }; delete o.k; delete o.u;
  if (to === 'ib') o.d = 0;
  dest.push(o);
  if (to === 'ib') setInbox(dest); else setTasks(to, dest);
  if (k === 'ib') setInbox(inboxList().filter(y => y.id !== id).map(y => ({ ...y }))); else setTasks(k, tasksOf(k).filter(y => y.id !== id).map(y => ({ ...y })));
  return nid;
}
function taskDrop(key, zone) {
  const i = key.indexOf('|'), k = key.slice(0, i), id = key.slice(i + 1), z = zone.slice(2), x = findTask(k, id);
  if (!x) return;
  if (zone[0] === 'q') {
    const imp = z === 'do' || z === 'plan', urg = z === 'do' || z === 'quick', auto = isUrgent({ k });
    taskSet(k, id, { i:imp ? 1 : 0, u:urg === auto ? 0 : (urg ? 1 : 2) });
  } else if (zone[0] === 'b') {
    if (z === 'done') { if (!x.d) { taskTick(k, id); return; } }
    else taskSet(k, id, { w:z === 'doing' ? 1 : 0, d:0 });
  } else if (zone[0] === 'd') taskMoveTo(k, id, z);
  else if (zone[0] === 'p') taskSet(k, id, { h:z });
  render();
}
function taskTick(k, id) { if (k === 'ib') inboxDone(id); else toggleTask(id, k); }

/* ----- shared pieces ----- */
const tkKey = x => x.k + '|' + x.id;
function tChk(x) {
  return `<button type="button" class="tck" data-act="tk-tick" data-id="${x.id}" data-k="${x.k}" data-fk="tkc-${tkKey(x)}" aria-pressed="${!!x.d}" aria-label="${esc(tr("إنجاز مهمة: ") + x.t)}">${SV.check}</button>`;
}
const tName = x => `<button type="button" class="tnm" data-act="tk-open" data-id="${x.id}" data-k="${x.k}" data-fk="tko-${tkKey(x)}">${x.i && !x.d ? ("<span class=\"tstar\" aria-label=\"" + tr("مهمة") + "\">⭐</span>") : ''}<span class="tnm-t">${esc(x.t)}</span></button>`;
const tGrip = x => `<span class="grip" data-drag="drop" aria-hidden="true" title="${tr("اسحب لنقل المهمة")}">${SV.grip}</span>`;
function tWhen(x) {
  const t = todayKey();
  if (x.k === 'ib') return tr("بلا موعد");
  if (x.k === t) return tr("اليوم");
  if (x.k === addDays(t, 1)) return tr("غداً");
  if (x.k === addDays(t, -1)) return tr("أمس");
  return fmtK(F_DATE, x.k);
}
function tChips(x, o) {
  o = o || {};
  const t = todayKey(), g = goalOf(x), ss = x.s || [], out = [];
  if (x.k !== 'ib' && x.k < t && !x.d) out.push(`<span class="tch is-late">${tr("متأخرة · ")}${esc(tWhen(x))}</span>`);
  else if (o.when && x.k !== t) out.push(`<span class="tch">${esc(tWhen(x))}</span>`);
  if (x.h && !o.noTime) out.push(`<span class="tch">${fmtTime(x.h)}</span>`);
  if (g && !o.noGoal) out.push(`<span class="tch">${esc(g.icon)} ${esc(g.name)}</span>`);
  if (x.rid) { const r = repList().find(y => y.id === x.rid); out.push(`<span class="tch"><span class="tch-r" aria-hidden="true">${SV.repeat}</span>${esc(r ? repText(r) : tr("مهمة متكررة"))}</span>`); }
  if (ss.length && !o.steps) out.push(`<span class="tch">${SV.steps}${ss.filter(y => y.d).length}/${ss.length}</span>`);
  return out.length ? `<span class="tchs">${out.join('')}</span>` : '';
}
const tSteps = x => (x.s || []).length && !x.d ? `<ul class="tmini">${x.s.map(y => `<li class="${y.d ? 'is-done' : ''}"><button type="button" class="tck tck--s" data-act="st-check" data-k="${x.k}" data-id="${x.id}" data-s="${y.id}" data-fk="tms-${tkKey(x)}-${y.id}" aria-pressed="${!!y.d}" aria-label="${esc(tr("إنجاز خطوة: ") + y.t)}">${SV.check}</button><span>${esc(y.t)}</span></li>`).join('')}</ul>` : '';
function tCard(x, o) {
  o = o || {};
  return `<li class="tcard ${thOf(x)}${x.d ? ' is-done' : ''}" data-di="${tkKey(x)}">${tChk(x)}<div class="tcard-m">${tName(x)}${tChips(x, { when:true, steps:true, ...o })}${o.noSteps ? '' : tSteps(x)}</div>${o.drag ? tGrip(x) : ''}</li>`;
}
function tLine(x, o) {
  o = o || {};
  return `<li class="tline ${thOf(x)}${x.d ? ' is-done' : ''}" data-di="${tkKey(x)}">${tChk(x)}<div class="tcard-m">${tName(x)}${o.bare ? '' : tChips(x, o)}</div>${o.drag ? tGrip(x) : ''}${o.dots ? `<button type="button" class="ibtn tdots" data-act="tk-open" data-id="${x.id}" data-k="${x.k}" aria-label="${esc(tr("تفاصيل المهمة: ") + x.t)}">⋯</button>` : ''}</li>`;
}
const tCards = (l, o) => `<ul class="tcards">${l.map(x => tCard(x, o)).join('')}</ul>`;
const tLines = (l, o) => `<ul class="tlines">${l.map(x => tLine(x, o)).join('')}</ul>`;
const tSec = (title, n, body, cls) => `<section class="tsec ${cls || ''}"><div class="tasks-head"><h2 class="ghead">${title}</h2>${n === '' ? '' : `<span class="tasks-count">${n}</span>`}</div>${body}</section>`;
function tFold(id, title, n, body, def, cls) {
  const st = S.ui.tfold || {}, open = id in st ? st[id] : !!def;
  return `<details class="tfold ${cls || ''}"${open ? ' open' : ''}><summary data-act="tk-fold" data-v="${id}" data-fk="tf-${id}"><b>${title}</b><span>${n}</span></summary><div class="tfold-b">${body}</div></details>`;
}
function tHero(c) {
  const n = c.today.length, d = c.done.length;
  return `<div class="thero"><div><span>${tr("مهام اليوم")}</span><b>${d}${tr(" من ")}${n}</b><span>${c.late.length ? `${tr("الباقي: ")}${n - d} · ${tr("المتأخرة: ")}${c.late.length}` : n && d === n ? tr("اكتملت مهام اليوم 👏") : `${tr("الباقي: ")}${n - d}`}</span></div><div class="c-madder">${ringSvg(n ? d / n : 0, 62)}</div></div>`;
}
const tEmpty = txt => `<p class="note tnone">${txt || tr("لا مهام هنا.")}</p>`;
/* sections a view does not show itself, folded underneath so no task is ever hidden */
function tRest(c, list) {
  let h = '';
  if (list.includes('late') && c.late.length) h += tFold('late', tr("متأخرة"), c.late.length, tLines(c.late, { dots:true }), true);
  if (list.includes('up') && c.up.length) h += tFold('up', tr("القادمة"), c.up.length, tLines(c.up, { when:true, dots:true }));
  if (list.includes('inbox') && c.inbox.length) h += tFold('inbox', tr("بلا موعد"), c.inbox.length, tLines(c.inbox, { dots:true }), !c.today.length && !c.late.length);
  if (list.includes('done') && c.done.length) h += tFold('done', tr("المنجزة اليوم"), c.done.length, tLines(c.done, { dots:true }));
  return h;
}
function tReps() {
  const reps = repList();
  return reps.length ? tFold('reps', tr("المهام المتكررة"), reps.length, `<ul class="tlist">${reps.map(r => `<li class="trow"><span class="trep trep--lead" aria-hidden="true">${SV.repeat}</span><span class="ttxt">${esc(r.t)}${goalTag(r)}<span class="tdate tdate--in">${esc(repText(r))}</span></span><button type="button" class="ibtn tdel" data-act="rep-del" data-id="${r.id}" data-fk="rpd-${r.id}" aria-label="${esc(tr("إيقاف تكرار: ") + r.t)}">${SV.close}</button></li>`).join('')}</ul>`) : '';
}

/* ----- the views ----- */
const QUADS = [['do', tr("سوّها الآن"), tr("مهم ومستعجل"), 'madder'], ['plan', tr("خطّط لها"), tr("مهم وغير مستعجل"), 'indigo'], ['quick', tr("خلّصها بسرعة"), tr("مستعجل وغير مهم"), 'saffron'], ['later', tr("بعدين"), tr("غير مهم وغير مستعجل"), 'kohl']];
function tvQuads(c, cards) {
  const open = [...c.late, ...c.open, ...c.up, ...c.inbox], by = { do:[], plan:[], quick:[], later:[] };
  open.forEach(x => by[quadOf(x)].push(x));
  return `<div class="quads${cards ? '' : ' quads--s'}">${QUADS.map(([id, nm, sub, col]) => {
    const l = by[id], body = l.length ? (cards ? tCards(l, { drag:true }) : tLines(l, { bare:true, drag:wideScreen() })) : tEmpty(id === 'do' ? tr("أضف نجمة ⭐ للمهمة المهمة لتظهر هنا.") : tr("لا مهام هنا."));
    const head = `<b>${nm}</b><small>${sub}</small><em>${l.length}</em>`;
    if (cards && id === 'later' && !wideScreen()) { const st = S.ui.tfold || {}, op = 'later' in st ? st.later : open.length === l.length; return `<details class="quad c-${col}" data-drop="q:${id}"${op ? ' open' : ''}><summary class="quad-h" data-act="tk-fold" data-v="later" data-fk="tf-later">${head}</summary>${body}</details>`; }
    return `<section class="quad c-${col}" data-drop="q:${id}"><h2 class="quad-h">${head}</h2>${body}</section>`;
  }).join('')}</div>`;
}
function tqForm(v) {
  const t = todayKey(), none = S.ui.tqDate === 'none', qd = KEY_RE.test(S.ui.tqDate || '') ? S.ui.tqDate : t, op = !!S.ui.tqOpts;
  const when = [[t, tr("اليوم")], [addDays(t, 1), tr("غداً")], [addDays(t, 2), tr("بعد غد")], ['none', tr("بلا موعد")]];
  if (!none && !when.some(x => x[0] === qd)) when.push([qd, fmtK(F_DATE, qd)]);
  const tg = goalList().filter(g => !g.doneAt && g.type === 'tasks');
  return `<div class="tqf"><div class="tq-add"><input class="inp" id="tq-new" data-fk="tq-new" type="text" maxlength="120" autocomplete="off" placeholder="${tr("مهمة جديدة…")}" aria-label="${tr("مهمة جديدة")}" value="${esc(S.ui.tqDraft || '')}"><button type="button" class="btn btn-primary" data-act="tq-add" data-fk="tq-add" aria-label="${tr("إضافة المهمة")}">${SV.plus}</button></div>
    <div class="seg seg--sm tq-when" role="group" aria-label="${tr("خيارات المهمة الجديدة")}">${when.map(([k, n]) => `<button type="button" data-act="tq-when" data-k="${k}" data-fk="tqw-${k}" aria-pressed="${k === 'none' ? none : !none && qd === k}">${n}</button>`).join('')}${TV_IMP.includes(v) ? `<button type="button" class="tq-imp" data-act="tq-imp" data-fk="tq-imp" aria-pressed="${!!S.ui.tqImp}">${tr("⭐ مهمة")}</button>` : ''}<button type="button" class="tq-more" data-act="tq-opts" data-fk="tq-opts" aria-expanded="${op}">${op ? tr("إخفاء الخيارات") : tr("خيارات أكثر")}</button></div>
    ${v === 'r135' ? `<div class="seg seg--sm tq-when" role="group" aria-label="${tr("حجم المهمة")}">${[['l', tr("كبيرة")], ['m', tr("متوسطة")], ['s', tr("صغيرة")]].map(([z, n]) => `<button type="button" data-act="tq-size" data-v="${z}" data-fk="tqz-${z}" aria-pressed="${S.ui.tqSize === z}">${n}</button>`).join('')}</div>` : ''}
    ${op || TV_TIME.slice(0, 2).includes(v) ? `<div class="tq-o">${op ? `<label><span class="lbl">${tr("تاريخ المهمة")}</span><input class="inp" id="tq-date" data-fk="tq-date" type="date" value="${qd}"${none ? ' disabled' : ''}></label>` : ''}<label><span class="lbl">${tr("الوقت (اختياري)")}</span><input class="inp" id="tq-time" data-fk="tq-time" type="time" value="${esc(S.ui.tqTime || '')}"></label>${op && tg.length ? `<label><span class="lbl">${tr("ربط المهمة بهدف")}</span><select class="inp" id="tq-goal" data-fk="tq-goal"><option value="">${tr("بلا هدف")}</option>${tg.map(g => `<option value="${g.id}"${S.ui.tqGoal === g.id ? ' selected' : ''}>${esc(g.icon + ' ' + g.name)}</option>`).join('')}</select></label>` : ''}${op ? `<label><span class="lbl">${tr("تكرار المهمة")}</span><select class="inp" id="tq-rep" data-fk="tq-rep">${TREPS.map(([r, n]) => `<option value="${r}"${(S.ui.tqRep || '') === r ? ' selected' : ''}>${r ? '🔁 ' : ''}${n}</option>`).join('')}</select></label>` : ''}</div>` : ''}</div>`;
}
function viewTasks() {
  const t = todayKey(), v = tvCur(), all = allTasks(), today = all.filter(x => x.k === t).sort(byWhen);
  const c = { t, today, day:KEY_RE.test(S.ui.tqDate || '') ? S.ui.tqDate : t, late:all.filter(x => x.k < t && !x.d), open:today.filter(x => !x.d), done:today.filter(x => x.d), up:all.filter(x => x.k > t && !x.d).sort(byWhen), inbox:inboxList().map(x => ({ ...x, k:'ib' })) };
  const old = all.filter(x => x.k < t && x.d && x.k >= addDays(t, -7)).reverse();
  const body = lazy('tasks', () => TV[v](c).replace('%ADD%', () => tqForm(v)), lzBox());
  S.ui.justDone = null;
  return `<section class="pane with-side tpane"><div class="main-col tv-${v}"><div class="pane-head"><h1 class="h2">${tr("المهام")}</h1><button type="button" class="btn btn-ghost btn-sm" data-act="sheet" data-v="shape" data-s="tv" data-fk="tv-pick" aria-haspopup="dialog">${SV.grid}${tr("الشكل")}</button></div>${body}<div class="tfolds">${tReps()}${old.length ? tFold('old', tr("منجزة في آخر 7 أيام"), old.length, tLines(old, { when:true, dots:true })) : ''}</div></div>${tasksSide(['mix', 'cards'].includes(v))}</section>`;
}
function tqReset() { S.ui.tqDraft = ''; S.ui.tqImp = false; S.ui.tqTime = ''; S.ui.tqSize = ''; S.ui.tqRep = ''; }
function tqAdd() {
  const t = todayKey(), inp = $('#tq-new'), txt = inp ? inp.value : S.ui.tqDraft, g = goalList().some(x => x.id === S.ui.tqGoal && !x.doneAt) ? S.ui.tqGoal : '';
  const ex = {}, rp = S.ui.tqRep || '', none = S.ui.tqDate === 'none', k0 = KEY_RE.test(S.ui.tqDate || '') ? S.ui.tqDate : t, k = !rp && k0 === t && tvCur() === 'r135' && S.ui.tqSize && sizeFull(S.ui.tqSize) ? addDays(t, 1) : k0;
  if (S.ui.tqImp) ex.i = 1;
  if (RM_RE.test(S.ui.tqTime || '')) ex.h = S.ui.tqTime;
  if (S.ui.tqSize) ex.z = S.ui.tqSize;
  const kr = none || k < t ? t : k;
  const ok = rp ? addRep(txt, g, rp, kr, ex) : none ? addInbox(txt, g, ex) : addTaskOn(k, txt, g, ex);
  if (!ok) { if (inp) inp.focus(); return; }
  tqReset();
  render();
  const i2 = $('#tq-new');
  if (i2) i2.focus({ preventScroll:true });
  toast(rp ? tr("أُضيفت مهمة متكررة: ") + repText({ r:rp, rs:kr }) : none ? tr("أُضيفت المهمة بلا موعد") : k === t ? tr("أُضيفت المهمة لليوم") : tr("أُضيفت المهمة إلى ") + fmtK(F_DATE, k));
}

function tqFocus() { const i = $('#tq-new'); if (i) { i.focus(); i.scrollIntoView({ block:'center', behavior:'smooth' }); } }
/* 1-3-5: a size that is already full for today sends the task to tomorrow */
const SIZE_CAP = { l:1, m:3, s:5 };
const sizeFull = z => { const t = todayKey(); return allTasks().filter(x => x.z === z && (x.k === t || (x.k < t && !x.d))).length >= SIZE_CAP[z]; };
function taskSize(k, id, z) {
  const full = sizeFull(z);
  taskSet(k, id, { z });
  if (full) { taskMoveTo(k, id, addDays(todayKey(), 1)); toast(tr("خانات هذا الحجم ممتلئة اليوم، فانتقلت المهمة إلى الغد")); }
  render();
}
function sizeOver() {
  const t = todayKey(), l = allTasks().filter(x => x.z && (x.k === t || (x.k < t && !x.d)));
  Object.keys(SIZE_CAP).forEach(z => { const all = l.filter(x => x.z === z); all.filter(x => !x.d).slice(-Math.max(0, all.length - SIZE_CAP[z]) || Infinity).forEach(x => taskMoveTo(x.k, x.id, addDays(t, 1))); });
  render();
  toast(tr("نُقلت المهام الزائدة إلى الغد"));
}

/* ================= undated tasks (بلا موعد) ================= */
/* tasks without a day live in their own list; ticking one off records it on the day it was done */
/* the inbox document also carries the repeat rules of recurring tasks (items with "r") */
const inboxRaw = () => (S.all[S.pid] && S.all[S.pid].inbox) || [];
const inboxList = () => inboxRaw().filter(x => !x.r);
const repList = () => inboxRaw().filter(x => x.r);
function setInbox(list) { slot().inbox = list.concat(repList().map(x => ({ ...x }))); persist(['inbox']); }
function setReps(list) { slot().inbox = inboxList().map(x => ({ ...x })).concat(list); persist(['inbox']); }
const TREPS = [['', tr("لا يتكرر")], ['d', tr("يومياً")], ['wd', tr("أيام العمل")], ['w', tr("أسبوعياً")], ['m', tr("شهرياً")]];
const TREP_IDS = ['d', 'wd', 'w', 'm'];
function repDue(r, k) {
  if (k < r.rs) return false;
  if (r.r === 'd') return true;
  if (r.r === 'wd') return WORK.includes(dowOf(k));
  if (r.r === 'w') return dowOf(k) === dowOf(r.rs);
  const dom = +r.rs.slice(8), n = daysIn(monthOf(k));
  return +k.slice(8) === Math.min(dom, n);
}
function repText(r) {
  if (r.r === 'd') return tr("كل يوم");
  if (r.r === 'wd') return tr("من الأحد إلى الخميس");
  if (r.r === 'w') return tr("كل ") + DAY_NAMES[dowOf(r.rs)];
  return tr("شهرياً يوم ") + (+r.rs.slice(8));
}
/* recurring tasks are copied into today's list once a day */
function materializeReps() {
  if (!S.profile) return;
  const reps = repList();
  if (!reps.length) return;
  const t = todayKey();
  let ts = null, ch = false;
  const next = reps.map(r => {
    if (r.rl === t || !repDue(r, t)) return r;
    ch = true;
    ts = ts || tasksOf(t).map(x => ({ ...x }));
    if (!ts.some(x => x.rid === r.id) && ts.length < 100) { const o = { id:r.id.slice(-18) + '-' + t, t:r.t, d:0, rid:r.id }; ['g', 'i', 'h', 'z'].forEach(f => { if (r[f]) o[f] = r[f]; }); ts.push(o); }
    return { ...r, rl:t };
  });
  if (!ch) return;
  if (ts) setTasks(t, ts);
  setReps(next);
}
function addRep(txt, g, r, k, ex) {
  txt = String(txt || '').trim();
  if (!txt || !TREP_IDS.includes(r)) return false;
  const reps = repList().map(x => ({ ...x }));
  if (reps.length >= 60) { toast(tr("وصل عدد المهام المتكررة إلى الحد الأعلى")); return false; }
  const o = { id:taskId(), t:txt.slice(0, 120), d:0, r, rs:k, ...ex };
  if (g) o.g = g;
  reps.push(o);
  setReps(reps);
  materializeReps();
  return true;
}
function repDel(id) {
  setReps(repList().filter(x => x.id !== id).map(x => ({ ...x })));
  render();
  toast(tr("أُوقف تكرار المهمة"));
}
/* sub-steps inside a task; k is a day key or "ib" for the undated list */
function taskUpd(k, id, fn) {
  if (k === 'ib') { setInbox(inboxList().map(x => x.id === id ? fn({ ...x, s:(x.s || []).map(y => ({ ...y })) }) : { ...x })); return; }
  setTasks(k, tasksOf(k).map(x => x.id === id ? fn({ ...x, s:(x.s || []).map(y => ({ ...y })) }) : { ...x }));
}
function findTask(k, id) { return (k === 'ib' ? inboxList() : tasksOf(k)).find(x => x.id === id); }
function stepAdd(k, id) {
  const inp = document.querySelector(`[data-stadd="${CSS.escape(k + '|' + id)}"]`);
  const txt = inp ? inp.value.trim() : '';
  if (!txt) { if (inp) inp.focus(); return; }
  const x = findTask(k, id);
  if (!x) return;
  if ((x.s || []).length >= 30) { toast(tr("وصل عدد الخطوات إلى الحد الأعلى")); return; }
  taskUpd(k, id, o => { o.s.push({ id:'s_' + Math.random().toString(36).slice(2, 9), t:txt.slice(0, 120), d:0 }); if (k !== 'ib') o.d = 0; return o; });
  render();
  const i2 = document.querySelector(`[data-stadd="${CSS.escape(k + '|' + id)}"]`);
  if (i2) i2.focus({ preventScroll:true });
}
function stepToggle(k, id, sid) {
  const x = findTask(k, id);
  if (!x) return;
  let all = false;
  taskUpd(k, id, o => { o.s = o.s.map(y => y.id === sid ? { ...y, d:y.d ? 0 : 1 } : y); all = o.s.length && o.s.every(y => y.d); if (k !== 'ib') o.d = all ? 1 : 0; return o; });
  if (all && k === 'ib') { inboxDone(id); return; }
  render();
  if (all || !((x.s || []).find(y => y.id === sid) || {}).d) fx('one');
  if (all) toast(tr("اكتملت كل الخطوات، وأُنجزت المهمة"));
}
function stepDel(k, id, sid) {
  taskUpd(k, id, o => { o.s = o.s.filter(y => y.id !== sid); if (!o.s.length) delete o.s; return o; });
  render();
}
function stepsHtml(x, k, force) {
  const key = k + '|' + x.id, open = force || (S.ui.tOpen && S.ui.tOpen[key]);
  if (!open) return '';
  const ss = x.s || [];
  return `<div class="tsteps">${ss.length ? `<ul>${ss.map(y => `<li class="${y.d ? 'is-done' : ''}"><button type="button" class="tchk tchk--s" data-act="st-check" data-k="${k}" data-id="${x.id}" data-s="${y.id}" data-fk="stc-${key}-${y.id}" aria-pressed="${!!y.d}" aria-label="${esc(tr("إنجاز خطوة: ") + y.t)}">${SV.check}</button><span class="ttxt">${esc(y.t)}</span><button type="button" class="ibtn tdel" data-act="st-del" data-k="${k}" data-id="${x.id}" data-s="${y.id}" aria-label="${esc(tr("حذف خطوة: ") + y.t)}">${SV.close}</button></li>`).join('')}</ul>` : ''}
    <div class="tsteps-add"><input class="inp" type="text" maxlength="120" autocomplete="off" placeholder="${tr("خطوة جديدة…")}" aria-label="${tr("خطوة جديدة")}" data-stadd="${esc(key)}" data-fk="sta-${key}"><button type="button" class="btn btn-ghost btn-sm" data-act="st-add" data-k="${k}" data-id="${x.id}">${SV.plus}${tr("إضافة")}</button></div></div>`;
}
function stepsBtn(x, k) {
  const ss = x.s || [], n = ss.length, dn = ss.filter(y => y.d).length, key = k + '|' + x.id;
  const open = !!(S.ui.tOpen && S.ui.tOpen[key]);
  return `<button type="button" class="tsbtn${n ? ' has' : ''}" data-act="st-open" data-k="${k}" data-id="${x.id}" data-fk="sto-${key}" aria-expanded="${open}" aria-label="${n ? esc(tr("الخطوات: ") + dn + tr(" من ") + n) : tr("إضافة خطوات")}">${SV.steps}${n ? `<span>${dn}/${n}</span>` : ''}</button>`;
}
const taskId = () => 't_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
function addInbox(txt, g, ex) {
  txt = String(txt || '').trim();
  if (!txt) return false;
  const list = inboxList().map(x => ({ ...x }));
  if (list.length >= 300) { toast(tr("وصل عدد المهام بلا موعد إلى الحد الأعلى")); return false; }
  const o = { id:taskId(), t:txt.slice(0, 120), d:0, ...ex };
  if (g) o.g = g;
  list.push(o);
  setInbox(list);
  return true;
}
function inboxDone(id) {
  const x = inboxList().find(y => y.id === id);
  if (!x) return;
  const t = todayKey(), ts = tasksOf(t).map(y => ({ ...y }));
  if (ts.length >= 100) { toast(tr("وصل عدد مهام اليوم إلى الحد الأعلى")); return; }
  setInbox(inboxList().filter(y => y.id !== id).map(y => ({ ...y })));
  ts.push({ ...x, id: ts.some(y => y.id === x.id) ? taskId() : x.id, d:1 });
  setTasks(t, ts);
  render();
  fx('one');
  toast(tr("أُنجزت المهمة وسُجّلت في اليوم"));
}
function taskToInbox(id, k) {
  const x = tasksOf(k).find(y => y.id === id);
  if (!x) return;
  const list = inboxList().map(y => ({ ...y }));
  if (list.length >= 300) { toast(tr("وصل عدد المهام بلا موعد إلى الحد الأعلى")); return; }
  setTasks(k, tasksOf(k).filter(y => y.id !== id).map(y => ({ ...y })));
  list.push({ ...x, id: list.some(y => y.id === x.id) ? taskId() : x.id, d:0 });
  setInbox(list);
  render();
  toast(tr("أصبحت المهمة بلا موعد"));
}
function inboxDel(id) {
  setInbox(inboxList().filter(y => y.id !== id).map(y => ({ ...y })));
  render();
  toast(tr("حُذفت المهمة"));
}
