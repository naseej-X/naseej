'use strict';
/* ================= actions ================= */
function tapHabit(id, dir) {
  const h = S.habits.find(x => x.id === id);
  if (!h) return;
  const k = S.ui.day;
  const before = dayStats(k);
  const v = getVal(k, id);
  const nv = h.kind === 'count' ? Math.max(0, v + dir) : (dir < 0 ? 0 : (v >= 1 ? 0 : 1)), was = isDone(h, k);
  setVal(k, id, nv);
  MVD = !was && isDone(h, k) && !reduceMotion() ? { id, t0:performance.now() } : null;
  render();
  const after = dayStats(k);
  if (nv > v) { if (isDone(h, k)) celebrate(before, after, k === todayKey()); else fx('one'); }
}
function moveHabit(id, d) {
  const act = active();
  const i = act.findIndex(h => h.id === id), j = i + d;
  if (i < 0 || j < 0 || j >= act.length) return;
  const a = S.habits.indexOf(act[i]), b = S.habits.indexOf(act[j]);
  [S.habits[a], S.habits[b]] = [S.habits[b], S.habits[a]];
  persist(['habits']);
  render();
}
async function purgeHabit(id, fromDialog) {
  const h = S.habits.find(x => x.id === id);
  if (!h) return;
  const ok = await confirmBox(`${tr("حذف «")}${h.name}${tr("» وكل سجلها نهائياً؟ لا يمكن التراجع عن هذا.")}${fromDialog ? tr(" ولإخفائها مع الاحتفاظ بسجلها تكفي الأرشفة.") : ''}`, tr("حذف نهائي"));
  if (!ok) return;
  if (HD && HD.h.id === id) closeHabit();
  S.habits = S.habits.filter(x => x.id !== id);
  const touched = [];
  for (const [mk, days] of Object.entries(S.logs)) {
    let ch = false;
    for (const [k, vals] of Object.entries(days)) {
      if (Object.prototype.hasOwnProperty.call(vals, id)) { delete vals[id]; ch = true; if (!Object.keys(vals).length) delete days[k]; }
    }
    if (!Object.keys(days).length) delete S.logs[mk];
    if (ch) touched.push('log-' + mk);
  }
  persist(['habits', ...touched]);
  render();
  toast(tr("حُذفت العادة نهائياً"));
}
/* ----- profile editor inside the profiles dialog; PE is the profile being edited and its unsaved draft ----- */
let PE = null;
function addSuggested(names) {
  if (!PE || !S.all[PE.pid]) return;
  const added = withPid(PE.pid, () => {
    const have = new Set(active().map(h => h.name)), out = [];
    names.forEach(n => {
      if (have.has(n)) return;
      const tpl = findTpl(n), h = tpl && habitFromTpl(tpl);
      if (h) { S.habits.push(h); have.add(n); out.push(n); }
    });
    if (out.length) { S.profile.types = normTypes(PE.d.types); persist(['habits', 'profile']); }
    return out;
  });
  if (!added.length) return;
  render();
  renderPE();
  toast(added.length === 1 ? `${tr("أُضيفت عادة «")}${added[0]}»` : `${tr("أُضيفت ")}${habitsCountText(added.length)}`);
}
function editProfile(pid) {
  if (!S.all[pid] || !S.all[pid].profile) return;
  PE = { pid, d:clone(S.all[pid].profile) };
  renderPE();
  $('#dlg-profiles .sheet-body').scrollTop = 0;
}
function renderPE() {
  if (!PE) return;
  const dl = $('#dlg-profiles'), d = PE.d, b0 = dl.querySelector('.sheet-body'), top = b0 ? b0.scrollTop : 0, fk = dl.contains(document.activeElement) ? document.activeElement.dataset.fk : '';
  const have = new Set(withPid(PE.pid, () => active().map(h => h.name)));
  const groups = suggestedFor(d.types).map(g => ({ t:g.t, hs:g.hs.filter(h => !have.has(h.name)) })).filter(g => g.hs.length);
  const nSugg = groups.reduce((n, g) => n + g.hs.length, 0);
  dl.innerHTML = `<div class="sheet"><header class="sheet-head"><h2 id="pl-title">${tr("تعديل البروفايل")}</h2><button type="button" class="ibtn" data-act="profiles-close" aria-label="${tr("إغلاق")}">${SV.close}</button></header>
    <div class="sheet-body"><div class="pe-top">${avatarHtml(d.avatar, 'av-l')}</div>
      <label class="field"><span class="lbl">${tr("الاسم")}</span><input class="inp" id="pf-name" data-fk="pf-name" type="text" maxlength="40" autocomplete="nickname" value="${esc(d.name)}"></label>
      <div class="field"><span class="lbl">${tr("الصورة")}</span>${avatarPicker(d.avatar, 'pf')}</div>
      <h3 class="pe-h">${tr("البروفايل المناسب لك")}</h3><p class="note" style="margin-bottom:10px">${tr("يمكن اختيار أكثر من نوع لنفس البروفايل، وكل نوع يقترح عاداته.")}</p>
      <div class="types" role="group" aria-label="${tr("أنواع البروفايل")}">${PROFILES.map(x => typeCard(x, d.types, 'pf-type')).join('')}</div>
      ${nSugg ? `<div class="sugg-head"><p class="note">${tr("عادات مقترحة من الأنواع المختارة:")}</p>${nSugg > 1 ? `<button type="button" class="btn btn-primary btn-sm" data-act="pf-add-all" data-fk="pf-add-all">${SV.plus}${tr("إضافة الكل (")}${nSugg})</button>` : ''}</div>` + groups.map(g => `<p class="pick-head">${g.t.icon} ${g.t.name}</p><ul class="picks">${g.hs.map(h => `<li class="pick"><span class="h-ico" aria-hidden="true">${h.icon}</span><span class="p-txt"><span>${esc(h.name)}</span><span class="p-meta">${esc(habitMeta(h))}</span></span><button type="button" class="btn btn-ghost btn-sm" data-act="pf-add" data-name="${esc(h.name)}" data-fk="pf-add-${esc(h.name)}" aria-label="${tr("إضافة ")}${esc(h.name)}">${tr("إضافة")}</button></li>`).join('')}</ul>`).join('') : ''}
    </div>
    <footer class="sheet-foot"><button type="button" class="btn btn-ghost" data-act="pf-back">${tr("رجوع")}</button><button type="button" class="btn btn-danger" data-act="del-profile" data-fk="del-profile">${tr("حذف")}</button><button type="button" class="btn btn-primary" data-act="pf-save" data-fk="pf-save">${tr("حفظ البروفايل")}</button></footer></div>`;
  dl.querySelector('.sheet-body').scrollTop = top;
  if (fk) { const e = dl.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (e) e.focus({ preventScroll:true }); }
}
function saveProfile() {
  if (!PE || !S.all[PE.pid]) return;
  const { pid, d } = PE, name = String(d.name || '').trim();
  if (!name) { toast(tr("الاسم مطلوب لحفظ البروفايل")); const i = $('#pf-name'); if (i) i.focus(); return; }
  /* only what this form edits, so a change synced meanwhile is kept */
  S.all[pid].profile = normProfile({ ...S.all[pid].profile, name, avatar:clone(d.avatar), types:[...d.types] });
  persistIds([docId(pid, 'profile')]);
  render();
  openProfiles();
  toast(tr("تم حفظ البروفايل"));
}

