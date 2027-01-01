'use strict';
/* ================= prayer times (computed on the device, nothing is sent anywhere) ================= */
const PRAYERS = [['fajr',tr("الفجر")], ['dhuhr',tr("الظهر")], ['asr',tr("العصر")], ['maghrib',tr("المغرب")], ['isha',tr("العشاء")]];
const PRAYER_NAME = Object.fromEntries(PRAYERS);
const PT_SHOW = [['fajr',tr("الفجر")], ['sunrise',tr("الشروق")], ['dhuhr',tr("الظهر")], ['asr',tr("العصر")], ['maghrib',tr("المغرب")], ['isha',tr("العشاء")]];
const PT_METHODS = {
  makkah: [tr("أم القرى (السعودية)"), { fajr:18.5, ishaMin:90, ramadan:120 }],
  mwl: [tr("رابطة العالم الإسلامي"), { fajr:18, isha:17 }],
  egypt: [tr("الهيئة المصرية العامة للمساحة"), { fajr:19.5, isha:17.5 }],
  gulf: [tr("الخليج"), { fajr:19.5, ishaMin:90 }],
  kuwait: [tr("الكويت"), { fajr:18, isha:17.5 }],
  qatar: [tr("قطر"), { fajr:18, ishaMin:90 }],
  uae: [tr("الإمارات"), { fajr:18.2, isha:18.2 }],
  jordan: [tr("الأردن"), { fajr:18, isha:18 }],
  turkey: [tr("تركيا (ديانت)"), { fajr:18, isha:17 }],
  karachi: [tr("جامعة العلوم الإسلامية بكراتشي"), { fajr:18, isha:18 }],
  isna: [tr("أمريكا الشمالية (ISNA)"), { fajr:15, isha:15 }],
  singapore: [tr("سنغافورة وماليزيا وإندونيسيا"), { fajr:20, isha:18 }],
  france: [tr("فرنسا (UOIF)"), { fajr:12, isha:12 }],
  morocco: [tr("المغرب"), { fajr:19, isha:17 }],
  algeria: [tr("الجزائر"), { fajr:18, isha:17 }],
  tunisia: [tr("تونس"), { fajr:18, isha:18 }],
  tehran: [tr("طهران"), { fajr:17.7, isha:14, maghrib:4.5 }]
};
/* [id, name, lat, lng, method] */
const PT_CITIES = [
  ['riyadh',tr("الرياض"),24.7136,46.6753,'makkah'], ['jeddah',tr("جدة"),21.4858,39.1925,'makkah'], ['makkah',tr("مكة المكرمة"),21.3891,39.8579,'makkah'],
  ['madinah',tr("المدينة المنورة"),24.5247,39.5692,'makkah'], ['dammam',tr("الدمام"),26.4207,50.0888,'makkah'], ['khobar',tr("الخبر"),26.2172,50.1971,'makkah'],
  ['ahsa',tr("الأحساء"),25.3833,49.5833,'makkah'], ['taif',tr("الطائف"),21.2703,40.4158,'makkah'], ['buraidah',tr("بريدة"),26.3260,43.9750,'makkah'],
  ['hail',tr("حائل"),27.5114,41.7208,'makkah'], ['tabuk',tr("تبوك"),28.3835,36.5662,'makkah'], ['abha',tr("أبها"),18.2164,42.5053,'makkah'],
  ['khamis',tr("خميس مشيط"),18.3060,42.7290,'makkah'], ['jazan',tr("جازان"),16.8892,42.5511,'makkah'], ['najran',tr("نجران"),17.5650,44.2289,'makkah'],
  ['yanbu',tr("ينبع"),24.0895,38.0618,'makkah'], ['baha',tr("الباحة"),20.0129,41.4677,'makkah'], ['sakaka',tr("سكاكا"),29.9697,40.2064,'makkah'],
  ['arar',tr("عرعر"),30.9753,41.0381,'makkah'], ['jubail',tr("الجبيل"),27.0046,49.6460,'makkah'], ['qurayyat',tr("القريات"),31.3317,37.3428,'makkah'],
  ['dubai',tr("دبي"),25.2048,55.2708,'uae'], ['abudhabi',tr("أبوظبي"),24.4539,54.3773,'uae'], ['sharjah',tr("الشارقة"),25.3463,55.4209,'uae'],
  ['kuwait',tr("الكويت"),29.3759,47.9774,'kuwait'], ['doha',tr("الدوحة"),25.2854,51.5310,'qatar'], ['manama',tr("المنامة"),26.2285,50.5860,'gulf'],
  ['muscat',tr("مسقط"),23.5880,58.3829,'gulf'], ['amman',tr("عمّان"),31.9454,35.9284,'jordan'], ['cairo',tr("القاهرة"),30.0444,31.2357,'egypt'],
  ['alexandria',tr("الإسكندرية"),31.2001,29.9187,'egypt'], ['baghdad',tr("بغداد"),33.3152,44.3661,'mwl'], ['damascus',tr("دمشق"),33.5138,36.2765,'mwl'],
  ['beirut',tr("بيروت"),33.8938,35.5018,'mwl'], ['jerusalem',tr("القدس"),31.7683,35.2137,'mwl'], ['sanaa',tr("صنعاء"),15.3694,44.1910,'makkah'],
  ['khartoum',tr("الخرطوم"),15.5007,32.5599,'egypt'], ['tripoli',tr("طرابلس"),32.8872,13.1913,'egypt'], ['tunis',tr("تونس"),36.8065,10.1815,'tunisia'],
  ['algiers',tr("الجزائر"),36.7538,3.0588,'algeria'], ['casablanca',tr("الدار البيضاء"),33.5731,-7.5898,'morocco'], ['rabat',tr("الرباط"),34.0209,-6.8416,'morocco'],
  ['istanbul',tr("إسطنبول"),41.0082,28.9784,'turkey'], ['karachi',tr("كراتشي"),24.8607,67.0011,'karachi'], ['kualalumpur',tr("كوالالمبور"),3.1390,101.6869,'singapore'],
  ['jakarta',tr("جاكرتا"),-6.2088,106.8456,'singapore'], ['london',tr("لندن"),51.5074,-0.1278,'mwl'], ['paris',tr("باريس"),48.8566,2.3522,'france'],
  ['berlin',tr("برلين"),52.5200,13.4050,'mwl'], ['newyork',tr("نيويورك"),40.7128,-74.0060,'isna'], ['toronto',tr("تورنتو"),43.6532,-79.3832,'isna'],
  ['sydney',tr("سيدني"),-33.8688,151.2093,'mwl']
];
const PT_CITY = Object.fromEntries(PT_CITIES.map(c => [c[0], c]));
function ptCfg() {
  let o = null;
  try { o = JSON.parse(localStorage.getItem('naseej.pray') || 'null'); } catch (e) { hush(e); }
  if (!o || typeof o !== 'object') return null;
  const lat = +o.lat, lng = +o.lng;
  if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180) || (!lat && !lng)) return null;
  const adj = {};
  PRAYERS.forEach(([p]) => { adj[p] = Math.max(-30, Math.min(30, parseInt(o.adj && o.adj[p], 10) || 0)); });
  return { lat, lng, city: PT_CITY[o.city] ? o.city : '', method: PT_METHODS[o.method] ? o.method : 'auto', asr: o.asr === 'hanafi' ? 'hanafi' : 'std', adj };
}
function ptSave(o) { try { if (o) localStorage.setItem('naseej.pray', JSON.stringify(o)); else localStorage.removeItem('naseej.pray'); } catch (e) { hush(e); } ptCache = {}; }
function ptNearest(lat, lng) {
  let best = null, bd = Infinity;
  PT_CITIES.forEach(c => { const d = (c[2] - lat) ** 2 + ((c[3] - lng) * Math.cos(lat * Math.PI / 180)) ** 2; if (d < bd) { bd = d; best = c; } });
  return best;
}
const ptMethodOf = c => c.method !== 'auto' ? c.method : (PT_CITY[c.city] || ptNearest(c.lat, c.lng) || [0, 0, 0, 0, 'mwl'])[4];
const F_HMON = mkFmt(['en-u-ca-islamic-umalqura-nu-latn', 'en-u-ca-islamic-nu-latn'], { month:'numeric' });
const isRamadan = k => { try { return F_HMON && +F_HMON.format(parseKey(k)).replace(/\D/g, '') === 9; } catch (e) { return false; } };
let ptCache = {};
/* standard astronomical method: sun declination and equation of time, then hour angles for each prayer */
function ptCompute(k, c) {
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const sin = x => Math.sin(x * D2R), cos = x => Math.cos(x * D2R), tan = x => Math.tan(x * D2R);
  const asin = x => Math.asin(x) * R2D, acos = x => Math.acos(x) * R2D, atan2 = (y, x) => Math.atan2(y, x) * R2D;
  const fix = (a, b) => { a -= b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const dt = parseKey(k);
  let y = dt.getFullYear(), m = dt.getMonth() + 1; const d = dt.getDate();
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 - c.lng / (15 * 24);
  const sun = t => {
    const D = jd + t - 2451545.0;
    const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * sin(g) + 0.020 * sin(2 * g), 360), e = 23.439 - 0.00000036 * D;
    const RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
    return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - RA };
  };
  const noon = t => fix(12 - sun(t).eqt, 24);
  const angle = (a, t, before) => {
    const s = sun(t), v = (-sin(a) - sin(s.decl) * sin(c.lat)) / (cos(s.decl) * cos(c.lat));
    if (v < -1 || v > 1) return NaN;
    const T = acos(v) / 15;
    return noon(t) + (before ? -T : T);
  };
  const asrT = (f, t) => { const s = sun(t); const a = -Math.atan(1 / (f + tan(Math.abs(c.lat - s.decl)))) * R2D; return angle(a, t); };
  const M = PT_METHODS[ptMethodOf(c)][1], af = c.asr === 'hanafi' ? 2 : 1;
  let T = { fajr:5, sunrise:6, dhuhr:12, asr:13, maghrib:18, isha:18 };
  for (let i = 0; i < 2; i++) {
    const p = {}; for (const x in T) p[x] = (isNaN(T[x]) ? 12 : T[x]) / 24;
    T = { fajr:angle(M.fajr, p.fajr, true), sunrise:angle(0.833, p.sunrise, true), dhuhr:noon(p.dhuhr), asr:asrT(af, p.asr),
      maghrib:angle(M.maghrib || 0.833, p.maghrib), isha:M.ishaMin ? NaN : angle(M.isha, p.isha) };
  }
  const sunset = M.maghrib ? angle(0.833, 18 / 24) : T.maghrib;
  if (M.ishaMin) T.isha = T.maghrib + (isRamadan(k) && M.ramadan ? M.ramadan : M.ishaMin) / 60;
  /* high latitudes: keep Fajr and Isha within the night (angle-based portion) */
  const night = fix(T.sunrise - sunset, 24);
  if (!isNaN(night)) {
    const fp = M.fajr / 60 * night;
    if (isNaN(T.fajr) || fix(T.sunrise - T.fajr, 24) > fp) T.fajr = T.sunrise - fp;
    if (!M.ishaMin) { const ip = M.isha / 60 * night; if (isNaN(T.isha) || fix(T.isha - sunset, 24) > ip) T.isha = sunset + ip; }
  }
  const tz = -new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 12).getTimezoneOffset() / 60;
  const out = {};
  for (const x in T) {
    if (isNaN(T[x])) { out[x] = null; continue; }
    let h = T[x] + tz - c.lng / 15 + (x === 'dhuhr' ? 1 / 60 : 0);
    out[x] = Math.round(fix(h, 24) * 60 + (c.adj[x] || 0)) % 1440;
  }
  return out;
}
function prayTimes(k) {
  const c = ptCfg();
  if (!c) return null;
  if (!ptCache[k]) ptCache[k] = ptCompute(k, c);
  return ptCache[k];
}
const fmtMin = m => fmtTime(hm(m));
/* the minute of the day a habit linked to a prayer is due, or null */
function habitPrayMin(h, k) {
  if (!h.pray) return null;
  const pt = prayTimes(k);
  if (!pt || pt[h.pray] == null) return null;
  return Math.max(0, Math.min(1439, pt[h.pray] + (h.poff || 0)));
}
function prayRelText(p, off) {
  const nm = PRAYER_NAME[p] || '';
  if (IS_EN) { if (!off) return 'At ' + nm + ' adhan'; const n = Math.abs(off); return (n === 60 ? '1 hour' : n === 120 ? '2 hours' : n + ' min') + (off < 0 ? ' before ' : ' after ') + nm; }
  if (!off) return tr("عند أذان ") + nm;
  const n = Math.abs(off), d = n === 60 ? tr("ساعة") : n === 120 ? tr("ساعتين") : n + (n >= 3 && n <= 10 ? tr(" دقائق") : tr(" دقيقة"));
  return (off < 0 ? tr("قبل ") : tr("بعد ")) + nm + tr(" بـ") + d;
}
const PT_OFFS = [-30, -15, -10, 0, 5, 10, 15, 20, 30, 45, 60, 120];
function prayStrip(k) {
  const pt = prayTimes(k);
  if (!pt) return '';
  const isT = k === todayKey(), nowM = new Date().getHours() * 60 + new Date().getMinutes();
  const next = isT ? (PT_SHOW.find(([p]) => p !== 'sunrise' && pt[p] != null && pt[p] > nowM) || [''])[0] : '';
  return `<div class="pt-strip" role="list" aria-label="${tr("مواقيت الصلاة")}">${PT_SHOW.map(([p, n]) => pt[p] == null ? '' : `<span role="listitem" class="pt-i${p === next ? ' is-next' : ''}${p === 'sunrise' ? ' is-sun' : ''}"><span>${n}</span><b>${esc(fmtMin(pt[p]))}</b></span>`).join('')}</div>`;
}
function sheetPray() {
  const c = ptCfg();
  if (!c) return [tr("مواقيت الصلاة"), `<p class="note">${tr("تُحسب المواقيت على جهازك حسب موقعك وطريقة الحساب المعتمدة في بلدك، وتتغيّر تلقائياً كل يوم. بعدها يمكن ربط أي عادة بصلاة، مثل «بعد الفجر بـ 10 دقائق»، فيتحرك تذكيرها مع الوقت.")}</p>
    <div class="row-btns"><button type="button" class="btn btn-primary btn-sm" data-act="pt-locate" data-fk="pt-locate">${tr("📍 استخدام موقعي")}</button></div>
    <label class="field" style="margin-top:12px"><span class="lbl">${tr("أو اختر مدينتك")}</span><select class="inp" id="pt-city" data-fk="pt-city"><option value="">${tr("اختر مدينة…")}</option>${PT_CITIES.map(x => `<option value="${x[0]}">${x[1]}</option>`).join('')}</select></label>
    <p class="note">${tr("موقعك يبقى على هذا الجهاز فقط، ولا يُرسل إلى أي خادم.")}</p>`];
  const pt = prayTimes(todayKey()), m = ptMethodOf(c);
  const place = c.city ? PT_CITY[c.city][1] : tr("موقعي الحالي (قرب ") + ptNearest(c.lat, c.lng)[1] + ')';
  return [tr("مواقيت الصلاة"), `
    <p class="note">${esc(place)} · ${esc(PT_METHODS[m][0])}</p>
    <div class="pt-grid">${PT_SHOW.map(([p, n]) => pt[p] == null ? '' : `<div class="pt-c"><span>${n}</span><b>${esc(fmtMin(pt[p]))}</b></div>`).join('')}</div>
    <label class="field"><span class="lbl">${tr("المدينة")}</span><select class="inp" id="pt-city" data-fk="pt-city">${c.city ? '' : ("<option value=\"\" selected>" + tr("موقعي الحالي") + "</option>")}${PT_CITIES.map(x => `<option value="${x[0]}"${c.city === x[0] ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label>
    <div class="row-btns" style="margin-top:6px"><button type="button" class="btn btn-ghost btn-sm" data-act="pt-locate" data-fk="pt-locate">${tr("📍 تحديث موقعي")}</button></div>
    <label class="field"><span class="lbl">${tr("طريقة الحساب")}</span><select class="inp" id="pt-method" data-fk="pt-method"><option value="auto"${c.method === 'auto' ? ' selected' : ''}>${tr("تلقائي حسب البلد (")}${esc(PT_METHODS[ptMethodOf({ ...c, method:'auto' })][0])})</option>${Object.entries(PT_METHODS).map(([id, x]) => `<option value="${id}"${c.method === id ? ' selected' : ''}>${x[0]}</option>`).join('')}</select></label>
    <fieldset class="field"><legend class="lbl">${tr("صلاة العصر")}</legend><div class="seg"><button type="button" data-act="pt-asr" data-v="std" data-fk="pt-asr-std" aria-pressed="${c.asr === 'std'}">${tr("الجمهور")}</button><button type="button" data-act="pt-asr" data-v="hanafi" data-fk="pt-asr-hanafi" aria-pressed="${c.asr === 'hanafi'}">${tr("الحنفي")}</button></div></fieldset>
    <details class="pt-adj"${S.ui.ptAdj ? ' open' : ''}><summary data-act="pt-adj-toggle">${tr("تعديل بالدقائق ليطابق مسجد حيّك")}</summary><div class="pt-adj-g">${PRAYERS.map(([p, n]) => `<label class="field"><span class="lbl">${n}</span><input class="inp" type="number" inputmode="numeric" min="-30" max="30" step="1" id="pt-adj-${p}" data-ptadj="${p}" data-fk="pt-adj-${p}" value="${c.adj[p] || 0}"></label>`).join('')}</div></details>
    <p class="note">${tr("المواقيت محسوبة فلكياً وقد تختلف دقيقة أو دقيقتين عن تقويم مسجدك. موقعك يبقى على هذا الجهاز فقط.")}</p>
    <div class="row-btns"><button type="button" class="btn btn-ghost btn-sm" data-act="pt-off" data-fk="pt-off">${tr("إيقاف مواقيت الصلاة")}</button></div>`];
}
function ptRaw() { try { return JSON.parse(localStorage.getItem('naseej.pray') || 'null') || {}; } catch (e) { return {}; } }
function ptSetCity(id) {
  const x = PT_CITY[id];
  if (!x) return;
  const o = ptRaw();
  ptSave({ ...o, lat:x[2], lng:x[3], city:id, method:o.method || 'auto', asr:o.asr || 'std' });
  render();
  toast(tr("مواقيت الصلاة: ") + x[1]);
}
function ptLocate() {
  if (!navigator.geolocation) { toast(tr("تحديد الموقع غير مدعوم هنا. اختر مدينتك من القائمة.")); return; }
  toast(tr("جارٍ تحديد موقعك…"));
  navigator.geolocation.getCurrentPosition(pos => {
    const o = ptRaw();
    const lat = Math.round(pos.coords.latitude * 1000) / 1000, lng = Math.round(pos.coords.longitude * 1000) / 1000;
    ptSave({ ...o, lat, lng, city:'', method:o.method || 'auto', asr:o.asr || 'std' });
    render();
    toast(tr("حُدّد موقعك قرب ") + ptNearest(lat, lng)[1]);
  }, () => toast(tr("تعذّر تحديد الموقع. اختر مدينتك من القائمة.")), { enableHighAccuracy:false, timeout:15000, maximumAge:600000 });
}
