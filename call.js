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
  const item = (act, ic, x, full, v = '') => `<button role="menuitem" data-act="${act}"${v ? ` data-v="${v}"` : ''} aria-label="${full}" title="${full}">${ic}<span>${x}</span></button>`;
  app.innerHTML = `<div class="call${L.hold ? ' hold' : ''}" style="${tv(t)}" data-type="false" data-card="false" data-pins="false">
    <canvas class="c-light" id="c-light" aria-hidden="true"></canvas>
    <header class="c-top">
      <button class="c-way" data-act="plan" aria-label="План урока" title="План урока">${progHTML('c-prog', 'Ход урока')}</button>
      ${LOGO}
      <div class="c-acts">
        <button class="ib" id="c-notes" data-act="drawer" data-v="notes" aria-label="Конспект, задания и весь разговор">${IC.notes}</button>
        <button class="ib" id="c-clock" data-act="clock" aria-haspopup="menu" aria-expanded="false" aria-label="Время и пауза"><svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><circle class="ck0" cx="12" cy="12" r="8.5"/><circle class="ck1" id="ck1" cx="12" cy="12" r="8.5" pathLength="100"/><path d="M12 7.8V12l2.8 1.8"/></svg></button>
      </div>
      <div class="menu glass" id="menu" role="menu" hidden><div class="mn-h"><b id="c-time">${mmss(L.len * 60000)}</b><span>осталось</span></div>${item('type', IC.kb, 'Написать', 'Написать ответ')}${item('ink', IC.draw, 'Рисовать', 'Нарисовать или написать от руки')}${item('change', IC.tune, 'Изменить', 'Изменить урок: темп, тему или язык')}${item('pause', IC.pause, 'Пауза', 'Поставить урок на паузу')}${item('end', IC.end, 'Завершить', 'Завершить урок').replace('<button', '<button class="mn-e"')}</div>
    </header>
    <section class="pins" id="pins" aria-label="Закреплённые карточки"></section>
    <main class="c-talk" id="c-talk">
      <div class="c-mid">
        <div class="c-orb">${orbHTML(t, 'xl')}</div>
        <section class="board" id="board" aria-label="Доска">
          <div class="b-view" id="b-view"></div>
          <div class="b-bar"><div class="b-dots" id="b-dots" role="tablist" aria-label="Карточки на доске"></div><div class="b-act"><button class="ib sm" id="b-play" data-act="replay" hidden aria-label="Показать ещё раз" title="Показать ещё раз">${IC.replay}</button><button class="ib sm" id="b-pin" data-act="pin" hidden>${IC.pin}</button></div></div>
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
      ${typeHTML()}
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
    return L.orb.place({ x: m.left - c.left + m.width / 2, y: top + r, r, g: Math.min(130, 74 + W * 0.03), b: 0, h: 1 }, now);
  }
  const r = Math.round(Math.max(48, Math.min(m.width * 0.29, m.height * 0.35, 150)));
  L.orb.place({ x: m.left - c.left + m.width / 2, y: m.top - c.top + m.height * 0.5, r, g: r * 1.05, b: 1, h: 0 }, now);
}

// ---------- the captions ----------
// Google brings the words two or three at a time, hardly a second before they are heard. So they all stand on one left edge: a line in the
// middle would jump aside with every new word. A word rises into its place when it is heard; what is being said now is bright, what has been
// said is grey. A phrase begins at the top of its place, and only when the place is full does the text slide up, a line at a time.
// With the mouse over them a little of what was said before shows through; a turn of the wheel opens nearly the whole talk.
const Caps = {
  v: null, l: null, box: null, open: false, peek: false, away: false, over: false, t: 0, soft: 0, y: -1, key: '', pad: 0, tail: 0,
  start() {
    const box = this.box = $('#caps'), v = this.v = $('#caps-v');
    this.l = $('#caps-l');
    Object.assign(this, { open: false, peek: false, away: false, over: false, y: -1, key: '', pad: 0, tail: 0, snap: 0 });
    clearTimeout(this.t);
    this.size();
    const wait = (ms, run) => { clearTimeout(this.t); this.t = setTimeout(run, ms); };
    box.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; this.over = true; wait(140, () => this.look(true)); });
    box.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; this.over = false; wait(420, () => { if (!pop) { this.hide(); this.look(false); } }); });
    v.addEventListener('wheel', e => { if (e.deltaY < 0 && !this.open) { clearTimeout(this.t); this.show(); } }, { passive: true });
    v.addEventListener('scroll', () => { if (this.open) this.away = v.scrollHeight - v.scrollTop - v.clientHeight > 30 + this.below(); }, { passive: true });
    // on a phone: pulling the captions down opens the talk
    let y0 = null;
    box.addEventListener('touchstart', e => { y0 = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    box.addEventListener('touchmove', e => { if (y0 != null && e.touches[0].clientY - y0 > 26) { y0 = null; openDrawer('talk'); } }, { passive: true });
  },
  // is anything hidden above the place
  get more() { return this.end() + this.v.clientHeight - this.box.clientHeight > this.pad + 6; },
  // room above the first line and below the last one, so that even one line can stand where it should
  size() {
    const { v, l, box } = this;
    if (!v || !v.isConnected) return;
    const inner = l.scrollHeight - this.pad - this.tail;
    this.pad = this.open ? Math.max(0, v.clientHeight - inner) : v.clientHeight;
    this.tail = this.open ? 0 : box.clientHeight;
    l.style.paddingTop = this.pad + 'px';
    l.style.paddingBottom = this.tail + 'px';
    if (!this.away) v.scrollTop = this.end();
  },
  // the bottom of the last word that has been heard
  bottom() {
    const L = S.L, t = L && L.turn, l = this.l, el = t && !t.done && t.el && t.el.isConnected ? t.el : null;
    let b = l.scrollHeight - this.tail;
    if (el) { const s = el._w[el._on - 1]; b = s ? s.offsetTop + s.offsetHeight : el.offsetTop; }
    // the student's words that are being answered stay above the answer; beside a card there is no room for them
    let top = el || l.lastElementChild;
    const was = top && top.previousElementSibling;
    if (was && was.className.includes('m-s') && $('.call').dataset.card !== 'true') top = was;
    return this.tail && top ? Math.max(b, top.offsetTop + this.box.clientHeight - 3) : b;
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
    if (Math.abs(d) > 1 && Math.abs(d) < 600) move(l, [{ transform: `translate3d(0,${d}px,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: Math.min(980, 640 + Math.abs(d) * 1.6), easing: 'cubic-bezier(.3,0,.1,1)', composite: 'add' });
  },
  // the top edge never cuts a line in half: it moves down to a whole line. When the student has answered, what does not
  // fit above the answer is not shown at all
  trim() {
    const { v, l, box } = this, top = v.scrollTop + v.clientHeight - box.clientHeight, lh = parseFloat(getComputedStyle(l).lineHeight) || 30, last = l.lastElementChild;
    let snap = 0;
    for (const el of this.open || this.peek ? [] : l.children) {
      const y = el.offsetTop, h = el.offsetHeight, part = y < top - 1 && y + h > top;
      el.classList.toggle('cut', el !== last && y < top - 1);
      if (part && el === last) snap = Math.max(0, Math.min(box.clientHeight, y + Math.ceil((top - y - 1) / lh) * lh - top));
    }
    if (this.snap !== snap) { this.snap = snap; v.style.setProperty('--snap', Math.round(snap) + 'px'); }
  },
  // a little of what was said before
  look(on) {
    const { v } = this, c = $('#c-talk');
    if (this.peek === on || !v || !v.isConnected || on && (this.open || !this.more)) return;
    this.peek = on;
    clearTimeout(this.soft);
    if (on) c.classList.add('soft'); else this.soft = setTimeout(() => c.classList.remove('soft'), 700);
    c.classList.toggle('peek', on);
    this.trim();
  },
  show() {
    const { v } = this;
    if (this.open || !v || !v.isConnected || !this.more) return;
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
// The student can ask for the words after the phrase, or for none at all (settings): soft strips stand in their place then, light up with the
// voice, and a tap shows the line. e: a line of the talk; t: the turn it is, or was, said in
const hushed = (e, t = e.turn) => Acts.mute(S.L, e, t) > 1 || !(e.open || t && t.open) && (!!Acts.mute(S.L, e, t) || wayOf('cap') === 0 || wayOf('cap') === 2 && !!t && !t.done);
const strips = x => esc(x).split(/\s+/).map(w => `<span class="w on">${w}</span>`).join(' ');
function unhush(el) {
  const L = S.L, p = el.matches('[data-id]') ? el : el.querySelector('[data-id]'), e = L && p && L.log.find(x => x.id === p.dataset.id), t = e ? e.turn : L && L.turn;
  if (e) e.open = true;
  if (t) t.open = true;
  if (!L) return;
  L.peeked = true;
  seen(L);
  paintCaps();
}
function capItem(r) {
  const el = document.createElement('div');
  el.className = r === 't' ? 'm-t' : 'm-s';
  el.innerHTML = r === 't' ? '<p class="t-line" data-tr></p>' : '<button class="bub" type="button" data-act="fix" disabled></button>';
  el._w = [];
  el._on = 0;
  return el;
}
// The first n words are heard. Those that have come late do not flash up together: they follow one another
const RISE = [{ opacity: 0, transform: 'translate3d(0,.3em,0)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }];
function light(el, n) {
  const all = n - el._on;
  for (let k = 0; el._on < n && el._on < el._w.length; k++) { const s = el._w[el._on++]; s.classList.add('on'); if (all < 12) move(s, RISE, { duration: 640, delay: k * 60, fill: 'backwards' }); }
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
  const el = e.el, mute = hushed(e), x = (mute ? '~' : '') + e.x;
  if (el._w.length || el._x !== x) { el._w = []; el._on = 0; el._x = x; el.firstChild.innerHTML = mute ? strips(e.x) : esc(e.x).replace(/_{2,}/g, '<i class="bl">___</i>'); }
}
function drawTr(e, el) {
  const h = hushed(e) ? '' : e.trBusy ? '…' : e.wantTr ? 'Переведу, когда договорит…' : e.tr && !e.trHide ? e.tr : '';
  if (el._tr === h || (!h && !el._tr)) return;
  el._tr = h;
  let p = el.children[1];
  if (!h) { if (p) p.remove(); return; }
  if (!p) { p = document.createElement('p'); p.className = 'tr'; el.append(p); move(p, [{ opacity: 0 }, { opacity: 1 }]); }
  if (e.trBusy) p.innerHTML = skelHTML(1 + Math.min(2, e.x.length / 60 | 0)); else p.textContent = h;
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
    const els = [], log = L.log.filter(e => e.x && !e.card).slice(-160), n = log.length;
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
        el.classList.toggle('hush', hushed(e));
        drawTr(e, el);
      } else drawSay(el, e.x, e === mine, e.id);
      el.classList.toggle('old', i < from);
      els.push(el);
    });
    if (t && !t.log && (t.words.length || t.len)) { if (!t.el) t.el = capItem('t'); drawTurn(t); t.el.classList.toggle('hush', hushed(t, t)); els.push(t.el); }
    // only what has changed moves in the page
    let prev = null;
    for (const el of els) {
      const want = prev ? prev.nextElementSibling : l.firstElementChild;
      if (want !== el) { const fresh = !el.isConnected; l.insertBefore(el, want); if (fresh && el.className.includes('m-s')) move(el, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520 }); }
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
  if (!it || c.by === 'tap' || it.kind === 'write' || it.kind === 'draw' || it.v || it.talk || (it.k === 'q' ? L.stage !== 'test' : it.state === 'ok' || Date.now() - c.at > 15000)) return '';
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
    : !Live.ready ? (Live.everReady ? 'Связь прервалась, переподключаюсь…' : 'Соединяю…')
    : tip ? esc(tip.x)
    : L.finishing || L.ending ? 'Подводим итоги…'
    : !L.hold && !L.mic ? 'Микрофон выключен. <button class="tlink" data-act="type">Написать ответ</button>'
    : it && it.pad && !it.pad.shown && it.pad.lines.length ? 'Когда закончишь, нажми на стрелку'
    : L.hold && said < 5 ? 'Держи кнопку, пока говоришь'
    : was ? was
    : said < 2 ? 'Просто говори, как по телефону'
    : open && it.options.length && L.taskLog.length < 2 ? 'Скажи ответ или нажми на него'
    : wayOf('cap') === 0 ? !L.peeked && said < 14 ? 'Нажми на фразу, чтобы прочитать её' : ''
    : !S.trSeen && said < 14 && wayOf('tr') === 0 ? 'Нажми на слово, чтобы увидеть перевод' : '';
  // the open field has its own place for what matters now, without the advice how to speak
  const news = L.failed || L.paused ? '' : !Live.ready || tip || L.finishing || L.ending ? h : '', ty = $('#ty-h');
  if (ty._h !== news) { ty._h = news; ty.innerHTML = news; if (news) move(ty, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); }
  if (el._h === h) return;
  el._h = h;
  el.innerHTML = h;
  move(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
}
const paintStatus = () => paintHint();

// ---------- the board: the card the teacher speaks about ----------
const CARD_KIND = { map: 'План урока', ink: 'Рисунок', theory: 'Теория', rule: 'Правило', table: 'Таблица', words: 'Слова', fix: 'Исправление', fixes: 'Разбор ошибок', level: 'Уровень', goal: 'Цель', role: 'Диалог', talk: 'Разговор', sum: 'Итоги', scene: 'Сценка' };
const TASK_KIND = { choose: 'Выбери', pick: 'Верных ответов несколько', fill: 'Вставь слово', translate: 'Переведи', fix: 'Найди ошибку', order: 'Собери фразу', heard: 'На слух', ask: 'Ответь своими словами', dictate: 'Диктант', turn: 'Перестрой фразу', answer: 'Ответь', write: 'Письменно', draw: 'Нарисуй' };
const tabName = it => it.k === 'task' ? 'Задание' : it.k === 'theory' ? `Теория, часть ${it.part}` : it.k === 'q' ? 'Тест' : it.own ? 'Об уроке' : CARD_KIND[it.k] || 'Карточка';
// "Past Simple: irregular verbs" -> the name, the rest quieter under it
// a word between two stars is the one that matters: the model writes so everywhere, the board marks it in sentences only
const unstar = x => String(x ?? '').replace(/\*+/g, '');
function titleHTML(x) {
  const m = (x = unstar(x)).match(/^(.{2,40}?)\s*:\s+(.+)$/);
  return m ? `${txt(m[1])}<span class="soft"><span class="vh">: </span>${txt(m[2])}</span>` : txt(x);
}
const marked = x => txt(x).replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>').replace(/\*/g, '');
// rules, scenes and words stand on one axis: the label on its left, the text on its right
const rowsHTML = (rows, cls = '') => `<dl class="pr${cls}">${rows.map(([a, b, c]) => `<dt>${a}</dt><dd${c ? ` class="${c}"` : ''}>${b}</dd>`).join('')}</dl>`;
function linesHTML(lines) {
  // two columns only when every line has a short name of its own; otherwise the lines stay sentences
  const r = lines.map(x => String(x).match(/^([^→:—()]{1,18}?)\s*(?:→|—|:)\s+(.+)$/));
  return r.length < 2 || r.some(m => !m) ? `<ul class="ls">${lines.map(x => `<li>${marked(x)}</li>`).join('')}</ul>` : rowsHTML(r.map(m => [txt(unstar(m[1])), marked(m[2])]), r.every(m => m[1].length <= 22 && m[2].length <= 22) ? ' ax' : '');
}
function sceneRow(x) {
  const s = String(x).trim(), m = s.match(/^([^:()]{1,24}):\s*(.+)$/);
  return m ? [esc(m[1].trim()), marked(m[2])] : ['', marked(s.replace(/^\((.*)\)$/, '$1')), 'q'];
}
const hookHTML = h => h ? `<p class="note">${marked(h)}</p>` : '';
// "She ___ to work." with a line for the gap; after the answer the gap holds the right words
const gapHTML = (p, fill, ok) => { const w = fill ? gapWords(p, fill) : []; let i = 0; return txt(p).replace(/_{2,}/g, () => fill ? `<b class="fill${ok ? ' ok' : ''}">${esc(w[i++] || '…')}</b>` : '<span class="blank" role="img" aria-label="пропуск"></span>'); };
// a Russian sentence is a task to translate, so its words are not taken for English ones
const kickOf = it => {
  if (it.k !== 'task') return '';
  const old = it.review ? 'Повторим' : it.mix ? 'Из\u00a0прошлых тем' : '', what = it.kind === 'choose' || it.kind === 'fill' || it.say ? '' : it.kick || TASK_KIND[it.kind] || '';
  return old && what ? `${old}: ${lowFirst(what)}` : old || what;
};
// A text to work with: h a heading, m a paragraph, who stands before it, ru its translation, which opens by a touch
const textHTML = T => `<div class="tk-t">${T.map(x => x.h ? `<h4 lang="en">${esc(x.h)}</h4>` : `<p>${x.who ? `<b>${esc(x.who)}</b> ` : ''}${esc(x.m)}</p>`).join('')}${T.some(x => x.ru) ? `<details><summary>Перевод</summary>${T.filter(x => x.ru).map(x => `<p>${txt(x.ru)}</p>`).join('')}</details>` : ''}</div>`;
// A phrase for the ear: while the teacher says it, the wave fills; afterwards a touch plays the same sound again, from here and for nothing
const Phrase = {
  srcs: [], p: -1,
  // the wave is made of the letters of the phrase: a vowel is loud, a pause is still
  html(it) {
    const x = it.say.replace(/\[[^\]]*\]\s*/g, '').toLowerCase(), n = 44, h = i => { const c = x[Math.floor(i / n * x.length)] || ' '; return (/[aeiouy]/.test(c) ? 13 : /[a-z]/.test(c) ? 5 : 0.6) * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + x.length))); };
    const d = Array.from({ length: n }, (_, i) => { const a = Math.max(0.6, (h(i - 1) + 4 * h(i) + h(i + 1)) / 6); return `M${(2.5 + i * 5).toFixed(1)} ${(15 - a).toFixed(1)}V${(15 + a).toFixed(1)}`; }).join('');
    return `<div class="pl"><button class="pl-b" data-act="hear" aria-label="Послушать ещё раз" title="Послушать ещё раз">${IC.play}</button><div class="pl-w" aria-hidden="true"><svg viewBox="0 0 220 30" preserveAspectRatio="none"><path d="${d}"/></svg><svg viewBox="0 0 220 30" preserveAspectRatio="none"><path d="${d}"/></svg></div></div>`;
  },
  // from the first word of the phrase to the last one of its last repeat, in seconds of the turn
  find(t, it) {
    const w = t.words.map(x => norm(x.x)), q = norm(it.say.replace(/\[[^\]]*\]/g, '')).split(' ').filter(Boolean), at = [];
    if (!q.length) return null;
    const flat = w.flatMap((x, i) => x.split(' ').filter(Boolean).map(y => [y, i])), k = Math.min(3, q.length);
    for (let i = 0; i + k <= flat.length; i++) if (q.slice(0, k).every((y, j) => flat[i + j][0] === y)) at.push(i);
    if (!at.length) return null;
    const end = flat[Math.min(flat.length - 1, at[at.length - 1] + q.length - 1)][1], all = at[at.length - 1] + q.length <= flat.length, nx = t.words[end + 1];
    return { t, from: Math.max(0, t.words[flat[at[0]][1]].t - 0.3), to: Math.min(t.len, nx ? nx.t + 0.15 : t.len), all };
  },
  tick(L) {
    const it = L.on, box = it && it.say && isTask(it) ? $('.pl') : null;
    if (!box) { if (this.srcs.length) this.stop(); this.p = -1; return; }
    const t = L.turn, live = t && !t.done && t.state === 'play';
    if (live && this.srcs.length) this.stop();
    if (live && !answered(it)) { const c = this.find(t, it); if (c) it.clip = c; }
    const c = it.clip, now = this.srcs.length && Snd.ctx ? this.from + Snd.ctx.currentTime - this.t0 : live && c && c.t === t ? Snd.at(t) : 0;
    if (this.srcs.length) { L.actAt = Date.now(); if (now >= c.to || L.utt && !L.utt.over) this.stop(); }
    const p = c && now ? Math.max(0, Math.min(1, (now - c.from) / Math.max(0.5, c.to - c.from))) : 0, key = `${it.uid}|${p.toFixed(3)}|${this.srcs.length > 0}`;
    if (key === this.p && box._p) return;
    this.p = key; box._p = true;
    box.style.setProperty('--p', p.toFixed(3));
    const b = box.firstChild, on = this.srcs.length > 0;
    if (b._on !== on) { b._on = on; b.innerHTML = on ? IC.pause : IC.play; b.setAttribute('aria-label', on ? 'Остановить' : 'Послушать ещё раз'); }
  },
  stop() { for (const s of this.srcs) try { s.stop(); } catch {} this.srcs = []; },
  play(L) {
    const it = L.on, t = L.turn;
    if (this.srcs.length) return this.stop();
    if (!it || !it.say || t && !t.done && Snd.left() > 0.05 || L.paused || !Snd.ctx) return;
    const c = it.clip;
    if (!c || !c.all || c.to - c.from < 0.4) { if (!answered(it)) say(L, `[The student has pressed the button to hear the phrase once more. ${readIt(it)}]`); return; }
    this.from = c.from; this.t0 = Snd.ctx.currentTime + 0.04;
    for (const p of c.t.parts) {
      const a = Math.max(p.off, c.from), z = Math.min(p.off + p.dur, c.to);
      if (z - a < 0.005) continue;
      const s = Snd.ctx.createBufferSource(); s.buffer = p.buf; s.connect(Snd.out); s.start(this.t0 + a - c.from, a - p.off, z - a); this.srcs.push(s);
    }
    acted(L);
  }
};
function boardHTML(it, copy) {
  const s = isTask(it) ? vis(it) : it, fin = s.state === 'ok' || s.state === 'bad', kick = kickOf(it), head = kick ? `<p class="kick">${kick}</p>` : '';
  switch (it.k) {
    // the drawing can be seen in motion once more by a touch
    case 'theory': return `${Fig.html(it.f, it.ru).replace('class="fg-v"', 'class="fg-v" data-act="replay"')}<div class="th-t"><h3>${marked(it.title)}</h3>${thoughtHTML(it)}</div>`;
    case 'rule': return `<h3>${titleHTML(it.title)}</h3>${linesHTML(it.lines)}${it.example ? `<p class="ex">${marked(it.example)}</p>` : ''}${hookHTML(it.hook)}`;
    case 'scene': return `${it.title ? `<h3>${txt(it.title)}</h3>` : ''}${rowsHTML((it.lines || []).map(sceneRow), ' sc')}`;
    case 'table': return `<h3>${titleHTML(it.title)}</h3><div class="tw"><table><thead><tr>${it.cols.map(x => `<th>${txt(unstar(x))}</th>`).join('')}</tr></thead><tbody>${it.rows.map(r => `<tr>${r.map(x => `<td>${esc(unstar(x))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'task': case 'q': {
      const show = it.k === 'task' && !it.open && it.answer, ok = s.state === 'ok', fill = show && fin && /_{2,}/.test(it.prompt) && it.kind !== 'translate' ? it.answer : '';
      const opts = it.options.length ? optsHTML(it, s, copy) : '';
      if (it.kind === 'draw') return `${head}<p class="tp long">${esc(it.prompt)}</p>${padHTML}`;
      if (it.kind === 'write') return `${head}<p class="tp long">${esc(it.prompt)}</p>${it.said ? `<p class="wrote${ok ? ' ok' : ''}">${esc(it.said)}</p>` : it.hint ? `<p class="note">${txt(it.hint)}</p>` : ''}`;
      return `${head}<p class="tp${it.prompt.length > 70 ? ' long' : ''}">${gapHTML(it.prompt, fill, ok)}</p>${it.ru ? `<p class="t-ru">${txt(it.ru)}</p>` : ''}${it.say ? Phrase.html(it) : ''}${opts}`
        + (s.state === 'try' && it.hint ? `<p class="note">${txt(it.hint)}</p>` : '')
        + (show && fin && !fill && !opts ? `<p class="ans${ok ? ' ok' : ''}">${esc(it.answer)}</p>` : '');
    }
    case 'ink': return `${padHTML}<button class="ib sm pd-x" data-act="ink-close" aria-label="Убрать лист" title="Убрать лист">${IC.x}</button>`;
    case 'level': return `<p class="lv" style="${airOf(it.level)}">${esc(it.level)}</p>${it.strengths ? `<p class="can">${txt(it.strengths)}</p>` : `<p class="can">${LV_NAME[it.level] || ''}</p>`}`;
    case 'words': return rowsHTML(it.words.map(w => [esc(w.en), copy ? txt(w.ru) : `<span>${txt(w.ru)}</span>${waddHTML(w.en, w.ru)}`]), ' ax wd');
    case 'map': return mapHTML(S.L, it);
    case 'fix': return `<p class="was">${esc(it.said)}</p><p class="tp">${esc(it.correct)}</p>${it.note ? `<p class="note">${txt(it.note)}</p>` : ''}`;
    case 'fixes': return rowsHTML(it.list.slice(-4).map(m => [`<s>${esc(m.said)}</s>`, esc(m.correct)]), ' ax');
    case 'goal': return `<p class="can big">${txt(it.goal)}</p>`;
    case 'role': return `<p class="can big">${txt(it.scene)}</p>${it.start ? `<p class="ex">«${txt(it.start)}»</p>` : ''}${it.phrases.length ? `<ul class="ls">${it.phrases.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
    case 'talk': return `<p class="can big">${txt(it.title)}</p><p class="can">${txt(it.x)}</p>${it.text ? textHTML(it.text) : ''}${it.en.length ? `<ul class="ls tk-s">${it.en.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`;
    case 'sum': {
      const L = S.L;
      if (!L) return '';
      const { done } = taskStats(L), fx = L.mistakes.slice(-3);
      return `<p class="can big">${done ? `${L.right} из ${done} заданий верно` : 'Подводим итоги'}</p>${fx.length ? rowsHTML(fx.map(m => [`<s>${esc(m.said)}</s>`, esc(m.correct)]), ' ax') : ''}`;
    }
    default: return '';
  }
}
// The plan: a way from step to step. What is behind is ticked off, the step of now is lit. it.just: the step that is done this very moment,
// its tick is drawn before the eyes of the student and the light goes on to the next one
function mapHTML(L, it) {
  if (!L) return '';
  const ids = stageList(L).map(x => x[0]), at = L.finishing ? ids.length : ids.indexOf(L.stage);
  return `<h3>План урока</h3><ol class="mp${it.just ? ' go' : ''}">${mapRows(L).map(([id, t, x, m], i) => {
    const k = ids.indexOf(id), st = k < at ? 'was' : k === at ? 'on' : '';
    return `<li class="${st}${id === it.just ? ' just' : ''}" style="--i:${i}"${st === 'on' ? ' aria-current="step"' : ''}><i>${st === 'was' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 12.6l3.7 3.7 7.3-8" pathLength="1"/></svg>' : ''}</i><b>${t}</b>${m ? `<em>${m}\u00a0мин</em>` : ''}<span>${marked(x)}</span></li>`;
  }).join('')}</ol>`;
}
const flipKey = n => n.className.split(' ')[0] || n.tagName;
// new content in the same card: what stays glides to its new place, what is new appears, and the right word flies from
// the answer into the gap
function swap(box, html) {
  const was = new Map([...box.children].map(n => [flipKey(n), n.getBoundingClientRect().top])), had = !!$('.fill', box), opts = [...box.querySelectorAll('.opt')].map(n => n.className);
  box.innerHTML = html;
  flowOpts(opts, box);
  for (const n of box.children) {
    const y = was.get(flipKey(n)), d = y == null ? 0 : y - n.getBoundingClientRect().top;
    if (y == null) move(n, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 460 });
    else if (Math.abs(d) > 1) move(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 460 });
  }
  const f = $('.fill', box), o = $('.opt.right', box);
  if (f && !had) {
    const a = o && o.getBoundingClientRect(), b = f.getBoundingClientRect();
    move(f, a ? [{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(.62)` }, { transform: 'none' }] : [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 760, easing: SPRING });
  }
}
const tails = n => { if (n && n.isConnected) { n.classList.toggle('tail', n.scrollHeight - n.scrollTop - n.clientHeight > 8); n.classList.toggle('head', n.scrollTop > 8); } };
function paintBoard() {
  const L = S.L, box = $('#b-view');
  if (!L || !box) return;
  const it = frontOf(L), cur = box._cur, call = $('.call'), pin = $('#b-pin');
  // without a card the words get more room and the board less: a card that is leaving stays where it was seen
  const topOf = x => (x.firstElementChild || x).getBoundingClientRect().top, y0 = cur && cur._it !== it ? topOf(cur) : 0;
  if (call.dataset.card !== String(!!it)) { call.dataset.card = String(!!it); placeLight(); Caps.glide(() => Caps.size()); }
  $('#board').inert = !it;
  paintDots(L, it);
  paintStages();
  pin.hidden = !it || isTask(it) || it.k === 'sum' || it.k === 'level' || it.k === 'goal' || it.k === 'map' || it.k === 'talk' && !it.text || it.k === 'ink' || !!it.own;
  $('#b-play').hidden = !it || it.k !== 'theory' || !it.f || calmMotion();
  if (it) { const on = L.wins.some(w => sameIt(w.it, it)); pin.dataset.v = String(it.uid); pin.setAttribute('aria-pressed', String(on)); pin.title = on ? 'Открепить' : 'Закрепить, чтобы оставалось на виду'; pin.setAttribute('aria-label', pin.title); }
  const html = it ? boardHTML(it) : '';
  if (cur && cur._it === it) {
    if (cur._h !== html) { cur._h = html; swap(cur.firstChild, html); tails(cur); }
    mountPad(cur, it);
  } else {
    if (cur) {
      box._cur = null;
      cur.setAttribute('aria-hidden', 'true');
      const d = Math.round(y0 - topOf(cur)), out = move(cur, [{ opacity: 1, transform: `translateY(${d}px)` }, { opacity: 0, transform: `translateY(${d}px) scale(.97)` }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
      if (out) out.onfinish = () => cur.remove(); else cur.remove();
      // a card that was still leaving goes at once
      for (const n of [...box.children]) if (n !== cur) n.remove();
    }
    if (it) {
      const el = document.createElement('div');
      el.className = `slide k-${it.k}${it.k === 'ink' || it.kind === 'draw' ? ' dw' : ''}`;
      el.tabIndex = -1;
      el._it = it;
      el._h = html;
      el.innerHTML = `<div class="bd" data-tr>${html}</div>`;
      el.addEventListener('scroll', () => tails(el), { passive: true });
      box.append(el);
      box._cur = el;
      mountPad(el, it);
      tails(el);
      move(el, [{ opacity: 0, transform: 'translate3d(0,26px,0) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: cur ? 120 : 200, fill: 'backwards' });
      // the first time a drawing comes to life on its own, later when the student asks for it
      if (it.k === 'theory') { if (it.seen) Fig.free(el); else { it.seen = true; Fig.play(el, cur ? 460 : 540); } }
    }
  }
  // a task to write brings the field with it, and the field leaves with the task
  const own = !!it && (it.kind === 'write' || it.kind === 'dictate') && !answered(it) && !it.said;
  if (own && !it.field && !PREVIEW) { it.field = true; if (!typeOn()) openType('', 'say', { auto: true, quiet: true }); }
  else if (!own && L.typeOnce && !L.text && L.typing === 'say' && typeOn() && !$('#c-text').value.trim()) closeType();
  paintWins();
  paintHint();
}
// more than one card: dots under them, as under the pages of a phone
function paintDots(L, it) {
  const bar = $('#b-dots'), list = L.peek ? [...L.view, L.peek] : L.view, h = list.length > 1 ? list.map(x => `<button type="button" role="tab" data-act="tab" data-v="${x.uid}" aria-label="${esc(tabName(x))}" title="${esc(tabName(x))}"></button>`).join('') : '';
  if (bar._h !== h) { bar._h = h; bar.innerHTML = h; }
  for (const b of bar.children) b.setAttribute('aria-selected', String(!!it && b.dataset.v === String(it.uid)));
}
// the teacher's light answers too: green for a right answer, warm yellow for one that is nearly right, a quiet red for a wrong one
function cheer(k) {
  const L = S.L;
  if (!L) return;
  if (L.orb && L.orb.flash) L.orb.flash(k);
  if (typeof Show !== 'undefined') Show.mark(L, k);
  $('#c-say').textContent = { ok: 'Верно', near: 'Почти верно' }[k] || 'Неверно';
}

// ---------- the top: one line that fills as the lesson goes on, the time behind the clock ----------
// Each step counts by its minutes. Inside a step the line follows the clock, in the test the questions, and it never
// goes back.
const TRIAL_PART = { hello: 2, demo: 6, questions: 2 };
const stageName = L => (stageList(L).find(x => x[0] === L.stage) || ['', ''])[1];
function lessonPart(L) {
  if (L.finishing) return 1;
  const list = stageList(L), cur = Math.max(0, list.findIndex(x => x[0] === L.stage)), min = id => (L.trial ? TRIAL_PART[id] : stepMin(L, id)) || 1;
  const all = list.reduce((n, x) => n + min(x[0]), 0), done = list.slice(0, cur).reduce((n, x) => n + min(x[0]), 0), id = list[cur][0];
  const part = (L.elapsed - L.stageAt) / 60000 / min(id);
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
  if (drawerTab()) drawerWhen();
}
// the lesson as the student wants it now. The teacher hears about it at once and goes on in the new way
function openChange() {
  const L = S.L;
  if (!L || L.ended || L.failed || L.paused) return;
  const row = (v, x) => `<li><button data-act="chg" data-v="${v}">${x}</button></li>`;
  openVeil(`<div class="sheet chg" role="dialog" aria-modal="true" aria-labelledby="chg-h"><header class="chg-t"><h3 id="chg-h">Изменить урок</h3><button class="ib" data-act="veil-close" aria-label="Закрыть">${IC.x}</button></header>
    ${L.trial ? '' : `<section><h4>Сложность заданий</h4>${rulerHTML('chg-e', 'Сложность заданий', 3, L.ease + 1, 'Проще', 'Сложнее')}</section>`}
    <section><h4>Язык преподавателя</h4>${rulerHTML('chg-m', 'Язык преподавателя', 5, mixAt(), 'Русский', 'Английский')}</section>
    <section><h4>Темп речи</h4>${rulerHTML('chg-p', 'Темп речи', 3, PACES.indexOf(wayOf('pace')), 'Медленнее', 'Быстрее')}</section>
    ${L.trial ? '' : `<ul class="chg-l">${row('repeat', 'Объяснить ещё раз')}${isBase(L.lesson) ? '' : row('talk', 'Просто поговорить')}${ownOpen(L.lesson.level) ? `<li><form class="chg-f"><input name="x" placeholder="Другая тема" maxlength="160" autocomplete="off" enterkeyhint="send" aria-label="Другая тема"><button class="ib" aria-label="Сменить тему">${IC.arrow}</button></form></li>` : ''}</ul>`}</div>`);
  const f = $('.chg-f'), e = $('#chg-e');
  if (f) f.addEventListener('submit', e => { e.preventDefault(); const x = f.x.value.trim(); if (x.length > 2) askChange('topic', x); });
  // the hand comes to rest first, then the sheet goes away
  const moved = (up, down) => (v, was) => setTimeout(() => { if ($('.chg')) askChange(v > was ? up : down, '', Math.abs(v - was)); }, calmMotion() ? 0 : 460);
  if (e) new Ruler(e, v => ['Проще', 'Как сейчас', 'Сложнее'][v], moved('harder', 'easier'));
  new Ruler($('#chg-m'), mixAbout, moved('more_english', 'more_russian'));
  new Ruler($('#chg-p'), v => TUNES.pace[1][v][1], moved('faster', 'slower'));
}
const CHANGED = { easier: 'Дальше будет проще', harder: 'Дальше будет сложнее', more_russian: 'Больше русского', more_english: 'Больше английского', slower: 'Дальше будет медленнее', faster: 'Дальше будет быстрее', repeat: 'Разберём ещё раз', talk: 'Дальше просто разговор' };
// n: how many steps at once
function askChange(what, topic = '', n = 1) {
  const L = S.L, d = /harder|english|faster/.test(what) ? n - 1 : 1 - n;
  hideVeil();
  if (!L || !Live.ready || L.ended || L.failed || L.paused) return;
  if (d && /^(?:slow|fast)er$/.test(what)) setPace(d); else if (d && /er$/.test(what)) setEase(L, L.ease + d); else if (d) S.mix = (S.mix || 0) + d;
  seen(L);
  say(L, () => `[The student has changed the lesson on the screen: ${topic ? `they want to talk about «${topic}»` : what.replace('_', ' ')}. ${changePlan(L, what, topic)}]`);
  toast(topic ? 'Меняю тему' : CHANGED[what] || '');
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
      while (n < t.words.length && t.words[n].t <= at + 0.12) n++;
      if (n > t.el._on) {
        light(t.el, n);
        const s = t.el._w[t.el._on - 1], y = s ? s.offsetTop : -1;
        if (y !== Caps.y) { Caps.y = y; Caps.glide(); }
      }
    }
    if (u && u.over && !u.done && at > 0.3) u.done = true;
    if (t.over && !t.held && Snd.left() < 0.03) { settle(L, t); freshen(L, true); }
  }
  if (Caps.key !== capsKey(L)) paintCaps();
  // the light shows whose turn it is, the ring around the microphone shows that it hears
  const speaking = !!(ear && ear.speaking) || !!L.ptt, talking = Snd.left() > 0.02, open = ear && !L.paused && !L.failed && (L.hold ? L.ptt : L.mic), lv = open ? Math.min(1, ear.level * 9) : 0;
  if (L.orb) {
    const mode = L.paused || L.failed ? 'off' : !Live.ready ? 'wait' : speaking ? 'hear' : talking ? 'talk' : L.waitSince ? 'think' : !L.hold && !L.mic ? 'off' : 'idle';
    L.orb.set(mode, mode === 'talk' ? Math.min(1, Snd.level() * 5) : mode === 'hear' ? lv : 0);
    if (typeof Show !== 'undefined' && !PREVIEW) Show.tick(L, t && !t.done ? t : null, t && !t.done ? Snd.at(t) : 0, mode, now);
  }
  Phrase.tick(L);
  const m = $('#mic');
  if (m) { L.lv += (lv - L.lv) * (lv > L.lv ? 0.5 : 0.14); const x = L.lv < 0.015 ? '0' : L.lv.toFixed(2); if (m._lv !== x) { m._lv = x; m.style.setProperty('--lv', x); } }
  const f = L.typing ? typeForm() : null;
  if (f && f._bloom) { f._bloom.busy = !!L.waitSince || !Live.ready; f._bloom.want = L.lv; }
  if (now - L.watchAt > 400) { L.watchAt = now; if (L.typing && L.ear && !L.ear.open && L.mic && !typingNow(L)) L.ear.open = true; watch(L, now); }
  if (L.arm) clipTick(L, now);
}
