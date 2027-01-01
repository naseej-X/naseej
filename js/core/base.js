'use strict';
/* ================= بيانات الملكية ================= */
const OWNER_NAME = "Abdullah HUDHUD";
const OWNER_YEAR = 2026;
const OWNERSHIP_ID = 'NSJ-8FCD-003C-29A5';

/* ================= إعدادات Firebase (من Project settings في Firebase) ================= */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBtX3ltTpDHvS074jsnkjC_pJbRNAHcGRs",
  authDomain: "nacej-6ed23.firebaseapp.com",
  projectId: "nacej-6ed23",
  appId: "1:958734166481:web:b2d2b569b847f7d707d8f0"
};
const AUTH_ON = !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);
const FB = { auth:null, fs:null, user:null };
let AUTH_PW = '';

/* ================= constants ================= */
const THREADS = [['madder',tr("أحمر")],['saffron',tr("زعفراني")],['indigo',tr("نيلي")],['olive',tr("زيتوني")],['teal',tr("فيروزي")],['plum',tr("أرجواني")],['ochre',tr("برتقالي")],['kohl',tr("داكن")]];
const THREAD_IDS = THREADS.map(t => t[0]);
const DAY_NAMES = [tr("الأحد"),tr("الاثنين"),tr("الثلاثاء"),tr("الأربعاء"),tr("الخميس"),tr("الجمعة"),tr("السبت")];
const DAY_SHORT = [tr("أحد"),tr("اثنين"),tr("ثلاثاء"),tr("أربعاء"),tr("خميس"),tr("جمعة"),tr("سبت")];
const DAY_INIT = [tr("ح"),tr("ن"),tr("ث"),tr("ر"),tr("خ"),tr("ج"),tr("س")];
const TIMES = [['morning',tr("الصباح")],['noon',tr("الظهيرة")],['evening',tr("المساء")],['any',tr("أي وقت")]];
const TIME_NAME = Object.fromEntries(TIMES);
const ALL = [0,1,2,3,4,5,6];
const WORK = [0,1,2,3,4];
const HABIT_ICONS = ['📖','📚','✏️','🧠','💧','🚶','🏃','🏋️','🧘','🚴','🏊','🥗','🍎','🥛','☕','😴','🌙','🌅','☀️','🕌','📿','🤲','🌴','✨','📵','💻','🗓️','🎯','⏰','💰','✍️','🎨','🎸','🌿','🧹','🦷','💊','❤️','📞','🐪'];
const AV_ICONS = ['🦅','🐪','🦁','🐎','🐆','🦉','🐢','🦋','🌴','🌵','🌙','⭐','☀️','🌊','🔥','⚡','🍀','🌸','🌻','🎯','📚','🧠','🎧','☕'];
const MAX_PROFILES = 10;
const PID_RE = /^(main|p[a-z0-9]{4,12})$/;

