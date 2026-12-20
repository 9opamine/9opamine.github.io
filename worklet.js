// Microphone capture for the live lesson: mono audio from the device rate down to 16 kHz,
// sent to the page as 16-bit PCM chunks, plus a loudness level for the on-screen animation.
class Capture16k extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const o = (options && options.processorOptions) || {};
    this.size = o.chunk || 800; // 800 samples = 50 ms at 16 kHz
    this.step = sampleRate / 16000;
    this.buf = new Int16Array(this.size);
    this.n = 0;
    this.pos = 0;
    this.acc = 0;
    this.accN = 0;
    this.sq = 0;
    this.sqN = 0;
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      const s = ch[i];
      this.acc += s;
      this.accN++;
      this.sq += s * s;
      this.sqN++;
      this.pos += 1;
      if (this.pos >= this.step) {
        this.pos -= this.step;
        let v = this.acc / this.accN;
        this.acc = 0;
        this.accN = 0;
        v = v > 1 ? 1 : v < -1 ? -1 : v;
        this.buf[this.n++] = v < 0 ? v * 0x8000 : v * 0x7fff;
        if (this.n === this.size) {
          this.port.postMessage(this.buf.buffer, [this.buf.buffer]);
          this.buf = new Int16Array(this.size);
          this.n = 0;
        }
      }
    }
    if (this.sqN >= 2048) {
      this.port.postMessage({ level: Math.sqrt(this.sq / this.sqN) });
      this.sq = 0;
      this.sqN = 0;
    }
    return true;
  }
}

registerProcessor('capture-16k', Capture16k);
