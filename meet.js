'use strict';
// The first talk with a new student: a few questions, one on the screen. The answers are panels of the same size, and the
// panel of light shows what is being chosen: the age as a number, a word in English, the ball of the teacher, the minutes on a
// clock. Then the programme is put together from the answers before the eyes: the topics of the real plan run past in the light
// and stop at the first lesson. All of it lives in the frame of the sign-in (enter.js).

// a tape of numbers under a hand that stands still: it is dragged, runs on when it is let go, and rests on a whole number
class Tape {
  constructor(el, { from, to, at, said, put, out }) {
    Object.assign(this, { el, from, to, at, x: at, v: 0, aim: null, said, put, id: 0, c: el.querySelector('canvas'), out });
    this.g = this.c.getContext('2d');
    let held = null, typed = '', wait = 0;
    const live = { signal: Enter.end.signal };
    el.addEventListener('pointerdown', e => { if (e.button) return; held = { x: e.clientX, at: this.x, t: performance.now(), v: 0, last: e.clientX }; this.aim = null; this.v = 0; try { el.setPointerCapture(e.pointerId); } catch {} });
    el.addEventListener('pointermove', e => {
      if (!held) return;
      const t = performance.now(), d = Math.max(1, t - held.t);
      held.v = held.v * 0.6 - (e.clientX - held.last) / this.step / d * 1000 * 0.4; held.t = t; held.last = e.clientX;
      let x = held.at - (e.clientX - held.x) / this.step;
      if (x < from) x = from + (x - from) * 0.3; else if (x > to) x = to + (x - to) * 0.3;
      this.x = x; this.now(); this.draw();
    });
    const up = e => {
      if (!held) return;
      const h = held, far = Math.abs(e.clientX - h.x) > 4;
      held = null;
      // a tap on a mark brings it under the hand
      if (!far) { const r = this.c.getBoundingClientRect(); return this.go(this.x + (e.clientX - r.left - r.width / 2) / this.step); }
      this.v = performance.now() - h.t > 90 ? 0 : h.v;
      this.go(this.x + this.v * 0.2, true);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); this.aim = null; this.x = Math.max(from, Math.min(to, this.x + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / 60)); this.now(); this.draw(); clearTimeout(wait); wait = setTimeout(() => this.go(this.x), 110); }, { passive: false });
    // the arrows, or simply the number on the keyboard
    document.addEventListener('keydown', e => {
      if (!el.isConnected || el.closest('.go') || e.metaKey || e.ctrlKey || e.altKey) return;
      const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (d) { e.preventDefault(); return this.go((this.aim == null ? this.x : this.aim) + d); }
      if (/^\d$/.test(e.key)) { typed = (typed + e.key).slice(-2); clearTimeout(this.tt); this.tt = setTimeout(() => { typed = ''; }, 1200); const n = Number(typed); if (n >= from && n <= to) this.go(n); }
      if (e.key === 'Enter' && document.activeElement === el) { e.preventDefault(); if (el.classList.contains('set')) Enter.send(); }
    }, live);
    this.ro = new ResizeObserver(() => this.size());
    this.ro.observe(this.c);
    document.addEventListener('theme', () => this.draw(), live);
    this.size();
  }
  size() { const r = this.c.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1); if (!r.width) return; this.w = this.c.offsetWidth; this.h = this.c.offsetHeight; this.c.width = this.w * d; this.c.height = this.h * d; this.g.setTransform(d, 0, 0, d, 0, 0); this.step = this.w < 420 ? 12 : this.w / 32; this.font = `${Math.max(12.5, this.h * 0.135)}px ${getComputedStyle(this.el).fontFamily}`; this.draw(); }
  // to a whole number, with a spring that takes over the speed of the hand
  go(to, run) {
    this.aim = Math.max(this.from, Math.min(this.to, Math.round(to)));
    if (!run) this.v = 0;
    if (calmMotion()) { this.x = this.aim; this.now(); return this.draw(); }
    if (this.id) return;
    let last = 0;
    const step = t => {
      const d = last ? Math.min(0.032, (t - last) / 1000) : 0.016;
      last = t;
      if (this.aim != null) for (let i = 0; i < 2; i++) { this.v += ((this.aim - this.x) * 130 - this.v * 21) * d / 2; this.x += this.v * d / 2; }
      const rest = this.aim == null || (Math.abs(this.aim - this.x) < 0.004 && Math.abs(this.v) < 0.03);
      if (rest && this.aim != null) this.x = this.aim;
      this.now(); this.draw();
      this.id = rest || !this.el.isConnected ? 0 : requestAnimationFrame(step);
    };
    this.id = requestAnimationFrame(step);
  }
  now() {
    const n = Math.max(this.from, Math.min(this.to, Math.round(this.x)));
    if (n === this.at && this.el.classList.contains('set')) return;
    this.at = n;
    this.el.classList.add('set');
    this.out.textContent = n;
    this.el.setAttribute('aria-valuenow', n);
    this.el.setAttribute('aria-valuetext', this.said(n));
    this.put(n);
  }
  draw() {
    const { g, w, h, step } = this, ink = getComputedStyle(this.el).color, foot = h * 0.60;
    if (!w) return;
    g.clearRect(0, 0, w, h);
    g.fillStyle = ink;
    g.font = this.font;
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    const n = Math.ceil(w / step / 2) + 1, mid = Math.round(this.x);
    for (let i = mid - n; i <= mid + n; i++) {
      if (i < this.from || i > this.to) continue;
      const d = i - this.x, x = w / 2 + d * step, near = Math.exp(-(d * d) / 5), edge = Math.min(1, Math.max(0, 1 - Math.abs(d * step) / (w / 2)) * 3), l = (i % 10 ? i % 5 ? 0.16 : 0.24 : 0.32) * h;
      g.globalAlpha = (i % 5 ? 0.26 : 0.55) * edge * (1 - near);
      g.beginPath(); g.roundRect(x - 1, foot - l, 2, l, 1); g.fill();
      if (i % 10 === 0) { g.globalAlpha = 0.55 * edge; g.fillText(i, x, h * 0.86); }
    }
    // the hand
    g.globalAlpha = 1;
    g.beginPath(); g.roundRect(w / 2 - 1.75, h * 0.14, 3.5, foot - h * 0.14, 1.75); g.fill();
  }
}

