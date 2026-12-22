'use strict';
// The screens around the lesson and everything the student does with a finger, a mouse or the keyboard.
const lvText = () => S.level === '?' ? 'Не знаю' : S.level === 'A0' ? 'С нуля' : `${S.level} · ${(LV_NAME[S.level] || '').toLowerCase()}`;
const ansAbout = () => S.answer === 'hold' ? 'Держи кнопку, пока говоришь: преподаватель не перебьёт, даже если ты задумаешься.' : 'Говори как по телефону. Если преподаватель перебивает, пока ты думаешь, выбери «Держу кнопку».';
const nWord = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;
const nUrok = n => nWord(n, 'урок', 'урока', 'уроков');
// the line on top of a page stands exactly where the line of the lesson stands
const topBar = left => `<header class="bar">${left}<div class="c-acts">${themeBtn()}${left === LOGO ? `<button class="ib" data-act="home" aria-label="На главную">${IC.x}</button>` : ''}</div></header>`;
const back = title => `${topBar(`<button class="ib" data-act="home" aria-label="Назад">${IC.chevL}</button>`)}<h1>${title}</h1>`;
const page = (cls, body, t = teacher()) => `<div class="screen" style="${tv(t)}"><main class="page ${cls}">${body}</main><div class="veil fix" id="veil" hidden></div></div>`;
// rows that open: questions on the main page, details of a lesson. After the accordion of Unlumen UI (MIT, see LICENSES.md):
// the open one grows a little, its plus turns into a minus
const accHTML = (items, cls = '') => `<div class="acc ${cls}">${items.map(([q, a], i) => a ? `<section class="ac"><h3><button data-act="acc" aria-expanded="false"><span>${q}</span><i class="ac-i"></i></button></h3><div class="ac-p" inert><div><div class="ac-b">${a}</div></div></div></section>` : '').join('')}</div>`;

// ---------- lists that open over the page ----------
function openTeachers() {
  const t = teacher();
  openVeil(`<div class="sheet wide" role="dialog" aria-modal="true" aria-labelledby="th" style="${tv(t)}"><h3 id="th">Преподаватель</h3><div class="group" role="radiogroup" aria-label="Преподаватель">${TEACHERS.map(x => `<button class="row" role="radio" aria-checked="${x.id === t.id}" data-act="teacher" data-v="${x.id}">${orbHTML(x)}<span class="rl"><b>${x.ru}</b><small>${x.tag}. ${esc(x.about.split('. ')[0].replace(/\.$/, ''))}</small></span>${x.id === t.id ? IC.check : ''}</button>`).join('')}</div><button class="btn gray wide" data-act="sheet-close">Закрыть</button></div>`);
}
function openLessons() {
  const L = nextLesson();
  if (L === TRIAL) return;
  const lv = courseLevel() || 'A1', list = planFor(lv);
  openVeil(`<div class="sheet wide" role="dialog" aria-modal="true" aria-labelledby="lh" style="${tv(teacher())}"><h3 id="lh">Уроки ${lv}</h3><p>Пройдено ${list.filter(x => S.done[x.key]).length} из ${list.length}</p><div class="group scroll">${list.map(x => `<button class="row" data-act="pick" data-v="${esc(x.key)}" aria-current="${x.key === L.key}"><span class="num${S.done[x.key] ? ' done' : ''}">${S.done[x.key] ? IC.check : x.n}</span><span class="rl"><b>${esc(x.t)}${x.added ? '<em class="tag">для тебя</em>' : ''}</b><small>${esc(x.added && x.why ? x.why : x.g)}</small></span></button>`).join('')}</div><button class="btn gray wide" data-act="sheet-close">Закрыть</button></div>`);
  const cur = $('#veil .row[aria-current=true]');
  if (cur) cur.scrollIntoView({ block: 'center' });
}
function openLevels() {
  const sub = { '?': 'Определит пробный урок', A0: 'Начнём с самых первых слов' };
  openVeil(`<div class="sheet wide" role="dialog" aria-modal="true" aria-labelledby="lvh" style="${tv(teacher())}"><h3 id="lvh">Уровень</h3><p>Если сомневаешься, выбери «Не знаю»: уровень определит пробный урок.</p><div class="group scroll" role="radiogroup" aria-labelledby="lvh">${LEVELS.map(l => { const on = S.level === l.id; return `<button class="row" role="radio" aria-checked="${on}" data-act="level" data-v="${l.id}"><span class="rl"><b>${l.chip}</b><small>${sub[l.id] || LV_NAME[l.id]}</small></span>${on ? IC.check : ''}</button>`; }).join('')}</div><button class="btn gray wide" data-act="sheet-close">Закрыть</button></div>`);
}