/* ----- habit dialog ----- */
let HD = null;
function openHabit(id) {
  const h = id ? S.habits.find(x => x.id === id) : null;
  HD = { mode: h ? 'edit' : 'add', h: h ? clone(h) : { id:null, name:'', note:'', remind:'', icon:'📖', color:pickColor(), kind:'check', target:8, unit:'', days:[...ALL], time:'any', start:todayKey(), archived:false } };
  if (HD.h.kind !== 'count' && HD.h.target < 2) HD.h.target = 8;
  const d = $('#dlg-habit');
  renderHD();
  if (!d.open) d.showModal();
  const nameInp = $('#hd-name');
  if (nameInp && !h) nameInp.focus();
  else { const b = d.querySelector('.sheet-body'); if (b) b.scrollTop = 0; const c = d.querySelector('[data-act="hd-close"]'); if (c) c.focus(); }
}
function closeHabit() { const d = $('#dlg-habit'); if (d.open) d.close(); HD = null; }
function renderHD(srcEl) {
  const d = $('#dlg-habit');
  const body = d.querySelector('.sheet-body');
  const st = body ? body.scrollTop : 0;
  const fk = srcEl && srcEl.dataset ? srcEl.dataset.fk : null;
  d.innerHTML = habitDialogHtml();
  const nb = d.querySelector('.sheet-body');
  if (nb) nb.scrollTop = st;
  if (fk) { const el = d.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (el) { try { el.focus({ preventScroll:true }); } catch (e) { hush(e); } } }
}
function habitDialogHtml() {
  const h = HD.h, add = HD.mode === 'add', isC = h.kind === 'count';
  let sugg = '';
  if (add) {
    const have = new Set(active().map(x => x.name)), seen = new Set(), out = [];
    const mine = new Set((S.profile && S.profile.types) || []);
    PROFILES.map((p, pi) => ({ p, pi })).sort((a, b) => (mine.has(b.p.id) ? 1 : 0) - (mine.has(a.p.id) ? 1 : 0) || a.pi - b.pi).forEach(({ p, pi }) => p.habits.forEach((t, ti) => {
      if (have.has(t.name) || seen.has(t.name)) return;
      seen.add(t.name);
      out.push(`<button type="button" data-act="hd-sugg" data-p="${pi}" data-i="${ti}" data-fk="hd-sugg-${pi}-${ti}"><span aria-hidden="true">${t.icon}</span>${esc(t.name)}</button>`);
    }));
    if (out.length) sugg = `<div class="field" style="margin-top:6px"><span class="lbl">${tr("اقتراحات سريعة")}</span><div class="sugg">${out.join('')}</div></div>`;
  }
  return `<div class="sheet">
    <header class="sheet-head"><h2 id="hd-title">${add ? tr("عادة جديدة") : tr("تعديل العادة")}</h2><button type="button" class="ibtn" data-act="hd-close" aria-label="${tr("إغلاق")}">${SV.close}</button></header>
    <div class="sheet-body">
      ${sugg}
      <label class="field"><span class="lbl">${tr("اسم العادة")}</span><input class="inp" id="hd-name" data-fk="hd-name" type="text" maxlength="40" autocomplete="off" placeholder="${tr("مثال: قراءة 10 صفحات")}" value="${esc(h.name)}"></label>
      <label class="field"><span class="lbl">${tr("الوصف أو التفاصيل (اختياري)")}</span><textarea class="inp" id="hd-note" data-fk="hd-note" rows="3" maxlength="300" placeholder="${tr("مثال: بعد صلاة الفجر مباشرة، 10 صفحات في مكان هادئ")}">${esc(h.note || '')}</textarea></label>
      <fieldset class="field"><legend class="lbl">${tr("الرمز")}</legend><div class="emoji-grid">${HABIT_ICONS.map((x, i) => `<button type="button" class="emo" data-act="hd-icon" data-v="${x}" data-fk="hd-icon-${i}" aria-pressed="${x === h.icon}">${x}</button>`).join('')}</div></fieldset>
      <fieldset class="field"><legend class="lbl">${tr("لون الخيط")}</legend><div class="swatches">${THREADS.map(([id, nm]) => `<button type="button" class="sw c-${id}" data-act="hd-color" data-v="${id}" data-fk="hd-color-${id}" aria-pressed="${id === h.color}" aria-label="${nm}" title="${nm}"></button>`).join('')}</div></fieldset>
      <fieldset class="field"><legend class="lbl">${tr("طريقة التسجيل")}</legend><div class="seg">
        <button type="button" data-act="hd-kind" data-v="check" data-fk="hd-kind-check" aria-pressed="${!isC}">${tr("إنجاز مرة واحدة")}</button>
        <button type="button" data-act="hd-kind" data-v="count" data-fk="hd-kind-count" aria-pressed="${isC}">${tr("عدد مستهدف")}</button></div>
        ${isC ? `<div class="row2"><label class="field"><span class="lbl">${tr("الهدف اليومي")}</span><input class="inp" id="hd-target" data-fk="hd-target" type="number" inputmode="numeric" min="1" max="999" value="${esc(h.target)}"></label><label class="field"><span class="lbl">${tr("الوحدة")}</span><input class="inp" id="hd-unit" data-fk="hd-unit" type="text" maxlength="16" placeholder="${tr("أكواب، صفحات…")}" value="${esc(h.unit)}"></label></div>` : ''}
      </fieldset>
      <fieldset class="field"><legend class="lbl">${tr("متى تسويها؟")}</legend>
        <div class="seg hd-wk"><button type="button" data-act="hd-wk" data-v="0" data-fk="hd-wk-0" aria-pressed="${!h.wk}">${tr("أيام محددة")}</button><button type="button" data-act="hd-wk" data-v="3" data-fk="hd-wk-1" aria-pressed="${!!h.wk}">${tr("عدد في الأسبوع")}</button></div>
        ${h.wk ? `<div class="wk-set"><button type="button" class="ibtn" data-act="hd-wkn" data-v="-1" data-fk="hd-wkn-d" aria-label="${tr("أقل")}"${h.wk <= 1 ? ' disabled' : ''}>−</button><p role="status"><b>${h.wk}</b><span>${timesWk(h.wk).replace(/^\d+ /, '')}</span></p><button type="button" class="ibtn" data-act="hd-wkn" data-v="1" data-fk="hd-wkn-u" aria-label="${tr("أكثر")}"${h.wk >= 6 ? ' disabled' : ''}>+</button></div><p class="note">${tr("سوّها بأي يوم يناسبك. إذا كمّلت العدد، باقي أيام الأسبوع ما تنقص عليك.")}</p>` : `
        <div class="presets"><button type="button" data-act="hd-days" data-v="all" data-fk="hd-days-all">${tr("كل يوم")}</button><button type="button" data-act="hd-days" data-v="work" data-fk="hd-days-work">${tr("من الأحد إلى الخميس")}</button><button type="button" data-act="hd-days" data-v="weekend" data-fk="hd-days-weekend">${tr("الجمعة والسبت")}</button></div>
        <div class="seg seg--days">${orderDays(curWeekStart()).map(dd => `<button type="button" data-act="hd-day" data-v="${dd}" data-fk="hd-day-${dd}" aria-pressed="${h.days.includes(dd)}">${DAY_SHORT[dd]}</button>`).join('')}</div>`}
      </fieldset>
      ${h.pray ? '' : `<fieldset class="field"><legend class="lbl">${tr("وقت العادة")}</legend><div class="seg">${TIMES.map(([id, nm]) => `<button type="button" data-act="hd-time" data-v="${id}" data-fk="hd-time-${id}" aria-pressed="${h.time === id}">${nm}</button>`).join('')}</div></fieldset>`}
      <fieldset class="field"><legend class="lbl">${tr("مرتبطة بصلاة (اختياري)")}</legend><div class="seg seg--wrap"><button type="button" data-act="hd-pray" data-v="" data-fk="hd-pray-none" aria-pressed="${!h.pray}">${tr("بلا")}</button>${PRAYERS.map(([id, nm]) => `<button type="button" data-act="hd-pray" data-v="${id}" data-fk="hd-pray-${id}" aria-pressed="${h.pray === id}">${nm}</button>`).join('')}</div>
        ${h.pray ? `<label class="field" style="margin-top:10px"><span class="lbl">${tr("التوقيت")}</span><select class="inp" id="hd-poff" data-fk="hd-poff">${PT_OFFS.map(o => `<option value="${o}"${(+h.poff || 0) === o ? ' selected' : ''}>${esc(prayRelText(h.pray, o))}</option>`).join('')}</select></label>
        <p class="note">${prayTimes(todayKey()) ? `${tr("اليوم: ")}${esc(fmtMin(habitPrayMin(h, todayKey())))}${tr(". يتحرك التذكير مع وقت الصلاة كل يوم.")}` : tr("حدّد مدينتك من «مواقيت الصلاة» في التقويم ليعمل التذكير.")}</p>` : ''}</fieldset>
      ${h.pray ? '' : `<fieldset class="field"><legend class="lbl">${tr("وقت التذكير (اختياري)")}</legend><div class="rm-row"><input class="inp" type="time" id="hd-remind" data-fk="hd-remind" value="${esc(h.remind || '')}" aria-label="${tr("وقت التذكير")}">${h.remind ? ("<button type=\"button\" class=\"btn btn-ghost btn-sm\" data-act=\"hd-remind-clear\" data-fk=\"hd-remind-clear\">" + tr("بدون تذكير") + "</button>") : `<button type="button" class="btn btn-ghost btn-sm" data-act="hd-remind-set" data-fk="hd-remind-set">${({ morning:tr("7 ص"), noon:tr("1 م"), evening:tr("8 م") })[h.time] || tr("9 م")}</button>`}</div></fieldset>`}
      <label class="field"><span class="lbl">${tr("مدة المؤقت بالدقائق (اختياري)")}</span><input class="inp" id="hd-dur" data-fk="hd-dur" type="number" inputmode="numeric" min="0" max="600" placeholder="${durOf({ name:h.name }) ? tr("تلقائياً ") + durOf({ name:h.name }) : tr("مثال: 20")}" value="${h.dur ? esc(h.dur) : ''}"></label>
      <p class="err" id="hd-err" role="alert"></p>
    </div>
    <footer class="sheet-foot">${add ? '' : ("<button type=\"button\" class=\"btn btn-danger\" data-act=\"hd-delete\" aria-label=\"" + tr("حذف العادة") + "\">" + tr("حذف") + "</button><button type=\"button\" class=\"btn btn-ghost\" data-act=\"hd-archive\" aria-label=\"" + tr("أرشفة العادة") + "\">" + tr("أرشفة") + "</button>")}<button type="button" class="btn btn-primary" data-act="hd-save">${tr("حفظ العادة")}</button></footer>
  </div>`;
}
function saveHabit() {
  if (!HD) return;
  const h = HD.h, err = $('#hd-err');
  const name = String(h.name || '').trim();
  if (!name) { err.textContent = tr("اسم العادة مطلوب."); const i = $('#hd-name'); if (i) i.focus(); return; }
  if (!h.days.length) { err.textContent = tr("يلزم اختيار يوم واحد على الأقل."); return; }
  if (h.kind === 'count') {
    const tg = parseInt(h.target, 10);
    if (!(tg >= 1 && tg <= 999)) { err.textContent = tr("الهدف اليومي رقم من 1 إلى 999."); const i = $('#hd-target'); if (i) i.focus(); return; }
    h.target = tg;
  }
  h.name = name;
  h.note = String(h.note || '').trim();
  if (HD.mode === 'add') {
    h.id = newId();
    h.start = todayKey();
    const n = normHabit(h);
    if (n) S.habits.push(n);
  } else {
    const i = S.habits.findIndex(x => x.id === h.id);
    const n = normHabit(h);
    if (i >= 0 && n) S.habits[i] = n;
  }
  persist(['habits']);
  closeHabit();
  render();
  toast(tr("تم حفظ العادة"));
}
function archiveHabit() {
  if (!HD) return;
  const h = S.habits.find(x => x.id === HD.h.id);
  if (!h) return;
  h.archived = true;
  persist(['habits']);
  closeHabit();
  render();
  toast(tr("أُرشفت العادة، ويمكن استعادتها من قائمة العادات المؤرشفة"));
}

