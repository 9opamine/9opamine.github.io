'use strict';
// Pinned cards. On a phone they are small tabs under the top line. On a computer they are windows beside the lesson: they
// go where the student puts them, take the size the student gives them, and the letters follow the size, so everything in
// them is always seen. Nothing lies on anything: windows give way to each other, and the lesson moves over.
const winsOn = () => matchMedia('(min-width:900px) and (min-height:520px)').matches;
const sameIt = (a, b) => a === b || !!(a && b && a.id != null && a.id === b.id && a.k === b.k);
// to the edge of the screen, between two windows, to the lesson; the smallest and the largest letters; the narrowest window
const WIN = { edge: 16, gap: 14, col: 26, min: 12.5, max: 40, w: 200 };
let winSeq = 0, winZ = 10, wdrag = null;
const within = (x, a, b) => Math.max(a, Math.min(x, Math.max(a, b)));
const winArea = () => { const c = $('.call'); return { W: c.clientWidth, H: c.clientHeight }; };
// how wide the lesson is when nothing is in its way (the same rule as --col in the styles), and how narrow it may get
const lessonW = W => Math.min(W - 64, Math.max(760, Math.min(W * 0.44, 1120))), lessonMin = W => Math.min(lessonW(W), Math.max(430, W * 0.4));
const onShelf = (L, it) => winsOn() ? L.wins.find(w => sameIt(w.it, it)) : null;
const winEl = id => $(`.win[data-w="${id}"]`);
const winX = (w, W) => w.s === 'l' ? w.d : W - w.d - w.w;

// ---------- the size: the letters are as large as the window allows ----------
// hi: the largest letters that are wanted. The window is as tall as its text; if the text does not fit into h, the letters get smaller
function fitWin(el, w, h, hi) {
  const s = el.style, c = $('.win-c', el), ok = f => { s.fontSize = f + 'px'; return el.offsetHeight <= h && c.scrollWidth <= c.clientWidth + 1; };
  s.width = Math.round(w) + 'px';
  s.height = '';
  let a = WIN.min, b = Math.max(WIN.min, Math.min(WIN.max, hi));
  if (ok(b)) return b;
  while (b - a > 0.2) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; }
  a = Math.floor(a * 4) / 4;
  ok(a);
  return a;
}
const layWin = (el, w) => { const s = el.style; s.left = Math.round(w.x) + 'px'; s.top = Math.round(w.y) + 'px'; s.width = Math.round(w.w) + 'px'; s.fontSize = w.fs + 'px'; s.zIndex = String(w.z); el.dataset.s = w.s; };
function sizeUp(w, h = winArea().H - WIN.edge * 2) { const el = winEl(w.id); if (!el) return; w.fs = fitWin(el, w.w, h, w.fs); w.h = Math.min(el.offsetHeight, h); el.style.height = el.offsetHeight > h ? h + 'px' : ''; }

