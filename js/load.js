'use strict';
/* Runs first. Chooses the language, and knows which parts of the site are fetched only when they are needed.
   The list below is written by tools/stamp.js */
const LANG = (() => {
  try { const v = localStorage.getItem('naseej.lang'); if (v === 'ar' || v === 'en') return v; } catch (e) {}
  const l = (navigator.languages && navigator.languages[0]) || navigator.language || 'ar';
  return /^ar\b/i.test(l) ? 'ar' : 'en';
})();
const IS_EN = LANG === 'en';
const LOC = IS_EN ? 'en' : 'ar';
document.documentElement.lang = LANG;
document.documentElement.dir = IS_EN ? 'ltr' : 'rtl';
let EN = null;
const PARTS = {
  en:[['lang/en.js', 'sbUrdcu5r7f6jxVe87zW7Q3r9uUKVDLgo8DinR3X5hs=']],
  firebase:[['lib/firebase-12.19.0/firebase-app-compat.js', 'amCsiXYtjBhcpD+rs9JJfEMXrpMxh+rtiuoPpasCwiE='], ['lib/firebase-12.19.0/firebase-auth-compat.js', 'G6n5lGn4jAITxVCpkaDZGIejTB1ZexniALPq37ocqZk='], ['lib/firebase-12.19.0/firebase-firestore-compat.js', '73Gwp7xOcMFg+Hi0alh+CoxET2xbHJtsNLi3Ai4Nz3w=']],
  build:[['js/build/art.js', 'G04QXpM1NQQhvYG953WKl9G8Mgr8svk1TgAAK3uc7pQ='], ['js/build/view.js', 'A7JNlUBodYmt4YCanYRT0YMYByDo7iYB12F74DJS9SU=']],
  assistant:[['js/assistant/understand.js', 'kdaNNR0i6u6jczspRIt6AOkiwClSr95HfqfFljRbU2k='], ['js/assistant/reply.js', 'khpxr/EjU9DZNBZoVA3rn4lTJQBeP+qDTeNFf91kdyQ='], ['js/assistant/voice.js', 'AoH+x4vROOVWkBr1ijOs9d4sUHHB6/1NYgFEDHqtU5o=']],
  tasks:[['js/shapes/tasks.js', 'q4c9Wp2l8ySrUE2dtt2tstNafAtTnS/q8uv0kBGl4CA=']],
  cal:[['js/shapes/calendar.js', 'BD7nN85ksLrPP6XXwK84ffmax/dkxlvJkBuz6b0ZUlQ=']],
  shapes:[['js/shapes/previews.js', 'b/grLzVKs3z1tI52wtY9ioutrGNcHB9FYGL0+DpelKc=']],
  share:[['js/pages/share.js', 'Oqibh+qmOFJ0LE3xNnbIa30Ah0cROb1tFkiorcqyIIQ=']]
};
/* the same address is never used for two versions of a file, so an old copy cannot mix with a new page */
const partUrl = ([f, h]) => f + '?v=' + h.replace(/\W/g, '').slice(0, 10);
const READY = {}, NEED = {};
function need(part) {
  return NEED[part] || (NEED[part] = Promise.all(PARTS[part].map(p => new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = partUrl(p); s.integrity = 'sha256-' + p[1]; s.async = false; s.onload = ok; s.onerror = no;
    document.head.append(s);
  }))).then(() => { READY[part] = true; }).catch(e => { delete NEED[part]; throw e; }));
}
/* English text comes before everything that shows text; its place in the order is kept only when written this way */
if (IS_EN) PARTS.en.forEach(p => document.write(`<script defer src="${partUrl(p)}" integrity="sha256-${p[1]}"><\/script>`));
/* a guest has no account, so the account service is fetched only on the way to sign in */
const GUEST_ONLY = (() => { try { return localStorage.getItem('naseej.guest') === '1' && !sessionStorage.getItem('naseej.signing'); } catch (e) { return false; } })();
if (!GUEST_ONLY) need('firebase').catch(() => {});
/* a main file that did not arrive: say so instead of an empty page */
window.addEventListener('error', e => {
  const t = e.target;
  if (!t || t.tagName !== 'SCRIPT' || !t.defer || document.getElementById('load-err')) return;
  const p = document.createElement('p');
  p.id = 'load-err'; p.style.cssText = 'margin:30vh auto 0;max-width:320px;text-align:center;font:1rem/1.9 sans-serif';
  p.textContent = IS_EN ? 'Naseej could not open. Check your connection and refresh the page.' : 'ما قدر نسيج يفتح. تأكد من الإنترنت وحدّث الصفحة.';
  document.getElementById('app').replaceChildren(p);
}, true);
