'use strict';
// The first talk with a new student: a few questions, one on the screen, each answered with one tap. Then the programme is put
// together from the answers before the eyes: the topics of the real plan run past and stop at the first lesson, and its title
// goes over to the page «Сегодня». All of it lives in the scene of the sign-in (enter.js): the line of light goes under the
// answer that was chosen.

// a tape of numbers under a hand that stands still: it is dragged, runs on when it is let go, and rests on a whole number
class Tape {
  constructor(el, { from, to, at, said, put }) {
    Object.assign(this, { el, from, to, at, x: at, v: 0, aim: null, said, put, id: 0, c: el.querySelector('canvas'), out: el.querySelector('output') });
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
  size() { const r = this.c.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1); if (!r.width) return; this.w = this.c.offsetWidth; this.h = this.c.offsetHeight; this.c.width = this.w * d; this.c.height = this.h * d; this.g.setTransform(d, 0, 0, d, 0, 0); this.step = this.w < 500 ? 11 : 14; this.draw(); }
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
    const { g, w, h, step } = this;
    if (!w) return;
    g.clearRect(0, 0, w, h);
    g.fillStyle = getComputedStyle(this.el).color;
    const n = Math.ceil(w / step / 2) + 1, mid = Math.round(this.x);
    for (let i = mid - n; i <= mid + n; i++) {
      if (i < this.from || i > this.to) continue;
      const d = i - this.x, x = w / 2 + d * step, near = Math.exp(-(d * d) / 9), edge = Math.max(0, 1 - Math.abs(d * step) / (w / 2)), l = (i % 5 ? 0.3 : 0.5) * h + near * h * 0.42;
      g.globalAlpha = (0.2 + near * 0.8) * Math.min(1, edge * 2.4);
      g.beginPath();
      g.roundRect(x - 1, h - l, 2, l, 1);
      g.fill();
    }
    g.globalAlpha = 1;
  }
}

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
      const k = this.list[this.i], back = this.i > 0 && !(this.i === 1 && this.list[0] === 'name'), n = this.list.length - (this.list[0] === 'name' ? 1 : 0), at = this.i + (this.list[0] === 'name' ? 0 : 1);
      const a = await this[k]({ cap: k === 'name' ? 'Знакомство' : `${at} из\u00a0${n}`, low: [back && ['Назад', 'back'], [k === 'age' ? 'Не указывать' : 'Пропустить', 'skip']] });
      Enter.held = false;
      if (a === 'back') { this.i--; continue; }
      save();
      this.i++;
      if (k === 'name' && S.name) await this.hello();
    }
    this.last();
  },
  off() { this.on = false; if (this.md) this.md.end(); this.md = null; },
  // enough of questions: what has been answered stays
  skip() { S.met = true; save(); this.off(); Enter.home(null); },

  // ---------- the questions ----------
  async name(o) {
    const a = await Enter.ask({ ...o, f: 'name', h: 'Как тебя зовут?', b: 'Дальше', low: [['Пропустить', 'skip']] });
    if (!a.go) S.name = a.v.replace(/\s+/g, ' ').slice(0, 40);
  },
  async age(o) {
    const [from, to] = this.AGE, p = Enter.ask({ ...o, f: 'age', h: 'Сколько тебе лет?', b: 'Дальше', sub: 'Проведи по\u00a0шкале.', html: `<div class="qa-n" role="slider" tabindex="0" aria-label="Возраст" aria-valuemin="${from}" aria-valuemax="${to}" aria-valuenow="${S.age || 25}"><output aria-hidden="true">${S.age || 25}</output><canvas aria-hidden="true"></canvas></div>` });
    const go = $('#ent-go'), el = Enter.field.querySelector('.qa-n');
    let age = S.age || 0;
    go.disabled = !age;
    if (age) el.classList.add('set');
    this.tape = new Tape(el, { from, to, at: age || 25, said: n => `${n} ${nWord(n, 'год', 'года', 'лет')}`, put: n => { age = n; go.disabled = false; Enter.hit(); if (Enter.step && Enter.step.o.f === 'age') Enter.say(n === from ? 'Studella рассчитана на\u00a0взрослых: от\u00a018\u00a0лет.' : ''); } });
    if (mouse()) el.focus({ preventScroll: true });
    const a = await p;
    if (a.go) return a.go;
    if (age) S.age = age;
  },
  async goal(o) { const a = await this.pick({ ...o, h: 'Для чего тебе английский?' }, GOALS.map(g => [g.id, g.ru]), S.goal); if (a.go) return a.go; S.goal = a.v; },
  async aim(o) { const a = await this.pick({ ...o, h: 'На\u00a0что сделать упор?' }, AIMS.map(x => [x.id, x.ru]), S.aim); if (a.go) return a.go; S.aim = a.v; },
  async likes(o) {
    const p = Enter.ask({ ...o, f: 'likes', h: 'Что тебе интересно?', b: '<span></span>', sub: 'Отсюда возьмём темы для\u00a0примеров и\u00a0разговоров.', low: [o.low[0]], html: `<div class="qa-w" role="group" aria-labelledby="ent-h">${Object.entries(LIKES).map(([k, x]) => `<button type="button" data-act="qa-like" data-v="${k}" aria-pressed="${likesOf(S.likes).includes(k)}"><span>${x[0]}</span></button>`).join('')}</div>` });
    this.count(true);
    const a = await p;
    if (a.go) return a.go;
    S.likes = [...Enter.field.querySelectorAll('[aria-pressed=true]')].map(b => b.dataset.v);
  },
  count(now) { const n = Enter.field.querySelectorAll('[aria-pressed=true]').length; swapText($('#ent-go span'), n ? 'Дальше' : 'Пропустить', now); },
  async who(o) {
    const a = await this.pick({ ...o, h: 'Кто будет вести уроки?' }, TEACHERS.map(t => [t.id, `${orbHTML(t)}<b>${t.ru}</b><small>${esc(t.tag)}</small>`]), S.trial ? S.teacher : '', 'who');
    if (a.go) return a.go;
    S.teacher = a.v;
  },
  async len(o) {
    const about = { 20: 'Одна тема, коротко', 35: 'Тема и\u00a0разговор', 50: 'Тема, практика и\u00a0большой разговор' };
    const a = await this.pick({ ...o, h: 'Сколько длится урок?' }, LENS.map(n => [n, `<b>${n}</b><i>${nWord(n, 'минута', 'минуты', 'минут')}</i><small>${about[n]}</small>`]), 0, 'len');
    if (a.go) return a.go;
    S.len = Number(a.v);
  },
  // a list of lines, one tap is the answer
  pick(o, items, on, kind = 'list') {
    const p = Enter.ask({ ...o, f: kind, html: `<div class="qa-l" role="group" aria-labelledby="ent-h">${items.map(([v, x]) => `<button type="button" data-act="qa-pick" data-v="${v}"${v === on ? ' aria-current="true"' : ''}><span>${x}</span></button>`).join('')}</div>` });
    if (mouse()) { const b = Enter.field.querySelector('[aria-current]') || Enter.field.querySelector('button'); b.focus({ preventScroll: true }); }
    return p;
  },
  // the line of light goes under the answer
  under(el) {
    const x = Enter.orb, w = $('.ent');
    if (!x || !x.ok) return;
    if (Enter.side()) return x.set('talk', 0.9);
    const W = w.clientWidth, r = W * (W < 760 ? 8 : 4.6), y = el.getBoundingClientRect().bottom - w.getBoundingClientRect().top;
    Enter.held = true;
    x.place({ x: W / 2, y: y + r, r, g: Math.min(240, 84 + W * 0.09), b: 0, h: 1 });
    x.set('talk', 0.9);
  },

  // ---------- the greeting: the name grows in a meadow of the teacher's colour ----------
  hello() {
    const run = Enter.run, w = $('.ent'), n = this.list.filter(k => k !== 'name').length;
    return new Promise(async ok => {
      try { await loadScript('meadow.js'); } catch {}
      if (Enter.run !== run) return;
      const m = document.createElement('section');
      m.className = 'hi';
      m.innerHTML = `<canvas aria-hidden="true"></canvas><h1 class="hi-h" tabindex="-1"><span>Привет,</span> <span>${esc(S.name)}</span></h1><div class="hi-f"><p>${['Один вопрос', 'Два вопроса', 'Три вопроса', 'Четыре вопроса', 'Пять вопросов', 'Шесть вопросов'][n - 1] || n + ' вопросов'}, и\u00a0программа готова.</p><button class="btn big" type="button" data-act="qa-go">Начать</button></div>`;
      w.append(m);
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      this.md = window.Meadow ? Meadow.grow(m.querySelector('canvas'), ['Привет,', S.name], teacher().o) : null;
      m.classList.toggle('plain', !this.md);
      w.dataset.hi = 'true';
      Enter.held = true;
      const x = Enter.orb;
      let rest = 0;
      if (x && x.ok && this.md) {
        const W = w.clientWidth, H = w.clientHeight, r = W * 3;
        x.place({ x: W / 2, y: H * (Meadow.top + 0.008) + r, r, g: Math.max(170, H * 0.24), b: 0, h: 1 });
        x.set('talk', 0.6);
        // it stands still after that: the meadow has the frames for itself
        rest = setTimeout(() => x.stop(), 2600);
      }
      m.querySelector('h1').focus({ preventScroll: true });
      this.go = () => {
        this.go = null;
        clearTimeout(rest);
        w.dataset.hi = '';
        Enter.held = false;
        m.inert = true;
        const gone = () => { m.remove(); if (this.md) this.md.end(); this.md = null; }, a = move(m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 480, fill: 'forwards', easing: 'cubic-bezier(.4,0,.6,1)' });
        if (a) a.onfinish = gone; else gone();
        Enter.calm();
        ok();
      };
    });
  },

  // ---------- the programme ----------
  // what it is made of: the parts of one sentence, each comes in by itself
  parts() {
    const lv = S.trial && S.level !== '?' ? S.level : '', aim = aimOf(S.aim), t = teacher(), g = { c: 'для\u00a0общения', w: 'для\u00a0работы', t: 'для\u00a0поездок', m: 'для\u00a0переезда', s: 'для\u00a0учёбы' }[S.goal];
    return [`английский ${g || 'на\u00a0каждый день'},`, lv === 'A0' ? 'с\u00a0нуля,' : lv ? `уровень ${lv},` : '', aim ? aim.sum + ',' : '', `${minOf(lessonLen()).replace(' ', '\u00a0')} с\u00a0${t.ins}.`].filter(Boolean);
  },
  // the titles that run past: the student's own plan, and the first lesson is where they stop
  titles() {
    const x = nextLesson(), all = (x === TRIAL ? LV.flatMap(l => COURSE[l].slice(0, 3)) : route(courseLevel() || 'A1')).map(y => y.t).filter(t => t !== x.t), n = calmMotion() ? 0 : 15;
    return { stop: n, list: [...Array.from({ length: n }, (_, i) => all[i % all.length]), x === TRIAL ? 'Знакомство и\u00a0уровень' : x.t, all[n % all.length], all[(n + 1) % all.length]] };
  },
  async last() {
    const run = Enter.run, { list, stop } = this.titles(), w = $('.ent'), intro = `${S.name ? S.name + ', это' : 'Это'} твоя программа:`, parts = this.parts();
    S.met = true; save();
    prepSoon();
    const was = $('#ent-h .sx:not(.go)');
    if (was) was.style.fontSize = getComputedStyle(was).fontSize;
    Enter.ask({ f: 'sum', cap: 'Собираем программу', h: [intro, ...parts].join(' '), html: `<div class="qa-r" aria-hidden="true">${'<div></div>'.repeat(7)}</div>` });
    // the light breathes while it is being put together, and each part of the sentence gives it a push
    const words = [...$('#ent-h').querySelectorAll('.sx:not(.go) i')], n0 = hang(intro).split(' ').length, GAP = 460, T0 = 560;
    words.slice(0, n0).forEach(i => i.classList.add('ent-d'));
    let k = n0;
    parts.forEach((x, j) => { hang(x).split(' ').forEach((y, c) => { if (words[k]) words[k++].style.setProperty('--w', ((T0 + j * GAP - 70) / 55 + c * 1.4).toFixed(1)); }); setTimeout(() => { if (Enter.run === run) Enter.hit(); }, T0 + j * GAP + 120); });
    const all = T0 + parts.length * GAP;
    let over = false;
    const finish = title => { if (over || Enter.run !== run) return; over = true; this.home(title); };
    if (calmMotion()) return void setTimeout(() => finish(null), 3600);
    const reel = this.reel(list, stop);
    // a tap brings the end nearer
    w.addEventListener('pointerdown', () => reel.hurry(), { once: true, signal: Enter.end.signal });
    await reel.run(Math.max(2600, all + 700));
    if (Enter.run !== run) return;
    if (Enter.orb) Enter.orb.flash();
    swapText($('#ent-o'), 'Программа готова');
    setTimeout(() => finish(reel.row), reel.fast ? 260 : 1150);
  },
  // a drum with the titles on it
  reel(list, stop) {
    const box = Enter.field.querySelector('.qa-r'), rows = [...box.children], H = box.clientHeight, W = box.clientWidth, R = H * 0.62, A = 0.36, wide = {};
    const set = (el, i) => {
      if (el._i === i) return;
      el._i = i;
      el.innerHTML = list[i] ? `<span>${hang(list[i]).split(' ').map(x => `<i>${esc(x)}</i>`).join(' ')}</span>` : '';
      if (list[i] && !wide[i]) { const s = el.firstElementChild; wide[i] = Math.min(1, W / Math.max(1, s.offsetWidth, s.scrollWidth)); }
    };
    const draw = (p, dim = 1) => {
      const c = Math.round(p);
      for (let j = 0; j < 7; j++) {
        const i = c + j - 3, el = rows[((i % 7) + 7) % 7], a = (i - p) * A;
        set(el, i);
        if (!list[i]) { el.style.opacity = 0; continue; }
        const near = Math.exp(-((i - p) ** 2) * 2.6), z = (0.62 + near * 0.38) * wide[i];
        el.style.opacity = (Math.max(0, Math.cos(a * 1.35)) ** 2 * (0.16 + near * 0.84) * (i === stop ? 1 : dim)).toFixed(3);
        el.style.transform = `translate3d(0,${(Math.sin(a) * R).toFixed(1)}px,0) rotateX(${(-a * 46).toFixed(1)}deg) scale(${z.toFixed(4)})`;
      }
    };
    const me = { row: null, fast: false, hurry() { me.fast = true; }, run: ms => new Promise(ok => {
      let t0 = 0, u = 0, last = 0, seen = -1;
      const step = t => {
        if (!box.isConnected) return;
        if (!t0) t0 = last = t;
        // hurried: the rest of the way goes four times as fast
        u = Math.min(1, u + (t - last) / ms * (me.fast ? 4 : 1)); last = t;
        const e = 1 - (1 - u ** 1.4) ** 2.8, p = -0.6 + (stop + 0.6) * e, c = Math.round(p);
        draw(p, 1 - Math.max(0, (u - 0.93) / 0.07) * 0.75);
        if (c !== seen) { seen = c; if (u > 0.3) Enter.hit(u > 0.6); }
        if (u < 1) return void requestAnimationFrame(step);
        me.row = rows[((stop % 7) + 7) % 7];
        ok();
      };
      draw(-0.6);
      requestAnimationFrame(step);
    }) };
    return me;
  },
  // the title of the first lesson goes over to its page, word by word, the rest of the page comes after it
  home(row) {
    const from = row ? [...row.querySelectorAll('i')].map(i => i.getBoundingClientRect()) : [];
    this.off();
    Enter.home(null);
    if (!$('#td-h') || calmMotion()) return;
    const to = [...$('#td-h').querySelectorAll('i')];
    // the lower line leaves first: the upper one grows into its place
    const tops = [...new Set(to.map(i => Math.round(i.getBoundingClientRect().top)))];
    if (from.length && from.length === to.length) to.forEach((i, n) => { const a = from[n], b = i.getBoundingClientRect(), z = a.height / b.height; i.style.transformOrigin = '0 0'; i.animate([{ transform: `translate3d(${a.left - b.left}px,${a.top - b.top}px,0) scale(${z})` }, { transform: 'none' }], { duration: 900, delay: (tops.length - 1 - tops.indexOf(Math.round(b.top))) * 110, easing: 'cubic-bezier(.6,0,.1,1)', fill: 'backwards' }); });
    ['#td-o', '#td-p', '#td-b'].forEach((q, n) => move($(q), [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 460 + n * 90, fill: 'backwards' }));
    move($('.cb-nav'), [{ opacity: 0 }, { opacity: 1 }], { duration: 640, delay: 760, fill: 'backwards' });
  }
};

Object.assign(ACT, {
  'qa-go'() { if (Meet.go) Meet.go(); },
  'qa-pick'(b, v) {
    const s = Enter.step;
    if (!s || Meet.sent === s) return;
    Meet.sent = s;
    b.parentElement.classList.add('done');
    b.classList.add('on');
    if (s.o.f === 'who') { const t = TEACHERS.find(x => x.id === v); $('.ent').style.cssText = tv(t); if (Enter.orb) Enter.orb.colors(t.o); }
    Meet.under(b);
    setTimeout(() => { if (Enter.step === s) s.ok({ v }); }, calmMotion() ? 120 : s.o.f === 'who' ? 760 : 520);
  },
  'qa-like'(b) { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); Enter.hit(); Meet.count(); }
});
