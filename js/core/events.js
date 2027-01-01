'use strict';
/* ================= events ================= */
document.addEventListener('click', e => {
  const yd = e.target.closest('[data-yd]');
  if (yd) { yearPick(yd.dataset.yd); return; }
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const a = el.dataset.act, v = el.dataset.v;
  if (/^b[zs]-/.test(a)) { withPart('build', () => bzAct(a, v)); return; }
  switch (a) {
    case 'sheet-day': openSheet({ t:'day', k:el.dataset.k }); break;
    case 'as-say': openSheet({ t:'asst' }); withPart('assistant', () => asMic()); break;
    case 'trend': S.ui.trend = v; render(); break;
    case 'lang': if (v !== LANG) setLang(v); break;
    case 'tab': S.ui.tab = v; S.ui.manage = false; render(); window.scrollTo(0, 0); break;
    case 'day': if (el.dataset.k) { S.ui.day = el.dataset.k; S.ui.follow = S.ui.day === todayKey(); render(); } break;
    case 'note': { const ns = S.ui.notes || (S.ui.notes = {}); ns[el.dataset.id] = !ns[el.dataset.id]; render(); break; }
    case 'go-manage': S.ui.tab = 'today'; S.ui.manage = true; render(); { const m = document.getElementById('habits-manage'); if (m) { const y = m.getBoundingClientRect().top + window.scrollY - 90; window.scrollTo(0, Math.max(0, y)); } } break;
    case 'manage-done': S.ui.manage = false; render(); break;
    case 'rest': pickRest(S.ui.day); break;
    case 'rest-off': setDayMeta(S.ui.day, '_r', ''); render(); toast(tr("أُلغي يوم الراحة")); break;
    case 'mood': { noteFlush(); const k = S.ui.day, cur = (dayRec(k) || {})._m || 0, nv = +v; setDayMeta(k, '_m', cur === nv ? 0 : nv); render(); break; }
    case 'wr-hide': try { localStorage.setItem(wrKey(v), '1'); } catch (e) { hush(e); } render(); break;
    case 'wr-nav': S.ui.wrOff = Math.max(1, (S.ui.wrOff || 1) + (+v)); render(); break;
    case 'timer': timerOpen(el.dataset.id); break;
    case 'timer-show': timerShow(); break;
    case 'tm-close': { const d = $('#dlg-timer'); if (d.open) d.close(); tmTick(); break; }
    case 'tm-main': tmMain(); break;
    case 'tm-reset': if (TM) { TM.end = null; TM.left = TM.total; tmSave(); tmTick(); } break;
    case 'tm-cancel': { TM = null; tmSave(); const d = $('#dlg-timer'); if (d.open) d.close(); tmTick(); break; }
    case 'tm-done': tmFinish(); break;
    case 'task-move': moveTask(el.dataset.id, el.dataset.k); break;
    case 'tq-add': tqAdd(); break;
    case 'rep-del': repDel(el.dataset.id); break;
    case 'st-open': { const o = S.ui.tOpen || (S.ui.tOpen = {}), key = el.dataset.k + '|' + el.dataset.id; o[key] = !o[key]; render(); if (o[key]) { const i = document.querySelector(`[data-stadd="${CSS.escape(key)}"]`); if (i) i.focus({ preventScroll:true }); } break; }
    case 'st-add': stepAdd(el.dataset.k, el.dataset.id); break;
    case 'st-check': stepToggle(el.dataset.k, el.dataset.id, el.dataset.s); break;
    case 'st-del': stepDel(el.dataset.k, el.dataset.id, el.dataset.s); break;
    case 'tq-when': S.ui.tqDate = el.dataset.k; render(); break;
    case 'task-undate': taskToInbox(el.dataset.id, el.dataset.k); break;
    case 'sheet': openSheet({ t:v, s:SHAPES[el.dataset.s] ? el.dataset.s : 'tv' }); break;
    case 'sh-set': { const x = SHAPES[el.dataset.s]; setShape(el.dataset.s, v); if (SH) closeSheet(); render(); toast(`${x.name}: ${x.list.find(y => y[0] === v)[1]}`); break; }
    case 'hv-open': openSheet({ t:'habit', id:el.dataset.id }); break;
    case 'hv-edit': closeSheet(); openHabit(el.dataset.id); break;
    case 'g-open': openSheet({ t:'goal', id:el.dataset.id }); break;
    case 'cv-pick': calState().k = el.dataset.k; render(); break;
    case 'cv-mon': openSheet({ t:'mon', mk:el.dataset.k }); break;
    case 'as-go': asGo(+v); break;
    case 'as-done': asToggle(); break;
    case 'as-ask': withPart('assistant', () => asSend(v)); break;
    case 'as-send': asSend($('#as-in').value); break;
    case 'as-b': asPress(el.dataset.m, +v); break;
    case 'as-mic': asMic(); break;
    case 'as-help': asHelpSet(v === 'yes'); render(); renderSheet(true); toast(v === 'yes' ? tr("شكراً، هذا يساعدنا نطوّر المساعد") : tr("تمام، ما راح نرسل شي")); break;
    case 'as-mode': setAsMode(v); break;
    case 'search': openSearch(); break;
    case 'sr-all': SH.all = v; renderSheet(true); break;
    case 'share': { const o = { t:'share', c:el.dataset.c, id:el.dataset.id || '', off:+el.dataset.off || 0 }; withPart('share', () => openSheet(o)); break; }
    case 'sc-name': SH.anon = !!v; renderSheet(true); break;
    case 'sc-save': scOut(false); break;
    case 'sc-send': scOut(true); break;
    case 'sheet-close': closeSheet(); break;
    case 'mr-hide': try { localStorage.setItem(mrKey(v), '1'); } catch (x) { hush(x); } render(); break;
    case 'tk-open': openSheet({ t:'task', k:el.dataset.k, id:el.dataset.id }); break;
    case 'tk-tick': case 'tk-del': case 'tk-tomorrow': {
      const inS = SH && SH.t === 'task', k = inS ? SH.k : el.dataset.k, id = inS ? SH.id : el.dataset.id;
      if (inS) closeSheet();
      if (a === 'tk-tick') { S.ui.justDone = id; taskTick(k, id); }
      else if (a === 'tk-tomorrow') taskTomorrow(k, id);
      else if (k === 'ib') inboxDel(id); else deleteTask(id, k);
      break;
    }
    case 'td-date': tdMove(v); break;
    case 'td-mv': taskShift(+v); break;
    case 'td-set': tdPatch({ [el.dataset.f]:el.dataset.f === 'z' ? v : +v }); break;
    case 'tk-fold': { const o = S.ui.tfold || (S.ui.tfold = {}); o[v] = !el.parentElement.open; break; }
    case 'tk-tab': S.ui.tqTab = v; render(); break;
    case 'tk-week': S.ui.twOff = (S.ui.twOff || 0) + (+v); render(); break;
    case 'tk-focus': S.ui.tFocus = v; render(); window.scrollTo(0, 0); break;
    case 'tk-skip': S.ui.swIdx = (S.ui.swIdx || 0) + 1; render(); break;
    case 'tk-addon': S.ui.tqDate = el.dataset.k; render(); tqFocus(); break;
    case 'tk-size-add': S.ui.tqSize = v; S.ui.tqDate = todayKey(); render(); tqFocus(); break;
    case 'tk-size': taskSize(el.dataset.k, el.dataset.id, v); break;
    case 'tk-over': sizeOver(); break;
    case 'tq-imp': S.ui.tqImp = !S.ui.tqImp; render(); break;
    case 'tq-opts': S.ui.tqOpts = !S.ui.tqOpts; render(); break;
    case 'tq-size': S.ui.tqSize = S.ui.tqSize === v ? '' : v; render(); break;
    case 'install': if (PWA_EV) { const p = PWA_EV; PWA_EV = null; p.prompt(); p.userChoice.then(() => render(), () => render()); } break;
    case 'g-new': openGoal(null); break;
    case 'g-edit': openGoal(el.dataset.id); break;
    case 'g-cat': S.ui.gcat = v; render(); break;
    case 'g-done-toggle': S.ui.gDoneOpen = !S.ui.gDoneOpen; break;
    case 'g-inc': { const g = goalList().find(x => x.id === el.dataset.id); if (g) goalSetCur(g.id, g.cur + 1); break; }
    case 'g-dec': { const g = goalList().find(x => x.id === el.dataset.id); if (g) goalSetCur(g.id, Math.max(0, g.cur - 1)); break; }
    case 'g-step': goalStepToggle(el.dataset.id, el.dataset.s); break;
    case 'g-step-add': goalStepAdd(el.dataset.id); break;
    case 'g-task-add': goalTaskAdd(el.dataset.id); break;
    case 'gd-close': closeGoal(); break;
    case 'gd-save': saveGoal(); break;
    case 'gd-delete': deleteGoal(); break;
    case 'gd-complete': setGoalDone(true); break;
    case 'gd-reopen': setGoalDone(false); break;
    case 'gd-type': if (GD) { GD.h.type = v; if (v === 'habit' && !GD.h.hid) { const a0 = active()[0]; GD.h.hid = a0 ? a0.id : ''; } renderGD(el); } break;
    case 'gd-cat': if (GD) { GD.h.cat = v; if (!GD.iconSet && GOAL_CAT[v]) GD.h.icon = GOAL_CAT[v][2]; renderGD(el); } break;
    case 'gd-icon': if (GD) { GD.h.icon = v; GD.iconSet = true; renderGD(el); } break;
    case 'gd-color': if (GD) { GD.h.color = v; renderGD(el); } break;
    case 'cal-today': { const c = calState(); c.k = todayKey(); S.ui.wgTop = null; render(); break; }
    case 'cal-nav': if (cvCur() !== 'std') cvNav(cvCur(), +v); else calNav(+v); render(); break;
    case 'cal-view': setCalView(v); render(); break;
    case 'cal-open': case 'cal-goday': if (cvCur() !== 'std' || S.ui.tab !== 'calendar') { openSheet({ t:'day', k:el.dataset.k }); break; } { const c = calState(); c.k = el.dataset.k; setCalView('day'); render(); window.scrollTo(0, 0); break; }
    case 'ev-new': openEvent(null, null, { k: el.dataset.k ? el.dataset.k : calState().view === 'agenda' ? todayKey() : calState().k }); break;
    case 'ev-edit': openEvent(el.dataset.id, el.dataset.occ); break;
    case 'ev-slot': { const r = el.getBoundingClientRect(); const hr = Math.max(0, Math.min(23, Math.floor((e.clientY - r.top) / HOUR_H))); openEvent(null, null, { k:el.dataset.k, start:pad(hr) + ':00' }); break; }
    case 'ev-close': closeEvent(); break;
    case 'ev-color': if (ED) { ED.h.color = v; renderED(el); } break;
    case 'ev-save': saveEvent(); break;
    case 'ev-delete': deleteEvent(); break;
    case 'task-toggle': toggleTask(el.dataset.id, el.dataset.k); break;
    case 'task-del': deleteTask(el.dataset.id, el.dataset.k); break;
    case 'go-today': S.ui.day = todayKey(); S.ui.follow = true; render(); break;
    case 'tap': tapHabit(el.dataset.id, 1); break;
    case 'dec': tapHabit(el.dataset.id, -1); break;
    case 'add-habit': openHabit(null); break;
    case 'edit-habit': openHabit(el.dataset.id); break;
    case 'up': moveHabit(el.dataset.id, -1); break;
    case 'down': moveHabit(el.dataset.id, 1); break;
    case 'arch-toggle': S.ui.archOpen = !el.parentElement.open; break;
    case 'restore': { const h = S.habits.find(x => x.id === el.dataset.id); if (h) { h.archived = false; persist(['habits']); render(); toast(tr("استُعيدت العادة")); } break; }
    case 'purge': purgeHabit(el.dataset.id); break;
    case 'hd-close': closeHabit(); break;
    case 'hd-icon': if (HD) { HD.h.icon = v; renderHD(el); } break;
    case 'hd-color': if (HD) { HD.h.color = v; renderHD(el); } break;
    case 'hd-kind': if (HD) { HD.h.kind = v; if (v === 'count' && !(+HD.h.target >= 2)) HD.h.target = 8; renderHD(el); } break;
    case 'hd-days': if (HD) { HD.h.days = v === 'all' ? [...ALL] : v === 'work' ? [...WORK] : [5, 6]; renderHD(el); } break;
    case 'hd-day': if (HD) { const dd = +v, s = new Set(HD.h.days); if (s.has(dd)) s.delete(dd); else s.add(dd); HD.h.days = [...s].sort((x, y) => x - y); renderHD(el); } break;
    case 'hd-wk': if (HD) { HD.h.wk = +v && (HD.h.wk || +v); HD.h.days = [...ALL]; renderHD(el); } break;
    case 'hd-wkn': if (HD) { HD.h.wk = Math.min(6, Math.max(1, HD.h.wk + +v)); renderHD(el); } break;
    case 'hd-time': if (HD) { HD.h.time = v; renderHD(el); } break;
    case 'hd-pray': if (HD) { HD.h.pray = v; if (v) { HD.h.time = ({ fajr:'morning', dhuhr:'noon', asr:'noon', maghrib:'evening', isha:'evening' })[v]; if (HD.h.poff == null) HD.h.poff = 0; } renderHD(el); } break;
    case 'pt-locate': ptLocate(); break;
    case 'pt-asr': ptSave({ ...ptRaw(), asr:v }); render(); break;
    case 'pt-off': ptSave(null); render(); toast(tr("أُوقفت مواقيت الصلاة")); break;
    case 'pt-adj-toggle': S.ui.ptAdj = !el.parentElement.open; break;
    case 'hd-sugg': if (HD) { HD.h.wk = 0; const t = PROFILES[+el.dataset.p].habits[+el.dataset.i]; Object.assign(HD.h, { name:t.name, icon:t.icon, color:t.color, kind:t.kind || 'check', target:t.target || 8, unit:t.unit || '', days:[...(t.days || ALL)], time:t.time || 'any' }); renderHD(el); } break;
    case 'hd-save': saveHabit(); break;
    case 'hd-remind-clear': if (HD) { HD.h.remind = ''; renderHD(el); } break;
    case 'hd-remind-set': if (HD) { HD.h.remind = ({ morning:'07:00', noon:'13:00', evening:'20:00' })[HD.h.time] || '21:00'; renderHD(el); } break;
    case 'ics': downloadIcs(); break;
    case 'hd-archive': archiveHabit(); break;
    case 'hd-delete': if (HD && HD.h.id) purgeHabit(HD.h.id, true); break;
    case 'm-prev': S.ui.month = addMonths(S.ui.month, -1); render(); break;
    case 'm-next': S.ui.month = addMonths(S.ui.month, 1); render(); break;
    case 'stat': S.ui.stat = v; render(); break;
    case 'goto-day': S.ui.day = el.dataset.k; S.ui.follow = S.ui.day === todayKey(); S.ui.tab = 'today'; render(); window.scrollTo(0, 0); break;
    case 'pf-emoji': if (PE) { PE.d.avatar = { kind:'emoji', value:v }; renderPE(); } break;
    case 'pf-edit': editProfile(v); break;
    case 'pf-back': openProfiles(); break;
    case 'pf-upload': S.ui.fileFor = 'pf'; $('#file-img').click(); break;
    case 'pf-noimg': if (PE) { PE.d.avatar = { kind:'emoji', value:AV_ICONS[0] }; renderPE(); } break;
    case 'pf-type': if (PE) { PE.d.types = toggleType(PE.d.types, v); renderPE(); } break;
    case 'pf-add-all': if (PE) addSuggested(suggestedFor(PE.d.types).flatMap(g => g.hs).map(h => h.name)); break;
    case 'hijri': setPref({ hijri:!S.profile.hijri }); break;
    case 'notif-toggle': if (notifActive()) { try { localStorage.removeItem('naseej.notify'); } catch (x) { hush(x); } pushOff(); render(); toast(tr("أُوقفت التذكيرات")); } else enableNotif(); break;
    case 'pf-save': saveProfile(); break;
    case 'pf-add': addSuggested([el.dataset.name]); break;
    case 'theme': setTheme(v); render(); break;
    case 'skin': setSkin(v); render(); break;
    case 'del-profile': deleteProfile(); break;
    case 'profiles': openProfiles(); break;
    case 'profiles-close': closeProfiles(); break;
    case 'switch': switchProfile(v); break;
    case 'add-profile': startAddProfile(); break;
    case 'ob-cancel': cancelAddProfile(); break;
    case 'retry': retrySync(); break;
    case 'auth-google': authGoogle(); break;
    case 'auth-submit': authSubmit(); break;
    case 'auth-reset': authReset(); break;
    case 'auth-mode': Object.assign(S.ui.auth, { mode:v === 'signup' ? 'signup' : 'signin', err:'', info:'' }); render(); break;
    case 'auth-email': S.ui.auth.mode = introSeen() && !guestOn() ? 'signin' : 'signup'; authStep('email'); break;
    case 'auth-next': authNext(); break;
    case 'auth-back': authStep(S.ui.auth.step === 'pass' ? 'email' : 'start'); break;
    case 'data-save': dataSave(); break;
    case 'data-load': $('#file-data').click(); break;
    case 'skip': { const w = $('#view'); if (w) { w.tabIndex = -1; w.focus(); w.scrollIntoView(); } break; }
    case 'guest': case 'guest-back': signing(false); enterGuest(); break;
    case 'guest-up': guestUp(); break;
    case 'auth-eye': S.ui.auth.showPw = !S.ui.auth.showPw; render(); break;
    case 'sign-out': signOutNow(); break;
    case 'err-copy': errCopy().then(ok => toast(ok ? tr("انتسخ التقرير") : tr("ما قدرت أنسخ التقرير"))); break;
    case 'err-clear': ERRS = []; errSave(); render(); break;
    case 'del-account': deleteAccount(); break;
    case 'reload': location.reload(); break;
    case 'ob-emoji': S.ui.ob.avatar = { kind:'emoji', value:v }; render(); break;
    case 'ob-upload': S.ui.fileFor = 'ob'; $('#file-img').click(); break;
    case 'ob-noimg': S.ui.ob.avatar = { kind:'emoji', value:AV_ICONS[0] }; render(); break;
    case 'ob-type': { const ob = S.ui.ob; ob.types = toggleType(ob.types, v); const er = $('#ob-err'); if (er) er.textContent = ''; render(); break; }
    case 'ob-pick': { const ob = S.ui.ob, n = el.dataset.name; ob.picks[n] = !(ob.picks[n] !== false); render(); break; }
    case 'ob-next': obNext(); break;
    case 'ob-back': S.ui.ob.step = Math.max(1, S.ui.ob.step - 1); render(); window.scrollTo(0, 0); break;
    case 'ob-finish': obFinish(); break;
    case 'intro-next': { const ob = S.ui.ob; if (!ob) break; if ((ob.slide || 0) < 2) ob.slide = (ob.slide || 0) + 1; else { ob.step = 1; introDone(); } render(); break; }
    case 'intro-skip': if (S.ui.ob) { S.ui.ob.step = 1; introDone(); render(); } break;
  }
});
document.addEventListener('input', e => {
  const t = e.target, id = t.id;
  if (id === 'au-email' || id === 'au-pass') {
    if (id === 'au-email') S.ui.auth.email = t.value; else { AUTH_PW = t.value; const m = $('#pw-m'); if (m) m.outerHTML = pwMeter(); }
    if (S.ui.auth.err) { S.ui.auth.err = ''; const er = $('#au-err'); if (er) er.textContent = ''; }
    return;
  }
  if (id === 'ob-name' && S.ui.ob) { S.ui.ob.name = t.value; const er = $('#ob-err'); if (er) er.textContent = ''; }
  else if (id === 'pf-name' && PE) PE.d.name = t.value;
  else if (id === 'hd-name' && HD) { HD.h.name = t.value; const er = $('#hd-err'); if (er) er.textContent = ''; }
  else if (id === 'hd-target' && HD) HD.h.target = t.value;
  else if (id === 'hd-note' && HD) HD.h.note = t.value;
  else if (id === 'hd-remind' && HD) HD.h.remind = RM_RE.test(t.value) ? t.value : '';
  else if (id === 'tq-new') S.ui.tqDraft = t.value;
  else if (id === 'sr-in' && SH) searchTyped(t.value);
  else if (id === 'as-in' && SH) SH.draft = t.value;
  else if (id === 'tq-time') S.ui.tqTime = t.value;
  else if (id === 'day-note') { notePend = [t.dataset.k, t.value.trim()]; clearTimeout(noteT); noteT = setTimeout(noteFlush, 700); }
  else if (id === 'gd-name' && GD) { GD.h.name = t.value; const er = $('#gd-err'); if (er) er.textContent = ''; }
  else if (id === 'gd-why' && GD) GD.h.why = t.value;
  else if (id === 'gd-target' && GD) GD.h.target = t.value;
  else if (id === 'gd-unit' && GD) GD.h.unit = t.value;
  else if (id === 'gd-cur' && GD) GD.h.cur = t.value;
  else if (id === 'gd-steps' && GD) GD.h.stepsTxt = t.value;
  else if (id === 'gd-start' && GD) GD.h.start = t.value;
  else if (id === 'gd-due' && GD) GD.h.due = t.value;
  else if (id === 'tq-date') { if (KEY_RE.test(t.value)) S.ui.tqDate = t.value; }
  else if (id === 'ev-title' && ED) { ED.h.title = t.value; const er = $('#ev-err'); if (er) er.textContent = ''; }
  else if (id === 'ev-date' && ED) { ED.h.date = t.value; if (ED.h.allDay && KEY_RE.test(t.value) && ED.h.endDate < t.value) { ED.h.endDate = t.value; const x = $('#ev-end-date'); if (x) x.value = t.value; } }
  else if (id === 'ev-end-date' && ED) ED.h.endDate = t.value;
  else if (id === 'ev-start' && ED) { const old = ED.h.start; if (TM_RE.test(t.value)) { if (TM_RE.test(old) && TM_RE.test(ED.h.end) && mins(ED.h.end) > mins(old)) { ED.h.end = addMins(t.value, mins(ED.h.end) - mins(old)); const x = $('#ev-end'); if (x) x.value = ED.h.end; } ED.h.start = t.value; } }
  else if (id === 'ev-end' && ED) ED.h.end = t.value;
  else if (id === 'ev-place' && ED) ED.h.place = t.value;
  else if (id === 'ev-note' && ED) ED.h.note = t.value;
  else if (id === 'hd-unit' && HD) HD.h.unit = t.value;
  else if (id === 'hd-dur' && HD) HD.h.dur = t.value;
});
document.addEventListener('focusout', e => { if (e.target && e.target.id === 'day-note') noteFlush(); });
document.addEventListener('change', e => {
  const t = e.target, id = t.id;
  if (id === 'ev-allday' && ED) { ED.h.allDay = t.checked; if (!KEY_RE.test(ED.h.endDate) || ED.h.endDate < ED.h.date) ED.h.endDate = ED.h.date; renderED(t); return; }
  if (id === 'ev-rep' && ED) { ED.h.rep = t.value; return; }
  if (id === 'ev-rm' && ED) { if (t.value === '') delete ED.h.rm; else ED.h.rm = +t.value; renderED(t); return; }
  if (id === 'as-miss') { asHelpSet(t.checked); return; }
  if (id === 'gd-hid' && GD) { GD.h.hid = t.value; return; }
  if (t.dataset && t.dataset.fx) { try { localStorage.setItem('naseej.fx.' + t.dataset.fx, t.checked ? '1' : '0'); } catch (x) { hush(x); } if (t.checked) fx('one'); return; }
  if (id === 'cal-ws') { setPref({ weekStart:+t.value }); return; }
  if (id === 'tq-date') { render(); return; }
  if (id && id.startsWith('td-')) { sheetChange(id, t.value); return; }
  if (id === 'tq-goal') { S.ui.tqGoal = t.value; return; }
  if (id === 'tq-rep') { S.ui.tqRep = t.value; return; }
  if (id === 'hd-poff' && HD) { HD.h.poff = +t.value; renderHD(t); return; }
  if (id === 'pt-city') { if (t.value) ptSetCity(t.value); return; }
  if (id === 'pt-method') { ptSave({ ...ptRaw(), method:t.value }); render(); return; }
  if (t.dataset && t.dataset.ptadj) { const o = ptRaw(); o.adj = { ...(o.adj || {}), [t.dataset.ptadj]: Math.max(-30, Math.min(30, parseInt(t.value, 10) || 0)) }; ptSave(o); render(); return; }
  if (t.dataset && t.dataset.gid) { goalSetCur(t.dataset.gid, t.value); return; }
  else if (id === 'file-data') { const f = t.files && t.files[0]; t.value = ''; if (f) dataLoad(f); }
  else if (id === 'file-img') { const f = t.files && t.files[0]; t.value = ''; if (f) onImage(f); }
});
document.addEventListener('keydown', e => {
  const tg = e.target;
  if ((e.key === 'Enter' || e.key === ' ') && tg && tg.closest && tg.closest('.wh-m')) { e.preventDefault(); openSheet({ t:'mon', mk:tg.closest('.wh-m').dataset.k }); return; }
  if (e.key !== 'Enter' || e.isComposing) return;
  const id = e.target && e.target.id;
  if (id === 'as-in') { if (e.shiftKey) return; e.preventDefault(); asSend(e.target.value); return; }
  if (id === 'au-email') { e.preventDefault(); authNext(); }
  else if (id === 'au-pass') { e.preventDefault(); authSubmit(); }
  else if (id === 'hd-name' || id === 'hd-target' || id === 'hd-unit') { e.preventDefault(); saveHabit(); }
  else if (id === 'tq-new' || id === 'tq-time') { e.preventDefault(); tqAdd(); }
  else if (id === 'td-name') { e.preventDefault(); e.target.blur(); }
  else if (tg && tg.dataset && tg.dataset.stadd) { e.preventDefault(); const a = tg.dataset.stadd.split('|'); stepAdd(a[0], a[1]); }
  else if (id === 'gd-name' || id === 'gd-why') { e.preventDefault(); saveGoal(); }
  else if (tg && tg.dataset && tg.dataset.gstep) { e.preventDefault(); goalStepAdd(tg.dataset.gstep); }
  else if (tg && tg.dataset && tg.dataset.gtask) { e.preventDefault(); goalTaskAdd(tg.dataset.gtask); }
  else if ((id === 'ev-title' || id === 'ev-place') && ED) { e.preventDefault(); saveEvent(); }
  else if (id === 'ob-name') { e.preventDefault(); obNext(); }
  else if (id === 'pf-name') { e.preventDefault(); saveProfile(); }
});
/* the browser reports a closing a moment later; by then the same window may be open again with something new */
$('#dlg-habit').addEventListener('close', e => { if (e.target.open) return; HD = null; });
$('#dlg-event').addEventListener('close', e => { if (e.target.open) return; ED = null; });
$('#dlg-goal').addEventListener('close', e => { if (e.target.open) return; GD = null; });
$('#dlg-sheet').addEventListener('close', e => { if (e.target.open) return; asVoiceStop(); SH = null; });
$('#dlg-sheet').addEventListener('click', e => { if (e.target === e.currentTarget) closeSheet(); });
$('#dlg-timer').addEventListener('close', () => { if (TM && !TM.end && TM.left >= TM.total) { TM = null; tmSave(); } setTimeout(tmTick, 0); });
$('#dlg-profiles').addEventListener('click', e => { if (e.target === e.currentTarget && !PE) closeProfiles(); });
$('#dlg-profiles').addEventListener('close', () => { PE = null; });

function checkDayRollover() {
  if (S.profile && S.ui.follow && S.ui.day !== todayKey()) {
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT') && ae.type !== 'checkbox') return;
    S.ui.day = todayKey();
    S.ui.bandPrev = null;
    render();
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  checkDayRollover();
  checkReminders();
  wakeSync();
});
window.addEventListener('online', wakeSync);
window.addEventListener('offline', setStatus);
setInterval(() => { if (C.failed.size && navigator.onLine !== false) wakeSync(); }, 60000);
setInterval(checkDayRollover, 60000);
