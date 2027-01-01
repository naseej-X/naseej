/* يرسل تذكيرات نسيج والموقع مقفل. Google Apps Script، مجاني وبدون بطاقة.
   يُلصق هذا الملف في مشروع جديد مع ملف الأذونات reminders.json (اسمه هناك appsscript.json)، ثم تُشغّل setup مرة واحدة.
   يعمل كل دقيقة. لا يسجّل أسماء ولا حسابات.

   الجوال نفسه يحسب تذكيرات الأسبوعين القادمين ويضعها في users/{uid}/data/push:
     next   وقت أول تذكير
     q      JSON: [[الوقت، البروفايل، العنوان، النص، الوسم، زر «تم»]، …] مرتبة بالوقت
     subs   { الجهاز: { e, p, a, pid, l, t } } العنوان الذي أعطاه المتصفح لإشعاراته
   صاحب الحساب يقدر يكتب أي شيء هناك، فلا يُوثق بشيء منه. */
const PROJECT = 'nacej-6ed23';
const API = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)';
const CONTACT = 'mailto:naseej.habits@gmail.com';
const MIN = 60000, LATE = 30 * MIN, AHEAD = 5 * MIN, MAX_ITEMS = 15, MAX_SUBS = 10, PAGE = 100;

/* ================= التركيب: شغّلها مرة واحدة ================= */
function setup() {
  const P = PropertiesService.getScriptProperties();
  ask('/documents:runQuery', { structuredQuery:{ from:[{ collectionId:'none' }], limit:1 } });
  console.log('1/4 الوصول لقاعدة البيانات: تمام');
  if (!P.getProperty('priv')) { const k = newKey(); P.setProperties({ priv:b64(k.d), pub:b64(k.q) }); }
  const pub = P.getProperty('pub');
  /* هل Google تسمح بإرسال الإشعار من هنا؟ عنوان وهمي، والمتوقع أن يُرفض برمز 4xx */
  const fake = newKey(), r = UrlFetchApp.fetchAll([request({ e:'https://fcm.googleapis.com/fcm/send/naseej-test', p:b64(fake.q), a:b64(random(16)) }, '{}', Date.now())])[0].getResponseCode();
  if (r >= 500) throw new Error('خدمة الإشعارات ما ترد الآن (' + r + '). جرّب بعد شوي.');
  console.log('2/4 إرسال الإشعارات: مسموح (' + r + ')');
  const ready = index();
  console.log('3/4 فهرس قاعدة البيانات: ' + (ready ? 'جاهز' : 'يتجهّز، ياخذ كم دقيقة ويكمل لحاله'));
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'tick').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('tick').timeBased().everyMinutes(1).create();
  console.log('4/4 التشغيل كل دقيقة: تمام');
  console.log('تم التركيب. انسخ السطر التالي وأرسله لكلود (مفتاح عام، إرساله آمن):');
  console.log('NASEEJ-KEY ' + pub);
}
/* البحث في كل الحسابات مرة واحدة يحتاج فهرساً على الحقل next */
function index() {
  const path = '/collectionGroups/data/fields/next', all = () => ((ask(path).indexConfig || {}).indexes || []).filter(i => i.queryScope === 'COLLECTION_GROUP');
  if (!all().length) {
    const one = (queryScope, order) => ({ queryScope, fields:[{ fieldPath:'next', order }] });
    ask(path + '?updateMask=indexConfig', { indexConfig:{ indexes:[one('COLLECTION', 'ASCENDING'), one('COLLECTION', 'DESCENDING'), one('COLLECTION_GROUP', 'ASCENDING')] } }, 'patch');
  }
  return all().some(i => i.state === 'READY');
}
/* لإيقاف الخدمة */
function stop() { ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t)); console.log('توقفت الخدمة'); }

