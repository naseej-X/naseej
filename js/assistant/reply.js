'use strict';
function sheetAsst() {
  if (AS.pid !== S.pid) AS = { sel:null, log:[], pend:null, add:null, pid:S.pid };
  const c = asCur(), x = c.x, md = asMode();
  if (!AS.log.length) {
    const N = asNotices(), H = nowMin();
    asPush({ t:`${H < 720 ? tr("صباح الخير ☀️") : H < 1020 ? tr("هلا فيك 👋") : tr("مساء الخير 🌙")}\n${asBrief(todayKey())}${N.length ? '\n' + N.join('\n') : ''}` });
  }
  const card = x ? `<div class="as-c"><small>${x.now ? tr("الآن") : x.done || x.past ? tr("سابق") : tr("التالي")}</small><b>${esc(x.t)}</b><div class="as-l"><i style="width:${asProg(x)}%"></i></div><div class="as-w"><span>${esc(asSub(x))}</span><span>${x.all ? tr("طوال اليوم") : esc(fmtTime(hm(x.s)))}</span></div><div class="as-k">${asBtns(c, 'asc-')}</div></div>` : '';
  const log = AS.log.map(m => {
    const ev = m.ev && !(m.btns && m.btns.some(b => b.go)) && evList().some(e => e.id === m.ev[0]) ? `<button type="button" data-act="ev-edit" data-id="${m.ev[0]}" data-occ="${m.ev[1]}">${tr("فتح الموعد")}</button>` : '';
    const bs = m.btns && !m.used ? m.btns.map((b, i) => b.h ? `<a class="${b.p ? 'p' : ''}" href="${esc(b.h)}">${esc(b.l)}</a>` : `<button type="button" class="${b.p ? 'p' : b.d ? 'd' : ''}" data-act="as-b" data-m="${m.id}" data-v="${i}" data-fk="asb-${m.id}-${i}">${esc(b.l)}</button>`).join('') : '';
    const nw = Date.now() - m.at < 200 ? ' is-in' : '';
    return `<div class="as-g${m.me ? ' me' : ''}${nw}">${esc(m.t).replace(/\n/g, '<br>')}</div>${ev || bs ? `<div class="as-bs${nw}">${ev}${bs}</div>` : ''}`;
  }).join('');
  const qs = [tr("ملخص يومي"), tr("وش عندي بكرة؟"), tr("متى وقتي فاضي؟"), tr("رتّب يومي"), tr("وش باقي من عاداتي؟"), tr("أهدافي")], on = !!ASV;
  return [tr("مساعد نسيج"), `${card}<div class="as-log" id="as-log" aria-live="polite">${log}</div>${AS.ask && !asHelp() ? `<div class="as-hp"><b>${tr("تسمح نرسل الجمل اللي ما فهمتها لتطوير المساعد؟")}</b><p>${tr("مثل: ")}«${esc(AS.ask)}»</p><p>${tr("بدون اسمك ولا حسابك. لو كتبت اسماً داخل الجملة ينرسل معها، وممكن نراجعها بأدوات ذكاء اصطناعي.")} <a href="${PRIVACY_URL}" target="_blank" rel="noopener">${tr("التفاصيل")}</a></p><div><button type="button" class="btn btn-ghost btn-sm" data-act="as-help" data-v="yes" data-fk="as-hy">${tr("أسمح")}</button><button type="button" class="btn btn-ghost btn-sm" data-act="as-help" data-v="no" data-fk="as-hn">${tr("لا أسمح")}</button></div></div>` : ''}<div class="as-q">${qs.map((q, i) => `<button type="button" data-act="as-ask" data-v="${esc(q)}" data-fk="asq-${i}">${q}</button>`).join('')}</div><p class="note as-pv">${DESK ? tr("يفهمك داخل جهازك، وصوتك يتحوّل إلى كلام داخل الجهاز ولا ينرسل. ") : tr("يفهمك داخل جهازك، بلا ذكاء اصطناعي. الصوت فقط يحوّله متصفحك إلى كلام. ")}<button type="button" data-act="as-mode" data-v="${md === 'mini' ? 'bar' : 'mini'}">${md === 'mini' ? tr("أظهر الشريط") : tr("صغّره إلى دائرة")}</button></p>`,
    `<textarea class="inp as-in" id="as-in" data-fk="as-in" rows="1" maxlength="600" autocomplete="off" enterkeyhint="send" placeholder="${on ? tr("أسمعك، تكلم…") : tr("اكتب أو تكلم…")}" aria-label="${tr("اكتب للمساعد")}">${esc(SH.draft || '')}</textarea><button type="button" class="as-mic${on ? ' is-on' : ''}" data-act="as-mic" data-fk="as-mic" aria-pressed="${on}" aria-label="${on ? tr("أوقف التسجيل") : tr("تكلم بدل الكتابة")}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button type="button" class="btn btn-primary as-sn" data-act="as-send" data-fk="as-send" aria-label="${tr("إرسال")}"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M3 20l18-8L3 4v6l11 2-11 2z"/></svg></button>`];
}
/* ----- words of the replies ----- */
let AS_N = 0;
const asOk = () => [tr("أبشر"), tr("سم"), tr("ولا يهمك"), tr("من عيوني")][AS_N++ % 4] + tr("، ");
const asJoin = l => l.join(tr("، "));
const asRepTxt = (rep, days) => days && days.length ? tr("كل ") + days.map(d => DAY_NAMES[d].replace(/^ال/, '')).join(tr(" و")) : rep === 'daily' ? tr("كل يوم") : rep === 'weekdays' ? tr("من الأحد إلى الخميس") : rep === 'weekly' ? tr("كل أسبوع") : rep === 'monthly' ? tr("كل شهر") : rep === 'yearly' ? tr("كل سنة") : '';
const asBtn = (l, f, o) => ({ l, f, ...o });
const asUndoBtn = () => { const d = AS.undo; return asBtn(tr("تراجع"), () => asUndo(d)); };
const asOpenBtn = x => asBtn(x.ty === 'ev' ? tr("فتح الموعد") : x.ty === 'tk' ? tr("فتح المهمة") : tr("فتح الهدف"), () => { asOpen(x); }, { go:1 });
function asOpen(x) {
  if (x.ty === 'ev') openEvent(x.id, x.k || x.ev.date);
  else if (x.ty === 'tk') openSheet({ t:'task', k:x.k, id:x.id });
  else if (x.ty === 'gl') openSheet({ t:'goal', id:x.id });
  else if (x.ty === 'hb') openSheet({ t:'habit', id:x.id });
}
const asNoteOff = () => !notifActive() && notifSupported();
/* which one do you mean? */
function asPick(L, q, f) { return { t:q, btns:L.slice(0, 4).map(x => asBtn(x.t.trim() + (x.k ? ' · ' + asItemWhen(x) : ''), () => f(x))), in:'pick' }; }
const asSame = L => L.length > 1 && !L[1].old && L[0].s - L[1].s < .06 && (L[0].old === L[1].old);
/* ----- lists and questions ----- */
function asListDay(k) {
  const L = [...eventsOn(k).map(o => [o.ev.allDay ? -2 : mins(o.ev.start), `${o.ev.allDay ? tr("طوال اليوم") : fmtTime(o.ev.start)}: ${o.ev.title}`]), ...dueOn(k).map(g => [-1, tr("موعد هدف: ") + g.name]), ...tasksOf(k).map(x => [x.h ? mins(x.h) : 9999, `${x.d ? '✓ ' : ''}${x.h ? fmtTime(x.h) + ': ' : ''}${x.t}`])].sort((a, b) => a[0] - b[0]).slice(0, 15).map(x => '• ' + x[1]);
  return L.length ? `${asDay(k)}${tr(" عندك:")}\n${L.join('\n')}` : `${asDay(k)}${tr(" ما عندك شيء، يومك فاضي 🌤️")}`;
}
function asListRange(a, b, nm) {
  const L = [];
  for (let k = a; k <= b && L.length < 14; k = addDays(k, 1)) { const x = eventsOn(k).map(o => o.ev.title).concat(tasksOf(k).filter(y => !y.d).map(y => y.t)); if (x.length) L.push(`• ${asDay(k)}: ${asJoin(x.slice(0, 5))}${x.length > 5 ? ` +${x.length - 5}` : ''}`); }
  return L.length ? `${nm}:\n${L.join('\n')}` : `${nm}: ${tr("ما عندك شيء.")}`;
}
function asFree(k) {
  const f = freeSlots(k);
  return f.length ? `${asDay(k)}${tr(" أنت فاضي:")}\n${f.map(x => `${tr("• من ")}${fmtTime(hm(x[0]))}${tr(" إلى ")}${fmtTime(hm(x[1]))}`).join('\n')}` : `${asDay(k)}${tr(" ما فيه فراغ أطول من ساعة قبل 10 م.")}`;
}
function asRange(n) {
  const t = todayKey(), ws = (S.profile && S.profile.weekStart) || 0, end = addDays(t, 6 - (dowOf(t) - ws + 7) % 7), has = r => asW(r).test(n);
  if (has(/(?:ال)?اسبوع (?:الجاي|القادم|المقبل|التالي|الياي)|next week/)) return [addDays(end, 1), addDays(end, 7), tr("الأسبوع القادم")];
  if (has(/(?:نهايه|اخر) (?:ال)?اسبوع|(?:the |this )?weekend|الويكند|ويكند/)) { const f = addDays(t, dowOf(t) === 6 ? 0 : 5 - dowOf(t)); return [f, dowOf(f) === 6 ? f : addDays(f, 1), tr("نهاية الأسبوع")]; }
  if (has(/(?:ال)?شهر (?:الجاي|القادم|المقبل)|next month/)) { const mk = addMonths(monthOf(t), 1); return [mk + '-01', mk + '-' + pad(daysIn(mk)), tr("الشهر القادم")]; }
  if (has(/(?:هذا |هال|هالـ|ل|بال|ال)?شهر|this month|month/)) return [t, monthOf(t) + '-' + pad(daysIn(monthOf(t))), tr("هذا الشهر")];
  if (has(/(?:هذا |هال|ال|لل|بال)?اسبوع|(?:this )?week/)) return [t, addDays(t, 6), tr("الأيام السبعة القادمة")];
  if (has(/(?:ال)?ايام (?:الجايه|القادمه)|هاليومين|(?:ال)?يومين (?:الجايه|القادمين)|coming days/)) return [t, addDays(t, 2), tr("الأيام القادمة")];
  return null;
}
const asLeft = () => { const t = todayKey(); return active().filter(h => isOpen(h, t)); };
const asLate = () => { const t = todayKey(); return allTasks().filter(x => !x.d && x.k < t && !x.rid); };
/* clashing events, a streak about to stop, a goal behind its plan: at most three lines */
function asNotices() {
  const t = todayKey(), out = [];
  for (let i = 0; i < 3 && !out.length; i++) { const k = addDays(t, i), L = eventsOn(k).filter(o => !o.ev.allDay && (i || mins(o.ev.end) > nowMin())); for (let a = 0; a < L.length && !out.length; a++) for (let b = a + 1; b < L.length; b++) if (L[b].ev.start < L[a].ev.end && L[a].ev.start < L[b].ev.end) { out.push(`⚠️ ${asDay(k)}: ${asQt(L[a].ev.title)}${tr(" يتعارض مع ")}${asQt(L[b].ev.title)}`); break; } }
  const h = asLeft().filter(x => isSched(x, todayKey())).map(x => [x, streakOf(x)]).filter(x => x[1] >= 3).sort((a, b) => streakLen(...b) - streakLen(...a))[0];
  if (h && nowMin() >= 960) out.push(`🔥 ${tr("سلسلة ")}${asQt(h[0].name)}${tr(" وصلت ")}${streakTxt(...h)}${tr("، سجّلها قبل ما ينتهي اليوم.")}`);
  const g = goalList().find(x => { if (x.doneAt || !x.due) return false; const p = goalPace(x, goalProg(x)); return p && !p.ok && p.left >= 0; });
  if (g) out.push(`🎯 ${tr("هدف ")}${asQt(g.name)}${tr(" متأخر عن خطته، ")}${daysLeftText(goalPace(g, goalProg(g)).left)}.`);
  return out;
}
function asBrief(k) {
  const t = todayKey(), eve = k === t && nowMin() >= 1080, d = eve ? addDays(t, 1) : k, L = [];
  const E = eventsOn(k).filter(o => k !== t || o.ev.allDay || mins(o.ev.end) > nowMin()), T = tasksOf(k).filter(x => !x.d), H = k === t ? asLeft() : [], Q = k === t ? asLate() : [];
  if (E.length) L.push(`📅 ${asJoin(E.slice(0, 4).map(o => o.ev.title + (o.ev.allDay ? '' : ' ' + fmtTime(o.ev.start))))}${E.length > 4 ? ` +${E.length - 4}` : ''}`);
  if (T.length) L.push(`📝 ${tr("مهام باقية: ")}${asJoin(T.slice(0, 4).map(x => x.t))}${T.length > 4 ? ` +${T.length - 4}` : ''}`);
  if (Q.length) L.push(`⏳ ${tr("مهام متأخرة: ")}${Q.length}`);
  if (H.length) L.push(`🌱 ${tr("عادات باقية: ")}${asJoin(H.slice(0, 5).map(x => x.name))}${H.length > 5 ? ` +${H.length - 5}` : ''}`);
  else if (k === t && active().some(h => canDo(h, t))) L.push(tr("🌱 كل عاداتك اليوم مكتملة 👏"));
  if (eve) { const F = eventsOn(d).map(o => o.ev.title + (o.ev.allDay ? '' : ' ' + fmtTime(o.ev.start))).concat(tasksOf(d).filter(x => !x.d).map(x => x.t)); L.push(`🌙 ${tr("بكرة: ")}${F.length ? asJoin(F.slice(0, 5)) : tr("ما عندك شيء")}`); }
  return L.join('\n') || tr("يومك فاضي، ما عندك مواعيد ولا مهام 🌤️");
}
/* ----- adding ----- */
const asEid = () => 'e_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
function asClash(k, s, e, not) { const o = eventsOn(k).find(x => !x.ev.allDay && !not.includes(x.ev.id) && mins(x.ev.start) < e && mins(x.ev.end) > s); return o ? o.ev : null; }
function asAdd(p) {
  AS.pend = null;
  const D = p.days && p.days.length ? p.days : [null];
  if (evList().length + D.length > 500) return { t:tr("وصل عدد المواعيد إلى الحد الأعلى (500).") };
  const s = p.m == null ? 540 : Math.min(p.m, 1430), en = p.e && p.e > s ? p.e : Math.min(1439, s + 60), t = todayKey(), made = [];
  asTx(() => {
    D.forEach(d => { const k = d == null ? p.k : addDays(p.k, (d - dowOf(p.k) + 7) % 7), ev = normEvent({ id:asEid(), title:p.title, date:k, endDate:k, allDay:p.all, start:hm(s), end:hm(en), color:THREAD_IDS[hashN(p.title) % 7], rep:p.rep || 'none', rm:p.rm }); if (ev) made.push(ev); });
    if (!made.length) return false;
    setEvents(evList().concat(made));
  });
  if (!made.length) return { t:tr("ما قدرت أحفظ الموعد. جرّب بكلمات أبسط.") };
  const ev = made.slice().sort((a, b) => a.date < b.date ? -1 : 1)[0], w = asWhenTxt(ev.date, p.all ? null : s, p.all, p.e), c = p.all ? null : asClash(ev.date, s, en, made.map(x => x.id)), rp = asRepTxt(p.rep, p.days);
  AS.add = { t:ev.title, s:w, at:Date.now() }; AS.sel = null; AS.last = { ty:'ev', id:ev.id, k:ev.date, ids:made.map(x => x.id) };
  setTimeout(asRefresh, 8200);
  const off = ev.rm != null && asNoteOff(), T = `${asOk()}${tr("أضفت ")}${asQt(ev.title)}: ${rp ? rp + (p.all ? '' : ' ' + fmtTime(ev.start)) + tr("، أولها ") + asDay(ev.date) : w} ✓${ev.rm != null ? `\n🔔 ${tr("أذكّرك ")}${asRmTxt(ev.rm)}${off ? tr("، بس فعّل التذكيرات أول.") : tr("، ما دام نسيج مفتوح.")}` : ''}${p.bad ? `\n${tr("ما أقدر أكرره بهالطريقة حالياً، فأضفته مرة وحدة.")}` : ''}${c ? `\n⚠️ ${tr("يتعارض مع ")}${asQt(c.title)} ${fmtTime(c.start)}` : ''}${p.note ? '\n' + p.note : ''}`;
  return { t:T, ev:[ev.id, ev.date], btns:[asUndoBtn(), ...(p.def ? [asBtn(tr("حدد الساعة"), () => { const it = asRef(); if (!it) return { t:tr("ما لقيته.") }; AS.pend = { need:'move', it }; return { t:tr("الساعة كم؟") }; })] : []), asBtn(tr("تعديل"), () => { openEvent(ev.id, ev.date); }, { go:1 }), ...(off ? [asBtn(tr("فعّل التذكيرات"), () => { enableNotif(); }, { go:1 })] : [])], in:'add' };
}
const AS_TREP = { daily:'d', weekdays:'wd', weekly:'w', monthly:'m' };
function asAddTasks(list, p) {
  AS.pend = null;
  const k = p.k || (p.ib ? 'ib' : todayKey()), ids = [], ex = { ...(p.m != null ? { h:hm(p.m) } : {}), ...(p.i ? { i:1 } : {}) }, rp = AS_TREP[p.rep];
  const ok = asTx(() => {
    for (const x of list) {
      const t = x.slice(0, 120);
      if (rp && k !== 'ib') { const D = p.days && p.days.length ? p.days : [null]; for (const d of D) if (!addRep(t, p.g, rp, d == null ? k : addDays(k, (d - dowOf(k) + 7) % 7), ex)) return false; }
      else if (!(k === 'ib' ? addInbox(t, p.g, ex) : addTaskOn(k, t, p.g, ex))) return false;
      const y = (k === 'ib' ? inboxList() : tasksOf(k)).slice(-1)[0]; if (y) ids.push(y.id);
    }
  });
  if (ok === false) return { t:tr("ما قدرت أحفظها، القائمة وصلت حدها الأعلى.") };
  const one = list.length === 1, w = rp ? asRepTxt(p.rep, p.days) + (p.m != null ? ' ' + fmtTime(hm(p.m)) : '') : asWhenTxt(k, p.m);
  if (one && !rp) AS.last = { ty:'tk', id:ids[0], k };
  const mv = d => () => { const L = ids.slice(); let n; asTx(() => { n = L.map(id => taskMoveTo(k, id, d)); }); AS.last = one ? { ty:'tk', id:n[0], k:d } : null; return { t:`${asOk()}${tr("صارت ")}${asDay(d)} ✓`, btns:[asUndoBtn()] }; };
  return { t:`${asOk()}${one ? `${tr("أضفت مهمة ")}${asQt(list[0])}` : `${tr("أضفت ")}${list.length}${tr(" مهام: ")}${asJoin(list)}`} (${w}) ✓${p.m != null && asNoteOff() ? `\n🔔 ${tr("فعّل التذكيرات عشان أنبهك في وقتها.")}` : ''}`,
    btns:[asUndoBtn(), ...(p.dk || rp ? [] : [asBtn(tr("خلها بكرة"), mv(addDays(todayKey(), 1))), asBtn(tr("بلا موعد"), mv('ib'))]), ...(one && !rp && p.dk ? [asBtn(tr("تعديل"), () => { openSheet({ t:'task', k, id:ids[0] }); }, { go:1 })] : []), ...(p.m != null && asNoteOff() ? [asBtn(tr("فعّل التذكيرات"), () => { enableNotif(); }, { go:1 })] : [])], in:'addtask' };
}
/* asks only once for what is missing, then saves with a sensible default */
function asNew(e, asked) {
  if (!e.title) { AS.pend = { need:'title', e }; return { t:e.rm != null || e.al ? tr("أذكّرك بإيش؟") : tr("وش اسم الموعد؟"), in:'ask' }; }
  if (e.m == null && !e.all && !asked) {
    AS.pend = { need:'when', e };
    if (!e.dk && !e.rep) return { t:`${tr("متى ")}${asQt(e.title)}${tr("؟")}`, btns:[asBtn(tr("بكرة 9 ص"), () => asNew({ ...e, k:addDays(todayKey(), 1), m:540 }, 1)), asBtn(tr("بكرة 5 م"), () => asNew({ ...e, k:addDays(todayKey(), 1), m:1020 }, 1)), asBtn(tr("خلها مهمة"), () => asAddTasks([e.title], {}))], in:'ask' };
    return { t:`${asQt(e.title)} ${e.rep ? asRepTxt(e.rep, e.days) : asDay(e.k)}${tr("، الساعة كم؟")}`, btns:[asBtn(fmtTime('09:00'), () => asNew({ ...e, m:540 }, 1)), asBtn(fmtTime('17:00'), () => asNew({ ...e, m:1020 }, 1)), asBtn(tr("طوال اليوم"), () => asNew({ ...e, all:true }, 1))], in:'ask' };
  }
  if (e.m == null) e = { ...e, def:!e.all, all:true };
  if (!e.k) e = { ...e, k:e.m != null && e.m <= nowMin() ? addDays(todayKey(), 1) : todayKey() };
  return asAdd(e);
}
const AS_LWORD = /^و(?:زن|اجب|رش|قت|جب|ظيف|صف|رق|رد|ضوء|سط|ثيق|الد|صل|كيل|زار|لاد|حده|اتس|ضع|عد|داع|رده|رود|ساد|سام|جه|جوه|صيه|صفه|لد)/;
/* "a, b و c بعدين d" in parts */
function asParts(s) {
  const out = [];
  asPlain(s).split(/[\n،,؛;+]+|\s+-\s+/).forEach((seg, si) => {
    let cur = [];
    const put = () => { const x = cur.join(' ').replace(/[.؟?!:\s]+$/, '').trim(); if (x) out.push(x); cur = []; };
    seg.trim().split(/\s+/).filter(Boolean).forEach(w => {
      const n = arNorm(w);
      if (/^(و|ثم|بعدين|وبعدين|وبعدها|بعدها|and|then)$/.test(n)) put();
      else if (/^و..+/.test(n) && (cur.length || si) && !AS_LWORD.test(n)) { put(); cur.push(w.slice(1)); }
      else cur.push(w);
    });
    put();
  });
  return out.slice(0, 30).map(x => x.slice(0, 100));
}
/* ----- "split": a task or a goal into steps, tasks over days, an amount over days ----- */
const AS_SPL = /^(?:قسم|قسمي|قسملي|وزع|وزعي|رتب|رتبي|جزء|جزئ|جزي|جزئي|فصل|فصلي|نظم|split|divide|break down|break|distribute|spread|organize|organise)(?: لي| ليا)?(?=\s|$)\s*/;
const AS_TPL = [[/اختبار|امتحان|كويز|فاينل|اختبارات|exam|quiz|test/, () => [tr("جمع المذكرات والملخصات"), tr("مراجعة أول نصف"), tr("مراجعة ثاني نصف"), tr("حل أسئلة سابقة"), tr("مراجعة سريعة قبل الاختبار")]], [/بحث|تقرير|رساله|research|paper|report|essay/, () => [tr("اختيار الموضوع"), tr("جمع المصادر"), tr("كتابة المسودة"), tr("المراجعة والتنسيق"), tr("التسليم")]], [/سفر|رحله|سفره|travel|trip/, () => [tr("حجز التذاكر والسكن"), tr("تجهيز الوثائق"), tr("كتابة قائمة الأغراض"), tr("تجهيز الشنطة"), tr("تأكيد الحجز")]], [/تنظيف|بيت|ترتيب|غرفه|clean|house|room/, () => [tr("ترتيب الغرف"), tr("المطبخ"), tr("دورات المياه"), tr("الغسيل"), tr("الأرضيات")]], [/عرض|برزنتيشن|بوربوينت|presentation|slides/, () => [tr("تحديد النقاط"), tr("تجهيز الشرائح"), tr("التدريب على الإلقاء"), tr("المراجعة الأخيرة")]], [/مشروع|متجر|تطبيق|project|shop|app/, () => [tr("كتابة الفكرة والمتطلبات"), tr("التصميم"), tr("التنفيذ"), tr("التجربة"), tr("الإطلاق")]]];
const asTpl = s => { const x = AS_TPL.find(y => y[0].test(arNorm(s))); return x ? x[1]() : null; };
const asNo = () => asBtn(tr("لا"), () => ({ t:tr("تمام، ما غيّرت شيء.") }), { no:1 });
const asSave = f => asBtn(tr("احفظ"), f, { yes:1, p:1 });
const asList = l => l.map((x, i) => `${i + 1}. ${x}`).join('\n');
/* the steps are shown first and saved only after "save" */
function asSteps(it, name, parts, tpl) {
  const goal = it ? it.ty === 'gl' : false, redo = asBtn(tr("عدّل"), () => { AS.pend = { need:'steps', it, name }; return { t:tr("اكتب الخطوات من جديد وبينها فاصلة.") }; });
  const nm = it ? it.t.trim() : name;
  const save = () => {
    let id = it && it.id, k = it && it.k;
    const st = parts.map(t => ({ id:'s_' + Math.random().toString(36).slice(2, 9), t:t.slice(0, 100), d:0 }));
    const r = asTx(() => {
      if (goal) {
        if (it.g.type === 'steps') goalUpdate(id, g => ({ ...g, steps:g.steps.concat(st).slice(0, 50) }));
        else { for (const s of st) if (!addTaskOn(todayKey(), s.t, id)) return false; }
      } else {
        if (!it) { k = todayKey(); if (!addTaskOn(k, name)) return false; id = tasksOf(k).slice(-1)[0].id; }
        taskUpd(k, id, o => { o.s = (o.s || []).concat(st).slice(0, 30); return o; });
      }
    });
    if (r === false) return { t:tr("ما قدرت أحفظها، القائمة وصلت حدها الأعلى.") };
    checkGoals();
    AS.last = { ty:goal ? 'gl' : 'tk', id, k };
    return { t:`${asOk()}${tr("قسّمت ")}${asQt(nm)}${IS_EN ? ' into ' : tr(" إلى ")}${parts.length}${tr(" خطوات ✓")}${goal && it.g.type !== 'steps' ? `\n${tr("أضفتها مهام اليوم مرتبطة بالهدف.")}` : ''}`, btns:[asUndoBtn(), asBtn(goal ? tr("فتح الهدف") : tr("فتح المهمة"), () => { asOpen({ ty:goal ? 'gl' : 'tk', id, k }); }, { go:1 }), ...(goal ? [] : [asBtn(tr("وزّعها على أيام"), () => { AS.pend = { need:'days', it:{ ty:'tk', id, k } }; return { t:tr("على كم يوم؟") }; })])], in:'split' };
  };
  return { t:`${it ? goal ? tr("هدف ") : tr("مهمة ") : tr("مهمة جديدة ")}${asQt(nm)}:\n${asList(parts)}${tpl ? `\n${tr("هذي خطوات جاهزة، عدّلها مثل ما تبي.")}` : ''}`, btns:[asSave(save), redo, asNo()], in:'split' };
}
const asOpenTasks = () => { const t = todayKey(); return asLate().concat(tasksOf(t).filter(x => !x.d).map(x => ({ ...x, k:t })), inboxList().map(x => ({ ...x, k:'ib' }))); };
const asLoad = k => eventsOn(k).length + tasksOf(k).filter(x => !x.d).length;
/* open tasks over the coming days, the freer days first */
function asSpread(days) {
  const t = todayKey(), L = asOpenTasks().filter(x => !x.h && !x.rid).slice(0, 40), D = Array.from({ length:Math.max(2, Math.min(31, days)) }, (_, i) => addDays(t, i)), ld = D.map(asLoad), mv = [];
  L.forEach(x => { if (x.k === t) ld[0]--; });
  if (!L.length) return { t:tr("ما عندك مهام مفتوحة أوزّعها. أضف مهامك أول."), in:'split' };
  L.forEach(x => { let b = 0; D.forEach((k, i) => { if (ld[i] < ld[b]) b = i; }); ld[b]++; mv.push([x, D[b]]); });
  const by = D.map(k => [k, mv.filter(y => y[1] === k).map(y => y[0].t)]).filter(x => x[1].length);
  return { t:`${tr("وزّعت مهامك المفتوحة كذا:")}\n${by.map(x => `• ${asDay(x[0])}: ${asJoin(x[1])}`).join('\n')}`, btns:[asSave(() => { asTx(() => { mv.forEach(([x, k]) => { taskMoveTo(x.k, x.id, k); }); }); return { t:`${asOk()}${tr("وزّعت مهامك على الأيام ✓")}`, btns:[asUndoBtn()], in:'split' }; }), asNo()], in:'split' };
}
function asPlanDay(k) {
  const L = (k === todayKey() ? asLate() : []).concat(tasksOf(k).filter(x => !x.d && !x.h).map(x => ({ ...x, k }))).sort((a, b) => (b.i ? 1 : 0) - (a.i ? 1 : 0)).slice(0, 12);
  if (!L.length) return { t:tr("ما عندك مهام بلا وقت أرتبها. أضف مهمة أول، مثل: أضف مهمة شراء الحليب"), in:'plan' };
  const T = tasksOf(k).filter(x => !x.d && x.h).map(x => [mins(x.h), mins(x.h) + 30]), F = freeSlots(k).map(x => x.slice()), P = [], out = [];
  L.forEach(x => {
    const du = x.z === 'l' ? 90 : x.z === 's' ? 20 : 45;
    for (const f of F) {
      let s = f[0], c;
      while ((c = T.find(y => y[0] < s + du && y[1] > s))) s = Math.ceil(c[1] / 5) * 5;
      if (s + du <= f[1]) { P.push([x, s]); f[0] = Math.ceil((s + du + 10) / 5) * 5; return; }
    }
    out.push(x);
  });
  if (!P.length) return { t:`${asDay(k)}${tr(" ما فيه وقت فاضي يكفي لمهامك.")}`, in:'plan' };
  return { t:`${tr("ترتيب مقترح (")}${asDay(k)}):\n${P.map(([x, s]) => `• ${fmtTime(hm(s))}: ${x.t}`).join('\n')}${out.length ? `\n${tr("ما لقيت لها وقت: ")}${asJoin(out.map(x => x.t))}` : ''}`, btns:[asSave(() => { asTx(() => { P.forEach(([x, s]) => { const id = taskMoveTo(x.k, x.id, k); taskSet(k, id, { h:hm(s) }); }); }); return { t:`${asOk()}${tr("رتّبت مهامك في أوقاتها ✓")}`, btns:[asUndoBtn()], in:'plan' }; }), asNo()], in:'plan' };
}
/* an existing thing for a name, or null; several alike → the caller asks */
function asSplit(s0) {
  const m0 = AS_SPL.exec(arNorm(s0));
  if (!m0) return null;
  let s = s0.slice(m0[0].length).trim(), n = arNorm(s);
  const soft = /^(رتب|نظم|فصل|break|organi)/.test(m0[0]);
  if (!s) { if (AS.last && AS.last.ty !== 'hb' && AS.last.ty !== 'ev') { const it = asRef(); if (it) return asSplitAsk(it, it.t.trim()); } return { t:tr("وش تبي أقسّم؟ مثل: قسّم مهمة البحث إلى جمع المصادر وكتابة ومراجعة"), in:'split' }; }
  if (/^(?:لي )?(?:يومي|اليوم|جدولي|يوم بكره|بكره|غدا|my day|today|tomorrow)(?=\s|$)/.test(n)) { const p = asParse(s); return asPlanDay(p.dk && p.k >= todayKey() ? p.k : todayKey()); }
  let m = /^(?:كل )?(?:المهام|مهامي|مهام|مهمات|مهماتي|my tasks|tasks|all tasks)(?: المفتوحه| الباقيه)?\s*(?:على|علي|في|خلال|لمده|over|across|on)\s*(?:مدار )?(?:(\S+) )?(ال?اسبوع|ايام الاسبوع|يومين|اسبوعين|ايام|يوم|يوما|شهر|(?:the |this )?week|days)/.exec(n);
  if (m) { const q = m[1] ? asNumW(m[1]) || +(asTok(m[1])[0] || {}).n || null : null; return asSpread(/اسبوعين/.test(m[2]) ? 14 : /يومين/.test(m[2]) ? 2 : /^(ايام|يوم|يوما|days)$/.test(m[2]) ? q || 7 : 7 * (q || 1)); }
  /* 300 pages over 10 days */
  const nt = asTok(s).map(x => x.n).join(' ');
  m = /^(.*?)\s*(\d[\d.,]*)\s*(\S+)\s+(?:على|علي|في|خلال|لمده|كل|over|in|across)\s+(?:(\d+|\S+) )?(يوم|ايام|يوما|يومين|اسبوع|اسبوعين|اسابيع|شهر|days?|weeks?|month)(?:\s|$)/.exec(nt);
  if (m && !/^(يوم|ايام|days?)$/.test(m[3])) {
    const tot = +m[2].replace(/,/g, ''), q = m[4] ? asNumW(m[4]) || 1 : 1, D = Math.max(2, Math.min(60, /يومين/.test(m[5]) ? 2 : /^(يو|اي|day)/.test(m[5]) ? q : /شهر|month/.test(m[5]) ? 30 * q : /اسبوعين/.test(m[5]) ? 14 : 7 * q));
    const raw = asTok(s), iq = raw.findIndex(x => x.n === m[2]), nm = raw.slice(0, iq).map(x => x.o).join(' ').replace(/^(?:ال)?مهم[ةه]\s+/, '').trim(), un = raw[iq + 1] ? raw[iq + 1].o : '', t = todayKey();
    const R = Array.from({ length:D }, (_, i) => { const a = Math.round(tot * i / D), b = Math.round(tot * (i + 1) / D); return [addDays(t, i), `${nm ? nm + ' ' : ''}${b - a} ${un} (${a + 1}–${b})`, b - a]; }).filter(x => x[2] > 0);
    return { t:`${asQt(((nm ? nm + ' ' : '') + tot + ' ' + un).trim())}${tr(" على ")}${daysAr(D)}${tr("، كل يوم حوالي ")}${fmtNum(tot / D)} ${un}:\n${R.slice(0, 4).map(x => `• ${asDay(x[0])}: ${x[1]}`).join('\n')}${R.length > 4 ? '\n…' : ''}`, btns:[asSave(() => { const r = asTx(() => { for (const x of R) if (!addTaskOn(x[0], x[1])) return false; }); return r === false ? { t:tr("ما قدرت أحفظها كلها، فيه يوم وصل حده الأعلى.") } : { t:`${asOk()}${tr("أضفت ")}${R.length}${tr(" مهام، مهمة لكل يوم ✓")}`, btns:[asUndoBtn()], in:'split' }; }), asNo()], in:'split' };
  }
  /* today's tasks with a time or an importance for each */
  m = /^(?:مهام اليوم|مهام بكره|المهام|مهامي|مهام|قائمه المهام|today'?s tasks|my tasks|tasks)\s*[:،,]?\s*/.exec(n);
  let all = false;
  if (m) {
    const day = /بكره/.test(m[0]) ? addDays(todayKey(), 1) : todayKey();
    s = s.slice(m[0].length).trim(); n = arNorm(s); all = true;
    if (!s) return /مهام (اليوم|بكره)|today/.test(m[0]) || soft ? asPlanDay(day) : { t:tr("كيف تبي أقسّمها؟"), btns:[asBtn(tr("على الأسبوع"), () => asSpread(7)), asBtn(tr("في أوقات اليوم"), () => asPlanDay(day)), asBtn(tr("على 3 أيام"), () => asSpread(3))], in:'split' };
    if (!/ (?:الي|الى|على شكل|into) |: /.test(' ' + n + ' ')) {
      const PR = /(?:^|\s)(?:(?:مو|مب|غير|ليس) (?:مهم|مهمه|عاجل)|عاديه?|not important|normal|low)(?=\s|$)/, PH = /(?:^|\s)(?:مهمه? جدا|مهم|عاجله?|ضروريه?|اولويه|important|urgent|high)(?=\s|$)/;
      const Q = asParts(s).map(x => { const nn = arNorm(x), lo = PR.test(nn), hi = !lo && PH.test(nn), y = asDrop(asDrop(x, asW(new RegExp(PR.source.replace('(?:^|\\s)', '').replace('(?=\\s|$)', '')))), asW(/مهمه? جدا|مهم|عاجله?|ضروريه?|اولويه|important|urgent|high/)), p = asParse(lo || hi ? y : x); return { name:p.title || x, k:p.dk ? p.k : day, m:p.m, i:hi ? 1 : lo ? 0 : null }; }).filter(x => x.name);
      const J = Q.map(q => { const f = asFind(q.name, { tk:1 }, .7)[0]; return { ...q, it:f || null }; });
      const line = q => `• ${q.it ? q.it.t : q.name}${q.it ? '' : ` (${tr("جديدة")})`}: ${[q.k !== day || (q.m == null && q.i == null) ? asDay(q.k) : '', q.m != null ? fmtTime(hm(q.m)) : '', q.i === 1 ? tr("مهمة ⭐") : q.i === 0 ? tr("عادية") : ''].filter(Boolean).join(' · ')}`;
      return { t:`${tr("رتّبتها كذا:")}\n${J.map(line).join('\n')}`, btns:[asSave(() => { asTx(() => { J.forEach(q => { let k = q.it ? q.it.k : q.k, id = q.it && q.it.id; if (!q.it) { if (!addTaskOn(k, q.name)) return; id = tasksOf(k).slice(-1)[0].id; } else if (q.it.k !== q.k && (q.m != null || q.k !== day || q.it.k === 'ib' || q.it.k < todayKey())) { id = taskMoveTo(k, id, q.k); k = q.k; } const pt = {}; if (q.m != null) pt.h = hm(q.m); if (q.i != null) pt.i = q.i; if (Object.keys(pt).length) taskSet(k, id, pt); }); }); return { t:`${asOk()}${tr("قسّمت المهام ✓")}`, btns:[asUndoBtn()], in:'split' }; }), asNo()], in:'split' };
    }
  }
  /* over some days: the steps of a task, or "part 1 of 3" */
  m = /^(.*?)\s*(?:على|علي|خلال|over|across)\s+(?:(\S+) )?(يوم|ايام|يوما|يومين|اسبوع|اسبوعين|days?|week)\s*$/.exec(n);
  if (m) { const q = m[2] ? asNumW(m[2]) || +(asTok(m[2])[0] || {}).n || 1 : 1, D = /يومين/.test(m[3]) ? 2 : /اسبوعين/.test(m[3]) ? 14 : /اسبوع|week/.test(m[3]) ? 7 * q : q, nm = s.slice(0, m[1].length).trim(), ref = /^(ها|ه|هي|it|them)?$/.test(arNorm(nm)); return asOverDays(ref ? asRef() : null, ref ? '' : nm, Math.max(2, Math.min(31, D))); }
  /* name → parts */
  m = /^(.+?)\s+(?:الي|على شكل|لخطوات|لمراحل|into|to)\s+(?:خطوات\s*:?\s*|مراحل\s*:?\s*|steps\s*:?\s*)?(.+)$/.exec(n) || /^([^:]+?)\s*:\s*(.+)$/.exec(n) || (all ? null : /^((?:ال)?(?:مهمه|هدف|task|goal)\s+\S+(?:\s+\S+)?)\s+ل(.+)$/.exec(n));
  let nm = s, parts = null;
  if (m) { nm = s.slice(0, m[1].length); parts = asParts(s.slice(m.index + m[0].length - m[2].length)); if (parts.length === 1 && /^(?:\S+ )?(?:خطوات|مراحل|اجزاء|اقسام|steps|parts|خطوتين|جزئين)$/.test(arNorm(parts[0]))) parts = null; }
  else if (soft && !/^(?:ال)?(?:مهمه|هدف|مهمتي|هدفي|task|goal)/.test(n)) return null;
  const isG = /^(?:ال|لل)?(?:هدف|هدفي|goal|my goal)(?=\s|$)/.test(arNorm(nm)), isT = /^(?:ال|لل)?(?:مهمه|مهمتي|task|my task)(?=\s|$)/.test(arNorm(nm));
  nm = asDrop(nm, /^()(?:ال|لل)?(?:مهمه|مهمتي|هدف|هدفي|task|goal|the task|my task|the goal|my goal|the)(?=\s)/).trim();
  const L = /^(ها|ه)$/.test(arNorm(nm)) ? [asRef()].filter(Boolean) : asFind(nm, isG ? { gl:1 } : isT ? { tk:1 } : { tk:1, gl:1 }, .7);
  const go = it => parts ? asSteps(it, nm, parts) : asSplitAsk(it, nm);
  if (asSame(L)) return asPick(L, tr("أي وحدة تقصد؟"), go);
  if (!L[0] && isG) return { t:`${tr("ما عندك هدف اسمه ")}${asQt(nm)}${tr(". أسويه لك؟")}`, btns:[asSave(() => { const g = normGoal({ name:nm, type:'steps', steps:(parts || asTpl(nm) || []).map(t => ({ t })), color:THREAD_IDS[hashN(nm) % 7], created:Date.now() }); asTx(() => { setGoals(goalList().concat(g)); }); AS.last = { ty:'gl', id:g.id }; return { t:`${asOk()}${tr("أضفت هدف ")}${asQt(nm)} ✓`, btns:[asUndoBtn(), asOpenBtn({ ty:'gl', id:g.id })], in:'split' }; }), asNo()], in:'split' };
  return go(L[0] || null);
}
function asSplitAsk(it, nm) { const T = asTpl(nm); if (T) return asSteps(it, nm, T, 1); AS.pend = { need:'steps', it, name:nm }; return { t:`${tr("وش خطوات ")}${asQt(nm)}${tr("؟ اكتبها وبينها فاصلة.")}`, in:'split' }; }
function asOverDays(it, nm, D) {
  if (!it && nm) { nm = asDrop(nm, /^()(?:ال|لل)?(?:مهمه|مهمتي|task|the task|my task)(?=\s)/); it = asFind(nm, { tk:1 }, .7)[0] || null; }
  if (!it && !nm) return { t:tr("أي مهمة تقصد؟ اكتب اسمها."), in:'split' };
  if (it && it.ty !== 'tk') it = null;
  const x = it && findTask(it.k, it.id), name = x ? x.t : nm, st = x && x.s ? x.s.filter(y => !y.d) : [], t = todayKey();
  const R = st.length ? st.map((y, i) => [addDays(t, Math.min(D - 1, Math.floor(i * D / st.length))), `${name}: ${y.t}`]) : Array.from({ length:D }, (_, i) => [addDays(t, i), `${name} (${i + 1}/${D})`]);
  return { t:`${asQt(name)}${tr(" على ")}${D === 2 && !IS_EN ? tr("يومين") : daysAr(D)}:\n${R.slice(0, 7).map(y => `• ${asDay(y[0])}: ${y[1]}`).join('\n')}${R.length > 7 ? '\n…' : ''}`, btns:[asSave(() => { const r = asTx(() => { for (const y of R) if (!addTaskOn(y[0], y[1].slice(0, 120), x && x.g)) return false; if (x) { if (it.k === 'ib') setInbox(inboxList().filter(y => y.id !== x.id).map(y => ({ ...y }))); else setTasks(it.k, tasksOf(it.k).filter(y => y.id !== x.id).map(y => ({ ...y }))); } }); return r === false ? { t:tr("ما قدرت أحفظها كلها، فيه يوم وصل حده الأعلى.") } : { t:`${asOk()}${tr("وزّعتها على الأيام ✓")}`, btns:[asUndoBtn()], in:'split' }; }), asNo()], in:'split' };
}
/* "put the logo and the design under the shop goal" */
function asLink(s) {
  const n = arNorm(s), m = /^(?:حط|حطي|خل|خلي|اربط|اضف|ضيف|ضف|ضم|put|link|move|add)\s+(.+?)\s+(?:تحت|ضمن|مع|ب|الي|في|under|to|with)\s*(?:ال|ل|لل)?(?:هدف|هدفي|goal|the goal|my goal)\s+(.+)$/.exec(n) || /^(?:put|link|move|add)\s+(.+?)\s+(?:under|to|with)\s+(?:the |my )?(.+?)\s+goal$/.exec(n);
  if (!m || /^\d/.test(m[1])) return null;
  const a = n.indexOf(m[1]), names = asParts(s.slice(a, a + m[1].length)), g = asFind(m[2], { gl:1 }, .6)[0];
  if (!g) return { t:`${tr("ما لقيت هدف اسمه ")}${asQt(m[2])}.`, in:'link' };
  const P = names.map(x => { const nn = asDrop(x, /^()(?:ال)?(?:مهمه|مهمتي|task)(?=\s)/); return { nn, it:asFind(nn, { tk:1 }, .7)[0] || null }; });
  asTx(() => { P.forEach(p => { if (p.it) taskUpd(p.it.k, p.it.id, o => { o.g = g.id; if (!o.s.length) delete o.s; return o; }); else addTaskOn(todayKey(), p.nn, g.id); }); });
  checkGoals();
  return { t:`${asOk()}${tr("حطيت ")}${asJoin(P.map(p => asQt(p.it ? p.it.t : p.nn)))}${tr(" تحت هدف ")}${asQt(g.g.name)} ✓`, btns:[asUndoBtn(), asOpenBtn(g)], in:'link' };
}
/* ----- editing and deleting ----- */
function asRef() {
  const l = AS.last;
  if (!l) return null;
  if (l.ty === 'ev') { const ev = evList().find(x => x.id === l.id); return ev ? { ty:'ev', id:ev.id, k:l.k && matchRule(ev, l.k) ? l.k : asNextOcc(ev), t:ev.title, ev, m:ev.allDay ? null : mins(ev.start), ids:l.ids } : null; }
  if (l.ty === 'tk') { const x = findTask(l.k, l.id); return x ? { ty:'tk', id:x.id, k:l.k, t:x.t, x, m:x.h ? mins(x.h) : null } : null; }
  if (l.ty === 'gl') { const g = goalList().find(x => x.id === l.id); return g ? { ty:'gl', id:g.id, t:g.name, g } : null; }
  return null;
}
/* without "am/pm" the new time stays in the same half of the day as the old one */
function asNear(m, old) { if (m == null || old == null) return m; const a = m % 720, c = [a, a + 720]; return Math.abs(c[0] - old) <= Math.abs(c[1] - old) ? c[0] : c[1]; }
function asChange(it, ch, sorry) {
  const pre = sorry ? tr("المعذرة منك، ") : asOk();
  if (it.ty === 'ev') {
    const rec = it.ev.rep !== 'none', all = ch.sc === 'all' || !rec;
    if (rec && !ch.sc) return { t:`${asQt(it.t)}${tr(" يتكرر. أغيّر هذي المرة بس ولا كل المرات؟")}`, btns:[asBtn(tr("هذي المرة"), () => asChange(it, { ...ch, sc:'one' }, sorry)), asBtn(tr("كل المرات"), () => asChange(it, { ...ch, sc:'all' }, sorry))], in:'edit' };
    const len = it.ev.allDay ? 60 : mins(it.ev.end) - mins(it.ev.start), k = ch.k || it.k, m = ch.m != null ? ch.m : it.m, noM = m == null || ch.all, p = { title:ch.title || it.ev.title, allDay:noM, ...(noM ? {} : { start:hm(m), end:hm(Math.min(1439, ch.e || m + len)) }), ...(ch.rm != null ? { rm:ch.rm } : {}) };
    let id = it.id;
    asTx(() => {
      if (all) setEvents(evList().map(x => x.id === it.id || (it.ids && it.ids.includes(x.id) && !ch.k) ? normEvent({ ...x, ...p, ...(x.id === it.id && ch.k ? { date:rec ? addDays(x.date, daysBetween(it.k, k)) : k, endDate:rec ? addDays(x.date, daysBetween(it.k, k)) : k } : {}) }) || x : x));
      else { id = asEid(); setEvents(evList().map(x => x.id === it.id ? { ...x, ex:[...x.ex, it.k] } : x).concat(normEvent({ ...it.ev, ...p, id, date:k, endDate:k, rep:'none', ex:[] }))); }
    });
    AS.last = { ty:'ev', id, k, ids:all ? it.ids : null }; AS.sel = null;
    const c = noM ? null : asClash(k, m, m + len, [id, ...(it.ids || [])]);
    return { t:`${pre}${ch.title ? `${tr("صار اسمه ")}${asQt(ch.title)}` : ch.rm != null && ch.k == null && ch.m == null ? `${tr("أذكّرك ")}${asRmTxt(ch.rm)}` : `${asQt(it.t)}${tr(" صار ")}${asWhenTxt(k, noM ? null : m, noM, ch.e)}`} ✓${ch.rm != null && asNoteOff() ? `\n🔔 ${tr("فعّل التذكيرات عشان أنبهك في وقتها.")}` : ''}${c ? `\n⚠️ ${tr("يتعارض مع ")}${asQt(c.title)} ${fmtTime(c.start)}` : ''}`, ev:[id, k], btns:[asUndoBtn(), asBtn(tr("تعديل"), () => { openEvent(id, k); }, { go:1 }), ...(ch.rm != null && asNoteOff() ? [asBtn(tr("فعّل التذكيرات"), () => { enableNotif(); }, { go:1 })] : [])], in:'edit' };
  }
  if (it.ty === 'tk') {
    let id = it.id, k = it.k;
    if (ch.rm != null && ch.m == null && it.m != null) ch = { ...ch, m:Math.max(0, it.m - ch.rm) };
    asTx(() => { if (ch.k && ch.k !== k) { id = taskMoveTo(k, id, ch.k); k = ch.k; } else if (k === 'ib' && ch.m != null) { id = taskMoveTo(k, id, todayKey()); k = todayKey(); } const p = {}; if (ch.m != null) p.h = hm(ch.m); if (ch.title) p.t = ch.title; if (Object.keys(p).length) taskSet(k, id, p); });
    AS.last = { ty:'tk', id, k };
    return { t:`${pre}${ch.title ? `${tr("صار اسمها ")}${asQt(ch.title)}` : `${asQt(it.t)}${tr(" صارت ")}${asWhenTxt(k, ch.m != null ? ch.m : it.m)}`} ✓`, btns:[asUndoBtn(), asBtn(tr("تعديل"), () => { openSheet({ t:'task', k, id }); }, { go:1 })], in:'edit' };
  }
  return { t:tr("عدّله من صفحته."), btns:[asOpenBtn(it)], in:'edit' };
}
const AS_EDT = /^(?:اجل|اجلي|اجله|اجلها|اجليها|تاجيل|غير|غيري|غيره|غيرها|عدل|عدلي|عدله|عدلها|تعديل|انقل|انقله|انقلها|نقل|قدم|قدمه|قدمها|اخر|اخره|اخرها|بدل|بدله|بدلها|حول|حوله|حولها|حرك|زحزح|زحلق|خل|خلي|خله|خلها|خليه|خليها|لا خله|لا خلها|move|reschedule|change|postpone|delay|shift|edit|update|rename|push|make it|bring forward)(?=\s|$)\s*/;
function asEdit(s) {
  const n = arNorm(s), v = AS_EDT.exec(n);
  if (!v) return null;
  let r = s.slice(v[0].length).trim(), rn = arNorm(r);
  const vb = v[0].trim(), ref = /(?:ه|ها|it)$/.test(vb), back = /^(قدم|bring)/.test(vb);
  let x = /^(?:اسم|عنوان|the name of|name of)\s+(.+?)\s+(?:الي|ل|to)\s*(.+)$/.exec(rn) || (/^rename/.test(vb) ? /^(.+?)()\s+to\s+(.+)$/.exec(rn) : null);
  if (x) { const nw = x[3] || x[2], it = asFind(x[1], { ev:1, tk:1 })[0]; if (it) return asChange(it, { title:r.slice(rn.lastIndexOf(nw)).trim(), sc:'all' }); return { t:`${tr("ما لقيت ")}${asQt(x[1])}${tr(" عندك.")}`, in:'edit' }; }
  /* by an amount: an hour later, two days */
  let by = 0, unit = null;
  const bm = new RegExp(/(?:^|\s)(?:ب|لمده |مده |by )?\s?(?:(\d+|نصف?|ربع|\S+)\s)?/.source + AS_UNIT.source + /(?:\s(?:بس|زياده|كمان|later|earlier))?\s*$/.source).exec(rn);
  if (bm && !/^(بعد|خلال|كل|in|قبل|on)$/.test(bm[1] || '') && !/(?:^|\s)(?:بعد|كل|خلال|in)\s*$/.test(rn.slice(0, bm.index)) && !(/^(?:اسبوع|يوم|week|day)$/.test(bm[2]) && /(?:ال|next )$/.test(rn.slice(0, bm.index)))) {
    const q = bm[1] ? /^نص|half/.test(bm[1]) ? .5 : /^ربع/.test(bm[1]) ? .25 : asNumW(bm[1]) || +(asTok(bm[1])[0] || {}).n || null : 1;
    if (q) { by = Math.round(q * asUnitMin(bm[2])); r = r.slice(0, bm.index).trim(); } else if (bm[1]) { by = asUnitMin(bm[2]); r = (r.slice(0, bm.index) + ' ' + bm[1]).trim(); }
    if (by) { rn = arNorm(r); if (back || /قبل|earlier|بدري/.test(n)) by = -by; unit = Math.abs(by) >= 1440 ? 'd' : 'm'; }
  }
  /* "from 5 to 6": what is before "to" only names the event */
  let key = r, tail = r;
  if (!by) { const ix = Math.max(...[/\s(?:الي|الى|لين|to)\s/, /^(?:الي|الى|to)\s/].map(re => { const z = re.exec(rn); if (!z) return -1; let last = z.index, w = z[0].length; const all = rn.lastIndexOf(z[0].trim()); return Math.max(last, all) + 0 * w; })); if (ix >= 0) { key = r.slice(0, ix).trim(); tail = r.slice(ix).replace(/^\s*\S+\s*/, ''); } }
  const p = asParse(tail), pk = key === tail ? p : asParse(key);
  let nm = key === tail ? p.title : pk.title;
  const now = asKeys(nm), L = now.length ? asFind(now, { ev:1, tk:1 }) : [], cx = asRef();
  if (!now.length && !cx && !ref && /^(خل|خلي)/.test(vb) && !p.tm && !p.dk) return null;
  const day0 = key !== tail && pk.dk ? pk.k : null;
  if (!L.length && now.length && /^(خل|خلي|بدل|حول|اخر|قدم|make|update|edit)$/.test(vb) && !p.dk && !p.tm && !by) return null;
  const go = it => {
    const ch = {};
    if (by) { if (unit === 'd' || it.m == null) ch.k = addDays(it.k === 'ib' ? todayKey() : it.k, Math.max(1, Math.abs(Math.round(by / 1440))) * (by < 0 ? -1 : 1)); else { const M = it.m + by; ch.m = ((M % 1440) + 1440) % 1440; if (M >= 1440 || M < 0) ch.k = addDays(it.k === 'ib' ? todayKey() : it.k, M < 0 ? -1 : 1); } }
    else {
      if (p.dk) ch.k = p.k;
      if (p.tm) { ch.m = p.per ? p.m : asNear(p.m, it.m); if (p.e) ch.e = p.e; }
      if (p.all) ch.all = true;
      if (p.rm != null) ch.rm = p.rm;
      if (ch.k == null && ch.m == null && ch.rm == null && !ch.all) {
        const w = /^\d{1,2}$/.test(arNorm(tail)) ? +arNorm(tail) : asNumW(arNorm(tail).split(' ')[0] || '');
        if (w && w < 24 && it.m != null) ch.m = w > 12 ? w * 60 : asNear(w * 60, it.m);
        else { AS.pend = { need:'move', it }; return { t:`${asQt(it.t)}${tr(" إلى متى؟")}`, btns:[asBtn(tr("بكرة"), () => asChange(it, { k:addDays(todayKey(), 1) })), asBtn(tr("بعد أسبوع"), () => asChange(it, { k:addDays(it.k === 'ib' ? todayKey() : it.k, 7) })), asOpenBtn(it)], in:'edit' }; }
      }
    }
    return asChange(it, ch);
  };
  if (!now.length) {
    if (cx) return go(cx);
    const T = asThings({ ev:1, tk:1 }).filter(y => !y.old && (!day0 || y.k === day0)).sort((a, b) => a.k < b.k ? -1 : 1);
    return T.length ? T.length === 1 ? go(T[0]) : asPick(T, tr("أي موعد تقصد؟"), go) : { t:tr("ما عندك مواعيد أعدّلها."), in:'edit' };
  }
  const M = day0 ? L.filter(y => y.k === day0).concat(L.filter(y => y.k !== day0)) : L;
  if (!M.length) return { t:`${tr("ما لقيت ")}${asQt(nm)}${tr(" عندك.")}`, btns:[asBtn(tr("مواعيدي"), () => ({ t:asListRange(todayKey(), addDays(todayKey(), 6), tr("الأيام السبعة القادمة")) })), ...(p.dk || p.tm ? [asBtn(tr("أضفه موعد جديد"), () => asNew({ ...p, title:nm }))] : [])], in:'edit' };
  if (asSame(M) && !(day0 && M[0].k === day0 && M[1].k !== day0)) return asPick(M, tr("أي واحد تقصد؟"), go);
  return go(M[0]);
}
const AS_DEL = /^(?:ا?حذف|احذفي|احذفه|احذفها|احذفهم|امسح|امسحي|امسحه|امسحها|امسحهم|مسح|شيل|شيلي|شيله|شيلها|الغي|الغ|الغيه|الغيها|الغاء|الغه|الغها|كنسل|كنسلي|كنسله|كنسلها|بطل|ازل|ازيل|ازاله|فك|اسحب على|اسحب علي|سو كنسل|سوي كنسل|سوي لي كنسل|(?:سوي|سو|اعمل)(?: لي)? (?:cancel|delete|حذف|الغاء)|delete|remove|cancel|clear|erase|drop|get rid of|call off|take off|stop)(?=\s|$)\s*/;
function asKill(list, all) {
  asTx(() => { list.forEach(it => {
    if (it.ty === 'ev') setEvents(it.ev.rep !== 'none' && !all ? evList().map(x => x.id === it.id ? { ...x, ex:[...x.ex, it.k] } : x) : evList().filter(x => x.id !== it.id && !(it.ids && it.ids.includes(x.id))));
    else if (it.ty === 'tk') { if (it.k === 'ib') setInbox(inboxList().filter(y => y.id !== it.id).map(y => ({ ...y }))); else setTasks(it.k, tasksOf(it.k).filter(y => y.id !== it.id).map(y => ({ ...y }))); }
  }); });
  AS.last = null; AS.sel = null;
  return { t:`${asOk()}${list.length === 1 ? `${tr("حذفت ")}${asQt(list[0].t)}` : `${tr("حذفت ")}${list.length}`} ✓`, btns:[asUndoBtn()], in:'del' };
}
function asDelete(s) {
  const n = arNorm(s), v = AS_DEL.exec(n);
  if (!v) return null;
  const r = s.slice(v[0].length).trim(), rn = arNorm(r), p = asParse(r), ref = /(?:ه|ها|هم)$/.test(v[0].trim()) || /^(it|that|this)$/.test(rn), keys = asKeys(p.title), wantT = asW(/مهمه|المهمه|مهام|المهام|مهامي|tasks?|قائمه|القائمه|قائمتي|list/).test(rn), wantE = asW(/موعد|الموعد|للموعد|موعدي|حدث|الحدث|مواعيد|المواعيد|مواعيدي|اجتماعات|events?|appointments?/).test(rn), T = asGroup(asThings(wantE && !wantT ? { ev:1 } : wantT && !wantE ? { tk:1 } : { ev:1, tk:1 }).filter(x => !x.old));
  const ask = it => it.ty === 'ev' && it.ev.rep !== 'none' ? { t:`${asQt(it.t)}${tr(" يتكرر. أحذف هذي المرة (")}${asDay(it.k)}${tr(") ولا كل المرات؟")}`, btns:[asBtn(tr("هذي المرة"), () => asKill([it])), asBtn(tr("كل المرات"), () => asKill([it], 1)), asNo()], in:'del' } : { t:`${tr("أحذف ")}${asQt(it.t)} ${asItemWhen(it)}${tr("؟")}`, btns:[asBtn(tr("احذف"), () => asKill([it]), { yes:1, d:1 }), asNo()], in:'del' };
  if (!keys.length) {
    if (ref || !rn) { const it = asRef(); if (it && it.ty !== 'gl') return ask(it); }
    if (asW(/كل|جميع|كامل|all|every|everything|مواعيد|مواعيدي|المواعيد|مهام|المهام|مهامي|events|appointments|tasks/).test(rn) || p.dk) {
      const R = asRange(rn), D = p.dk ? [p.k, p.k] : R ? [R[0], R[1]] : null, f = x => (wantT && !wantE ? x.ty === 'tk' : wantE && !wantT ? x.ty === 'ev' : true), L = [];
      if (!D) return { t:tr("عشان ما ينحذف شيء بالغلط، حدد لي يوم. مثل: احذف مواعيد بكرة"), in:'del' };
      for (let k = D[0]; k <= D[1]; k = addDays(k, 1)) { eventsOn(k).forEach(o => L.push({ ty:'ev', id:o.ev.id, k:o.occ, t:o.ev.title, ev:o.ev, m:o.ev.allDay ? null : mins(o.ev.start) })); tasksOf(k).filter(x => !x.d).forEach(x => L.push({ ty:'tk', id:x.id, k, t:x.t, x, m:x.h ? mins(x.h) : null })); }
      const Q = L.filter(f).filter(x => p.m == null || x.m == null || x.m === p.m || x.m === (p.m + 720) % 1440);
      if (!Q.length) return { t:`${D[0] === D[1] ? asDay(D[0]) : R[2]}${tr(": ما عندك شيء أحذفه.")}`, in:'del' };
      if (Q.length === 1) return ask(Q[0]);
      return { t:`${tr("أحذف ")}${Q.length}${tr("؟")}\n${Q.slice(0, 10).map(x => `• ${x.t} · ${asItemWhen(x)}`).join('\n')}`, btns:[asBtn(tr("احذفها كلها"), () => asKill(Q), { yes:1, d:1 }), asNo()], in:'del' };
    }
    if (!T.length) return { t:tr("ما عندك مواعيد أو مهام أحذفها."), in:'del' };
    if (T.length === 1) return ask(T[0]);
    return asPick(T.sort((a, b) => a.k < b.k ? -1 : 1), tr("أي واحد أحذف؟"), ask);
  }
  let L = asFind(keys, wantT && !wantE ? { tk:1 } : { ev:1, tk:1 });
  if (p.dk) { const D = L.map(x => x.ty === 'ev' && matchRule(x.ev, p.k) && !x.ev.ex.includes(p.k) ? { ...x, k:p.k } : x).filter(x => x.k === p.k); if (D.length) L = D; }
  if (!L.length) { const o = asFind(keys, { hb:1, gl:1 })[0]; if (o) return { t:`${asQt(o.t.trim())}${o.ty === 'hb' ? tr(" عادة. عشان ما تضيع بياناتها احذفها من صفحتها.") : tr(" هدف. عشان ما تضيع بياناته احذفه من صفحته.")}`, btns:[asBtn(tr("افتحها"), () => { asOpen(o); }, { go:1 })], in:'del' }; return { t:`${tr("ما لقيت ")}${asQt(p.title)}${tr(" في مواعيدك ولا مهامك.")}`, btns:T.length ? [asBtn(tr("مواعيدي"), () => ({ t:asListRange(todayKey(), addDays(todayKey(), 6), tr("الأيام السبعة القادمة")) }))] : null, in:'del' }; }
  if (asSame(L)) return asPick(L, tr("أي واحد أحذف؟"), ask);
  return ask(L[0]);
}
/* ----- habits, goals, done ----- */
function asLogHabit(h, k, v) {
  if (v != null && h.kind !== 'count') v = null;
  const o = getVal(k, h.id), n = h.kind === 'count' ? Math.min(9999, o + (v || 1)) : 1;
  if (h.kind !== 'count' && o >= 1) return { t:`${asQt(h.name)}${tr(" مسجّلة من قبل ")}${asDay(k)} ✓`, in:'habit' };
  asTx(() => { setVal(k, h.id, n); });
  AS.last = { ty:'hb', id:h.id }; fx('one');
  const st = streakOf(h);
  return { t:`${asOk()}${tr("سجّلت ")}${asQt(h.name)}${h.kind === 'count' ? `: ${fmtNum(n)}/${targetOf(h)} ${h.unit}` : ''}${k === todayKey() ? '' : ' ' + asDay(k)} ✓${isDone(h, k) && st > 1 ? `\n🔥 ${tr("سلسلتك ")}${streakTxt(h, st)}` : ''}`, btns:[asUndoBtn()], in:'habit' };
}
function asDoneTask(it) {
  asTx(() => { if (it.k === 'ib') { const t = todayKey(), x = findTask('ib', it.id), id = taskMoveTo('ib', it.id, t); if (x) setTasks(t, tasksOf(t).map(y => ({ ...y, ...(y.id === id ? { d:1 } : {}) }))); } else setTasks(it.k, tasksOf(it.k).map(y => ({ ...y, ...(y.id === it.id ? { d:1 } : {}) }))); });
  fx('one'); AS.last = null;
  const left = tasksOf(todayKey()).filter(x => !x.d).length;
  return { t:`${tr("كفو! خلصت ")}${asQt(it.t)} ✓${left ? `\n${tr("باقي لك اليوم: ")}${left}` : ''}`, btns:[asUndoBtn()], in:'done' };
}
const AS_DID = /^(?:و?(?:سجل|سجلي|سجل لي|خلصت|خلصنا|سويت|انجزت|انهيت|انتهيت من|كملت|اكملت|تم|تمت|علم|خلص|انجز|اكمل)|log|done with|done|did|finished|i finished|i did|i completed|completed|complete|mark|check off|tick)(?=\s|$)\s*(?:من |on |لي )?/;
const AS_ACT = /^(?:i )?(?:شربت|قرات|قريت|مشيت|ركضت|جريت|تمرنت|صليت|ذاكرت|درست|راجعت|كتبت|صمت|نمت|سبحت|رحت|لعبت|drank|read|walked|ran|studied|prayed|exercised|slept|wrote|worked out|fasted)(?=\s|$)/;
function asDid(s) {
  const n = arNorm(s), v = AS_DID.exec(n), a = !v && AS_ACT.exec(n);
  if (!v && !a) return null;
  const r = v ? s.slice(v[0].length).trim() : s, p = asParse(r), log = v && /^و?(سجل|علم|log|mark)/.test(v[0]), t = todayKey(), k = p.dk && p.k <= t ? p.k : t;
  if (!r) { const it = asRef(); return it && it.ty === 'tk' && !it.x.d ? asDoneTask(it) : { t:tr("وش اللي خلصته؟ مثل: خلصت مهمة الواجب"), in:'done' }; }
  if (log && (p.tm || (p.dk && p.k > t))) return null;
  const nr = arNorm(r), wantT = asW(/مهمه|مهمتي|المهمه|task/).test(nr), wantH = asW(/عاده|عادتي|العاده|habit/).test(nr), ks = asKeys(asDrop(p.title || r, asW(/\d+/)));
  const am = /\d|كوب|كاس|صفح/.test(nr) || asTok(r).some(x => /^\d+$/.test(x.n)) || asTok(r).some((x, i, l) => i < l.length - 1 && asNumW(x.n)) ? asAmount(asTok(r).map(x => x.n).join(' ')) : null;
  const one = L => L[0], T = wantH ? [] : asFind(ks, { tk:1 }, .65), H = wantT ? [] : asFind(ks, { hb:1 }, a || am ? .45 : .6);
  if (H.length && (!T.length || H[0].s >= T[0].s - .01 || a)) { if (asSame(H) && !am) return asPick(H, tr("أي عادة تقصد؟"), x => asLogHabit(x.h, k, am)); const c = am ? H.find(x => x.h.kind === 'count') || H[0] : one(H); return asLogHabit(c.h, k, am); }
  if (T.length) return asSame(T) ? asPick(T, tr("أي مهمة تقصد؟"), asDoneTask) : asDoneTask(T[0]);
  const g = am ? asGoalAmt(s, 1) : null;
  if (g) return g;
  if (a) return { t:`${tr("ما لقيت عادة تناسب ")}${asQt(s)}.`, btns:[asBtn(tr("أضفها مهمة منجزة"), () => { asTx(() => addTaskOn(k, s, '', { d:1 })); return { t:`${asOk()}${tr("سجّلتها ✓")}`, btns:[asUndoBtn()] }; }), ...asLeft().slice(0, 2).map(h => asBtn(h.name, () => asLogHabit(h, k)))], in:'habit' };
  if (log) return AS_CAL.test(nr) ? null : wantH || !(p.dk || p.title) ? { t:`${tr("ما لقيت عادة اسمها ")}${asQt(p.title || r)}.`, btns:asLeft().slice(0, 3).map(h => asBtn(h.name, () => asLogHabit(h, k))), in:'habit' } : null;
  const e = asFind(ks, { ev:1 }, .7)[0];
  if (e && e.k <= t) { const l = asDone(), id = e.id + '@' + e.k; if (!l.includes(id)) { try { localStorage.setItem(asDoneKey(), JSON.stringify(l.concat(id).slice(-100))); } catch (x) { hush(x); } } return { t:`${asOk()}${tr("خلصت من ")}${asQt(e.t)} ✓`, in:'done' }; }
  return { t:`${tr("ما لقيت مهمة ولا عادة اسمها ")}${asQt(p.title || r)}.`, btns:[asBtn(tr("أضفها مهمة منجزة"), () => { asTx(() => addTaskOn(t, p.title || r, '', { d:1 })); return { t:`${asOk()}${tr("سجّلتها ✓")}`, btns:[asUndoBtn()] }; }), asNo()], in:'done' };
}
const asGoalTxt = g => { const p = goalProg(g); return `${g.icon} ${g.name}: ${fmtNum(p.cur)}/${fmtNum(p.tot)} ${goalUnit(g)} (${Math.round(p.p * 100)}${tr("٪")})`; };
function asGoalAmt(s, soft) {
  const n = arNorm(s), gw = asW(/(?:ال|ل|لل|ب)?(?:هدف|هدفي)|goals?/).test(n), G = goalList().filter(g => !g.doneAt && g.type === 'num');
  const nn = asTok(s).map(x => x.n).join(' '), am = asAmount(nn);
  if (am == null || (!gw && !G.length)) return null;
  const ks = asKeys(s).filter(x => !/^\d|^(اضف|ضيف|ضف|زد|زيد|حط|سجل|خل|خلي|حدث|عدل|وصلت|صار|صرت|ادفع|دفعت|ريال|الف|ميه|خمسميه|من|نقص|اسحب|اطرح|add|set|put|update|minus)$/.test(x) && asNumW(x) == null);
  let L = asFind(ks, { gl:1 }, gw ? .5 : .75).filter(x => x.g.type === 'num');
  if (!L.length && G.length) { const u = G.filter(g => g.unit && n.split(' ').some(w => asSim(w, arNorm(g.unit)) >= .85)); if (u.length === 1 && (gw || soft)) L = [{ ty:'gl', id:u[0].id, t:u[0].name, g:u[0], s:1 }]; }
  if (!L.length && gw && G.length) L = G.map(g => ({ ty:'gl', id:g.id, t:g.name, g, s:1 }));
  if (!L.length) return gw ? { t:tr("ما عندك هدف رقمي بهذا الاسم."), btns:[asBtn(tr("أهدافي"), () => asGoals(''))], in:'goal' } : null;
  const set = /^(خل|خلي|حدث|عدل|وصلت|صار|صرت|set|update)/.test(n), neg = /^(نقص|اسحب|اطرح|سحبت|صرفت|minus|subtract)/.test(n);
  const go = x => { const c = x.g.cur, v = numIn(set ? am : neg ? c - am : c + am, 0, 1e7); asTx(() => { goalSetCur(x.id, v); }); AS.last = { ty:'gl', id:x.id }; const g = goalList().find(y => y.id === x.id), p = goalProg(g); return { t:`${asOk()}${neg ? tr("نقّصت ") : set ? tr("حدّثت ") : tr("أضفت ")}${fmtNum(am)} ✓\n${asGoalTxt(g)}${p.p < 1 ? `\n${tr("باقي ")}${fmtNum(p.tot - p.cur)} ${g.unit}` : " 🎉"}`, btns:[asUndoBtn(), asOpenBtn({ ty:'gl', id:g.id })], in:'goal' }; };
  return asSame(L) ? asPick(L, tr("أي هدف تقصد؟"), go) : go(L[0]);
}
function asGoals(n) {
  const G = goalList().filter(g => !g.doneAt), x = asFind(asKeys(n).filter(w => !/^(كم|باقي|بقي|وش|ايش|كيف|وصلت|وين|علي|تقدمي|نسبه|اخبار|how|much|left|what|is|are|progress)$/.test(w)), { gl:1, done:1 }, .6)[0];
  if (x) { const p = goalProg(x.g), c = goalPace(x.g, p); return { t:`${asGoalTxt(x.g)}\n${p.p >= 1 ? tr("اكتمل 🎉") : `${tr("باقي ")}${fmtNum(p.tot - p.cur)} ${goalUnit(x.g)}${c ? `${tr("، ")}${daysLeftText(c.left)}` : ''}`}`, btns:[asOpenBtn(x)], in:'goal' }; }
  return { t:G.length ? `${tr("أهدافك:")}\n${G.slice(0, 8).map(asGoalTxt).join('\n')}` : tr("ما عندك أهداف حالياً."), btns:G.length ? null : [asBtn(tr("هدف جديد"), () => { openGoal(null); }, { go:1 })], in:'goal' };
}
function asLastTime(s) {
  const n = arNorm(s), m = asW(/(?:متي )?(?:كان(?:ت)? )?اخر (?:مره|مرا)|when did i last|last time(?: i)?/).exec(n);
  if (!m) return null;
  const r = s.slice(m.index + m[0].length), ks = asKeys(r).filter(x => !/^(سويت|رحت|كان|كانت|did|was)$/.test(x)), H = asFind(ks, { hb:1 }, .5)[0], t = todayKey(), ago = k => { const d = daysBetween(k, t); return d === 0 ? tr("اليوم") : d === 1 ? tr("أمس") : `${fmtK(F_DAY, k)} (${tr("قبل ")}${daysAr(d)})`; };
  if (H) { let k = t; for (let i = 0; i < 1000 && k >= H.h.start; i++, k = addDays(k, -1)) if (getVal(k, H.id) > 0) return { t:`${tr("آخر مرة سجّلت ")}${asQt(H.h.name)}: ${ago(k)}`, in:'last' }; return { t:`${asQt(H.h.name)}${tr(" ما سجّلتها ولا مرة.")}`, in:'last' }; }
  const E = [], add = (k, x) => { if (k <= t) E.push([k, x]); };
  evList().forEach(ev => { if (asScore(ks, ev.title) >= .6) for (let k = t, i = 0; i < 400 && k >= ev.date; i++, k = addDays(k, -1)) if (matchRule(ev, k) && !ev.ex.includes(k)) { add(k, ev.title); break; } });
  allTasks().forEach(x => { if (x.d && asScore(ks, x.t) >= .6) add(x.k, x.t); });
  E.sort((a, b) => a[0] < b[0] ? 1 : -1);
  return { t:E.length ? `${tr("آخر مرة ")}${asQt(E[0][1])}: ${ago(E[0][0])}` : tr("ما لقيت شيء بهذا الاسم في سجلك."), in:'last' };
}
/* ----- dates everyone asks about ----- */
const AS_PAY = [[/الراتب|راتبي|راتب|الرواتب|salary|payday/, 27, () => tr("الراتب")], [/حساب المواطن|citizen account/, 10, () => tr("حساب المواطن")], [/الضمان(?: الاجتماعي| المطور)?/, 1, () => tr("الضمان الاجتماعي")]];
function asPay(n, add) {
  const p = AS_PAY.find(x => asW(new RegExp(/(?:ب|ل|عن )?/.source + '(?:' + x[0].source + ')')).test(n));
  if (!p) return null;
  const nm = p[2](), t = todayKey(), have = evList().find(e => asScore(nm, e.title) >= .9), D = d => { let mk = monthOf(t); if (d < +t.slice(8)) mk = addMonths(mk, 1); return mk + '-' + pad(Math.min(d, daysIn(mk))); };
  if (have) { const k = asNextOcc(have); return { t:`${asQt(have.title)}: ${fmtK(F_DAY, k)}${tr("، ")}${inDays(daysBetween(t, k))}`, ev:[have.id, k], in:'date' }; }
  const k = D(p[1]), mk = d => asAdd({ title:nm, k:D(d), all:true, rep:'monthly', rm:0 });
  if (add) { const q = asParse(n); if (q.dk) return mk(+q.k.slice(8)); }
  return { t:`${asQt(nm)}${tr(" ينزل عادةً يوم ")}${p[1]}${tr("، يعني ")}${fmtK(F_DAY, k)} (${inDays(daysBetween(t, k))}).${add ? '' : ''}\n${tr("أضيفه في تقويمك كل شهر؟")}`, btns:[asBtn(tr("أضفه"), () => mk(p[1]), { yes:1, p:1 }), asBtn(tr("يوم ثاني"), () => { AS.pend = { need:'pay', f:mk }; return { t:tr("أي يوم من الشهر؟ اكتب الرقم.") }; }), asNo()], in:'date' };
}
function asWhenIs(s, n) {
  const t = todayKey(), y = +t.slice(0, 4), O = occasions(y).concat(occasions(y + 1)).filter(x => x[0] >= t).sort((a, b) => a[0] < b[0] ? -1 : 1), out = (nm, k) => ({ t:`${nm}: ${fmtK(F_DAY, k)}${F_HIJRI ? ` (${fmtK(F_HIJRI, k)})` : ''}${tr("، ")}${inDays(daysBetween(t, k))}`, in:'date' });
  const R = [[/رمضان|ramadan/, 1], [/عيد الفطر|eid al.?fitr/, 2], [/عيد الاضحي|eid al.?adha/, 3], [/(?:ال)?عيد|eid/, 4], [/يوم التاسيس|التاسيس|founding day/, 5], [/اليوم الوطني|national day/, 6]].find(x => asW(x[0]).test(n));
  if (R) { const ic = ['🌙', '🎉', '🕋', 0, 0, 0], x = O.find(o => R[1] === 4 ? o[1] === '🎉' || o[1] === '🕋' : R[1] === 5 ? o[1] === '🇸🇦' && o[0].slice(5) === '02-22' : R[1] === 6 ? o[1] === '🇸🇦' && o[0].slice(5) === '09-23' : o[1] === ic[R[1] - 1] && o[3]); if (x) return out(x[2], x[0]); }
  return asPay(n);
}
const AS_MAIL = 'naseej.habits@gmail.com';
const asMail = (sub, body) => `mailto:${AS_MAIL}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
/* ----- the conversation ----- */
const AS_ADDV = /^(?:و?(?:ا?ضيف|ا?ضف|اضيفي|ضيفي|ا?ظيف|ا?ظف|اضافه|حط|حطي|احط|سجل|سجلي|اسجل|حدد|احدد|سوي|سو|اسوي|زيد|زد|ازيد|ذكرني|ذكريني|تذكرني|فكرني|تذكير|نبهني|صحيني|قومني|عاير|اضبط|اظبط|ضبط|جهز|انشئ|انشا|انشاء|اعمل|احجز|ادخل|دون|رتب|جدول|ابدا|شغل)|add|create|schedule|set up|set|make|remind me|remind|book|put|new|wake me up|wake me|alert me|notify me)(?=\s|$)\s*(?:لي |لنا |me |up )?/;
const AS_TV = /^(?:ا(?:شتري|تصل|كلم|دفع|سدد|رسل|روح|جيب|خذ|سوي|كتب|راجع|درس|ذاكر|نظف|جهز|شرب|صلي|قرا|طلع|وصل|سلم|رد|شوف|حجز|جدد|طبخ|غسل|كل|قفل|فتح|حضر|خلص|حول|طلب|رجع|غير|رتب|شيك|تاكد|عبي|شحن|بلغ|زور|اخذ|صور|طبع|وقع|رسله)|ان ا\S+|buy|call|pay|send|take|bring|write|clean|email|text|pick|check|finish|submit|get|go|return|renew|wash|cook|feed|water|print)(?=\s|$)/;
const AS_Q = /^(?:و?(?:وش|ايش|اش|شو|شنو|ماذا|ما|هل|كم|متي|وين|اين|اي|فين|مين|ليش|كيف|قول|قل|قولي|وريني|ورني|ارني|وريه|اعرض|عرض|اعرضي|اقرا|اقراي|شيك|تحقق|تاكد|اعطني|عطني|اعطيني|عطيني|افتح|طلع|اخبرني|خبرني|علمني|اعرف|اشوف|شوف|اسال|راجع|ابحث|دور|لخص|عندي (?:شي|شيء|اي|ايش|مواعيد|مهام)|في اي|في شي|فيه شي|باقي|بقي|جيب|هات)|what|what's|whats|when|when's|where|which|who|how|show|list|tell|check|do|does|did|is|are|am|any|have i|give|read|view|see|open|find|look|remaining|left)(?=\s|$)/;
/* nouns about the calendar, with any prefix or possessive */
const AS_CAL = asW(/(?:ال|ل|لل|ب|بال|لال)?(?:مواعيد|موعد|احداث|حدث|فعاليات|فعاليه|مناسبات|مناسبه|اجتماعات|تذكيرات|تذكير|تنبيهات|تنبيه|منبهات|منبه|انذارات|انذار|جدول|تقويم|اجنده|خطط|مخططات|برنامج)(?:ي|ك|نا|تي)?|calendar|schedule|events?|appointments?|reminders?|alarms?|meetings?|agenda/), AS_CITY = [[/لندن|london/, 'Europe/London'], [/دبي|ابوظبي|ابو ظبي|الامارات|dubai/, 'Asia/Dubai'], [/القاهره|مصر|cairo|egypt/, 'Africa/Cairo'], [/نيويورك|new york/, 'America/New_York'], [/باريس|فرنسا|paris/, 'Europe/Paris'], [/اسطنبول|تركيا|istanbul/, 'Europe/Istanbul'], [/طوكيو|اليابان|tokyo/, 'Asia/Tokyo'], [/لوس انجلوس|los angeles/, 'America/Los_Angeles'], [/الهند|دلهي|india/, 'Asia/Kolkata'], [/ماليزيا|kuala/, 'Asia/Kuala_Lumpur'], [/سيدني|استراليا|sydney/, 'Australia/Sydney'], [/مسقط|عمان|muscat/, 'Asia/Muscat'], [/الكويت|kuwait/, 'Asia/Kuwait'], [/قطر|الدوحه|qatar/, 'Asia/Qatar'], [/البحرين|bahrain/, 'Asia/Bahrain'], [/بيروت|لبنان|beirut/, 'Asia/Beirut'], [/المغرب|الدار البيضاء|morocco/, 'Africa/Casablanca'], [/السعوديه|الرياض|جده|مكه|المدينه|الدمام|الشرقيه|تبوك|ابها|حائل|حايل|القصيم|الطايف|جازان|نجران|ام القري|عسير|الخبر|الاحساء|saudi|riyadh|jeddah|mecca/, 'Asia/Riyadh']];
const AS_EVW = /اسنان|dent|محاضر|اجتماع|ميتنج|ميتنق|meeting|موعد|عشاء|غداء|عزيمه|زياره|حفله|زواج|عرس|رحله|سفر|مباراه|فحص|تحليل|اشعه|صيانه|حلاق|طبيب|دكتور|مستشفي|مقابله|دوره|ورشه|نادي|تمرين|اختبار|class|lecture|dinner|lunch|party|flight|interview|doctor|appointment|haircut|exam|gym/;
const asHint = () => [tr("الأسنان بكرة 5 العصر"), tr("أضف مهمة شراء الحليب"), tr("وش باقي من عاداتي؟"), tr("أجّل الأسنان إلى الخميس"), tr("النادي كل أحد وثلاثاء 6 المغرب"), tr("قسّم مهمة البحث إلى جمع المصادر وكتابة ومراجعة")];
function asReply(txt) {
  const h0 = AS.last, r = asReply0(txt);
  if (r.in === 'unk') { AS.fail = (AS.fail || 0) + 1; asMissAdd(txt); if (AS.fail >= 2 && r.title !== undefined) { AS.fail = 0; r.open = () => openEvent(null, null, { k:r.k || todayKey(), title:r.title }); r.t = tr("ما ضبطت معي، فتحت لك النموذج وعبّيته باللي فهمته."); r.btns = null; } } else AS.fail = 0;
  if (!AS.last) AS.last = r.in === 'del' || r.in === 'undo' || r.in === 'done' ? null : h0;
  return r;
}
function asPending(s, n) {
  const o = AS.pend, p = asParse(s);
  if (!o) return null;
  AS.pend = null;
  if (o.need === 'title') { const e = { ...o.e, title:p.title || s.trim().slice(0, 80) }; if (p.dk) { e.k = p.k; e.dk = true; } if (p.m != null) e.m = p.m; return asNew(e, e.m != null || e.dk); }
  if (o.need === 'when' || o.need === 'move') {
    if (p.title && (p.dk || p.tm) && asKeys(p.title).length) return null;
    if (o.need === 'when' && AS_DAYPART.test(n)) p.all = true;
    if (p.m == null && !p.all) { const w = /^\d{1,2}$/.test(n) ? +n : asNumW(n); if (w && w < 24) p.m = (w < 7 ? w + 12 : w) * 60; }
    if (!p.dk && p.m == null && !p.all && !p.rep) { if (p.title && asKeys(p.title).length && s.split(' ').length > 1) return null; return o.need === 'move' ? { t:tr("ما ضبطت معي، افتحه وعدّل وقته من هنا."), btns:[asOpenBtn(o.it)], in:'edit' } : { t:tr("ما ضبطت معي، فتحت لك النموذج."), open:() => openEvent(null, null, { k:o.e.k || todayKey(), title:o.e.title }), in:'ask' }; }
    if (o.need === 'move') return asChange(o.it, { ...(p.dk ? { k:p.k } : {}), ...(p.m != null ? { m:p.per ? p.m : asNear(p.m, o.it.m) } : {}), ...(p.all ? { all:true } : {}) });
    const e = { ...o.e }; if (p.dk) { e.k = p.k; e.dk = true; } if (p.m != null) e.m = p.m; if (p.e) e.e = p.e; if (p.all) e.all = true; if (p.rep) { e.rep = p.rep; e.days = p.days; if (!e.dk) e.k = p.k; } if (p.rm != null) e.rm = p.rm;
    if (o.e.dk && p.m != null && !p.dk && o.e.k === todayKey() && p.m <= nowMin() && !p.per && p.m + 720 < 1440) e.m = p.m + 720;
    return asNew(e, 1);
  }
  if (o.need === 'steps') { const P = asParts(s); return P.length ? asSteps(o.it, o.name, P) : null; }
  if (o.need === 'days') { const q = asNumW(n.split(' ')[0]) || +((/\d+/.exec(n) || [])[0]) || (/يومين/.test(n) ? 2 : /اسبوع|week/.test(n) ? 7 : 0); return q ? asOverDays({ ...o.it, t:'' }, '', Math.max(2, Math.min(31, q))) : null; }
  if (o.need === 'pay') { const q = +((/\d+/.exec(asTok(s).map(x => x.n).join(' ')) || [])[0]); return q >= 1 && q <= 31 ? o.f(q) : null; }
  return null;
}
const AS_DAYPART = /^(طوال اليوم|كل اليوم|اليوم كامل|يوم كامل|ما له وقت|بدون وقت|بلا وقت|all day|whole day|any ?time)$/;
function asReply0(txt) {
  const C = asClean(txt), s = C.s, n = arNorm(s).replace(/[؟?!.،,]+$/g, '').replace(/\s+/g, ' ').trim(), W = r => asW(r).test(n), L = (AS.log || []).filter(x => x.btns && !x.used).slice(-1)[0], lb = L && AS.log.slice(-3).includes(L) ? L.btns : null;
  const nn = asTok(s).map(x => x.n).join(' '), qm = /[؟?]\s*$/.test(String(txt).trim());
  if (!n) return { t:tr("اكتب لي وش تبي، وأنا حاضر."), in:'other' };
  /* an answer to the buttons of the last message */
  if (lb) {
    const b = lb.find(x => arNorm(x.l) === n) || (/^(نعم|ايه|اي|ايوه|اها|اكيد|تمام|اوكي|ok|okay|yes|yep|yeah|sure|احفظ|احفظها|احفظه|احذف|احذفه|احذفها|موافق|يلا|ممتاز|حلو|زين|save|delete|do it)$/.test(n) ? lb.find(x => x.yes) : /^(لا|لا شكرا|الغ|الغاء|خلاص|كنسل|no|nope|cancel|never ?mind|لا خلاص|بلاش)$/.test(n) ? lb.find(x => x.no) : null);
    if (b) { L.used = 1; AS.pend = null; return b.f() || { t:tr("تمام ✓"), in:'btn' }; }
  }
  if (/^(لا|لا شكرا|الغ|الغاء|خلاص|كنسل|no|cancel|never ?mind|بلاش)$/.test(n)) { const had = AS.pend; AS.pend = null; return { t:had ? tr("تمام، ألغيته.") : tr("تمام."), in:'no' }; }
  if (/^(تراجع|رجع|رجعه|رجعها|ارجع|رجع اللي كان|undo|revert)$/.test(n)) return asUndo();
  if (/^(تمام|اوكي|ok|okay|زين|حلو|ممتاز|كفو|نعم|ايه|yes|good|great|cool)$/.test(n)) return { t:tr("تمام 👍"), in:'other' };
  if (/^(شكرا|مشكور|مشكوره|يعطيك|تسلم|تسلمين|ما قصرت|جزاك|الله يعطيك|thanks|thank you|thx)/.test(n) || /^الله يعافيك|^يعطيك العافيه/.test(arNorm(txt).trim()) && n.split(' ').length < 4) return { t:[tr("العفو! 🌷"), tr("حياك الله 🌷"), tr("بالخدمة دايماً 🌷")][AS_N++ % 3], in:'thanks' };
  /* a complaint: a short apology and a way out */
  if (/^(غلط|خطا|مو كذا|مب كذا|مو كذه|مهب كذا|ليس كذا|مو صح|مو صحيح|مو هذا|مو هذي|ما ضبط|ما ضبطت|ما زبط|ما فهمت علي|ما فهمتني|وش السالفه|وش ذا|وش هذا|لا غلط|لا مو كذا|wrong|(?:that|this|it)(?:'?s| is) (?:all )?wrong|not (?:that|this|right)|incorrect)(?=\s|$)/.test(n)) {
    const it = asRef(), rest = n.replace(/^(?:لا )?(?:غلط|خطا|مو كذا|مب كذا|مو كذه|مو صح|مو صحيح|wrong)\s*/, '');
    if (it && rest && it.ty !== 'gl') { const p = asParse(rest); if (p.dk || p.tm) return asChange(it, { ...(p.dk ? { k:p.k } : {}), ...(p.tm ? { m:p.per ? p.m : asNear(p.m, it.m) } : {}), sc:'all' }, 1); }
    return { t:it ? `${tr("المعذرة منك. أرجّع ")}${asQt(it.t)}${tr(" ولا أعدّله؟")}` : tr("المعذرة منك. قل لي وش تبي وأضبطه لك."), btns:it ? [...(AS.undo && Object.keys(AS.undo).length ? [asUndoBtn()] : []), asOpenBtn(it), asBtn(tr("احذفه"), () => it.ty === 'gl' ? { t:tr("احذفه من صفحته."), btns:[asOpenBtn(it)] } : asKill([it], 1))] : [asBtn(tr("مواعيدي اليوم"), () => ({ t:asListDay(todayKey()) })), asBtn(tr("موعد جديد"), () => { openEvent(null, null, {}); }, { go:1 })], in:'sorry' };
  }
  if (W(/(?:حولني|وصلني|كلمني|اكلم|اتكلم مع|اتواصل مع|ابي) ?(?:علي |على |ل|الي |مع )?(?:موظف|شخص|انسان|بشر|الدعم|خدمه العملاء|احد|الاداره)(?: حقيقي)?|لموظف|للموظف|human|real person|customer (?:service|support)|support team|شكوي|اشتكي/) && !AS_ADDV.test(n)) return { t:`${tr("أبشر، راسلنا على ")}${AS_MAIL}${tr(" ونرد عليك. الرسالة ترسلها أنت بنفسك.")}`, btns:[{ l:tr("افتح البريد"), h:asMail(tr("رسالة من مستخدم نسيج"), '') }], in:'human' };
  if (/^(مساعده|ساعدني|المساعده|وش تقدر تسوي|ايش تقدر تسوي|وش تعرف|وش تسوي|كيف استخدمك|كيف اضيف|help|what can you do|commands)/.test(n)) return { t:`${tr("أقدر أضيف وأعدّل وأحذف مواعيدك ومهامك، وأسجّل عاداتك، وأحدّث أهدافك، وأقسّم وأرتّب يومك. جرّب:")}\n${asHint().map(x => '• ' + x).join('\n')}`, in:'help' };
  if (/^(?:مين|من|وش|ايش) (?:انت|انته|انتي|اسمك)|^(?:who are you|what'?s your name)/.test(n)) return { t:tr("أنا مساعد نسيج، أرتب مواعيدك ومهامك وعاداتك وأهدافك. قل لي وش تبي."), in:'help' };
  /* greetings alone */
  if (/^(السلام عليكم|سلام عليكم|سلام|السلام|هلا|هلو|اهلا|اهلين|مرحبا|هاي|الو|صباح (?:الخير|النور|الورد)|(?:مساء|مسا) ?(?:الخير|النور|الورد)|كيفك|كيف حالك|كيف حالكم|كيف الحال|كيف الامور|ما الاخبار|وش الاخبار|شلونك|شخبارك|اخبارك|وش اخبارك|كيف يومك|hi|hello|hey|good (?:morning|evening|afternoon|night)|how are you|تصبح علي خير)(?=\s|$)/.test(arNorm(asPlain(txt)).trim().replace(/[؟?!.،,]/g, '')) && n.split(' ').length <= 5 && (/^(?:وش اخبارك|ما الاخبار|وش الاخبار|كيف|كيفك|how are|شلونك)/.test(n) ? !AS_CAL.test(n) : !AS_Q.test(n) && !asParse(s).dk)) {
    const x = arNorm(txt);
    if (/كيف|شلون|شخبار|اخبارك|how are/.test(x)) return { t:`${tr("بخير دامك بخير 🌷")}\n${asBrief(todayKey())}`, in:'greet' };
    return { t:`${/سلام/.test(x) ? tr("وعليكم السلام ورحمة الله") : /صباح|morning/.test(x) ? tr("صباح النور ☀️") : /مساء|evening/.test(x) ? tr("مساء النور 🌙") : /تصبح|night/.test(x) ? tr("وأنت من أهله 🌙") : tr("هلا فيك")}\n${asBrief(todayKey())}`, in:'greet' };
  }
  /* "the dentist, make it 6": the verb goes first */
  const mv = /^(\S.*?)\s+(خلها|خله|خليها|خليه|اجلها|اجله|غيرها|غيره|انقلها|انقله|اخرها|اخره|قدمها|قدمه|زيدها|زيده|احذفها|احذفه|الغيها|الغيه|شيلها|شيله)(?=\s|$)/.exec(n);
  if (mv && !AS_ADDV.test(n) && !AS_EDT.test(n) && !AS_DEL.test(n) && arNorm(s).startsWith(mv[1])) return asReply0(`${s.slice(mv[0].length - mv[2].length, mv[0].length).replace(/(?:ها|ه)$/, '')} ${s.slice(0, mv[1].length)} ${s.slice(mv[0].length)}`);
  /* a new request drops the open question; anything else answers it */
  const cmd = AS_DEL.test(n) || AS_SPL.test(n) || (AS_EDT.test(n) && !(AS.pend && /^(خل|خلي|خله|خلها|خليها|خليه|make it)\s/.test(n))) || AS_ADDV.test(n) || AS_DID.test(n) || (AS_Q.test(n) && !AS_DAYPART.test(n) && !/^(ما|بقي|راجع)\s/.test(n)) || qm;
  if (AS.pend && (AS.pend.need === 'steps' ? !AS_DEL.test(n) && !qm : !cmd)) { const s1 = asDrop(s, /^()(?:خل|خلي|خله|خلها|خليها|خليه|make it)(?=\s)/), r = asPending(s1, arNorm(s1)); if (r) return r; }
  if (cmd) AS.pend = null;
  if (/^(كنسل|cancel)/.test(n) || AS_DEL.test(n)) { const r = asDelete(s); if (r) return r; }
  const lt = asLastTime(s); if (lt) return lt;
  { const r = asLink(s); if (r) return r; }
  if (/^(?:plan|arrange|organi[sz]e)(?: my)? (?:day|today|tomorrow)$/.test(n)) return asPlanDay(/tomorrow/.test(n) ? addDays(todayKey(), 1) : todayKey());
  { const r = asSplit(s); if (r) return r; }
  if (/^(?:خلها|خلهم|خليها|وزعها|قسمها)\s+(?:على|علي)\s+(?:\S+ )?(?:يوم|ايام|يومين|اسبوع)/.test(n)) { const m = /(?:على|علي)\s+(?:(\S+) )?(يومين|يوم|ايام|اسبوع)/.exec(n), it = asRef(), D = /يومين/.test(m[2]) ? 2 : /اسبوع/.test(m[2]) ? 7 : asNumW(m[1]) || 3; return it && it.ty === 'tk' ? asOverDays(it, '', D) : asSpread(D); }
  /* clock and calendar */
  const tq = !AS_ADDV.test(n) && !AS_CAL.test(n) && !AS_EVW.test(n) && !/فاضي|فراغ/.test(n);
  if (tq && W(/(?:ال)?(?:وقت|ساعه|توقيت)|time/) && (!asParse(s).tm || /الان|الحين|الحالي|now|current/.test(n))) {
    const c = AS_CITY.find(x => asW(new RegExp(/(?:ب|ل|لل)?/.source + '(?:' + x[0].source + ')')).test(n));
    if (c) { let v = ''; try { v = new Intl.DateTimeFormat('en-GB', { timeZone:c[1], hour:'2-digit', minute:'2-digit', hourCycle:'h23' }).format(new Date()); } catch (e) { hush(e); } if (v) { const w = c[0].exec(n)[0]; return { t:`${tr("الساعة الآن هناك (")}${w}): ${fmtTime(v)}`, in:'time' }; } }
    if (/كم|وش|ايش|ما|هل|قول|الان|الحين|الحالي|عندك|what|now|current/.test(n) || n.split(' ').length < 3) return { t:`${/ (?:في|ب) ?\S/.test(n) && !/ في (?:الساعه|الوقت|اللحظه)/.test(n) ? tr("ما عندي توقيت ذاك المكان. ") : ''}${tr("الساعة عندك الحين ")}${fmtTime(hm(nowMin()))}`, in:'time' };
  }
  if (tq && W(/(?:ال|ب|بال)?تاريخ|اي يوم|يوم ايش|وش يوم|وش اليوم|ايش اليوم|شنو اليوم|ما هو اليوم|ما اليوم|يصادف|يوافق|يقع|date|what day|which day/) && !/متي|خلص|انتهاء/.test(n)) { const q = asParse(s), k = q.dk && !/^(?:هل )?(?:ال)?يوم .*(?:صح|ولا لا|ام لا)|^هل (?:ال)?يوم/.test(n) ? q.k : todayKey(); return { t:`${asDay(k) === fmtK(F_DAY, k) ? '' : asDay(k) + ' '}${fmtK(F_DAY, k)}${F_HIJRI ? `\n${fmtK(F_HIJRI, k)}` : ''}`, in:'date' }; }
  if (/^(?:هل )?اليوم \d.*(?:صح|ولا لا|ام لا|\u061f)|^هل اليوم \d/.test(nn)) { const t = todayKey(); return { t:`${tr("اليوم ")}${fmtK(F_DAY, t)}${F_HIJRI ? `\n${fmtK(F_HIJRI, t)}` : ''}`, in:'date' }; }
  if (/^(?:كم|وش|ايش|قل لي|قولي|قول لي)?\s*(?:هي )?(?:الساعه|الوقت)(?: كم| الان| الحين| عندك| هي| ايش)*$|^كم (?:صارت|الساعه)|^(?:what(?:'s| is) the time|what time is it)/.test(n)) return { t:`${tr("الساعة عندك الحين ")}${fmtTime(hm(nowMin()))}`, in:'time' };
  if (/^(?:(?:كم|وش|ايش|ما|ما هو|اي|قل لي|اعطني|عطني|قولي|قول لي)\s*)?(?:هو )?(?:التاريخ|تاريخ اليوم|التاريخ اليوم|تاريخ|يوم اليوم|اليوم (?:كم|ايش|وش|اي يوم)|يومنا|(?:اي |ايش |وش )?يوم (?:هذا|اليوم)|يوم هو)(?: اليوم| الهجري| كم| هو)*$|^(?:اليوم )?(?:كم التاريخ|اي يوم|ايش اليوم|وش اليوم|ما اليوم|ما هو اليوم|كم اليوم)(?: اليوم)?$|^(?:what(?:'s| is) (?:the |today'?s )?date|what day is (?:it|today))/.test(n)) { const t = todayKey(); return { t:`${tr("اليوم ")}${fmtK(F_DAY, t)}${F_HIJRI ? `\n${fmtK(F_HIJRI, t)}` : ''}`, in:'date' }; }
  if (/^(?:كم باقي (?:علي|على|ل)|متي|كم بقي (?:علي|على|ل)|when is|how long until|days until)/.test(n)) { const r = asWhenIs(s, n); if (r) return r; const p = asParse(n.replace(/^(?:كم (?:باقي|بقي) (?:علي|على|ل)|متي|when is|how long until|days until)\s*/, '')); if (p.dk && !p.title && p.k >= todayKey()) return { t:`${fmtK(F_DAY, p.k)}${tr("، ")}${inDays(daysBetween(todayKey(), p.k))}`, in:'date' }; }
  /* the day at a glance */
  if (W(/ملخص(?: يومي| اليوم| بكره)?|لخص(?: لي)? (?:يومي|اليوم)|كيف (?:يومي|جدولي)|(?:daily )?briefing|summary|summari[sz]e|my day/) && !AS_ADDV.test(n)) { const p = asParse(s), k = p.dk ? p.k : todayKey(), N = k === todayKey() ? asNotices() : []; return { t:`${asDay(k)}:\n${asBrief(k)}${N.length ? '\n' + N.join('\n') : ''}`, btns:[asBtn(tr("رتّب يومي"), () => asPlanDay(k))], in:'brief' }; }
  if (W(/فاضي|فاضيه|فراغ|فراغي|متفرغ|متفرغه|وقت فاضي|اوقات فراغ|مشغول|free|available|busy/) && !AS_ADDV.test(n)) { const p = asParse(s); return { t:asFree(p.dk ? p.k : todayKey()), in:'free' }; }
  /* habits */
  const isQ = qm || AS_Q.test(n) || (!AS_ADDV.test(n) && W(/وش|ايش|هل|(?:كل |جميع )?(?:ال)?(?:مواعيد|فعاليات|احداث|اجتماعات)|اي وقت|اي يوم|في اي|اذا عندي|اذا فيه|اي شي|اي حاجه|ولا لا|ام لا|من سيحضر/));
  if (W(/(?:ال|ل|لل)?(?:عاده|عادات|عاداتي|عادتي)|habits?/) && (isQ || /^(عاداتي|العادات|عادات|my habits|habits)/.test(n))) {
    const t = todayKey(), H = asLeft(), all = active().filter(h => canDo(h, t));
    if (W(/ستريك|سلسله|سلسلتي|streak/)) { const B = active().map(h => [h, streakOf(h)]).sort((a, b) => streakLen(...b) - streakLen(...a)).slice(0, 5); return { t:B.map(x => `• ${x[0].name}: ${streakTxt(...x)}`).join('\n') || tr("ما عندك عادات."), in:'habits' }; }
    return { t:!all.length ? tr("ما عندك عادات اليوم.") : H.length ? `${tr("باقي لك ")}${H.length}${tr(" من ")}${all.length}:\n${H.map(h => `• ${h.icon} ${h.name}${h.kind === 'count' ? ` ${fmtNum(getVal(t, h.id))}/${targetOf(h)}` : ''}`).join('\n')}` : tr("كل عاداتك اليوم مكتملة 👏"), btns:H.slice(0, 3).map(h => asBtn('✓ ' + h.name, () => asLogHabit(h, t))), in:'habits' };
  }
  if (W(/ستريك|سلسله|سلسلتي|streak/)) { const x = asFind(asKeys(s).filter(w => !/^(كم|وش|ستريك|سلسله|سلسلتي|streak|how|what|long|is)$/.test(w)), { hb:1 }, .6)[0], d = dayStreak(); return { t:x ? `${asQt(x.h.name)}: ${streakTxt(x.h, streakOf(x.h))} 🔥` : `${tr("سلسلة أيامك ")}${daysAr(d.run)} 🔥`, in:'habits' }; }
  /* goals */
  const gw = W(/(?:ال|ل|لل|ب)?(?:هدف|هدفي|اهداف|اهدافي)|goals?/);
  if (gw && (isQ || /^(اهدافي|الاهداف|هدفي|my goals?|goals)/.test(n)) && !AS_ADDV.test(n)) return asGoals(n);
  if (gw && AS_ADDV.test(n) && !/\d/.test(nn) && asAmount(nn) == null && !/^(?:ذكر|نبه)/.test(n)) { const nm = asDrop(s.slice(AS_ADDV.exec(n)[0].length), /^()(?:ال)?(?:هدف|goal|a goal|new goal)(?: جديد| اسمه| بعنوان| called| to)*(?=\s|$)/).replace(/^[:\s]+/, ''); if (nm) return asSplit((/قسم/).source + ' ' + (/هدف/).source + ' ' + nm); return { t:tr("افتح نموذج الهدف وعبّه."), btns:[asBtn(tr("هدف جديد"), () => { openGoal(null); }, { go:1 })], in:'goal' }; }
  if ((gw && /\d|الف|ميه|مئه/.test(nn)) || (/^(اضف|ضيف|ضف|زد|زيد|حط|خل|خلي|حدث|وصلت|ادخرت|وفرت|جمعت|دفعت|سحبت|نقص|اسحب|صرفت|add|saved|i saved|put|set)(?=\s)/.test(n) && /\d|الف|ميه|مئه/.test(nn) && goalList().length)) { const r = asGoalAmt(s, /^(ادخرت|وفرت|جمعت|saved|i saved)/.test(n)); if (r) return r; }
  /* done and logged */
  { const r = asDid(s); if (r) return r; }
  { const r = AS_EDT.test(n) ? asEdit(s) : null; if (r) return r; }
  if (/^(?:و?(?:ذكرني|نبهني|فكرني)|remind me|و?قبل)/.test(n) && AS.last && AS.last.ty !== 'hb') { const p = asParse(s), it = asRef(); if (it && p.rm != null && !p.title && !p.tm) return asChange(it, { rm:p.rm, sc:'all' }); }
  if (asPay(n) && (AS_ADDV.test(n) || isQ || n.split(' ').length <= 3)) return asPay(n, 1);
  /* questions */
  const p = asParse(s), R = asRange(n), short = /^(?:(?:كل )?(?:ال)?(?:مواعيد|فعاليات|مناسبات|احداث|اجتماعات|تذكيرات|تنبيهات|منبهات|انذارات|جدول|اجنده|قوائم|مهام|قائمه|قايمه|لسته)(?:ي|نا)?|قائمتي|قايمتي|قائمه (?:المنبهات|المواعيد|المهام|التذكيرات)|تقويمي|التقويم|يومي|حاله المنبه|التالي|agenda|schedule|my (?:day|schedule|tasks|events|appointments|calendar|reminders|alarms)|tasks|events|appointments)(?=\s|$)/.test(n);
  const hourQ = /(?:الساعه كم|كم الساعه|متي|في اي ساعه|اي ساعه|باي ساعه)$/.test(n), addv = AS_ADDV.exec(n);
  const mk = addv && /^(?:سوي|اضف|اعمل|make|create)/.test(n) && /^(?:ال)?(?:قائمه|قايمه|لسته) (?:ب|لل|ال|بال|بكل )/.test(arNorm(s.slice(addv[0].length))) && AS_CAL.test(n);
  if (mk || (isQ || short || hourQ) && !(addv && !qm && !/^(?:جدول|تذكير)/.test(n)) || (addv && qm && /عندي|لدي/.test(n))) {
    const lw = W(/(?:ال|ل|لل|ع|عال|بال|ب)?(?:قائمه|قايمه|قايمتي|قائمتك|قائمتي|قوائم|قوائمي|لسته|ليسته|مشتريات|المشتريات|مقاضي|المقاضي)|lists?|shopping/), tw = W(/(?:ال)?(?:مهمه|مهام|مهامي|مهمات|مهمتي)|tasks?|to.?dos?/), nx = W(/(?:ال)?(?:جاي|جايه|تالي|تاليه|قادم|قادمه|مقبل)|next|upcoming/) && !R;
    const FL = /^(وش|ايش|اش|شو|شنو|ماذا|ما|هل|كم|متي|وين|اين|اي|فين|مين|كيف|قول|قل|قولي|وريني|ورني|ارني|اعرض|عرض|اقرا|شيك|تحقق|تاكد|اعطني|عطني|اعطيني|عطيني|افتح|طلع|اخبرني|خبرني|علمني|اعرف|اشوف|شوف|راجع|ابحث|دور|لدي|عندي|عندنا|لدينا|لي|شي|شيء|اشياء|يكون|بيكون|راح|سيكون|كان|باقي|بقي|الباقي|تبقي|المتبقي|هناك|مهم|الاشياء|لها|له|الاشغال|اشغال|اشغالي|اخلصها|اخلص|عنها|فيه|فيها|في|اذا|انا|علي|جدول|جدولي|الجدول|اجنده|الاجنده|لازم|اسوي|بسوي|افعل|سافعل|اروح|بروح|ساذهب|يصير|بيصير|صاير|يحصل|بيحصل|حاصل|خططت|خطط|مخطط|حطيت|حطيتها|ضبطت|ضبطتها|مضبوطه|المضبوطه|مفعله|المفعله|ينبه|ينبهني|ان|انت|اللي|التي|الذي|تم|ولا|لا|ام|صح|صحيح|بعد|قبل|بكل|كلها|الموجود|المتوفره|الباقيه|باقيه|القادمين|حاجه|اغراض|الاغراض|العناصر|عناصر|مدخلات|حاله|غير|سويت|كلم|هنا|الان|الحين|الحاليه|شهر|بين|بهذا|لهذا|التاريخ|هاذي|هاذا|السنه|قائمه|القائمه|القايمه|قايمه|القوائم|قوائم|قوائمي|القايمة|سجلت|مجدوله|المجدوله|مجدول|بيكون|سوي|اسبوع|الاسبوع|هالاسبوع|شهر|الشهر|هذا|هذي|هذه|نهايه|الايام|ايام|ساعه|الساعه|وقت|الوقت|موعده|موعدها|تفاصيل|معلومات|احداث|الاحداث|عدد|اخر|اول|ورا|وراي|مخطط|مخططاتي|خطط|خططي|يومي|بخصوص|حول|سوف|الموجوده|المسجله|رجاء|جاي|الجاي|التالي|التاليه|تالي|قادم|مقبل|what|what's|whats|when|when's|where|which|who|how|show|tell|check|do|does|did|is|are|am|any|have|has|i|me|got|there|going|scheduled|schedule|plan|plans|planned|today|tomorrow|week|month|next|upcoming|many|much|left|remaining|you|please|on|day|time|have to|need)$/;
    const ks = asKeys(p.title).filter(x => !FL.test(x) && !AS_CAL.test(x) && !/^\d+$/.test(x)), rng = R || (p.dk ? [p.k, p.k, asDay(p.k)] : null);
    if (lw) { const F = asFind(ks.length ? ks : asKeys((/التسوق/).source), { tk:1 }, .6)[0], x = F && findTask(F.k, F.id); if (x && x.s && x.s.length) return { t:`${x.t}:\n${x.s.map(y => `${y.d ? '✓' : '•'} ${y.t}`).join('\n')}`, btns:[asOpenBtn(F)], in:'list' }; }
    if ((lw || tw) && !ks.length) {
      if (rng) { const o = []; for (let k = rng[0]; k <= rng[1]; k = addDays(k, 1)) tasksOf(k).forEach(x => o.push(`${x.d ? '✓' : '•'} ${x.t}${rng[0] !== rng[1] ? ` (${asDay(k)})` : ''}`)); return { t:o.length ? `${tr("مهام ")}${rng[2]}:\n${o.slice(0, 15).join('\n')}` : `${rng[2]}: ${tr("ما عندك مهام.")}`, in:'list' }; }
      const o = asOpenTasks(); return { t:o.length ? `${tr("مهامك الباقية:")}\n${o.slice(0, 12).map(x => `• ${x.t}${x.k !== todayKey() ? ` (${asDay(x.k)})` : ''}`).join('\n')}${o.length > 12 ? `\n+${o.length - 12}` : ''}` : tr("ما عندك مهام باقية 👏"), btns:o.length > 2 ? [asBtn(tr("رتّب يومي"), () => asPlanDay(todayKey())), asBtn(tr("وزّعها على الأسبوع"), () => asSpread(7))] : null, in:'list' };
    }
    if (nx && !ks.length && !p.dk) { const x = asItems().find(y => !y.done && !y.past); return x ? { t:`${x.t}: ${asSub(x)}`, ev:x.o ? [x.o.ev.id, x.o.occ] : null, in:'list' } : { t:tr("ما عندك مواعيد قادمة."), in:'list' }; }
    if (ks.length) {
      const F = asFind(ks, { ev:1, tk:1 }, .6), G = rng ? F.map(x => { if (x.ty !== 'ev') return x; for (let k = rng[0]; k <= rng[1]; k = addDays(k, 1)) if (matchRule(x.ev, k) && !x.ev.ex.includes(k)) return { ...x, k }; return x; }).filter(x => x.k >= rng[0] && x.k <= rng[1]) : F;
      if (G.length) { const x = G[0]; AS.last = { ty:x.ty, id:x.id, k:x.k }; return { t:G.slice(0, 5).map(y => `${G.length > 1 ? '• ' : ''}${y.t}: ${asItemWhen(y)}${y.ev && y.ev.place ? ` 📍 ${y.ev.place}` : ''}`).join('\n'), ev:x.ty === 'ev' ? [x.id, x.k] : null, btns:x.ty === 'tk' ? [asOpenBtn(x)] : null, in:'list' }; }
      const o = asWhenIs(s, n); if (o) return o;
      const cal = short || hourQ || R || AS_CAL.test(n) || W(/عندي|عندنا|لدي|لدينا|(?:ال|ل|لل|ب)?(?:موعد|مواعيد|مواعيدي|موعدي|حدث|احداث|اجتماع|اجتماعات|اجتماعاتي|تقويم|تقويمي|جدول|جدولي|تذكير|تذكيرات|منبه|منبهات)|متي|have|schedule|calendar|meetings?|events?|appointments?|reminders?|alarms?|when/) || lw || tw;
      if (cal) return rng ? { t:`${tr("ما لقيت ")}${asQt(ks.map(x => (asTok(p.title).find(y => y.n === x) || {}).o || x).join(' '))}.\n${rng[0] === rng[1] ? asListDay(rng[0]) : asListRange(rng[0], rng[1], rng[2])}`, in:'list' } : { t:`${tr("ما لقيت ")}${asQt(ks.map(x => (asTok(p.title).find(y => y.n === x) || {}).o || x).join(' '))}${tr(" في مواعيدك ولا مهامك.")}`, btns:[asBtn(tr("مواعيدي"), () => ({ t:asListRange(todayKey(), addDays(todayKey(), 6), tr("الأيام السبعة القادمة")) })), ...(p.title.length < 40 ? [asBtn(tr("أضفه موعد"), () => asNew({ title:ks.map(x => (asTok(p.title).find(y => y.n === x) || {}).o || x).join(' ') }))] : [])], in:'list' };
    } else return { t:rng ? rng[0] === rng[1] ? asListDay(rng[0]) : asListRange(rng[0], rng[1], rng[2]) : AS_CAL.test(n) || W(/عندي|مواعيد\S*|موعد\S*|جدول\S*|تقويم\S*|احداث\S*|لدي|ورا\S*|يومي|calendar|schedule|have|events?|appointments?|agenda|day|تذكير\S*|منبه\S*|reminders?|alarms?|مخطط\S*|خطط\S*/) ? short && !/يومي|day/.test(n) ? asListRange(todayKey(), addDays(todayKey(), 6), tr("الأيام السبعة القادمة")) : asListDay(todayKey()) : `${tr("ما فهمت سؤالك.")}\n${asBrief(todayKey())}`, in:AS_CAL.test(n) || rng || short || lw || tw || W(/عندي|لدي|ورا\S*|يومي|اسوي|افعل|بسوي|have|day/) ? 'list' : 'unk' };
    return { t:tr("هذا خارج شغلي، أنا أعرف مواعيدك ومهامك وعاداتك وأهدافك. تبي وحدة من هذي؟"), btns:[asBtn(tr("مواعيدي اليوم"), () => ({ t:asListDay(todayKey()) })), asBtn(tr("ملخص يومي"), () => ({ t:asBrief(todayKey()) }))], in:'unk' };
  }
  /* tasks and lists */
  const body = addv ? s.slice(addv[0].length).trim() : s, bn = arNorm(body), call = addv ? addv[0].trim() : '', rem = /^و?(ذكرني|ذكريني|تذكرني|فكرني|نبهني|تذكير|remind|alert|notify)/.test(call), wake = /^(صحيني|قومني|wake)/.test(call);
  const li = /^(.+?)\s+(?:الي|ل|في|على|علي|ع|لل|to|on)\s*(?:ال|ل)?(?:قائمه|قايمه|قائمتي|لسته|ليسته|the|my)\s*(.*?)(?:\s*list)?$/.exec(bn);
  if (addv && li && (/قائمه|لسته|ليسته/.test(bn) || /list$/.test(bn)) && !/^(?:قائمه|لسته)/.test(bn)) {
    const nm = li[2] || (/المهام/).source, items = asParts(body.slice(0, li[1].length));
    if (/^(ال)?مهام|^مهامي|^tasks?|^to.?do/.test(nm)) return asAddTasks(items, { k:p.dk ? p.k : null, dk:p.dk });
    const F = asFind(nm, { tk:1 }, .6)[0], lab = `${tr("قائمة ")}${body.slice(bn.length - nm.length).replace(/\s*list$/i, '') || nm}`, st = items.map(t => ({ id:'s_' + Math.random().toString(36).slice(2, 9), t, d:0 }));
    let id = F && F.id, k = F ? F.k : 'ib';
    if (asTx(() => { if (!F) { if (!addInbox(lab)) return false; id = inboxList().slice(-1)[0].id; } taskUpd(k, id, o => { o.s = (o.s || []).concat(st).slice(0, 30); return o; }); }) === false) return { t:tr("ما قدرت أحفظها، القائمة وصلت حدها الأعلى.") };
    AS.last = { ty:'tk', id, k };
    return { t:`${asOk()}${tr("أضفت ")}${asJoin(items)}${tr(" في ")}${asQt(F ? F.t : lab)} ✓`, btns:[asUndoBtn(), asOpenBtn({ ty:'tk', id, k })], in:'addtask' };
  }
  const tm = /^(?:ال)?(?:مهمه|مهام|مهمات|قائمه|لسته|tasks?|a task|to.?do|a new list|a list|new list|new task)(?: جديده?| بعنوان| اسمها| باسم| called)*(?:\s*:\s*|\s+|$)/.exec(bn);
  if ((tm && (addv || n.split(' ').length > 1)) || (addv && /(?:^|\s)(?:مهمه|كمهمه|as a task)$/.test(bn))) {
    const rest = tm ? body.slice(tm[0].length).trim() : asDrop(body, asW(/مهمه|كمهمه|as a task/)), q = asParse(rest), imp = asW(/مهمه جدا|عاجله?|ضروريه?|urgent|important/).test(arNorm(rest));
    if (!q.title) { AS.pend = null; return { t:tr("وش المهمة؟ مثل: أضف مهمة شراء الحليب"), in:'ask' }; }
    const many = /مهام|مهمات|قائمه|لسته|tasks|list/.test(tm ? tm[0] : '') || /[،,\n]/.test(rest), it = many ? asParts(rest).map(x => asParse(x).title || x) : [q.title];
    return asAddTasks(it, { k:q.dk || q.tm || q.rep ? q.k : null, dk:q.dk || q.tm, m:q.m, rep:q.rep, days:q.days, i:imp });
  }
  const pb = addv ? asParse(body) : p;
  if ((rem && AS_TV.test(arNorm(pb.title).replace(/^(?:ب|اني|انني|ان)\s*/, ''))) || (!addv && /^(?:لازم|يجب|علي ان|علي|must|i must|i have to|have to)\s/.test(n) && (AS_TV.test(n.replace(/^(?:لازم|يجب|علي ان|علي|must|i must|i have to|have to)\s+/, '')) || !pb.tm))) {
    const q = addv ? pb : asParse(asDrop(s, /^()(?:لازم|يجب|علي ان|must|i must|i have to|have to)(?=\s)/));
    if (q.title) return asAddTasks([q.title], { k:q.dk || q.tm || q.rep ? q.k : null, dk:q.dk || q.tm, m:q.m, rep:q.rep, days:q.days });
  }
  /* what is left is an event */
  if (!addv && !pb.title && pb.tm && !pb.dk && !pb.rep && n.split(' ').length < 5 || (/^\d{1,2}$/.test(n) && +n > 0 && +n < 24)) { const it = asRef(); if (it && (it.ty === 'ev' || it.ty === 'tk')) return asChange(it, { m:pb.tm ? pb.per ? pb.m : asNear(pb.m, it.m) : asNear(+n % 24 * 60, it.m == null ? 960 : it.m) }); }
  const e = { title:pb.title, k:pb.k, m:pb.m, e:pb.e, all:pb.all, dk:pb.dk, rep:pb.rep, days:pb.days, rm:pb.rm, bad:pb.bad };
  const noun = !e.title && AS_CAL.test(n);
  const alarm = wake || /^(?:ال)?(?:منبه|تنبيه|تذكير|alarm|an alarm|reminder|a reminder)/.test(bn) || (rem && !e.title);
  if ((rem || alarm) && e.rm == null) e.rm = 0;
  if (alarm) { e.al = 1; const nm = asDrop(e.title, /^()(?:ال)?(?:منبه|تنبيه|تذكير|alarm|reminder)(?: يومي| بخصوص| عن| ل| for| to)*(?=\s|$)/).trim(); e.title = nm || (wake ? tr("الاستيقاظ") : e.m != null ? tr("منبه") : ''); }
  if (!addv && !(alarm && !e.title) && !(noun && !pb.dk) && !/^(عندي|عندنا|لدي|i have|i've got|we have)/.test(n)) {
    /* a short phrase such as "dentist tomorrow" shows what is already there */
    if (e.title && !e.rep && !(e.m != null && !pb.pt)) { const F = asFind(e.title, { ev:1, tk:1 }, .8).filter(x => !x.old && (!pb.dk || x.k === pb.k || (x.ty === 'ev' && matchRule(x.ev, pb.k)))); if (F.length) { const x = pb.dk ? { ...F[0], k:pb.k } : F[0]; AS.last = { ty:x.ty, id:x.id, k:x.k }; return { t:`${x.t}: ${asItemWhen(x)}`, ev:x.ty === 'ev' ? [x.id, x.k] : null, btns:[asBtn(tr("غيّر الوقت"), () => { AS.pend = { need:'move', it:x }; return { t:`${asQt(x.t)}${tr(" إلى متى؟")}` }; }), asBtn(tr("احذف"), () => asDelete((/احذف/).source + ' ' + x.t))], in:'list' }; } }
    if (!e.dk && e.m == null && !e.rep) {
      if (R && !asKeys(e.title).filter(x => !/^(الاسبوع|اسبوع|الشهر|شهر|هذا)$/.test(x)).length) return { t:asListRange(R[0], R[1], R[2]), in:'list' };
      const H = asFind(e.title, { hb:1 }, .85)[0], G = asFind(e.title, { gl:1 }, .85)[0];
      if (H) return { t:`${H.h.icon} ${H.h.name}: ${isDone(H.h, todayKey()) ? tr("مكتملة اليوم ✓") : tr("باقية اليوم")}${tr("، ")}${tr("السلسلة ")}${streakTxt(H.h, streakOf(H.h))}`, btns:isDone(H.h, todayKey()) ? null : [asBtn(tr("سجّلها"), () => asLogHabit(H.h, todayKey()))], in:'habits' };
      if (G) return asGoals(G.t);
      if (e.title && AS_EVW.test(arNorm(e.title)) && e.title.split(' ').length < 7) return asNew(e);
      if (e.title && e.title.split(' ').length < 7) AS.pend = { need:'when', e };
      if (e.title.split(' ').length > 6) return { t:tr("ما ضبطت معي، تبي تشوف مواعيدك ولا تضيف موعد؟"), btns:[asBtn(tr("مواعيدي اليوم"), () => ({ t:asListDay(todayKey()) })), asBtn(tr("أضفها مهمة"), () => asAddTasks([e.title], {})), asBtn(tr("موعد جديد"), () => { openEvent(null, null, { title:e.title }); }, { go:1 })], title:e.title, k:e.k, in:'unk' };
      return { t:`${asQt(e.title || s)}${tr(": تبيه موعد ولا مهمة؟")}`, btns:[asBtn(tr("موعد"), () => asNew({ ...e })), asBtn(tr("أضفها مهمة"), () => asAddTasks([e.title || s], {})), asNo()], title:e.title, in:'unk' };
    }
    if (!e.title && pb.dk && !pb.tm) return { t:asListDay(pb.k), btns:[asBtn(tr("أضف موعد"), () => asNew({ ...e }))], in:'list' };
  } else if (!addv && !e.title && pb.dk && !pb.tm) return { t:asListDay(pb.k), btns:[asBtn(tr("أضف موعد"), () => asNew({ ...e }))], in:'list' };
  if (e.all && !e.k) e.k = todayKey();
  if (/^(?:عندي|عندنا|لدي)$/.test(n)) return { t:asListDay(todayKey()), in:'list' };
  return asNew(e);
}
/* what the box shows and does */
function asPush(m) { m.at = Date.now(); m.id = 'm' + (AS.mid = (AS.mid || 0) + 1); AS.log.push(m); AS.log = AS.log.slice(-40); return m; }
function asShow(foc) {
  render(); renderSheet(true);
  const b = document.querySelector('#dlg-sheet .sheet-body');
  if (b && $('#as-log')) b.scrollTop = b.scrollHeight;
  const i = $('#as-in'); if (i && foc) i.focus({ preventScroll:true });
}
function asAnswer(r) {
  if (!r) return;
  asPush(r);
  if (r.open) { const f = r.open; r.open = null; setTimeout(f, 0); }
}
function asSend(txt) {
  txt = String(txt || '').trim().slice(0, 600);
  if (!txt || !SH) return;
  asVoiceStop();
  asPush({ me:1, t:txt });
  let r;
  try { r = asReply(txt); } catch (e) { console.error(e); asMissAdd(txt); AS.pend = null; r = { t:tr("المعذرة منك، ما ضبطت معي. جرّب تكتبها بطريقة ثانية."), in:'err' }; }
  asAnswer(r);
  SH.draft = '';
  asShow(1);
}
function asPress(id, i) {
  const m = AS.log.find(x => x.id === id), b = m && m.btns && m.btns[i];
  if (!b || m.used) return;
  if (b.go) { b.f(); return; }
  m.used = 1; AS.pend = null;
  asPush({ me:1, t:b.l });
  asAnswer(b.f());
  asShow(0);
}
