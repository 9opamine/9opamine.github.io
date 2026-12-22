'use strict';
// Writing in the lesson. The field grows out of the microphone and folds back into it. The microphone goes on hearing
// while the field is empty, so nothing has to be switched: the student speaks or types. After "Voice Bloom" of SmoothUI
// (MIT, see LICENSES.md): small dots in the colours of the teacher rise from the lower edge with every letter and with
// the voice, and run along it while the teacher thinks.

const typeHTML = () => `<form class="type" data-form="type" hidden>
        <canvas class="ty-d" aria-hidden="true"></canvas>
        <textarea id="c-text" rows="1" maxlength="700" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" aria-label="Ответ текстом"></textarea>
        <div class="ty-b">
          <span class="ty-l"><button class="ib" type="button" data-act="ink" aria-label="Нарисовать" title="Нарисовать">${IC.draw}</button><button class="ib" type="button" data-act="confused" aria-label="Непонятно" title="Непонятно">${IC.help}</button></span>
          <p class="ty-h" id="ty-h"></p>
          <span class="ty-r"><button class="ib ty-m" type="button" data-act="type-close" aria-label="Отвечать голосом" title="Отвечать голосом">${IC.mic}</button><button class="ib go" type="submit" aria-label="Отправить">${IC.send}</button></span>
        </div>
        <i class="ty-s" aria-hidden="true"></i>
      </form>`;

// ---------- the dots ----------
class Bloom {
  constructor(cv, colours) {
    this.cv = cv;
    this.g = cv.getContext('2d');
    const c = colours.map(hexRgb), n = 48;
    this.tint = Array.from({ length: n + 1 }, (x, i) => { const u = i / n * (c.length - 1), k = Math.min(c.length - 2, Math.floor(u)), f = u - k; return `rgb(${c[k].map((a, j) => Math.round(a + (c[k + 1][j] - a) * f)).join()})`; });
    Object.assign(this, { on: false, phase: 0, level: 0, want: 0, at: 0.2, to: 0.2, push: 0, hitAt: 0, busy: false, last: 0, raf: 0 });
  }
  size() {
    const { cv } = this, w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (!w || (this.w === w && this.h === h)) return;
    this.w = w; this.h = h;
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
    this.g.setTransform(d, 0, 0, d, 0, 0);
    this.cols = Math.ceil(w / 4) + 1;
    this.rows = Math.ceil(h / 4);
    this.rnd = new Float32Array(this.cols * this.rows);
    for (let i = 0; i < this.cols; i++) for (let r = 0; r < this.rows; r++) { const x = Math.sin(i * 41.19 + r * 79.37) * 43758.5453; this.rnd[i * this.rows + r] = x - Math.floor(x); }
  }
  // a letter at this part of the edge
  hit(u) { this.to = Math.max(0.04, Math.min(0.96, u)); this.hitAt = performance.now(); }
  start() {
    if (this.on) return;
    this.on = true;
    this.last = performance.now();
    this.size();
    const step = now => {
      if (!this.on || !this.cv.isConnected) { this.on = false; return; }
      this.raf = requestAnimationFrame(step);
      if (now - this.last < 24) return;
      this.draw(Math.min(0.06, (now - this.last) / 1000), now);
      this.last = now;
    };
    if (calmMotion()) { this.draw(0.02, this.last); this.on = false; return; }
    this.raf = requestAnimationFrame(step);
  }
  stop() { this.on = false; cancelAnimationFrame(this.raf); }
  draw(dt, now) {
    const { g, w: W, h: H, cols, rows, rnd, tint } = this, go = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt)), TAU = Math.PI * 2;
    if (!W) return this.size();
    const busy = this.busy, p = this.phase += dt * (busy ? 1.35 : 2);
    this.level = go(this.level, this.want, this.want > this.level ? 21 : 8);
    this.at = go(this.at, this.to, 14);
    this.push = go(this.push, now - this.hitAt < 150 ? 1 : 0, 9);
    const drift = Math.sin(p * 0.72) * 0.11, crest = 0.55 + 0.17 * Math.sin(p * 1.65), work = 0.5 + 0.29 * Math.sin(p * 0.88);
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols, edge = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.65), point = Math.exp(-((u - this.at) ** 2) * 230) * this.push;
      const wide = busy ? 4 + 13 * Math.exp(-((u - work) ** 2) * 31) : 5 + edge * (8 + this.level * (22 * Math.exp(-((u - crest) ** 2) * 21) + 16 * (0.57 + 0.43 * Math.sin(u * 15 - p * 3.2)))), plume = busy ? 0 : point * 42;
      g.fillStyle = tint[Math.max(0, Math.min(tint.length - 1, Math.round((u + drift) * (tint.length - 1))))];
      for (let r = 0; r < rows; r++) {
        const y = (r + 0.44) * 4, rn = rnd[i * rows + r], thick = Math.exp(-((y / wide) ** 2) * 1.4);
        if (thick < 0.02 && plume <= y) break;
        const wink = 0.62 + 0.38 * Math.sin(p * 4 + rn * TAU), spark = plume > y && rn > 0.68 ? point * wink * 0.62 : 0, a = Math.min(1, edge * thick * (0.45 + wink * 0.65) + spark);
        if (a < 0.035) continue;
        const d = 1.05 + thick * 1.32 + (spark > 0.15 ? 0.46 : 0);
        g.globalAlpha = a;
        g.fillRect((i + (r % 2) * 0.5) * 4 + 0.6, H - y, d, d);
      }
    }
    g.globalAlpha = 1;
  }
}

