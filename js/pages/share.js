'use strict';
/* ================= share cards: a picture drawn on this device; nothing is sent unless the person shares it ================= */
const SC_W = 1080, SC_H = 1920, SC_C = { red:'#A8292B', ink:'#2A211F', mute:'#6F625A', paper:'#F5F3F0', gold:'#F0B33C' };
let SC_BLOB = null, SC_RUN = 0;
const scFont = (size, w) => `${w || 600} ${size}px "Readex Pro","Segoe UI",Tahoma,"Noto Sans Arabic",Arial,sans-serif`;
/* makes the text smaller, then breaks it into lines, until it fits; returns the height used */
function scText(c, t, x, y, o) {
  const max = o.max || 900, n = o.lines || 1;
  let size = o.size, L;
  for (;; size -= 4) {
    c.font = scFont(size, o.w); L = [''];
    String(t).split(/\s+/).forEach(w => { const a = L[L.length - 1], b = a ? a + ' ' + w : w; if (a && c.measureText(b).width > max) L.push(w); else L[L.length - 1] = b; });
    if (L.length <= n && L.every(l => c.measureText(l).width <= max) || size <= 26) break;
  }
  c.fillStyle = o.c; c.textAlign = o.a || 'center';
  L = L.slice(0, n).map(l => { if (c.measureText(l).width <= max) return l; while (l.length > 1 && c.measureText(l + '…').width > max) l = l.slice(0, -1); return l + '…'; });
  L.forEach((l, i) => c.fillText(l, x, y + i * size * 1.4));
  return (L.length - 1) * size * 1.4;
}
function scDia(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.fill(); }
function scSadu(c, y, n, col, bg, x0 = 0, w = SC_W) { const s = w / n; for (let i = 0; i < n; i++) { const x = x0 + s * (i + .5); scDia(c, x, y + s / 2, s * .46, col); scDia(c, x, y + s / 2, s * .22, bg); scDia(c, x, y + s / 2, s * .1, col); } return s; }
function scLogo(c, y, a, b, t) {
  c.font = scFont(52); c.textAlign = 'center'; c.fillStyle = t;
  const nm = tr("نسيج"), w = c.measureText(nm).width, s = IS_EN ? -1 : 1;
  c.fillText(nm, SC_W / 2 - s * 36, y + 18); const x = SC_W / 2 + s * (w / 2 + 12); scDia(c, x, y, 30, a); scDia(c, x, y, 14, b);
}
function scStreak(c, o) {
  c.fillStyle = '#fff'; c.fillRect(0, 0, SC_W, SC_H);
  const s = scSadu(c, 0, 6, SC_C.red, '#fff'); scSadu(c, SC_H - s, 6, SC_C.red, '#fff');
  c.font = scFont(150, 400); c.textAlign = 'center'; c.fillStyle = SC_C.ink; c.fillText(o.icon, SC_W / 2, 560);
  const h = scText(c, o.name, SC_W / 2, 690, { size:76, w:500, c:SC_C.ink, lines:2 });
  scText(c, o.n, SC_W / 2, 1050 + h, { size:360, c:SC_C.red });
  scText(c, o.unit, SC_W / 2, 1200 + h, { size:80, c:SC_C.ink, w:500 });
  scText(c, tr("كل يوم خيط، والنسيج يكبر"), SC_W / 2, 1320 + h, { size:46, c:SC_C.mute, w:400 });
  scLogo(c, SC_H - s - 90, SC_C.red, '#fff', SC_C.ink);
}
function scWeek(c, o) {
  const g = c.createLinearGradient(0, 0, 0, SC_H); g.addColorStop(0, '#17264A'); g.addColorStop(1, '#4A3A66'); c.fillStyle = g; c.fillRect(0, 0, SC_W, SC_H);
  c.fillStyle = '#F5E6C0'; for (let i = 0; i < 34; i++) { c.globalAlpha = .35 + i % 3 * .25; c.beginPath(); c.arc((i * 389 + 70) % SC_W, 880 + (i * 211) % 560, 3 + i % 3 * 1.6, 0, 7); c.fill(); } c.globalAlpha = 1;
  /* crescent */
  c.beginPath(); c.arc(835, 1060, 95, -.7, 2.6); c.bezierCurveTo(800, 1130, 890, 1080, 907.7, 998.8); c.fill();
  c.fillStyle = '#3A3157'; c.beginPath(); c.moveTo(0, 1610); c.bezierCurveTo(280, 1470, 560, 1560, 720, 1600); c.bezierCurveTo(880, 1640, 980, 1570, SC_W, 1520); c.lineTo(SC_W, SC_H); c.lineTo(0, SC_H); c.fill();
  /* palm */
  c.strokeStyle = '#8A5A34'; c.lineWidth = 36; c.beginPath(); c.moveTo(526, 1740); c.quadraticCurveTo(545, 1560, 515, 1375); c.stroke();
  for (let i = 0; i < 7; i++) { c.save(); c.translate(515, 1380); c.scale(i < 3 ? -1 : 1, 1); c.rotate([-.75, -.2, .35, -1.15, -.7, -.15, .4][i]); c.fillStyle = i % 2 ? '#357A4D' : '#3F8A5C'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(120, -105, 235, 20); c.quadraticCurveTo(110, -30, 0, 0); c.fill(); c.restore(); }
  c.fillStyle = '#241C3B'; c.beginPath(); c.moveTo(0, 1730); c.bezierCurveTo(330, 1620, 620, 1700, 760, 1720); c.bezierCurveTo(900, 1740, 1000, 1710, SC_W, 1680); c.lineTo(SC_W, SC_H); c.lineTo(0, SC_H); c.fill();
  scText(c, o.title, SC_W / 2, 190, { size:58, w:500, c:'#fff' });
  scText(c, o.range, SC_W / 2, 265, { size:38, w:400, c:'#CFC9DE' });
  scText(c, o.pc, SC_W / 2, 520, { size:250, c:SC_C.gold });
  scText(c, o.sub, SC_W / 2, 630, { size:60, w:500, c:'#fff' });
  o.chips.forEach((t, i) => { c.font = scFont(40, 500); const w = Math.min(880, c.measureText(t).width + 72), y = 700 + i * 96; c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.roundRect(SC_W / 2 - w / 2, y, w, 76, 38); c.fill(); scText(c, t, SC_W / 2, y + 52, { size:40, w:500, c:'#fff', max:w - 60 }); });
  scLogo(c, 1835, '#fff', '#241C3B', '#fff');
}
function scGoal(c, o) {
  c.fillStyle = SC_C.red; c.fillRect(0, 0, SC_W, SC_H);
  c.fillStyle = SC_C.paper; c.beginPath(); c.roundRect(72, 72, SC_W - 144, SC_H - 144, 66); c.fill();
  const a = IS_EN ? 'left' : 'right', b = IS_EN ? 'right' : 'left', A = IS_EN ? 150 : SC_W - 150, B = SC_W - A, T = (t, x, y, al, size, col, w) => scText(c, t, x, y, { a:al, size, c:col, w, max:370 });
  T(tr("تذكرة إنجاز"), A, 210, a, 42, SC_C.mute, 400); T(o.to, B, 210, b, 42, SC_C.mute, 400);
  c.font = scFont(230, 400); c.textAlign = 'center'; c.fillStyle = SC_C.ink; c.fillText(o.icon, SC_W / 2, 570);
  scText(c, tr("حققت هدفي"), SC_W / 2, 750, { size:72, c:SC_C.ink, max:780 });
  scText(c, o.name, SC_W / 2, 880, { size:100, c:SC_C.red, max:780, lines:3 });
  const y = 1330, dash = (x1, x2, yy) => { c.strokeStyle = '#CABFB3'; c.lineWidth = 7; c.setLineDash([22, 16]); c.beginPath(); c.moveTo(x1, yy); c.lineTo(x2, yy); c.stroke(); c.setLineDash([]); };
  dash(130, SC_W - 130, y); c.fillStyle = SC_C.red; [72, SC_W - 72].forEach(x => { c.beginPath(); c.arc(x, y, 44, 0, 7); c.fill(); });
  T(tr("البداية"), A, 1450, a, 40, SC_C.mute, 400); T(o.from, A, 1520, a, 54, SC_C.ink, 600);
  T(tr("الوصول"), B, 1450, b, 40, SC_C.mute, 400); T(o.to, B, 1520, b, 54, SC_C.ink, 600);
  scSadu(c, 1590, 10, SC_C.red, SC_C.paper, 72, SC_W - 144);
  scLogo(c, 1765, SC_C.red, SC_C.paper, SC_C.ink);
}
const scUnit = (n, wk) => wk ? n === 1 ? tr("أسبوع").toLowerCase() : n === 2 ? tr("أسبوعان متواصلان") : n % 100 >= 3 && n % 100 <= 10 ? tr("أسابيع متواصلة") : tr("أسبوعاً متواصلاً")
  : n === 1 ? tr("يوم").toLowerCase() : n === 2 ? tr("يومان متواصلان") : n % 100 >= 3 && n % 100 <= 10 ? tr("أيام متواصلة") : tr("يوماً متواصلاً");
