'use strict';
/* ================= boot ================= */
/* a main file is missing: its message stays, nothing half-works */
if (document.getElementById('load-err')) throw new Error('not all files arrived');
applyTheme(getTheme());
applySkin(getSkin());
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { try { navigator.serviceWorker.register('sw.js').catch(hush);
  /* what this person uses beyond the basics is kept for offline too */
  navigator.serviceWorker.ready.then(r => { const keep = [...(IS_EN ? PARTS.en : []), ...(GUEST_ONLY ? [] : PARTS.firebase)].map(partUrl); if (r.active && keep.length) r.active.postMessage({ keep }); }).catch(hush); } catch (e) { hush(e); } }
try { console.info('%cنسيج', 'font-weight:700;font-size:14px;color:#A8292B', `\n© ${OWNER_YEAR} ${OWNER_NAME}. جميع الحقوق محفوظة.\nمعرّف الملكية: ${OWNERSHIP_ID}`); } catch (e) { hush(e); }
buildDefs();
render();
connect();
/* an unfinished building session goes on at once; the rest waits until the page has settled */
try { if (localStorage.getItem(BS_KEY)) need('build').then(() => softRender(), hush); } catch (e) { hush(e); }
setTimeout(async () => { for (const p of ['build', 'assistant', 'tasks', 'cal', 'shapes']) { try { await need(p); } catch (e) { return; } } }, 2500);
