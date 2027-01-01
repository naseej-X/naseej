/* Brings the speech model once, the first time the voice button is pressed: too big to carry in the installer.
   Checked file by file against the sums below before it is used. argv: the folder to fill. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { Readable, Transform } = require('stream'), { pipeline } = require('stream/promises');
const { net } = require('electron'), bz2 = require('unbzip2-stream'), tar = require('tar-stream');
const URL_ = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemotron-3.5-asr-streaming-0.6b-1120ms-int8-2026-06-11.tar.bz2';
const SUMS = {
  'decoder.int8.onnx':'19f9c98fc6d0a2c33a65a43b36fdb2e914c26c0aa9764be3aebc502a1e982fb0',
  'encoder.int8.onnx':'2fff2166acaa535bd969fb223c1f0783d71029f143cb298bc54c2afe85abf772',
  'joiner.int8.onnx':'4101c7c679a0bc30483794b27a059e34e79232aa2068d78d51231a22c8b0d7ce',
  'tokens.txt':'729cc103155bafa785f9cd45746cd41cabe97eab7182fc04d594129587958f8a'
};
const dir = process.argv[2], part = dir + '.part', port = process.parentPort;
(async () => {
  fs.rmSync(part, { recursive:true, force:true }); fs.mkdirSync(part, { recursive:true });
  const r = await net.fetch(URL_);
  if (!r.ok) throw new Error('http ' + r.status);
  const all = +r.headers.get('content-length') || 0; let got = 0, shown = -1;
  const count = new Transform({ transform(c, e, cb) { got += c.length; const p = all ? Math.floor(got / all * 100) : 0; if (p !== shown) port.postMessage({ type:'progress', value:shown = p }); cb(null, c); } });
  const ex = tar.extract(), ok = new Set();
  ex.on('entry', (h, s, next) => {
    const n = path.posix.basename(h.name);
    if (h.type !== 'file' || !SUMS[n]) { s.on('end', next); s.resume(); return; }
    const sum = crypto.createHash('sha256');
    s.on('data', d => sum.update(d));
    pipeline(s, fs.createWriteStream(path.join(part, n))).then(() => { if (sum.digest('hex') !== SUMS[n]) throw new Error('sum ' + n); ok.add(n); next(); }).catch(next);
  });
  await pipeline(Readable.fromWeb(r.body), count, bz2(), ex);
  if (ok.size !== Object.keys(SUMS).length) throw new Error('missing files');
  fs.rmSync(dir, { recursive:true, force:true }); fs.renameSync(part, dir);
  port.postMessage({ type:'done' });
})().catch(e => { try { fs.rmSync(part, { recursive:true, force:true }); } catch (x) {} port.postMessage({ type:'failed', full:e && e.code === 'ENOSPC', detail:String(e && e.message || e) }); });