/* ----- onboarding ----- */
function obNext() {
  const ob = S.ui.ob, err = $('#ob-err');
  if (ob.step === 1 && !ob.name.trim()) { if (err) err.textContent = tr("الاسم مطلوب للمتابعة."); const i = $('#ob-name'); if (i) i.focus(); return; }
  if (ob.step === 2 && !ob.types.length) { if (err) err.textContent = tr("يلزم اختيار نوع واحد على الأقل للمتابعة."); return; }
  if (ob.step === 2 && !suggestedFor(ob.types).length) return obFinish();
  ob.step = Math.min(3, ob.step + 1);
  render();
  window.scrollTo(0, 0);
}
function obFinish() {
  const ob = S.ui.ob;
  if (!ob) return;
  const name = ob.name.trim();
  if (!name) { ob.step = 1; render(); return; }
  const types = normTypes(ob.types);
  if (!ob.adding) {
    if (S.all[S.pid] && !S.all[S.pid].profile) delete S.all[S.pid];
    S.pid = newPid();
  }
  S.profile = normProfile({ name, avatar:ob.avatar, types, goal:ob.goal.trim(), weekStart:ob.weekStart, hijri:ob.hijri, created:todayKey(), createdAt:Date.now() });
  S.habits = suggestedFor(types).flatMap(g => g.hs).filter(h => ob.picks[h.name] !== false).map(habitFromTpl).filter(Boolean);
  S.logs = {};
  S.ui.ob = null;
  setActive(S.pid);
  persist(['profile', 'habits']);
  render();
  window.scrollTo(0, 0);
  toast(ob.adding ? `${tr("تم إنشاء بروفايل «")}${name}»` : tr("تم حفظ البروفايل"));
}

