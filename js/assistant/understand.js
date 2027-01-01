'use strict';
/* ----- reading a sentence. Keywords are regular expressions so they work in both interface languages ----- */
const AS_DOW = [/^(ال|ل|لل|ب|بال)?احد$|^sundays?$|^sun$|^al7ad$|^ala7ad$/, /^(ال|ل|لل|ب|بال)?(اثنين|اتنين)$|^mondays?$|^mon$|^alethnain$/, /^(ال|ل|لل|ب|بال)?(ثلاثاء?|ثلثاء?|ثلوث)$|^tuesdays?$|^tues?$|^althulatha$/, /^(ال|ل|لل|ب|بال)?(اربعاء?|ربوع)$|^wednesdays?$|^wed$|^alarbe3a$/, /^(ال|ل|لل|ب|بال)?خميس$|^thursdays?$|^thu(rs?)?$|^alkhamees$|^al5amees$/, /^(ال|ل|لل|ب|بال)?جمعه$|^fridays?$|^fri$|^aljum3a$|^aljom3a$/, /^(ال|ل|لل|ب|بال)?سبت$|^saturdays?$|^sat$|^alsabt$/];
const AS_MON = [/^(يناير|كانون الثاني|jan(uary)?)$/, /^(فبراير|شباط|feb(ruary)?)$/, /^(مارس|اذار|mar(ch)?)$/, /^(ابريل|نيسان|apr(il)?)$/, /^(مايو|ايار|may)$/, /^(يونيو|يونيه|حزيران|june?)$/, /^(يوليو|يوليه|تموز|july?)$/, /^(اغسطس|aug(ust)?)$/, /^(سبتمبر|ايلول|sept?(ember)?)$/, /^(اكتوبر|oct(ober)?)$/, /^(نوفمبر|nov(ember)?)$/, /^(ديسمبر|dec(ember)?)$/];
const AS_HRS = [/^(ال|لل|ل|ب)?(وحده|واحده|واحد|اولي)$|^one$/, /^(ال|لل|ل|ب)?(ثنتين|اثنين|اثنتين|ثانيه)$|^two$/, /^(ال|لل|ل|ب)?(ثلاث|ثلاثه|ثلاته|ثالثه)$|^three$/, /^(ال|لل|ل|ب)?(اربع|اربعه|رابعه)$|^four$/, /^(ال|لل|ل|ب)?(خمس|خمسه|خامسه)$|^five$/, /^(ال|لل|ل|ب)?(ست|سته|سادسه)$|^six$/, /^(ال|لل|ل|ب)?(سبع|سبعه|سابعه)$|^seven$/, /^(ال|لل|ل|ب)?(ثمان|ثماني|ثمانيه|ثمنيه|ثامنه)$|^eight$/, /^(ال|لل|ل|ب)?(تسع|تسعه|تاسعه)$|^nine$/, /^(ال|لل|ل|ب)?(عشر|عشره|عاشره)$|^ten$/, /^(ال|لل|ل|ب)?(احدعشر?|حدعشر?|احداعشر|حاديه)$|^eleven$/, /^(ال|لل|ل|ب)?(اثنعشر?|اثناعشر?|ثنعشر?|ثانيهعشر)$|^twelve$/];
const AS_ORD = [/^(ال)?(اول|واحد)$/, /^(ال)?ثاني$/, /^(ال)?ثالث$/, /^(ال)?رابع$/, /^(ال)?خامس$/, /^(ال)?سادس$/, /^(ال)?سابع$/, /^(ال)?ثامن$/, /^(ال)?تاسع$/, /^(ال)?عاشر$/];
const AS_PER = [[/^(ص|صباحا?|الصباح|الصبح|صبح|بالصباح|الصباحيه|am|a\.m\.?|morning|alsob7|9ba7an)$/, 'am', 540], [/^(الفجر|فجرا|فجر|alfajr|dawn)$/, 'am', 300], [/^(الضحى|الضحي|ضحي)$/, 'am', 600], [/^(الظهر|ظهرا|ظهر|noon|al'?6uhr|aldhuhr|alduhr)$/, 'noon', 780], [/^(العصر|عصرا|عصر|afternoon|al3asr|3asr)$/, 'pm', 960], [/^(المغرب|مغربا|almaghrib|maghrib)$/, 'pm', 1110], [/^(العشاء?|م|مساءا?|المساء|المسا|مسا|pm|p\.m\.?|evening|al3isha|masa2an)$/, 'pm', 1200], [/^(الليل|ليلا|ليل|بالليل|بليل|night|alleel|bellail)$/, 'night', 1260]];
/* words typed in Latin letters, and a few English words, read as their Arabic meaning */
const AS_LAT = [[/^b[ou]+kra[h]?$|^bukrah$/, /بكره/], [/^(el|al)yo+m$/, /اليوم/], [/^ba3d$/, /بعد/], [/^3[ie]?nd[iy]$|^[ie]ndi$/, /عندي/], [/^w(e|i)?sh$|^[ei]e?sh$|^aysh$/, /وش/], [/^mata$|^mta$/, /متي/], [/^(el|al)?sa+3a[h]?$/, /الساعه/], [/^a?7a?[td]h?[ei]?f$|^e?7?thef$|^[aei]7[td]hef$|^imsa7$/, /احذف/], [/^a?dh?ee?f$|^a?6h?ee?f$/, /اضف/], [/^dhak+irni$|^thak+erni$|^zak+erni$/, /ذكرني/], [/^a?bi$|^abgha$|^abi$/, /ابي/], [/^mawa3ee?di?$|^mwa3ee?di?$/, /مواعيدي/], [/^maw3[ei]+d$/, /موعد/], [/^fa[dt]h?i$/, /فاضي/], [/^kam$/, /كم/], [/^a[jg]+el$|^ajjil$/, /اجل/], [/^khala9t$|^5ala9t$|^khallast$|^5l9t$/, /خلصت/], [/^el7een$|^al7een$|^al7in$/, /الان/], [/^[7h]o[t6]+[i]?$/, /حط/], [/^sa[jg]+il$/, /سجل/], [/^muhimma[h]?$|^mhmh$/, /مهمه/]].map(([a, b]) => [a, b.source]);
const AS_TEEN = [/^(احد|احدي|حد)\s?عشر?ه?$/, /^(اثنا?|اثنتا?|ثن)\s?عشر?ه?$/, /^(ثلاثه?|ثلاثت|ثلث)\s?ا?عشر?ه?$|^ثلاثطعشر?$|^ثلطعشر?$/, /^اربعه?\s?ا?عشر?ه?$|^اربعطعشر?$/, /^خمسه?\s?ا?عشر?ه?$|^خمسطعشر?$/, /^سته?\s?ا?عشر?ه?$|^ستطعشر?$|^سطعشر?$/, /^سبعه?\s?ا?عشر?ه?$|^سبعطعشر?$/, /^ثمانيه?\s?ا?عشر?ه?$|^ثمنطعشر?$|^ثمانطعشر?$/, /^تسعه?\s?ا?عشر?ه?$|^تسعطعشر?$/];
const AS_TENS = [/^(ال)?عشر(ين|ون)$/, /^(ال)?ثلاث(ين|ون)$/, /^(ال)?اربع(ين|ون)$/, /^(ال)?خمس(ين|ون)$/, /^(ال)?ست(ين|ون)$/, /^(ال)?سبع(ين|ون)$/, /^(ال)?ثمان(ين|ون)$/, /^(ال)?تسع(ين|ون)$/];
/* a whole word (or phrase) anywhere in a normalised sentence */
const asW = re => new RegExp('(^|[^\\p{L}\\d])(?:' + re.source + ')(?![\\p{L}\\d])', 'u');
const asPlain = s => String(s || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/([^\d\s.])\1{2,}/gu, '$1').replace(/[\u200e\u200f«»"“”]/g, ' ');
/* the text has no diacritics left, so arNorm() keeps its length and both can be cut at the same places */
function asDrop(s, W) { for (let g = 0; g < 12; g++) { const m = W.exec(arNorm(s)); if (!m) break; s = s.slice(0, m.index) + m[1] + ' ' + s.slice(m.index + m[0].length); } return s.replace(/[ \t]+/g, ' ').trim(); }
const AS_POL = asW(/ان شاء الله|باذن الله|من فضلك|من فضلكم|لو سمحت[ي]?|لوسمحت|لو تكرمت|لو ما عليك امر|ما عليك امر|تكف[يون]*|رجاء|ارجوك|بليز|الله ي(?:عافيك|سعدك|خليك|رضي عليك|وفقك|حفظك|عطيك العافيه)|يعطيك العافيه|عليك الله|برجاء|الرجاء|يرجي|عشاني|يا (?:اولي|نسيج|غالي|حلو|بعدي|قلبي|عسل|طيب|سيري|مساعد|مساعدي|روبوت|صديقي|اخوي|حبيبي)|ممكن|فضلا|حق(?:ي|تي|ك|نا|اتي)|ياليت|يا ليت|please|pls|plz|kindly|olly|hey naseej/);
const AS_LEAD = /^(?:طيب|اوكي|اوك|اوكيه|ok|okay|يلا|اسمع|اسمعني|بس|اها|ايوه|هلا والله|هلا|هلو|اهلا|اهلين|الو|هاي|مرحبا|السلام عليكم(?: ورحمه الله)?(?: وبركاته)?|سلام عليكم|سلام|حياك(?: الله)?|(?:صباح|مساء) (?:الخير|النور)|hi|hello|hey|good (?:morning|evening)|well|so|مهلا|اولي|اوللي|اليكسا|جوجل|قوقل|سيري|بيكسبي|olly|google|alexa|siri|ok google|hey google)(?=[\s،,.!]+\S)[\s،,.!]*/;
const AS_WANT = /^(?:هل )?(?:اقدر|تقدر|تقدري|يمكنك|هل يمكنك|بامكانك|ابي منك|ابيك|ابيكي|ابغاك|اتوقع منك|خلني|خليني|اسمح(?:وا|ي)? لي|واسمح(?:وا|ي)? لي|اتمني|ايغي|ابعي|ابا|ابغي منك|ابغيك|اريدك|ودي|ودي ان|بودي|ابي|ابغي|ابغا|اريد|نبي|احتاج|محتاج|محتاجه|can you|could you|can i|i want to|i would like to|i'd like to|i want|i need to|i need|would you)(?: ان| انك)?\s+/;
function asClean(txt) {
  let s = asPlain(txt).trim(), hi = false;
  s = s.replace(/[A-Za-z][A-Za-z0-9']*|\d+[A-Za-z][A-Za-z0-9']*/g, w => { const L = AS_LAT.find(x => x[0].test(w.toLowerCase())); return L ? L[1] : w; });
  const p = asDrop(s, AS_POL);
  if (p) s = p;
  for (let g = 0; g < 4; g++) { const m = AS_LEAD.exec(arNorm(s)) || AS_WANT.exec(arNorm(s)); if (!m) break; hi = true; s = s.slice(m[0].length).trim(); }
  /* "open the calendar and delete it" is about its second part; "I don't need milk, remove it" is about the milk */
  let n = arNorm(s), m = /^(?:شف|شوف|افتح|روح|دور|ارجع|ابحث|open|find|go to)\s+(?:لي |علي |الي |ع)?(.*?)\s+(?:و\s?|and )(احذف|امسح|شيل|الغي|ازل|حط|زيد|ضيف|اضف|ظيف|سوي|سجل|delete|remove|add)(ه|ها)?(?=\s|$)(.*)$/.exec(n);
  if (m) s = m[3] ? (/احذف/).source + ' ' + s.slice(m.index + n.indexOf(m[1]), n.indexOf(m[1]) + m[1].length) : s.slice(n.length - m[4].length - m[2].length);
  else if ((m = /^(?:ما احتاج|ما عاد احتاج|ما ابي|ما ابغي|لا اريد|i don'?t need)\s+(.+?)(?:\s+(?:امسحه|احذفه|امسحها|احذفها|شيله|شيلها|بعد كذا|بعد الان|any ?more).*)?$/.exec(n))) s = (/احذف/).source + ' ' + s.slice(n.indexOf(m[1]), n.indexOf(m[1]) + m[1].length);
  return { s:asCanon(s), hi };
}
/* the first word in one form: "you add", "add (f.)" and "add for me" are the same request */
const AS_CAN = [[/^و?[تنا]?(?:ضيف|ظيف|ضف|ظف|زود)(?:ي|ين|ون|لي|وا)?$/, /اضف/], [/^و?[تنا]?(?:حط|حطي|حطين|حطلي|ضع)$/, /حط/], [/^و?[تنا]?(?:سوي|سوين|سويلي|سوي لي|صنع|صنعي|عمل|عملي)$|^سولي$|^انشئي$/, /سوي/], [/^و?[تنا]?(?:ضبط|ضبطي|ضبطين|ضبطلي|عاير|عايري)$|^عايرلي$/, /اضبط/], [/^و?ت?(?:ذكرني|ذكريني|فكرني|فكريني)$/, /ذكرني/], [/^و?ت?(?:نبهني|نبهيني)$/, /نبهني/], [/^و?ت?(?:صحيني|قومني|قوميني)$/, /صحيني/],
  [/^و?[تنا]?(?:حذف|مسح|شيل|زيل|لغي|كنسل|ازيل|لغ|حذفي|مسحي|شيلي|زيلي|كنسلي|لغين|حذفين)$|^(?:شل|ازل|ازاله|انسي)$/, /احذف/], [/^و?[تنا]?(?:حذف|مسح|شيل|زيل|لغي|كنسل)(?:ه|ها|هم|يه|يها)$/, /احذفها/],
  [/^و?ت(?:غير|عدل|بدل|قدم|اخر|اجل|حول)(?:ي|ين)?$|^و?(?:غيري|عدلي|بدلي)$/, 0], [/^و?ت?نقل(?:ي|ين)?$/, /انقل/],
  [/^و?ت?(?:قولي|قول|قوللي|قولين|خبرني|خبريني|بلغني|بلغيني|علمني|علميني|اقرا|قرا|اقرالي|قراي|اقراي|سمي|سردي?|اسرد|اعرض|عرض|عرضي|عدد|انطق|وريني|ورني|طلع|طلعي|وصف|اوصف)(?: لي)?$|^اخبريني$|^اذكر(?:ي|ي? لي)?$|^(?:معرفه|التحقق|التاكد)$/, /قول/]];
function asCanon(s) {
  const m = /^(\S+)(?=\s|$)/.exec(arNorm(s));
  if (!m) return s;
  const n = arNorm(s), al = /منبه|تنبيه|تذكير|انذار|alarm/.test(n);
  if (al && /^و?ت?(?:طفي|طف|طفئ|وقف|وقفي|اوقف|قفل|سكر|عطل)$/.test(m[1])) return (/احذف/).source + s.slice(m[1].length);
  if (al && /^(?:عطني|اعطني|عطيني|اعطيني)$/.test(m[1]) && /^\S+ (?:منبه|تنبيه|تذكير)(?=\s|$)/.test(n)) return (/اضف/).source + s.slice(m[1].length);
  const c = AS_CAN.find(x => x[0].test(m[1]));
  if (!c || m[1] === c[1]) return s;
  return (c[1] ? c[1].source : m[1].replace(/^و?ت?/, '').replace(/(?:ين|ي)$/, '')) + s.slice(m[1].length);
}
/* words with their normalised form; spelled-out numbers from 11 up become digits in the normalised form */
function asTok(txt) {
  const w = asPlain(txt).replace(/[؟?!,،;؛()\n]+|[.:](?=\s|$)/g, ' ').split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < w.length; i++) {
    let n = arNorm(w[i]).replace(/^['.-]+|['-]+$/g, ''), o = w[i];
    if (/^[a-z0-9']+$/.test(n)) { const L = AS_LAT.find(x => x[0].test(n)); if (L && !/^\d+$/.test(n)) n = L[1]; }
    const nx = w[i + 1] ? arNorm(w[i + 1]) : '', two = n + ' ' + nx;
    let t = AS_TEEN.findIndex(x => x.test(two)), v = null, k = 1;
    if (t >= 0 && nx) { v = 11 + t; k = 2; } else if ((t = AS_TEEN.findIndex(x => x.test(n))) >= 0) v = 11 + t;
    else {
      const u = AS_HRS.slice(0, 9).findIndex(x => x.test(n)), u2 = u < 0 ? AS_ORD.findIndex(x => x.test(n)) : u, a = /^و./.test(nx) ? nx.slice(1) : nx === '\u0648' ? arNorm(w[i + 2] || '') : '', T = a ? AS_TENS.findIndex(x => x.test(a)) : -1;
      if (u2 >= 0 && T >= 0) { v = (T + 2) * 10 + u2 + 1; k = nx.length > 1 ? 2 : 3; }
      else { const T1 = AS_TENS.findIndex(x => x.test(n)); if (T1 >= 0) v = (T1 + 2) * 10; }
    }
    if (v != null) { out.push({ o:w.slice(i, i + k).join(' '), n:String(v), w:1 }); i += k - 1; } else out.push({ o, n });
  }
  return out;
}
const asNumW = s => { if (/^\d{1,4}$/.test(s || '')) return +s; const i = AS_HRS.findIndex(x => x.test(s || '')); return i < 0 ? null : i + 1; };
/* a number written anywhere: 500, 1,500, خمسمية, الف, 2 الف, 3k */
function asAmount(n) {
  const M = [[/(?:^|\s)مليون(?=\s|$)/, 1e6], [/(?:^|\s)(?:الاف|الف)(?=\s|$)/, 1e3], [/(?:^|\s)(?:ميه|مئه|مائه)(?=\s|$)/, 100]];
  const m = /(\d+(?:[.,]\d+)*)\s*(k(?![a-z])|الاف|الف|مليون|ميه|مئه)?/.exec(n);
  if (m) { const v = +m[1].replace(/,(?=\d{3})/g, '').replace(',', '.'); return v * (m[2] ? /k|ال/.test(m[2]) ? 1e3 : /مليون/.test(m[2]) ? 1e6 : 100 : 1); }
  if (/الفين/.test(n)) return 2000;
  if (/(?:ميتين|مئتين|ميتان)/.test(n)) return 200;
  const H = /(ثلاث|اربع|خمس|ست|سبع|ثمان|تسع)\s?(?:ميه|مئه|مايه|مائه)/.exec(n);
  if (H) return (AS_HRS.findIndex(x => x.test(H[1])) + 1) * 100;
  for (const [re, v] of M) { const x = re.exec(n); if (x) { const b = n.slice(0, x.index).trim().split(' ').pop(), q = b ? asNumW(b) : null; return (q || 1) * v; } }
  for (const x of asTok(n)) { const q = asNumW(x.n); if (q) return q; }
  return null;
}
const AS_UNIT = /(دقيقه|دقيقتين|دقايق|دقائق|ساعه|ساعتين|ساعات|يوم|يومين|ايام|اسبوع|اسبوعين|minutes?|mins?|hours?|hrs?|days?|weeks?)/;
const asUnitMin = u => (/^(دق|min)/.test(u) ? 1 : /^(سا|ho|hr)/.test(u) ? 60 : /^(يو|اي|day)/.test(u) ? 1440 : 10080) * (/ين$/.test(u) ? 2 : 1);
const AS_RM = [new RegExp(/(?:و\s?)?(?:(?:ذكرني|نبهني|فكرني|تذكرني|ذكريني|مع تذكير|تذكير|وتذكير)\s+)?قبل(?:ه|ها)?(?:\s+(?:الموعد|الوقت|بدايته|الاجتماع))?\s+(?:ب\s?|ل\s?)?(\d+|نصف?|ربع|ثلث|[\u0621-\u064A]+(?=\s+(?:دق|ساع|اي)))?\s*/.source + AS_UNIT.source + '(?![\\p{L}\\d])', 'u'),
  /(?:and\s+)?(?:(?:remind me|alert me|notify me|with a reminder)\s+)?(\d+|half an|an|a|one|two|three)\s*(minutes?|mins?|hours?|hrs?|days?|weeks?)\s+(?:before|earlier|ahead)(?: it| that)?(?![a-z])/];
function asRemind(s) {
  const n = arNorm(s);
  for (const re of AS_RM) {
    const m = re.exec(n);
    if (!m) continue;
    const q = (m[1] || '').replace(/^ب/, ''), U = asUnitMin(m[2]);
    const v = !q || /^an?$/.test(q) ? 1 : /^نص|^half/.test(q) ? .5 : /^ربع/.test(q) ? .25 : /^ثلث/.test(q) ? 1 / 3 : asNumW(q) || 1;
    return { rm:Math.min(10080, Math.round(v * U)), s:(s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim() };
  }
  return { rm:null, s };
}
const AS_EDGE = /^(في|فى|يوم|بيوم|ليوم|ال|الساعه|ساعه|موعده|تاريخ|بتاريخ|الموافق|at|on|the|in|اضف|اضيف|ضيف|ضف|ظيف|ظف|اظف|حط|احط|سجل|اسجل|سوي|سو|اسوي|حدد|احدد|زيد|زد|اعمل|انشئ|انشا|جهز|عاير|اضبط|ضبط|ابدا|دون|ذكرني|ذكريني|تذكرني|فكرني|نبهني|صحيني|قومني|لي|لنا|علي|add|schedule|set|remind|me|to|about|عندي|عند|ب|ل|a|an|for|create|make|book|new|put|next|و|and|شيء|شي|من|الي|حتي|انه|ان|اني|انني|باني|بان|بانه|عن|هذا|هذي|هذه|this|جديد|جديده|بعنوان|باسم|اسمه|اسمها|بعد|قبل|صلاه|my|i|have|there's|is|it's|with|of)$/;
/* reads the day, the time, the repetition and the reminder; the words that remain are the title */
function asParse(txt) {
  const R0 = asRemind(asPlain(txt)), K = asTok(R0.s), w = K.map(x => x.o), n = K.map(x => x.n), used = w.map(() => false), t = todayKey();
  const r = { k:null, m:null, e:null, all:false, rep:null, days:null, rm:R0.rm, per:false, title:'' }, use = (...a) => a.forEach(i => { if (i >= 0 && i < used.length) used[i] = true; }), num = s => /^\d{1,4}$/.test(s || '') ? +s : null;
  let per = null, same = false, wk = 0;
  const nearDow = (d, nx) => { let g = (d - dowOf(t) + 7) % 7; if (!g && nx) g = 7; return { k:addDays(t, g), same:!g }; };
  const dowAt = s => AS_DOW.findIndex(x => x.test(s || '')), dowW = s => { const d = dowAt(s); return d >= 0 ? d : /^و./.test(s || '') ? dowAt(s.slice(1)) : -1; };
  const nxt = /^(الجاي|الجايه|القادم|القادمه|المقبل|المقبله|التالي|الياي)$/, WK = /^(ال|هال|لل|ل|بال)?اسبوع$|^week$/;
  for (let i = 0; i < n.length; i++) {
    if (used[i]) continue;
    const a = n[i], b = n[i + 1] || '', c = n[i + 2] || '';
    if (/^(طوال|طول|كل|كامل|all)$/.test(a) && /^(اليوم|day)$/.test(b)) { r.all = true; use(i, i + 1); continue; }
    /* repetition */
    if (/^(كل|بكل|every|each)$/.test(a)) {
      let j = i + 1;
      if (/^(يوم|ايام|day)$/.test(b) && dowW(c) < 0) { r.rep = 'daily'; use(i, i + 1); continue; }
      if (/^(صباح|صبح|morning)$/.test(b)) { r.rep = 'daily'; per = ['am', 540]; use(i, i + 1); continue; }
      if (/^(مساء|ليله|evening|night)$/.test(b)) { r.rep = 'daily'; per = ['pm', 1260]; use(i, i + 1); continue; }
      if (/^يوم$/.test(b)) j++;
      if (dowAt(n[j]) >= 0) {
        const D = []; let e = j;
        for (; e < n.length; e++) { if (/^(و|and|يوم|ويوم)$/.test(n[e])) continue; const d = dowW(n[e]); if (d < 0) break; if (!D.includes(d)) D.push(d); }
        for (let q = i; q < e; q++) use(q);
        r.rep = 'weekly'; r.days = D.sort((x, y) => x - y); continue;
      }
      if (/^(اسبوع|week)$/.test(b)) { r.rep = 'weekly'; use(i, i + 1); continue; }
      if (/^(شهر|month)$/.test(b)) { r.rep = 'monthly'; use(i, i + 1); continue; }
      if (/^(سنه|عام|year)$/.test(b)) { r.rep = 'yearly'; use(i, i + 1); continue; }
      if (/^(اسبوعين|شهرين|سنتين|ساعه|ساعتين)$/.test(b) || (/^other$/.test(b))) { r.bad = true; use(i, i + 1); if (/^other$/.test(b)) use(i + 2); continue; }
    }
    if (/^(يوميا|daily|everyday)$/.test(a) || (/^بشكل$/.test(a) && /^يومي$/.test(b))) { r.rep = 'daily'; use(i); if (/^بشكل$/.test(a)) use(i + 1); continue; }
    if (/^(ا?سبوعيا?|weekly)$/.test(a)) { r.rep = 'weekly'; use(i); if (/^بشكل$/.test(n[i - 1])) use(i - 1); continue; }
    if (/^(شهريا?|monthly)$/.test(a)) { r.rep = 'monthly'; use(i); if (/^بشكل$/.test(n[i - 1])) use(i - 1); continue; }
    if (/^(سنويا?|yearly|annually|annual)$/.test(a)) { r.rep = 'yearly'; use(i); if (/^بشكل$/.test(n[i - 1])) use(i - 1); continue; }
    if (/^weekdays?$/.test(a) || (/^ايام$/.test(a) && /^(العمل|الدوام)$/.test(b))) { r.rep = 'weekdays'; use(i); if (!/^w/.test(a)) use(i + 1); continue; }
    if (/^(مكرر|مكرره|متكرر|متكرره|يتكرر|تتكرر|كرره|كررها|ويتكرر|وكرره|repeating|recurring|repeat)$/.test(a) && n.length > 1) { r.rq = true; use(i); continue; }
    if (/^(لمده|مده|for)$/.test(a) && AS_UNIT.test(c || b)) {
      const q = asNumW(b) || (/^(نص|نصف|half)$/.test(b) ? .5 : /^(an?)$/.test(b) ? 1 : null), U = q ? c : b;
      if (AS_UNIT.test(U)) { r.dur = Math.round((q || 1) * asUnitMin(U)); use(i, i + 1); if (q) use(i + 2); continue; }
    }
    /* the day */
    if (/^(بعد|عقب|وبعد)$/.test(a) && /^(بكره|بكرا|غد|الغد|غدا|بكر)$/.test(b)) { r.k = addDays(t, 2); use(i, i + 1); continue; }
    if (/^(ل|ال)?بعدبكره$/.test(a)) { r.k = addDays(t, 2); use(i); continue; }
    if (a === 'day' && b === 'after' && c === 'tomorrow') { r.k = addDays(t, 2); use(i, i + 1, i + 2); if (n[i - 1] === 'the') use(i - 1); continue; }
    if (/^(بعد|عقب|خلال)$/.test(a) || (a === 'in' && (asNumW(b) || /^(an?|half)$/.test(b)))) {
      const q0 = num(b) || (/^(an?)$/.test(b) ? 1 : null), hw = q0 ? null : asNumW(b), hf = /^(نص|نصف|ربع|ثلث|half)$/.test(b) ? (/^ربع/.test(b) ? .25 : /^ثلث/.test(b) ? 1 / 3 : .5) : null, q = q0 || (AS_UNIT.test(c) ? hw : null) || hf;
      let last = q ? i + 2 : i + 1; if (/^half$/.test(b) && /^an$/.test(c)) last++;
      const U = n[last] || '', two = /ين$/.test(U), N = q || (two ? 2 : 1), us = () => { for (let z = i; z <= last; z++) use(z); };
      if (/^(يوم|يومين|ايام|يوما|days?)$/.test(U)) { r.k = addDays(t, N); us(); continue; }
      if (/^(اسبوع|اسبوعين|اسابيع|weeks?)$/.test(U)) { r.k = addDays(t, 7 * N); us(); continue; }
      if (/^(شهر|شهرين|months?)$/.test(U)) { let mk = monthOf(t); for (let z = 0; z < N; z++) mk = addMonths(mk, 1); r.k = mk + '-' + pad(Math.min(+t.slice(8), daysIn(mk))); us(); continue; }
      if (/^(ساعه|ساعتين|ساعات|hours?|hrs?)$/.test(U) || /^(دقيقه|دقيقتين|دقايق|دقائق|mins?|minutes?)$/.test(U)) {
        let M = N * (/^(سا|ho|hr)/.test(U) ? 60 : 1); us();
        if (/^ونصف?$/.test(n[last + 1] || '')) { M += 30; use(last + 1); } else if (/^وربع$/.test(n[last + 1] || '')) { M += 15; use(last + 1); }
        M += nowMin(); r.k = addDays(t, Math.floor(M / 1440)); r.m = Math.round(M % 1440); r.per = true; continue;
      }
    }
    if (/^(اليوم|ل?ليوم|هاليوم|today|tdy)$/.test(a)) { r.k = t; use(i); continue; }
    if (/^(الليله|هالليله|لليله|tonight)$/.test(a)) { r.k = t; per = per || ['pm', 1260]; use(i); continue; }
    if (/^(الان|الحين|هالحين|دحين|now)$/.test(a) && n.length > 1) { r.k = t; if (r.m == null) r.m = nowMin(); r.now = true; r.per = true; use(i); continue; }
    if (/^(ل|ب|ال)?(بكره|بكرا|بكرى|باكر|باشر|غدا|غد|الغد|لغد|للغد)$|^(tomorrow|tmrw|tmr|tomorow|tommorow|tomorrow's)$/.test(a)) {
      r.k = addDays(t, 1); use(i);
      if (/^(صباح|صبح|فجر|ظهر|عصر|مساء|ليله|ليل)$/.test(n[i - 1] || '') && !used[i - 1]) { const p = AS_PER.find(x => x[0].test(n[i - 1])); per = p ? [p[1], p[2]] : ['pm', 1260]; use(i - 1); }
      continue;
    }
    if (/^(امس|البارح|البارحه|امبارح|yesterday)$/.test(a)) { r.k = addDays(t, /^امس$/.test(b) && /^(ال)?اول$/.test(b) ? -2 : -1); use(i); if (/^اول$/.test(n[i - 1])) { r.k = addDays(t, -2); use(i - 1); } continue; }
    if (/^(نهايه|اخر|end)$/.test(a) && WK.test(b)) { r.k = nearDow(5).k; use(i, i + 1); continue; }
    if (/^weekend$/.test(a)) { r.k = nearDow(5).k; use(i); if (/^(the|this)$/.test(n[i - 1])) use(i - 1); continue; }
    if (WK.test(a) || /^(ال|هال)?شهر$/.test(a)) {
      const nx = nxt.test(b) || n[i - 1] === 'next', mo = /شهر/.test(a);
      if (nx || /^هال/.test(a) || /^(هذا|this)$/.test(n[i - 1] || '')) {
        use(i); if (nxt.test(b)) use(i + 1); if (/^(next|هذا|this)$/.test(n[i - 1] || '')) use(i - 1);
        if (nx) { if (mo) { const mk = addMonths(monthOf(t), 1); r.k = mk + '-' + pad(Math.min(+t.slice(8), daysIn(mk))); } else wk = 1; }
        continue;
      }
    }
    const D = dowAt(a), pv = n[i - 1] || '';
    if (D >= 0 && !(/^احد$/.test(a) && !/^(يوم|ليوم|بيوم)$/.test(pv)) && !(/^(sun|sat|mon|wed)$/.test(a) && pv !== 'on' && n.length > 4 && r.k) && !(/^اثنين$/.test(a) && (/^(الساعه|ساعه)$/.test(pv) || (AS_PER.some(p => p[0].test(b)) && !/يوم$/.test(pv)) || AS_UNIT.test(b)))) {
      const nx = nxt.test(b) || pv === 'next', z = nearDow(D, nx); r.k = z.k; same = z.same; use(i); if (nxt.test(b)) use(i + 1); if (/^(next|يوم|ليوم|بيوم|on)$/.test(pv)) use(i - 1);
      if (/^الثاني$/.test(b)) { r.k = addDays(z.k, 7); use(i + 1); }
      r.dow = D; continue;
    }
    const dm = /^(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{4}))?$/.exec(a);
    let MD = dm && +dm[2] <= 12 ? [+dm[1], +dm[2], dm[3]] : null, ex = [i];
    const od = num(a) || (AS_ORD.findIndex(x => x.test(a)) + 1) || asNumW(a);
    if (!MD && od && od <= 31) { const f = /^(من|شهر|of)$/.test(b) ? 1 : 0, M = AS_MON.findIndex(x => x.test(n[i + 1 + f] || '')); if (M >= 0) { MD = [od, M + 1]; ex = f ? [i, i + 1, i + 2] : [i, i + 1]; const y = num(n[i + 2 + f]); if (y > 2000) { MD.push(y); ex.push(i + 2 + f); } } }
    if (!MD) { const M = AS_MON.findIndex(x => x.test(a)), q = num(b.replace(/(st|nd|rd|th)$/, '')); if (M >= 0 && q && q <= 31) { MD = [q, M + 1]; ex = [i, i + 1]; } }
    if (!MD && /^(\d{1,2})(st|nd|rd|th)$/.test(a)) { const q = parseInt(a, 10), M = AS_MON.findIndex(x => x.test(b === 'of' ? c : b)); if (M >= 0) { MD = [q, M + 1]; ex = b === 'of' ? [i, i + 1, i + 2] : [i, i + 1]; } else { let mk = monthOf(t); if (q < +t.slice(8)) mk = addMonths(mk, 1); MD = [q, +mk.slice(5), mk.slice(0, 4)]; } }
    if (!MD && /^(يوم|ليوم|بيوم|تاريخ|بتاريخ)$/.test(a) && num(b) && num(b) <= 31 && !AS_PER.some(p => p[0].test(c))) { let mk = monthOf(t); if (num(b) < parseKey(t).getDate()) mk = addMonths(mk, 1); MD = [num(b), +mk.slice(5), mk.slice(0, 4)]; ex = [i, i + 1]; }
    if (MD) { let y = +(MD[2] || t.slice(0, 4)); const mk = z => z + '-' + pad(MD[1]); if (MD[0] >= 1 && MD[0] <= daysIn(mk(y))) { let k = mk(y) + '-' + pad(MD[0]); if (!MD[2] && k < t && MD[0] <= daysIn(mk(y + 1))) k = mk(y + 1) + '-' + pad(MD[0]); r.k = k; use(...ex); if (/^(يوم|on|the)$/.test(pv)) use(i - 1); continue; } }
  }
  if (wk) { if (r.k && r.dow != null) { const s0 = (S.profile && S.profile.weekStart) || 0, end = addDays(t, 6 - (dowOf(t) - s0 + 7) % 7); if (r.k <= end) r.k = addDays(r.k, 7); } else if (!r.k) r.k = addDays(t, 7); same = false; }
  r.dk = !!r.k;
  if (r.days) { const G = r.days.map(d => (d - dowOf(t) + 7) % 7); r.k = addDays(t, Math.min(...G)); r.dk = true; }
  /* the time */
  const perAt = i => { const p = AS_PER.find(x => x[0].test(n[i] || '')); return p && !used[i] ? p : null; };
  const hour = (i, at0) => {
    const tk = n[i] || '', mt = /^(\d{1,2})(?::(\d{2}))?(ص|م|am|pm)?$/.exec(tk), hw = mt ? -1 : AS_HRS.findIndex(x => x.test(tk));
    if (used[i] || (!mt && hw < 0)) return null;
    let j = i + 1, ad = 0;
    const x = n[j] || '', y = n[j + 1] || '';
    if (/^(ونص|ونصف|نص|والنصف|والنص)$/.test(x)) { ad = 30; j++; } else if (/^(وربع|والربع)$/.test(x)) { ad = 15; j++; } else if (/^الا$/.test(x) && /^(ربع|ثلث|خمس)$/.test(y)) { ad = /^ربع$/.test(y) ? -15 : /^ثلث$/.test(y) ? -20 : -5; j += 2; } else if (/^الا(ربع|ثلث)$/.test(x)) { ad = /ربع/.test(x) ? -15 : -20; j++; } else if (/^(وثلث|والثلث)$/.test(x)) { ad = 20; j++; } else if (/^و(خمس|عشر)$/.test(x)) { ad = /خمس/.test(x) ? 5 : 10; j++; } else if (/^(\d{2})$/.test(x) && +x < 60 && /^(دقيقه|am|pm|ص|م|صباحا|مساء)$/.test(y) && at0) { ad = +x; j++; if (/^دقيقه$/.test(y)) j++; }
    if (/^(في|فى|in|the|o'clock|تماما|بالضبط)$/.test(n[j] || '') && (perAt(j + 1) || /^(o'clock|تماما|بالضبط)$/.test(n[j]))) j++;
    const p = mt && mt[3] ? [0, /^(ص|am)$/.test(mt[3]) ? 'am' : 'pm'] : perAt(j);
    return { mt, hw, h:mt ? +mt[1] : hw + 1, mi:mt && mt[2] ? +mt[2] : 0, ad, p, j, pj:!!(p && !(mt && mt[3])) };
  };
  for (let i = 0; i < n.length && r.m == null; i++) {
    const at = /^(الساعه|ساعه|للساعه|بالساعه|الساعة|at|عند|على|علي|@)$/.test(n[i - 1] || ''), H = hour(i, at);
    if (!H) continue;
    const { mt, hw, ad, p } = H, j = H.j;
    if (hw >= 0 && !at && !p) continue;
    if (hw >= 0 && /^(واحد|اولي|ثانيه|ثالثه|رابعه)$/.test(n[i]) && !at) continue;
    if (AS_UNIT.test(n[j] || '') && !p) continue;
    let h = H.h;
    const mi = H.mi;
    if (h > 23 || mi > 59) continue;
    if (mt && !at && !p && !mt[2] && !ad && ((!r.k && !r.rep) || h > 12 || h < 1 || (j < n.length && !used[j] && !(i && used[i - 1] && r.k) && !/^(مع|في|الي|لين|حتي|with|at|to)$/.test(n[j])))) continue;
    let P = p ? p[1] : per ? per[0] : null;
    if (!P) { const q = n.findIndex((x, z) => !used[z] && !/^(العشاء?|م|ص|am|pm|ظهر|عصر|مغرب|فجر|ليل)$/.test(x) && perAt(z)); if (q >= 0) { P = perAt(q)[1]; use(q); if (/^(في|بعد|قبل)$/.test(n[q - 1] || '')) use(q - 1); } }
    r.per = !!P || h > 12;
    if (h <= 12 && h > 0) {
      if (P === 'am') h = h % 12; else if (P === 'pm') h = h % 12 + 12; else if (P === 'noon') h = h >= 10 ? h : h + 12;
      else if (P === 'night') { if (h === 12 || h < 4) { h = h % 12; r.k = addDays(r.k || t, 1); } else h += 12; }
      else if (!(mt && mt[2] && mt[1].length === 2 && mt[1][0] === '0')) {
        const eve = n.some(x => /^(ال)?عشاء$|^سهر|^dinner$/.test(x));
        if (h !== 12 && (h < 7 || eve)) h += 12; else if (h !== 12 && !r.rep && (r.k === t || !r.k) && h * 60 + mi <= nowMin() && (h + 12) * 60 > nowMin()) h += 12;
      } else r.per = true;
    }
    r.m = Math.max(0, h * 60 + mi + ad);
    for (let q = i; q < j; q++) use(q);
    if (H.pj) use(j);
    if (at) use(i - 1);
    if (/^(من|from)$/.test(n[at ? i - 2 : i - 1] || '')) use(at ? i - 2 : i - 1);
    /* "from 4 to 6" */
    const z = H.pj ? j + 1 : j;
    if (/^(الي|لين|حتي|ل|لحد|الا|to|till|until|-)$/.test(n[z] || '')) {
      const z2 = /^(الساعه|ساعه)$/.test(n[z + 1] || '') ? z + 2 : z + 1, E = hour(z2, true);
      if (E && E.h < 24) {
        let e = E.h, Q = E.p && E.p[1];
        if (e <= 12) { if (Q === 'am') e = e % 12; else if (Q) e = e % 12 + 12; else if (e % 12 * 60 + 720 > r.m && e % 12 * 60 <= r.m) e = e % 12 + 12; }
        r.e = e * 60 + E.mi + E.ad;
        if (Q && !p && !per && !P && Q !== 'am' && r.m < 720 && r.m + 720 < r.e && h < 12) r.m += 720;
        for (let q = z; q < E.j; q++) use(q); if (E.pj) use(E.j);
        if (r.e <= r.m) r.e = null;
      }
    }
  }
  if (r.m == null && !r.all) {
    for (let i = n.length - 1; i >= 0; i--) { const p = perAt(i); if (p && !/^(م|ص|am|pm)$/.test(n[i]) && n.length > 1) { const sl = /^صلاه$/.test(n[i - 1] || ''), pre = n[sl ? i - 2 : i - 1] || ''; if (sl && !/^(بعد|قبل|مع|وقت|عقب)$/.test(pre)) continue; r.m = p[2] + (/^(بعد|عقب)$/.test(pre) ? 30 : /^قبل$/.test(pre) ? -30 : 0); r.per = true; r.pt = true; use(i); if (sl) use(i - 1); if (/^(بعد|قبل|مع|وقت|في|عقب)$/.test(pre)) use(sl ? i - 2 : i - 1); break; } }
    if (r.m == null && per) { r.m = per[1]; r.per = true; r.pt = true; }
  }
  r.tm = r.m != null;
  if (r.dur && r.m != null && !r.e) r.e = Math.min(1439, r.m + r.dur);
  if (same && !r.rep && r.m != null && r.m <= nowMin()) r.k = addDays(r.k, 7);
  if (r.m != null && !r.k) r.k = r.m > nowMin() ? t : addDays(t, 1);
  if (r.rep && !r.k) r.k = t;
  if (r.rq && !r.rep) r.rep = r.dow != null ? 'weekly' : null;
  let L = w.map((x, i) => used[i] ? null : i).filter(x => x != null);
  const edge = i => AS_EDGE.test(n[i]) || (/^(الاسبوع|الشهر)$/.test(n[i]) && r.dk);
  while (L.length && edge(L[0])) L.shift();
  while (L.length && edge(L[L.length - 1])) L.pop();
  L = L.filter(i => !/^(ال|انه)$/.test(n[i]));
  if (L.length > 1 && /^(موعد|حدث|appointment|event)$/.test(n[L[0]]) && /^(جديد|بعنوان|باسم|اسمه|new|called|named|for|عن)$/.test(n[L[1]])) L = L.slice(2);
  while (L.length > 1 && AS_EDGE.test(n[L[0]])) L.shift();
  r.title = L.map(i => w[i]).join(' ').slice(0, 120);
  if (/^(ال|لل|ب)?(موعد|مواعيد|حدث|تذكير|منبه|التنبيه|تنبيه|appointment|event|reminder|alarm)( (في )?(تقويمي|التقويم|الجدول|calendar))?$/.test(arNorm(r.title))) r.title = '';
  return r;
}
/* ----- finding what the sentence is about: events, tasks, habits and goals by name, spelling mistakes allowed ----- */
const AS_STOP = /^(موعد|موعدي|مواعيد|مواعيدي|الموعد|المواعيد|للموعد|حدث|احداث|الاحداث|حدثي|مهمه|مهمتي|المهمه|مهام|مهامي|المهام|هدف|هدفي|الهدف|لهدف|لهدفي|للهدف|اهداف|اهدافي|عاده|عادتي|العاده|عادات|عاداتي|تذكير|التذكير|منبه|المنبه|التنبيه|تنبيه|قائمه|قائمتي|القائمه|لسته|مع|الي|الا|في|فى|على|علي|عن|من|ال|هو|هي|ذا|ذي|اللي|حق|كل|جميع|كامل|لي|التقويم|تقويمي|الجدول|جدولي|القادم|القادمه|الجاي|الجايه|اليوم|the|my|a|an|to|for|from|on|at|in|of|with|event|events|appointment|appointments|task|tasks|goal|goals|habit|habits|reminder|alarm|list|calendar|all|every|it|that|this)$/;
const asVars = w => { const o = [w]; [/^(?:وال|بال|لل|ال)(?=.{2})/, /^[لبو](?=.{3})/].forEach(re => { const m = re.exec(w); if (m) o.push(w.slice(m[0].length)); }); return o; };
function asLev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = Array.from({ length:b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[b.length];
}
/* words of one family: "I read" finds the habit "reading" */
const AS_FAM = [/^(قرا|قرات|قريت|اقرا|قراءه|القراءه|قرايه|read|reading)$/, /^(شربت|شرب|اشرب|ماء|الماء|مويه|المويه|مويا|drank|drink|water)$/, /^(مشيت|مشي|المشي|امشي|walk|walked|walking|steps)$/, /^(ركضت|ركض|الركض|جريت|جري|الجري|run|ran|running)$/, /^(تمرنت|تمرين|التمرين|رياضه|الرياضه|النادي|نادي|اتمرن|gym|workout|exercise|exercised)$/, /^(نمت|نوم|النوم|انام|sleep|slept|sleeping)$/, /^(صليت|صلاه|الصلاه|صلوات|اصلي|pray|prayed|prayer|prayers)$/, /^(ورد|الورد|وردي|قران|القران|quran)$/, /^(اذكار|الاذكار|ذكرت|سبحت|تسبيح|athkar|dhikr)$/, /^(ذاكرت|مذاكره|المذاكره|درست|دراسه|الدراسه|اذاكر|ادرس|study|studied|studying)$/, /^(راجعت|مراجعه|المراجعه|review|reviewed)$/, /^(كتبت|كتابه|الكتابه|اكتب|write|wrote|writing)$/, /^(صمت|صيام|الصيام|اصوم|fast|fasted|fasting)$/, /^(ادخرت|ادخار|الادخار|وفرت|توفير|التوفير|جمعت|saved|save|saving|savings)$/, /^(مشتريات|المشتريات|مقاضي|المقاضي|تسوق|التسوق|بقاله|البقاله|shopping|grocery|groceries)$/, /^(اجتماع|الاجتماع|ميتنج|ميتنق|meeting|meetings|اجتماعات|الاجتماعات)$/, /^(اسنان|الاسنان|dentist)$/];
const asFam = w => AS_FAM.findIndex(x => x.test(w));
function asSim(a, b) {
  const A = asVars(a), B = asVars(b), f = asFam(a);
  if (A.some(x => B.includes(x))) return 1;
  if (f >= 0 && f === asFam(b)) return .95;
  let s = 0;
  A.forEach(x => B.forEach(y => { const m = Math.min(x.length, y.length); if (m >= 3 && (x.startsWith(y) || y.startsWith(x)) && Math.abs(x.length - y.length) <= 4) s = Math.max(s, .85); else if (m >= 4 && asLev(x, y) <= (m >= 7 ? 2 : 1)) s = Math.max(s, .8); }));
  return s;
}
const asKeys = s => asTok(s).map(x => x.n).filter(x => x && !AS_STOP.test(x) && x.length > 1);
/* 0..1: how well the words of "key" are covered by a title */
function asScore(key, title) {
  const a = Array.isArray(key) ? key : asKeys(key), b = arNorm(title).split(/[\s،,.:]+/).filter(Boolean);
  if (!a.length) return 0;
  const s = a.map(x => Math.max(0, ...b.map(y => asSim(x, y))));
  return s.reduce((x, y) => x + y, 0) / a.length + (b.filter(y => !AS_STOP.test(y)).every(y => a.some(x => asSim(x, y) >= .8)) ? .05 : 0);
}
function asNextOcc(ev) {
  const t = todayKey();
  if (ev.rep === 'none') return ev.date;
  let k = ev.date > t ? ev.date : t;
  for (let i = 0; i < 400; i++, k = addDays(k, 1)) if (matchRule(ev, k) && !ev.ex.includes(k)) return k;
  return ev.date;
}
function asThings(o) {
  const t = todayKey(), out = [];
  if (o.ev) evList().forEach(ev => { const k = asNextOcc(ev); out.push({ ty:'ev', id:ev.id, k, t:ev.title, ev, m:ev.allDay ? null : mins(ev.start), old:k < t }); });
  if (o.tk) { allTasks().forEach(x => { if (!x.d || o.done) out.push({ ty:'tk', id:x.id, k:x.k, t:x.t, x, m:x.h ? mins(x.h) : null, old:!!x.d }); }); inboxList().forEach(x => out.push({ ty:'tk', id:x.id, k:'ib', t:x.t, x, m:null })); }
  if (o.hb) active().forEach(h => out.push({ ty:'hb', id:h.id, t:h.name + ' ' + (h.unit || ''), h }));
  if (o.gl) goalList().forEach(g => { if (!g.doneAt || o.done) out.push({ ty:'gl', id:g.id, t:g.name, g }); });
  return out;
}
/* "every Sunday and Tuesday" is kept as two events; here they are one thing */
function asGroup(L) {
  const m = {}, out = [];
  L.forEach(x => { if (x.ty !== 'ev' || x.ev.rep === 'none') { out.push(x); return; } const g = arNorm(x.t) + x.ev.rep + x.ev.start; if (!m[g]) { m[g] = { ...x, ids:[x.id] }; out.push(m[g]); return; } const o = m[g], ids = o.ids.concat(x.id); if (x.k < o.k) Object.assign(o, x); o.ids = ids; });
  return out;
}
/* best matches first; same score: the coming one before the past one, then the nearest */
function asFind(key, o, min) {
  const ks = Array.isArray(key) ? key : asKeys(key);
  if (!ks.length) return [];
  const t = todayKey(), L = asThings(o).map(x => ({ ...x, s:asScore(ks, x.t) })).filter(x => x.s >= (min || .6)), top = Math.max(0, ...L.map(x => x.s));
  return asGroup(L.filter(x => x.s >= top - .12)).sort((a, b) => (a.old ? 1 : 0) - (b.old ? 1 : 0) || b.s - a.s || (a.old ? 1 : -1) * ((a.k || t) < (b.k || t) ? 1 : (a.k || t) > (b.k || t) ? -1 : 0));
}
function asTx(fn) {
  const a = asState(), r = fn(), b = asState(), d = {};
  new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (a[k] !== b[k]) d[k] = [a[k], b[k]]; });
  if (r !== false) AS.undo = d;
  return r;
}
function asUndo(d) {
  d = d || AS.undo;
  if (!d || !Object.keys(d).length) return { t:tr("ما فيه شيء أرجّعه.") };
  const c = asState();
  if (Object.keys(d).some(k => (c[k] || '{}') !== (d[k][1] || '{}'))) return { t:tr("تغيّرت بياناتك بعدها، فما أقدر أرجّعها من هنا. عدّلها من صفحتها.") };
  Object.keys(d).forEach(k => {
    const v = d[k][0] ? JSON.parse(d[k][0]) : null;
    if (k === 'ev') setEvents(v || []); else if (k === 'gl') setGoals(v || []); else if (k === 'ib') { slot().inbox = v || []; persist(['inbox']); }
    else { const mk = k.slice(4); if (v && Object.keys(v).length) S.logs[mk] = v; else delete S.logs[mk]; persist([k]); }
  });
  AS.undo = null; AS.last = null; AS.add = null; AS.sel = null;
  return { t:tr("رجّعت كل شيء مثل ما كان ✓"), in:'undo' };
}
