'use strict';
/* ================= assistant: a mini player for the next event, with a small chat. Works on the device only ================= */
const AS_KEY = 'naseej.asst';
const asMode = () => { try { const v = localStorage.getItem(AS_KEY); return v === 'mini' || v === 'off' ? v : 'bar'; } catch (e) { return 'bar'; } };
function setAsMode(v) { try { localStorage.setItem(AS_KEY, v); } catch (e) { hush(e); } render(); }
const asDoneKey = () => AS_KEY + '.done.' + S.pid;
const asDone = () => { try { const v = JSON.parse(localStorage.getItem(asDoneKey()) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
let AS = { sel:null, log:[], pend:null, add:null, pid:null };
/* today's events and timed tasks, then what comes in the next 60 days */
function asItems() {
  const t = todayKey(), nm = nowMin(), dn = asDone(), out = [];
  for (let i = 0; i < 60 && (i < 1 || out.length < 14); i++) {
    const k = addDays(t, i), day = [];
    eventsOn(k).forEach(o => { const all = o.ev.allDay, s = all ? 0 : mins(o.ev.start), e = all ? 1440 : mins(o.ev.end), id = o.ev.id + '@' + o.occ; if (all && o.occ < k && i) return; day.push({ id, k, s, e, all, t:o.ev.title, ic:evIco(o.ev.title), o, c:o.ev.color, done:dn.includes(id), past:!i && nm >= e, now:!i && !all && nm >= s && nm < e }); });
    tasksOf(k).filter(x => x.h).forEach(x => { const s = mins(x.h); day.push({ id:'t@' + x.id + '@' + k, k, s, e:s + 30, t:x.t, ic:'📝', x, c:'kohl', done:!!x.d, past:!i && nm >= s + 30, now:!i && nm >= s && nm < s + 30 }); });
    out.push(...day.sort((a, b) => (a.all ? 1 : 0) - (b.all ? 1 : 0) || a.s - b.s));
  }
  return out;
}
function asCur() {
  const l = asItems();
  let i = AS.sel ? l.findIndex(x => x.id === AS.sel) : -1;
  if (i < 0) { AS.sel = null; i = l.findIndex(x => !x.done && !x.past); }
  return { l, i, x:i >= 0 ? l[i] : null };
}
const asSub = x => x.done ? tr("تم ✓") : x.past ? tr("انتهى") : x.now ? `${tr("بدأ الآن، ينتهي ")}${fmtTime(hm(x.e))}` : x.all ? `${inDays(daysBetween(todayKey(), x.k))}${tr(" · طوال اليوم")}` : untilTxt(x.k, x.s);
function asProg(x) {
  if (!x) return 0;
  if (x.done || x.past) return 100;
  if (x.now) return Math.round((nowMin() - x.s) / Math.max(1, x.e - x.s) * 100);
  if (x.all) return x.k === todayKey() ? 100 : 0;
  const left = daysBetween(todayKey(), x.k) * 1440 + x.s - nowMin();
  return left >= 180 ? 4 : Math.round((1 - left / 180) * 100);
}
const asBtns = (c, p) => c.x ? `<button type="button" class="as-b" data-act="as-go" data-v="-1" data-fk="${p}p" aria-label="${tr("الموعد السابق")}"${c.i > 0 ? '' : ' disabled'}>${AS_PREV}</button><button type="button" class="as-ok${c.x.done ? ' is-on' : ''}" data-act="as-done" data-fk="${p}d" aria-pressed="${c.x.done}" aria-label="${esc(tr("خلصت من ") + c.x.t)}">✓</button><button type="button" class="as-b" data-act="as-go" data-v="1" data-fk="${p}n" aria-label="${tr("الموعد التالي")}"${c.i < c.l.length - 1 ? '' : ' disabled'}>${AS_NEXT}</button>` : '';
const AS_SKIP = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false"${d ? ' style="transform:scaleX(-1)"' : ''}><path d="M4 6l8 6-8 6zM12 6l7 6-7 6zM19 6h2v12h-2z"/></svg>`;
const AS_PREV = AS_SKIP(IS_EN), AS_NEXT = AS_SKIP(!IS_EN);
function asBar() {
  const m = asMode();
  if (m === 'off' || S.ui.tab === 'build') return '';
  const c = asCur(), x = c.x, ad = AS.add && Date.now() - AS.add.at < 8000 ? AS.add : null;
  const ic = ad ? '✅' : !x ? '🌤️' : x.now ? '🔴' : x.ic, ti = ad ? tr("أضفت: ") + ad.t : x ? x.t : tr("ما عندك مواعيد"), sub = ad ? ad.s : x ? asSub(x) : tr("اضغط وأضف موعداً");
  if (m === 'mini') return `<button type="button" class="asm" id="asb" data-act="sheet" data-v="asst" data-fk="asb" aria-haspopup="dialog" aria-label="${esc(tr("مساعد نسيج. ") + ti + tr("، ") + sub)}"><span aria-hidden="true">${ic}</span></button>`;
  if (S.ui.tab === 'home' && !ad) return `<div class="asb is-ask" id="asb" role="region" aria-label="${tr("مساعد نسيج")}"><button type="button" class="as-m" data-act="sheet" data-v="asst" data-fk="asb" aria-haspopup="dialog">${tr("اكتب أو تكلّم…")}</button><button type="button" class="as-mic" data-act="as-say" data-fk="as-say" aria-haspopup="dialog" aria-label="${tr("تكلّم مع المساعد")}">${AS_MICI}</button></div>`;
  return `<div class="asb" id="asb" role="region" aria-label="${tr("مساعد نسيج")}"><button type="button" class="as-m" data-act="sheet" data-v="asst" data-fk="asb" aria-haspopup="dialog"><span class="as-i" aria-hidden="true">${ic}</span><span class="as-t"><b>${esc(ti)}</b><small>${esc(sub)}</small></span></button>${x ? asBtns(c, 'as-') : `<button type="button" class="as-ok" data-act="ev-new" data-k="${todayKey()}" data-fk="as-n" aria-label="${tr("موعد جديد")}">+</button>`}<i class="as-p" style="width:${ad ? 100 : asProg(x)}%"></i></div>`;
}
function asRefresh() { const el = document.getElementById('asb'); if (!el || !S.profile || el.contains(document.activeElement) || el.dataset.drag) return; el.outerHTML = asBar(); }
setInterval(asRefresh, 30000);
/* ----- one step back: what an action changed is put back, as long as nothing else changed it since ----- */
const asState = () => { const o = { ev:JSON.stringify(evList()), ib:JSON.stringify(slot().inbox || []), gl:JSON.stringify(goalList()) }; Object.keys(S.logs).forEach(mk => { o['log-' + mk] = JSON.stringify(S.logs[mk]); }); return o; };
const asDay = k => { if (k === 'ib') return tr("بلا موعد"); const d = daysBetween(todayKey(), k); return d === 0 ? tr("اليوم") : d === 1 ? tr("بكرة") : d === -1 ? tr("أمس") : fmtK(F_DAY, k); };
const asQt = s => `«${s}»`;
const asWhenTxt = (k, m, all, e) => `${asDay(k)}${all || m == null ? all ? ' ' + tr("طوال اليوم") : '' : ' ' + fmtTime(hm(m)) + (e ? ' – ' + fmtTime(hm(e)) : '')}`;
const asRmTxt = m => { if (m === 0) return tr("وقت الموعد"); const [n, u] = m % 1440 === 0 ? [m / 1440, daysAr(m / 1440)] : m % 60 === 0 ? [m / 60, (m / 60) + (IS_EN ? (m === 60 ? ' hour' : ' hours') : tr(" ساعات"))] : [m, m + (IS_EN ? ' min' : tr(" دقيقة"))]; return IS_EN ? u + ' before' : m === 1440 ? tr("قبلها بيوم") : m === 60 ? tr("قبلها بساعة") : m === 120 ? tr("قبلها بساعتين") : tr("قبلها بـ") + u; };
const asItemWhen = x => x.ty === 'ev' ? asWhenTxt(x.k, x.m, x.ev.allDay) : x.ty === 'tk' ? (x.k === 'ib' ? tr("مهمة بلا موعد") : `${tr("مهمة")} ${asWhenTxt(x.k, x.m)}`) : '';
/* ----- sentences that were not understood, kept on the device only if the user turned it on ----- */
/* sentences the assistant missed: sent only after the person agrees, without a name or account, and mailed to us once a day.
   The receiving script is tools/assistant-mail.gs; with no address here the whole feature stays hidden. */
const AS_HELP_URL = 'https://script.google.com/macros/s/AKfycbxxfhNWNA3ktMI-_ZhxdaSj3sfTE9Yr8oQmTavN2tTTOYDH1IMKqgV2faxdWkz3mMFzkw/exec';
const AS_HK = AS_KEY + '.help', AS_HQ = AS_KEY + '.helpq';
const asHelp = () => { try { return localStorage.getItem(AS_HK) || ''; } catch (e) { return ''; } };
const asHQ = () => { try { const v = JSON.parse(localStorage.getItem(AS_HQ) || '[]'); return Array.isArray(v) ? v.filter(x => x && typeof x.t === 'string') : []; } catch (e) { return []; } };
function asHQSet(l) { try { if (l.length) localStorage.setItem(AS_HQ, JSON.stringify(l.slice(-40))); else localStorage.removeItem(AS_HQ); } catch (e) { hush(e); } }
const asMask = s => String(s).replace(/\s+/g, ' ').replace(/[^\s@]+@[^\s@]+/g, tr("[بريد]")).replace(/(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|sa|io|me|co)\b\S*/gi, tr("[رابط]")).replace(/[+\d٠-٩](?:[\s().-]?[\d٠-٩]){6,}/g, tr("[رقم]")).trim().slice(0, 200);
function asMissAdd(s) {
  if (!AS_HELP_URL || asHelp() === 'no') return;
  const t = asMask(s);
  if (!t) return;
  if (asHelp() !== 'yes') { AS.ask = t; return; }
  asHQSet(asHQ().concat({ i:Math.random().toString(36).slice(2, 12).padEnd(8, '0'), l:IS_EN ? 'en' : 'ar', t }));
  asFlush();
}
let asFlushing = false;
async function asFlush() {
  if (!AS_HELP_URL || asFlushing || asHelp() !== 'yes' || navigator.onLine === false) return;
  const l = asHQ().slice(0, 20);
  if (!l.length) return;
  asFlushing = true;
  let ok = false;
  try { const q = await fetch(AS_HELP_URL, { method:'POST', credentials:'omit', referrerPolicy:'no-referrer', body:JSON.stringify({ m:l.map(({ i, l, t }) => ({ i, l, t })) }) }); ok = q.ok && /^(ok|bad)/.test(await q.text()); } catch (e) { hush(e); }
  /* dropped after five failed tries, so nothing waits on the device for ever */
  const ids = new Set(l.map(x => x.i));
  asHQSet(asHQ().map(x => ids.has(x.i) ? { ...x, n:(x.n || 0) + 1 } : x).filter(x => !ids.has(x.i) || (!ok && x.n < 5)));
  asFlushing = false;
  if (ok && asHQ().length) asFlush();
}
function asHelpSet(on) {
  const t = AS.ask; AS.ask = null;
  try { localStorage.setItem(AS_HK, on ? 'yes' : 'no'); } catch (e) { hush(e); }
  if (!on) asHQSet([]); else if (t) asMissAdd(t);
}
window.addEventListener('online', () => asFlush());
setTimeout(asFlush, 5000);
/* the older setting promised its sentences would stay on the device, so they are cleared and never sent */
try { localStorage.removeItem(AS_KEY + '.miss'); localStorage.removeItem(AS_KEY + '.miss.on'); } catch (e) { hush(e); }
/* ----- voice: the browser turns speech into text, the text waits in the box until it is sent ----- */
/* set by the Windows program (tools/desktop): it turns speech into text itself, on the computer, and Google sign-in goes through the browser */
const DESK = window.naseejDesktop || null;
/* the program's own listening, in the shape of the browser's */
class DeskSR {
  start() { DESK.listen(this.lang.slice(0, 2), (k, v) => { if (k === 'text') return v && this.onresult({ results:[[{ transcript:v }]] }); if (k === 'error') this.onerror({ error:v }); this.onend(); }); }
  stop() { DESK.listenStop(); }
  abort() { DESK.listenCancel(); }
}
const AS_SR = DESK ? (DESK.listen ? DeskSR : null) : window.SpeechRecognition || window.webkitSpeechRecognition || null, AS_VK = AS_KEY + '.voice';
let ASV = null;
function asVoiceStop() { if (ASV) { const v = ASV; ASV = null; v.quiet = true; try { v.r.abort(); } catch (e) { hush(e); } } }
function asGo(d) { const c = asCur(), n = c.i + d; if (c.x && c.l[n]) { AS.sel = c.l[n].id; AS.add = null; render(); } }
function asToggle() {
  const c = asCur(), x = c.x;
  if (!x) return;
  AS.sel = null; AS.add = null;
  if (x.x) { taskTick(x.k, x.x.id); return; }
  const l = asDone(), on = !l.includes(x.id);
  try { localStorage.setItem(asDoneKey(), JSON.stringify((on ? l.concat(x.id) : l.filter(y => y !== x.id)).slice(-100))); } catch (e) { hush(e); }
  if (on) fx('one'); else AS.sel = x.id;
  render();
  toast(on ? `${tr("خلصت من «")}${x.t}» ✓` : tr("أعدت الموعد"));
}
/* swipe the bar sideways to shrink it into a circle */
let ASD = null;
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.asb'); if (b && e.isPrimary) ASD = { b, x:e.clientX, y:e.clientY, dx:0, id:e.pointerId }; });
document.addEventListener('pointermove', e => { if (!ASD || e.pointerId !== ASD.id) return; ASD.dx = e.clientX - ASD.x; if (Math.abs(ASD.dx) < 10) return; ASD.b.dataset.drag = '1'; ASD.b.style.transform = `translateX(${ASD.dx}px)`; ASD.b.style.opacity = Math.max(.25, 1 - Math.abs(ASD.dx) / 260); });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => {
  if (!ASD || e.pointerId !== ASD.id) return;
  const a = ASD; ASD = null;
  if (Math.abs(a.dx) < 10) return;
  delete a.b.dataset.drag; a.b.style.transform = ''; a.b.style.opacity = '';
  document.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture:true, once:true, signal:AbortSignal.timeout ? AbortSignal.timeout(250) : undefined });
  if (t === 'pointerup' && Math.abs(a.dx) > 90) { setAsMode('mini'); toast(tr("صار المساعد دائرة صغيرة. اضغطها لتفتحه.")); }
}));
function asstSection() {
  const m = asMode();
  return `<div class="section"><h3>${tr("المساعد المصغّر")}</h3><p class="note" style="margin-bottom:10px">${tr("شريط أسفل الصفحات فيه موعدك التالي، وتكتب له أو تكلمه: يضيف ويعدّل ويحذف ويرتّب يومك. يفهمك داخل جهازك.")}</p><div class="seg" role="group" aria-label="${tr("طريقة ظهور المساعد")}">${[['bar', tr("شريط")], ['mini', tr("دائرة")], ['off', tr("مخفي")]].map(([v, n]) => `<button type="button" data-act="as-mode" data-v="${v}" data-fk="asm-${v}" aria-pressed="${m === v}">${n}</button>`).join('')}</div>${AS_HELP_URL ? `
    <label class="switch as-ms"><input type="checkbox" id="as-miss"${asHelp() === 'yes' ? ' checked' : ''}><span>${tr("أرسل الجمل التي لا يفهمها المساعد لتطويره")}</span></label><p class="note">${tr("بدون اسمك ولا حسابك، وتقدر توقفها في أي وقت.")} <a href="${PRIVACY_URL}" target="_blank" rel="noopener">${tr("التفاصيل")}</a></p>` : ''}</div>`;
}

const AS_MICI = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
