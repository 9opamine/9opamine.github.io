// the ear in a room: the teacher from the speakers with an echo, a student, noise; ducking and cutting work as on the page
const { capture, pcm24, resample, REPO, fs } = require('./earlib.cjs');
const { Vad, Ear } = require(REPO + '/ear.js');
const bin = fs.readFileSync(REPO + '/vad.bin'), ab = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length);
const R = 48000, cache = {};
const load = k => cache[k] || (cache[k] = resample(pcm24(k), 24000, R));
const rms = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length);
function room({ name, teacher = [], student = [], echo = 0, delay = 0.08, noise = 0.0008, burst = null, clicks = false, sLevel = 1, pause = 800, tv = [], tvLevel = 0.06, expect }) {
  const end = Math.max(...teacher.map(([k, t]) => t + load(k).length / R), ...student.map(([k, t]) => t + load(k).length / R), 0) + 2.2, N = Math.ceil(end * R / 128) * 128;
  const T = new Float32Array(N), St = new Float32Array(N), spans = [];
  for (const [k, t] of teacher) T.set(load(k).subarray(0, N - Math.floor(t * R)), Math.floor(t * R));
  for (const [k, t, lv] of student) {
    const x = load(k); let a = 0, b = x.length - 1; while (Math.abs(x[a]) < 0.02) a++; while (Math.abs(x[b]) < 0.02) b--;
    for (let i = 0; i < x.length; i++) St[Math.floor(t * R) + i] += x[i] * sLevel * (lv || 1); spans.push([k, t + a / R, t + b / R]);
  }
  for (const [k, t] of tv) { const x = load(k), o = Math.floor(t * R); for (let i = 0; i < x.length && o + i < N; i++) St[o + i] += x[i] * tvLevel; }
  const cap = capture(R), ear = new Ear(new Vad(ab), {}), ev = []; let now = 0, g = 1, want = 1, cut = false, sent = 0, startAt = 0;
  ear.pause = pause; ear.on = { start: i => { startAt = now; sent = 0; if (i.barge) cut = true; ev.push({ t: now, barge: i.barge }); }, audio: () => { sent++; }, end: i => { const e = ev[ev.length - 1]; e.end = now; e.voiced = i.voiced; e.sent = sent * 0.032; }, maybe: on => { want = on ? 0.25 : 1; if (on) ev.maybe = (ev.maybe || 0) + 1; } };
  const D = Math.floor(delay * R), ref = new Float32Array(N), mic = new Float32Array(128), rq = new Float32Array(128); let seen = 0, click = 0;
  for (let i = 0; i < N; i += 128) {
    now = i / R;
    for (let j = 0; j < 128; j++) {
      g += (want - g) * 0.002; const r = cut ? 0 : T[i + j] * g; ref[i + j] = r; rq[j] = r;
      let e = echo; if (burst && now > burst[0] && now < burst[1]) e = burst[2];
      const p = i + j - D, es = p >= 0 ? ref[p] * 0.75 + (p >= 1900 ? ref[p - 1900] * 0.3 : 0) + (p >= 5200 ? ref[p - 5200] * 0.12 : 0) : 0;
      if (clicks && Math.random() < 1 / (R * 0.22)) click = 0.5; click *= 0.985;
      mic[j] = es * e + St[i + j] + (Math.random() - .5) * 2 * noise * 1.7 + (clicks ? (Math.random() - .5) * click : 0);
    }
    cap.feed(mic, rq); while (seen < cap.out.length) { const st = ear.state; ear.push(cap.out[seen++]); if (process.env.TR) { const [a,b]=process.env.TR.split('-').map(Number); if (now>a&&now<b) { const f = ear.ring[ear.ring.length-1]||{}; console.log(now.toFixed(2), st+'>'+ear.state, 'p', (f.p||0).toFixed(2), 'mic', (f.mic||0).toFixed(3), 'ref', (f.ref||0).toFixed(3), 'loud', ear.playing.toFixed(3), f.voice?'V':'-', ear.hits, ear.wait, st==='maybe'&&ear.after.length?('z '+ear.whose().toFixed(2)+' n'+ear.after.length):''); } } }
  }
  const got = ev.map(e => `${e.barge ? 'over ' : ''}${(e.t).toFixed(2)}–${(e.end || 0).toFixed(2)} sent ${(e.sent || 0).toFixed(2)}s from ${(e.t + 0.032 - 0).toFixed(2)}`);
  const list = spans.map(([k, a, b]) => { const e = ev.find(x => x.end && x.end > a && x.end - x.sent < b); return e ? `${k} [${a.toFixed(2)}–${b.toFixed(2)}]: heard, lead ${(a - (e.end - e.sent)).toFixed(2)}s, noticed +${(e.t - a).toFixed(2)}s, closed +${(e.end - b).toFixed(2)}s` : `${k}: MISSED`; });
  const extra = ev.length - spans.filter(([, a, b]) => ev.some(x => x.end && x.end > a && x.end - x.sent < b)).length;
  const ok = expect ? expect({ ev, list, extra }) : true;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: phrases ${ev.length}, false ${Math.max(0, extra)}, ducks ${ev.maybe || 0}, echo gain ${ear.gain.toFixed(2)}\n       ${list.join('\n       ') || '-'}`);
  return ok;
}
const all = x => x.list.every(y => /heard/.test(y)) && x.extra <= 0;
const tEnd = k => { const x = load(k); let b = x.length - 1; while (Math.abs(x[b]) < 0.02) b--; return b / R; };
console.log('levels: teacher', rms(load('t_t3')).toFixed(3), 'student', rms(load('m_doctor')).toFixed(3), rms(load('f_is')).toFixed(3));
const S = [
  { name: 'headphones, talks over the teacher', teacher: [['t_t3', 0.3]], student: [['m_dontknow', 5]], echo: 0, expect: all },
  { name: 'good echo cancelling, talks over', teacher: [['t_t3', 0.3]], student: [['m_dontknow', 5]], echo: 0.03, expect: all },
  { name: 'weak echo cancelling, only the teacher', teacher: [['t_t3', 0.3], ['t_t2', 11.2]], echo: 0.3, expect: x => !x.ev.length },
  { name: 'loud speakers, no cancelling, only the teacher', teacher: [['t_t3', 0.3], ['t_t1', 11.2]], echo: 0.9, expect: x => !x.ev.length },
  { name: 'loud speakers, answers right after the question', teacher: [['t_t1', 0.3]], student: [['m_is', 0.3 + tEnd('t_t1') + 0.1]], echo: 0.9, expect: all },
  { name: 'cancelling breaks down for 0.7 s', teacher: [['t_t3', 0.3]], echo: 0.02, burst: [5, 5.7, 0.5], expect: x => !x.ev.length },
  { name: 'cancelling breaks down for 2 s', teacher: [['t_t3', 0.3]], echo: 0.02, burst: [5, 7, 0.7], expect: x => !x.ev.length },
  { name: 'keyboard', clicks: true, teacher: [['t_t1', 30]].slice(1), student: [['m_yes', 6]], expect: all },
  { name: 'short words one after another', student: [['m_is', 1], ['m_are', 3.5], ['f_is', 6], ['f_went', 8.5], ['m_yes', 11], ['m_am', 13.5]], pause: 700, expect: all },
  { name: 'quiet student', student: [['m_doctor', 1], ['f_is', 4.5]], sLevel: 0.12, noise: 0.0005, expect: all },
  { name: 'noisy room', student: [['m_doctor', 2.5], ['m_is', 6], ['f_dontknow', 9]], noise: 0.02, expect: all },
  { name: 'talks over the teacher later', teacher: [['t_t3', 0.3], ['t_t2', 11.5]], student: [['f_hi', 15]], echo: 0.05, expect: all },
  { name: 'speakers with some echo, talks over', teacher: [['t_t3', 0.3], ['t_t2', 11.5]], student: [['f_dontknow', 15]], echo: 0.15, expect: all },
  { name: 'short yes while the teacher talks does not stop them', teacher: [['t_t3', 0.3], ['t_t2', 11.5]], student: [['f_yes', 15]], echo: 0.03, expect: x => !x.ev.length },
  { name: 'TV across the room', student: [['m_doctor', 1], ['m_is', 14]], tv: [['m_about', 4.5], ['f_yes', 9.6]], expect: all },
  { name: 'student moved away', student: [['m_doctor', 1], ['m_why', 4, 0.09], ['m_level', 8.5, 0.09], ['m_about', 15, 0.09], ['f_hi', 21, 0.09]], noise: 0.0004, expect: x => /heard/.test(x.list[3]) && /heard/.test(x.list[4]) },
  { name: 'pause inside the phrase', student: [['m_level', 1], ['m_about', 8]], pause: 900, expect: all }
];
const only = process.argv[2];
let bad = 0; for (const s of S) if (!only || s.name.includes(only)) if (!room(s)) bad++;
console.log(bad ? `\n${bad} failed` : '\nall passed');