/* ================= كل دقيقة ================= */
function tick() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(100)) return;
  try {
    const cache = CacheService.getScriptCache(), now = Date.now();
    /* أغلب الدقائق ما فيها شيء: تُعرف من الذاكرة دون سؤال قاعدة البيانات، فلا ينفد وقت التشغيل اليومي */
    let c = null; try { c = JSON.parse(cache.get('n')); } catch (e) { c = null; }
    if (c && c.until > now && c.next > now) return;
    const sum = run(now);
    cache.put('n', JSON.stringify({ until:now + AHEAD - 5000, next:sum.next }), 360);
    if (sum.people) console.log(JSON.stringify(sum));
  } finally { lock.releaseLock(); }
}
function run(now) {
  const sum = { people:0, sent:0, failed:0, gone:0, busy:0, why:{}, next:now + AHEAD }, end = Date.now() + 45000;
  const soon = t => { if (t > now && t < sum.next) sum.next = t; };
  for (;;) {
    const docs = ask('/documents:runQuery', { structuredQuery:{ from:[{ collectionId:'data', allDescendants:true }], where:{ fieldFilter:{ field:{ fieldPath:'next' }, op:'LESS_THAN_OR_EQUAL', value:{ integerValue:String(now + AHEAD) } } },
      orderBy:[{ field:{ fieldPath:'next' }, direction:'ASCENDING' }], limit:PAGE } }).map(x => x.document).filter(Boolean);
    const due = docs.filter(d => num(d.fields.next) <= now);
    docs.forEach(d => soon(num(d.fields.next)));
    if (!due.length) return sum;
    const jobs = due.map(d => {
      const f = d.fields, q = queue(f.q && f.q.stringValue), rest = q.filter(x => x[0] > now), subs = subsOf(f), ours = /\/users\/[^/]+\/data\/push$/.test(d.name);
      return { d, rest, subs, ours, due:q.filter(x => x[0] <= now && x[0] > now - LATE).slice(0, MAX_ITEMS) };
    });
    /* يُشطب قبل الإرسال، فلا يُرسل مرتين. وإذا كتب الجوال نسخة أحدث تبقى نسخته وتُقرأ الدقيقة القادمة */
    const done = ask('/documents:batchWrite', { writes:jobs.map(j => {
      const currentDocument = { updateTime:j.d.updateTime }, next = j.rest.length ? { integerValue:String(j.rest[0][0]) } : { nullValue:null };
      if (j.ours && !j.subs.length) return { delete:j.d.name, currentDocument };
      if (!j.ours) return { update:{ name:j.d.name, fields:{ next:{ nullValue:null } } }, updateMask:{ fieldPaths:['next'] }, currentDocument };
      return { update:{ name:j.d.name, fields:{ q:{ stringValue:JSON.stringify(j.rest) }, next } }, updateMask:{ fieldPaths:['q', 'next'] }, currentDocument };
    }) }).status;
    const out = [];
    let moved = 0;
    jobs.forEach((j, i) => {
      if (done[i] && done[i].code) { sum.busy++; return; }
      moved++; if (!j.ours || !j.subs.length) return;
      sum.people++; if (j.rest.length) soon(j.rest[0][0]);
      j.subs.forEach(s => j.due.filter(x => x[1] === s.pid).forEach(x => out.push({ j, s, body:JSON.stringify({ t:str(x[2], 160), b:str(x[3], 240), g:str(x[4], 80), d:str(x[5], 80), l:s.l === 'en' ? 'en' : 'ar' }) })));
    });
    send(out, now, sum);
    if (!moved || Date.now() > end) { sum.next = now; return sum; }
  }
}
function send(out, now, sum) {
  const gone = {};
  for (let i = 0; i < out.length; i += 50) {
    const part = out.slice(i, i + 50), ready = part.map(o => { try { return request(o.s, o.body, now); } catch (e) { return null; } });
    const go = part.filter((o, k) => ready[k]), bad = n => { sum.why[n] = (sum.why[n] || 0) + 1; };
    sum.failed += part.length - go.length; if (part.length > go.length) bad('key');
    if (!go.length) continue;
    let res; try { res = UrlFetchApp.fetchAll(ready.filter(Boolean)); } catch (e) { sum.failed += go.length; bad('network'); continue; }
    res.forEach((r, k) => {
      const c = r.getResponseCode(), o = go[k];
      if (c >= 200 && c < 300) sum.sent++; else if (c === 404 || c === 410) gone[o.j.d.name + '|' + o.s.id] = o; else { sum.failed++; bad(c); }
    });
  }
  /* المتصفح سحب الإذن، أو حُذف الموقع من الجهاز */
  const L = Object.keys(gone).map(k => gone[k]);
  if (L.length) ask('/documents:batchWrite', { writes:L.slice(0, 400).map(o => ({ update:{ name:o.j.d.name, fields:{} }, updateMask:{ fieldPaths:['subs.`' + o.s.id + '`'] }, currentDocument:{ exists:true } })) });
  sum.gone += L.length;
}

