'use strict';
// The menu of a computer: a channel of liquid at the left edge with a place for every page. A drop lies on the page that is open.
// It runs to the place under the mouse, and the name of that page flows out of it; pressed, it goes along the channel with the
// hand. After "Soft Dock" and "Flow Hint" of SmoothUI (MIT, see LICENSES.md), but the liquid is not a blurred picture here: its
// outline is worked out exactly, so it is sharp on every screen and the same in every browser.

// ---------- the outline of a liquid ----------
// list: drops on one line, { l, r, h }: where the round ends have their middles and half the height. Drops that are near hold
// together with a neck, k says how strongly. Gives the upper edges of the bodies, point by point along the edge
function liquid(list, k, step) {
  let gx = 0, gy = 0;
  const f = (x, y) => {
    let a = 1e9, ax = 0, ay = 0;
    for (const d of list) {
      const dx = x < d.l ? x - d.l : x > d.r ? x - d.r : 0, n = Math.hypot(dx, y) || 1e-6, b = n - d.h, bx = dx / n, by = y / n, h = Math.max(k - Math.abs(a - b), 0) / k, m = h / 2;
      if (a < b) { ax = ax * (1 - m) + bx * m; ay = ay * (1 - m) + by * m; a -= h * h * k / 4; } else { ax = bx * (1 - m) + ax * m; ay = by * (1 - m) + ay * m; a = b - h * h * k / 4; }
    }
    gx = ax; gy = ay;
    return a;
  };
  const end = Math.max(...list.map(d => d.r + d.h)) + k, out = [];
  let x = Math.min(...list.map(d => d.l - d.h)) - k;
  while (x < end && out.length < 12) {
    // the next body begins where the line meets it
    while (x < end && f(x, 0) > 0) x += 1.5;
    if (x >= end) break;
    let a = x - 1.5, b = x;
    for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (f(m, 0) > 0) a = m; else b = m; }
    const p = [[b, 0]];
    let px = b, py = 0.02;
    for (let i = 0; i < 1400; i++) {
      f(px, py);
      const n = Math.hypot(gx, gy) || 1;
      px += gy / n * step; py -= gx / n * step;
      for (let j = 0; j < 2; j++) { const v = f(px, py), n2 = gx * gx + gy * gy || 1; px -= v * gx / n2; py -= v * gy / n2; }
      if (py <= 0) break;
      p.push([px, py]);
    }
    // and ends where its edge comes back to the line
    let c = px - 2, d = px + 2;
    for (let i = 0; i < 14; i++) { const m = (c + d) / 2; if (f(m, 0) < 0) c = m; else d = m; }
    p.push([c, 0]);
    out.push(p);
    x = d + 0.6;
  }
  return out;
}
// the outline as a path; up: the line stands upright
const liquidPath = (bodies, up) => bodies.map(p => { const o = (x, y) => up ? `${y.toFixed(2)} ${x.toFixed(2)}` : `${x.toFixed(2)} ${y.toFixed(2)}`; return 'M' + p.map(([x, y]) => o(x, -y)).join('L') + 'L' + p.slice(1, -1).reverse().map(([x, y]) => o(x, y)).join('L') + 'Z'; }).join('');

// a value on a spring
class Sprung {
  constructor(x, k = 420, c = 31) { this.x = this.to = x; this.v = 0; this.k = k; this.c = c; }
  step(dt) { const a = (this.to - this.x) * this.k - this.v * this.c; this.v += a * dt; this.x += this.v * dt; if (Math.abs(this.to - this.x) < 0.02 && Math.abs(this.v) < 0.6) { this.x = this.to; this.v = 0; return false; } return true; }
  jump(x) { this.x = this.to = x; this.v = 0; }
}

