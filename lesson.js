'use strict';
// The lesson: what the teacher knows, what it can do with the screen, whose turn it is and when the next step comes.
// Three rules hold everything together:
//   - the teacher hears from the app what is on the screen, with every tool answer and before every phrase of the student;
//   - the screen changes when the words about it are heard, not when Google sends them;
//   - the student is right about what they have said: an answer that was heard wrong is taken back.

// ---------- cards ----------
const SLOT = { task: 'task', q: 'task', fix: 'fix', scene: 'scene', theory: 'theory', rule: 'rule', table: 'table', words: 'words' }, SLOT_ORDER = ['task', 'scene', 'theory', 'rule', 'table', 'words', 'fix', 'info'];
let cardSeq = 0;
const isTask = it => !!it && (it.k === 'task' || it.k === 'q');
const answered = it => it.state === 'ok' || it.state === 'bad';
// a task that was answered wrong and left behind counts too: the score at the end is honest
const tried = it => answered(it) || it.tries > 0 || !!it.again;
// open: only the teacher can say whether the answer is good
function taskCard(t, n, of) {
  const all = t.k === 'pick' ? manyOf(t.a) : null;
  return { k: 'task', kind: t.k, n, of, prompt: t.p, options: (t.o || []).slice(), answers: all, answer: all ? all.join(', ') : t.a || '', hint: t.h || '', ru: t.ru || '', kick: t.kick || '', open: FREE.includes(t.k) || !t.a, review: !!t.review, state: null, tries: 0, picked: null, sel: [], bad: [], sent: '' };
}
const goalCard = L => L.trial ? { k: 'goal', goal: L.pack.goal, title: 'Мини-урок' } : { k: 'goal', goal: L.pack.goal, title: L.lesson.t, n: L.lesson.n };
const roleCard = (pk, L) => ({ k: 'role', scene: pk.role.scene, start: roleStart(pk.role, L), phrases: pk.role.phrases.slice() });
const sceneCard = sc => ({ k: 'scene', title: sc.title, lines: sc.lines.slice(), hook: sc.hook || '' });
const ruleCard = r => ({ k: 'rule', title: r.title, lines: r.lines.slice(), example: r.example, hook: r.hook || '' });
// A part of the theory. The same part is the same card: a pinned one lights up when the teacher comes back to it
function theoryCard(L, n) {
  const p = L.th.parts[n - 1];
  return L.thCards[n] || (L.thCards[n] = { k: 'theory', part: n, of: L.th.parts.length, title: p.t, f: p.f, ru: p.ru, x: p.x });
}
const ruleName = L => L.lesson.rule || L.lesson.t;
function showPart(L, n) {
  const was = L.thAt;
  L.thAt = Math.max(was, n);
  undoable(L, () => { L.thAt = was; });
  show(L, theoryCard(L, n));
  // the thoughts gather in one note
  if (n > was) pinNote(L, ruleCard(theoryRule(L.th, ruleName(L), n)));
}
const tableCard = t => ({ k: 'table', title: t.title, cols: t.cols.slice(), rows: t.rows.map(r => r.slice()) });
const wordsCard = w => ({ k: 'words', words: w.slice() });

