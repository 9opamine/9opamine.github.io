'use strict';
// The pages of a student after signing in: today, the plan, the words, the profile. The frame stays, the page inside changes.
// The first one is the scene of the lesson before it begins: the same light in the same place, one title, one button.

// words go and come one after another ("Per Word Crossfade" of SmoothUI, MIT, see LICENSES.md)
function swapText(el, x, still = false) {
  x = String(x);
  if (!el || el._x === x) return;
  const was = el.querySelector('.sx:not(.go)'), calm = still || el._x == null || calmMotion(), s = document.createElement('span');
  el._x = x;
  s.className = 'sx' + (calm ? ' still' : '');
  // «|» ends a line, and what stands after it is strong
  let n = 0;
  s.innerHTML = hang(x).split('|').map((l, k) => l.split(' ').map(w => `<i${k ? ' class="b"' : ''} style="--w:${n++}">${esc(w)}</i>`).join(' ')).join(' <br>');
  for (const o of el.querySelectorAll('.sx.go')) o.remove();
  const at = was && !calm ? [...was.children].map(i => [i, i.textContent, i.getBoundingClientRect()]) : [];
  if (was && !calm) { was.classList.add('go'); was.classList.remove('still'); was.setAttribute('aria-hidden', 'true'); setTimeout(() => was.remove(), 300); } else if (was) was.remove();
  el.append(s);
  // the same word at the same place does not move at all
  for (const i of at.length ? s.children : []) {
    const r = i.getBoundingClientRect(), o = at.find(([, t, b]) => t === i.textContent && Math.abs(b.left - r.left) < 1.5 && Math.abs(b.top - r.top) < 1.5);
    if (o) { i.style.animation = 'none'; o[0].style.visibility = 'hidden'; }
  }
}

const SECT = [
  ['today', 'Сегодня', sv('<path d="M4 10.5v3M8 7v10M12 4v16M16 7.5v9M20 10.5v3"/>')],
  ['plan', 'План', sv('<path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20"/><path d="M4.6 6.5h.01M4.6 12h.01M4.6 17.5h.01" stroke-width="3"/>')],
  ['words', 'Словарь', IC.book],
  ['me', 'Профиль', sv('<circle cx="12" cy="8.2" r="3.9"/><path d="M4.6 20a7.4 7.4 0 0 1 14.8 0"/>')]
];
const minOf = n => `${n} ${nWord(n, 'минута', 'минуты', 'минут')}`;

