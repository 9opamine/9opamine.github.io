'use strict';
// The call. The teacher's light stands in the middle, its words are under it, three buttons below. A card comes when the
// teacher speaks about it: the light sinks below the edge of the screen and the card takes the middle. Everything else
// waits behind the small buttons at the top. Each part has its own place, so nothing pushes anything else; what moves,
// moves by transforms.

function renderCall() {
  const L = S.L, t = L.t;
  screenIn('call');
  document.title = `${L.lesson.t} · ${BRAND}`;
  const cb = (act, ic, label, cls = '', attrs = '') => `<button class="cb ${cls}" data-act="${act}" ${attrs}><i>${ic}</i><span>${label}</span></button>`;
  const item = (act, ic, x, v = '') => `<button role="menuitem" data-act="${act}"${v ? ` data-v="${v}"` : ''}><span>${x}</span>${ic}</button>`;
  app.innerHTML = `<div class="call${L.hold ? ' hold' : ''}" style="${tv(t)}" data-type="false" data-card="false" data-pins="false">
    <canvas class="c-light" id="c-light" aria-hidden="true"></canvas>
    <header class="c-top">
      ${progHTML('c-prog', 'Ход урока')}
      ${LOGO}
      <div class="c-acts">
        <button class="ib" id="c-notes" data-act="drawer" data-v="notes" aria-label="Конспект, задания и весь разговор" hidden>${IC.notes}</button>
        ${themeBtn()}
        <button class="ib" id="c-clock" data-act="clock" aria-haspopup="menu" aria-expanded="false" aria-label="Время и пауза"><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle class="ck0" cx="12" cy="12" r="8.5"/><circle class="ck1" id="ck1" cx="12" cy="12" r="8.5" pathLength="100"/><path d="M12 7.8V12l2.8 1.8"/></svg></button>
      </div>
      <div class="menu glass" id="menu" role="menu" hidden><p>Осталось <b id="c-time">${mmss(L.len * 60000)}</b></p>${item('type', IC.kb, 'Написать ответ')}${item('drawer', IC.chat, 'Весь разговор', 'talk')}${item('pause', IC.pause, 'Пауза')}</div>
    </header>
    <section class="pins" id="pins" aria-label="Закреплённые карточки"></section>
    <main class="c-talk" id="c-talk">
      <div class="c-mid">
        <div class="c-orb">${orbHTML(t, 'xl')}</div>
        <section class="board" id="board" aria-label="Доска">
          <div class="b-view" id="b-view"></div>
          <div class="b-bar"><div class="b-dots" id="b-dots" role="tablist" aria-label="Карточки на доске"></div><button class="ib sm" id="b-pin" data-act="pin" hidden>${IC.pin}</button></div>
        </section>
      </div>
      <div class="caps" id="caps" aria-label="${t.ru}"><div class="caps-v" id="caps-v"><div class="caps-l" id="caps-l"></div></div></div>
      <p class="c-hint" id="c-hint" role="status"></p>
      <button class="ib sm" id="c-write" data-act="type" aria-label="Написать ответ" title="Написать ответ">${IC.kb}</button>
    </main>
    <footer class="c-foot">
      <div class="btns" id="btns">
        ${cb('confused', IC.help, 'Непонятно', 'q')}
        ${L.hold ? cb('ptt', `<b class="ring"></b>${IC.mic}`, 'Держи и говори', 'mic', 'id="mic"') : cb('mic', `<b class="ring"></b>${IC.mic}`, 'Микрофон', 'mic', 'id="mic" aria-pressed="true"')}
        ${cb('end', IC.end, 'Завершить', 'end')}
      </div>
      <form class="type" data-form="type" hidden><button class="ib" type="button" data-act="type-close" aria-label="Закрыть">${IC.x}</button><input id="c-text" type="text" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" maxlength="400" aria-label="Ответ текстом"><button class="ib go" type="submit" aria-label="Отправить">${IC.send}</button></form>
    </footer>
    <div class="wins" id="wins"></div>
    <div class="dim" id="dim" data-act="drawer-close" hidden></div>
    <aside class="drawer glass" id="drawer" role="dialog" aria-label="Записи урока" hidden></aside>
    <p class="vh" id="c-say" role="status"></p>
    <div class="veil" id="veil" hidden></div>
  </div>`;
  Caps.start();
  L.orb = window.Orb ? new Orb($('#c-light'), t.o, PREVIEW ? { mode: 'wait', max: PREVIEW === 'mac' ? 6e5 : 4.2e5, half: window.parent.innerWidth < 900 } : { mode: 'wait' }) : null;
  placeLight(true);
  Theme.put();
  paintBoard();
  paintMic();
  paintCaps();
  paintNotes();
}

// where the light stands: a ball in the middle while you only talk. Under a card the ball is so large that only its upper
// edge is seen, an arc right above the words: the card is over it, the talk is under it
function placeLight(now) {
  const L = S.L, call = $('.call'), mid = $('.c-mid');
  if (!L || !L.orb || !L.orb.ok || !mid) return;
  const W = call.clientWidth, H = call.clientHeight;
  const c = call.getBoundingClientRect(), m = mid.getBoundingClientRect();
  if (call.dataset.card === 'true') {
    const b = $('#caps').getBoundingClientRect(), side = b.left > m.right - 1, r = W * 3, top = side ? H - 2 : Math.round(b.top - c.top) - (W < 760 ? 18 : 24);
    return L.orb.place({ x: W / 2, y: top + r, r, g: Math.min(130, 74 + W * 0.03), b: 0, h: 1 }, now);
  }
  const r = Math.round(Math.max(48, Math.min(m.width * 0.29, m.height * 0.35, 150)));
  L.orb.place({ x: m.left - c.left + m.width / 2, y: m.top - c.top + m.height * 0.5, r, g: r * 1.05, b: 1, h: 0 }, now);
}

