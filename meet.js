'use strict';
// The first talk with a new student: a few questions, one on the screen. From the third one on the whole window is the light, and
// the light itself says what has been chosen: a word in English as large as the window, lines of FOOD FOOD FOOD and MUSIC MUSIC
// MUSIC, the colours of the teacher. Then the programme is put together from the answers before the eyes, the topics of the real
// plan run past and stop at the first lesson; the panel falls to dust, the title comes down, and this is the first page of the
// student already. All of it lives in the frame of the sign-in (enter.js).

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
      if (!el.isConnected || el.closest('.en-old') || e.metaKey || e.ctrlKey || e.altKey) return;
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

// what is written in the light when an answer is chosen
const IN_EN = { c: 'TALK', w: 'WORK', t: 'TRAVEL', m: 'NEW LIFE', s: 'STUDY', talk: 'SPEAK', hear: 'LISTEN', gram: 'GRAMMAR', word: 'WORDS', write: 'WRITE', film: 'FILMS', music: 'MUSIC', sport: 'SPORT', tech: 'TECH', games: 'GAMES', books: 'BOOKS', food: 'FOOD', trip: 'TRAVEL', biz: 'BUSINESS', science: 'SCIENCE', art: 'ART', mind: 'MIND', nature: 'NATURE', auto: 'CARS', style: 'STYLE', history: 'HISTORY' };

