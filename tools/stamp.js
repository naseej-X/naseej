/* Run after every edit:  node tools/stamp.js      (--check only checks; the tests use it)
   Writes the list of files into index.html, desktop.html, js/load.js and sw.js, each with the fingerprint of its content.
   The browser refuses a file whose content is not the one listed, so a page never mixes two versions. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
const CSS = ['base', 'settings', 'lists', 'themes', 'goals', 'extras', 'task-views', 'more', 'shapes', 'assistant', 'home', 'build'].map(x => `css/${x}.css`);
/* the order matters: a file may use what was defined in the files before it while it loads */
const CORE = ['core/lang', 'core/errors', 'core/base', 'core/data', 'core/sync', 'core/theme', 'pages/shell', 'pages/stats', 'pages/settings', 'pages/start', 'pages/tasks', 'shapes/shapes', 'assistant/bar',
  'core/sheet', 'core/extras', 'pages/reports', 'pages/goals', 'pages/side', 'core/prayer', 'pages/badges', 'pages/search', 'pages/timer', 'pages/calendar', 'core/reminders', 'core/push', 'build/list', 'pages/home',
  'core/render', 'core/actions', 'core/cloud', 'core/events', 'core/boot'].map(x => `js/${x}.js`);
/* fetched when needed: need('build') */
const PARTS = {
  en: ['lang/en.js'],
  firebase: ['app', 'auth', 'firestore'].map(x => `lib/firebase-12.19.0/firebase-${x}-compat.js`),
  build: ['js/build/art.js', 'js/build/view.js'],
  assistant: ['js/assistant/understand.js', 'js/assistant/reply.js', 'js/assistant/voice.js'],
  tasks: ['js/shapes/tasks.js'], cal: ['js/shapes/calendar.js'], shapes: ['js/shapes/previews.js'], share: ['js/pages/share.js']
};
const POLICY = form => ["default-src 'none'", "script-src 'self' https://apis.google.com", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", 'font-src https://fonts.gstatic.com', "img-src 'self' data: blob:",
  "connect-src 'self' https://*.googleapis.com https://apis.google.com https://script.google.com https://script.googleusercontent.com https://fonts.gstatic.com",
  'frame-src https://nacej-6ed23.firebaseapp.com https://accounts.google.com https://apis.google.com', "worker-src 'self'", "manifest-src 'self'", "base-uri 'none'", `form-action ${form}`, "object-src 'none'"].join('; ');

const check = process.argv.includes('--check'), now = {};
const read = f => now[f] !== undefined ? now[f] : fs.readFileSync(path.join(ROOT, f));
const sum = f => crypto.createHash('sha256').update(read(f)).digest('base64');
const url = (f, h = sum(f)) => `${f}?v=${h.replace(/\W/g, '').slice(0, 10)}`;
const swap = (f, pairs) => { let s = read(f).toString(); for (const [re, t] of pairs) { if (!re.test(s)) throw new Error(f + ': place not found ' + re); s = s.replace(re, () => t); } now[f] = s; };
const csp = form => [/<meta http-equiv="Content-Security-Policy" content="[^"]*">/, `<meta http-equiv="Content-Security-Policy" content="${POLICY(form)}">`];
const js = (f, x = '') => `<script${x} src="${url(f)}" integrity="sha256-${sum(f)}"></script>`;

swap('js/load.js', [[/const PARTS = \{[\s\S]*?\};/, `const PARTS = {\n${Object.entries(PARTS).map(([k, l]) => `  ${k}:[${l.map(f => `['${f}', '${sum(f)}']`).join(', ')}]`).join(',\n')}\n};`]]);
swap('index.html', [csp("'none'"), [/<!--css-->[\s\S]*?<!--\/css-->/, `<!--css-->\n${CSS.map(f => `<link rel="stylesheet" href="${url(f)}" integrity="sha256-${sum(f)}">`).join('\n')}\n<!--/css-->`],
  [/<!--js-->[\s\S]*?<!--\/js-->/, `<!--js-->\n${js('js/load.js')}\n${CORE.map(f => js(f, ' defer')).join('\n')}\n<!--/js-->`]]);
/* only desktop.html may send a form: it hands the sign-in result to the Windows program on the same computer */
swap('desktop.html', [csp('http://127.0.0.1:*'), [/<script src="js\/desktop-login\.js[^>]*>/, js('js/desktop-login.js').replace('</script>', '')]]);
const list = l => l.map(([u, f]) => `  '${u}':'${sum(f)}'`).join(',\n');
const MAIN = [['', 'index.html'], ...['privacy.html', 'privacy-en.html', 'manifest.json', 'icons/icon-192.png'].map(f => [f, f]), ...[...CSS, 'js/load.js', ...CORE, ...Object.entries(PARTS).filter(([k]) => !['en', 'firebase'].includes(k)).flatMap(x => x[1])].map(f => [url(f), f])];
const MORE = [...PARTS.en, ...PARTS.firebase].map(f => [url(f), f]);
swap('sw.js', [[/const MAIN = \{[\s\S]*?\};/, `const MAIN = {\n${list(MAIN)}\n};`], [/const MORE = \{[\s\S]*?\};/, `const MORE = {\n${list(MORE)}\n};`],
  [/const BUILD = '[^']*';/, `const BUILD = '${crypto.createHash('sha256').update(list(MAIN) + list(MORE)).digest('hex').slice(0, 12)}';`]]);

let old = 0;
for (const [f, s] of Object.entries(now)) { if (fs.readFileSync(path.join(ROOT, f), 'utf8') === s) continue; old = 1; if (!check) fs.writeFileSync(path.join(ROOT, f), s); console.log(f + (check ? ': out of date, run: node tools/stamp.js' : ': updated')); }
/* every script in the folders is on a list */
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes:true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
const known = new Set([...CSS, ...CORE, ...Object.values(PARTS).flat(), 'js/load.js', 'js/desktop-login.js']);
const lost = [...walk('js'), ...walk('css'), ...walk('lang')].filter(f => !known.has(f));
if (lost.length) { console.log('not on any list: ' + lost.join(', ')); old = 1; }
process.exitCode = check || lost.length ? old : 0;
module.exports = { CSS, CORE, PARTS };
