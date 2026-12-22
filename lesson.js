'use strict';
// The lesson: what the teacher knows, what it can do with the screen, whose turn it is and when the next step comes.
// Three rules hold everything together:
//   - the teacher hears from the app what is on the screen, with every tool answer and before every phrase of the student;
//   - the screen changes when the words about it are heard, not when Google sends them;
//   - the student is right about what they have said: an answer that was heard wrong is taken back.

// ---------- cards ----------
const SLOT = { task: 'task', q: 'task', fix: 'fix', scene: 'scene', rule: 'rule', table: 'table', words: 'words' }, SLOT_ORDER = ['task', 'scene', 'rule', 'table', 'words', 'fix', 'info'];
let cardSeq = 0;
const isTask = it => !!it && (it.k === 'task' || it.k === 'q');
const answered = it => it.state === 'ok' || it.state === 'bad';
// a task that was answered wrong and left behind counts too: the score at the end is honest
const tried = it => answered(it) || it.tries > 0 || !!it.again;
// open: only the teacher can say whether the answer is good
function taskCard(t, n, of) {
  const all = t.k === 'pick' ? manyOf(t.a) : null;
  return { k: 'task', kind: t.k, n, of, prompt: t.p, options: (t.o || []).slice(), answers: all, answer: all ? all.join(', ') : t.a || '', hint: t.h || '', open: FREE.includes(t.k) || !t.a, review: !!t.review, state: null, tries: 0, picked: null, sel: [], bad: [], sent: '' };
}
const goalCard = L => L.trial ? { k: 'goal', goal: L.pack.goal, title: 'Мини-урок' } : { k: 'goal', goal: L.pack.goal, title: L.lesson.t, n: L.lesson.n };
const roleCard = (pk, L) => ({ k: 'role', scene: pk.role.scene, start: roleStart(pk.role, L), phrases: pk.role.phrases.slice() });
const sceneCard = sc => ({ k: 'scene', title: sc.title, lines: sc.lines.slice(), hook: sc.hook || '' });
const ruleCard = r => ({ k: 'rule', title: r.title, lines: r.lines.slice(), example: r.example, hook: r.hook || '' });
const tableCard = t => ({ k: 'table', title: t.title, cols: t.cols.slice(), rows: t.rows.map(r => r.slice()) });
const wordsCard = w => ({ k: 'words', words: w.slice() });

// What the student sees changes at the second of the teacher's turn when the words about it are heard. off: that second,
// or nothing for "after what has been said so far".
function later(L, run, off) {
  const t = L.turn;
  if (!t || t.done || t.state === 'cut' || L.fresh || (off == null && !t.len && !t.held)) return run();
  L.fx.push({ t, off: off == null ? t.len : off, run });
  L.fx.sort((a, b) => a.off - b.off);
}
function runFx(L, t, upTo) {
  while (L.fx.length) {
    const i = L.fx.findIndex(x => x.t === t && x.off <= upTo);
    if (i < 0) return;
    const [x] = L.fx.splice(i, 1);
    try { x.run(); } catch (e) { console.error(e); }
  }
}
const undoable = (L, back) => { if (L.turn && !L.fresh && !L.turn.done) L.turn.undo.push(back); };
// the student has answered a card on the screen: it stays, even if the teacher has not said a word about it yet
const acted = L => { if (L.turn && !L.turn.done) L.turn.undo = []; };
// the same for the cards in sight: if the student never hears the words, the cards go back too
function laterSeen(L, run, off) {
  let was = null;
  undoable(L, () => { if (was) Object.assign(L, was); });
  later(L, () => { was = { view: L.view, front: L.front }; run(); }, off);
}
// a card goes to the front; it takes the place of the one of its kind
function place(list, it) {
  const out = list.filter(x => x !== it && x.slot !== it.slot);
  out.push(it);
  while (out.length > 5) { const i = out.findIndex(x => x !== it && !isTask(x)); out.splice(i < 0 ? 0 : i, 1); }
  return out.sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
}
function show(L, it, off) {
  it.slot = it.own ? 'info' : SLOT[it.k] || 'info';
  it.uid = it.uid || ++cardSeq;
  it.at = Date.now();
  const desk = L.desk, on = L.on;
  L.desk = place(desk, it);
  L.on = it;
  L.boards.push(it);
  if (L.boards.length > 60) L.boards.shift();
  undoable(L, () => { L.desk = desk; L.on = on; });
  laterSeen(L, () => {
    if (it.gone) return;
    L.view = place(L.view, it);
    // a sheet the student is drawing on stays under their hand
    if (!L.peek || L.peek.k !== 'ink' || !L.peek.pad || !L.peek.pad.lines.length || L.peek.pad.shown) L.peek = null;
    // a card the student has pinned is in sight already: it lights up in its place, the board keeps the open task
    const pin = L.front && isTask(L.front) && !answered(L.front) && !isTask(it) ? onShelf(L, it) : null;
    if (pin) glow(pin.id); else L.front = it;
    paintBoard();
    paintTasks();
  }, off);
}
// a card the student brought to the front, or the one the teacher put up last
const frontOf = L => L.peek || L.front || null;

// ---------- what is on the screen, in words for the teacher ----------
// a gap is three dots for the teacher: a line of underscores gets read aloud
const dots = x => String(x || '').replace(/_{2,}/g, '…');
const optList = it => it.options.length ? ` (${it.options.join(' / ')})` : '';
function cardText(it) {
  if (!it) return 'no card, only the captions of what you say';
  if (it.k === 'ink') return it.pad && it.pad.shown ? 'the student\'s own drawing' : 'a blank sheet, the student is drawing on it';
  const st = !isTask(it) ? '' : it.pad && !it.pad.shown && it.pad.lines.length ? ', the student is drawing' : it.state === 'ok' ? ', answered right' : it.state === 'bad' ? ', answered' : it.state === 'try' ? ', one wrong try, the hint is shown' : ', not answered yet';
  switch (it.k) {
    case 'task': return `${it.n ? `task ${it.n}` : 'your own task'} «${dots(it.prompt)}»${optList(it)}${st}`;
    case 'q': return `test question ${it.n} «${dots(it.prompt)}»${optList(it)}${st}`;
    case 'rule': return it.own ? `an information card «${it.title}»` : `the rule «${it.title}»`;
    case 'table': return `the table «${it.title}»`;
    case 'words': return `the words: ${it.words.map(w => w.en).join(', ')}`;
    case 'scene': return `the scene «${it.title}»`;
    case 'role': return `the role-play «${it.scene}»`;
    case 'goal': return 'the goal of the lesson';
    case 'level': return `the level ${it.level}`;
    case 'fix': return `the correction «${it.said}» → «${it.correct}»`;
    case 'fixes': return `the corrections of the lesson: ${it.list.slice(-6).map(m => `«${m.said}» → «${m.correct}»`).join('; ')}`;
    case 'sum': return 'a summary of the lesson';
    default: return 'a card';
  }
}
function screenText(L) {
  const f = frontOf(L) && !L.fx.length ? frontOf(L) : L.on, rest = L.desk.filter(x => x !== f);
  const pins = L.wins.map(w => w.it).filter(x => x !== f);
  return `On the screen now: ${cardText(f)}.${rest.length ? ` One swipe away: ${rest.map(cardText).join('; ')}.` : ''}${pins.length ? ` The student keeps in sight: ${pins.map(cardText).join('; ')}.` : ''}`;
}
// which cards of the material the teacher can still bring in
function cardsLeft(L) {
  const pk = L.pack;
  if (!pk) return '';
  const all = [pk.scene && 'scene', 'rule', pk.table && 'table', pk.words.length && 'words', pk.role && 'role', pk.goal && 'goal'].filter(Boolean);
  return `Cards you can show with show_card: ${all.join(', ')}. There are no others.`;
}

// ---------- the placement test ----------
// The app picks the questions and works out the level (level.js); the teacher only asks them and hears the answers.
const levelOf = L => L.tested.length ? Place.level(L.own, L.tested) : L.own || 'A1';
// a question the student has not had, by chance: the next test is another one. The second one of a level is a translation
function freeQ(L, lv) {
  const left = TEST_BANK.filter(q => q.lv === lv && !L.asked.includes(q.id)), had = L.tested.filter(x => x.lv === lv).length, fit = left.filter(q => !q.o === (had === 1)), list = fit.length ? fit : left;
  return list[Math.floor(Math.random() * list.length)] || null;
}
function nextQ(L) {
  const done = L.tested, n = done.length;
  if (n >= TEST_LEN || done.some(x => x.talk)) return null;
  if (n < TEST_LEN - 1 && !Place.sure(L.own, done)) { const q = freeQ(L, Place.next(L.own, done)); if (q) return q; }
  // the last one is a talk at the level found; a beginner is spared it
  const lv = levelOf(L);
  return lv === 'A0' ? null : { id: 'T-' + lv, lv, p: TALK_BANK[lv], talk: true };
}
function askTest(L, q, off) {
  setStage(L, 'test');
  let it = L.qCards[q.id];
  if (!it) {
    const asked = L.asked.slice();
    it = L.qCards[q.id] = { k: 'q', qid: q.id, n: asked.length + 1, lv: q.lv, prompt: q.p, options: (q.o || []).slice(), answer: q.a || '', open: !!q.talk, talk: !!q.talk, state: null, tries: 0, picked: null };
    const fresh = it;
    undoable(L, () => { L.asked = asked; L.taskLog = L.taskLog.filter(x => x !== fresh); delete L.qCards[q.id]; fresh.gone = true; });
    L.asked.push(q.id);
    L.taskLog.push(it);
  }
  show(L, it, off);
  later(L, () => { if (it.gone) return; L.q = it.n; paintStages(); }, off);
  return it;
}
// a question that was not answered leaves without a trace
function withdraw(L, it) {
  it.gone = true;
  L.asked = L.asked.filter(x => x !== it.qid);
  delete L.qCards[it.qid];
  L.taskLog = L.taskLog.filter(x => x !== it);
  L.desk = L.desk.filter(x => x !== it);
  L.view = L.view.filter(x => x !== it);
  if (L.front === it) L.front = null;
  if (L.on === it) L.on = null;
}
const GAP = 'at the three dots stop for half a second in silence and say nothing in their place';
const readIt = it => it.kind === 'draw' ? 'Tell the student in one short sentence to draw it on the screen and to press the arrow when it is ready. Read the sentence twice, slowly. Then stop and wait in silence: the drawing comes to you as a picture.'
  : it.kind === 'write' ? 'Tell the student in one or two short sentences what to write; they type it on the screen. Then stop and wait in silence until the text comes.'
  : it.kind === 'pick' ? 'Read the question aloud, name the options and say that more than one is right. Then stop and wait for the answer.' : `${/_{2,}/.test(it.prompt) ? `Read it aloud: ${GAP}` : 'Read it aloud'}${it.options.length ? '; then name the options' : ''}. Then stop and wait for the answer.`;
const askLine = it => it.talk
  ? `The last question of the test is a talk, it is on the screen: «${it.prompt}» Ask it, then listen and do not interrupt. If the student says only a few words, ask one short question more. Then call check with level: the level of English you have just heard.`
  : `Question ${it.n} of the test is on the screen: «${dots(it.prompt)}»${optList(it)}. ${readIt(it)}`;
// what was hard: the teacher tells the student about it with the level
const missed = L => L.tested.filter(x => x.ok === false).map(x => { const q = TEST_BANK.find(y => y.id === x.id); return q ? `«${dots(q.p)}» → ${q.a}` : ''; }).filter(Boolean);
const testDone = L => { const m = missed(L); return `The test is over.${m.length ? ` What was hard for the student: ${m.join('; ')}.` : ' Every answer was right.'} Say one neutral word, nothing about the answers, and call set_level now: the app has worked out the level.`; };

// ---------- answers: checked by the app or by the teacher ----------
// what the student sees stays as it was until the words about it are heard
function hold(L, it, run) {
  const was = { state: it.state, tries: it.tries, picked: it.picked, sel: it.sel, bad: it.bad, sent: it.sent };
  if (!it.v) it.v = was;
  run();
  later(L, () => { it.v = null; paintBoard(); paintTasks(); });
}
const vis = it => it.v || it;
function verdict(L, it, ok, by, talk) {
  const was = { state: it.state, tries: it.tries, picked: it.picked, sel: it.sel, bad: it.bad, sent: it.sent, by: it.by }, sum = { right: L.right, wrong: L.wrong, tested: L.tested.map(x => ({ ...x })), lastCheck: L.lastCheck };
  if (by === 'teacher') undoable(L, () => { Object.assign(it, was, { v: null }); Object.assign(L, sum); });
  L.lastCheck = { it, by, at: Date.now(), log: by === 'tap' ? null : lastS(L), tries: was.tries, right: sum.right, wrong: sum.wrong, tested: sum.tested };
  const mark = () => {
    if (it.state === 'ok') L.right--;
    it.by = by;
    if (it.k === 'q') {
      const r = it.talk ? { id: it.qid, talk: talk || '?' } : { id: it.qid, lv: it.lv, ok, choice: it.options.length > 0 }, i = L.tested.findIndex(x => x.id === it.qid);
      if (i >= 0) L.tested[i] = r; else L.tested.push(r);
    }
    if (ok) { it.state = 'ok'; L.right++; }
    else {
      it.tries++;
      if (it.answers) keepGood(it);
      it.state = it.k === 'q' || it.open || it.tries >= 2 ? 'bad' : 'try';
      if (it.state === 'bad' && it.k === 'task') L.wrong++;
    }
  };
  if (by === 'teacher') hold(L, it, mark); else { it.v = null; mark(); paintBoard(); paintTasks(); }
  // a test is not a place for praise: the student sees the answer that was heard, not the mark
  if (it.k === 'q') return;
  if (by !== 'teacher') cheer(ok);
  else later(L, () => cheer(ok));
}
// what the teacher does after an answer
function afterCheck(L, it) {
  if (it.k === 'q') {
    const q = nextQ(L);
    if (!q) return testDone(L);
    // the mark on the last answer is seen for a moment, then the next question comes
    const t = L.turn, n = askTest(L, q, t && !t.done && !L.fresh ? t.len + 1.1 : undefined);
    return `Do not explain and do not say whether it was right: one neutral word ("Okay", "Thank you"), then the next question. ${askLine(n)}`;
  }
  if (it.state === 'ok') return `Marked right. ${nextTask(L)}`;
  if (it.state === 'try' && it.answers) return `Marked as a first try. ${it.bad.length ? 'The screen shows which of the chosen ones do not fit. ' : `Right so far, but ${it.answers.length - it.sel.length} more fit. `}Give a hint in your own words, do not name the answer, and wait: the student corrects it.`;
  if (it.state === 'try') return `Marked as a first try; the screen shows the hint${it.hint ? ` «${it.hint}»` : ''}. Give a hint in your own words, let the student try once more, and wait.`;
  if (it.open) return `Marked. ${nextTask(L)}`;
  return `Marked wrong; the screen shows the right answer «${it.answer}». Say it, explain why in one short sentence and ask the student to say it once. ${nextTask(L)}`;
}
function nextTask(L) {
  const weak = c => !!c && !c.again && (c.state === 'bad' || (c.state === 'try' && c !== L.on));
  const i = L.tasks.findIndex((t, k) => !L.taskCards[k + 1]), j = i >= 0 ? i : L.tasks.findIndex((t, k) => weak(L.taskCards[k + 1]));
  if (!L.tasks.length) return '';
  return j >= 0 ? `When you go on, call show_task with number ${j + 1}${i < 0 ? ' (it was answered wrong before)' : ''}: the student does not see it before that.` : 'All tasks of the material are done: go on with tasks of your own (show_task with a prompt) or with the student\'s own sentences.';
}
// a clear right answer is marked the moment it is written down; anything else waits for the teacher
function autoCheck(L, x) {
  const it = L.on;
  if (!isTask(it) || !x || answered(it) || it.open || !it.answer || x.split(/\s+/).length > 16) return;
  if (it.answers) { const set = saidOptions(it, x); if (allGood(it, set)) { it.sel = set; verdict(L, it, true, 'app'); } return; }
  const o = it.options.length ? saidOption(it, x) : null;
  if (!(it.options.length ? o && cmpNorm(o) === cmpNorm(it.answer) : sameAnswer(x, it.answer))) return;
  if (o) it.picked = it.options.indexOf(o);
  verdict(L, it, true, 'app');
}