// What the student sees changes at the second of the teacher's turn when the words about it are heard. off: that second,
// or nothing for "after what has been said so far".
function later(L, run, off) {
  const t = L.turn;
  if (!t || t.done || t.state === 'cut' || L.fresh || (off == null && !t.len && !t.held)) return run();
  L.fx.push({ t, off: off == null ? t.len : off, run, ahead: off != null && off > t.len });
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
  // the parts of the theory stand one after the other
  const at = x => x.part ? SLOT_ORDER.indexOf('theory') + x.part / 20 : SLOT_ORDER.indexOf(x.slot);
  return out.sort((a, b) => at(a) - at(b));
}
function show(L, it, off) {
  it.slot = it.own ? 'info' : it.part ? 'theory' + it.part : SLOT[it.k] || 'info';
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
    case 'task': return `${it.n ? `task ${it.n}${kindEn[it.kind] ? ` (${kindEn[it.kind]})` : ''}` : 'your own task'} «${dots(it.prompt)}»${optList(it)}${st}`;
    case 'q': return `test question ${it.n} «${dots(it.prompt)}»${optList(it)}${st}`;
    case 'rule': return it.own ? `an information card «${it.title}»` : `the rule «${it.title}»`;
    case 'theory': return `part ${it.part} of ${it.of} of the theory «${bare(it.title)}»`;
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
// What stands on a card, for the teacher alone. A line knows only the cards it has shown itself or found on the screen
function cardHolds(L, it) {
  switch (it && it.k) {
    case 'task': return it.answer && !it.open ? `The right answer, for you alone: «${it.answer}».${it.hint ? ` The hint: ${it.hint}.` : ''}` : '';
    case 'scene': return `The scene, the point between ** and **: ${it.lines.join(' / ')}${it.lines.some(x => /^\(/.test(x)) ? '. What stands in brackets is only to be seen, do not read it out.' : ''}`;
    case 'theory': return partHolds(L.th, it.part);
    case 'rule': return it.own ? '' : `On the card: ${it.lines.join(' / ')}${it.example ? ` Example: ${it.example}` : ''}${it.hook ? ` Memory trick: ${it.hook}` : ''}`;
    case 'table': return `The table: ${it.cols.join(' | ')} / ${it.rows.map(r => r.join(' | ')).join(' / ')}`;
    case 'words': return `The words: ${it.words.map(w => `${w.en} (${w.ru})`).join(', ')}.`;
    case 'role': return `Your first line: "${it.start}" Phrases the student can use: ${it.phrases.join('; ')}.`;
  }
  return '';
}
// which cards of the material the teacher can still bring in
function cardsLeft(L) {
  const pk = L.pack;
  if (!pk) return L.th ? 'The theory comes with show_theory; for anything else make cards of your own.' : '';
  const all = [pk.scene && 'scene', L.th && !L.thAt ? '' : 'rule', pk.table && 'table', pk.words.length && 'words', pk.role && 'role', pk.goal && 'goal'].filter(Boolean);
  return `Cards for show_card: ${all.join(', ')}.${L.th && L.thAt < L.th.parts.length ? ' The theory comes with show_theory.' : ''} There are no others.`;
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
// The teacher sees only the words of a card: a mistake to find looks to them like any other sentence
const quiet = it => /_{2,}/.test(it.prompt) ? ' to its very end, silent for half a second at the dots' : '';
const READ = {
  draw: () => 'Tell the student in one short sentence to draw it on the screen and to press the arrow when it is ready; read the sentence twice, slowly. Then wait in silence: the drawing comes to you as a picture.',
  write: () => 'Say in one or two short sentences what to write; they type it on the screen. Then wait in silence until the text comes.',
  choose: it => `Read the sentence aloud${quiet(it)}; then name the options and ask which one fits.`,
  fill: it => `Read the sentence aloud${quiet(it)}, and ask which word is missing.`,
  translate: () => 'It is a translation: say the Russian sentence and ask for it in English.',
  fix: () => 'There is a mistake in this sentence: read it out as it stands, say that something in it is wrong, and let the student say the whole sentence right.',
  turn: it => `The student changes the sentence${it.kick ? ` (${it.kick})` : ''}: say what to do, then read the sentence.`,
  answer: () => 'It is a question to the student: ask it and wait for a whole sentence.'
};
const readIt = it => it.k === 'task' && READ[it.kind] && (it.n || /draw|write/.test(it.kind)) ? `${READ[it.kind](it)}${/draw|write/.test(it.kind) ? '' : ' Then stop and wait for the answer.'}`
  : `Read it aloud${quiet(it)}${it.options.length ? `; then name the options${it.kind === 'pick' ? ' and say that more than one is right' : ''}` : ''}. Then stop and wait for the answer.`;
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
  const pace = paceOf(L, it);
  if (it.state === 'ok') return `Marked right.${pace} ${it.k === 'task' && !it.open && !pace ? goOnTask(L) : nextTask(L)}`;
  if (it.state === 'try' && it.answers) return `Marked as a first try. ${it.bad.length ? 'The screen shows which of the chosen ones do not fit. ' : `Right so far, but ${it.answers.length - it.sel.length} more fit. `}Give a hint in your own words, do not name the answer, and wait: the student corrects it.`;
  if (it.state === 'try') return `Marked as a first try; the screen shows the hint${it.hint ? ` «${it.hint}»` : ''}. Give a hint in your own words, let the student try once more, and wait.`;
  if (it.open) return `Marked.${it.state === 'bad' && it.kind !== 'draw' ? ' Say how it would sound right and let the student say it once.' : ''}${pace} ${nextTask(L)}`;
  return `Marked wrong; the screen shows the right answer «${it.answer}». Say it, explain why in one short sentence and ask the student to say it once.${pace} ${nextTask(L)}`;
}
// The tasks follow the student: after four right answers at once the simplest ones are left out, after two wrong ones in a
// row the hardest. ease: 1 more is asked, -1 less
const TASK_LV = { choose: 0, pick: 0, fill: 1, answer: 1, draw: 1, turn: 2, translate: 2, fix: 2, write: 2 };
function setEase(L, v) { const was = L.ease; L.ease = Math.max(-1, Math.min(1, v)); L.run = 0; undoable(L, () => { L.ease = was; }); }
function paceOf(L, it) {
  if (it.k !== 'task' || L.trial || it.paced || !answered(it)) return '';
  const run = L.run;
  undoable(L, () => { it.paced = false; L.run = run; });
  it.paced = true;
  if (it.state === 'ok' && !it.tries) L.run = Math.max(0, L.run) + 1; else if (it.state === 'bad') L.run = Math.min(0, L.run) - 1; else L.run = 0;
  if (L.run >= 4 && L.ease < 1) { setEase(L, L.ease + 1); return ' Four right at once: this is easy for the student. Ask for more from now on: whole sentences of their own, and why it is so. The simplest tasks are left out.'; }
  if (L.run <= -2 && L.ease > -1) { setEase(L, L.ease - 1); return ' Two wrong in a row: it is too hard now. Leave the tasks for a minute: explain the point once more in Russian, another way, on the simplest example, and build one sentence together. The hardest tasks are left out.'; }
  return '';
}
// a task of the theory waits for its part
const told = (L, t) => !t.th || t.th <= L.thAt;
const fits = (L, t) => told(L, t) && (t.review || !L.ease || (L.ease > 0 ? (TASK_LV[t.k] ?? 1) > 0 : (TASK_LV[t.k] ?? 1) < 2));
// What comes next. n: a task of the material; say: the way there in words
const SHOWN = n => `When you go on, call show_task with number ${n}: the student does not see it before that.`;
// while the rule is being taught, the tasks go with its parts
function nextPart(L) {
  const T = L.th, k = L.tasks.findIndex((t, i) => t.th && !L.taskCards[i + 1] && fits(L, t)), n = L.thAt + 1, words = L.pack && L.pack.words.length && !L.boards.some(x => x.k === 'words');
  if (k >= 0) return { n: k + 1, say: SHOWN(k + 1) };
  return { say: n <= T.parts.length ? `When you go on, call show_theory: part ${n} of ${T.parts.length} comes.` : `All parts of the theory are done.${words ? ' Bring in the new words (show_card words).' : ''} Then three sentences of the student's own with today's ${L.lesson.rule ? 'rule' : 'topic'}.` };
}
function nextUp(L) {
  if (L.th && L.stage === 'new') return nextPart(L);
  // the warm-up is a talk without tasks; before the new topic only the old mistakes are worked on
  if (!L.trial && L.stage === 'warmup') return { say: '' };
  const early = !L.trial && L.stage === 'review';
  const weak = c => !!c && !c.again && (c.state === 'bad' || (c.state === 'try' && c !== L.on)), first = f => L.tasks.findIndex((t, k) => f(t, L.taskCards[k + 1]));
  if (!L.tasks.length) return { say: '' };
  let j = first((t, c) => !c && fits(L, t) && (!early || t.review)), note = '';
  if (j < 0) { j = first((t, c) => weak(c)); note = ' It was answered wrong before.'; }
  if (j < 0 && !early) { j = first((t, c) => !c && L.ease > 0 && told(L, t)); note = ''; }
  if (j < 0 && early) return { say: `The old mistakes are done: go on with ${reviewRest(L)}.` };
  return j >= 0 ? { n: j + 1, say: SHOWN(j + 1) + note } : { say: 'All tasks of the material are done: go on with tasks of your own (show_task with a prompt) or with the student\'s own sentences.' };
}
const nextTask = L => nextUp(L).say;
// After a clear right answer the next task comes by itself: no silence between two tasks, and one message to Google less.
// Every third time the teacher asks for the reason first: that shows whether the rule is understood
function goOnTask(L) {
  const up = nextUp(L), t = L.turn;
  if (!up.n) return up.say;
  if (++L.row % 3 === 0) { L.whyAt = Date.now(); return `No new task yet: ask in one short question why it is so, or for the same about the student, and wait for the answer. After it: ${lowFirst(up.say)}`; }
  const it = showTask(L, up.n, t && !t.done && !L.fresh ? t.len + 5 : undefined);
  return `Two or three words of praise, then at once task ${up.n}, it is on the screen: ${lowFirst(readIt(it))} ${cardHolds(L, it)}`;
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
// Words are compared one by one. An expression for every task did the same, but a browser needs longer to make a dozen of them than a
// frame lasts, and it was just then that the teacher began to speak
const cues = new Map();
// the first words of a sentence, as they sound, in parts: between two of them there is a gap
function cueOf(p) {
  const m = /«([^»]+)»/.exec(p);
  let left = 7;
  const parts = (m ? m[1] : p).replace(/\*\*/g, '').split(/_{2,}/).map(x => { const w = norm(x).split(' ').filter(Boolean).slice(0, Math.max(0, left)); left -= w.length; return w; });
  const all = parts.flat();
  return all.length < 3 || all.join('').length < 9 ? null : parts.filter(w => w.length);
}
// the words of a text: [word, where it stands, 1 when it is the end of the one before: don't]
let cueText = '', cueWords = [];
function cueAt(s, p) {
  if (!cues.has(p)) cues.set(p, cueOf(p));
  const parts = cues.get(p);
  if (!parts) return -1;
  if (s !== cueText) { cueText = s; cueWords = [...s.matchAll(/[\p{L}\p{N}]+/gu)].map(m => [m[0].toLowerCase(), m.index, /['’]/.test(s[m.index - 1] || '') ? 1 : 0]); }
  // a gap may hold up to four words
  const W = cueWords, on = (k, i) => {
    const q = parts[k];
    if (!q.every((w, j) => W[i + j] && W[i + j][0] === w)) return false;
    if (k === parts.length - 1) return true;
    for (let g = i + q.length, n = 0; n <= 4 && W[g]; g++) { if (on(k + 1, g)) return true; if (!W[g][2]) n++; }
    return false;
  };
  const i = W.findIndex((_, i) => on(0, i));
  return i < 0 ? -1 : W[i][1];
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
  // a task that is already on its way comes exactly when it is read
  const f = isTask(L.on) ? L.fx.find(x => x.t === t && x.ahead) : null, c = f ? cueAt(win, L.on.prompt) : -1;
  if (c >= 0) { const was = f.off; for (const x of L.fx) if (x.t === t && x.off === was) { x.off = at(c); x.ahead = false; } }
  if (f || L.trial && (L.stage === 'hello' || L.stage === 'test')) return;
  for (let n = 1; n <= L.tasks.length; n++) {
    const it = L.taskCards[n];
    if (L.on === it && it || it && it.state === 'ok' || !told(L, L.tasks[n - 1])) continue;
    const i = cueAt(win, L.tasks[n - 1].p);
    if (i >= 0) { showTask(L, n, at(i)); return; }
  }
  const pk = L.pack;
  if (pk) {
    const m = REF_EN.exec(win) || REF_RU.exec(win);
    let card = m ? REF_CARD(m[1]) : '', i = m ? m.index : -1;
    if (!card && pk.scene) for (const x of pk.scene.lines.slice(0, 2)) { const k = cueAt(win, x.replace(/^[^:]{1,24}:\s*/, '')); if (k >= 0) { card = 'scene'; i = k; break; } }
    // while a part of the theory is on the screen, «look at the rule» is about that part
    if (card === 'rule' && L.th && L.stage === 'new') card = '';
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
    case 'rule': return noted(L, ruleCard(L.th ? { ...theoryRule(L.th, ruleName(L)), example: pk.rule.example, hook: pk.rule.hook } : pk.rule));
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
// The student reads Russian: English lines the teacher has given for the screen are translated. done gets as many lines as there were
function russian(list, done, all) {
  if (!list.length || !(all || list.some(x => !/[а-яё]/i.test(x)))) return;
  trText(list.join('\n')).then(x => { const r = String(x || '').split(/\n+/).map(s => s.trim()).filter(Boolean); if (r.length === list.length) done(r); }).catch(() => {});
}
// a word the teacher has given without its meaning gets it from the lesson, the dictionary or the translator
function meanings(L, it) {
  const known = [...(L.pack ? L.pack.words : []), ...S.dict];
  for (const w of it.words) if (!w.ru) w.ru = (known.find(x => x.ru && norm(x.en) === norm(w.en)) || { ru: '' }).ru;
  const left = it.words.filter(w => !w.ru);
  russian(left.map(w => w.en), r => { left.forEach((w, i) => { w.ru = r[i].replace(/[.;]$/, ''); }); if (S.L === L) { pinNote(L, it); paintBoard(); } }, true);
}
const addWords = (L, list) => { for (const x of list) if (!L.words.some(y => y.en.toLowerCase() === x.en.toLowerCase())) L.words.push(x); };

// what the app tells the teacher
const MSG = {
  confused: '[The student pressed "I don\'t understand". Explain your last point another way: simpler, in Russian, with a new example. Then check with one very short question.]',
  again: n => `[The student opened «${n.title}» in their notes and asks to go over it once more. It is on their screen now, so do not call show_card. Explain the main point in Russian in two or three short sentences, another way than before, give one new example, then ask one very short question about it. After that go on from where you were.]`,
  confusedAgain: '[The student still does not understand. Stay on this point: go through it step by step in Russian on the simplest example, then give a very easy task, then a normal one. Go on only when they get it right on their own.]',
  end: '[The student wants to finish the lesson. Call finish_lesson, then sum up in one or two sentences and say goodbye.]',
  twoLeft: '[Two minutes are left. Sum up briefly, give the homework, call finish_lesson, then say goodbye.]',
  timeUp: '[The time is up. Call finish_lesson, then say goodbye in one or two sentences.]',
  resumed: '[The connection was lost for a moment and is back. Go on from the word where you stopped, without a remark about it.]',
  back: '[The student is back after a pause. Say in one short sentence where you stopped, and go on.]',
  noise: x => `[A noise cut you off; the student said nothing. Go on from where you stopped${x ? `: «…${x}»` : ''}. Do not start over.]`,
  trialTest: it => `[It is time for the test. The app has started it. Finish getting to know the student with one short sentence. ${askLine(it)}]`,
  trialLevel: L => `[The time for the test is over. ${testDone(L)}]`,
  trialDemo: '[It is time for the mini-lesson: call show_card with scene, then go on by the plan.]',
  trialAsk: '[About two minutes are left: the step "questions". Finish the current point in one sentence, then ask in Russian whether the student has questions about you or the lessons, and wait. If there are none, tell them in two or three sentences how their lessons will go. Do not say goodbye yet: the app will tell you.]',
  trialBye: '[One minute is left. If the student has just asked something, answer in one sentence. Then sum up: the level, one thing they did well, what the course starts with. Call finish_lesson and say goodbye.]',
  step: 'It is time for the next step of the lesson: answer the student in one sentence, then call next_step.',
  drift: 'There has been no task and no card for three minutes: come back to the material now.',
  moreRu: 'You speak too much English for this student. From this answer on your own sentences are Russian, and English is only in the examples and in the words they know. Do it without a word about it.',
  moreEn: 'You speak too much Russian for this student. From this answer on speak English, Russian only where something stays unclear. Do it without a word about it.',
  goOn: '[You stopped in the middle. Go on from the same place; if you were waiting for an answer, ask in other, shorter words.]',
  reply: x => `[The student said: «${x}», and there was no answer. Answer now.]`,
  unheard: '[The student has just said something, but it could not be made out. Ask them kindly and briefly to say it again.]',
  silent: s => `[The student has been silent for ${s} seconds. Help gently: ask in simpler words or in Russian, or give the beginning of the answer. Do not repeat your last sentence word for word.]`,
  translate: x => `[The student asks for a Russian translation of your line: «${x}». Translate it briefly and go on.]`
};

// ---------- the lines to Google ----------
// The lesson goes over short lines (Live in voice.js). Each one knows its own step and gets the lesson so far in writing.
// A fresh one takes over when the step, the material or the language has changed, or when the talk on the line has become long.
const LINE_SEC = 80, LAST = 12; // seconds of sound on one line; how many of the last phrases the next one gets word for word
const stepAfter = L => { const ids = stageList(L).map(x => x[0]); return ids[ids.indexOf(L.stage) + 1] || ''; };
function lineTag(L) {
  L.near = nextOpen(L);
  // the warm-up is only a talk: material that comes during it is told with the next step
  return [L.stage, L.near, L.lesson.key, !!L.lesson.talk, L.stage === 'warmup' || !!L.pack, L.level, S.level, S.mix, wayOf('pace'), wayOf('fix'), wayOf('firm'), L.text].join('|');
}
// the same for our own server, which writes the setup there. old, th: what the numbers of the tasks begin with
const lineState = L => ({ stage: L.stage, near: L.near, level: L.level, mix: S.mix, set: { pace: wayOf('pace'), fix: wayOf('fix'), firm: wayOf('firm') }, text: L.text, part: L.thAt, th: !!L.th, old: L.tasks.filter(t => t.review).length, he: saysHe(ownWords(L)), key: L.lesson.key, talk: !!L.lesson.talk, ...(L.lesson.ask ? { ask: L.lesson.ask } : {}), ...(L.packOut ? { pack: L.pack } : {}) });
function buildSetup(compat, again) {
  const L = S.L, gen = { responseModalities: ['AUDIO'] };
  if (compat < 3) gen.speechConfig = { voiceConfig: { prebuiltVoiceConfig: { voiceName: L.t.voice } } };
  // Google writes down exactly what was said, mistakes included, and knows it is English or Russian
  const names = ['Tom', 'Anna', 'Mia', 'Grandpa Joe', 'Max', L.t.name, S.name].filter(Boolean);
  return {
    model: 'models/' + (S.model || DEFAULT_MODEL),
    generationConfig: gen,
    systemInstruction: { parts: [{ text: systemText(L, again) }] },
    tools: toolsFor(L, compat),
    inputAudioTranscription: compat < 2 ? { languageCodes: ['en-US', 'ru-RU'], customVocabulary: [...new Set(names)], mode: 'VERBATIM' } : {},
    outputAudioTranscription: {},
    // the page itself hears where a phrase begins and ends: see ear.js
    realtimeInputConfig: { automaticActivityDetection: { disabled: true } }
  };
}
function kickoff(L) {
  L.told = screenText(L);
  const how = L.text ? ' The student answers in writing today.' : '';
  if (L.trial) return `[The lesson begins now.${how} Greet the student and introduce yourself. ${L.told}]`;
  return `[The lesson begins now.${how} ${S.history.some(h => h.min >= 3) ? 'Greet the student like someone you know: you remember them and your lessons.' : 'This is your first lesson together: greet the student and start getting to know them.'} ${L.told}]`;
}
// what the teacher does when the student has spoken
function onward(L) {
  const it = L.on;
  if (isTask(it) && !answered(it)) return `The student is about to answer the ${it.k === 'q' ? `question of the test on the screen${it.talk ? ', a talk: let them speak' : ''}` : 'task on the screen'}: then call check first.`;
  if (L.trial && L.stage !== 'demo') return `Go on: ${TRIAL_GOON[L.stage] || TRIAL_GOON.demo}.`;
  return ['review', 'new', 'practice', 'demo'].includes(L.stage) ? nextTask(L) : '';
}
// the lesson so far, for a line that comes into the middle of it
function soFar(L) {
  const ids = stageList(L).map(x => x[0]), behind = ids.slice(0, ids.indexOf(L.stage)), T = L.th, test = L.stage === 'test' || L.stage === 'hello', done = st => L.taskLog.filter(x => x.k === 'task' && x.state === st).length;
  return `[${[`This lesson has been going on for ${Math.round(L.elapsed / 60000)} of its ${L.len} minutes, and you are in the middle of it: no greeting, no introduction, nothing twice.`,
    behind.length ? `Behind you: ${behind.join(', ')}.` : '',
    L.trial && L.level ? `The level is found: ${L.level}.` : '',
    L.sum ? `The talk so far: ${L.sum}` : '',
    T && L.thAt ? `Of the theory ${L.thAt} of ${T.parts.length} parts have been shown.` : '',
    !test && done('ok') + done('bad') ? `Tasks today: ${done('ok')} right, ${done('bad')} wrong.` : '',
    L.mistakes.length ? `Mistakes today: ${L.mistakes.slice(-5).map(m => `${m.said} → ${m.correct}`).join('; ')}.` : '',
    screenText(L), L.on && L.on.k !== 'q' ? cardHolds(L, L.on) : '', onward(L),
    'The last phrases of the talk follow word for word; go on from there.'].filter(Boolean).join(' ')}]`;
}
// the talk as Google wants it: who said what. What the summary holds already does not come again
function seedOf(L) {
  const all = L.log.filter(e => e.x), t = L.turn, open = all.filter(e => !e.sum), turns = [{ role: 'user', parts: [{ text: soFar(L) }] }];
  for (const e of all.slice(-Math.min(30, Math.max(LAST, open.length)))) turns.push({ role: e.r === 't' ? 'model' : 'user', parts: [{ text: dots(e.x).slice(0, 700) }] });
  if (t && !t.done && !t.log && t.text) turns.push({ role: 'model', parts: [{ text: dots(t.text).slice(0, 700) }] });
  return turns;
}
// The next line is opened while the teacher still speaks. quiet: nobody speaks now, it can take over
function freshen(L, quiet) {
  if (!Live.ready || L.ended || L.paused || L.failed || L.finishing || L.ending) return;
  const tag = lineTag(L), s = Live.spare;
  // the lesson has moved on while it waited, or Google does not answer
  if (s && (s.tag && s.tag !== tag || !s.ok && Date.now() - s.at > 12000)) Live.drop();
  if (Live.tag === tag && Live.sec < LINE_SEC && !Live.rotate) return;
  digest(L);
  Live.prepare();
  if (!quiet || !Live.spare || !Live.spare.ok || L.soft.length || !calm(L) || L.utt && !L.utt.over || L.ear && L.ear.state !== 'idle') return;
  if (Live.swap(seedOf(L))) L.told = screenText(L);
}
// What has left the last phrases stays as a few sentences: a small text model writes them, and the new facts about the student
async function digest(L) {
  const old = L.log.filter(e => e.x && !e.sum && (e.r === 's' || e.done)).slice(0, -LAST);
  if (L.summing || old.length < 8 || Date.now() - (L.sumAt || 0) < 20000) return;
  L.summing = true;
  L.sumAt = Date.now();
  try {
    const j = JSON.parse(await askText('sum', { was: L.sum, name: S.name, lines: old.map(e => `${e.r === 't' ? 'Teacher' : 'Student'}: ${dots(e.x).slice(0, 400)}`).join('\n') }));
    const x = String(j.sum || '').replace(/\s+/g, ' ').trim().slice(0, 1300);
    if (x) { L.sum = x; for (const e of old) e.sum = true; }
    if (!S.name && j.name) S.name = String(j.name).replace(/\s+/g, ' ').trim().slice(0, 40);
    for (const y of Array.isArray(j.facts) ? j.facts.slice(0, 3) : []) keepFact(L, String(y || '').replace(/\s+/g, ' ').trim().slice(0, 160));
    save();
  } catch {} finally { L.summing = false; }
}
function keepFact(L, f) {
  const k = norm(f);
  if (k.length < 4 || S.mem.facts.some(x => norm(x.x) === k)) return;
  S.mem.facts.push({ x: f, at: Date.now() });
  S.mem.facts = S.mem.facts.slice(-40);
  L.facts.push(f);
}
// the teacher slips into the wrong language now and then: a silent word goes along with the next phrase of the student
function langWatch(L) {
  const lv = levelNow(L), now = Date.now();
  if (lv === 'P' || L.stage === 'test' || now - (L.langAt || 0) < 60000 || L.on && L.on.k === 'scene') return;
  const x = L.log.filter(e => e.r === 't' && e.x).slice(-3).map(e => e.x).join(' '), en = (x.match(/[a-z]/gi) || []).length, ru = (x.match(/[а-яё]/gi) || []).length;
  if (en + ru < 160) return;
  const off = 100 * en / (en + ru) - englishShare(lv);
  if (off > 30 || off < -45 && L.stage !== 'new') { L.langAt = now; L.notesTo.push(off > 0 ? MSG.moreRu : MSG.moreEn); }
}
// what is to be told with the next message or phrase
const notesNow = L => L.notesTo.splice(0).map(x => typeof x === 'function' ? x() : x).filter(Boolean);

// ---------- messages from Google ----------
function onMessage(txt) {
  let m;
  try { m = JSON.parse(txt); } catch { return; }
  const L = S.L;
  if (!L || L.ended || L.paused) return;
  if (m.setupComplete) connected(L);
  if (m.goAway) Live.rotate = true;
  if (m.serverContent) onServerContent(L, m.serverContent);
  if (m.toolCall) onToolCall(L, m.toolCall);
}
function connected(L) {
  const first = !Live.everReady, after = Live.after, u = L.utt;
  Object.assign(Live, { ready: true, everReady: true, tries: 0, after: '', sec: 0, rotate: false });
  L.dropping = 0;
  const pending = u && !u.done && (!u.sent || !u.over || !u.raw) && u.frames.length > 3;
  if (first) { if (u) u.done = true; say(L, kickoff(L)); }
  else {
    // a new line knows nothing: it reads where the lesson is and what was just said
    Live.tell(seedOf(L));
    L.told = screenText(L);
    if (pending) {
      // the student spoke while the line was down: the teacher hears it now
      u.sent = true;
      Live.begin(notesNow(L).map(x => `[${x}]`).join(' '));
      for (const f of u.frames) Live.audio(f);
      if (u.over) { Live.end(); L.waitSince = Date.now(); }
    } else if (after) say(L, after);
    else if (L.waitSince) say(L, u && !u.done && u.full ? MSG.reply(u.full.slice(0, 300)) : MSG.goOn);
    else if (L.turn && !L.turn.over) { L.turn.over = true; L.soft.push(MSG.resumed); }
  }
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
    for (const d of auds) Live.sec += d.data.length / 64000;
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
  freshen(L);
}
// the turn the teacher is in; it goes on until the student or the app says something
function turnNow(L) {
  const t = L.turn;
  if (t && !L.fresh && t.state !== 'cut') {
    if (t.over) { t.over = false; t.done = false; t.piece(); }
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
  if (x.length > 760 && !(L.on && L.on.k === 'scene') && !L.finishing) L.longAt = Date.now();
  if (show) { if (!t.log) t.log = addLog('t', show); else t.log.x = show; t.log.turn = t; t.log.el = t.el || null; t.log.done = true; if (t.open) t.log.open = true; if (t.log.wantTr) translateEntry(t.log); else if (wayOf('tr') === 1) ownTr(L, t.log); }
  t.done = true;
  t.undo = [];
  L.lastEnd = Date.now();
  L.lastSaid = x || L.lastSaid;
  if (!cut) langWatch(L);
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
  const s = screenText(L), note = [...notesNow(L), s !== L.told && !text.includes(s) ? s : ''].filter(Boolean).join(' ');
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
  const note = notesNow(L);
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
  // what comes after the answer is a new piece of speech: if it begins with the same words again, they are not heard twice
  if (!gone) { L.toolAt = Date.now(); const t = turnNow(L); if (t.raw.length > t.gen) t.piece(); }
  for (const fc of calls) {
    let result;
    if (gone) result = 'cancelled: the student began to speak';
    else { try { result = String(runTool(L, fc.name, fc.args || {}) || 'ok'); } catch (e) { console.error(e); result = 'error: ' + e.message; } }
    const r = { id: fc.id, name: fc.name, response: { result: gone ? result : `${result} ${screenText(L)}${L.longAt ? ' [Your last turn was too long. Three short sentences at most, then the student speaks.]' : ''}` } };
    if (!gone) L.longAt = 0;
    if (Live.compat > 0) r.scheduling = 'WHEN_IDLE';
    out.push(r);
  }
  if (!gone) { L.told = screenText(L); L.waitSince = L.waitSince || Date.now(); }
  Live.send({ toolResponse: { functionResponses: out } });
}
const TRUE = v => v === true || v === 'true';
// ---------- the lesson changes with the student ----------
// what: see change_plan in tutor.js. The teacher calls it, or the student does it in the menu of the lesson
const HARDER = 'From now on ask for more: whole sentences of the student\'s own, less help, "why" after an answer. The simplest tasks are left out.';
const EASIER = 'From now on take smaller steps: shorter sentences, more help and more Russian, one new thing at a time. The hardest tasks are left out.';
const setPace = n => { S.set = { ...S.set, pace: PACES[Math.max(0, Math.min(2, PACES.indexOf(wayOf('pace')) + n))] }; save(); };
function changePlan(L, what, topic = '') {
  const left = L.len - L.elapsed / 60000, list = stageList(L), i = list.findIndex(x => x[0] === L.stage), mixed = n => { S.mix = Math.max(-2, Math.min(2, (S.mix || 0) + n)); save(); return `Do it from the next sentence on, without a word about it. ${talkLang(S.level === 'A0' ? 'A0' : courseLevel() || L.lesson.level)}`; };
  if (what === 'more_russian') return mixed(-1);
  if (what === 'more_english') return mixed(1);
  if (what === 'slower' || what === 'faster') { setPace(what === 'faster' ? 1 : -1); return `Do it from the next sentence on, without a word about it. ${PACE[wayOf('pace')]}`; }
  if (L.trial) return 'The trial goes by its own plan. Say in one sentence that the next lessons can be changed in any way, and go on.';
  if (L.ending || L.timeUp || L.finishing) return 'The lesson is ending. Say that it will be so next time.';
  switch (what) {
    case 'easier': setEase(L, L.ease - 1); return `${EASIER} ${nextTask(L)}`;
    case 'harder': setEase(L, L.ease + 1); return `${HARDER} ${nextTask(L)}`;
    case 'repeat': L.extra = Math.min(8, L.extra + 4); return `Stay on this point, there is time for it. Explain it in Russian from another side, on the simplest example; then a very easy task, then a normal one. Go on only when the student gets it right on their own.`;
    case 'skip': {
      // «я это знаю» is checked first, once
      const proof = L.lastCheck && L.lastCheck.it.k === 'task' && L.lastCheck.it.state === 'ok' && !L.lastCheck.it.tries;
      if (!proof && !L.proofs.includes(L.stage)) { L.proofs.push(L.stage); return `Check it first: give one task on this point that is harder than the usual ones (show_task). If the answer is right at once, call change_plan with skip again; if not, say kindly that it is worth a few more minutes, and stay on it.`; }
      if (!proof) return 'The student has not shown it yet: stay on this point, briefly.';
      const nx = list[i + 1];
      if (!nx || nx[0] === 'wrapup') return `There is nothing to skip to: go deeper. ${HARDER}`;
      return `Good. ${stepOn(L, nx[0])}`;
    }
    case 'talk':
      if (L.lesson.talk) return 'It is a conversation already. Ask a better question.';
      // a rule is learnt first: the talk about it comes at the end of the same lesson
      if (isBase(L.lesson) && ['warmup', 'review', 'new', 'practice'].includes(L.stage)) return `Today's rule opens the next topics of the programme: until it is firm they stay closed, so the lesson stays a lesson. Say in one friendly sentence that the talk comes at the end of it. Until then make it livelier: explain in fewer words, ask more about the student's own life, and let every answer use today's rule. Go on: ${stepIdeas(L, L.stage)}. ${nextTask(L)}`;
      if (left < 5) return 'Too little time is left for that. Say that the next lesson can be only a talk, and finish this one.';
      L.lesson = { ...L.lesson, talk: true };
      return `From now on this lesson is a conversation. ${stepOn(L, 'speaking')}`;
    case 'topic': {
      if (topic.length < 3) return 'Ask the student what exactly they want to talk about, then call change_plan with topic.';
      // a topic of one's own comes when all of ours are passed. Until then the subject comes into the examples
      if (!ownOpen(L.lesson.level)) { const n = standOf(courseLevel() || L.lesson.level, S).mods.filter(m => !m.ok).length; return `Topics of the student's own open when the whole level is passed; ${n} ${n === 1 ? 'module is' : 'modules are'} left. The lesson stays as it is. Say so in one kind sentence and take «${topic}» into it at once: from now on your examples, questions and the role-play are about that, with today's rule. ${nextTask(L)}`; }
      const ls = ownLesson(L.lesson.level, topic);
      if (left < 12) { S.wish = { own: ls }; L.wished = true; save(); prepPack(ls); return `There is too little time for a new topic today: the app has made «${ls.t}» the next lesson. Tell the student so and finish today's topic.`; }
      if (L.swaps >= 2) return 'The topic has been changed twice today. Say that this one will wait for the next lesson (add_lesson, when: next), and go on.';
      L.swaps++;
      L.lesson = { ...ls, talk: !!L.lesson.talk };
      Object.assign(L, { pack: null, th: null, thAt: 0, thCards: {}, tasks: [], taskCards: {}, ease: 0, run: 0, on: null, desk: [] });
      if (L.stage !== 'speaking' && L.stage !== 'warmup') setStage(L, L.lesson.talk ? 'speaking' : 'new');
      const own = L.lesson;
      prepPack(own).then(pk => { if (pk && S.L === L && !L.ended && L.lesson === own && !L.pack) { setPack(L, pk, true); L.notesTo.push(() => L.lesson === own && L.stage !== 'warmup' ? `The material for «${ls.t}» is ready. ${stepOn(L, L.stage)}` : ''); } });
      return `The lesson is now about «${ls.t}». The app is writing the material for it; that takes about a quarter of a minute. Until then ask the student two short questions about this topic: what they know, what they want to be able to say. Do not mention any card until the app says that the material is ready.`;
    }
    default: return 'error: unknown change.';
  }
}
// the student leads away from the lesson: the more often, the shorter the answer
function keepFocus(L) {
  const n = ++L.astray, on = isTask(L.on) && !answered(L.on), back = on ? `ask the task on the screen again: «${dots(L.on.prompt)}»` : L.trial ? TRIAL_GOON[L.stage] || TRIAL_GOON.demo : `${stepIdeas(L, L.stage)}. ${nextTask(L)}`;
  if (n === 1) return `One short friendly sentence about it, best of all as an English phrase to repeat, and then at once: ${back}`;
  if (n === 2) return `Say kindly and clearly that this can wait until after the lesson. Then: ${back}`;
  if (n === 3) return `Do not answer it. Say in one sentence that this time is for English, and that another topic for practice can be chosen if this one is boring. Then: ${back}`;
  return `Do not answer it and do not discuss it. Ask in Russian whether they want to go on with the lesson or to stop for today, and wait. If they go on: ${back}`;
}
// how a card of the material is brought in
const CARD_HOW = {
  scene: 'Read it aloud like a short radio play, then ask one simple question about it and wait.', role: 'Say in one sentence who you both are, then say your first line and wait.',
  rule: 'Explain it in your own words, two or three short sentences, then ask one short question to check it.', table: 'Point to one or two forms the student needs now, then let them use one.', words: 'Say each word once with its meaning, then let the student use two of them.'
};
const cardHow = it => CARD_HOW[it.k] || '';
function runTool(L, name, a) {
  const str = (v, n = 300) => String(v == null ? '' : v).slice(0, n).trim(), arr = (v, n = 12) => Array.isArray(v) ? v.slice(0, n) : [];
  switch (name) {
    case 'start_test': {
      if (L.level) return `The test is over, the level is ${L.level}.`;
      if (L.on && L.on.k === 'q' && !answered(L.on)) return `The test is already on. ${askLine(L.on)}`;
      // their own guess is where the test begins: the question about it must not run into the first question of the test
      if (!L.tested.length && !L.askedOwn && !Place.scale.includes(a.level) && L.elapsed < 90000 && !L.log.some(e => e.r === 't' && /уровен|давно|сколько|изуча|учил|level|long|stud/i.test(e.x))) { L.askedOwn = true; return 'Not yet: first ask only this, how long they have studied English or what level they think they have, and wait. After their answer call start_test.'; }
      if (!L.tested.length) L.own = Place.scale.includes(a.level) ? a.level : '';
      const q = nextQ(L);
      return q ? `The test has started. ${askLine(askTest(L, q))}` : testDone(L);
    }
    case 'show_task': {
      if (L.trial && !L.pack) return `There are no tasks before the mini-lesson. ${L.stage === 'hello' ? 'Finish getting to know the student, then call start_test.' : 'Go on with the test: call check after each answer.'}`;
      // a question has just been asked: the next task in the same breath would leave it without an answer
      if (L.whyAt > L.saidAt) { L.whyAt = 0; return 'Not yet: ask your question, stop and wait for the answer. Then call show_task.'; }
      demoOn(L);
      const n = Math.round(Number(a.number)) || 0;
      if (n && L.tasks[n - 1]) { const it = showTask(L, n); return `${readIt(it)} ${cardHolds(L, it)}`; }
      const p = str(a.prompt);
      if (!p) return n ? `error: there is no task ${n}; today's tasks are 1 to ${L.tasks.length}. For a task of your own give a prompt.` : 'error: give the number of a task or a prompt.';
      const o = arr(a.options, 6).map(x => str(x, 80)).filter(Boolean), k = L.tasks.findIndex(t => sameAnswer(p, t.p));
      if (k >= 0) { const it = showTask(L, k + 1); return `${readIt(it)} ${cardHolds(L, it)}`; }
      if (isTask(L.on) && !answered(L.on) && sameAnswer(p, L.on.prompt)) return 'It is already on the screen. Wait for the answer.';
      if (a.by === 'draw' && L.taskLog.filter(x => x.kind === 'draw' && !x.n).length >= 2) return 'refused: there has been enough drawing today. Give a task to say or to write.';
      const it = taskCard({ k: o.length > 2 && manyOf(a.answer).length > 1 ? 'pick' : o.length > 1 ? 'choose' : a.by === 'write' || a.by === 'draw' ? a.by : 'answer', p, o: o.length > 1 ? o : [], a: str(a.answer, 200) }, 0, 0);
      L.taskLog.push(it);
      undoable(L, () => { L.taskLog = L.taskLog.filter(x => x !== it); });
      show(L, it);
      return readIt(it);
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
      // «Annie» was written down where the teacher heard the right option, «any»: the student reads what they have said
      if (!opt && ok && it.options.length > 1 && it.answer && u && u.log && text.split(/\s+/).length <= it.answer.split(/\s+/).length + 1) { it.picked = it.options.indexOf(it.answer); it.said = ''; u.log.x = `${capital(it.answer)}.`; paintCaps(); }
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
      const words = [L.strengths, ...L.focus].filter(Boolean);
      russian(words, r => { if (L.strengths) L.strengths = r.shift(); L.focus = r; Object.assign(card, { strengths: L.strengths, focus: r }); if (S.L === L) paintBoard(); });
      const card = { k: 'level', level: lv, strengths: L.strengths, focus: L.focus, score: list.length ? `${list.filter(x => x.ok).length} из ${list.length}` : '' };
      L.desk = [];
      show(L, card);
      laterSeen(L, () => { L.view = L.view.filter(x => x === card); paintBoard(); });
      return `The level is ${lv === 'A0' ? 'A0, a complete beginner' : lv}: it is on the screen. Tell the student exactly this level in Russian, in one or two kind sentences, with what already works and what you will work on. The language from now on: ${talkLang(lv)}\nThen begin the mini-lesson: show_card scene.`;
    }
    case 'show_theory': {
      const T = L.th;
      if (!T) return 'There is no theory for this topic: explain it with show_rule and show_table.';
      const n = Math.round(Number(a.part)) || 0, back = n > 0 && n <= L.thAt, k = back ? n : L.thAt + 1;
      if (k > T.parts.length) return `All ${T.parts.length} parts have been shown. ${nextTask(L)} To show one again give its number.`;
      if (L.stage !== 'new' && !back && ['warmup', 'review'].includes(L.stage)) return `Not yet: the theory comes in the step "new". Go on now: ${stepIdeas(L, L.stage)}.`;
      showPart(L, k);
      return back ? `Part ${k} is on the screen once more: «${bare(T.parts[k - 1].t)}». Answer the student's question about it in one or two sentences, with a new example, and go on. ${nextTask(L)}` : partText(T, k, partTasks(L, k));
    }
    case 'show_card': {
      // the rule is taught part by part first; as one card it comes afterwards
      if (a.card === 'rule' && L.th && !L.thAt) return runTool(L, 'show_theory', {});
      if (!L.pack) return L.trial ? 'There is no material before the test is done. Do not mention any card.' : 'The material is not ready yet. Do not mention any card.';
      // the warm-up is only a talk: the cards of the new topic come in their step
      if (!L.trial && L.stage === 'warmup' && (a.card !== 'goal' || !L.near)) return `Not yet: this card comes later in the lesson, do not mention it. Now only talk: ${stepIdeas(L, 'warmup')}.`;
      demoOn(L);
      const it = materialCard(L, String(a.card || ''));
      if (!it) return `There is no such card. ${cardsLeft(L)} Do not mention it.`;
      show(L, it);
      return it.k === 'goal' ? `Say it in one sentence of your own, once.${L.stage === 'warmup' ? ' Then call next_step.' : ''}` : `${cardHow(it)} ${cardHolds(L, it)}`;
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
      const it = noted(L, { k: 'words', words: w });
      show(L, it);
      meanings(L, it);
      return `The words are on the screen. ${CARD_HOW.words}`;
    }
    case 'show_scene': {
      const lines = (typeof a.lines === 'string' ? a.lines.split(/\n+/) : arr(a.lines, 7)).map(x => str(x, 220)).filter(Boolean).slice(0, 7);
      if (lines.length < 2) return 'error: the scene needs at least two lines, each "Name: English line", so nothing was shown.';
      if (++L.scenes > 4) return 'refused: there have been enough scenes today. Give a task, or let the student tell a short story themselves.';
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
    case 'next_step': return nextStep(L);
    case 'keep_focus': return keepFocus(L);
    case 'change_plan': return changePlan(L, String(a.what || ''), str(a.topic, 160));
    case 'show_note': {
      const n = noteById(Math.round(Number(a.number)));
      if (!n) return 'There is no note with this number. Do not mention it.';
      show(L, { ...noteItem(n), back: true });
      return 'The note is on the screen.';
    }
    case 'add_lesson': {
      if (L.added.length >= 2) return 'refused: at most two new lessons per lesson.';
      const item = { key: `${L.lesson.level}+${Date.now().toString(36)}`, level: L.lesson.level, t: str(a.title, 80), g: str(a.grammar, 120), v: str(a.vocabulary, 120), own: true, later: a.when === 'later', why: str(a.reason, 200), by: L.t.id };
      if (!item.t || !item.g) return 'error: title and grammar are needed.';
      S.own.push(item);
      L.added.push(item);
      save();
      return `Added to the student's plan${item.later ? ', for later' : ': it is the next lesson'}.`;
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
      if (!L.ending && !L.timeUp && left > (L.trial ? 100000 : L.len * 6000)) {
        const t = L.turn;
        // a goodbye that has already begun is not heard to the end
        if (t && t.len && !t.done) Snd.trim(t, Snd.at(t));
        return `Not yet: ${Math.ceil(left / 60000)} minutes are left, and the student did not hear a goodbye. Do not say goodbye and do not mention the time. Go on now: ${L.trial ? TRIAL_GOON[L.stage] || TRIAL_GOON.demo : stepIdeas(L, L.stage)}.`;
      }
      L.summary = str(a.summary, 700);
      L.homework = str(a.homework, 400);
      L.next = str(a.next_time, 300);
      L.mastery = ['solid', 'partly', 'weak'].includes(a.mastery) ? a.mastery : '';
      { const tp = str(a.unclear, 120); if (tp.length > 3 && !L.trial && !L.parked.includes(tp)) L.parked.push(tp); }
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
  warmup: 'ask about the student\'s day, their plans, their work, or further about what they have just said',
  meet: 'get to know the student: their work or studies, why they learn English, what they enjoy; ask follow-up questions',
  review: 'go over the last lessons: their words, mistakes and homework, and ask the student to make sentences with them',
  new: 'go deeper: more examples from the student\'s own life, how the rule differs from a similar one, three sentences of the student\'s own, short questions that check understanding',
  practice: 'more exercises with show_task, from easy to harder; after an answer ask why',
  speaking: 'ask open questions on today\'s topic, do a short role-play, or ask the student to tell a short story with today\'s grammar',
  mend: 'take one more mistake of the talk (mark_mistake) and let the student say it right in a new sentence',
  wrapup: 'ask two or three quick questions on the main points of today'
};
const TRIAL_GOON = {
  hello: 'finish getting to know the student, then call start_test',
  test: 'go on with the test',
  level: 'tell the student the level, then start the mini-lesson with show_card scene',
  demo: 'one more task on the same point, a little harder (show_task), or ask the student for a sentence of their own',
  questions: 'ask whether the student has more questions about the lessons'
};
const stepIdeas = (L, id) => id === 'new' && L.th && L.thAt < L.th.parts.length ? L.thAt ? `finish part ${L.thAt} of the theory with its tasks, then call show_theory for the next one` : 'call show_theory for the first part of the theory' : (id === 'warmup' && L.first ? STEP_IDEAS.meet : STEP_IDEAS[id]) || STEP_IDEAS.practice;
// the shortest time a step takes, in minutes of a 50-minute lesson
const STEP_MIN = { warmup: 3, review: 4, new: 6, practice: 7, speaking: 5, mend: 3 };
function stageOpen(L, st) {
  const ids = stageList(L).map(x => x[0]), i = ids.indexOf(st);
  if (i <= 0) return 0;
  if (st === 'wrapup') return L.len - 8 * L.len / 50;
  const prev = ids[i - 1], start = stageStart(L, st) + (['practice', 'speaking'].includes(st) ? Math.min(L.extra, L.len * 0.16) : 0), began = prev === L.stage ? L.stageAt / 60000 : stageStart(L, prev);
  return Math.max(start * 0.7, Math.min(began + (STEP_MIN[prev] || 0) * L.len / 50, start));
}
const partsLeft = L => L.th && L.stage === 'new' ? L.th.parts.length - L.thAt : 0;
// may the lesson go on to its next step now
function nextOpen(L) {
  const nx = stepAfter(L), min = L.elapsed / 60000;
  if (L.trial || !nx) return false;
  if (L.ending || L.timeUp) return true;
  // the whole rule is told before the exercises on it begin
  if (partsLeft(L) && min - stageStart(L, nx) < 5) return false;
  return min >= stageOpen(L, nx);
}
function nextStep(L) {
  const nx = stepAfter(L), rest = partsLeft(L);
  if (!nx) return 'This is the last step. The app will tell you when to say goodbye.';
  if (!nextOpen(L)) return rest ? `Not yet: ${rest} of ${L.th.parts.length} parts of the theory ${rest === 1 ? 'is' : 'are'} left.${L.elapsed / 60000 - stageStart(L, nx) > -2 ? ' There is little time for them: two sentences and one task for each.' : ''} ${nextTask(L)}` : `Not yet. Say nothing about steps or time. Go on now: ${stepIdeas(L, L.stage)}.`;
  const missed = rest ? `First say in one sentence each what is left of the theory: ${L.th.parts.slice(L.thAt).map(p => bare(p.t)).join('; ')}. ` : '';
  if (rest) L.thAt = L.th.parts.length;
  return missed + stepOn(L, nx);
}
// the lesson goes on to a step: its first card comes by itself, and the teacher hears what is on it
function stepOn(L, st) {
  setStage(L, st);
  stageCards(L, st);
  const it = L.on, open = isTask(it) && !answered(it), th = it && it.k === 'theory';
  return `The step "${st}" begins, go over to it in one sentence. ${th ? '' : stepText(L, st)} ${th ? partText(L.th, it.part, partTasks(L, it.part)) : open ? `${readIt(it)} ${cardHolds(L, it)}` : it ? `${cardHow(it)} ${cardHolds(L, it)}` : ''} ${th ? '' : cardsLeft(L)}`;
}
// the tasks of a part that have not been given yet
const partTasks = (L, k) => L.tasks.map((t, i) => t.th === k && !L.taskCards[i + 1] ? i + 1 : 0).filter(Boolean);
// the card a step begins with
function stageCards(L, st) {
  const pk = L.pack;
  if (L.trial) {
    if (st === 'questions') show(L, planCard());
    return;
  }
  if (st === 'wrapup') return show(L, { k: 'sum' });
  if (st === 'review' && L.tasks.length && L.tasks[0].review) showTask(L, 1);
  if (st === 'new' && L.th && !(pk && pk.scene) && !L.thAt) showPart(L, 1);
  if (!pk) return;
  if (st === 'new' && (pk.scene || !L.th)) show(L, materialCard(L, pk.scene ? 'scene' : 'rule'));
  if (st === 'practice') { const rule = materialCard(L, 'rule'), k = L.tasks.findIndex(t => !t.review && !t.th) + 1; if (rule && !L.desk.includes(rule)) show(L, rule); if (k) showTask(L, k); }
  if (st === 'speaking' && pk.role) show(L, roleCard(pk, L));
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
function setPack(L, pk, late = false) {
  if (pk) L.pack = pk;
  const more = pk ? pk.tasks : [];
  // what has a number already keeps it
  if (L.tasks.length) { L.tasks = [...L.tasks, ...more]; return; }
  L.tasks = [...(L.first || late || !stageList(L).some(x => x[0] === 'review') ? [] : reviewTasks()), ...theoryTasks(L.th), ...more];
}
// The theory of a lesson with all the page needs to draw it. Without it the lesson goes on as it did: the rule comes from the material
const theoryFor = ls => ls && ls.key && topicOf(ls.key) ? theoryOf(ls.key) ? Promise.resolve(theoryOf(ls.key)) : loadTheory(ls.level).then(() => theoryOf(ls.key), () => null) : Promise.resolve(null);
// The material when nobody has written it: our own theory, sentences of the tests and the words of the topic
async function ownPack(ls) {
  const T = theoryOf(ls.key);
  if (!T) return null;
  await Promise.all([loadSets().catch(() => {}), loadQuiz([ls.level]).catch(() => {})]);
  const b = typeof bankOf === 'function' ? bankOf(ls.key) : { tip: '', list: [] }, list = mixed(b.list.filter(x => !x.o.includes('–') && !/^–/.test(x.a))), take = (n, f) => { const out = []; for (let i = 0; i < list.length && out.length < n;) { const t = f(list[i]); if (t) { out.push(t); list.splice(i, 1); } else i++; } return out; };
  const gap = x => `${x.a}___${x.z}`, tasks = [
    ...take(3, x => x.o.length > 2 ? { k: 'choose', p: gap(x), o: mixed(x.o), a: x.o[0], h: b.tip, ru: x.ru } : null),
    ...take(2, x => { const f = baseOf(x); return f && f !== x.o[0].toLowerCase() ? { k: 'fill', p: `${gap(x)} (${f})`, o: [], a: x.o[0], h: b.tip, ru: x.ru } : null; }),
    ...take(2, x => { const w = slipsOf(x)[0]; return w ? { k: 'fix', p: saidWith(x, w), o: [], a: saidWith(x), h: b.tip, ru: x.ru } : null; }),
    ...take(2, x => ({ k: 'translate', p: x.ru, o: [], a: saidWith(x), h: b.tip })),
    ...(T.talk[0] ? [{ k: 'answer', p: T.talk[0], o: [], a: '', h: '' }] : []),
    { k: 'write', p: `Напиши два-три предложения из своей жизни: ${ls.rule ? 'в каждом сегодняшнее правило' : 'используй сегодняшние слова'}.`, o: [], a: '', h: '' }];
  const words = setsOf(ls).flatMap(s => mixed(s.words).slice(0, 7)).slice(0, 7).map(w => ({ en: w.en, ru: w.ru }));
  return { goal: ls.can ? `Сможешь ${lowFirst(ls.can)}` : '', rule: theoryRule(T, ls.rule || ls.t), table: null, words, tasks, role: null, scene: null, mine: true };
}
// Still being written: the lesson begins without it, the first minutes are only a talk. It is there with the next line
function bringPack(L, lesson) {
  return prepPack(lesson).then(pk => pk || ownPack(lesson).catch(() => null)).then(pk => {
    if (!pk || S.L !== L || L.ended || L.pack || L.lesson !== lesson) return;
    setPack(L, pk);
    if (!L.on) stageCards(L, L.stage);
    paintTasks();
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
// The student has asked for a translation under every phrase: it comes by itself, where there is something to translate. When it fails, nothing is said
async function ownTr(L, e) {
  const en = (e.x.match(/[a-z']{2,}/gi) || []).length, ru = (e.x.match(/[а-яё]{2,}/gi) || []).length;
  if (en < 3 || en < ru * 0.4 || e.tr || e.trBusy || L.noTr > 2) return;
  e.trBusy = true;
  paintCaps();
  let out = '';
  try { out = await trText(e.x.slice(0, 1500)); } catch {}
  e.trBusy = false;
  if (out) e.tr = out;
  L.noTr = out ? 0 : (L.noTr || 0) + 1;
  if (S.L === L) paintCaps();
}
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
    t: teacher(), lesson, len: trial ? 10 : LESSON, trial, first: !trial && !S.history.some(h => h.min >= 3), review: trial ? [] : S.parked.slice(0, 4),
    level: null, strengths: '', focus: [], summary: '', homework: '', next: '',
    // the screen: desk and on are what the teacher has put up, view and front what the student sees
    desk: [], on: null, view: [], front: null, peek: null, fx: [], told: '', boards: [], wins: [],
    pack: null, near: false, whyAt: 0, th: trial ? null : theoryOf(lesson.key), thAt: 0, thCards: {}, tasks: [], taskCards: {}, taskLog: [], asked: [], qCards: {}, tested: [], own: '', skipTest: false, q: 0, right: 0, wrong: 0, lastCheck: null, lastFix: null, redoT: 0,
    mistakes: [], words: [], parked: [], notes: [], facts: [], added: [],
    // how the lesson has changed with the student: run of right (+) or wrong (-) answers, what is asked of them, time added
    run: 0, row: 0, ease: 0, extra: 0, swaps: 0, scenes: 0, astray: 0, proofs: [], mastery: '', wished: false, longAt: 0,
    // the talk
    turn: null, fresh: true, utt: null, log: [], seq: 0, holdUntil: 0, mute: false, dropping: 0, notesTo: [], sum: '', summing: false, sumAt: 0, langAt: 0, soft: [], softAt: 0, lastSaid: '', saidAt: 0, heardAt: 0,
    stage: trial ? 'hello' : 'warmup', stageAt: 0, nudged: [], live: false, elapsed: 0, t0: 0, tick: null, warned: trial, timeUp: false, ending: 0, finishing: 0, confused: 0,
    lastOut: 0, lastEnd: 0, lastIn: 0, actAt: Date.now(), toolAt: 0, waitSince: 0, kicks: 0, kickAt: 0, pokes: 0, pokeAt: 0, watchAt: 0,
    mic: !text, text, hold: !text && S.answer === 'hold', ear: null, typedAt: 0, typeOnce: false, ended: false, paused: false, failed: false, typing: '', fixing: null, lv: 0
  };
  if (!trial && (L.th || S.packs[packKey(lesson)])) setPack(L, S.packs[packKey(lesson)] || null);
  Live.reset();
  document.body.classList.add('in-call');
  renderCall();
  if (!trial && L.pack) stageCards(L, L.stage);
  if (text) openType('', 'say', { quiet: true });
  wake(true);
  // the page that comes after the lesson is asked for ahead
  setTimeout(() => { if (S.L === L) loadReport().catch(() => {}); }, 15000);
  const { models, vad } = early || { models: loadModels(), vad: loadVad() }, th = trial || L.th ? null : Promise.race([theoryFor(lesson), new Promise(r => setTimeout(r, 6000))]);
  const go = async () => {
    if (!L.text) {
      await Snd.startMic(f => { if (S.L === L && L.ear && !L.paused && !L.failed) L.ear.push(f); });
      let net = null;
      try { const buf = await vad; net = buf ? new Hear.Vad(buf.slice(0)) : null; } catch {}
      if (!L.text) L.ear = makeEar(L, net);
    }
    const m = await models;
    // the tasks of the theory stand before those of the material
    if (th) { L.th = await th || null; L.tasks = []; }
    if (!trial && !L.tasks.length) setPack(L, L.pack);
    if (!trial && !L.pack && m.ok) bringPack(L, lesson);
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
    for (let i = 0; i < list.length - 1; i++) { end += stepMin(L, list[i][0]); if (L.elapsed >= (end + (['practice', 'speaking'].includes(list[i + 1][0]) ? Math.min(L.extra, L.len * 0.16) : 0)) * 60000) due = i + 1; }
    // it hears of it silently, with the next phrase of the student; if it does not go on, the app does
    const st = L.stage;
    if (due > cur && !L.finishing) {
      if (!L.nudged[due]) { L.nudged[due] = Date.now(); L.notesTo.push(() => L.stage === st ? MSG.step : ''); }
      else if (Date.now() - L.nudged[due] > 100000 && calm(L) && !(isTask(L.on) && !answered(L.on))) { L.nudged[due] = Date.now(); appSay(L, () => L.stage === st ? `[It is time. ${nextStep(L)}]` : ''); }
    }
  }
  // the talk has gone on for minutes without a task or a card: back to the material
  if (!L.trial && ['review', 'new', 'practice'].includes(L.stage) && L.live && !L.finishing && !L.ending && Date.now() - Math.max(L.toolAt, L.driftAt || 0) > 180000 && calm(L)) { L.driftAt = Date.now(); if (L.toolAt) L.notesTo.push(() => `${MSG.drift} ${nextTask(L)}`); }
  if (!L.warned && left <= 120000) { L.warned = true; if (!L.finishing) appSay(L, MSG.twoLeft); }
  if (!L.timeUp && left <= 0) { L.timeUp = true; if (!L.finishing) appSay(L, MSG.timeUp); }
  if (L.timeUp && left <= -75000) return endLesson('time');
  const now = Date.now(), quiet = calm(L) && L.lastEnd && now - L.lastEnd > 1500;
  if (L.finishing && ((quiet && L.lastEnd > L.finishing) || now - L.finishing > 30000)) return endLesson('finished');
  if (L.ending && ((quiet && L.lastEnd > L.ending && now - L.lastEnd > 4000) || now - L.ending > 40000)) return endLesson('ended');
  freshen(L, true);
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
    else if (L.kicks === 2) { Live.after = text; Live.connect(); paintStatus(); }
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
  const rep = { at: Date.now(), key: L.lesson.key, title: L.lesson.t, trial: L.trial, level: L.level || (L.trial ? '' : L.lesson.level), strengths: L.strengths, focus: L.focus, teacher: L.t.id, min: Math.max(1, Math.round(L.elapsed / 60000)), len: L.len, summary: L.summary, homework: L.homework, next: L.next, notes: L.notes, facts: L.facts, added: L.added.map(x => ({ t: x.t, g: x.g, why: x.why })), talk: !!L.lesson.talk, astray: L.astray, mistakes: L.mistakes, words: L.words, parked: L.parked, pics: L.log.filter(e => e.img).slice(-3).map(e => ({ img: e.img, q: e.q || '' })), log, how, right: L.right, total: taskStats(L).done };
  Wire.done(L, rep);
  const real = L.live && L.elapsed > 15000;
  if (real) { S.history.unshift(rep); S.history = S.history.slice(0, 20); }
  // after the trial the course starts at the level found; a full trial without a level starts at A1
  if (L.trial && L.level) { S.level = L.level; S.trial = true; } else if (L.trial && full) S.trial = true;
  S.parked = [...new Set([...L.parked, ...(full ? S.parked.filter(p => !L.review.includes(p)) : S.parked)])].slice(0, 8);
  { const w = L.wished ? S.wish : null; if (real || full) planAfter(L, rep, full); if (w) S.wish = w; }
  if (real) Diary.lesson(L, rep);
  save();
  const go = real ? Cab.after(L) : null;
  S.L = null;
  document.body.classList.remove('in-call');
  if (!real) { renderHome(); window.scrollTo(0, 0); return; }
  S.report = rep;
  go.catch(() => {}).then(() => { if (S.L || S.screen !== 'call') return; openReport(rep, true); window.scrollTo(0, 0); });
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
