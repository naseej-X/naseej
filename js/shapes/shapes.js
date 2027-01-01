'use strict';
/* ================= page shapes: habits, goals, calendar and tasks ================= */
const HV_LIST = [
  ['sadu', tr("سدو العادات"), tr("كل يوم تنجزه يزيد عقدة")],
  ['rings', tr("حلقات مع الأسبوع"), tr("حلقة لليوم ونقاط لآخر 7 أيام")], ['garden', tr("حديقة العادات"), tr("إنجازك يسقيها حتى تزهر")],
  ['hive', tr("خلية النحل"), tr("تمتلئ بالألوان كلما أنجزت")], ['arcs', tr("أقواس الالتزام"), tr("قوس لكل عادة هذا الشهر")],
  ['beads', tr("مسبحة"), tr("كل يوم متصل خرزة")], ['stars', tr("سماء النجوم"), tr("كل إنجاز يضيء نجمة")],
  ['stamps', tr("بطاقة أختام"), tr("عشرة أيام ثم مكافأة")], ['list', tr("القائمة الأولى"), tr("الشكل السابق للعادات")]
];
const GV_LIST = [
  ['ticket', tr("جرّة وتذكرة سفر"), tr("الجرّة لتقدّمك، والتذكرة لموعدك")],
  ['mount', tr("جبل الهدف"), tr("أقرب هدف جبل كبير، والباقي حوله")], ['rings', tr("حلقات كبيرة"), tr("النسبة بنظرة واحدة")],
  ['curve', tr("منحنى التقدّم"), tr("خطك الفعلي مقابل الخطة")], ['city', tr("مدينة الأهداف"), tr("كل 10٪ تبني دوراً")],
  ['moon', tr("هلال إلى بدر"), tr("يكتمل القمر مع الهدف")], ['cards', tr("البطاقات الأولى"), tr("الشكل السابق للأهداف")]
];
const CV_LIST = [
  ['std', tr("التقويم الأساسي"), tr("يوم وأسبوع وشهر وجدول")],
  ['bento', tr("لوحة المربعات"), tr("أهم معلومات يومك في مربعات")], ['wall', tr("تقويم الحائط"), tr("منظر جديد كل شهر")],
  ['air', tr("لوحة المطار"), tr("مواعيدك رحلات اليوم")], ['wood', tr("مكعبات الخشب"), tr("تقويم المكتب الكلاسيكي")],
  ['year', tr("السنة بصفحة"), tr("12 شهراً بنظرة واحدة")], ['wheel', tr("عجلة السنة"), tr("أين أنت من السنة")],
  ['pulse', tr("نبض الشهر"), tr("أين الزحمة وأين الفراغ")], ['news', tr("صحيفة يومك"), tr("يومك مكتوب كالجريدة")],
  ['sun', tr("شمس يومك"), tr("مواعيدك على مسار الشمس")], ['shelf', tr("رف الكتب"), tr("كل موعد كتاب")], ['train', tr("قطار الأسبوع"), tr("كل موعد عربة")]
];
const HV_IDS = HV_LIST.map(x => x[0]), GV_IDS = GV_LIST.map(x => x[0]), CV_IDS = CV_LIST.map(x => x[0]);
const shCur = s => s === 'tv' ? tvCur() : (S.profile && SHAPES[s].list.some(x => x[0] === S.profile[s])) ? S.profile[s] : SHAPES[s].list[0][0];
const cvCur = () => shCur('cv');
const PVC = ['madder', 'indigo', 'teal', 'saffron', 'plum', 'olive'].map(x => `var(--th-${x})`);
const pvR = (x, y, w, h, f, r, e) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r || 0}" fill="${f}" ${e || ''}/>`;
const pvC = (x, y, r, f, e) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e || ''}/>`;
const pvN = (n, f) => Array.from({ length:n }, (_, i) => f(i)).join('');
const SHAPES = {
  hv: { ic:'🧵', name:tr("شكل العادات"), list:HV_LIST, pv:id => lazy('shapes', () => SH_PV.hv[id](), ''), note:tr("عاداتك وسجلّها نفسها في كل الأشكال.") },
  gv: { ic:'🏺', name:tr("شكل الأهداف"), list:GV_LIST, pv:id => lazy('shapes', () => SH_PV.gv[id](), ''), note:tr("أهدافك نفسها في كل الأشكال، واضغط على أي هدف لتفتح تفاصيله.") },
  cv: { ic:'📅', name:tr("شكل التقويم"), list:CV_LIST, pv:id => lazy('shapes', () => SH_PV.cv[id](), ''), note:tr("مواعيدك نفسها في كل الأشكال.") },
  tv: { ic:'📝', name:tr("شكل المهام"), list:TV_LIST, pv:id => lazy('shapes', () => TV_PV[id], ''), note:tr("مهامك نفسها في كل الأشكال.") }
};
function shPicker(s) {
  const x = SHAPES[s], cur = shCur(s);
  return `<p class="note" style="margin-bottom:10px">${tr("اضغط على شكل ليتغيّر مباشرة. ")}${x.note}</p><div class="tvs" role="group" aria-label="${x.name}">${x.list.map(([id, nm, ds], i) => `<button type="button" class="tvo${i ? '' : ' tvo--big'}" data-act="sh-set" data-s="${s}" data-v="${id}" data-fk="sh-${s}-${id}" aria-pressed="${cur === id}"><svg viewBox="0 0 120 86" aria-hidden="true" focusable="false">${x.pv(id)}</svg><span><b>${nm}${i ? '' : (" <em>" + tr("الافتراضي") + "</em>")}</b><small>${ds}</small></span></button>`).join('')}</div>`;
}
function shapesSection() {
  return `<div class="section"><h3>${tr("أشكال الصفحات")}</h3><p class="note" style="margin-bottom:10px">${tr("اختر لكل صفحة الشكل الذي يناسبك.")}</p><div class="shb-l">${['hv', 'gv', 'cv', 'tv'].map(s => { const x = SHAPES[s], c = x.list.find(y => y[0] === shCur(s)); return `<button type="button" class="shb" data-act="sheet" data-v="shape" data-s="${s}" data-fk="shb-${s}" aria-haspopup="dialog"><svg viewBox="0 0 120 86" aria-hidden="true" focusable="false">${x.pv(c[0])}</svg><span><b>${x.name}</b><small>${tr("الحالي: ")}${c[1]}</small></span><em>${tr("غيّر")}</em></button>`; }).join('')}</div></div>`;
}
function setShape(s, v) {
  if (!S.profile || !SHAPES[s] || !SHAPES[s].list.some(x => x[0] === v)) return;
  if (s === 'tv') setTv(v); else { S.profile[s] = v; persist(['profile']); }
}
function starPath(x, y, r) { return 'M' + Array.from({ length:10 }, (_, k) => { const q = k % 2 ? r * .46 : r, a = k * Math.PI / 5; return r2(x + q * Math.sin(a)) + ' ' + r2(y - q * Math.cos(a)); }).join('L') + 'z'; }
function moonSvg(x, y, r, p) {
  if (p >= .995) return pvC(x, y, r, '#FFEDBE');
  const rx = r2(r * Math.abs(1 - 2 * p));
  return pvC(x, y, r, '#3A4270') + (p > .005 ? `<path d="M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}A${rx} ${r} 0 0 ${p < .5 ? 0 : 1} ${x} ${y - r}z" fill="#FFEDBE"/>` : '');
}

/* ----- habits ----- */
function hvTap(h, k, cls, inner, st) {
  const v = getVal(k, h.id), T = targetOf(h), isC = h.kind === 'count', done = v >= T;
  const label = isC ? `${tr("إضافة واحد إلى ")}${h.name}${tr("، المسجّل ")}${v}${tr(" من ")}${T}` : `${tr("إنجاز ")}${h.name}`;
  return `<button type="button" class="${cls} c-${h.color}${done ? ' is-done' : ''}" data-act="tap" data-id="${h.id}" data-fk="tap-${h.id}" aria-label="${esc(label)}"${isC ? '' : ` aria-pressed="${done}"`}${st ? ` style="${st}"` : ''}>${inner}</button>`;
}
const hvName = (h, cls) => `<button type="button" class="hv-n ${cls || ''}" data-act="hv-open" data-id="${h.id}" data-fk="hvn-${h.id}" aria-haspopup="dialog"><span aria-hidden="true">${esc(h.icon)}</span> <span>${esc(h.name)}</span></button>`;
const hvFire = h => { const n = streakOf(h); return n ? `<span class="streak">${SV.flame}${n}</span>` : ("<span>" + tr("ابدأ اليوم") + "</span>"); };
const hvCnt = (h, k) => h.kind === 'count' ? `${getVal(k, h.id)} / ${targetOf(h)}${h.unit ? ' ' + esc(h.unit) : ''}` : '';
const hvRisk = (h, k) => k === todayKey() && missedOnce(h) ? ("<p class=\"risk-t\">" + tr("فاتتك المرة الماضية، لا تفوّتها مرتين") + "</p>") : '';
function hvChk(h, k) {
  const f = fracOf(h, k), v = getVal(k, h.id), isC = h.kind === 'count';
  return hvTap(h, k, 'hv-chk', `<span>${f >= 1 ? '✓' : isC ? v : ''}</span>`, `--f:${Math.round(f * 100)}%`);
}
function plantSvg(s, c, done) {
  const n = Math.min(s, 21), h = 12 + n * 2.4, y = r2(96 - h);
  let l = '';
  for (let i = 0; i < Math.floor(1 + n / 3); i++) { const yy = r2(94 - (i + 1) * h / (2 + n / 3)), q = i % 2 ? 1 : -1; l += `<path d="M50 ${yy}q${q * 9} -12 ${q * 20} -7q${-q * 4} 12 ${-q * 20} 7" fill="#5C7330"/>`; }
  const f = s >= 7 ? pvN(6, a => `<ellipse cx="50" cy="${r2(y - 7)}" rx="5" ry="8" fill="${c}" transform="rotate(${a * 60} 50 ${y})"/>`) + pvC(50, y, 4, '#F2C14E') : '';
  const top = r2(Math.max(0, y - 20));
  return `<svg viewBox="0 ${top} 100 ${r2(126 - top)}" aria-hidden="true" focusable="false"><path d="M50 96V${y}" stroke="#5C7330" stroke-width="3"/>${l}${f}<path d="M32 95h36l-5 26H37z" fill="#C1571F"/><path d="M29 92h42v8H29z" fill="#D96B32"/>${done ? '<text x="50" y="116" text-anchor="middle" font-size="14" fill="#fff">✓</text>' : ''}</svg>`;
}
/* a habit asked for a number of times a week: the ring is the week, and the squares show which days */
function hvWeek(h, k) {
  const w = wkInfo(h, k), n = w.done.length, left = w.need - n, t = todayKey(), must = k === t && left > 0 && !isDone(h, k) && wkDue(h, k), st = streakOf(h);
  const txt = left <= 0 ? w.need ? tr("اكتمل الأسبوع 🎉") : tr("أسبوع راحة") : must ? tr("سوّها اليوم عشان يكمل أسبوعك") : left === 1 ? tr("باقي مرة وحدة") : left === 2 ? tr("باقي مرتين") : `${tr("باقي ")}${left}${tr(" مرات")}`;
  const L = 251.3, f = w.need ? Math.min(1, n / w.need) : 1;
  const days = w.D.map(d => `<li class="${isDone(h, d) ? 'on' : d < h.start ? 'off' : restOf(d) ? 'rest' : ''}${d === k ? ' is-k' : ''}"><span>${DAY_SHORT[dowOf(d)]}</span><i>${isDone(h, d) ? '✓' : ''}</i></li>`).join('');
  return `<li data-di="${h.id}" class="hv-wk c-${h.color}"><div class="wk-h"><div class="wk-r" role="img" aria-label="${n}${tr(" من ")}${w.need}"><svg viewBox="0 0 96 96" aria-hidden="true" focusable="false"><circle cx="48" cy="48" r="40" class="rg-b"/>${f ? `<circle cx="48" cy="48" r="40" class="rg-f" stroke-dasharray="${r2(L * f)} ${L}" transform="rotate(-90 48 48)"/>` : ''}</svg><b aria-hidden="true" dir="ltr">${n}/${w.need}</b></div><div class="wk-n">${hvName(h)}<small class="${must ? 'risk-t' : ''}">${txt}</small>${st || h.kind === 'count' ? `<small>${hvCnt(h, k)}${st && h.kind === 'count' ? ' · ' : ''}${st ? `<span class="streak">${SV.flame}${weeksAr(st)}</span>` : ''}</small>` : ''}</div>${hvChk(h, k)}</div><ul class="wk-d" aria-hidden="true">${days}</ul></li>`;
}
const HV = {
  sadu: (h, k) => {
    const cells = Array.from({ length:19 }, (_, i) => { const d = addDays(k, i - 19); return `<i class="${!isSched(h, d) ? 'off' : isDone(h, d) ? 'on' : fracOf(h, d) > 0 ? 'mid' : ''}"></i>`; }).join('');
    const f = fracOf(h, k);
    return `<li data-di="${h.id}" class="hv-sadu c-${h.color}"><div class="hv-tt">${hvName(h)}<small>${hvCnt(h, k) ? hvCnt(h, k) + ' · ' : ''}${hvFire(h)}</small></div><div class="sd"><div class="sd-c" aria-hidden="true">${cells}</div>${hvTap(h, k, 'sd-t', `<b>${f >= 1 ? '✓' : h.kind === 'count' ? getVal(k, h.id) : ''}</b>`, `--f:${Math.round(f * 100)}%`)}</div>${hvRisk(h, k)}</li>`;
  },
  rings: (h, k) => {
    const f = fracOf(h, k), L = 251.3;
    const dots = Array.from({ length:7 }, (_, i) => { const d = addDays(k, i - 6); return `<i class="${isSched(h, d) ? isDone(h, d) ? 'on' : '' : 'off'}"></i>`; }).join('');
    return `<li data-di="${h.id}" class="hv-ring c-${h.color}${f >= 1 ? ' is-done' : ''}">${hvTap(h, k, 'rg-t', `<svg viewBox="0 0 96 96" aria-hidden="true" focusable="false"><circle cx="48" cy="48" r="40" class="rg-b"/>${f > 0 ? `<circle cx="48" cy="48" r="40" class="rg-f" stroke-dasharray="${r2(L * f)} ${L}" transform="rotate(-90 48 48)"/>` : ''}</svg><span aria-hidden="true">${esc(h.icon)}</span>`)}<button type="button" class="hv-n" data-act="hv-open" data-id="${h.id}" data-fk="hvn-${h.id}" aria-haspopup="dialog"><span>${esc(h.name)}</span></button><small>${f >= 1 ? tr("✓ تم") : hvCnt(h, k) || tr("اضغط الحلقة")}</small><div class="hv-dots" aria-hidden="true">${dots}</div><small>${hvFire(h)}</small>${hvRisk(h, k)}</li>`;
  },
  garden: (h, k) => {
    const d = isDone(h, k), s = streakOf(h);
    return `<li data-di="${h.id}" class="hv-pl">${hvTap(h, k, 'pl-t', plantSvg(s, `var(--th-${h.color})`, d))}${hvName(h)}<small>${d ? tr("✓ سُقيت") : hvCnt(h, k) ? '💧 ' + hvCnt(h, k) : tr("💧 تنتظر السقي")}</small></li>`;
  },
  beads: (h, k) => {
    const s = streakOf(h), n = s ? (s % 33 || 33) : 0;
    const b = pvN(33, i => { const t = i / 32, x = IS_EN ? 8 + 324 * t : 332 - 324 * t; return `<circle cx="${r2(x)}" cy="${r2(12 + 68 * t * (1 - t))}" r="4.7" class="${i < n ? 'on' : ''}"/>`; });
    return `<li data-di="${h.id}" class="hv-bd c-${h.color}"><div class="hv-tt"><div>${hvName(h)}<small>${hvCnt(h, k) ? hvCnt(h, k) + ' · ' : ''}<b>${n}</b>${tr(" من 33")}${s > 33 ? ` · ${daysAr(s)}` : ''}</small></div>${hvChk(h, k)}</div><svg viewBox="0 0 340 40" aria-hidden="true" focusable="false"><path d="M8 12Q170 46 332 12" class="bd-l"/>${b}</svg>${hvRisk(h, k)}</li>`;
  },
  stamps: (h, k) => {
    const s = streakOf(h), n = s ? (s % 10 || 10) : 0;
    const b = Array.from({ length:10 }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="--r:${(hashN(h.id + i) % 28) - 14}deg">${i < n ? (i === 9 ? '🎁' : esc(h.icon)) : i === 9 ? '🎁' : i + 1}</i>`).join('');
    return `<li data-di="${h.id}" class="hv-sm c-${h.color}"><div class="hv-tt"><div>${hvName(h)}<small>${hvCnt(h, k) ? hvCnt(h, k) + ' · ' : ''}${n === 10 ? tr("اكتملت البطاقة، كافئ نفسك 🎉") : `${n}${tr(" من 10")}`}</small></div>${hvChk(h, k)}</div><div class="sm-r" aria-hidden="true">${b}</div>${hvRisk(h, k)}</li>`;
  }
};
const HV_ALL = {
  hive: (l, k) => {
    const cells = l.map(h => { const f = fracOf(h, k); return hvTap(h, k, 'hx' + (f > 0 && f < 1 ? ' is-mid' : ''), `<span class="hx-e" aria-hidden="true">${esc(h.icon)}</span><b>${esc(h.name)}</b>${h.kind === 'count' ? `<small>${hvCnt(h, k)}</small>` : ''}`, `--f:${Math.round(f * 100)}%`); });
    cells.push(("<button type=\"button\" class=\"hx hx-add\" data-act=\"add-habit\" data-fk=\"hx-add\" aria-label=\"" + tr("إضافة عادة") + "\"><span class=\"hx-e\" aria-hidden=\"true\">+</span></button>"));
    let o = '', i = 0, r = 0;
    while (i < cells.length) { const n = r % 2 ? 2 : 3; o += `<div class="hx-r">${cells.slice(i, i + n).join('')}</div>`; i += n; r++; }
    return `<div class="hive">${o}</div>`;
  },
  arcs: (l, k) => {
    const st = Math.min(17, 108 / l.length), a0 = monthOf(k) + '-01', R = l.map(h => rangeRate([h], a0, k, false) || 0);
    const o = l.map((h, i) => { const r = r2(148 - i * st), L = 2 * Math.PI * r * .75, w = r2(st * .7), a = `cx="165" cy="165" r="${r}" fill="none" stroke-width="${w}" stroke-linecap="round" transform="rotate(-90 165 165)"`; return `<g class="c-${h.color}"><circle ${a} stroke="var(--th)" stroke-opacity=".15" stroke-dasharray="${r2(L)} 9999"/>${R[i] > 0 ? `<circle ${a} stroke="var(--th)" stroke-dasharray="${r2(L * R[i])} 9999"/>` : ''}</g>`; }).join('');
    const all = rangeRate(l, a0, k, false) || 0;
    return `<div class="arcs"><div class="arcs-b"><svg viewBox="0 0 330 330" role="img" aria-label="${tr("التزامك هذا الشهر ")}${pct(all)}">${o}<text x="165" y="173" text-anchor="middle">${pct(all)}</text></svg><p class="note">${tr("التزامك هذا الشهر")}</p></div><ul class="arcs-l">${l.map((h, i) => `<li class="c-${h.color}">${hvChk(h, k)}<div>${hvName(h)}<small>${pct(R[i])}${hvCnt(h, k) ? ' · ' + hvCnt(h, k) : ''}</small></div></li>`).join('')}</ul></div>`;
  },
  stars: (l, k) => {
    const n = l.length, H = Math.max(330, n * 78 + 40), X = [78, 46, 20, 52, 80, 48, 22, 50], P = l.map((h, i) => [X[i % 8], (i * 78 + 46) / H * 100]);
    const sky = pvN(60, i => pvC(hashN('sx' + i * 31) % 100, r2((hashN('sy' + i * 57) % 1000) / 1000 * H), [.25, .35, .5][i % 3], '#fff', 'opacity=".6"'));
    return `<div class="sky" style="height:${H}px"><svg class="sky-l" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${P.map(p => p[0] + ' ' + r2(p[1])).join('L')}" vector-effect="non-scaling-stroke"/></svg><svg class="sky-d" viewBox="0 0 100 ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky}</svg>${l.map((h, i) => hvTap(h, k, 'sk-s', `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="${starPath(24, 25, 20)}"/></svg><b>${esc(h.icon)} ${esc(h.name)}</b>${h.kind === 'count' ? `<small>${hvCnt(h, k)}</small>` : ''}`, `left:${P[i][0]}%;top:${r2(P[i][1])}%`)).join('')}</div>`;
  }
};
const HV_HINT = { sadu:tr("المعيّن الأخير هو اليوم، اضغطه لتنسج عقدته. واضغط الاسم للتفاصيل."), rings:tr("الحلقة لليوم، والنقاط لآخر 7 أيام."), garden:tr("إنجازك يسقيها، وتزهر بعد 7 أيام متصلة."), hive:tr("اضغط الخلية لتمتلئ بلونها."), arcs:tr("قوس لكل عادة، يمتد مع التزامك هذا الشهر."), beads:tr("كل يوم متصل خرزة، حتى تكتمل المسبحة."), stars:tr("كل عادة نجمة، تنجزها فتضيء سماءك."), stamps:tr("كل يوم متصل ختم، والعاشر مكافأة.") };
function habitsBody(all, k) {
  const wk = all.flatMap(g => g.items.filter(isWk)), groups = all.map(g => ({ ...g, items:g.items.filter(h => !isWk(h)) })).filter(g => g.items.length);
  const week = wk.length ? `<div class="groups">${groups.length ? `<h2 class="ghead">${tr("هدف أسبوعي")}</h2>` : ''}<ul class="hv hv--wk">${wk.map(h => hvWeek(h, k)).join('')}</ul></div>` : '';
  return (groups.length ? habitsList(groups, k) : '') + week;
}
function habitsList(groups, k) {
  const v = shCur('hv'), heads = groups.length > 1;
  if (v === 'list') return `<div class="groups">${groups.map(g => `${heads ? `<h2 class="ghead">${g.nm}</h2>` : ''}<ul class="hlist">${g.items.map(x => habitRow(x, k)).join('')}</ul>`).join('')}</div>`;
  const hold = groups.some(g => g.items.length > 1) ? tr("اضغط مطولاً على العادة ثم اسحبها لترتيبها.") : '', hint = `<p class="note hv-hint">${HV_HINT[v]}${HV_ALL[v] ? '' : ' ' + hold}</p>`;
  if (HV_ALL[v]) return `<div class="groups">${HV_ALL[v](groups.flatMap(g => g.items), k)}${hint}</div>`;
  return `<div class="groups">${groups.map(g => `${heads ? `<h2 class="ghead">${g.nm}</h2>` : ''}<ul class="hv hv--${v}">${g.items.map(x => HV[v](x, k)).join('')}</ul>`).join('')}${hint}</div>`;
}
function sheetHabit() {
  const h = active().find(x => x.id === SH.id);
  if (!h) return null;
  const k = S.ui.day, t = todayKey(), a = addDays(t, -29), r = rangeRate([h], a, t, false);
  return [`${esc(h.icon)} ${esc(h.name)}`, `<p class="note">${esc(fmtK(F_DAY, k))}</p>${isWk(h) ? `<ul class="hv">${hvWeek(h, k)}</ul>` : `<ul class="hlist">${habitRow(h, k)}</ul>`}<div class="sums c-${h.color}" style="margin-top:14px"><div class="sum"><b>${streakTxt(h, streakOf(h))}</b><span>${tr("السلسلة الحالية")}</span></div><div class="sum"><b>${streakTxt(h, bestStreakOf(h))}</b><span>${tr("أطول سلسلة")}</span></div><div class="sum"><b>${r == null ? '—' : pct(r)}</b><span>${tr("آخر 30 يوماً")}</span></div></div>`, `${streakOf(h) ? shareBtn('habit', `data-id="${h.id}"`) : ''}<button type="button" class="btn btn-ghost" data-act="hv-edit" data-id="${h.id}">${tr("تعديل")}</button>`];
}

