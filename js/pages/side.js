'use strict';
/* ================= side panels (wide screens) ================= */
function sideCard(title, body, link) {
  return `<section class="scard"><div class="scard-h"><h2>${title}</h2>${link || ''}</div>${body}</section>`;
}
function miniGoals(n) {
  const act = goalList().filter(g => !g.doneAt).sort((a, b) => (a.due || '9999') < (b.due || '9999') ? -1 : 1).slice(0, n || 3);
  if (!act.length) return `<p class="note">${tr("لا أهداف بعد.")}</p><button type="button" class="btn btn-ghost btn-sm" data-act="g-new">${SV.plus}${tr("إضافة هدف")}</button>`;
  return `<ul class="mg-list">${act.map(g => { const p = Math.round(goalProg(g).p * 100); return `<li class="c-${g.color}"><button type="button" class="mg-row" data-act="tab" data-v="goals"><span class="mg-ico" aria-hidden="true">${esc(g.icon)}</span><span class="mg-main"><span class="mg-name">${esc(g.name)}</span><span class="mg-bar"><i style="width:${p}%"></i></span></span><b class="mg-p">${p}${tr("٪")}</b></button></li>`; }).join('')}</ul>`;
}
function todayEventsHtml(k) {
  const evs = eventsOn(k);
  if (!evs.length) return `<p class="note">${tr("لا مواعيد في هذا اليوم.")}</p><button type="button" class="btn btn-ghost btn-sm" data-act="tab" data-v="calendar">${tr("فتح التقويم")}</button>`;
  return `<ul class="se-list">${evs.slice(0, 5).map(o => `<li class="c-${o.ev.color}"><span class="se-t">${o.ev.allDay ? tr("طوال اليوم") : esc(fmtTime(o.ev.start))}</span><span class="se-n">${esc(o.ev.title)}</span></li>`).join('')}</ul>${evs.length > 5 ? `<p class="note">${'\u0648'}${evs.length - 5}${tr(" مواعيد أخرى.")}</p>` : ''}`;
}
function topStreaksHtml() {
  const rows = active().map(h => [h, streakOf(h)]).filter(x => x[1] > 0).sort((a, b) => streakLen(...b) - streakLen(...a)).slice(0, 4);
  if (!rows.length) return ("<p class=\"note\">" + tr("أنجز عادة اليوم لتبدأ سلسلتك الأولى.") + "</p>");
  return `<ul class="ss-list">${rows.map(([h, n]) => `<li><span aria-hidden="true">${esc(h.icon)}</span><span class="ss-n">${esc(h.name)}</span><b>${SV.flame}${streakTxt(h, n)}</b></li>`).join('')}</ul>`;
}
function habitsSide(k) {
  return `<div class="side-extra">
    ${sideCard(tr("أهدافك"), miniGoals(3), ("<button type=\"button\" class=\"slink\" data-act=\"tab\" data-v=\"goals\">" + tr("الكل") + "</button>"))}
    ${sideCard(k === todayKey() ? tr("مواعيد اليوم") : tr("مواعيد هذا اليوم"), todayEventsHtml(k), ("<button type=\"button\" class=\"slink\" data-act=\"tab\" data-v=\"calendar\">" + tr("التقويم") + "</button>"))}
    ${sideCard(tr("أفضل سلاسلك"), topStreaksHtml())}
  </div>`;
}
function miniMonth(sel) {
  const t = todayKey(), mk = monthOf(t), first = mk + '-01', ws = S.profile.weekStart || 0;
  const lead = (dowOf(first) - ws + 7) % 7, n = daysIn(mk);
  let h = orderDays(ws).map(d => `<span class="mm-h" aria-hidden="true">${DAY_INIT[d]}</span>`).join('');
  for (let i = 0; i < lead; i++) h += '<span></span>';
  for (let d = 1; d <= n; d++) {
    const k = mk + '-' + pad(d), ts = tasksOf(k), open = ts.filter(x => !x.d).length;
    h += `<button type="button" class="mm-d${k === t ? ' is-today' : ''}${k === sel ? ' is-sel' : ''}${k < t ? ' is-past' : ''}" data-act="tq-when" data-k="${k}" aria-label="${esc(fmtK(F_DAY, k) + (ts.length ? tr("، ") + ts.length + tr(" مهام") : ''))}">${d}${ts.length ? `<i class="${open ? '' : 'is-ok'}"></i>` : ''}</button>`;
  }
  return `<p class="mm-title">${esc(fmtMonth(mk))}</p><div class="mm">${h}</div><p class="note" style="margin-top:6px">${tr("اضغط على يوم لإضافة مهمة فيه.")}</p>`;
}
function tasksSide(hero) {
  const t = todayKey(), all = allTasks(), today = all.filter(x => x.k === t), dn = today.filter(x => x.d).length;
  const p = today.length ? dn / today.length : 0;
  const late = all.filter(x => x.k < t && !x.d).length, up = all.filter(x => x.k > t).length, ib = inboxList().length;
  const tg = goalList().filter(g => !g.doneAt && g.type === 'tasks');
  return `<aside class="side-col">
    ${hero ? '' : sideCard(tr("إنجاز اليوم"), `<div class="ts-ring c-madder">${ringSvg(p, 84)}<div><p class="ts-big">${dn}${tr(" من ")}${today.length}</p><p class="note">${tr("مهام اليوم")}</p></div></div>
      <div class="ts-counts"><span><b>${late}</b>${tr("متأخرة")}</span><span><b>${ib}</b>${tr("بلا موعد")}</span><span><b>${up}</b>${tr("قادمة")}</span></div>`)}
    ${sideCard(tr("هذا الشهر"), miniMonth(KEY_RE.test(S.ui.tqDate || '') ? S.ui.tqDate : t))}
    ${tg.length ? sideCard(tr("أهداف مرتبطة بالمهام"), `<ul class="mg-list">${tg.map(g => { const pr = goalProg(g), pc = Math.round(pr.p * 100); return `<li class="c-${g.color}"><button type="button" class="mg-row" data-act="tab" data-v="goals"><span class="mg-ico" aria-hidden="true">${esc(g.icon)}</span><span class="mg-main"><span class="mg-name">${esc(g.name)}</span><span class="mg-bar"><i style="width:${pc}%"></i></span></span><b class="mg-p">${pr.cur}/${pr.tot}</b></button></li>`; }).join('')}</ul>`) : ''}
  </aside>`;
}
function goalsSide(act) {
  const t = todayKey();
  const dues = act.filter(g => g.due).sort((a, b) => a.due < b.due ? -1 : 1).slice(0, 5);
  const behind = act.filter(g => { const pr = goalProg(g), pc = goalPace(g, pr); return pc && pc.left >= 0 && pr.tot && !pc.ok; });
  return `<aside class="side-col">
    ${sideCard(tr("المواعيد القادمة"), dues.length ? `<ol class="gt-list">${dues.map(g => { const left = daysBetween(t, g.due); return `<li class="c-${g.color}"><span class="gt-dot" aria-hidden="true"></span><span class="gt-main"><span class="gt-name">${esc(g.icon)} ${esc(g.name)}</span><span class="note">${esc(fmtK(F_DATE, g.due))} · ${daysLeftText(left)}</span></span></li>`; }).join('')}</ol>` : ("<p class=\"note\">" + tr("حدّد موعداً نهائياً لأهدافك ليظهر جدولها هنا.") + "</p>"))}
    ${sideCard(tr("تحتاج انتباهك"), behind.length ? `<ul class="mg-list">${behind.map(g => { const p = Math.round(goalProg(g).p * 100); return `<li class="c-${g.color}"><button type="button" class="mg-row" data-act="g-edit" data-id="${g.id}"><span class="mg-ico" aria-hidden="true">${esc(g.icon)}</span><span class="mg-main"><span class="mg-name">${esc(g.name)}</span><span class="mg-bar"><i style="width:${p}%"></i></span></span><b class="mg-p">${p}${tr("٪")}</b></button></li>`; }).join('')}</ul>` : ("<p class=\"note\">" + tr("كل أهدافك ذات الموعد في الطريق الصحيح 👏") + "</p>"))}
    ${sideCard(tr("نصيحة"), ("<p class=\"note\">" + tr("قسّم الهدف الكبير إلى خطوات صغيرة، واربطه بعادة يومية ليتقدّم تلقائياً.") + "</p>"))}
  </aside>`;
}
