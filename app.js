'use strict';
// The screens around the lesson and everything the student does with a finger, a mouse or the keyboard.
const lvText = () => S.level === '?' ? 'Не знаю' : S.level === 'A0' ? 'С нуля' : `${S.level} · ${(LV_NAME[S.level] || '').toLowerCase()}`;
const ansAbout = () => S.answer === 'type' ? 'Преподаватель говорит, ты отвечаешь текстом. Микрофон не понадобится, а включить его можно прямо на уроке.' : S.answer === 'hold' ? 'Держи кнопку, пока говоришь: преподаватель не перебьёт, даже если ты задумаешься.' : 'Говори как по телефону. Если преподаватель перебивает, пока ты думаешь, выбери «По кнопке».';
const ANSWERS = [['auto', 'Голосом'], ['hold', 'По кнопке'], ['type', 'Письменно']];
const nWord = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;
const nUrok = n => nWord(n, 'урок', 'урока', 'уроков');
// the line on top of a page stands exactly where the line of the lesson stands
const topBar = left => `<header class="bar">${left}<div class="c-acts">${themeBtn()}${left === LOGO ? `<button class="ib" data-act="home" aria-label="На главную">${IC.x}</button>` : ''}</div></header>`;
const back = title => `${topBar(`<button class="ib" data-act="home" aria-label="Назад">${IC.chevL}</button>`)}<h1>${title}</h1>`;
const page = (cls, body, t = teacher()) => `<div class="screen" style="${tv(t)}"><main class="page ${cls}">${body}</main><div class="veil fix" id="veil" hidden></div></div>`;

// what the student has chosen for the next lesson
const wishTo = o => { const w = { ...(S.wish || {}), ...o }; for (const k in w) if (!w[k]) delete w[k]; S.wish = Object.keys(w).length ? w : null; save(); prepSoon(); };
// the material of the lesson that is chosen is written ahead, when the choice has settled
let prepT = 0;
const prepSoon = () => { clearTimeout(prepT); prepT = setTimeout(() => { if (!S.L) { theoryFor(nextLesson()); prepPack(nextLesson()); } }, 5000); };