const PROFILES = [
  {id:'study', icon:'🎓', name:tr("دراسة"), desc:tr("مذاكرة منتظمة وتركيز ونوم كافٍ"), habits:[
    {name:tr("مراجعة محاضرات اليوم"), icon:'📚', color:'indigo', days:WORK, time:'evening'},
    {name:tr("حل تمارين ومسائل"), icon:'✏️', color:'saffron', days:WORK, time:'evening'},
    {name:tr("قراءة 20 دقيقة"), icon:'📖', color:'teal'},
    {name:tr("شرب الماء"), icon:'💧', color:'indigo', kind:'count', target:8, unit:tr("أكواب")},
    {name:tr("ساعة بلا جوال"), icon:'📵', color:'plum', time:'evening'},
    {name:tr("النوم قبل 12"), icon:'😴', color:'kohl', time:'evening'}
  ]},
  {id:'fitness', icon:'🏋️', name:tr("لياقة"), desc:tr("حركة يومية وتغذية ونوم يساعد الجسم"), habits:[
    {name:tr("تمرين 45 دقيقة"), icon:'🏋️', color:'madder', days:[0,2,4], time:'evening'},
    {name:tr("8000 خطوة"), icon:'🚶', color:'olive'},
    {name:tr("شرب الماء"), icon:'💧', color:'indigo', kind:'count', target:8, unit:tr("أكواب")},
    {name:tr("إطالة 10 دقائق"), icon:'🧘', color:'teal', time:'morning'},
    {name:tr("وجبات بلا سكر مضاف"), icon:'🥗', color:'ochre'},
    {name:tr("نوم 7 ساعات"), icon:'😴', color:'kohl', time:'evening'}
  ]},
  {id:'work', icon:'💼', name:tr("عمل وإنتاجية"), desc:tr("تخطيط وتركيز وحدود واضحة للعمل"), habits:[
    {name:tr("تخطيط اليوم"), icon:'🗓️', color:'saffron', days:WORK, time:'morning'},
    {name:tr("إنجاز أهم مهمة أولاً"), icon:'🎯', color:'madder', days:WORK, time:'morning'},
    {name:tr("تعلّم مهارة 30 دقيقة"), icon:'🧠', color:'indigo'},
    {name:tr("مشي قصير"), icon:'🚶', color:'olive', time:'noon'},
    {name:tr("إنهاء العمل في وقته"), icon:'⏰', color:'kohl', days:WORK, time:'evening'},
    {name:tr("ادخار مبلغ صغير"), icon:'💰', color:'ochre'}
  ]},
  {id:'wellness', icon:'🌿', name:tr("صحة وتوازن"), desc:tr("عادات بسيطة للجسم والبال"), habits:[
    {name:tr("شرب الماء"), icon:'💧', color:'indigo', kind:'count', target:8, unit:tr("أكواب")},
    {name:tr("5 دقائق تنفّس هادئ"), icon:'🌿', color:'teal', time:'morning'},
    {name:tr("فواكه وخضار"), icon:'🍎', color:'olive'},
    {name:tr("مشي 30 دقيقة"), icon:'🚶', color:'ochre'},
    {name:tr("كتابة 3 أشياء ممتن لها"), icon:'✍️', color:'plum', time:'evening'},
    {name:tr("النوم قبل 11"), icon:'😴', color:'kohl', time:'evening'}
  ]},
  {id:'faith', icon:'🕌', name:tr("عبادة وروحانيات"), desc:tr("ورد يومي وأذكار وصلاة في وقتها"), habits:[
    {name:tr("الصلوات في وقتها"), icon:'🕌', color:'teal', kind:'count', target:5, unit:tr("صلوات")},
    {name:tr("أذكار الصباح"), icon:'🌅', color:'saffron', time:'morning'},
    {name:tr("أذكار المساء"), icon:'🌙', color:'indigo', time:'evening'},
    {name:tr("ورد القرآن"), icon:'📖', color:'olive'},
    {name:tr("صلاة الوتر"), icon:'✨', color:'plum', time:'evening'},
    {name:tr("صيام الاثنين والخميس"), icon:'🌴', color:'ochre', days:[1,4]}
  ]},
  {id:'custom', icon:'🧶', name:tr("مخصص"), desc:tr("قائمة فارغة لعاداتك الخاصة"), habits:[]}
];

