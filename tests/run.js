/* Runs every test, a few at a time. */
const { spawn } = require('child_process'), path = require('path');
const jobs = [['files'], ['sync'], ['guest', 'ar'], ['guest', 'en'], ['device', 'ar'], ['device', 'en'], ['batch', 'ar'], ['batch', 'en'], ['safety', 'ar'], ['safety', 'en'], ['push', 'ar'], ['push', 'en'], ['emulator'], ['service']];
let failed = 0;
const next = () => new Promise(done => {
  const j = jobs.shift(); if (!j) return done();
  let out = ''; const p = spawn(process.execPath, [path.join(__dirname, j[0] + '.test.js'), ...j.slice(1)], { timeout:240000 });
  p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', c => { if (c) failed++; console.log(out.trim() + (c ? `\n  ^ ${j.join(' ')} failed` : '')); next().then(done); });
});
Promise.all([next(), next(), next()]).then(() => { console.log(failed ? failed + ' failed' : 'all passed'); process.exit(failed ? 1 : 0); });