// everything that is set once lives here, away from the lesson
function renderSettings() {
  screenIn('settings');
  document.title = 'Настройки · ' + BRAND;
  const t = teacher();
  const mem = S.mem.facts.length ? `<h2 class="gh">Что помнит преподаватель</h2><div class="group">${S.mem.facts.map((f, i) => `<div class="row"><span class="rl">${esc(f.x)}</span><button class="tb sm" data-act="forget" data-v="${i}" aria-label="Забыть: ${esc(f.x)}">${IC.x}</button></div>`).reverse().join('')}</div><p class="gnote">Преподаватель запоминает важное о тебе, чтобы уроки были про тебя. Лишнее можно удалить.</p>` : '';
  const hist = S.history.length ? `<h2 class="gh">Прошлые уроки</h2><div class="group">${S.history.slice(0, 10).map((h, i) => `<button class="row" data-act="open" data-v="${i}"><span class="rl"><b>${esc(h.title)}${h.trial && h.level ? ' · ' + esc(h.level) : ''}</b><small>${fmtDate(h.at)} · ${h.min} мин</small></span>${IC.chevR}</button>`).join('')}</div>` : '';
  app.innerHTML = page('settings', `${back('Настройки')}
    <div class="group first">
      <label class="row" for="nm"><span class="rl">Имя</span><input class="rin" id="nm" data-input="name" value="${esc(S.name)}" placeholder="Необязательно" autocomplete="given-name" maxlength="40"></label>
      <button class="row" data-act="levels" aria-haspopup="dialog"><span class="rl">Уровень</span><span class="rval" id="set-lv">${lvText()}</span>${IC.chevR}</button>
      <button class="row" data-act="teachers" aria-haspopup="dialog"><span class="rl">Преподаватель</span><span class="rval">${orbHTML(t, 'xs')}${t.ru}</span>${IC.chevR}</button>
    </div>
    <p class="gnote">${S.trial ? 'Поменяй уровень, если уроки слишком лёгкие или слишком трудные.' : 'Не знаешь свой уровень — его определит пробный урок. Знаешь — выбери и сразу начинай курс.'}</p>
    <h2 class="gh" id="ans-h">Как отвечать преподавателю</h2>
    <div class="seg" data-i="${S.answer === 'hold' ? 1 : 0}" role="radiogroup" aria-labelledby="ans-h"><button role="radio" aria-checked="${S.answer !== 'hold'}" data-act="answer" data-v="auto">Просто говорю</button><button role="radio" aria-checked="${S.answer === 'hold'}" data-act="answer" data-v="hold">Держу кнопку</button></div>
    <p class="gnote" id="ans-about">${ansAbout()}</p>
    <h2 class="gh" id="thm-h">Оформление</h2>
    <div class="seg" id="thm" data-i="${S.theme === 'dark' ? 2 : S.theme === 'light' ? 1 : 0}" style="--n:3" role="radiogroup" aria-labelledby="thm-h">${[['', 'Системное'], ['light', 'Светлое'], ['dark', 'Тёмное']].map(([v, x]) => `<button role="radio" aria-checked="${(S.theme || '') === v}" data-act="look" data-v="${v}">${x}</button>`).join('')}</div>
    ${mem}${hist}
    ${S.trial ? `<h2 class="gh">Проверка уровня</h2><div class="group"><button class="row" data-act="retrial"><span class="rl">Пройти пробный урок ещё раз</span>${IC.chevR}</button></div>` : ''}
    <p class="gnote">В наушниках преподаватель слышит тебя лучше: без них он может услышать сам себя.</p>`);
  tidy(app);
}

