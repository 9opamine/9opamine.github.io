'use strict';
// The first talk with a new student: a few questions, one on the screen. From the third one on the whole window is the light, and
// the light itself says what has been chosen: a word in English as large as the window, lines of FOOD FOOD FOOD and MUSIC MUSIC
// MUSIC. Then the programme is put together from the answers before the eyes, the topics of the real
// plan run past and stop at the first lesson; the panel falls to dust, the title comes down, and this is the first page of the
// student already. All of it lives in the frame of the sign-in (enter.js).

// what is written in the light when an answer is chosen
const IN_EN = { c: 'TALK', w: 'WORK', t: 'TRAVEL', m: 'NEW LIFE', s: 'STUDY', talk: 'SPEAK', hear: 'LISTEN', gram: 'GRAMMAR', word: 'WORDS', write: 'WRITE', film: 'FILMS', music: 'MUSIC', sport: 'SPORT', tech: 'TECH', games: 'GAMES', books: 'BOOKS', food: 'FOOD', trip: 'TRAVEL', biz: 'BUSINESS', science: 'SCIENCE', art: 'ART', mind: 'MIND', nature: 'NATURE', auto: 'CARS', style: 'STYLE', history: 'HISTORY' };

const Meet = {
  on: false, i: 0, list: [],
  async start() {
    const run = Enter.run;
    this.on = true;
    document.title = `Знакомство · ${BRAND}`;
    await loadStyle('meet.css').catch(() => {});
    if (Enter.run !== run) return this.off();
    // what is known already is not asked again
    this.list = [!S.name && 'name', !S.goal && 'goal', !S.aim && 'aim', !likesOf(S.likes).length && 'likes'].filter(Boolean);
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
  next: (on, word = 'Пропустить') => on ? { b: 'Дальше' } : { b: word, soft: true, bv: 'skip' },
  go(on, word) { const o = this.next(on, word); Enter.btn({ x: o.b, soft: o.soft, v: o.bv }); },

  // ---------- what is written in the light ----------
  // how: 'one' word as large as there is room for it, 'rows' of all the words from edge to edge, a word where the 'title' will be
  said: null,
  say(list, how) { this.said = { list, how }; if (!Enter.orb || !Enter.orb.ok) { if (how !== 'title') Enter.say(list.length ? list.map(x => x[0] + x.slice(1).toLowerCase()).join(', ') : Enter.step.o.sub || '', false, false, list.length > 0); } else this.lay(); },
  lay() {
    const s = this.said, g = Enter.orb, box = $('.ent');
    if (!s || !g || !g.ok || !box.dataset.full) return;
    const p = $('#ent-pn').getBoundingClientRect(), mid = p.top + p.height / 2, big = Enter.wide, u = Enter.u, o = Enter.room();
    // on a very low screen there is no room between the title and the panel: nothing is written there
    if (s.how === 'one' && o.h < 40) return g.write([]);
    if (s.how === 'one') return g.write(s.list, { lines: 1, y: o.y, h: Math.min(o.h * 0.74, big ? 250 * u : 190), w: p.width * 0.88 });
    if (s.how === 'title') { const h = $('#ent-h').getBoundingClientRect(); return g.write(s.list, { lines: 1, y: h.top + h.height / 2 - mid, h: big ? 190 * u : Math.min(120, h.height * 1.5), w: p.width * (big ? 0.7 : 0.86) }); }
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
  async goal(o) { const a = await this.pick({ ...o, h: 'Для\u00a0чего тебе|английский?' }, GOALS.map(g => [g.id, `<i>${Thing.html(g.id, true)}</i><b>${g.ru}</b>`]), S.goal); if (a.go) return a.go; S.goal = a.v; },
  async aim(o) { const a = await this.pick({ ...o, sub: 'Можно выбрать несколько', h: 'На\u00a0что сделать|упор?' }, AIMS.map(x => [x.id, `<i>${Thing.html(x.id, true)}</i><b>${x.ru}</b>`]), S.aim, true); if (a.go) return a.go; S.aim = a.v; },
  // One answer out of a few, or several of them: it is chosen, written in the light, and taken with the large button
  pick(o, items, on, many = false) {
    this.said = null; this.many = many;
    const list = many ? aimsOf(on).map(a => a.id) : [on];
    const p = Enter.ask({ full: 'low', ...o, f: 'list', ...this.next(!!on), laid: () => this.lay(), html: `<div class="qa-l" style="--n:${items.length}" role="group" aria-labelledby="ent-h">${items.map(([v, x]) => `<button type="button" data-act="qa-pick" data-v="${v}" aria-pressed="${list.includes(v)}">${x}<u>${IC.check}</u></button>`).join('')}</div>` });
    this.got = '';
    if (on) { this.show(list[list.length - 1]); this.got = on; }
    if (mouse()) { const b = Enter.field.querySelector('[aria-pressed=true]') || Enter.field.querySelector('button'); b.focus({ preventScroll: true }); }
    return p.then(a => a.go ? a : { v: this.got });
  },
  // the light shows the answer
  show(v) { this.got = v; Enter.show = 'none'; Enter.size(); this.say([IN_EN[v]], 'one'); },
  async likes(o) {
    this.kept = likesOf(S.likes);
    this.said = null;
    const p = Enter.ask({ ...o, full: 'mid', f: 'likes', show: 'none', h: 'Что тебе|интересно?', ...this.next(this.kept.length > 0), laid: () => this.lay(), html: `<div class="qa-g" role="group" aria-labelledby="ent-h">${Object.entries(LIKES).map(([k, x]) => `<button type="button" data-act="qa-like" data-v="${k}" aria-pressed="${this.kept.includes(k)}">${Thing.html(k, true)}<span>${k === 'film' ? 'Кино' : k === 'trip' ? 'Поездки' : x[0]}</span></button>`).join('')}</div>` });
    if (this.kept.length) this.say(this.kept.map(k => IN_EN[k]), 'rows');
    const a = await p;
    if (a.go) return a.go;
    S.likes = this.kept;
  },

  // ---------- the greeting: the name grows in a meadow, over it is the light ----------
  async hello() {
    const run = Enter.run, n = this.list.filter(k => k !== 'name').length;
    const p = Enter.ask({ f: 'hi', at: [0, this.list.length], h: 'Соберём|твой план', sub: `${['Один вопрос', 'Два вопроса', 'Три вопроса', 'Четыре вопроса', 'Пять вопросов', 'Шесть вопросов'][n - 1] || n + ' вопросов'}, и\u00a0всё готово`, b: 'Начать', show: 'none' });
    if (Enter.orb) Enter.orb.mood('');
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
  // here as open. The level is found by a test of its own, so it has a panel when there is room for it
  parts() {
    const lv = S.trial && S.level !== '?' ? S.level : '', aim = aimOf(S.aim), g = goalOf(S.goal), t = teacher(), k = likesOf(S.likes), name = x => x === 'film' ? 'Кино' : LIKES[x][0];
    return [
      g && { ic: Thing.html(g.id, true), x: g.ru, sub: 'Цель', en: IN_EN[g.id] },
      aim && { ic: aimsOf(S.aim).slice(0, 3).map(a => Thing.html(a.id, true)).join(''), x: aimsOf(S.aim).length > 2 ? `${aimsOf(S.aim)[0].one} и\u00a0ещё ${aimsOf(S.aim).length - 1}` : aim.one, sub: 'Упор', en: IN_EN[aimsOf(S.aim)[0].id] },
      g && aim ? null : { open: true, ic: SIGNS.c, x: 'Решим на\u00a0уроке', sub: g ? 'Упор' : aim ? 'Цель' : 'Цель и\u00a0упор', en: 'HELLO' },
      k.length ? { ic: k.slice(0, 3).map(x => Thing.html(x, true)).join(''), x: k.slice(0, 2).map((x, i) => i ? name(x).toLowerCase() : name(x)).join(', '), sub: k.length > 2 ? `и\u00a0ещё ${k.length - 2}` : 'Интересы', en: IN_EN[k[0]] }
        : { open: !lv, ic: SIGNS.level, x: lv || 'Покажет тест', sub: 'Уровень', en: lv || 'LEVEL' },
      { ic: orbHTML(t), x: t.ru, sub: 'Преподаватель', en: t.name.toUpperCase() }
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
    Enter.ask({ full: 'end', f: 'sum', at: [this.list.length, this.list.length], h: x.h, sub: some ? 'Собираем план' : 'Начнём с\u00a0разговора', show: 'none', laid: () => this.lay(), html: `<ul class="qa-z" style="--n:${parts.length}">${parts.map(p => `<li${p.open ? ' class="open"' : ''}><i>${p.ic}</i><b>${p.x}</b><small>${p.sub}</small></li>`).join('')}</ul>` }).then(() => { this.off(); Enter.home(true); });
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
    // several: the light shows the last one of them
    if (Meet.many) {
      const all = aimPut(Meet.got, v), last = all.split(',').pop();
      b.setAttribute('aria-pressed', String(!on));
      Enter.hit(); Meet.go(!!all);
      if (all) Meet.show(on ? last : v); else Meet.say([], 'one');
      Meet.got = all;
      return;
    }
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
    Meet.say(Meet.kept.map(k => IN_EN[k]), 'rows');
  }
});