// ---------- the place ----------
const winHit = (a, b) => a.x < b.x + b.w + WIN.gap && b.x < a.x + a.w + WIN.gap && a.y < b.y + b.h + WIN.gap && b.y < a.y + a.h + WIN.gap;
// how far from its edge of the screen a side may be taken, so that the lesson keeps its smallest width.
// done: the windows that stand already; the others can still go to their edge
function winReach(L, s, but, W, done) {
  const other = L.wins.filter(o => o !== but && o.s && o.s !== s).map(o => (done.includes(o) ? o.d : WIN.edge) + o.w + WIN.col);
  return W - lessonMin(W) - Math.max(32, ...other) - WIN.col;
}
// the free place that is nearest to where the window wants to be; done: the windows that stand already
function freePlace(L, w, done) {
  const { W, H } = winArea(), x = winX(w, W);
  let best = null;
  for (const s of ['l', 'r']) {
    const R = winReach(L, s, w, W, done), mine = done.filter(o => o.s === s);
    if (w.w > R - WIN.edge + 1) continue;
    const D = [w.d, WIN.edge, R - w.w, ...mine.flatMap(o => [o.d + o.w + WIN.gap, o.d - WIN.gap - w.w])], Y = [w.y, WIN.edge, H, ...mine.flatMap(o => [o.y + o.h + WIN.gap, o.y - WIN.gap - w.h])];
    for (const d0 of D) for (const y0 of Y) {
      const d = within(d0, WIN.edge, R - w.w), y = within(y0, WIN.edge, H - WIN.edge - w.h), p = { s, d, y, x: s === 'l' ? d : W - d - w.w, w: w.w, h: w.h };
      if (mine.some(o => winHit(p, o))) continue;
      const far = Math.hypot(p.x - x, p.y - w.y) + (s === w.s ? 0 : 200);
      if (!best || far < best.far) best = { far, s, d, y };
    }
  }
  return best;
}
// first: a window that keeps its place, the others give way to it
function restWins(L, first) {
  const { W, H } = winArea(), done = [];
  for (const w of [...(first ? [first] : []), ...L.wins.filter(o => o !== first && o.s).sort((a, b) => b.z - a.z)]) {
    // wider than its side allows: it gets smaller together with its letters
    const room = winReach(L, w.s, w, W, done) - WIN.edge;
    if (w.w > room) { w.fs = Math.max(WIN.min, w.fs * room / w.w); w.w = Math.max(WIN.w, room); sizeUp(w); }
    w.d = within(w.d, WIN.edge, winReach(L, w.s, w, W, done) - w.w);
    w.y = within(w.y, WIN.edge, H - WIN.edge - w.h);
    w.x = winX(w, W);
    for (let i = 0; i < 5 && done.some(o => winHit(w, o)); i++) {
      const p = freePlace(L, w, done);
      if (p) { w.s = p.s; w.d = p.d; w.y = p.y; w.x = winX(w, W); break; }
      w.w = Math.max(WIN.w, w.w * 0.85); w.fs = Math.max(WIN.min, w.fs * 0.88); sizeUp(w);
    }
    done.push(w);
  }
}
// where the lesson stands between the windows: it moves only as much as it has to, and gets narrower when nothing else is left
function lessonRoom(L, W) {
  const c = lessonW(W), d = drawerTab() ? $('#drawer').offsetWidth + 16 + WIN.col : 0;
  let l = 32, r = W - 32;
  for (const w of L.wins) if (w.s === 'l') l = Math.max(l, w.d + w.w + WIN.col); else if (w.s === 'r' && !d) r = Math.min(r, W - w.d - w.w - WIN.col);
  // the notebook is open for a moment: for it the lesson may get narrower than for a window
  if (d && W - d - l >= 400) r = Math.min(r, W - d);
  let a = (W - c) / 2, b = a + c;
  if (a < l) { a = l; b = Math.min(r, a + c); } else if (b > r) { b = r; a = Math.max(l, b - c); }
  return [Math.round(a), Math.round(W - b)];
}
function layRoom(L, still) {
  const call = $('.call'), st = call && call.style;
  if (!call) return;
  const [a, b] = winsOn() ? lessonRoom(L, call.clientWidth) : [0, 0], free = !winsOn() || (!L.wins.length && !drawerTab()), key = free ? '' : a + ' ' + b;
  if ((call._room || '') === key) return;
  call._room = key;
  const parts = ['.c-top', '.c-talk', '.c-foot'].map(x => $(x, call)), mid = () => { const r = parts[1].getBoundingClientRect(); return r.left + r.width / 2; }, x0 = mid();
  if (free) { st.removeProperty('--pl'); st.removeProperty('--pr'); } else { st.setProperty('--pl', a + 'px'); st.setProperty('--pr', b + 'px'); }
  const dx = x0 - mid();
  if (!still && Math.abs(dx) > 0.5) for (const p of parts) move(p, [{ transform: `translate3d(${dx}px,0,0)` }, { transform: 'none' }], { duration: 640 });
  Caps.size();
  if (typeOn()) sizeType();
  const cur = $('#b-view')._cur;
  if (cur) { cutOpts($('#b-view')); tails(cur); }
  // the light is measured without the way the lesson is still going
  parts.forEach(p => p.getAnimations().forEach(x => x.pause()));
  placeLight(still);
  parts.forEach(p => p.getAnimations().forEach(x => x.play()));
}
// everything glides to its place from where it was seen
function glideWins(L, change, o = {}) {
  const was = new Map(L.wins.map(w => { const el = winEl(w.id); return [w.id, el && el.getBoundingClientRect()]; }));
  change();
  for (const w of L.wins) {
    const el = winEl(w.id), r0 = was.get(w.id);
    if (!el) continue;
    el.style.transform = '';
    layWin(el, w);
    if (!r0 || o.still) continue;
    el.getAnimations().forEach(a => a.cancel());
    const r = el.getBoundingClientRect(), dx = r0.left - r.left, dy = r0.top - r.top;
    if (Math.abs(dx) + Math.abs(dy) > 1) move(el, [{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: 560, easing: SPRING });
  }
  layRoom(L, o.still);
}
// the student's places are remembered: the first card that is pinned stands where the first one stood last time
const winGeo = () => PREVIEW || !Array.isArray(S.wgeo) ? [] : S.wgeo;
function keepGeo(w) { if (PREVIEW) return; const g = S.wgeo = winGeo().slice(0, 3); g[w.slot] = w.own ? { s: w.s, d: Math.round(w.d), y: Math.round(w.y), w: Math.round(w.w), fs: w.fs } : null; for (let i = 0; i < 3; i++) g[i] = g[i] || null; save(); }
function firstPlace(L, w, fresh) {
  const { W } = winArea(), g = fresh ? null : winGeo()[w.slot], side = (W - lessonW(W)) / 2, mid = $('.c-mid').getBoundingClientRect(), top = mid.top - $('.call').getBoundingClientRect().top;
  if (g) { Object.assign(w, g, { own: true }); sizeUp(w); return; }
  w.own = false;
  w.w = Math.round(Math.max(250, Math.min(side - 40, 262 + (side - 340) * 0.7, 420)));
  w.fs = within(w.w / 19, 14.5, 21);
  w.s = w.slot === 1 ? 'r' : 'l';
  w.d = Math.max(WIN.edge, (side - WIN.col - w.w) / 2 + 4);
  sizeUp(w, winArea().H * 0.68);
  w.y = Math.max(WIN.edge, top + (mid.height - 62 - w.h) / 2);
}

// ---------- pinning ----------
// from: the element the card flies out of
function pinItem(L, it, from) {
  const have = L.wins.find(w => sameIt(w.it, it));
  if (have) { closeWin(have.id); return null; }
  const r0 = from && from.getBoundingClientRect();
  if (L.wins.length >= 3) L.wins = L.wins.slice(1);
  const w = { id: ++winSeq, it, z: ++winZ, slot: [0, 1, 2].find(i => !L.wins.some(o => o.slot === i)) || 0 };
  L.wins.push(w);
  return () => {
    const el = winEl(w.id) || $(`.chip[data-v="${w.id}"]`), r1 = el && el.getBoundingClientRect();
    if (!r0 || !r1) return;
    el.getAnimations().forEach(a => a.cancel());
    const k = within(r0.width / r1.width, 1, 1.9);
    move(el, [{ transform: `translate(${r0.left + r0.width / 2 - r1.left - r1.width / 2}px,${r0.top + r0.height / 2 - r1.top - r1.height / 2}px) scale(${k})`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }], { duration: 780 });
    if (!S.winSeen && !PREVIEW && winsOn()) { S.winSeen = true; save(); toast('Окно можно двигать и растягивать за края'); }
  };
}
function pinBoard(v) {
  const L = S.L, it = L && (L.peek && String(L.peek.uid) === String(v) ? L.peek : L.view.find(x => String(x.uid) === String(v)));
  if (!it) return;
  const cur = $('#b-view')._cur, fly = pinItem(L, it, cur && cur.firstChild);
  if (!fly) return;
  // the middle goes back to the open task, or to the teacher
  const task = L.view.find(x => x !== it && isTask(x) && !answered(x));
  L.peek = null;
  L.front = task || null;
  paintBoard();
  fly();
}
function closeWin(id) {
  const L = S.L, el = winEl(id);
  if (!L) return;
  const done = () => { L.wins = L.wins.filter(w => w.id !== id); if (S.L === L) { paintBoard(); if (drawerTab() === 'notes') paintDrawer(); } }, a = move(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 180, fill: 'forwards' });
  if (a) a.onfinish = done; else done();
}
// a pinned card the teacher speaks about
const glow = id => move(winEl(id) || $(`.chip[data-v="${id}"]`), [{ transform: 'none' }, { transform: 'scale(1.035)' }, { transform: 'none' }], { duration: 900 });

