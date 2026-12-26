'use strict';
// Sound in both directions and the connection to the teacher.

// ---------- what the teacher says between two answers of the student ----------
// Google sends the sound and its words faster than they are spoken. A turn keeps both on one time line, so the page
// always knows which word is being heard: the subtitles and the cards follow the voice, and a cut-off line ends where
// the sound ended.
// A gap in a task is silence in the teacher's voice, so the words that were written down do not show it. The page knows
// the task and puts the gap back where it was read: "I… very tired today" becomes "I ___ very tired today".
const GAP_WORD = /^(?:blank|gap|space|dash|dots?|underscore|пропуск|пробел|прочерк|mm+|hmm+)$/;
function markGaps(words, task) {
  const want = task.p.split(/(_{2,})/).flatMap(x => /^_{2,}$/.test(x) ? [null] : norm(x).split(' ').filter(Boolean)), first = want.findIndex(x => x), tok = [];
  if (first < 0) return;
  words.forEach((w, i) => { if (w.i < task.from) return; const a = w.gap ? [] : norm(w.x).split(' ').filter(Boolean); if (a.length) for (const x of a) tok.push({ i, x }); else tok.push({ i, x: '' }); });
  const idle = k => k >= 0 && k < tok.length && (!tok[k].x || GAP_WORD.test(tok[k].x));
  for (let s = 0; s < tok.length; s++) {
    if (tok[s].x !== want[first]) continue;
    const gaps = [];
    let k = s, hit = 0, sure = 0;
    if (first > 0) { let j = s - 1; while (idle(j)) j--; gaps.push({ at: tok[s].i, drop: tok.slice(j + 1, s).map(x => x.i), hit: 0 }); }
    for (let n = first; n < want.length; n++) {
      if (!want[n]) { const a = k; while (idle(k)) k++; gaps.push({ at: k < tok.length ? tok[k].i : words.length, drop: tok.slice(a, k).map(x => x.i), hit, last: n === want.length - 1, stop: (/[.!?](?=\s*_{2,})/.exec(task.p) || [''])[0] }); continue; }
      while (k < tok.length && !tok[k].x) k++;
      if (k >= tok.length || tok[k].x !== want[n]) break;
      k++;
      hit++;
    }
    // a gap counts when the words on both its sides were said
    const ok = gaps.filter(g => g.last ? hit === g.hit && g.hit >= Math.min(2, want.filter(Boolean).length) : hit > g.hit && hit >= Math.min(2, want.filter(Boolean).length));
    if (!ok.length) continue;
    const drop = new Set(ok.flatMap(g => g.drop));
    for (const g of ok.reverse()) {
      const next = words[g.at], prev = words[g.drop.length ? Math.min(...g.drop) - 1 : g.at - 1], tail = g.last && prev ? (/[.!?…]+$/.exec(prev.x) || [''])[0] : '';
      if (prev) prev.x = prev.x.replace(/(?:\.{2,}|…|[–—-]+)$/, g.stop || '').replace(g.last ? /[.!?]+$/ : /$^/, '') || prev.x;
      words.splice(g.at, 0, { x: '___' + (tail ? tail.replace(/\.{2,}|…/g, '.') : ''), gap: true, i: next ? next.i - 0.5 : prev ? prev.i + prev.x.length : 0, t: 0 });
      for (const i of g.drop.slice().sort((a, b) => b - a)) words.splice(i, 1);
    }
    return;
  }
}
// Google drops the space inside a line now and then: «whyare you wearinga tie». Two or three words that stand side by side on a card
// of the lesson and are written as one come apart again
const cardLines = it => [it.prompt, it.answer, it.example, ...(it.lines || []), ...(it.options || [])].filter(x => typeof x === 'string').map(x => x.replace(/\*\*/g, '').replace(/^[A-Z][A-Za-z ]{1,20}:\s/, ''));
function unglue(words, L) {
  const it = L && L.on;
  if (!L) return words;
  const G = L.glue || (L.glue = { cards: new WeakSet(), m: new Map(), one: new Set() });
  if (it && !G.cards.has(it)) {
    G.cards.add(it);
    for (const l of cardLines(it)) {
      const ws = (l.match(/[A-Za-z]+(?:['’][a-z]+)?|[^A-Za-z\s]+/g) || []);
      ws.forEach((w, i) => {
        if (!/^[A-Za-z]/.test(w)) return;
        G.one.add(w.toLowerCase());
        for (let n = 2, p = [w]; n < 4 && /^[A-Za-z]/.test(ws[i + n - 1] || ''); n++) { p = [...p, ws[i + n - 1]]; const k = p.join('').toLowerCase(); if (k.length > 5) G.m.set(k, p.map(x => x.length)); }
      });
    }
  }
  if (!G.m.size) return words;
  return words.flatMap(w => {
    const m = /^([^A-Za-z]*)([A-Za-z'’]+)([^A-Za-z]*)$/.exec(w.x), k = m && m[2].toLowerCase(), cut = k && !G.one.has(k) && G.m.get(k);
    if (!cut) return [w];
    let at = 0;
    return cut.map((n, i) => { const x = m[2].slice(at, at += n); return { ...w, x: (i ? '' : m[1]) + x + (i === cut.length - 1 ? m[3] : ''), i: w.i + (i ? at - n : 0) }; });
  });
}
// A short phrase may come twice in the sound and once in the words. Then it lasts far longer than its words do, has a quiet place in
// the middle, and what stands on the two sides of it sounds alike. The second where the repeat begins, or 0
function saidTwice(x, rate, letters) {
  const h = Math.round(rate * 0.02), r = [];
  for (let i = 0; i + h <= x.length; i += h) { let q = 0; for (let k = i; k < i + h; k++) q += x[k] * x[k]; r.push(Math.sqrt(q / h)); }
  const loud = v => v > 0.0076;
  let a = r.findIndex(loud), b = r.length;
  while (b > a && !loud(r[b - 1])) b--;
  const sec = (b - a) * 0.02;
  if (a < 0 || letters < 6 || letters > 60 || sec < 1.2 || sec > 7 || letters / sec > 7) return 0;
  // what a stretch sounds like: sixteen bands of its spectrum, every 15 ms
  const N = 1024, len = Math.round(rate * 0.025), hop = Math.round(rate * 0.015), ed = Array.from({ length: 17 }, (_, i) => 150 * (6500 / 150) ** (i / 16));
  const look = (from, to) => {
    const F = [];
    for (let i = from; i < to - len; i += hop) {
      const re = new Float64Array(N), im = new Float64Array(N), p = new Array(16).fill(1e-3);
      for (let k = 0; k < len; k++) re[k] = x[i + k] * (0.5 - 0.5 * Math.cos(2 * Math.PI * k / (len - 1)));
      for (let k = 1, j = 0; k < N; k++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (k < j) { const t = re[k]; re[k] = re[j]; re[j] = t; } }
      for (let m = 2; m <= N; m <<= 1) for (let k = 0; k < m / 2; k++) {
        const c = Math.cos(2 * Math.PI * k / m), d = -Math.sin(2 * Math.PI * k / m);
        for (let o = k; o < N; o += m) { const e = o + m / 2, u = re[e] * c - im[e] * d, v = re[e] * d + im[e] * c; re[e] = re[o] - u; im[e] = im[o] - v; re[o] += u; im[o] += v; }
      }
      for (let k = 1; k < N / 2; k++) { const f = k * rate / N, q = f < ed[0] ? -1 : ed.findIndex(e => e > f) - 1; if (q >= 0) p[q] += re[k] * re[k] + im[k] * im[k]; }
      F.push(p.map(Math.log));
    }
    const mid = F.length ? F[0].map((_, q) => F.reduce((s, f) => s + f[q], 0) / F.length) : [];
    const all = F.flat(), m = all.reduce((s, v) => s + v, 0) / all.length, dev = Math.sqrt(all.reduce((s, v) => s + (v - m) ** 2, 0) / all.length) || 1;
    return F.map(f => f.map((v, q) => (v - mid[q]) / dev));
  };
  // how far apart two stretches are when each may be said a little slower here and there
  const far = (A, B) => {
    let was = new Array(B.length + 1).fill(Infinity);
    was[0] = 0;
    for (const f of A) {
      const now = [Infinity];
      for (let j = 1; j <= B.length; j++) { let q = 0; for (let k = 0; k < 16; k++) q += (f[k] - B[j - 1][k]) ** 2; now[j] = Math.sqrt(q / 16) + Math.min(was[j], now[j - 1], was[j - 1]); }
      was = now;
    }
    return was[B.length] / (A.length + B.length);
  };
  let best = 0.38, at = 0;
  for (let i = a; i < b; i++) {
    if (loud(r[i])) continue;
    let j = i;
    while (!loud(r[j])) j++;
    const one = i - a, two = b - j;
    if (j - i >= 4 && one / two > 0.6 && one / two < 1.7) { const d = far(look(a * h, i * h), look(j * h, b * h)); if (d < best) { best = d; at = (i + Math.min(4, j - i)) * 0.02; } }
    i = j;
  }
  return at;
}
class Turn {
  constructor() {
    this.parts = [];      // { buf, off, dur, at, skip, src }: pieces of sound; off: their place in the turn, in seconds
    this.len = 0;         // seconds of sound so far
    this.raw = '';        // the words as they came
    this.marks = [];      // { i, t }: the character i is said at second t
    this.words = [];      // { x, gap, i, t }: the words as the student reads them
    this.gen = 0;         // where in raw the newest piece of speech from Google begins
    this.genAt = 0;       // and at which second
    this.over = false;    // Google has sent all of it
    this.held = false;    // it waits: the student may go on with the same phrase
    this.state = 'new';   // new → play → end or cut
    this.tasks = [];      // { p, from }: tasks with a gap that may be read aloud in this turn, and since when
    this.undo = [];       // how to take back what its tool calls did, if the student never hears it
    this.born = Date.now();
  }
  // the task on the screen has a gap: the teacher may be about to read it
  expect(p) { if (p && !this.tasks.some(x => x.p === p)) this.tasks.push({ p, from: this.raw.length }); }
  // a new piece of speech from Google: after a tool call, or when it goes on after it had ended
  piece() {
    this.rep = null;
    if (this.raw && !/\s$/.test(this.raw)) this.raw += ' ';
    this.gen = this.raw.length;
    this.genAt = this.len;
  }
  say(text) {
    if (!text) return;
    // Google drops the space between two pieces now and then: «Today,you», «from.Tell me»
    if (/[\p{L}\p{N}][,.!?;:…»")]+$/u.test(this.raw) && /^\p{L}/u.test(text)) this.raw += ' ';
    this.marks.push({ i: this.raw.length, t: this.len });
    this.raw += text;
    this.read();
  }
  // the words the student reads: no markdown, no app messages in brackets, no tool calls written as words
  read() {
    const raw = this.raw, blank = m => '\u0000'.repeat(m.length);
    // «### 💻 Call Tool:», «Show card card: rule», a word of a language that has no place here
    const s = raw.replace(/#{2,}\s*(?:\\{1,2}u[0-9a-f]{4}|[^\p{L}\p{N}\s#])*\s*(?:call tool|tool call)s?\s*:?/giu, blank).replace(/\bshow[ _](?:card|task|rule|table) (?:card|number|name)\s*:?\s*\w+/gi, blank).replace(/[\u0600-\u06ff\u0900-\u0dff\u3040-\u30ff\u4e00-\u9fff]+/g, blank).replace(/<\s*LMDX\b[^]*?(?:<\/\s*LMDX\s*>|$)|<\/?[A-Za-z]{2,}\b[^<>]*(?:>|$)|<[\s/]*>/g, blank).replace(/[{(]\s*["'][a-z_]+["']\s*:[^{}]*(?:\}|$)/gi, blank).replace(/\[[^\]]*(?:\]|$)/g, blank).replace(/<\s*(?:tool_?)?call\b[^<>]*(?:>|$)|<\/?\s*tool[a-z_]*\s*(?:>|$)|<\/?[a-z_]{0,12}$/gi, blank).replace(/\b[a-z]+(?:_[a-z]+)+\s*(?:[({][^)}]*(?:[)}]|$))?/g, blank).replace(/^\s*(?:\||#{1,4}\s|:?-{3,}).*$/gm, blank);
    const out = [];
    let w = null;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '*' || c === '`' || c === '=' || c === '~') continue;
      if (c === '\u0000' || /\s/.test(c)) { w = null; continue; }
      // the space after a comma is missing now and then: «Прекрасно,phone»
      if (w && /[,!?;:…»]$/.test(w.x) && /\p{L}/u.test(c) && /\p{L}/u.test(w.x)) w = null;
      if (!w) out.push(w = { x: '', gap: false, i, t: 0 });
      w.x += c;
    }
    for (const x of out) if (x.x.includes('_')) { x.gap = !/[\p{L}\p{N}]/u.test(x.x); x.x = x.gap ? '___' + x.x.replace(/_+/g, '') : x.x.replace(/_+/g, ''); }
    this.words = unglue(out.filter(x => x.x), S.L);
    for (const x of this.tasks) markGaps(this.words, x);
    this.time();
  }
  // when each word is heard: known at the marks, even between them; the newest piece is a guess until the next one comes
  time() {
    const m = this.marks;
    let k = 0;
    for (const w of this.words) {
      while (k + 1 < m.length && m[k + 1].i <= w.i) k++;
      const a = m[k], b = m[k + 1], span = b ? b.i - a.i : this.raw.length - a.i, guess = a.t + span / 14;
      const end = b ? b.t : this.over ? Math.max(a.t, this.len - 0.15) : guess;
      w.t = a.t + (span ? (w.i - a.i) / span : 0) * Math.max(0, end - a.t);
    }
  }
  // the second at which the character i is said
  when(i) {
    let t = 0;
    for (const w of this.words) { if (w.i > i) break; t = w.t; }
    return t;
  }
  get text() { return this.words.map(w => w.x).join(' '); }
  // the words heard by second t
  upTo(t) { return this.words.filter(w => w.t < t).map(w => w.x).join(' '); }
}

// ---------- audio ----------
const Snd = {
  ctx: null, out: null, an: null, buf: null, next: 0, air: 0.08, gaps: 0, stream: null, node: null, turn: null, low: false, onFrame: null,
  init(ctx) {
    this.ctx = ctx;
    // the volume the student hears; the microphone's ear gets the same sound, to know the echo from the student
    this.out = ctx.createGain();
    this.an = ctx.createAnalyser();
    this.an.fftSize = 512;
    this.buf = new Float32Array(this.an.fftSize);
    this.out.connect(this.an);
    this.an.connect(ctx.destination);
    this.next = 0;
    this.air = 0.08;
    this.gaps = 0;
    this.turn = null;
    this.low = false;
    ctx.onstatechange = () => { if (S.L && !S.L.ended && ctx.state !== 'running' && ctx.state !== 'closed') pauseLesson('audio'); };
  },
  // the microphone is open already: the page before the first lesson has opened it
  get warm() { return !!(this.node && this.ctx && this.ctx.state === 'running' && this.stream && this.stream.getAudioTracks().some(t => t.readyState === 'live')); },
  // onFrame gets 32 ms at a time: { pcm: Int16Array(512) at 16 kHz, mic, ref: loudness of the microphone and of the teacher }
  async startMic(onFrame) {
    this.onFrame = onFrame;
    if (this.warm) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
    const ctx = this.ctx;
    if (!ctx) { this.stream.getTracks().forEach(t => t.stop()); return; }
    if (ctx.state === 'suspended') { try { await ctx.resume(); } catch {} }
    await ctx.audioWorklet.addModule(fileAt('worklet.js'));
    const src = ctx.createMediaStreamSource(this.stream), sink = ctx.createGain();
    sink.gain.value = 0;
    sink.connect(ctx.destination);
    const node = new AudioWorkletNode(ctx, 'capture-16k', { numberOfInputs: 2, numberOfOutputs: 1 });
    node.port.onmessage = e => { if (this.onFrame) this.onFrame(e.data); };
    src.connect(node, 0, 0);
    this.out.connect(node, 0, 1);
    node.connect(sink);
    this.node = node;
    this.stream.getAudioTracks().forEach(t => { t.onended = () => { if (S.L && !S.L.ended && this.stream) pauseLesson('mic'); }; });
  },
  // one more piece of the teacher's voice: as Google sends it, or as our own server does, packed on the way (slim.js)
  add(turn, data, mime) {
    const ctx = this.ctx, far = typeof data === 'string';
    if (!ctx || ctx.state === 'closed') return;
    const rate = Number((/rate=(\d+)/.exec(mime || '') || [])[1]) || 24000, bin = far ? atob(data) : '', n = far ? bin.length >> 1 : data.length;
    if (!n) return;
    const buf = ctx.createBuffer(1, n, rate), f = buf.getChannelData(0);
    if (far) for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 0x8000) v -= 0x10000; f[i] = v / 32768; }
    else for (let i = 0; i < n; i++) f[i] = data[i] / 32768;
    const p = { buf, off: turn.len, dur: buf.duration, at: null, skip: 0, src: null };
    turn.parts.push(p);
    turn.len += p.dur;
    if (!turn.held && turn.state !== 'cut') this.put(turn, p);
  },
  // a recording: one piece, all of it here at once (clips.js)
  put1(turn, buf) { const p = { buf, off: turn.len, dur: buf.duration, at: null, skip: 0, src: null }; turn.parts.push(p); turn.len += p.dur; this.put(turn, p); },
  put(turn, p, skip = 0) {
    const ctx = this.ctx, now = ctx.currentTime;
    if (!turn.g) { turn.g = ctx.createGain(); turn.g.connect(this.out); }
    const src = ctx.createBufferSource();
    src.buffer = p.buf;
    src.connect(turn.g);
    // A little air before the first sound, so the next pieces arrive in time. When one is late in the middle of a phrase, the line is weak:
    // more air then, one pause instead of a stutter. It goes away again, answer by answer
    const late = this.next <= now + 0.02, i = turn.parts.indexOf(p);
    if (late && i > 0 && turn.parts[i - 1].at != null && !skip) { this.air = Math.min(0.7, this.air * 2.2); if (++this.gaps === 2) Live.lighter(); }
    else if (late) this.air = Math.max(0.08, this.air * 0.75);
    p.at = late ? now + this.air : this.next;
    p.skip = skip;
    p.src = src;
    src.start(p.at, skip);
    this.next = p.at + p.dur - skip;
    turn.state = 'play';
    this.turn = turn;
  },
  release(turn) {
    if (!turn.held) return;
    turn.held = false;
    for (const p of turn.parts) if (p.at == null) this.put(turn, p);
  },
  // how many seconds of the turn have been heard by now
  at(turn) {
    if (!turn || !this.ctx) return 0;
    if (turn.state === 'cut') return turn.stopAt;
    const now = this.ctx.currentTime - Math.min(0.4, this.ctx.outputLatency || 0);
    let o = turn.from || 0;
    for (const p of turn.parts) { if (p.at == null || p.at > now) break; o = p.off + Math.min(p.dur, p.skip + now - p.at); }
    return o;
  },
  // stops the turn where it is; what is left can still be played later
  cut(turn) {
    if (!turn || turn.state === 'cut') return;
    const o = this.at(turn), g = turn.g, ctx = this.ctx;
    turn.stopAt = o;
    turn.state = 'cut';
    if (g && ctx && ctx.state !== 'closed') {
      const t = ctx.currentTime;
      try { g.gain.setTargetAtTime(0, t, 0.02); } catch {}
      for (const p of turn.parts) if (p.src) { try { p.src.stop(t + 0.12); } catch {} p.src = null; }
    }
    turn.g = null;
    if (this.turn === turn) { this.next = 0; this.turn = null; }
  },
  // goes on from the place where it was cut, a moment earlier, so no word is lost
  resume(turn) {
    if (!turn || turn.state !== 'cut' || !this.ctx) return;
    const from = Math.max(0, turn.stopAt - 0.25);
    turn.from = from;
    turn.state = 'play';
    for (const p of turn.parts) { p.at = null; if (p.off + p.dur > from + 0.01) this.put(turn, p, Math.max(0, from - p.off)); }
  },
  // forgets everything after the given second: the student does not hear it
  trim(turn, t) {
    for (const p of turn.parts) if (p.off + p.dur > t && p.src) { try { p.src.stop(Math.max(this.ctx.currentTime, p.at + Math.max(0, t - p.off))); } catch {} }
    turn.parts = turn.parts.filter(p => p.off < t);
    const last = turn.parts[turn.parts.length - 1];
    if (last && last.off + last.dur > t) last.dur = t - last.off;
    turn.len = Math.min(turn.len, t);
    this.next = last && last.at != null ? last.at + last.dur - last.skip : 0;
    const w = turn.words.filter(x => x.t < t), end = w.length ? w[w.length - 1].i + w[w.length - 1].x.length : 0;
    turn.raw = turn.raw.slice(0, end) + (end ? ' ' : '');
    turn.marks = turn.marks.filter(m => m.i < end || !m.i);
    turn.read();
  },
  // a phrase that came twice in the sound: the second one is not heard, the words stay as they are
  once(turn) {
    const say = turn.raw.slice(turn.gen).trim(), P = turn.parts.filter(p => p.off >= turn.genAt - 0.001);
    if (!P.length || turn.state === 'cut' || say.length > 60 || !/[.!?…]$/.test(say) || turn.len - turn.genAt > 8) return;
    const rate = P[0].buf.sampleRate, x = new Float32Array(P.reduce((s, p) => s + p.buf.length, 0));
    let o = 0;
    for (const p of P) { x.set(p.buf.getChannelData(0), o); o += p.buf.length; }
    const to = saidTwice(x, rate, say.length), t = turn.genAt + to;
    if (!to || this.at(turn) > t - 0.1) return;
    const { raw, marks } = turn;
    this.trim(turn, t);
    turn.raw = raw;
    turn.marks = marks.map(m => ({ i: m.i, t: Math.min(m.t, t) }));
    turn.read();
  },
  // quieter while the page makes sure that the student has begun to speak
  duck(on) {
    this.low = on;
    if (!this.out || !this.ctx) return;
    try { const g = this.out.gain, t = this.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(on ? 0.25 : 1, t, on ? 0.012 : 0.05); } catch {}
  },
  left() { return this.ctx ? Math.max(0, this.next - this.ctx.currentTime) : 0; },
  level() {
    if (!this.an) return 0;
    this.an.getFloatTimeDomainData(this.buf);
    let sq = 0;
    for (let i = 0; i < this.buf.length; i++) sq += this.buf[i] * this.buf[i];
    return Math.sqrt(sq / this.buf.length);
  },
  stop() {
    if (this.turn) this.cut(this.turn);
    const st = this.stream;
    this.stream = null;
    try { st && st.getTracks().forEach(t => t.stop()); } catch {}
    try { this.node && this.node.disconnect(); } catch {}
    try { this.ctx && this.ctx.state !== 'closed' && this.ctx.close(); } catch {}
    this.node = null; this.ctx = null; this.an = null; this.out = null; this.onFrame = null;
  }
};
// how many seconds of the teacher's voice there are in a piece
const secOf = d => typeof d === 'string' ? d.length / 64000 : d.length / 24000;
// A message of our server that carries sound: how long the words are, the words as Google said them, and then every sound of theirs, packed.
// No words at all: nothing but one sound
function unpackMsg(buf) {
  const u = new Uint8Array(buf), n = Slim.count(u), m = n ? JSON.parse(new TextDecoder().decode(u.subarray(3, 3 + n))) : { serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000' } }] } } };
  let at = 3 + n;
  for (const p of (m.serverContent && m.serverContent.modelTurn && m.serverContent.modelTurn.parts) || []) if (p.inlineData && !p.inlineData.data) { const k = Slim.count(u.subarray(at)); p.inlineData.data = Slim.open(u.subarray(at + 3, at + 3 + k)); at += 3 + k; }
  return m;
}
function b64(list) {
  let n = 0, at = 0, s = '';
  for (const a of list) n += a.byteLength;
  const u = new Uint8Array(n);
  for (const a of list) { u.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), at); at += a.byteLength; }
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}

// ---------- the connection to Gemini Live ----------
// The page itself tells Google where the student's phrase begins and ends (activityStart, activityEnd). A phrase that
// was said while the connection was down is kept and sent when it is back.
// A line is short: with every answer Google charges again for all the sound on it, and a long line answers later. So the next
// one is opened ahead (prepare) and takes over while nobody speaks (swap). What has been said so far it gets in writing.
const Live = {
  // slim: our server reads and writes packed sound; light: and packs it tighter, because the line hardly holds
  // mind: the teacher hears words, not sound, and a long line costs nothing more
  ws: null, slim: false, mind: false, light: false, ready: false, everReady: false, tries: 0, closing: false, compat: 0, q: [], rotate: false, after: '', wait: [], spare: null, spareAt: 0, sec: 0, lines: 0, tag: '',
  reset() { Object.assign(this, { ws: null, slim: false, mind: false, light: thin(), ready: false, everReady: false, tries: 0, closing: false, compat: 0, q: [], rotate: false, after: '', wait: [], spare: null, spareAt: 0, sec: 0, lines: 0, tag: '' }); },
  // line: the way through our own server, already open (wire.js asks for a pass first). There the server says the beginning
  open(q, line) {
    let ws;
    try { ws = line || new WebSocket(WS_URL + q); } catch { return null; }
    ws.binaryType = 'arraybuffer';
    const waits = () => !!this.spare && this.spare.ws === ws;
    ws.onopen = () => {
      const L = S.L;
      if (line || !L || L.ended || (ws !== this.ws && !waits())) return;
      (waits() ? this.spare : this).tag = lineTag(L);
      ws.send(JSON.stringify({ setup: buildSetup(this.compat, this.everReady) }));
    };
    const take = x => { if (ws === this.ws) onMessage(x); else if (waits() && /"setupComplete"/.test(x)) this.spare.ok = true; };
    ws.onmessage = ev => {
      const d = ev.data;
      if (typeof d === 'string') take(d);
      else if (d instanceof ArrayBuffer) take(line && this.slim ? unpackMsg(d) : new TextDecoder().decode(d));
      else if (d instanceof Blob) d.text().then(take);
    };
    // a line that could not be opened ahead: the old one goes on, a new try comes later
    ws.onclose = ev => { if (waits()) { this.spare = null; this.spareAt = Date.now(); } else this.onClose(ev, ws); };
    ws.onerror = () => {};
    this.lines++;
    return ws;
  },
  connect(line) {
    const L = S.L;
    if (!L || L.ended) return;
    this.ready = this.slim = false;
    this.closing = false;
    this.wait = [];
    this.drop();
    const prev = this.ws;
    if (prev && prev.readyState < 2) { try { prev.close(1000); } catch {} }
    if (wired() && !line) return void Wire.dial();
    this.ws = this.open(this.everReady ? '' : `?need=${L.len || 0}`, line);
    if (!this.ws) return fatal('Не получилось подключиться к серверу урока. Проверь интернет.');
    if (line) this.tag = lineTag(L);
  },
  // Over our own server the page keeps one connection: the server opens the next line to Google and changes over when it is told
  prepare() {
    if (this.spare || !this.ready || Date.now() - this.spareAt < 15000) return;
    const at = Date.now();
    if (wired()) { this.spare = { far: true, ok: false, at, tag: lineTag(S.L) }; this.send({ studella: { next: lineState(S.L) } }); return; }
    this.spare = { ok: false, at, tag: '' };
    const ws = this.open('');
    if (ws) this.spare.ws = ws; else this.spare = null;
  },
  // the word of our server about the next line
  far(ok) { const s = this.spare; if (s && s.far) { if (ok) s.ok = true; else { this.spare = null; this.spareAt = Date.now(); } } },
  drop() {
    const s = this.spare;
    this.spare = null;
    if (s && s.ws) { try { s.ws.close(1000); } catch {} }
  },
  // the next line takes over; turns: the lesson so far
  swap(turns) {
    const s = this.spare, old = this.ws;
    if (!s || !s.ok || (!s.far && s.ws.readyState !== 1)) return false;
    this.spare = null;
    Object.assign(this, { ready: true, rotate: false, tries: 0, sec: 0, wait: [], tag: s.tag });
    if (s.far) { this.lines++; this.send({ studella: { swap: turns } }); return true; }
    this.ws = s.ws;
    this.tell(turns);
    try { old && old.close(1000); } catch {}
    return true;
  },
  onClose(ev, ws) {
    if (ws !== this.ws) return;
    const was = this.ready, L = S.L, why = ev.reason || '';
    this.ready = false;
    if (this.closing || !L || L.ended) return;
    if (wired() && Wire.shut(ev.code)) return;
    // the lesson server's limits: today's minutes, lessons open at once; its own time for one connection just reconnects
    if (ev.code >= 4400 && ev.code < 4600 && ev.code !== 4408) return fatal(limitText(ev.code, why));
    if (ev.code === 4408) this.tries = 0;
    if (!was && !this.everReady) {
      // a setup field this model does not know: try again with a simpler setup
      const hard = /api[ _-]?key|location|region|country|quota|exhausted|rate.?limit|not found|credits|billing/i.test(why);
      if (!hard && this.compat < 3 && (ev.code === 1007 || /invalid|unknown|voice|speech|unsupported|not supported/i.test(why))) {
        this.compat = /transcription|language|vocabulary/i.test(why) ? Math.max(2, this.compat + 1) : this.compat + 1;
        return this.connect();
      }
      if (!why && this.tries < 2) { this.tries++; return void setTimeout(() => { if (this.ws === ws) this.connect(); }, 900 * this.tries); }
      return why ? fatal(explain(why)) : serverDown();
    }
    if (/api[ _-]?key|location|quota|exhausted|credits|billing/i.test(why)) return fatal(explain(why));
    if (this.tries >= 5) return fatal('Связь с преподавателем прервалась. Проверь интернет и продолжи урок.');
    this.tries++;
    paintStatus();
    setTimeout(() => { if (this.ws === ws && S.L === L && !L.ended && !this.closing) this.connect(); }, Math.min(4000, 350 * this.tries));
  },
  send(obj) { const ws = this.ws; if (ws && ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; } return false; },
  // a message the teacher answers aloud
  sendText(text, queue = true) {
    if (this.ready && this.send({ realtimeInput: { text } })) return true;
    if (queue && this.q.length < 6) this.q.push(text);
    return false;
  },
  // what the teacher reads without a word: a note, or the lesson so far
  tell(turns) { return this.send({ clientContent: { turns, turnComplete: false } }); },
  note(text) { return !!text && this.ready && this.tell([{ role: 'user', parts: [{ text }] }]); },
  begin(note) { if (!this.ready) return; this.wait = []; this.send({ realtimeInput: { activityStart: {} } }); if (note) this.note(note); },
  // two frames in one message: half the traffic for a thirtieth of a second
  audio(pcm) {
    if (!this.ready) return;
    this.sec += pcm.length / 16000;
    this.wait.push(pcm);
    if (this.wait.length > 1) this.flush();
  },
  flush() {
    const w = this.wait.splice(0);
    if (!w.length || !this.ws || this.ws.bufferedAmount > 1024 * 1024) return;
    if (!this.slim) return void this.send({ realtimeInput: { audio: { data: b64(w), mimeType: 'audio/pcm;rate=16000' } } });
    const all = new Int16Array(w.reduce((n, a) => n + a.length, 0));
    let at = 0;
    for (const a of w) { all.set(a, at); at += a.length; }
    if (this.ws.readyState === 1) this.ws.send(Slim.pack(all, this.light ? 1.2 : 2.5));
  },
  lighter() { if (!this.light) { this.light = true; if (this.slim) this.send({ studella: { light: true } }); } },
  end() { if (!this.ready) return; this.flush(); this.send({ realtimeInput: { activityEnd: {} } }); },
  // a picture and a few words about it, as one phrase of the student
  look(data, text) {
    if (!this.ready) return this.sendText(text);
    this.send({ realtimeInput: { activityStart: {} } });
    this.send({ realtimeInput: { video: { data, mimeType: 'image/jpeg' } } });
    this.send({ realtimeInput: { text } });
    return this.send({ realtimeInput: { activityEnd: {} } });
  },
  close() { this.closing = true; this.ready = false; this.wait = []; this.drop(); try { this.ws && this.ws.close(1000); } catch {} this.ws = null; }
};
