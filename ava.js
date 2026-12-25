'use strict';
// A photo for the profile. It lies under a round window: a hand moves it, two fingers, a wheel or the ruler make it larger. What is seen in the
// window becomes a small square of 384 points or less, and only that is kept: the file itself never leaves the device.
const Crop = {
  // the photo is made not larger than this before it is moved about: a phone would stumble over a snapshot of 48 megapixels
  MOST: 1600,
  async read(file) {
    let x = null;
    try { x = await createImageBitmap(file); } catch {
      // the page lets pictures in only from itself and as data
      x = await new Promise((ok, no) => { const r = new FileReader(), i = new Image(); r.onerror = i.onerror = no; i.onload = () => ok(i); r.onload = () => { i.src = r.result; }; r.readAsDataURL(file); });
    }
    const w = x.naturalWidth || x.width, h = x.naturalHeight || x.height, k = Math.min(1, this.MOST / Math.max(w, h)), c = document.createElement('canvas'), g = c.getContext('2d', { alpha: false });
    if (Math.min(w, h) < 16) throw new Error('small');
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(x, 0, 0, c.width, c.height);
    if (x.close) x.close();
    return c;
  },
  async open(file) {
    let pic;
    try { pic = await this.read(file); } catch { return openVeil(sheet('alertdialog', 'Фото не открылось', 'Попробуй другой снимок: подойдут JPEG, PNG и\u00a0WebP.', '<button class="btn wide" data-act="sheet-close">Понятно</button>')); }
    if (!$('.cab') || Cab.s !== 'me') return;
    openVeil(`<div class="sheet cr" role="dialog" aria-modal="true" aria-labelledby="cr-h"><header class="chg-t"><h3 id="cr-h">Фото</h3><button class="ib" type="button" data-act="sheet-close" aria-label="Закрыть">${IC.x}</button></header>
      <canvas class="cr-w" id="cr-w" aria-label="Фото под круглым окном"></canvas>
      <div class="rul" id="cr-z" data-n="61" role="slider" tabindex="0" aria-label="Крупнее" aria-valuemin="1" aria-valuemax="61" aria-valuenow="1"><div class="rul-m" aria-hidden="true">${'<i></i>'.repeat(33)}<b></b></div></div>
      <button class="btn wide" type="button" data-act="cr-ok">Готово</button></div>`);
    const c = this.c = $('#cr-w');
    this.pic = pic; this.g = c.getContext('2d'); this.by = new Map(); this.v = [0, 0];
    this.size();
    // a face stands in the upper half of a tall picture more often than in its middle
    this.at = this.hold({ x: pic.width / 2, y: pic.height > pic.width ? pic.height * 0.42 : pic.height / 2, s: this.least });
    this.to = { ...this.at };
    this.draw();
    const r = this.r = new Ruler($('#cr-z'), v => `${(1 + v / 60 * (this.LARGE - 1)).toFixed(1)}×`, () => {}), go = r.go;
    r.go = v => { go.call(r, v); if (!this.quiet) this.zoom(this.least * this.LARGE ** (v / 60), 0, 0); };
    this.hands();
    this.ro = new ResizeObserver(() => { if (!c.isConnected) return this.ro.disconnect(); this.size(); this.to = this.hold(this.to); this.wake(); });
    this.ro.observe(c);
  },
  LARGE: 4,
  // D: the window across, W: the field round it
  size() { const c = this.c, W = this.W = c.clientWidth || 300, q = Math.min(3, window.devicePixelRatio || 1); this.H = c.clientHeight || W; this.D = Math.min(this.W, this.H); c.width = Math.round(W * q); c.height = Math.round(this.H * q); this.q = q; this.least = this.D / Math.min(this.pic.width, this.pic.height); },
  // the window never looks over the edge of the photo
  hold(o) { const s = Math.max(this.least, Math.min(this.least * this.LARGE, o.s)), h = this.D / 2 / s, { width: w, height: t } = this.pic; return { x: Math.max(h, Math.min(w - h, o.x)), y: Math.max(h, Math.min(t - h, o.y)), s }; },
  // while a hand holds it, it can be drawn a little over the edge
  soft(o) { const k = this.hold(o); return { x: k.x + (o.x - k.x) * 0.32, y: k.y + (o.y - k.y) * 0.32, s: k.s * (o.s / k.s) ** 0.4 }; },
  // another size; the point px, py from the middle of the window stays where it is
  zoom(s, px, py) {
    const a = this.to, k = Math.max(this.least, Math.min(this.least * this.LARGE, s));
    this.to = this.hold({ x: a.x + px / a.s - px / k, y: a.y + py / a.s - py / k, s: k });
    this.wake();
  },
  // the ruler shows the size the fingers have made
  tell() { this.quiet = true; const v = Math.round(Math.log(this.to.s / this.least) / Math.log(this.LARGE) * 60); this.r.set(Math.max(0, Math.min(60, v))); this.quiet = false; },
  hands() {
    const c = this.c, by = this.by, at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
    const mid = () => { const p = [...by.values()], n = p.length; return [p.reduce((a, x) => a + x[0], 0) / n, p.reduce((a, x) => a + x[1], 0) / n, n > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0]; };
    let was = null, raw = null, last = 0;
    const begin = () => { was = by.size ? mid() : null; raw = { ...this.to }; };
    c.addEventListener('pointerdown', e => { if (e.button) return; try { c.setPointerCapture(e.pointerId); } catch {} by.set(e.pointerId, at(e)); this.v = [0, 0]; this.to = { ...this.at }; begin(); last = e.timeStamp; });
    c.addEventListener('pointermove', e => {
      if (!by.has(e.pointerId)) return;
      by.set(e.pointerId, at(e));
      const m = mid(), s = m[2] && was[2] ? raw.s * m[2] / was[2] : raw.s, dt = Math.max(1, e.timeStamp - last);
      // what lay under the fingers still lies under them
      const o = { s, x: raw.x + was[0] / raw.s - m[0] / s, y: raw.y + was[1] / raw.s - m[1] / s }, n = this.soft(o);
      this.v = [0.7 * this.v[0] + 0.3 * (n.x - this.to.x) / dt, 0.7 * this.v[1] + 0.3 * (n.y - this.to.y) / dt];
      last = e.timeStamp;
      this.to = n; this.held = true;
      this.wake();
    });
    const up = e => {
      if (!by.delete(e.pointerId)) return;
      if (by.size) return begin();
      // it glides a little further, and comes back from over the edge
      const k = e.timeStamp - last < 60 && !calmMotion() ? 130 : 0;
      this.held = false;
      this.to = this.hold({ ...this.to, x: this.to.x + this.v[0] * k, y: this.to.y + this.v[1] * k });
      this.tell();
      this.wake();
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = at(e); this.zoom(this.to.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), x, y); this.tell(); }, { passive: false });
  },
  wake() {
    if (this.id) return;
    let last = 0;
    const step = t => {
      this.id = 0;
      if (!this.c.isConnected) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016, k = calmMotion() ? 1 : 1 - Math.exp(-dt * (this.held ? 42 : 13)), { at, to } = this;
      last = t;
      at.s *= (to.s / at.s) ** k; at.x += (to.x - at.x) * k; at.y += (to.y - at.y) * k;
      const rest = Math.abs(to.x - at.x) * at.s + Math.abs(to.y - at.y) * at.s < 0.2 && Math.abs(to.s / at.s - 1) < 0.0006;
      if (rest) this.at = { ...to };
      this.draw();
      if (!rest) this.id = requestAnimationFrame(step);
    };
    this.id = requestAnimationFrame(step);
  },
  put(g, w, h, d, o) { const k = d / this.D * o.s; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(this.pic, w / 2 - o.x * k, h / 2 - o.y * k, this.pic.width * k, this.pic.height * k); },
  draw() {
    const { g, q, W, H, D } = this;
    g.setTransform(q, 0, 0, q, 0, 0);
    g.clearRect(0, 0, W, H);
    this.put(g, W, H, D, this.at);
    // round the window the photo is only guessed
    g.beginPath(); g.rect(0, 0, W, H); g.moveTo(W / 2 + D / 2, H / 2); g.arc(W / 2, H / 2, D / 2, Math.PI * 2, 0, true);
    g.fillStyle = Theme.now === 'dark' ? 'rgba(20,20,22,.74)' : 'rgba(246,246,248,.78)';
    g.fill();
    g.beginPath(); g.arc(W / 2, H / 2, D / 2 - 1, 0, 7);
    g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.92)'; g.stroke();
  },
  // The best picture that is light enough: the account keeps not more than 60 000 characters
  make() {
    const c = document.createElement('canvas'), g = c.getContext('2d', { alpha: false }), o = this.hold(this.to);
    for (const [z, q] of [[384, 0.86], [384, 0.76], [320, 0.8], [320, 0.68], [256, 0.72], [192, 0.7]]) {
      c.width = c.height = z;
      this.put(g, z, z, z, o);
      for (const t of ['image/webp', 'image/jpeg']) { const d = c.toDataURL(t, q); if (d.startsWith('data:' + t) && d.length < 59000) return d; }
    }
    return '';
  }
};
ACT['cr-ok'] = () => { const d = Crop.make(); hideVeil(); if (d) Me.wear(d); };
