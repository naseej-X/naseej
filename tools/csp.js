/* Writes the Content-Security-Policy of index.html and desktop.html.
   Inline scripts run only when their hash is listed, so run this after every edit to a script:
     node tools/csp.js            update both pages
     node tools/csp.js --check    only check (used by the tests) */
/* desktop.html hands the sign-in result to the Windows program on the same computer, so only it may send a form */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const POLICY = (h, form) => [
  "default-src 'none'",
  `script-src 'self' ${h} https://apis.google.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: blob:",
  "connect-src 'self' https://*.googleapis.com https://apis.google.com https://script.google.com https://script.googleusercontent.com https://fonts.gstatic.com",
  'frame-src https://nacej-6ed23.firebaseapp.com https://accounts.google.com https://apis.google.com',
  "worker-src 'self'", "manifest-src 'self'", "base-uri 'none'", `form-action ${form}`, "object-src 'none'"
].join('; ');
const policy = (f, s) => {
  const hashes = [...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`);
  return s.replace(/(<meta http-equiv="Content-Security-Policy" content=")[^"]*"/, (_, a) => a + POLICY(hashes.join(' '), f === 'desktop.html' ? 'http://127.0.0.1:*' : "'none'") + '"');
};
module.exports = policy;
if (require.main === module) {
  let bad = 0;
  for (const f of ['index.html', 'desktop.html']) {
    const p = path.join(__dirname, '..', f), s = fs.readFileSync(p, 'utf8'), t = policy(f, s);
    if (t === s) continue;
    if (process.argv.includes('--check')) { bad = 1; console.log(f + ': the policy is out of date, run: node tools/csp.js'); } else { fs.writeFileSync(p, t); console.log(f + ': updated'); }
  }
  process.exit(bad);
}