/* ----- goals ----- */
const dayWord = n => n < 3 ? tr("يوم باقٍ") : n % 100 >= 3 && n % 100 <= 10 ? tr("أيام باقية") : tr("يوماً باقياً");
const gvCls = g => `c-${g.color}`;
function gvInfo(g) {
  const pr = goalProg(g), pc = goalPace(g, pr), u = goalUnit(g);
  return { g, pr, pc, p:Math.round(pr.p * 100), txt: pr.tot ? `${fmtNum(pr.cur)}${tr(" من ")}${fmtNum(pr.tot)}${u ? ' ' + esc(u) : ''}` : g.type === 'steps' ? tr("أضف خطوات للهدف") : g.type === 'tasks' ? tr("أضف مهام للهدف") : '', left: pc ? daysLeftText(pc.left) : tr("بلا موعد"), badge: pc && pc.left >= 0 && pr.tot ? `<span class="g-badge ${pc.ok ? 'is-ok' : 'is-late'}">${pc.ok ? tr("ماشي صح") : tr("متأخر")}</span>` : '' };
}
const gvBtn = (g, cls, inner, st) => `<button type="button" class="${cls} ${gvCls(g)}" data-act="g-open" data-id="${g.id}" data-fk="go-${g.id}" aria-haspopup="dialog"${st ? ` style="${st}"` : ''}>${inner}</button>`;
const gvNm = g => `<b class="gv-n"><span aria-hidden="true">${esc(g.icon)}</span> ${esc(g.name)}</b>`;
function jarSvg(id, p) {
  const y = r2(122 - p * .98), J = 'M22 22h76q10 6 10 18v72q0 16-16 16H28q-16 0-16-16V40q0-12 10-18z';
  return `<svg viewBox="0 0 120 134" aria-hidden="true" focusable="false"><defs><clipPath id="jr-${id}"><path d="${J}"/></clipPath></defs><g clip-path="url(#jr-${id})"><rect width="120" height="134" fill="var(--surface)"/>${p > 0 ? `<path class="jar-w" data-y="${y}" d="M0 ${y}q30 -9 60 0t60 0V260H0z" fill="var(--th)"/>` : ''}</g><path d="${J}" fill="none" stroke="var(--warp)" stroke-width="3"/><rect x="20" y="8" width="80" height="14" rx="5" fill="#8A6B4F"/><text x="60" y="${p > 45 ? 114 : 58}" text-anchor="middle" class="${p > 45 ? 'on' : ''}">${p}${tr("٪")}</text></svg>`;
}
function goalHist(g) {
  const pr = goalProg(g), t = todayKey();
  let pts = [];
  if (g.type === 'habit') {
    const h = S.habits.find(x => x.id === g.hid);
    if (h) { const n = Math.max(1, daysBetween(g.start, t)), st = Math.max(1, Math.ceil(n / 40)); let c = 0; for (let i = 0; i <= n && i < 1500; i++) { const k = addDays(g.start, i); if (isDone(h, k)) c++; if (i % st === 0) pts.push([k, Math.min(1, c / Math.max(1, pr.tot))]); } }
  } else if (g.type === 'tasks') {
    const ds = goalTasks(g.id).filter(x => x.d && x.k && x.k >= g.start && x.k <= t).map(x => x.k).sort();
    ds.forEach((k, i) => pts.push([k, (i + 1) / Math.max(1, pr.tot)]));
  } else pts = (g.hist || []).filter(x => x[0] >= g.start && x[0] < t).map(x => [x[0], x[1] / 100]);
  if (!pts.length || pts[0][0] > g.start) pts.unshift([g.start, 0]);
  pts = pts.filter(x => x[0] < t || x[0] === g.start);
  pts.push([t, pr.p]);
  return pts;
}
const GV = {
  ticket: l => `<div class="gv-g">${l.map(g => { const x = gvInfo(g); return gvBtn(g, 'gtk', `<span class="gtk-s">${jarSvg(g.id, x.p)}</span><span class="gtk-b">${gvNm(g)}<small>${x.txt}</small><span class="gtk-f">${x.pc && x.pc.left > 0 ? `<span class="gtk-d"><b>${x.pc.left}</b><small>${dayWord(x.pc.left)}</small></span>` : `<small class="gtk-d">${x.left}</small>`}${x.badge}</span></span>`); }).join('')}</div>`,
  mount: l => {
    const g = l[0], x = gvInfo(g), P = [[318, 240], [262, 214], [292, 180], [214, 170], [240, 138], [172, 118], [160, 52]], q = x.pr.p * 6, a = Math.min(5, Math.floor(q)), f = q - a;
    const c = [P[a][0] + (P[a + 1][0] - P[a][0]) * f, P[a][1] + (P[a + 1][1] - P[a][1]) * f].map(r2), D = p => 'M' + p.map(z => z.join(' ')).join('L');
    const big = gvBtn(g, 'gmt', `<svg viewBox="0 0 358 262" aria-hidden="true" focusable="false"><defs><linearGradient id="gmt-s" x2="0" y2="1"><stop stop-color="#F8DDB5"/><stop offset="1" stop-color="#F3B98F"/></linearGradient></defs><rect width="358" height="262" fill="url(#gmt-s)"/><circle cx="70" cy="58" r="24" fill="#FFF3D6"/><path d="M0 262V170L70 110 140 180 220 92 290 165 358 120V262z" fill="#C98A7A" opacity=".45"/><path d="M0 262 40 215 160 52 230 140 262 118 358 262z" fill="#7A3A3E"/><path d="M160 52 128 96 148 88 162 102 176 90 192 94z" fill="#fff"/><path d="${D(P)}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-dasharray="4 7"/><path d="${D([...P.slice(0, a + 1), c])}" fill="none" stroke="#FFD66B" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>${P.slice(0, 6).map((z, i) => pvC(z[0], z[1], 5.5, i <= q ? '#FFD66B' : '#7A3A3E', 'stroke="#fff" stroke-width="2"')).join('')}<text x="162" y="50" font-size="24" text-anchor="middle">🚩</text>${pvC(c[0], c[1], 17, '#fff')}<text x="${c[0]}" y="${r2(c[1] + 7)}" font-size="19" text-anchor="middle">${esc(g.icon)}</text></svg><span class="gmt-b"><span class="hv-tt">${gvNm(g)}<strong>${x.p}${tr("٪")}</strong></span><small>${x.txt} · ${x.left}</small></span>`);
    return `<div class="gmt-w">${big}${l.length > 1 ? `<div class="gmt-l">${l.slice(1).map(y => { const z = gvInfo(y); return gvBtn(y, 'gms', `<svg viewBox="0 0 100 74" aria-hidden="true" focusable="false"><path d="M2 70 50 12 98 70z" fill="var(--th)" opacity=".18"/><clipPath id="gm-${y.id}"><rect y="${r2(70 - 58 * z.pr.p)}" width="100" height="80"/></clipPath><path d="M2 70 50 12 98 70z" fill="var(--th)" clip-path="url(#gm-${y.id})"/><text x="51" y="14" font-size="13" text-anchor="middle">🚩</text></svg>${gvNm(y)}<small>${z.p}${tr("٪")}</small>`); }).join('')}</div>` : ''}</div>`;
  },
  rings: l => `<div class="gv-r">${l.map(g => { const x = gvInfo(g), L = 289; return gvBtn(g, 'grg', `<span class="grg-r"><svg viewBox="0 0 112 112" aria-hidden="true" focusable="false"><circle cx="56" cy="56" r="46" class="rg-b"/>${x.p ? `<circle cx="56" cy="56" r="46" class="rg-f" stroke-dasharray="${r2(L * x.pr.p)} ${L}" transform="rotate(-90 56 56)"/>` : ''}</svg><span aria-hidden="true">${esc(g.icon)}</span></span><strong>${x.p}${tr("٪")}</strong><b class="gv-n">${esc(g.name)}</b><small>${x.left}</small>${x.badge}`); }).join('')}</div>`,
  curve: l => `<div class="gv-g">${l.map(g => {
    const x = gvInfo(g), H = goalHist(g), t = todayKey(), end = g.due && g.due > g.start ? (g.due > t ? g.due : t) : t, n = Math.max(1, daysBetween(g.start, end));
    const X = k => { const v = 12 + 326 * Math.min(1, Math.max(0, daysBetween(g.start, k) / n)); return r2(IS_EN ? v : 350 - v); }, Y = p => r2(98 - p * 80), d = 'M' + H.map(z => X(z[0]) + ' ' + Y(z[1])).join('L'), e = H[H.length - 1];
    return gvBtn(g, 'gcv', `<span class="hv-tt">${gvNm(g)}<strong>${x.p}${tr("٪")}</strong></span><svg viewBox="0 0 350 106" aria-hidden="true" focusable="false">${g.due ? `<path d="M${X(g.start)} 98L${X(g.due)} 18" class="gcv-p"/><text x="${X(g.due)}" y="15" font-size="13" text-anchor="middle">🎯</text>` : ''}<path d="M12 98H338" class="gcv-a"/><path d="${d}L${X(e[0])} 98L${X(g.start)} 98z" fill="var(--th)" opacity=".13"/><path d="${d}" class="gcv-l"/>${pvC(X(e[0]), Y(e[1]), 5.5, 'var(--th)')}</svg><span class="hv-tt"><small>${x.txt} · ${x.left}</small>${x.badge}</span>`);
  }).join('')}</div><p class="note hv-hint">${tr("الخط الملوّن تقدّمك، والمنقّط خطتك حتى الموعد. تُسجَّل نقطة لكل يوم تحدّث فيه الهدف.")}</p>`,
  city: l => { let o = ''; for (let i = 0; i < l.length; i += 4) { const a = l.slice(i, i + 4); o += `<svg viewBox="0 0 350 330" role="img" aria-label="${esc(a.map(g => g.name + ' ' + Math.round(goalProg(g).p * 100) + tr("٪")).join(tr("، ")))}"><rect width="350" height="330" fill="#DCE8EE"/><circle cx="${IS_EN ? 290 : 60}" cy="42" r="22" fill="#FFE29A"/><rect y="296" width="350" height="34" fill="#CFC5B8"/>${a.map((g, j) => {
      const x = IS_EN ? 12 + j * 85 : 272 - j * 85, p = goalProg(g).p, n = p >= 1 ? 10 : Math.floor(p * 10 + .05);
      return `<g class="c-${g.color}" data-act="g-open" data-id="${g.id}">` + pvN(10, f => { const y = 272 - f * 23, on = f < n; return `<rect x="${x}" y="${y}" width="66" height="22" fill="${on ? 'var(--th)' : '#ffffff55'}" stroke="var(--th)" stroke-opacity="${on ? 1 : .45}"${on ? '' : ' stroke-dasharray="3 3"'}/>` + (on ? pvN(3, w => pvR(x + 9 + w * 18, y + 6, 11, 10, (w + f + j) % 3 ? '#FFE29A' : '#ffffff99', 1.5)) : ''); }) + `<text x="${x + 33}" y="${290 - n * 23}" font-size="19" text-anchor="middle">${n >= 10 ? '🎉' : '🏗️'}</text><text x="${x + 33}" y="318" font-size="16" text-anchor="middle">${esc(g.icon)}</text></g>`; }).join('')}</svg>`; }
    return `<div class="gct">${o}</div><div class="gct-l">${l.map(g => { const x = gvInfo(g); return gvBtn(g, 'gcl', `${gvNm(g)}<span class="hv-tt"><small>${x.left}</small><strong>${x.p}${tr("٪")}</strong></span>`); }).join('')}</div><p class="note hv-hint">${tr("كل 10٪ تبني دوراً، حتى يكتمل البرج.")}</p>`; },
  moon: l => `<div class="gmo">${l.map(g => { const x = gvInfo(g); return gvBtn(g, 'gmn', `<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${pvC(50, 50, 47, '#FFF3D0', 'opacity=".07"')}${moonSvg(50, 50, 38, x.pr.p)}</svg>${gvNm(g)}<small>${x.p}${tr("٪ · ")}${x.left}</small>`); }).join('')}</div>`
};
const goalsBody = l => shCur('gv') === 'cards' ? `<div class="ggrid">${l.map(goalCard).join('')}</div>` : `<div class="gv">${GV[shCur('gv')](l)}</div>`;
function sheetGoal() { const g = goalList().find(x => x.id === SH.id); return g ? [tr("تفاصيل الهدف"), `<div class="gv-sh">${goalCard(g)}</div>`, g.doneAt ? shareBtn('goal', `data-id="${g.id}"`) : ''] : null; }