// ---------- «я не так сказал»: an answer is taken back ----------
// the answer that was marked last, while it is still the last thing the student did
function lastDone(L, now) {
  const c = L.lastCheck;
  if (!c || c.it.gone || (c.it.k === 'q' && L.stage !== 'test' && L.stage !== 'level')) return null;
  let p = null;
  for (let i = L.log.length - 1; i >= 0 && !p; i--) if (L.log[i].r === 's' && L.log[i] !== now) p = L.log[i];
  return !p || p === c.log || p.at <= c.at ? c : null;
}
// Opens the last task again, or marks what the student has really said. The answer is what the teacher hears about it.
function takeBack(L, said, c = lastDone(L, L.utt && L.utt.log)) {
  const f = L.lastFix, fix = f && L.mistakes.includes(f.m) && (!c || f.at > c.at - 3000);
  if (fix) {
    L.mistakes = L.mistakes.filter(x => x !== f.m);
    noteFixes(L);
    L.desk = L.desk.filter(x => x !== f.it);
    L.view = L.view.filter(x => x !== f.it);
    if (L.front === f.it) L.front = L.view[L.view.length - 1] || null;
    if (L.on === f.it) L.on = null;
    L.lastFix = null;
  }
  if (!c) {
    if (fix) paintBoard();
    return said ? `The student was heard wrong. What they really said: «${said}». Believe them, forget the wrong version and answer that.` : 'The student was heard wrong. Believe them: say sorry in two or three words and ask them to say it once more.';
  }
  const it = c.it;
  Object.assign(it, { state: null, tries: c.tries, picked: null, sel: [], bad: [], sent: '', said: '', by: '', v: null });
  L.right = c.right;
  L.wrong = c.wrong;
  L.tested = c.tested.map(x => ({ ...x }));
  L.lastCheck = null;
  L.fx = [];
  if (it.k === 'q') {
    for (const q of Object.values(L.qCards)) if (q !== it && !answered(q)) withdraw(L, q);
    // the level was on the screen already: it comes again after this question
    if (L.level) { Object.assign(L, { level: null, pack: null, tasks: [], taskCards: {} }); L.desk = L.desk.filter(x => x.k === 'q'); L.view = L.view.filter(x => x.k === 'q'); }
    setStage(L, 'test');
    L.q = it.n;
  }
  show(L, it);
  paintStages();
  const set = said && it.answers ? saidOptions(it, said) : [], o = said && !it.answers ? optionOf(it, said) : null, ok = set.length ? allGood(it, set) : o ? cmpNorm(o) === cmpNorm(it.answer) : said && it.answer && !it.open && sameAnswer(said, it.answer) ? true : null;
  const sorry = 'Say sorry in two or three words and do not argue.';
  if (ok != null) {
    if (o) it.picked = it.options.indexOf(o);
    if (set.length) it.sel = set;
    L.saidAt = Date.now();
    verdict(L, it, ok, 'app');
    return `The student was heard wrong. Their answer is «${o || said}», and that is ${ok ? 'right' : 'wrong'}: the screen shows it already, do not call check for it. ${sorry} ${afterCheck(L, it)}`;
  }
  if (said) { L.saidAt = Date.now() + 1; return `The student was heard wrong. Their real answer to «${dots(it.prompt)}» is «${said}». ${sorry} Judge this answer and call check.`; }
  return `The last answer is taken back, and the ${it.k === 'q' ? 'question' : 'task'} is open again: «${dots(it.prompt)}»${optList(it)}. ${sorry} Ask the student to say the answer once more, and wait.`;
}
// the student says it aloud: the app acts on its own, even when the teacher misses it
function heardWrong(L, u) {
  const m = misheard(u.text), c = m && !u.redo ? lastDone(L, u.log) : null;
  if (!c) return false;
  const it = c.it, o = m.rest ? (it.answers ? selText(it, saidOptions(it, m.rest)) : optionOf(it, m.rest)) : null, hit = o || (m.rest && it.answer && !it.open && sameAnswer(m.rest, it.answer) ? m.rest : '');
  if (!m.sure && !hit) return false;
  clearTimeout(L.redoT);
  // what they really said may be in the words that are still on their way
  L.redoT = setTimeout(() => {
    if (S.L !== L || L.ended || u.redo || L.lastCheck !== c) return;
    u.redo = true;
    say(L, () => `[${takeBack(L, hit, c)}]`);
    paintCaps();
  }, hit ? 0 : 280);
  return true;
}
function showTask(L, n, off) {
  const t = L.tasks[n - 1];
  let it = L.taskCards[n];
  if (!it) {
    it = taskCard(t, n, L.tasks.length);
    L.taskCards[n] = it;
    L.taskLog.push(it);
    undoable(L, () => { delete L.taskCards[n]; L.taskLog = L.taskLog.filter(x => x !== it); });
  } else if (it.state === 'bad' && L.on !== it) Object.assign(it, { state: null, tries: 0, picked: null, sel: [], bad: [], sent: '', again: true });
  if (L.on === it && (L.front === it || L.fx.length)) return it;
  show(L, it, off);
  return it;
}