/* ================= قاعدة البيانات ================= */
function ask(path, body, method) {
  const o = { method:method || (body ? 'post' : 'get'), muteHttpExceptions:true, headers:{ Authorization:'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project':PROJECT } };
  if (body) { o.contentType = 'application/json'; o.payload = JSON.stringify(body); }
  const r = UrlFetchApp.fetch(API + path, o), c = r.getResponseCode();
  if (c !== 200) throw new Error((c === 403 ? 'هذا الحساب ما يقدر يوصل لبيانات نسيج. تأكد أنه نفس حساب Firebase. ' : '') + 'Firestore ' + c + ' ' + r.getContentText().slice(0, 600));
  return JSON.parse(r.getContentText());
}
const num = v => v ? Number(v.integerValue !== undefined ? v.integerValue : v.doubleValue) : NaN;
const str = (x, n) => typeof x === 'string' ? x.slice(0, n) : '';
function queue(q) {
  let l = null; try { l = JSON.parse(q); } catch (e) { return []; }
  return Array.isArray(l) ? l.filter(x => Array.isArray(x) && Number.isSafeInteger(x[0]) && typeof x[2] === 'string').sort((a, b) => a[0] - b[0]) : [];
}
function subsOf(f) {
  const m = (f.subs && f.subs.mapValue && f.subs.mapValue.fields) || {};
  return Object.keys(m).filter(id => /^\w{1,20}$/.test(id)).map(id => { const x = (m[id].mapValue && m[id].mapValue.fields) || {}, s = { id }; ['e', 'p', 'a', 'pid', 'l'].forEach(k => { s[k] = x[k] && x[k].stringValue; }); return s; }).filter(okSub).slice(0, MAX_SUBS);
}
/* خدمات إشعارات المتصفحات نفسها فقط */
function okSub(s) {
  return typeof s.e === 'string' && s.e.length < 1000 && /^[\w-]{87}$/.test(s.p) && /^[\w-]{22}$/.test(s.a)
    && /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)\/[\w\-.~:\/?=&%+]*$/.test(s.e);
}