// ---------- what is seen ----------
const RZ = ['n', 'e', 's', 'w', 'ne', 'nw', 'sw', 'se'].map(r => `<i class="rz" data-r="${r}"></i>`).join('');
function winHTML(w, tab) {
  const it = w.it, kind = miniKind(it), btn = (act, label, icon) => `<button class="wb" data-act="${act}" data-v="${w.id}" aria-label="${label}" title="${label}">${icon}</button>`;
  return `<header class="win-h"><div class="win-t">${kind ? `<small>${kind}</small>` : ''}<b>${titleHTML(miniName(it))}</b></div><span class="win-b">${tab ? btn('win-x', 'Открепить', IC.pinOff) + btn('chip', 'Закрыть', IC.x) : btn('win-x', 'Открепить', IC.x)}</span></header><div class="win-c"><div class="mc" data-tr>${miniHTML(it)}</div></div>${tab ? '' : RZ}`;
}
// a phone has no room for windows: pinned cards are small tabs under the top line, and a tap opens one over the lesson
function paintChips(L, fl, dk) {
  const open = L.wins.find(w => w.id === L.chip) || null;
  for (const n of [...fl.children]) if (!n.matches('.tab')) n.remove();
  const h = L.wins.map(w => `<button class="chip lens" type="button" data-act="chip" data-v="${w.id}">${esc(miniName(w.it))}</button>`).join('');
  if (dk._h !== h) { dk._h = h; dk.innerHTML = h; }
  for (const b of dk.children) b.setAttribute('aria-expanded', String(!!open && b.dataset.v === String(open.id)));
  let n = $('.win.tab', fl);
  if (n && !(open && n.dataset.w === String(open.id))) {
    const old = n, a = move(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 160, fill: 'forwards' });
    old.classList.add('out');
    if (a) a.onfinish = () => old.remove(); else old.remove();
    n = null;
  }
  if (!open || n) return;
  n = document.createElement('section');
  n.className = 'win glass tab';
  n.dataset.w = String(open.id);
  n.setAttribute('aria-label', tabName(open.it));
  n.innerHTML = winHTML(open, true);
  fl.append(n);
  const c = $('.win-c', n);
  c.addEventListener('scroll', () => tails(c), { passive: true });
  tails(c);
  move(n, [{ opacity: 0, transform: 'translateY(-10px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: SPRING });
}
function paintWins() {
  const L = S.L, fl = $('#wins'), dk = $('#pins');
  if (!L || !fl) return;
  const big = winsOn();
  $('.call').dataset.pins = String(!big && !!L.wins.length);
  if (!big) { for (const w of L.wins) w.s = ''; layRoom(L, true); return paintChips(L, fl, dk); }
  if (dk._h) { dk._h = ''; dk.innerHTML = ''; for (const n of fl.querySelectorAll('.tab')) n.remove(); }
  const have = new Map([...fl.children].map(n => [n.dataset.w, n])), fresh = [];
  let changed = false;
  for (const w of L.wins) {
    const key = String(w.id), h = winHTML(w);
    let n = have.get(key);
    have.delete(key);
    if (!n) { n = document.createElement('section'); n.className = 'win glass'; n.dataset.w = key; n.dataset.k = w.it.k; n.tabIndex = 0; n.setAttribute('role', 'group'); n.setAttribute('aria-label', `Закреплено: ${tabName(w.it)}. Стрелки двигают окно, вместе с Shift меняют размер`); fl.append(n); fresh.push(w); }
    if (n._h !== h) { n._h = h; n.innerHTML = h; if (w.s) { sizeUp(w); changed = true; } }
    if (!w.s) { firstPlace(L, w); changed = true; }
  }
  if (have.size) changed = true;
  for (const n of have.values()) n.remove();
  if (changed) glideWins(L, () => { const w = fresh.length === 1 ? fresh[0] : null; restWins(L, w && w.own ? w : null); }); else layRoom(L);
  for (const w of fresh) move(winEl(w.id), [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SPRING });
}
// the screen has got another size
function winsFit(L) {
  if (!winsOn() || !L.wins.some(w => w.s)) return layRoom(L, true);
  $('.call')._room = null;
  glideWins(L, () => { for (const w of L.wins) if (w.s) { if (!w.own) { const { slot } = w; w.s = ''; w.slot = slot; firstPlace(L, w, true); } else sizeUp(w); } restWins(L, null); }, { still: true });
}

// ---------- the hand: any place of a window moves it, its edges change its size ----------
document.addEventListener('pointerdown', e => {
  const L = S.L, el = L && e.target.closest && e.target.closest('.win:not(.tab)'), w = el && L.wins.find(x => String(x.id) === el.dataset.w);
  if (!w || !w.s || wdrag || e.target.closest('button') || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (w.z !== winZ) { w.z = ++winZ; el.style.zIndex = String(w.z); }
  const r = e.target.closest('.rz');
  wdrag = { L, w, el, pid: e.pointerId, r: r ? r.dataset.r : '', x0: e.clientX, y0: e.clientY, g: { x: w.x, y: w.y, w: w.w, h: w.h, fs: w.fs }, on: false, f: 0 };
});
document.addEventListener('pointermove', e => {
  const d = wdrag;
  if (!d || e.pointerId !== d.pid) return;
  d.dx = e.clientX - d.x0;
  d.dy = e.clientY - d.y0;
  if (!d.on) {
    if (Math.abs(d.dx) + Math.abs(d.dy) < (d.r ? 2 : 6)) return;
    d.on = true;
    if (pop) closePop();
    d.el.getAnimations().forEach(a => a.cancel());
    try { d.el.setPointerCapture(d.pid); } catch {}
    d.el.classList.add('hold');
    if (d.r) d.el.dataset.r = d.r;
  }
  if (!d.f) d.f = requestAnimationFrame(() => { d.f = 0; if (wdrag === d) (d.r ? stretchWin : carryWin)(d); });
});
function carryWin(d) {
  const { W, H } = winArea(), { w, g } = d;
  w.x = within(g.x + d.dx, 8, W - w.w - 8);
  w.y = within(g.y + d.dy, 8, H - w.h - 8);
  d.el.style.transform = `translate3d(${w.x - g.x}px,${w.y - g.y}px,0)`;
}
// a side changes the width and keeps the letters; the top and the bottom change the letters; a corner changes both
function stretchWin(d) {
  const { W, H } = winArea(), { w, g, r, el } = d, west = r.includes('w'), north = r[0] === 'n', across = /[ew]/.test(r), down = /[ns]/.test(r);
  const nw = across ? within(g.w + (west ? -d.dx : d.dx), WIN.w, west ? g.x + g.w - 8 : W - g.x - 8) : g.w;
  let nh = down ? within(g.h + (north ? -d.dy : d.dy), 70, north ? g.y + g.h - 8 : H - g.y - 8) : H - WIN.edge * 2;
  w.fs = fitWin(el, nw, nh, down ? nw / 12 : g.fs);
  // the smallest letters still need their room
  nh = down ? Math.max(nh, el.offsetHeight) : el.offsetHeight;
  if (down) el.style.height = nh + 'px';
  w.w = nw;
  w.h = nh;
  w.x = west ? g.x + g.w - nw : g.x;
  w.y = north ? g.y + g.h - nh : within(g.y, 8, H - nh - 8);
  layWin(el, w);
}
function dropWin(e) {
  const d = wdrag;
  if (!d || e.pointerId !== d.pid) return;
  wdrag = null;
  if (d.f) { cancelAnimationFrame(d.f); if (d.on) (d.r ? stretchWin : carryWin)(d); }
  if (!d.on) return;
  const { w, el, L } = d;
  // the click that ends the way of a window is not a click on what is in it
  const eat = x => { x.stopPropagation(); x.preventDefault(); };
  window.addEventListener('click', eat, { capture: true, once: true });
  setTimeout(() => window.removeEventListener('click', eat, true), 60);
  el.classList.remove('hold');
  delete el.dataset.r;
  if (S.L !== L || !L.wins.includes(w)) return;
  if (d.r) {
    // the window closes up around its text
    const h0 = el.offsetHeight;
    el.style.height = '';
    const h1 = el.offsetHeight;
    if (d.r[0] === 'n') w.y += h0 - h1;
    w.h = h1;
    if (Math.abs(h0 - h1) > 2) move(el, [{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 360 });
  }
  settleWin(L, w);
}
// a window has got a new place from the student: it stays there or right beside it
function settleWin(L, w) {
  const { W } = winArea();
  w.own = true;
  glideWins(L, () => { w.s = w.x + w.w / 2 < W / 2 ? 'l' : 'r'; w.d = w.s === 'l' ? w.x : W - w.x - w.w; restWins(L, w); });
  keepGeo(w);
}
for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, dropWin);
document.addEventListener('dblclick', e => {
  const L = S.L, el = L && e.target.closest && e.target.closest('.win-h,.rz'), w = el && !e.target.closest('button') && L.wins.find(x => String(x.id) === el.parentNode.dataset.w);
  if (!w || !w.s) return;
  glideWins(L, () => { firstPlace(L, w, true); restWins(L, null); });
  keepGeo(w);
});
document.addEventListener('keydown', e => {
  const L = S.L, el = L && e.target.matches && e.target.matches('.win:not(.tab)') ? e.target : null, w = el && L.wins.find(x => String(x.id) === el.dataset.w), at = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!w || !w.s || !at || e.altKey || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.shiftKey) { const k = at[0] + at[1] > 0 ? 1.08 : 1 / 1.08, nw = within(w.w * k, WIN.w, winArea().W * 0.6); w.fs = within(w.fs * nw / w.w, WIN.min, WIN.max); w.w = nw; sizeUp(w); } else { w.x += at[0] * 28; w.y += at[1] * 28; }
  settleWin(L, w);
});
