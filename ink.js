'use strict';
// Drawing in the lesson: a sheet on the board, a few pens under it, and the teacher looks at what is on it. After "Ink
// Studio" of SmoothUI (MIT, see LICENSES.md): pens like nibs, the chosen one stands up, the rubber takes away whole lines.
// The sheet belongs to its card, so it stays as it is when the student goes to another card and back.

// colour, width, how much of the paper is seen through it
const PENS = [['var(--ink)', 3, 1, 'Чёрная ручка'], ['var(--p1)', 4, 1, 'Цветная ручка'], ['var(--p2)', 4, 1, 'Вторая цветная ручка'], ['var(--p3)', 16, 0.5, 'Маркер']];
const INK_TIP = () => window.matchMedia && matchMedia('(pointer:coarse)').matches ? 'Рисуй пальцем прямо здесь' : 'Рисуй прямо здесь';
const padHTML = '<div class="pad"></div>';
// the student is drawing now: the teacher waits
const inkNow = L => { const it = frontOf(L), pad = it && it.pad; return !!pad && !pad.shown && pad.lines.length > 0 && Date.now() - pad.at < 25000; };

class Pad {
  constructor(it, t) {
    Object.assign(this, { it, lines: [], past: [], pen: 0, W: 0, H: 0, live: null, id: -1, at: 0, shown: false });
    const el = this.el = document.createElement('div');
    el.className = 'pad';
    el.style.cssText = `--p1:${t.o[2]};--p2:${t.o[1]};--p3:${t.o[3]}`;
    el.innerHTML = `<div class="pd-s" role="img" aria-label="Лист для рисунка"><canvas></canvas><canvas class="pd-l"></canvas><p class="pd-h">${INK_TIP()}</p></div>
      <div class="pd-t" role="toolbar" aria-label="Чем рисовать">${PENS.map(([c, , , x], i) => `<button class="pen${i === 3 ? ' mk' : ''}" type="button" data-act="pen" data-v="${i}" aria-label="${x}" style="--pc:${c}"><i></i></button>`).join('')}
        <button class="ib rub" type="button" data-act="pen" data-v="-1" aria-label="Ластик" title="Ластик">${IC.rub}</button>
        <button class="ib" type="button" data-act="ink-undo" aria-label="Отменить" title="Отменить">${IC.undo}</button>
        <button class="ib go" type="button" data-act="ink-send" aria-label="Показать преподавателю" title="Показать преподавателю">${IC.send}</button></div>`;
    this.sheet = el.firstElementChild;
    [this.base, this.top] = el.querySelectorAll('canvas');
    this.g = this.base.getContext('2d');
    this.l = this.top.getContext('2d');
    this.listen();
    this.use(0);
    if (window.ResizeObserver) new ResizeObserver(() => this.size()).observe(this.sheet);
  }
  // the drawing keeps its own measure: on a turned phone or in a narrow window it is shown smaller, never cut
  size() {
    const w = this.sheet.clientWidth, h = this.sheet.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (!w || !h || (this.w === w && this.h === h)) return;
    Object.assign(this, { w, h, d });
    if (!this.lines.length) { this.W = w; this.H = h; }
    for (const c of [this.base, this.top]) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const k = this.k = Math.min(w / this.W, h / this.H);
    this.x0 = (w - this.W * k) / 2;
    this.y0 = (h - this.H * k) / 2;
    for (const g of [this.g, this.l]) { g.setTransform(d * k, 0, 0, d * k, this.x0 * d, this.y0 * d); g.lineCap = g.lineJoin = 'round'; }
    this.draw();
  }
  colour(i) { const n = this.el.querySelectorAll('.pen i')[i]; return n ? getComputedStyle(n).color : '#000'; }
  draw() {
    const { g } = this;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.base.width, this.base.height); g.restore();
    const c = PENS.map((x, i) => this.colour(i));
    for (const x of this.lines) inkLine(g, x, c[x.c]);
  }
  use(i) {
    this.pen = i;
    for (const b of this.el.querySelectorAll('[data-act=pen]')) b.setAttribute('aria-pressed', String(+b.dataset.v === i));
    this.top.style.opacity = i < 0 ? 1 : PENS[i][2];
    this.sheet.classList.toggle('er', i < 0);
  }
  paint() {
    const { el, lines } = this;
    el.classList.toggle('has', lines.length > 0);
    el.classList.toggle('shown', this.shown);
    $('[data-act=ink-undo]', el).disabled = !this.past.length;
    $('[data-act=ink-send]', el).disabled = !lines.length;
    $('.pd-t', el).inert = this.shown;
    if (S.L) paintHint();
  }
  keep() { this.past.push(this.lines); if (this.past.length > 50) this.past.shift(); }
  undo() { if (!this.past.length) return; this.lines = this.past.pop(); this.touch(); this.draw(); this.paint(); }
  touch() { this.at = Date.now(); if (S.L) { seen(S.L); acted(S.L); } }
  listen() {
    const s = this.sheet, at = e => { const r = s.getBoundingClientRect(); return [(e.clientX - r.left - this.x0) / this.k, (e.clientY - r.top - this.y0) / this.k]; };
    const add = (e, last) => {
      const x = this.live, [px, py] = at(e), n = x.p.length, ox = x.p[n - 3], oy = x.p[n - 2], d = Math.hypot(px - ox, py - oy);
      if (d < (last ? 0.5 : 1.6)) return;
      // the hand trembles, the line does not; a quick line is thinner, as with a real pen
      const s1 = last ? 1 : 0.62, dt = Math.max(1, e.timeStamp - x.t), v = d / dt, w0 = PENS[x.c][1];
      const w = x.c === 3 ? w0 : w0 * (e.pointerType === 'pen' && e.pressure ? 0.45 + e.pressure * 1.1 : Math.max(0.72, Math.min(1.2, 1.24 - v * 0.26)));
      x.p.push(ox + (px - ox) * s1, oy + (py - oy) * s1, x.p[n - 1] + (w - x.p[n - 1]) * 0.24);
      x.t = e.timeStamp;
      inkSeg(this.l, x.p, x.p.length / 3 - 1, this.ink);
    };
    const wipe = e => {
      const [x, y] = at(e), hit = l => { const r = 9 + PENS[l.c][1] / 2, p = l.p; for (let i = 0; i < p.length; i += 3) { const j = Math.max(0, i - 3), a = p[i] - p[j], b = p[i + 1] - p[j + 1], q = a * a + b * b, t = q ? Math.max(0, Math.min(1, ((x - p[j]) * a + (y - p[j + 1]) * b) / q)) : 0; if (Math.hypot(p[j] + a * t - x, p[j + 1] + b * t - y) < r) return true; } return false; };
      const rest = this.lines.filter(l => !hit(l));
      if (rest.length === this.lines.length) return;
      if (!this.wiped) { this.keep(); this.wiped = true; }
      this.lines = rest;
      this.draw();
      this.paint();
    };
    s.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button || this.id >= 0) return;
      // a drawing that has been shown can go on: the pens come back
      if (this.shown) { if (!answered(this.it)) { this.shown = false; this.paint(); } return; }
      e.preventDefault();
      this.id = e.pointerId;
      try { s.setPointerCapture(e.pointerId); } catch {}
      this.touch();
      if (this.pen < 0) { this.wiped = false; return wipe(e); }
      const [x, y] = at(e), w = PENS[this.pen][1];
      this.ink = this.colour(this.pen);
      this.live = { c: this.pen, p: [x, y, w], t: e.timeStamp };
      this.el.classList.add('has');
      inkSeg(this.l, this.live.p, 0, this.ink);
    });
    s.addEventListener('pointermove', e => {
      if (e.pointerId !== this.id) return;
      const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const x of all.length ? all : [e]) if (this.live) add(x); else wipe(x);
      this.at = Date.now();
    });
    const end = e => {
      if (e.pointerId !== this.id) return;
      this.id = -1;
      const x = this.live;
      this.live = null;
      if (x) {
        if (e.type === 'pointerup') { this.live = x; add(e, true); this.live = null; }
        this.keep();
        this.lines = [...this.lines, { c: x.c, p: x.p.map(v => Math.round(v * 10) / 10) }];
        const l = this.l;
        l.save(); l.setTransform(1, 0, 0, 1, 0, 0); l.clearRect(0, 0, this.top.width, this.top.height); l.restore();
        inkLine(this.g, this.lines[this.lines.length - 1], this.ink);
      }
      this.touch();
      this.paint();
    };
    s.addEventListener('pointerup', end);
    s.addEventListener('pointercancel', end);
  }
  // the drawing on white paper with a little air around it, as a picture for the teacher
  shot(size, type = 'image/jpeg', q = 0.82) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const x of this.lines) for (let i = 0; i < x.p.length; i += 3) { const r = x.p[i + 2] / 2; a = Math.min(a, x.p[i] - r); b = Math.min(b, x.p[i + 1] - r); c = Math.max(c, x.p[i] + r); d = Math.max(d, x.p[i + 1] + r); }
    const m = 24, w = Math.max(160, c - a + m * 2), h = Math.max(120, d - b + m * 2), k = size / Math.max(w, h), cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = Math.round(w * k);
    cv.height = Math.round(h * k);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(k, 0, 0, k, ((w - (c - a)) / 2 - a) * k, ((h - (d - b)) / 2 - b) * k);
    g.lineCap = g.lineJoin = 'round';
    const css = getComputedStyle(this.el), ink = ['#0b0b0d', '--p1', '--p2', '--p3'].map(x => x[0] === '#' ? x : css.getPropertyValue(x).trim());
    for (const x of this.lines) inkLine(g, x, ink[x.c]);
    return cv.toDataURL(type, q);
  }
}
// one piece of a line: from the middle of the last step to the middle of this one, bent around the point between them
function inkSeg(g, p, i, colour) {
  const n = i * 3;
  g.strokeStyle = g.fillStyle = colour;
  if (!i) { g.beginPath(); g.arc(p[0], p[1], p[2] / 2, 0, 7); return g.fill(); }
  const a = n - 3, z = Math.max(0, n - 6), x0 = i > 1 ? (p[z] + p[a]) / 2 : p[a], y0 = i > 1 ? (p[z + 1] + p[a + 1]) / 2 : p[a + 1];
  g.lineWidth = (p[a + 2] + p[n + 2]) / 2;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(p[a], p[a + 1], (p[a] + p[n]) / 2, (p[a + 1] + p[n + 1]) / 2);
  g.stroke();
}
function inkLine(g, x, colour) {
  const { p, c } = x, n = p.length / 3, a = PENS[c][2];
  // a marker is one flat layer: its line is drawn in one go, so it does not darken where it crosses itself
  if (a < 1) {
    g.save(); g.globalAlpha = a; g.strokeStyle = colour; g.lineWidth = PENS[c][1]; g.beginPath(); g.moveTo(p[0], p[1]);
    if (n < 2) g.lineTo(p[0] + 0.1, p[1]);
    for (let i = 1; i < n; i++) { const k = i * 3; g.quadraticCurveTo(p[k - 3], p[k - 2], (p[k - 3] + p[k]) / 2, (p[k - 2] + p[k + 1]) / 2); }
    g.lineTo(p[p.length - 3], p[p.length - 2]); g.stroke(); g.restore();
    return;
  }
  for (let i = 0; i < n; i++) inkSeg(g, p, i, colour);
  if (n > 1) { const k = p.length; g.lineWidth = p[k - 1]; g.beginPath(); g.moveTo((p[k - 6] + p[k - 3]) / 2, (p[k - 5] + p[k - 2]) / 2); g.lineTo(p[k - 3], p[k - 2]); g.stroke(); }
}

