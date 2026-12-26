'use strict';
// How the page listens to the student.
//   Vad        a small neural network that hears a human voice in 32 ms of sound
//   Ear        where a phrase begins and ends; keeps the teacher's voice from the speakers out of it
//   heardText  checks on what Google wrote down: echoes of the teacher and text nobody said
// Google gets sound only while the student speaks, with the start and the end of each phrase marked by the page.
(function (root) {
  const RATE = 16000, SIZE = 512, FRAME = 32; // 512 samples at 16 kHz are 32 ms

  // ---------- is this a voice? ----------
  // Silero VAD v6 for 16 kHz, https://github.com/snakers4/silero-vad, MIT License, Copyright (c) 2020-present Silero Team.
  // vad.bin holds its weights in 8 bits, a scale for every row. The network itself is small enough for plain JavaScript.
  const LAYERS = [['c1', 128, 387], ['c2', 64, 384], ['c3', 64, 192], ['c4', 128, 192], ['ih', 512, 128], ['hh', 512, 128], ['fc', 1, 128]];
  class Vad {
    constructor(buf) {
      const head = String.fromCharCode(...new Uint8Array(buf, 0, 4));
      if (head !== 'SVD1') throw new Error('vad.bin is broken');
      let at = 4;
      for (const [name, rows, cols] of LAYERS) {
        const bias = new Float32Array(buf.slice(at, at + rows * 4));
        at += rows * 4;
        const scale = new Float32Array(buf.slice(at, at + rows * 4));
        at += rows * 4;
        const q = new Int8Array(buf, at, rows * cols), w = new Float32Array(rows * cols);
        for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) w[i] = q[i] * scale[r];
        at += rows * cols;
        at += (4 - at % 4) % 4;
        this[name] = { w, bias, rows, cols };
      }
      const N = 256;
      this.win = new Float32Array(N);
      for (let i = 0; i < N; i++) this.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
      this.cos = new Float32Array(N / 2);
      this.sin = new Float32Array(N / 2);
      for (let i = 0; i < N / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / N); this.sin[i] = -Math.sin(2 * Math.PI * i / N); }
      this.rev = new Uint8Array(N);
      for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 8; b++) if (i >> b & 1) r |= 128 >> b; this.rev[i] = r; }
      this.re = new Float32Array(N);
      this.im = new Float32Array(N);
      this.x = new Float32Array(640);
      this.mag = [0, 1, 2, 3].map(() => new Float32Array(129));
      this.f1 = [0, 1, 2, 3].map(() => new Float32Array(128));
      this.f2 = [0, 1].map(() => new Float32Array(64));
      this.f3 = [new Float32Array(64)];
      this.f4 = [new Float32Array(128)];
      this.v = new Float32Array(387);
      this.gate = new Float32Array(512);
      this.h = new Float32Array(128);
      this.c = new Float32Array(128);
    }
    reset() { this.h.fill(0); this.c.fill(0); this.x.fill(0); }
    // magnitudes of 129 frequencies in 256 samples
    spectrum(from, out) {
      const N = 256, { re, im, rev, win, x, cos, sin } = this;
      for (let i = 0; i < N; i++) { const j = rev[i]; re[i] = x[from + j] * win[j]; im[i] = 0; }
      for (let size = 2; size <= N; size *= 2) {
        const half = size / 2, step = N / size;
        for (let i = 0; i < N; i += size) for (let k = 0, t = 0; k < half; k++, t += step) {
          const a = i + k, b = a + half, r = re[b] * cos[t] - im[b] * sin[t], m = re[b] * sin[t] + im[b] * cos[t];
          re[b] = re[a] - r; im[b] = im[a] - m; re[a] += r; im[a] += m;
        }
      }
      for (let k = 0; k <= N / 2; k++) out[k] = Math.sqrt(re[k] * re[k] + im[k] * im[k]);
    }
    // a one-dimensional convolution over three frames at a time, then ReLU
    conv(L, src, dst, stride) {
      const ch = src[0].length, { w, bias, rows, cols } = L, v = this.v;
      for (let t = 0, d = 0; d < dst.length; t += stride, d++) {
        for (let k = 0; k < 3; k++) {
          const s = src[t + k - 1];
          for (let c = 0, i = k; c < ch; c++, i += 3) v[i] = s ? s[c] : 0;
        }
        const o = dst[d];
        for (let r = 0, i = 0; r < rows; r++) {
          let a = bias[r];
          for (let c = 0; c < cols; c++, i++) a += w[i] * v[c];
          o[r] = a > 0 ? a : 0;
        }
      }
    }
    // 512 new samples, -1..1: how likely they hold a voice, 0..1
    run(pcm) {
      const x = this.x;
      x.copyWithin(0, SIZE, SIZE + 64);
      x.set(pcm, 64);
      for (let i = 0; i < 64; i++) x[576 + i] = x[574 - i];
      for (let t = 0; t < 4; t++) this.spectrum(t * 128, this.mag[t]);
      this.conv(this.c1, this.mag, this.f1, 1);
      this.conv(this.c2, this.f1, this.f2, 2);
      this.conv(this.c3, this.f2, this.f3, 2);
      this.conv(this.c4, this.f3, this.f4, 1);
      const { h, c, gate } = this, inp = this.f4[0], ih = this.ih, hh = this.hh;
      for (let r = 0, i = 0; r < 512; r++) {
        let a = ih.bias[r] + hh.bias[r];
        for (let k = 0; k < 128; k++, i++) a += ih.w[i] * inp[k] + hh.w[i] * h[k];
        gate[r] = a;
      }
      const sg = z => 1 / (1 + Math.exp(-z));
      let out = this.fc.bias[0];
      for (let k = 0; k < 128; k++) {
        c[k] = sg(gate[128 + k]) * c[k] + sg(gate[k]) * Math.tanh(gate[256 + k]);
        h[k] = sg(gate[384 + k]) * Math.tanh(c[k]);
        if (h[k] > 0) out += this.fc.w[k] * h[k];
      }
      return sg(out);
    }
  }

  // ---------- where a phrase begins and ends ----------
  // idle → maybe (someone may be talking over the teacher: the teacher gets quieter while the page makes sure) → speech → idle
  const VOICE = 0.5, QUIET = 0.35, HUSH = 288; // ms of silence after which the phrase may be over
  class Ear {
    // on: { start({barge}), audio(Int16Array), end({voiced, ms, barge}), maybe(on), far(), hush(on): it may be over, or it goes on after all }
    constructor(vad, on) {
      this.vad = vad;
      this.on = on;
      this.pause = 900;      // ms of silence that end a phrase: a number, or a function of ms of voice so far
      this.over = 480;       // ms of voice that interrupt the teacher: longer than a short "yes"
      this.open = true;      // the microphone is on
      this.auto = true;      // false: phrases begin and end with the button
      this.keep = 34;        // about a second of sound is always at hand
      this.f32 = new Float32Array(SIZE);
      this.reset();
    }
    reset() {
      if (this.vad) this.vad.reset();
      this.state = 'idle';
      this.ring = [];        // the last frames: { pcm, p, near, voice, mic }
      this.level = 0;        // how loud the microphone is now, for the screen
      this.floor = 0.004;    // how loud the room is when nobody speaks
      this.refs = [];        // the teacher's sound over the last 0.4 s
      this.env = [];         // both sounds in 8 ms parts over the last 1.3 s: microphone, teacher, microphone, teacher…
      this.playing = 0;      // how loud the teacher's echo can be now
      this.held = false;
      this.voiced = 0;
      this.sil = 0;
      this.len = 0;
      this.barge = false;
      this.wait = 0;
      this.hits = 0;
      this.after = [];
      this.far = 0;
      // learnt in this room and kept through a pause: how much of the teacher comes back into the microphone,
      // and how loud the student is
      if (!this.ratios) this.ratios = [];
      if (!this.gain) this.gain = 0.5;
      if (!this.own) this.own = 0;
    }
    // how strong the echo is: nine out of ten moments of the teacher's speech were quieter than this
    learn(q) {
      this.ratios.push(Math.min(2, q));
      if (this.ratios.length > 70) this.ratios.shift();
      const s = this.ratios.slice().sort((a, b) => a - b), n = s.length, top = s[Math.min(n - 1, Math.floor(n * 0.9))] * 1.15;
      // the first second is a guess on the safe side
      this.gain = n < 30 ? Math.max(0.5 - n * 0.012, top) : Math.max(0.01, top);
    }
    get speaking() { return this.state === 'speech'; }
    // one frame from the microphone
    push({ pcm, mic, ref }) {
      const f = this.f32;
      let m = 0, r = 0;
      for (const x of mic) m += x * x;
      m = Math.sqrt(m / mic.length);
      for (const x of ref) if (x > r) r = x;
      this.level = m;
      // the echo of a word fades for a while after the word: the loudest of the last 0.4 s counts
      this.refs.push(r);
      if (this.refs.length > 13) this.refs.shift();
      for (let i = 0; i < mic.length; i++) this.env.push(mic[i], ref[i]);
      if (this.env.length > 320) this.env.splice(0, this.env.length - 320);
      const loud = Math.max(...this.refs), echo = loud > 0.003 ? loud * this.gain : 0;
      this.playing = loud;
      let p;
      if (this.vad) {
        // a quiet microphone is no reason to miss a word: a soft voice is lifted before the network hears it
        const k = Math.min(5, Math.max(1, 0.06 / Math.max(this.own || 0.03, 0.004))) / 32767;
        for (let i = 0; i < SIZE; i++) f[i] = Math.max(-1, Math.min(1, pcm[i] * k));
        p = this.vad.run(f);
      } else p = Math.max(0, Math.min(1, (m / Math.max(this.floor, 0.002) - 2) / 4));
      // someone across the room or a TV is much quieter than the student; a student who moved away is found again soon
      const least = Math.max(0.004, this.floor * 2.2), near = m > Math.max(least, echo * 2, this.own * 0.14);
      const fr = { pcm, p, near, mic: m, ref: r, voice: p >= VOICE && near };
      if (p >= VOICE && !near && m > Math.max(least, echo * 2)) { this.far++; if (this.far === 45 && this.on.far) this.on.far(); if (this.far > 190) { this.own *= 0.55; this.far = 0; } }
      if (p < 0.2 && loud < 0.003) this.floor += (Math.max(0.0005, m) - this.floor) * (m < this.floor ? 0.2 : 0.02);
      this.ring.push(fr);
      if (this.ring.length > this.keep) this.ring.shift();
      if (!this.open) return;
      if (this.held) { this.on.audio(pcm); this.len++; if (fr.p >= VOICE) this.voiced++; return; }
      if (!this.auto) return;
      if (this.state === 'speech') return this.hear(fr);
      if (this.state === 'maybe') return this.doubt(fr, loud);
      // learn the echo while only the teacher is heard; a louder voice waits until it is clear whose it is
      if (loud > 0.012 && !fr.voice) this.learn(m / loud);
      const last = this.ring.slice(-5), n = last.filter(x => x.voice).length;
      if (n < 4) return;
      // the teacher is still talking: a cough or a short "yes" does not stop them, a phrase does
      if (Math.max(...this.refs.slice(-4)) > 0.003) {
        this.state = 'maybe';
        this.hits = n;
        this.wait = n;
        this.peak = Math.max(...last.map(x => x.mic));
        this.barge = true;
        this.ask = last.map(x => x.mic / Math.max(loud, 0.012));
        this.after = [];
        this.on.maybe(true);
      } else this.begin(false);
    }
    // The teacher is quieter now. An echo gets quieter with them and rises and falls together with their words,
    // a student's voice does neither. Above zero: the student. The numbers were fitted on 200 made-up rooms.
    whose() {
      const e = this.env, n = e.length / 2, from = Math.max(31, n - (this.wait + 1) * 4);
      let like = -1, lag = 0;
      for (let d = 0; d <= 30; d++) {
        let sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
        for (let i = from; i < n; i++) {
          const x = Math.sqrt(e[i * 2]), y = Math.sqrt(e[(i - d) * 2 + 1]);
          sx += x; sy += y; xx += x * x; yy += y * y; xy += x * y;
        }
        const c = n - from, r = (xy - sx * sy / c) / Math.sqrt(Math.max(1e-12, (xx - sx * sx / c) * (yy - sy * sy / c)));
        if (r > like) { like = r; lag = d; }
      }
      const cut = n - this.after.length * 4 + lag;
      let m0 = 0, r0 = 0, m1 = 0, r1 = 0;
      for (let i = from; i < n; i++) {
        if (i < cut) { m0 += e[i * 2]; r0 += e[(i - lag) * 2 + 1]; } else { m1 += e[i * 2]; r1 += e[(i - lag) * 2 + 1]; }
      }
      const now = m1 / Math.max(r1, 0.002 * Math.max(1, n - cut)), grew = now / (m0 / Math.max(r0, 1e-4));
      // no speakers make an echo several times louder than the sound itself
      return 7 + Math.log2(Math.min(16, Math.max(0.06, grew))) - 11 * like + 2 * Math.max(0, Math.log2(now / 1.5));
    }
    doubt(fr, loud) {
      this.wait++;
      this.peak = Math.max(this.peak, fr.mic);
      // the ring of a word that has ended is not a voice any more
      if (fr.voice && fr.mic > this.peak * 0.1) this.hits++;
      this.after.push(fr);
      const lastN = this.ring.slice(-8).filter(x => x.voice).length;
      if (this.hits * FRAME >= this.over && this.hits >= this.wait * 0.6 && this.after.length >= 9) {
        const z = this.whose();
        if (z > 1.5 && fr.voice) return this.begin(true);
        if (z < -1.5 || this.after.length > 20) return this.wrong(loud); // a student who goes on gets the next chance at once
      }
      // a cough, a short "yes", a click
      if ((this.wait > 7 && lastN < 2) || this.wait > 40) this.wrong(loud);
      else if (loud < 0.003 && lastN >= 4) this.begin(true);
    }
    wrong(loud) {
      // it was the echo after all: from now on it takes a louder voice
      if (loud > 0.003) for (const q of this.ask) { this.learn(q); this.learn(q); }
      this.state = 'idle';
      this.barge = false;
      this.ring.length = 0;
      this.on.maybe(false);
    }
    begin(barge) {
      // back to where this voice began, and a third of a second before it: soft first sounds are not lost
      let i = this.ring.length - 1, gap = 0;
      while (i > 0 && gap < 5) { gap = this.ring[i].p >= QUIET && this.ring[i].near ? 0 : gap + 1; i--; }
      const first = i + gap, from = Math.max(0, first - (barge ? 6 : 10));
      this.state = 'speech';
      this.barge = barge;
      this.sil = 0;
      this.len = this.ring.length - from;
      const said = this.ring.slice(first).filter(x => x.voice);
      this.voiced = said.length;
      this.loudest = said.reduce((a, x) => a + x.mic, 0);
      this.on.start({ barge });
      for (const x of this.ring.slice(from)) this.on.audio(x.pcm);
    }
    hear(fr) {
      this.on.audio(fr.pcm);
      this.len++;
      const was = this.sil * FRAME >= HUSH;
      if (fr.voice) { this.voiced++; this.loudest += fr.mic; this.sil = 0; } else if (fr.p < QUIET || !fr.near) this.sil++; else this.sil += 0.5;
      const ms = this.voiced * FRAME, lim = typeof this.pause === 'function' ? this.pause(ms) : this.pause;
      if (this.sil * FRAME >= lim || this.len * FRAME > 90000) return this.finish();
      if (was !== this.sil * FRAME >= HUSH && this.on.hush) this.on.hush(!was);
    }
    finish() {
      if (this.loudest && this.voiced >= 5) { const v = this.loudest / this.voiced; this.own = this.own ? this.own + (v - this.own) * 0.3 : v; this.far = 0; }
      const info = { voiced: this.voiced * FRAME, ms: this.len * FRAME, barge: this.barge };
      this.state = 'idle';
      this.barge = false;
      this.held = false;
      // the end of this phrase is not the start of the next one
      this.ring.length = 0;
      this.on.end(info);
    }
    // a phrase of its own while the button is held
    press() {
      if (this.held) return;
      if (this.state === 'maybe') this.on.maybe(false);
      if (this.state === 'speech') { this.held = true; return; }
      this.state = 'speech';
      this.held = true;
      this.barge = this.playing > 0.003;
      this.voiced = 0;
      this.loudest = 0;
      this.len = 0;
      this.on.start({ barge: this.barge, held: true });
      for (const x of this.ring.slice(-6)) { this.on.audio(x.pcm); this.len++; }
    }
    release() { if (this.held) this.finish(); }
    // the microphone goes off in the middle of a phrase: what was said counts
    shut() { if (this.state === 'speech') this.finish(); else this.drop(); }
    // leaves the current phrase without a word
    drop() {
      if (this.state === 'maybe') this.on.maybe(false);
      this.state = 'idle';
      this.held = false;
      this.barge = false;
      this.ring.length = 0;
    }
  }

  // ---------- what Google wrote down ----------
  const flat = x => String(x || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  // how many words of the phrase the teacher has just said, in the same order
  function echoed(said, teacher) {
    const a = flat(said).split(' ').filter(Boolean), b = flat(teacher).split(' ').filter(Boolean).slice(-90);
    if (!a.length || !b.length) return 0;
    let row = new Uint16Array(b.length + 1);
    for (const w of a) {
      const next = new Uint16Array(b.length + 1);
      for (let j = 0; j < b.length; j++) next[j + 1] = w === b[j] ? row[j] + 1 : Math.max(row[j + 1], next[j]);
      row = next;
    }
    return row[b.length] / a.length;
  }
  // text: what was written down; o: { voiced: ms of voice, barge: the teacher was talking, teacher: their last words, repeat: asked to repeat }
  // → { text, why }: why is 'echo', 'junk' or '' when all is well
  function heardText(text, o = {}) {
    let x = String(text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!x || !/[\p{L}\p{N}]/u.test(x)) return { text: '', why: '' };
    // a gap cannot be heard: the text was made up from the task on the screen
    const gap = /_{2,}|\[[^\]]*\]/.test(x);
    const all = (x.match(/\p{L}/gu) || []).length, ours = (x.match(/[\p{Script=Latin}\p{Script=Cyrillic}]/gu) || []).length;
    if (all && ours / all < 0.5) return { text: '', why: 'junk' };
    x = x.replace(/_{2,}/g, ' ').replace(/[^\p{Script=Latin}\p{Script=Cyrillic}\p{N}\p{P}\p{S}\p{M}\s]/gu, '').replace(/\s+/g, ' ').trim();
    const words = flat(x).split(' ').filter(Boolean).length, chars = x.length;
    // the teacher's own words came back through the speakers
    if (o.barge && o.teacher && words >= 4 && echoed(x, o.teacher) >= 0.75 && !o.repeat) return { text: x, why: 'echo' };
    // nobody says a paragraph in half a second
    if (o.voiced > 0 && (chars > 24 + o.voiced / 1000 * 30 || words > 5 + o.voiced / 1000 * 6.5)) return { text: '', why: 'junk' };
    if (gap) return { text: x, why: 'junk' };
    return { text: x, why: '' };
  }
  // does the phrase sound cut off in the middle? then the teacher waits a little longer before the answer
  const OPEN_END = /(?:^|[\s,])(?:a|an|the|to|of|in|at|on|with|for|from|by|and|but|or|because|so|if|when|that|which|who|my|your|his|her|our|their|very|i|he|she|we|they|will|would|can|could|have|has|had|и|а|но|или|что|чтобы|потому|если|когда|как|в|на|с|к|из|для|мой|моя|мне|я|ну|это|э+м*|м+|uh+|u+m+|er+m*|hm+)[\s.,…]*$/i;
  const cutOff = x => { const s = String(x || '').trim(); return !!s && (/[,–—-]$|…$|\.\.\.$/.test(s) || (OPEN_END.test(s) && !/[!?]$/.test(s))); };

  const api = { Vad, Ear, heardText, echoed, cutOff, SIZE, FRAME, RATE };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Hear = api;
})(typeof self !== 'undefined' ? self : this);
