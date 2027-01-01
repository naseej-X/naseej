'use strict';
/* share of the building that stands; a finished one being rebuilt for more stars still stands whole */
const bzP = (k, z) => { const b = bzB(k, z); return b.t && !b.s ? 1 : Math.min(1, b.s / bzNeed(k)); };
/* one brick for every 5 focused minutes and one for every habit or task done since the zone was first used */
function bzBricks(z) {
  z = z || bzGet();
  let n = Math.floor(z.tot / 300);
  if (S.profile.bz) { const by = Object.fromEntries(S.habits.map(h => [h.id, h])); for (const m of Object.values(S.logs)) for (const [k, d] of Object.entries(m)) { if (k < z.st) continue; for (const [id, v] of Object.entries(d)) { if (id === '_t') n += Array.isArray(v) ? v.filter(x => x.d).length : 0; else if (by[id] && +v >= targetOf(by[id])) n++; } } }
  return Math.max(0, n - z.sp);
}
const bzStar = n => `<span class="bz-st" aria-label="${n}${tr(" من 3 نجوم")}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
const BRICK = '<svg class="brk" viewBox="0 0 24 16" width="22" height="15" aria-hidden="true" focusable="false"><rect width="24" height="16" rx="3" fill="#D2A06E"/><path d="M6 8h12" stroke="#8A5A3A" stroke-width="2.500"/></svg>';
const bzH = k => BL[k].h || 110;
const bzPic = (k, cls) => `<svg class="bz-pic${cls ? ' ' + cls : ''}" viewBox="-106 -${Math.max(150, bzH(k) + 10)} 212 ${Math.max(150, bzH(k) + 10) + 14}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">${BL[k].s}</svg>`;
const bzLockG = '<rect x="-7" y="-2" width="14" height="10" rx="2.500" fill="#8D8178"/><path d="M-4.500 -2v-3.500a4.500 4.500 0 0 1 9 0v3.500" fill="none" stroke="#8D8178" stroke-width="2.500"/>';
function bzMap(z, sel) {
  const lab = r => { const n = r.l.filter(k => bzB(k, z).t).length, op = bzOpen(r, z), [x, y] = r.p, w = r.nm.length * (IS_EN ? 6 : r.nm.length > 9 ? 4.9 : 5.6) + 14;
    return `<g class="bz-rl${op ? '' : ' is-lock'}"><ellipse cx="${x}" cy="${y}" rx="${r2(r.z * .5)}" ry="5" fill="#0003"/><g class="bz-ri" transform="translate(${x} ${y}) scale(${r2(r.z * .86 / Math.max(bzH(r.ic), 105))})">${BL[r.ic].s}</g><rect x="${r2(x - w / 2)}" y="${y + 5}" width="${r2(w)}" height="17" rx="8.500" fill="${r.id === sel ? '#2A211F' : '#fff'}"/><text x="${x}" y="${y + 17}" font-size="10.500" fill="${r.id === sel ? '#fff' : '#2A211F'}">${esc(r.nm)}</text>${n === r.l.length ? `<g transform="translate(${r2(x + w / 2)} ${y + 6})"><circle r="6.500" fill="#F0B43C" stroke="#fff" stroke-width="1.500"/><path d="M-2.800 .2l2 2 3.600-4" stroke="#2A211F" stroke-width="1.700" fill="none"/></g>` : ''}</g>`; };
  return `<svg class="bz-map" viewBox="0 88 390 340" role="group" aria-label="${tr("خريطة المملكة")}"><defs><clipPath id="bz-ks"><path d="${BZG.kp}"/></clipPath></defs>${Array.from({ length:11 }, (_, i) => `<path d="M${(i * 97) % 350} ${104 + (i * 61) % 310}q7 -5 14 0t14 0" stroke="#B9DAE4" stroke-width="2.500" fill="none"/>`).join('')}<path d="${BZG.kp}" fill="#7A4E31" transform="translate(0 11)"/><g clip-path="url(#bz-ks)">${BZR.map(r => `<path class="bz-rg${r.id === sel ? ' is-sel' : ''}${bzOpen(r, z) ? '' : ' is-lock'}" d="M${r.d}z" fill="${r.c}"/>`).join('')}</g><path d="${BZG.kp}" fill="none" stroke="#FFF6E2" stroke-width="3" stroke-linejoin="round"/>${BZR.map(lab).join('')}<g clip-path="url(#bz-ks)">${BZR.map(r => `<path class="bz-hit" d="M${r.d}z" role="button" tabindex="0" data-act="bz-reg" data-v="${r.id}" data-fk="bzr-${r.id}" aria-pressed="${r.id === sel}" aria-label="${esc(r.nm + tr("، ") + r.l.filter(k => bzB(k, z).t).length + tr(" من ") + r.l.length + (bzOpen(r, z) ? '' : tr("، مقفلة")))}"/>`).join('')}</g></svg>`;
}
const bzNight = () => { const h = new Date().getHours(); return h >= 18 || h < 5; };
function bzTown(r, z, sel) {
  const gw = r.w, gh = r.g.length / gw, X = gw * 6.4 - .7, Y = gh * 6.4 - .7, has = d => z.dc.includes(d), e = 1.5;
  ISO.set(12, 0, 0);
  const { Q, P, pl, box } = ISO, s = ISO.s, ng = bzNight();
  let o = pl([[-e, -e, -.5], [X + e, -e, -.5], [X + e, Y + e, -.5], [-e, Y + e, -.5]], '#D9AE74') + pl([[-e, Y + e, -2.2], [X + e, Y + e, -2.2], [X + e, Y + e, -.5], [-e, Y + e, -.5]], '#B98750') + pl([[X + e, -e, -2.2], [X + e, Y + e, -2.2], [X + e, Y + e, -.5], [X + e, -e, -.5]], '#97693A');
  let top = Q(0, 0, 3)[1], gl = '', hit = '';
  const lamp = (x, y) => { const [a, b] = Q(x, y, 0), [, c] = Q(x, y, 1.9); gl += `<circle cx="${r2(a)}" cy="${r2(c)}" r="${ng ? 30 : 9}" fill="url(#bz-gl)"/>`; return `<path d="M${r2(a)} ${r2(b)}V${r2(c)}" stroke="#5B3823" stroke-width="1.800"/><path d="M${r2(a - 3.5)} ${r2(c)}h7l-1.200 7h-4.600z" fill="#F0B43C" stroke="#8A4B2A"/>`; };
  if (has('palms')) o += ISO.palm(-.8, -.8, 2.6) + ISO.palm(X + .8, -.8, 2.4) + ISO.palm(-.8, Y + .8, 2.4);
  const cells = r.g.map((k, i) => ({ k, a:i % gw, b:Math.floor(i / gw) })).sort((p, q) => p.a + p.b - q.a - q.b || p.a - q.a);
  cells.forEach(({ k, a, b }) => {
    const x = a * 6.4, y = b * 6.4, st = k === '-' ? '' : bzState(k, z), p = st ? bzP(k, z) : 0;
    o += box(x, y, -.5, 5.7, 5.7, .5, st === 'lock' ? '#CDB48C' : k === sel ? '#F0C24F' : '#E5C48F');
    if (k === '-') { o += ISO.palm(x + 1.7, y + 1.9, 2.3) + ISO.palm(x + 4.1, y + 3.9, 2); return; }
    const [cx, cy] = Q(x + 2.85, y + 2.85, 0), foot = Q(x + 5.7, y + 5.7, 0)[1] + 4, tp = Q(x + 2.85, y + 2.85, ISO.H[k])[1];
    top = Math.min(top, st === 'lock' ? cy - 40 : tp);
    if (p >= 1) { o += ISO.T[k](x, y); if (ng) gl += `<ellipse cx="${r2(cx - 12)}" cy="${r2(cy + 12)}" rx="34" ry="24" fill="url(#bz-gl)"/>`; }
    else if (p > 0) {
      const h = ISO.H[k] * p, cid = `bzc-${k}`, yy = r2(foot - (foot - tp) * p);
      o += `<clipPath id="${cid}"><rect x="${r2(cx - 110)}" y="${yy}" width="220" height="${r2(foot - yy + 3)}"/></clipPath><g opacity=".28">${ISO.T[k](x, y)}</g><g clip-path="url(#${cid})">${ISO.T[k](x, y)}</g>` + [[.1, 5.5], [5.5, 5.5], [5.5, .1]].map(([u, v]) => box(x + u, y + v, 0, .16, .16, h + 1, '#7A4E31')).join('') + box(x + .1, y + 5.5, h + .2, 5.5, .2, .14, '#8A5A3A') + box(x + 5.5, y + .1, h + .2, .2, 5.5, .14, '#8A5A3A');
    } else if (st === 'cur') o += `<g transform="translate(${r2(cx)} ${r2(cy - 12)})"><circle r="17" fill="#A8292B" stroke="#fff" stroke-width="2.500"/><path d="M-7 0H7M0 -7V7" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
    else o += `<g transform="translate(${r2(cx)} ${r2(cy - 8)})"><circle r="15" fill="#fff"/>${bzLockG}</g>`;
    if (has('lamp') && (a + b) % 2 === 0) o += lamp(x + 6.05, y + 6.05);
    hit += `<path d="M${P(x, y + 5.7, 0)}L${P(x + 5.7, y + 5.7, 0)} ${P(x + 5.7, y, 0)} ${P(x + 5.7, y, st === 'lock' ? .5 : Math.min(ISO.H[k], 5))} ${P(x, y, st === 'lock' ? .5 : Math.min(ISO.H[k], 5))} ${P(x, y + 5.7, st === 'lock' ? .5 : Math.min(ISO.H[k], 5))}z" fill="transparent" data-act="bz-pick" data-v="${k}"/>`;
  });
  if (has('camel')) o += ISO.camel(X * .25, Y + .9, 2.4) + ISO.camel(X * .25 + 2.6, Y + .9, 2) + ISO.camel(X * .25 + 4.8, Y + .9, 1.7);
  if (has('fire')) { const [a, b] = Q(X + .7, Y * .55, 0); o += `<text x="${r2(a)}" y="${r2(b + 3)}" font-size="21" text-anchor="middle">🔥</text>`; gl += `<circle cx="${r2(a)}" cy="${r2(b - 4)}" r="${ng ? 44 : 20}" fill="url(#bz-gl)"/>`; }
  const L = Q(-e, Y + e, 0)[0] - 8, R = Q(X + e, -e, 0)[0] + 8, B = Q(X + e, Y + e, -2.2)[1] + 34, W = R - L;
  const T0 = top - (ng ? 46 : 40), sky = (x, y, k) => `<g transform="translate(${r2(L + W * x)} ${r2(T0 + y)}) scale(${k})" fill="#fff" opacity="${ng ? .12 : .85}"><ellipse rx="38" ry="13"/><circle cx="-10" cy="-9" r="15"/><circle cx="12" cy="-6" r="12"/></g>`;
  const st = ng ? Array.from({ length:26 }, (_, i) => `<circle cx="${r2(L + (i * 73 % 100) / 100 * W)}" cy="${r2(T0 + (i * 37 % 100) / 100 * (B - T0) * .55)}" r="${i % 4 ? 1 : 1.8}" fill="#FFF3D0" opacity="${i % 3 ? .6 : 1}"/>`).join('') + `<path d="M${r2(L + W * .84)} ${r2(T0 + 16)}a15 15 0 1 0 12 24a13 13 0 0 1 -12 -24z" fill="#FFF3D0"/>` : '';
  return `<div class="bz-town${ng ? ' is-night' : ''}"><svg viewBox="${r2(L)} ${r2(T0)} ${r2(W)} ${r2(B - T0)}" aria-hidden="true" focusable="false"><defs><radialGradient id="bz-gl"><stop offset="0" stop-color="#FFD075" stop-opacity=".85"/><stop offset=".45" stop-color="#FFB347" stop-opacity=".35"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs>${st}${sky(.16, 26, .55)}${sky(.8, ng ? 70 : 34, .45)}${has('birds') ? `<text x="${r2(L + W * .3)}" y="${r2(T0 + 62)}" font-size="20">🦅</text><text x="${r2(L + W * .64)}" y="${r2(T0 + 32)}" font-size="15">🦅</text>` : ''}<ellipse cx="${r2((L + R) / 2)}" cy="${r2(B - 16)}" rx="${r2(W * .42)}" ry="13" fill="#0002"/><g class="bz-sc">${o}</g>${gl}${hit}</svg></div>`;
}
function bzThumbs(r, z, sel) {
  return `<div class="bz-th" role="group" aria-label="${esc(tr("مباني ") + r.nm)}" style="--n:${r.l.length}">${r.l.map(k => { const st = bzState(k, z), b = bzB(k, z); return `<button type="button" class="is-${st}${k === sel ? ' is-sel' : ''}" data-act="bz-pick" data-v="${k}" data-fk="bzk-${k}" aria-pressed="${k === sel}" aria-label="${esc(BZN[k] + tr("، ") + (st === 'lock' ? tr("مقفل") : st === 'done' ? b.t + tr(" من 3 نجوم") : Math.floor(bzP(k, z) * 100) + tr("٪")))}">${bzPic(k)}<span>${st === 'done' ? '★'.repeat(b.t) : st === 'lock' ? '🔒' : Math.floor(bzP(k, z) * 100) + tr("٪")}</span></button>`; }).join('')}</div>`;
}
function bzCard(k, z) {
  const st = bzState(k, z), b = bzB(k, z), need = bzNeed(k), re = b.t && b.s, p = bzP(k, z), run = BS && BS.pid === S.pid && BS.k === k;
  const left = need - b.s, r = bzRegOf(k), i = r.l.indexOf(k);
  const why = !bzOpen(r, z) ? tr("تنفتح المنطقة إذا كمّلت القصيم.") : tr("ينفتح بعد ") + BZN[r.l[i - 1]] + '.';
  return `<div class="bz-c">${bzPic(k, st === 'lock' ? 'is-lock' : '')}<div class="bz-ci"><h3>${BZN[k]}</h3>${st === 'done' ? bzStar(b.t) : `<p class="note">${bzDur(need)}${st === 'cur' && b.s ? tr(" · ") + bzStage(p) : ''}</p>`}${st === 'lock' ? `<p class="note">🔒 ${why}</p>` : st === 'cur' || re ? `${bzBar(re ? b.s / need : p)}<p class="note">${re ? tr("إعادة البناء: ") : ''}${tr("باقي ")}${bzDur(left)}</p>` : `<p class="note">${b.t < 3 ? tr("أعد بناءه بلا خروج وخذ 3 نجوم.") : tr("كامل النجوم، أحسنت!")}</p>`}</div></div>
  ${BS && BS.pid === S.pid ? `<button type="button" class="btn btn-primary btn-block bz-go" data-act="bz-resume" data-fk="bz-go">${run ? tr("كمّل الجلسة، باقي ") : tr("عندك جلسة واقفة، كمّلها. باقي ")}${bzDur(bsLeft())}</button>` : st === 'lock' ? '' : st === 'done' && !b.s && b.t === 3 ? '' : `<button type="button" class="btn btn-primary btn-block bz-go" data-act="bz-setup" data-v="${k}" data-fk="bz-go">${re || (st === 'cur' && b.s) ? tr("كمّل البناء") : st === 'done' ? tr("أعد البناء") : tr("ابدأ البناء")}</button>`}`;
}
function viewBuild() {
  const z = bzGet(), cur = bzCur(z), mk = monthOf(todayKey());
  const sel = BZO[S.ui.bzr] ? S.ui.bzr : cur ? bzRegOf(cur).id : 'qas', r = BZO[sel], inn = S.ui.bzin;
  const k = r.l.includes(S.ui.bzk) ? S.ui.bzk : bzNext(r, z) || r.l[0], n = r.l.filter(x => bzB(x, z).t).length;
  const chips = `<div class="bz-chips"><span>★ <b>${bzStars(z)}</b></span><button type="button" data-act="sheet" data-v="bzshop" data-fk="bz-shop" aria-haspopup="dialog" aria-label="${tr("رصيدك من اللبن: ")}${bzBricks(z)}${tr("، زيّن ديرتك")}">${BRICK}<b>${bzBricks(z)}</b></button></div>`;
  const head = `<div class="bz-head"><div><p class="note">${inn ? `${n}${tr(" من ")}${r.l.length}${tr(" مباني")}` : `${tr("بنيت ")}${bzCount(z)}${tr(" من ")}${BZK.length}`}</p><h1 class="h2">${inn ? r.nm : tr("منطقة البناء")}</h1></div>${chips}</div>`;
  if (inn) return `<section class="pane bz">${head}<div class="bz-grid"><div>${bzTown(r, z, k)}<button type="button" class="btn btn-ghost btn-sm bz-back" data-act="bz-map" data-fk="bz-map">${SV.prev}${tr("خريطة المملكة")}</button></div><div class="bz-side">${bzThumbs(r, z, k)}${bzCard(k, z)}</div></div></section>`;
  const open = bzOpen(r, z), nx = bzNext(r, z);
  return `<section class="pane bz">${head}<div class="bz-grid"><div class="bz-sea">${bzMap(z, sel)}</div><div class="bz-side"><div class="bz-rc" style="--rc:${r.c}"><div class="bz-rh"><h2>${r.nm}</h2><span>${n}${tr(" من ")}${r.l.length}</span></div>${bzThumbs(r, z, '')}${open ? nx ? `<div class="bz-rh"><b>${BZN[nx]}</b><span>${bzDur(bzB(nx, z).s, 1)}${tr(" من ")}${bzDur(bzNeed(nx), 1)}</span></div>${bzBar(bzP(nx, z))}` : `<p class="note">${tr("اكتملت المنطقة وأخذت ختمها 🏅")}</p>` : `<p class="note">🔒 ${tr("تنفتح المنطقة إذا كمّلت القصيم.")}</p>`}<button type="button" class="btn btn-primary btn-block bz-go" data-act="bz-in" data-v="${sel}" data-fk="bz-in">${open && nx ? tr("ادخل وابنِ") : tr("شف المنطقة")}</button></div>
    <div class="bz-seals"><h3>${tr("أختام المناطق")}</h3><ul>${BZR.map(x => { const d = bzRegDone(x, z); return `<li class="${d ? 'on' : ''}" style="--rc:${x.c}"><i aria-hidden="true">${d ? '<b>✓</b>' : ''}</i><span>${x.nm}</span></li>`; }).join('')}</ul></div>
    <div class="sums bz-sums c-madder"><div class="sum"><b>${bzDur(z.mo[mk] || 0, 1)}</b><span>${tr("تركيز هذا الشهر")}</span></div><div class="sum"><b>${bzDur(z.tot, 1)}</b><span>${tr("كل التركيز")}</span></div></div></div></div></section>`;
}
function sheetBzShop() {
  const z = bzGet(), n = bzBricks(z);
  return [tr("زيّن ديرتك"), `<p class="bz-have">${BRICK}${tr("رصيدك من اللبن: ")}<b>${n}</b></p><p class="note">${tr("تكسب لبنة عن كل 5 دقائق تركيز، ولبنة عن كل عادة أو مهمة تنجزها. الزينة تظهر في كل المناطق.")}</p><ul class="bz-shop">${BZ_DECO.map(([id, ic, nm, c]) => { const on = z.dc.includes(id); return `<li><span aria-hidden="true">${ic}</span><b>${nm}</b>${on ? `<em>${tr("عندك ✓")}</em>` : `<button type="button" class="btn btn-sm ${n >= c ? 'btn-primary' : 'btn-ghost'}" data-act="bz-buy" data-v="${id}" data-fk="bzb-${id}"${n >= c ? '' : ' disabled'} aria-label="${esc(nm + tr("، ") + c + tr(" لبنة"))}">${BRICK}${c}</button>`}</li>`; }).join('')}</ul>`];
}
function bzBuy(id) {
  const x = BZ_DECO.find(y => y[0] === id), z = bzGet();
  if (!x || z.dc.includes(id) || bzBricks(z) < x[3]) return;
  bzSet(o => { o.dc.push(id); o.sp += x[3]; }); fx('full'); render(); toast(tr("أضفت إلى ديرتك: ") + x[2]);
}
const BZ_LEN = [15, 30, 45, 60];
function bzFocusList() {
  const t = todayKey();
  return active().filter(h => isOpen(h, t)).map(h => ({ v:'h|' + h.id, t:`${h.icon} ${h.name}` })).concat(tasksOf(t).filter(x => !x.d).map(x => ({ v:'t|' + x.id, t:'📝 ' + x.t })));
}
function sheetBz() {
  const k = SH.k, b = bzB(k), left = bzNeed(k) - b.s, L = bzFocusList(), f = SH.f || '', len = SH.len || 30, real = Math.min(len * 60, left);
  return [`${tr("بناء ")}${BZN[k]}`, `<div class="bz-set">${bzPic(k)}<p class="note">${tr("باقي ")}${bzDur(left)}</p></div>
    <h3 class="bz-l">${tr("مدة الجلسة")}</h3><div class="seg" role="group" aria-label="${tr("مدة الجلسة")}">${BZ_LEN.map(m => `<button type="button" data-act="bz-len" data-v="${m}" data-fk="bzl-${m}" aria-pressed="${len === m}">${m}${tr(" د")}</button>`).join('')}</div>${real < len * 60 ? `<p class="note">${tr("يكفيه ")}${bzDur(real)}${tr(" ويكتمل.")}</p>` : len > 30 ? `<p class="note">${tr("بعد كل 30 دقيقة أرح عيونك قليلاً.")}</p>` : ''}
    <h3 class="bz-l"><label for="bz-f">${tr("على وش تركّز؟")}</label></h3><select class="inp" id="bz-f" data-fk="bz-f"><option value="">${tr("تركيز عام")}</option>${L.map(x => `<option value="${esc(x.v)}"${f === x.v ? ' selected' : ''}>${esc(x.t)}</option>`).join('')}</select><p class="note">${tr("إذا كملت الجلسة تُسجّل العادة أو المهمة منجزة.")}</p>
    <p class="note bz-tip">${tr("خلّ الصفحة مفتوحة. لو طلعت منها أكثر من دقيقة يوقف البناء وتنقص النجوم، ودقائقك محفوظة.")}</p>`,
    `<button type="button" class="btn btn-primary btn-block" data-act="bz-start" data-fk="bz-start">${tr("ابدأ البناء")}</button>`];
}
try { const o = JSON.parse(localStorage.getItem(BS_KEY) || 'null'); if (o && BZM[o.k] && o.total > 0 && PID_RE.test(o.pid) && KEY_RE.test(o.day)) { BS = o; if (BS.end) bsPause(BS.aw || BS.hb || Date.now(), 1); } } catch (e) { BS = null; }
function bsSave() { try { if (BS) localStorage.setItem(BS_KEY, JSON.stringify(BS)); else localStorage.removeItem(BS_KEY); } catch (e) { hush(e); } }
function bsLeft() { return BS ? (BS.end ? Math.max(0, (BS.end - Date.now()) / 1000) : BS.left) : 0; }
/* stop the clock as it stood at a moment; being away for over a minute costs a star */
function bsPause(at, away) { if (!BS || !BS.end) return; BS.left = Math.min(BS.total, Math.max(0, (BS.end - at) / 1000)); BS.end = null; BS.aw = 0; if (away && Date.now() - at > BS_AWAY && BS.left > 0) { BS.lv = (BS.lv || 0) + 1; BS.out = 1; } bsSave(); }
async function bsWake(on) {
  try { if (!on) { if (BSW) { const w = BSW; BSW = null; await w.release(); } return; } if (navigator.wakeLock && !BSW && document.visibilityState === 'visible') { const w = await navigator.wakeLock.request('screen'); if (BS && BS.end) { BSW = w; w.addEventListener('release', () => { if (BSW === w) BSW = null; }); } else w.release(); } } catch (e) { hush(e); }
}
function bsRun() { if (!BS) return; BS.end = Date.now() + BS.left * 1000; BS.hb = Date.now(); BS.out = 0; bsSave(); bsWake(1); bsShow(); }
function bsStart() {
  if (!SH || SH.t !== 'bz' || BS) return;
  const k = SH.k, b = bzB(k), total = Math.min((SH.len || 30) * 60, bzNeed(k) - b.s), f = (SH.f || '').split('|');
  if (bzState(k) === 'lock' || total <= 0) return;
  bzSet(z => { z.last = k; });
  BS = { pid:S.pid, k, f:f[1] ? f : null, day:todayKey(), total, left:total, end:null, lv:0 };
  BSR = null; closeSheet(); fx('one'); bsRun(); render();
}
const bsFocusName = () => { if (!BS || !BS.f) return tr("تركيز عام"); return withPid(BS.pid, () => { if (!S.all[BS.pid]) return ''; const [t, id] = BS.f; if (t === 'h') { const h = S.habits.find(x => x.id === id); return h ? `${h.icon} ${h.name}` : tr("تركيز عام"); } const x = tasksOf(BS.day).find(y => y.id === id); return x ? '📝 ' + x.t : tr("تركيز عام"); }); };
const bsBase = () => { const d = S.all[BS.pid]; return d && d.profile ? bzB(BS.k, d.profile.bz || normBz({})).s : 0; };
function bsScene(k, p) {
  const h = bzH(k), y = h * p;
  return `<svg class="bs-svg" viewBox="-150 ${-h - 34} 300 ${h + 66}" aria-hidden="true" focusable="false"><ellipse cx="0" cy="6" rx="146" ry="20" fill="#C9A26B"/><g opacity=".22">${BL[k].s}</g><clipPath id="bs-clip"><rect id="bs-r" x="-120" width="240" y="${r2(-y)}" height="${r2(y + 14)}"/></clipPath><g clip-path="url(#bs-clip)">${BL[k].s}</g><g fill="none" stroke="#8A5A3A" stroke-width="5"><path d="M-112 6V${r2(-h - 12)}M112 6V${r2(-h - 12)}"/><path id="bs-pl" d="M-118 0H118" transform="translate(0 ${r2(-y)})"/><path d="M-118 ${r2(-h * .33)}h26M92 ${r2(-h * .33)}h26"/></g><text class="bs-w" x="-128" y="20" font-size="30" text-anchor="middle">👷</text><g fill="#D2A06E" stroke="#8A5A3A" stroke-width="2"><rect x="104" y="12" width="19" height="10" rx="2"/><rect x="125" y="12" width="19" height="10" rx="2"/><rect x="115" y="1" width="19" height="10" rx="2"/></g></svg>`;
}
function bsShow() {
  const d = $('#dlg-build');
  if (BSR) d.innerHTML = bsResult();
  else if (!BS || !S.all[BS.pid]) { BS = null; bsSave(); if (d.open) d.close(); return; }
  else {
    const run = !!BS.end;
    d.innerHTML = `<div class="bs${run ? ' is-run' : ''}"><p class="bs-f" id="bs-title">${esc(bsFocusName())}</p><p class="bs-t" id="bs-t" role="timer" aria-live="off"></p><p class="bs-s" id="bs-s"></p>${bsScene(BS.k, Math.min(1, (bsBase() + BS.total - bsLeft()) / bzNeed(BS.k)))}<div class="bs-b"><p class="bs-m" id="bs-m" aria-live="polite">${run ? tr("خلّك هنا، العمال يبنون وأنت مركّز") : BS.out ? tr("طلعت من الصفحة فوقف البناء. دقائقك محفوظة، كمّل متى ما جهزت.") : tr("البناء متوقف مؤقتاً")}</p><button type="button" class="btn btn-primary btn-block" data-act="bs-main" data-fk="bs-main">${run ? tr("إيقاف مؤقت") : tr("كمّل البناء")}</button><div class="bs-2"><button type="button" class="btn btn-ghost" data-act="bs-stop">${tr("أنهِ الجلسة")}</button><button type="button" class="btn btn-ghost" data-act="bs-hide">${tr("أكمل لاحقاً")}</button></div></div></div>`;
  }
  if (!d.open) d.showModal();
  const b = d.querySelector('.btn-primary'); if (b) b.focus({ preventScroll:true });
  bsTick();
}
function bsTick() {
  if (!BS || BSR) return;
  const now = Date.now();
  if (BS.end && document.visibilityState === 'visible' && !BS.aw) { if (now - (BS.hb || now) > BS_AWAY) { bsPause(BS.hb, 1); bsWake(0); bsShow(); return; } if (now - (BS.hb || 0) > 4000) { BS.hb = now; bsSave(); } }
  const left = bsLeft();
  if (BS.end && left <= 0) { if (document.visibilityState === 'visible' && !BS.aw) bsEnd(true); return; }
  const t = $('#bs-t'); if (!t || !$('#dlg-build').open) return;
  const done = BS.total - left, need = bzNeed(BS.k), p = Math.min(1, (bsBase() + done) / need), h = bzH(BS.k), y = r2(h * p), s = $('#bs-s'), q = $('#bs-r'), l = $('#bs-pl'), m = $('#bs-m');
  t.textContent = tmFmt(left);
  s.textContent = `${BZN[BS.k]}${tr(" · ")}${bzStage(p)}${tr(" · ")}${Math.floor(p * 100)}${tr("٪")}`;
  q.setAttribute('y', -y); q.setAttribute('height', y + 14); l.setAttribute('transform', `translate(0 ${-y})`);
  if (BS.end && !BS.hf && BS.total > 2100 && done >= 1800) { BS.hf = 1; bsSave(); fx('one'); if (m) m.textContent = tr("مرّت 30 دقيقة، ممتاز! أرح عيونك ثواني وكمّل."); }
}
setInterval(bsTick, 500);
/* credit the minutes, mark what was focused on, and see whether the building is finished */
function bsEnd(full) {
  const o = BS; if (!o) return;
  const secs = Math.round(full ? o.total : o.total - bsLeft());
  BS = null; bsSave(); bsWake(0);
  if (!S.all[o.pid] || !S.all[o.pid].profile) { const d = $('#dlg-build'); if (d.open) d.close(); return; }
  withPid(o.pid, () => {
    const z0 = bzGet(), b0 = bzB(o.k, z0), br0 = bzBricks(z0), need = bzNeed(o.k), r = bzRegOf(o.k), got = b0.s + secs >= need, all0 = bzRegDone(r, z0);
    let stars = 0;
    if (secs > 0) bzSet(z => {
      const b = { ...bzB(o.k, z) }, mk = monthOf(todayKey());
      b.l += o.lv || 0; b.s = Math.min(need, b.s + secs);
      if (got) { stars = b.l === 0 ? 3 : b.l <= 2 ? 2 : 1; b.t = Math.max(b.t, stars); b.s = 0; b.l = 0; }
      z.b[o.k] = b; z.tot += secs; z.mo[mk] = (z.mo[mk] || 0) + secs; z.last = o.k;
    });
    if (full && o.f) { const [t, id] = o.f; if (t === 'h') { const h = S.habits.find(x => x.id === id); if (h && !isDone(h, o.day)) setVal(o.day, id, getVal(o.day, id) + 1); } else if (tasksOf(o.day).some(x => x.id === id && !x.d)) setTasks(o.day, tasksOf(o.day).map(x => x.id === id ? { ...x, d:1 } : { ...x })); }
    const z1 = bzGet();
    BSR = { k:o.k, pid:o.pid, secs, full, got, stars, first:got && !b0.t, seal:got && !all0 && bzRegDone(r, z1) ? r.id : '', next:got ? bzCur(z1) : null, br:Math.max(0, bzBricks(z1) - br0), p:bzP(o.k, z1), left:need - bzB(o.k, z1).s };
  });
  if (!full && !BSR.got && secs < 60) { BSR = null; const d = $('#dlg-build'); if (d.open) d.close(); render(); toast(tr("أنهيت الجلسة")); return; }
  if (full) { tmBeep(); try { if (navigator.vibrate) navigator.vibrate([120, 80, 120]); } catch (e) { hush(e); } } if (BSR.got) fx('full');
  render(); bsShow();
}
function bsResult() {
  const x = BSR, r = bzRegOf(x.k), nr = x.next && bzRegOf(x.next);
  const conf = x.got ? `<div class="bs-cf" aria-hidden="true">${Array.from({ length:22 }, (_, i) => `<i style="inset-inline-start:${(i * 41) % 100}%;background:${['#A8292B', '#C9870F', '#274B87', '#5C7330'][i % 4]};animation-delay:${(i % 7) * .18}s"></i>`).join('')}</div>` : '';
  const chips = `<div class="bs-ch"><span>${bzDur(x.secs)}${tr(" تركيز")}</span>${x.br ? `<span>+${x.br} ${BRICK}</span>` : ''}${x.got ? `<span>${tr("المبنى ")}${withPid(x.pid, () => bzCount())}${tr(" من ")}${BZK.length}</span>` : ''}</div>`;
  const body = x.got
    ? `<div class="bs-win">${bzPic(x.k)}</div><p class="bs-k">${x.first ? tr("اكتمل ") : tr("أعدت بناء ")}${BZN[x.k]} ${bzStar(x.stars)}</p><h2 class="bs-h" id="bs-title">${x.seal ? (x.seal === 'qas' ? tr("انفتحت كل مناطق المملكة!") : tr("أخذت ختم ") + r.nm + ' 🏅') : x.first && nr === r ? tr("انفتح ") + BZN[x.next] + tr("!") : tr("ما شاء الله عليك!")}</h2>`
    : `<div class="bs-win">${bzPic(x.k)}</div><p class="bs-k">${BZN[x.k]}</p><h2 class="bs-h" id="bs-title">${x.full ? tr("خلصت الجلسة، أحسنت!") : tr("حفظنا دقائقك")}</h2>${bzBar(x.p)}<p class="bs-s">${tr("باقي ")}${bzDur(x.left)}${tr(" ويكتمل")}</p>`;
  const go = x.got ? x.next : x.k;
  return `<div class="bs bs-r${x.got ? ' is-win' : ''}">${conf}${body}${chips}<div class="bs-b">${x.full ? `<p class="bs-m">${tr("خذ راحة 5 دقائق ☕")}</p>` : ''}${go ? `<button type="button" class="btn btn-primary btn-block" data-act="bs-next" data-v="${go}">${x.got ? tr("ابدأ بناء ") + BZN[go] : tr("جلسة ثانية")}</button>` : ''}<button type="button" class="btn btn-ghost btn-block" data-act="bs-close">${tr("شف ديرتك")}</button></div></div>`;
}
function bsClose() { const d = $('#dlg-build'); if (BS && BS.end) { bsPause(Date.now()); bsWake(0); } BSR = null; if (d.open) d.close(); render(); }
function bzAct(a, v) {
  switch (a) {
    case 'bz-reg': { const open = S.ui.bzr === v; S.ui.bzr = v; S.ui.bzk = ''; S.ui.bzin = open && !S.ui.bzin; render(); if (S.ui.bzin) scrollTo(0, 0); break; }
    case 'bz-in': S.ui.bzr = v; S.ui.bzin = true; S.ui.bzk = ''; render(); scrollTo(0, 0); break;
    case 'bz-map': S.ui.bzin = false; S.ui.bzk = ''; render(); scrollTo(0, 0); break;
    case 'bz-pick': S.ui.bzr = bzRegOf(v).id; S.ui.bzk = v; S.ui.bzin = true; render(); break;
    case 'bz-setup': if (bzState(v) !== 'lock') openSheet({ t:'bz', k:v, len:30, f:'' }); break;
    case 'bz-len': if (SH) { SH.len = +v; renderSheet(true); } break;
    case 'bz-start': bsStart(); break;
    case 'bz-resume': BSR = null; bsShow(); break;
    case 'bz-buy': bzBuy(v); break;
    case 'bz-home': { const c = bzCur(); S.ui.tab = 'build'; S.ui.bzin = !!c; S.ui.bzr = c ? bzRegOf(c).id : ''; S.ui.bzk = ''; render(); scrollTo(0, 0); break; }
    case 'bs-main': if (BS) { if (BS.end) { bsPause(Date.now()); bsWake(0); bsShow(); } else bsRun(); } break;
    case 'bs-stop': bsEnd(false); break;
    case 'bs-hide': bsClose(); break;
    case 'bs-close': { const k = BSR && BSR.k; if (k) { S.ui.tab = 'build'; S.ui.bzr = bzRegOf(k).id; S.ui.bzk = ''; S.ui.bzin = true; } bsClose(); scrollTo(0, 0); break; }
    case 'bs-next': { const p = BSR && BSR.pid; bsClose(); if (p === S.pid) bzAct('bz-setup', v); break; }
  }
}
function bsVis() {
  if (!BS || !BS.end) return;
  if (document.visibilityState !== 'visible') { if (!BS.aw) { BS.aw = Date.now(); bsSave(); } return; }
  const at = BS.aw; BS.aw = 0; BS.hb = Date.now();
  if (at && Date.now() - at > BS_AWAY) { bsPause(at, 1); bsWake(0); bsShow(); } else { bsSave(); bsWake(1); bsTick(); }
}
document.addEventListener('visibilitychange', bsVis);
window.addEventListener('pagehide', () => { if (BS && BS.end && !BS.aw) { BS.aw = Date.now(); bsSave(); } });
document.addEventListener('change', e => { if (e.target.id === 'bz-f' && SH) SH.f = e.target.value; });
document.addEventListener('keydown', e => { const t = e.target; if ((e.key === 'Enter' || e.key === ' ') && t instanceof SVGElement && t.dataset.act) { e.preventDefault(); t.dispatchEvent(new MouseEvent('click', { bubbles:true })); } });