// ---------- after a lesson ----------
// a line of thought: what matters first is bright, the rest is grey, as in the captions
const twoTone = x => { const m = /^(.+?[.!?…])\s+([\s\S]+)$/.exec(String(x || '').trim()); return m ? `${esc(m[1])} <span class="soft">${esc(m[2])}</span>` : esc(x); };
const lowFirst = x => /^[А-ЯЁ][а-яё]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
function renderReport(rep, fresh = false) {
  screenIn('report');
  document.title = 'Итоги урока · ' + BRAND;
  const t = TEACHERS.find(x => x.id === rep.teacher) || teacher();
  const mistakes = rep.mistakes.length ? `<div class="mks" data-tr>${rep.mistakes.map(m => `<div class="mk"><p class="was">${esc(m.said)}</p><p class="now">${esc(m.correct)}</p>${m.note ? `<small>${esc(m.note)}</small>` : ''}</div>`).join('')}</div>` : '';
  const words = rep.words.length ? `<div class="ws" data-tr>${rep.words.map(w => `<div class="w2"><b>${esc(w.en)}</b><span>${esc(w.ru)}</span>${waddHTML(w.en, w.ru)}</div>`).join('')}</div>` : '';
  const talk = rep.log.length ? `<div class="d-talk" data-tr>${rep.log.map(x => x.r === 't' ? `<div class="m-t"><p class="t-line">${esc(x.x)}</p>${x.tr ? `<p class="tr">${esc(x.tr)}</p>` : ''}</div>` : `<div class="m-s"><span class="bub">${esc(x.x)}</span></div>`).join('')}</div>` : '';
  const added = (rep.added || []).map(a => `<div class="mk"><p class="now">${esc(a.t)}</p><small>${esc(a.why || a.g)}</small></div>`).join('');
  const notes = (rep.notes || []).map(noteById).filter(Boolean).map(x => `<div class="nt">${noteBox(x)}</div>`).join('');
  const facts = (rep.facts || []).map(f => `<li>${esc(f)}</li>`).join('');
  const n = rep.total || 0, count = (x, k) => `${x}<small>${k}</small>`;
  let head, body;
  if (rep.trial && rep.level) {
    // after the trial: the level first, then what to work on and the course
    const lv = rep.level === 'A0' ? 'A1' : rep.level, plan = planFor(lv), first = plan[0], all = LEVELS.slice(1).map(x => x.id);
    const focus = (rep.focus || []).map((f, i) => i ? lowFirst(f) : f).join(', ');
    head = `<header class="rhero lvl"><p class="lead">Твой уровень</p><p class="big">${esc(rep.level)}</p><ol class="scale" aria-hidden="true">${all.map(x => `<li${x === rep.level ? ' class="on"' : ''}>${x}</li>`).join('')}</ol>${rep.strengths ? `<p class="say">${twoTone(rep.strengths)}</p>` : ''}</header>`;
    body = `<section class="next"><p class="lead">Курс ${lv}, ${plan.length} ${nUrok(plan.length)} по 50 минут</p><h2>${esc(first.t)}</h2><p>${esc(first.g)}${focus ? `. Начнём с того, что сейчас труднее всего: ${esc(lowFirst(focus))}.` : ''}</p>${fresh ? `<button class="btn big" data-act="start"><span>Начать первый урок</span>${IC.arrow}</button>` : ''}</section>`
      + accHTML([[count('Ошибки', rep.mistakes.length), mistakes], [count('Новые слова', rep.words.length), words], ['Весь разговор', talk]]);
  } else {
    head = `<header class="rhero"><p class="lead">${rep.trial ? 'Пробный урок' : 'Урок окончен'}, ${rep.min} мин</p><h1>${esc(rep.title)}</h1>${n ? `<p class="score"><b>${rep.right || 0} из ${n}</b> ${nWord(n, 'задания', 'заданий', 'заданий')} верно</p>` : ''}${rep.trial ? '<p class="say">Уровень не определился. <span class="soft">Урок закончился раньше теста. Пройди пробный урок ещё раз, когда будет 10 свободных минут.</span></p>' : rep.summary ? `<p class="say">${twoTone(rep.summary)}</p>` : ''}</header>`;
    body = (rep.homework ? `<section class="next"><p class="lead">Домашнее задание</p><p class="hw">${esc(rep.homework)}</p>${rep.next ? `<p>В следующий раз: ${esc(lowFirst(rep.next))}</p>` : ''}</section>` : '')
      + accHTML([[count('Ошибки', rep.mistakes.length), mistakes], [count('Новые слова', rep.words.length), words], ['Конспект', notes],
        [`${esc(t.ru)} ${t.f ? 'добавила' : 'добавил'} в твой курс`, added], [`Что ${esc(t.ru)} ${t.f ? 'запомнила' : 'запомнил'} о тебе`, facts && `<ul class="ls">${facts}</ul>`],
        ['Вернёмся позже', rep.parked.length ? `<ul class="ls">${rep.parked.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="gnote in">Преподаватель повторит это в начале следующего урока.</p>` : ''], ['Весь разговор', talk]]);
  }
  app.innerHTML = page('rep', `<canvas class="r-light" aria-hidden="true"></canvas>${topBar(LOGO)}${head}${body}<div class="pfoot"><button class="${fresh && rep.trial && rep.level ? 'link' : 'btn big'}" data-act="home">${fresh && rep.trial && rep.level ? 'На главную' : 'Готово'}</button></div>`, t);
  tidy(app);
  // the light of the teacher stays on the upper edge
  const c = $('.r-light');
  if (window.Orb && c) { const o = new Orb(c, t.o, { mode: 'idle' }); if (o.ok) { const W = c.clientWidth, H = c.clientHeight, R = Math.max(480, W * 1.35); o.place({ x: W / 2, y: H + R + 2, r: R, g: Math.min(200, 90 + W * 0.09), b: 0, h: 1 }, true); } }
  const open = $('.acc .ac button');
  if (open && fresh) toggleAcc(open, true);
  if (fresh && (rep.level || rep.min >= 5)) cheers(t);
  prepPack(nextLesson());
}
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
// the lesson is over: confetti from both lower corners in the colours of the teacher, with the sign of the school among
// the pieces (canvas-confetti, ISC, as in "Confetti" of Magic UI). The file is loaded only here.
let confLib = null;
const loadConfetti = () => confLib || (confLib = loadScript('confetti.js').then(() => window.confetti, e => { confLib = null; throw e; }));
async function cheers(t) {
  if (calmMotion()) return;
  let lib = null;
  try { lib = await loadConfetti(); } catch { return; }
  if (S.screen !== 'report') return;
  const c = document.createElement('canvas');
  c.className = 'conf';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);
  const fire = lib.create(c, { resize: true, useWorker: false, disableForReducedMotion: true }), wide = window.innerWidth >= 760, dark = Theme.now === 'dark';
  let sign = null;
  try { sign = lib.shapeFromPath({ path: MARK }); } catch {}
  const o = { colors: [...t.o, dark ? '#ffffff' : '#0b0b0d'], ticks: 260, gravity: 0.92, decay: 0.925, spread: 58, startVelocity: wide ? 78 : 58, scalar: wide ? 1.08 : 0.92 };
  const both = (n, x = {}) => { fire({ ...o, ...x, particleCount: n, angle: 62, origin: { x: -0.02, y: 0.98 } }); return fire({ ...o, ...x, particleCount: n, angle: 118, origin: { x: 1.02, y: 0.98 } }); };
  both(wide ? 56 : 34);
  if (sign) both(wide ? 9 : 6, { shapes: [sign], scalar: wide ? 2.6 : 2.1, ticks: 300 });
  for (let i = 1; i < 6; i++) { await new Promise(r => setTimeout(r, 170)); if (S.screen !== 'report') break; both(wide ? 13 : 8, { startVelocity: o.startVelocity * (1 - i * 0.05) }); }
  await both(4);
  c.remove();
}