// ---------- today ----------
const Today = {
  orb: null, lit: null, hw: false,
  // the homework of the last lesson comes first, while it is not done
  work() { const r = lastWork(), s = r && r.hwk && r.hwk.sum; return r && !(s && s.done === s.parts) ? { r, s } : null; },
  html() {
    return `<section class="td" id="td"><div class="td-t"><p class="td-o" id="td-o"></p><h1 class="td-h" id="td-h"></h1></div>
      <div class="td-p" id="td-p"><p class="td-e" id="td-e"></p><p class="td-r" id="td-r"></p></div>
      <div class="td-b" id="td-b"><button class="td-v" id="td-len" data-act="td-len"><span></span>${IC.upDown}</button><button class="btn big" id="td-go" data-act="start"><span></span></button><button class="td-v" id="td-who" data-act="td-who"><span></span>${IC.upDown}</button></div></section>`;
  },
  open() {
    this.hw = !!this.work();
    this.text(true);
    this.orb = window.Orb ? new Orb($('#cb-light'), teacher().o, { mode: 'talk' }) : null;
    this.size(true);
    let seen = true;
    this.ro = new ResizeObserver(() => { if (seen) this.size(true); seen = true; });
    this.ro.observe($('#td'));
    this.speak(420);
  },
  close() { if (this.ro) this.ro.disconnect(); this.ro = null; clearInterval(this.beat); if (this.orb) this.orb.end(); this.orb = null; },
  // the arc of light stands right over the words, as in the lesson
  size(now) {
    const p = $('#td-p'), s = $('#td');
    if (!p || !this.orb || !this.orb.ok) return;
    const W = s.clientWidth, b = p.getBoundingClientRect(), a = s.getBoundingClientRect(), side = b.left > W * 0.4, r = W * (W < 760 ? 3 : 2.2), top = side ? s.clientHeight - 2 : Math.round(b.top - a.top) - (W < 760 ? 22 : 34);
    this.orb.place({ x: W / 2, y: top + r, r, g: Math.min(240, 90 + W * 0.09), b: 0, h: 1 }, now);
  },
  // the light says the line: it moves with every word
  speak(wait = 0) {
    clearInterval(this.beat);
    if (!this.orb) return;
    const n = ($('#td-e')._x || '').split(' ').length;
    let k = 0;
    this.orb.set('talk', 0.16);
    setTimeout(() => { if (!this.orb) return; this.beat = setInterval(() => { if (!this.orb || ++k > n * 2) { clearInterval(this.beat); if (this.orb) this.orb.set('talk', 0.16); return; } this.orb.set('talk', k % 2 ? 0.45 + Math.random() * 0.5 : 0.24); }, 95); }, wait);
  },
  text(now) {
    const w = this.hw && this.work(), x = nextLesson(), h = $('#td-h'), one = x === TRIAL, say = one ? ['Nice to meet you.', 'Приятно познакомиться.'] : x.say || null;
    const t = w ? 'Домашнее задание' : one ? 'Знакомство и\u00a0уровень' : x.t;
    h.classList.toggle('long', t.length > 24 || t.split(/[ \u00a0]/).some(w => w.length > 13));
    swapText($('#td-o'), w ? 'Перед следующим уроком' : one ? S.trial ? 'Проверка уровня' : 'Первый урок' : x.ask ? 'Своя тема' : S.history.some(h => !h.trial) ? 'Следующий урок' : 'Первый урок программы', now);
    swapText(h, t, now);
    swapText($('#td-e'), w ? `К\u00a0уроку «${w.r.title}»` : say ? say[0] : x.ask ? 'Правило, слова и задания подберём под неё.' : 'Беседа о чём угодно, без нового правила.', now);
    swapText($('#td-r'), w ? w.s ? w.s.begun ? `Готово ${w.s.done} из ${w.s.parts}` : `Около ${w.s.min} ${nWord(w.s.min, 'минуты', 'минут', 'минут')}` : 'Собрано по твоим словам и ошибкам' : say ? say[1] : '', now);
    swapText($('#td-go span'), w ? w.s && w.s.begun ? 'Продолжить' : 'Начать' : 'Начать урок', now);
    $('#td-go').dataset.act = w ? 'hw' : 'start';
    swapText($('#td-len span'), w ? 'Сразу к\u00a0уроку' : minOf(one ? 10 : lessonLen()), now);
    $('#td-len').disabled = one && !w;
    $('#td-len').dataset.act = w ? 'td-skip' : 'td-len';
    $('#td-b').dataset.hw = !!w;
    swapText($('#td-who span'), teacher().ru, now);
  },
  // the lesson begins in the same place: the light goes over to it, the button becomes the microphone
  leave() {
    if (!this.orb || !this.orb.ok || calmMotion()) return null;
    const s = $('.cab'), g = s.cloneNode(true), b = $('#td-go').getBoundingClientRect(), c = $('#cb-light');
    g.querySelector('canvas').remove();
    g.className = 'cab cb-out';
    g.setAttribute('aria-hidden', 'true');
    g.querySelector('#td-go').style.background = 'none';
    for (const x of g.querySelectorAll('[id]')) x.removeAttribute('id');
    document.body.append(g);
    this.lit = { c, orb: this.orb };
    this.orb = null;
    clearInterval(this.beat);
    if (this.ro) this.ro.disconnect();
    return () => {
      const out = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
      out.onfinish = () => g.remove();
      const m = $('#mic > i'), a = m && m.getBoundingClientRect();
      if (!a || !a.width || $('.call').dataset.type === 'true') return;
      const o = document.createElement('div');
      o.className = 'cb-mic';
      document.body.append(o);
      m.style.opacity = '0';
      const at = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }), go = o.animate([at(b), at(a)], { duration: 640, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' });
      go.onfinish = () => { m.style.opacity = ''; m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); setTimeout(() => o.remove(), 160); };
    };
  }
};

