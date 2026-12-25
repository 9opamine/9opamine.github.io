'use strict';
// The screen of the laptop on the main page: five pages of a student and the way from one to the next. The light of a page flows over
// to its next place, the tiles of the old page leave, those of the new one follow it, and the drop of the menu runs along.
// All of it is painted on one canvas out of stills that are cut into their parts, and only while a page is changing: at rest nothing is
// drawn. The stills and the places of the parts come from the stand roomset.cjs, in the pixels of a page of 1360 × 850. What lies on the
// light has a still of its own on a clear ground (-o)

// no: the place in the menu; glow: which light of the four in room-glow; hero: where the light stands, and its corners; in: what lies on it,
// from the top down; ball: its middle and its radius; out: what stands round it, in the order in which it comes; bars: the tile that holds them and the columns
const ROOMS = {
  today: {
    no: 0, glow: 0, hero: [404.4, 11.3, 626.7, 548.7, 30], ball: [717.8, 217.5, 98.5],
    in: [[404.4, 17.9, 626.7, 49.1], [400.4, 63, 634.7, 309.3], [535.8, 364.3, 364, 53.7], [617.8, 420.4, 200, 30.3], [400.4, 467.3, 634.7, 96.8]],
    out: [[86.9, 11.3, 309.1, 270.1], [1039.6, 11.3, 309.1, 270.1], [86.9, 289.9, 309.1, 270.1], [1039.6, 289.9, 309.1, 270.1], [404.4, 568.5, 626.7, 270.1], [86.9, 568.5, 309.1, 270.1], [1039.6, 568.5, 309.1, 270.1]]
  },
  plan: {
    no: 1, glow: 1, hero: [774.6, 11.3, 574.1, 827.3, 30], ball: [1061.6, 309.9, 95.5],
    in: [[770.6, 31.9, 582.1, 556.3], [802.7, 580.2, 517.9, 89.7], [868.2, 677, 386.9, 31.6], [770.6, 732.7, 582.1, 110]],
    out: [[108, 32, 372, 46], [92.5, 83.3, 661.3, 30.3], [92.5, 113.6, 661.3, 30.3], [90.5, 148.6, 684.1, 349.6], [92.5, 502.8, 661.3, 30.3], [92.5, 533.1, 661.3, 30.3], [92.5, 563.5, 661.3, 30.3], [92.5, 593.8, 661.3, 30.3], [92.5, 624.2, 661.3, 30.3], [92.5, 654.5, 661.3, 30.3], [92.5, 684.9, 661.3, 30.3], [92.5, 715.2, 661.3, 30.3], [98.2, 745.5, 650, 30.3], [98.2, 775.9, 650, 30.3]]
  },
  stats: {
    no: 4, glow: 2, hero: [932.5, 87, 410.5, 721.4, 28.3],
    in: [[928.5, 96.3, 418.5, 540.1], [954.9, 628.4, 200, 82.1], [928.5, 734.5, 418.5, 77.9]],
    out: [[109.3, 30, 502.1, 42.1], [92.5, 87, 830.5, 396.5], [92.5, 493, 410.5, 315.4], [512.5, 493, 410.5, 315.4], [92.5, 817.9, 830.5, 32.1], [932.5, 817.9, 410.5, 32.1]],
    bars: [1, 379.6, [[154.3, 221.9], [260.8, 365.4], [367.3, 370.8], [473.8, 261.2], [580.3, 369.5], [686.8, 261.6], [793.3, 371.1]], 24.5]
  },
  words: {
    no: 3, glow: 3, hero: [86.9, 11.3, 1261.8, 234.2, 30],
    in: [[120.6, 7.3, 199.2, 242.2], [340.1, 68.7, 243.2, 108.1], [1055.9, 94.2, 263, 68.4]],
    out: [[98, 254, 530, 56], [1033, 260.4, 319.7, 55.2], [86.9, 343.7, 1261.8, 39.5], [86.9, 383.2, 309.1, 158.7], [404.4, 383.2, 309.1, 158.7], [722, 383.2, 309.1, 158.7], [1039.6, 383.2, 309.1, 158.7], [86.9, 574, 1261.8, 39.5], [86.9, 613.4, 309.1, 158.7], [404.4, 613.4, 309.1, 158.7], [722, 613.4, 309.1, 158.7], [1039.6, 613.4, 309.1, 158.7], [86.9, 804.2, 1261.8, 39.5], [86.9, 843.7, 1261.8, 6.3]]
  },
  tasks: {
    no: 2, hero: [334.3, 11.3, 1014.3, 827.3, 41.6],
    in: [[345.2, 22.2, 63.2, 63.2], [1274.6, 22.2, 63.2, 63.2], [793.9, 41.5, 95.2, 24.5], [359.2, 95, 964.6, 92.4], [478.6, 264, 725.8, 116], [478.6, 411.6, 725.8, 116], [478.6, 559.3, 725.8, 123.1], [674.9, 747.7, 333.1, 72.4]],
    out: [[101.8, 30.9, 206.4, 88.1], [96.3, 144.3, 217.2, 51], [96.3, 195.3, 217.2, 51], [96.3, 246.3, 217.2, 51], [96.3, 297.3, 217.2, 51], [96.3, 348.3, 217.2, 51], [96.3, 399.3, 217.2, 51], [96.3, 450.3, 217.2, 51], [96.3, 501.3, 217.2, 51], [96.3, 783.9, 217.2, 41.5]]
  }
};
class Rooms {
  constructor(c) {
    const el = this.el = c;
    // t: how long the change has been going on, below zero there is none
    Object.assign(this, { g: el.getContext('2d'), W: 1360, H: 850, k: 0, t: -1, id: 0, cur: 'today', from: null, still: {}, src: null, dock: { x: 43.4, at: [278.6, 337.2, 395.7, 454.3, 512.8, 571.4], u: 0.95 } });
    this.y = new Sprung(this.dock.at[0], 300, 27);
    // the light on its way from one page to the next is mixed here, it is soft
    this.mix = document.createElement('canvas'); this.mix.width = this.mix.height = 96;
    this.dress();
  }
  // the pictures and the colours of the day or of the night
  dress() {
    const th = Theme.now, dark = th === 'dark', get = u => { const i = new Image(); i.src = u; return i.decode().then(() => i); };
    // the signs of the menu as pictures of one colour
    const box = document.createElement('div'), mark = (x, c) => { box.innerHTML = x; const e = box.firstElementChild; e.setAttribute('width', 72); e.setAttribute('height', 72); return get('data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(e).replace(/currentColor/g, c))); };
    const col = dark ? { bg: '#000', tile: '#161618', way: '#262626', ink: '#fff', on: '#000' } : { bg: '#fff', tile: '#e6e7ec', way: '#e6e7ec', ink: '#0b0b0d', on: '#fff' };
    const signs = c => Promise.all(SECT.map(x => mark(x[2], c)));
    this.want = th;
    // The page that is open comes first and the others after it, one by one: the screen is not dark until all of them are here
    const first = this.cur, on = () => this.want === th && this.el.isConnected, pair = n => Promise.all([n, n + '-o'].map(k => get(`img/room-${n}-${th}${k === n ? '' : '-o'}.webp?v=${VERSION}`).then(p => [k, p])));
    Promise.all([pair(first), get(`img/room-glow-${th}.webp?v=${VERSION}`), signs(col.ink), signs(col.on)]).then(async ([pics, glow, quiet, loud]) => {
      if (!on()) return;
      quiet[quiet.length - 1] = loud[loud.length - 1] = this.face();
      const goal = this.cur;
      this.src = { pics: Object.fromEntries(pics), glow, quiet, loud };
      this.col = col; this.still = {}; this.cur = first;
      this.size(true);
      this.go(goal);
      for (const n of Object.keys(ROOMS)) if (n !== first) {
        const more = await pair(n);
        if (!on()) return;
        for (const [k, p] of more) { this.src.pics[k] = p; this.small(k); }
        if (this.next === n) this.go(n);
      }
    }).catch(() => {});
  }
  // the picture of the student at the end of the menu: the first letter on the colours of the first of our signs (.av in cab.css)
  face() {
    const c = document.createElement('canvas'), g = c.getContext('2d'), N = 96, [, a, b, m, d] = TINTS[0];
    c.width = c.height = N;
    const base = g.createLinearGradient(N * 0.25, 0, N * 0.75, N), blot = (x, y, r, col) => { const f = g.createRadialGradient(x * N, y * N, 0, x * N, y * N, r * N); f.addColorStop(0, col); f.addColorStop(1, col + '00'); g.fillStyle = f; g.fillRect(0, 0, N, N); };
    g.beginPath(); g.arc(N / 2, N / 2, N / 2, 0, 7); g.clip();
    base.addColorStop(0.18, b); base.addColorStop(0.78, m); g.fillStyle = base; g.fillRect(0, 0, N, N);
    blot(0.84, 0.84, 0.7, d); blot(0.26, 0.18, 0.55, a);
    g.fillStyle = '#fff'; g.font = `600 ${N * 0.45}px Studella, system-ui, sans-serif`; g.textAlign = 'center';
    const w = g.measureText('С'); g.fillText('С', N / 2, N / 2 + (w.actualBoundingBoxAscent - w.actualBoundingBoxDescent) / 2);
    return c;
  }
  // as many points as are seen: the stills are made small once and copied from then on
  size(anew) {
    if (!this.src) return;
    const w = this.el.getBoundingClientRect().width * Math.min(2, window.devicePixelRatio || 1) * 1.08, k = Math.max(0.5, Math.min(1, w / this.W));
    if (!anew && Math.abs(k / this.k - 1) < 0.12) return;
    this.k = k;
    this.el.width = Math.round(this.W * k); this.el.height = Math.round(this.H * k);
    for (const n of Object.keys(this.src.pics)) this.small(n);
    this.halt(); this.rest();
  }
  small(n) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = this.el.width; c.height = this.el.height;
    g.imageSmoothingQuality = 'high';
    g.drawImage(this.src.pics[n], 0, 0, c.width, c.height);
    this.still[n] = c;
  }
  // another page. While one is still on its way, what is seen now becomes the page that is left
  go(to) {
    if (!this.src) { this.cur = to; return; }
    // a page that is still on its way through a bad line opens when it is here
    this.next = to;
    if (to === this.cur || !this.still[to]) return;
    const a = this.t >= 0 ? this.catch() : { ...ROOMS[this.cur], still: this.cur, lit: this.lit(this.cur) };
    this.from = a; this.cur = to; this.y.to = this.dock.at[ROOMS[to].no];
    if (calmMotion()) { this.y.jump(this.y.to); this.halt(); return this.rest(); }
    this.t = 0; this.last = 0;
    if (!this.id) this.id = requestAnimationFrame(n => this.tick(n));
  }
  // the light of a page as a small picture; a sheet has its own even colour
  lit(n) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), i = ROOMS[n].glow;
    c.width = c.height = 96;
    if (i == null) { g.fillStyle = this.col.tile; g.fillRect(0, 0, 96, 96); } else g.drawImage(this.src.glow, i * 96, 0, 96, 96, 0, 0, 96, 96);
    return c;
  }
  catch() {
    const { W, H } = this, [l, t, r, b, o] = this.seen, s = document.createElement('canvas'), m = document.createElement('canvas');
    s.width = this.el.width; s.height = this.el.height; s.getContext('2d').drawImage(this.el, 0, 0);
    m.width = m.height = 96; m.getContext('2d').drawImage(this.mix, 0, 0);
    this.still.snap = s;
    return { still: 'snap', lit: m, hero: [l, t, r - l, b - t, o], in: [[l, t, r - l, b - t]], out: [[87, 0, l - 87, H], [r, 0, W - r, H], [l, 0, r - l, t], [l, b, r - l, H - b]].filter(x => x[2] > 1 && x[3] > 1) };
  }
  halt() { cancelAnimationFrame(this.id); this.id = 0; this.t = -1; this.from = null; }
  tick(now) {
    // a slow device takes the same way with larger steps, but it never jumps
    const dt = Math.min(0.04, this.last ? (now - this.last) / 1000 : 0.016);
    this.last = now; this.t += dt * 1.2;
    let run = false;
    for (let i = 0; i < 4; i++) run = this.y.step(dt / 4);
    if (this.t > 1.5 && !run) { this.halt(); return this.rest(); }
    this.id = requestAnimationFrame(n => this.tick(n));
    this.draw(this.t);
  }
  // a part of a still in its place, or a little beside it
  piece(n, [x, y, w, h], a = 1, s = 1, dx = 0, dy = 0) {
    if (a <= 0.004) return;
    const { g, k } = this, W = w * s, H = h * s;
    g.globalAlpha = Math.min(1, a);
    g.drawImage(this.still[n], x * k, y * k, w * k, h * k, x + (w - W) / 2 + dx, y + (h - H) / 2 + dy, W, H);
  }
  rest() {
    const { g, k } = this;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.drawImage(this.still[this.cur], 0, 0);
    g.setTransform(k, 0, 0, k, 0, 0);
    this.y.jump(this.dock.at[ROOMS[this.cur].no]);
    this.menu();
  }
  draw(t) {
    const { g, k, W, H, col, from: A, cur } = this, B = ROOMS[cur], part = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), out = x => 1 - (1 - x) ** 4, both = x => x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, mix = (a, b, x) => a + (b - a) * x;
    g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1;
    g.fillStyle = col.bg; g.fillRect(0, 0, W, H);
    // the sign on top and the button at the bottom of the menu are the same on every page
    this.piece(cur, [0, 0, 87, 110]); this.piece(cur, [0, 750, 87, 100]);
    A.out.forEach((r, i) => { const q = part(0.02 * i, 0.02 * i + 0.3), e = q * q; this.piece(A.still, r, 1 - q, A.still === 'snap' ? 1 : 1 - 0.05 * e, 0, -18 * e); });
    const beat = Math.min(0.055, 0.46 / (B.out.length - 1));
    B.out.forEach((r, i) => {
      const a = 0.34 + beat * i, q = part(a, a + 0.62), e = out(q), dy = 46 * (1 - e), lit = Math.min(1, q * 2.6);
      if (q <= 0) return;
      this.piece(cur, r, lit, 1, 0, dy);
      const up = B.bars && B.bars[0] === i && B.bars;
      g.fillStyle = col.tile; g.globalAlpha = lit;
      // the bars grow out of their line, one after another
      if (up) up[2].forEach(([x, y], j) => { const p = out(part(a + 0.16 + 0.05 * j, a + 0.86 + 0.05 * j)), h = up[1] - y; if (p >= 1) return; g.fillRect(x - 0.6, y - 0.6 + dy, up[3] + 1.2, h + 0.6); if (h * p > 0.5) g.drawImage(this.still[cur], x * k, y * k, up[3] * k, h * p * k, x, up[1] - h * p + dy, up[3], h * p); });
    });
    // The light: the edges that lie in front go first and the others are drawn after them, so it runs like a drop
    const p1 = out(part(0, 0.72)), p2 = both(part(0.02, 0.86)), ax = A.hero, bx = B.hero, dx = 2 * bx[0] + bx[2] - 2 * ax[0] - ax[2], dy = 2 * bx[1] + bx[3] - 2 * ax[1] - ax[3], fast = (d, first) => Math.abs(d) < 24 ? (p1 + p2) / 2 : d > 0 === first ? p2 : p1;
    const l = mix(ax[0], bx[0], fast(dx, true)), r = mix(ax[0] + ax[2], bx[0] + bx[2], fast(dx, false)), u = mix(ax[1], bx[1], fast(dy, true)), b = mix(ax[1] + ax[3], bx[1] + bx[3], fast(dy, false));
    // its corners are rounder while it is quick
    const run = Math.min(1, Math.abs(p1 - p2) * 1.7), o = Math.min(mix(ax[4], bx[4], p2) + run * 46, (b - u) / 2.2, (r - l) / 2.2);
    this.seen = [l, u, r, b, o];
    const m = this.mix.getContext('2d'), j = both(part(0.1, 0.78)), ride = [(l + r - 2 * bx[0] - bx[2]) / 2, (u + b - 2 * bx[1] - bx[3]) / 2], left = [(l + r - 2 * ax[0] - ax[2]) / 2, (u + b - 2 * ax[1] - ax[3]) / 2];
    this.goal = this.goal && this.goal.n === cur ? this.goal : { n: cur, c: this.lit(cur) };
    m.globalAlpha = 1; m.drawImage(A.lit, 0, 0); m.globalAlpha = j; m.drawImage(this.goal.c, 0, 0);
    g.save();
    g.globalAlpha = 1;
    g.beginPath(); g.moveTo((l + r) / 2, u); g.arcTo(r, u, r, b, o); g.arcTo(r, b, l, b, o); g.arcTo(l, b, l, u, o); g.arcTo(l, u, r, u, o); g.closePath(); g.clip();
    // the light inside is a little slower than its edges
    const sx = (r - l) * 0.09, sy = (b - u) * 0.09, w = run * (dx > 0 ? -1 : 1);
    g.drawImage(this.mix, l - sx + sx * w, u - sy, r - l + 2 * sx, b - u + 2 * sy);
    // what lay on it goes with it, what will lie on it comes in from the top down
    const over = n => this.still[n + '-o'] ? n + '-o' : n, ball = (n, [x, y, R], a, s, [dx, dy]) => { if (a <= 0.004) return; g.save(); g.beginPath(); g.arc(x + dx, y + dy, (R - 1) * s, 0, 7); g.clip(); this.piece(n, [x - R, y - R, 2 * R, 2 * R], a, s, dx, dy); g.restore(); };
    for (const q of A.in) this.piece(over(A.still), q, 1 - part(0, 0.24), 1, left[0], left[1]);
    if (A.ball) ball(A.still, A.ball, 1 - part(0.06, 0.34), 1 - 0.3 * part(0, 0.34), left);
    if (B.ball) { const x = part(0.4, 1); ball(cur, B.ball, Math.min(1, x * 2.4), 0.7 + 0.3 * out(x), ride); }
    B.in.forEach((q, i) => { const a = 0.44 + 0.06 * i, x = part(a, a + 0.55); this.piece(over(cur), q, Math.min(1, x * 2), 1, ride[0], ride[1] + 30 * (1 - out(x))); });
    g.restore();
    // its edge and all that lies between the parts
    this.piece(cur, bx, part(1.06, 1.4));
    this.menu();
  }
  // the menu: the channel swells round the drop, and the drop is drawn out along its way
  menu() {
    const { g, col } = this, { x: X, at, u } = this.dock, y = this.y.x, s = Math.min(0.2, Math.abs(this.y.v) / 4200), icons = l => l.forEach((p, i) => { const d = (i === l.length - 1 ? 31 : 24) * u; g.drawImage(p, X - d / 2, at[i] - d / 2, d, d); });
    g.globalAlpha = 1;
    g.save(); g.translate(X, 0);
    g.fillStyle = col.way; g.fill(new Path2D(liquidPath(liquid([{ l: at[0], r: at[at.length - 1], h: 12 * u }, ...at.map(v => ({ l: v, r: v, h: 20 * u })), { l: y, r: y, h: 32 * u }], 13 * u, 2 * u), true)));
    g.restore(); g.save();
    icons(this.src.quiet);
    g.beginPath(); g.ellipse(X, y, 28 * u * (1 - s * 0.5), 28 * u * (1 + s), 0, 0, 7); g.fillStyle = col.ink; g.fill(); g.clip();
    icons(this.src.loud);
    g.restore();
  }
}