const Meet = {
  on: false, i: 0, list: [], own: false,
  AGE: [18, 80],
  async start() {
    const run = Enter.run;
    this.on = true;
    document.title = `Знакомство · ${BRAND}`;
    await loadStyle('meet.css').catch(() => {});
    if (Enter.run !== run) return this.off();
    // what is known already is not asked again
    this.list = [!S.name && 'name', !S.age && 'age', !S.goal && 'goal', !S.aim && 'aim', !likesOf(S.likes).length && 'likes', 'who'].filter(Boolean);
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
  off() { Voices.stop(); this.on = false; if (this.md) this.md.end(); this.md = null; },
  // enough of questions: what has been answered stays
  skip() { S.met = true; save(); this.off(); Enter.home(); },
  // the button: quiet while there is nothing to go on with
  next: (on, word = 'Пропустить') => on ? { b: 'Дальше' } : { b: word, soft: true, bv: 'skip' },
  go(on, word) { const o = this.next(on, word); Enter.btn({ x: o.b, soft: o.soft, v: o.bv }); },

  // ---------- what is written in the light ----------
  // how: 'one' word as large as there is room for it, 'rows' of all the words from edge to edge, a line with the 'name', a word
  // where the 'title' will be
  said: null,
  say(list, how) { this.said = { list, how }; if (!Enter.orb || !Enter.orb.ok) { if (how !== 'title') Enter.say(list.length ? list.map(x => x[0] + x.slice(1).toLowerCase()).join(', ') : Enter.step.o.sub || '', false, false, list.length > 0); } else this.lay(); },
  lay() {
    const s = this.said, g = Enter.orb, box = $('.ent');
    if (!s || !g || !g.ok || !box.dataset.full) return;
    const p = $('#ent-pn').getBoundingClientRect(), mid = p.top + p.height / 2, big = Enter.wide, u = Enter.u, o = Enter.room();
    // on a very low screen there is no room between the title and the panel: nothing is written there
    if (/^(?:one|name)$/.test(s.how) && o.h < 40) return g.write([]);
    if (s.how === 'one') return g.write(s.list, { lines: 1, y: o.y, h: Math.min(o.h * 0.74, big ? 250 * u : 190), w: p.width * 0.88 });
    if (s.how === 'title') { const h = $('#ent-h').getBoundingClientRect(); return g.write(s.list, { lines: 1, y: h.top + h.height / 2 - mid, h: big ? 190 * u : Math.min(120, h.height * 1.5), w: p.width * (big ? 0.7 : 0.86) }); }
    if (s.how === 'name') return g.write(s.list, { lines: 1, run: true, y: o.y, h: Math.min(o.h * 0.68, big ? 270 * u : 200), pace: big ? 34 * u : 22 });
    // The lines stand on the edges of the panel: whole ones over it, as many under it, the rest go on behind it. Where there is no
    // room for a single one, the light stays as it is
    const k = Enter.card(), air = big ? 14 * u : 9, high = k.h + 2 * air, head = $('.en-t').offsetTop + $('.en-t').offsetHeight - $('#ent-pn').offsetTop + (big ? 14 * u : 6), band = (p.height - high) / 2 - head, want = big ? 104 * u : p.width > 559 && p.height > 500 ? 84 : 50, over = band < 30 ? 0 : Math.min(4, Math.max(1, Math.round(band / want)));
    const side = (p.width - k.w) / 2 > 90;
    if (!over && !side) return g.write([]);
    const row = over ? band / over : want, behind = Math.max(1, Math.min(14 - 2 * over, Math.ceil(high / row - 0.12))), n = behind + 2 * over;
    g.write(s.list, { lines: n, run: true, y: k.y, h: high / behind * n, gap: { x: 0, y: k.y, w: side ? k.w : p.width + 60, h: high } });
  },

  // ---------- the questions ----------
  async name(o) {
    const p = Enter.ask({ ...o, f: 'name', h: 'Как к\u00a0тебе|обращаться?', ...this.next(false) }), x = $('#ent-x');
    x.addEventListener('input', () => this.go(!!x.value.trim()));
    const a = await p;
    if (!a.go) S.name = a.v.replace(/\s+/g, ' ').slice(0, 40);
  },
  async age(o) {
    const [from, to] = this.AGE, no = 'Не\u00a0указывать', p = Enter.ask({ ...o, f: 'age', h: 'Сколько|тебе лет?', ...this.next(!!S.age, no), sub: 'Проведи по\u00a0шкале', hero: `<output class="qa-age${S.age ? ' set' : ''}" aria-hidden="true">${S.age || 25}</output>`, html: `<div class="qa-n" role="slider" tabindex="0" aria-label="Возраст" aria-valuemin="${from}" aria-valuemax="${to}" aria-valuenow="${S.age || 25}"><canvas aria-hidden="true"></canvas></div>` });
    const el = Enter.field.querySelector('.qa-n'), out = $('#ent-o .en-u:not(.go) output'), step = Enter.step;
    let age = S.age || 0;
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
    const on = S.trial || this.own || S.teacher !== TEACHERS[0].id ? S.teacher : '', a = await this.pick({ ...o, h: 'Кто будет|вести уроки?', ...(Object.keys(VOICE).length ? { sub: 'Нажми, чтобы услышать голос' } : {}), show: on ? 'ball' : '' }, TEACHERS.map(t => [t.id, `${orbHTML(t)}<b>${t.ru}</b><small>${esc(t.tag)}</small>`]), on, 'who');
    Voices.stop();
    if (Enter.orb) Enter.orb.mood('');
    if (a.go) { $('.ent').style.cssText = tv(teacher()); if (Enter.orb) Enter.orb.dye(teacher().o); return a.go; }
    S.teacher = a.v;
    this.own = true;
  },
  // one answer out of a few: it is chosen, written in the light, and taken with the large button
  pick(o, items, on, kind = 'list') {
    this.said = null;
    const p = Enter.ask({ full: 'low', ...o, f: kind, ...this.next(!!on), laid: () => this.lay(), html: `<div class="qa-l" style="--n:${items.length}" role="group" aria-labelledby="ent-h">${items.map(([v, x]) => `<button type="button" data-act="qa-pick" data-v="${v}" aria-pressed="${v === on}">${x}<u>${IC.check}</u></button>`).join('')}</div>` });
    this.got = '';
    if (on) this.show(on);
    if (mouse()) { const b = Enter.field.querySelector('[aria-pressed=true]') || Enter.field.querySelector('button'); b.focus({ preventScroll: true }); }
    return p.then(a => a.go ? a : { v: this.got });
  },
  // the light shows the answer
  show(v) {
    this.got = v;
    if (Enter.step.o.f === 'list') { Enter.show = 'none'; Enter.size(); return this.say([IN_EN[v]], 'one'); }
    const t = TEACHERS.find(x => x.id === v), g = Enter.orb;
    $('.ent').style.cssText = tv(t);
    Enter.show = 'ball';
    if (g) { g.dye(t.o); g.mood(t.o); }
    Enter.size();
    this.say([t.name.toUpperCase()], 'name');
  },
  // a teacher who was chosen says a few words, and the ball in the light moves with them
  voice(v) { if (Enter.step.o.f !== 'who') return; const g = Enter.orb, see = x => { if (g && g.ok) g.voice(x); }; if (Voices.id === v) return Voices.stop(); Voices.stop(); Voices.play(v, see, () => see(0)); },
  async likes(o) {
    this.kept = likesOf(S.likes);
    this.said = null;
    const p = Enter.ask({ ...o, full: 'mid', f: 'likes', show: 'none', h: 'Что тебе|интересно?', ...this.next(this.kept.length > 0), laid: () => this.lay(), html: `<div class="qa-g" role="group" aria-labelledby="ent-h">${Object.entries(LIKES).map(([k, x]) => `<button type="button" data-act="qa-like" data-v="${k}" aria-pressed="${this.kept.includes(k)}">${SIGNS[k]}<span>${k === 'film' ? 'Кино' : k === 'trip' ? 'Поездки' : x[0]}</span></button>`).join('')}</div>` });
    if (this.kept.length) this.say(this.kept.map(k => IN_EN[k]), 'rows');
    const a = await p;
    if (a.go) return a.go;
    S.likes = this.kept;
  },

  // ---------- the greeting: the name grows in a meadow, over it is the light ----------
  async hello() {
    const run = Enter.run, n = this.list.filter(k => k !== 'name').length;
    const p = Enter.ask({ f: 'hi', at: [0, this.list.length], h: 'Соберём|программу', sub: `${['Один вопрос', 'Два вопроса', 'Три вопроса', 'Четыре вопроса', 'Пять вопросов', 'Шесть вопросов'][n - 1] || n + ' вопросов'}, и\u00a0всё готово`, b: 'Начать', show: 'none' });
    if (Enter.orb) Enter.orb.mood('hello');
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
    // it keeps its size and its place while it goes
    const r = m.getBoundingClientRect(), b = $('.ent').getBoundingClientRect();
    m.style.cssText = `inset:auto;grid-area:auto;left:${r.left - b.left}px;top:${r.top - b.top}px;width:${r.width}px;height:${r.height}px`;
    if (Enter.orb) Enter.orb.mood('');
    const gone = () => { m.remove(); if (this.md) this.md.end(); this.md = null; }, a = move(m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 380, fill: 'forwards', easing: 'cubic-bezier(.4,0,.6,1)' });
    if (a) a.onfinish = gone; else gone();
  },

  // ---------- the programme ----------
  // What it is made of, each on a panel of its own: { ic, x, sub, en: what the light writes, open: nobody has said it yet }.
  // Nothing is chosen for the student: what has been skipped is asked in the first lesson, see beginBeat in lesson.js, and stands
  // here as open. The first lesson finds the level anyway, so the level has a panel when there is room for it
  parts() {
    const lv = S.trial && S.level !== '?' ? S.level : '', aim = aimOf(S.aim), g = goalOf(S.goal), t = teacher(), k = likesOf(S.likes), name = x => x === 'film' ? 'Кино' : LIKES[x][0], mine = S.trial || this.own || t !== TEACHERS[0];
    return [
      g && { ic: SIGNS[g.id], x: g.ru, sub: 'Цель', en: IN_EN[g.id] },
      aim && { ic: SIGNS[aim.id], x: aim.one, sub: 'Упор', en: IN_EN[aim.id] },
      g && aim ? null : { open: true, ic: SIGNS.c, x: 'Решим на\u00a0уроке', sub: g ? 'Упор' : aim ? 'Цель' : 'Цель и\u00a0упор', en: 'HELLO' },
      k.length ? { ic: k.slice(0, 3).map(x => SIGNS[x]).join(''), x: k.slice(0, 2).map((x, i) => i ? name(x).toLowerCase() : name(x)).join(', '), sub: k.length > 2 ? `и\u00a0ещё ${k.length - 2}` : 'Интересы', en: IN_EN[k[0]] }
        : { open: !lv, ic: SIGNS.level, x: lv || 'Узнаем на\u00a0уроке', sub: 'Уровень', en: lv || 'LEVEL' },
      { ic: orbHTML(t), x: t.ru, sub: mine ? 'Преподаватель' : 'Проведёт первый урок', en: t.name.toUpperCase() }
    ].filter(Boolean);
  },
  // The panels are filled one after another and the light writes each of them in large; then the title of the first lesson comes to
  // that place. A tap makes it quicker
  async last() {
    const run = Enter.run, parts = this.parts(), some = goalOf(S.goal) || aimOf(S.aim) || likesOf(S.likes).length, x = Today.light(), calm = calmMotion(), h = $('#ent-h');
    let quick = calm, on = () => {};
    const wait = ms => new Promise(ok => { on = ok; setTimeout(ok, quick ? 0 : ms); }), end = Enter.end.signal;
    S.met = true; save();
    prepSoon();
    loadScript('dust.js').then(() => Dust.prepare()).catch(() => {});
    this.said = null;
    h.dataset.z = longOf(x.h);
    Enter.ask({ full: 'end', f: 'sum', at: [this.list.length, this.list.length], h: x.h, sub: some ? 'Собираем программу' : 'Начнём с\u00a0разговора', show: 'none', laid: () => this.lay(), html: `<ul class="qa-z" style="--n:${parts.length}">${parts.map(p => `<li${p.open ? ' class="open"' : ''}><i>${p.ic}</i><b>${p.x}</b><small>${p.sub}</small></li>`).join('')}</ul>` }).then(() => { this.off(); Enter.home(true); });
    const rows = [...Enter.field.querySelectorAll('li')];
    $('.ent').addEventListener('pointerdown', () => { quick = true; on(); }, { signal: end });
    await wait(1050);
    for (const [i, p] of parts.entries()) {
      if (Enter.run !== run) return;
      rows[i].classList.add('on');
      if (!calm) { Enter.hit(); this.say([p.en], 'title'); }
      await wait(i < parts.length - 1 ? 780 : 1250);
    }
    if (Enter.run !== run) return;
    this.say([], 'title');
    if (Enter.orb) Enter.orb.flash();
    $('.ent').dataset.ok = '';
    h.replaceChildren(); h._x = calm ? null : ''; h.style.setProperty('--dl', '260ms');
    $('#ent-q').style.removeProperty('--dl');
    swapText(h, x.h, calm);
    Enter.say('Твой первый урок', false, calm);
    Enter.foot({ b: 'К\u00a0первому уроку' });
    move($('#ent-go'), [{ opacity: 0, transform: 'translate3d(0,34px,0)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: 420, fill: 'backwards' });
    if (mouse()) $('#ent-go').focus({ preventScroll: true });
  }
};

Object.assign(ACT, {
  'qa-pick'(b, v, e) {
    const s = Enter.step, on = b.getAttribute('aria-pressed') === 'true';
    if (!s) return;
    // the key Enter on what is chosen already goes on, a press says it once more
    if (on) return e && e.detail === 0 ? Enter.send() : Meet.voice(v);
    for (const x of b.parentElement.children) x.setAttribute('aria-pressed', String(x === b));
    Enter.hit();
    Meet.go(true);
    Meet.show(v);
    Meet.voice(v);
  },
  'qa-like'(b, v) {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    Meet.kept = on ? [...Meet.kept, v] : Meet.kept.filter(k => k !== v);
    Enter.hit();
    Meet.go(Meet.kept.length > 0);
    Meet.say(Meet.kept.map(k => IN_EN[k]), 'rows');
  }
});
