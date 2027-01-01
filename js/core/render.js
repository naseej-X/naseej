'use strict';
/* ================= motion ================= */
/* A render replaces the page, so values are read before it and the new ones travel from there.
   MVA keeps what is under way, because one action can render more than once. */
const MVA = {}, MV_MS = 620, MV_N = '.sum b,.stk b,.stk-big b,.wrev-big b,.thero b,.g-ring text,.gtk-s text,.gtk-b small,.gtk-d b,.gc-p,.tasks-count,.quad-h em,.cnt,.g-prog', MV_W = '.g-bar i,.tprog i,.bar i,.as-l i', MV_S = '.g-ring-fg,.rg-f';
const MV_TABS = ['home', 'goals', 'today', 'tasks', 'calendar', 'build', 'stats', 'profile', 'more'];
let MVV = null, MVD = null, MVTAB = null;
const mvEase = 'cubic-bezier(.2,.7,.2,1)';
function mvEach(root, fn) {
  const seen = {};
  const go = (sel, ty, val) => root.querySelectorAll(sel).forEach(e => {
    const o = e.closest('[data-di],[data-id]'), p = e.parentElement;
    let k = root.id + ty + (o ? o.dataset.di || o.dataset.id : (p.textContent || '').replace(/[\d.,]+/g, '').trim().slice(0, 60)) + '|' + e.tagName;
    k += '#' + (seen[k] = (seen[k] || 0) + 1);
    const v = val(e);
    if (v != null) fn(k, ty, v, e);
  });
  go(MV_N, 'n', e => e.childElementCount ? null : e.textContent);
  go(MV_W, 'w', e => e.style.width || null);
  go(MV_S, 's', e => e.getAttribute('stroke-dashoffset') ? 'o' + e.getAttribute('stroke-dashoffset') : 'a' + e.getAttribute('stroke-dasharray'));
  go('.jar-w', 'j', e => e.dataset.y);
}
function mvSnap(root) {
  if (reduceMotion() || !root.firstElementChild || !root.animate) return null;
  const m = {}, r = {};
  mvEach(root, (k, ty, v, e) => { m[k] = e._mv || v; });
  if (root.id === 'app') { let n = 0; root.querySelectorAll('#view li[data-di]').forEach(e => { if (n++ < 80) { const b = e.getBoundingClientRect(); r[e.dataset.di] = [b.left, b.top]; } }); }
  return { m, r, tab:MVTAB, top:scrollY };
}
function mvRun(e, frames, ms, el) { try { const a = e.animate(frames, { duration:ms, easing:mvEase }); if (el > 0) a.currentTime = el; return a; } catch (x) { return null; } }
function mvNum(e, from, to, el) {
  const R = /^([^\d]*)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/, a = R.exec(from), b = R.exec(to);
  if (!a || !b || a[1] !== b[1] || a[3] !== b[3]) return;
  const x = +a[2].replace(/,/g, ''), y = +b[2].replace(/,/g, ''), cm = b[2].includes(','), t0 = performance.now() - el;
  if (x === y) return;
  e._mv = to;
  const step = now => {
    if (!e.isConnected) return;
    const p = Math.min(1, Math.max(0, (now - t0) / MV_MS)), v = Math.round(x + (y - x) * (1 - Math.pow(1 - p, 3)));
    e.textContent = p < 1 ? b[1] + (cm ? v.toLocaleString('en-US') : v) + b[3] : to;
    if (p < 1) requestAnimationFrame(step); else e._mv = null;
  };
  step(performance.now());
}
function mvPlay(root, o) {
  const now = performance.now(), app = root.id === 'app', tab = app ? S.ui.tab : null;
  if (app) { MVTAB = tab; if (o && o.tab && tab && o.tab !== tab) MVV = { t0:now, d:(MV_TABS.indexOf(tab) > MV_TABS.indexOf(o.tab) ? 1 : -1) * (IS_EN ? 1 : -1) }; }
  if (!o) return;
  const same = !app || o.tab === tab;
  mvEach(root, (k, ty, v, e) => {
    const was = o.m[k];
    if (was != null && was !== v) MVA[k] = { a:was, b:v, t0:now };
    const q = MVA[k];
    if (!q) return;
    if (q.b !== v || now - q.t0 >= MV_MS) { delete MVA[k]; return; }
    const el = now - q.t0;
    if (ty === 'n') mvNum(e, q.a, v, el);
    else if (ty === 'w') mvRun(e, [{ width:q.a }, { width:v }], MV_MS, el);
    else if (ty === 'j') mvRun(e, [{ transform:`translateY(${q.a - v}px)` }, { transform:'none' }], MV_MS + 200, el);
    else if (q.a[0] === v[0]) { const p = v[0] === 'o' ? 'strokeDashoffset' : 'strokeDasharray', f = x => x.slice(1).replace(' ', ', '); mvRun(e, [{ [p]:f(q.a) }, { [p]:f(v) }], MV_MS, el); }
  });
  if (!app) return;
  const view = document.getElementById('view');
  if (view && MVV) { if (now - MVV.t0 < 220) mvRun(view, [{ opacity:0, transform:`translateX(${MVV.d * 18}px)` }, { opacity:1, transform:'none' }], 220, now - MVV.t0); else MVV = null; }
  if (view && same && !MVV) {
    const dy = scrollY - o.top;
    view.querySelectorAll('li[data-di]').forEach(e => { const a = o.r[e.dataset.di]; if (!a) return; const b = e.getBoundingClientRect(), x = a[0] - b.left, y = a[1] - dy - b.top; if ((Math.abs(x) > 2 || Math.abs(y) > 2) && Math.abs(y) < 700) mvRun(e, [{ transform:`translate(${x}px,${y}px)` }, { transform:'none' }], 260, 0); });
  }
  if (view && MVD) {
    if (now - MVD.t0 > 1100) MVD = null;
    else {
      const b = view.querySelector(`[data-act="tap"][data-id="${CSS.escape(MVD.id)}"]`), host = b && (b.closest('li') || b);
      if (host) {
        const t = document.createElement('span'), h = S.habits.find(x => x.id === MVD.id), c = IS_EN ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
        t.className = 'mv-th c-' + (h ? h.color : 'madder'); t.setAttribute('aria-hidden', 'true');
        if (getComputedStyle(host).position === 'static') host.classList.add('mv-host');
        host.appendChild(t);
        const an = mvRun(t, [{ clipPath:c, opacity:1 }, { clipPath:'inset(0)', opacity:1, offset:.55 }, { clipPath:'inset(0)', opacity:1, offset:.75 }, { clipPath:'inset(0)', opacity:0 }], 1100, now - MVD.t0);
        if (an) an.onfinish = () => t.remove(); else t.remove();
      }
    }
  }
}