// my words and the notes from all lessons
function renderWords(tab = 'dict') {
  const same = S.screen === 'words';
  screenIn('words');
  document.title = 'Словарь · ' + BRAND;
  let body;
  if (tab === 'notes') {
    const groups = [];
    for (const n of S.notes.slice().reverse()) {
      let g = groups.find(x => x.lesson === n.lesson && Math.abs(x.at - n.at) < 6 * 3600000);
      if (!g) groups.push(g = { lesson: n.lesson, lt: n.lt, at: n.at, items: [] });
      g.items.push(n);
    }
    body = groups.length ? groups.map(g => `<h2 class="gh">${esc(g.lt)} · ${fmtDate(g.at)}</h2>${g.items.map(n => `<div class="card nt" data-tr>${noteBox(n)}</div>`).join('')}`).join('')
      : `<div class="blankc">${IC.notes}<p>Конспект пока пуст</p><small>Правила, таблицы и слова, которые преподаватель показывает на доске, сохраняются сюда сами.</small></div>`;
  } else {
    body = S.dict.length ? `<div class="group wl">${S.dict.map(d => `<div class="row"><span class="rl"><b>${esc(d.en)}</b><small>${esc(d.ru)}</small></span>${(d.box || 0) >= 3 ? `<i class="known" role="img" aria-label="Запомнено">${IC.check}</i>` : ''}<button class="tb sm" data-act="wdel" data-v="${esc(d.en)}" aria-label="Удалить ${esc(d.en)}">${IC.x}</button></div>`).join('')}</div>`
      : `<div class="blankc">${IC.book}<p>Словарь пока пуст</p><small>На уроке нажми на английское слово в субтитрах или на доске, потом «В словарь». Преподаватель повторит эти слова на следующих уроках.</small></div>`;
  }
  const seg = `<div class="seg" data-i="${tab === 'notes' ? 1 : 0}" role="tablist" aria-label="Мои записи"><button role="tab" aria-selected="${tab !== 'notes'}" data-act="wtab" data-v="dict">Словарь · ${S.dict.length}</button><button role="tab" aria-selected="${tab === 'notes'}" data-act="wtab" data-v="notes">Конспект · ${S.notes.length}</button></div>`;
  // the thumb of the switch slides, only the list below changes
  if (same && $('#w-body')) {
    const sg = $('.page .seg');
    sg.dataset.i = tab === 'notes' ? '1' : '0';
    [...sg.children].forEach((b, i) => { b.setAttribute('aria-selected', String((i === 1) === (tab === 'notes'))); b.textContent = i ? `Конспект · ${S.notes.length}` : `Словарь · ${S.dict.length}`; });
    $('#w-body').innerHTML = body;
    tidy($('#w-body'));
    move($('#w-body'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }]);
    return;
  }
  app.innerHTML = page('words', `${back('Мои записи')}${seg}<div id="w-body">${body}</div>`);
  tidy(app);
}

