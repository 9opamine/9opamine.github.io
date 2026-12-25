'use strict';
// The drawings of the theory. The page shows the finished drawing; play() only brings it to life: a word runs together into
// drops and opens as another one, an ending leaves the verb and comes to the front, time runs along its line. So the drawing
// is whole without any motion too. Sizes are in em: the same drawing stands on the board, in a small window and on a page.
//
// Signs inside a text: *accent*, [the piece that moves or is added], {a quiet word beside}, ~what makes the accent change~.
//   order  We *go* there ~every day~. > We *went* there ~yesterday~.      one sentence that changes; what it was stays over it
//   turn   work > work[s]; have > *has*               a row for each pair; the first row may be a head: ^ I > he, she
//   time   * every day; .-2 we *met*; _-3..-1 a process; >-3..0 up to now; ?-2 some day; |-1 в шесть
//   scale  always 100; never 0        place  in, on, under        nest   in: May; on: Monday; at: six
//   count  one apple, two apples; water, money                    one    a dog {какая-то}; the dog {та самая}
//   vs     some: I have some milk. | …; any: …                    parts  I: кто; have: помощник; *seen*: 3-я форма
//   talk   A: Hi! | B: Hello!                                     not    I am agree. > I agree.
const keyOfWord = x => x.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, '').replace(/^'+|'+$/g, '');
// [{ t, a: accent, p: a moving piece, q: quiet, c: the cause }] for each word
function figWords(x) {
  const out = [];
  let w = null, a = false, p = false, q = false, k = false, cur = null;
  for (const c of String(x).trim()) {
    if (c === '*') { a = !a; cur = null; continue; }
    if (c === '~') { k = !k; cur = null; continue; }
    if (c === '[') { p = true; cur = null; continue; }
    if (c === ']') { p = false; cur = null; continue; }
    if (c === '{') { q = true; cur = null; continue; }
    if (c === '}') { q = false; cur = null; continue; }
    if (c === ' ') { w = null; cur = null; continue; }
    if (!w) out.push(w = []);
    if (!cur) w.push(cur = { t: '', a, p, q, k });
    cur.t += c;
  }
  return out;
}
const lenOf = x => String(x).replace(/\{[^}]*\}/g, y => 'x'.repeat(Math.ceil((y.length - 2) * 0.72))).replace(/[*[\]~]/g, '').trim().length;
const wordsOf = x => figWords(x).map(w => {
  const h = w.map(s => `<span class="${s.q ? 'fg-q' : s.p ? 'fg-p' : 'fg-w'}${s.a ? ' a' : ''}${s.k ? ' k' : ''}">${esc(s.t)}</span>`).join('');
  return w.length > 1 ? `<span class="fg-t">${h}</span>` : h;
}).join(' ');
const splitBy = (x, by) => String(x).split(by).map(y => y.trim()).filter(Boolean);
const FIG = {
  order: s => {
    const r = splitBy(s, '>'), l = Math.max(...r.slice(-2).map(lenOf));
    return [l, r.map((x, i) => `<p class="fg-r${i < r.length - 1 ? ' fg-z' : ''}"><span>${wordsOf(x)}</span></p>`).join(''), l < 20 ? 'fg-1' : ''];
  },
  turn: s => {
    const rows = splitBy(s, ';').map(r => ({ h: r[0] === '^', c: splitBy(r.replace(/^\^/, ''), '>') })), n = Math.max(...rows.map(r => r.c.length)), w = [...Array(n)].map((_, i) => Math.max(...rows.map(r => lenOf(r.c[i] || '') * (r.h ? 0.72 : 1))));
    return [w.reduce((a, b) => a + b, 0) + (n - 1) * 3, `<div class="fg-g" style="--n:${n}">${rows.map(r => `<div class="fg-r${r.h ? ' h' : ''}">${[...Array(n)].map((_, i) => `<span>${wordsOf(r.c[i] || '')}</span>`).join('')}</div>`).join('')}</div>`];
  },
  not: s => {
    const r = splitBy(s, ';').map(x => splitBy(x, '>'));
    const l = Math.max(...r.flat().map(lenOf));
    return [l, r.map(([a, b]) => `<div class="fg-x"><p class="fg-r fg-z no"><span>${wordsOf(a)}</span></p><p class="fg-r"><span>${wordsOf(b)}</span></p></div>`).join(''), l < 20 ? 'fg-1' : ''];
  },
  time: s => {
    const it = splitBy(s, ';').map(x => { const m = /^([*._>?|])\s*(-?\d+(?:\.\d+)?)?(?:\.\.(-?\d+(?:\.\d+)?))?\s*(.*)$/.exec(x), k = m[1], a = m[2] == null ? (k === '*' ? -3 : 0) : +m[2], b = m[3] == null ? (k === '*' && m[2] == null ? 3 : a) : +m[3]; return { k, a, b, x: m[4] }; });
    const lo = Math.min(-0.7, Math.min(...it.map(i => i.a)) - 0.45), hi = Math.max(0.7, Math.max(...it.map(i => i.b)) + 0.45), at = v => +((v - lo) / (hi - lo) * 100).toFixed(2);
    // everything lies on the line itself, and a stem leads from it to its words: whose dot it is needs no guessing
    const ev = it.filter(i => i.k !== '|'), marks = it.filter(i => i.k === '|'), now = at(0), lane = (i, j) => {
      // a moment in the middle of something long: the stem of the long one stands aside
      const under = ev.some(o => o !== i && o.k === '.' && o.a >= i.a && o.a <= i.b), x = at(under ? i.a + (i.b - i.a) * 0.14 : (i.a + i.b) / 2), l = at(i.a), r = at(i.b);
      const shape = i.k === '*' ? [...Array(Math.floor(i.b - i.a) + 1)].map((_, k) => `<i class="d" style="left:${at(i.a + k)}%"></i>`).join('') : i.k === '.' ? `<i class="d" style="left:${l}%"></i>` : i.k === '?' ? `<i class="d o" style="left:${l}%"></i>` : `<i class="${i.k === '>' ? 'v' : 'b'}${under ? ' q' : ''}" style="left:${l}%;right:${+(100 - r).toFixed(2)}%"></i>`;
      return `<div class="fg-l" style="--r:${j + 1};--x:${x}%">${i.x ? `<p><span>${wordsOf(i.x)}</span></p><s aria-hidden="true"></s>` : ''}<div>${shape}</div></div>`;
    };
    return [30, `<div class="fg-ax" aria-hidden="true"><i style="right:${+(100 - now).toFixed(2)}%"></i><i class="n" style="left:${now}%"></i>${marks.map(i => `<u class="q" style="left:${at(i.a)}%"></u>`).join('')}<u style="left:${now}%"></u></div><div class="fg-ft">${now > 55 && !marks.some(i => at(i.a) < 45) ? '<b class="q" style="left:0;--x:0%">раньше</b>' : ''}<b style="left:${now}%;--x:${now}%">сейчас</b>${now < 45 && !marks.some(i => at(i.a) > 55) ? '<b class="q" style="left:100%;--x:100%">потом</b>' : ''}${marks.map(i => `<b class="u" style="left:${at(i.a)}%;--x:${at(i.a)}%">${esc(i.x)}</b>`).join('')}</div>${ev.map(lane).join('')}`, '', `--n:${ev.length}`];
  },
  scale: s => {
    const r = splitBy(s, ';').map(x => { const m = /^(.*?)\s+(\d+)\s*(.*)$/.exec(x); return [`${m[1]} ${m[3]}`.trim(), +m[2]]; });
    return [Math.max(...r.map(x => lenOf(x[0]))) + 13, `<div class="fg-g">${r.map(([x, v]) => `<div class="fg-r"><span>${wordsOf(x)}</span><u style="--v:${v}%"><i></i></u></div>`).join('')}</div>`];
  },
  place: s => [24, `<div class="fg-g">${splitBy(s, ',').map(x => `<div class="fg-c">${placeSVG(x)}<span>${esc(x)}</span></div>`).join('')}</div>`],
  nest: s => {
    const r = splitBy(s, ';').map(x => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
    return [Math.max(...r.map(([a, b], i) => lenOf(a) * 1.3 + lenOf(b) * 0.8 + 3 + i * 2.2)), r.reduceRight((h, [a, b]) => `<div class="fg-n"><p><b>${wordsOf(a)}</b><span>${wordsOf(b)}</span></p>${h}</div>`, '')];
  },
  count: s => {
    const [a, b] = splitBy(s, ';');
    return [24, `<div class="fg-g"><div><div class="fg-u" aria-hidden="true"><i></i><i></i><i></i></div>${splitBy(a, ',').map(x => `<p>${wordsOf(x)}</p>`).join('')}</div><div><div class="fg-u one" aria-hidden="true"><i></i></div>${splitBy(b, ',').map(x => `<p>${wordsOf(x)}</p>`).join('')}</div></div>`];
  },
  one: s => [24, splitBy(s, ';').map((x, i) => `<div class="fg-r${i ? ' the' : ''}"><div class="fg-k" aria-hidden="true">${'<i></i>'.repeat(5)}</div><span>${wordsOf(x)}</span></div>`).join('')],
  vs: s => {
    const c = splitBy(s, ';').map(x => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), splitBy(x.slice(i + 1), '|')]; }), w = Math.max(...c.map(([h, l]) => Math.max(lenOf(h) * 1.35, ...l.map(lenOf))));
    return [w * c.length, `<div class="fg-g" style="--n:${c.length}">${c.map(([h, l]) => `<div><h4>${wordsOf(h)}</h4>${l.map(x => `<p>${wordsOf(x)}</p>`).join('')}</div>`).join('')}</div>`];
  },
  parts: s => {
    const r = splitBy(s, ';').map(x => { const i = x.indexOf(':'); return i < 0 ? [x, ''] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
    return [r.reduce((n, [a, b]) => n + Math.max(lenOf(a), lenOf(b) * 0.62) + 1.4, 0), `<div class="fg-g">${r.map(([a, b]) => `<div class="fg-c${b ? '' : ' no'}"><span>${wordsOf(a)}</span><i></i><small>${esc(b)}</small></div>`).join('')}</div>`];
  },
  talk: s => {
    const r = splitBy(s, '|').map(x => { const m = /^([A-Z][a-z]*):\s*(.+)$/.exec(x); return m ? [m[1], m[2]] : ['', x]; });
    return [Math.max(...r.map(x => lenOf(x[1]))) + 5, r.map(([a, x]) => `<p class="fg-b${a === 'B' ? ' me' : ''}"><span>${wordsOf(x)}</span></p>`).join('')];
  }
};
// a ball and a box, drawn for every word of place and way
const PLACE = {
  in: [28, 29], on: [28, 13], under: [28, 45, 'up'], 'next to': [49, 29], behind: [36, 20, 'back'], 'in front of': [22, 35], between: [28, 29, 'two'], above: [28, 7, 'low'], below: [28, 46, 'up'], near: [52, 29], opposite: [49, 29, 'face'],
  to: [38, 26, 'go'], into: [28, 27, 'into'], 'out of': [46, 12, 'out'], through: [46, 26, 'tube'], across: [46, 26, 'road'], along: [44, 18, 'way'], over: [28, 7, 'over'], past: [48, 12, 'past'], up: [44, 14, 'stairs'], down: [14, 40, 'stairs2'], from: [44, 26, 'from'], at: [28, 26, 'dot'], round: [45, 26, 'round']
};
function placeSVG(k) {
  const [x, y, m = ''] = PLACE[k] || PLACE.in, box = (a, b, w = 22, h = 20) => `<rect class="x" x="${a}" y="${b}" width="${w}" height="${h}" rx="4"/>`, way = d => `<path class="y" d="${d}"/>`, ball = `<circle class="o" cx="${x}" cy="${y}" r="6"/>`;
  const back = { up: box(17, 16), two: box(4, 19) + box(30, 19), low: box(17, 24), face: box(4, 19), go: box(44, 16, 8, 20) + way('M6 26H30'), into: box(17, 19) + way('M4 10C14 6 26 8 28 18'), out: box(10, 22) + way('M21 30C22 14 32 10 38 11'), tube: `<path class="x" d="M14 16H42M14 36H42"/>` + way('M4 26H38'), road: `<path class="x" d="M18 6V46M38 6V46"/>` + way('M4 26H38'), way: `<path class="x" d="M4 28H52M4 38H52"/>` + way('M4 18H36'), over: box(17, 24) + way('M5 26C8 4 48 4 51 26'), past: box(17, 24) + way('M4 12H40'), stairs: `<path class="x" d="M4 46H16V36H28V26H40V16H52"/>`, stairs2: `<path class="x" d="M4 46H16V36H28V26H40V16H52"/>`, from: box(4, 16) + way('M18 26H36'), dot: `<path class="y" d="M28 38V50"/><ellipse class="x" cx="28" cy="50" rx="12" ry="0.01"/>`, round: box(17, 16) + way('M28 6A20 20 0 1 0 47 22') }[m];
  const b = back || (k === 'near' ? box(8, 19) : k === 'next to' ? box(18, 19) : box(17, 19));
  return `<svg viewBox="0 0 56 52" aria-hidden="true">${m === 'back' ? ball + `<rect class="x f" x="14" y="20" width="24" height="22" rx="4"/>` : m === 'two' ? b + ball : b + ball}</svg>`;
}

// ---------- words that flow ----------
// A letter is kept as the distance to its edge, less than nought inside. Between two letters it runs together into a drop, the drop goes to
// its new place and opens there as the new letter. Drops that are near each other join, as water does, so between the old word and the new
// one there is never an empty place. It is drawn on a small canvas over the words: a filter of the browser would be slow on a phone
const Flow = (() => {
  const made = new Map(), inks = new Map(), pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  // the exact distances, first along the columns, then along the rows (Felzenszwalb and Huttenlocher)
  const line = (f, at, step, n, v, z, q) => {
    for (let i = 0; i < n; i++) q[i] = f[at + i * step];
    v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let i = 1, k = 0; i < n; i++) {
      let s;
      do { const r = v[k]; s = (q[i] - q[r] + i * i - r * r) / (i - r) / 2; } while (s <= z[k] && --k > -1);
      v[++k] = i; z[k] = s; z[k + 1] = 1e20;
    }
    for (let i = 0, k = 0; i < n; i++) { while (z[k + 1] < i) k++; const r = v[k]; f[at + i * step] = q[r] + (i - r) * (i - r); }
  };
  const spread = (f, w, h) => { const n = Math.max(w, h), v = new Uint16Array(n), z = new Float64Array(n + 1), q = new Float64Array(n); for (let x = 0; x < w; x++) line(f, x, w, h, v, z, q); for (let y = 0; y < h; y++) line(f, y * w, 1, w, v, z, q); };
  // a letter: d its distances, ox, oy where the pen stands, mx, my the middle of its ink
  const letter = (ch, font, em) => {
    const key = ch + font;
    let g = made.get(key);
    if (g) return g;
    pen.font = font;
    const m = pen.measureText(ch), p = Math.ceil(em * 0.3), l = Math.ceil(m.actualBoundingBoxLeft), t = Math.ceil(m.actualBoundingBoxAscent), w = Math.max(3, l + Math.ceil(m.actualBoundingBoxRight) + p * 2), h = Math.max(3, t + Math.ceil(m.actualBoundingBoxDescent) + p * 2), c = pen.canvas;
    if (c.width < w || c.height < h) { c.width = Math.max(w, c.width); c.height = Math.max(h, c.height); }
    pen.clearRect(0, 0, c.width, c.height);
    pen.font = font; pen.fillStyle = '#fff';
    pen.fillText(ch, p + l, p + t);
    const a = pen.getImageData(0, 0, w, h).data, d = new Float32Array(w * h), b = new Float32Array(w * h);
    let sum = 1e-6, mx = 0, my = 0;
    for (let i = 0; i < d.length; i++) {
      const v = a[i * 4 + 3] / 255;
      d[i] = v === 1 ? 0 : v ? Math.max(0, 0.5 - v) ** 2 : 1e20;
      b[i] = v === 1 ? 1e20 : v ? Math.max(0, v - 0.5) ** 2 : 0;
      sum += v; mx += v * (i % w); my += v * Math.floor(i / w);
    }
    spread(d, w, h); spread(b, w, h);
    for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]) - Math.sqrt(b[i]);
    made.set(key, g = { w, h, d, ox: p + l, oy: p + t, mx: mx / sum, my: my / sum, r: Math.max(0.09, Math.min(0.2, Math.sqrt(sum / Math.PI) / em)) * em });
    return g;
  };
  // a colour of any notation as four numbers
  const inkOf = x => {
    if (!inks.has(x)) { pen.clearRect(0, 0, 1, 1); pen.fillStyle = x; pen.fillRect(0, 0, 1, 1); const d = pen.getImageData(0, 0, 1, 1).data; inks.set(x, [d[0], d[1], d[2], d[3] / 255]); }
    return inks.get(x);
  };
  const look = (el, q) => { const s = getComputedStyle(el), em = parseFloat(s.fontSize) * q; return { em, font: `${s.fontWeight} ${em}px ${s.fontFamily}`, col: inkOf(s.color) }; };
  // the letters of elements where they stand now: x, y the middle of the ink of each in the points of the canvas
  const read = (els, box, q) => {
    const out = [], r = document.createRange();
    for (const el of els) {
      // a rule that is already gone from the page has no letters to read
      if (!el || !el.isConnected) continue;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        const { em, font, col } = look(n.parentElement, q);
        if (!(em > 0)) continue;
        pen.font = font;
        const up = pen.measureText('x').fontBoundingBoxAscent;
        for (let i = 0; i < n.data.length; i++) {
          if (!n.data[i].trim()) continue;
          r.setStart(n, i); r.setEnd(n, i + 1);
          const b = r.getBoundingClientRect(), g = letter(n.data[i], font, em);
          out.push({ c: n.data[i], g, em, col, x: (b.left - box.left) * q - g.ox + g.mx, y: (b.top - box.top) * q + up - g.oy + g.my });
        }
      }
    }
    return out;
  };
  // which letter becomes which: what is the same at both ends stays itself, the rest runs together and opens anew
  const match = (A, B) => {
    const out = [];
    let p = 0, s = 0;
    while (p < A.length && p < B.length && A[p].c === B[p].c) { out.push({ a: A[p], b: B[p], same: true }); p++; }
    while (s < A.length - p && s < B.length - p && A[A.length - 1 - s].c === B[B.length - 1 - s].c) { out.push({ a: A[A.length - 1 - s], b: B[B.length - 1 - s], same: true }); s++; }
    const a = A.slice(p, A.length - s), b = B.slice(p, B.length - s), n = Math.max(a.length, b.length), of = (l, i) => l.length ? l[Math.floor(i * l.length / n)] : null;
    for (let i = 0; i < n; i++) out.push({ a: of(a, i), b: of(b, i), na: A[p - 1] || A[A.length - s], nb: B[p - 1] || B[B.length - s] });
    return out;
  };
  const ease = (u, a, b) => { u = (u - a) / (b - a); return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); };
  const mid = L => ({ ...L[L.length >> 1], x: L.reduce((n, l) => n + l.x, 0) / L.length, y: L.reduce((n, l) => n + l.y, 0) / L.length });
  return class {
    constructor(host) { Object.assign(this, { host, list: [], todo: [], c: null, was: null }); }
    // A becomes B, both are elements. keep: A stays to be seen; from: B comes as a drop out of this element; to: only a drop, it goes into this
    // element; arc: how high it flies, in em; t0, ms: when, wave: how much later the last letter begins. Gives back when it is over
    add(o) {
      o = { A: [], B: [], wave: 0, arc: 0, ...o };
      o.end = o.t0 + o.ms + o.wave;
      this.list.push(o);
      this.todo.push(...o.A, ...o.B);
      return o.end;
    }
    // the letters are made ready while nothing moves yet, a word at a time
    warm() { const el = this.todo.shift(); if (el && el.isConnected) { const q = this.q || (this.q = this.fine()), { em, font } = look(el, q); for (const c of el.textContent) if (c.trim()) letter(c, font, em); } }
    fine() { const b = this.host.getBoundingClientRect(); return Math.min(2, window.devicePixelRatio || 1, Math.sqrt(9e5 / Math.max(1, b.width * b.height))); }
    open() {
      const { host } = this, q = this.q || (this.q = this.fine()), box = host.getBoundingClientRect(), P = this.p = [];
      for (const o of this.list) {
        const A = read(o.A, box, q), B = read(o.B, box, q), F = o.from ? read([o.from], box, q) : null, T = o.to ? read([].concat(o.to), box, q) : null, list = F ? [] : match(A, B);
        if (T && F.length && T.length) list.push({ a: null, b: null, na: mid(F), nb: { ...mid(T), col: mid(F).col }, drop: true });
        // it comes out of the nearest end of its word when it opens beside it, and out of the middle when it flies away
        else if (F && F.length && B.length) { const m = mid(F), e = o.arc ? m : B[0].x > m.x ? F[F.length - 1] : F[0]; for (const b of B) list.push({ a: null, b, na: { ...e, col: o.arc ? m.col : e.col }, nb: b }); }
        if (!list.length) continue;
        const X = list.map(x => (x.a || x.b || x.na).x), x0 = Math.min(...X), w = Math.max(...X) - x0 || 1;
        list.forEach((x, i) => P.push({ ...x, o, t0: o.t0 + (x.same ? o.wave / 2 : o.wave * (X[i] - x0) / w) }));
      }
      let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
      for (const p of P) for (const x of [p.a || p.na, p.b || p.nb]) if (x) { l = Math.min(l, x.x - x.em); r = Math.max(r, x.x + x.em); t = Math.min(t, x.y - x.em * (1 + p.o.arc)); b = Math.max(b, x.y + x.em); }
      if (l > r) return void (this.p = []);
      l = Math.floor(l); t = Math.floor(t);
      const W = this.W = Math.ceil(r) - l, H = this.H = Math.ceil(b) - t, c = this.c = document.createElement('canvas');
      this.l = l; this.t = t;
      c.width = W; c.height = H; c.className = 'fg-o'; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = `left:${l / q}px;top:${t / q}px;width:${W / q}px;height:${H / q}px`;
      host.append(c);
      this.g = c.getContext('2d'); this.f = new Float32Array(W * H).fill(1e3); this.ink = new Float32Array(W * H * 4); this.img = this.g.createImageData(W, H);
    }
    // t: the time of the drawing in ms
    paint(t) {
      if (!this.list.length) return;
      for (const o of this.list) if (!o.keep) { const v = t >= o.t0 ? 'hidden' : ''; for (const el of o.A) if (el.style.visibility !== v) el.style.visibility = v; }
      if (t < Math.min(...this.list.map(o => o.t0))) return this.warm();
      if (!this.p) this.open();
      if (this.p.length) this.draw(t);
    }
    draw(t) {
      const { W, H, f, ink, img, was } = this, px = img.data;
      let X0 = W, Y0 = H, X1 = 0, Y1 = 0;
      if (was) for (let y = was[1]; y < was[3]; y++) { f.fill(1e3, y * W + was[0], y * W + was[2]); px.fill(0, (y * W + was[0]) * 4, (y * W + was[2]) * 4); }
      for (const p of this.p) {
        const { a, b, o } = p;
        if (t < o.t0 || t > o.end + 24) continue;
        const u = Math.max(0, Math.min(1, (t - p.t0) / o.ms)), A = a || p.na || b, B = b || p.nb || a, em = B.em, go = ease(u, 0.08, 0.9);
        // how much of the old letter is there, and of the new one; the rest is the drop
        const wa = p.same ? 1 : a ? 1 - ease(u, 0, 0.44) : 0, wb = p.same || !b ? 0 : ease(u, 0.52, 1), wc = 1 - wa - wb;
        const cx = A.x + (B.x - A.x) * go - this.l, cy = A.y + (B.y - A.y) * go - Math.sin(Math.PI * go) * o.arc * em - this.t;
        const ra = a ? a.g.r : 0, rb = b ? b.g.r : 0, r = (p.drop ? 0.2 * em : a && b ? ra + (rb - ra) * go : ra || rb) * (p.drop ? ease(u, 0, 0.24) * (1 - ease(u, 0.74, 1)) : a && b ? 1 : a ? 1 - ease(u, 0.4, 0.9) : ease(u, 0, 0.34)), near = 0.2 * em, k = p.same ? 1e-3 : Math.max(1e-3, near * Math.min(1, 6 * u * (1 - u)));
        if (!a && r < 0.5) continue;
        let l = r + near, tt = l, rr = l, bb = l;
        for (const [g, v] of [[a && a.g, wa], [b && b.g, wb]]) if (g && v) { l = Math.max(l, g.mx); rr = Math.max(rr, g.w - g.mx); tt = Math.max(tt, g.my); bb = Math.max(bb, g.h - g.my); }
        const x0 = Math.max(0, Math.floor(cx - l)), x1 = Math.min(W, Math.ceil(cx + rr)), y0 = Math.max(0, Math.floor(cy - tt)), y1 = Math.min(H, Math.ceil(cy + bb)), m = ease(u, 0.15, 0.6), col = A.col.map((v, i) => v + (B.col[i] - v) * m), out = 0.3 * em;
        const at = (g, x, y) => {
          const i = Math.floor(x), j = Math.floor(y);
          if (i < 0 || j < 0 || i >= g.w - 1 || j >= g.h - 1) return out;
          const fx = x - i, fy = y - j, n = j * g.w + i, d = g.d;
          return (d[n] * (1 - fx) + d[n + 1] * fx) * (1 - fy) + (d[n + g.w] * (1 - fx) + d[n + g.w + 1] * fx) * fy;
        };
        for (let y = y0; y < y1; y++) for (let x = x0, i = y * W + x0; x < x1; x++, i++) {
          let d = 0;
          if (wa) d += wa * at(a.g, x - cx + a.g.mx, y - cy + a.g.my);
          if (wb) d += wb * at(b.g, x - cx + b.g.mx, y - cy + b.g.my);
          if (wc) d += wc * (Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) - r);
          const old = f[i], j = i * 4;
          if (old > 900) { f[i] = d; ink[j] = col[0]; ink[j + 1] = col[1]; ink[j + 2] = col[2]; ink[j + 3] = col[3]; continue; }
          // two that are near become one
          const h = Math.max(0, Math.min(1, 0.5 + 0.5 * (old - d) / k));
          f[i] = old + (d - old) * h - k * h * (1 - h);
          for (let n = 0; n < 4; n++) ink[j + n] += (col[n] - ink[j + n]) * h;
        }
        X0 = Math.min(X0, x0); Y0 = Math.min(Y0, y0); X1 = Math.max(X1, x1); Y1 = Math.max(Y1, y1);
      }
      for (let y = Y0; y < Y1; y++) for (let x = X0, i = y * W + X0, j = i * 4; x < X1; x++, i++, j += 4) {
        const v = 0.5 - f[i];
        if (v > 0) { px[j] = ink[j]; px[j + 1] = ink[j + 1]; px[j + 2] = ink[j + 2]; px[j + 3] = Math.min(1, v) * ink[j + 3] * 255; }
      }
      const now = X1 > X0 ? [X0, Y0, X1, Y1] : null, a = was || now;
      if (a) { const n = now || a, x = Math.min(a[0], n[0]), y = Math.min(a[1], n[1]); this.g.putImageData(img, 0, 0, x, y, Math.max(a[2], n[2]) - x, Math.max(a[3], n[3]) - y); }
      this.was = now;
    }
  };
})();

