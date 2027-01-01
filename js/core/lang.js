'use strict';
/* tr(): Arabic UI text -> English when the English interface is on; surrounding spaces are kept */
function tr(s) {
  if (!EN) return s;
  if (Object.prototype.hasOwnProperty.call(EN, s)) return EN[s];
  const k = s.trim();
  if (!k || !Object.prototype.hasOwnProperty.call(EN, k)) return s;
  return s.slice(0, s.indexOf(k.charAt(0))) + EN[k] + s.slice(s.lastIndexOf(k.charAt(k.length - 1)) + 1);
}
function setLang(v) { try { localStorage.setItem('naseej.lang', v); } catch (e) { hush(e); } location.reload(); }
const langSwitch = () => `<div class="lang-sw" role="group" aria-label="Language / اللغة"><button type="button" data-act="lang" data-v="ar" aria-pressed="${!IS_EN}" lang="ar">العربية</button><button type="button" data-act="lang" data-v="en" aria-pressed="${IS_EN}" lang="en">English</button></div>`;
const PRIVACY_URL = IS_EN ? 'privacy-en.html' : 'privacy.html';
if (IS_EN) {
  document.title = 'Naseej | Habit Tracker';
  document.getElementById('dlg-confirm').setAttribute('aria-label', 'Confirm');
  /* English typography: Arabic guillemets become curly quotes wherever text is shown */
  const fixQ = v => v.replace(/«\s?/g, '“').replace(/\s?»/g, '”');
  const fixNode = root => {
    if (root.nodeType === 3) { if (/[«»]/.test(root.data)) root.data = fixQ(root.data); return; }
    if (root.nodeType !== 1) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = root; n; n = w.nextNode()) {
      if (n.nodeType === 3) { if (/[«»]/.test(n.data)) n.data = fixQ(n.data); continue; }
      for (const a of ['aria-label', 'title', 'placeholder']) { const v = n.getAttribute && n.getAttribute(a); if (v && /[«»]/.test(v)) n.setAttribute(a, fixQ(v)); }
    }
  };
  new MutationObserver(ms => ms.forEach(m => { if (m.type === 'characterData') fixNode(m.target); else m.addedNodes.forEach(fixNode); })).observe(document.documentElement, { childList:true, subtree:true, characterData:true });
}

/* ----- parts that are fetched only when needed (see js/load.js) ----- */
/* draws f() once its part is here; until then shows `wait` and draws again when it arrives */
const LZ = new Set();
const lzBox = () => `<p class="note lz" role="status">${tr("جارٍ التحميل…")}</p>`;
function lazy(part, f, wait) {
  if (READY[part]) return f();
  if (!LZ.has(part)) {
    LZ.add(part);
    need(part).then(() => { LZ.delete(part); render(); }, () => { LZ.delete(part); document.querySelectorAll('.lz').forEach(x => { x.textContent = tr("ما قدرت أفتح هذا الجزء. تأكد من الإنترنت وحدّث الصفحة."); }); });
  }
  return wait;
}
/* runs f once the part is here, for buttons */
function withPart(part, f) { if (READY[part]) f(); else need(part).then(f, () => toast(tr("ما قدرت أفتح هذا الجزء. تأكد من الإنترنت وحدّث الصفحة."))); }