/* ----- calendar ----- */
const WHEEL = ['#6C8EBF', '#5F8FB8', '#5E9A7E', '#6E9B45', '#9A9430', '#B98A22', '#CC7A2E', '#C9622F', '#B5533F', '#9C4C38', '#74608A', '#A8292B'];
const EV_ICO = [[/اسنان|dent/, '🦷'], [/محاضر|درس|دروس|جامع|مدرس|اختبار|class|lectur|exam|school/, '📘'], [/نادي|تمرين|رياض|gym|workout|train/, '💪'], [/عشاء|غداء|فطور|مطعم|قهوه|dinner|lunch|breakfast|coffee/, '🍽️'], [/سفر|رحله|طيار|مطار|flight|travel|trip/, '✈️'], [/اجتماع|دوام|عمل|مقابله|meeting|work|interview/, '💼'], [/ميلاد|حفل|زواج|عرس|birthday|party|wedding/, '🎂'], [/عائل|اهل|والد|family/, '👨‍👩‍👧'], [/طبيب|مستشف|دكتور|عياد|doctor|hospital|clinic/, '🏥'], [/اتصال|مكالم|call/, '📞'], [/قراء|كتاب|read|book/, '📖'], [/تسوق|سوق|شراء|shop|buy/, '🛒'], [/سيار|صيان|car\b/, '🚗'], [/صلاه|مسجد|pray|mosque/, '🕌']];
/* one spelling for letters that are often typed in different ways */
const arNorm = s => String(s || '').toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, '\u0627').replace(/ة/g, '\u0647').replace(/ى/g, '\u064A').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
const evIco = t => { const n = arNorm(t), x = EV_ICO.find(y => y[0].test(n)); return x ? x[1] : '📌'; };
const evA = o => `data-act="ev-edit" data-id="${o.ev.id}" data-occ="${o.occ}" aria-label="${esc(o.ev.title + tr("، ") + evWhen(o.ev))}"`;
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const dueOn = k => goalList().filter(g => g.due === k && !g.doneAt);
const dueChip = g => `<button type="button" class="chip ev-all c-${g.color}" data-act="g-open" data-id="${g.id}" aria-haspopup="dialog">🎯 ${esc(g.name)}</button>`;
function dayList(k, empty) {
  const ev = eventsOn(k), ts = tasksOf(k), gs = dueOn(k);
  if (!ev.length && !ts.length && !gs.length) return `<p class="note cv-e">${empty || tr("لا مواعيد في هذا اليوم.")}</p>`;
  return `<ul class="cv-l">${gs.map(g => `<li><button type="button" class="c-${g.color}" data-act="g-open" data-id="${g.id}"><span>🎯</span><i></i><b>${esc(g.name)}</b><small>${tr("موعد الهدف")}</small></button></li>`).join('')}${ev.map(o => `<li><button type="button" class="c-${o.ev.color}" ${evA(o)}><span>${o.ev.allDay ? tr("اليوم كله") : esc(fmtTime(o.ev.start))}</span><i></i><b>${esc(o.ev.title)}</b>${o.ev.place ? `<small>${esc(o.ev.place)}</small>` : ''}</button></li>`).join('')}</ul>${ts.length ? `<ul class="tlist">${ts.map(x => tqRow({ ...x, k })).join('')}</ul>` : ''}`;
}
const evNewBtn = k => `<button type="button" class="btn btn-primary" data-act="ev-new" data-k="${k}">${SV.plus}${tr("موعد جديد")}</button>`;
function sheetDay() { const k = SH.k, hj = S.profile.hijri && F_HIJRI ? fmtK(F_HIJRI, k) : ''; return [esc(fmtK(F_DAY, k)), `${hj ? `<p class="note">${esc(hj)}</p>` : ''}${prayStrip(k)}${dayList(k)}`, evNewBtn(k)]; }
function sheetMon() {
  const mk = SH.mk, days = Array.from({ length:daysIn(mk) }, (_, i) => mk + '-' + pad(i + 1)).filter(k => eventsOn(k).length || dueOn(k).length);
  return [esc(fmtMonth(mk)), days.length ? days.map(k => `<h3 class="cv-dh">${esc(fmtK(F_DAY, k))}</h3>${dayList(k)}`).join('') : ("<p class=\"note cv-e\">" + tr("لا مواعيد في هذا الشهر.") + "</p>"), evNewBtn(monthOf(todayKey()) === mk ? todayKey() : mk + '-01')];
}
function freeSlots(k) {
  const out = [], t = todayKey();
  if (k < t) return out;
  let at = k === t ? Math.max(480, Math.ceil(nowMin() / 30) * 30) : 480;
  layoutDay(k).forEach(x => { if (x.s - at >= 60 && at < 1320) out.push([at, Math.min(x.s, 1320)]); at = Math.max(at, x.e); });
  if (1320 - at >= 60) out.push([at, 1320]);
  return out.filter(x => x[1] - x[0] >= 60);
}
/* Umm al-Qura dates inside a year: the start of Ramadan and both Eids */
const HJ = {};
function hijriDays(y) {
  if (HJ[y] || !F_HMON || !F_HIJRI_D) return HJ[y] || [];
  const o = [], num = (f, k) => +String(fmtK(f, k)).replace(/\D/g, '');
  for (let k = y + '-01-01'; k <= y + '-12-31'; k = addDays(k, 1)) {
    const m = num(F_HMON, k);
    if (m !== 9 && m !== 10 && m !== 12) continue;
    const d = num(F_HIJRI_D, k);
    if (m === 9 && d === 1) o.push([k, '🌙', tr("رمضان"), 1]); else if (m === 10 && d === 1) o.push([k, '🎉', tr("عيد الفطر"), 1]); else if (m === 12 && d === 10) o.push([k, '🕋', tr("عيد الأضحى"), 1]);
  }
  return HJ[y] = o;
}
function occasions(y) {
  const o = hijriDays(y).concat([[y + '-02-22', '🇸🇦', tr("يوم التأسيس")], [y + '-09-23', '🇸🇦', tr("اليوم الوطني")]]);
  goalList().forEach(g => { if (!g.doneAt && g.due.slice(0, 4) === String(y)) o.push([g.due, '🎯', g.name]); });
  evList().forEach(e => { const k = e.rep === 'yearly' ? y + e.date.slice(4) : e.date; if (e.allDay && (e.rep === 'yearly' || e.rep === 'none') && k.slice(0, 4) === String(y) && k >= e.date && KEY_RE.test(k)) o.push([k, evIco(e.title), e.title]); });
  return o.sort((a, b) => a[0] < b[0] ? -1 : 1);
}
const IN_ = IS_EN ? 'in ' : tr("بعد ");
const inDays = n => n === 2 ? tr("بعد يومين") : n === 0 ? tr("اليوم") : n === 1 ? tr("بكرة") : `${IN_}${daysAr(n)}`;
function untilTxt(k, s) {
  const d = daysBetween(todayKey(), k), m = d * 1440 + s - nowMin();
  if (d > 1 || m >= 1440) return `${d === 1 ? tr("بكرة") : esc(fmtK(F_DAY, k))} · ${fmtTime(hm(s))}`;
  if (m < 60) return `${IN_}${m}${tr(" دقيقة")}`;
  const h = Math.floor(m / 60), r = m % 60;
  if (h < 3) return `${h === 1 ? tr("بعد ساعة") : tr("بعد ساعتين")}${r ? `${tr(" و")}${r}${tr(" د")}` : ''}`;
  return `${IN_}${h}${h < 11 ? tr(" ساعات") : tr(" ساعة")}${r ? `${tr(" و")}${r}${tr(" د")}` : ''}`;
}
const CV_STEP = { bento:'m', wall:'m', air:'d', wood:'d', year:'y', wheel:'y', pulse:'m', news:'d', sun:'d', shelf:'w', train:'w' };
function cvNav(v, dir) { const c = calState(), s = CV_STEP[v]; c.k = s === 'd' ? addDays(c.k, dir) : s === 'w' ? addDays(c.k, 7 * dir) : addMonths(monthOf(c.k), dir * (s === 'y' ? 12 : 1)) + '-01'; if (s !== 'd' && s !== 'w' && monthOf(c.k) === monthOf(todayKey())) c.k = todayKey(); }
function viewCalShape(v) {
  const c = calState(), t = todayKey(), s = CV_STEP[v];
  let title;
  if (s === 'd') title = fmtK(IS_EN ? F_DAY_S : F_DAY, c.k); else if (s === 'y') title = c.k.slice(0, 4); else if (s === 'm') title = fmtMonth(monthOf(c.k));
  else { const w = weekOf(c.k); title = monthOf(w[0]) === monthOf(w[6]) ? fmtMonth(monthOf(w[0])) : fmtK(F_MON, w[0]) + ' – ' + fmtMonth(monthOf(w[6])); }
  return `<section class="pane cvp cvp-${v}">
    <div class="cal-top"><button type="button" class="btn btn-ghost btn-sm" data-act="cal-today" data-fk="cal-today">${tr("اليوم")}</button>
      <button type="button" class="ibtn" data-act="cal-nav" data-v="-1" data-fk="cal-prev" aria-label="${tr("السابق")}">${SV.prev}</button>
      <button type="button" class="ibtn" data-act="cal-nav" data-v="1" data-fk="cal-next" aria-label="${tr("التالي")}">${SV.next}</button>
      <h1 class="cal-title">${esc(title)}</h1></div>
    <div class="cv">${lazy('cal', () => CV[v](c, t), lzBox())}</div>
    ${calTools(c)}
  </section><button type="button" class="fab" data-act="ev-new" data-fk="ev-new">${SV.plus}${tr("موعد")}</button>`;
}
