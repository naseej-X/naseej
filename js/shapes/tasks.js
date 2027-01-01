'use strict';
const TV = {
  mix: c => tHero(c) + '%ADD%' + tvQuads(c, true) + tRest(c, ['done']),
  matrix: c => '%ADD%' + tvQuads(c, false) + tRest(c, ['done']),
  clean(c) {
    const tabs = [['today', tr("اليوم"), c.late.length + c.open.length], ['up', tr("القادمة"), c.up.length], ['inbox', tr("بلا موعد"), c.inbox.length], ['done', tr("المنجزة"), c.done.length]];
    const cur = tabs.some(x => x[0] === S.ui.tqTab) ? S.ui.tqTab : 'today', n = c.today.length, d = c.done.length;
    const l = cur === 'up' ? c.up : cur === 'inbox' ? c.inbox : cur === 'done' ? c.done : null;
    let h = `<div class="seg seg--sm tq-tabs" role="group" aria-label="${tr("قوائم المهام")}">${tabs.map(([v, nm, k]) => `<button type="button" data-act="tk-tab" data-v="${v}" data-fk="tkt-${v}" aria-pressed="${cur === v}">${nm}${k ? ' ' + k : ''}</button>`).join('')}</div>`;
    h += `<div class="tprog"><i style="width:${n ? Math.round(d / n * 100) : 0}%"></i></div><p class="note">${tr("أنجزت ")}${d}${tr(" من ")}${n}</p>%ADD%`;
    if (l) return h + (l.length ? tLines(l, { when:true, dots:true }) : tEmpty());
    if (c.late.length) h += tSec(tr("متأخرة"), c.late.length, tLines(c.late, { dots:true }));
    return h + tSec(tr("اليوم"), c.open.length, c.open.length ? tLines(c.open, { dots:true }) : tEmpty(tr("لا مهام باقية لليوم.")));
  },
  cards(c) {
    const l = [...c.late, ...c.open], a = l.filter(x => x.i || x.k < c.t), b = l.filter(x => !a.includes(x));
    return tHero(c) + '%ADD%' + (a.length ? tSec(tr("🔥 مهم"), a.length, tCards(a)) : '') + tSec(tr("باقي مهام اليوم"), b.length, b.length ? tCards(b) : tEmpty(tr("لا مهام باقية لليوم."))) + tRest(c, ['up', 'inbox', 'done']);
  },
  goals(c) {
    const l = [...c.late, ...c.open, ...c.up, ...c.inbox, ...c.done], gs = goalList().filter(g => l.some(x => x.g === g.id)), free = l.filter(x => !gs.some(g => g.id === x.g));
    const box = (cls, head, p, items) => `<section class="tgoal ${cls}"><h2>${head}</h2><div class="tprog"><i style="width:${Math.round(p * 100)}%"></i></div>${items.length ? tLines(items, { when:true, noGoal:true }) : tEmpty()}</section>`;
    const fd = free.filter(x => x.d).length;
    return '%ADD%<div class="tgoals">' + gs.map(g => { const pr = goalProg(g); return box('c-' + g.color, `<span aria-hidden="true">${esc(g.icon)}</span>${esc(g.name)}<em>${g.type === 'tasks' ? `${pr.cur}${tr(" من ")}${pr.tot}` : pct(pr.p)}</em>`, pr.p, l.filter(x => x.g === g.id)); }).join('') + box('c-kohl', `<span aria-hidden="true">📥</span>${tr("مهام عامة")}<em>${fd}${tr(" من ")}${free.length}</em>`, free.length ? fd / free.length : 0, free) + '</div>';
  },
  focus(c) {
    const score = x => (S.ui.tFocus === tkKey(x) ? 100 : 0) + (x.w ? 20 : 0) + (x.i ? 8 : 0) + (x.k < c.t ? 4 : 0) + (x.k === 'ib' ? -30 : 0);
    const l = [...c.late, ...c.open, ...c.inbox].map((x, i) => [x, score(x), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]);
    if (!l.length) return '%ADD%' + `<div class="empty"><p>${tr("لا مهام باقية. استمتع بيومك 🌿")}</p></div>` + tRest(c, ['up', 'done']);
    const x = l[0], next = l.slice(1), g = goalOf(x);
    return `<section class="tnow"><p>${tr("الآن")}${g ? ' · ' + esc(g.icon) + ' ' + esc(g.name) : ''}</p><h2>${tName(x)}</h2>${x.k !== 'ib' && x.k < c.t ? ("<p>" + tr("متأخرة") + "</p>") : x.h ? `<p>${fmtTime(x.h)}</p>` : ''}${tSteps(x)}
      <div class="tnow-b"><button type="button" class="btn tnow-ok" data-act="tk-tick" data-id="${x.id}" data-k="${x.k}" data-fk="tnow-ok">${SV.check}${tr("أنجزتها")}</button><button type="button" class="btn tnow-no" data-act="tk-tomorrow" data-id="${x.id}" data-k="${x.k}" data-fk="tnow-no">${tr("أجّلها للغد")}</button></div></section>%ADD%`
      + (next.length ? tSec(tr("التالي"), next.length, `<ol class="tnext">${next.map((y, i) => `<li><span class="tn-n">${i + 1}</span><div class="tcard-m">${tName(y)}${tChips(y, { when:true })}</div><button type="button" class="btn btn-ghost btn-sm" data-act="tk-focus" data-v="${tkKey(y)}" data-fk="tkf-${tkKey(y)}" aria-label="${esc(tr("ابدأ بمهمة: ") + y.t)}">${tr("ابدأ بها")}</button></li>`).join('')}</ol>`) : '') + tRest(c, ['up', 'done']);
  },
  time(c) {
    const day = c.day, days = weekOf(day), evs = eventsOn(day), ts = tasksOf(day).map(x => ({ ...x, k:day }));
    const strip = `<div class="tdays"><button type="button" class="ibtn" data-act="tq-when" data-k="${addDays(day, -7)}" aria-label="${tr("الأسبوع السابق")}">${SV.prev}</button>${days.map(k => `<button type="button" class="tday${k === c.t ? ' is-today' : ''}" data-act="tq-when" data-k="${k}" data-fk="tdy-${k}" aria-pressed="${k === day}" aria-label="${esc(fmtK(F_DAY, k))}"><span>${DAY_INIT[dowOf(k)]}</span><b>${parseKey(k).getDate()}</b><i class="${tasksOf(k).some(x => !x.d) ? 'on' : ''}"></i></button>`).join('')}<button type="button" class="ibtn" data-act="tq-when" data-k="${addDays(day, 7)}" aria-label="${tr("الأسبوع التالي")}">${SV.next}</button></div>`;
    const items = ts.filter(x => x.h).map(x => [x.h, `<ul class="tlines">${tLine(x, { noTime:true })}</ul>`, thOf(x)]).concat(evs.filter(o => !o.ev.allDay).map(o => [o.ev.start, `<button type="button" class="tl-ev" data-act="ev-edit" data-id="${o.ev.id}" data-occ="${o.occ}"><b>📅 ${esc(o.ev.title)}</b><span>${evWhen(o.ev)}</span></button>`, 'c-' + o.ev.color])).sort((a, b) => a[0] < b[0] ? -1 : 1);
    const free = ts.filter(x => !x.h);
    return `<h2 class="tq-day">${esc(fmtK(F_DAY, day))}</h2>${strip}%ADD%` + (day === c.t ? tRest(c, ['late']) : '')
      + (items.length ? `<ol class="tl">${items.map(([h, b, cl]) => `<li class="${cl}"><time>${fmtTime(h)}</time>${b}</li>`).join('')}</ol>` : tEmpty(tr("حدّد وقتاً للمهمة لتظهر على الخط الزمني.")))
      + evs.filter(o => o.ev.allDay).map(o => `<button type="button" class="tl-ev c-${o.ev.color}" data-act="ev-edit" data-id="${o.ev.id}" data-occ="${o.occ}"><b>📅 ${esc(o.ev.title)}</b><span>${evWhen(o.ev)}</span></button>`).join('')
      + (free.length ? tSec(tr("بدون وقت"), free.length, tCards(free, { noSteps:true })) : '') + tRest(c, ['inbox']);
  },
  pray(c) {
    const pt = prayTimes(c.t), now = new Date().getHours() * 60 + new Date().getMinutes();
    const sl = pt && pt.fajr != null && pt.isha != null
      ? [['🌅', tr("بعد الفجر"), pt.fajr, 'indigo'], ['☀️', tr("بعد الظهر"), pt.dhuhr, 'saffron'], ['🌤️', tr("بعد العصر"), pt.asr, 'ochre'], ['🌇', tr("بعد المغرب"), pt.maghrib, 'madder'], ['🌙', tr("بعد العشاء"), pt.isha, 'plum']]
      : [['🌅', tr("الصباح"), 300, 'indigo'], ['☀️', tr("الظهيرة"), 720, 'saffron'], ['🌙', tr("المساء"), 1080, 'plum']];
    const at = m => { let r = sl.length - 1; sl.forEach((s, i) => { if (m >= s[2]) r = i; }); return m < sl[0][2] ? sl.length - 1 : r; };
    const all = [...c.late, ...c.open, ...c.done], cur = at(now), free = all.filter(x => !x.h);
    return '%ADD%' + (pt ? '' : `<p class="note">${tr("فعّل مواقيت الصلاة من التقويم ليُقسَّم يومك حسبها.")}</p>`) + `<div class="tslots">${sl.map(([ic, nm, m, col], i) => { const l = all.filter(x => x.h && at(mins(x.h)) === i).sort((a, b) => a.h < b.h ? -1 : 1); return `<section class="quad c-${col}${i === cur ? ' is-now' : ''}" data-drop="p:${hm(Math.min(1439, m + 10))}"><h2 class="quad-h"><b>${ic} ${nm}</b><em>${fmtMin(m)}</em></h2>${l.length ? tLines(l, { drag:true }) : tEmpty(tr("اسحب مهمة إلى هنا أو حدّد وقتها."))}</section>`; }).join('')}</div>`
      + (free.length ? tSec(tr("بدون وقت"), free.length, tCards(free, { drag:true, noSteps:true })) : '') + tRest(c, ['up', 'inbox']);
  },
  week(c) {
    const off = S.ui.twOff || 0, days = weekOf(addDays(c.t, off * 7));
    return '%ADD%' + `<div class="wrev-h" style="margin-top:16px"><h2 class="h3" style="margin:0">${esc(fmtK(F_DATE, days[0]))} – ${esc(fmtK(F_DATE, days[6]))}</h2><div class="wr-nav"><button type="button" class="ibtn" data-act="tk-week" data-v="-1" data-fk="tkw-p" aria-label="${tr("الأسبوع السابق")}">${SV.prev}</button><button type="button" class="ibtn" data-act="tk-week" data-v="1" data-fk="tkw-n" aria-label="${tr("الأسبوع التالي")}">${SV.next}</button></div></div>`
      + `<div class="tweek">${days.map(k => { const l = tasksOf(k).map(x => ({ ...x, k })); return `<section class="twd${k === c.t ? ' is-now' : ''}" data-drop="d:${k}"><h3><b>${parseKey(k).getDate()}</b>${DAY_SHORT[dowOf(k)]}</h3><div>${l.length ? tLines(l, { drag:true, noGoal:true }) : ''}<button type="button" class="tadd" data-act="tk-addon" data-k="${k}" data-fk="tka-${k}">${tr("+ أضف مهمة")}</button></div></section>`; }).join('')}</div>`
      + tRest({ ...c, late:c.late.filter(x => x.k < days[0]), up:c.up.filter(x => x.k > days[6]) }, ['late', 'up', 'inbox']);
  },
  board(c) {
    const l = [...c.late, ...c.open, ...c.up, ...c.inbox];
    const cols = [['todo', tr("لم تبدأ"), l.filter(x => !x.w), 'madder'], ['doing', tr("أعمل عليها"), l.filter(x => x.w), 'saffron'], ['done', tr("أُنجزت اليوم"), c.done, 'teal']];
    return '%ADD%' + `<div class="tboard">${cols.map(([id, nm, items, col]) => `<section class="tcol c-${col}" data-drop="b:${id}"><h2>${nm}<em>${items.length}</em></h2>${items.map(x => `<div class="tkc${x.d ? ' is-done' : ''}" data-di="${tkKey(x)}"><div class="tkc-h">${tChk(x)}${tGrip(x)}</div>${tName(x)}${tChips(x, { when:true })}</div>`).join('')}</section>`).join('')}</div>`;
  },
  r135(c) {
    const l = [...c.late, ...c.today], Z = [['l', tr("المهمة الكبيرة"), 1], ['m', tr("مهام متوسطة"), 3], ['s', tr("مهام صغيرة"), 5]], free = l.filter(x => !x.z && !x.d);
    let over = 0, h = '%ADD%';
    Z.forEach(([z, nm, cap]) => {
      const it = l.filter(x => x.z === z), left = Math.max(0, cap - it.length);
      over += Math.min(it.filter(x => !x.d).length, Math.max(0, it.length - cap));
      h += `<section class="t135 t135--${z}"><h2 class="ghead">${nm} · ${it.length}/${cap}</h2><ul class="tlines">${it.map(x => tLine(x, { bare:z === 's' })).join('')}${Array.from({ length:left }, () => `<li class="tslot-e"><button type="button" data-act="tk-size-add" data-v="${z}">${tr("+ خانة فارغة")}</button></li>`).join('')}</ul></section>`;
    });
    if (over) h += `<div class="tover"><p class="note">${tr("تجاوزت العدد المناسب ليوم واحد. الزائد: ")}${over}</p><button type="button" class="btn btn-ghost btn-sm" data-act="tk-over" data-fk="tk-over">${tr("انقل الزائد إلى الغد")}</button></div>`;
    if (free.length) h += tSec(tr("حدّد حجمها"), free.length, `<ul class="tlines">${free.map(x => `<li class="tline ${thOf(x)}">${tChk(x)}<div class="tcard-m">${tName(x)}${tChips(x)}</div><span class="tsz" role="group" aria-label="${tr("حجم المهمة")}">${[['l', tr("كبيرة")], ['m', tr("متوسطة")], ['s', tr("صغيرة")]].map(([z, n]) => `<button type="button" data-act="tk-size" data-id="${x.id}" data-k="${x.k}" data-v="${z}">${n}</button>`).join('')}</span></li>`).join('')}</ul>`);
    return h + tRest(c, ['up', 'inbox']);
  },
  weave(c) {
    const l = [...c.done, ...c.late, ...c.open], n = l.length;
    return '%ADD%' + (n ? `<ul class="tweave">${l.map(x => `<li class="${thAny(x)}${x.d ? ' is-done' : ''}${S.ui.justDone === x.id ? ' is-new' : ''}" data-di="${tkKey(x)}">${tChk(x)}${tName(x)}${x.d ? '' : tChips(x, { noGoal:true })}</li>`).join('')}</ul><p class="note" style="text-align:center">${tr("نسجت ")}${c.done.length}${tr(" من ")}${n}${tr(" خيوط اليوم")}</p>` : tEmpty(tr("أضف أول مهمة لتبدأ النسج."))) + tRest(c, ['up', 'inbox']);
  },
  notes(c) {
    const l = [...c.late, ...c.open, ...c.up, ...c.inbox, ...c.done];
    return '%ADD%' + (l.length ? `<ul class="tnotes">${l.map(x => `<li class="${thAny(x)}${x.d ? ' is-done' : ''}" style="--r:${(hashN(x.id) % 5) - 2}deg">${tName(x)}${tChips(x, { when:true })}${tChk(x)}</li>`).join('')}</ul>` : tEmpty(tr("اللوح فارغ. أضف أول ورقة.")));
  },
  paper(c) {
    const days = [...new Set(c.up.map(x => x.k))], hd = t => `<h2>${esc(t)}</h2>`;
    const ls = l => `<ul>${l.map(x => `<li class="${x.d ? 'is-done' : ''}">${tChk(x)}${tName(x)}${x.k !== 'ib' && x.k < c.t && !x.d ? ("<em>" + tr("متأخرة") + "</em>") : x.h ? `<em>${fmtTime(x.h)}</em>` : ''}</li>`).join('')}</ul>`;
    return '%ADD%' + `<div class="tpaper">${hd(fmtK(F_DAY, c.t))}${ls([...c.done, ...c.late, ...c.open])}<button type="button" class="tpaper-w" data-act="tk-addon" data-k="${c.t}">${tr("اكتب هنا…")}</button>${days.map(k => hd(fmtK(F_DAY, k)) + ls(c.up.filter(x => x.k === k))).join('')}${c.inbox.length ? hd(tr("بلا موعد")) + ls(c.inbox) : ''}</div>`;
  },
  bubble(c) {
    const l = [...c.late, ...c.open, ...c.inbox].sort((a, b) => (b.i || 0) - (a.i || 0));
    return '%ADD%' + (l.length ? `<ul class="tbub">${l.map(x => `<li class="${thAny(x)} ${x.i ? 'b-l' : x.k === 'ib' ? 'b-s' : 'b-m'}"><button type="button" class="tbub-b" data-act="tk-tick" data-id="${x.id}" data-k="${x.k}" data-fk="tkc-${tkKey(x)}" aria-label="${esc(tr("إنجاز مهمة: ") + x.t)}"><span>${esc(x.t)}</span>${x.k !== 'ib' && x.k < c.t ? ("<small>" + tr("متأخرة") + "</small>") : ''}</button><button type="button" class="tbub-m" data-act="tk-open" data-id="${x.id}" data-k="${x.k}" aria-label="${esc(tr("تفاصيل المهمة: ") + x.t)}">⋯</button></li>`).join('')}</ul><p class="note" style="text-align:center">${tr("اضغط الفقاعة لتنجزها، و⋯ لتفاصيلها.")}</p>` : tEmpty(tr("لا فقاعات باقية 🎈"))) + tRest(c, ['up', 'done']);
  },
  swipe(c) {
    const l = [...c.late, ...c.open, ...c.inbox];
    if (!l.length) return '%ADD%' + `<div class="empty"><p>${tr("خلصت البطاقات. أحسنت!")}</p></div>` + tRest(c, ['up', 'done']);
    const i = (S.ui.swIdx || 0) % l.length, x = l[i], at = `data-id="${x.id}" data-k="${x.k}"`;
    return '%ADD%' + `<div class="tdeck">${l.length > 2 ? '<i class="k3"></i>' : ''}${l.length > 1 ? '<i class="k2"></i>' : ''}<section class="tdk ${thAny(x)}" data-swipe="${tkKey(x)}">${tChips({ ...x, h:'' }, { when:true, steps:true })}<h2>${tName(x)}</h2>${x.h ? `<p class="note">${fmtTime(x.h)}</p>` : ''}${tSteps(x)}<span class="tdk-n">${i + 1}${tr(" من ")}${l.length}</span></section></div>
      <div class="tdk-b"><button type="button" class="y" data-act="tk-tick" ${at} data-fk="sw-y"><i>${SV.check}</i>${tr("أنجزتها")}</button><button type="button" data-act="tk-tomorrow" ${at} data-fk="sw-t"><i>↷</i>${tr("للغد")}</button><button type="button" data-act="tk-skip" data-fk="sw-n"${l.length > 1 ? '' : ' disabled'}><i>⇄</i>${tr("التالية")}</button><button type="button" data-act="tk-del" ${at} data-fk="sw-d"><i>${SV.close}</i>${tr("حذف")}</button></div><p class="note" style="text-align:center">${tr("اسحب البطاقة يميناً لإنجازها، ويساراً لتأجيلها إلى الغد.")}</p>` + tRest(c, ['up', 'done']);
  },
  path(c) {
    const l = [...c.done, ...c.late, ...c.open], n = l.length, first = l.findIndex(x => !x.d), ST = 104, H = n * ST + 80;
    if (!n) return '%ADD%' + tEmpty(tr("أضف أول محطة لمسار اليوم.")) + tRest(c, ['up', 'inbox']);
    const px = i => i === n ? 50 : (i % 2 ? 27 : 73), py = i => 34 + i * ST;
    let d = `M${px(0)} ${py(0)}`;
    for (let i = 1; i <= n; i++) d += `C${px(i - 1)} ${py(i - 1) + 60} ${px(i)} ${py(i) - 60} ${px(i)} ${py(i)}`;
    return '%ADD%' + `<div class="tpath" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" vector-effect="non-scaling-stroke"/></svg><ol>${l.map((x, i) => `<li class="${x.d ? 'is-done' : i === first ? 'is-now' : ''}" style="left:${px(i)}%;top:${py(i)}px"><button type="button" class="tpn" data-act="tk-tick" data-id="${x.id}" data-k="${x.k}" data-fk="tkc-${tkKey(x)}" aria-pressed="${!!x.d}" aria-label="${esc(tr("إنجاز مهمة: ") + x.t)}">${x.d ? SV.check : i + 1}</button>${tName(x)}</li>`).join('')}<li style="left:50%;top:${py(n)}px"><span class="tpn" aria-hidden="true">🏁</span><span class="tnm">${tr("آخر اليوم")}</span></li></ol></div>` + tRest(c, ['up', 'inbox']);
  }
};