// ---------- the teacher speaks about something: it comes to the front, even if the teacher forgot to call the tool ----------
const cues = new Map(), rx = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), GAPW = '[^\\p{L}\\p{N}]+';
// the first words of a sentence, as they sound; a gap may hold a few words
function cueRe(p) {
  const m = /«([^»]+)»/.exec(p);
  let left = 7;
  const parts = (m ? m[1] : p).replace(/\*\*/g, '').split(/_{2,}/).map(x => { const w = norm(x).split(' ').filter(Boolean).slice(0, Math.max(0, left)); left -= w.length; return w; });
  const all = parts.flat();
  if (all.length < 3 || all.join('').length < 9) return null;
  const body = parts.map(w => w.map(rx).join(GAPW)).filter(Boolean).join(`${GAPW}(?:[\\p{L}\\p{N}_'’]+${GAPW}){0,4}?`);
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, 'iu');
}
function cueAt(s, p) {
  if (!cues.has(p)) { let re = null; try { re = cueRe(p); } catch {} cues.set(p, re); }
  const re = cues.get(p), m = re && re.exec(s);
  return m ? m.index : -1;
}
const REF_EN = /\b(?:look at|have a look at|see|check|here(?:'s| is| are)|on the screen is)\s+(?:the|this|our|these|a|your)\s+(?:[\w']+\s+){0,2}?(table|rule|scene|words|role[- ]play)\b/i;
const REF_RU = /(?:посмотри|взгляни|глянь|смотри|обрати внимание|на экране|перед тобой|видишь|вот)[^.!?]{0,40}?(таблиц|правил|сценк|слов(?:а|ам|ах)(?![\p{L}])|диалог)/iu;
const REF_CARD = x => /^(table|таблиц)/i.test(x) ? 'table' : /^(rule|правил)/i.test(x) ? 'rule' : /^(scene|сценк)/i.test(x) ? 'scene' : /^(words|слов)/i.test(x) ? 'words' : 'role';
function spot(L, t) {
  const raw = t.raw, from = t.spot || 0;
  if (raw.length - from < 10 && !t.over) return;
  const base = Math.max(t.gen, from - 80), win = raw.slice(base);
  t.spot = raw.length;
  const at = i => Math.max(0, t.when(base + i) - 0.25);
  if (L.trial && (L.stage === 'hello' || L.stage === 'test')) {
    // a question that is already on its way comes exactly when it is read
    const f = L.on && L.on.k === 'q' ? L.fx.find(x => x.t === t && x.off > t.len) : null, i = f ? cueAt(win, L.on.prompt) : -1;
    if (i >= 0) { for (const x of L.fx) if (x.t === t && x.off === f.off) x.off = at(i); }
    return;
  }
  for (let n = 1; n <= L.tasks.length; n++) {
    const it = L.taskCards[n];
    if (L.on === it && it || it && it.state === 'ok') continue;
    const i = cueAt(win, L.tasks[n - 1].p);
    if (i >= 0) { showTask(L, n, at(i)); return; }
  }
  const pk = L.pack;
  if (pk) {
    const m = REF_EN.exec(win) || REF_RU.exec(win);
    let card = m ? REF_CARD(m[1]) : '', i = m ? m.index : -1;
    if (!card && pk.scene) for (const x of pk.scene.lines.slice(0, 2)) { const k = cueAt(win, x.replace(/^[^:]{1,24}:\s*/, '')); if (k >= 0) { card = 'scene'; i = k; break; } }
    if (card && !(L.on && L.on.k === card)) { const it = materialCard(L, card); if (it) { show(L, it, at(i)); return; } }
  }
  ownTask(L, t, win, at);
}
// a sentence with a gap that is not on the screen: it gets a card of its own
function ownTask(L, t, win, at) {
  const m = /([^.!?…:;«»"“”\n]*_{2,}[^.!?…»"“”\n]*)([.!?…»"”]?)/.exec(win);
  if (!m || (!t.over && win.length - m.index - m[0].length < 30)) return;
  const p = (m[1].trim() + (m[2] === '?' ? '?' : '.')).replace(/^[,\s–—-]+/, ''), words = norm(p).split(' ').filter(Boolean);
  if (words.length < 2 || (isTask(L.on) && !answered(L.on) && sameAnswer(p, L.on.prompt)) || L.taskLog.some(x => sameAnswer(p, x.prompt))) return;
  const o = /([\p{L}'’ ]{1,24}),\s+([\p{L}'’ ]{1,24}?),?\s+(?:or|или)\s+([\p{L}'’ ]{1,24})\?/iu.exec(win.slice(m.index)), opts = o ? o.slice(1).map(x => x.trim().toLowerCase()).filter(x => x.split(' ').length <= 3) : [];
  const it = taskCard({ k: opts.length === 3 ? 'choose' : 'fill', p, o: opts.length === 3 ? opts : [], a: '' }, 0, 0);
  L.taskLog.push(it);
  undoable(L, () => { L.taskLog = L.taskLog.filter(x => x !== it); });
  show(L, it, at(m.index));
}
function materialCard(L, card) {
  const pk = L.pack;
  if (!pk) return null;
  const have = L.desk.find(x => x.k === card && !x.back);
  if (have) return have;
  switch (card) {
    case 'goal': return pk.goal ? goalCard(L) : null;
    case 'role': return pk.role ? roleCard(pk, L) : null;
    case 'scene': return pk.scene ? noted(L, sceneCard(pk.scene)) : null;
    case 'rule': return noted(L, ruleCard(pk.rule));
    case 'table': return pk.table ? noted(L, tableCard(pk.table)) : null;
    case 'words': return pk.words.length ? noted(L, wordsCard(pk.words)) : null;
  }
  return null;
}
function noted(L, it) {
  pinNote(L, it);
  if (it.k === 'words' && !L.trial) addWords(L, it.words);
  return it;
}
const addWords = (L, list) => { for (const x of list) if (!L.words.some(y => y.en.toLowerCase() === x.en.toLowerCase())) L.words.push(x); };

// ---------- tools ----------
const STR = { type: 'STRING' }, STRS = { type: 'ARRAY', items: STR };
const BOARD_TOOLS = [
  { name: 'show_task', description: 'Put a task on the screen. Call it before you read the task aloud: the student does not see the task until then. For a task of today\'s material give only its number. For a task of your own give prompt, answer, and options when the student picks one of ready answers.', parameters: { type: 'OBJECT', properties: { number: { type: 'INTEGER', description: 'the number of a task of today\'s material' }, prompt: { type: 'STRING', description: 'only for a task of your own; ___ stands for a missing word' }, options: { ...STRS, description: '2 to 6 short possible answers; leave out for open tasks' }, answer: { type: 'STRING', description: 'the right answer to a task of your own; when several of the options are right, all of them with " | " between them' }, by: { type: 'STRING', format: 'enum', enum: ['voice', 'write', 'draw'], description: 'how the student answers a task of your own that has no options: aloud (voice), a short text they type (write), or a drawing (draw)' } } } },
  { name: 'check', description: 'Call it first, before you speak, every time the student has answered the task or the test question on the screen. The screen marks the answer, and the app tells you what comes next.', parameters: { type: 'OBJECT', properties: { correct: { type: 'BOOLEAN', description: 'was the answer right; false also when the student does not know' }, said: { type: 'STRING', description: 'what the student said, word for word, mistakes included' }, number: { type: 'INTEGER', description: 'the task number, only if it is not the task on the screen' } }, required: ['correct', 'said'] } },
  { name: 'take_back', description: 'Call it first, before any word, when the student says that you heard them wrong or corrects their last answer (for example «я не так сказал», «я сказал went», "that is not what I said"). The app takes the last mark back and tells you what to do.', parameters: { type: 'OBJECT', properties: { said: { type: 'STRING', description: 'what they really said, word for word, if they have told you' } } } },
  { name: 'show_card', description: 'Bring a card of today\'s material to the front of the screen. Call it before you speak about that card.', parameters: { type: 'OBJECT', properties: { card: { type: 'STRING', format: 'enum', enum: ['goal', 'scene', 'rule', 'table', 'words', 'role'] } }, required: ['card'] } },
  { name: 'show_rule', description: 'Show an explanation of your own on the screen, when the material has none for it.', parameters: { type: 'OBJECT', properties: { title: STR, lines: { ...STRS, description: '2 to 4 short lines, in Russian with English forms' }, example: { type: 'STRING', description: 'one example sentence' }, hook: { type: 'STRING', description: 'a short memory trick in Russian' } }, required: ['title', 'lines'] } },
  { name: 'show_table', description: 'Show a small table of your own on the screen, for example verb forms.', parameters: { type: 'OBJECT', properties: { title: STR, columns: { ...STRS, description: 'the column headers, 2 to 4' }, rows: { ...STRS, description: 'one string per row, its cells separated by " | ", for example "he / she / it | is | isn\'t"' } }, required: ['title', 'columns', 'rows'] } },
  { name: 'show_words', description: 'Show new words with Russian translations on the screen.', parameters: { type: 'OBJECT', properties: { words: { type: 'ARRAY', items: { type: 'OBJECT', properties: { en: STR, ru: STR }, required: ['en', 'ru'] } } }, required: ['words'] } },
  { name: 'show_scene', description: 'Show a new short scene with the Browns, then read it aloud: when a rule does not click.', parameters: { type: 'OBJECT', properties: { title: { type: 'STRING', description: 'a few words in Russian' }, lines: { ...STRS, description: '3 to 5 lines, each "Name: English line"; Max the dog only acts, in a line in brackets. Put each use of the rule between ** and **.' } }, required: ['title', 'lines'] } },
  { name: 'mark_mistake', description: 'Show the correction of an important mistake the student has just made in free speech (not in a task: tasks have check).', parameters: { type: 'OBJECT', properties: { said: { type: 'STRING', description: 'what the student said' }, correct: { type: 'STRING', description: 'the correct version' }, note: { type: 'STRING', description: 'a very short explanation in Russian' } }, required: ['said', 'correct'] } },
  { name: 'remember', description: 'Save one thing worth remembering about the student for future lessons: their goal, job, interests, family, a difficulty.', parameters: { type: 'OBJECT', properties: { fact: { type: 'STRING', description: 'one short fact in Russian' }, name: { type: 'STRING', description: 'the student\'s name, if they have just told it' } }, required: ['fact'] } },
  { name: 'finish_lesson', description: 'End the lesson. Only after the app has said that the time is almost up, or when the student asked to finish: call it first, then say goodbye.', parameters: { type: 'OBJECT', properties: { summary: { type: 'STRING', description: 'two or three sentences in Russian: what we practised and how it went. Put == on both sides of the two or three most important words, for example ==went==' }, homework: { type: 'STRING', description: 'a short homework task in Russian that can be done in writing: two to five English sentences with words or rules of this lesson' }, next_time: { type: 'STRING', description: 'one short sentence in Russian: what to start with next lesson' } }, required: ['summary', 'homework'] } }
];
const TRIAL_TOOLS = [
  { name: 'start_test', description: 'Start the placement test after getting to know the student. The app puts the first question on the screen and picks each next one.', parameters: { type: 'OBJECT', properties: { level: { type: 'STRING', format: 'enum', enum: ['unknown', 'A0', ...LV], description: 'the level the student says they have; A0 for a complete beginner; unknown if they do not know' } }, required: ['level'] } },
  { name: 'set_level', description: 'When the app has said that the test is over: the app works out the level and shows it, and the answer gives you the level and the material of the mini-lesson.', parameters: { type: 'OBJECT', properties: { strengths: { type: 'STRING', description: 'one short sentence in Russian to the student: what already works in their English' }, focus: { ...STRS, description: 'one or two short points in Russian to work on' } }, required: ['strengths', 'focus'] } }
];
// in the test the teacher also says how the last question, the talk, sounded
const HEARD_LV = { type: 'STRING', format: 'enum', enum: ['A0', ...LV], description: 'only for the talk at the end of the test: the level of the English you have heard' };
const COURSE_TOOLS = [
  { name: 'next_step', description: 'Go on to the next step of the lesson when the current one is done. Call it before you say a word about the next step: the app answers whether it is time, and what the next step is.', parameters: { type: 'OBJECT', properties: {} } },
  { name: 'show_note', description: 'Show again a note from an earlier lesson by its number, when it would help the student.', parameters: { type: 'OBJECT', properties: { number: { type: 'INTEGER', description: 'the note number, 12 for #12' } }, required: ['number'] } },
  { name: 'park_topic', description: 'Note a topic to come back to next time: when the student asks to leave it, or the lesson is almost over and it is still not clear.', parameters: { type: 'OBJECT', properties: { topic: { type: 'STRING', description: 'the topic in Russian' } }, required: ['topic'] } },
  { name: 'add_lesson', description: 'Add a lesson to the student\'s course when they need more work on something, or ask for a topic. At most two per lesson.', parameters: { type: 'OBJECT', properties: { title: { type: 'STRING', description: 'a short title in Russian' }, grammar: { type: 'STRING', description: 'the grammar focus, in English' }, vocabulary: { type: 'STRING', description: 'the vocabulary topic, in English' }, reason: { type: 'STRING', description: 'one short sentence in Russian: why this lesson' }, when: { type: 'STRING', format: 'enum', enum: ['next', 'later'], description: 'next: right after this lesson; later: at the end of the level' } }, required: ['title', 'grammar', 'reason'] } },
  { name: 'check_word', description: 'After you checked a word from the student\'s dictionary, record whether they remembered it.', parameters: { type: 'OBJECT', properties: { word: STR, remembered: { type: 'BOOLEAN' } }, required: ['word', 'remembered'] } }
];
// BLOCKING: the teacher waits for the app's answer before it speaks, so it never talks about a card that is not there
function toolsFor(L, compat) {
  const board = BOARD_TOOLS.map(d => L.trial && d.name === 'check' ? { ...d, parameters: { ...d.parameters, properties: { ...d.parameters.properties, level: HEARD_LV } } } : d);
  return [{ functionDeclarations: [...(L.trial ? TRIAL_TOOLS : COURSE_TOOLS), ...board].map(d => ({ ...d, behavior: compat < 1 ? 'BLOCKING' : 'NON_BLOCKING' })) }];
}

// what the app tells the teacher
const MSG = {
  pack: x => `[The material of the lesson is ready. Go on from where you are; use it from now on, tasks by number with show_task. Do not start the lesson again.\n${x}]`,
  confused: '[The student pressed "I don\'t understand". Explain your last point another way: simpler, in Russian, with a new example. Then check with one very short question.]',
  again: n => `[The student opened «${n.title}» in their notes and asks to go over it once more. It is on their screen now, so do not call show_card. Explain the main point in Russian in two or three short sentences, another way than before, give one new example, then ask one very short question about it. After that go on from where you were.]`,
  confusedAgain: '[The student still does not understand. Stay on this point: go through it step by step in Russian on the simplest example, then give a very easy task, then a normal one. Go on only when they get it right on their own.]',
  end: '[The student wants to finish the lesson. Call finish_lesson, then sum up in one or two sentences and say goodbye.]',
  twoLeft: '[Two minutes are left. Sum up briefly, give the homework, call finish_lesson, then say goodbye.]',
  timeUp: '[The time is up. Call finish_lesson, then say goodbye in one or two sentences.]',
  resumed: '[The connection was lost for a moment and is back. Go on from the same place.]',
  back: '[The student is back after a pause. Say in one short sentence where you stopped, and go on.]',
  noise: x => `[A noise cut you off; the student said nothing. Go on from where you stopped${x ? `: «…${x}»` : ''}. Do not start over.]`,
  trialTest: it => `[It is time for the test. The app has started it. Finish getting to know the student with one short sentence. ${askLine(it)}]`,
  trialLevel: L => `[The time for the test is over. ${testDone(L)}]`,
  trialDemo: '[It is time for the mini-lesson: call show_card with scene, then go on by the plan.]',
  trialAsk: '[About two minutes are left: the step "questions". Finish the current point in one sentence, then ask in Russian whether the student has questions about you or the lessons, and wait. If there are none, tell them in two or three sentences how their lessons will go. Do not say goodbye yet: the app will tell you.]',
  trialBye: '[One minute is left. If the student has just asked something, answer in one sentence. Then sum up: the level, one thing they did well, what the course starts with. Call finish_lesson and say goodbye.]',
  step: (min, len, name) => `[Minute ${min} of ${len}: it is time for the step "${name}". Bring the current point to an end, then call next_step.]`,
  goOn: '[You stopped in the middle. Go on from the same place; if you were waiting for an answer, ask in other, shorter words.]',
  reply: x => `[The student said: «${x}», and there was no answer. Answer now.]`,
  unheard: '[The student has just said something, but it could not be made out. Ask them kindly and briefly to say it again.]',
  silent: s => `[The student has been silent for ${s} seconds. Help gently: ask in simpler words or in Russian, or give the beginning of the answer. Do not repeat your last sentence word for word.]`,
  translate: x => `[The student asks for a Russian translation of your line: «${x}». Translate it briefly and go on.]`
};

// ---------- what the teacher knows before the lesson ----------
// the marks of the felt pen are only for the report
const unmark = x => String(x || '').replace(/==/g, '');
// what came of the homework: the next lesson begins with it
function workFacts(h) {
  const w = h.hwk, s = w && w.sum, cut = (x, n) => unmark(x).replace(/\s+/g, ' ').trim().slice(0, n), text = h.hw ? ` The student wrote: «${cut(h.hw, 900)}».` : '';
  if (!s) return h.homework ? ` Homework: ${unmark(h.homework)}${text ? `${text} Thank them, say what is right and go through the mistakes in it.` : ' It has not been done; ask how it went.'}` : '';
  if (!s.begun) return ' The homework has not been opened: ask why, without reproach, and do one of its tasks together.';
  const st = w.st || {}, t = st.text || {}, q = x => `«${cut(x, 90)}»`;
  return ` Homework: ${s.done} of ${s.parts} parts done, ${s.ok} of ${s.all} answers right at once.`
    + (w.hard && w.hard.length ? ` Hard places: ${w.hard.slice(-6).map(x => q(x.en)).join(', ')}. Bring two of them back early in the lesson.` : ' There were no hard places: praise that and go a little faster.')
    + (text && t.ok ? `${text}${t.later ? ' Nobody has read it yet: say what is right and go through the mistakes.' : ' They have already put its mistakes right themselves: react to what it is about, not to the grammar.'}` : '')
    + (st.talk && st.talk.ok && w.talk ? ` They have prepared a story to tell: ${q(w.talk.topic)}. Ask for it in the first minutes.` : '')
    + (w.doubt && w.doubt.length ? ` They want to know whether their own translation is right too: ${w.doubt.slice(-3).map(x => `${q(x.ru)} as ${q(x.said)}`).join('; ')}. Answer that.` : '');
}
const ago = ts => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(ts).setHours(0, 0, 0, 0)) / 86400000); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
function memoryText(L) {
  const out = [], facts = S.mem.facts.slice(-20).map(f => '- ' + f.x);
  if (facts.length) out.push('What you know about the student:', ...facts);
  const past = S.history.filter(h => h.min >= 3).slice(0, 3);
  if (past.length) {
    out.push('Your last lessons with the student, newest first:');
    for (const h of past) {
      const by = TEACHERS.find(x => x.id === h.teacher), mk = (h.mistakes || []).slice(0, 4).map(m => `${m.said} → ${m.correct}`).join('; ');
      out.push(`- ${ago(h.at)}${by && by.id !== L.t.id ? `, taught by your colleague ${by.name}` : ''}: "${h.title}", ${h.min} min.${h.summary ? ' ' + unmark(h.summary) : ''}${workFacts(h)}${h.pulse ? ` The student found it ${h.pulse.v === 'up' ? 'useful' : 'not useful'}${h.pulse.x ? ` and wrote: «${unmark(h.pulse.x).slice(0, 300)}». Take it into account` : ''}.` : ''}${mk ? ` Mistakes: ${mk}.` : ''}${h.next ? ` Planned for next time: ${h.next}` : ''}`);
    }
    if (past[0].teacher !== L.t.id) out.push('The last lesson was with another tutor of this school. You have read their notes above; say so briefly.');
  }
  if (!L.trial) {
    const words = S.dict.filter(d => (d.box || 0) < 3).sort((a, b) => (a.seen || a.at) - (b.seen || b.at)).slice(0, 8);
    if (words.length) out.push(`Words from the student's own dictionary to check in the review step (ask the student to use or translate each, then call check_word): ${words.map(d => `${d.en} (${d.ru})`).join('; ')}.`);
    const notes = S.notes.slice(-20);
    if (notes.length) out.push(`Notes of earlier lessons; bring one back with show_note when it would help: ${notes.map(n => `#${n.id} ${n.title}`).join('; ')}.`);
  }
  return out.join('\n');
}
const BROWNS = 'Your lessons have a cast the student gets to know: the Browns, a family in short funny scenes that make each rule easy to remember. Tom, the dad: always hungry and always late. Anna, the mum: plans everything. Mia, their daughter, 8: always asks "why?". Grandpa Joe: loves stories about the past. Max, their dog: steals food and things. Read a scene aloud like a short radio play: say who speaks, and give each of them a slightly different voice. Later refer to the scenes like memories the two of you share. Keep them kind and clean, fit for a child.';
const SCREEN_RULES = [
  '# The screen',
  'While you talk, the student looks at one card on a screen. The app answers each of your tool calls with what is on the screen now, and sometimes sends a note about it in square brackets. The student sees exactly that and nothing else.',
  '- First the tool, then the words. Before you mention a task, the rule, the table, the words, the scene or the role-play, call the tool that shows it (show_task, show_card), wait for the app\'s answer, and only then speak about it.',
  '- Never tell the student to look at something the app has not confirmed. A card that is not in the app\'s list does not exist: do not mention it.',
  '- One task at a time: show_task, read it aloud, stop and wait. Never say the answer yourself and never read two tasks in one turn.',
  '- Three dots in a task stand for a missing word. Reading it aloud, be silent there for half a second and go on: never say "blank", "gap", "dots", "underscore", "dash" or «пропуск», and never put a word of your own there.',
  '- When the student has answered a task or a test question, call check first, before any word. The app tells you what comes next: follow it.',
  '- Not every answer is spoken. A task to write is typed by the student and comes to you as text; a task to draw comes as a picture, and you see it. While the student writes or draws, keep silent. Judge a drawing only by its meaning.',
  '- Do not read a rule or a table aloud word for word: explain it in your own words. Read only tasks and scenes aloud.',
  '- A tool is used only by calling it. Never say a tool\'s name, its arguments, the words "tool" or "app", or anything in square brackets. Do not announce that you are opening or showing something.'
];
const TALK_RULES = [
  '# How to talk',
  '- This is a spoken call. One to three short sentences, then the student speaks. One question at a time; end your turn with that question or with a clear task, and wait.',
  '- The student speaks English or Russian with an accent. If you are not sure what they said, ask them to say it again. Never guess, and never answer for them.',
  '- You can hear wrong, and the student is always right about what they have said. When they say that they said something else, call take_back first, say sorry in two or three words and take their version. Never argue and never repeat what you misheard.',
  '- If a note says that the student only paused, answer both parts together, as one answer.',
  '- Correct important mistakes kindly: say the right version and ask the student to repeat it. Let small slips pass.',
  '- Never say the same sentence twice in a row, and never take back or apologise for what you have just said about the lesson plan.',
  '- Plain spoken sentences only: no lists, no markdown, no tables in your speech.',
  '- Speak only English and Russian. In Russian use the informal «ты».',
  '- Notes in square brackets come from the app, not from the student. Follow them silently.'
];
const FACTS = 'a regular lesson lasts 50 minutes, by voice, on a phone or a computer; the course goes level by level from A1 to C1, about 12 lessons per level, and you add lessons when the student needs more practice; you remember the student and your lessons; after each lesson the student gets a summary with mistakes, new words and homework; rules and tables are saved in their notes, and they can tap any word to translate it and add it to their dictionary; they can answer by voice or in writing, and there are tasks to write and to draw; a pack of 5 lessons costs 20 dollars';
function systemText(L) {
  const t = L.t, ls = L.lesson, mem = memoryText(L), today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const who = `You are ${t.name}, an English tutor on a live voice call with a Russian-speaking adult.${S.name ? ` The student's name is ${S.name}.` : ''} Today is ${today}.\nYour manner: ${t.style}`;
  if (L.trial) return [
    who,
    'You will be this student\'s own tutor in every lesson, so start a real relationship: be warm, show interest, and call remember for their name, their goal and anything worth keeping.',
    BROWNS, mem, '',
    ...SCREEN_RULES, '',
    '# The plan: a free 10-minute trial lesson',
    'The app keeps the time and moves the steps; it tells you when to go on. Never ask for final questions and never say goodbye before the app tells you to.',
    `1. Getting to know each other, about 1.5 minutes. Greet the student in simple English with a few words in Russian. Say in two short sentences who you are: ${t.name}, an AI tutor who hears the student, answers by voice, corrects mistakes and shows rules and tasks on the screen. Then one question at a time: ${S.name ? '' : 'their name; '}why they need English; what level they think they have, or how long they have studied. Then call start_test.`,
    `2. The test, about 3 minutes, up to ${TEST_LEN} short questions. The app picks every question by the answers and puts it on the screen; you read it aloud exactly as the app gives it, wait, and call check. Never use questions of your own. Do not help, do not explain, do not correct, do not say whether an answer was right. If the student does not know, call check with correct false and go on.`,
    '3. The level. The app works it out from all the answers; you never name a level yourself. When the app says that the test is over, call set_level, then tell the student exactly the level the app gives you, in Russian, in one or two kind sentences: what already works and what you will work on.',
    '4. A mini-lesson with the material you get from set_level. show_card scene: read the scene aloud and ask one simple question about it. show_card rule: explain the rule in two or three sentences of your own, with the memory trick and one example. Then the tasks one by one: show_task, read, wait, check. Then two sentences of the student\'s own, then show_card role and play the role-play until the app tells you to stop.',
    `5. Questions, when the app tells you. Facts about the lessons: ${FACTS}. If you do not know something, say so.`, '',
    ...TALK_RULES,
    L.text ? `- ${TEXT_RULE}` : null,
    '- Start with slow, simple English. Use Russian for instructions when the student is a beginner or seems lost.'
  ].filter(x => x != null).join('\n');
  return [
    who,
    L.first
      ? 'Who you are to the student: their own tutor for the whole course. This is your first lesson together: you know only what is written here. Never pretend to remember earlier lessons or talks: there were none. Be warm: react to what they tell you and come back to it later. Call remember for things worth keeping.'
      : 'Who you are to the student: their own tutor, the same person in every lesson. You remember them, notice their progress and are glad to see them. Never invent memories: use only what is written here or what the student said today. Call remember for things worth keeping.',
    BROWNS, mem, '',
    ...SCREEN_RULES, '',
    '# The lesson',
    `Student level: ${LV_TALK[S.level === 'A0' ? 'A0' : ls.level]}`,
    `Today's lesson (${ls.level}, lesson ${ls.n} of ${planFor(ls.level).length}): "${ls.t}". Grammar: ${ls.g}. Vocabulary: ${ls.v || 'everyday topics that suit the grammar'}.${ls.added && ls.why ? ` You added this lesson to the course yourself, because: ${ls.why}` : ''}`,
    (L.packIn = !!L.pack) ? `Today's material:\n${packText(L.pack, L)}` : 'The material is still being prepared; the app will send it. Until then use cards of your own.',
    L.review.length ? `Topics the student did not understand before; in the review step work on them until they are clear: ${L.review.join('; ')}.` : null, '',
    `Plan: ${L.len} minutes in ${stageList(L).length} steps. When a step is done, call next_step before you say anything about the next one.`,
    ...stageList(L).map(([id], k) => `${k + 1}. ${id}, about ${Math.round(stepMin(L, id))} minutes. ${stepText(L, id)}`), '',
    'Understanding comes first: go on from a point only when the student has used it correctly two or three times on their own. If they repeat a mistake or say they do not understand, explain it another way (simpler words, Russian, a new example, a new scene), give an easier task, then a normal one. If they need much more work on something or ask for a topic, call add_lesson and tell them.',
    `The lesson lasts the full ${L.len} minutes. Never say goodbye or call finish_lesson before the app says that the time is almost up, unless the student asks to finish. If the material runs out, do more practice and conversation on today's topic.`, '',
    ...TALK_RULES,
    L.text ? `- ${TEXT_RULE}` : null,
    '- Speak English suited to the student\'s level. Use Russian to explain what they did not understand, or for a beginner.'
  ].filter(x => x != null).join('\n');
}
// what each step of a regular lesson is for, as the teacher reads it
const STEP_TEXT = {
  warmup: 'Greet the student by name like someone you know. Ask how they are and one question about something you remember about them, or about their homework. Three or four exchanges.',
  meet: 'Get to know the student: greet them by name, say you are glad to start the course together. Then one question at a time, each with a follow-up: their work or studies; why they learn English and what they want to be able to do; what they enjoy in their free time; what is hard for them; what they already know about today\'s topic. Call remember for each thing worth keeping.',
  review: 'Go back over the last lessons: the mistakes, the homework, the dictionary words listed above and the topics not yet understood. The student uses each in a sentence of their own.',
  new: 'Teach today\'s grammar one part at a time, waiting for the student after each: a short scene with the Browns (show_scene) and one question about it; a short rule (show_rule) with one example and a memory trick; a table of forms (show_table) when useful; the new words (show_words); examples from the student\'s life; three or four short questions; three sentences of the student\'s own.',
  practice: 'At least six exercises that get harder, one show_task each: choose the form, finish the sentence, translate from Russian, find and fix the mistake, a picture to draw from your words, a short text to write, make your own sentence. After an answer sometimes ask why.',
  speaking: 'A conversation or a role-play on today\'s topic in which the student uses the new grammar and words. The student talks more than you. At least ten exchanges.',
  wrapup: 'Two or three quick questions on the main points. Then sum up in Russian: what we learned, what went well, one thing to practise, the homework. When the app tells you the time is nearly up, call finish_lesson and say goodbye.'
};
function stepText(L, id) {
  const goal = ' Then say in one sentence what the student will be able to do after today (the goal on the screen).';
  if (id === 'warmup' && L.first) return STEP_TEXT.meet + (L.pack ? goal : '');
  if (!L.pack) return STEP_TEXT[id];
  const nr = L.tasks.filter(t => t.review).length, from = nr + 1, to = L.tasks.length;
  switch (id) {
    case 'warmup': return STEP_TEXT.warmup + goal;
    case 'review': return (nr ? `Tasks 1${nr > 1 ? ` to ${nr}` : ''} are mistakes from the last lessons: one at a time with show_task and check. ` : '') + 'Then the dictionary words listed above and the homework; the student uses each in a sentence of their own.';
    case 'new': return `One part at a time, waiting for the student after each: ${L.pack.scene ? '1) show_card scene: read it aloud and ask one simple question about it; 2) ask what the highlighted words have in common and let the student guess; ' : ''}show_card rule: teach it in your own words, what it is for and how it is built, with the memory trick; ${L.pack.table ? 'show_card table when the forms help; ' : ''}${L.pack.words.length ? 'show_card words when you bring in the new words; ' : ''}two examples from the student's life; three or four short questions that check understanding; three sentences of the student's own, each corrected.`;
    case 'practice': return `Tasks ${from} to ${to} of the material, in order: show_task, read, wait, check. After task ${to} come back to the tasks marked wrong, then give tasks of your own (show_task with a prompt) while there is time.`;
    case 'speaking': return `${L.pack.role ? 'show_card role, then start the role-play with your first line from the material and play your part. ' : ''}The student speaks more than you. Correct only important mistakes, gently, after their turn. At least ten exchanges, then a second short situation or open questions on the topic.`;
    default: return STEP_TEXT[id];
  }
}
function buildSetup(handle, compat) {
  const L = S.L, gen = { responseModalities: ['AUDIO'] };
  if (compat < 3) gen.speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName: L.t.voice } } };
  // Google writes down exactly what was said, mistakes included, and knows it is English or Russian
  const names = ['Tom', 'Anna', 'Mia', 'Grandpa Joe', 'Max', L.t.name, S.name].filter(Boolean);
  const setup = {
    model: 'models/' + (S.model || DEFAULT_MODEL),
    generationConfig: gen,
    systemInstruction: { parts: [{ text: systemText(L) }] },
    tools: toolsFor(L, compat),
    inputAudioTranscription: compat < 2 ? { languageCodes: ['en-US', 'ru-RU'], customVocabulary: [...new Set(names)], mode: 'VERBATIM' } : {},
    outputAudioTranscription: {},
    // the page itself hears where a phrase begins and ends: see ear.js
    realtimeInputConfig: { automaticActivityDetection: { disabled: true } },
    sessionResumption: handle ? { handle } : {}
  };
  if (compat < 3) setup.contextWindowCompression = { slidingWindow: {} };
  return setup;
}
function kickoff(L) {
  L.told = screenText(L);
  const how = L.text ? ' The student answers in writing today.' : '';
  if (L.trial) return `[The lesson begins now.${how} Step 1: greet the student and introduce yourself. ${L.told}]`;
  return `[The lesson begins now.${how} ${S.history.some(h => h.min >= 3) ? 'Greet the student like someone you know: you remember them and your lessons.' : 'This is your first lesson together: greet the student and start getting to know them.'} ${L.told}]`;
}
// a new session knows nothing: tell it where the lesson is and what was just said
function rejoin(L) {
  const st = (stageList(L).find(x => x[0] === L.stage) || [])[0] || '';
  const lines = L.log.filter(e => e.x).slice(-14).map(e => `${e.r === 't' ? 'You' : 'Student'}: ${dots(e.x).slice(0, 160)}`).join(' / ');
  const test = L.tested.length && !L.level ? ` The test is on: ${L.tested.length} questions are answered.` : L.level && L.trial ? ` The level is ${L.level}.` : '', mat = L.pack && L.trial ? ` The material of the mini-lesson: ${packText(L.pack, L)}` : '';
  L.told = screenText(L);
  return `[The connection was lost, and with it your memory of this talk. It is the same lesson "${L.lesson.t}": ${Math.round(L.elapsed / 60000)} of ${L.len} minutes have passed${st ? `, the step is "${st}"` : ''}.${test}${mat}${lines ? ` The last lines: ${lines}.` : ''} ${L.told} Go on from exactly this place. Do not greet the student again.]`;
}

