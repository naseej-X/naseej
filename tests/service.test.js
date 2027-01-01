/* functions/index.js against Google's own Firestore emulator, and a pretend notification service. Nothing leaves this computer. */
const { spawn } = require('child_process'), net = require('net'), path = require('path'), fs = require('fs');
const { checks, until } = require('./lib'), F = path.join(__dirname, '..', 'functions');
if (!process.env.FS_JAR || !fs.existsSync(path.join(F, 'node_modules'))) { console.log('service: not run, needs FS_JAR and npm ci in functions/'); process.exit(process.env.CI ? 1 : 0); }
(async () => {
  const T = checks('service'), e = spawn('java', ['-jar', process.env.FS_JAR, '--port', '8098'], { stdio:'ignore' });
  process.on('exit', () => e.kill());
  await until(() => new Promise(r => { const s = net.connect(8098, '127.0.0.1', () => { s.destroy(); r(true); }); s.on('error', () => r(false)); }), 20000);
  process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8098'; process.env.GOOGLE_CLOUD_PROJECT = 'naseej-test';
  const { run, okSub } = require(F), { Firestore } = require(path.join(F, 'node_modules/@google-cloud/firestore')), wp = require(path.join(F, 'node_modules/web-push')), crypto = require('crypto');
  const db = new Firestore({ projectId:'naseej-test' }), now = Date.now(), M = 60000;
  const ec = crypto.createECDH('prime256v1'); ec.generateKeys();
  const sub = (id, x = {}) => ({ e:'https://fcm.googleapis.com/fcm/send/' + id, p:ec.getPublicKey().toString('base64url'), a:crypto.randomBytes(16).toString('base64url'), pid:'main', l:'ar', t:now, ...x });
  const put = (u, q, subs) => db.doc(`users/${u}/data/push`).set({ q:JSON.stringify(q), next:q.length ? q[0][0] : null, subs }), get = async u => (await db.doc(`users/${u}/data/push`).get()).data();
  let out = [], fail = {}; const send = async (s, b) => { const id = s.endpoint.split('/').pop(); if (fail[id]) throw Object.assign(new Error('x'), { statusCode:fail[id] }); out.push([id, JSON.parse(b)]); };
  const it = (m, t, pid = 'main') => [now + m * M, pid, t, 'نص', 'naseej-' + t, 'main~h1~2027-01-01'];

  for (const [u, ok] of [['https://fcm.googleapis.com/a', 1], ['https://web.push.apple.com/a', 1], ['https://updates.push.services.mozilla.com/a', 1], ['https://wns2-par02p.notify.windows.com/w', 1], ['http://fcm.googleapis.com/a', 0], ['https://fcm.googleapis.com.evil.com/a', 0], ['https://169.254.169.254/a', 0], ['https://metadata.google.internal/', 0], ['https://fcm.googleapis.com@evil.com/', 0], ['https://fcm.googleapis.com:8443/', 0]]) T('address ' + u, okSub(sub('x', { e:u })) === !!ok);

  await put('a', [it(-1, 'قراءة'), it(0, 'مشي'), it(5, 'لاحقة')], { d1:sub('a1'), d2:sub('a2', { l:'en' }), d3:sub('a3', { pid:'pwork1' }) });
  await put('b', [it(10, 'بعد')], { d1:sub('b1') }); await put('c', [it(-90, 'قديمة'), it(30, 'جاية')], { d1:sub('c1') }); await db.doc('users/a/data/habits').set({ list:[] });
  let r = await run(db, send, now);
  T('only what is due, to who watches it', out.map(x => x[0] + x[1].t).sort().join() === ['a1قراءة', 'a1مشي', 'a2قراءة', 'a2مشي'].sort().join(), out); T('with its button and language', out[0][1].d === 'main~h1~2027-01-01' && out.find(x => x[0] === 'a2')[1].l === 'en');
  T('moves to the next one', (await get('a')).next === now + 5 * M && JSON.parse((await get('a')).q).length === 1); T('too late is dropped', (await get('c')).next === now + 30 * M); T('not due is untouched', JSON.parse((await get('b')).q).length === 1); T('counts', r.people === 2 && r.sent === 4, r);
  out = []; await run(db, send, now); T('never twice', out.length === 0);
  await put('a', [it(-1, 'x')], { d1:sub('a1') }); await Promise.all([run(db, send, now), run(db, send, now), run(db, send, now)]); T('three runs at once send one', out.length === 1, out);
  T('last one leaves nothing waiting', (await get('a')).next === null);
  /* devices that are gone */
  out = []; await put('a', [it(-1, 'x'), it(9, 'y')], { d1:sub('a1'), d2:sub('a2') }); fail = { a2:410 }; r = await run(db, send, now); T('a removed device is forgotten', Object.keys((await get('a')).subs).join() === 'd1' && r.gone === 1);
  await put('a', [it(-1, 'x')], { d1:sub('a1') }); fail = { a1:404 }; await run(db, send, now); T('no device left, nothing kept', !(await get('a')));
  await put('a', [it(-1, 'x'), it(9, 'y')], { d1:sub('a1') }); fail = { a1:500 }; r = await run(db, send, now); T('a passing fault keeps the device', !!(await get('a')).subs.d1 && r.failed === 1 && r.why[500] === 1);
  /* what a hostile owner could write */
  fail = {}; out = []; const bad = db.doc('users/z/data/push');
  for (const d of [{ next:1, q:'{', subs:{ a:sub('z') } }, { next:1, q:'[[1],[null],5]', subs:{ a:sub('z') } }, { next:1, q:5, subs:'x' }, { next:1 }, { next:1, q:JSON.stringify([it(-1, 'x')]), subs:{ a:sub('z', { e:'https://evil.com/x' }) } }]) { await bad.set(d); await run(db, send, now); T('bad data stops nothing', !(await bad.get()).exists || (await bad.get()).data().next === null, d); }
  T('and sends nothing', out.length === 0, out);
  await put('z', Array.from({ length:80 }, (_, i) => it(-1, 'n' + i)), Object.fromEntries(Array.from({ length:30 }, (_, i) => ['d' + i, sub('z' + i)]))); await run(db, send, now); T('a flood is cut', out.length === 150, out.length);
  /* many people in one minute */
  out = []; await Promise.all(Array.from({ length:450 }, (_, i) => put('p' + i, [it(-1, 't')], { d:sub('p' + i) }))); const t0 = Date.now(); await run(db, send, now); T('450 people in one run', out.length === 450, out.length); T('fast enough', Date.now() - t0 < 30000, Date.now() - t0);
  /* the real sender can encrypt for these keys */
  const v = wp.generateVAPIDKeys(), d = wp.generateRequestDetails({ endpoint:sub('k').e, keys:{ p256dh:sub('k').p, auth:sub('k').a } }, 'x', { TTL:1800, urgency:'high', vapidDetails:{ subject:'mailto:a@b.co', publicKey:v.publicKey, privateKey:v.privateKey } });
  T('real request', d.method === 'POST' && /^vapid /.test(d.headers.Authorization) && d.body.length > 20 && d.headers.Urgency === 'high');
  T.end(); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