// ---------- the field ----------
const typeForm = () => $('[data-form=type]');
const typeOn = () => { const f = typeForm(); return !!f && !f.hidden && !f._out; };
// the student is in the middle of a sentence: the teacher waits, and the sound of the keys is not taken for speech
const typingNow = L => { const i = $('#c-text'), ago = Date.now() - (L.typedAt || 0); return !!L.typing && !!i && (ago < 1800 || (!!i.value.trim() && ago < 25000)); };
const TYPE_ASK = { fix: 'Как было на самом деле?', say: 'Напиши ответ' };
// from the circle of the microphone to the whole field, or back
function typeMorph(f, open, done) {
  const m = $('#mic i'), a = f.getBoundingClientRect(), b = m && m.getBoundingClientRect(), ok = b && b.width && a.width;
  const gap = ok ? [b.top - a.top, a.right - b.right, a.bottom - b.bottom, b.left - a.left].map(x => Math.max(0, x).toFixed(1) + 'px').join(' ') : '0px 40% 0px 40%';
  const small = { clipPath: `inset(${gap} round 41px)` }, big = { clipPath: 'inset(0px 0px 0px 0px round 28px)' }, inner = [$('#c-text'), $('.ty-b', f)];
  for (const n of [f, $('.ty-s', f), ...inner]) n.getAnimations().forEach(x => x.cancel());
  if (open) {
    move(f, [small, big], { duration: 620, easing: SPRING });
    move($('.ty-s', f), [{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease-out' });
    inner.forEach((n, i) => move(n, [{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 130 + i * 50, fill: 'backwards' }));
    return;
  }
  inner.forEach(n => move(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }));
  move($('.ty-s', f), [{ opacity: 0 }, { opacity: 1 }], { duration: 260, fill: 'forwards', easing: 'ease-in' });
  const x = move(f, [big, small], { duration: 340, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
  if (x) x.onfinish = done; else done();
}
// o.auto: the app has opened it for one answer; o.quiet: without the keyboard of the phone
function openType(prefill = '', mode = 'say', o = {}) {
  const L = S.L, f = typeForm(), call = $('.call');
  if (!L || !f || L.paused || L.failed) return;
  const was = typeOn(), i = $('#c-text'), it = L.on, own = mode === 'say' && isTask(it) && it.kind === 'write' && !answered(it);
  openClock(false);
  L.typing = mode;
  L.typeOnce = was ? L.typeOnce : !!o.auto || mode === 'fix';
  i.value = prefill;
  i.placeholder = own ? 'Напиши здесь пару предложений' : TYPE_ASK[mode] || TYPE_ASK.say;
  f.hidden = false;
  if (!was) { f._out = null; f._bloom = f._bloom || new Bloom($('.ty-d', f), L.t.o); typeMorph(f, true); }
  call.dataset.type = 'true';
  $('#btns').inert = true;
  sizeType();
  f._bloom.start();
  if (!o.quiet) i.focus({ preventScroll: true });
  paintHint();
}
function closeType() {
  const L = S.L, f = typeForm(), call = $('.call');
  if (!f || f.hidden || f._out) return;
  if (L) { L.typing = ''; L.fixing = null; L.typedAt = 0; }
  $('#c-text').blur();
  const out = f._out = {};
  call.dataset.type = 'false';
  $('#btns').inert = false;
  call.style.removeProperty('--tyh');
  Caps.size(); placeLight();
  typeMorph(f, false, () => { if (f._out !== out) return; f._out = null; f.hidden = true; f._bloom.stop(); for (const n of [f, ...f.children]) n.getAnimations().forEach(x => x.cancel()); });
  move($('#mic svg'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 200, fill: 'backwards', easing: SPRING });
  if (L && L.ear) L.ear.open = L.mic;
  paintHint();
}
// The field is as tall as its text, up to four lines; the captions make room for it. Under the keyboard of a phone every
// line counts, so the empty place of the hint goes too
function sizeType() {
  const f = typeForm(), i = $('#c-text'), call = $('.call');
  if (!f || f.hidden || f._out) return;
  const vv = window.visualViewport, kb = !!vv && window.innerWidth < 760 && window.innerHeight - vv.height > 140;
  call.dataset.kb = String(kb);
  i.style.height = 'auto';
  const h = Math.min(i.scrollHeight, 25 * (kb ? 3 : 4));
  i.style.height = h + 'px';
  i.style.overflowY = i.scrollHeight > h + 2 ? 'auto' : 'hidden';
  const foot = $('.c-foot'), top = parseFloat(getComputedStyle(foot).paddingTop), room = Math.round(Math.max(kb ? 0 : 32, f.offsetHeight + 14 - (foot.clientHeight - top) - top));
  if (call._room !== room || call.style.getPropertyValue('--tyh') === '') { call._room = room; call.style.setProperty('--tyh', room + 'px'); Caps.size(); placeLight(); }
  f.classList.toggle('has', !!i.value.trim());
}
// where along the edge the last letter stands
function caretAt(i) {
  const g = caretAt.g || (caretAt.g = document.createElement('canvas').getContext('2d')), s = getComputedStyle(i), w = i.clientWidth - 20;
  g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  const line = i.value.slice(0, i.selectionStart || i.value.length).split('\n').pop();
  return (14 + g.measureText(line).width % Math.max(60, w)) / (i.clientWidth + 16);
}
document.addEventListener('input', e => {
  const L = S.L, f = typeForm();
  if (e.target.id !== 'c-text' || !L || !f) return;
  L.typedAt = Date.now();
  seen(L);
  if (isTask(L.on) && L.on.kind === 'write') acted(L);
  if (L.ear && L.ear.open) { L.ear.shut(); L.ear.open = false; }
  sizeType();
  if (f._bloom) f._bloom.hit(caretAt(e.target));
});
// Enter sends, Shift and Enter begin a new line
document.addEventListener('keydown', e => {
  if (e.target.id !== 'c-text' || e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  sendType();
});
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.form === 'type') sendType(); });

function sendType() {
  const L = S.L, i = $('#c-text');
  if (!L || !i || L.ended || L.failed || L.paused) return;
  const x = i.value.trim(), mode = L.typing, fixing = L.fixing;
  if (!x) return;
  if (!Live.everReady) return toast('Преподаватель ещё подключается');
  seen(L, true);
  i.value = '';
  L.typedAt = 0;
  L.fixing = null;
  if (L.ear) L.ear.open = L.mic;
  if (L.typeOnce && !L.text) closeType(); else { L.typing = 'say'; i.placeholder = TYPE_ASK.say; sizeType(); }
  L.confused = 0;
  L.saidAt = Date.now();
  if (mode === 'fix') return sayFixed(L, x, fixing);
  const e = addLog('s', x), m = misheard(x), c = m && m.sure ? lastDone(L, e) : null, it = L.on;
  if (L.utt) L.utt.done = true;
  if (c) say(L, () => `[${takeBack(L, m.rest, c)}]`);
  else if (isTask(it) && it.kind === 'write' && !answered(it)) { it.said = x; e.card = true; acted(L); say(L, `[The student has written this for the task on the screen. Call check first, then ${it.answer ? `compare it with the model «${it.answer}», ` : ''}praise one thing and correct at most two important mistakes with mark_mistake, one at a time.]\n${x}`); paintBoard(); }
  else say(L, () => { autoCheck(L, x); return x; });
  paintCaps();
}
// the words the student is said to have said were heard wrong: they write what it really was
function sayFixed(L, x, line) {
  const was = line && L.log.includes(line) ? line : lastS(L), old = was ? was.x : '';
  if (old === x) return;
  // a task that was marked by these words is marked again, by the right ones
  const c = L.lastCheck && L.lastCheck.log === was ? lastDone(L, null) : null;
  if (was) was.x = x; else addLog('s', x);
  if (L.utt && L.utt.log === was) { L.utt.text = L.utt.full = x; L.utt.redo = true; }
  say(L, () => `[You misheard the student: they did not say «${old}» but «${x}». ${takeBack(L, x, c)}]`);
  paintCaps();
}

// ---------- a lesson without a microphone ----------
const TEXT_RULE = 'Today the student cannot speak: they hear you and answer in writing. You speak as usual. Ask them to write the answer, never to say or repeat anything aloud, and give them time to type. Correct important spelling mistakes kindly. The app will tell you when they switch the microphone on.';
// the student wants to speak after all: the browser asks for the microphone now
async function voiceOn() {
  const L = S.L;
  if (!L || !L.text || L.ended) return;
  try {
    await Snd.startMic(f => { if (S.L === L && L.ear && !L.paused && !L.failed) L.ear.push(f); });
    let net = null;
    try { const b = await loadVad(); net = b ? new Hear.Vad(b.slice(0)) : null; } catch {}
    if (S.L !== L || L.ended) return;
    L.ear = makeEar(L, net);
    Object.assign(L, { text: false, mic: true });
    L.notesTo.push('The student has switched the microphone on and speaks now.');
    closeType();
    paintMic();
  } catch (err) { openVeil(sheet('dialog', 'Микрофон не включился', esc(micError(err)), '<button class="btn wide" data-act="veil-close">Понятно</button>')); }
}
// no microphone, or no wish to speak: the lesson goes on in writing
function textOn() {
  const L = S.L;
  if (!L || L.ended) return;
  $('#veil').hidden = true;
  Object.assign(L, { text: true, mic: false, hold: false, failed: false, paused: false, kicks: 0, kickAt: 0, waitSince: 0, fresh: true });
  L.ear = null;
  paintMic();
  openType('', 'say', { quiet: true });
  if (Live.everReady) { L.notesTo.push(TEXT_RULE); if (L.live) startClock(); }
  Live.closing = false;
  Live.tries = 0;
  Live.connect();
}
