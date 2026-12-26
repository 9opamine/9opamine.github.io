'use strict';
// The answers a student chooses from, by voice or with a tap: the rows of the sheet a task stands on.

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
    return `<button class="opt${st ? ' ' + st : ''}" ${copy ? 'tabindex="-1" disabled' : `data-act="opt" data-v="${it.uid}:${i}"`} ${many ? `role="checkbox" aria-checked="${st === 'on' || st === 'right'}"` : `aria-pressed="${s.picked === i}"`}${!copy && (fin || st === 'wrong') ? ' disabled' : ''}><span>${esc(o)}</span><i class="opt-b" aria-hidden="true">${st === 'wrong' ? IC.x : IC.check}</i></button>`;
  }).join('');
  // one under another; four and more short ones stand in two columns
  const cls = max <= 14 && n > 3 ? ' two' : '';
  return `<div class="opts${cls}">${one}</div>${many && !copy && !fin ? `<button class="btn opts-ok" data-act="opts-ok" data-v="${it.uid}"${(s.sel || []).length && s.sel.join() !== s.sent ? '' : ' disabled'}>Проверить</button>` : ''}`;
}
// the same options with new states: each one starts from what it was, so its sign opens in sight
function flowOpts(was, box) {
  const now = [...box.querySelectorAll('.opt')];
  if (was.length !== now.length) return;
  const want = now.map(n => n.className);
  if (want.every((c, i) => c === was[i])) return;
  now.forEach((n, i) => { n.className = was[i]; });
  void box.offsetWidth;
  now.forEach((n, i) => { n.className = want[i]; });
}
