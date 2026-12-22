'use strict';
// The small panels of the lesson: a card made for a narrow place, pinned windows, and the notebook with the notes, the
// tasks and the whole talk. On the board a card is large and stands in the middle; here the same card is one column from
// the left edge with thin lines between the rows, so nothing is cut and nothing hangs in the air.

// ---------- a card for a narrow place ----------
const wordy = x => String(x ?? '').replace(/\*/g, '');
// [left, right]: side by side when both are short, otherwise one under the other
const rowsMini = (rows, cls = '') => `<dl class="rw${cls}">${rows.map(([a, b, x = '']) => a === '' ? `<div class="one"><dd>${b}</dd></div>` : `<div${x ? ` class="${x}"` : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const long2 = (a, b) => wordy(a).length > 20 || wordy(b).length > 24 ? 'st' : '';
const lineMini = x => { const m = String(x).match(/^([^→:—()]{1,24}?)\s*(?:→|—|:)\s+(.+)$/); return m ? [txt(m[1]), marked(m[2]), long2(m[1], m[2])] : ['', marked(x)]; };
const partMini = (name, x) => x ? `<div class="mc-p"><small>${name}</small><p>${x}</p></div>` : '';
// o.more: with the explanation; o.add: the words can be put into the student's own list
function miniHTML(it, o = {}) {
  switch (it.k) {
    case 'rule': return rowsMini(it.lines.map(lineMini)) + partMini('Пример', it.example ? txt(it.example) : '') + (o.more ? partMini('Почему так', it.hook ? marked(it.hook) : '') : '');
    case 'table': return `<div class="tw"><table class="n${it.cols.length}"><thead><tr>${it.cols.map(x => `<th>${txt(x)}</th>`).join('')}</tr></thead><tbody>${it.rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'words': return rowsMini(it.words.map(w => [esc(w.en), `${txt(w.ru)}${o.add ? waddHTML(w.en, w.ru) : ''}`, long2(w.en, w.ru)]), ' wd');
    case 'scene': return rowsMini((it.lines || []).map(x => { const [a, b] = sceneRow(x); return [a, b, a ? 'st' : '']; })) + (o.more ? partMini('Обрати внимание', it.hook ? marked(it.hook) : '') : '');
    case 'fix': return `<p class="was">${esc(it.said)}</p><p class="mc-t">${esc(it.correct)}</p>${partMini('Почему так', it.note ? txt(it.note) : '')}`;
    case 'fixes': return rowsMini(it.list.slice().reverse().map(m => [`<s>${esc(m.said)}</s>`, `${esc(m.correct)}${m.note ? `<small>${txt(m.note)}</small>` : ''}`, 'st']), ' fx');
    case 'role': return `<p class="mc-t">${txt(it.scene)}</p>${rowsMini(it.phrases.map(x => ['', esc(x)]))}`;
    default: return boardHTML(it, true);
  }
}
// what the card is and what it is called
const miniName = it => it.k === 'words' ? 'Новые слова' : it.title || tabName(it);
const miniKind = it => it.k === 'words' || it.k === 'fixes' || !it.title ? '' : tabName(it);
// a note on a page of its own: the results of a lesson, all my notes
const noteBox = n => { const it = noteItem(n), k = miniKind(it); return `${k ? `<p class="kick">${k}</p>` : ''}<h3>${titleHTML(miniName(it))}</h3><div class="mc">${miniHTML(it, { more: true, add: true })}</div>`; };
// one line about what is inside, for a card that is closed
function gist(it) {
  if (it.k === 'words') return it.words.map(w => w.en).join(', ');
  if (it.k === 'fixes') return it.list.slice().reverse().map(m => m.correct).join(' · ');
  if (it.k === 'table') return it.rows.map(r => r[0]).join(', ');
  if (it.k === 'rule') { const p = it.lines.map(x => wordy(x).match(/^([^→:—()]{1,24}?)\s*(?:→|—|:)\s+(.+)$/)); return p.every(Boolean) ? p.map(m => `${m[1]} ${m[2]}`).join(' · ') : wordy(it.lines[0]); }
  return wordy((it.lines || [])[0]);
}

// ---------- the notebook: a panel at the side, or a sheet from below on a phone ----------
const pc = () => matchMedia('(min-width:760px)').matches;
const drawerTab = () => { const d = $('#drawer'); return d && !d.hidden && !d._out ? d.dataset.tab : ''; };
const D_TABS = [['notes', 'Конспект'], ['tasks', 'Задания'], ['talk', 'Разговор']];
function openDrawer(tab) {
  const d = $('#drawer'), L = S.L, was = drawerTab(), side = pc();
  if (!d || !L) return;
  openClock(false);
  d._out = null;
  d.dataset.tab = tab;
  d._h = '';
  if (!was) {
    Caps.hide();
    d.hidden = false;
    d.style.transform = '';
    $('#dim').hidden = side;
    move(d, side ? [{ opacity: 0, transform: 'translate3d(28px,0,0) scale(.985)' }, { opacity: 1, transform: 'none' }] : [{ transform: 'translate3d(0,100%,0)' }, { transform: 'none' }], { duration: side ? 520 : 560 });
    if (!side) move($('#dim'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  }
  paintDrawer(true);
  $('.call').dataset.dw = 'true';
  layRoom(L);
  seen(L);
}
// from: how far down the finger has already pulled the sheet
function closeDrawer(from = 0) {
  const d = $('#drawer'), dim = $('#dim'), side = pc();
  if (!drawerTab()) return;
  const a = d._out = move(d, side ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(20px,0,0)' }] : [{ transform: `translate3d(0,${from}px,0)` }, { transform: 'translate3d(0,100%,0)' }], { duration: side ? 220 : 280, easing: from ? 'cubic-bezier(.2,.6,.4,1)' : 'cubic-bezier(.4,0,.8,.4)', fill: 'forwards' });
  if (!dim.hidden) move(dim, [{ opacity: 1 }, { opacity: 0 }], { duration: 280 });
  const end = () => { if (d._out !== a) return; d._out = null; d.hidden = true; dim.hidden = true; if (a) a.cancel(); };
  if (a) a.onfinish = end; else end();
  $('.call').dataset.dw = 'false';
  if (S.L) layRoom(S.L);
}
const isPinned = (L, it) => L.wins.some(w => sameIt(w.it, it));
// a note: closed it shows what is inside in one line, open it is the whole card with what can be done with it
function noteCard(L, n, open) {
  const it = noteItem(n), on = isPinned(L, it), kind = miniKind(it);
  return `<section class="ac nc${open ? ' open' : ''}" data-n="${n.id}"><h3><button data-act="nc" data-v="${n.id}" aria-expanded="${open}"><span class="nc-t">${kind ? `<small>${kind}</small>` : ''}<b>${txt(miniName(it))}</b><span class="nc-s"><span>${txt(gist(it))}</span></span></span><i class="ac-i"></i></button></h3>`
    + `<div class="ac-p"${open ? '' : ' inert'}><div><div class="ac-b"><div class="mc" data-tr>${miniHTML(it, { more: true, add: true })}</div><div class="nc-a"><button class="btn gray" data-act="note-pin" data-v="${n.id}" aria-pressed="${on}">${on ? IC.pinOff : IC.pin}<span>${on ? 'Открепить' : 'Закрепить'}</span></button><button class="btn gray" data-act="note-ask" data-v="${n.id}">${IC.replay}<span>Объяснить</span></button></div></div></div></div></section>`;
}
const blankHTML = (ic, name, x) => `<div class="d-none">${ic}<b>${name}</b><p>${x}</p></div>`;
function notesHTML(L) {
  const mine = L.notes.map(noteById).filter(Boolean).reverse(), past = S.notes.filter(n => !L.notes.includes(n.id)).slice(-30).reverse(), old = [];
  // the newest card is open until the student opens or closes something
  const open = L.nopen === undefined ? (mine[0] || {}).id : L.nopen;
  for (const n of past) { const g = old.find(x => x.t === n.lt); if (g) g.list.push(n); else old.push({ t: n.lt, list: [n] }); }
  return (mine.length ? `<div class="ncs">${mine.map(n => noteCard(L, n, n.id === open)).join('')}</div>` : blankHTML(IC.notes, 'Конспект ведётся сам', 'Правила, таблицы и слова с доски сохраняются здесь, записывать ничего не нужно.'))
    + old.map(g => `<h4 class="d-h">${txt(g.t)}</h4><div class="ncs">${g.list.map(n => noteCard(L, n, n.id === open)).join('')}</div>`).join('');
}
// "She went to Rome." with the right word in the gap, or the task and its answer
function taskRow(it) {
  const s = vis(it).state, ask = it.k === 'q' || it.open, fin = s === 'ok' || s === 'bad', st = ask ? (fin ? 'done' : 'todo') : fin ? s : s === 'try' ? 'try' : 'todo';
  const gap = /_{2,}/.test(it.prompt), mine = String(it.answers ? selText(it, [...it.sel, ...it.bad].sort()) : it.options[it.picked] || it.said || '').trim();
  const p = gapHTML(it.prompt, !ask && fin && gap && it.kind !== 'translate' ? it.answer : '', st === 'ok');
  const sub = st === 'todo' ? 'Ждёт ответа' : st === 'try' ? 'Ещё одна попытка' : st === 'bad' && mine && cmpNorm(mine) !== cmpNorm(it.answer) ? `Твой ответ: ${esc(mine)}` : !ask && !gap && it.answer ? esc(it.answer) : it.kind === 'write' && it.said ? esc(it.said) : '';
  return `<button class="tk ${st}" data-act="tk" data-v="${it.uid}"><i class="tk-i">${st === 'ok' || st === 'done' ? IC.check : st === 'bad' ? IC.x : ''}</i><span><b>${p}</b>${sub ? `<small>${sub}</small>` : ''}${it.img ? `<img class="ink" src="${it.img}" alt="Твой рисунок">` : ''}</span></button>`;
}
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m > 1 && m < 5 && (h < 12 || h > 14) ? b : c; };
function tasksHTML(L) {
  const { pend } = taskStats(L), list = L.taskLog.filter(it => it.uid), real = list.filter(it => it.k === 'task' && !it.open && answered(it));
  if (!list.length) return blankHTML(IC.tasks, 'Заданий пока не было', pend ? `На уроке их будет ${pend}. Здесь останутся все ответы.` : 'Здесь останутся все ответы.');
  const ok = real.filter(it => vis(it).state === 'ok').length;
  return (real.length ? `<p class="d-sum"><b>${ok} из ${real.length}</b> верно</p>` : '') + `<div class="tks">${list.slice().reverse().map(taskRow).join('')}</div>` + (pend ? `<p class="d-more">Впереди ещё ${pend} ${plural(pend, 'задание', 'задания', 'заданий')}</p>` : '');
}
function talkHTML(L) {
  const list = L.log.filter(e => e.x);
  if (!list.length) return blankHTML(IC.chat, 'Здесь будет весь разговор', 'Каждую фразу можно перечитать и перевести.');
  const en = x => /[a-z]{2}/i.test(x);
  return `<div class="d-talk" data-tr>${list.map(e => e.img ? `<img class="ink" src="${e.img}" alt="Мой рисунок">` : e.r !== 't' ? `<p class="s-line">${esc(e.x)}</p>` : `<div class="tl"><p class="t-line" data-id="${e.id}">${esc(e.x)}</p>${en(e.x) ? `<button class="ib sm" data-act="tl-tr" data-v="${e.id}" aria-pressed="${!!(e.tr || e.trBusy) && !e.trHide}" aria-label="Перевод фразы" title="Перевод фразы">${IC.tr}</button>` : ''}${e.trHide ? '' : e.tr ? `<p class="tr">${esc(e.tr)}</p>` : e.trBusy ? skelHTML(1 + Math.min(2, e.x.length / 60 | 0), 'tr') : ''}</div>`).join('')}</div>`;
}
const leftText = L => { const m = Math.max(0, Math.ceil((L.len * 60000 - L.elapsed) / 60000)); return `${m} ${plural(m, 'минута', 'минуты', 'минут')}`; };
function paintDrawer(fresh) {
  const L = S.L, d = $('#drawer'), tab = drawerTab();
  if (!L || !tab) return;
  const body = tab === 'talk' ? talkHTML(L) : tab === 'tasks' ? tasksHTML(L) : notesHTML(L), h = tab + body, i = String(D_TABS.findIndex(x => x[0] === tab)), sum = { notes: L.notes.length, tasks: L.taskLog.filter(answered).length, talk: 0 };
  if (!$('.d-top', d)) d.innerHTML = `<header class="d-top"><i class="d-grab" aria-hidden="true"></i><div class="d-n"><h2>${txt(L.lesson.t)}</h2><p id="d-when"></p></div><button class="ib d-x" data-act="drawer-close" aria-label="Закрыть">${IC.x}</button><div class="seg" role="tablist" data-i="${i}" style="--n:3">${D_TABS.map(([id, x]) => `<button role="tab" data-act="drawer" data-v="${id}">${x}<i></i></button>`).join('')}</div></header><div class="d-body"></div>`;
  if (!$('.d-body', d)._on) { const n = $('.d-body', d); n._on = true; n.addEventListener('scroll', () => tails(n), { passive: true }); }
  drawerWhen();
  const sg = $('.seg', d), nb = $('.d-body', d);
  for (const b of sg.children) { const c = sum[b.dataset.v]; b.setAttribute('aria-selected', String(b.dataset.v === tab)); b.lastElementChild.textContent = c ? String(c) : ''; }
  if (d._h === h) return;
  d._h = h;
  const y = fresh ? 0 : nb.scrollTop, end = fresh || nb.scrollHeight - y - nb.clientHeight < 40, was = !fresh && tab === 'notes' && nb.dataset.tab === tab ? new Map([...nb.querySelectorAll('.nc')].map(n => [n.dataset.n, n.offsetHeight])) : null;
  nb.dataset.tab = tab;
  sg.dataset.i = i;
  nb.innerHTML = body;
  nb.scrollTop = tab === 'talk' && end ? nb.scrollHeight : y;
  if (was) growNotes(nb, was);
  tails(nb);
  if (fresh) [...nb.querySelectorAll('.ncs>*,.tks>*,.d-none,.d-sum,.d-talk')].slice(0, 8).forEach((n, k) => move(n, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 40 * k, fill: 'backwards' }));
}
// what has come or has changed its size does it smoothly
function growNotes(nb, was) {
  if (calmMotion()) return;
  const o = { duration: 620, easing: EASE };
  for (const n of nb.querySelectorAll('.nc')) {
    const h0 = was.get(n.dataset.n), h = n.offsetHeight;
    if (h0 === h) continue;
    n.style.overflow = 'hidden';
    const a = move(n, h0 == null ? [{ height: '0px', opacity: 0, transform: 'scale(.94)', marginBottom: '-10px' }, { opacity: 0, offset: 0.2 }, { height: h + 'px', opacity: 1, transform: 'none', marginBottom: '0px' }] : [{ height: h0 + 'px' }, { height: h + 'px' }], o), end = () => { n.style.overflow = ''; tails(nb); };
    if (a) a.onfinish = a.oncancel = end; else end();
  }
}
function drawerWhen() {
  const L = S.L, p = $('#d-when');
  if (!L || !p) return;
  const x = L.finishing ? 'Урок подходит к концу' : `${stageName(L)} · ещё ${leftText(L)}`;
  if (p.textContent !== x) p.textContent = x;
}
// a sheet on a phone is pulled down by its top
let dpull = null;
document.addEventListener('pointerdown', e => {
  const d = $('#drawer');
  if (pc() || !drawerTab() || !e.target.closest('.d-top') || e.target.closest('button')) return;
  dpull = { id: e.pointerId, y0: e.clientY, y: 0, at: performance.now(), v: 0, d };
});
document.addEventListener('pointermove', e => {
  const p = dpull;
  if (!p || e.pointerId !== p.id) return;
  const y = Math.max(0, e.clientY - p.y0), now = performance.now();
  p.v = p.v * 0.6 + 0.4 * (y - p.y) / Math.max(1, now - p.at);
  p.y = y; p.at = now;
  p.d.style.transform = `translate3d(0,${y}px,0)`;
  $('#dim').style.opacity = String(1 - Math.min(0.9, y / p.d.offsetHeight));
}, { passive: true });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, e => {
  const p = dpull;
  if (!p || e.pointerId !== p.id) return;
  dpull = null;
  p.d.style.transform = '';
  $('#dim').style.opacity = '';
  if (p.y > 110 || (p.v > 0.5 && p.y > 24)) closeDrawer(p.y);
  else if (p.y) move(p.d, [{ transform: `translate3d(0,${p.y}px,0)` }, { transform: 'none' }], { duration: 420 });
});
// the button of the notes comes when there is something to look at
function paintNotes(fresh) {
  const L = S.L, b = $('#c-notes');
  if (!L || !b) return;
  const on = !!(L.notes.length || L.taskLog.some(answered)), first = b.hidden && on;
  b.hidden = !on;
  if (first) move(b, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 640, easing: SPRING });
  else if (fresh && on) move(b, [{ transform: 'none' }, { transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 560 });
  if (fresh) L.nopen = undefined;
  if (drawerTab()) paintDrawer();
}
function paintTasks() { paintNotes(); }
