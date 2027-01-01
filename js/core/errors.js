'use strict';
/* ================= errors =================
   Every error is written in a short list on this device (never sent, and without the person's own texts).
   A real fault also says so on the screen; before this file, a fault left an empty page or a dead button in silence. */
const ERR_KEY = 'naseej.errs', ERR_MAX = 30;
let ERRS = [], errT = 0, errShown = 0;
try { const l = JSON.parse(localStorage.getItem(ERR_KEY) || '[]'); if (Array.isArray(l)) ERRS = l.filter(x => x && typeof x.m === 'string').slice(-ERR_MAX); } catch (e) { /* no storage: the list lives until the page closes */ }
/* what is between quotes can be something the person wrote, and a link can hold more than the file's name */
const errClean = s => String(s || '').replace(/"[^"]*"|'[^']*'|`[^`]*`|«[^»]*»|“[^”]*”/g, '"…"').replace(/[^\s()@]+@[^\s()]+\.\w+/g, '…').replace(/\w+:\/\/[^\s)]*\/([\w.-]*)(?:\?[^\s:)]*)?/g, '$1').replace(/users\/[^\s),]+/g, 'users/…');
function errSave() {
  clearTimeout(errT); errT = 0;
  try { if (ERRS.length) localStorage.setItem(ERR_KEY, JSON.stringify(ERRS)); else localStorage.removeItem(ERR_KEY); } catch (e) { /* storage is full or closed */ }
}
function logErr(e, kind) {
  /* the browser repeats the text it could not read, and that can be the person's data */
  const o = e && typeof e === 'object' ? e : { message:String(e || '') }, txt = /JSON/.test(o.message) ? 'unreadable JSON' : errClean(o.message);
  const m = ([o.name, o.code, txt].filter(Boolean).join(' ') || 'unknown').slice(0, 200);
  const at = errClean(e && e.stack).split('\n').filter(l => /[\w-]+\.(js|html):\d+/.test(l)).slice(0, 4).map(l => l.trim().slice(0, 120)).join(' < ');
  const old = ERRS.find(x => x.m === m && x.at === at && x.k === kind);
  if (old) { old.n = (old.n || 1) + 1; old.t = Date.now(); ERRS.push(ERRS.splice(ERRS.indexOf(old), 1)[0]); }
  else { ERRS.push({ k:kind, t:Date.now(), v:typeof VERSION === 'string' ? VERSION : '', m, at, n:1 }); ERRS = ERRS.slice(-ERR_MAX); }
  if (!errT) errT = setTimeout(errSave, 500);
}
/* for the places that carry on without the thing that failed */
function hush(e) { logErr(e, 'quiet'); }
/* the connection dropping, or the person saying no, is not a fault */
const errMild = e => !(e instanceof Error) || !!e.code || /^(AbortError|NotAllowedError|SecurityError|NetworkError|QuotaExceededError|InvalidStateError)$/.test(e.name) || /fetch|network|load failed|import/i.test(e.message);
function errShow() {
  const app = document.getElementById('app'), blank = !app.querySelector('header.top,.ob');
  if (document.getElementById('load-err') || document.getElementById('err-box') || (!blank && Date.now() - errShown < 60000)) return;
  errShown = Date.now();
  const d = document.createElement('div');
  d.id = 'err-box'; d.className = blank ? 'err-page' : 'err-bar'; d.setAttribute('role', 'alert');
  d.innerHTML = `<p><b>${tr("صار خلل")}</b> ${tr("جرّب تحدّث الصفحة. بياناتك المحفوظة ما تأثرت.")}</p><div class="row-btns"><button type="button" class="btn btn-primary btn-sm">${tr("حدّث الصفحة")}</button><button type="button" class="btn btn-ghost btn-sm">${blank ? tr("انسخ تقرير الأخطاء") : tr("إغلاق")}</button></div>`;
  const [a, b] = d.querySelectorAll('button');
  a.onclick = () => { errSave(); location.reload(); };
  b.onclick = () => { if (blank) errCopy().then(ok => { b.textContent = ok ? tr("انتسخ التقرير") : tr("ما قدرت أنسخ التقرير"); }); else d.remove(); };
  if (blank) app.replaceChildren(d); else ([...document.querySelectorAll('dialog[open]')].pop() || document.body).append(d);
}
window.addEventListener('error', e => {
  if (e.target !== window || /ResizeObserver/.test(e.message)) return;
  /* browser extensions put their own faults here too */
  if (e.filename && !e.filename.startsWith(location.origin + '/')) return;
  if (!e.error && !e.filename) return;
  logErr(e.error || e.message, 'error'); errShow();
});
window.addEventListener('unhandledrejection', e => {
  const x = e.reason; if (x && /-extension:\/\//.test(x.stack || '')) return;
  logErr(x, 'promise'); if (!errMild(x)) errShow();
});
window.addEventListener('pagehide', () => { if (errT) errSave(); });
const errText = () => [`Naseej ${typeof VERSION === 'string' ? VERSION : ''} ${LANG} ${navigator.userAgent}`, ...ERRS.map(x => `${new Date(x.t).toISOString().slice(0, 16)} v${x.v} ${x.k}${x.n > 1 ? ' ×' + x.n : ''} | ${x.m}${x.at ? ' | ' + x.at : ''}`)].join('\n');
async function errCopy() { try { await navigator.clipboard.writeText(errText()); return true; } catch (e) { return false; } }
const errSection = () => ERRS.length ? `<div class="section" id="err-sec"><h3>${tr("سجل الأخطاء")}</h3><p class="note">${tr("لو واجهتك مشكلة، انسخ التقرير وأرسله لنا. السجل محفوظ على هذا الجهاز فقط، وما فيه عاداتك ولا مهامك.")}</p><div class="row-btns"><button type="button" class="btn btn-ghost btn-sm" data-act="err-copy" data-fk="err-copy">${tr("انسخ التقرير")}</button><button type="button" class="btn btn-ghost btn-sm" data-act="err-clear" data-fk="err-clear">${tr("امسح السجل")}</button></div></div>` : '';