/* ================= render ================= */
function render() {
  const mv = mvSnap($('#app'));
  renderPage();
  mvPlay($('#app'), mv);
}
function renderPage() {
  const ae = document.activeElement;
  const fk = ae && ae.dataset ? ae.dataset.fk : null;
  const app = $('#app');
  if (S.sync.mode === 'auth') app.innerHTML = viewAuth();
  else if (!S.profile) app.innerHTML = ((S.sync.mode === 'pending' || S.sync.loading) && !S.ui.ob) ? viewLoading() : viewOnboarding();
  else { if (!S.sync.loading) { migrateGoals(); materializeReps(); } app.innerHTML = viewShell(); }
  afterRender();
  if (fk) {
    const el = app.querySelector(`[data-fk="${CSS.escape(fk)}"]`);
    if (el && !el.disabled) { try { el.focus({ preventScroll:true }); } catch (e) { hush(e); } }
  }
}
function softRender() {
  const ae = document.activeElement;
  const typing = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA') && ae.type !== 'checkbox' && ($('#app').contains(ae) || $('#dlg-sheet').contains(ae));
  if (typing && S.profile) { setStatus(); return; }
  render();
}
function afterRender() {
  document.documentElement.dataset.as = S.profile && document.getElementById('asb') ? asMode() : 'off';
  setStatus(); pushSoon();
  { const o = document.querySelector('.ob'), c = o ? getComputedStyle(o).getPropertyValue('--q').trim() : S.profile && innerWidth < 1100 ? getComputedStyle(document.documentElement).getPropertyValue('--hd').trim() : ''; document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.dataset.c = m.dataset.c || m.content; m.content = /^#/.test(c) ? c : m.dataset.c; }); }
  if (SH && !SH.hold) renderSheet(true);
  if (NDONE) setTimeout(applyNotifDone, 0);
  const ym = $('#ym-box');
  if (ym) ym.scrollLeft = IS_EN ? ym.scrollWidth : -ym.scrollWidth;
  const sc = document.getElementById('wg-scroll');
  if (sc) {
    if (S.ui.wgTop == null) S.ui.wgTop = Math.max(0, new Date().getHours() - 1) * HOUR_H;
    sc.scrollTop = S.ui.wgTop;
    sc.onscroll = () => { S.ui.wgTop = sc.scrollTop; };
  }
  const band = document.querySelector('#view .band');
  if (band && S.ui.tab === 'today') {
    const k = S.ui.day, prev = S.ui.bandPrev;
    if (!S.ui.bandIntro) { S.ui.bandIntro = true; animateBand(band, null); }
    else if (prev && prev.k === k) animateBand(band, prev.map);
    const map = {};
    band.querySelectorAll('.weft').forEach(r => { map[r.dataset.id] = +r.dataset.f; });
    S.ui.bandPrev = { k, map };
  }
  const ob = document.querySelector('.ob'), q = ob ? ob.dataset.q : '';
  if (ob) { document.body.style.setProperty('--qb', getComputedStyle(ob).getPropertyValue('--q').trim()); if (q !== ASKQ) ob.classList.add('is-new'); }
  ASKQ = q;
  if (S.profile && S.ui.tab === 'stats') {
    const pc = document.querySelector('.chips [aria-pressed="true"]');
    if (pc && pc.scrollIntoView) { try { pc.scrollIntoView({ block:'nearest', inline:'nearest' }); } catch (e) { hush(e); } }
  }
}
let ASKQ = '', toastT = 0, toastEl = null;
function toast(msg) {
  const t = toastEl || (toastEl = $('#toast')), host = [...document.querySelectorAll('dialog[open]')].pop() || document.body;
  if (t.parentNode !== host) host.appendChild(t);
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2600);
}
function confirmBox(msg, okLabel) {
  return new Promise(res => {
    const d = $('#dlg-confirm');
    d.innerHTML = `<div class="sheet"><p class="cf-msg">${esc(msg)}</p><div class="sheet-foot"><button type="button" class="btn btn-ghost" data-cf="0">${tr("إلغاء")}</button><button type="button" class="btn btn-primary" data-cf="1">${esc(okLabel)}</button></div></div>`;
    let settled = false;
    const done = v => { if (settled) return; settled = true; if (d.open) d.close(); res(v); };
    d.onclick = e => { const b = e.target.closest('[data-cf]'); if (b) done(b.dataset.cf === '1'); else if (e.target === d) done(false); };
    d.oncancel = e => { e.preventDefault(); done(false); };
    d.showModal();
    const c = d.querySelector('[data-cf="0"]');
    if (c) c.focus();
  });
}
