/* Naseej for Windows: the site in a window of its own. */
const { app, BrowserWindow, Menu, ipcMain, session, shell, utilityProcess } = require('electron');
const http = require('http'), crypto = require('crypto'), path = require('path');
const ORIGIN = 'https://naseej-x.github.io', SITE = ORIGIN + '/naseej/';
const ours = u => { try { const x = new URL(u); return x.origin === ORIGIN && x.pathname.startsWith('/naseej/'); } catch (e) { return false; } };
const outside = u => { try { if (['https:', 'mailto:'].includes(new URL(u).protocol)) shell.openExternal(u); } catch (e) {} };
let win = null, pending = null;
const front = () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus(); };

/* Google sign-in happens in the person's browser; desktop.html posts the result here.
   Listens on this computer only, for one answer carrying the one-time code, for five minutes at most. */
function googleSignIn(lang) {
  if (pending) pending(null);
  return new Promise((resolve, reject) => {
    const state = crypto.randomBytes(32).toString('base64url'), en = lang === 'en';
    const page = t => `<!DOCTYPE html><html lang="${en ? 'en' : 'ar'}" dir="${en ? 'ltr' : 'rtl'}"><meta charset="utf-8"><title>Naseej</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#F5F3F0;color:#2A211F;font:600 1.3rem/1.8 'Segoe UI',Tahoma,sans-serif;text-align:center"><p>${t}</p></body></html>`;
    const srv = http.createServer((q, r) => {
      const send = (code, t) => { r.writeHead(code, { 'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store', 'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'", Connection:'close' }); r.end(page(t)); };
      const no = () => send(400, en ? 'This link is no longer valid. Try again from the program.' : 'هذا الرابط انتهى. حاول مرة ثانية من البرنامج.');
      if (q.method !== 'POST' || q.url !== '/' || q.headers.host !== '127.0.0.1:' + srv.address().port) return no();
      let b = '';
      q.setEncoding('utf8');
      q.on('data', d => { b += d; if (b.length > 20000) q.destroy(); });
      q.on('end', () => {
        const f = new URLSearchParams(b), got = Buffer.from(f.get('state') || ''), want = Buffer.from(state);
        if (got.length !== want.length || !crypto.timingSafeEqual(got, want) || !(f.get('idToken') || f.get('accessToken'))) return no();
        send(200, en ? 'You are signed in ✓<br>Go back to the Naseej program. You can close this page.' : 'تم تسجيل الدخول ✓<br>ارجع لبرنامج نسيج، وتقدر تسكّر هذه الصفحة.');
        finish({ idToken:f.get('idToken') || '', accessToken:f.get('accessToken') || '' });
        front();
      });
    });
    const timer = setTimeout(() => finish(null), 300000);
    const finish = v => { clearTimeout(timer); srv.close(); if (pending === finish) pending = null; resolve(v); };
    pending = finish;
    srv.on('error', e => { clearTimeout(timer); if (pending === finish) pending = null; reject(e); });
    srv.listen(0, '127.0.0.1', () => shell.openExternal(`${SITE}desktop.html?port=${srv.address().port}&state=${state}&lang=${en ? 'en' : 'ar'}`).catch(() => finish(null)));
  });
}

/* ----- speech: the page's microphone goes to speech.js, the words come back. Nothing leaves the computer. ----- */
let sp = null, mic = false, idle = null;
function speech() {
  if (sp) return sp;
  const p = sp = utilityProcess.fork(path.join(__dirname, 'speech.js'), [], { cwd:app.isPackaged ? path.join(process.resourcesPath, 'speech-model') : path.join(__dirname, 'speech-model'), serviceName:'Naseej speech' });
  p.on('message', m => { if (win) win.webContents.send('speech', m); });
  p.on('exit', () => { if (sp === p) { sp = null; if (win && p.last) win.webContents.send('speech', { id:p.last, type:'error', error:'failed' }); } });
  return p;
}
function speechIpc() {
  const from = e => e.senderFrame && !e.senderFrame.parent && ours(e.senderFrame.url);
  ipcMain.handle('speech-start', (e, id, lang) => { if (!from(e)) throw new Error('not allowed'); clearTimeout(idle); mic = true; const p = speech(); p.last = id; p.postMessage({ type:'start', id, lang }); });
  ipcMain.on('speech-audio', (e, id, samples) => { if (mic && sp && from(e) && samples instanceof Float32Array) sp.postMessage({ type:'audio', id, samples }); });
  for (const t of ['stop', 'abort']) ipcMain.on('speech-' + t, (e, id) => { if (sp && from(e)) sp.postMessage({ type:t, id }); });
  /* the model takes about a gigabyte of memory, so it is let go after three quiet minutes */
  ipcMain.on('speech-off', e => { if (!from(e)) return; mic = false; if (sp) sp.last = 0; clearTimeout(idle); idle = setTimeout(() => { if (sp) { const p = sp; sp = null; p.kill(); } }, 180000); });
}

function open() {
  win = new BrowserWindow({ width:1240, height:840, minWidth:360, minHeight:560, title:'نسيج', backgroundColor:'#F5F3F0', autoHideMenuBar:true,
    webPreferences:{ preload:path.join(__dirname, 'preload.js'), contextIsolation:true, sandbox:true, nodeIntegration:false, spellcheck:false } });
  win.on('closed', () => { win = null; });
  const w = win.webContents;
  w.setWindowOpenHandler(({ url }) => { outside(url); return { action:'deny' }; });
  const stay = (e, url) => { if (!ours(url)) { e.preventDefault(); outside(url); } };
  w.on('will-navigate', stay);
  w.on('will-redirect', (e, url, same, main) => { if (main) stay(e, url); });
  w.on('did-fail-load', (e, code, text, url, main) => { if (main && code !== -3 && !url.startsWith('file:')) w.loadFile(path.join(__dirname, 'offline.html')); });
  w.loadURL(SITE);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.setAppUserModelId('io.github.naseej-x.naseej');
  app.on('second-instance', front);
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    const may = new Set(['notifications', 'clipboard-sanitized-write']);
    session.defaultSession.setPermissionRequestHandler((w, p, cb, d) => cb(ours(d.requestingUrl || '') && (may.has(p) || p === 'media' && mic && (d.mediaTypes || []).join() === 'audio')));
    session.defaultSession.setPermissionCheckHandler((w, p, origin, d) => origin.replace(/\/$/, '') === ORIGIN && (may.has(p) || p === 'media' && mic && d.mediaType === 'audio'));
    ipcMain.handle('google-sign-in', (e, lang) => { if (!e.senderFrame || e.senderFrame.parent || !ours(e.senderFrame.url)) throw new Error('not allowed'); return googleSignIn(lang); });
    speechIpc();
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ label:'نسيج', submenu:[{ role:'reload', label:'تحديث' }, { role:'zoomIn', label:'تكبير', accelerator:'CmdOrCtrl+=' }, { role:'zoomOut', label:'تصغير' }, { role:'resetZoom', label:'الحجم العادي' }, { role:'togglefullscreen', label:'ملء الشاشة' }, { type:'separator' }, { role:'quit', label:'خروج' }] }, { label:'تحرير', submenu:[{ role:'undo', label:'تراجع' }, { role:'redo', label:'إعادة' }, { role:'cut', label:'قص' }, { role:'copy', label:'نسخ' }, { role:'paste', label:'لصق' }, { role:'selectAll', label:'تحديد الكل' }] }]));
    open();
  });
}
