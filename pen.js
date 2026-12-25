'use strict';
// What the results of a lesson and the homework share: the felt pen that goes over words ("Highlighter" of Magic UI, after
// rough-notation, MIT, see LICENSES.md) and the comparison of what was said with how it should be.

// ---------- words ----------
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
// The same for the eyes. Where a word was only missing, only the word stands out, and nothing is struck through. tag: what the wrong ones stand in
function diffHTML(D, tag = 's') {
  // the last words had to go: the full stop comes after them
  const z = D[D.length - 1], y = D[D.length - 2], dot = z.bad && !z.good.length && y && !y.bad && /[.!?]+$/.exec(y.b);
  if (dot) { D = [...D.slice(0, -2), { b: y.b.slice(0, dot.index) }, { bad: z.bad.map((w, i, l) => i === l.length - 1 ? w.replace(/[.!?]+$/, '') : w), good: [] }]; return diffHTML(D, tag) + dot[0]; }
  return D.map(c => !c.bad ? esc(c.b) : c.good.some(g => !g.n) ? c.good.map(g => g.n ? `<b>${esc(g.t)}</b>` : esc(g.t)).join(' ') : `${c.bad.length ? `<${tag}>${esc(c.bad.join(' '))}</${tag}> ` : ''}${c.good.length ? `<b>${esc(c.good.map(g => g.t).join(' '))}</b>` : ''}`.trim()).join(' ').replace(/<\/b> <b>/g, ' ');
}
// the mistakes of a lesson that can be shown word by word
const fixable = rep => rep.mistakes.map(m => ({ ...m, parts: wordDiff(m.said, m.correct) })).filter(m => m.parts && m.said.length < 160).slice(0, 12);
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
    cut: (b, r) => [[Pen.line(r, b.x - 1 + r(), b.x + b.w + 1.5 + r(), b.y + b.h * 0.57, b.h * 0.07), Math.max(2.4, b.h * 0.075)]],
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