/* what the open card shows, or null when it is gone */
function scData() {
  if (SH.c === 'habit') { const h = active().find(x => x.id === SH.id), n = h ? streakOf(h) : 0; return n ? [scStreak, { icon:h.icon, name:h.name, n:String(n), unit:scUnit(n, isWk(h)) }] : null; }
  if (SH.c === 'days') { const n = dayStreak().run; return n ? [scStreak, { icon:'🔥', name:tr("سلسلة الأيام"), n:String(n), unit:scUnit(n) }] : null; }
  if (SH.c === 'goal') { const g = goalList().find(x => x.id === SH.id); return g && g.doneAt ? [scGoal, { icon:g.icon, name:g.name, from:fmtK(F_DATE, g.start), to:fmtK(F_DATE, g.doneAt) }] : null; }
  const w = weekReview(SH.off);
  if (w.rate == null) return null;
  let n = 0, d = 0; for (let k = w.a; k <= w.b; k = addDays(k, 1)) { const x = dayStats(k); n += x.n; d += x.done; }
  const s = dayStreak().run, chips = [];
  if (SH.off <= 1 && s > 1) chips.push('🔥 ' + daysAr(s)); if (w.best) chips.push(`🏆 ${w.best[0].name}`);
  return [scWeek, { title:SH.anon ? tr("أسبوعي") : IS_EN ? S.profile.name + '’s week' : 'أسبوع ' + S.profile.name, range:`${fmtK(F_DATE, w.a)} – ${fmtK(F_DATE, w.b)}`, pc:pct(w.rate), sub:`${tr("أنجزت ")}${d}${tr(" من ")}${n}`, chips }];
}
function sheetShare() {
  if (!scData()) return null;
  return [tr("بطاقة المشاركة"), `<div class="sc"><canvas id="sc-c" width="${SC_W}" height="${SC_H}" role="img" aria-label="${tr("بطاقة المشاركة")}"></canvas>${SH.c === 'week' ? `<div class="seg" role="group" aria-label="${tr("اسمك في البطاقة")}"><button type="button" data-act="sc-name" data-v="" data-fk="sc-n1" aria-pressed="${!SH.anon}">${tr("مع اسمي")}</button><button type="button" data-act="sc-name" data-v="1" data-fk="sc-n0" aria-pressed="${!!SH.anon}">${tr("بدون اسمي")}</button></div>` : ''}<p class="note">${tr("الصورة تنعمل على جهازك، وما تنرسل إلا إذا شاركتها أنت.")}</p></div>`,
    `<button type="button" class="btn ${scCan() ? 'btn-ghost' : 'btn-primary'}" data-act="sc-save" data-fk="sc-save">${tr("تنزيل الصورة")}</button>${scCan() ? `<button type="button" class="btn btn-primary" data-act="sc-send" data-fk="sc-send">${tr("مشاركة")}</button>` : ''}`];
}
const scCan = () => { try { return !!navigator.canShare && navigator.canShare({ files:[new File(['x'], 'a.png', { type:'image/png' })] }); } catch (e) { return false; } };
/* the picture is prepared beforehand, because phones open the share list only right after a tap */
async function scDraw() {
  const cv = $('#sc-c'), d = cv && scData(), run = ++SC_RUN;
  if (!d) return;
  SC_BLOB = null;
  const go = () => { const c = cv.getContext('2d'); c.reset ? c.reset() : c.clearRect(0, 0, SC_W, SC_H); c.direction = IS_EN ? 'ltr' : 'rtl'; d[0](c, d[1]); };
  go();
  try { await Promise.race([Promise.all([400, 500, 600].map(w => document.fonts.load(scFont(60, w), 'نسيج 123 Naseej'))), sleep(3000)]); } catch (e) { hush(e); }
  if (run !== SC_RUN || !cv.isConnected) return;
  go();
  const b = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (run === SC_RUN) SC_BLOB = b;
}
async function scOut(send) {
  if (!SC_BLOB) { toast(tr("لحظة، الصورة تتجهز.")); return; }
  try {
    if (send) await navigator.share({ files:[new File([SC_BLOB], 'naseej.png', { type:'image/png' })] });
    else { await saveFile('naseej.png', SC_BLOB, 'image/png'); toast(tr("نزلت الصورة")); }
  } catch (e) { if (!e || e.name !== 'AbortError' && e.code !== 'declined') toast(tr("تعذّر تنزيل الملف هنا.")); }
}
