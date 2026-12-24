'use strict';
// The drawings of the theory. The page shows the finished drawing; play() only brings it to life: words fly from the
// first sentence into their places in the next one, an ending comes to its word, time runs along its line. So the drawing
// is whole without any motion too. Sizes are in em: the same drawing stands on the board, in a small window and on a page.
//
// Signs inside a text: *accent*, [the piece that moves or is added], {a quiet word beside}.
//   order  He like[s] it. > Do[es] he like it?        one line under the other
//   turn   work > work[s]; have > *has*               a row for each pair; the first row may be a head: ^ I > he, she
//   time   * every day; .-2 we *met*; _-3..-1 a process; >-3..0 up to now; ?-2 some day; |-1 в шесть
//   when   каждый день: We *go* home.; вчера: We *went* home.       one sentence, its verb turns over
//   scale  always 100; never 0        place  in, on, under        nest   in: May; on: Monday; at: six
//   count  one apple, two apples; water, money                    one    a dog {какая-то}; the dog {та самая}
//   vs     some: I have some milk. | …; any: …                    parts  I: кто; have: помощник; *seen*: 3-я форма
//   talk   A: Hi! | B: Hello!                                     not    I am agree. > I agree.
const keyOfWord = x => x.toLowerCase().replace(/[’‘]/g, "'").replace(/[^\p{L}\p{N}']+/gu, '').replace(/^'+|'+$/g, '');
// [{ t, a: accent, p: a moving piece, q: quiet }] for each word
function figWords(x) {
  const out = [];
  let w = null, a = false, p = false, q = false, cur = null;
  for (const c of String(x).trim()) {
    if (c === '*') { a = !a; cur = null; continue; }
    if (c === '[') { p = true; cur = null; continue; }
    if (c === ']') { p = false; cur = null; continue; }
    if (c === '{') { q = true; cur = null; continue; }
    if (c === '}') { q = false; cur = null; continue; }
    if (c === ' ') { w = null; cur = null; continue; }
    if (!w) out.push(w = []);
    if (!cur) w.push(cur = { t: '', a, p, q });
    cur.t += c;
  }
  return out;
}
const lenOf = x => String(x).replace(/\{[^}]*\}/g, y => 'x'.repeat(Math.ceil((y.length - 2) * 0.72))).replace(/[*[\]]/g, '').trim().length;
const wordsOf = x => figWords(x).map(w => {
  const h = w.map(s => `<span class="${s.q ? 'fg-q' : s.p ? 'fg-p' : 'fg-w'}${s.a ? ' a' : ''}">${esc(s.t)}</span>`).join('');
  return w.length > 1 ? `<span class="fg-t">${h}</span>` : h;
}).join(' ');
const splitBy = (x, by) => String(x).split(by).map(y => y.trim()).filter(Boolean);
const FIG = {
  order: s => {
    const r = splitBy(s, '>'), sign = r.map(x => /\?\W*$/.test(bare(x)) ? '?' : /\b(?:not|never|cannot)\b|n[’']t\b/i.test(bare(x)) ? '–' : '+'), signs = new Set(sign).size > 1;
    return [Math.max(...r.map(lenOf)) + (signs ? 2.4 : 0), r.map((x, i) => `<p class="fg-r">${signs ? `<i aria-hidden="true">${sign[i]}</i>` : ''}<span>${wordsOf(x)}</span></p>`).join(''), signs ? 'sg' : ''];
  },
  turn: s => {
    const rows = splitBy(s, ';').map(r => ({ h: r[0] === '^', c: splitBy(r.replace(/^\^/, ''), '>') })), n = Math.max(...rows.map(r => r.c.length)), w = [...Array(n)].map((_, i) => Math.max(...rows.map(r => lenOf(r.c[i] || '') * (r.h ? 0.72 : 1))));
    return [w.reduce((a, b) => a + b, 0) + (n - 1) * 3, `<div class="fg-g" style="--n:${n}">${rows.map(r => `<div class="fg-r${r.h ? ' h' : ''}">${[...Array(n)].map((_, i) => `<span>${wordsOf(r.c[i] || '')}</span>`).join('')}</div>`).join('')}</div>`];
  },
  not: s => {
    const r = splitBy(s, ';').map(x => splitBy(x, '>'));
    return [Math.max(...r.flat().map(lenOf)), r.map(([a, b]) => `<div class="fg-x"><p class="fg-r no"><span>${wordsOf(a)}</span></p><p class="fg-r"><span>${wordsOf(b)}</span></p></div>`).join('')];
  },
  time: s => {
    const it = splitBy(s, ';').map(x => { const m = /^([*._>?|])\s*(-?\d+(?:\.\d+)?)?(?:\.\.(-?\d+(?:\.\d+)?))?\s*(.*)$/.exec(x), k = m[1], a = m[2] == null ? (k === '*' ? -3 : 0) : +m[2], b = m[3] == null ? (k === '*' && m[2] == null ? 3 : a) : +m[3]; return { k, a, b, x: m[4] }; });
    const lo = Math.min(-0.7, Math.min(...it.map(i => i.a)) - 0.45), hi = Math.max(0.7, Math.max(...it.map(i => i.b)) + 0.45), at = v => +((v - lo) / (hi - lo) * 100).toFixed(2);
    // everything lies on the line itself, and a stem leads from it to its words: whose dot it is needs no guessing
    const ev = it.filter(i => i.k !== '|'), marks = it.filter(i => i.k === '|'), now = at(0), lane = (i, j) => {
      // a moment in the middle of something long: the stem of the long one stands aside
      const under = ev.some(o => o !== i && o.k === '.' && o.a >= i.a && o.a <= i.b), x = at(under ? i.a + (i.b - i.a) * 0.14 : (i.a + i.b) / 2), l = at(i.a), r = at(i.b);
      const shape = i.k === '*' ? [...Array(Math.floor(i.b - i.a) + 1)].map((_, k) => `<i class="d" style="left:${at(i.a + k)}%"></i>`).join('') : i.k === '.' ? `<i class="d" style="left:${l}%"></i>` : i.k === '?' ? `<i class="d o" style="left:${l}%"></i>` : `<i class="${i.k === '>' ? 'v' : 'b'}${under ? ' q' : ''}" style="left:${l}%;right:${+(100 - r).toFixed(2)}%"></i>`;
      return `<div class="fg-l" style="--r:${j + 1};--x:${x}%"><p><span>${wordsOf(i.x)}</span></p><s aria-hidden="true"></s><div>${shape}</div></div>`;
    };
    return [30, `<div class="fg-ax" aria-hidden="true"><i style="right:${+(100 - now).toFixed(2)}%"></i><i class="n" style="left:${now}%"></i>${marks.map(i => `<u class="q" style="left:${at(i.a)}%"></u>`).join('')}<u style="left:${now}%"></u></div><div class="fg-ft">${now > 55 && !marks.some(i => at(i.a) < 45) ? '<b class="q" style="left:0;--x:0%">раньше</b>' : ''}<b style="left:${now}%;--x:${now}%">сейчас</b>${now < 45 && !marks.some(i => at(i.a) > 55) ? '<b class="q" style="left:100%;--x:100%">потом</b>' : ''}${marks.map(i => `<b class="u" style="left:${at(i.a)}%;--x:${at(i.a)}%">${esc(i.x)}</b>`).join('')}</div>${ev.map(lane).join('')}`, '', `--n:${ev.length}`];
  },
  // the same sentence at another time
  when: s => {
    const r = splitBy(s, ';').map(x => { const i = x.indexOf(':'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
    return [Math.max(...r.map(x => lenOf(x[1]))), r.map(([a, b], i) => `<div class="fg-r${i === r.length - 1 ? ' is' : ''}"><b>${esc(a)}</b><p>${wordsOf(b)}</p></div>`).join('')];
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

const Fig = {
  html(f, ru = '') { if (!f || !FIG[f.k]) return ''; const [l, h, cls = '', more = ''] = FIG[f.k](f.s); return `<div class="fg-v"><div class="fg fg-${f.k}${cls ? ' ' + cls : ''}" style="--l:${+l.toFixed(1)}${more ? ';' + more : ''}">${h}</div>${ru ? `<p class="fg-ru">${txt(ru)}</p>` : ''}</div>`; },
  // ---------- the motion ----------
  stop(el) { for (const a of el._fg || []) a.cancel(); el._fg = []; for (const x of el.querySelectorAll('.fg-o')) x.remove(); },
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
    const fly = (n, from, t, ms = 680) => { const dx = from.offsetLeft - n.offsetLeft, dy = from.offsetTop - n.offsetTop; go(n, [{ opacity: 0, transform: `translate(${dx}px,${dy}px)` }, { opacity: 1, offset: 0.18 }, { opacity: 1, transform: 'none' }], t, ms); };
    const $$ = (q, n = el) => [...n.querySelectorAll(q)], atoms = n => $$('.fg-w,.fg-p', n);
    // a word that changes: the old one comes down to the place of the new one and turns over into it
    const turn = (n, old, t) => {
      const g = document.createElement('span');
      g.className = 'fg-o'; g.textContent = old.textContent; g.setAttribute('aria-hidden', 'true');
      g.style.cssText = `left:${n.offsetLeft}px;top:${n.offsetTop}px`;
      el.append(g);
      const flat = 'perspective(9em) rotateX(0deg)', a = g.animate([{ opacity: 0, transform: `translate(${old.offsetLeft - n.offsetLeft}px,${old.offsetTop - n.offsetTop}px) ${flat}` }, { opacity: 1, offset: 0.12 }, { opacity: 1, transform: `translate(0px,0px) ${flat}`, offset: 0.62 }, { opacity: 1, transform: `translate(0px,0px) ${flat}`, offset: 0.82, easing: 'ease-in' }, { opacity: 1, transform: 'translate(0px,0px) perspective(9em) rotateX(90deg)' }], { duration: 1150, delay: wait + t, easing: EASE, fill: 'backwards' });
      a.onfinish = () => g.remove();
      run.push(a);
      go(n, [{ opacity: 0, transform: 'perspective(9em) rotateX(-90deg)' }, { opacity: 1, offset: 0.02 }, { opacity: 1, transform: flat }], t + 1140, 620, SPRING);
      return t + 1760;
    };
    // the words of b come from the same words of a; what is new in b drops in after them. Gives back when it is over
    const pass = (a, b, t) => {
      const left = atoms(a).map(n => ({ n, p: n.classList.contains('fg-p'), k: keyOfWord(n.textContent) }));
      let late = 0, i = 0;
      for (const n of atoms(b)) {
        const p = n.classList.contains('fg-p'), w = keyOfWord(n.textContent), j = left.findIndex(x => p ? x.p : !x.p && x.k && x.k === w);
        if (j >= 0) { fly(n, left[j].n, t + i++ * 34); left.splice(j, 1); } else pop(n, t + 380 + late++ * 110);
      }
      for (const n of $$('.fg-q', b)) fade(n, t + 560);
      return t + 740 + Math.max(i * 34, late * 110);
    };
    const enter = (row, t) => { const l = $$('.fg-w,.fg-p,.fg-q', row); l.forEach((n, i) => fade(n, t + i * 48)); return t + l.length * 48 + 300; };
    let end = 0;
    if (k === 'order') {
      const rows = $$('.fg-r');
      rows.forEach((r, i) => { const t = i ? end + 420 : 0; fade($('i', r), t, 0); end = i ? pass(rows[i - 1], r, t) : enter(r, t); });
    } else if (k === 'turn') {
      $$('.fg-r').forEach((r, i) => { const c = [...r.children]; let t = i * 300; enter(c[0], t); for (let j = 1; j < c.length; j++) t = r.classList.contains('h') ? (enter(c[j], t + j * 60), t) : pass(c[j - 1], c[j], t + 200) - 440; end = Math.max(end, t + 500); });
    } else if (k === 'not') {
      $$('.fg-x').forEach((x, i) => { const [a, b] = x.children, t = i * 900; const e = enter(a, t); a.style.setProperty('--on', '1'); go(a.firstChild, [{ backgroundSize: '0 1.5px' }, { backgroundSize: '100% 1.5px' }], e - 60, 420); end = pass(a, b, e + 260); });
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
    } else if (k === 'when') {
      $$('.fg-r').forEach((r, i, all) => {
        const t = i ? end + 520 : 0, p = r.lastChild, was = i && all[i - 1].lastChild;
        pop(r.firstChild, t);
        if (!i) { end = enter(p, t + 160); return; }
        // the words that stay come down, those that change turn over
        const a = $$('.a', was), b = $$('.a', p), left = atoms(was).filter(n => !a.includes(n));
        atoms(p).filter(n => !b.includes(n)).forEach((n, j) => { const x = left.findIndex(y => keyOfWord(y.textContent) === keyOfWord(n.textContent)); if (x >= 0) { fly(n, left[x], t + 120 + j * 26, 720); left.splice(x, 1); } else pop(n, t + 620); });
        end = t + 900;
        b.forEach((n, j) => { if (a[j] && a[j].textContent !== n.textContent) end = Math.max(end, turn(n, a[j], t + 120)); else pop(n, t + 620); });
      });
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
    return wait + end;
  }
};
// what stands under the thought of a part: the drawing and a sentence or two
const theoryHTML = p => `${Fig.html(p.f, p.ru)}${p.x.length ? `<div class="th-x">${p.x.map(x => `<p>${marked(x)}</p>`).join('')}</div>` : ''}`;
