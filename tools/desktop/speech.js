/* Turns speech into text on this computer, in a process of its own so the window never stalls.
   Started in the folder that holds the model: the names stay plain even when the Windows user name is not. */
const sherpa = require('sherpa-onnx-node');
const RATE = 16000, port = process.parentPort;
let rec = null, cur = null;
const say = m => port.postMessage({ id:cur.id, ...m });
function decode() { while (rec.isReady(cur.st)) rec.decode(cur.st); return rec.getResult(cur.st).text.trim(); }
function finish() {
  if (!cur) return;
  cur.st.acceptWaveform({ sampleRate:RATE, samples:new Float32Array(RATE * 1.5) });
  cur.st.inputFinished();
  say({ type:'text', text:decode() }); say({ type:'end' });
  cur = null;
}
port.on('message', ({ data:m }) => {
  try {
    if (m.type === 'start') {
      cur = { id:m.id, n:0 };
      if (!rec) rec = new sherpa.OnlineRecognizer({
        featConfig:{ sampleRate:RATE, featureDim:80 },
        modelConfig:{ transducer:{ encoder:'encoder.int8.onnx', decoder:'decoder.int8.onnx', joiner:'joiner.int8.onnx' }, tokens:'tokens.txt', numThreads:2, provider:'cpu' },
        /* seconds of silence that end it: before anything is said, then after something is */
        enableEndpoint:true, rule1MinTrailingSilence:7, rule2MinTrailingSilence:1.6, rule3MinUtteranceLength:60
      });
      cur.st = rec.createStream();
      cur.st.setOption('language', m.lang === 'en' ? 'en' : 'ar');
      cur.st.acceptWaveform({ sampleRate:RATE, samples:new Float32Array(RATE / 2) });
    } else if (!cur || m.id !== cur.id) return;
    else if (m.type === 'audio') {
      cur.st.acceptWaveform({ sampleRate:RATE, samples:m.samples });
      const t = decode();
      if (t && t !== cur.t) say({ type:'text', text:cur.t = t });
      if (rec.isEndpoint(cur.st)) finish();
    } else if (m.type === 'stop') finish();
    else if (m.type === 'abort') cur = null;
  } catch (e) { if (cur) say({ type:'error', error:'failed', detail:String(e && e.message || e) }); cur = null; }
});
