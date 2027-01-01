'use strict';
/* ================= building zone: focus sessions raise buildings across eight regions ================= */
const BZG = {"RG":[["القصيم","#C9870F","138.0 229.7L152.1 214.2L169.7 194.8L197.8 200.6L192.6 220.0L173.2 243.3L146.8 247.2",[176.7,218.1],"palm,tent,bassam,watch","watch",38],["حائل","#8A5A3A","97.5 181.2L123.9 167.7L159.1 161.8L182.0 175.4L197.8 200.6L169.7 194.8L152.1 214.2L138.0 229.7L115.1 225.9L104.6 208.4",[132.7,196.8],"souq,jubbah,qishla,aarif","qishla",32],["الشمال","#5C7330","-16.9 214.2L44.7 214.2L79.9 194.8L97.5 181.2L123.9 167.7L159.1 161.8L182.0 175.4L220.7 154.1L220.7 82.3L-16.9 82.3",[104.6,142.4],"well,marid,zaabal,tabuk","marid",44],["المدينة والعُلا","#A85327","35.9 280.2L88.7 280.2L106.3 272.4L127.4 264.7L152.1 264.7L146.8 247.2L138.0 229.7L115.1 225.9L104.6 208.4L97.5 181.2L79.9 194.8L44.7 214.2L-16.9 214.2",[94,237.5],"train,maraya,eleph,rock","eleph",42],["مكة وجدة","#2F7F79","35.9 280.2L88.7 280.2L106.3 272.4L127.4 264.7L152.1 264.7L162.6 284.1L169.7 311.2L148.6 322.9L134.5 330.6L127.4 346.1L116.9 357.8L71.1 363.6",[127.4,297.6],"gate,hijaz,fount,shubra","hijaz",44],["الجنوب","#4F6D8F","71.1 363.6L116.9 357.8L127.4 346.1L134.5 330.6L148.6 322.9L169.7 311.2L192.6 328.7L211.9 342.3L234.8 334.5L273.5 344.2L282.3 412.1L106.3 431.5",[180.2,357.8],"hut,sawani,asir,castle,theeain","asir",44],["الشرقية","#274B87","220.7 154.1L182.0 175.4L197.8 200.6L217.2 192.9L240.1 218.1L252.4 241.4L252.4 276.3L240.1 305.4L234.8 334.5L273.5 344.2L282.3 412.1L423.1 412.1L423.1 140.5",[292.9,297.6],"boat,tarout,dome,bridge","boat",46],["الرياض","#A8292B","197.8 200.6L217.2 192.9L240.1 218.1L252.4 241.4L252.4 276.3L240.1 305.4L234.8 334.5L211.9 342.3L192.6 328.7L169.7 311.2L162.6 284.1L152.1 264.7L146.8 247.2L173.2 243.3L192.6 220.0",[210.2,291.8],"mud,mosque,water,masmak,salwa,faisal,tower","masmak",50]],"kp":"M17.4 152.9L37.2 156.0L44.7 150.2L62.3 140.5L65.3 133.9L71.1 130.8L53.5 111.4L88.7 101.7L92.2 98.8L113.4 102.7L139.8 117.4L189.4 156.0L222.0 158.0L237.6 159.9L241.8 169.0L254.5 168.8L261.2 185.1L270.0 189.8L273.0 196.8L285.0 204.7L286.0 212.7L284.3 219.3L286.5 225.9L291.6 231.1L293.9 237.5L296.6 242.3L301.9 246.0L306.8 244.7L310.1 252.0L310.8 256.7L317.5 276.3L370.3 286.0L373.8 281.9L382.1 295.7L370.3 334.5L317.5 353.9L266.8 361.3L250.3 370.0L237.8 390.4L229.5 393.7L225.1 387.3L218.4 388.2L201.4 386.3L198.2 384.4L177.8 384.7L173.0 386.5L165.8 381.4L161.2 391.0L163.0 399.1L155.2 405.3L153.0 397.2L147.7 391.1L146.3 383.6L137.1 376.6L127.8 360.3L122.9 344.4L110.7 331.2L102.8 327.9L91.2 309.5L89.1 295.9L90.0 284.4L79.7 262.9L71.5 255.3L62.0 251.3L56.2 240.2L57.2 235.9L52.3 225.9L47.2 221.4L40.3 207.0L29.6 191.3L20.6 178.1L11.8 178.1L14.6 167.5L15.3 160.7z"};
const BZN = { palm:tr("النخلة"), tent:tr("بيت الشعر"), bassam:tr("بيت البسّام"), watch:tr("برج المرقب"), souq:tr("السوق الشعبي"), jubbah:tr("نقوش جُبّة"), qishla:tr("قصر القشلة"), aarif:tr("قلعة أعيرف"), well:tr("البئر"), marid:tr("قلعة مارد"), zaabal:tr("قلعة زعبل"), tabuk:tr("قلعة تبوك"), gate:tr("بوابة البلد"), hijaz:tr("بيت الرواشين"), fount:tr("نافورة جدة"), shubra:tr("قصر شبرا"), hut:tr("العشّة"), sawani:tr("السواني"), asir:tr("بيت عسير"), castle:tr("حصن الجبل"), theeain:tr("قرية ذي عين"), boat:tr("السنبوك"), tarout:tr("قلعة تاروت"), dome:tr("قصر إبراهيم"), bridge:tr("جسر الملك فهد"), train:tr("محطة سكة الحجاز"), maraya:tr("قاعة مرايا"), eleph:tr("جبل الفيل"), rock:tr("صخرة العُلا"), mud:tr("بيت الطين"), mosque:tr("المسجد الطيني"), water:tr("برج المياه"), masmak:tr("قصر المصمك"), salwa:tr("حي الطريف"), faisal:tr("برج الفيصلية"), tower:tr("برج المملكة") };
const BZM = {};
[[30, 'palm tent well sawani hut'], [60, 'bassam watch souq jubbah gate boat mud mosque water'], [180, 'qishla aarif marid zaabal tabuk hijaz fount shubra asir castle tarout dome train maraya'], [300, 'theeain bridge eleph rock masmak salwa faisal tower']].forEach(([m, l]) => l.split(' ').forEach(k => { BZM[k] = m; }));
const BZK = Object.keys(BZM);
/* id, name, buildings in order, columns of the town, which building stands on which plot (back to front) */
const BZR = [
  ['qas', tr("القصيم"), 'palm tent bassam watch', 2, 'watch bassam tent palm'],
  ['hail', tr("حائل"), 'souq jubbah qishla aarif', 2, 'aarif qishla jubbah souq'],
  ['north', tr("الشمال"), 'well marid zaabal tabuk', 2, 'zaabal marid tabuk well'],
  ['mad', tr("المدينة والعُلا"), 'train maraya eleph rock', 2, 'rock eleph train maraya'],
  ['mak', tr("مكة وجدة"), 'gate hijaz fount shubra', 2, 'fount shubra hijaz gate'],
  ['south', tr("الجنوب"), 'hut sawani asir castle theeain', 3, 'castle asir sawani theeain hut -'],
  ['east', tr("الشرقية"), 'boat tarout dome bridge', 2, 'bridge dome tarout boat'],
  ['riy', tr("الرياض"), 'mud mosque water masmak salwa faisal tower', 3, 'tower faisal salwa water masmak - mosque mud -']
].map(([id, nm, l, w, g], i) => ({ id, nm, l:l.split(' '), w, g:g.split(' '), c:BZG.RG[i][1], d:BZG.RG[i][2], p:BZG.RG[i][3], ic:BZG.RG[i][5], z:BZG.RG[i][6] }));
const BZO = Object.fromEntries(BZR.map(r => [r.id, r])), bzRegOf = k => BZR.find(r => r.l.includes(k));
const BZ_DECO = [['palms', '🌴', tr("نخيل إضافي"), 15], ['camel', '🐪', tr("قافلة إبل"), 25], ['lamp', '🏮', tr("فوانيس"), 35], ['birds', '🦅', tr("صقور في السماء"), 45], ['fire', '🔥', tr("شبّة نار"), 60]];
const bzInt = (v, a, b) => Math.min(b, Math.max(a, Math.round(+v) || 0));
function normBz(o) {
  if (!o || typeof o !== 'object') return null;
  const b = {}, mo = {};
  BZK.forEach(k => { const x = o.b && o.b[k]; if (x && typeof x === 'object') b[k] = { s:bzInt(x.s, 0, BZM[k] * 60), l:bzInt(x.l, 0, 999), t:bzInt(x.t, 0, 3) }; });
  Object.entries(o.mo && typeof o.mo === 'object' ? o.mo : {}).forEach(([m, v]) => { if (/^\d{4}-\d{2}$/.test(m)) mo[m] = bzInt(v, 0, 9e6); });
  return { st:KEY_RE.test(o.st) ? o.st : todayKey(), b, mo, tot:bzInt(o.tot, 0, 9e8), sp:bzInt(o.sp, 0, 1e6), dc:BZ_DECO.map(x => x[0]).filter(x => Array.isArray(o.dc) && o.dc.includes(x)), last:BZM[o.last] ? o.last : '' };
}
const bzGet = () => (S.profile && S.profile.bz) || normBz({});
function bzSet(fn) { const z = clone(bzGet()); fn(z); S.profile = { ...S.profile, bz:normBz(z) }; persist(['profile']); }
const bzB = (k, z) => (z || bzGet()).b[k] || { s:0, l:0, t:0 };
const bzNeed = k => BZM[k] * 60;
const bzRegDone = (r, z) => r.l.every(k => bzB(k, z).t > 0);
const bzOpen = (r, z) => r.id === 'qas' || bzRegDone(BZR[0], z);
const bzNext = (r, z) => bzOpen(r, z) ? r.l.find(k => !bzB(k, z).t) || null : null;
const bzState = (k, z) => { const r = bzRegOf(k); return bzB(k, z).t ? 'done' : bzNext(r, z) === k ? 'cur' : 'lock'; };
const bzCount = z => BZK.filter(k => bzB(k, z).t > 0).length;
const bzStars = z => BZK.reduce((n, k) => n + bzB(k, z).t, 0);
/* the building to suggest: the last one worked on, else the next in its region, else the next anywhere */
function bzCur(z) {
  z = z || bzGet();
  if (z.last && (bzState(z.last, z) === 'cur' || (bzB(z.last, z).t && bzB(z.last, z).s))) return z.last;
  const r = z.last && bzRegOf(z.last), n = r && bzNext(r, z);
  return n || BZR.map(x => bzNext(x, z)).find(Boolean) || null;
}
function bzDur(sec, short) {
  const m = Math.max(0, Math.ceil(sec / 60)), h = Math.floor(m / 60), x = m % 60;
  if (IS_EN) return [h ? h + ' h' : '', x || !h ? x + ' min' : ''].filter(Boolean).join(' ');
  if (short) return h ? h + (x ? ':' + pad(x) : '') + ' س' : m + ' د';
  if (!h) return m === 1 ? 'دقيقة واحدة' : m === 2 ? 'دقيقتان' : m + (m >= 3 && m <= 10 ? ' دقائق' : ' دقيقة');
  const H = h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : h + (h <= 10 ? ' ساعات' : ' ساعة');
  return x ? H + ' و' + bzDur(x * 60) : H;
}
const BZ_ST = [tr("الأساس"), tr("الجدران"), tr("الأدوار العليا"), tr("اللمسات الأخيرة")];
const bzStage = p => BZ_ST[Math.min(3, Math.floor(p * 4))];
const bzBar = p => `<div class="bar bz-bar"><i style="width:${r2(p * 100)}%"></i></div>`;
/* ----- the running session ----- */
const BS_KEY = 'naseej.build', BS_AWAY = 60000;
let BS = null, BSW = null, BSR = null;