// ---------- events ----------
const hideVeil = () => { const v = $('#veil'); if (v) v.hidden = true; };
const toTop = (smooth) => window.scrollTo({ top: 0, behavior: smooth && !calmMotion() ? 'smooth' : 'auto' });
const ACT = {
  ...LAND,
  theme(b) { Theme.flip(b); },
  // light, dark, or as the device has it
  look(b, v) { S.theme = v; save(); Theme.put(); b.closest('.seg').dataset.i = String([...b.parentElement.children].indexOf(b)); for (const x of b.parentElement.children) x.setAttribute('aria-checked', String(x === b)); },
  acc(b) { toggleAcc(b); },
  home() { renderHome(); toTop(); },
  // the first lesson has a page of its own before it
  start() { if (nextLesson() === TRIAL) Gate.open(); else startLesson(); },
  'gate-who'(b, v) { Gate.who(v); },
  'gate-mic'() { Gate.mic(); },
  'gate-go'() { Gate.leave(); },
  settings() { renderSettings(); toTop(); },
  words() { renderWords(S.dict.length || !S.notes.length ? 'dict' : 'notes'); toTop(); },
  wtab(b, v) { renderWords(v); },
  wdel(b, v) { dropWord(v); renderWords('dict'); },
  wadd(b) { const en = b.dataset.en; if (inDict(en)) dropWord(en); else addWord(en, b.dataset.ru, ''); syncWadd(); if (S.L) toast(inDict(en) ? 'Добавлено в словарь' : 'Убрано из словаря'); },
  forget(b, v) { S.mem.facts.splice(Number(v), 1); save(); renderSettings(); },
  teachers() { openTeachers(); },
  lessons() { openLessons(); },
  levels() { openLevels(); },
  'sheet-close'() { hideVeil(); },
  teacher(b, v) { S.teacher = v; save(); if (S.screen === 'settings') return renderSettings(); hideVeil(); Land.choose(v); Land.who(v); },
  // a known level skips the trial; "Не знаю" brings it back
  level(b, v) { S.level = v; S.trial = v !== '?'; S.pick = null; save(); renderSettings(); },
  retrial() { S.trial = false; S.pick = null; save(); renderHome(); toTop(); },
  pick(b, v) { S.pick = v; save(); renderHome(); toTop(); },
  open(b, v) { const h = S.history[Number(v)]; if (h) { renderReport(h, false); toTop(); } },
  answer(b, v) {
    S.answer = v === 'hold' ? 'hold' : 'auto';
    save();
    const sg = b.closest('.seg'), ab = $('#ans-about');
    sg.dataset.i = S.answer === 'hold' ? '1' : '0';
    for (const x of sg.children) x.setAttribute('aria-checked', String(x.dataset.v === S.answer));
    if (ab) ab.textContent = ansAbout();
  },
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
    // several answers: each tap adds one or takes it away, the button under them sends the answer
    if (it.answers) { it.sel = it.sel.includes(oi) ? it.sel.filter(i => i !== oi) : [...it.sel, oi].sort((p, q) => p - q); seen(L); return paintBoard(); }
    it.picked = oi;
    L.saidAt = Date.now();
    L.confused = 0;
    seen(L);
    // the app does not know the answer: the teacher judges
    if (!it.answer) { paintBoard(); return void say(L, `[The student tapped the answer «${o}» on the screen. Judge it and call check first.]`); }
    verdict(L, it, ok, 'tap');
    const go = () => say(L, () => `[The student tapped the answer «${o}» on the screen: ${ok ? 'right' : 'wrong'}. The screen has marked it, so do not call check. ${afterCheck(L, it)}]`);
    // in the test the next question takes the place of this one: the student sees first what they have chosen
    if (it.k === 'q') setTimeout(() => { if (S.L === L && !L.ended && !L.paused && answered(it) && L.on === it) go(); }, 520); else go();
  },
  'opts-ok'(L, b, v) {
    const it = L.view.find(x => String(x.uid) === v);
    if (!it || answered(it) || !it.sel.length || L.failed || L.paused) return;
    const ok = allGood(it, it.sel), x = selText(it, it.sel);
    L.saidAt = Date.now();
    L.confused = 0;
    seen(L);
    verdict(L, it, ok, 'tap');
    say(L, () => `[The student chose «${x}» on the screen: ${ok ? 'right' : 'wrong'}. The screen has marked it, so do not call check. ${afterCheck(L, it)}]`);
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
  'type-close'() { closeType(); },
  fix(L) { const e = lastS(L); L.fixing = e; openType(e ? e.x : '', 'fix'); },
  // the link in the line under the captions: the last answer was heard wrong, the student says it again
  redo(L) { const c = lastDone(L, null); if (!c || L.failed || L.paused) return; seen(L); say(L, () => `[${takeBack(L, '', c)}]`); paintCaps(); },
  pause() { openClock(false); pauseLesson(); },
  resume() { resumeLesson(); },
  clock() { openClock($('#menu').hidden); },
  tab(L, b, v) { const it = L.view.find(x => String(x.uid) === v); seen(L); if (!it) return; L.peek = null; L.front = it; paintBoard(); },
  pin(L, b, v) { pinBoard(v); },
  'win-x'(L, b, v) { closeWin(Number(v)); },
  chip(L, b, v) { L.chip = L.chip === Number(v) ? 0 : Number(v); paintWins(); },
  'win-min'(L, b, v) { winMin(Number(v)); },
  'win-dock'(L, b, v) { winDock(Number(v), true); },
  'win-float'(L, b, v) { winDock(Number(v), false); },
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
    say(L, MSG.end);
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
document.addEventListener('submit', e => {
  e.preventDefault();
  const L = S.L, i = $('#c-text');
  if (e.target.dataset.form !== 'type' || !L || !i) return;
  const x = i.value.trim(), mode = L.typing;
  if (!x) return;
  seen(L, true);
  i.value = '';
  closeType();
  L.confused = 0;
  L.saidAt = Date.now();
  if (mode === 'fix') {
    const was = L.fixing && L.log.includes(L.fixing) ? L.fixing : lastS(L), old = was ? was.x : '';
    L.fixing = null;
    if (old === x) return;
    // a task that was marked by these words is marked again, by the right ones
    const c = L.lastCheck && L.lastCheck.log === was ? lastDone(L, null) : null;
    if (was) was.x = x; else addLog('s', x);
    if (L.utt && L.utt.log === was) { L.utt.text = L.utt.full = x; L.utt.redo = true; }
    say(L, () => `[You misheard the student: they did not say «${old}» but «${x}». ${takeBack(L, x, c)}]`);
    paintCaps();
    return;
  }
  const e1 = addLog('s', x), m = misheard(x), c = m && m.sure ? lastDone(L, e1) : null;
  if (L.utt) L.utt.done = true;
  if (c) say(L, () => `[${takeBack(L, m.rest, c)}]`);
  else say(L, () => { autoCheck(L, x); return x; });
  paintCaps();
});
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.input === 'name') { S.name = e.target.value.trim().slice(0, 40); save(); } });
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
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (pop) return closePop();
    if (S.L && S.L.typing) return closeType();
    if (S.L && !$('#menu').hidden) return openClock(false);
    if (S.L && drawerTab()) return closeDrawer();
    if (S.L && Caps.open) return Caps.hide();
    if (!S.L && $('#veil') && !$('#veil').hidden) return hideVeil();
    if (S.screen === 'gate') return ACT.home();
  }
  const L = S.L;
  if (!L || L.ended || L.typing || e.altKey || e.ctrlKey || e.metaKey || inField(e) || !$('#veil').hidden) return;
  if (L.hold && e.code === 'Space') { e.preventDefault(); if (!e.repeat) pttDown(); return; }
  if (e.repeat) return;
  if (/^[a-zа-яё]$/i.test(e.key)) { e.preventDefault(); return openType(e.key, 'say'); }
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
// a window: dragged by its top, resized by its corner; pulled out of the shelf, or dropped back on it
document.addEventListener('pointerdown', e => {
  const L = S.L, win = L && e.target.closest && e.target.closest('.win');
  if (!win) return;
  const w = L.wins.find(x => String(x.id) === win.dataset.w), dock = win.classList.contains('docked');
  if (!w) return;
  if (!dock && w.z !== winZ) { w.z = ++winZ; win.style.zIndex = String(w.z); }
  const rs = e.target.closest('.win-rs'), hd = e.target.closest('.win-h');
  if ((!rs && !hd) || e.target.closest('.wb') || (e.pointerType === 'mouse' && e.button !== 0)) return;
  e.preventDefault();
  const cr = $('.call').getBoundingClientRect(), r = win.getBoundingClientRect();
  wdrag = { w, pid: e.pointerId, size: !!rs, x0: e.clientX, y0: e.clientY, g: { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height }, el: win, moved: false, dock };
});
document.addEventListener('pointermove', e => {
  const d = wdrag, call = $('.call');
  if (!d || e.pointerId !== d.pid || !call) return;
  const dx = e.clientX - d.x0, dy = e.clientY - d.y0, W = call.clientWidth, H = call.clientHeight, w = d.w;
  if (!d.moved) {
    if (Math.abs(dx) + Math.abs(dy) < 8) return;
    d.moved = true;
    document.body.classList.add('wdrag');
    // out of the shelf: it becomes a window under the finger, of the same width
    if (d.dock) { Object.assign(w, { docked: false, min: false, z: ++winZ, w: Math.round(Math.min(d.g.w, 420)), h: 0, x: Math.round(d.g.x + Math.max(0, (d.g.w - Math.min(d.g.w, 420)) * (d.x0 - d.g.x) / d.g.w)), y: Math.round(d.g.y) }); d.g = { ...d.g, x: w.x, y: w.y, w: w.w }; paintWins(); d.el = winEl(w.id); d.el.getAnimations().forEach(a => a.cancel()); }
  }
  const s = d.el.style;
  if (d.size) {
    w.w = Math.round(Math.max(Math.min(240, W - 16), Math.min(d.g.w + dx, W - d.g.x - 8)));
    w.h = Math.round(Math.max(120, Math.min(d.g.h + dy, H - d.g.y - 8)));
    s.width = w.w + 'px'; s.height = w.h + 'px'; s.maxHeight = 'none';
    tails($('.win-c', d.el));
    return;
  }
  // while it moves, only the transform changes; the place is set when it is let go
  const g = d.to = clampGeo({ x: d.g.x + dx, y: d.g.y + dy, w: w.w, h: w.h }, d.el.offsetHeight);
  s.transform = `translate3d(${g.x - w.x}px,${g.y - w.y}px,0)`;
  if (wide()) { d.over = e.clientX > call.getBoundingClientRect().right - 150; $('#pins').classList.toggle('drop', d.over); }
});
const wdragEnd = e => {
  const d = wdrag;
  if (!d || e.pointerId !== d.pid) return;
  wdrag = null;
  document.body.classList.remove('wdrag');
  if ($('#pins')) $('#pins').classList.remove('drop');
  if (!d.moved || !S.L) return;
  if (d.over) return winDock(d.w.id, true);
  if (d.to) { d.w.x = d.to.x; d.w.y = d.to.y; }
  d.el.style.transform = '';
  S.wgeo = { x: d.w.x, y: d.w.y, w: d.w.w, h: d.w.h };
  save();
  paintWins();
};
document.addEventListener('pointerup', wdragEnd);
document.addEventListener('pointercancel', wdragEnd);
let sizeT = 0;
window.addEventListener('resize', () => {
  if (pop) closePop();
  clearTimeout(sizeT);
  sizeT = setTimeout(() => {
    const L = S.L;
    if (!L || S.screen !== 'call') return;
    for (const w of L.wins) { const el = $(`.win[data-w="${w.id}"]`); Object.assign(w, clampGeo(w, el ? el.offsetHeight : 0)); }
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
// the on-screen keyboard shrinks the visible area on phones: the lesson stays inside it
function fitViewport() {
  const vv = window.visualViewport, r = document.documentElement.style;
  if (!vv) return;
  r.setProperty('--vvh', vv.height + 'px');
  r.setProperty('--vvt', vv.offsetTop + 'px');
  if (S.L && Caps.v) { Caps.size(); placeLight(); }
}
if (window.visualViewport) { visualViewport.addEventListener('resize', fitViewport); visualViewport.addEventListener('scroll', fitViewport); }
fitViewport();
if (PREVIEW) loadScript('preview.js'); else Nav.route();