// ---------- the captions ----------
// The words of the teacher stand in their places before they are heard and light up with the voice, so a line never
// jumps. What is being said now is bright, what has been said is grey. The newest line stays at the bottom; what was
// said before slides up. With the mouse over them the captions open upwards and show the whole talk.
const Caps = {
  v: null, l: null, box: null, open: false, away: false, over: false, t: 0, y: -1, key: '', pad: 0, tail: 0,
  start() {
    const box = this.box = $('#caps'), v = this.v = $('#caps-v');
    this.l = $('#caps-l');
    Object.assign(this, { open: false, away: false, over: false, y: -1, key: '', pad: 0, tail: 0, snap: 0 });
    clearTimeout(this.t);
    this.size();
    const wait = (ms, run) => { clearTimeout(this.t); this.t = setTimeout(run, ms); };
    box.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; this.over = true; wait(450, () => this.show()); });
    box.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; this.over = false; wait(420, () => { if (!pop) this.hide(); }); });
    v.addEventListener('wheel', e => { if (e.deltaY < 0 && !this.open) { clearTimeout(this.t); this.show(); } }, { passive: true });
    v.addEventListener('scroll', () => { if (this.open) this.away = v.scrollHeight - v.scrollTop - v.clientHeight > 30 + this.below(); }, { passive: true });
    // on a phone: pulling the captions down opens the talk
    let y0 = null;
    box.addEventListener('touchstart', e => { y0 = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    box.addEventListener('touchmove', e => { if (y0 != null && e.touches[0].clientY - y0 > 26) { y0 = null; openDrawer('talk'); } }, { passive: true });
  },
  // under a card the words begin at the top of their place, right below the arc; without a card they stand at its bottom
  get high() { return !this.open && $('.call').dataset.card === 'true'; },
  // room above the first line and below the last one, so that even one line can stand where it should
  size() {
    const { v, l, box } = this;
    if (!v || !v.isConnected) return;
    const inner = l.scrollHeight - this.pad - this.tail;
    this.pad = this.open ? Math.max(0, v.clientHeight - inner) : v.clientHeight;
    this.tail = this.high ? box.clientHeight : 0;
    l.style.paddingTop = this.pad + 'px';
    l.style.paddingBottom = this.tail + 'px';
    if (!this.away) v.scrollTop = this.end();
  },
  // the bottom of the last word that has been heard
  bottom() {
    const L = S.L, t = L && L.turn, l = this.l, el = t && !t.done && t.el && t.el.isConnected ? t.el : null;
    let b = l.scrollHeight - this.tail;
    if (el) { const s = el._w[el._on - 1]; b = s ? s.offsetTop + s.offsetHeight : el.offsetTop; }
    const last = el || l.lastElementChild;
    return this.tail && last ? Math.max(b, last.offsetTop + this.box.clientHeight - 3) : b;
  },
  end() { return Math.max(0, this.bottom() - this.v.clientHeight); },
  below() { return Math.max(0, this.l.scrollHeight - this.tail - this.bottom()); },
  // changes the lines and slides them smoothly to where they belong
  glide(change) {
    const { v, l } = this, ref = l.lastElementChild, a = ref ? ref.offsetTop - v.scrollTop : 0;
    if (change) change();
    if (!this.away) v.scrollTop = this.end();
    this.trim();
    const on = ref && ref.isConnected ? ref : null, d = on ? a - (on.offsetTop - v.scrollTop) : 0;
    if (Math.abs(d) > 1 && Math.abs(d) < 600) move(l, [{ transform: `translate3d(0,${d}px,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: 620, composite: 'add' });
  },
  // the top edge never cuts a line in half: it moves down to a whole line. When the student has answered, what does not
  // fit above the answer is not shown at all
  trim() {
    const { v, l, box } = this, top = v.scrollTop + v.clientHeight - box.clientHeight, lh = parseFloat(getComputedStyle(l).lineHeight) || 30, last = l.lastElementChild;
    let snap = 0;
    for (const el of this.open ? [] : l.children) {
      const y = el.offsetTop, h = el.offsetHeight, part = y < top - 1 && y + h > top;
      el.classList.toggle('cut', el !== last && y < top - 1);
      if (part && el === last) snap = Math.max(0, Math.min(box.clientHeight, y + Math.ceil((top - y - 1) / lh) * lh - top));
    }
    if (this.snap !== snap) { this.snap = snap; v.style.setProperty('--snap', Math.round(snap) + 'px'); }
  },
  show() {
    const { v } = this;
    if (this.open || !v || !v.isConnected || this.end() + v.clientHeight - this.box.clientHeight <= this.pad + 6) return;
    this.open = true;
    this.trim();
    $('#c-talk').classList.add('open');
    $('.call').dataset.talk = 'true';
    this.size();
  },
  hide() {
    clearTimeout(this.t);
    if (!this.open) return;
    this.open = false;
    this.away = false;
    $('#c-talk').classList.remove('open');
    delete $('.call').dataset.talk;
    this.glide(() => this.size());
  }
};
function capItem(r) {
  const el = document.createElement('div');
  el.className = r === 't' ? 'm-t' : 'm-s';
  el.innerHTML = r === 't' ? '<p class="t-line" data-tr></p>' : '<button class="bub" type="button" data-act="fix" disabled></button>';
  el._w = [];
  el._on = 0;
  return el;
}
// the first n words are heard
function light(el, n) {
  for (let k = 0; el._on < n && el._on < el._w.length; k++) { const s = el._w[el._on++]; if (k) s.style.transitionDelay = k * 34 + 'ms'; s.classList.add('on'); }
  // the thought that is being said stays bright, the ones before it go grey
  const q = el._on ? el._w[el._on - 1]._q : 0;
  if (el._q !== q) { el._q = q; for (const s of el._w) s.classList.toggle('past', s._q < q); }
}
const STOP = /[.!?…]["»”')\]]*$/;
function drawTurn(t) {
  const el = t.el, p = el.firstChild, sp = el._w, cut = t.done && t.state === 'cut', ws = cut ? t.words.filter(w => w.t < t.stopAt - 0.05) : t.words;
  let q = 0, len = 0;
  ws.forEach((w, i) => {
    let s = sp[i];
    if (!s) { s = document.createElement('span'); s.className = 'w'; sp.push(s); p.append(s, ' '); }
    // a thought is a sentence of four words or more; "Отлично!" goes with what follows it
    s._q = q;
    if (++len > 3 && !w.gap && STOP.test(w.x)) { q++; len = 0; }
    const x = cut && i === ws.length - 1 && t.words.length > ws.length ? w.x.replace(/[,.;:–—-]+$/, '') + '…' : w.x;
    if (s._x === x) return;
    s._x = x;
    if (w.gap) s.innerHTML = `<i class="bl">___</i>${esc(x.slice(3))}`; else s.textContent = x;
  });
  while (sp.length > ws.length) { const s = sp.pop(); if (s.nextSibling) s.nextSibling.remove(); s.remove(); }
  el._on = Math.min(el._on, sp.length);
  if (t.done) light(el, sp.length);
}
// a line from long ago needs no words of its own
function drawOld(e) {
  const el = e.el;
  if (el._w.length || el._x !== e.x) { el._w = []; el._on = 0; el._x = e.x; el.firstChild.innerHTML = esc(e.x).replace(/_{2,}/g, '<i class="bl">___</i>'); }
}
function drawTr(e, el) {
  const h = e.trBusy ? 'Перевожу…' : e.wantTr ? 'Переведу, когда договорит…' : e.tr && !e.trHide ? e.tr : '';
  if (el._tr === h || (!h && !el._tr)) return;
  el._tr = h;
  let p = el.children[1];
  if (!h) { if (p) p.remove(); return; }
  if (!p) { p = document.createElement('p'); p.className = 'tr'; el.append(p); move(p, [{ opacity: 0 }, { opacity: 1 }]); }
  p.textContent = h;
  p.classList.toggle('wait', !e.tr);
}
function drawSay(el, x, last, id) {
  const b = el.firstChild;
  if (el._x !== x) { const was = el._x; el._x = x; b.textContent = x; if (was) move(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); }
  b.disabled = !last;
  if (id) b.setAttribute('aria-label', `${x}. Исправить, если преподаватель услышал не так`);
}
const capsKey = L => { const t = L.turn, u = L.utt; return `${L.seq}.${L.log.length}.${t && !t.gone ? `${t.born}${t.done ? 'd' : ''}${t.words.length}` : ''}.${u ? `${u.at}${u.over ? 'o' : ''}${u.done ? 'd' : ''}${u.text.length}${u.junk ? 'j' : ''}` : ''}`; };
function paintCaps() {
  const L = S.L, l = Caps.l;
  if (!L || !l || !l.isConnected) return;
  Caps.key = capsKey(L);
  const t = L.turn && !L.turn.gone ? L.turn : null;
  Caps.glide(() => {
    const els = [], log = L.log.filter(e => e.x).slice(-160), n = log.length;
    // what is being said now stands out, with the student's words it answers; older lines are quieter
    let from = -1;
    log.forEach((e, i) => { if (e.r === 't') from = i; });
    if (t && !t.done && t.words.length) from = t.log ? log.indexOf(t.log) : n;
    if (from > 0 && log[from - 1] && log[from - 1].r === 's') from--;
    const mine = lastS(L);
    log.forEach((e, i) => {
      if (!e.el) e.el = capItem(e.r);
      const el = e.el;
      if (e.r === 't') {
        const p = el.firstChild;
        if (p.dataset.id !== e.id) p.dataset.id = e.id;
        if (e.turn && n - i > 8 && !Caps.open) e.turn = null;
        if (e.turn) { e.turn.el = el; drawTurn(e.turn); } else drawOld(e);
        drawTr(e, el);
      } else drawSay(el, e.x, e === mine, e.id);
      el.classList.toggle('old', i < from);
      els.push(el);
    });
    if (t && !t.log && (t.words.length || t.len)) { if (!t.el) t.el = capItem('t'); drawTurn(t); els.push(t.el); }
    // only what has changed moves in the page
    let prev = null;
    for (const el of els) {
      const want = prev ? prev.nextElementSibling : l.firstElementChild;
      if (want !== el) { const fresh = !el.isConnected; l.insertBefore(el, want); if (fresh && el.className.includes('m-s')) move(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 360 }); }
      prev = el;
    }
    while (prev ? prev.nextElementSibling : l.firstElementChild) (prev ? prev.nextElementSibling : l.firstElementChild).remove();
  });
  paintHint();
  if (drawerTab() === 'talk') paintDrawer();
}
// the student is right about what they have said: while an answer can still be taken back, the line shows what was heard
function redoLine(L) {
  const c = lastDone(L, null), it = c && c.it;
  if (!it || c.by === 'tap' || it.v || it.talk || (it.k === 'q' ? L.stage !== 'test' : it.state === 'ok' || Date.now() - c.at > 15000)) return '';
  const x = String(it.options[it.picked] || (c.log && c.log.x) || '').trim().replace(/[.!?]+$/, '');
  // on a narrow screen the words give way, never the button
  return `<span class="heard">${x ? `Услышано «<span>${esc(x.length > 44 ? x.slice(0, 42).replace(/\s+\S*$/, '') + '…' : x)}</span>».` : 'Ответ записан.'} <button class="tlink" data-act="redo">Исправить</button></span>`;
}
// one quiet line under the captions, always in the same place: only what the student has to know now
let tip = null;
function toast(x, ms = 2800) { const o = tip = { x, till: Date.now() + ms }; paintHint(); setTimeout(() => { if (tip === o) { tip = null; paintHint(); } }, ms); }
function paintHint() {
  const L = S.L, el = $('#c-hint');
  if (!L || !el) return;
  const it = L.front, open = isTask(it) && !answered(it), said = L.log.length, was = redoLine(L);
  const h = L.failed || L.paused ? ''
    : !Live.ready ? (Live.everReady ? 'Связь прервалась, переподключаюсь…' : L.prep ? 'Готовлю урок…' : 'Соединяю…')
    : tip ? esc(tip.x)
    : L.finishing || L.ending ? 'Подводим итоги…'
    : !L.hold && !L.mic ? 'Микрофон выключен. <button class="tlink" data-act="type">Написать ответ</button>'
    : L.hold && said < 5 ? 'Держи кнопку, пока говоришь'
    : was ? was
    : said < 2 ? 'Просто говори, как по телефону'
    : open && it.options.length && L.taskLog.length < 2 ? 'Скажи ответ или нажми на него'
    : !S.trSeen && said < 14 ? 'Нажми на слово, чтобы увидеть перевод' : '';
  if (el._h === h) return;
  el._h = h;
  el.innerHTML = h;
  move(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
}
const paintStatus = () => paintHint();

// ---------- the board: the card the teacher speaks about ----------
const CARD_KIND = { rule: 'Правило', table: 'Таблица', words: 'Слова', fix: 'Исправление', level: 'Уровень', goal: 'Цель', role: 'Диалог', sum: 'Итоги', scene: 'Сценка' };
const TASK_KIND = { choose: 'Выбери', fill: 'Вставь слово', translate: 'Переведи', fix: 'Найди ошибку', answer: 'Ответь' };
const tabName = it => it.k === 'task' ? 'Задание' : it.k === 'q' ? 'Тест' : it.own ? 'Об уроке' : CARD_KIND[it.k] || 'Карточка';
// "Past Simple: irregular verbs" -> the name, the rest quieter under it
function titleHTML(x) {
  const m = String(x).match(/^(.{2,40}?)\s*:\s+(.+)$/);
  return m ? `${txt(m[1])}<span class="soft"><span class="vh">: </span>${txt(m[2])}</span>` : txt(x);
}
const marked = x => txt(x).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>').replace(/\*/g, '');
// rules, scenes and words stand on one axis: the label on its left, the text on its right
const rowsHTML = (rows, cls = '') => `<dl class="pr${cls}">${rows.map(([a, b, c]) => `<dt>${a}</dt><dd${c ? ` class="${c}"` : ''}>${b}</dd>`).join('')}</dl>`;
function linesHTML(lines) {
  // two columns only when every line has a short name of its own; otherwise the lines stay sentences
  const r = lines.map(x => String(x).match(/^([^→:—()]{1,18}?)\s*(?:→|—|:)\s+(.+)$/));
  return r.length < 2 || r.some(m => !m) ? `<ul class="ls">${lines.map(x => `<li>${txt(x)}</li>`).join('')}</ul>` : rowsHTML(r.map(m => [txt(m[1]), txt(m[2])]), r.every(m => m[1].length <= 22 && m[2].length <= 22) ? ' ax' : '');
}
function sceneRow(x) {
  const s = String(x).trim(), m = s.match(/^([^:()]{1,24}):\s*(.+)$/);
  return m ? [esc(m[1].trim()), marked(m[2])] : ['', marked(s.replace(/^\((.*)\)$/, '$1')), 'q'];
}
const hookHTML = h => h ? `<p class="note">${marked(h)}</p>` : '';
// "She ___ to work." with a line for the gap; after the answer the gap holds the right words
const gapHTML = (p, fill, ok) => esc(p).replace(/_{2,}/g, () => fill ? `<b class="fill${ok ? ' ok' : ''}">${esc(fill)}</b>` : '<span class="blank" role="img" aria-label="пропуск"></span>');
// a Russian sentence is a task to translate, so its words are not taken for English ones
const kickOf = it => it.k !== 'task' ? '' : it.review ? 'Повторим' : it.kind === 'translate' || it.kind === 'fix' || it.kind === 'answer' ? TASK_KIND[it.kind] : '';
function boardHTML(it, copy) {
  const s = isTask(it) ? vis(it) : it, fin = s.state === 'ok' || s.state === 'bad', kick = kickOf(it), head = kick ? `<p class="kick">${kick}</p>` : '';
  switch (it.k) {
    case 'rule': return `<h3>${titleHTML(it.title)}</h3>${linesHTML(it.lines)}${it.example ? `<p class="ex">${txt(it.example)}</p>` : ''}${hookHTML(it.hook)}`;
    case 'scene': return `${it.title ? `<h3>${txt(it.title)}</h3>` : ''}${rowsHTML((it.lines || []).map(sceneRow), ' sc')}`;
    case 'table': return `<h3>${titleHTML(it.title)}</h3><div class="tw"><table><thead><tr>${it.cols.map(x => `<th>${txt(x)}</th>`).join('')}</tr></thead><tbody>${it.rows.map(r => `<tr>${r.map(x => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'task': case 'q': {
      const show = it.k === 'task' && !it.open && it.answer, ok = s.state === 'ok', fill = show && fin && /_{2,}/.test(it.prompt) && it.kind !== 'translate' ? it.answer : '';
      const opts = it.options.length ? `<div class="opts${it.options.every(o => o.length <= 14) ? ' ln' : ''}${show && fin ? ' over' : ''}">${it.options.map((o, i) => {
        const right = fin && it.k === 'task' && it.answer && cmpNorm(o) === cmpNorm(it.answer), wrong = !right && it.k === 'task' && (fin || s.state === 'try') && s.picked === i;
        return `<button class="opt${right ? ' right' : wrong ? ' wrong' : ''}" ${copy ? 'tabindex="-1" disabled' : `data-act="opt" data-v="${it.uid}:${i}"`} aria-pressed="${s.picked === i}"${!copy && (fin || wrong) ? ' disabled' : ''}>${esc(o)}</button>`;
      }).join('')}</div>` : '';
      return `${head}<p class="tp${it.prompt.length > 70 ? ' long' : ''}">${gapHTML(it.prompt, fill, ok)}</p>${opts}`
        + (s.state === 'try' && it.hint ? `<p class="note">${txt(it.hint)}</p>` : '')
        + (show && fin && !fill ? `<p class="ans${ok ? ' ok' : ''}">${esc(it.answer)}</p>` : '');
    }
    case 'level': return `<p class="lv">${esc(it.level)}</p>${it.strengths ? `<p class="can">${txt(it.strengths)}</p>` : `<p class="can">${LV_NAME[it.level] || ''}</p>`}`;
    case 'words': return rowsHTML(it.words.map(w => [esc(w.en), copy ? txt(w.ru) : txt(w.ru).replace(/\S*$/, x => `<span class="nw">${x}${waddHTML(w.en, w.ru)}</span>`)]), ' ax wd');
    case 'fix': return `<p class="was">${esc(it.said)}</p><p class="tp">${esc(it.correct)}</p>${it.note ? `<p class="note">${txt(it.note)}</p>` : ''}`;
    case 'goal': return `<p class="can big">${txt(it.goal)}</p>`;
    case 'role': return `<p class="can big">${txt(it.scene)}</p>${it.start ? `<p class="ex">«${txt(it.start)}»</p>` : ''}${it.phrases.length ? `<ul class="ls">${it.phrases.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
    case 'sum': {
      const L = S.L;
      if (!L) return '';
      const { done } = taskStats(L), fx = L.mistakes.slice(-3);
      return `<p class="can big">${done ? `${L.right} из ${done} заданий верно` : 'Подводим итоги'}</p>${fx.length ? rowsHTML(fx.map(m => [`<s>${esc(m.said)}</s>`, esc(m.correct)]), ' ax') : ''}`;
    }
    default: return '';
  }
}
const flipKey = n => n.className.split(' ')[0] || n.tagName;
// new content in the same card: what stays glides to its new place, what is new appears, and the right word flies from
// the answer into the gap
function swap(box, html) {
  const was = new Map([...box.children].map(n => [flipKey(n), n.getBoundingClientRect().top])), had = !!$('.fill', box);
  box.innerHTML = html;
  for (const n of box.children) {
    const y = was.get(flipKey(n)), d = y == null ? 0 : y - n.getBoundingClientRect().top;
    if (y == null) move(n, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 460 });
    else if (Math.abs(d) > 1) move(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 460 });
  }
  const f = $('.fill', box), o = $('.opt.right', box), op = $('.opts.over', box);
  if (f && !had) {
    const a = o && o.getBoundingClientRect(), b = f.getBoundingClientRect();
    move(f, a ? [{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(.62)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 760, easing: SPRING });
  }
  if (op && !had) move(op, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
}
const tails = n => { if (n && n.isConnected) { n.classList.toggle('tail', n.scrollHeight - n.scrollTop - n.clientHeight > 8); n.classList.toggle('head', n.scrollTop > 8); } };
function paintBoard() {
  const L = S.L, box = $('#b-view');
  if (!L || !box) return;
  const it = frontOf(L), cur = box._cur, call = $('.call'), pin = $('#b-pin');
  if (call.dataset.card !== String(!!it)) { call.dataset.card = String(!!it); placeLight(); Caps.glide(() => Caps.size()); }
  $('#board').inert = !it;
  paintDots(L, it);
  paintStages();
  pin.hidden = !it || isTask(it) || it.k === 'sum' || it.k === 'level' || it.k === 'goal' || !!it.own;
  if (it) { const on = L.wins.some(w => sameIt(w.it, it)); pin.dataset.v = String(it.uid); pin.setAttribute('aria-pressed', String(on)); pin.title = on ? 'Открепить' : 'Закрепить, чтобы оставалось на виду'; pin.setAttribute('aria-label', pin.title); }
  const html = it ? boardHTML(it) : '';
  if (cur && cur._it === it) {
    if (cur._h !== html) { cur._h = html; swap(cur.firstChild, html); tails(cur); }
  } else {
    if (cur) {
      box._cur = null;
      cur.setAttribute('aria-hidden', 'true');
      const out = move(cur, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
      if (out) out.onfinish = () => cur.remove(); else cur.remove();
      // a card that was still leaving goes at once
      for (const n of [...box.children]) if (n !== cur) n.remove();
    }
    if (it) {
      const el = document.createElement('div');
      el.className = `slide k-${it.k}`;
      el.tabIndex = -1;
      el._it = it;
      el._h = html;
      el.innerHTML = `<div class="bd" data-tr>${html}</div>`;
      el.addEventListener('scroll', () => tails(el), { passive: true });
      box.append(el);
      box._cur = el;
      tails(el);
      move(el, [{ opacity: 0, transform: 'translate3d(0,26px,0) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: cur ? 120 : 200, fill: 'backwards' });
    }
  }
  paintWins();
  paintHint();
}
// more than one card: dots under them, as under the pages of a phone
function paintDots(L, it) {
  const bar = $('#b-dots'), list = L.peek ? [...L.view, L.peek] : L.view, h = list.length > 1 ? list.map(x => `<button type="button" role="tab" data-act="tab" data-v="${x.uid}" aria-label="${esc(tabName(x))}" title="${esc(tabName(x))}"></button>`).join('') : '';
  if (bar._h !== h) { bar._h = h; bar.innerHTML = h; }
  for (const b of bar.children) b.setAttribute('aria-selected', String(!!it && b.dataset.v === String(it.uid)));
}
// a right answer: the teacher's light turns green for a moment
function cheer(ok) {
  const L = S.L;
  if (!L) return;
  if (ok && L.orb && L.orb.flash) L.orb.flash();
  $('#c-say').textContent = ok ? 'Верно' : 'Неверно';
}

// ---------- the top: one line that fills as the lesson goes on, the time behind the clock ----------
// Each step counts by its minutes. Inside a step the line follows the clock, in the test the questions, and it never
// goes back.
const TRIAL_PART = { hello: 2, test: 4, level: 0.8, demo: 2.4, questions: 1 };
const stageName = L => (stageList(L).find(x => x[0] === L.stage) || ['', ''])[1];
function lessonPart(L) {
  if (L.finishing) return 1;
  const list = stageList(L), cur = Math.max(0, list.findIndex(x => x[0] === L.stage)), min = id => (L.trial ? TRIAL_PART[id] : stepMin(L, id)) || 1;
  const all = list.reduce((n, x) => n + min(x[0]), 0), done = list.slice(0, cur).reduce((n, x) => n + min(x[0]), 0), id = list[cur][0];
  const part = id === 'test' ? L.tested.length / TEST_LEN : (L.elapsed - L.stageAt) / 60000 / min(id);
  return (done + min(id) * Math.max(0, Math.min(0.94, part))) / all;
}
function paintStages() {
  const L = S.L, el = $('#c-prog');
  if (!L || !el) return;
  L.part = Math.max(L.part || 0, lessonPart(L));
  setProg(el, L.part, stageName(L));
}
function paintTimer(left) {
  const el = $('#c-time'), L = S.L;
  if (!el || !L) return;
  const s = mmss(left), k = Math.max(0, Math.min(100, Math.round(left / (L.len * 600)))), c = $('#ck1');
  if (el.textContent !== s) el.textContent = s;
  if (c._k !== k) { c._k = k; c.style.strokeDashoffset = String(100 - k); }
  paintStages();
}
function openClock(on) {
  const m = $('#menu'), b = $('#c-clock');
  if (!m || m.hidden === !on) return;
  b.setAttribute('aria-expanded', String(on));
  if (on) { m.hidden = false; move(m, [{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SPRING }); } else {
    const a = move(m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 160 });
    if (a) a.onfinish = () => { m.hidden = true; }; else m.hidden = true;
  }
}
function paintMic() {
  const L = S.L, m = $('#mic');
  if (!L || !m) return;
  const lab = m.lastElementChild;
  if (L.hold) { m.classList.toggle('on', !!L.ptt); lab.textContent = L.ptt ? 'Говори' : 'Держи и говори'; return; }
  m.setAttribute('aria-pressed', String(L.mic));
  m.setAttribute('aria-label', L.mic ? 'Выключить микрофон' : 'Включить микрофон');
  const h = `<b class="ring"></b>${L.mic ? IC.mic : IC.micOff}`, i = m.firstElementChild;
  if (i._h !== h) { i._h = h; i.innerHTML = h; lab.textContent = L.mic ? 'Микрофон' : 'Включить'; }
}
// ---------- the student types instead of speaking ----------
function openType(prefill = '', mode = 'say') {
  const L = S.L, f = $('[data-form=type]'), call = $('.call');
  if (!L || !f) return;
  openClock(false);
  L.typing = mode;
  f.hidden = false;
  call.dataset.type = 'true';
  const i = $('#c-text');
  i.value = prefill;
  i.placeholder = mode === 'fix' ? 'Как было на самом деле?' : 'Напиши ответ';
  i.focus();
  move(f, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SPRING });
}
function closeType() {
  const f = $('[data-form=type]'), call = $('.call');
  if (S.L) S.L.typing = '';
  if (!f || f.hidden) return;
  f.hidden = true;
  call.dataset.type = 'false';
  move($('#btns'), [{ opacity: 0, transform: 'scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 320 });
}

// ---------- the notes: a panel at the side, or a sheet from below on a phone ----------
const pc = () => matchMedia('(min-width:760px)').matches, wide = () => matchMedia('(min-width:1240px)').matches;
const drawerTab = () => { const d = $('#drawer'); return d && !d.hidden && !d._out ? d.dataset.tab : ''; };
function openDrawer(tab) {
  const d = $('#drawer'), was = drawerTab(), side = pc();
  if (!d || !S.L) return;
  openClock(false);
  d._out = null;
  d.dataset.tab = tab;
  d._h = '';
  if (!was) {
    Caps.hide();
    d.hidden = false;
    $('#dim').hidden = side;
    move(d, side ? [{ opacity: 0, transform: 'translate3d(28px,0,0) scale(.985)' }, { opacity: 1, transform: 'none' }] : [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: side ? 520 : 560 });
    if (!side) move($('#dim'), [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  }
  paintDrawer(true);
  seen(S.L);
}
function closeDrawer() {
  const d = $('#drawer'), dim = $('#dim'), side = pc();
  if (!drawerTab()) return;
  const a = d._out = move(d, side ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(20px,0,0)' }] : [{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: side ? 220 : 280, easing: 'cubic-bezier(.4,0,.8,.4)' });
  if (!dim.hidden) move(dim, [{ opacity: 1 }, { opacity: 0 }], { duration: 280 });
  const end = () => { if (d._out !== a) return; d._out = null; d.hidden = true; dim.hidden = true; };
  if (a) a.onfinish = end; else end();
}
function tasksHTML(L) {
  const { pend } = taskStats(L), list = L.taskLog.filter(it => it.uid);
  const row = it => {
    const s = vis(it).state, st = s === 'ok' ? 'ok' : s === 'bad' ? (it.k === 'q' || it.open ? 'done' : 'bad') : 'todo';
    return `<button class="d-row tk ${st}" data-act="tk" data-v="${it.uid}"><span class="d-t">${esc(String(it.prompt).replace(/_{2,}/g, '…'))}</span>${st === 'ok' || st === 'done' ? IC.check : ''}</button>`;
  };
  return (list.length ? list.map(row).join('') : '<p class="d-empty">Заданий пока не было.</p>') + (pend ? `<p class="d-empty">Впереди ещё ${pend}</p>` : '');
}
function notesHTML(L) {
  const all = L.notes.map(noteById).filter(Boolean), mine = [...all.filter(n => n.k !== 'words'), ...all.filter(n => n.k === 'words')], past = S.notes.filter(n => !L.notes.includes(n.id)).slice(-30).reverse();
  const row = n => `<button class="d-row" data-act="note" data-v="${n.id}"><span class="d-t">${esc(n.title)}<small>${KIND[n.k] || ''}${n.lesson !== L.lesson.key ? ' · ' + esc(n.lt) : ''}</small></span></button>`;
  return (mine.length ? mine.map(row).join('') : '<p class="d-empty">Правила, таблицы и слова с урока сохраняются сюда сами.</p>') + (past.length ? `<p class="d-h">Прошлые уроки</p>${past.map(row).join('')}` : '');
}
function talkHTML(L) {
  const list = L.log.filter(e => e.x);
  if (!list.length) return '<p class="d-empty">Здесь будет весь разговор.</p>';
  return `<div class="d-talk" data-tr>${list.map(e => e.r === 't' ? `<p class="t-line" data-id="${e.id}">${esc(e.x)}</p>${e.tr && !e.trHide ? `<p class="tr">${esc(e.tr)}</p>` : ''}` : `<p class="s-line">${esc(e.x)}</p>`).join('')}</div>`;
}
const D_TABS = [['notes', 'Конспект'], ['tasks', 'Задания'], ['talk', 'Разговор']];
function paintDrawer(fresh) {
  const L = S.L, d = $('#drawer'), tab = drawerTab();
  if (!L || !tab) return;
  const body = tab === 'talk' ? talkHTML(L) : tab === 'tasks' ? tasksHTML(L) : notesHTML(L), h = tab + body, i = String(D_TABS.findIndex(x => x[0] === tab));
  if (d._h === h) return;
  d._h = h;
  if (!$('.d-top', d)) d.innerHTML = `<header class="d-top"><div class="seg" role="tablist" data-i="${i}" style="--n:3">${D_TABS.map(([id, x]) => `<button role="tab" data-act="drawer" data-v="${id}">${x}</button>`).join('')}</div><button class="ib" data-act="drawer-close" aria-label="Закрыть">${IC.x}</button></header><div class="d-body"></div>`;
  const sg = $('.seg', d), nb = $('.d-body', d), y = fresh ? 0 : nb.scrollTop, end = fresh || nb.scrollHeight - y - nb.clientHeight < 40;
  sg.dataset.i = i;
  for (const b of sg.children) b.setAttribute('aria-selected', String(b.dataset.v === tab));
  nb.innerHTML = body;
  nb.scrollTop = tab === 'talk' && end ? nb.scrollHeight : y;
  if (fresh) move(nb, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
}
// the button of the notes comes when there is something to look at
function paintNotes(fresh) {
  const L = S.L, b = $('#c-notes');
  if (!L || !b) return;
  const on = !!(L.notes.length || L.taskLog.some(answered)), first = b.hidden && on;
  b.hidden = !on;
  if (first) move(b, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 640, easing: SPRING });
  else if (fresh && on) move(b, [{ transform: 'none' }, { transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 560 });
  if (drawerTab() === 'notes') paintDrawer();
}
function paintTasks() { paintNotes(); if (drawerTab() === 'tasks') paintDrawer(); }

// ---------- pinned cards: at the side on a wide screen, or windows that go where the student puts them ----------
const sameIt = (a, b) => a === b || !!(a && b && a.id != null && a.id === b.id && a.k === b.k);
let winSeq = 0, winZ = 10, wdrag = null;
function clampGeo(g, rh) {
  // rh: how tall the window really is when its height follows its content
  const call = $('.call'), W = call ? call.clientWidth : window.innerWidth, H = call ? call.clientHeight : window.innerHeight;
  const w = Math.max(Math.min(240, W - 16), Math.min(g.w || 320, W - 16));
  const h = g.h ? Math.max(120, Math.min(g.h, H - 16)) : 0, tall = Math.min(h || rh || 60, H - 16);
  return { x: Math.round(Math.max(8, Math.min(g.x, W - w - 8))), y: Math.round(Math.max(8, Math.min(g.y, H - tall - 8))), w: Math.round(w), h: Math.round(h) };
}
const onShelf = (L, it) => wide() ? L.wins.find(w => w.docked && sameIt(w.it, it)) : null;
function pinBoard(v) {
  const L = S.L, it = L && (L.peek && String(L.peek.uid) === String(v) ? L.peek : L.view.find(x => String(x.uid) === String(v)));
  if (!it) return;
  const have = L.wins.find(w => sameIt(w.it, it));
  if (have) return closeWin(have.id);
  const from = $('#b-view')._cur, r0 = from && from.firstChild.getBoundingClientRect();
  if (L.wins.length >= 3) L.wins = L.wins.slice(1);
  const w = { id: ++winSeq, it, docked: true, min: false, z: ++winZ, ...winPlace(L) };
  L.wins.push(w);
  // the middle goes back to the open task, or to the teacher
  const task = L.view.find(x => x !== it && isTask(x) && !answered(x));
  L.peek = null;
  L.front = task || null;
  paintBoard();
  // the card flies from the middle to its new place
  const el = winEl(w.id) || $(`.chip[data-v="${w.id}"]`), r1 = el && el.getBoundingClientRect();
  if (r0 && r1) { el.getAnimations().forEach(a => a.cancel()); move(el, [{ transform: `translate(${r0.left + r0.width / 2 - r1.left - r1.width / 2}px,${r0.top + r0.height / 2 - r1.top - r1.height / 2}px) scale(1.15)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 760, easing: SPRING }); }
}
// the first window stands where the student left the last one, the next ones beside it: left, right, a little lower
function winPlace(L) {
  const W = $('.call').clientWidth, g = S.wgeo && typeof S.wgeo === 'object' ? S.wgeo : null, n = L.wins.filter(w => !(w.docked && wide())).length, w = Math.min(g && g.w || 320, W - 28);
  if (g) return clampGeo({ x: g.x + n * 24, y: g.y + n * 24, w, h: g.h || 0 });
  return clampGeo({ x: n % 2 ? W - w - 14 : 14, y: 84 + (n >> 1) * 48, w, h: 0 });
}
const winEl = id => $(`.win[data-w="${id}"]`);
function closeWin(id) {
  const L = S.L, el = winEl(id);
  if (!L) return;
  const done = () => { L.wins = L.wins.filter(w => w.id !== id); if (S.L === L) paintBoard(); }, a = move(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 180, fill: 'forwards' });
  if (a) a.onfinish = done; else done();
}
// a pinned card the teacher speaks about
const glow = id => move(winEl(id) || $(`.chip[data-v="${id}"]`), [{ transform: 'none' }, { transform: 'scale(1.035)' }, { transform: 'none' }], { duration: 900 });
function winMin(id) { const L = S.L, w = L && L.wins.find(x => x.id === id); if (w) { w.min = !w.min; paintWins(); } }
// from the side into a window and back: the card flies between the two places
function winDock(id, on) {
  const L = S.L, w = L && L.wins.find(x => x.id === id);
  if (!w) return;
  if (!on) { w.min = false; w.z = ++winZ; Object.assign(w, winPlace(L)); }
  w.docked = on;
  paintWins();
}
function winHTML(w, dock, tab) {
  const it = w.it, btn = (act, label, icon, extra = '') => `<button class="wb" data-act="${act}" data-v="${w.id}" aria-label="${label}" title="${label}"${extra}>${icon}</button>`;
  return `<header class="win-h"><p class="win-t">${esc(it.title || tabName(it))}</p>${dock ? '' : btn('win-min', w.min ? 'Развернуть' : 'Свернуть', w.min ? IC.chevD : IC.minus, ` aria-expanded="${!w.min}"`)}${tab ? btn('win-x', 'Открепить', IC.pinOff) + btn('chip', 'Закрыть', IC.x) : btn('win-x', 'Открепить', IC.x)}</header><div class="win-c"><div class="bd" data-tr>${boardHTML(it, true)}</div></div>${dock ? '' : '<span class="win-rs" aria-hidden="true"></span>'}`;
}
// a phone has no room for windows: pinned cards are small tabs under the top line, and a tap opens one over the lesson
function paintChips(L, fl, dk) {
  const open = L.wins.find(w => w.id === L.chip) || null;
  for (const n of [...fl.children, ...dk.children]) if (n.matches('.win:not(.tab)')) n.remove();
  const h = L.wins.map(w => `<button class="chip lens" type="button" data-act="chip" data-v="${w.id}">${esc(w.it.title || tabName(w.it))}</button>`).join('');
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
  n.innerHTML = winHTML(open, true, true);
  fl.append(n);
  const c = $('.win-c', n);
  c.addEventListener('scroll', () => tails(c), { passive: true });
  tails(c);
  move(n, [{ opacity: 0, transform: 'translateY(-10px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: SPRING });
}
function paintWins() {
  const L = S.L, fl = $('#wins'), dk = $('#pins');
  if (!L || !fl) return;
  const small = !pc();
  $('.call').dataset.pins = String(small && !!L.wins.length);
  if (small) return paintChips(L, fl, dk);
  if (dk._h) { dk._h = ''; dk.innerHTML = ''; for (const n of fl.querySelectorAll('.tab')) n.remove(); }
  const big = wide(), have = new Map([...fl.children, ...dk.children].map(n => [n.dataset.w, n]));
  for (const w of L.wins) {
    const key = String(w.id), dock = big && w.docked, box = dock ? dk : fl, h = winHTML(w, dock);
    let n = have.get(key);
    have.delete(key);
    const fresh = !n, from = n && n.parentNode !== box ? n.getBoundingClientRect() : null;
    if (!n) { n = document.createElement('section'); n.dataset.w = key; n.dataset.k = w.it.k; n.setAttribute('aria-label', tabName(w.it)); }
    if (n.parentNode !== box) box.append(n);
    n.className = `win glass${dock ? ' docked' : ''}${w.min && !dock ? ' min' : ''}`;
    if (n._h !== h) { const c = $('.win-c', n), y = c ? c.scrollTop : 0; n._h = h; n.innerHTML = h; const nc = $('.win-c', n); nc.addEventListener('scroll', () => tails(nc), { passive: true }); if (y) nc.scrollTop = y; }
    const s = n.style;
    if (dock) s.cssText = '';
    else {
      s.left = w.x + 'px'; s.top = w.y + 'px'; s.width = w.w + 'px'; s.zIndex = String(w.z);
      s.height = w.h && !w.min ? w.h + 'px' : '';
      s.maxHeight = w.h && !w.min ? 'none' : '';
    }
    tails($('.win-c', n));
    if (fresh) move(n, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SPRING });
    else if (from) { const r = n.getBoundingClientRect(); move(n, [{ transform: `translate(${from.left - r.left}px,${from.top - r.top}px)`, opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 560 }); }
  }
  for (const n of have.values()) n.remove();
}

// ---------- every frame ----------
function loop() {
  const L = S.L;
  if (!L || L.ended) return;
  if (!PREVIEW) requestAnimationFrame(loop);
  const now = Date.now(), t = L.turn, u = L.utt, ear = L.ear;
  if (t && !t.done && t.state !== 'cut') {
    // the student has really finished the phrase: the answer that waited is heard now
    if (t.held && now >= L.holdUntil && !(ear && ear.speaking)) Snd.release(t);
    const at = Snd.at(t);
    if (!t.held) runFx(L, t, at + 0.05);
    if (t.el && t.el._on < t.el._w.length && at > 0) {
      let n = t.el._on;
      while (n < t.words.length && t.words[n].t <= at + 0.05) n++;
      if (n > t.el._on) {
        light(t.el, n);
        const s = t.el._w[t.el._on - 1], y = s ? s.offsetTop : -1;
        if (y !== Caps.y) { Caps.y = y; Caps.glide(); }
      }
    }
    if (u && u.over && !u.done && at > 0.3) u.done = true;
    if (t.over && !t.held && Snd.left() < 0.03) settle(L, t);
  }
  if (Caps.key !== capsKey(L)) paintCaps();
  // the light shows whose turn it is, the ring around the microphone shows that it hears
  const speaking = !!(ear && ear.speaking) || !!L.ptt, talking = Snd.left() > 0.02, open = ear && !L.paused && !L.failed && (L.hold ? L.ptt : L.mic), lv = open ? Math.min(1, ear.level * 9) : 0;
  if (L.orb) {
    const mode = L.paused || L.failed ? 'off' : !Live.ready ? 'wait' : speaking ? 'hear' : talking ? 'talk' : L.waitSince ? 'think' : !L.hold && !L.mic ? 'off' : 'idle';
    L.orb.set(mode, mode === 'talk' ? Math.min(1, Snd.level() * 5) : mode === 'hear' ? lv : 0);
  }
  const m = $('#mic');
  if (m) { L.lv += (lv - L.lv) * (lv > L.lv ? 0.5 : 0.14); const x = L.lv < 0.015 ? '0' : L.lv.toFixed(2); if (m._lv !== x) { m._lv = x; m.style.setProperty('--lv', x); } }
  if (now - L.watchAt > 400) { L.watchAt = now; watch(L, now); }
}