// the card is drawn anew, the sheet with the lines on it stays
function mountPad(box, it) {
  const at = $('.pad', box);
  if (!at || PREVIEW) return;
  const pad = it.pad || (it.pad = new Pad(it, S.L ? S.L.t : teacher()));
  if (at !== pad.el) at.replaceWith(pad.el);
  pad.el.classList.toggle('ok', vis(it).state === 'ok');
  if (answered(it)) pad.shown = true;
  pad.size();
  pad.paint();
}
const padNow = () => { const L = S.L, it = L && frontOf(L); return it ? it.pad : null; };
// a sheet of the student's own: it lies on the board until they put it away
function openSheet() {
  const L = S.L;
  if (!L || L.paused || L.failed) return;
  if (L.typing && !L.text) closeType(); else if (L.typing) $('#c-text').blur();
  openClock(false);
  const f = frontOf(L);
  if (f && f.pad && !answered(f)) return;
  if (!L.sheet || L.sheet.pad && L.sheet.pad.shown) L.sheet = { k: 'ink', uid: ++cardSeq, slot: 'ink', state: null };
  L.peek = L.sheet;
  seen(L);
  paintBoard();
}
function closeSheet() { const L = S.L; if (!L) return; L.peek = null; paintBoard(); }
function showInk() {
  const L = S.L, it = L && frontOf(L), pad = it && it.pad;
  if (!pad || !pad.lines.length || pad.shown || L.ended || L.paused || L.failed) return;
  if (!Live.ready) return toast('Преподаватель ещё подключается');
  const data = pad.shot(640).split(',')[1];
  pad.shown = true;
  it.img = pad.shot(260, 'image/webp', 0.7);
  pad.paint();
  move(pad.sheet, [{ transform: 'scale(1)' }, { transform: 'scale(.975)' }, { transform: 'scale(1)' }], { duration: 640 });
  seen(L, true);
  acted(L);
  L.saidAt = Date.now();
  Object.assign(addLog('s', 'Мой рисунок', true), { img: it.img, q: it.k === 'ink' ? '' : dots(it.prompt), card: true });
  if (L.utt) L.utt.done = true;
  const it0 = it.k === 'ink' ? 'The student has drawn something for you, you see the picture. Say in simple English what you see, in one or two sentences, name the main thing in it and ask one question about it. Do not call check.'
    : `The student has drawn the task «${dots(it.prompt)}», you see the picture.${it.answer ? ` It has to show: ${it.answer}.` : ''} Look carefully and judge only the meaning, never how well it is drawn. Call check first. Then say in simple English what you see, one or two sentences, and ask one question about the drawing that needs today's grammar.`;
  say(L, () => `[${it0}]`, data);
  paintCaps();
  paintBoard();
}
document.addEventListener('theme', () => { const L = S.L; if (L) for (const it of [...L.taskLog, L.sheet]) if (it && it.pad) it.pad.draw(); });
document.addEventListener('keydown', e => { const p = (e.ctrlKey || e.metaKey) && !e.shiftKey && e.code === 'KeyZ' && !inField(e) ? padNow() : null; if (p && !p.shown) { e.preventDefault(); p.undo(); } });