const Dock = {
  // cur: the page that is open, on: the place whose name is shown, -1 when none
  el: null, cur: 0, on: -1,
  // the place of the profile shows the picture of the student
  icon: x => x[0] === 'me' ? Ava.html() : x[2],
  face() { const i = SECT.findIndex(x => x[0] === 'me'); if (this.el) for (const e of [this.items[i], this.marks[i]]) { const t = e.firstElementChild.style.transform; e.innerHTML = Ava.html(); e.firstElementChild.style.transform = t; } },
  html() {
    return `<nav class="dock" id="dk" aria-label="Разделы"><button class="dk-z" type="button" data-act="cab" data-v="today" aria-label="${BRAND}, сегодня"><svg viewBox="32 28 128.5 114" aria-hidden="true"><path d="${MARK}"/></svg></button>
      <div class="dk-n" id="dk-n"><svg class="dk-r" aria-hidden="true"><path/></svg>${SECT.map(x => `<button class="dk-i" type="button" data-act="cab" data-v="${x[0]}" aria-label="${x[1]}">${this.icon(x)}</button>`).join('')}<svg class="dk-g" aria-hidden="true"><path/></svg><div class="dk-l" aria-hidden="true">${SECT.map(x => `<i>${this.icon(x)}</i>`).join('')}</div><div class="dk-o" id="dk-o" aria-hidden="true">${SECT.map(x => `<b>${x[1]}</b>`).join('')}</div></div>
      ${themeBtn('dk-t')}</nav>`;
  },
  put() {
    const n = this.box = $('#dk-n');
    this.el = $('#dk');
    this.items = [...n.querySelectorAll('.dk-i')];
    this.marks = [...n.querySelector('.dk-l').children];
    this.names = [...$('#dk-o').children].map(b => ({ b, o: new Sprung(0, 420, 38) }));
    this.y = new Sprung(0, 430, 33);
    // how far the name has flowed out, and the half height of what has
    this.r = new Sprung(0, 330, 29);
    this.t = new Sprung(9, 330, 30);
    this.off = this.items.map(() => new Sprung(0, 380, 34));
    this.on = -1; this.drag = null; this.eat = false; this.id = 0;
    this.fit(true);
    // the hand of a mouse
    n.addEventListener('pointerover', e => { if (e.pointerType === 'mouse' && !this.drag) { const i = this.items.indexOf(e.target.closest('.dk-i')); if (i >= 0) this.near(i); } });
    n.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !this.drag) this.away(120); });
    // the drop is taken and drawn along the channel
    n.addEventListener('pointerdown', e => { const b = e.target.closest('.dk-i'); if (!b || e.button) return; this.eat = false; this.drag = { id: e.pointerId, y: e.clientY, on: false, to: this.items.indexOf(b), pen: e.pointerType === 'mouse' }; try { b.setPointerCapture(e.pointerId); } catch {} });
    n.addEventListener('pointermove', e => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId || (!d.on && Math.abs(e.clientY - d.y) < 6)) return;
      const y = e.clientY - n.getBoundingClientRect().top;
      d.on = true;
      d.to = this.nearest(y);
      if (d.pen && d.to !== this.on) this.show(d.to);
      this.y.to = Math.max(this.at[0], Math.min(this.at[this.at.length - 1], y));
      this.wake();
    });
    const drop = e => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      if (!d.on) return;
      this.eat = true;
      setTimeout(() => { this.eat = false; }, 60);
      if (e.type === 'pointerup' && e.clientX < n.getBoundingClientRect().right + 60) { this.y.to = this.at[d.to]; this.wake(); LAND.cab(this.items[d.to], SECT[d.to][0]); } else this.hide();
      if (!n.matches(':hover')) this.away(300);
    };
    n.addEventListener('pointerup', drop);
    n.addEventListener('pointercancel', drop);
    n.addEventListener('click', e => { if (this.eat && e.target.closest('.dk-i')) { e.stopPropagation(); e.preventDefault(); } }, true);
    // the keyboard: a place that has the focus shows its name
    n.addEventListener('focusin', e => { const i = this.items.indexOf(e.target); if (i >= 0 && e.target.matches(':focus-visible')) this.show(i); });
    n.addEventListener('focusout', e => { if (!n.contains(e.relatedTarget) && !n.matches(':hover')) this.hide(); });
    this.ro = new ResizeObserver(() => this.fit());
    this.ro.observe(n);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (this.el && this.el.isConnected && this.on >= 0) this.show(this.on); });
  },
  close() { if (!this.el) return; clearTimeout(this.tm); cancelAnimationFrame(this.id); this.ro.disconnect(); this.el = this.box = null; this.on = -1; this.id = 0; },
  // the sizes follow the window: a place is 62 units high
  fit(now) {
    const h = this.items[0].offsetHeight;
    if (!h || (h === this.h && !now)) return;
    this.h = h;
    this.u = h / 62;
    this.x = this.box.offsetWidth / 2 + (parseFloat(getComputedStyle(this.box).paddingLeft) || 0) / 2;
    this.at = this.items.map(b => b.offsetTop + h / 2);
    this.y.jump(this.at[this.on >= 0 ? this.on : this.cur]);
    this.draw();
  },
  nearest(y) { return this.at.reduce((a, v, i) => Math.abs(v - y) < Math.abs(this.at[a] - y) ? i : a, 0); },
  // the page has changed
  sync(s, now) {
    if (!this.el) return;
    this.cur = Math.max(0, SECT.findIndex(x => x[0] === s));
    this.items.forEach((b, i) => { if (i === this.cur) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (this.on >= 0) return;
    this.y.to = this.at[this.cur];
    if (now) { this.y.jump(this.y.to); this.draw(); } else this.wake();
  },
  near(i) { clearTimeout(this.tm); if (this.on < 0) this.tm = setTimeout(() => this.show(i), 40); else if (this.on !== i) this.show(i); },
  away(ms) { clearTimeout(this.tm); this.tm = setTimeout(() => this.hide(), ms); },
  // the name of a page flows out of the drop; from one place to the next the liquid only takes another length
  show(i) {
    clearTimeout(this.tm);
    const u = this.u;
    this.on = i;
    this.r.to = this.names[i].b.offsetWidth + 29 * u;
    this.t.to = 21 * u;
    this.names.forEach((n, k) => { n.o.to = k === i ? 1 : 0; });
    if (!this.drag || !this.drag.on) this.y.to = this.at[i];
    this.off.forEach((o, n) => { o.to = Math.sign(n - i) * 4 * u; });
    this.wake();
  },
  hide() {
    clearTimeout(this.tm);
    if (this.on < 0 && this.y.to === this.at[this.cur]) return;
    this.on = -1;
    this.r.to = 0;
    this.t.to = 9 * this.u;
    this.names.forEach(n => { n.o.to = 0; });
    this.off.forEach(o => { o.to = 0; });
    if (!this.drag) this.y.to = this.at[this.cur];
    this.wake();
  },
  wake() {
    const all = [this.y, this.r, this.t, ...this.off, ...this.names.map(n => n.o)];
    if (calmMotion()) { for (const s of all) s.jump(s.to); return this.draw(); }
    if (this.id) return;
    let last = 0;
    const tick = t => {
      if (!this.el || !this.el.isConnected) { this.id = 0; return; }
      const dt = Math.min(0.034, last ? (t - last) / 1000 : 0.016) / 4;
      let go = false;
      last = t;
      for (let i = 0; i < 4; i++) for (const s of all) go = s.step(dt) || go;
      this.draw();
      this.id = go ? requestAnimationFrame(tick) : 0;
    };
    this.id = requestAnimationFrame(tick);
  },
  draw() {
    const u = this.u, y = this.y.x, X = this.x, n = this.box, at = this.at.map((v, i) => v + this.off[i].x), out = Math.max(0, this.r.x);
    // the channel swells round every place and round the drop
    n.querySelector('.dk-r path').setAttribute('d', liquidPath(liquid([{ l: at[0], r: at[at.length - 1], h: 12 * u }, ...at.map(v => ({ l: v, r: v, h: 20 * u })), { l: y, r: y, h: 32 * u }], 13 * u, 1.4 * u), true));
    n.querySelector('.dk-r').style.transform = `translate3d(${X}px,0,0)`;
    this.items.forEach((b, i) => { const t = `translate3d(0,${this.off[i].x.toFixed(2)}px,0)`; b.firstElementChild.style.transform = t; this.marks[i].firstElementChild.style.transform = t; });
    // the drop with what has flowed out of it; in a quick run it is drawn out along its way
    const s = Math.min(0.14, Math.abs(this.y.v) / 5200), g = n.querySelector('.dk-g'), list = [{ l: 0, r: 0, h: 28 * u }];
    if (out > 2 * u) list.push({ l: Math.min(out, 34 * u), r: Math.max(out, 34 * u), h: Math.max(6 * u, this.t.x) });
    g.firstElementChild.setAttribute('d', liquidPath(liquid(list, 19 * u, 1.3 * u)));
    g.style.transform = `translate3d(${X}px,${y.toFixed(2)}px,0) scale(${(1 - s * 0.5).toFixed(4)},${(1 + s).toFixed(4)})`;
    n.querySelector('.dk-l').style.clipPath = `circle(${(27.5 * u).toFixed(1)}px at ${X}px ${y.toFixed(2)}px)`;
    // the name rides on it
    const o = n.querySelector('.dk-o');
    o.style.transform = `translate3d(${X + 36 * u}px,${y.toFixed(2)}px,0)`;
    o.style.clipPath = `inset(-40px ${(400 * u - Math.max(0, out - 22 * u)).toFixed(1)}px -40px 0)`;
    this.names.forEach(({ b, o }, i) => { b.style.opacity = Math.max(0, Math.min(1, o.x)).toFixed(3); b.style.transform = `translate3d(${((1 - o.x) * (i === this.on ? -10 : 6) * u).toFixed(2)}px,-50%,0)`; });
  }
};
