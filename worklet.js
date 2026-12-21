// The microphone for the live lesson. Input 0 is the microphone, input 1 is the teacher's own sound on its way to
// the speakers. Every 32 ms the page gets 512 samples at 16 kHz and how loud both were, eight milliseconds at a time:
// this is how it tells the student from the teacher's echo.
//
// The device records at 44.1 or 48 kHz. A windowed-sinc filter brings it down to 16 kHz: the high part of s, f and th
// is cut off cleanly instead of folding back into the voice as noise.
const OUT = 16000, SIZE = 512, SUB = 128;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
function bessel(x) { let s = 1, t = 1; for (let k = 1; k < 24; k++) { t *= (x / (2 * k)) ** 2; s += t; } return s; }

class Capture16k extends AudioWorkletProcessor {
  constructor() {
    super();
    const g = gcd(sampleRate, OUT);
    this.up = OUT / g;
    this.down = sampleRate / g;
    this.half = this.up === this.down ? 0 : Math.ceil(24 * Math.max(1, sampleRate / OUT));
    this.taps = this.half ? this.design() : null;
    this.hist = new Float32Array(8192);
    this.len = this.half; // silence before the first sample
    this.at = this.half;  // the input sample under the next output sample
    this.phase = 0;
    this.fresh();
    this.sub = 0;
    this.mq = 0;
    this.rq = 0;
    this.qn = 0;
  }

  fresh() {
    this.pcm = new Int16Array(SIZE);
    this.mic = new Float32Array(SIZE / SUB);
    this.ref = new Float32Array(SIZE / SUB);
    this.n = 0;
  }

  // one row of filter weights for each position an output sample can have between two input samples
  design() {
    const H = this.half, fc = Math.min(7500, sampleRate * 0.47) / sampleRate, b = 6.5, b0 = bessel(b), rows = [];
    for (let p = 0; p < this.up; p++) {
      const row = new Float32Array(2 * H), frac = p / this.up;
      let sum = 0;
      for (let i = 0; i < 2 * H; i++) {
        const x = i - H + 1 - frac, r = x / H;
        const w = Math.abs(r) < 1 ? bessel(b * Math.sqrt(1 - r * r)) / b0 : 0;
        const s = x === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * x) / (Math.PI * x);
        row[i] = s * w;
        sum += row[i];
      }
      for (let i = 0; i < 2 * H; i++) row[i] /= sum;
      rows.push(row);
    }
    return rows;
  }

  process(inputs) {
    const mic = inputs[0] && inputs[0][0], ref = inputs[1] && inputs[1][0];
    if (!mic) return true;
    const n = mic.length, H = this.half;
    if (this.len + n > this.hist.length) {
      const from = this.at - H;
      this.hist.copyWithin(0, from, this.len);
      this.len -= from;
      this.at -= from;
    }
    this.hist.set(mic, this.len);
    this.len += n;
    let a = 0, b = 0;
    for (let i = 0; i < n; i++) a += mic[i] * mic[i];
    if (ref) for (let i = 0; i < n; i++) b += ref[i] * ref[i];
    this.mq += a;
    this.rq += b;
    this.qn += n;
    while (this.at + H < this.len) {
      let v = 0;
      if (H) {
        const row = this.taps[this.phase], from = this.at - H + 1, h = this.hist;
        for (let i = 0; i < 2 * H; i++) v += row[i] * h[from + i];
      } else v = this.hist[this.at];
      this.phase += this.down;
      this.at += Math.floor(this.phase / this.up);
      this.phase %= this.up;
      this.pcm[this.n++] = v >= 1 ? 32767 : v <= -1 ? -32768 : Math.round(v * 32767);
      if (++this.sub === SUB) {
        const k = this.n / SUB - 1, q = Math.max(1, this.qn);
        this.mic[k] = Math.sqrt(this.mq / q);
        this.ref[k] = Math.sqrt(this.rq / q);
        this.sub = 0;
        this.mq = 0;
        this.rq = 0;
        this.qn = 0;
      }
      if (this.n === SIZE) {
        this.port.postMessage({ pcm: this.pcm, mic: this.mic, ref: this.ref }, [this.pcm.buffer, this.mic.buffer, this.ref.buffer]);
        this.fresh();
      }
    }
    return true;
  }
}

registerProcessor('capture-16k', Capture16k);
