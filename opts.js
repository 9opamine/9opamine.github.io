'use strict';
// The answers a student chooses from, by voice or with a tap. After "Notched Option" of SmoothUI (MIT, see LICENSES.md):
// the corner of a chosen one opens smoothly and a round sign stands in it.

const OPT_R = 20;
// the outline of an option of this size: a box with round corners, or the same box going around the sign. Both have the
// same parts, so one flows into the other. c: from the edges to the middle of the sign, r: the room it takes, f: the shoulders
function cutOpt(w, h, open, c = 7, r = 15, f = 7) {
  const n = x => +x.toFixed(2), arc = (q, s, x, y) => `A${n(q)} ${n(q)} 0 0 ${s} ${n(x)} ${n(y)}`, R = Math.min(OPT_R, h / 2);
  let top;
  if (open) {
    const d = Math.sqrt((r + f) ** 2 - (c - f) ** 2), k = f / (r + f), x = w - c - d, y = c + d;
    top = [x, arc(f, 1, x + d * k, f + (c - f) * k), arc(r, 0, w - f + (f - c) * k, y - d * k), arc(f, 1, w, y)];
  } else {
    const q = R * (1 - Math.SQRT1_2);
    top = [w - R, arc(R, 1, w - q - 0.01, q - 0.01), arc(R * 9, 0, w - q, q), arc(R, 1, w, R)];
  }
  return `path("M${n(R)} 0H${n(top[0])}${top.slice(1).join('')}V${n(h - R)}${arc(R, 1, w - R, h)}H${n(R)}${arc(R, 1, 0, h - R)}V${n(R)}${arc(R, 1, R, 0)}Z")`;
}
// every option gets its two outlines: they depend on its size
function cutOpts(box) {
  if (!box) return;
  const all = [...box.querySelectorAll('.opt')].map(n => [n, n.offsetWidth, n.offsetHeight]);
  for (const [n, w, h] of all) {
    if (!w || n._s === w * 1e4 + h) continue;
    n._s = w * 1e4 + h;
    n.style.setProperty('--p0', cutOpt(w, h, false));
    n.style.setProperty('--p1', cutOpt(w, h, true));
  }
}

// ---------- tasks with several right answers ----------
const manyOf = a => String(a || '').split(/\s*\|\s*/).filter(Boolean);
const isGood = (it, o) => it.answers.some(a => cmpNorm(a) === cmpNorm(o));
const goodSet = it => it.options.map((o, i) => isGood(it, o) ? i : -1).filter(i => i >= 0);
const allGood = (it, sel) => sel.length === it.answers.length && sel.every(i => isGood(it, it.options[i]));
// the right ones named one after another, «she… and my brother», make one answer
const withHad = (it, set) => it.state === 'try' && set.length && set.every(i => isGood(it, it.options[i])) ? [...new Set([...(it.sel || []).filter(i => isGood(it, it.options[i])), ...set])].sort((a, b) => a - b) : set;
const selText = (it, sel) => sel.map(i => it.options[i]).join(', ');
// after a try the wrong ones are out of the game, the right ones stay chosen; what has been sent is not sent again
function keepGood(it) {
  const wrong = it.sel.filter(i => !isGood(it, it.options[i]));
  it.bad = [...it.bad, ...wrong];
  it.sel = it.sel.filter(i => !wrong.includes(i));
  it.sent = it.sel.join();
}

// '' can be chosen, on: chosen, right, wrong, miss: right but not chosen, off: the task is over
function optState(it, s, i) {
  const o = it.options[i], fin = s.state === 'ok' || s.state === 'bad', sel = it.answers ? (s.sel || []).includes(i) : s.picked === i;
  if (it.k === 'q') return sel ? 'on' : '';
  if (it.answers) {
    if ((s.bad || []).includes(i)) return 'wrong';
    return fin ? (isGood(it, o) ? (sel ? 'right' : 'miss') : 'off') : sel ? 'on' : '';
  }
  if (!it.answer) return !sel ? (fin ? 'off' : '') : s.state === 'ok' ? 'right' : s.state ? 'wrong' : 'on';
  return fin && cmpNorm(o) === cmpNorm(it.answer) ? 'right' : sel && s.state ? 'wrong' : fin ? 'off' : '';
}
// copy: the card in a small window, where nothing can be chosen
function optsHTML(it, s, copy) {
  const max = Math.max(...it.options.map(o => o.length)), n = it.options.length, fin = s.state === 'ok' || s.state === 'bad', many = !!it.answers;
  const one = it.options.map((o, i) => {
    const st = optState(it, s, i);
    return `<button class="opt${st ? ' ' + st : ''}" ${copy ? 'tabindex="-1" disabled' : `data-act="opt" data-v="${it.uid}:${i}"`} ${many ? `role="checkbox" aria-checked="${st === 'on' || st === 'right'}"` : `aria-pressed="${s.picked === i}"`}${!copy && (fin || st === 'wrong') ? ' disabled' : ''}><i class="opt-f"></i><span>${esc(o)}</span><i class="opt-b" aria-hidden="true">${st === 'wrong' ? IC.x : IC.check}</i></button>`;
  }).join('');
  // short answers stand in one line, four and more in two columns; long ones one under another
  const cls = max <= 9 && n <= 3 ? ' ln' : max <= 14 && n > 3 ? ' two' : max <= 18 ? ' mid' : '';
  return `<div class="opts${cls}">${one}</div>${many && !copy && !fin ? `<button class="btn opts-ok" data-act="opts-ok" data-v="${it.uid}"${(s.sel || []).length && s.sel.join() !== s.sent ? '' : ' disabled'}>Проверить</button>` : ''}`;
}
// the same options with new states: each one starts from what it was, so its corner opens and closes in sight
function flowOpts(was, box) {
  const now = [...box.querySelectorAll('.opt')];
  cutOpts(box);
  if (was.length !== now.length) return;
  const want = now.map(n => n.className);
  if (want.every((c, i) => c === was[i])) return;
  now.forEach((n, i) => { n.className = was[i]; });
  void box.offsetWidth;
  now.forEach((n, i) => { n.className = want[i]; });
}