/* ================= utils ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const r2 = n => Math.round(n * 100) / 100;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const newId = () => 'h_' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
const pad = n => String(n).padStart(2, '0');
const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseKey = k => { const a = k.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const todayKey = () => keyOf(new Date());
const dowOf = k => parseKey(k).getDay();
const monthOf = k => k.slice(0, 7);
const addMonths = (mk, n) => { const a = mk.split('-'); const d = new Date(+a[0], +a[1] - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const daysIn = mk => { const a = mk.split('-'); return new Date(+a[0], +a[1], 0).getDate(); };
const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const IMG_RE = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/;
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function mkFmt(locs, opts) { for (const l of locs) { try { return new Intl.DateTimeFormat(l, opts); } catch (e) { hush(e); } } return null; }
const F_DAY_S = mkFmt([LOC + '-u-ca-gregory-nu-latn', LOC], {weekday:'short', day:'numeric', month:'short'});
const F_DAY = mkFmt([LOC + '-u-ca-gregory-nu-latn', LOC], {weekday:'long', day:'numeric', month:'long'});
const F_MSHORT = mkFmt([LOC + '-u-ca-gregory-nu-latn', LOC], {month:'short'});
const F_DATE = mkFmt([LOC + '-u-ca-gregory-nu-latn', LOC], {day:'numeric', month:'long'});
const F_MONTH = mkFmt([LOC + '-u-ca-gregory-nu-latn', LOC], {month:'long', year:'numeric'});
const F_HIJRI = mkFmt(IS_EN ? ['en-u-ca-islamic-umalqura-nu-latn', 'en-u-ca-islamic-nu-latn'] : ['ar-SA-u-ca-islamic-umalqura-nu-latn', 'ar-u-ca-islamic-umalqura-nu-latn', 'ar-u-ca-islamic-nu-latn'], {day:'numeric', month:'long', year:'numeric'});
const F_HIJRI_M = F_HIJRI && mkFmt(IS_EN ? ['en-u-ca-islamic-umalqura-nu-latn', 'en-u-ca-islamic-nu-latn'] : ['ar-SA-u-ca-islamic-umalqura-nu-latn', 'ar-u-ca-islamic-umalqura-nu-latn', 'ar-u-ca-islamic-nu-latn'], {month:'long', year:'numeric'});
const F_HIJRI_D = F_HIJRI && mkFmt([(IS_EN ? 'en' : 'ar-SA') + '-u-ca-islamic-umalqura-nu-latn'], {day:'numeric'});
const fmtK = (f, k) => { try { return f ? f.format(parseKey(k)) : k; } catch (e) { return k; } };
const fmtMonth = mk => { try { return F_MONTH.format(new Date(+mk.slice(0, 4), +mk.slice(5, 7) - 1, 1)); } catch (e) { return mk; } };

function daysAr(n) {
  if (n === 1) return tr("يوم واحد");
  if (n === 2) return tr("يومان");
  const r = n % 100;
  if (r >= 3 && r <= 10) return n + tr(" أيام");
  if (r >= 11 && r <= 99) return n + tr(" يوماً");
  return n + tr(" يوم");
}
const orderDays = ws => Array.from({length:7}, (_, i) => (ws + i) % 7);
const curWeekStart = () => S.profile ? (S.profile.weekStart || 0) : (S.ui.ob ? S.ui.ob.weekStart : 0);
function weeksAr(n) {
  if (n === 1) return tr("أسبوع واحد");
  if (n === 2) return tr("أسبوعان");
  const r = n % 100;
  return n + (r >= 3 && r <= 10 || IS_EN ? tr(" أسابيع") : r >= 11 ? ' أسبوعاً' : ' أسبوع');
}
const timesWk = n => IS_EN ? (n === 1 ? 'Once' : n === 2 ? 'Twice' : n + ' times') + ' a week' : (n === 1 ? 'مرة' : n === 2 ? 'مرتان' : n + ' مرات') + ' في الأسبوع';
function schedText(days) {
  const s = [...new Set(days)].sort((a, b) => a - b);
  const j = s.join(',');
  if (s.length === 7) return tr("كل يوم");
  if (j === '0,1,2,3,4') return tr("من الأحد إلى الخميس");
  if (j === '1,2,3,4,5') return tr("من الاثنين إلى الجمعة");
  if (j === '5,6') return tr("الجمعة والسبت");
  return orderDays(curWeekStart()).filter(d => s.includes(d)).map(d => DAY_NAMES[d]).join(tr("، "));
}
function habitMeta(h) {
  const parts = [h.wk ? timesWk(h.wk) : schedText(h.days || ALL)];
  if (h.time && h.time !== 'any' && !h.pray) parts.push(TIME_NAME[h.time]);
  if (h.kind === 'count') parts.push((tr("الهدف ") + (h.target || 1) + ' ' + (h.unit || '')).trim());
  if (h.pray) parts.push(prayRelText(h.pray, h.poff));
  else if (h.remind) parts.push(tr("تذكير ") + fmtTime(h.remind));
  return parts.join(tr("، "));
}

/* ================= icons ================= */
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="logo-a" d="M16 1.5L30.5 16 16 30.5 1.5 16z"/><path class="logo-m" d="M16 8.5L23.5 16 16 23.5 8.5 16z"/><path class="logo-e" d="M16 13l3 3-3 3-3-3z"/></svg>';
const TAB_ICON = {
  today:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3l9 9-9 9-9-9z"/><path d="M12 8.5l3.5 3.5-3.5 3.5-3.5-3.5z"/></svg>',
  goals:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l7-7M16.5 4.5V7.5h3"/></svg>',
  tasks:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>',
  calendar:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M12 13l1.6 1.6-1.6 1.6-1.6-1.6z"/></svg>',
  habits:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6h10M4 12h10M4 18h10"/><path d="M19 4.5l1.5 1.5L19 7.5 17.5 6zM19 10.5l1.5 1.5-1.5 1.5-1.5-1.5zM19 16.5l1.5 1.5-1.5 1.5-1.5-1.5z"/></svg>',
  stats:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M8.5 7l2 2-2 2-2-2zM15.5 7l2 2-2 2-2-2zM12 12.5l2.5 2.5-2.5 2.5-2.5-2.5z"/></svg>',
  home:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M12 11.500l2.500 2.500-2.500 2.500-2.500-2.500z"/></svg>',
  build:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 20.500V9h2.500V6.500H9V9h6V6.500h2.500V9H20v11.500z"/><path d="M9.500 20.500V16a2.500 2.500 0 0 1 5 0v4.500"/></svg>',
  more:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500"/></svg>',
  profile:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M18.4 5.6l-1.9 1.9M7.5 16.5l-1.9 1.9"/><circle cx="12" cy="12" r="6.4"/></svg>'
};
const SV = {
  find:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  prev:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg>',
  next:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>',
  plus:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>',
  up:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  down:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
  close:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  image:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 16l5-5 4 4 2.5-2.5 5 5"/><circle cx="15.5" cy="9.5" r="1.5"/></svg>',
  download:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>',
  upload:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 15.5V4.5M7 9l5-5 5 5M5 19.5h14"/></svg>',
  flame:'<svg class="flame" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.5 2.5c.6 3.2 4.8 5.3 4.8 10.4a5.3 5.3 0 0 1-10.6 0c0-2.6 1.4-4.3 2.6-5.4.2 1.7 1.1 2.8 2.4 3.2-.4-3.1-.1-5.7.8-8.2z"/></svg>'
};
const dia = (cx, cy, r, cls) => document.documentElement.dataset.skin === 'rings' ? `<circle class="${cls}" cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r * .82)}"/>` : `<polygon class="${cls}" points="${r2(cx)},${r2(cy - r)} ${r2(cx + r)},${r2(cy)} ${r2(cx)},${r2(cy + r)} ${r2(cx - r)},${r2(cy)}"/>`;
SV.steps = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 5.5l1 1 1.8-2M4 11.5l1 1 1.8-2M4 17.5l1 1 1.8-2"/></svg>';
SV.grip = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6v.01M9 12v.01M9 18v.01M15 6v.01M15 12v.01M15 18v.01" stroke-width="3" stroke-linecap="round"/></svg>';
SV.gear = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>';
SV.pen = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 19l1-4L16.5 4.5l3 3L9 18z"/></svg>';
SV.bell = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/></svg>';
SV.grid = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>';
SV.repeat = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 11V9a3 3 0 0 1 3-3h12M16 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H5M8 21l-3-3 3-3"/></svg>';
SV.timer = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 2.5h5M12 2.5V6"/></svg>';
if (IS_EN) { const t0 = SV.prev; SV.prev = SV.next; SV.next = t0; }
SV.chev = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
SV.users = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 19.5c1-3.3 3.4-5 6.5-5s5.5 1.7 6.5 5"/><circle cx="17" cy="9.5" r="2.8"/><path d="M16.5 14.6c2.4.2 4.2 1.8 5 4.4"/></svg>';
SV.eye = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>';
SV.eyeOff = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 3l18 18"/><path d="M10.6 5.6A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3.2 3.9M6.5 7.4C4 9.1 2.5 12 2.5 12S6 18.5 12 18.5c1.5 0 2.9-.4 4.1-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';

