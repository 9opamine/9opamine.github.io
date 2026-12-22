'use strict';
// After a lesson: a window to read. The line under its head shows how much has been read ("Scroll Progress" of SmoothUI), the
// teacher's felt pen goes over the main words ("Highlighter" of Magic UI, after rough-notation), a mistake is rubbed out letter
// by letter ("Letter Silt" of SmoothUI), new words stand under a marker ("Marker Swipe" of SmoothUI). All MIT, see LICENSES.md.

// ---------- words ----------
// a line of thought: what matters first is bright, the rest is grey, as in the captions
const twoTone = x => { const m = /^(.+?[.!?…])\s+([\s\S]+)$/.exec(String(x || '').trim()); return m ? `${penned(m[1])} <span class="soft">${penned(m[2])}</span>` : penned(x); };
const minText = n => `${n} ${nWord(n, 'минута', 'минуты', 'минут')}`;
// what the pen goes over: words the teacher put between two == signs, or else the English words of a Russian text
function penned(x, kind = 'hl') {
  const s = String(x || ''), mark = y => `<span class="mrk" data-m="${kind}">${esc(y)}</span>`;
  if (/==[^=]+==/.test(s)) return s.split(/==([^=]+)==/).map((y, i) => i % 2 ? mark(y) : esc(y)).join('');
  if (!/[а-яё]/i.test(s)) return esc(s);
  let n = 0;
  return s.split(/([A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)*)/).map((y, i) => i % 2 && y.length > 1 && y.length < 40 && n++ < 6 ? mark(y) : esc(y)).join('');
}
// which words of a sentence are wrong and what stands in their place
const bareWord = w => w.toLowerCase().replace(/[’`]/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
function wordDiff(was, now) {
  const A = String(was || '').trim().split(/\s+/).filter(Boolean), B = String(now || '').trim().split(/\s+/).filter(Boolean), n = A.length, m = B.length;
  if (!n || !m) return null;
  const T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), eq = (i, j) => bareWord(A[i]) === bareWord(B[j]);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = eq(i, j) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const out = [], put = (a, b) => { const l = out[out.length - 1]; if (l && l.bad) { l.bad.push(...a); l.good.push(...b); } else out.push({ bad: [...a], good: [...b] }); };
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && eq(i, j)) { out.push({ a: A[i], b: B[j] }); i++; j++; }
    else if (i < n && (j === m || T[i + 1][j] >= T[i][j + 1])) put([A[i++]], []);
    else put([], [{ t: B[j++], n: 1 }]);
  }
  if (!out.some(x => x.bad)) return null;
  // a word was only missing: there is nothing to rub out, so its neighbour is written again together with it
  for (let k = 0; k < out.length; k++) {
    const c = out[k];
    if (!c.bad || c.bad.length) continue;
    const next = out[k + 1], prev = out[k - 1];
    if (next && !next.bad) { c.bad = [next.a]; c.good = [...c.good, { t: next.b }]; out.splice(k + 1, 1); }
    else if (prev && !prev.bad) { c.bad = [prev.a]; c.good = [{ t: prev.b }, ...c.good]; out.splice(k - 1, 1); k--; }
  }
  return out.some(x => x.bad && x.bad.length) ? out : null;
}
// the sentence of the lesson in which a new word was heard: only what the teacher said or put right
function heardIn(rep, en) {
  const w = String(en || '').toLowerCase().replace(/^(to|an?|the)\s+/, '').trim();
  if (!w) return null;
  const re = new RegExp(`(^|[^A-Za-z'’-])(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|es|d|ed|ing)?)(?![A-Za-z'’-])`, 'i');
  let best = null;
  for (const x of [...rep.log.filter(e => e.r === 't').map(e => e.x), ...rep.mistakes.map(m => m.correct)]) for (const y of String(x || '').match(/[^.!?…\n]+[.!?…]*/g) || []) {
    const s = y.trim(), n = s.split(/\s+/).length, m = n > 2 && s.length < 80 && !/[а-яё]/i.test(s) && re.exec(s);
    if (m && (!best || Math.abs(n - 7) < best.q)) best = { q: Math.abs(n - 7), a: s.slice(0, m.index + m[1].length), w: m[2], b: s.slice(m.index + m[0].length) };
  }
  return best;
}

// ---------- the felt pen ----------
const Pen = {
  // the same words always get the same strokes: nothing changes when the page is laid out again
  rnd(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296 * 2 - 1; }; },
  // a line that bends a little, as a hand draws it
  line: (r, x1, x2, y, j) => { const d = x2 - x1; return `M${x1.toFixed(1)} ${(y + r() * j).toFixed(1)}C${(x1 + d * 0.3).toFixed(1)} ${(y + r() * j).toFixed(1)} ${(x1 + d * 0.7).toFixed(1)} ${(y + r() * j).toFixed(1)} ${x2.toFixed(1)} ${(y + r() * j).toFixed(1)}`; },
  // [path, width]
  kinds: {
    // a broad stroke there and back
    hl: (b, r) => { const h = b.h * 0.6, y = b.y + b.h * 0.54; return [[Pen.line(r, b.x - 3 + r(), b.x + b.w + 4 + r() * 2, y, h * 0.08), h], [Pen.line(r, b.x + b.w + 2 + r() * 2, b.x - 2 + r() * 2, y + h * 0.04, h * 0.09), h * 0.96]]; },
    ul: (b, r) => [[Pen.line(r, b.x - 1, b.x + b.w + 2, b.y + b.h * 0.93, 1.3), 2.4]],
    // a word that is crossed out
    cut: (b, r) => [[Pen.line(r, b.x - 4 + r(), b.x + b.w + 5 + r() * 2, b.y + b.h * 0.57, b.h * 0.07), Math.max(2.4, b.h * 0.075)]],
    // teeth of a red pencil under a wrong word
    wave: (b, r) => { const n = Math.max(2, Math.round(b.w / 9)), y = b.y + b.h * 0.95; let d = `M${b.x.toFixed(1)} ${y.toFixed(1)}`; for (let i = 0; i < n; i++) { const x = b.x + b.w * (i + 0.5) / n, e = b.x + b.w * (i + 1) / n; d += `Q${x.toFixed(1)} ${(y + (i % 2 ? 4.4 : -4.4) + r() * 0.6).toFixed(1)} ${e.toFixed(1)} ${(y + r() * 0.4).toFixed(1)}`; } return [[d, 2]]; },
    // a ring, a little more than one turn
    ring: (b, r) => {
      const cx = b.x + b.w / 2, cy = b.y + b.h * 0.53, rx = b.w / 2 + 13, ry = b.h / 2 + 4, P = [], n = 15;
      for (let i = 0; i <= n; i++) { const a = -2.2 + i / n * (Math.PI * 2 + 0.75), k = 1 + r() * 0.025 + i / n * 0.05; P.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
      let d = `M${P[0].map(v => v.toFixed(1)).join(' ')}`;
      for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], p = P[i], q = P[i + 1], z = P[Math.min(n, i + 2)]; d += `C${[p[0] + (q[0] - a[0]) / 6, p[1] + (q[1] - a[1]) / 6, q[0] - (z[0] - p[0]) / 6, q[1] - (z[1] - p[1]) / 6, q[0], q[1]].map(v => v.toFixed(1)).join(' ')}`; }
      return [[d, 2.2]];
    }
  },
  // play: the strokes are drawn one after another; otherwise they are simply there
  draw(box, play = false, from = 0) {
    const o = box.getBoundingClientRect(), slid = new Map([[box, [0, 0]]]);
    // what is still moving to its place is measured where it will stand
    const slide = e => { if (!slid.has(e)) { const [x, y] = slide(e.parentElement), t = getComputedStyle(e).transform, m = t && t !== 'none' ? new DOMMatrixReadOnly(t) : null; slid.set(e, m ? [x + m.m41, y + m.m42] : [x, y]); } return slid.get(e); };
    let g = box._pen, at = from, html = '';
    if (!g) { g = box._pen = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); g.setAttribute('class', 'pens'); g.setAttribute('aria-hidden', 'true'); box.prepend(g); }
    [...box.querySelectorAll('.mrk')].forEach((m, i) => {
      const k = m.dataset.m || 'hl', r = this.rnd(m.textContent + k + i), [mx, my] = slide(m);
      for (const c of m.getClientRects()) {
        if (c.width < 3) continue;
        const f = parseFloat(getComputedStyle(m).fontSize) * 1.3, b = { x: c.left - o.left - mx, y: c.top - o.top - my + (c.height - f) / 2, w: c.width, h: f };
        for (const [d, w] of (this.kinds[k] || this.kinds.hl)(b, r)) { const ms = Math.round(Math.min(560, 170 + b.w * 1.6)); html += `<path class="p-${k}" d="${d}" pathLength="1" style="stroke-width:${w.toFixed(1)}px${play ? `;--t:${at}ms;--d:${ms}ms` : ''}"/>`; at += ms * (k === 'hl' ? 0.62 : 0.85); }
      }
    });
    g.classList.toggle('play', play && !calmMotion());
    g.innerHTML = html;
    box._drawn = true;
  }
};

// ---------- mistakes under the rubber ----------
const RUBBER = `<svg viewBox="0 0 84 62" aria-hidden="true"><defs><linearGradient id="rb-s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--o2)"/><stop offset="1" stop-color="var(--o4)"/></linearGradient><linearGradient id="rb-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ece7e1"/></linearGradient></defs><g transform="rotate(-17 42 31)"><path d="M9 24v11a9 9 0 0 0 9 9h48a9 9 0 0 0 9-9V24z" fill="#cfc8c0"/><path d="M33 24v20h33a9 9 0 0 0 9-9V24z" fill="url(#rb-s)" style="filter:brightness(.78)"/><rect x="9" y="12" width="66" height="25" rx="9" fill="url(#rb-w)"/><path d="M33 12h33a9 9 0 0 1 9 9v7a9 9 0 0 1-9 9H33z" fill="url(#rb-s)"/><path d="M17 14.6h49" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/><path transform="translate(44.2 15.6) scale(.137)" d="${MARK}" fill="#fff" style="transform-box:view-box"/></g></svg>`;
// letters that have come off the paper: they fall, roll and lie in a heap. The physics are those of "Letter Silt"
function heap(P, l, r, floor) {
  const mid = (l + r) / 2 - 12;
  let act = 0;
  for (const b of P) {
    const vx = (b.x - b.ox) * 0.91, vy = (b.y - b.oy) * 0.96;
    b.ox = b.x; b.oy = b.y;
    b.x += vx + (b.y < floor - 30 ? (mid - b.x) * 0.005 : 0);
    b.y += vy + 0.42;
    b.a += vx * 0.049;
    if (b.k > 1) b.k = Math.max(1, b.k - (b.k - 1) * 0.12 - 0.002);
    act = Math.max(act, Math.abs(vx) + Math.abs(vy));
  }
  for (let q = 0; q < 4; q++) for (let i = 0; i < P.length; i++) {
    const b = P[i];
    b.x = Math.min(r, Math.max(l, b.x));
    if (b.y >= floor - b.r - 0.1) { b.y = Math.min(floor - b.r, b.y); b.ox += (b.x - b.ox) * 0.25; b.oy = b.y; }
    for (let j = 0; j < i; j++) {
      const c = P[j], dx = b.x - c.x, dy = b.y - c.y, s = b.r + c.r;
      if (Math.abs(dx) > s || Math.abs(dy) > s) continue;
      const l = Math.hypot(dx, dy) || 0.01;
      if (l >= s) continue;
      const k = (s - l) * 0.45 / l;
      b.x += dx * k; b.y += dy * k; c.x -= dx * k; c.y = Math.min(floor - c.r, c.y - dy * k);
    }
  }
  return act;
}
const HOLD = [25, -13];
class Silt {
  constructor(el, list) {
    Object.assign(this, { el, list, i: 0, pile: [], raf: 0, held: null, moved: 0, m: $('.sl-v', el), x: $('.sl-x', el), why: $('.sl-why', el), c: $('canvas', el), r: $('.sl-r', el), shelf: $('.sl-d', el) });
    // the place is as high as the longest of the sentences needs, so nothing on the page moves when they change
    $('.sl-m', el).insertAdjacentHTML('beforeend', list.map(m => `<div class="sl-g" aria-hidden="true"><p class="sl-x">${esc(m.said.length > m.correct.length ? m.said : m.correct)}</p><p class="sl-why">${m.note ? txt(m.note) : ''}</p></div>`).join(''));
    this.g = this.c.getContext('2d');
    this.ro = new ResizeObserver(() => this.size());
    this.ro.observe(el);
    el.addEventListener('pointerdown', e => this.down(e));
    el.addEventListener('pointermove', e => { if (this.held && e.pointerId === this.held.id) this.drag(e.clientX, e.clientY); });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, e => { if (this.held && e.pointerId === this.held.id) this.drop(); });
    // a tap or the Enter key: the rubber does it by itself
    this.r.addEventListener('click', () => { if (this.moved < 6) this.auto(); });
    this.show();
  }
  size() {
    const b = this.el.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(b.width * d), H = Math.round(b.height * d);
    if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    const s = this.shelf;
    // letters on the shelf are about half as large as in the sentence
    this.px = Math.round(Math.min(26, Math.max(17, parseFloat(getComputedStyle(this.x).fontSize) * 0.5)));
    Object.assign(this, { w: b.width, h: b.height, d, floor: s.offsetTop + 1, l: s.offsetLeft + 26, rr: s.offsetLeft + s.offsetWidth - 26 });
    this.run();
  }
  show(back) {
    const it = this.list[this.i], one = w => `<span class="wd">${[...w].map(c => `<i class="lt${back ? ' off' : ''}">${esc(c)}</i>`).join('')}</span>`;
    this.fixed = false;
    let k = 0;
    this.x.innerHTML = it.parts.map(p => p.bad ? `<span class="bad mrk" data-m="wave"><span class="vh">${esc(p.bad.join(' '))}</span><span aria-hidden="true">${p.bad.map(one).join(' ')}</span></span>` : `<span class="wd" data-k="${k++}">${esc(p.a)}</span>`).join(' ');
    this.why.innerHTML = '';
    this.paint();
    if (this.el._drawn) Pen.draw(this.el, !back);
  }
  paint() {
    const n = this.list.length, end = this.i >= n;
    $('.sl-n').textContent = end || n < 2 ? '' : `${this.i + 1} из ${n}`;
    $('.sl-b', this.el).inert = !this.fixed || end || !this.off().length;
    this.el.dataset.st = end ? 'end' : this.fixed ? 'ok' : 'on';
    const b = $('.sl-go', this.el);
    b.inert = !this.fixed && !end;
    $('span', b).textContent = end ? 'Повторить' : this.i === n - 1 ? 'Готово' : 'Дальше';
  }
  off() { return this.pile.filter(b => b.i === this.i); }
  letters() { return [...this.x.querySelectorAll('.lt:not(.off)')]; }
  // ---------- the rubber in the hand ----------
  down(e) {
    if (e.button || !e.isPrimary || this.busy || this.i >= this.list.length) return;
    const own = e.target.closest('.sl-r');
    if (!own && !e.target.closest('.bad')) return;
    this.moved = 0;
    if (this.fixed) return;
    const b = this.r.getBoundingClientRect(), t = this.at || [0, 0];
    this.held = { id: e.pointerId, x: e.clientX, y: e.clientY, bx: b.left + b.width / 2 - t[0] - HOLD[0], by: b.top + b.height / 2 - t[1] - HOLD[1], own };
    try { (own || this.el).setPointerCapture(e.pointerId); } catch {}
    this.el.classList.add('rub');
    if (!own) { this.moved = 9; this.drag(e.clientX, e.clientY); }
  }
  drag(x, y) {
    const h = this.held;
    this.moved = Math.max(this.moved, Math.hypot(x - h.x, y - h.y));
    if (this.moved < 4) return;
    this.put(x - h.bx, y - h.by);
    this.rub(x, y);
  }
  put(x, y) { const was = this.at || [x, y]; this.at = [x, y]; this.r.style.setProperty('--tilt', `${Math.max(-14, Math.min(14, (x - was[0]) * 1.1)).toFixed(1)}deg`); this.r.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; }
  drop() {
    this.held = null;
    this.home();
    // almost everything is gone: the last bits go too
    const rest = this.letters(), all = this.x.querySelectorAll('.lt').length;
    if (rest.length && rest.length <= all * 0.34) for (const l of rest) this.fall(l);
    this.check();
  }
  home() { this.el.classList.remove('rub'); this.at = null; this.r.style.translate = ''; this.r.style.removeProperty('--tilt'); }
  rub(x, y) {
    for (const l of this.letters()) { const b = l.getBoundingClientRect(); if (Math.abs(b.left + b.width / 2 - x) < 21 && Math.abs(b.top + b.height / 2 - y) < 27) this.fall(l); }
    this.check();
  }
  fall(l) {
    const o = this.el.getBoundingClientRect(), b = l.getBoundingClientRect(), all = [...this.x.querySelectorAll('.lt')], id = all.indexOf(l), n = Math.sin((id + this.i * 7) * 19.17) * 0.5 + 0.5;
    l.classList.add('off');
    if (calmMotion()) return;
    const x = b.left - o.left + b.width / 2, y = b.top - o.top + b.height / 2, f = parseFloat(getComputedStyle(l).fontSize);
    this.pile.push({ i: this.i, id, c: l.textContent, x, y, ox: x - (n - 0.5) * 3, oy: y + n * 1.6, a: (n - 0.5) * 0.5, r: Math.max(4, Math.min(7, b.width / f * 9)) * this.px / 16, k: f / this.px });
    this.frames = 0;
    this.run();
  }
  // the rubber goes over the wrong words without a hand
  auto() {
    if (this.busy || this.fixed || this.i >= this.list.length) return;
    if (calmMotion()) { for (const l of this.letters()) this.fall(l); return void this.check(); }
    const b = this.r.getBoundingClientRect(), hx = b.left + b.width / 2 - HOLD[0], hy = b.top + b.height / 2 - HOLD[1], L = this.letters().map(l => l.getBoundingClientRect());
    if (!L.length) return;
    // the lines the wrong words stand on, from left to right
    const lines = [];
    for (const r of L) { const l = lines[lines.length - 1]; if (l && Math.abs(l.y - r.top) < 8 && r.left - l.b < 60) l.b = r.right; else lines.push({ y: r.top, a: r.left, b: r.right, h: r.height }); }
    this.busy = true;
    this.el.classList.add('rub');
    let k = 0, t0 = 0, fx = hx, fy = hy;
    const top = this.el.getBoundingClientRect().top, go = 340, wipe = l => 260 + (l.b - l.a) * 4, ease = t => t * t * (3 - 2 * t), step = t => {
      if (!this.el.isConnected) return;
      t0 = t0 || t;
      const l = lines[k], dy = this.el.getBoundingClientRect().top - top, T = t - t0, y = l.y + l.h / 2 + dy;
      let x, yy;
      if (T < go) { const e = ease(T / go); x = fx + (l.a - fx) * e; yy = fy + (y - fy) * e; }
      else { const p = Math.min(1, (T - go) / wipe(l)); x = l.a + (l.b - l.a) * p + Math.sin(p * 26) * 9; yy = y + Math.cos(p * 26) * 4; this.rub(x, yy); if (p >= 1) { fx = x; fy = yy; k++; t0 = t; } }
      this.put(x - hx, yy - hy - dy);
      if (k < lines.length) requestAnimationFrame(step); else { this.busy = false; this.home(); for (const z of this.letters()) this.fall(z); this.check(); }
    };
    requestAnimationFrame(step);
  }
  check() {
    this.paint();
    if (this.fixed || this.letters().length || this.wait) return;
    this.wait = setTimeout(() => { this.wait = 0; if (this.el.isConnected && !this.letters().length) this.fix(); }, calmMotion() ? 0 : 280);
  }
  // the right words take their place; the others move over
  fix() {
    const it = this.list[this.i], was = {}, one = p => p.good.length ? p.good.map(g => `<span class="wd new">${g.n ? `<span class="mrk" data-m="hl">${esc(g.t)}</span>` : esc(g.t)}</span>`).join(' ') : '';
    for (const w of this.x.querySelectorAll('[data-k]')) was[w.dataset.k] = w.getBoundingClientRect();
    let k = 0;
    this.fixed = true;
    this.x.innerHTML = it.parts.map(p => p.bad ? one(p) : `<span class="wd" data-k="${k++}">${esc(p.b)}</span>`).filter(Boolean).join(' ');
    for (const w of this.x.querySelectorAll('[data-k]')) { const a = was[w.dataset.k], b = w.getBoundingClientRect(); if (a && (Math.abs(a.left - b.left) > 0.5 || Math.abs(a.top - b.top) > 0.5)) move(w, [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 640, easing: SPRING }); }
    this.x.querySelectorAll('.new').forEach((w, i) => move(w, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 90 + i * 70, fill: 'backwards' }));
    this.why.innerHTML = it.note ? txt(it.note) : '';
    move(this.why, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 320, fill: 'backwards' });
    Pen.draw(this.el, true, 300);
    this.paint();
    if (Reader && Reader.flow) { const b = this.x.getBoundingClientRect(); Reader.flow.wave(b.left + b.width / 2, b.top + b.height / 2); }
  }
  next() {
    if (this.busy) return;
    if (this.i >= this.list.length) { this.i = -1; this.pile = []; this.run(); }
    this.turn(() => { this.i++; if (this.i < this.list.length) return this.show(); const n = this.list.length; this.x.innerHTML = 'Чисто.'; this.why.innerHTML = n > 1 ? `${n === 2 ? 'Обе ошибки исправлены' : txt(`Все ${n} ${nWord(n, 'ошибка', 'ошибки', 'ошибок')} исправлены`)}` : 'Ошибка исправлена'; this.paint(); Pen.draw(this.el); });
  }
  turn(f) {
    const a = move(this.m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 190, easing: 'ease-in', fill: 'forwards' });
    if (this.el._pen) move(this.el._pen, [{ opacity: 1 }, { opacity: 0 }], { duration: 170 });
    const go = () => { if (a) a.cancel(); f(); move(this.m, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 520 }); };
    if (a) a.finished.then(go, () => {}); else go();
  }
  // the letters fly back to their places
  back() {
    if (this.busy || !this.off().length) return;
    clearTimeout(this.wait);
    this.wait = 0;
    this.show(true);
    this.busy = this.home2 = true;
    this.run();
  }
  fly() {
    const o = this.el.getBoundingClientRect(), L = this.x.querySelectorAll('.lt'), f = parseFloat(getComputedStyle(this.x).fontSize) / this.px;
    let still = true;
    for (const b of this.off()) {
      const e = L[b.id] && L[b.id].getBoundingClientRect();
      if (!e) continue;
      const dx = e.left + e.width / 2 - o.left - b.x, dy = e.top + e.height / 2 - o.top - b.y;
      if (Math.abs(dx) + Math.abs(dy) > 1.2) still = false;
      b.x += dx * 0.17; b.y += dy * 0.17; b.a *= 0.84; b.k += (f - b.k) * 0.17;
    }
    if (still) { this.pile = this.pile.filter(b => b.i !== this.i); for (const l of L) l.classList.remove('off'); this.busy = this.home2 = false; this.frames = 0; this.paint(); }
  }
  run() { if (!this.raf) this.raf = requestAnimationFrame(() => this.step()); }
  step() {
    this.raf = 0;
    if (!this.el.isConnected) return void this.ro.disconnect();
    const { g, d, w, h, pile } = this;
    let more = true;
    if (this.home2) this.fly(); else more = heap(pile, this.l, this.rr, this.floor) > 0.6 && ++this.frames < 240;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, w, h);
    g.fillStyle = getComputedStyle(this.el).color;
    g.font = `520 ${this.px}px Studella, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const b of this.pile) { const c = Math.cos(b.a) * b.k * d, s = Math.sin(b.a) * b.k * d; g.setTransform(c, s, -s, c, b.x * d, b.y * d); g.globalAlpha = 0.5 + 0.5 * Math.min(1, b.k - 1); g.fillText(b.c, 0, 0); }
    g.globalAlpha = 1;
    if (more && pile.length) this.run();
  }
}
const siltHTML = () => `<div class="silt" data-pen><div class="sl-m"><div class="sl-v"><p class="sl-x" lang="en" data-tr aria-live="polite"></p><p class="sl-why"></p></div></div><div class="sl-d gb"><p class="sl-h">Сотри ошибку</p><button class="ib sl-b" data-act="sl-back" aria-label="Вернуть буквы">${IC.undo}</button><button class="tn-go sl-go" data-w="next" data-act="sl-next"><i class="go-f" aria-hidden="true"></i><span></span></button></div><canvas aria-hidden="true"></canvas><button class="sl-r" aria-label="Стереть ошибку">${RUBBER}</button></div>`;