function toggleAcc(b, now) {
  const it = b.closest('.ac'), on = !it.classList.contains('open');
  for (const x of it.parentElement.children) {
    const me = x === it && on;
    if (x !== it && !x.classList.contains('open')) continue;
    if (now) { x.classList.add('still'); setTimeout(() => x.classList.remove('still'), 60); }
    x.classList.toggle('open', me);
    x.querySelector('button').setAttribute('aria-expanded', String(me));
    x.querySelector('.ac-p').inert = !me;
  }
}
// ---------- the screens that are files of their own ----------
// They are asked for ahead; if one is not here yet, the teacher's light waits for it on an empty screen
const noNet = () => openVeil(sheet('alertdialog', 'Нет соединения', 'Не получилось открыть страницу. Проверь интернет и попробуй ещё раз: всё сохранено.', '<button class="btn wide" data-act="sheet-close">Понятно</button>'));
async function openPart(load, put, name, label, ms = 160) {
  const t = setTimeout(() => { screenIn(name); app.innerHTML = `<div class="screen waits" style="${tv(teacher())}">${thinkHTML(label)}</div>`; }, S.screen ? ms : 0);
  try { await load(); } catch { clearTimeout(t); renderHome(); return void noNet(); }
  clearTimeout(t);
  put();
}
const openStudy = (put, name, label) => study.on ? put() : openPart(loadStudy, put, name, label);
const openHomework = (rep = lastWork(), part = '') => rep ? openStudy(() => openWork(rep, part), 'homework', 'Открываю домашнее задание') : renderHome();
// the way in and the protection of the account are scenes in one frame, the results of a lesson are a page of the student's frame
const loadEnter = () => Promise.all([loadStyle('enter.css'), loadScript('glow.js'), loadScript('enter.js')]), loadSafe = () => loadEnter().then(() => loadScript('safe.js'));
const loadReport = () => Promise.all([loadStyle('report.css'), loadScript('glow.js'), loadScript('pen.js'), loadScript('report.js')]);
// the theory of a level and its drawings
const loadTheory = lv => Promise.all([loadStyle('figure.css'), loadScript('figure.js'), loadScript(`theory/${lv.toLowerCase()}.js`)]);
const loadStats = () => Promise.all([loadStyle('stats.css'), loadScript('stats.js')]), loadMe = () => Promise.all([loadStyle('me.css'), loadScript('me.js')]), soonStats = () => setTimeout(() => { if (Cab.s) loadStats().then(loadMe).then(loadSets).then(soonStudy).catch(() => {}); }, 1600);
// The homework and the words are made ready too while the student reads the first page, a file at a time and only when the page has nothing to do:
// then a tap opens them at once. A thin line is left alone
const spare = () => new Promise(ok => window.requestIdleCallback ? requestIdleCallback(() => ok(), { timeout: 4000 }) : setTimeout(ok, 400));
const soonStudy = async () => { if (PREVIEW || thin()) return; for (const f of [() => loadStyle('hw.css'), ...['pen.js', 'right.js', 'train.js', 'hw.js', 'homework.js', 'again.js'].map(x => () => loadScript(x))]) { await spare(); if (S.L) return; await f(); } study.on = true; };
// A sheet of work takes longer to lay than one frame, on a weak phone much longer. The tap is answered in the very next frame, the page begins to go,
// and the laying comes right after that. What an iPhone allows only in the tap itself is done in it
let soonAt = null;
const soon = go => {
  if (mouse() || calmMotion() || !Cab.s) return go();
  if (soonAt) return;
  wakeVoice();
  const c = study.on && $('.cab'), a = c && c.animate([{ opacity: 0 }], { duration: 120, easing: 'ease-out', fill: 'forwards' });
  soonAt = setTimeout(() => { soonAt = null; }, 1500);
  requestAnimationFrame(() => setTimeout(() => { clearTimeout(soonAt); soonAt = null; try { go(); } finally { if (a) a.cancel(); } }));
};
// tests and practice: the scene of the homework, and the sentences of the levels they are about
// a test needs the cards of the homework, its result the page of a lesson's results
const loadQuiz = lvs => Promise.all([loadStudy(), loadReport()]).then(() => loadScript('quiz.js')).then(() => Promise.all(lvs.map(l => loadScript(`bank/${l.toLowerCase()}.js`))));
const quizStop = () => { if (typeof Quiz !== 'undefined') Quiz.stop(); };
function openQuiz(v) {
  if (!inside()) return void openEnter();
  const keys = v[0] === '=' ? trainKeys(v) : [], lvs = keys.length ? [...new Set(keys.map(k => k.slice(0, 2)))] : [v.slice(0, 2)], put = () => Quiz.open(v, keys);
  if (wired()) return Wire.test(v, keys, lvs);
  if (typeof Quiz !== 'undefined' && lvs.every(l => BANK[l])) put(); else openPart(() => loadQuiz(lvs), put, 'test', 'Готовлю задания');
}
// the theory of a lesson by its parts, without a teacher
function openTheory(key) {
  if (!inside()) return void openEnter();
  wakeVoice();
  const lv = key.slice(0, 2), put = () => { if (theoryOf(key)) Primer.open(key); else Cab.open('plan', lv); };
  if (typeof Primer !== 'undefined' && theoryOf(key)) put(); else openPart(() => Promise.all([loadStudy(), loadTheory(lv)]).then(() => loadScript('primer.js')), put, 'theory', 'Открываю теорию');
}
// the test of the level
// a stop of the road (play.js): its tasks lie in a file for every section
const loadStop = i => Promise.all([loadStudy(), loadStyle('hw.css'), loadStyle('play.css'), loadScript('play.js')]).then(() => loadScript(`way/${Math.floor(i / 5) + 1}.js`));
const openStop = i => openPart(() => loadStop(i), () => Play.open(i), 'play', 'Открываю задания');
const openWay = () => { store.set('wayon', true); wayOn(); if (typeof Way !== 'undefined') Way.open(); else openPart(() => Promise.all([loadStyle('way.css'), loadScript('way.js')]), () => Way.open(), 'way', 'Открываю практику'); };
const loadGauge = () => Promise.all([loadStyle('gauge.css'), loadScript('glow.js'), loadScript('pen.js'), loadScript('gauge/bank.js')]).then(() => loadScript('gauge.js'));
// a test that has been left goes on for a day and a half (gauge.js: FRESH)
const halfGauge = () => { const d = store.get('gz', null); return !!d && !!arrOf(d.use).length && Date.now() - d.at < 40 * 3600000; };
// after the second test the next one opens a month later (level.js of the server counts and says when): 0 or the day in words
const gaugeRest = (at = S.gauge && S.gauge.next) => at > Date.now() ? new Date(at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }).replace(' ', '\u00a0') : 0;
const openGauge = end => inside() ? openPart(loadGauge, () => Gauge.open(end), 'gauge', 'Открываю тест') : openEnter({ mode: 'new' });
const openReport = (rep, fresh = false, sub = '') => openPart(loadReport, () => Recap.show(rep, fresh, sub), 'report', 'Готовлю итоги урока', S.screen === 'call' ? 30 : 160);
const openEnter = (o = {}) => openPart(loadEnter, () => Enter.open(() => o.hand ? Enter.hand(o.hand) : Enter.in(o.mode, o.note)), 'enter', 'Открываю вход', 260);
// the numbers of the owner. Whose page this is, the server knows: for everybody else the address is the main page, and nothing more is loaded
function openOwner() {
  const mine = !!store.get('num', 0), yes = r => !r.err || r.err === 'confirm'; let r;
  if (!mine) renderHome();
  openPart(async () => { r = await Acc.call('numbers', { days: Math.max(30, 2 * store.get('num', 30)) }); if (yes(r)) { store.set('mine', true); await Promise.all([loadStyle('owner.css'), loadScript('owner.js')]); } }, () => yes(r) ? (mine || S.screen === 'today') && Owner.open(r) : mine && renderHome(), 'owner', 'Открываю цифры', mine ? 160 : 2e9);
}
// what is kept, how the school works, a letter to it: a layer over the page that is open. The links to it are plain ones: #privacy,
// #terms, #contact. The letter takes its field and its words about errors from the way in
const openLegal = k => Promise.all([loadStyle('legal.css'), loadEnter().then(() => loadScript('legal.js'))]).then(() => Legal.open(k), () => { if (!S.screen) renderHome(); noNet(); });

