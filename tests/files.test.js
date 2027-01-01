/* Checks that need no browser: every Arabic text has an English one, one version number, a current protection policy. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { checks, ROOT } = require('./lib');
const T = checks('files'), s = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const EN = JSON.parse(s.match(/let EN = IS_EN \? (\{.*\}) : null;/)[1]), code = s.replace(/let EN = IS_EN \? \{.*\} : null;/, '');
const used = new Set([...code.matchAll(/\btr\(("(?:[^"\\]|\\.)*")\)/g)].map(m => JSON.parse(m[1]).trim()).filter(Boolean)), keys = new Set(Object.keys(EN).map(k => k.trim()));
T('texts without English', ![...used].some(k => !keys.has(k) && !['العربية', 'ع'].includes(k)), [...used].filter(k => !keys.has(k)));
T('English texts nobody uses', ![...keys].some(k => !used.has(k)), [...keys].filter(k => !used.has(k)));
const v = (code.match(/const VERSION = '([\d.]+)'/) || [])[1];
T('version in the page', !!v); T('no other version in the page', !/الإصدار \d/.test(s)); T('same version in the README', fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').includes('الإصدار ' + v));
T('policy is current', spawnSync(process.execPath, [path.join(ROOT, 'tools/csp.js'), '--check']).status === 0);
T('no inline handlers', !/<[a-z][^>]*\son(click|load|error|input|change)=/i.test(code));
T('no outside scripts', ![...s.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].some(m => /^(https?:)?\/\//.test(m[1])));
T('kept files exist', [...s.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].every(m => fs.existsSync(path.join(ROOT, m[1]))) && /naseejDone|notificationclick/.test(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')));
T.end();