// the marks on the panels (Lucide, ISC, see LICENSES.md): the goals, what to work on, what the student likes
const SIGNS = Object.fromEntries(Object.entries({
  c: '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
  w: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  t: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2"/>',
  m: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  s: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  talk: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  hear: '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
  gram: '<path d="m20 15-5.5 5.5L12 18"/><path d="m4 16 6-12 5.115 10.23"/><path d="M6 12h8"/>',
  word: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  write: '<path d="M13 21h8"/><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  level: '<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',
  time: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  film: '<path d="m12.296 3.464 3.02 3.956"/><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m6.18 5.276 3.1 3.899"/>',
  music: '<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/>',
  sport: '<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/>',
  tech: '<path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  games: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5"/>',
  books: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
  food: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7"/>',
  trip: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
  biz: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  science: '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/>',
  art: '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
  mind: '<path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294"/><path d="M17.996 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.465"/><path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/>',
  nature: '<path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"/><path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"/>',
  auto: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  style: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/>',
  history: '<path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>'
}).map(([k, v]) => [k, sv(v, 'stroke-width="1.7"')]));
// what the light says when an answer is chosen: the same in English
const IN_EN = { c: 'conversation', w: 'work', t: 'travel', m: 'moving abroad', s: 'studies', talk: 'speaking', hear: 'listening', gram: 'grammar', word: 'vocabulary', write: 'writing', film: 'films', music: 'music', sport: 'sport', tech: 'technology', games: 'games', books: 'books', food: 'food', trip: 'travelling', biz: 'business', science: 'science', art: 'art', mind: 'psychology', nature: 'nature', auto: 'cars', style: 'style', history: 'history' };