/* ----- switching, adding and deleting profiles ----- */
function profilesDialogHtml() {
  const list = profilesList(), t = todayKey();
  const rows = list.map(([pid, d]) => {
    const st = withPid(pid, () => dayStats(t));
    const isCur = pid === S.pid;
    const prog = st.n ? `${tr("اليوم ")}${st.done}${tr(" من ")}${st.n}` : tr("لا عادات اليوم");
    return `<li class="prow-li"><button type="button" class="prow" data-act="switch" data-v="${pid}"${isCur ? ' aria-current="true"' : ''}>${avatarHtml(d.profile.avatar, 'av-p')}<span class="prow-txt"><span class="prow-name">${esc(d.profile.name)}</span><span class="prow-meta">${prog}${tr("، ")}${esc(typesLabel(d.profile.types))}</span></span>${isCur ? '<span class="prow-mark" aria-hidden="true"></span>' : ''}</button><button type="button" class="ibtn" data-act="pf-edit" data-v="${pid}" aria-label="${esc(tr("تعديل بروفايل: ") + d.profile.name)}">${SV.pen}</button></li>`;
  }).join('');
  const canAdd = list.length < MAX_PROFILES;
  const where = S.sync.mode === 'cloud' ? tr("وكلها محفوظة في حسابك") : tr("وكلها محفوظة على هذا المتصفح");
  return `<div class="sheet">
    <header class="sheet-head"><h2 id="pl-title">${tr("البروفايلات")}</h2><button type="button" class="ibtn" data-act="profiles-close" aria-label="${tr("إغلاق")}">${SV.close}</button></header>
    <div class="sheet-body"><ul class="plist">${rows}</ul>
      <p class="note" style="margin-top:12px">${canAdd ? `${tr("لكل بروفايل عاداته وسجله الخاص، ")}${where}.` : `${tr("وصل عدد البروفايلات إلى الحد الأعلى (")}${MAX_PROFILES}).`}</p></div>
    <footer class="sheet-foot"><button type="button" class="btn btn-primary" data-act="add-profile"${canAdd ? '' : ' disabled'}>${SV.plus}${tr("إضافة بروفايل")}</button></footer>
  </div>`;
}
function openProfiles() {
  const d = $('#dlg-profiles');
  PE = null;
  d.innerHTML = profilesDialogHtml();
  if (!d.open) d.showModal();
  const c = d.querySelector('.prow[aria-current="true"]') || d.querySelector('.prow');
  if (c) c.focus();
}
function closeProfiles() { const d = $('#dlg-profiles'); if (d.open) d.close(); }
function switchProfile(pid) {
  closeProfiles();
  if (!pid || pid === S.pid || !S.all[pid] || !S.all[pid].profile) return;
  setActive(pid);
  render();
  window.scrollTo(0, 0);
  toast(`${tr("تم التبديل إلى بروفايل «")}${S.profile.name}»`);
}
function startAddProfile() {
  closeProfiles();
  if (profilesList().length >= MAX_PROFILES) return;
  const base = S.profile;
  S.ui.ob = newOb({ avatar:{ kind:'emoji', value:nextAvatar() }, weekStart: base ? base.weekStart : 0, hijri: base ? base.hijri : true, adding:true, prevPid:S.pid });
  S.pid = newPid();
  render();
  window.scrollTo(0, 0);
  const i = $('#ob-name');
  if (i) i.focus();
}
function cancelAddProfile() {
  const ob = S.ui.ob;
  if (!ob || !ob.adding) return;
  if (S.all[S.pid] && !S.all[S.pid].profile) delete S.all[S.pid];
  S.pid = ob.prevPid;
  S.ui.ob = null;
  S.ui.bandPrev = null;
  render();
  window.scrollTo(0, 0);
}
async function deleteProfile() {
  if (!PE || !S.all[PE.pid]) return;
  const pid = PE.pid, name = S.all[pid].profile.name, cur = pid === S.pid;
  const others = profilesList().length - 1;
  const ok = await confirmBox(`${tr("سيُحذف بروفايل «")}${name}${tr("» مع كل عاداته وسجله نهائياً")}${others ? tr("، وتبقى البروفايلات الأخرى كما هي") : ''}.`, tr("حذف البروفايل"));
  if (!ok) return;
  const ids = [...new Set([...docIdsOf(pid), ...[...C.srv.keys()].filter(id => parseDocId(id).pid === pid)])];
  closeProfiles();
  delete S.all[pid];
  const rest = profilesList();
  if (rest.length) { if (cur) setActive(rest[0][0]); }
  else {
    S.pid = 'main';
    try { localStorage.removeItem(activeKey()); } catch (e) { hush(e); }
    Object.assign(S.ui, { ob:null, tab:'home', day:todayKey(), follow:true, bandPrev:null, bandIntro:false });
  }
  persistIds(ids);
  render();
  window.scrollTo(0, 0);
  toast(`${tr("حُذف بروفايل «")}${name}»`);
}

/* ----- images, backup, wipe ----- */
function readImage(file) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error('type'));
    const fr = new FileReader();
    fr.onerror = () => rej(new Error('read'));
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const N = 192, c = document.createElement('canvas');
          c.width = c.height = N;
          const g = c.getContext('2d');
          const m = Math.min(img.naturalWidth, img.naturalHeight);
          if (!m) return rej(new Error('size'));
          g.fillStyle = '#ffffff';
          g.fillRect(0, 0, N, N);
          g.drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, N, N);
          res(c.toDataURL('image/jpeg', 0.86));
        } catch (e) { rej(e); }
      };
      img.onerror = () => rej(new Error('decode'));
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
async function onImage(file) {
  try {
    const url = await readImage(file);
    if (S.ui.fileFor === 'ob' && S.ui.ob) S.ui.ob.avatar = { kind:'image', value:url };
    else if (S.ui.fileFor === 'pf' && PE) { PE.d.avatar = { kind:'image', value:url }; renderPE(); return; }
    render();
  } catch (e) {
    toast(tr("تعذّرت قراءة الصورة. الأنسب صورة بصيغة JPG أو PNG."));
  }
}
