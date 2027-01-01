/* tools/reminders.gs (Google Apps Script) against Google's own Firestore emulator, and a pretend notification service.
   Google's services inside the script are played here; nothing leaves this computer. */
const { spawn, execFileSync } = require('child_process'), net = require('net'), path = require('path'), fs = require('fs'), vm = require('vm'), crypto = require('crypto');
const { checks, until } = require('./lib');
const ece = require('http_ece'), wp = require('web-push');
if (!process.env.FS_JAR) { console.log('service: not run, FS_JAR is not set'); process.exit(process.env.CI ? 1 : 0); }
(async () => {
  const T = checks('service'), e = spawn('java', ['-jar', process.env.FS_JAR, '--port', '8098'], { stdio:'ignore' });
  process.on('exit', () => e.kill());
  await until(() => new Promise(r => { const s = net.connect(8098, '127.0.0.1', () => { s.destroy(); r(true); }); s.on('error', () => r(false)); }), 20000);
  const props = {}, cache = {}, logs = [], trig = []; let asked = 0, out = [], fail = {}, idx = null, before = null, free = true;
  const reply = (c, t) => ({ getResponseCode:() => c, getContentText:() => t });
  const http = (url, o = {}) => {
    asked++; if (before) { const f = before; before = null; f(url); }
    if (/collectionGroups/.test(url)) { if (o.method === 'patch') idx = { indexes:[{ queryScope:'COLLECTION_GROUP', state:'CREATING' }] }; return reply(200, JSON.stringify({ indexConfig:idx || {} })); }
    const a = ['-s', '-w', '\n%{http_code}', '--noproxy', '*', '-X', (o.method || 'get').toUpperCase(), url.replace('https://firestore.googleapis.com', 'http://127.0.0.1:8098'), '-H', 'Authorization: Bearer owner', '-H', 'Content-Type: application/json'];
    const r = execFileSync('curl', o.payload ? [...a, '--data-binary', '@-'] : a, { input:o.payload || '', maxBuffer:1e8 }).toString(), i = r.lastIndexOf('\n'); return reply(+r.slice(i + 1), r.slice(0, i));
  };
  const g = vm.createContext({ console:{ log:x => logs.push(String(x)) },
    UrlFetchApp:{ fetch:http, fetchAll:l => l.map(r => { const id = r.url.split('/').pop(); if (fail[id]) return reply(fail[id], ''); out.push({ id, r }); return reply(201, ''); }) },
    ScriptApp:{ getOAuthToken:() => 'owner', getProjectTriggers:() => trig.slice(), deleteTrigger:t => trig.splice(trig.indexOf(t), 1), newTrigger:f => ({ timeBased:() => ({ everyMinutes:n => ({ create:() => trig.push({ n, getHandlerFunction:() => f }) }) }) }) },
    PropertiesService:{ getScriptProperties:() => ({ getProperty:k => props[k] || null, setProperties:o => Object.assign(props, o) }) }, CacheService:{ getScriptCache:() => ({ get:k => cache[k] || null, put:(k, v) => { cache[k] = v; } }) },
    LockService:{ getScriptLock:() => ({ tryLock:() => free, releaseLock() {} }) }, Utilities:{ getUuid:() => crypto.randomUUID() } });
  const code = fs.readFileSync(path.join(__dirname, '..', 'tools', 'reminders.gs'), 'utf8');
  /* Google's editor refuses newer syntax (8n, a?.b, a ?? b) */
  T('Google can read the code', (() => { try { require('acorn').parse(code, { ecmaVersion:2019 }); return true; } catch (e) { return e.message; } })() === true);
  vm.runInContext(code, g);
  const G = s => vm.runInContext(s, g), call = (f, ...a) => { g.__a = a; return G(`${f}(...__a)`); }, same = (a, b) => JSON.stringify([...a]) === JSON.stringify([...b]);

  /* ----- the arithmetic, against Node's own ----- */
  let bad = 0; for (let n = 0; n < 130; n += 7) { const m = crypto.randomBytes(n), k = crypto.randomBytes(n || 1); if (!same(call('sha', [...m]), crypto.createHash('sha256').update(m).digest()) || !same(call('hmac', [...k], [...m]), crypto.createHmac('sha256', k).update(m).digest())) bad++; if (call('b64', [...m]) !== m.toString('base64url') || !same(call('unb64', m.toString('base64url')), m)) bad++; }
  T('sha, hmac, base64', !bad, bad); bad = 0;
  for (const n of [0, 1, 15, 16, 17, 32, 200]) { const k = crypto.randomBytes(16), iv = crypto.randomBytes(12), m = crypto.randomBytes(n), c = crypto.createCipheriv('aes-128-gcm', k, iv), x = Buffer.concat([c.update(m), c.final(), c.getAuthTag()]); if (!same(call('gcm', [...k], [...iv], [...m]), x)) bad++; }
  T('aes-gcm', !bad, bad); bad = 0;
  const mine = []; for (let i = 0; i < 12; i++) { const k = call('newKey'), ec = crypto.createECDH('prime256v1'); ec.setPrivateKey(Buffer.from(k.d)); if (!same(ec.getPublicKey(), k.q)) bad++; mine.push(Buffer.from(k.d).toString('hex')); } T('keys', !bad && new Set(mine).size === 12, bad);
  const jwk = () => { const k = call('newKey'), b = Buffer.from(k.q); return [k, crypto.createPublicKey({ format:'jwk', key:{ kty:'EC', crv:'P-256', x:b.subarray(1, 33).toString('base64url'), y:b.subarray(33).toString('base64url') } })]; };
  bad = 0; for (let i = 0; i < 12; i++) { const [k, p] = jwk(), m = crypto.randomBytes(50); g.__m = [...m]; g.__d = k.d; if (!crypto.verify('sha256', m, { key:p, dsaEncoding:'ieee-p1363' }, Buffer.from(G('sign(__m, big(__d))')))) bad++; } T('signatures', !bad, bad);

  /* ----- setup ----- */
  call('setup'); const key = logs.find(x => /^NASEEJ-KEY /.test(x)); T('setup gives the key', key && Buffer.from(key.slice(11), 'base64url').length === 65, logs); T('never shows the secret', !logs.some(x => x.includes(props.priv))); T('once a minute', trig.length === 1 && trig[0].n === 1); T('index asked for', !!idx);
  call('setup'); T('again: same key, one timer', logs.filter(x => x === key).length === 2 && trig.length === 1); out = [];

  const now = Date.now(), M = 60000, dev = {}, enc = v => v === null ? { nullValue:null } : Number.isInteger(v) ? { integerValue:String(v) } : typeof v === 'string' ? { stringValue:v } : Array.isArray(v) ? { arrayValue:{ values:v.map(enc) } } : { mapValue:{ fields:Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
  const dec = v => 'integerValue' in v ? +v.integerValue : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, dec(x)])) : 'nullValue' in v ? null : v.stringValue;
  const base = '/documents', root = 'https://firestore.googleapis.com/v1/projects/nacej-6ed23/databases/(default)';
  const write = l => { const r = http(root + base + ':batchWrite', { method:'post', payload:JSON.stringify({ writes:l.map(([p, d]) => ({ update:{ name:`projects/nacej-6ed23/databases/(default)/documents/${p}`, fields:enc(d).mapValue.fields } })) }) }); if (r.getResponseCode() !== 200) throw new Error(r.getContentText()); };
  const raw = (u, d) => write([[`users/${u}/data/push`, d]]), rec = (q, subs) => ({ q:JSON.stringify(q), next:q.length ? q[0][0] : null, subs }), put = (u, q, subs) => raw(u, rec(q, subs));
  const get = u => { const r = http(root + base + `/users/${u}/data/push`); return r.getResponseCode() === 200 ? dec({ mapValue:{ fields:JSON.parse(r.getContentText()).fields } }) : undefined; };
  const sub = (id, x = {}) => { const ec = crypto.createECDH('prime256v1'); ec.generateKeys(); const auth = crypto.randomBytes(16); dev[id] = { ec, auth }; return { e:'https://fcm.googleapis.com/fcm/send/' + id, p:ec.getPublicKey().toString('base64url'), a:auth.toString('base64url'), pid:'main', l:'ar', t:now, ...x }; };
  const it = (m, t, pid = 'main') => [now + m * M, pid, t, 'نص', 'naseej-' + t, 'main~h1~2027-01-01'], run = (t = now) => { const s = call('run', t); out.forEach(o => { if (!o.m && dev[o.id]) o.m = JSON.parse(ece.decrypt(Buffer.from(o.r.payload.map(x => x & 255)), { version:'aes128gcm', privateKey:dev[o.id].ec, authSecret:dev[o.id].auth.toString('base64url') })); }); return s; };

  for (const [u, ok] of [['https://fcm.googleapis.com/a', 1], ['https://web.push.apple.com/a', 1], ['https://updates.push.services.mozilla.com/a', 1], ['https://wns2-par02p.notify.windows.com/w/?token=a%2b', 1], ['http://fcm.googleapis.com/a', 0], ['https://fcm.googleapis.com.evil.com/a', 0], ['https://169.254.169.254/a', 0], ['https://fcm.googleapis.com@evil.com/', 0], ['https://fcm.googleapis.com:8443/', 0], ['https://evil.com/#.notify.windows.com/', 0]]) T('address ' + u, call('okSub', sub('x', { e:u })) === !!ok);

  put('a', [it(-1, 'قراءة 📖'), it(0, 'مشي'), it(5, 'لاحقة')], { d1:sub('a1'), d2:sub('a2', { l:'en' }), d3:sub('a3', { pid:'pwork1' }) }); put('b', [it(10, 'بعد')], { d1:sub('b1') }); put('c', [it(-90, 'قديمة'), it(30, 'جاية')], { d1:sub('c1') }); write([['users/a/data/habits', { list:[] }]]);
  let r = run(); T('only what is due, to who watches it, and readable by the browser', out.map(x => x.id + x.m.t).sort().join() === ['a1قراءة 📖', 'a1مشي', 'a2قراءة 📖', 'a2مشي'].sort().join(), out.map(x => x.m)); T('with its button and language', out[0].m.d === 'main~h1~2027-01-01' && out.find(x => x.id === 'a2').m.l === 'en');
  const h = out[0].r.headers, [hd, pl, sg] = h.Authorization.match(/t=([^,]+), k=(.+)$/)[1].split('.'), k = Buffer.from(h.Authorization.match(/k=(.+)$/)[1], 'base64url'), cl = JSON.parse(Buffer.from(pl, 'base64url'));
  T('signed', crypto.verify('sha256', Buffer.from(hd + '.' + pl), { key:crypto.createPublicKey({ format:'jwk', key:{ kty:'EC', crv:'P-256', x:k.subarray(1, 33).toString('base64url'), y:k.subarray(33).toString('base64url') } }), dsaEncoding:'ieee-p1363' }, Buffer.from(sg, 'base64url')) && cl.aud === 'https://fcm.googleapis.com' && cl.exp * 1000 > now && cl.exp * 1000 < now + 24 * 3600000, cl);
  const ref = wp.generateRequestDetails({ endpoint:sub('k').e, keys:{ p256dh:sub('k').p, auth:sub('k').a } }, 'x', { TTL:1800, urgency:'high', vapidDetails:{ subject:'mailto:a@b.co', publicKey:props.pub, privateKey:props.priv } }).headers; T('same headers as the known library', h['Content-Encoding'] === ref['Content-Encoding'] && String(h.TTL) === String(ref.TTL) && h.Urgency === ref.Urgency && /^vapid t=\S+, k=\S+$/.test(ref.Authorization));
  T('moves to the next one', get('a').next === now + 5 * M && JSON.parse(get('a').q).length === 1); T('too late is dropped', get('c').next === now + 30 * M); T('not due is untouched', JSON.parse(get('b').q).length === 1); T('counts', r.people === 2 && r.sent === 4 && r.next === now + 5 * M, r);
  out = []; run(); T('never twice', !out.length);
  /* the phone writes at the same moment: its version stays */
  put('a', [it(-1, 'old')], { d1:sub('a1') }); const s1 = sub('a1'); let n = 0; before = function w(u) { if (/batchWrite/.test(u) && !n++) put('a', [it(2, 'new')], { d1:s1 }); else if (!n) before = w; }; out = []; r = run(); T('a newer version is not overwritten', !out.length && r.busy === 1 && JSON.parse(get('a').q)[0][2] === 'new', r); before = null;
  put('a', [it(-1, 'x')], { d1:sub('a1') }); run(); T('last one leaves nothing waiting', get('a').next === null);
  out = []; put('a', [it(-1, 'x'), it(9, 'y')], { d1:sub('a1'), d2:sub('a2') }); fail = { a2:410 }; r = run(); T('a removed device is forgotten', Object.keys(get('a').subs).join() === 'd1' && r.gone === 1, get('a'));
  put('a', [it(-1, 'x'), it(9, 'y')], { d1:sub('a1') }); fail = { a1:404 }; run(); run(now + 9 * M); T('no device left, nothing kept', get('a') === undefined, get('a'));
  put('a', [it(-1, 'x'), it(9, 'y')], { d1:sub('a1') }); fail = { a1:500 }; r = run(); T('a passing fault keeps the device', !!get('a').subs.d1 && r.failed === 1 && r.why[500] === 1, r);
  /* what a hostile owner could write */
  fail = {}; out = [];
  for (const d of [{ next:1, q:'{', subs:{ a:sub('z') } }, { next:1, q:'[[1],[null],5,[1e400,"main","x"]]', subs:{ a:sub('z') } }, { next:1, q:5, subs:'x' }, { next:1 }, { next:1, q:JSON.stringify([it(-1, 'x')]), subs:{ a:sub('z', { e:'https://evil.com/x' }) } }, { next:1, q:JSON.stringify([it(-1, 'x')]), subs:{ 'a`.b':sub('z') } }, { next:1, q:JSON.stringify([it(-1, 'x')]), subs:{ a:sub('z', { p:'B' + 'A'.repeat(86) }) } }]) { raw('z', d); run(); T('bad data stops nothing', get('z') === undefined || get('z').next === null, d); }
  write([['users/z/data/habits', { next:1, list:[] }]]); run(); T('and sends nothing', !out.length, out.length);
  put('z', Array.from({ length:80 }, (_, i) => it(-1, 'n' + i)), Object.fromEntries(Array.from({ length:30 }, (_, i) => ['d' + i, sub('z' + i)]))); run(); T('a flood is cut', out.length === 150, out.length);
  T('broken letters do not stop it', (() => { put('z', [it(-1, 'a')], { d:sub('z') }); raw('y', { next:now - M, q:JSON.stringify([[now - M, 'main', 'x\ud83d', 'b', 'g', '']]), subs:{ d:sub('y') } }); out = []; run(); return out.length === 2; })(), out.length);
  /* many people in one minute */
  out = []; write(Array.from({ length:230 }, (_, i) => ['users/p' + i + '/data/push', rec([it(-1, 't')], { d:sub('p' + i) })])); const t0 = Date.now(); run(); T('230 people in one run', out.length === 230, out.length); console.log('  230 people:', Date.now() - t0, 'ms'); T('fast enough', Date.now() - t0 < 30000);

  /* ----- the quiet minutes ----- */
  write([['users/a/data/push', rec([[Date.now() + 2 * M, 'main', 'x', '', 'g', '']], { d:sub('a1') })]]); delete cache.n; call('tick'); asked = 0; call('tick'); call('tick'); T('nothing due: the database is not asked', asked === 0); T('but knows when', Math.abs(JSON.parse(cache.n).next - Date.now() - 2 * M) < 5000);
  cache.n = JSON.stringify({ until:Date.now() + 9e5, next:Date.now() - 1 }); asked = 0; call('tick'); T('asks when it is time', asked > 0); free = false; asked = 0; delete cache.n; call('tick'); T('two at once: one waits', asked === 0);
  T('logs hold no names', !logs.some(x => /قراءة|users\//.test(x)));
  call('stop'); T('stops', !trig.length);
  T.end(); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