const Meet = {
  on: false, i: 0, list: [],
  AGE: [18, 80],
  async start() {
    const run = Enter.run;
    this.on = true;
    document.title = `Знакомство · ${BRAND}`;
    await loadStyle('meet.css').catch(() => {});
    if (Enter.run !== run) return this.off();
    // what is known already is not asked again
    this.list = [!S.name && 'name', !S.age && 'age', !S.goal && 'goal', !S.aim && 'aim', !likesOf(S.likes).length && 'likes', 'who', 'len'].filter(Boolean);
    if (S.name) await this.hello();
    for (this.i = 0; this.i < this.list.length;) {
      const k = this.list[this.i], a = await this[k]({ at: [this.i + 1, this.list.length], back: this.i ? 'back' : '' });
      if (a === 'back') { this.i--; continue; }
      save();
      this.i++;
      if (k === 'name' && S.name) await this.hello();
    }
    this.last();
  },
  off() { this.on = false; if (this.md) this.md.end(); this.md = null; },
  // enough of questions: what has been answered stays
  skip() { S.met = true; save(); this.off(); Enter.home(); },
  // the button: quiet while there is nothing to go on with
  go(on, now, word = 'Пропустить') { Enter.btn(on ? { x: 'Дальше' } : { x: word, soft: true, v: 'skip' }, now); },
  // the word of the answer in English: large in the light where there is room for it, else in the line under the question
  word(x, now) {
    if (!Enter.wide) return Enter.say(x || Enter.step.o.sub || '', false, now, !!x);
    Enter.hero(x ? { hero: '<p class="qa-t" lang="en" aria-hidden="true"></p>' } : {}, now);
    if (x) swapText($('#ent-o .en-u:not(.go) .qa-t'), x, now);
    Enter.size();
  },

  // ---------- the questions ----------
  async name(o) {
    const p = Enter.ask({ ...o, f: 'name', h: 'Как к\u00a0тебе|обращаться?', b: 'Дальше' }), x = $('#ent-x'), put = now => this.go(!!x.value.trim(), now);
    put(true);
    x.addEventListener('input', () => put());
    const a = await p;
    if (!a.go) S.name = a.v.replace(/\s+/g, ' ').slice(0, 40);
  },
  async age(o) {
    const [from, to] = this.AGE, no = 'Не\u00a0указывать', p = Enter.ask({ ...o, f: 'age', h: 'Сколько|тебе лет?', b: 'Дальше', sub: 'Проведи по\u00a0шкале', hero: `<output class="qa-age${S.age ? ' set' : ''}" aria-hidden="true">${S.age || 25}</output>`, html: `<div class="qa-n" role="slider" tabindex="0" aria-label="Возраст" aria-valuemin="${from}" aria-valuemax="${to}" aria-valuenow="${S.age || 25}"><canvas aria-hidden="true"></canvas></div>` });
    const el = Enter.field.querySelector('.qa-n'), out = $('#ent-o .en-u:not(.go) output'), step = Enter.step;
    let age = S.age || 0;
    this.go(age, true, no);
    if (age) el.classList.add('set');
    this.tape = new Tape(el, { from, to, at: age || 25, out, said: n => `${n} ${nWord(n, 'год', 'года', 'лет')}`, put: n => { if (Enter.step !== step) return; if (!age) this.go(true); age = n; out.classList.add('set'); Enter.hit(false); Enter.say(n === from ? 'Studella рассчитана на\u00a0взрослых: от\u00a018\u00a0лет' : ''); } });
    if (mouse()) el.focus({ preventScroll: true });
    const a = await p;
    if (a.go) return a.go;
    if (age) S.age = age;
  },
  async goal(o) { const a = await this.pick({ ...o, h: 'Для\u00a0чего тебе|английский?' }, GOALS.map(g => [g.id, `<i>${SIGNS[g.id]}</i><b>${g.ru}</b>`]), S.goal); if (a.go) return a.go; S.goal = a.v; },
  async aim(o) { const a = await this.pick({ ...o, h: 'На\u00a0что сделать|упор?' }, AIMS.map(x => [x.id, `<i>${SIGNS[x.id]}</i><b>${x.ru}</b>`]), S.aim); if (a.go) return a.go; S.aim = a.v; },
  async who(o) {
    const a = await this.pick({ ...o, h: 'Кто будет|вести уроки?', show: 'ball', sub: 'Сменить можно в\u00a0любой день' }, TEACHERS.map(t => [t.id, `${orbHTML(t)}<b>${t.ru}</b><small>${esc(t.tag)}</small>`]), S.trial ? S.teacher : '', 'who');
    if (a.go) return a.go;
    S.teacher = a.v;
  },
  async len(o) {
    const ticks = Array.from({ length: 60 }, (_, i) => `<line x1="0" y1="-98" x2="0" y2="${i % 5 ? -88 : -82}" transform="rotate(${i * 6})" style="--n:${i}"/>`).join('');
    const a = await this.pick({ ...o, h: 'Сколько|длится урок?', hero: `<div class="qa-o"><svg viewBox="-100 -100 200 200" aria-hidden="true">${ticks}</svg><output aria-hidden="true"></output></div>` }, LENS.map(n => [n, `<b>${n}</b><i>${nWord(n, 'минута', 'минуты', 'минут')}</i><small>${this.ABOUT[n]}</small>`]), 0, 'len');
    if (a.go) return a.go;
    S.len = Number(a.v);
  },
  ABOUT: { 20: 'Одна тема, коротко', 35: 'Тема и\u00a0разговор', 50: 'Тема, практика и\u00a0разговор' },
  // one answer out of a few: it is chosen, seen in the light, and taken with the large button
  pick(o, items, on, kind = 'list') {
    const p = Enter.ask({ ...o, f: kind, b: 'Дальше', html: `<div class="qa-l" style="--n:${items.length}" role="group" aria-labelledby="ent-h">${items.map(([v, x]) => `<button type="button" data-act="qa-pick" data-v="${v}" aria-pressed="${v === on}">${x}${kind === 'len' ? '' : `<u>${IC.check}</u>`}</button>`).join('')}</div>` });
    this.go(!!on, true);
    this.show(on || '', true);
    if (mouse()) { const b = Enter.field.querySelector('[aria-pressed=true]') || Enter.field.querySelector('button'); b.focus({ preventScroll: true }); }
    return p.then(a => a.go ? a : { v: this.got });
  },
  // the light shows the answer
  show(v, now) {
    const f = Enter.step.o.f;
    this.got = v;
    if (f === 'list') return this.word(IN_EN[v] || '', now);
    if (f === 'who') {
      const t = TEACHERS.find(x => x.id === v), y = $('#ent-y');
      if (t) { $('.ent').style.cssText = tv(t); if (Enter.orb) Enter.orb.colors(t.o); }
      if (y.querySelector('.logo') && t) y.innerHTML = '';
      return t ? void swapText(y, t.ru, now) : undefined;
    }
    if (f === 'len') {
      const w = $('#ent-o .en-u:not(.go) .qa-o');
      if (!w) return;
      w.querySelectorAll('line').forEach((l, i) => l.classList.toggle('on', i < Number(v)));
      swapText(w.querySelector('output'), v ? String(v) : '', now);
      if (v && !Enter.wide) Enter.say(this.ABOUT[v], false, now);
    }
  },
  async likes(o) {
    const p = Enter.ask({ ...o, f: 'likes', h: 'Что тебе|интересно?', b: 'Дальше', sub: 'Отметь всё, что\u00a0нравится', html: `<div class="qa-g" role="group" aria-labelledby="ent-h">${Object.entries(LIKES).map(([k, x]) => `<button type="button" data-act="qa-like" data-v="${k}" aria-pressed="${likesOf(S.likes).includes(k)}">${SIGNS[k]}<span>${k === 'film' ? 'Кино' : x[0]}</span></button>`).join('')}</div>` });
    this.kept = likesOf(S.likes);
    this.go(this.kept.length > 0, true);
    if (this.kept.length) this.word(IN_EN[this.kept[this.kept.length - 1]], true);
    const a = await p;
    if (a.go) return a.go;
    S.likes = this.kept;
  },

  // ---------- the greeting: the name grows in a meadow, over it is the light ----------
  async hello() {
    const run = Enter.run, n = this.list.filter(k => k !== 'name').length;
    const p = Enter.ask({ f: 'hi', at: [0, this.list.length], h: 'Соберём|программу', sub: `${['Один вопрос', 'Два вопроса', 'Три вопроса', 'Четыре вопроса', 'Пять вопросов', 'Шесть вопросов'][n - 1] || n + ' вопросов'}, и\u00a0всё готово`, b: 'Начать', show: 'none' });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    try { await loadScript('meadow.js'); } catch {}
    if (Enter.run !== run) return new Promise(() => {});
    const m = document.createElement('section');
    m.className = 'hi';
    m.innerHTML = `<canvas aria-hidden="true"></canvas><h2 class="hi-h"><span>Привет,</span> <span>${esc(S.name)}</span></h2>`;
    $('#ent-l').after(m);
    this.md = window.Meadow ? Meadow.grow(m.firstElementChild, ['Привет,', S.name], teacher().o) : null;
    m.classList.toggle('plain', !this.md);
    await p;
    const gone = () => { m.remove(); if (this.md) this.md.end(); this.md = null; }, a = move(m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 520, fill: 'forwards', easing: 'cubic-bezier(.4,0,.6,1)' });
    if (a) a.onfinish = gone; else gone();
  },

  // ---------- the programme ----------
  // what it is made of, each on a panel of its own
  parts() {
    const lv = S.trial && S.level !== '?' ? S.level : '', aim = aimOf(S.aim), g = goalOf(S.goal), t = teacher();
    return [[SIGNS[g ? g.id : 'c'], 'Цель', g ? g.ru : 'На\u00a0каждый день'], [SIGNS[aim ? aim.id : 'talk'], 'Упор', aim ? aim.one : 'Речь'], lv && [SIGNS.level, 'Уровень', lv], [orbHTML(t), 'Преподаватель', t.ru], [SIGNS.time, 'Урок', minOf(lessonLen()).replace(' ', '\u00a0')]].filter(Boolean);
  },
  // the titles that run past: the student's own plan, and the first lesson is where they stop
  titles() {
    const x = nextLesson(), all = (x === TRIAL ? LV.flatMap(l => COURSE[l].slice(0, 3)) : route(courseLevel() || 'A1')).map(y => y.t).filter(t => t !== x.t), n = calmMotion() ? 0 : 15;
    return { stop: n, list: [...Array.from({ length: n }, (_, i) => all[i % all.length]), x === TRIAL ? 'Знакомство и\u00a0уровень' : x.t, all[n % all.length], all[(n + 1) % all.length]] };
  },
  async last() {
    const run = Enter.run, { list, stop } = this.titles(), parts = this.parts(), GAP = 420, T0 = 520, n = this.list.length;
    S.met = true; save();
    prepSoon();
    Enter.ask({ f: 'sum', at: [n, n], h: 'Собираем|программу', b: 'Собираем', off: true, soft: true, show: 'none', hero: `<div class="qa-r" aria-hidden="true">${'<div></div>'.repeat(7)}</div><p class="qa-f">Первый урок</p>`, html: `<ul class="qa-z" style="--n:${parts.length}">${parts.map(([i, x, v], k) => `<li style="--w:${k}"><i>${i}</i><span>${x}</span><b>${v}</b></li>`).join('')}</ul>` }).then(() => { this.off(); Enter.home(); });
    const done = () => {
      if (Enter.run !== run) return;
      if (Enter.orb) Enter.orb.flash();
      swapText($('#ent-h'), 'Программа|готова');
      const f = $('#ent-o .qa-f');
      if (f) f.classList.add('on');
      Enter.say('Всё это можно менять в\u00a0профиле');
      Enter.btn({ x: 'К\u00a0первому уроку' });
    };
    if (calmMotion()) { this.reel(list, stop).run(0); return done(); }
    parts.forEach((_, j) => setTimeout(() => { if (Enter.run === run) Enter.hit(); }, T0 + j * GAP));
    const reel = this.reel(list, stop);
    // a tap brings the end nearer
    $('.ent').addEventListener('pointerdown', () => reel.hurry(), { once: true, signal: Enter.end.signal });
    await reel.run(Math.max(2800, T0 + parts.length * GAP + 700));
    done();
  },
  // a drum with the titles on it
  reel(list, stop) {
    const box = $('#ent-o .en-u:not(.go) .qa-r'), rows = [...box.children], A = 0.36, wide = {};
    const set = (el, i) => {
      if (el._i === i) return;
      el._i = i;
      el.innerHTML = list[i] ? `<span>${esc(list[i])}</span>` : '';
      if (list[i] && !wide[i]) wide[i] = Math.min(1, box.clientWidth / Math.max(1, el.firstElementChild.scrollWidth));
    };
    const draw = (p, dim = 1) => {
      const c = Math.round(p), R = box.clientHeight * 0.62;
      for (let j = 0; j < 7; j++) {
        const i = c + j - 3, el = rows[((i % 7) + 7) % 7], a = (i - p) * A;
        set(el, i);
        if (!list[i]) { el.style.opacity = 0; continue; }
        const near = Math.exp(-((i - p) ** 2) * 2.6), z = (0.62 + near * 0.38) * wide[i];
        el.style.opacity = (Math.max(0, Math.cos(a * 1.35)) ** 2 * (0.16 + near * 0.84) * (i === stop ? 1 : dim)).toFixed(3);
        el.style.transform = `translate3d(0,${(Math.sin(a) * R).toFixed(1)}px,0) rotateX(${(-a * 46).toFixed(1)}deg) scale(${z.toFixed(4)})`;
      }
    };
    const me = { fast: false, hurry() { me.fast = true; }, run: ms => new Promise(ok => {
      let t0 = 0, u = 0, last = 0, seen = -1;
      const step = t => {
        if (!box.isConnected) return;
        if (!t0) t0 = last = t;
        // hurried: the rest of the way goes four times as fast
        u = ms ? Math.min(1, u + (t - last) / ms * (me.fast ? 4 : 1)) : 1; last = t;
        const e = 1 - (1 - u ** 1.4) ** 2.8, p = -0.6 + (stop + 0.6) * e, c = Math.round(p);
        draw(p, 1 - Math.max(0, (u - 0.93) / 0.07));
        if (c !== seen) { seen = c; if (u > 0.3) Enter.hit(false); }
        if (u < 1) return void requestAnimationFrame(step);
        ok();
      };
      draw(ms ? -0.6 : stop, ms ? 1 : 0);
      if (ms) requestAnimationFrame(step); else ok();
    }) };
    return me;
  }
};

Object.assign(ACT, {
  'qa-pick'(b, v, e) {
    const s = Enter.step, on = b.getAttribute('aria-pressed') === 'true';
    if (!s) return;
    // the key Enter on what is chosen already goes on
    if (on) return e && e.detail === 0 ? Enter.send() : undefined;
    for (const x of b.parentElement.children) x.setAttribute('aria-pressed', String(x === b));
    Enter.hit();
    Meet.go(true);
    Meet.show(v);
  },
  'qa-like'(b, v) {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    Meet.kept = on ? [...Meet.kept, v] : Meet.kept.filter(k => k !== v);
    Enter.hit();
    Meet.go(Meet.kept.length > 0);
    Meet.word(Meet.kept.length ? IN_EN[Meet.kept[Meet.kept.length - 1]] : '');
  }
});
