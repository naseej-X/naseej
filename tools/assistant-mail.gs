/* يستقبل الجمل التي لم يفهمها مساعد نسيج، ويرسلها مرة واحدة كل يوم بالبريد.
   Google Apps Script: شغّل setup مرة واحدة، ثم انشره كتطبيق ويب. */
const MAIL = 'naseej.habits@gmail.com';
const ZONE = 'Asia/Riyadh';
const MAX_DAY = 500, MAX_LEN = 200, MAX_BATCH = 20;

function setup() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'daily').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('daily').timeBased().everyDays(1).atHour(21).nearMinute(0).inTimezone(ZONE).create();
  MailApp.sendEmail(MAIL, 'نسيج: تم تجهيز رسالة المساعد اليومية', 'كل شيء جاهز. ستصلك الجمل التي لم يفهمها المساعد كل يوم قرابة الساعة 9 مساءً، إن وُجدت.');
}

function doGet() { return ContentService.createTextOutput('نسيج: الاستقبال يعمل'); }

function doPost(e) {
  const out = s => ContentService.createTextOutput(s);
  const lock = LockService.getScriptLock();
  try {
    const raw = e && e.postData ? String(e.postData.contents) : '';
    if (!raw || raw.length > 20000) return out('bad');
    const list = JSON.parse(raw).m;
    if (!Array.isArray(list)) return out('bad');
    if (!lock.tryLock(10000)) return out('busy');
    const store = PropertiesService.getScriptProperties(), have = new Set(store.getKeys().filter(k => k.indexOf('m_') === 0)), add = {};
    let room = MAX_DAY - have.size;
    list.slice(0, MAX_BATCH).forEach(x => {
      if (!x || typeof x.t !== 'string' || !/^[a-z0-9]{6,24}$/.test(x.i)) return;
      const t = x.t.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, MAX_LEN), k = 'm_' + x.i;
      if (!t || have.has(k) || add[k] || room <= 0) return;
      add[k] = JSON.stringify({ t, l:x.l === 'en' ? 'en' : 'ar' }); room--;
    });
    if (Object.keys(add).length) store.setProperties(add);
    return out('ok');
  } catch (err) { return out('bad'); } finally { lock.releaseLock(); }
}

/* الجمل لا تُحذف إلا بعد إرسال الرسالة */
function daily() {
  const store = PropertiesService.getScriptProperties(), all = store.getProperties(), keys = Object.keys(all).filter(k => k.indexOf('m_') === 0);
  if (!keys.length) return;
  const by = {};
  keys.forEach(k => {
    try {
      const x = JSON.parse(all[k]), id = '_' + x.t.toLowerCase().replace(/\s+/g, ' ');
      if (by[id]) by[id].n++; else by[id] = { n:1, t:x.t, l:x.l };
    } catch (err) {}
  });
  const list = Object.keys(by).map(k => by[k]).sort((a, b) => b.n - a.n);
  const part = (l, title) => { const r = list.filter(x => x.l === l); return r.length ? title + '\n' + r.map(x => '- ' + x.t + (x.n > 1 ? '  (تكررت ' + x.n + ')' : '')).join('\n') + '\n\n' : ''; };
  const day = Utilities.formatDate(new Date(), ZONE, 'yyyy-MM-dd');
  MailApp.sendEmail(MAIL, 'نسيج: جمل لم يفهمها المساعد (' + keys.length + ') ' + day,
    'عدد الجمل: ' + keys.length + (keys.length >= MAX_DAY ? ' (وصلت الحد اليومي)' : '') + '\n\n' + part('ar', 'بالعربية:') + part('en', 'بالإنجليزية:') + 'هذه الجمل كتبها مستخدمون. لا تفتح أي رابط فيها.');
  keys.forEach(k => store.deleteProperty(k));
}