// ---------- events ----------
const hideVeil = () => { const v = $('#veil'); if (v) v.hidden = true; };
// the thumb of a switch goes to the button that was pressed
function slide(b) { const s = b.closest('.seg'); s.dataset.i = String([...s.children].indexOf(b)); for (const x of s.children) x.setAttribute('aria-checked', String(x === b)); }
const toTop = (smooth) => window.scrollTo({ top: 0, behavior: smooth && !calmMotion() ? 'smooth' : 'auto' });
const ACT = {
  ...LAND,
  enter(b, v) { openEnter({ mode: v }); },
  // the main page of the school, for a student who is in
  about() { renderHome(true); toTop(); },
  // one more tap, so that nobody goes out by mistake
  leave(b) {
    const s = b.firstElementChild;
    if (b._on) { clearTimeout(b._on); b.disabled = true; swapText(s, 'Выходим'); return void Acc.leave(); }
    swapText(s, 'Точно выйти?');
    b._on = setTimeout(() => { b._on = 0; swapText(s, 'Выйти'); }, 3600);
  },
  theme(b) { Theme.flip(b); },
  // a check, an exam or a practice
  test(b, v) { soon(() => openQuiz(v)); },
  gauge(b, v) { openGauge(v === 'end'); },
  theory(b, v) { soon(() => openTheory(v)); },
  acc(b) { toggleAcc(b); },
  // the test that was asked for once more can be left as well
  home() { if (S.screen === 'gate' && S.trial) S.wish = null; renderHome(); toTop(); },
  // every lesson belongs to a student. The first one has a page of its own before it, for the microphone
  start(b) {
    if (!inside()) return void openEnter({ mode: 'new' });
    if (nextLesson() === TRIAL) return Gate.open();
    const fly = b && $('.cab') && (S.answer === 'type' ? canHear() : canTalk()) && Cab.leave(b);
    startLesson();
    if (fly) fly();
  },
  'gate-mic'() { Gate.mic(); },
  'gate-go'() { Gate.leave(); },
  'gate-text'() { Gate.leave(true); },
  wadd(b) { const en = b.dataset.en; if (inDict(en)) dropWord(en); else addWord(en, b.dataset.ru, b.dataset.ex || '', null, b.dataset.set); syncWadd(); if (S.L) toast(inDict(en) ? 'Добавлено в словарь' : 'Убрано из словаря'); },
  'sheet-close'() { hideVeil(); },
  // the results of a lesson, by the time it was given; the plan will stand at this lesson when the student comes back
  open(b, v) { const h = S.history.find(x => String(x.at) === v) || S.history[Number(v)]; if (!h) return; if (Cab.s === 'plan') PlanPage.want = PlanPage.lv === 'done' ? 'h' + h.at : h.key; openReport(h); toTop(); },
  // homework: the last one or that of an earlier lesson, from the beginning or one of its tasks
  hw(b, v) { soon(() => openHomework(lastWork(), v)); },
  work(b, v) { soon(() => openHomework(S.history.find(h => String(h.at) === v))); },
  // the card of a word
  'wp-close'() { closePop(); },
  'wp-add'() { if (pop && pop.en && pop.ru) { if (inDict(pop.en)) dropWord(pop.en); else addWord(pop.en, pop.ru, pop.phrase ? '' : pop.ctx); syncWadd(); repaintPop(pop); } },
  'wp-line'() {
    if (!pop) return;
    if (pop.entry) { const en = pop.entry; closePop(); return void translateEntry(en); }
    if (pop.line) return;
    const p = pop;
    p.line = true;
    repaintPop(p);
    trText(p.ctx).then(x => { p.line = x; }).catch(() => { p.line = 'Не получилось перевести фразу.'; }).then(() => repaintPop(p));
  },
  'sel-tr'(b) { const txt = b._t, r = b._r; b.remove(); if (!txt) return; try { window.getSelection().removeAllRanges(); } catch {} openPhrase(txt, r); }
};
// what the student does in the lesson
const CALL = {
  opt(L, b, v) {
    const [uid, oi] = String(v).split(':').map(Number), it = L.view.find(x => x.uid === uid);
    if (!it || !isTask(it) || answered(it) || !it.options[oi] || (it.state === 'try' && it.picked === oi) || L.failed || L.paused) return;
    const o = it.options[oi], ok = cmpNorm(o) === cmpNorm(it.answer);
    // a tap on a card that is not the one the teacher talks about brings it back into the talk
    if (L.on !== it) { L.on = it; L.front = it; }
    acted(L);
    // several answers: each tap adds one or takes it away, the button under them sends the answer
    if (it.answers) { it.sel = it.sel.includes(oi) ? it.sel.filter(i => i !== oi) : [...it.sel, oi].sort((p, q) => p - q); seen(L); return paintBoard(); }
    it.picked = oi;
    L.saidAt = Date.now();
    L.confused = 0;
    seen(L);
    // the app does not know the answer: the teacher judges
    if (!it.answer) { paintBoard(); return void say(L, `[The student tapped the answer «${o}» on the screen. Judge it and call check first.]`); }
    verdict(L, it, ok, 'tap');
    const go = () => say(L, () => withWords(L, () => `[The student tapped the answer «${o}» on the screen: ${ok ? 'right' : 'wrong'}. The screen has marked it, so do not call check. ${afterCheck(L, it)}]`));
    // in the test the next question takes the place of this one: the student sees first what they have chosen
    if (it.k === 'q') setTimeout(() => { if (S.L === L && !L.ended && !L.paused && answered(it) && L.on === it) go(); }, 520); else go();
  },
  'opts-ok'(L, b, v) {
    const it = L.view.find(x => String(x.uid) === v);
    if (!it || answered(it) || !it.sel.length || L.failed || L.paused) return;
    const ok = allGood(it, it.sel), x = selText(it, it.sel);
    acted(L);
    L.saidAt = Date.now();
    L.confused = 0;
    seen(L);
    verdict(L, it, ok, 'tap');
    say(L, () => withWords(L, () => `[The student chose «${x}» on the screen: ${ok ? 'right' : 'wrong'}. The screen has marked it, so do not call check. ${afterCheck(L, it)}]`));
  },
  confused(L) {
    if (!Live.ready) return;
    seen(L);
    L.confused++;
    // a second press in a row: the teacher stays on it until it is clear
    say(L, L.confused >= 2 ? MSG.confusedAgain : MSG.confused);
    toast(L.confused >= 2 ? 'Разберём это по шагам' : 'Сейчас объясню по-другому');
  },
  mic(L) { if (!L.hold) setMic(!L.mic); },
  type() { openType('', 'say'); },
  'type-close'(L) { if (L.text) voiceOn(); else closeType(); },
  'by-text'() { textOn(); },
  ink() { openSheet(); },
  pen(L, b) { const p = padNow(); if (p) p.use(+b.dataset.v); },
  'ink-undo'() { const p = padNow(); if (p) p.undo(); },
  'ink-send'() { showInk(); },
  'ink-close'() { closeSheet(); },
  'veil-close'() { hideVeil(); },
  fix(L) { const e = lastS(L); L.fixing = e; openType(e ? e.x : '', 'fix'); },
  // the link in the line under the captions: the last answer was heard wrong, the student says it again
  redo(L) { const c = lastDone(L, null); if (!c || L.failed || L.paused) return; seen(L); say(L, () => `[${takeBack(L, '', c)}]`); paintCaps(); },
  pause() { openClock(false); pauseLesson(); },
  resume() { resumeLesson(); },
  clock() { openClock($('#menu').hidden); },
  change() { openClock(false); openChange(); },
  // the plan of the lesson, whenever the student wants to see it; the same tap puts it away
  plan(L) {
    const m = mapCard(L), away = frontOf(L) === m;
    seen(L);
    openClock(false);
    m.just = '';
    if (away) { L.peek = null; if (L.front === m) L.front = L.on === m ? null : L.on; }
    else if (L.view.includes(m)) { L.peek = null; L.front = m; } else L.peek = m;
    paintBoard();
  },
  chg(L, b, v) { askChange(v); },
  tab(L, b, v) { const it = L.view.find(x => String(x.uid) === v); seen(L); if (!it) return; L.peek = null; L.front = it; paintBoard(); },
  pin(L, b, v) { pinBoard(v); },
  // the drawing of the theory once more
  replay() { const c = $('#b-view')._cur; if (c) Fig.play(c); },
  'win-x'(L, b, v) { closeWin(Number(v)); },
  chip(L, b, v) { L.chip = L.chip === Number(v) ? 0 : Number(v); paintWins(); },
  drawer(L, b, v) { openDrawer(v); },
  'drawer-close'() { closeDrawer(); },
  // a note in the notebook opens where it stands
  nc(L, b, v) { toggleAcc(b); L.nopen = b.closest('.nc').classList.contains('open') ? Number(v) : 0; seen(L); $('#drawer')._h = ''; },
  'note-pin'(L, b, v) {
    const n = noteById(Number(v));
    if (!n) return;
    const fly = pinItem(L, noteItem(n), b.closest('.nc'));
    seen(L);
    if (!fly) return;
    if (!pc()) closeDrawer();
    paintBoard(); paintDrawer();
    fly();
  },
  // the teacher goes over the note again, with the card on the board
  'note-ask'(L, b, v) {
    const n = noteById(Number(v));
    if (!n || L.failed || L.paused) return;
    L.peek = { ...noteItem(n), uid: 'n' + n.id, peek: true };
    seen(L);
    closeDrawer();
    paintBoard();
    say(L, MSG.again(n));
  },
  'tl-tr'(L, b, v) { const e = L.log.find(x => x.id === v); if (!e) return; translateEntry(e).then(() => paintDrawer()); paintDrawer(); },
  tk(L, b, v) {
    const it = L.taskLog.find(x => String(x.uid) === v);
    if (!it) return;
    seen(L);
    closeDrawer();
    if (L.view.includes(it)) { L.peek = null; L.front = it; } else L.peek = it;
    paintBoard();
  },
  end() { askEnd(); },
  'end-yes'(L) {
    hideVeil();
    if (L.elapsed < 60000) return endLesson('quit');
    L.ending = Date.now();
    if (L.paused) return resumeLesson();
    if (!Live.ready) return endLesson('quit');
    say(L, MSG.end(L));
    paintStatus();
  },
  'end-no'(L) { if (L.paused) showPause(); else hideVeil(); },
  quit() { endLesson('quit'); },
  retry(L) { retryLesson(L); }
};
document.addEventListener('click', e => {
  // a tap outside the word card closes it
  if (pop && !pop.el.contains(e.target)) closePop();
  // a tap outside the small menu closes it
  if (S.L && $('#menu') && !$('#menu').hidden && !e.target.closest('#menu,#c-clock')) openClock(false);
  // a tap beside an open pinned card closes it
  if (S.L && S.L.chip && !e.target.closest('.win.tab,.chip,.wpop')) { S.L.chip = 0; paintWins(); }
  // a tap beside a list closes it
  if (e.target.id === 'veil' && !S.L) { e.target.hidden = true; return; }
  const b = e.target.closest && e.target.closest('[data-act]');
  if (!b) return tapWord(e);
  if (b.disabled) return;
  const act = b.dataset.act, v = b.dataset.v;
  if (b.tagName === 'A') e.preventDefault();
  if (ACT[act]) ACT[act](b, v, e);
  else if (S.L && CALL[act]) CALL[act](S.L, b, v);
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.input;
  if (k !== 'name') return;
  S.name = e.target.value.trim().slice(0, 40);
  save();
  if ($('.me-e')) Me.names();
});
// selected text gets a "Перевести" button; Escape, scrolling or turning the phone closes the word card
document.addEventListener('selectionchange', () => { clearTimeout(selT); selT = setTimeout(paintSelBar, 250); });
document.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('#selbar')) e.preventDefault(); });
document.addEventListener('touchmove', e => { if (pop && !pop.el.contains(e.target)) closePop(); }, { passive: true });
document.addEventListener('wheel', e => { if (pop && !pop.el.contains(e.target)) closePop(); }, { passive: true });
// hold to talk: finger or mouse on the big button, or the space bar on a computer
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('[data-act=ptt]');
  if (!b || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault();
  try { b.setPointerCapture(e.pointerId); } catch {}
  pttDown();
});
const pttRelease = () => { if (S.L && S.L.ptt) pttUp(); };
document.addEventListener('pointerup', pttRelease);
document.addEventListener('pointercancel', pttRelease);
document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('[data-act=ptt]')) e.preventDefault(); });
const inField = e => !!(e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'));
// what lies behind an open window is out of reach: for a finger, for the keys and for a screen reader
const shaded = new Set();
let shadeFrom = null;
function shade() {
  const v = $('#veil'), d = $('#drawer'), top = v && !v.hidden ? v : d && drawerTab() && !pc() ? d : null;
  for (const x of shaded) if (!x.isConnected || !top || x === top) { x.inert = false; shaded.delete(x); }
  if (!top) { const f = shadeFrom; shadeFrom = null; if (f && f.isConnected && document.activeElement === document.body) f.focus({ preventScroll: true }); return; }
  for (const x of top.parentElement.children) if (x !== top && !x.inert && !(top === d && x.id === 'dim')) { x.inert = true; shaded.add(x); }
  if (!top.contains(document.activeElement)) { shadeFrom ||= document.activeElement; top.tabIndex = -1; top.focus({ preventScroll: true }); }
}
new MutationObserver(shade).observe($('#app'), { subtree: true, attributes: true, attributeFilter: ['hidden'] });
matchMedia('(min-width:760px)').addEventListener('change', shade);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (pop) return closePop();
    if (S.L && !$('#veil').hidden) { const x = $('#veil').querySelector('[data-act=veil-close],[data-act=end-no]'); return void (x && x.click()); }
    if (S.L && S.L.typing) return S.L.text ? $('#c-text').blur() : closeType();
    if (S.L && !$('#menu').hidden) return openClock(false);
    if (S.L && drawerTab()) return closeDrawer();
    if (S.L && Caps.open) return Caps.hide();
    if (!S.L && $('#veil') && !$('#veil').hidden) return hideVeil();
    if (S.screen === 'gate') return ACT.home();
    if (S.screen === 'homework' && Work && Work.view !== 'list') return showWork();
  }
  // a marked place in a text is pressed with the keys too
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role=button][data-act]:not(button)')) { e.preventDefault(); return void e.target.click(); }
  const L = S.L;
  if (!L || L.ended || e.altKey || e.ctrlKey || e.metaKey || inField(e) || !$('#veil').hidden) return;
  if (L.hold && e.code === 'Space') { e.preventDefault(); if (!e.repeat) pttDown(); return; }
  if (e.repeat) return;
  if (/^[a-zа-яё]$/i.test(e.key)) { e.preventDefault(); const i = $('#c-text'), x = typeOn() ? i.value + e.key : e.key; openType(x, L.typing || 'say'); i.dispatchEvent(new Event('input', { bubbles: true })); return; }
  // the arrows change the card on the board
  if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && L.view.length) {
    e.preventDefault();
    const i = L.view.indexOf(frontOf(L)), j = i < 0 ? 0 : (i + (e.key === 'ArrowRight' ? 1 : -1) + L.view.length) % L.view.length;
    L.peek = null;
    L.front = L.view[j];
    paintBoard();
  }
});
document.addEventListener('keyup', e => { if (e.code === 'Space' && S.L && S.L.ptt) { e.preventDefault(); pttUp(); } });
let sizeT = 0;
window.addEventListener('resize', () => {
  if (pop) closePop();
  clearTimeout(sizeT);
  sizeT = setTimeout(() => {
    const L = S.L;
    if (!L || S.screen !== 'call') return;
    winsFit(L);
    if (typeOn()) sizeType();
    Caps.size();
    placeLight();
    paintBoard();
    if ($('#b-view')._cur) { cutOpts($('#b-view')); tails($('#b-view')._cur); }
  }, 80);
});
// the lesson waits while the app is in the background, so no minutes are lost
document.addEventListener('visibilitychange', () => {
  const L = S.L;
  if (!L || L.ended || PREVIEW) return;
  if (document.visibilityState === 'hidden') pauseLesson('hidden'); else wake(true);
});
window.addEventListener('pagehide', () => { if (S.L && !S.L.ended) Live.close(); });
// ---------- the part of the screen that is seen ----------
// A page that is as high as the screen stands on the part over the keyboard. Safari says how much that is only when the keyboard
// is up, and until then it pushes the page by itself: the field jumps away from the finger and comes back. So the page makes room
// at the touch, as much as the last time, and Safari finds the field where it can be seen.
const Keyb = {
  ios: CSS.supports('-webkit-touch-callout', 'none'), h: 0, top: 0, want: '', t: 0, k: 0, from: null, own: false,
  typed: x => !!x && (x.tagName === 'TEXTAREA' || (x.tagName === 'INPUT' && !/^(?:button|checkbox|radio|range|file)$/.test(x.type))),
  page: x => x && x.closest && x.closest('.ent,.hs,.hw,.call,.lg'),
  id: () => window.innerWidth > window.innerHeight ? 'kbl' : 'kbp',
  // mid: what is to be done when everything has its new place and nothing moves yet
  put(h, top = 0, mid = null) {
    h = Math.round(h); top = Math.round(top);
    if (h === this.h && top === this.top) return void (mid && mid());
    this.h = h; this.top = top;
    const r = document.documentElement.style, set = () => { r.setProperty('--vvh', h + 'px'); r.setProperty('--vvt', top + 'px'); };
    // Only the pages that fill the screen are as high as what is seen of it. While another one is scrolled, the bar of the browser comes and
    // goes: with these two on the root everything would be counted anew in the middle of the scroll
    if (!$('.ent,.hs,.hw,.call,.lg,.gz')) { for (const x of ['--vvh', '--vvt']) if (r.getPropertyValue(x)) r.removeProperty(x); return void (mid && mid()); }
    if ($('.ent') && typeof Enter !== 'undefined') Enter.bend(set, mid); else { set(); if (mid) mid(); }
    if (S.L && Caps.v) { Caps.size(); placeLight(); if (typeOn()) sizeType(); }
  },
  fit() {
    const vv = window.visualViewport, H = window.innerHeight, up = H - vv.height > 120;
    // two fingers have made the page larger: that is no keyboard
    if (vv.scale > 1.01) return;
    if (this.want && (this.want === 'open') !== up) return;
    this.want = '';
    clearTimeout(this.t); clearTimeout(this.k);
    if (up) { this.own = false; store.set(this.id(), Math.round(vv.height)); }
    // Safari has pushed the page all the same: it is asked to go back before the page follows it
    if (vv.offsetTop > 1 && this.ios && this.page(document.activeElement)) { window.scrollTo(0, 0); this.k = setTimeout(() => this.put(vv.height, vv.offsetTop), 90); return this.put(vv.height, this.top); }
    this.put(vv.height, vv.offsetTop);
  },
  // a tablet with real keys shows no keyboard: then no room is made any more
  wish(way, h, mid) { this.want = way; clearTimeout(this.t); this.t = setTimeout(() => { if (this.want === 'open') this.own = true; this.want = ''; this.fit(); }, 1100); this.put(h, 0, mid); },
  open(x) {
    const H = window.innerHeight, L = Math.max(screen.width, screen.height), n = x.value.length, go = () => {
      x.focus({ preventScroll: true });
      // a text that is there already is written on, not written before
      try { if (n && !x.selectionEnd) x.setSelectionRange(n, n); } catch { /* a field for an address has no place to ask for */ }
    };
    if (this.own || H - visualViewport.height > 120) return go();
    // the first time there is only a guess: as much as the keyboards of these phones leave
    this.wish('open', Math.min(H, store.get(this.id(), 0) || Math.round(H > window.innerWidth ? L * (L > 740 ? 0.46 : 0.43) : Math.min(screen.width, screen.height) * 0.36)), go);
  },
  start() {
    if (!window.visualViewport) return;
    for (const n of ['resize', 'scroll']) visualViewport.addEventListener(n, () => this.fit());
    this.fit();
    document.addEventListener('touchstart', e => { const t = e.touches[0]; this.from = e.touches.length === 1 ? [t.clientX, t.clientY, e.timeStamp] : null; }, { passive: true });
    document.addEventListener('touchend', e => {
      const x = e.target, t = e.changedTouches[0], a = this.from;
      if (!this.ios || !a || !this.typed(x) || x === document.activeElement || !this.page(x) || Math.hypot(t.clientX - a[0], t.clientY - a[1]) > 12 || e.timeStamp - a[2] > 600) return;
      e.preventDefault();
      this.open(x);
    }, { passive: false });
    document.addEventListener('focusout', () => { if (this.ios) setTimeout(() => { if (this.h < window.innerHeight - 120 && !this.typed(document.activeElement)) this.wish('shut', window.innerHeight); }, 70); });
  }
};
Keyb.start();
if (PREVIEW) loadScript('preview.js');
// the first page may stand already: first.js has put it there
else if (!S.screen) {
  // why the student is outside, when it was not their own wish
  let note = '';
  try { note = sessionStorage.getItem('note') || ''; sessionStorage.removeItem('note'); } catch {}
  if (note && !inside() && !location.hash.startsWith('#in=')) openEnter({ mode: 'in', note });
  else Nav.route();
}
