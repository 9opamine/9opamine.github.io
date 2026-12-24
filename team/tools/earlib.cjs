// loads the page's worklet and ear in Node
const fs = require('fs'), vm = require('vm');
const REPO = '/home/user/9opamine.github.io';
function capture(rate, src = fs.readFileSync(REPO + '/worklet.js', 'utf8')) {
  let cls; const out = [];
  const box = { sampleRate: rate, AudioWorkletProcessor: class { constructor() { this.port = { postMessage: m => out.push(m) }; } }, registerProcessor: (n, c) => { cls = c; }, Float32Array, Int16Array, Uint8Array, Math, Array };
  vm.createContext(box); vm.runInContext(src, box);
  const node = new cls({ processorOptions: { chunk: 800 } });
  return { out, feed(mic, ref) { for (let i = 0; i + 128 <= mic.length; i += 128) node.process([[mic.subarray(i, i + 128)], ref ? [ref.subarray(i, i + 128)] : []]); return out; } };
}
const pcm24 = k => { const b = fs.readFileSync(`${__dirname}/speech/${k}.pcm`), a = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), f = new Float32Array(a.length); for (let i = 0; i < a.length; i++) f[i] = a[i] / 32768; return f; };
// plain linear-phase upsampling is enough to bring test speech to the device rate
function resample(x, from, to) { const n = Math.floor(x.length * to / from), o = new Float32Array(n), H = 24, fc = Math.min(1, to / from) * 0.5; for (let i = 0; i < n; i++) { const p = i * from / to, c = Math.floor(p); let v = 0; for (let j = c - H + 1; j <= c + H; j++) { if (j < 0 || j >= x.length) continue; const d = p - j, w = 0.5 + 0.5 * Math.cos(Math.PI * d / H); v += x[j] * w * (d === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * d) / (Math.PI * d)); } o[i] = v; } return o; }
module.exports = { capture, pcm24, resample, REPO, fs };
