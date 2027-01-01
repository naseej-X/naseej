'use strict';
/* ================= achievements ================= */
const BADGES = [
  ['first', tr("أول خيط"), tr("أنجزت أول عادة"), '🧵', 'done', 1],
  ['day1', tr("يوم مكتمل"), tr("أكملت كل عادات يوم واحد"), '✅', 'full', 1],
  ['st7', tr("أسبوع متصل"), tr("سلسلة 7 أيام في عادة"), '🔥', 'streak', 7],
  ['task10', tr("منجز المهام"), tr("أنجزت 10 مهام"), '📝', 'tasks', 10],
  ['goal1', tr("أول هدف"), tr("حققت أول هدف"), '🎯', 'goals', 1],
  ['mood7', tr("يوميات"), tr("سجّلت مزاجك في 7 أيام"), '📔', 'mood', 7],
  ['rest1', tr("راحة واعية"), tr("أخذت يوم راحة وحافظت على سلاسلك"), '🌴', 'rest', 1],
  ['day10', tr("عشرة أيام مكتملة"), tr("أكملت كل عادات 10 أيام"), '🌟', 'full', 10],
  ['st30', tr("شهر متصل"), tr("سلسلة 30 يوماً في عادة"), '⚡', 'streak', 30],
  ['done100', tr("مئة خيط"), tr("أنجزت 100 عادة"), '💯', 'done', 100],
  ['task100', tr("مئة مهمة"), tr("أنجزت 100 مهمة"), '🗂️', 'tasks', 100],
  ['goal5', tr("صانع الأهداف"), tr("حققت 5 أهداف"), '🏆', 'goals', 5],
  ['day50', tr("خمسون يوماً مكتملاً"), tr("أكملت كل عادات 50 يوماً"), '🏅', 'full', 50],
  ['st100', tr("مئة يوم متصلة"), tr("سلسلة 100 يوم في عادة"), '👑', 'streak', 100],
  ['done500', tr("نسّاج ماهر"), tr("أنجزت 500 عادة"), '🪡', 'done', 500]
];
function badgeStats() {
  const byId = Object.fromEntries(S.habits.map(h => [h.id, h])), t = todayKey();
  const st = { done:0, tasks:0, mood:0, rest:0, full:0, streak:0, goals:goalList().filter(g => g.doneAt).length };
  for (const m of Object.values(S.logs)) for (const [k, d] of Object.entries(m)) {
    if (k > t) continue;
    for (const [hid, v] of Object.entries(d)) {
      if (hid === '_t') { if (Array.isArray(v)) st.tasks += v.filter(x => x.d).length; continue; }
      if (hid === '_m') { st.mood++; continue; }
      if (hid === '_r') { st.rest++; continue; }
      if (hid.charAt(0) === '_') continue;
      const h = byId[hid]; if (h && +v >= targetOf(h)) st.done++;
    }
    const ds = dayStats(k);
    if (ds.n && ds.done === ds.n) st.full++;
  }
  S.habits.forEach(h => { const b = streakLen(h, bestStreakOf(h)); if (b > st.streak) st.streak = b; });
  return st;
}
const badgeKey = () => 'naseej.badges.' + (C.uid || 'local') + '.' + S.pid;
let badgesT = 0;
function checkBadgesSoon() { clearTimeout(badgesT); badgesT = setTimeout(checkBadges, 900); }
function checkBadges() {
  if (!S.profile) return;
  const st = badgeStats(), got = BADGES.filter(b => st[b[4]] >= b[5]).map(b => b[0]);
  let seen = null;
  try { seen = JSON.parse(localStorage.getItem(badgeKey()) || 'null'); } catch (e) { hush(e); }
  const fresh = Array.isArray(seen) ? got.filter(id => !seen.includes(id)) : [];
  try { localStorage.setItem(badgeKey(), JSON.stringify([...new Set([...(Array.isArray(seen) ? seen : []), ...got])])); } catch (e) { hush(e); }
  if (fresh.length) { const b = BADGES.find(x => x[0] === fresh[fresh.length - 1]); toast(tr("🏅 وسام جديد: ") + b[3] + ' ' + b[1]); }
}
function badgesSection() {
  const st = badgeStats(), n = BADGES.filter(b => st[b[4]] >= b[5]).length;
  return `<div class="section"><h3>${tr("الإنجازات ")}<span class="muted" style="font-weight:400">${n}${tr(" من ")}${BADGES.length}</span></h3>
    <div class="badges">${BADGES.map(([id, nm, ds, ic, k, tg]) => { const cur = Math.min(tg, st[k]), ok = cur >= tg; return `<div class="bdg${ok ? ' is-got' : ''}" title="${esc(ds)}"><span class="bdg-ic" aria-hidden="true"><svg viewBox="0 0 60 60" focusable="false"><polygon points="30,2 58,30 30,58 2,30" class="bdg-o"/><polygon points="30,9 51,30 30,51 9,30" class="bdg-i"/></svg><span>${ic}</span></span><b>${nm}</b><span class="bdg-d">${ds}</span>${ok ? '' : `<span class="bdg-p"><i style="width:${Math.round(cur / tg * 100)}%"></i></span><span class="bdg-n">${cur} / ${tg}</span>`}</div>`; }).join('')}</div></div>`;
}