// ---------- messages from Google ----------
function onMessage(txt) {
  let m;
  try { m = JSON.parse(txt); } catch { return; }
  const L = S.L;
  if (!L || L.ended || L.paused) return;
  if (m.setupComplete) connected(L);
  if (m.goAway) { Live.rotate = true; maybeRotate(L); }
  const u = m.sessionResumptionUpdate;
  if (u && u.resumable && u.newHandle) Live.handle = u.newHandle;
  if (m.serverContent) onServerContent(L, m.serverContent);
  if (m.toolCall) onToolCall(L, m.toolCall);
}
function connected(L) {
  const first = !Live.everReady, after = Live.after, u = L.utt, planned = Live.planned;
  Live.ready = true;
  Live.everReady = true;
  Live.tries = 0;
  Live.after = '';
  Live.planned = false;
  L.dropping = 0;
  // a resumed session remembers the lesson; a new one gets a short reminder
  const lost = !Live.usedHandle && !first;
  const pending = u && !u.done && (!u.sent || !u.over || !u.raw) && u.frames.length > 3;
  if (first) { if (u) u.done = true; say(L, kickoff(L)); }
  else if (pending) {
    // the student spoke while the line was down: the teacher hears it now
    if (lost) Live.note(rejoin(L));
    u.sent = true;
    Live.begin();
    for (const f of u.frames) Live.audio(f);
    if (u.over) { Live.end(); L.waitSince = Date.now(); }
  } else if (lost) say(L, rejoin(L) + (after ? ' ' + after : ''));
  else if (after) say(L, after);
  else if (!planned && L.turn && !L.turn.over) { L.turn.over = true; L.soft.push(MSG.resumed); }
  const q = Live.q.splice(0);
  if (q.length && !pending) say(L, q.join(' '));
  paintStatus();
  paintCaps();
}
function onServerContent(L, sc) {
  if (sc.interrupted || sc.turnComplete) L.dropping = 0;
  if (sc.inputTranscription && sc.inputTranscription.text) heard(L, sc.inputTranscription.text);
  const auds = ((sc.modelTurn && sc.modelTurn.parts) || []).map(p => p.inlineData).filter(d => d && d.data && /^audio\//.test(d.mimeType || 'audio/pcm'));
  const said = sc.outputTranscription && sc.outputTranscription.text;
  if ((auds.length || said) && !deaf(L)) {
    const t = turnNow(L);
    L.waitSince = 0;
    L.kicks = 0;
    L.lastOut = Date.now();
    if (!L.live) { L.live = true; startClock(); }
    // the words of a message begin with its sound
    if (said) { t.shut = again(L, t, said); if (!t.shut) { t.expect(isTask(L.on) && !answered(L.on) && /_{2,}/.test(L.on.prompt) ? L.on.prompt : ''); t.say(said); } }
    // an app note the teacher started to read aloud is not heard
    const open = t.raw.lastIndexOf('[') > t.raw.lastIndexOf(']');
    if (!t.shut && !open) for (const d of auds) Snd.add(t, d.data, d.mimeType);
    if (said && !t.shut) { spot(L, t); paintCaps(); }
  }
  if (sc.interrupted || sc.generationComplete || sc.turnComplete) genOver(L);
}
// what Google sends now is not for the student: the end of an answer that was cut off, or an answer to an echo
const deaf = L => L.mute || (L.dropping && Date.now() - L.dropping < 700);
function genOver(L) {
  const t = L.turn;
  if (!t || t.over || L.fresh) return;
  t.over = true;
  t.shut = false;
  t.rep = null;
  t.time();
  spot(L, t);
  if (t.held && !t.len) t.held = false;
}
// the turn the teacher is in; it goes on until the student or the app says something
function turnNow(L) {
  const t = L.turn;
  if (t && !L.fresh && t.state !== 'cut') {
    if (t.over) { t.over = false; t.done = false; t.gen = t.raw.length; t.genAt = t.len; if (t.raw && !/\s$/.test(t.raw)) t.raw += ' '; }
    return t;
  }
  if (t && !t.done) settle(L, t);
  const n = L.turn = new Turn();
  L.fresh = false;
  n.held = Date.now() < L.holdUntil;
  paintCaps();
  return n;
}
// the same words again, with nothing said or asked in between: they are skipped until something new comes
function again(L, t, said) {
  if (!t.gen) return false;
  const was = norm(t.raw.slice(0, t.gen));
  if (t.rep) {
    t.rep.x += said;
    if (was.startsWith(norm(t.rep.x), t.rep.i)) return true;
    t.rep = null;
    return false;
  }
  const x = t.raw.slice(t.gen) + said, now = norm(x), i = now.length < 24 ? -1 : was.lastIndexOf(now.slice(0, 24));
  if (i < 0 || !was.startsWith(now, i)) return false;
  t.rep = { x, i };
  Snd.trim(t, t.genAt);
  t.gen = t.raw.length;
  return true;
}
// all of a turn has been heard, or it was cut off: its words go to the history, its cards to the screen
function settle(L, t) {
  runFx(L, t, Infinity);
  const cut = t.state === 'cut', x = (cut ? t.upTo(t.stopAt - 0.05) : t.text).trim(), show = x && cut && t.text.length > x.length + 1 ? x.replace(/[,.;:–—-]+$/, '') + '…' : x;
  if (show) { if (!t.log) t.log = addLog('t', show); else t.log.x = show; t.log.turn = t; t.log.el = t.el || null; t.log.done = true; if (t.log.wantTr) translateEntry(t.log); }
  t.done = true;
  t.undo = [];
  L.lastEnd = Date.now();
  L.lastSaid = x || L.lastSaid;
}
// the student never hears it: it is as if the teacher had not said it
function dropTurn(L, t) {
  Snd.cut(t);
  L.fx = L.fx.filter(x => x.t !== t);
  for (const f of t.undo.reverse()) f();
  t.undo = [];
  t.done = true;
  t.gone = true;
  if (t.log) { L.log = L.log.filter(e => e !== t.log); t.log = null; }
  if (L.turn === t) L.turn = null;
  paintBoard(); paintTasks(); paintStages();
}
function stopTurn(L, t) {
  Snd.cut(t);
  t.part = !t.over;
  settle(L, t);
}
// a message the teacher answers aloud; whatever it was saying stops. A text that comes with a change on the screen is a
// function: the change is made when the old turn is over, or it would be taken back together with that turn
// pic: a picture the teacher looks at, as JPEG in base64
function say(L, text, pic) {
  const t = L.turn, u = L.utt;
  // a phrase that has just begun gives way: the student tapped or typed instead
  if (u && !u.over) { if (L.ear) L.ear.drop(); u.over = true; if (u.sent) Live.end(); }
  if (t && !t.over) L.dropping = Date.now();
  if (t && !t.done) { if (t.held || Snd.at(t) < 0.15) dropTurn(L, t); else stopTurn(L, t); }
  L.fresh = true;
  L.mute = false;
  L.holdUntil = 0;
  L.waitSince = Date.now();
  if (u) u.done = true;
  if (typeof text === 'function') text = text();
  if (!text) { L.waitSince = 0; return false; }
  const s = screenText(L), note = [...L.notesTo.splice(0), s !== L.told && !text.includes(s) ? s : ''].filter(Boolean).join(' ');
  if (Live.ready) L.told = s;
  const all = note ? `[${note}]\n${text}` : text;
  return pic ? Live.look(pic, all) : Live.sendText(all);
}

// ---------- the student speaks ----------
const PAUSE = { A0: 1100, A1: 1000, P: 900, A2: 900, B1: 800, B2: 700, C1: 700 };
const levelNow = L => L.trial ? L.level || 'P' : S.level === 'A0' ? 'A0' : L.lesson.level;
// how long a silence ends the student's phrase: beginners think longer; one word from a list needs no time
function pauseMs(L, ms) {
  const it = L.on, open = isTask(it) && !answered(it);
  if (open && it.options.length) return 650;
  const base = open && !it.open ? 900 : PAUSE[levelNow(L)] || 900;
  return ms < 350 ? base + 400 : base;
}
function makeEar(L, vad) {
  const ear = new Hear.Ear(vad, {
    maybe: on => { if (S.L === L) Snd.duck(on); },
    start: i => studentStarts(L, i),
    audio: pcm => { const u = L.utt; if (!u || u.over) return; if (u.frames.length < 1500) u.frames.push(pcm); if (u.sent) Live.audio(pcm); },
    end: i => studentEnds(L, i),
    far: () => { if (S.L === L) toast('Плохо слышно. Сядь ближе к микрофону', 4200); }
  });
  ear.pause = ms => pauseMs(L, ms);
  ear.auto = !L.hold;
  return ear;
}
function studentStarts(L, info) {
  if (S.L !== L || L.ended || L.paused) return;
  const now = Date.now(), t = L.turn, u0 = L.utt, live = t && !t.done, heardIt = live && !t.held && Snd.at(t) > 0.3;
  seen(L, true);
  Snd.duck(false);
  // a pause inside one phrase: nobody has heard the teacher yet, so the phrase goes on
  const more = !!u0 && u0.over && !u0.done && !heardIt && now - u0.endAt < 6000 && (!!u0.text || now - u0.endAt < 800);
  const u = L.utt = { at: now, endAt: 0, frames: [], sent: false, over: false, done: false, voiced: 0, barge: !!info.barge, raw: '', text: '', full: more ? u0.full : '', log: more ? u0.log : null, el: more && !u0.log ? u0.el : null, before: u0, more, cut: null };
  if (L.waitSince || (t && !t.over)) L.dropping = now;
  const note = L.notesTo.splice(0);
  if (more) {
    if (live) { if (t.undo.length) note.push('Your last tool calls were taken back: the student had not finished.'); dropTurn(L, t); }
    note.push(`The student only paused: this is one answer.${u0.full ? ` It began with: «${u0.full}».` : ''} Reply to all of it together.`);
  } else if (live) {
    if (heardIt) { u.cut = t; stopTurn(L, t); } else dropTurn(L, t);
  }
  L.fresh = true;
  L.mute = false;
  L.holdUntil = 0;
  L.waitSince = 0;
  const s = screenText(L);
  if (s !== L.told) { note.push(s); if (Live.ready) L.told = s; }
  if (Live.ready) { u.sent = true; Live.begin(note.length ? `[${note.join(' ')}]` : ''); } else L.notesTo.push(...note);
  L.confusedAt = 0;
  paintCaps();
  paintStatus();
}
function studentEnds(L, info) {
  const u = L.utt, now = Date.now();
  if (S.L !== L || !u || u.over) return;
  u.over = true;
  u.endAt = now;
  u.voiced = info.voiced;
  if (u.sent) { Live.end(); L.waitSince = now; }
  seen(L, true);
  paintCaps();
  paintStatus();
}
// Google wrote down what the student said
function heard(L, x) {
  let u = L.utt;
  if (u && !u.over && u.before && !u.before.raw) u = u.before;
  if (!u) return;
  u.raw += x;
  const r = Hear.heardText(u.raw, { voiced: u.voiced || (Date.now() - u.at), barge: u.barge, teacher: u.cut ? u.cut.text : L.lastSaid || '', repeat: /\b(?:repeat|say it|after me|again)\b|повтори|скажи/i.test((L.lastSaid || '').slice(-160)) });
  if (r.why === 'echo') return falseAlarm(L, u);
  if (r.why === 'junk') { u.junk = true; u.text = ''; return; }
  u.junk = false;
  if (!r.text) return;
  studentSaid(L, u, r.text);
}
function studentSaid(L, u, x) {
  const first = !u.text, now = Date.now();
  u.text = x;
  u.full = `${u.more && u.before.full ? u.before.full + ' ' : ''}${x}`.trim();
  // two halves of one phrase share one line
  if (!u.log && u.more && u.before.log) u.log = u.before.log;
  if (!u.log) { u.log = addLog('s', u.full); u.log.el = u.el || null; } else u.log.x = u.full;
  const n = L.utt;
  if (n !== u && n.more && n.before === u && !n.log) { n.log = u.log; if (!n.text) n.full = u.full; }
  u.log.at = now;
  L.saidAt = now;
  L.heardAt = now;
  L.confused = 0;
  seen(L, true);
  if (heardWrong(L, u)) return paintCaps();
  if (first) autoCheck(L, u.full);
  // the phrase stopped in the middle: the teacher waits a little longer with the answer
  const it = L.on, short = isTask(it) && !answered(it) && it.options.length && saidOption(it, x);
  if (first && u.over && !short && !L.hold && Hear.cutOff(x)) {
    L.holdUntil = u.endAt + (/^(?:A0|A1|P)$/.test(levelNow(L)) ? 1900 : 1500);
    if (L.turn && !L.fresh && !L.turn.done && Snd.at(L.turn) < 0.05 && !L.turn.len) L.turn.held = true;
  }
  paintCaps();
}
// it was not the student: the teacher's own voice from the speakers, or a noise. What was cut off goes on
function falseAlarm(L, u) {
  if (u.done) return;
  u.done = true;
  const t = u.cut, n = L.turn;
  if (u.log) { L.log = L.log.filter(e => e !== u.log); u.log = null; }
  L.mute = true;
  L.waitSince = 0;
  L.holdUntil = 0;
  if (n && n !== t && !n.done) dropTurn(L, n);
  if (t && t.state === 'cut' && t.len - t.stopAt > 0.35) {
    L.turn = t;
    L.fresh = false;
    t.done = false;
    t.over = true;
    Snd.resume(t);
    if (!t.part) L.notesTo.push(`What you just heard was not the student but a noise or your own voice. The student did not hear your reply to it: they heard your turn before it to the end.`);
  }
  if (t && t.part) L.soft.push(MSG.noise(dots(t.text).split(' ').slice(-8).join(' ')));
  paintCaps();
}

// ---------- the teacher's tool calls ----------
function onToolCall(L, tc) {
  const calls = tc.functionCalls || [], out = [];
  if (!calls.length) return;
  const gone = deaf(L);
  if (!gone) { L.toolAt = Date.now(); turnNow(L); }
  for (const fc of calls) {
    let result;
    if (gone) result = 'cancelled: the student began to speak';
    else { try { result = String(runTool(L, fc.name, fc.args || {}) || 'ok'); } catch (e) { console.error(e); result = 'error: ' + e.message; } }
    const r = { id: fc.id, name: fc.name, response: { result: gone ? result : `${result} ${screenText(L)} ${clock(L)}` } };
    if (Live.compat > 0) r.scheduling = 'WHEN_IDLE';
    out.push(r);
  }
  if (!gone) { L.told = screenText(L); L.waitSince = L.waitSince || Date.now(); }
  Live.send({ toolResponse: { functionResponses: out } });
}
const TRUE = v => v === true || v === 'true';
function runTool(L, name, a) {
  const str = (v, n = 300) => String(v == null ? '' : v).slice(0, n).trim(), arr = (v, n = 12) => Array.isArray(v) ? v.slice(0, n) : [];
  switch (name) {
    case 'start_test': {
      if (L.level) return `The test is over, the level is ${L.level}.`;
      if (L.on && L.on.k === 'q' && !answered(L.on)) return `The test is already on. ${askLine(L.on)}`;
      if (!L.tested.length) L.own = Place.scale.includes(a.level) ? a.level : '';
      const q = nextQ(L);
      return q ? `The test has started. ${askLine(askTest(L, q))}` : testDone(L);
    }
    case 'show_task': {
      if (L.trial && !L.pack) return `There are no tasks before the mini-lesson. ${L.stage === 'hello' ? 'Finish getting to know the student, then call start_test.' : 'Go on with the test: call check after each answer.'}`;
      demoOn(L);
      const n = Math.round(Number(a.number)) || 0;
      if (n && L.tasks[n - 1]) { const it = showTask(L, n); return `Task ${n} of ${L.tasks.length} is on the screen: «${dots(it.prompt)}»${optList(it)}. ${readIt(it)}`; }
      const p = str(a.prompt);
      if (!p) return n ? `error: there is no task ${n}; today's tasks are 1 to ${L.tasks.length}. For a task of your own give a prompt.` : 'error: give the number of a task or a prompt.';
      const o = arr(a.options, 6).map(x => str(x, 80)).filter(Boolean), k = L.tasks.findIndex(t => sameAnswer(p, t.p));
      if (k >= 0) { const it = showTask(L, k + 1); return `Task ${k + 1} is on the screen: «${dots(it.prompt)}»${optList(it)}. ${readIt(it)}`; }
      if (isTask(L.on) && !answered(L.on) && sameAnswer(p, L.on.prompt)) return 'It is already on the screen. Wait for the answer.';
      const it = taskCard({ k: o.length > 2 && manyOf(a.answer).length > 1 ? 'pick' : o.length > 1 ? 'choose' : a.by === 'write' || a.by === 'draw' ? a.by : 'answer', p, o: o.length > 1 ? o : [], a: str(a.answer, 200) }, 0, 0);
      L.taskLog.push(it);
      undoable(L, () => { L.taskLog = L.taskLog.filter(x => x !== it); });
      show(L, it);
      return `Your task is on the screen: «${dots(it.prompt)}»${optList(it)}. ${readIt(it)}`;
    }
    case 'check': {
      const n = Math.round(Number(a.number)) || 0, it = (n && L.taskCards[n]) || (isTask(L.on) ? L.on : null) || L.desk.find(isTask);
      if (!it) return 'There is no task on the screen. Put a task on the screen with show_task before you ask it.';
      const u = L.utt, said = str(a.said, 200), text = u && u.text ? u.full : '';
      // «я не так сказал» is not an answer to the next question
      const sorry = misheard(text || said);
      if (sorry && sorry.sure && lastDone(L, u && u.log)) { if (u) u.redo = true; clearTimeout(L.redoT); return takeBack(L, sorry.rest); }
      // the teacher may not answer for the student
      if (!answered(it) && L.saidAt < it.at && !(u && u.over && u.endAt > it.at && !u.done)) return 'The student has not answered this task yet. Read it aloud and wait for the answer.';
      // Google could not write the words down, but the teacher heard them
      if (u && u.over && !u.text && !u.done && said && said.length < 160) studentSaid(L, u, said);
      if (it.state === 'ok' && it.by !== 'teacher') return `The app heard «${text || it.options[it.picked] || it.answer}» and has marked it right. ${afterCheck(L, it)}`;
      if (answered(it)) return `It is already marked${it.k === 'q' ? '' : it.state === 'ok' ? ' right' : ' wrong'}. ${it.k === 'q' ? afterCheck(L, it) : nextTask(L)}`;
      if (it.talk) { const lv = ['A0', ...LV].includes(a.level) ? a.level : ''; verdict(L, it, true, 'teacher', lv); return afterCheck(L, it); }
      // right or wrong is clear when the student picked one of the ready answers
      if (it.answers) {
        const a1 = saidOptions(it, text), set = a1.length ? a1 : saidOptions(it, said), ok = set.length > 1 || !TRUE(a.correct) ? allGood(it, set) : true;
        it.sel = ok ? goodSet(it) : set;
        verdict(L, it, ok, 'teacher');
        return `${ok !== TRUE(a.correct) ? `The student named «${selText(it, set)}», and that is ${ok ? 'right' : 'wrong'}. ` : ''}${afterCheck(L, it)}`;
      }
      const opt = it.answer ? optionOf(it, text, said) : null, ok = opt ? cmpNorm(opt) === cmpNorm(it.answer) : TRUE(a.correct);
      if (opt) it.picked = it.options.indexOf(opt); else if (it.kind !== 'draw' && !(it.kind === 'write' && it.said)) it.said = text || said;
      verdict(L, it, ok, 'teacher');
      return `${opt && ok !== TRUE(a.correct) ? `The student said «${opt}», and that is ${ok ? 'right' : 'wrong'}. ` : ''}${afterCheck(L, it)}`;
    }
    case 'take_back': {
      const u = L.utt, m = u && u.text ? misheard(u.full) : null, said = str(a.said, 160);
      if (u && u.redo) return 'The app has taken it back already: follow its last message.';
      if (u) u.redo = true;
      clearTimeout(L.redoT);
      return takeBack(L, said && !(misheard(said) || {}).sure ? said : m ? m.rest : '');
    }
    case 'set_level': {
      if (L.level) return `The level is already set: ${L.level}. Go on with the mini-lesson.`;
      const open = L.on && L.on.k === 'q' && !answered(L.on);
      // the level needs the whole test, unless its time is over or the student does not want to go on
      if ((open || nextQ(L)) && !L.nudged[1] && !L.skipTest) { L.skipTest = true; return `Not yet: the test goes on. ${open ? askLine(L.on) : askLine(askTest(L, nextQ(L)))} Only if the student refuses to go on, call set_level again.`; }
      const was = { level: L.level, pack: L.pack, tasks: L.tasks, desk: L.desk, on: L.on };
      undoable(L, () => Object.assign(L, was));
      for (const q of Object.values(L.qCards)) if (!answered(q)) withdraw(L, q);
      const lv = levelOf(L), list = L.tested.filter(x => !x.talk);
      L.level = lv;
      L.strengths = str(a.strengths);
      L.focus = arr(a.focus, 3).map(x => str(x, 140)).filter(Boolean);
      L.pack = demoFor(lv);
      L.tasks = L.pack.tasks;
      setStage(L, 'level');
      const card = { k: 'level', level: lv, strengths: L.strengths, focus: L.focus, score: list.length ? `${list.filter(x => x.ok).length} из ${list.length}` : '' };
      L.desk = [];
      show(L, card);
      laterSeen(L, () => { L.view = L.view.filter(x => x === card); paintBoard(); });
      return `The level is ${lv === 'A0' ? 'A0, a complete beginner' : lv}: it is on the screen. Tell the student exactly this level in Russian, in one or two kind sentences, with what already works and what you will work on. Then start the mini-lesson with show_card scene. Its material:\n${packText(L.pack, L)}\n${cardsLeft(L)}`;
    }
    case 'show_card': {
      if (!L.pack) return L.trial ? 'There is no material before the test is done. Do not mention any card.' : 'The material is not ready yet. Do not mention any card.';
      demoOn(L);
      const it = materialCard(L, String(a.card || ''));
      if (!it) return `There is no such card. ${cardsLeft(L)} Do not mention it.`;
      show(L, it);
      if (it.k === 'scene') return 'The scene is on the screen. Read it aloud like a short radio play, then ask one simple question about it and wait.';
      if (it.k === 'role') return `The role-play is on the screen. Say in one sentence who you both are, then say your first line: "${it.start}"`;
      if (it.k === 'rule') return 'The rule is on the screen. Explain it in your own words, two or three short sentences, then ask one short question to check it.';
      return `It is on the screen. ${cardsLeft(L)}`;
    }
    case 'show_rule': {
      demoOn(L);
      const it = { k: 'rule', title: str(a.title, 120), lines: arr(a.lines, 6).map(x => str(x, 200)).filter(Boolean), example: str(a.example, 200), hook: str(a.hook, 160) };
      if (!it.title || !it.lines.length) return 'error: a title and lines are needed, so nothing was shown.';
      show(L, noted(L, it));
      return 'The rule is on the screen.';
    }
    case 'show_table': {
      const it = { k: 'table', title: str(a.title, 120), cols: tableCols(a.columns), rows: tableRows(a.rows) };
      if (it.rows.length < 1 || it.cols.length < 2) return 'error: the table is empty, so nothing was shown. Give columns, and rows as strings with cells separated by " | ". Do not mention a table until it is on the screen.';
      demoOn(L);
      show(L, noted(L, it));
      return 'The table is on the screen.';
    }
    case 'show_words': {
      const w = (typeof a.words === 'string' ? a.words.split(/\n|;\s*/).slice(0, 12) : arr(a.words, 12)).map(wordOf).filter(x => x.en);
      if (!w.length) return 'error: no words were given, so nothing was shown. Give a list of {en, ru}.';
      demoOn(L);
      show(L, noted(L, { k: 'words', words: w }));
      return 'The words are on the screen.';
    }
    case 'show_scene': {
      const lines = (typeof a.lines === 'string' ? a.lines.split(/\n+/) : arr(a.lines, 7)).map(x => str(x, 220)).filter(Boolean).slice(0, 7);
      if (lines.length < 2) return 'error: the scene needs at least two lines, each "Name: English line", so nothing was shown.';
      demoOn(L);
      show(L, noted(L, { k: 'scene', title: str(a.title, 80) || 'Сценка', lines, hook: '' }));
      return 'The scene is on the screen. Read it aloud, then ask one simple question about it.';
    }
    case 'mark_mistake': {
      if (L.stage === 'test') return 'Not during the test: do not correct the student now.';
      const f = { said: str(a.said, 200), correct: str(a.correct, 200), note: str(a.note, 200) }, m = L.mistakes[L.mistakes.length - 1], card = { k: 'fix', ...f };
      if (!f.correct || (m && norm(m.correct) === norm(f.correct))) return 'It is already on the screen.';
      L.mistakes.push(f);
      noteFixes(L);
      L.lastFix = { m: f, it: card, at: Date.now() };
      undoable(L, () => { L.mistakes = L.mistakes.filter(x => x !== f); L.lastFix = null; noteFixes(L); });
      // an open task stays in front: the correction waits in its tab
      if (isTask(L.on) && !answered(L.on)) return 'Saved for the summary; the task stays on the screen.';
      show(L, card);
      return 'The correction is on the screen. Say the right version and ask the student to repeat it.';
    }
    case 'remember': {
      const f = str(a.fact, 200), nm = str(a.name, 40);
      if (nm && !S.name) S.name = nm;
      if (f && !S.mem.facts.some(x => x.x.toLowerCase() === f.toLowerCase())) { S.mem.facts.push({ x: f, at: Date.now() }); S.mem.facts = S.mem.facts.slice(-40); L.facts.push(f); }
      save();
      return 'Saved. Go on with your sentence; do not mention that you saved it.';
    }
    case 'next_step': return nextStep(L);
    case 'park_topic': { const tp = str(a.topic, 120); if (tp && !L.parked.includes(tp)) { L.parked.push(tp); toast('Вернёмся позже: ' + tp); } return 'Noted for the next lesson.'; }
    case 'show_note': {
      const n = noteById(Math.round(Number(a.number)));
      if (!n) return 'There is no note with this number. Do not mention it.';
      show(L, { ...noteItem(n), back: true });
      return 'The note is on the screen.';
    }
    case 'add_lesson': {
      if (L.added.length >= 2) return 'refused: at most two new lessons per lesson.';
      const lv = L.lesson.level, list = planFor(lv).map(({ n, ...x }) => x);
      const item = { key: lv + '+' + Date.now().toString(36), level: lv, t: str(a.title, 80), g: str(a.grammar, 120), v: str(a.vocabulary, 120), added: true, why: str(a.reason, 200), by: L.t.id };
      if (!item.t || !item.g) return 'error: title and grammar are needed.';
      const at = list.findIndex(x => x.key === L.lesson.key);
      if (a.when === 'later' || at < 0) list.push(item); else list.splice(at + 1, 0, item);
      S.plan[lv] = list;
      L.added.push(item);
      save();
      return `Added to the course as lesson ${list.indexOf(item) + 1} of ${list.length}.`;
    }
    case 'check_word': {
      const w = str(a.word, 80).toLowerCase(), d = S.dict.find(x => x.en.toLowerCase() === w);
      if (!d) return 'This word is not in the dictionary.';
      d.box = TRUE(a.remembered) ? Math.min(5, (d.box || 0) + 1) : 0;
      d.seen = Date.now();
      save();
      return 'Saved.';
    }
    case 'finish_lesson': {
      // only at the end, or when the student asked: a lesson never stops after a few minutes
      const left = L.len * 60000 - L.elapsed;
      if (!L.ending && !L.timeUp && left > (L.trial ? 100000 : 300000)) {
        const t = L.turn;
        // a goodbye that has already begun is not heard to the end
        if (t && t.len && !t.done) Snd.trim(t, Snd.at(t));
        return `Not yet: ${Math.ceil(left / 60000)} minutes are left, and the student did not hear a goodbye. Do not say goodbye and do not mention the time. Go on now: ${L.trial ? TRIAL_GOON[L.stage] || TRIAL_GOON.demo : stepIdeas(L, L.stage)}.`;
      }
      L.summary = str(a.summary, 700);
      L.homework = str(a.homework, 400);
      L.next = str(a.next_time, 300);
      if (!L.finishing) L.finishing = Date.now();
      paintStatus();
      return 'Saved. Now say goodbye in one or two warm sentences.';
    }
    default: return 'unknown function';
  }
}

// ---------- the steps of the lesson: the app moves them ----------
function setStage(L, st) {
  if (L.stage === st || !stageList(L).some(x => x[0] === st)) return;
  const was = L.stage, at = L.stageAt;
  L.stage = st;
  L.stageAt = L.elapsed;
  undoable(L, () => { L.stage = was; L.stageAt = at; });
  later(L, paintStages);
}
// the mini-lesson of the trial begins with its first card
function demoOn(L) { if (L.trial && L.pack && L.stage !== 'questions') setStage(L, 'demo'); }
const stageStart = (L, st) => { let m = 0; for (const [id] of stageList(L)) { if (id === st) return m; m += stepMin(L, id); } return 0; };
const STEP_IDEAS = {
  warmup: 'ask how the student is, about their day or plans, or about something you remember about them',
  meet: 'get to know the student: their work or studies, why they learn English, what they enjoy; ask follow-up questions and call remember',
  review: 'go over the last lessons: their words, mistakes and homework, and ask the student to make sentences with them',
  new: 'go deeper: more examples from the student\'s own life, how the rule differs from a similar one, three sentences of the student\'s own, short questions that check understanding',
  practice: 'more exercises with show_task, from easy to harder; after an answer ask why',
  speaking: 'ask open questions on today\'s topic, do a short role-play, or ask the student to tell a short story with today\'s grammar',
  wrapup: 'ask two or three quick questions on the main points of today'
};
const TRIAL_GOON = {
  hello: 'finish getting to know the student, then call start_test',
  test: 'go on with the test',
  level: 'tell the student the level, then start the mini-lesson with show_card scene',
  demo: 'one more task on the same point, a little harder (show_task), or ask the student for a sentence of their own',
  questions: 'ask whether the student has more questions about the lessons'
};
const stepIdeas = (L, id) => (id === 'warmup' && L.first ? STEP_IDEAS.meet : STEP_IDEAS[id]) || STEP_IDEAS.practice;
// the shortest time a step takes, in minutes of a 50-minute lesson
const STEP_MIN = { warmup: 3, review: 4, new: 6, practice: 7, speaking: 5 };
function stageOpen(L, st) {
  const ids = stageList(L).map(x => x[0]), i = ids.indexOf(st);
  if (i <= 0) return 0;
  if (st === 'wrapup') return L.len - 8 * L.len / 50;
  const prev = ids[i - 1], start = stageStart(L, st), began = prev === L.stage ? L.stageAt / 60000 : stageStart(L, prev);
  return Math.max(start * 0.7, Math.min(began + (STEP_MIN[prev] || 0) * L.len / 50, start));
}
function nextStep(L) {
  const list = stageList(L), i = list.findIndex(x => x[0] === L.stage), nx = list[i + 1];
  if (!nx) return 'This is the last step. The app will tell you when to say goodbye.';
  const min = L.elapsed / 60000, open = stageOpen(L, nx[0]);
  if (min < open && !L.ending && !L.timeUp) return `Not yet: this step goes on until about minute ${Math.ceil(open)}. Say nothing about steps or time. Go on now: ${stepIdeas(L, L.stage)}.`;
  setStage(L, nx[0]);
  stageCards(L, nx[0]);
  return `The step "${nx[0]}" begins. ${stepText(L, nx[0])} ${cardsLeft(L)} ${recap(L)}`;
}
// the card a step begins with
function stageCards(L, st) {
  const pk = L.pack;
  if (L.trial) {
    if (st === 'questions') show(L, planCard(L.level || levelOf(L)));
    return;
  }
  if (st === 'wrapup') return show(L, { k: 'sum' });
  if (!pk) return;
  if (st === 'new') show(L, materialCard(L, pk.scene ? 'scene' : 'rule'));
  if (st === 'practice') { const rule = materialCard(L, 'rule'), k = L.tasks.findIndex(t => !t.review) + 1; if (rule && !L.desk.includes(rule)) show(L, rule); if (k) showTask(L, k); }
  if (st === 'speaking' && pk.role) show(L, roleCard(pk, L));
  if (st === 'review' && L.tasks.length && L.tasks[0].review) showTask(L, 1);
}
// what the teacher learns with each answer: the time, and how long the current step goes on
function clock(L) {
  const min = Math.max(1, Math.round(L.elapsed / 60000)), list = stageList(L), i = list.findIndex(x => x[0] === L.stage), nx = list[i + 1];
  if (L.trial || L.ending || L.timeUp || !nx) return `[minute ${min} of ${L.len}]`;
  return `[minute ${min} of ${L.len}; the step "${list[i][0]}" goes on until about minute ${Math.max(min, Math.ceil(stageOpen(L, nx[0])))}]`;
}
// a short reminder of the lesson so far: a long lesson keeps its start in mind
function recap(L) {
  const p = [];
  if (L.mistakes.length) p.push('mistakes: ' + L.mistakes.slice(-6).map(m => `${m.said} → ${m.correct}`).join('; '));
  if (L.facts.length) p.push('you learned about the student today: ' + L.facts.join('; '));
  return p.length ? `So far today: ${p.join('. ')}.`.slice(0, 900) : '';
}

// ---------- the notes: rules, tables and words from the board, kept for later lessons ----------
const KIND = { rule: 'Правило', table: 'Таблица', words: 'Слова', scene: 'Сценка', fixes: 'Разбор ошибок' };
const noteById = id => S.notes.find(n => n.id === id) || null;
const noteItem = n => ({ k: n.k, ...n.d, id: n.id, lesson: n.lesson, lt: n.lt });
const wordsTitle = w => ('Слова: ' + w.slice(0, 3).map(x => x.en).join(', ') + (w.length > 3 ? '…' : '')).slice(0, 120);
// the mistakes of a lesson gather in one note too
function noteFixes(L) {
  const list = L.mistakes.map(m => ({ said: m.said, correct: m.correct, note: m.note })), n = L.notes.map(noteById).find(x => x && x.k === 'fixes');
  if (list.length) return void pinNote(L, { k: 'fixes', title: KIND.fixes, list });
  if (!n) return;
  S.notes = S.notes.filter(x => x !== n);
  L.notes = L.notes.filter(id => id !== n.id);
  save();
  paintNotes();
}
function pinNote(L, it) {
  if (L.trial && !L.pack) return 0;
  // all words of a lesson gather in one note
  const wn = it.k === 'words' ? L.notes.map(noteById).find(n => n && n.k === 'words') : null;
  if (wn) {
    const have = new Set(wn.d.words.map(w => w.en.toLowerCase()));
    for (const w of it.words) if (!have.has(w.en.toLowerCase())) { wn.d.words.push(w); have.add(w.en.toLowerCase()); }
    wn.d.words = wn.d.words.slice(-40);
    wn.title = wordsTitle(wn.d.words);
    it.id = wn.id;
    save();
    paintNotes();
    return wn.id;
  }
  const title = String(it.k === 'words' ? wordsTitle(it.words) : it.title || KIND[it.k]).slice(0, 120);
  const d = it.k === 'fixes' ? { title: it.title, list: it.list } : it.k === 'rule' ? { title: it.title, lines: it.lines, example: it.example, hook: it.hook || '' } : it.k === 'table' ? { title: it.title, cols: it.cols, rows: it.rows } : it.k === 'scene' ? { title: it.title, lines: it.lines.slice(), hook: it.hook || '' } : { words: it.words.slice() };
  // the same rule shown again in this lesson updates its note
  const same = L.notes.map(noteById).find(n => n && n.k === it.k && n.title.toLowerCase() === title.toLowerCase());
  if (same) { same.d = d; it.id = same.id; save(); paintNotes(); return same.id; }
  const n = { id: ++S.nid, k: it.k, title, d, lesson: L.lesson.key, lt: L.lesson.t, at: Date.now() };
  S.notes.push(n);
  if (S.notes.length > 150) S.notes.splice(0, S.notes.length - 150);
  L.notes.push(n.id);
  it.id = n.id;
  save();
  paintNotes(true);
  return n.id;
}
// the lesson's material: the tasks begin with the mistakes of the last lessons
function setPack(L, pk) {
  if (!pk) return;
  L.pack = pk;
  L.tasks = [...(L.first ? [] : reviewTasks()), ...pk.tasks];
}
// still being written: the lesson waits for it a few seconds; later it comes into the lesson as a message
function waitPack(L, lesson) {
  L.prep = true;
  paintCaps();
  return Promise.race([prepPack(lesson), new Promise(r => setTimeout(() => r(S.packs[lesson.key] || null), 9000))]).then(pk => {
    L.prep = false;
    if (S.L !== L || L.ended) return;
    if (pk && !L.pack) { setPack(L, pk); stageCards(L, L.stage); }
    paintCaps();
    if (!pk) prepPack(lesson).then(p => { if (p && S.L === L && !L.ended && !L.pack) { setPack(L, p); if (!L.on) stageCards(L, L.stage); if (!L.packIn) { L.packIn = true; appSay(L, MSG.pack(packText(p, L))); } } });
  });
}
function taskStats(L) {
  // a trial has not chosen its tasks yet: the rest of the test and as many tasks as every level has
  const test = L.trial && !L.level ? Math.max(0, TEST_LEN - L.taskLog.filter(it => it.k === 'q').length) : 0;
  const pend = test + (L.tasks.length ? L.tasks.filter((t, i) => !L.taskCards[i + 1]).length : L.trial ? DEMO.A1.tasks.length : 0);
  return { done: L.taskLog.filter(tried).length, all: L.taskLog.length + pend, pend };
}

// ---------- the conversation so far ----------
function addLog(r, x) {
  const L = S.L, e = { id: 'e' + (++L.seq), r, x, at: Date.now() };
  L.log.push(e);
  if (L.log.length > 400) L.log.splice(0, L.log.length - 400);
  return e;
}
const lastS = L => { for (let i = L.log.length - 1; i >= 0; i--) if (L.log[i].r === 's') return L.log[i]; return null; };
async function translateEntry(e) {
  const L = S.L;
  if (!L) return;
  if (!e || !e.x) return toast('Преподаватель ещё ничего не сказал');
  if (!S.trSeen) { S.trSeen = true; save(); }
  if (e.tr) { e.trHide = !e.trHide; return paintCaps(); }
  if (e.trBusy) return;
  // still speaking: translate the whole line once it ends
  if (!e.done) { e.wantTr = !e.wantTr; return paintCaps(); }
  e.wantTr = false;
  e.trBusy = true;
  paintCaps();
  let out = '';
  try { out = await trText(e.x.slice(0, 1500)); } catch {}
  e.trBusy = false;
  if (out) e.tr = out;
  else if (S.L === L && !L.ended && !L.paused && Live.ready) { say(L, MSG.translate(e.x.slice(0, 400))); toast('Преподаватель переведёт голосом'); }
  else toast('Не перевелось. Попробуй ещё раз');
  if (S.L === L) paintCaps();
}

// ---------- the course of the lesson ----------
let vadBin = null;
const loadVad = () => vadBin || (vadBin = fetch('vad.bin?v=' + VERSION).then(r => { if (!r.ok) throw new Error('vad'); return r.arrayBuffer(); }).catch(() => { vadBin = null; return null; }));
const canTalk = () => !!((window.AudioContext || window.webkitAudioContext) && window.AudioWorkletNode && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.WebSocket);
const canHear = () => !!((window.AudioContext || window.webkitAudioContext) && window.WebSocket);
const NO_VOICE = 'Этот браузер не умеет живой голос. Открой сайт в Safari или Chrome.';
// made inside a tap: only then the browser lets the page sound
function newAudio() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
  ctx.resume().catch(() => {});
  try { const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0); } catch {}
  return ctx;
}
// early: what the page before the first lesson has already asked the server for
function startLesson(early, text = S.answer === 'type') {
  if (!(text ? canHear() : canTalk())) return openVeil(sheet('dialog', 'Нужен другой браузер', NO_VOICE, '<button class="btn wide" data-act="sheet-close">Понятно</button>'));
  if (!Snd.warm) { Snd.stop(); Snd.init(newAudio()); }
  const lesson = nextLesson(), trial = lesson === TRIAL;
  const L = S.L = {
    t: teacher(), lesson, len: trial ? 10 : 50, trial, first: !trial && !S.history.some(h => h.min >= 3), review: trial ? [] : S.parked.slice(0, 4),
    level: null, strengths: '', focus: [], summary: '', homework: '', next: '',
    // the screen: desk and on are what the teacher has put up, view and front what the student sees
    desk: [], on: null, view: [], front: null, peek: null, fx: [], told: '', boards: [], wins: [],
    pack: null, packIn: false, prep: false, tasks: [], taskCards: {}, taskLog: [], asked: [], qCards: {}, tested: [], own: '', skipTest: false, q: 0, right: 0, wrong: 0, lastCheck: null, lastFix: null, redoT: 0,
    mistakes: [], words: [], parked: [], notes: [], facts: [], added: [],
    // the talk
    turn: null, fresh: true, utt: null, log: [], seq: 0, holdUntil: 0, mute: false, dropping: 0, notesTo: [], soft: [], softAt: 0, lastSaid: '', saidAt: 0, heardAt: 0,
    stage: trial ? 'hello' : 'warmup', stageAt: 0, nudged: [], live: false, elapsed: 0, t0: 0, tick: null, warned: trial, timeUp: false, ending: 0, finishing: 0, confused: 0,
    lastOut: 0, lastEnd: 0, lastIn: 0, actAt: Date.now(), toolAt: 0, waitSince: 0, kicks: 0, kickAt: 0, pokes: 0, pokeAt: 0, watchAt: 0,
    mic: !text, text, hold: !text && S.answer === 'hold', ear: null, typedAt: 0, typeOnce: false, ended: false, paused: false, failed: false, typing: '', fixing: null, lv: 0
  };
  if (!trial) setPack(L, S.packs[lesson.key] || null);
  Live.reset();
  document.body.classList.add('in-call');
  renderCall();
  if (!trial && L.pack) stageCards(L, L.stage);
  if (text) openType('', 'say', { quiet: true });
  wake(true);
  const { models, vad } = early || { models: loadModels(), vad: loadVad() };
  const go = async () => {
    if (!L.text) {
      await Snd.startMic(f => { if (S.L === L && L.ear && !L.paused && !L.failed) L.ear.push(f); });
      let net = null;
      try { const buf = await vad; net = buf ? new Hear.Vad(buf.slice(0)) : null; } catch {}
      if (!L.text) L.ear = makeEar(L, net);
    }
    const m = await models;
    if (!trial && !L.pack && m.ok) await waitPack(L, lesson);
    if (S.L !== L || L.ended || L.paused || L.failed) return;
    if (!m.ok && !m.net) return fatal(m.why);
    Live.connect();
  };
  go().catch(err => noMic(err));
  requestAnimationFrame(loop);
}
// hold-to-talk: the same ear, the button says where the phrase begins and ends
const PTT_MIN = 250;
function pttDown() {
  const L = S.L;
  if (!L || !L.hold || !L.ear || L.ended || L.paused || L.failed || L.ptt) return;
  L.ptt = Date.now();
  clearTimeout(L.pttEnd);
  L.ear.press();
  paintMic();
}
function pttUp() {
  const L = S.L;
  if (!L || !L.ptt) return;
  const tap = Date.now() - L.ptt < PTT_MIN;
  L.ptt = 0;
  // a moment longer: people often let go before the last word ends
  L.pttEnd = setTimeout(() => { if (S.L === L && L.ear) L.ear.release(); paintMic(); }, 300);
  if (tap) toast('Держи кнопку, пока говоришь');
}
// why there is no microphone, and what to do about it in this browser. The exact reason goes to the console
function micError(err) {
  const n = err && err.name, x = String((err && err.message) || ''), ua = navigator.userAgent, ios = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  console.warn('Микрофон:', n, x);
  if (n === 'NotAllowedError' || n === 'SecurityError') {
    if (/dismiss/i.test(x)) return 'Без микрофона урок не начнётся. Нажми «Разрешить», когда браузер спросит.';
    if (/system/i.test(x)) return 'Браузеру закрыт доступ к микрофону. Включи его в настройках компьютера, в разделе «Микрофон».';
    if (ios && /CriOS|FxiOS|EdgiOS|YaBrowser|OPT\//.test(ua)) return 'Браузеру закрыт доступ к микрофону. Открой «Настройки» телефона, выбери этот браузер и включи микрофон.';
    return 'Сайту закрыт доступ к микрофону. Нажми на значок слева от адреса сайта, разреши микрофон и попробуй ещё раз.';
  }
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'Микрофон не найден. Подключи его или наушники с микрофоном и попробуй ещё раз.';
  if (n === 'NotReadableError' || n === 'AbortError') return 'Микрофон занят другой программой. Закрой её и попробуй ещё раз.';
  return 'Не получилось включить микрофон. Обнови страницу или открой сайт в другом браузере.';
}
// the lesson can go on in writing
function noMic(err) { fatal(micError(err), 'Микрофон не включился', '<button class="btn glass wide" data-act="by-text">Отвечать письменно</button>'); }
function startClock() {
  const L = S.L;
  clearInterval(L.tick);
  L.t0 = Date.now() - L.elapsed;
  L.tick = setInterval(tick, 500);
  tick();
}
function stopClock(L) { if (L.tick) { clearInterval(L.tick); L.tick = null; L.elapsed = Date.now() - L.t0; } }
// nobody speaks and nothing is on its way
const calm = L => (!L.turn || L.turn.done || L.fresh && !L.waitSince) && !L.waitSince && Snd.left() < 0.05 && !(L.ear && L.ear.speaking) && !L.ptt;
function tick() {
  const L = S.L;
  if (!L || L.ended) return;
  L.elapsed = Date.now() - L.t0;
  const left = L.len * 60000 - L.elapsed;
  paintTimer(left);
  if (L.trial) trialTime(L, left);
  else {
    // the lesson runs behind its plan: the teacher hears once about the step it should be on now
    const list = stageList(L), cur = list.findIndex(x => x[0] === L.stage);
    let end = 0, due = -1;
    for (let i = 0; i < list.length - 1; i++) { end += stepMin(L, list[i][0]); if (L.elapsed >= end * 60000) due = i + 1; }
    if (due > cur && !L.nudged[due] && !L.finishing) { L.nudged[due] = true; appSay(L, MSG.step(Math.round(L.elapsed / 60000), L.len, list[cur + 1][0])); }
  }
  if (!L.warned && left <= 120000) { L.warned = true; if (!L.finishing) appSay(L, MSG.twoLeft); }
  if (!L.timeUp && left <= 0) { L.timeUp = true; if (!L.finishing) appSay(L, MSG.timeUp); }
  if (L.timeUp && left <= -75000) return endLesson('time');
  const now = Date.now(), quiet = calm(L) && L.lastEnd && now - L.lastEnd > 1500;
  if (L.finishing && ((quiet && L.lastEnd > L.finishing) || now - L.finishing > 30000)) return endLesson('finished');
  if (L.ending && ((quiet && L.lastEnd > L.ending && now - L.lastEnd > 4000) || now - L.ending > 40000)) return endLesson('ended');
  maybeRotate(L);
}
// the trial by the clock: the app itself moves on, so the teacher is never told off for being early or late
function trialTime(L, left) {
  const on = (i, at) => !L.nudged[i] && L.elapsed >= at && left > 30000 && !L.finishing && (L.nudged[i] = true);
  if (on(0, 135000) && L.stage === 'hello') appSay(L, () => L.stage === 'hello' ? MSG.trialTest(askTest(L, nextQ(L))) : '');
  if (on(1, 390000) && (L.stage === 'hello' || L.stage === 'test')) appSay(L, () => L.level ? '' : MSG.trialLevel(L));
  if (on(2, 440000) && L.stage === 'level') appSay(L, MSG.trialDemo);
  if (on(3, 480000)) appSay(L, () => { setStage(L, 'questions'); stageCards(L, 'questions'); return MSG.trialAsk; });
  if (on(4, 540000)) appSay(L, MSG.trialBye);
}
// reminders from the app wait for a quiet moment, so they never cut into anyone's sentence
function appSay(L, text) {
  if (!L.soft.length) L.softAt = Date.now();
  L.soft.push(text);
  flushSoft(L, Date.now());
}
function flushSoft(L, now) {
  if (L.finishing) L.soft = [];
  if (!L.soft.length || !Live.ready || L.paused || L.failed || typingNow(L) || inkNow(L) || L.ptt || (L.ear && L.ear.state !== 'idle')) return;
  const ok = calm(L) && now - Math.max(L.lastEnd, L.lastIn) > 1200;
  // the student is about to answer a task: that comes first
  const busy = isTask(L.on) && !answered(L.on) && now - L.lastEnd < 9000;
  if ((!ok || busy) && now - L.softAt < 25000) return;
  const list = L.soft.splice(0);
  say(L, () => list.map(x => typeof x === 'function' ? x() : x).filter(Boolean).join(' '));
}
// the student did something (spoke, typed, tapped): the silence count starts again
function seen(L, talk) {
  const now = Date.now();
  L.actAt = now;
  if (talk) L.lastIn = now;
  L.pokes = 0;
}
// Google asks to reconnect every few minutes: do it in a pause, so no speech is lost
function maybeRotate(L) {
  if (!Live.rotate || L.ended || L.paused || !Live.ready || !calm(L)) return;
  Live.rotate = false;
  Live.planned = true;
  Live.connect();
}
// the teacher said «okay» and forgot to call check: the test goes on all the same
function stuckTest(L, now) {
  const it = L.on, u = L.utt;
  if (!L.trial || L.stage !== 'test' || !isTask(it) || it.k !== 'q' || it.helped || L.waitSince || !calm(L) || now - L.lastEnd < 1800 || L.saidAt <= it.at || L.lastEnd < L.saidAt) return false;
  const o = !answered(it) && u && u.text ? optionOf(it, u.full) : null;
  if (!answered(it) && !o) return false;
  it.helped = true;
  if (o) { it.picked = it.options.indexOf(o); verdict(L, it, cmpNorm(o) === cmpNorm(it.answer), 'app'); }
  say(L, () => `[The app has marked the last answer. ${afterCheck(L, it)}]`);
  return true;
}
// the teacher never freezes: if it owes an answer and stays silent, nudge it, then reconnect, then tell the student.
// If the student is silent, the teacher helps them, gently.
function watch(L, now) {
  flushSoft(L, now);
  if (!Live.ready || L.ended || L.paused || L.failed || typingNow(L) || inkNow(L) || L.ptt || (L.ear && L.ear.state !== 'idle')) return;
  const u = L.utt, t = L.turn, talking = t && !t.done;
  if (u && u.over && !u.done && (!u.raw || u.junk && u.voiced < 450) && !talking) {
    // a noise cut the teacher off
    if (u.barge && u.cut && now - u.endAt > 1300) return falseAlarm(L, u);
    // the student said something, but Google heard nothing
    if (now - u.endAt > 3500) { u.done = true; L.waitSince = 0; if (u.voiced >= 450) say(L, MSG.unheard); return; }
  }
  if (L.finishing || L.ending || talking || Snd.left() > 0.05) return;
  if (stuckTest(L, now)) return;
  if (L.waitSince) {
    const lim = L.kicks ? 10000 : u && u.raw && !u.done ? 6500 : 9000;
    if (now - Math.max(L.waitSince, L.kickAt) < lim) return;
    const owed = u && !u.done && u.full;
    L.kickAt = now;
    L.kicks++;
    const text = owed ? MSG.reply(owed.slice(0, 300)) : MSG.goOn;
    // what the teacher has put up before it fell silent is on the screen already: it stays
    if (L.kicks === 1) { acted(L); say(L, text); }
    else if (L.kicks === 2) { Live.after = text; Live.planned = true; Live.connect(); paintStatus(); }
    else fatal('Преподаватель перестал отвечать. Нажми «Попробовать снова», и он продолжит с того же места.');
    return;
  }
  // nothing is owed: the teacher finished and waits for the student
  if (!L.live || (!L.hold && !L.mic && !L.text) || !$('#veil').hidden || pop || L.peek && L.peek.k !== 'ink' || L.soft.length) return;
  const lv = levelNow(L), slow = isTask(L.on) && !answered(L.on) && (L.on.kind === 'write' || L.on.kind === 'draw') || !!L.peek, wait = (slow ? 50000 : L.hold || L.text ? 25000 : /^(?:P|A0|A1)$/.test(lv) ? 16000 : 13000) + L.pokes * 6000, since = Math.max(L.lastEnd, L.lastIn, L.actAt);
  if (now - Math.max(since, L.pokeAt) < wait) return;
  if (L.pokes >= 3) return pauseLesson('away');
  L.pokes++;
  L.pokeAt = now;
  const n = L.pokes;
  say(L, MSG.silent(Math.round((now - since) / 1000)));
  L.pokes = n;
}
function setMic(on) {
  const L = S.L;
  L.mic = on;
  if (L.ear) { if (!on) L.ear.shut(); L.ear.open = on; }
  paintMic();
  paintStatus();
  paintCaps();
}
function endLesson(how) {
  const L = S.L;
  if (!L || L.ended) return;
  if (L.turn && !L.turn.done) stopTurn(L, L.turn);
  L.ended = true;
  closePop();
  clearInterval(L.tick);
  clearTimeout(L.pttEnd);
  Live.close();
  Snd.stop();
  wake(false);
  const full = how === 'time' || L.elapsed >= L.len * 60000 * 0.6;
  const log = L.log.filter(e => e.x).slice(-120).map(e => e.tr ? { r: e.r, x: e.x, tr: e.tr } : { r: e.r, x: e.x });
  const rep = { at: Date.now(), key: L.lesson.key, title: L.lesson.t, trial: L.trial, level: L.level || (L.trial ? '' : L.lesson.level), strengths: L.strengths, focus: L.focus, teacher: L.t.id, min: Math.max(1, Math.round(L.elapsed / 60000)), len: L.len, summary: L.summary, homework: L.homework, next: L.next, notes: L.notes, facts: L.facts, added: L.added.map(x => ({ t: x.t, g: x.g, why: x.why })), mistakes: L.mistakes, words: L.words, parked: L.parked, pics: L.log.filter(e => e.img).slice(-3).map(e => ({ img: e.img, q: e.q || '' })), log, how, right: L.right, total: taskStats(L).done };
  const real = L.live && L.elapsed > 15000;
  if (real) { S.history.unshift(rep); S.history = S.history.slice(0, 20); }
  if (!L.trial && full) S.done[L.lesson.key] = true;
  // after the trial the course starts at the level found; a full trial without a level starts at A1
  if (L.trial && L.level) { S.level = L.level; S.trial = true; } else if (L.trial && full) S.trial = true;
  S.parked = [...new Set([...L.parked, ...(full ? S.parked.filter(p => !L.review.includes(p)) : S.parked)])].slice(0, 8);
  S.pick = null;
  save();
  S.L = null;
  document.body.classList.remove('in-call');
  if (real) { S.report = rep; openReport(rep, true); } else renderHome();
  window.scrollTo(0, 0);
}
const sheet = (role, title, body, buttons) => `<div class="sheet" role="${role}" aria-modal="true" aria-labelledby="shh"><h3 id="shh">${title}</h3><p>${body}</p>${buttons}</div>`;
function openVeil(html) { const v = $('#veil'); if (!v) return; v.innerHTML = html; tidy(v); v.hidden = false; }
function fatal(msg, title = 'Урок остановился', extra = '') {
  const L = S.L;
  if (!L || L.ended || !$('#veil')) return;
  L.failed = true;
  stopClock(L);
  L.ptt = 0;
  Live.close();
  if (L.turn && !L.turn.done) stopTurn(L, L.turn);
  Snd.duck(false);
  if (L.ear) L.ear.reset();
  openVeil(sheet('alertdialog', title, esc(msg), `<button class="btn wide" data-act="retry">Попробовать снова</button>${extra}<button class="btn glass wide" data-act="quit">Выйти</button>`));
  paintStatus();
}
// iPhone stops the sound when a call comes in or the app is hidden: the lesson waits on a pause
function pauseLesson(why = '') {
  const L = S.L;
  if (!L || L.ended || L.failed) return;
  if (!L.paused) {
    L.paused = true;
    L.ptt = 0;
    stopClock(L);
    Live.close();
    if (L.turn && !L.turn.done) stopTurn(L, L.turn);
    Snd.duck(false);
    if (L.ear) L.ear.reset();
    if (L.utt) { L.utt.over = true; L.utt.done = true; }
    L.waitSince = 0;
    L.fresh = true;
    closeType();
    paintMic();
    paintStatus();
    paintCaps();
  }
  showPause(why);
}
function showPause(why = '') {
  const L = S.L;
  if (!L) return;
  const left = L.len * 60000 - L.elapsed, text = { audio: 'Телефон приостановил звук.<br>', mic: 'Микрофон отключился.<br>', away: 'Ты давно молчишь, поэтому урок на паузе и время не идёт.<br>' }[why] || '';
  openVeil(sheet('dialog', why === 'audio' ? 'Звук на паузе' : 'Пауза', `${text}${esc(L.lesson.t)}${L.live ? `<br>Осталось ${mmss(left)}` : ''}`, '<button class="btn wide" data-act="resume">Продолжить урок</button><button class="btn glass wide" data-act="end">Завершить урок</button>'));
}
function reopen(L) {
  Live.closing = false;
  Live.tries = 0;
  const live = Snd.stream && Snd.stream.getAudioTracks().some(t => t.readyState === 'live');
  if (live || L.text) return Live.connect();
  try { Snd.node && Snd.node.disconnect(); } catch {}
  Snd.startMic(f => { if (S.L === L && L.ear && !L.paused && !L.failed) L.ear.push(f); }).then(async () => {
    if (!L.ear) { let net = null; try { const b = await loadVad(); net = b ? new Hear.Vad(b.slice(0)) : null; } catch {} L.ear = makeEar(L, net); }
    if (S.L === L && !L.ended && !L.paused) Live.connect();
  }).catch(err => noMic(err));
}
function resumeLesson() {
  const L = S.L;
  if (!L || L.ended) return;
  $('#veil').hidden = true;
  if (Snd.ctx && Snd.ctx.state !== 'running') Snd.ctx.resume().catch(() => {});
  wake(true);
  if (!L.paused) return;
  L.paused = false;
  seen(L);
  if (Live.everReady) Live.after = L.ending ? MSG.end : MSG.back;
  if (L.text) openType('', 'say', { quiet: true });
  reopen(L);
  if (L.live) startClock();
  paintStatus();
}
function retryLesson(L) {
  $('#veil').hidden = true;
  Object.assign(L, { failed: false, paused: false, kicks: 0, kickAt: 0, waitSince: 0, fresh: true });
  seen(L);
  if (Live.everReady && !Live.after) Live.after = MSG.back;
  if (L.live) startClock();
  reopen(L);
}
function askEnd() {
  const L = S.L;
  if (!L.live || !Live.everReady) return endLesson('quit');
  openVeil(sheet('alertdialog', 'Завершить урок?', L.elapsed < 60000 ? 'Урок только начался, поэтому итогов не будет.' : 'Преподаватель коротко подведёт итоги и попрощается.', `<button class="btn red wide" data-act="end-yes">Завершить</button><button class="btn glass wide" data-act="end-no">${L.paused ? 'Назад' : 'Продолжить урок'}</button>`));
}
let lock = null;
async function wake(on) {
  try {
    if (on && 'wakeLock' in navigator) lock = await navigator.wakeLock.request('screen');
    else if (!on && lock) { await lock.release(); lock = null; }
  } catch {}
}
