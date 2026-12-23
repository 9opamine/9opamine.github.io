'use strict';
// The menu of a computer: a channel of liquid at the left edge with a place for every page. A drop lies on the page that is open.
// It runs to the place under the hand, and the parts of that page flow out of it one after another; pressed, it goes along the
// channel with the hand. After "Soft Dock", "Liquid Cluster" and "Flow Hint" of SmoothUI (MIT, see LICENSES.md), but the liquid
// is not a blurred picture here: its outline is worked out exactly, so it is sharp on every screen and the same in every browser.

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
  // cur: the page that is open, on: the place whose parts are shown, -1 when none
  el: null, cur: 0, on: -1,
  html() {
    return `<nav class="dock" id="dk" aria-label="Разделы"><button class="dk-z" type="button" data-act="cab" data-v="today" aria-label="${BRAND}, сегодня"><svg viewBox="32 28 128.5 114" aria-hidden="true"><path d="${MARK}"/></svg></button>
      <div class="dk-n" id="dk-n"><svg class="dk-r" aria-hidden="true"><path/></svg>${SECT.map(([id, x, ic]) => `<button class="dk-i" type="button" data-act="cab" data-v="${id}" aria-label="${x}">${ic}</button>`).join('')}<svg class="dk-g" aria-hidden="true"><path/></svg><div class="dk-l" aria-hidden="true">${SECT.map(x => `<i>${x[2]}</i>`).join('')}</div><div class="dk-o" id="dk-o"></div></div>
      ${themeBtn('dk-t')}</nav>`;
  },
  put() {
    const n = this.box = $('#dk-n');
    this.el = $('#dk');
    this.items = [...n.querySelectorAll('.dk-i')];
    this.marks = [...n.querySelector('.dk-l').children];
    this.chain = $('#dk-o');
    this.y = new Sprung(0, 430, 33);
    this.off = this.items.map(() => new Sprung(0, 380, 34));
    this.drops = [];
    this.lens = new Sprung(0, 420, 34);
    this.on = -1; this.drag = null; this.eat = false; this.id = 0; this.shut = true;
    this.fit(true);
    // the hand of a mouse
    n.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse' || this.drag) return;
      const i = this.items.indexOf(e.target.closest('.dk-i'));
      if (i >= 0) this.near(i); else clearTimeout(this.tm);
      this.over = e.target.closest('.dk-o button');
      this.aim();
    });
    n.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !this.drag) { this.over = null; this.away(240); } });
    // the drop is taken and drawn along the channel
    n.addEventListener('pointerdown', e => { this.finger = e.pointerType !== 'mouse'; const b = e.target.closest('.dk-i'); if (!b || e.button) return; this.eat = false; this.drag = { id: e.pointerId, y: e.clientY, on: false }; try { b.setPointerCapture(e.pointerId); } catch {} });
    n.addEventListener('pointermove', e => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      if (!d.on && Math.abs(e.clientY - d.y) < 6) return;
      d.on = true;
      const y = e.clientY - n.getBoundingClientRect().top, i = this.nearest(y);
      if (i !== this.on) this.show(i);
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
      const r = n.getBoundingClientRect(), i = this.on;
      if (e.type === 'pointerup' && e.clientX < r.right + 60 && i >= 0) { this.y.to = this.at[i]; this.wake(); LAND.cab(this.items[i], SECT[i][0]); } else this.hide();
      if (this.finger) this.held = true; else if (!n.matches(':hover')) this.away(500);
    };
    n.addEventListener('pointerup', drop);
    n.addEventListener('pointercancel', drop);
    n.addEventListener('click', e => { if (this.eat && e.target.closest('.dk-i')) { e.stopPropagation(); e.preventDefault(); return; } const i = this.items.indexOf(e.target.closest('.dk-i')); if (i >= 0 && this.finger) { this.show(i); this.held = true; } }, true);
    // the keyboard: a place that has the focus shows its parts, they come next
    n.addEventListener('focusin', e => { const i = this.items.indexOf(e.target); if (i >= 0 && e.target.matches(':focus-visible')) { if (e.target.nextElementSibling !== this.chain) e.target.after(this.chain); this.show(i); } });
    n.addEventListener('focusout', e => { if (this.on >= 0 && !n.contains(e.relatedTarget) && !n.matches(':hover') && !this.finger) this.hide(); });
    n.addEventListener('keydown', e => { if (e.key === 'Escape' && this.on >= 0) { e.stopPropagation(); const b = this.items[this.on]; if (this.chain.contains(document.activeElement)) b.focus(); this.hide(); } });
    document.addEventListener('pointerdown', this.out = e => { if (this.held && this.box && !this.box.contains(e.target)) { this.held = false; this.hide(); } });
    this.ro = new ResizeObserver(() => this.fit());
    this.ro.observe(n);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (this.el && this.el.isConnected && this.on >= 0) this.show(this.on, true); });
  },
  close() { if (!this.el) return; clearTimeout(this.tm); cancelAnimationFrame(this.id); this.ro.disconnect(); document.removeEventListener('pointerdown', this.out); this.el = this.box = null; this.on = -1; this.id = 0; this.held = false; },
  // the sizes follow the window: a place is 62 units high
  fit(now) {
    const h = this.items[0].offsetHeight;
    if (!h || (h === this.h && !now)) return;
    this.h = h;
    this.u = h / 62;
    this.x = this.box.offsetWidth / 2 + (parseFloat(getComputedStyle(this.box).paddingLeft) || 0) / 2;
    this.at = this.items.map(b => b.offsetTop + h / 2);
    this.y.jump(this.at[this.on >= 0 ? this.on : this.cur]);
    if (this.on >= 0) this.show(this.on, true); else this.draw();
  },
  nearest(y) { return this.at.reduce((a, v, i) => Math.abs(v - y) < Math.abs(this.at[a] - y) ? i : a, 0); },
  // the page has changed, or a part of it
  sync(s, now) {
    if (!this.el) return;
    this.cur = Math.max(0, SECT.findIndex(x => x[0] === s));
    this.items.forEach((b, i) => { if (i === this.cur) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (this.on >= 0) return this.show(this.on, false, true);
    if (now) { this.y.jump(this.at[this.cur]); this.draw(); } else { this.y.to = this.at[this.cur]; this.wake(); }
  },
  near(i) { clearTimeout(this.tm); if (this.on === i) return; if (this.on < 0) this.tm = setTimeout(() => this.show(i), 50); else this.show(i); },
  away(ms) { clearTimeout(this.tm); this.tm = setTimeout(() => this.hide(), ms); },
  // The parts of a page flow out of the drop. If others are out already, the liquid only takes another shape
  show(i, now, same) {
    clearTimeout(this.tm);
    const [id, name] = SECT[i], p = pageOf(id), subs = p.subs ? p.subs() : [], cur = i === this.cur ? p.at : null, c = this.chain, u = this.u, was = this.on, first = !this.drops.length;
    const key = id + subs.map(x => x[0]).join();
    if (!(same && c._k === key)) {
      if (!first && !now && c.firstChild) { const g = c.cloneNode(true); g.removeAttribute('id'); g.inert = true; g.classList.add('go'); c.after(g); setTimeout(() => g.remove(), 170); }
      c._k = key;
      c.innerHTML = `<button type="button" tabindex="-1" data-act="cab" data-v="${id}"><b>${name}</b></button>${subs.map(([v, x]) => `<button type="button" data-act="cab" data-v="${id}" data-sub="${v}"><span>${x}</span></button>`).join('')}<i class="dk-w" aria-hidden="true"><b>${name}</b>${subs.map(x => `<span>${x[1]}</span>`).join('')}</i>`;
      this.said = [...c.querySelectorAll('button')];
      this.twin = [...c.querySelector('.dk-w').children];
    }
    this.on = i;
    c.inert = false;
    // where every drop comes to rest
    const h = 21 * u, gap = 3 * u;
    let x = 28 * u + gap;
    const to = this.said.map((b, n) => { const w = Math.max(2 * h, Math.ceil(b.firstElementChild.offsetWidth) + 34 * u), o = { l: x + h, r: x + w - h, h }; const a = x - (n ? gap / 2 : gap + 6 * u); b.style.left = a + 'px'; b.style.width = w + (n ? gap : gap * 1.5 + 6 * u) + 'px'; b._x = x + w / 2; b.firstElementChild.style.left = b._x - a + 'px'; x += w + gap; return o; });
    this.wide = x + 6 * u;
    const last = this.drops.length ? this.drops[this.drops.length - 1] : null, t = performance.now();
    this.home = to;
    to.forEach((o, n) => {
      let d = this.drops[n];
      if (!d) { d = this.drops[n] = { l: new Sprung(last ? last.l.x : 0, 330, 29), r: new Sprung(last ? last.r.x : 0, 330, 29), h: new Sprung(last ? last.h.x : 9 * u, 330, 30), from: t + (first ? n * 24 : n * 12) }; }
      d.gone = false;
      d.l.to = o.l; d.r.to = o.r; d.h.to = o.h;
      if (now) { d.l.jump(o.l); d.r.jump(o.r); d.h.jump(o.h); d.from = 0; }
    });
    // what is not needed any more goes into the last one
    this.drops.slice(to.length).forEach(d => { const o = to[to.length - 1]; d.gone = true; d.l.to = d.r.to = o.r; d.h.to = 12 * u; });
    const k = subs.findIndex(x => String(x[0]) === String(cur)) + 1;
    c.classList.toggle('mark', k > 0);
    this.said.forEach((b, n) => { if (n === k && k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (k) { if (same && was === i && this.lens.set) this.lens.to = k; else this.lens.jump(k); this.lens.set = true; } else this.lens.set = false;
    if (!same || first) { this.over = null; this.born = now ? 0 : t + (first ? 60 : 50); }
    if (!this.drag || !this.drag.on) this.y.to = this.at[i];
    if (now) this.y.jump(this.at[i]);
    if (first && !now && was < 0 && Math.abs(this.y.x - this.at[i]) > this.h * 0.6) for (const d of this.drops) d.from += 70;
    this.items.forEach((b, n) => { this.off[n].to = Math.sign(n - i) * 4 * u; });
    this.aim();
    if (now) this.draw(); else this.wake();
  },
  // the drop under the hand is a little larger
  aim() { if (this.on < 0) return; const u = this.u; this.said.forEach((b, n) => { const d = this.drops[n]; if (d) { d.h.to = (b === this.over ? 23.5 : 21) * u; } }); this.wake(); },
  hide() {
    clearTimeout(this.tm);
    if (this.on < 0) return;
    this.on = -1;
    this.chain.inert = true;
    this.chain._k = '';
    this.chain.classList.remove('mark');
    this.lens.set = false;
    this.dead = performance.now();
    const n = this.drops.length;
    this.drops.forEach((d, i) => { d.gone = true; d.from = performance.now() + (n - 1 - i) * 14; d.l.to = d.r.to = 0; d.h.to = 9 * this.u; for (const s of [d.l, d.r, d.h]) { s.k = 420; s.c = 37; } });
    this.off.forEach(o => { o.to = 0; });
    if (!this.drag) this.y.to = this.at[this.cur];
    this.wake();
  },
  wake() {
    if (calmMotion()) { this.y.jump(this.y.to); this.lens.jump(this.lens.to); this.off.forEach(o => o.jump(o.to)); this.drops = this.drops.filter(d => !d.gone); for (const d of this.drops) for (const s of [d.l, d.r, d.h]) s.jump(s.to); if (this.on < 0) this.chain.replaceChildren(); return this.draw(); }
    if (this.id) return;
    let last = 0;
    const tick = t => {
      if (!this.el || !this.el.isConnected) { this.id = 0; return; }
      const dt = Math.min(0.034, last ? (t - last) / 1000 : 0.016) / 4;
      last = t;
      let go = false;
      for (let i = 0; i < 4; i++) {
        go = this.y.step(dt) || go;
        go = this.lens.step(dt) || go || (this.on >= 0 && t < this.born + 140);
        for (const o of this.off) go = o.step(dt) || go;
        for (const d of this.drops) { if (d.from > t) { go = true; continue; } for (const s of [d.l, d.r, d.h]) go = s.step(dt) || go; }
      }
      this.drops = this.drops.filter(d => !(d.gone && Math.abs(d.l.x - d.l.to) < 1.5 && Math.abs(d.r.x - d.r.to) < 1.5));
      if (this.on < 0 && !this.drops.length && this.chain.firstChild) this.chain.replaceChildren();
      this.draw();
      this.id = go ? requestAnimationFrame(tick) : 0;
    };
    this.id = requestAnimationFrame(tick);
  },
  draw() {
    const u = this.u, y = this.y.x, X = this.x, n = this.box, at = this.at.map((v, i) => v + this.off[i].x);
    // the channel swells round every place and round the drop
    n.querySelector('.dk-r path').setAttribute('d', liquidPath(liquid([{ l: at[0], r: at[at.length - 1], h: 12 * u }, ...at.map(v => ({ l: v, r: v, h: 20 * u })), { l: y, r: y, h: 32 * u }], 13 * u, 1.4 * u), true));
    n.querySelector('.dk-r').style.transform = `translate3d(${X}px,0,0)`;
    this.items.forEach((b, i) => { const t = `translate3d(0,${this.off[i].x.toFixed(2)}px,0)`; b.firstElementChild.style.transform = t; this.marks[i].firstElementChild.style.transform = t; });
    // the drop with what has flowed out of it; in a quick run it is drawn out along its way
    const s = Math.min(0.14, Math.abs(this.y.v) / 5200), g = n.querySelector('.dk-g'), list = [{ l: 0, r: 0, h: 28 * u }, ...this.drops.map(d => ({ l: Math.min(d.l.x, d.r.x), r: Math.max(d.l.x, d.r.x), h: d.h.x }))];
    g.firstElementChild.setAttribute('d', liquidPath(liquid(list, 19 * u, 1.3 * u)));
    g.style.transform = `translate3d(${X}px,${y.toFixed(2)}px,0) scale(${(1 - s * 0.5).toFixed(4)},${(1 + s).toFixed(4)})`;
    n.querySelector('.dk-l').style.clipPath = `circle(${(27.5 * u).toFixed(1)}px at ${X}px ${y.toFixed(2)}px)`;
    // the words ride on their drops
    const c = this.chain;
    c.style.transform = `translate3d(${X}px,${y.toFixed(2)}px,0)`;
    if (!this.said || !this.chain.firstChild) return;
    const mid = this.said.map((b, i) => { const d = this.drops[i]; return d ? (d.l.x + d.r.x) / 2 : 0; }), now = performance.now(), old = calmMotion() || !this.born ? 1 : Math.max(0, Math.min(1, (now - this.born) / 130));
    this.said.forEach((b, i) => {
      const x = b.firstElementChild, far = Math.min(1, Math.abs(mid[i] - b._x) / (34 * u)), o = this.on < 0 ? Math.max(0, 1 - (now - this.dead) / 90) * (b._o || 0) : (1 - far) * (1 - far) * (1 + 2 * far) * old;
      if (this.on >= 0) b._o = o;
      x.style.opacity = this.twin[i].style.opacity = o.toFixed(3);
      x.style.transform = `translate3d(calc(-50% + ${(mid[i] - b._x).toFixed(2)}px),-50%,0)`;
      this.twin[i].style.transform = `translate3d(calc(-50% + ${mid[i].toFixed(2)}px),-50%,0)`;
    });
    if (this.on < 0) return;
    // the light place under the part that is open: it goes from drop to drop
    if (!this.lens.set) return;
    const v = Math.max(1, Math.min(this.said.length - 1, this.lens.x)), a = this.drops[Math.floor(v)], b = this.drops[Math.ceil(v)], q = v - Math.floor(v);
    if (!a || !b) return;
    const mix = (p, r) => p + (r - p) * q, l = mix(a.l.x - a.h.x, b.l.x - b.h.x) + 4 * u, r = mix(a.r.x + a.h.x, b.r.x + b.h.x) - 4 * u, seen = mix(this.said[Math.floor(v)]._o || 0, this.said[Math.ceil(v)]._o || 0), h = Math.max(0, mix(a.h.x, b.h.x) - 4 * u) * seen, z = (r - l) / 2 * (1 - (0.7 + 0.3 * seen)), k = c.querySelector('.dk-w'), H = this.h / 2;
    k.style.width = this.wide + 'px';
    k.style.clipPath = `inset(${(H - h).toFixed(2)}px ${(this.wide - r + z).toFixed(2)}px ${(H - h).toFixed(2)}px ${(l + z).toFixed(2)}px round ${h.toFixed(2)}px)`;
  }
};
