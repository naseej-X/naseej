const { contextBridge, ipcRenderer } = require('electron');
/* ----- the microphone: open only between listen() and its end ----- */
let L = null;
function close(l) { if (l.off) return; l.off = true; if (l.ac) l.ac.close(); if (l.ms) l.ms.getTracks().forEach(t => t.stop()); }
function over(type, v) { const l = L; if (!l) return; L = null; close(l); ipcRenderer.send('speech-off'); l.cb(type, v || ''); }
ipcRenderer.on('speech', (e, m) => {
  if (!L || m.id !== L.id) return;
  if (m.type === 'text') L.cb('text', m.text);
  else over(m.type, m.error);
});
async function listen(lang, cb) {
  if (L) cancel();
  const l = L = { id:nextId(), cb };
  try {
    if (await ipcRenderer.invoke('speech-start', l.id, lang === 'en' ? 'en' : 'ar') === 'setup') { if (L === l) over('error', 'aborted'); return; }
    const ms = await navigator.mediaDevices.getUserMedia({ audio:{ channelCount:1, echoCancellation:true, noiseSuppression:true, autoGainControl:true } });
    l.ms = ms;
    if (L !== l) { l.off = false; close(l); return; }
    const ac = l.ac = new AudioContext({ sampleRate:16000 }), node = ac.createScriptProcessor(4096, 1, 1);
    node.onaudioprocess = e => { if (L === l && !l.stopped) ipcRenderer.send('speech-audio', l.id, new Float32Array(e.inputBuffer.getChannelData(0))); };
    ac.createMediaStreamSource(ms).connect(node); node.connect(ac.destination);
    ms.getTracks()[0].onended = () => { if (L === l) stop(); };
  } catch (e) {
    if (L === l) over('error', e && e.name === 'NotAllowedError' ? 'not-allowed' : e && (e.name === 'NotFoundError' || e.name === 'NotReadableError') ? 'audio-capture' : 'failed');
  }
}
let N = 0;
const nextId = () => ++N;
function stop() { if (L && !L.stopped) { L.stopped = true; close(L); ipcRenderer.send('speech-stop', L.id); } }
function cancel() { if (L) { const l = L; L = null; close(l); ipcRenderer.send('speech-abort', l.id); ipcRenderer.send('speech-off'); } }
/* the only things the site can ask of the program */
if (location.origin === 'https://naseej-x.github.io') contextBridge.exposeInMainWorld('naseejDesktop', {
  googleSignIn: () => ipcRenderer.invoke('google-sign-in', document.documentElement.lang),
  listen: (lang, cb) => { listen(lang, cb); }, listenStop: stop, listenCancel: cancel
});
