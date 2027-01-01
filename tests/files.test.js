/* Checks that need no browser: every Arabic text has an English one, one version number, a current protection policy. */
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const { checks, ROOT } = require('./lib');
const T = checks('files'), { CORE, PARTS } = require('../tools/stamp');
const get = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), s = get('index.html'), code = [...CORE, ...Object.entries(PARTS).filter(([k]) => !['en', 'firebase'].includes(k)).flatMap(x => x[1]), 'js/load.js'].map(get).join('\n');
const EN = JSON.parse(get('lang/en.js').match(/EN = (\{[\s\S]*\});/)[1]);
const used = new Set([...code.matchAll(/\btr\(("(?:[^"\\]|\\.)*")\)/g)].map(m => JSON.parse(m[1]).trim()).filter(Boolean)), keys = new Set(Object.keys(EN).map(k => k.trim()));
T('texts without English', ![...used].some(k => !keys.has(k) && !['العربية', 'ع'].includes(k)), [...used].filter(k => !keys.has(k)));
T('English texts nobody uses', ![...keys].some(k => !used.has(k)), [...keys].filter(k => !used.has(k)));
const v = (code.match(/const VERSION = '([\d.]+)'/) || [])[1];
T('version in the page', !!v); T('no other version in the page', !/الإصدار \d/.test(s + code)); T('same version in the README', fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8').includes('الإصدار ' + v));
T('lists and fingerprints are current', spawnSync(process.execPath, [path.join(ROOT, 'tools/stamp.js'), '--check']).status === 0);
T('no inline handlers', !/<[a-z][^>]*\son(click|load|error|input|change)=/i.test(code + s));
T('no outside scripts', ![...s.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].some(m => /^(https?:)?\/\//.test(m[1])));
T('kept files exist', [...s.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].every(m => fs.existsSync(path.join(ROOT, m[1].split('?')[0]))) && /naseejDone|notificationclick/.test(fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')));
const big = [...CORE, ...Object.values(PARTS).flat()].filter(f => /^js/.test(f) && get(f).length > 130000);
T('no huge file again', !big.length, big);
T('no code inside the page', !/<script>|<style>/.test(s));
T.end();
