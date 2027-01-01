'use strict';
/* ================= search: habits, tasks, goals and events of the current profile ================= */
const SR_GROUPS = [['habits', tr("العادات")], ['tasks', tr("المهام")], ['goals', tr("الأهداف")], ['events', tr("المواعيد")]];
const SR_SHOWN = 6;
const srWords = q => arNorm(q).split(/\s+/).filter(Boolean);
const srHit = (W, ...txt) => { const n = arNorm(txt.join(' ')); return W.every(w => n.includes(w)); };
/* marks the found letters in the text as it was written, even when the spelling differs */
function srMark(text, W) {
  const C = [...String(text)]; let n = ''; const at = [];
  C.forEach((c, i) => { const x = arNorm(c); for (const y of x) { n += y; at.push(i); } });
  const on = new Set();
  W.forEach(w => { for (let p = n.indexOf(w); p >= 0; p = n.indexOf(w, p + w.length)) for (let i = at[p]; i <= at[p + w.length - 1]; i++) on.add(i); });
  let h = '', open = false;
  C.forEach((c, i) => { if (on.has(i) !== open) { open = !open; h += open ? '<mark>' : '</mark>'; } h += esc(c); });
  return h + (open ? '</mark>' : '');
}
function srNext(ev) {
  const t = todayKey();
  if (ev.rep === 'none') return ev.date;
  for (let i = 0; i < 370; i++) { const k = addDays(t, i); if (matchRule(ev, k) && !ev.ex.includes(k)) return k; }
  return ev.date;
}
function searchAll(q) {
  const W = srWords(q), t = todayKey(), far = k => k ? Math.abs(daysBetween(t, k)) : 0;
  if (!W.length) return null;
  const habits = active().filter(h => srHit(W, h.name, h.note)).map(h => { const n = streakOf(h); return { ic:h.icon, t:h.name, s:n ? tr("السلسلة ") + streakTxt(h, n) : habitMeta(h), a:`data-act="hv-open" data-id="${h.id}"` }; });
  /* a repeating task has a copy on each day: only the nearest one is shown */
  const seen = new Set();
  const tasks = inboxList().map(x => ({ ...x, k:'ib' })).concat(allTasks().sort((a, b) => far(a.k) - far(b.k))).filter(x => srHit(W, x.t, ...(x.s || []).map(y => y.t)))
    .sort((a, b) => (a.d ? 1 : 0) - (b.d ? 1 : 0)).filter(x => !x.rid || !seen.has(x.rid) && seen.add(x.rid))
    .map(x => ({ ic:x.d ? '✅' : '☑️', t:x.t, s:(x.d ? tr("أنجزتها") + tr("، ") : '') + (x.k === 'ib' ? tr("بلا موعد") : x.k === t ? tr("اليوم") : fmtK(F_DAY, x.k)), a:`data-act="tk-open" data-id="${x.id}" data-k="${x.k}"` }));
  const goals = goalList().filter(g => srHit(W, g.name, g.why, ...g.steps.map(y => y.t))).sort((a, b) => (a.doneAt ? 1 : 0) - (b.doneAt ? 1 : 0))
    .map(g => ({ ic:g.icon, t:g.name, s:g.doneAt ? tr("أُنجز ") + fmtK(F_DATE, g.doneAt) : `${Math.round(goalProg(g).p * 100)}${tr("٪")}`, a:`data-act="g-open" data-id="${g.id}"` }));
  const events = evList().filter(ev => srHit(W, ev.title, ev.place, ev.note)).map(ev => ({ ev, k:srNext(ev) })).sort((a, b) => (a.k < t ? 1 : 0) - (b.k < t ? 1 : 0) || far(a.k) - far(b.k))
    .map(({ ev, k }) => ({ ic:evIco(ev.title), t:ev.title, s:fmtK(F_DAY, k) + tr("، ") + evWhen(ev), a:`data-act="ev-edit" data-id="${ev.id}" data-occ="${k}"` }));
  return { W, habits, tasks, goals, events };
}
function searchHtml() {
  const r = searchAll(SH.q || '');
  if (!r) return `<p class="note sr-e">${tr("اكتب اسم عادة أو مهمة أو هدف أو موعد.")}</p>`;
  const h = SR_GROUPS.filter(([id]) => r[id].length).map(([id, nm]) => {
    const L = r[id], all = SH.all === id, l = all ? L : L.slice(0, SR_SHOWN);
    return `<section class="sr-g"><h3>${nm}<span>${L.length}</span></h3><ul>${l.map((x, i) => `<li><button type="button" ${x.a} data-fk="sr-${id}-${i}" aria-haspopup="dialog"><span class="sr-i" aria-hidden="true">${esc(x.ic)}</span><span class="sr-m"><b>${srMark(x.t, r.W)}</b><small>${esc(x.s)}</small></span></button></li>`).join('')}</ul>${L.length > l.length ? `<button type="button" class="slink" data-act="sr-all" data-v="${id}">${tr("عرض الكل")} (${L.length})</button>` : ''}</section>`;
  }).join('');
  return h || `<p class="note sr-e">${tr("ما لقيت شي بهذا الاسم.")}</p>`;
}
const sheetSearch = () => [tr("بحث"), `<div class="sr-q"><input class="inp" id="sr-in" data-fk="sr-in" type="search" maxlength="60" autocomplete="off" enterkeyhint="search" placeholder="${tr("عادة أو مهمة أو هدف أو موعد")}" aria-label="${tr("بحث")}" value="${esc(SH.q || '')}"></div><div id="sr-out" role="status">${searchHtml()}</div>`];
function searchTyped(v) { SH.q = v; SH.all = ''; const o = $('#sr-out'); if (o) o.innerHTML = searchHtml(); }
function openSearch() { openSheet({ t:'srch', q:'' }); const i = $('#sr-in'); if (i) i.focus(); }