const Fig = {
  html(f, ru = '') { if (!f || !FIG[f.k]) return ''; const [l, h, cls = '', more = ''] = FIG[f.k](f.s); return `<div class="fg-v"><div class="fg fg-${f.k}${cls ? ' ' + cls : ''}" style="--l:${+l.toFixed(1)}${more ? ';' + more : ''}"${f.hold == null ? '' : ` data-hold="${f.hold}"`}>${h}</div>${ru ? `<p class="fg-ru">${txt(ru)}</p>` : ''}</div>`; },
  // ---------- the motion ----------
  stop(el) { for (const a of el._fg || []) a.cancel(); el._fg = []; el._flow = null; for (const x of el.querySelectorAll('.fg-o')) x.remove(); },
  // words that no stem goes behind need no ground of their own
  free(el) { const m = [...el.querySelectorAll('.fg-l>s')].map(x => x.getBoundingClientRect().left); if (m.length) [...el.querySelectorAll('.fg-l>p>span')].forEach((s, i) => { const r = s.getBoundingClientRect(); s.classList.toggle('off', !m.slice(0, i).some(x => x > r.left - 9 && x < r.right + 9)); }); },
  // the drawing begins at once or after a while; ms: how long it takes
  play(box, wait = 0) {
    const v = box && (box.classList.contains('fg-v') ? box : box.querySelector('.fg-v')), el = v && v.querySelector('.fg');
    if (v) this.free(v);
    if (!el || calmMotion() || !el.animate) return 0;
    this.stop(v);
    const run = v._fg, k = (el.className.match(/fg-(\w+)/) || [])[1], go = (n, f, t, ms, ease = EASE) => { if (n) run.push(n.animate(f, { duration: ms, delay: wait + t, easing: ease, fill: 'backwards' })); };
    const fade = (n, t, y = 7, ms = 420) => go(n, [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], t, ms), pop = (n, t, ms = 520) => go(n, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, offset: 0.35 }, { opacity: 1, transform: 'none' }], t, ms, SPRING), grow = (n, t, ms = 520, o = 'left') => { if (n) { n.style.transformOrigin = o; go(n, [{ transform: 'scaleX(0)' }, { transform: 'none' }], t, ms); } };
    const $$ = (q, n = el) => [...n.querySelectorAll(q)], atoms = n => $$('.fg-w,.fg-p', n);
    const flow = v._flow = new Flow(el);
    // One sentence becomes another. The old one stands where the new one will be: what is the same in both glides aside, what is not flows.
    // A word that is the cause (~yesterday~) changes first, and a drop goes from it to the verb. t: when it begins, hold: how long the old one is read
    const change = (was, is, t, hold) => {
      const old = document.createElement('p'), marks = n => $$('.fg-w,.fg-p,.fg-q', n).map(e => ({ e, x: e.textContent, w: keyOfWord(e.textContent), m: e.classList.contains('k') ? 'k' : e.classList.contains('fg-p') ? 'p' : e.classList.contains('a') ? 'a' : '' }));
      old.className = 'fg-r fg-o'; old.innerHTML = was.innerHTML; old.setAttribute('aria-hidden', 'true');
      old.style.cssText = `left:${is.offsetLeft}px;top:${is.offsetTop}px;width:${is.offsetWidth}px`;
      is.after(old);
      const A = marks(old), B = marks(is), stay = [], flows = [], one = (x, y) => { x.to = y; y.of = x; return [x, y]; }, open = (l, m) => l.filter(x => !x.to && !x.of && (m == null || x.m === m));
      for (const y of B) { const x = A.find(x => !x.to && x.x === y.x); if (x) stay.push(one(x, y)); }
      for (const y of open(B)) { const x = y.w && A.find(x => !x.to && x.w === y.w); if (x) flows.push({ l: [one(x, y)], m: '' }); }
      { const x = open(A, 'k'), y = open(B, 'k'); if (x.length && y.length) { flows.push({ A: x, B: y, m: 'k' }); for (const n of x) n.to = y[0]; for (const n of y) n.of = x[0]; } }
      for (const m of ['p', 'a', '']) { const x = open(A, m), y = open(B, m); for (let i = 0; i < Math.min(x.length, y.length); i++) flows.push({ l: [one(x[i], y[i])], m }); }
      const cause = flows.find(f => f.m === 'k'), verb = flows.find(f => f.m === 'a') || flows.find(f => f.m === 'p');
      const tc = t + A.length * 48 + 240 + hold, ta = tc + (cause ? 660 : 0), base = n => { let l = 0, u = 0; for (; n && n !== el; n = n.offsetParent) { l += n.offsetLeft; u += n.offsetTop; } return [l, u]; };
      let last = ta + 760, by = ta;
      // the words come in the order they are read
      A.forEach((x, i) => {
        // what stands after the cause makes room for it at once
        if (cause && x.m === 'k') by = tc;
        const y = stay.some(p => p[0] === x) && x.to, [l, u] = base(x.e), [m, w] = y ? base(y.e) : [l, u];
        go(y ? y.e : x.e, [{ opacity: 0, translate: '0 .22em' }, { opacity: 1, translate: '0 0' }], t + i * 48, 420);
        if (y) x.e.style.visibility = 'hidden';
        if (Math.abs(l - m) > 0.5 || Math.abs(u - w) > 0.5) go(y.e, [{ transform: `translate(${l - m}px,${u - w}px)` }, { transform: 'none' }], by + 60, 700, 'cubic-bezier(.5,0,.2,1)');
      });
      const put = o => { const e = flow.add(o); for (const n of o.B) go(n, [{ opacity: 0 }, { opacity: 0 }], 0, e, 'linear'); last = Math.max(last, e); };
      for (const f of flows) {
        const a = (f.A || [f.l[0][0]]).map(x => x.e), b = (f.B || [f.l[0][1]]).map(x => x.e), far = f.m && Math.abs(base(a[0])[0] - base(b[0])[0]) > a[0].offsetWidth;
        put({ A: a, B: b, t0: f === cause ? tc : ta, ms: 780, wave: 150, arc: far ? 0.7 : 0 });
      }
      if (cause && verb) flow.add({ from: cause.B[0].e, to: (verb.A || [verb.l[0][0]]).map(x => x.e), t0: ta - 330, ms: 640, arc: 0.5 });
      // what was not there comes out of the verb that gave it away, or of the word beside it
      for (const y of open(B)) { const i = B.indexOf(y), v = y.m && verb && verb.m === 'a' ? verb.l[0][0].e : null, by = v || (B[i - 1] || B[i + 1] || y).e; put({ B: [y.e], from: by, t0: ta + (v ? 200 : 60), ms: v ? 900 : 760, wave: 90, arc: v ? 0.8 : 0 }); }
      for (const x of open(A)) put({ A: [x.e], B: [], t0: ta, ms: 560 });
      $$('.fg-w,.fg-p,.fg-q', was).forEach((n, i) => fade(n, ta + 80 + i * 22, 14, 460));
      return last;
    };
    const enter = (row, t) => { const l = $$('.fg-w,.fg-p,.fg-q', row); l.forEach((n, i) => fade(n, t + i * 48)); return t + l.length * 48 + 300; };
    let end = 0;
    if (k === 'order') {
      const r = $$('.fg-r'), n = r.length;
      r.slice(0, -2).forEach((x, i) => { end = enter(x, i * 420); });
      end = n > 1 ? change(r[n - 2], r[n - 1], end, +el.dataset.hold || 700) : enter(r[0], 0);
    } else if (k === 'not') {
      $$('.fg-x').forEach((x, i) => {
        const [a, b] = x.children, t = i ? end + 260 : 0;
        end = change(a, b, t, 520);
        go(a.firstChild, [{ backgroundSize: '0 1.5px' }, { backgroundSize: '100% 1.5px' }], end - 420, 420);
      });
    } else if (k === 'turn') {
      // the words stand first, then each of them flows over into its other form
      const r = $$('.fg-r'), step = r.length > 4 ? 340 : 480;
      let t = 0;
      r.forEach((x, i) => enter(x.children[0], i * 110));
      t = r.length * 110 + 420;
      for (const x of r) {
        const c = [...x.children];
        if (x.classList.contains('h')) { c.slice(1).forEach((y, j) => enter(y, 60 + j * 60)); continue; }
        c.slice(1).forEach((y, j) => {
          const a = c[j], like = !/,/.test(a.textContent) && !/[а-яё]/i.test(y.textContent), B = $$('.fg-w,.fg-p,.fg-q', y), at = t + j * 620, e = flow.add(like ? { A: $$('.fg-w,.fg-p', a), B, keep: true, t0: at, ms: 820, wave: 110 } : { from: a, B, t0: at, ms: 820, wave: 90 });
          for (const n of B) go(n, [{ opacity: 0 }, { opacity: 0 }], 0, e, 'linear');
          end = Math.max(end, e);
        });
        t += step;
      }
    } else if (k === 'time') {
      $$('.fg-ax>i').forEach((n, i) => grow(n, i * 480, i ? 380 : 620));
      $$('.fg-ax>u,.fg-ft>b').forEach(n => fade(n, 460, 0));
      let t = 780;
      for (const l of $$('.fg-l')) {
        const d = $$('.d', l), s = $('.b,.v', l), w = s ? 460 : 90 + d.length * 60, up = $('s', l);
        d.forEach((n, i) => pop(n, t + i * 60));
        if (s) grow(s, t, 720);
        up.style.transformOrigin = 'bottom';
        go(up, [{ transform: 'scaleY(0)' }, { transform: 'none' }], t + w, 340);
        go($('p>span', l), [{ opacity: 0 }, { opacity: 1 }], t + w + 180, 160);
        enter($('p', l), t + w + 180);
        t += w + 700;
      }
      end = t;
    } else if (k === 'scale') $$('.fg-r').forEach((r, i) => { fade(r.children[0], i * 110, 5); grow($('u>i', r), i * 110 + 120, 760); end = i * 110 + 900; });
    else if (k === 'place') $$('.fg-c').forEach((c, i) => { const t = i * 240; fade($('span', c), t, 4); go($('svg', c), [{ opacity: 0 }, { opacity: 1 }], t, 300); for (const y of $$('.y', c)) go(y, [{ strokeDashoffset: 60 }, { strokeDashoffset: 0 }], t + 200, 620); go($('.o', c), [{ transform: 'translate(0,-14px)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }], t + 120, 640, SPRING); end = t + 760; });
    else if (k === 'nest') $$('.fg-n').forEach((n, i) => { go(n, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], i * 420, 560); enter($('p', n), i * 420 + 160); end = i * 420 + 800; });
    else if (k === 'count') { $$('.fg-u').forEach((u, i) => $$('i', u).forEach((n, j) => (i ? grow(n, 780, 760) : pop(n, j * 170)))); $$('.fg-g>div').forEach((c, i) => $$('p', c).forEach((n, j) => enter(n, i * 800 + 260 + j * 220))); end = 1700; }
    else if (k === 'one') {
      const [a, b] = $$('.fg-r'), d = $$('.fg-k i', a);
      enter(a.lastChild, 0);
      // it could be any of them
      d.forEach((n, i) => { if (i !== 1) go(n, [{ background: 'var(--fa)', transform: 'scale(1.25)' }, { transform: 'none' }], 200 + [0, 0, 1, 2, 3][i] * 190, 340); });
      pop(d[1], 960);
      if (b) { $$('.fg-k i', b).forEach((n, i) => fade(n, 1700, 0)); enter(b.lastChild, 1800); pop($$('.fg-k i', b)[1], 2000, 700); }
      end = 2700;
    } else if (k === 'vs') $$('.fg-g>div').forEach((c, i) => [...c.children].forEach((n, j) => { fade(n, j * 420 + i * 200); end = Math.max(end, j * 420 + i * 200 + 420); }));
    else if (k === 'parts') $$('.fg-c').forEach((c, i) => { const t = i * 330; enter($('span', c), t); grow($('i', c), t + 160, 460); fade($('small', c), t + 260, 4); end = t + 700; });
    else if (k === 'talk') $$('.fg-b').forEach((n, i) => { go(n, [{ opacity: 0, transform: 'translateY(12px) scale(.94)' }, { opacity: 1, transform: 'none' }], i * 640, 560, SPRING); end = i * 640 + 560; });
    fade($('.fg-ru', v), end - 120, 5);
    // the canvas goes by the time of an animation that changes nothing: it stops and is looked at together with all the others
    if (flow.list.length) {
      const c = el.animate([{ opacity: 1 }, { opacity: 1 }], { duration: end + 60, delay: wait }), step = () => { const over = c.playState === 'finished'; if (v._flow !== flow || over || c.playState === 'idle') { if (flow.c) flow.c.remove(); if (over && v._flow === flow) for (const x of $$('.fg-o')) x.remove(); return; } if (c.playState !== 'paused') v._paint(c.currentTime); requestAnimationFrame(step); };
      v._paint = t => flow.paint(t - wait);
      run.push(c);
      requestAnimationFrame(step);
    }
    return wait + end;
  }
};
// what stands under the thought of a part: the drawing and a sentence or two
const thoughtHTML = p => p.x.length ? `<div class="th-x">${p.x.map(x => `<p>${marked(x)}</p>`).join('')}</div>` : '';
const theoryHTML = p => Fig.html(p.f, p.ru) + thoughtHTML(p);