/* ================= state ================= */
const S = {
  all: {}, pid: 'main',
  ui: { tab:'home', day: todayKey(), follow: true, month: monthOf(todayKey()), stat:'all', ob: null, auth: { step:'start', mode:'signin', email:'', busy:false, err:'', info:'', showPw:false, fatal:false },
        bandPrev: null, bandIntro: false, fileFor: null, sel: {} },
  sync: { mode:'pending', loading:false, reason:'' }
};
/* the active profile's data is reached through S.profile / S.habits / S.logs */
const slot = () => S.all[S.pid] || (S.all[S.pid] = { profile:null, habits:[], logs:{}, events:[], inbox:[], goals:[] });
Object.defineProperty(S, 'profile', { get: () => slot().profile, set: v => { slot().profile = v; } });
Object.defineProperty(S, 'habits', { get: () => slot().habits, set: v => { slot().habits = v; } });
Object.defineProperty(S, 'logs', { get: () => slot().logs, set: v => { slot().logs = v; } });
const C = { db:null, uid:null, dl:null, dirty:new Set(), inflight:new Set(), failed:new Set(), unsynced:new Set(), srv:new Map(), base:new Map(), seen:new Map(), off:null, timer:0 };
const VERSION = '2.4';
const LS_PREFIX = 'naseej.v1:';
const LS_ACTIVE = 'naseej.active:';
const LS_THEME = 'naseej.theme';
const lsKey = () => LS_PREFIX + (C.uid || 'local');
const colPath = () => 'users/' + C.uid + '/data';
const activeKey = () => LS_ACTIVE + (C.uid || 'local');