// ---------- the window ----------
let Reader = null;
function readerStop() { if (!Reader) return; const { off, obs, flow } = Reader; Reader = null; off.abort(); for (const o of obs) o.disconnect(); if (flow) { flow.end(); Theme.tone = null; } }
// A page of parts. Each of them comes when it is reached, then the pen goes over it; the part that is being read is bright,
// the others step back. line: the thin scale that shows how much has been read
function readParts(box, line = null) {
  readerStop();
  const off = new AbortController(), o = { signal: off.signal, passive: true }, head = $('.rd-h'), parts = [...box.querySelectorAll('.rd-s')];
  let raf = 0, was = null, own = false;
  const read = () => {
    raf = 0;
    const e = own ? box : document.scrollingElement, max = e.scrollHeight - e.clientHeight, k = max > 8 ? Math.min(1, Math.max(0, e.scrollTop / max)) : 1;
    if (line) setProg(line, k);
    // the more is read, the more light there is
    if (Reader && Reader.flow) Reader.flow.fill(0.2 + 0.8 * k);
    // where the page itself moves, the head becomes glass as soon as something goes under it
    if (head) head.classList.toggle('bg', !own && e.scrollTop > 10);
    // the eye goes from the upper third of the screen to its lower part while the page is read
    const y = window.innerHeight * (0.34 + 0.46 * k);
    let on = parts[0];
    for (const p of parts) if (p.offsetHeight && p.getBoundingClientRect().top < y) on = p;
    if (on === was) return;
    was = on;
    for (const p of parts) p.classList.toggle('far', max > 60 && p !== on);
  };
  const tick = () => { if (!raf) raf = requestAnimationFrame(read); }, size = () => { own = box.scrollHeight > box.clientHeight + 1 && getComputedStyle(box).overflowY !== 'visible'; was = null; tick(); };
  window.addEventListener('scroll', tick, o);
  window.addEventListener('resize', size, o);
  box.addEventListener('scroll', tick, o);
  // on a computer the wheel moves the text wherever the pointer is
  $('.rdr').addEventListener('wheel', e => { if (own && !e.target.closest('.rd-b,.veil')) box.scrollBy(0, e.deltaY); }, o);
  const fit = new ResizeObserver(es => { for (const e of es) if (e.target._drawn) Pen.draw(e.target); }), high = new ResizeObserver(size);
  const seen = new IntersectionObserver(es => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      seen.unobserve(e.target);
      e.target.classList.add('seen');
      for (const x of [e.target, ...e.target.querySelectorAll('[data-pen]')]) if (x.matches('[data-pen]') && !x._drawn) setTimeout(() => { if (x.isConnected) { Pen.draw(x, true); fit.observe(x); } }, calmMotion() ? 0 : x.matches('.rd-top') ? 720 : 420);
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  for (const s of parts) seen.observe(s);
  if (box.firstElementChild) high.observe(box.firstElementChild);
  Reader = { off, o, obs: [fit, high, seen] };
  if (document.fonts) document.fonts.ready.then(() => { for (const x of document.querySelectorAll('[data-pen]')) if (x._drawn) Pen.draw(x); });
  size();
  return Reader;
}
function openReader(rep, t) {
  const R = readParts($('.rd-b'), $('#rd-p')), head = $('.rd-h'), title = $('.rd-top h1,.rd-top .big');
  R.rep = rep;
  R.flow = new Flow($('.hs-l'), t.o);
  R.flow.fill(0.2, true);
  // the bars of the browser take the colour of the light at the edge of the screen
  Theme.tone = R.flow.edge;
  Theme.put();
  const small = new IntersectionObserver(es => { const e = es[es.length - 1]; head.classList.toggle('up', !e.isIntersecting && e.boundingClientRect.top < window.innerHeight / 2); }, { rootMargin: '-64px 0px 0px 0px' });
  if (title) small.observe(title);
  R.obs.push(small);
  const silt = $('.silt');
  if (silt) R.silt = new Silt(silt, fixable(rep));
  // over a marked word its meaning comes up by itself where there is a mouse
  if (mouse()) for (const b of document.querySelectorAll('.mkw')) {
    let t = 0;
    b.addEventListener('pointerenter', () => { t = setTimeout(() => { if (!pop) { openMarked(b); if (pop) pop.soft = true; } }, 140); }, R.o);
    b.addEventListener('pointerleave', () => { clearTimeout(t); if (pop && pop.soft && pop.from === b) setTimeout(() => { if (pop && pop.soft && pop.from === b && !pop.el.matches(':hover')) closePop(); }, 160); }, R.o);
  }
}
function openMarked(b) { const p = { word: b.textContent, en: b.dataset.en, ru: b.dataset.ru, ctx: b.closest('.wl-x').textContent.trim(), from: b }; showPop(p, b.getBoundingClientRect()); }
const fixable = rep => rep.mistakes.map(m => ({ ...m, parts: wordDiff(m.said, m.correct) })).filter(m => m.parts && m.said.length < 160).slice(0, 12);

// ---------- what stands behind a marked word of the summary ----------
const wordRe = x => new RegExp(`(^|[^A-Za-z'’-])(${String(x).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?![A-Za-z'’-])`, 'i');
function citesOf(rep, x) {
  const re = wordRe(x), put = s => { const m = re.exec(s), a = m ? m.index + m[1].length : 0; return m ? `${esc(s.slice(0, a))}<mark>${esc(m[2])}</mark>${esc(s.slice(a + m[2].length))}` : esc(s); };
  const out = rep.mistakes.filter(m => re.test(m.correct) || re.test(m.said)).map(m => ({ k: 'Было на уроке', x: `<del>${esc(m.said)}</del>${put(m.correct)}`, s: txt(m.note || '') }));
  if (!out.length) { const h = heardIn(rep, x); if (h) out.push({ k: 'Фраза с урока', x: put(h.a + h.w + h.b) }); }
  return out.slice(0, 6);
}
// the marked words that have something behind them open it
const cited = (rep, html) => html.replace(/<span class="mrk" data-m="hl">([^<]*)<\/span>/g, (m, x) => /[A-Za-z]/.test(x) && citesOf(rep, x.replace(/&#39;/g, "'")).length ? `<span class="mrk cite" role="button" tabindex="0" data-m="hl" data-act="cite" data-v="${x}">${x}</span>` : m);

// ---------- the homework: the one strong step of the page ----------
const workReady = rep => rep.hwk && rep.hwk.sum;
const goPill = (act, v, x) => `<button class="tn-go rd-go" data-w="next" data-act="${act}"${v ? ` data-v="${v}"` : ''}><i class="go-f" aria-hidden="true"></i><span>${x}</span>${IC.arrow}</button>`;
function workCard(rep) {
  const s = workReady(rep), end = s && s.done === s.parts, min = n => `${n} ${nWord(n, 'минуту', 'минуты', 'минут')}`;
  const [h, p, go] = !s ? ['Закрепи урок', 'Слова, диктант, перевод и рассказ о себе по теме этого урока.', 'Начать'] : end ? [`${s.ok} из ${s.all} с первого раза`, 'Разбор готов: что повторить и какие фразы забрать в речь.', 'Открыть разбор'] : s.begun ? [`Осталось около ${s.left} ${nWord(s.left, 'минуты', 'минут', 'минут')}`, `Сделано ${s.done} из ${s.parts}. Ответы сохранены.`, 'Продолжить'] : [`Закрепи урок за ${min(s.min)}`, 'Слова, диктант, перевод и рассказ о себе. Можно по частям.', 'Начать'];
  return `<section class="rd-s hwc" id="hw"><p class="rd-k hwc-k">${rep.hwk === undefined && rep._make ? thinkHTML('Составляю задания') : 'Домашнее задание'}</p><h2>${txt(h)}</h2><p class="rd-q hwc-p">${txt(p)}</p>${goPill('work', rep.at, go)}</section>`;
}
// the tasks are made while the results are read
function makeWork(rep) {
  if (rep.trial || rep.hwk) return;
  rep._make = true;
  loadStudy().then(() => prepWork(rep)).catch(() => {}).then(() => {
    delete rep._make;
    const el = $('#hw');
    if (S.screen !== 'report' || !el || !Reader || Reader.rep !== rep) return;
    const c = document.createElement('div');
    c.innerHTML = workCard(rep);
    // only what is written on the card changes, softly
    for (const x of ['.hwc-k', 'h2', '.hwc-p']) { const a = $(x, el), b = $(x, c); if (a.innerHTML !== b.innerHTML) { a.innerHTML = b.innerHTML; move(a, [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480 }); } }
  });
}
// ---------- was the lesson useful ----------
// two buttons, then one question ("Helpful Pulse" of SmoothUI); the teacher gets the answer before the next lesson
const pulseAsk = v => v === 'up' ? 'Что понравилось больше всего?' : 'Что изменить на следующем уроке?';
function pulseHTML(rep, t) {
  const p = rep.pulse || {};
  return `<section class="rd-s pls" data-st="${p.v ? 'done' : 'ask'}"><h2>Урок был полезен?</h2><div class="pls-b">${[['up', 'Да'], ['dn', 'Нет']].map(([k, x]) => `<button class="gb" type="button" data-act="pulse" data-v="${k}" aria-pressed="${p.v === k}">${IC[k]}<span>${x}</span></button>`).join('')}</div>
    <div class="pls-p"><form class="pls-f gb"><input maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="${pulseAsk(p.v || 'up')}" aria-label="${pulseAsk(p.v || 'up')}"><button class="ib" aria-label="Отправить">${IC.send}</button></form><p class="pls-t">${t.ru} учтёт это на следующем уроке.</p></div></section>`;
}
function pulse(b, v) {
  const el = b.closest('.pls'), rep = Reader && Reader.rep, n = $('input', el);
  if (!rep) return;
  rep.pulse = { v, x: (rep.pulse || {}).x || '', at: Date.now() };
  save();
  for (const x of el.querySelectorAll('.pls-b button')) x.setAttribute('aria-pressed', String(x === b));
  if (Reader.flow) { const q = b.getBoundingClientRect(); Reader.flow.wave(q.left + q.width / 2, q.top + q.height / 2); }
  move($('svg', b), [{ transform: `rotate(${v === 'up' ? -18 : 18}deg) scale(.86)` }, { transform: 'none' }], { duration: 620, easing: SPRING });
  n.placeholder = pulseAsk(v);
  n.setAttribute('aria-label', n.placeholder);
  n.value = rep.pulse.x;
  el.dataset.st = 'say';
  if (mouse()) n.focus({ preventScroll: true });
}
function pulseSend(el) { const rep = Reader && Reader.rep; if (!rep || !rep.pulse) return; rep.pulse.x = $('input', el).value.trim().slice(0, 300); save(); if (document.activeElement) document.activeElement.blur(); el.dataset.st = 'done'; el.classList.add('just'); move($('.pls-t', el), [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480 }); }

// the widest word of a text in ems: large type never breaks a word, it becomes smaller
const lw = x => `--lw:${Math.max(1, ...String(x).replace(/==/g, '').split(/\s+/).map(textWide)).toFixed(2)}`;
function renderReport(rep, fresh = false, at = '') {
  screenIn('report');
  document.title = 'Итоги урока · ' + BRAND;
  const t = TEACHERS.find(x => x.id === rep.teacher) || teacher(), found = rep.trial && rep.level, name = esc(t.ru);
  const count = (x, k) => `${x}<small>${k}</small>`;
  // one thought each: a quiet word about what it is, then the thing itself, large
  const part = (cls, k, body) => `<section class="rd-s ${cls}"${/mrk/.test(body) && !/data-pen/.test(body) ? ' data-pen' : ''}>${k ? `<h2 class="rd-k">${k}</h2>` : ''}${body}</section>`;
  const mistakes = rep.mistakes.length ? `<div class="mks" data-tr>${rep.mistakes.map(m => `<div class="mk"><p class="was">${esc(m.said)}</p><p class="now">${esc(m.correct)}</p>${m.note ? `<small>${esc(m.note)}</small>` : ''}</div>`).join('')}</div>` : '';
  const talk = rep.log.length ? `<div class="d-talk" data-tr>${rep.log.map(x => x.r === 't' ? `<div class="m-t"><p class="t-line">${esc(x.x)}</p>${x.tr ? `<p class="tr">${esc(x.tr)}</p>` : ''}</div>` : `<div class="m-s"><span class="bub">${esc(x.x)}</span></div>`).join('')}</div>` : '';
  const added = (rep.added || []).map(a => `<div class="mk"><p class="now">${esc(a.t)}</p><small>${esc(a.why || a.g)}</small></div>`).join('');
  const notes = (rep.notes || []).map(noteById).filter(n => n && n.k !== 'fixes').map(x => `<div class="nt">${noteBox(x)}</div>`).join('');
  const facts = (rep.facts || []).map(f => `<li>${esc(f)}</li>`).join('');
  const fix = fixable(rep), n = rep.total || 0;
  const words = rep.words.map(w => { const h = heardIn(rep, w.en), b = x => `<button class="mkw" data-act="mark" data-en="${esc(w.en)}" data-ru="${esc(w.ru)}">${esc(x)}</button>`; return `<li class="wl"><p class="wl-x" lang="en">${h ? `${esc(h.a)}${b(h.w)}${esc(h.b)}` : b(w.en)}</p></li>`; }).join('');
  const pics = (rep.pics || []).map(p => `<figure><img src="${p.img}" alt="${esc(p.q || 'Мой рисунок')}">${p.q ? `<figcaption>${esc(p.q)}</figcaption>` : ''}</figure>`).join('');
  let top;
  if (found) {
    // after the trial: the level first, then what already works and the first lesson
    const first = route(rep.level === 'A0' ? 'A1' : rep.level)[0], all = LEVELS.slice(1).map(x => x.id), focus = (rep.focus || []).map((f, i) => i ? lowFirst(f) : f).join(', ');
    top = `<section class="rd-s rd-top lvl"><p class="rd-k">Твой уровень</p><p class="big">${esc(rep.level)}</p><ol class="scale" aria-hidden="true">${all.map(x => `<li${x === rep.level ? ' class="on"' : ''}>${x}</li>`).join('')}</ol></section>
      ${rep.strengths ? part('', 'Что уже получается', `<p class="say" style="${lw(rep.strengths)}">${twoTone(rep.strengths)}</p>`) : ''}
      <section class="rd-s hwc"><p class="rd-k">Первый урок курса</p><h2 style="${lw(first.t)}">${esc(first.t)}</h2><p class="rd-q">${txt(`${first.g}.${focus ? ` Начнём с того, что сейчас труднее всего: ${lowFirst(focus)}.` : ''}`)}</p>${!fresh ? '' : inside() ? goPill('start', '', 'Начать урок') : goPill('enter', 'new', 'Сохранить и\u00a0продолжить')}</section>`;
  } else {
    top = `<section class="rd-s rd-top" data-pen><p class="rd-k">${rep.trial ? 'Пробный урок' : 'Итоги урока'}, ${minText(rep.min)}</p><h1 style="${lw(rep.title)}">${esc(rep.trial ? 'Уровень пока не определён' : rep.title)}</h1>${rep.trial ? `<p class="rd-q">${txt('Урок закончился раньше теста. Пройди пробный урок ещё раз, когда будет 10 свободных минут.')}</p>` : n ? `<p class="score"><b class="mrk" data-m="ring">${rep.right || 0} из ${n}</b><span>${nWord(n, 'задания', 'заданий', 'заданий')} верно</span></p>` : ''}</section>
      ${!rep.trial && rep.summary ? part('', 'Главное', `<p class="say" data-tr style="${lw(rep.summary)}">${cited(rep, twoTone(rep.summary))}</p>`) : ''}`;
  }
  const more = accHTML([['Конспект', notes], [count('Все ошибки', rep.mistakes.length), fix.length ? mistakes : ''], [count('Ошибки', rep.mistakes.length), fix.length ? '' : mistakes], [`${name} ${t.f ? 'добавила' : 'добавил'} в твой курс`, added], [`Что ${name} ${t.f ? 'запомнила' : 'запомнил'} о тебе`, facts && `<ul class="ls">${facts}</ul>`],
    ['Вернёмся позже', rep.parked.length ? `<ul class="ls">${rep.parked.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="gnote in">Преподаватель повторит это в начале следующего урока.</p>` : ''], ['Запись разговора', talk]]);
  const work = !rep.trial && (rep.homework || rep.hwk || rep.min >= 5);
  if (work && fresh && !rep.hwk) rep._make = true;
  const body = (fix.length ? part('mst', '<span>Работа над ошибками</span><span class="sl-n"></span>', siltHTML()) : '')
    + (words ? part('', 'Новые слова', `<ul class="wls" data-tr>${words}</ul><button class="wall gb" type="button" data-act="wall"></button>`) : '')
    + (pics ? part('', 'Рисунки урока', `<div class="pics">${pics}</div>`) : '')
    + (work ? workCard(rep) : '') + (rep.log.length ? pulseHTML(rep, t) : '') + (/class="ac/.test(more) ? part('rd-acc', 'Материалы урока', more) : '');
  // the page ends with the next step
  const s = work && workReady(rep), next = found ? !fresh ? '' : inside() ? goPill('start', '', 'Начать первый урок') : goPill('enter', 'new', 'Сохранить и\u00a0продолжить') : work && !(s && s.done === s.parts) ? goPill('work', rep.at, 'Домашнее задание') : '';
  app.innerHTML = `<div class="screen rdr" style="${tv(t)}"><canvas class="hs-l" aria-hidden="true"></canvas><main class="rd"><header class="rd-h"><div class="rd-t">${LOGO}<p class="rd-n"><b>${found ? `Уровень ${esc(rep.level)}` : esc(rep.title)}</b><small>${rep.trial ? 'Пробный урок' : 'Итоги урока'}, ${minText(rep.min)}</small></p></div><div class="c-acts">${themeBtn()}<button class="ib" data-act="home" aria-label="Закрыть">${IC.x}</button></div>${progHTML('rd-p', 'Прочитано')}</header><div class="rd-b" tabindex="-1"><article class="rd-a">${top}${body}<footer class="rd-f">${next}<button class="link" data-act="home">На главную</button></footer></article></div></main><div class="veil fix" id="veil" hidden></div></div>`;
  tidy(app);
  openReader(rep, t);
  wallPut();
  document.addEventListener('dict', wallPut, { signal: Reader.off.signal });
  $('.rdr').addEventListener('submit', e => { e.preventDefault(); const p = e.target.closest('.pls'); if (p) pulseSend(p); });
  const to = at && $('#' + at);
  if (to) { for (const s of document.querySelectorAll('.rd-s')) s.classList.add('seen'); to.scrollIntoView({ block: 'center' }); } else $('.rd-b').focus({ preventScroll: true });
  if (fresh && (rep.level || rep.min >= 5)) cheers(t);
  // light goes out from the number the lesson ended with
  const num = $('.rd-top :is(.score b,.big)'), flow = Reader.flow;
  if (num && !to) setTimeout(() => { if (Reader && Reader.flow === flow) { const b = num.getBoundingClientRect(); flow.wave(b.left + b.width / 2, b.top + b.height / 2); } }, 900);
  if (fresh && work) makeWork(rep);
  prepPack(nextLesson());
}
// all new words go to the dictionary with one button
const freeWords = () => Reader && Reader.rep ? Reader.rep.words.filter(w => !inDict(w.en)) : [];
function wallPut() {
  const b = $('.wall'), n = freeWords().length, all = Reader && Reader.rep ? Reader.rep.words.length : 0;
  if (!b) return;
  b.disabled = !n;
  b.innerHTML = n ? `${IC.plus}<span>${all === 1 ? 'Добавить в словарь' : n === all ? 'Добавить все в словарь' : `Добавить ещё ${n} в словарь`}</span>` : `${IC.check}<span>${all === 1 ? 'Слово в словаре' : 'Все слова в словаре'}</span>`;
}
Object.assign(ACT, {
  'sl-next'() { if (Reader && Reader.silt) Reader.silt.next(); },
  'sl-back'() { if (Reader && Reader.silt) Reader.silt.back(); },
  mark(b) { const same = pop && pop.from === b; if (same && !pop.soft) return closePop(); if (same) pop.soft = false; else openMarked(b); },
  wall(b) { for (const w of freeWords()) addWord(w.en, w.ru, ''); syncWadd(); move($('svg', b), [{ transform: 'scale(.4)' }, { transform: 'none' }], { duration: 520, easing: SPRING }); if (Reader.flow) { const q = b.getBoundingClientRect(); Reader.flow.wave(q.left + q.width / 2, q.top); } },
  cite(b, v) { const rep = Reader && Reader.rep; if (!rep) return; loadStudy().then(() => openDeck(citesOf(rep, v), 0, { from: b, label: v })).catch(() => {}); },
  pulse(b, v) { pulse(b, v); }
});

// the lesson is over: confetti from both lower corners in the colours of the teacher, with the sign of the school among
// the pieces (canvas-confetti, ISC, as in "Confetti" of Magic UI). The file is loaded only here.
let confLib = null;
const loadConfetti = () => confLib || (confLib = loadScript('confetti.js').then(() => window.confetti, e => { confLib = null; throw e; }));
async function cheers(t) {
  if (calmMotion()) return;
  let lib = null;
  try { lib = await loadConfetti(); } catch { return; }
  if (S.screen !== 'report') return;
  const c = document.createElement('canvas');
  c.className = 'conf';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);
  const fire = lib.create(c, { resize: true, useWorker: false, disableForReducedMotion: true }), wide = window.innerWidth >= 760, dark = Theme.now === 'dark';
  let sign = null;
  try { sign = lib.shapeFromPath({ path: MARK }); } catch {}
  const o = { colors: [...t.o, dark ? '#ffffff' : '#0b0b0d'], ticks: 260, gravity: 0.92, decay: 0.925, spread: 58, startVelocity: wide ? 78 : 58, scalar: wide ? 1.08 : 0.92 };
  const both = (n, x = {}) => { fire({ ...o, ...x, particleCount: n, angle: 62, origin: { x: -0.02, y: 0.98 } }); return fire({ ...o, ...x, particleCount: n, angle: 118, origin: { x: 1.02, y: 0.98 } }); };
  both(wide ? 56 : 34);
  if (sign) both(wide ? 9 : 6, { shapes: [sign], scalar: wide ? 2.6 : 2.1, ticks: 300 });
  for (let i = 1; i < 6; i++) { await new Promise(r => setTimeout(r, 170)); if (S.screen !== 'report') break; both(wide ? 13 : 8, { startVelocity: o.startVelocity * (1 - i * 0.05) }); }
  await both(4);
  c.remove();
}