// ---------- the frame ----------
const Cab = {
  s: '',
  // each section is a screen of its own for the history of the browser
  as: { today: 'home', plan: 'plan', words: 'words', me: 'me' },
  html() {
    return `<div class="screen cab" style="${tv(teacher())}"><canvas class="cb-light" id="cb-light" aria-hidden="true"></canvas>
      <header class="cb-top"><button class="cb-logo" data-act="cab" data-v="today" aria-label="${BRAND}, сегодня">${LOGO}</button><div class="c-acts">${themeBtn()}</div></header>
      <nav class="cb-nav" id="cb-nav" aria-label="Разделы"><i class="cb-gl" aria-hidden="true"></i><i class="cb-l" aria-hidden="true"></i>${SECT.map(([id, x, ic]) => `<button data-act="cab" data-v="${id}">${ic}<span>${x}</span></button>`).join('')}</nav>
      <main id="cb-main"></main><div class="veil fix" id="veil" hidden></div></div>`;
  },
  open(s = 'today', sub = '') {
    const first = !$('.cab');
    if (S.wish && S.wish.trial) S.wish = null;
    if (first) { this.close(); Land.close(); screenIn(this.as[s]); app.innerHTML = this.html(); }
    this.go(s, first, sub);
    Theme.put();
  },
  go(s, now, sub = '') {
    const i = SECT.findIndex(x => x[0] === s), was = SECT.findIndex(x => x[0] === this.s), m = $('#cb-main'), nav = $('#cb-nav');
    if (!now && s === this.s) { if (s === 'me') return Me.go(sub, true); return void toTop(true); }
    if (this.s) pageOf(this.s).close();
    if (!now) screenIn(this.as[s]);
    app.classList.remove('in');
    this.s = s;
    $('.cab').dataset.s = s;
    [...nav.querySelectorAll('button')].forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    this.mark(now);
    document.title = (i ? SECT[i][1] + ' · ' : '') + BRAND;
    m.innerHTML = pageOf(s).html(sub);
    tidy(m);
    toTop();
    pageOf(s).open();
    if (!now) move(m, [{ opacity: 0, transform: `translate3d(${i > was ? 26 : -26}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 420 });
  },
  // the lens of the bar stands under the page that is open
  mark(now) {
    const b = $('#cb-nav [aria-current]'), l = $('.cb-l');
    if (!b) return;
    if (now) l.style.transition = 'none';
    l.style.width = b.offsetWidth + 'px';
    l.style.transform = `translate3d(${b.offsetLeft}px,0,0)`;
    if (now) { l.getBoundingClientRect(); l.style.transition = ''; }
  },
  close() { if (this.s) pageOf(this.s).close(); this.s = ''; }
};

// ---------- a line of words: one of them is chosen, a marker runs under it ----------
const wordsHTML = (act, name, items, at, id = '', cls = '') => `<div class="tln-g ${cls}"${id ? ` id="${id}"` : ''} role="radiogroup" aria-label="${name}">${items.map(([v, x], i) => `<button role="radio" aria-checked="${String(v) === String(at)}" tabindex="${String(v) === String(at) || (at == null && !i) ? 0 : -1}" data-act="${act}" data-v="${v}">${x}</button>`).join('')}<i aria-hidden="true"></i></div>`;
// the marker goes to the chosen word; now: at once
function markWords(now, box = document) {
  for (const g of box.querySelectorAll('.tln-g')) {
    const b = g.querySelector('[aria-checked=true]'), m = g.lastElementChild;
    m.style.opacity = b ? 1 : 0;
    if (!b) continue;
    if (now) m.style.transition = 'none';
    m.style.width = b.offsetWidth + 'px';
    m.style.transform = `translate3d(${b.offsetLeft}px,${b.offsetTop + b.offsetHeight - g.clientHeight}px,0)`;
    if (now) { m.getBoundingClientRect(); m.style.transition = ''; }
  }
}
function pickWord(g, v) { if (!g) return; for (const b of g.querySelectorAll('button')) { b.setAttribute('aria-checked', String(b.dataset.v === String(v))); b.tabIndex = b.dataset.v === String(v) ? 0 : -1; } markWords(); }

// ---------- a ruler: a value between two ends ----------
// The marks near the hand rise and follow it, and when it is let go it comes to rest at the nearest of the n places
const rulerHTML = (id, name, n, at, a, b) => `<div class="rul" id="${id}" data-n="${n}" role="slider" tabindex="0" aria-label="${name}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${at + 1}"><div class="rul-m" aria-hidden="true">${'<i></i>'.repeat((n - 1) * (n > 3 ? 8 : 14) + 1)}<b></b></div><p aria-hidden="true"><span>${a}</span><span>${b}</span></p></div>`;
class Ruler {
  constructor(el, said, put) {
    Object.assign(this, { el, said, put, n: Number(el.dataset.n), at: Number(el.getAttribute('aria-valuenow')) - 1, v: 0, marks: [...el.querySelectorAll('i')], hand: el.querySelector('b') });
    this.x = this.to = this.at;
    const m = el.firstElementChild, of = e => { const r = m.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (this.n - 1); };
    let held = false;
    el.addEventListener('pointerdown', e => { if (e.button) return; held = true; try { el.setPointerCapture(e.pointerId); } catch {} this.go(of(e)); });
    el.addEventListener('pointermove', e => { if (held) this.go(of(e)); });
    el.addEventListener('pointerup', e => { if (held) { held = false; this.set(Math.round(of(e))); } });
    el.addEventListener('pointercancel', () => { held = false; this.go(this.at); });
    el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -99, End: 99 }[e.key]; if (d) { e.preventDefault(); this.set(Math.max(0, Math.min(this.n - 1, this.at + d))); } });
    el.setAttribute('aria-valuetext', said(this.at));
    this.draw();
  }
  set(v) {
    this.go(v);
    if (v === this.at) return;
    const was = this.at;
    this.at = v;
    this.el.setAttribute('aria-valuenow', v + 1);
    this.put(v, was);
    this.el.setAttribute('aria-valuetext', this.said(v));
  }
  go(to) {
    this.to = to;
    if (calmMotion()) { this.x = to; return this.draw(); }
    if (this.id) return;
    let last = 0;
    const step = t => {
      const d = last ? Math.min(0.032, (t - last) / 1000) : 0.016;
      last = t;
      for (let i = 0; i < 2; i++) { this.v += ((this.to - this.x) * 380 - this.v * 27) * d / 2; this.x += this.v * d / 2; }
      const rest = Math.abs(this.to - this.x) < 0.002 && Math.abs(this.v) < 0.02;
      if (rest) this.x = this.to;
      this.draw();
      this.id = rest || !this.el.isConnected ? 0 : requestAnimationFrame(step);
    };
    this.id = requestAnimationFrame(step);
  }
  draw() {
    const per = (this.marks.length - 1) / (this.n - 1), p = this.x * per;
    this.marks.forEach((m, i) => { const g = Math.exp(-((i - p) ** 2) / 11); m.style.transform = `scaleY(${((i % per ? 0.3 : 0.52) + g * (i % per ? 0.42 : 0.3)).toFixed(3)})`; m.style.opacity = (0.2 + g * 0.5).toFixed(3); });
    this.hand.style.transform = `translate3d(${(this.x / (this.n - 1) * 100).toFixed(3)}%,0,0)`;
  }
}
// how much English the teacher speaks: by the level, and as the student wishes
const mixAt = () => Math.max(0, Math.min(4, (S.mix || 0) + 2));
const mixAbout = () => `Примерно ${englishShare(S.level === 'A0' ? 'A0' : courseLevel() || 'A1')}% английского`;

// ---------- the programme ----------
// A list in one hand: the topic on the left, what can be said after it on the right. Another aim, and the lines go to their new
// places: the programme is laid anew before the eyes. On the main page the line in the middle of the screen is the clear one;
// in the plan of a student a line opens, and the lesson begins from it
const FOR = { '': 'под\u00a0тебя.', c: 'для общения.', w: 'для работы.', t: 'для поездок.', m: 'для переезда.', s: 'для учёбы.' };
const whenOf = at => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5); return d <= 0 ? 'Сегодня' : d === 1 ? 'Вчера' : fmtDate(at); };
const Plan = {
  lv: 'A1', goal: '', list: [], auto: 0, hand: false, seen: false, on: null, mine: false,
  ways() { return this.mine && this.lv === (courseLevel() || 'A1') ? route(this.lv) : routeOf(this.lv, { goal: this.goal }); },
  heads(wide, h = 'h2') { return `<div>${h === 'h1' ? '<h1 class="st">Твой план</h1>' : edges('h2', [['Программа']])}<button class="pl-w" id="pl-w" data-act="goal-next" title="Другая цель"></button></div>`; },
  tabs(wide) { return `<div class="tln">${wide ? wordsHTML('goal', 'Для чего нужен английский', GOALS.map(g => [g.id, g.ru]), this.goal, 'pl-g') : ''}${wordsHTML('lv', 'Уровень', LV.map(l => [l, l]), this.lv, 'pl-l')}</div>`; },
  html({ wide }) {
    this.start(false);
    return `<section class="ln-sec pl" id="course"><div class="ln-w">
      <header class="sh pl-h">${this.heads(wide)}${wide ? '<p class="rv">Уроки выстраиваются по твоему уровню и\u00a0цели. После каждого занятия порядок меняется: понятное проходим быстрее, к\u00a0сложному возвращаемся.</p>' : ''}</header>
      <div class="rv">${this.tabs(wide)}</div>
      <ol class="prs" id="prs">${this.list.map(x => this.row(x)).join('')}</ol></div></section>`;
  },
  start(mine) { Object.assign(this, { mine, goal: S.goal || '', lv: courseLevel() || 'A1' }); this.list = this.ways(); },
  row(x) {
    if (!this.mine) return `<li class="prw" data-k="${x.key}"><b>${hang(esc(x.t))}</b><p><span>${esc(x.say[0])}</span><small>${hang(esc(x.say[1]))}</small></p></li>`;
    return `<li class="prw" data-k="${esc(x.key)}"><button class="pr-b" data-act="pl-open" aria-expanded="false"><b>${hang(esc(x.t))}</b><span>${this.note(x)}</span></button><div class="pr-o" inert><div><div class="pr-i"><p>${x.say ? `<span>${esc(x.say[0])}</span><small>${hang(esc(x.say[1]))}</small>` : '<span>Правило, слова и задания подберём под эту тему.</span>'}</p><button class="btn" data-act="pl-go">Начать урок</button></div></div></div></li>`;
  },
  // why this topic stands here
  note(x) { return x.key === nextLesson().key ? 'Следующий урок' : x.kind === 'sure' ? 'Уже получается' : hang(esc(x.why || x.gr || capital(x.g))); },
  fill() { swapText($('#pl-w'), FOR[this.goal], true); markWords(true); },
  open() {
    markWords(true);
    if (this.mine) return;
    // the line in the middle of the screen, or the one under the pointer
    this.io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) this.light(e.target); }, { rootMargin: '-46% 0px -53% 0px' });
    for (const r of $('#prs').children) this.io.observe(r);
    if (mouse()) $('#prs').addEventListener('pointerover', e => { const r = e.target.closest('.prw'); if (r) this.light(r); });
    // the aim goes round by itself while nobody has touched it and the top of the list is in sight
    if (!S.goal && !calmMotion()) {
      this.eye = new IntersectionObserver(es => { this.seen = es[es.length - 1].isIntersecting; clearTimeout(this.auto); if (this.seen && !this.hand) this.auto = setTimeout(() => this.next(), 1500); }, { rootMargin: '-20% 0px -45% 0px' });
      this.eye.observe($('.pl .tln'));
    }
  },
  close() { clearTimeout(this.auto); if (this.eye) this.eye.disconnect(); if (this.io) this.io.disconnect(); Object.assign(this, { eye: null, io: null, hand: false, seen: false, on: null }); },
  light(r) { if (this.on === r) return; if (this.on) this.on.classList.remove('on'); this.on = r; r.classList.add('on'); $('#prs').classList.add('lit'); },
  quiet() { this.hand = true; clearTimeout(this.auto); },
  next() {
    if (!this.seen || this.hand || document.hidden) return;
    this.aim(GOALS[(GOALS.findIndex(g => g.id === this.goal) + 1) % GOALS.length].id);
    this.auto = setTimeout(() => this.next(), 4200);
  },
  // the lines go to their new places
  order() {
    const ul = $('#prs'), was = new Map([...ul.children].map(r => [r, r.offsetTop])), old = this.list;
    this.list = this.ways();
    if (this.list.some(x => !old.some(o => o.key === x.key)) || old.length !== this.list.length) return this.renew();
    for (const x of this.list) { const r = ul.querySelector(`[data-k="${CSS.escape(x.key)}"]`), n = r.querySelector('.pr-b>span'); if (n) n.innerHTML = this.note(x); ul.append(r); }
    if (!calmMotion()) [...ul.children].forEach((r, i) => { const d = was.get(r) - r.offsetTop; if (d) r.animate([{ transform: `translate3d(0,${d}px,0)` }, { transform: 'none' }], { duration: 900, delay: i * 16, easing: 'cubic-bezier(.3,1.1,.3,1)', fill: 'backwards' }); });
  },
  // other lines come one after another
  renew() {
    const ul = $('#prs'), rows = [...ul.children], fresh = this.list.map(x => { const t = document.createElement('template'); t.innerHTML = this.row(x); return t.content.firstChild; });
    if (calmMotion()) return void ul.replaceChildren(...fresh);
    rows.forEach((r, i) => {
      const out = r.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,-10px,0)' }], { duration: 170, delay: i * 24, easing: 'ease-in', fill: 'both' });
      out.onfinish = () => { const n = fresh[i]; if (n) { r.replaceWith(n); if (this.io) this.io.observe(n); n.animate([{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' }); } else r.remove(); };
    });
    fresh.slice(rows.length).forEach(n => ul.append(n));
  },
  aim(v) { this.goal = v; pickWord($('#pl-g'), v); swapText($('#pl-w'), FOR[v]); this.order(); },
  level(v) { this.lv = v; pickWord($('#pl-l'), v); this.list = this.ways(); this.renew(); }
};
// the plan of a student: a topic of one's own, the way over the level, what has been done
const PlanPage = {
  // the last lessons were too easy or too hard: another level is offered, nothing changes by itself
  offer() {
    const d = shiftOf(), lv = courseLevel(), to = d && LV[LV.indexOf(lv) + d];
    return to ? `<ol class="prs" id="pl-sh"><li class="prw"><button class="pr-b" data-act="pl-open" aria-expanded="false"><b>Уровень ${to}</b><span>${d > 0 ? 'Последние уроки прошли легко' : 'Последние уроки дались тяжело'}</span></button><div class="pr-o" data-shut="1" inert><div><div class="pr-i"><p><span>${d > 0 ? `Темы уровня ${lv} останутся в\u00a0плане, к\u00a0ним можно вернуться.` : `Сначала закрепим основу, потом вернёмся к\u00a0темам уровня ${lv}.`}</span></p><button class="btn" data-act="pl-shift" data-v="${to}">Перейти на\u00a0${to}</button></div></div></div></li></ol>` : '';
  },
  html() {
    Plan.start(true);
    const wide = broad(), done = S.history.filter(h => !h.trial);
    return `<div class="cb-page pl"><header class="sh pl-h">${Plan.heads(wide, 'h1')}</header>${Plan.tabs(wide)}
      ${this.offer()}<ol class="prs" id="prs">${Plan.list.map(x => Plan.row(x)).join('')}</ol>
      <form class="pl-own" id="pl-own"><textarea id="pl-x" rows="1" maxlength="160" placeholder="Своя тема" autocomplete="off" enterkeyhint="go" aria-label="Своя тема"></textarea><button class="btn" disabled>Начать урок</button></form>
      ${done.length ? `<h2 class="cb-h">Пройдено</h2><ol class="prs">${done.map(h => `<li class="prw"><button class="pr-b" data-act="open" data-v="${S.history.indexOf(h)}"><b>${hang(esc(h.title))}</b><span>${whenOf(h.at)}, ${minOf(h.min)}</span></button></li>`).join('')}</ol>` : ''}</div>`;
  },
  open() {
    Plan.fill();
    const x = $('#pl-x'), f = $('#pl-own'), b = f.lastElementChild, fit = () => { x.style.height = 'auto'; x.style.height = x.scrollHeight + 'px'; b.disabled = x.value.trim().length < 3; f.classList.toggle('on', !b.disabled); };
    x.addEventListener('input', fit);
    x.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (!b.disabled) f.requestSubmit(); } });
    f.addEventListener('submit', e => { e.preventDefault(); wishTo({ own: ownLesson(courseLevel() || 'A1', x.value), key: '', talk: false }); ACT.start(); });
    this.ro = new ResizeObserver(() => markWords(true));
    this.ro.observe(f);
  },
  close() { if (this.ro) this.ro.disconnect(); Plan.close(); }
};

// ---------- the profile ----------
// On the left who it is and the sections, on the right the section that is open. On a phone a section comes over the list
const kept = (n, one, few, many) => `<b>${n}</b><span>${nWord(n, one, few, many)}</span>`;
const ME = [
  ['you', 'О тебе', () => [S.age ? `${S.age} ${nWord(S.age, 'год', 'года', 'лет')}` : '', ...likesOf(S.likes).slice(0, 2).map(k => lowFirst(LIKES[k][0]))].filter(Boolean).join(', ') || 'Имя, возраст, интересы'],
  ['study', 'Обучение', () => `${lvText()}${S.goal ? ', ' + FOR[S.goal].slice(0, -1) : ''}`],
  ['who', 'Преподаватель', () => teacher().ru],
  ['look', 'Оформление', () => S.theme === 'dark' ? 'Тёмное' : S.theme === 'light' ? 'Светлое' : 'Как на устройстве'],
  ['safe', 'Вход и защита', () => Acc.me && Acc.me.mail ? Acc.me.mail : 'Почта, пароль, устройства']
];
const Me = {
  s: '',
  html(sub = '') {
    const min = S.history.reduce((n, h) => n + (h.min || 0), 0), wide = broad();
    this.s = ME.some(x => x[0] === sub) ? sub : wide ? 'you' : '';
    return `<div class="cb-page me" data-in="${!!this.s && !wide}"><section class="me-l"><h1 class="st me-n" id="me-n">${esc(S.name || 'Профиль')}</h1>
      <div class="me-f"><p>${kept(S.history.length, 'урок', 'урока', 'уроков')}</p><p>${kept(min, 'минута', 'минуты', 'минут')}</p><p>${kept(S.dict.length, 'слово', 'слова', 'слов')}</p></div>
      <nav class="me-g" aria-label="Разделы профиля">${ME.map(([id, x, v]) => `<button data-act="me" data-v="${id}"${this.s === id ? ' aria-current="true"' : ''}><b>${x}</b><span>${esc(v())}</span></button>`).join('')}</nav>
      <div class="me-z"><button class="me-a" data-act="about">О ${BRAND}</button><button class="me-a" data-act="leave"><span></span></button></div></section>
      <section class="me-r" id="me-r">${this.s ? this.part(this.s) : ''}</section></div>`;
  },
  open() {
    swapText($('.me-z [data-act=leave] span'), 'Выйти', true);
    // the protection is a file of its own: it is asked for ahead
    if (!PREVIEW) loadSafe().then(() => { if ($('#me-safe')) this.safe(); }, () => {});
    markWords(true); this.rule(); this.ro = new ResizeObserver(() => markWords(true)); this.ro.observe($('.me')); },
  rule() { const r = $('#me-mix'); if (r) new Ruler(r, mixAbout, v => { S.mix = v - 2; save(); this.mix(); }); },
  mix() { const r = $('#me-mix'); if (r) r.parentElement.lastElementChild.textContent = hang(`${mixAbout()}. Правила всегда объясняем по-русски.`); },
  safe() { const r = $('#me-safe'); if (!r || typeof Safe === 'undefined') return; Safe.draw(); Safe.news(); if (!Acc.busy) Acc.sync(); },
  close() { undoAll(); if (this.ro) this.ro.disconnect(); },
  // a line of a section: its name, the words to choose from, and a few words about it
  line: (name, ctl, about = '') => `<div class="me-i"><h3>${name}</h3>${ctl}${about ? `<p>${about}</p>` : ''}</div>`,
  part(id) {
    const head = `<header class="me-t"><button class="ib me-b" data-act="me" data-v="" aria-label="Назад">${IC.chevL}</button><h2>${ME.find(x => x[0] === id)[1]}</h2></header>`, L = this.line;
    if (id === 'you') return head + L('Имя', `<input class="me-x" data-input="name" value="${esc(S.name)}" placeholder="Как к тебе обращаться" autocomplete="given-name" maxlength="40" aria-label="Имя">`)
      + L('Возраст', `<input class="me-x" data-input="age" value="${S.age || ''}" placeholder="Не указан" inputmode="numeric" autocomplete="off" maxlength="2" aria-label="Возраст">`)
      + L('Интересы', `<div class="qa-w" role="group" aria-label="Интересы">${Object.entries(LIKES).map(([k, x]) => `<button type="button" data-act="me-like" data-v="${k}" aria-pressed="${likesOf(S.likes).includes(k)}"><span>${x[0]}</span></button>`).join('')}</div>`, 'Отсюда берём темы для\u00a0примеров и\u00a0разговоров.')
      + (S.mem.facts.length ? `<div class="me-i"><h3>Преподаватель помнит</h3><ul class="me-m">${S.mem.facts.map(f => `<li><span>${esc(f.x)}</span><button class="ib" data-act="forget" data-v="${esc(f.x)}" aria-label="Забыть: ${esc(f.x)}">${IC.x}</button></li>`).reverse().join('')}</ul></div>` : '');
    if (id === 'study') return head + L('Уровень', wordsHTML('me-lv', 'Уровень', [['A0', 'С\u00a0нуля'], ...LV.map(l => [l, l])], S.level))
      + L('Цель', wordsHTML('me-goal', 'Цель', GOALS.map(g => [g.id, g.ru]), S.goal, '', 'many'))
      + L('Упор', wordsHTML('me-aim', 'Упор', AIMS.map(x => [x.id, x.one]), S.aim, '', 'many'))
      + L('Время урока', wordsHTML('me-len', 'Время урока', LENS.map(n => [n, minOf(n)]), lessonLen()))
      + L('Язык преподавателя', rulerHTML('me-mix', 'Язык преподавателя', 5, mixAt(), 'Русский', 'Английский'), `${mixAbout()}. Правила всегда объясняем по-русски.`)
      + L('Ответы', wordsHTML('me-ans', 'Ответы', ANSWERS, S.answer || 'auto'), ansAbout())
      + `<div class="me-i"><button class="me-a" data-act="retrial">Определить уровень заново</button></div>`;
    if (id === 'who') return head + `<div class="me-w" role="radiogroup" aria-label="Преподаватель">${TEACHERS.map(t => `<button role="radio" aria-checked="${t.id === S.teacher}" data-act="me-who" data-v="${t.id}">${orbHTML(t)}<b>${t.ru}</b><span>${esc(t.tag)}</span></button>`).join('')}</div>`;
    if (id === 'safe') return head + `<div id="me-safe">${skelHTML(4)}</div>`;
    return head + L('Тема', wordsHTML('me-look', 'Тема', [['', 'Как на\u00a0устройстве'], ['light', 'Светлая'], ['dark', 'Тёмная']], S.theme || ''));
  },
  // past: the way has been changed by the browser's own buttons
  go(id, past) {
    const wide = broad(), r = $('#me-r'), was = this.s;
    if (!ME.some(x => x[0] === id)) id = wide ? 'you' : '';
    if (id === was) return;
    // on a phone a section is a step forward, on a computer only the address remembers it
    if (!past && !PREVIEW) { if (!wide && !id && (history.state || {}).sub) return void history.back(); try { history[id && !wide ? 'pushState' : 'replaceState']({ s: 'me', sub: wide ? '' : id }, '', location.pathname + location.search + '#profile' + (id ? '/' + id : '')); } catch {} }
    this.s = id;
    for (const b of document.querySelectorAll('.me-g button')) if (b.dataset.v === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    $('.me').dataset.in = String(!!id && !wide);
    if (id) { r.innerHTML = this.part(id); tidy(r); markWords(true, r); this.rule(); if (id === 'safe') this.safe(); }
    move(id ? r : $('.me-l'), [{ opacity: 0, transform: `translate3d(${wide ? 0 : id ? 30 : -30}px,${wide ? 10 : 0}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 440 });
    if (!wide) toTop();
    this.names();
  },
  names() { for (const [id, , v] of ME) { const b = $(`.me-g [data-v="${id}"] span`); if (b) b.textContent = v(); } $('#me-n').textContent = S.name || 'Профиль'; }
};
// a row opens in its place, the one that was open closes
function openRow(li, box = li.parentElement) {
  const on = !li.classList.contains('open');
  for (const x of box.querySelectorAll('.open')) if (x !== li) x.classList.remove('open');
  li.classList.toggle('open', on);
  for (const x of box.querySelectorAll('.pr-o')) { const r = x.parentElement, me = r.classList.contains('open'); x.inert = !me; x.dataset.shut = me ? '0' : '1'; r.firstElementChild.setAttribute('aria-expanded', String(me)); }
  // the opened row is seen whole
  if (on) setTimeout(() => { if (li.isConnected && li.classList.contains('open')) li.scrollIntoView({ block: 'nearest', behavior: calmMotion() ? 'instant' : 'smooth' }); }, calmMotion() ? 0 : 420);
}
const pageOf = s => ({ today: Today, plan: PlanPage, words: WordsPage, me: Me })[s];
// what has come from another device goes into the open page quietly, when nobody writes or opens anything on it
function renewPage() {
  clearTimeout(Cab.late);
  if (!Cab.s || !$('.cab') || S.L) return;
  const x = document.activeElement;
  if ((x && /^(?:INPUT|TEXTAREA)$/.test(x.tagName)) || $('.un') || !$('#veil').hidden || $('#cb-main .open')) return void (Cab.late = setTimeout(renewPage, 3000));
  $('.cab').style.cssText = tv(teacher());
  if (Cab.s === 'today') { Today.hw = !!Today.work(); if (Today.orb) Today.orb.colors(teacher().o); return Today.text(); }
  const y = window.scrollY, p = pageOf(Cab.s), m = $('#cb-main');
  p.close();
  m.innerHTML = p.html(Cab.s === 'me' ? Me.s : '');
  tidy(m);
  p.open();
  window.scrollTo(0, y);
}
document.addEventListener('news', renewPage);
Object.assign(LAND, {
  cab(b, v) { Cab.open(v); },
  'td-len'() { S.len = LENS[(LENS.indexOf(lessonLen()) + 1) % LENS.length]; save(); prepSoon(); Today.text(); },
  'td-who'() { const t = TEACHERS[(TEACHERS.findIndex(x => x.id === S.teacher) + 1) % TEACHERS.length]; S.teacher = t.id; save(); $('.cab').style.cssText = tv(t); if (Today.orb) { Today.orb.colors(t.o); Today.orb.set('talk', 0.8); setTimeout(() => { if (Today.orb) Today.orb.set('talk', 0.16); }, 420); } Today.text(); },
  'td-skip'() { Today.hw = !Today.hw; Today.text(); Today.speak(300); },
  goal(b, v) { Plan.quiet(); S.goal = S.goal === v ? '' : v; save(); Plan.aim(S.goal); prepSoon(); },
  'goal-next'() { LAND.goal(null, GOALS[(GOALS.findIndex(g => g.id === Plan.goal) + 1) % GOALS.length].id); },
  lv(b, v) { Plan.quiet(); if (v !== Plan.lv) Plan.level(v); },
  // a line of the plan opens; its lesson may begin at once
  'pl-open'(b) {
    openRow(b.closest('.prw'));
  },
  'pl-go'(b) { const k = b.closest('.prw').dataset.k, own = S.own.find(x => x.key === k); wishTo(own ? { own, key: '', talk: false } : { key: k, own: null, talk: false }); ACT.start(); },
  'pl-shift'(b, v) {
    const o = $('#pl-sh');
    S.level = v; S.wish = null; save(); prepSoon();
    const gone = () => { o.remove(); Plan.level(v); };
    if (calmMotion()) return gone();
    o.style.overflow = 'hidden';
    o.animate([{ height: o.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = gone;
  },
  me(b, v) { Me.go(v); },
  forget(b, v) { undoRow(b.closest('li'), 'Больше не помнит', () => { S.mem.facts = S.mem.facts.filter(f => f.x !== v); save(); if ($('.me')) Me.names(); }); },
  // the test once more: it begins like the first lesson, everything else stays
  retrial() { S.wish = { trial: true }; save(); Gate.open(); },
  'me-lv'(b, v) { S.level = v; S.wish = null; save(); pickWord(b.parentElement, v); Me.names(); Me.mix(); },
  'me-goal'(b, v) { S.goal = S.goal === v ? '' : v; save(); pickWord(b.parentElement, S.goal); Me.names(); },
  'me-aim'(b, v) { S.aim = S.aim === v ? '' : v; save(); prepSoon(); pickWord(b.parentElement, S.aim); },
  'me-like'(b, v) { const on = b.getAttribute('aria-pressed') !== 'true', l = likesOf(S.likes).filter(k => k !== v); if (on && l.length > 11) return; b.setAttribute('aria-pressed', String(on)); S.likes = on ? [...l, v] : l; save(); prepSoon(); Me.names(); },
  'me-len'(b, v) { S.len = Number(v); save(); pickWord(b.parentElement, v); },
  'me-ans'(b, v) { S.answer = v; save(); pickWord(b.parentElement, v); const p = b.closest('.me-i').querySelector('p'); p.textContent = hang(ansAbout()); },
  'me-who'(b, v) { S.teacher = v; save(); $('.cab').style.cssText = tv(teacher()); for (const x of b.parentElement.children) x.setAttribute('aria-checked', String(x === b)); Me.names(); },
  'me-look'(b, v) { S.theme = v; save(); Theme.put(); pickWord(b.parentElement, v); Me.names(); }
});