/* ================= الإشعار مشفّر (RFC 8291 و8188) وموقّع (RFC 8292) ================= */
/* محرر Google لا يقبل كتابة 8n، فالأرقام الكبيرة تُعرّف هنا */
const n0 = BigInt(0), n1 = BigInt(1), n2 = BigInt(2), n3 = BigInt(3), n4 = BigInt(4), n8 = BigInt(8), n40 = BigInt(40), n96 = BigInt(96), n120 = BigInt(120), n127 = BigInt(127), n192 = BigInt(192), n224 = BigInt(224), n0xe1 = BigInt(0xe1), n255 = BigInt(255), n256 = BigInt(256);
let ME = null, SIGNED = {}, EPH = null;
function request(s, text, now) {
  if (!ME) { const P = PropertiesService.getScriptProperties(); ME = { d:big(unb64(P.getProperty('priv'))), pub:P.getProperty('pub') }; }
  const aud = s.e.match(/^https:\/\/[^\/]+/)[0];
  if (!SIGNED[aud]) { const t = b64(utf8('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(utf8(JSON.stringify({ aud, exp:Math.floor(now / 1000) + 12 * 3600, sub:CONTACT }))); SIGNED[aud] = 'vapid t=' + t + '.' + b64(sign(utf8(t), ME.d)) + ', k=' + ME.pub; }
  return { url:s.e, method:'post', muteHttpExceptions:true, followRedirects:false, contentType:'application/octet-stream', headers:{ TTL:'1800', Urgency:'high', 'Content-Encoding':'aes128gcm', Authorization:SIGNED[aud] },
    payload:seal(utf8(text), unb64(s.p), unb64(s.a)).map(x => x > 127 ? x - 256 : x) };
}
function seal(text, their, auth) {
  /* مفتاح مؤقت لكل تشغيل، وملح جديد لكل إشعار */
  EPH = EPH || newKey();
  const P = point(their), salt = random(16), secret = bytes(mul(big(EPH.d), P)[0]);
  const ikm = hkdf(auth, secret, utf8('WebPush: info\0').concat(their, EPH.q), 32);
  const key = hkdf(salt, ikm, utf8('Content-Encoding: aes128gcm\0'), 16), nonce = hkdf(salt, ikm, utf8('Content-Encoding: nonce\0'), 12);
  return salt.concat([0, 0, 16, 0, 65], EPH.q, gcm(key, nonce, text.concat([2])));
}
function utf8(s) { const o = []; for (const ch of unescape(encodeURIComponent(s.toWellFormed ? s.toWellFormed() : s.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g, '$1')))) o.push(ch.charCodeAt(0)); return o; }
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function b64(a) { let s = ''; for (let i = 0; i < a.length; i += 3) { const n = a[i] << 16 | (a[i + 1] || 0) << 8 | (a[i + 2] || 0); s += B64[n >> 18] + B64[n >> 12 & 63] + (i + 1 < a.length ? B64[n >> 6 & 63] : '') + (i + 2 < a.length ? B64[n & 63] : ''); } return s; }
function unb64(s) { const o = []; let n = 0, b = 0; for (const c of s) { n = (n << 6 | B64.indexOf(c)) & 0xffffff; b += 6; if (b >= 8) { b -= 8; o.push(n >> b & 255); } } return o; }
const big = a => a.reduce((n, x) => n << n8 | BigInt(x), n0);
function bytes(n) { const o = new Array(32); for (let i = 31; i >= 0; i--) { o[i] = Number(n & n255); n >>= n8; } return o; }
/* معرّفات UUID من مولّد آمن عند Google، مخلوطة */
const random = n => sha(utf8([1, 2, 3, 4].map(() => Utilities.getUuid()).join(''))).slice(0, n);

const K256 = [], H256 = [];
(() => { const fr = (x, r) => { const v = BigInt(x) << BigInt(32 * r); let lo = n0, hi = n1 << n40; while (hi - lo > n1) { const m = (lo + hi) / n2; if ((r === 2 ? m * m : m * m * m) <= v) lo = m; else hi = m; } return Number(lo & BigInt('0xffffffff')) | 0; };
  for (let p = 2; K256.length < 64; p++) { let ok = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { ok = false; break; } if (!ok) continue; if (H256.length < 8) H256.push(fr(p, 2)); K256.push(fr(p, 3)); } })();
function sha(m) {
  const h = H256.slice(), l = m.length, d = m.concat([128]); while (d.length % 64 !== 56) d.push(0);
  const L = l * 8; d.push(0, 0, 0, Math.floor(L / 4294967296), L >>> 24 & 255, L >>> 16 & 255, L >>> 8 & 255, L & 255);
  const w = new Int32Array(64), r = (x, n) => x >>> n | x << 32 - n;
  for (let i = 0; i < d.length; i += 64) {
    for (let t = 0; t < 64; t++) w[t] = t < 16 ? d[i + t * 4] << 24 | d[i + t * 4 + 1] << 16 | d[i + t * 4 + 2] << 8 | d[i + t * 4 + 3]
      : w[t - 16] + (r(w[t - 15], 7) ^ r(w[t - 15], 18) ^ w[t - 15] >>> 3) + w[t - 7] + (r(w[t - 2], 17) ^ r(w[t - 2], 19) ^ w[t - 2] >>> 10) | 0;
    let [a, b, c, e0, e, f, g, x] = h;
    for (let t = 0; t < 64; t++) {
      const t1 = x + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + K256[t] + w[t] | 0, t2 = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      x = g; g = f; f = e; e = e0 + t1 | 0; e0 = c; c = b; b = a; a = t1 + t2 | 0;
    }
    [a, b, c, e0, e, f, g, x].forEach((v, k) => { h[k] = h[k] + v | 0; });
  }
  return h.flatMap(v => [v >>> 24 & 255, v >>> 16 & 255, v >>> 8 & 255, v & 255]);
}
function hmac(k, m) { if (k.length > 64) k = sha(k); k = k.concat(new Array(64 - k.length).fill(0)); return sha(k.map(x => x ^ 0x5c).concat(sha(k.map(x => x ^ 0x36).concat(m)))); }
const hkdf = (salt, ikm, info, n) => hmac(hmac(salt, ikm), info.concat([1])).slice(0, n);

/* منحنى P-256 */
const P = (n1 << n256) - (n1 << n224) + (n1 << n192) + (n1 << n96) - n1, N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'), B = BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b');
const G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
const mod = (a, m) => { a %= m; return a < n0 ? a + m : a; };
function inv(a, m) { let [x, y, u, v] = [mod(a, m), m, n1, n0]; while (x > n1) { const q = y / x; [x, y, u, v] = [y - q * x, x, v - q * u, u]; } return mod(u, m); }
function dbl([X, Y, Z]) { if (!Z) return [X, Y, Z]; const d = mod(Z * Z, P), g = mod(Y * Y, P), b = mod(X * g, P), a = mod(n3 * (X - d) * (X + d), P), x = mod(a * a - n8 * b, P); return [x, mod(a * (n4 * b - x) - n8 * g * g, P), mod(n2 * Y * Z, P)]; }
function add(A, C) {
  if (!A[2]) return C; if (!C[2]) return A;
  const a = mod(A[2] * A[2], P), c = mod(C[2] * C[2], P), u = mod(A[0] * c, P), v = mod(C[0] * a, P), s = mod(A[1] * c * C[2], P), t = mod(C[1] * a * A[2], P), h = mod(v - u, P), r = mod(t - s, P);
  if (!h) return r ? [n1, n1, n0] : dbl(A);
  const h2 = mod(h * h, P), h3 = mod(h2 * h, P), w = mod(u * h2, P), x = mod(r * r - h3 - n2 * w, P);
  return [x, mod(r * (w - x) - s * h3, P), mod(h * A[2] * C[2], P)];
}
function mul(k, [x, y]) { let R = [n1, n1, n0]; const Q = [x, y, n1]; for (let i = n255; i >= n0; i--) { R = dbl(R); const T = add(R, Q); if (k >> i & n1) R = T; } const z = inv(R[2], P), z2 = mod(z * z, P); return [mod(R[0] * z2, P), mod(R[1] * z2 * z, P)]; }
function point(a) { const x = big(a.slice(1, 33)), y = big(a.slice(33)); if (a.length !== 65 || a[0] !== 4 || x >= P || y >= P || mod(y * y - x * x * x + n3 * x - B, P)) throw new Error('not a point'); return [x, y]; }
function newKey() { let d; do d = big(random(32)); while (!d || d >= N); const q = mul(d, G); return { d:bytes(d), q:[4].concat(bytes(q[0]), bytes(q[1])) }; }
function sign(m, d) { const z = big(sha(m)); for (;;) { const k = big(random(32)); if (!k || k >= N) continue; const r = mod(mul(k, G)[0], N), s = mod(inv(k, N) * (z + r * d), N); if (r && s) return bytes(r).concat(bytes(s)); } }

/* AES-128-GCM */
const SB = (() => { const s = new Array(256); let p = 1, q = 1; do { p = (p ^ p << 1 ^ (p & 128 ? 0x11b : 0)) & 255; q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; s[p] = (q ^ (q << 1 | q >> 7) ^ (q << 2 | q >> 6) ^ (q << 3 | q >> 5) ^ (q << 4 | q >> 4)) & 255 ^ 99; } while (p !== 1); s[0] = 99; return s; })();
function aesKey(k) { const w = k.slice(); let rc = 1; for (let i = 16; i < 176; i += 4) { let t = w.slice(i - 4, i); if (i % 16 === 0) { t = [SB[t[1]] ^ rc, SB[t[2]], SB[t[3]], SB[t[0]]]; rc = rc << 1 ^ (rc & 128 ? 0x11b : 0); } for (let j = 0; j < 4; j++) w.push(w[i - 16 + j] ^ t[j]); } return w; }
function aes(w, b) {
  let s = b.map((x, i) => x ^ w[i]); const x2 = a => (a << 1 ^ (a & 128 ? 0x11b : 0)) & 255;
  for (let r = 1; r <= 10; r++) {
    const t = s.map((_, i) => SB[s[(i + 4 * (i % 4)) % 16]]);
    s = r === 10 ? t : t.map((_, i) => { const c = i - i % 4, a = t[i], n = t[c + (i + 1) % 4]; return x2(a) ^ x2(n) ^ n ^ t[c + (i + 2) % 4] ^ t[c + (i + 3) % 4]; });
    s = s.map((x, i) => x ^ w[r * 16 + i]);
  }
  return s;
}
function gcm(key, iv, text) {
  const w = aesKey(key), H = big16(aes(w, new Array(16).fill(0))), ctr = n => aes(w, iv.concat([n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255])), R = n0xe1 << n120;
  const out = []; for (let i = 0; i < text.length; i += 16) { const k = ctr(2 + i / 16); text.slice(i, i + 16).forEach((x, j) => out.push(x ^ k[j])); }
  const gm = x => { let z = n0, v = H; for (let i = n127; i >= n0; i--) { if (x >> i & n1) z ^= v; v = v & n1 ? v >> n1 ^ R : v >> n1; } return z; };
  let y = n0; for (let i = 0; i < out.length; i += 16) { const b = out.slice(i, i + 16); while (b.length < 16) b.push(0); y = gm(y ^ big16(b)); }
  y = gm(y ^ BigInt(out.length * 8)); const t = y ^ big16(ctr(1)), tag = []; for (let i = n120; i >= n0; i -= n8) tag.push(Number(t >> i & n255));
  return out.concat(tag);
}
const big16 = big;
