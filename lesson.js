'use strict';
// The lesson: what the teacher knows, what it can do with the screen, whose turn it is and when the next step comes.
// Four rules hold everything together:
//   - the app leads: before every answer of the student the teacher reads what comes after it, so it never has to guess where it is;
//   - the teacher hears from the app what is on the screen, with every tool answer and before every phrase of the student;
//   - the screen changes when the words about it are heard, not when Google sends them;
//   - the student is right about what they have said: an answer that was heard wrong is taken back.

// ---------- cards ----------
const SLOT = { map: 'map', talk: 'info', task: 'task', q: 'task', fix: 'fix', scene: 'scene', theory: 'theory', rule: 'rule', table: 'table', words: 'words' }, SLOT_ORDER = ['map', 'task', 'scene', 'theory', 'rule', 'table', 'words', 'fix', 'info'];
let cardSeq = 0;
const isTask = it => !!it && (it.k === 'task' || it.k === 'q');
const answered = it => it.state === 'ok' || it.state === 'bad';
// a task that was answered wrong and left behind counts too: the score at the end is honest
const tried = it => answered(it) || it.tries > 0 || !!it.again;
// open: only the teacher can say whether the answer is good
function taskCard(t, n, of) {
  const all = t.k === 'pick' ? manyOf(t.a) : null;
  return { k: 'task', kind: t.k, n, of, prompt: t.p, options: (t.o || []).slice(), answers: all, answer: all ? all.join(', ') : t.a || '', also: arrOf(t.also), hint: t.h || '', ru: t.ru || '', kick: t.kick || '', open: FREE.includes(t.k) || !t.a, review: !!t.review, ...(t.say ? { say: t.say } : {}), mix: t.mix || '', word: !!t.word, state: null, tries: 0, picked: null, sel: [], bad: [], sent: '' };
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
function showPart(L, n, off) {
  const was = L.thAt;
  L.thAt = Math.max(was, n);
  undoable(L, () => { L.thAt = was; });
  show(L, theoryCard(L, n), off);
  // the thoughts gather in one note
  if (n > was) pinNote(L, ruleCard(theoryRule(L.th, ruleName(L), n)));
}
const tableCard = t => ({ k: 'table', title: t.title, cols: t.cols.slice(), rows: t.rows.map(r => r.slice()) });
const wordsCard = w => ({ k: 'words', words: w.slice() });
// The plan of the lesson. It is one card for the whole lesson: what is behind is ticked off, the step of now is lit
const mapCard = L => L.map || (L.map = { k: 'map', uid: ++cardSeq });
// its lines: [step, name, what is in it, minutes]. The beginning is not in it: the plan is told when it is over
function mapRows(L) {
  const num = (n, ...w) => `${n} ${plural(n, ...w)}`;
  const pk = L.pack, olds = L.tasks.filter(t => t.review), wds = olds.filter(t => t.word).length, faults = olds.length - wds, own = L.tasks.filter(t => !t.review && !t.th).length, last = S.history.find(h => !h.trial && h.min >= 3);
  const say = {
    test: ['Короткий тест', 'Несколько вопросов, и станет ясен твой уровень'], demo: ['Мини-урок', 'Сценка, одно правило и задания на него'], questions: ['Твои вопросы', 'И как пойдут занятия дальше'],
    review: ['Повторение', [faults ? num(faults, 'прошлая ошибка', 'прошлые ошибки', 'прошлых ошибок') : '', wds ? `${num(wds, 'слово', 'слова', 'слов')} из словаря` : ''].filter(Boolean).join(' и ') || (last ? `Прошлый урок: ${lowFirst(last.title)}` : 'То, что уже знакомо')],
    new: ['Новая тема', L.lesson.t], practice: ['Практика', own ? num(own, 'задание', 'задания', 'заданий') + ', от простых к сложным' : 'Задания по теме, от простых к сложным'],
    speaking: [L.lesson.form ? FORM_NAME[L.lesson.form] : 'Разговор', L.lesson.form ? FORM_CAN[L.lesson.form] : L.lesson.talk ? L.lesson.t : pk && pk.role ? pk.role.scene : 'Говорим о твоей жизни с новой темой'], mend: ['Разбор', 'Две-три ошибки, которые важнее всего'], wrapup: ['Итоги', 'Что получилось и домашнее задание']
  };
  return stageList(L).filter(x => say[x[0]]).map(([id]) => [id, ...say[id], L.trial ? 0 : Math.round(stepMin(L, id))]);
}
// the same for the teacher, who tells it
const mapText = L => mapRows(L).map(([id, t, x], i) => `${i + 1}) ${t}: ${bare(x)}`).join('; ');

// What the student sees changes at the second of the teacher's turn when the words about it are heard. off: that second,
// or nothing for "after what has been said so far".
function later(L, run, off) {
  const t = L.turn;
  if (L.leading) { run.off = L.leading > 1 ? L.leading : 0; return void L.ahead.push(run); }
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
  it.slot = it.own ? 'info' : it.text ? 'scene' : it.part ? 'theory' + it.part : SLOT[it.k] || 'info';
  it.uid = it.uid || ++cardSeq;
  it.at = Date.now();
  const desk = L.desk, on = L.on, t = L.turn;
  L.desk = place(desk, it);
  L.on = it;
  // the student has answered it and the lesson went on without a mark: it does not come back as if nobody had touched it
  if (isTask(on) && on !== it && isTask(it) && on.k !== 'q' && !answered(on) && !on.left && on.kind !== 'draw' && L.log.some(e => e.r === 's' && e.at > on.at && nEn(e.x) > 1)) { on.left = true; undoable(L, () => { on.left = false; }); }
  // what has come in this turn, or right before it: nothing else comes until the student has answered
  if (t && !t.done && !L.fresh) t.put = it; else L.putNext = it;
  { const was = L.lastCard; L.lastCard = ['scene', 'theory', 'rule', 'table', 'words'].includes(it.k) && !it.own && !it.back ? it : isTask(it) ? null : was; it.put = L.stage; undoable(L, () => { L.lastCard = was; }); }
  if (it.k === 'role') { const was = L.roleAt; L.roleAt = it.at; undoable(L, () => { L.roleAt = was; }); }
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
    case 'talk': return `the card «${it.title}» of the talk`;
    case 'map': return 'the plan of the lesson';
    case 'goal': return 'the goal of the lesson';
    case 'level': return `the level ${it.level}`;
    case 'fix': return `the correction «${it.said}» → «${it.correct}»`;
    case 'fixes': return `the corrections of the lesson: ${it.list.slice(-6).map(m => `«${m.said}» → «${m.correct}»`).join('; ')}`;
    case 'sum': return 'a summary of the lesson';
    default: return 'a card';
  }
}
function screenText(L) {
  const f = frontOf(L) && !L.fx.length && !L.ahead.length ? frontOf(L) : L.on, pins = L.wins.map(w => w.it).filter(x => x !== f);
  return `On the screen now: ${cardText(f)}.${pins.length ? ` The student keeps in sight: ${pins.map(cardText).join('; ')}.` : ''}`;
}
// «no Russian, please»: it holds to the end of the lesson, or until Russian is asked for again
const EN_ONLY = 'The student has asked for English only: not one Russian word from you. What is written in Russian on the screen you say in English.';
// where the lesson is: the teacher reads it with every answer of a tool
function where(L) {
  const list = stageList(L), i = list.findIndex(x => x[0] === L.stage);
  return `Step ${i + 1} of ${list.length}, "${L.stage}"; minute ${Math.min(L.len, Math.floor(L.elapsed / 60000) + 1)} of ${L.len} of the lesson.${L.enOnly ? ' ' + EN_ONLY : ''}`;
}
// What stands on a card, for the teacher alone. A line knows only the cards it has shown itself or found on the screen
function cardHolds(L, it) {
  switch (it && it.k) {
    case 'task': return it.say ? `Only to be heard, never to be shown or spelled: «${it.say}». ${it.kind === 'dictate' ? '' : `The right answer, for you alone: «${it.answer}».`}${EAR(it)}` : it.answer && !it.open ? `The right answer, for you alone: «${it.answer}».${rightOnes(it)}${it.hint ? ` The hint: ${it.hint}.` : ''}` : '';
    case 'scene': return `The scene, the point between ** and **: ${it.lines.join(' / ')}${it.lines.some(x => /^\(/.test(x)) ? '. What stands in brackets is only to be seen, do not read it out.' : ''}`;
    case 'theory': return partHolds(L.th, it.part);
    case 'rule': return it.own ? '' : `On the card: ${it.lines.join(' / ')}${it.example ? ` Example: ${it.example}` : ''}${it.hook ? ` Memory trick: ${it.hook}` : ''}`;
    case 'table': return `The table: ${it.cols.join(' | ')} / ${it.rows.map(r => r.join(' | ')).join(' / ')}`;
    case 'words': return S.L && S.L.enOnly ? `The words: ${it.words.map(w => w.en).join(', ')}. Say what each means in a few English words.` : `The words: ${it.words.map(w => `${w.en} (${w.ru})`).join(', ')}.`;
    case 'role': return `Your first line: "${it.start}" Phrases the student can use: ${it.phrases.join('; ')}.`;
    case 'talk': return `The card says to the student: ${it.x}`;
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

// The teacher sees only the words of a card: a mistake to find looks to them like any other sentence
const quiet = it => /_{2,}/.test(it.prompt) ? ' to its very end, silent for half a second at the dots' : '';
const READ = {
  draw: () => 'Read the sentence of the card once, slowly. Then ask the student in one short sentence to draw it on the screen and to press the arrow when it is ready; none of the two is said again. Then wait in silence: the drawing comes to you as a picture.',
  write: () => 'Say in one or two short sentences what to write; they type it on the screen. Then wait in silence until the text comes.',
  choose: it => `Read the sentence aloud${quiet(it)}; then name the options and ask which one fits.`,
  fill: it => `Read the sentence aloud${quiet(it)}, and ask which word is missing.`,
  translate: it => it.word ? 'A word of their own dictionary: say it in Russian and ask how it is in English.' : 'It is a translation: say the Russian sentence and ask for it in English.',
  fix: () => 'There is a mistake in this sentence: read it out as it stands, say that something in it is wrong, and let the student say the whole sentence right.',
  turn: it => `The student changes the sentence${it.kick ? ` (${it.kick})` : ''}: say what to do, then read the sentence.`,
  answer: () => 'It is a question to the student: ask it and wait for a whole sentence.',
  order: () => 'The words of a sentence lie on the card in disorder. Do not read them and do not say the sentence: ask the student to put it together aloud.',
  ask: it => `A question about the text or the recording: ask it, the student answers in their own words. Right is whatever says the same as «${it.answer}»; the words may be others, and a short answer is enough.`,
  heard: it => `Say «${it.say}» clearly at its natural speed, then once more. Its words are not on the screen, so do not explain or translate it. Then ask the question of the card.`,
  dictate: it => `Say in a few words that they write down what they hear. Then say «${it.say}» at its natural speed, and once more, slower. If they ask for it again, say it again; do not spell it and do not translate it before they have answered.`
};
// what a phrase for the ear needs besides: the manner in [ ] is not read out, and without sound the app leaves the task
const EAR = it => it.say ? `${/\[/.test(it.say) ? ' What stands in [ ] is how to say it: do not read it out.' : ''} If the student has no sound or cannot listen now, say that it does not matter: the app goes on without it.` : '';
const readIt = it => it.k === 'task' && READ[it.kind] && (it.n || /draw|write/.test(it.kind)) ? `${it.mix ? `It is of an earlier topic, «${topicOf(it.mix).t}», say so in a few words. ` : ''}${READ[it.kind](it)}${/draw|write/.test(it.kind) ? '' : ' Then stop and wait for the answer.'}`
  : `Read it aloud${quiet(it)}${it.options.length ? `; then name the options${it.kind === 'pick' ? ' and say that more than one is right' : ''}` : ''}. Then stop and wait for the answer.`;

// ---------- the app leads ----------
// Before every answer of the student the teacher reads what it does after that answer, so it never has to guess where the lesson is. The same
// is said until it is done; what has been asked for twice in vain the app does itself: a lesson never stands still because a note was missed
const lowEn = x => /^[A-Z][a-z]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
// how many answers the student has given since then
const repliesOf = (L, from) => L.log.filter(e => e.r === 's' && (e.from || e.at) > from).length;
// the same with the one that is coming: a phrase is not written down yet when it begins
const nth = (L, from) => repliesOf(L, from) + (L.coming ? 1 : 0);
// the last thing the step has put before the student
const lastAt = L => Math.max(L.stepAt, L.lastCheck ? L.lastCheck.at : 0, ...L.boards.filter(x => x.k !== 'fix' && x.k !== 'map').map(x => x.at));
const ROLE_LEN = 8, ROLE_TRIAL = 6;
// say: what the teacher does after the coming answer. run: the same done by the app; it gives back what the teacher is to know of it.
// now: the app does it at once. A tool the teacher calls costs a whole answer more, and it is forgotten now and then: the board is the app's
// Nothing while a task is open: then the answer is checked first, and check says how to go on
function beat(L) {
  const id = L.stage, it = L.on, role = L.roleAt && !L.roleDone;
  if (L.finishing || L.ending || id === 'test' || isTask(it) && !answered(it)) return null;
  if (L.trial && Clip.on(L) && !(L.roleAt && !L.roleDone && !L.questDue && nth(L, L.roleAt) < ROLE_TRIAL)) { const c = clipBeat(L); if (c) return c; }
  if (id === 'hello' || id === 'warmup') return beginBeat(L, nth(L, L.stepAt));
  if (id === 'wrapup') return endBeat(L, nth(L, L.stepAt));
  if (id === 'questions') return { say: `Answer the question if there is one, in one or two sentences, and ask whether there is anything else. If there are no questions, say in two or three sentences what went well today and how the next lessons go, call ${endTool(L)} and say goodbye.` };
  if (stepDue(L)) return stepBeat(L, role ? 'End the role-play in your role in one sentence' : 'React to it in one sentence');
  if (id === 'mend') return mendBeat(L);
  return Acts.beat(L) || cardBeat(L) || (id === 'speaking' || role ? talkBeat(L) : nextBeat(L));
}
const stepBeat = (L, how) => ({ step: true, now: true, say: `${how}; the app goes on to the next step.`, run: () => { L.stepOk = L.stage; return `${ASKED}${how}. Then: ${nextStep(L)}`; } });
// ---------- the answer to an open task ----------
// The teacher reads beforehand what is right and what comes then: an answer that is clearly right is marked by the app (autoCheck), and the
// teacher goes straight on to the next task. Only what is wrong or in doubt goes through check
const STUCK = 3;
function openBeat(L) {
  const it = L.on;
  L.plan = null;
  if (L.trial && Clip.on(L) && isTask(it) && !answered(it)) return clipOpen(L);
  if (L.trial || L.finishing || L.ending || !isTask(it) || it.k === 'q' || answered(it)) return '';
  const n = nth(L, it.at);
  if (it.kind === 'draw') {
    if (it.pad && (it.pad.shown || it.pad.lines.length)) return '';
    if (n < 2) return 'There is no picture yet, so do not speak as if you had seen one. If they say that it is ready, ask them to press the arrow under the sheet. If they cannot draw now, let them say in one English sentence what would be in the picture, then call check.';
    return leaveTask(L, it);
  }
  if (n > STUCK) return leaveTask(L, it);
  if (it.open || !it.answer || it.answers || it.kind === 'write' || L.soon.length || stepDue(L)) return '';
  const why = (L.row + 1) % 3 === 0, up = why ? {} : nextUp(L);
  if (!why && !up.n) return '';
  const c = why ? null : taskCard(L.tasks[up.n - 1], up.n, L.tasks.length);
  L.plan = { it, why, n: up.n };
  return `The student is about to answer the task on the screen. Right is «${it.answer}».${rightOnes(it)} If they say that, the screen marks it by itself, so do not call check: ${praise(L)}, then ${why ? askWhy(it) : `at once the next task, it comes to the screen as you read it: «${dots(c.prompt)}»${optList(c)}. ${readIt(c)} ${cardHolds(L, c)}`} If they say anything else, call check first and do what it tells you; do not say «almost» before you have compared the words. If it is a question and no answer, answer it briefly and come back to the task. If they say that they have answered already, believe them and call check with correct true.`;
}
// While nobody knows whether the student is a man or a woman, no word may tell it: the rule at the beginning (HE_LINE) is forgotten in a talk
const nobody = L => !(L.he != null ? L.he : saysHe(ownWords(L)));
const praise = L => `two or three words of praise${nobody(L) ? ' for the answer, not for the person («Верно!», «Отлично получилось!», never «ты справился» or «ты понял»)' : ''}`;
const askWhy = it => `no new task yet: ${it && it.word ? 'ask for one short sentence with this word' : 'ask in one short question why it is so, or for the same about the student'}, and wait.`;
// the app has marked the answer: what the teacher was told beforehand comes true
function followPlan(L, it) {
  const p = L.plan, t = L.turn;
  L.plan = null;
  if (!p || p.it !== it) return;
  L.row++;
  const pace = paceOf(L, it);
  if (pace) L.notesTo.push(pace.trim());
  if (p.why) L.whyAt = Date.now();
  else if (t && !t.done && !L.fresh) showTask(L, p.n, t.len + 5);
  else withWords(L, () => showTask(L, p.n), 5);
}
// A task nobody gets an answer to: it goes, and it does not come back
function leaveTask(L, it) {
  const again = it.left, up = (it.left = true, nextUp(L)), x = toDo(L, up), out = `This task has waited long enough. If they answer it right now, call check. If not, leave it for good, without a reproach${it.answer && !it.open ? `: say the right answer «${it.answer}» in one short sentence` : ''}`;
  if (again && up.n) return `${out}. ${putTask(L, up.n)}`;
  return `${out}, then ${x || lowEn(up.say || 'go on with today\'s topic.')}`;
}
// what comes next in the material
function nextBeat(L) {
  const up = nextUp(L), x = toDo(L, up);
  if (up.step) return stepBeat(L, 'React to it in one sentence');
  return x ? { now: !L.trial, say: `React to it in a few words, then ${x}.`, run: () => up.n ? putTask(L, up.n) : up.part ? putPart(L, up.part) : putCard(L, up.card) } : { say: up.say };
}
// the app puts up what the teacher was asked for in vain
const ASKED = 'If the student asks something now, answer that first in one or two sentences. If there is a mistake in what they say, say the right version yourself and do not ask them to repeat it now: only one thing waits for an answer, the new one. ';
const PUT = `comes to the screen as you speak. ${ASKED}React to the answer in a few words, then at once:`;
// without its number: the teacher would read it out
function putTask(L, n) { const it = showTask(L, n); return `The next task ${PUT} ${lowEn(readIt(it))} ${cardHolds(L, it)}`; }
function putPart(L, n) { showPart(L, n); return `Part ${n} of the theory ${PUT} ${partText(L.th, n)}`; }
function putCard(L, card) {
  demoOn(L);
  const it = materialCard(L, card);
  if (!it) return '';
  if (it.k !== 'talk') show(L, it);
  return `${cardText(it).replace(/^t/, 'T')} ${PUT} ${lowEn(cardHow(it))} ${cardHolds(L, it)}`;
}
// A card is worked through before the next one comes: what follows the first answer to it
function cardBeat(L) {
  const it = L.lastCard, p = it && it.k === 'theory' ? L.th.parts[it.part - 1] : null;
  if (!it || it.put !== L.stage || nth(L, it.at) !== 1) return null;
  if (it.k === 'scene') return { say: 'Say whether it is right. Then ask what the highlighted words have in common, let the student guess, and wait.' };
  if (p) return { say: `Say whether it is right. Then ${p.say ? `the student speaks: ${p.say} Do not say it for them; listen to whole sentences and put them right.` : 'ask for a sentence of the student\'s own with it.'}` };
  return it.k === 'words' ? { say: 'Put it right if it needs that. Then ask for one more sentence with other words of the list.' } : null;
}
// The beginning: a few words about the student, then the plan. The card with it comes when the teacher speaks of it, see spot
function beginBeat(L, n) {
  const plan = `the plan comes to the screen as you speak: ${mapText(L)}`, put = how => () => { showPlan(L); return `The plan of the lesson is on the screen now. React to the answer in a few words, then ${how}`; };
  if (L.trial) {
    if (n < 2 && L.elapsed < 100000) return { id: 'plan', say: `React to it in a few words. Then say in two short sentences how these ten minutes go, ${plan}. Then ask one question: ${askGoal()}.` };
    if (n < 3 && L.elapsed < 110000 && !(S.gauge && S.gauge.lv)) return { say: 'React to it in one sentence and ask only this: have they learnt English before, and how do they feel about it now.' };
    // the answer is written down first: it says where to begin
    return { now: !L.coming, say: L.coming ? 'React to it in a few words and call start_lesson.' : 'React to it in a few words; the app begins the mini-lesson.', run: () => startDemo(L) };
  }
  if (L.planAt) return { say: 'The plan has been told. If the student is ready, call next_step at once, before any word about the next step; if they ask or want something else, answer that first.', run: () => nextStep(L) };
  if (n >= (L.first ? 4 : 2) || L.elapsed > (L.first ? 260000 : 150000)) { const how = `tell what you will do today, ${plan}. Three or four short sentences of your own: what comes after what${L.lesson.can ? `, and that at the end they can «${lowFirst(L.lesson.can)}»` : ''}. Then ask whether they are ready to begin, and wait.`; return { id: 'plan', say: `React to it in a few words, then ${how}`, run: put(how) }; }
  if (!L.first) return { say: 'React to it like someone who listens, and ask one more question: about what they have just said, or about something you know of their life.' };
  return { say: ['React to it, then ask one question to get to know them: what they do, their work or studies, unless you know it already.', 'React to what they have told and ask one question that follows from it.', 'React to it, then ask what they find hardest in English, or where they would like to speak it first.'][n - 1] || 'React to it and ask one question that follows from it.' };
}
function talkBeat(L) {
  const talk = L.lesson.talk, p = L.bit, n = p ? nth(L, p.at) : 0, step = n ? talkStep(L, n) : '';
  // the role-play comes first and lasts for some answers
  if (L.roleAt && !L.roleDone) return nth(L, L.roleAt) < (L.trial ? ROLE_TRIAL : ROLE_LEN) ? { say: 'You are in the role-play: answer in your role in one or two short sentences and keep it going with a question. Correct nothing now, remember the mistakes for afterwards.', short: 'go on in your role, one or two short sentences and a question.' }
    : { id: 'roleEnd', say: 'The role-play ends here: finish it in your role in one sentence and step out of it. Say what was good, correct the one or two mistakes that matter most (mark_mistake) and let the student say them right.' };
  if (L.trial || L.lesson.form && Form.next(L)) return nextBeat(L);
  // the part of the talk that is open
  if (p && !n) return { say: capital(talkStep(L, 0)) };
  if (step) return { say: `This is the part «${p.it.title}»: ${step}`, short: step };
  if (!talk && !L.roleAt && L.pack && L.pack.role) return { say: 'React to it in a few words, then call show_card with role.', now: true, run: () => putCard(L, 'role') };
  // a question of the material is talked about for a while; every third thing is a part with a card of its own
  const last = L.boards.filter(x => x.k !== 'fix' && x.k !== 'map').pop(), over = p && last === p.it, up = talk ? nextUp(L) : null;
  if (talk && !over && nth(L, lastAt(L)) < 5) return { say: 'Go on with the talk: react to what they say, and ask why, or how, or for a story from their life. Put a mistake that matters right after their turn (mark_mistake).', short: 'go on with the talk, react and ask one question.' };
  if (up && up.n && L.bits.length * 2 >= L.boards.filter(isTask).length - 1) return nextBeat(L);
  if (nextTalk(L)) return { say: 'React to it in a few words, then call show_card with talk: the next part of the talk comes to the screen.', now: true, run: () => putCard(L, 'talk') };
  if (up && up.n) return nextBeat(L);
  return { say: `A free talk ${L.lesson.rule ? 'with today\'s rule' : `about «${L.lesson.t}»`}: react to what they say and ask one open question, about their own life. Put a mistake that matters right after their turn (mark_mistake).`, short: 'go on with the talk: react to what they say and ask one open question.' };
}
// the talk is looked back at: one mistake after the other
function mendBeat(L) {
  const n = nth(L, L.stepAt), m = L.mistakes.slice(-3)[n];
  if (m) return { say: `React to it, then take this mistake of the talk: «${m.said}» → «${m.correct}». Say the better version, explain in one sentence why, and let the student say it in a new sentence of their own.` };
  return n > 2 && nextOpen(L) ? stepBeat(L, 'React to it in one sentence') : { say: 'React to it, then take one place of the talk where a phrase could sound more natural, say the better version and let the student use it in a new sentence.' };
}
// what the lesson has brought, for the summary
function broughtBy(L) {
  const { done } = taskStats(L), fx = L.mistakes.slice(-3);
  return [L.lesson.can ? `now they can «${lowFirst(L.lesson.can)}»` : `the topic was «${L.lesson.t}»`, done ? `${L.right} of ${done} tasks were right` : '', fx.length ? `corrected today: ${fx.map(m => `«${m.said}» → «${m.correct}»`).join('; ')}` : ''].filter(Boolean).join('; ');
}
function endBeat(L, n) {
  const left = L.len * 60000 - L.elapsed;
  if (L.summed || left < 100000) return { say: `If the student has asked something, answer in one or two sentences. If there are no more questions, call ${endTool(L)}, then say goodbye in one or two warm sentences.` };
  // the time is the student's: as long as there is some, they speak
  if (n < 2 || left > 165000 && n < 7) return { say: 'React to it, then ask one more quick question on the main points of today, another one each time: a sentence of their own, a question to you, a short translation.', short: 'react, put it right if it needs that, and ask one more quick question that has not been asked yet.' };
  return { id: 'sum', say: `React to it, then sum the lesson up in three or four short sentences: ${broughtBy(L)}. Name one thing that went well and one thing to practise. The homework is made of today's mistakes and words and waits on their page right after the lesson. Then ask whether they have questions, and wait.` };
}
// What the clock wants to say goes along with an answer: nobody is cut off for it
function takeSoon(L) {
  if (!L.soon.length || isTask(L.on) && !answered(L.on)) return '';
  return L.soon.splice(0).map(x => typeof x === 'function' ? x() : x).filter(Boolean).map(x => x.replace(/^\[|\]$/g, '')).join(' ');
}
// What the app puts up now is seen with the next words of the teacher: the student first sees their own answer marked
// at: after so many seconds at the latest, or as soon as the teacher reads it out (spot)
const withWords = (L, run, at = true) => { const was = L.leading; L.leading = at; try { return run(); } finally { L.leading = was; } };
// the note that goes with an answer. coming: the answer is not written down yet; more: the student goes on with the phrase before
function lead(L, coming, more) {
  if (L.trial) trialFit(L);
  Object.assign(L, { coming, leading: true, moved: '' });
  try {
    // a written answer that is clearly right is marked already: the way on goes along with it
    const c = L.lastCheck;
    if (!coming && !more && c && c.by === 'app' && c.it === L.on && Date.now() - c.at < 400) { L.beat = ''; return `The screen has marked the answer, so do not call check. ${afterCheck(L, c.it)}`; }
    const now = more ? '' : takeSoon(L);
    if (now) { L.beat = ''; L.moved = now; return now; }
    const o = more ? '' : openBeat(L);
    if (o) { L.beat = ''; return o; }
    const b = beat(L);
    if (!b || !b.say || more && b.say === L.beat) return '';
    if (b.id === 'sum') L.summed = Date.now();
    const again = b.say === L.beat;
    L.beats = again ? L.beats + 1 : 0;
    L.beat = b.say;
    if (b.id === 'plan') L.planDue = true;
    if (b.id === 'roleEnd') L.roleDone = Date.now();
    // the app keeps its word: a step it has asked for is not refused a moment later
    if (b.step) L.stepOk = L.stage;
    if (b.run && (b.now || L.beats > 1)) { const x = b.run(); if (x) { L.beat = ''; L.moved = x; return x; } }
    return `After this answer: ${again && b.short || lowEn(b.say)}${!again && nobody(L) && !/not the person/.test(b.say) ? ' In Russian say nothing that takes the student for a man or a woman: not «ты не ожидал», «ты не мог», but «неожиданно!», «так не бывает».' : ''}`;
  } finally { Object.assign(L, { coming: false, leading: false }); }
}
// the teacher has begun to tell the plan: its card comes at these words
const PLAN_CUE = /сегодня|план|сначала|начн[её]м|для начала|минут|\btoday|\bplan|\bfirst|\bwe'll|\bminutes/i;
function showPlan(L, off) {
  L.planAt = Date.now();
  L.planDue = false;
  undoable(L, () => { L.planAt = 0; L.planDue = true; });
  mapCard(L).just = '';
  show(L, mapCard(L), off);
}
// The teacher is about to say what must not be heard: the sound ends before the character i, and it goes on as it is told, in the same
// breath. Google's words come a second before they are spoken, so the student hears nothing of it
function steer(L, t, i, text) {
  const now = Date.now();
  if (!Live.ready || L.finishing || (t.steers || 0) > 1 || now - (L.steerAt || 0) < 4000) return false;
  t.steers = (t.steers || 0) + 1;
  L.steerAt = now;
  const to = Math.max(Snd.at(t) + 0.06, t.when(i) - 0.15);
  if (to < t.len) Snd.trim(t, to);
  t.spot = t.raw.length;
  L.dropping = now;
  L.waitSince = now;
  L.told = screenText(L);
  Live.sendText(`[${text}]`);
  return true;
}
// a goodbye in the middle of the lesson. In a lesson about greetings, and in a role-play, these are words like all others
const BYE = /(?:^|[\s,.!?])(?:и\s+)?последн(?:ее|ий|яя)\s+(?:\S+\s+)?(?:на\s+сегодня|задани|вопрос|задача)|до свидания|до встречи|до скорого|увидимся|до следующ(?:его|ей) (?:урока|раза|встречи)|на сегодня (?:это |у нас )?(?:вс[её](?![а-яё])|мы закон|закон|хватит|достаточно)|на этом (?:мы )?(?:законч|заверш|вс[её](?![а-яё]))|урок (?:окончен|закончен|завершён|завершен|подош[её]л к концу)|(?:закончили|заканчиваем|завершаем|завершили) (?:наш |этот |сегодняшний )?урок|хорошего (?:тебе )?(?:дня|вечера)|всего (?:доброго|хорошего)|\bgood ?bye\b|\bbye[- ]bye\b|\bbye for now\b|\bsee you (?:next|soon|later|tomorrow|in (?:the|our) next|then)\b|\bthat(?:'s| is) (?:all|it) for today\b|\bhave a (?:nice|great|good|lovely) (?:day|evening|weekend)\b|\b(?:the|our) lesson is over\b/i;
const byeTaught = L => L.byeOk != null ? L.byeOk : L.byeOk = /bye|see you|nice day|good night|прощ|до свидания|до встречи/i.test(JSON.stringify([L.lesson, L.pack, L.th && L.th.parts, L.tasks]));
function earlyBye(L, win) {
  if (!stepAfter(L) || L.finishing || L.ending || L.timeUp || L.roleAt && !L.roleDone || byeTaught(L)) return -1;
  const m = BYE.exec(win);
  return m ? win.slice(0, m.index).search(/[^.!?…\n]*$/) : -1;
}
const notOver = L => { const it = L.on, b = beat(L); return `The lesson is not over: about ${Math.max(1, Math.round((L.len * 60000 - L.elapsed) / 60000))} minutes are left, and the student has not heard a goodbye. Say nothing about the end or the time and do not sum up. Go on at once: ${isTask(it) && !answered(it) ? `ask the task on the screen, «${dots(it.prompt)}», and wait` : b && b.say ? lowEn(b.say) : `${stepIdeas(L, L.stage)}.`}`; };
// A card the talk has left goes away: a correction that was repeated, a task that is answered. What the step rests on comes back
const LIVES = { fix: 1, task: 1, map: 2, words: 3, table: 3, goal: 1, scene: 4 };
function letGo(L, t) {
  if (t.swept || t.put || t.words.length < 7) return;
  t.swept = true;
  const it = L.on, own = L.stage === 'new' || L.stage === 'demo';
  // the question a talk is about stays in sight
  if (!it || it.k === 'q' || it.k === 'level' || it.k === 'sum' || it.own || isTask(it) && (!answered(it) || it.open && L.stage === 'speaking')) return;
  const left = it.k === 'talk' ? !L.bit || L.bit.it !== it : it.k === 'role' ? L.roleDone && repliesOf(L, L.roleDone) >= 1 : it.k === 'rule' || it.k === 'theory' ? !own && repliesOf(L, it.at + 1) >= 3 : repliesOf(L, (it.doneAt || it.at) + 1) >= (LIVES[it.k] || 3);
  if (!left) return;
  const base = L.roleAt && !L.roleDone ? L.desk.find(x => x.k === 'role') : L.bit && talkStep(L, nth(L, L.bit.at)) ? L.bit.it : own ? L.desk.slice().reverse().find(x => x !== it && (x.k === 'rule' || x.k === 'theory')) : null, off = t.words[5].t;
  undoable(L, () => { L.on = it; });
  L.on = base || null;
  laterSeen(L, () => { if (L.front !== it) return; L.front = base || null; paintBoard(); }, off);
}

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
    it.doneAt = Date.now();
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
  const k = ok ? 'ok' : nearly(it) ? 'near' : 'no';
  if (by !== 'teacher') cheer(k);
  else later(L, () => cheer(k));
}
// The teacher put a wrong answer right in words, without a mark, and then came the right one: it was not right at once
function cameLate(L, it) {
  const list = L.log.filter(e => e.r === 's' && (e.from || e.at) > it.at && /[A-Za-z]{2}/.test(e.x)), a = list[0], z = list[list.length - 1];
  if (list.length < 2 || !it.answer || it.open) return false;
  if (it.options.length) { const o = optionOf(it, a.x); return !!o && cmpNorm(o) !== cmpNorm(it.answer); }
  const words = cmpNorm(a.x).split(' '), own = cmpNorm(it.answer).split(' ');
  return own.filter(w => words.includes(w)).length * 2 >= own.length && !sameAnswer(a.x, it.answer) && sameAnswer(z.x, it.answer);
}
// what the teacher does after an answer
function afterCheck(L, it) {
  if (L.trial) trialFit(L);
  const soon = takeSoon(L);
  if (L.trial && !soon && Clip.on(L) && answered(it) && clipNext(L)) return it.state === 'ok' ? `Marked right. ${clipArm(L, 'It is right, so say so clearly: two or three words of praise.')}` : `Marked wrong; the screen shows the right answer «${it.answer}». ${clipArm(L, 'Say it and explain why in one short sentence, kindly.')}`;
  const pace = paceOf(L, it);
  if (it.state === 'ok') return `Marked right.${pace} ${soon || (it.k === 'task' && !it.open && !pace ? goOnTask(L) : `A few words about the answer. ${onFrom(L)}`)}`;
  if (it.state === 'try' && it.answers) return `Marked as a first try. ${it.bad.length ? 'The screen shows which of the chosen ones do not fit. ' : `Right so far, but ${it.answers.length - it.sel.length} more fit. `}Give a hint in your own words, do not name the answer, and wait: the student corrects it.`;
  if (it.state === 'try' && it.say) return `Marked as a first try. Say «${it.say}» once more, a little slower, and wait. Do not translate it, do not spell it and do not name the answer${it.kind === 'dictate' ? '; say only which part of the sentence to listen to' : ''}.`;
  if (it.state === 'try') return `Marked as a first try; the screen shows the hint${it.hint ? ` «${it.hint}»` : ''}. Give a hint in your own words${it.answer ? `, but keep the right words themselves back: «${it.answer}», or any part of it that is missing, is not said yet` : ''}. Let the student try once more, and wait.`;
  if (it.open) return `Marked.${soon ? ` Say in one sentence how it would sound right. ${soon}` : ` Say how it would sound right, let the student say it once, and wait.${pace}`}`;
  L.whyAt = Date.now();
  if (it.say && it.kind !== 'dictate') return `Marked wrong; the screen shows the right answer «${it.answer}». Say «${it.say}» once more and name the word that was hard to catch${soon ? `. ${soon}` : `, ask the student to repeat the English sentence once, and wait.${pace}`}`;
  return `Marked wrong; the screen shows the right answer «${it.answer}». Say it and explain why in one short sentence${soon ? `. ${soon}` : `, ask the student to say it once, and wait.${pace}`}`;
}
// The tasks follow the student: after four right answers at once the simplest ones are left out, after two wrong ones in a
// row the hardest. ease: 1 more is asked, -1 less
const TASK_LV = { choose: 0, pick: 0, fill: 1, answer: 1, draw: 1, turn: 2, translate: 2, fix: 2, write: 2, order: 1, heard: 1, dictate: 1, ask: 1 };
function setEase(L, v) { const was = L.ease; L.ease = Math.max(-1, Math.min(1, v)); L.run = 0; undoable(L, () => { L.ease = was; }); }
function paceOf(L, it) {
  // old mistakes and old words say nothing about today's topic
  if (it.k !== 'task' || L.trial || it.review || it.paced || !answered(it)) return '';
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
const fits = (L, t) => told(L, t) && !(L.noEar && t.say) && (t.review || t.nw && L.stage === 'new' && L.ease < 1 || !L.ease || (L.ease > 0 ? (TASK_LV[t.k] ?? 1) > 0 : (TASK_LV[t.k] ?? 1) < 2));
// one thing in a turn: a card or a task that has only just come is not pushed aside by the next one
function justPut(L, it) {
  const t = L.turn, p = t && !t.done && !L.fresh ? t.put : null;
  if (!p || p === it || p.gone || p.k === 'map' || isTask(p) && answered(p)) return '';
  return p.k === 'level' ? 'Not yet: first tell the student the level, ask whether they are ready to go on, and wait for the answer.' : p.k === 'fix' ? 'Not yet: let the student say the corrected sentence first, and wait. The next card comes after that.' : `Not yet: one thing in a turn. The student has only just got ${cardText(p)}: speak about that, then stop and wait for the answer. The next card comes after it.`;
}
// What comes next: n, a task of the material; card or part, a card; step, the next step; or only words (say).
// While the rule is being taught, the tasks go with its parts
function nextPart(L) {
  const T = L.th, k = L.tasks.findIndex((t, i) => t.th && !L.taskCards[i + 1] && fits(L, t)), n = L.thAt + 1;
  return k >= 0 ? { n: k + 1 } : n <= T.parts.length ? { part: n } : cardNext(L, ['words']) ? { card: 'words' } : ownTurn(L);
}
function nextUp(L) {
  const id = L.stage, own = id === 'new' || id === 'demo';
  // the beginning is a talk without tasks; before the new topic only the old mistakes are worked on; after a rule only a few quick tasks
  if (!L.trial && id === 'warmup') return { say: '' };
  if (stepDue(L)) return { step: true };
  if (L.th && id === 'new') return nextPart(L);
  // a lesson with a shape of its own goes along its row; in the practice a game comes between the tasks
  if (L.lesson.form && id === 'speaking') return Form.next(L) || { say: '' };
  if (Acts.due(L)) return { card: 'talk' };
  const early = !L.trial && id === 'review', quick = id === 'new';
  const weak = c => !!c && !c.again && !c.open && !c.left && c !== L.on && (c.state === 'bad' || c.state === 'try'), first = f => L.tasks.findIndex((t, k) => f(t, L.taskCards[k + 1]));
  const card = own ? cardNext(L, ['scene', 'rule']) : '';
  if (card) return { card };
  const open = c => !c || !answered(c) && !c.tries && !c.left && c !== L.on;
  let j = first((t, c) => open(c) && fits(L, t) && (!early || t.review) && (!quick || t.nw)), again = false;
  if (j < 0 && !quick) { j = first((t, c) => weak(c) && (!early || t.review)); again = j >= 0; }
  if (j < 0 && !early && !quick) j = first((t, c) => open(c) && L.ease > 0 && told(L, t));
  // the material is over long before the step is: new tasks are written while the last ones are done, and our own checked sentences go on
  if (id === 'practice' || id === 'new') askMore(L);
  if (j < 0 && id === 'practice') j = moreTasks(L) - 1;
  if (j >= 0) return { n: j + 1, again };
  if (early) return oldTalk(L);
  if (own) { const c = quick ? cardNext(L, ['table', 'words']) : ''; return c ? { card: c } : ownTurn(L); }
  // no tasks out of the teacher's head: they are the same few words over and over, and nobody knows what is right in them
  return ownTurn(L);
}
// the cards of the material that the step has not shown yet
const cardNext = (L, list) => L.pack && list.find(k => (k === 'words' ? L.pack.words.length : L.pack[k]) && !L.boards.some(x => x.k === k)) || '';
// the old mistakes are done: three questions about the last lesson, then the new topic
const OLD_TALK = 3, OWN_TURNS = 3;
function oldTalk(L) {
  const k = nth(L, lastAt(L));
  if (k >= OLD_TALK) return { step: true };
  return { say: k ? 'React to it and put it right if it needs that. Then ask the next question about what they have learnt already; the student answers in a whole sentence.' : `Go on with ${reviewRest(L)}: ask the first one now, and wait.` };
}
// Sentences of the student's own, one at a time, when the cards and the tasks of the step are done
function ownTurn(L) {
  const k = nth(L, lastAt(L)), fix = 'Put it right if it needs that (mark_mistake), and let them say it once more.';
  if (k < (L.trial ? 2 : OWN_TURNS) + 1) return { say: k < 2 ? 'Now ask for one sentence of the student\'s own, about their life, with today\'s rule, and wait.' : k === 2 ? `${fix} Then ask for one more, about something else; this time let it be a question or a sentence with "not".` : `${fix} Then ask for one more, a longer one.` };
  if (!L.trial) return { step: true };
  return L.roleAt ? { say: `Go on: ${TRIAL_GOON.demo}.` } : { card: 'role' };
}
const toDo = (L, up) => up.n ? `call show_task with number ${up.n} (the number is for the call alone: do not say it aloud) and read that task out` : up.card ? `call show_card with ${up.card}` : up.part ? `call show_theory: part ${up.part} of ${L.th.parts.length} comes` : up.step ? 'call next_step' : '';
const nextTask = L => { const up = nextUp(L), x = toDo(L, up); if (up.step) L.stepOk = L.stage; return up.step && !L.trial ? 'Then wait for the answer: the app goes on to the next step after it.' : x ? `Then ${x}.` : up.say; };
// the same after an answer to a task: in a talk a question is not an exercise, the talk goes on about it
const onFrom = L => { const b = L.stage === 'speaking' ? beat(L) : null; return b ? b.now && b.run && b.run() || capital(b.say) : goOn(L); };
// What comes next is on its way already when the teacher hears how the answer was marked
function goOn(L) {
  if (L.trial) return nextTask(L);
  const up = nextUp(L), t = L.turn, off = t && !t.done && !L.fresh ? t.len + 5 : undefined, now = 'comes to the screen as you speak:';
  if (up.step) { L.stepOk = L.stage; return `Then: ${nextStep(L)}`; }
  if (up.n) { const it = showTask(L, up.n, off); return `Then the next task ${now} ${lowEn(readIt(it))} ${cardHolds(L, it)}`; }
  if (up.part) { showPart(L, up.part, off); return `Then part ${up.part} of the theory ${now} ${partText(L.th, up.part)}`; }
  const it = up.card ? materialCard(L, up.card, off) : null;
  if (it) { if (it.k !== 'talk') show(L, it, off); return `Then ${cardText(it)} ${now} ${lowEn(cardHow(it))} ${cardHolds(L, it)}`; }
  return up.card ? nextTask(L) : up.say;
}
// After a clear right answer the next task comes by itself: no silence between two tasks, and one message to Google less.
// Every third time the teacher asks for the reason first: that shows whether the rule is understood
function goOnTask(L) {
  const up = nextUp(L), t = L.turn, it = L.on;
  if (!up.n) return `${capital(praise(L))}. ${goOn(L)}`;
  if (++L.row % 3 === 0) { L.whyAt = Date.now(); return `${capital(praise(L))}, ${askWhy(it)}`; }
  const n = showTask(L, up.n, t && !t.done && !L.fresh ? t.len + 5 : undefined);
  return `${capital(praise(L))}, then at once the next task, it is on the screen: ${lowEn(readIt(n))} ${cardHolds(L, n)}`;
}
// a clear right answer is marked the moment it is written down; anything else waits for the teacher
const rightOnes = it => it.also && it.also.length ? ` Just as right: ${it.also.slice(0, 5).map(x => `«${x}»`).join(', ')}.` : '';
// has this very task been answered right before the student says so
const saidRight = (L, it) => L.log.some(e => e.r === 's' && (e.from || e.at) > it.at && answerParts(it, e.x).some(y => exactly(it, y)));
function autoCheck(L, x) {
  const it = L.on;
  // a correction that is repeated right
  if (it && it.k === 'fix' && x && !it.again && ` ${cmpNorm(x)} `.includes(` ${cmpNorm(it.correct)} `)) { it.again = true; cheer('ok'); }
  if (L.trial && L.clips && isTask(it) && !answered(it) && it.open && nEn(x) > 2) { it.said = x; return verdict(L, it, true, 'app'); }
  if (!isTask(it) || !x || answered(it) || it.open || !it.answer) return;
  const parts = answerParts(it, x);
  if (it.answers) { const set = parts.map(y => withHad(it, saidOptions(it, y))).find(y => allGood(it, y)); if (set) { it.sel = set; verdict(L, it, true, 'app'); } return; }
  const o = it.options.length ? parts.map(y => saidOption(it, y)).find(Boolean) : null;
  if (!(it.options.length ? o && cmpNorm(o) === cmpNorm(it.answer) : parts.some(y => exactly(it, y)))) return;
  if (o) it.picked = it.options.indexOf(o);
  verdict(L, it, true, 'app');
  followPlan(L, it);
}

// What the app can say of the words before the teacher answers them. Right is marked already (autoCheck); a wrong option and a missing article
// need nobody's judgement either: check is done here, and the teacher only says what came of it
function wordsMark(L) {
  // cut off in the middle: the teacher does not know by itself how much of its words was heard
  const c = L.utt && L.utt.cut, was = c && L.log.filter(e => e.r === 't').pop();
  return [was && was.x ? `The student began to speak while you were speaking and heard you only up to here: «${was.x.slice(-120)}».` : '', answerMark(L)].filter(Boolean).join(' ');
}
const APP_RIGHT = 'The app has compared the words: the answer is right, and the screen shows it. Do not call check, do not correct anything, go on as you were told.';
function answerMark(L) {
  const it = L.on, u = L.utt, x = u && u.text ? u.full : '', c = L.lastCheck;
  if (!x || u.redo) return '';
  if (c && c.by === 'app' && c.log === u.log && c.it.state === 'ok') return APP_RIGHT;
  if (!isTask(it) || it.k !== 'task' || answered(it) || it.open || !it.answer || it.answers || L.trial || /\?/.test(x) || Hear.cutOff(x)) return '';
  const o = it.options.length ? saidOption(it, x) : null;
  if (!(o ? cmpNorm(o) !== cmpNorm(it.answer) : plainSlip(it, x))) return '';
  L.toolAt = Date.now();
  turnNow(L).tools = true;
  const out = runTool(L, 'check', { correct: false, said: x });
  L.told = screenText(L);
  return `The app has called check itself, do not call it for this answer. ${out} ${L.told}`;
}

// a teacher that reads the words does not hear the tone they were said in
GAMES.mood.if = () => !Live.mind;
// The same ahead of time, while the student may still go on: what wordsMark is going to say of these words. Nothing is marked and nothing changes
// here. null: that is known only when the phrase is over
function foresee(L, raw) {
  const it = L.on, u = L.utt;
  if (!u || u.over || u.more || u.cut || (L.trial && L.clips)) return null;
  const r = Hear.heardText(raw, { voiced: Date.now() - u.at, barge: u.barge, teacher: L.lastSaid || '' }), x = r.text;
  if (r.why || !x || misheard(x) || Hear.cutOff(x)) return null;
  if (!isTask(it) || answered(it) || it.open || !it.answer) return '';
  const parts = answerParts(it, x);
  if (it.answers) return parts.some(y => allGood(it, withHad(it, saidOptions(it, y)))) ? APP_RIGHT : '';
  const o = it.options.length ? parts.map(y => saidOption(it, y)).find(Boolean) : null;
  if (it.options.length ? o && cmpNorm(o) === cmpNorm(it.answer) : parts.some(y => exactly(it, y))) return APP_RIGHT;
  return it.k === 'task' && !L.trial && !/\?/.test(x) && (it.options.length ? o : plainSlip(it, x)) ? null : '';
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
  show(L, it);
  paintStages();
  const set = said && it.answers ? saidOptions(it, said) : [], o = said && !it.answers ? optionOf(it, said) : null, ok = set.length ? allGood(it, set) : o ? cmpNorm(o) === cmpNorm(it.answer) : said && it.answer && !it.open && exactly(it, said) ? true : null;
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
  if (L.on === it && (L.front === it || L.fx.length || L.ahead.length)) return it;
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
  const at = i => Math.max(0, t.when(base + i) - 0.25), bye = earlyBye(L, win);
  if (bye >= 0 && steer(L, t, base + bye, notOver(L))) return;
  if (L.planDue && !L.planAt) { const m = PLAN_CUE.exec(win); if (m) showPlan(L, at(m.index)); }
  // a task that is already on its way comes exactly when it is read
  const f = isTask(L.on) ? L.fx.find(x => x.t === t && x.ahead) : null, c = f ? cueAt(win, L.on.prompt) : -1;
  if (c >= 0) { const was = f.off; for (const x of L.fx) if (x.t === t && x.off === was) { x.off = at(c); x.ahead = false; } }
  if (f || L.trial && L.stage === 'hello') return;
  // a recording or a story is being played: its words are no task and no card, though a question about it may begin the same way
  if (L.on && L.on.k === 'talk' && L.on.hush) return;
  // two tasks may begin with the same words («Послушай. Что это значит?»): the one on the screen is meant
  const same = isTask(L.on) && !answered(L.on) ? String(cueOf(L.on.prompt)) : '';
  for (let n = 1; n <= L.tasks.length; n++) {
    const it = L.taskCards[n];
    if (L.on === it && it || it && it.state === 'ok' || !told(L, L.tasks[n - 1]) || same && same === String(cueOf(L.tasks[n - 1].p))) continue;
    let i = cueAt(win, L.tasks[n - 1].p);
    if (i < 0 && L.tasks[n - 1].k === 'pick') { const at = L.tasks[n - 1].o.filter(o => o.split(' ').length > 2).map(o => cueAt(win, o)).filter(k => k >= 0); if (at.length > 1) i = Math.min(...at); }
    if (i >= 0) { if (!passOn(L, t, base + i)) showTask(L, n, at(i)); return; }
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
// The teacher goes on to another task while one is open. Nobody has answered it: the teacher comes back to it. The student has, and check
// was forgotten: the app marks what was said, and the talk goes on
// a sentence that is praised though its mistake is still in it: «He go to work», or the wrong sentence of the task itself read out once more
function stillWrong(it, x) {
  if (!x || !it.answer && !it.open || it.kind === 'draw') return '';
  if (it.kind === 'fix' && ` ${cmpNorm(x)} `.includes(` ${cmpNorm(it.prompt)} `)) return 'the student has only read the sentence with its mistake.';
  const right = ` ${cmpNorm(it.answer)} `, y = slipsIn(x).find(m => !right.includes(` ${cmpNorm(m.bad)} `));
  return y && !(it.answer && exactly(it, x)) ? `«${y.bad}» is wrong, it has to be «${y.good}».` : '';
}
const isPraise = x => /верно|правильно|отлично|молодец|супер|right|correct|good|great|exactly|perfect|well done/i.test(x) && !/не\s?верно|не\s?правильно|не совсем|почти|ошибк|not quite|almost|but /i.test(x);
function passOn(L, t, i) {
  const it = L.on;
  if (!isTask(it) || answered(it) || it.k === 'q' || it.left && L.saidAt > it.at) return false;
  if (L.saidAt <= it.at) return steer(L, t, i, `That task is not on the screen. The student sees ${cardText(it)}. Say nothing about the mix-up: read exactly this one aloud, then stop and wait.`);
  const e = lastS(L), x = e && e.at >= it.at ? e.x : '', o = x ? optionOf(it, x) : null, praise = t.text.slice(0, 200);
  if (o) it.picked = it.options.indexOf(o); else if (x) it.said = x;
  verdict(L, it, o ? cmpNorm(o) === cmpNorm(it.answer) : it.answer && exactly(it, x) || isPraise(praise) && !stillWrong(it, x), 'app');
  L.plan = null;
  return false;
}
// A task in the teacher's words: a sentence with a gap; when the gap is only heard as a pause, the choice of answers after it tells it
const PICK3 = /([\p{L}'’]{1,14}(?: [\p{L}'’]{1,14})?)\s*[,/]\s*([\p{L}'’]{1,14}(?: [\p{L}'’]{1,14})?)(?:\s*[,/]\s*(?:or\s+|или\s+)?|\s+(?:or|или)\s+)([\p{L}'’]{1,14}(?: [\p{L}'’]{1,14})?)\s*[?.!]/iu;
const WHICH = /вариант|како[йе] (?:\S+ )?(?:подход|встав|нуж|выб)|что (?:подходит|вставим|выберешь)|выбери|which (?:one|word|option)|choose|fill in|(?:word|что) (?:is )?(?:missing|пропущено)/i;
function spokenTask(win, over) {
  let m = /([^.!?…:;«»"“”\n]*_{2,}[^.!?…»"“”\n]*)([.!?…»"”]?)/.exec(win), soft = false;
  if (!m) { m = /((?:[A-Za-z][A-Za-z'’]*[ ,]+){0,6}(?:[A-Za-z][A-Za-z'’]*)?\s?(?:…|\.{3,4})\s?[A-Za-z][A-Za-z'’]*(?:[ ,]+[A-Za-z][A-Za-z'’]*){0,8})([.!?»"”]?)/.exec(win); soft = true; }
  if (!m || (!over && win.length - m.index - m[0].length < (soft ? 45 : 30))) return null;
  const rest = win.slice(m.index + m[0].length, m.index + m[0].length + 160), o = PICK3.exec(rest), opts = o ? o.slice(1).map(x => x.trim().toLowerCase()) : [];
  // three dots alone are only a pause in speech
  if (soft && !opts.length && !WHICH.test(rest)) return null;
  const p = (m[1].replace(/…|\.{3,}/, ' ___ ').replace(/\s+/g, ' ').trim() + (m[2] === '?' ? '?' : '.')).replace(/^[,\s–—-]+/, '');
  return norm(p.replace(/_/g, ' ')).split(' ').filter(Boolean).length < 2 ? null : { i: m.index, p, o: opts };
}
// is this the task on the screen, in the teacher's words
function sameTask(it, x) {
  const w = norm(`${x.p.replace(/_/g, ' ')} ${x.o.join(' ')}`).split(' ').filter(y => /[a-z]/.test(y)), card = new Set(norm(`${it.prompt} ${it.options.join(' ')} ${it.answer} ${it.hint} ${it.ru}`).split(' '));
  return !w.length || w.filter(y => card.has(y)).length / w.length >= 0.55;
}
// a task that is not on the screen gets a card of its own
// a sentence to translate or to put right that is only spoken: it stands on the screen as well
const SAY_IT = /(?:перевед|как (?:будет|сказать|ты скажешь)|скажи (?:это |мне )?по-английски|translate|how (?:do|would|can) (?:you|we) say)[^«"“„.!?]{0,60}[«"“„]([^»"”“«]{8,110})[»"”“]/iu, FIX_IT = /(?:найди ошибку|исправь|что (?:здесь |тут )?не так|find the mistake|correct (?:this|the) sentence)[^«"“„.!?]{0,60}[.:,]?\s*[«"“„]([^»"”“«]{8,110})[»"”“]/iu;
function quotedTask(win) {
  const a = SAY_IT.exec(win), b = a ? null : FIX_IT.exec(win), m = a || b, p = m ? m[1].trim() : '';
  return !m || (a ? !/[а-яё]{2}/i.test(p) : !/[a-z]{2}/i.test(p)) || p.split(/\s+/).length < 3 ? null : { i: m.index, p, o: [], k: a ? 'translate' : 'fix' };
}
function ownTask(L, t, win, at) {
  const x = spokenTask(win, t.over) || !L.trial && L.stage !== 'warmup' && quotedTask(win);
  if (!x || isTask(L.on) && !answered(L.on) && sameTask(L.on, x) || L.taskLog.some(y => sameAnswer(x.p, y.prompt)) || L.on && (L.on.k === 'talk' || L.pack && L.pack.scene && L.on.k === 'scene')) return;
  if (passOn(L, t, t.raw.length - win.length + x.i)) return;
  const it = taskCard({ k: x.k || (x.o.length === 3 ? 'choose' : 'fill'), p: x.p, o: x.o, a: '' }, 0, 0);
  L.taskLog.push(it);
  undoable(L, () => { L.taskLog = L.taskLog.filter(y => y !== it); });
  show(L, it, at(x.i));
}
function materialCard(L, card, off) {
  if (card === 'talk') return openTalk(L, off);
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
  end: L => `[The student wants to finish the lesson now. Call ${endTool(L)}, then sum up in one or two sentences what went well today and say goodbye.]`,
  twoLeft: L => `[Two minutes are left. Sum up in two or three sentences: ${broughtBy(L)}. The homework waits on their page right after the lesson. Then call ${endTool(L)} and say goodbye.]`,
  timeUp: L => `[The time is up. Call ${endTool(L)}, then say goodbye in one or two sentences.]`,
  resumed: '[The connection was lost for a moment and is back. Go on from the word where you stopped, without a remark about it.]',
  reopened: '[The connection was gone for a while and the student has come back to the same lesson. Welcome them back in three or four words, say in one short sentence what you were doing, and go on from exactly there. No greeting, no plan, nothing from the beginning.]',
  back: '[The student is back after a pause. Say in one short sentence where you stopped, and go on.]',
  noise: x => `[A noise cut you off; the student said nothing. Go on from where you stopped${x ? `: «…${x}»` : ''}. Do not start over.]`,
  trialDemo: L => `[It is time for the mini-lesson. ${startDemo(L)}]`,
  trialAsk: '[About two minutes are left: the step "questions". Finish the current point in one sentence, then ask in Russian whether the student has questions about you or the lessons, and wait. If there are none, tell them in two or three sentences how their lessons will go. Do not say goodbye yet: the app will tell you.]',
  trialBye: L => `[One minute is left. If the student has just asked something, answer in one sentence. Then sum up: one thing they did well today and one thing the lessons will help with. Name no level. Call ${endTool(L)} and say goodbye.]`,
  lang: L => `Keep to the languages of this lesson from this answer on, without a word about it. ${talkLang(levelNow(L) === 'P' ? 'A1' : levelNow(L))}`,
  long: 'Your last turn was too long: two or three short sentences, then the student speaks.',
  goOn: '[You stopped in the middle. Go on from the same place; if you were waiting for an answer, ask in other, shorter words.]',
  reply: x => `[The student said: «${x}», and there was no answer. Answer now.]`,
  unheard: '[The student has just said something, but it could not be made out. Ask them kindly and briefly to say it again.]',
  // another way each time: the same question asked again helps nobody. n: how often this student has gone silent
  silent: (s, n = 1) => `[The student has been silent for ${s} seconds. ${['Help gently: ask the same in simpler words, in Russian, and give the beginning of the answer.', 'Do not repeat the question: offer two ready answers to choose from, and let them say one.', 'Ask something that takes one word, about themselves, in Russian; then make one English sentence of it for them to repeat.', 'Say the answer yourself, kindly, let them only repeat it, and go on to something easier and livelier.'][(n - 1) % 4]} Never say your last sentence again.]`,
  short: '[Three answers of one word in a row: open questions do not work now. Do not ask «why» and do not ask for a long sentence. Offer a choice of two whole sentences and let them say the one that is true for them, or begin a sentence and let them finish it. Take something of their own life, with light humour.]',
  slip: (...a) => `Earlier the student said ${a.map(x => `«${x.said}»: it is «${x.correct}» (${x.note})`).join('; and ')}. It was not put right. Say the right ${a.length > 1 ? 'sentences' : 'sentence'} aloud in one short phrase, kindly, without asking to repeat, and go straight on.`,
  translate: x => `[The student asks for a Russian translation of your line: «${x}». Translate it briefly and go on.]`
};

// ---------- the lines to Google ----------
// The lesson goes over short lines (Live in voice.js). Each one knows its own step and gets the lesson so far in writing.
// A fresh one takes over when the step, the material or the language has changed, or when the talk on the line has become long.
const LINE_SEC = 50, LAST = 12; // seconds of sound on one line; how many of the last phrases the next one gets word for word
// a line knows the tools of the step it was opened for: the last one ends the lesson with a tool of its own
const endTool = L => { const ids = stageList(L).map(x => x[0]); return ids.indexOf(String(Live.tag || L.stage).split('|')[0]) === ids.length - 1 ? 'finish_lesson' : 'stop_lesson'; };
const stepAfter = L => { const ids = stageList(L).map(x => x[0]); return ids[ids.indexOf(L.stage) + 1] || ''; };
function lineTag(L) {
  L.near = nextOpen(L);
  L.cl = !!L.trial && Clip.full(L);
  // the warm-up is only a talk: material that comes during it is told with the next step
  return [L.stage, L.cl, L.lesson.key, !!L.lesson.talk, L.stage === 'warmup' || !!L.pack, L.level, S.level, S.mix, wayOf('pace'), wayOf('fix'), wayOf('firm'), L.text].join('|');
}
// the same for our own server, which writes the setup there. old, th: what the numbers of the tasks begin with
const lineState = L => ({ stage: L.stage, near: L.near, cl: !!L.cl, level: L.level, mix: S.mix, set: { pace: wayOf('pace'), fix: wayOf('fix'), firm: wayOf('firm') }, text: L.text, part: L.thAt, th: !!L.th, old: L.tasks.filter(t => t.review).length, he: saysHe(ownWords(L)), key: L.lesson.key, talk: !!L.lesson.talk, ...(L.lesson.ask ? { ask: L.lesson.ask } : {}), ...(L.packOut ? { pack: L.pack } : {}) });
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
// Said in Russian to those who will be spoken to in Russian: a teacher that is asked in English begins its Russian with an accent
function kickoff(L) {
  const name = S.name ? ` по имени ${S.name}` : '', lv = levelNow(L), known = S.history.some(h => h.min >= 3), who = !S.name && !known;
  L.told = screenText(L);
  if (!L.trial && englishShare(lv) >= 70) return `[The lesson begins now.${L.text ? ' The student answers in writing today.' : ''} ${known ? `Greet ${S.name || 'the student'} warmly, like someone you know well, say that you are glad to see them` : `This is your first lesson together. Greet ${S.name || 'the student'}, say your name and that you are glad to meet them`}, and ask ${who ? 'what they are called and ' : ''}how they are. Two short sentences and nothing else yet. The screen is empty: they see only the captions of what you say.]`;
  return `[Урок начинается.${L.text ? ' Сегодня ученик отвечает письменно.' : ''} Поздоровайся с учеником${name} ${known && !L.trial ? 'тепло, как с хорошим знакомым, скажи, что тебе приятно снова его видеть' : 'тепло, назови своё имя, скажи, что приятно познакомиться'}, и спроси, ${who ? 'как его зовут и ' : ''}как у него дела${lv === 'A2' && !L.trial ? ': этот вопрос задай по-английски' : ''}. Две-три короткие фразы, больше пока ничего. На экране пусто, видны только субтитры твоей речи.]`;
}
// what the teacher does when the student has spoken
function onward(L) {
  const it = L.on;
  if (isTask(it) && !answered(it)) return `The student is about to answer the ${it.k === 'q' ? `question of the test on the screen${it.talk ? ', a talk: let them speak' : ''}: then call check first.` : `task on the screen: ${L.trial ? 'then call check first.' : 'the app tells you with it how to go on.'}`}`;
  L.coming = true;
  const b = beat(L);
  L.coming = false;
  return b && b.now ? 'After the coming answer: the app tells you what comes.' : b && b.say ? `After the coming answer: ${lowEn(b.say)}` : L.trial ? `Go on: ${TRIAL_GOON[L.stage] || TRIAL_GOON.demo}.` : '';
}
// the lesson so far, for a line that comes into the middle of it
function soFar(L) {
  const ids = stageList(L).map(x => x[0]), behind = ids.slice(0, ids.indexOf(L.stage)), T = L.th, test = L.stage === 'test' || L.stage === 'hello', done = st => L.taskLog.filter(x => x.k === 'task' && x.state === st).length;
  return `[${[`You are in the middle of the lesson: no greeting, no introduction, nothing twice. ${where(L)}`,
    behind.length ? `Behind you: ${behind.join(', ')}.${L.planAt && !L.trial ? ' The plan has been told.' : ''}` : '',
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
  if (Live.tag === tag && Live.sec < (Live.mind ? 280 : L.cl ? 14 : LINE_SEC) && !Live.rotate) return;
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
    const j = JSON.parse(await askText('sum', { was: L.sum, name: S.name, lines: old.map(e => `${e.r === 't' ? 'Teacher' : `Student${e.k ? ` (${e.k})` : ''}`}: ${dots(e.x).slice(0, 400)}`).join('\n') }));
    const x = String(j.sum || '').replace(/\s+/g, ' ').trim().slice(0, 1300);
    if (x) { L.sum = x; for (const e of old) e.sum = true; }
    if (!S.name && j.name) S.name = String(j.name).replace(/\s+/g, ' ').trim().slice(0, 40);
    const facts = Array.isArray(j.facts) ? j.facts.slice(0, 3) : [];
    if (facts.length && await loadScript('me.js').then(() => 1, () => 0)) for (const y of facts) keepFact(L, String(y || '').replace(/\s+/g, ' ').trim().slice(0, 160));
    if (!L.trial) await loadScript('pen.js');
    if (!L.trial && !L.ended) readSlips(L, j.slips, old);
    save();
  } catch {} finally { L.summing = false; }
}
// The last phrases never leave the talk, so nobody would read them over: it is done when the lesson comes to its end, and again at the goodbye
async function readTail(L, at) {
  if (L.trial || L.tail === at) return;
  L.tail = at;
  const end = L.log.filter(e => e.x && !e.sum && (e.r === 's' || e.done)).slice(-26);
  if (end.filter(e => e.r === 's').length < 2) return;
  try {
    const j = JSON.parse(await askText('sum', { was: '', name: S.name, lines: end.map(e => e.r === 't' ? `Teacher: ${dots(e.x).slice(0, 90)}` : `Student${e.k ? ` (${e.k})` : ''}: ${dots(e.x).slice(0, 200)}`).join('\n') }));
    await loadScript('pen.js');
    if (!L.ended) { readSlips(L, j.slips, end); save(); }
  } catch {}
}
// The mistakes as somebody sees them who reads the talk over again: whole sentences, put right to the end. What the app has only guessed gives way
// to them; what the teacher has written on the board stays
function readSlips(L, list, old) {
  const heard = ` ${old.filter(e => e.r === 's').map(e => norm(e.x)).join(' ')} `, one = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
  for (const y of Array.isArray(list) ? list.slice(0, 4) : []) {
    const m = { said: one(y && y.said, 160), correct: one(y && y.correct, 160), note: one(y && y.note, 90), app: 1 };
    // «I think I'm working is correct»: words about a task, not the student's own sentence
    if (/\b(?:is|are) (?:the )?(?:correct|right|wrong)\b|\bthe (?:right |correct )?answer is\b/i.test(m.said)) continue;
    if (!m.said || !m.correct || norm(m.said) === norm(m.correct) || cmpNorm(m.said) === cmpNorm(m.correct) || !heard.includes(` ${norm(m.said)} `) || !wordDiff(m.said, m.correct)) continue;
    const same = L.mistakes.filter(x => sameSlip(x, m));
    if (same.some(x => !x.app)) continue;
    if (same.length) L.mistakes = L.mistakes.flatMap(x => x === same[0] ? [{ ...m, ...(x.w ? { w: 1 } : {}) }] : same.includes(x) ? [] : [x]); else if (L.mistakes.length < 16) L.mistakes.push(m);
  }
  noteFixes(L);
}
// a fact is kept once: the same thing in other words or in English is not a second one, and what says more takes the place of the shorter one.
// The words are compared by factsOf of the profile
function keepFact(L, f) {
  if (norm(f).length < 4 || !/[а-яё]/i.test(f)) return;
  const all = [...S.mem.facts, { x: f, at: Date.now() }], g = factsOf(all).find(o => o.all.includes(f));
  if (!g || g.x !== f || S.mem.facts.some(x => x.x === f)) return;
  S.mem.facts = all.filter(x => x.x === f || !g.all.includes(x.x)).slice(-40);
  L.facts = [...L.facts.filter(x => !g.all.includes(x)), f];
}
// The teacher slips into the wrong language now and then: it reads once more which one is for what. «Speak English», «speak Russian» threw it
// from one end to the other
function langWatch(L) {
  const lv = levelNow(L), now = Date.now(), last = L.log[L.log.length - 1];
  if (L.enOnly && last && last.r === 't' && /[а-яё]{3}/i.test(last.x) && now - (L.langAt || 0) > 20000) { L.langAt = now; L.notesTo.push(EN_ONLY); return; }
  if (lv === 'P' || L.stage === 'test' || now - (L.langAt || 0) < 150000) return;
  const list = L.log.filter(e => e.r === 't' && e.x && e.at > (L.langAt || 0)).slice(-4);
  if (list.length < 4) return;
  // sentences of the cards are English at every level: they are left out
  const cards = new Set(L.boards.slice(-8).flatMap(x => norm([x.prompt, x.answer, x.said, x.correct, x.example, ...(x.options || []), ...(x.lines || []), ...(x.words || []).map(w => w.en)].filter(Boolean).join(' ')).split(' ')));
  const w = list.flatMap(e => norm(e.x).split(' ')), en = w.filter(y => /[a-z]/.test(y) && !cards.has(y)).length, ru = w.filter(y => /[а-яё]/.test(y)).length, off = en + ru < 40 ? 0 : 100 * en / (en + ru) - englishShare(lv);
  if (off > 35 || off < -40 && L.stage !== 'new') { L.langAt = now; L.notesTo.push(MSG.lang(L)); }
}
// what is to be told with the next message or phrase
const notesNow = L => L.notesTo.splice(0).map(x => typeof x === 'function' ? x() : x).filter(Boolean);

// ---------- messages from Google ----------
function onMessage(x) {
  let m = x;
  if (typeof x === 'string') try { m = JSON.parse(x); } catch { return; }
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
  if (first) { if (u) u.done = true; Clip.load(L); say(L, kickoff(L)); }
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
    // the tone the teacher has chosen for what comes now
    if (sc.outputTranscription && sc.outputTranscription.tone) t.tone = sc.outputTranscription.tone;
    // the words of a message begin with its sound
    if (said) { const n = again(L, t, said); t.shut = n === true; if (!t.shut) { t.expect(isTask(L.on) && !answered(L.on) && /_{2,}/.test(L.on.prompt) ? L.on.prompt : ''); t.say(n || said); } }
    // an app note the teacher started to read aloud is not heard
    const open = t.raw.lastIndexOf('[') > t.raw.lastIndexOf(']');
    for (const d of auds) Live.sec += secOf(d.data);
    if (!t.shut && !open) for (const d of auds) Snd.add(t, d.data, d.mimeType);
    if (said && !t.shut) { spot(L, t); letGo(L, t); paintCaps(); }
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
  // a phrase for the ear is said twice on purpose
  try { if (!(isTask(L.on) && L.on.say && !answered(L.on))) Snd.once(t); } catch (e) { console.error(e); }
  t.time();
  spot(L, t);
  if (t.held && !t.len) t.held = false;
  // praised in the first lesson: the answer was right in other words than the app knows
  if (L.arm && !t.tools && isTask(L.on) && !answered(L.on) && L.saidAt > L.on.at && isPraise(t.text.slice(0, 200))) { if (L.on.answers) L.on.sel = goodSet(L.on); else if (L.on.options.length) L.on.picked = L.on.options.findIndex(o => cmpNorm(o) === cmpNorm(L.on.answer)); verdict(L, L.on, true, 'app'); }
  const p = L.plan;
  // praised, and the reason is asked for: the answer was right in other words than the app knows
  if (p && p.why && p.it === L.on && !answered(p.it) && L.saidAt > p.it.at && !t.tools && isPraise(t.text.slice(0, 200))) { const e = lastS(L); if (e && !p.it.options.length) p.it.said = e.x; verdict(L, p.it, true, 'app'); followPlan(L, p.it); }
  // the rest was named in other words («мой брат»), and the teacher has said that now it is all
  const n = L.on;
  if (isTask(n) && n.answers && n.state === 'try' && L.saidAt > n.doneAt && !t.tools && isPraise(t.text.slice(0, 200)) && /теперь (?:вс[её]|правильно)|вс[её] (?:верно|правильно)|\b(?:both|all) (?:are |of them )?(?:right|correct)|\bnow it(?:'s| is) (?:right|correct)/i.test(t.text)) { n.sel = goodSet(n); verdict(L, n, true, 'app'); followPlan(L, n); }
  spokenCalls(L, t);
  freshen(L);
}
// A tool that was written out as words (<call: check{…}>) was never called, and the student sits in silence: the app does what was meant
function spokenCalls(L, t) {
  // a correction written as a bare note: {"correct": "…", "note": "…", "said": "…"}
  const j = t.told ? null : /\{[^{}]*"correct"[^{}]*\}/.exec(t.raw.slice(t.gen));
  if (j) try { const a = JSON.parse(j[0]); if (a.said && typeof a.correct === 'string') { t.told = true; runTool(L, 'mark_mistake', a); return; } } catch {}
  const m = /<\s*(?:tool_?)?call[:\s]+([a-z_]+)\s*[({]([\s\S]*?)[)}]?\s*>?\s*$/i.exec(t.raw.slice(t.gen));
  if (!m || t.told || !TOOLS[m[1]]) return;
  t.told = true;
  const a = {};
  for (const x of m[2].matchAll(/([a-z_]+)["']?\s*[:=]\s*(?:"([^"]*)"|'([^']*)'|([^,{}]*?(?:,(?!\s*[a-z_]+\s*[:=])[^,{}]*)*))\s*(?=,|$)/gi)) a[x[1]] = (x[2] || x[3] || x[4] || '').trim();
  let out = '';
  try { out = String(runTool(L, m[1], a) || ''); } catch (e) { console.error(e); }
  if (!out) return;
  if (t.text) L.notesTo.push(out); else say(L, () => `[${out}]`);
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
  n.put = L.putNext;
  L.putNext = null;
  for (const run of L.ahead.splice(0)) L.fx.push({ t: n, off: run.off || 1.2, run, led: true, ahead: !!run.off });
  n.held = Date.now() < L.holdUntil;
  paintCaps();
  return n;
}
// where the word number n begins
function cutAt(x, n) { let k = 0; for (const m of x.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu)) if (k++ === n) return m.index; return x.length; }
// the same words again, with nothing said or asked in between: they are skipped until something new comes.
// true: nothing of it is heard; words: only these are new
// b goes the way a went, word by word; a word heard otherwise («___», «...», «hmm») does not matter
function follows(a, b) {
  const A = a.split(' '), B = b.split(' ').filter(Boolean);
  let p = 0, hit = 0;
  B.forEach((w, j) => { for (let k = p; k < Math.min(A.length, p + 3); k++) if (A[k] === w || j === B.length - 1 && A[k].startsWith(w)) { hit++; p = k + 1; return; } });
  return B.length > 0 && hit / B.length >= 0.85;
}
// the first words of a repeat may stand in the captions already
const unsay = (t, i) => { if (i < t.raw.length) { t.raw = t.raw.slice(0, i); t.marks = t.marks.filter(m => m.i < i); t.read(); } };
function again(L, t, said) {
  // a phrase for the ear is said twice on purpose
  if (isTask(L.on) && L.on.say && !answered(L.on)) return false;
  // a whole answer that begins once more in one breath: the second one is not heard
  if (!t.rep) {
    const x = t.raw.slice(t.gen) + said, w = norm(x), k = w.length > 70 ? w.indexOf(w.slice(0, 32), 32) : -1;
    // or only its last sentence, said to the student and said again. An English one may be meant so: «listen and repeat»
    const all = [...x.matchAll(/[^.!?…]+[.!?…]*/g)].filter(m => /[\p{L}\p{N}]/u.test(m[0])), end = all[all.length - 1], prev = all[all.length - 2], a = prev ? norm(prev[0]) : '', b = end ? norm(end[0]) : '';
    const one = !(k > 0) && a.split(' ').length > 5 && b.split(' ').length > 4 && (/^[а-яё]/.test(b) || /^(?:draw|press|write|type|choose|pick|now|which|look at|tell me) /.test(b) && !/\brepeat\b|\blisten\b|after me|\bsay\b|повтор|послушай|скажи/i.test(x)) && a.startsWith(b.slice(0, 20)) && follows(a, b);
    if (one || k > 0 && follows(w.slice(0, k), w.slice(k))) {
      const cut = t.gen + (one ? end.index + end[0].search(/\S/) : cutAt(x, w.slice(0, k).split(' ').filter(Boolean).length)), to = t.when(cut);
      t.rep = { x: x.slice(cut - t.gen), i: 0, was: one ? a : w.slice(0, k) };
      // the end of the first one and the beginning of the second may come in one piece
      if (cut > t.raw.length) t.say(said.slice(0, cut - t.raw.length)); else unsay(t, cut);
      if (to > 0 && to < t.len) Snd.trim(t, to);
      return true;
    }
  }
  if (!t.gen && !t.rep) return false;
  const was = t.rep && t.rep.was || norm(t.raw.slice(0, t.gen));
  if (t.rep) {
    t.rep.x += said;
    const a = was.slice(t.rep.i), y = t.rep.x, c = cutAt(y, a.split(' ').filter(Boolean).length);
    if (follows(a, norm(y))) return true;
    t.rep = null;
    // the repeat is over in the middle of a piece: what stands behind it is new
    return c < y.length && y.length - c < said.length && follows(a, norm(y.slice(0, c))) ? y.slice(c) : false;
  }
  const x = t.raw.slice(t.gen) + said, now = norm(x), i = now.length < 24 ? -1 : was.lastIndexOf(now.slice(0, 24));
  if (i < 0 || !follows(was.slice(i), now)) return false;
  t.rep = { x, i };
  Snd.trim(t, t.genAt);
  unsay(t, t.gen);
  t.gen = t.raw.length;
  return true;
}
// all of a turn has been heard, or it was cut off: its words go to the history, its cards to the screen
function settle(L, t) {
  runFx(L, t, Infinity);
  const cut = t.state === 'cut', x = (cut ? t.upTo(t.stopAt - 0.05) : t.text).trim(), show = x && cut && t.text.length > x.length + 1 ? x.replace(/[,.;:–—-]+$/, '') + '…' : x;
  // the plan, a scene, the level and the summary take their time
  if (x.length > 340 && !L.finishing && !['scene', 'map', 'level', 'sum', 'role'].includes((L.on || {}).k) && !(L.on && (L.on.hush || L.on.text)) && L.stage !== 'questions') L.notesTo.push(MSG.long);
  if (show) { if (!t.log) t.log = addLog('t', show); else t.log.x = show; t.log.turn = t; t.log.el = t.el || null; t.log.done = true; if (t.open) t.log.open = true; if (t.log.wantTr) translateEntry(t.log); else if (wayOf('tr') === 1) ownTr(L, t.log); }
  t.done = true;
  t.undo = [];
  L.lastEnd = Date.now();
  L.lastSaid = x || L.lastSaid;
  // the line has not heard what was recorded: it goes along with the next answer. A line that came later has it in writing
  if (t.clip) { const ws = Live.ws; L.notesTo.push(() => Live.ws === ws ? `You have just said yourself: «${show}».` : ''); }
  else if (!cut) langWatch(L);
  slipWatch(L, t);
}
// What the student said wrong and the teacher let pass: the app knows the plain mistakes itself (slipsIn). It goes into the report at once, and the
// teacher puts it right with the next answer; in a role-play it waits for the look back
const slipKey = m => norm(m.said).split(' ').filter(w => w.length > 1);
const sameSlip = (a, b) => { const x = slipKey(a), y = new Set(slipKey(b)); return x.length > 0 && x.filter(w => y.has(w)).length / Math.min(x.length, y.size || 1) >= 0.6; };
// Two mistakes in a row: the second one is not lost, it waits for the next answer. Two at a time at most, and nothing older than a minute and a half
function slipTell(L) {
  const now = Date.now(), left = (L.slipLeft || []).filter(x => now - x.at < 90000);
  L.slipLeft = left;
  if (!left.length || L.roleAt && !L.roleDone || L.finishing || L.ending || now - (L.slipAt || 0) < 12000) return;
  L.slipAt = now;
  L.notesTo.push(MSG.slip(...left.splice(0, 2).map(x => x.y)));
}
function slipWatch(L, t) {
  slipLook(L, t);
  // what the teacher has put right meanwhile is not said again
  if (t.text && L.slipLeft) { const told = ` ${norm(t.text)} `; L.slipLeft = L.slipLeft.filter(x => !told.includes(` ${norm(x.y.good)} `)); }
  slipTell(L);
}
function slipLook(L, t) {
  const e = lastS(L);
  if (!e || e.slips || !t.text || e.card || L.trial && !L.pack || e.at > Date.now()) return;
  e.slips = true;
  const told = ` ${norm(t.text)} `, role = L.roleAt && !L.roleDone;
  for (const y of slipsIn(e.x)) {
    const old = L.mistakes.some(m => sameSlip(m, y));
    const bad = new Set(norm(y.bad).split(' ')), fresh = norm(y.good).split(' ').filter(w => !bad.has(w)), done = fresh.length ? fresh.every(w => told.includes(` ${w} `)) : told.includes(` ${norm(y.good)} `);
    // the same kind of mistake once more: it is not written down twice, but the teacher does not let it pass either
    if (old) { if (!done && !role && !fixedOtherwise(t.text, y.bad, y.said)) (L.slipLeft = L.slipLeft || []).push({ y, at: Date.now() }); continue; }
    // the teacher has put it right in another way («I am work» → «I work»): a second version would only confuse. What the teacher has said is written down
    const own = !done && fixedOtherwise(t.text, y.bad, y.said);
    if (own) {
      if (own !== true) { L.mistakes.push({ said: y.said, correct: own, note: '', app: 1, ...(e.w ? { w: 1 } : {}) }); noteFixes(L); }
      continue;
    }
    L.mistakes.push({ said: y.said, correct: y.correct, note: y.note, app: 1, ...(e.w ? { w: 1 } : {}) });
    noteFixes(L);
    if (!done && !role) (L.slipLeft = L.slipLeft || []).push({ y, at: Date.now() });
  }
}
const FIXING = /(?:нужно|надо|лучше|правильн\S*|правильнее)[^.!?]{0,30}["«“']|(?:скажи|говорим|мы говорим|только)[^.!?]{0,25}["«“']|не забудь|нуж(?:ен|на|на форма|ны)|\b(?:we say|say|should be|it's better to say|better)\b[^.!?]{0,12}["«“':]/i;
function fixedOtherwise(text, bad, said = bad) {
  const stem = w => w.replace(/(?:ying|ies|ied)$/, 'y').replace(/(?:ing|es|ed|s|e)$/, ''), told = norm(text).split(' ').map(stem);
  const main = norm(bad).split(' ').filter(w => !/^(?:i|you|he|she|it|we|they|am|is|are|was|were|not|do|does|did|don't|to|a|the)$/.test(w)).map(stem).filter(w => w.length > 1);
  const has = x => { const W = norm(x).split(' ').map(stem); return main.some(w => W.includes(w)); };
  if (!FIXING.test(text) || !main.length || !main.some(w => told.includes(w))) return false;
  // the right sentence as the teacher says it, in quotes or after a colon
  const q = [...text.matchAll(/["“«]([^"”»«“]{4,90})["”»]|:\s*([A-Z][^.!?"«“:]{4,90})(?=[.!?]|$)/g)].map(m => (m[1] || m[2]).trim()).filter(x => !/[а-яё]/i.test(x) && x.split(/\s+/).length > 1 && has(x) && !` ${norm(x)} `.includes(` ${norm(bad)} `));
  const S = new Set(cmpNorm(said).split(' ')), hits = x => cmpNorm(x).split(' ').filter(w => S.has(w)).length;
  return q.sort((a, b) => hits(b) - hits(a))[0] || true;
}
// «скучно», «слишком легко», «это уже было»: the lesson changes even when the teacher only says sorry. A word or two again and again: other questions
const TOO_EASY = /скучно|слишком (?:легк|прост|элементарн)|(?:очень|совсем) (?:легкие|лёгкие|простые) (?:задан|вопрос)|\btoo (?:easy|simple|basic|elementary|primitive)\b|\b(?:lesson|tasks?|exercises?|drills?|this) (?:is|are) (?:so |very |quite |rather )?(?:boring|easy|basic|elementary|redundant|insulting|beneath)\b|(?:harder|more (?:challenging|difficult|advanced|complex)) (?:tasks?|exercises?|questions?|material|topics?)|something (?:harder|(?:more )?(?:challenging|difficult|advanced))|(?:по)?сложнее/i;
// in an answer to a task the same words must be about the lesson itself, not a part of the answer
const ABOUT_US = /\b(?:for me|my level|level|lesson|tasks?|exercises?|drills?|questions?|grammar)\b|для меня|уров(?:ень|ня)|задан|урок|упражнен/i;
const TOO_HARD = /слишком (?:сложн|трудн)|\btoo (?:hard|difficult)\b|(?:дай|можно|давай)[^.?!]{0,20}(?:полегче|попроще)/i;
// the warm-up and the review are for the student: one who asks to go past them does so, without a proof
const GO_PAST = /\bskip\b|\b(?:move|jump|go) (?:straight |right |ahead |on )*to (?!the (?:shop|park|cinema|office)|work\b|bed\b)[^.?!]*\b(?:grammar|topic|new material|advanced|harder|practice|instead)\b|\breview is (?:\w+ )?(?:redundant|useless|unnecessary)|(?:пропусти|давай(?:те)? (?:сразу|без повтор)|(?:сразу|быстрее) к (?:делу|теме|новому)|повторени\S* не нужн|не (?:хочу|надо) повтор)/i;
// «я не могу сейчас слушать», «нет звука»: tasks for the ear make no sense then. «Не расслышал» is only a wish to hear it once more
const NO_SOUND = /(?:нет|без|пропал)\s+звука?(?![а-яё])|звук\S* (?:нет|не\s?работает|выключен\S*|пропал)|не (?:могу|получится)(?: \S+){0,2} (?:слушать|послушать)|\bno sound\b|\b(?:can'?t|cannot|can not) listen\b/i;
function noEar(L, x) {
  const it = L.on;
  if (!NO_SOUND.test(x) || !isTask(it) || !it.say || answered(it)) return false;
  it.left = L.noEar = true;
  L.notesTo.push(`The student has no sound now: that does not matter, say so in two words. Leave the task for the ear and do not write its phrase out. ${goOn(L)}`);
  return true;
}
const HAD_IT = /(?:это|такое|такой|этот|вопрос|задани\S*|предложени\S*) (?:уже |только что )?(?:был[оаи]?|делали|разбирали|спрашивал\S*|говорил\S*)(?![а-яё])|(?:опять|снова) (?:то же|тот же|одно и то же|это же)|ты повторяешься|\byou(?:'ve| have)? (?:already|just) (?:asked|said|gave|did)|\bwe(?:'ve| have)? (?:already|just) (?:did|done|had|discussed)|\bthe same (?:task|question|sentence|exercise)\b|\byou (?:are |keep )?repeat/i;
const NO_RU = /\b(?:stop|avoid|quit)\b[^.?!]{0,40}\brussian\b|\bno more russian\b|\bno russian(?: words)?(?:,? please)?\s*(?:[.!?,]|$)|\bwithout (?:any )?russian\b|\bdon'?t (?:mix|use|speak) [^.?!]{0,20}\brussian\b[^.?!]{0,12}\b(?:to|with) me\b|\b(?:speak|talk|explain)\b[^.?!]{0,25}\bonly (?:in )?english\b|\bonly (?:in )?english,? please\b|без русского|(?:говори|говорите|объясняй|объясняйте|давай|давайте)[^.?!]{0,20}только (?:по-английски|на английском)|не говорите? со мной по-русски/i;
const RU_BACK = /\b(?:in|speak|use) russian(?:,? please)?\s*(?:[.!?]|$)|по-русски|на русском/i;
// a question or a wish said over a task is not an answer to it: its mistakes are looked at, too
const ASKED_OVER = /^(?:(?:oh|ok|okay|and|but|so|sorry|teacher|yes|no|well)[ ,.!]+)*(?:(?:why|what|how|where|when|who|can (?:i|you)|could you)\b[^?]*\?|i want\b)/i;
function moodOf(L, e, task) {
  const x = e.x, w = nEn(x) + (x.match(/[а-яё]{2,}/gi) || []).length;
  // a beginner gets more English, but not English alone: they would not follow
  if (NO_RU.test(x) && !L.enOnly) {
    if (['A0', 'A1'].includes(L.level || L.lesson.level)) L.notesTo.push(changePlan(L, 'more_english'));
    else { L.enOnly = true; L.notesTo.push(EN_ONLY); }
  } else if (L.enOnly && !NO_RU.test(x) && RU_BACK.test(x)) L.enOnly = false;
  if (L.trial) trialFit(L, x);
  if (L.trial || L.stage === 'warmup' && w < 3) return;
  if (!L.trial && !L.past && ['warmup', 'review'].includes(L.stage) && GO_PAST.test(x)) {
    L.past = true;
    L.notesTo.push(() => ['warmup', 'review'].includes(L.stage) && stageList(L).some(q => q[0] === 'new') ? `The student has asked to leave out the review, and so it is. Agree in two or three words, without defending it. ${stepOn(L, 'new')}` : '');
  }
  noEar(L, x);
  if (HAD_IT.test(x)) { const it = L.on; if (isTask(it) && !answered(it) && it.k !== 'q') it.left = true; L.notesTo.push('The student is right: this was there already. No excuses: leave it and bring something new, about something else.'); }
  else if (TOO_EASY.test(x) && (!task || ABOUT_US.test(x))) {
    if (L.ease < 1) { setEase(L, L.ease + 1); L.notesTo.push(HARDER); } else if (Date.now() - (L.hardAt || 0) > 150000) { L.hardAt = Date.now(); L.notesTo.push(HARDEST); }
  }
  else if (TOO_HARD.test(x) && (!task || ABOUT_US.test(x)) && L.ease > -1) { setEase(L, L.ease - 1); L.notesTo.push(EASIER); }
  L.shorts = !task && w < 3 ? (L.shorts || 0) + 1 : 0;
  if (L.shorts >= 3) { L.shorts = 0; L.notesTo.push(MSG.short.replace(/^\[|\]$/g, '')); }
}
const nEn = x => (String(x || '').match(/[a-z]{2,}(?:['’][a-z]+)?/gi) || []).length;
// the student never hears it: it is as if the teacher had not said it
function dropTurn(L, t) {
  Snd.cut(t);
  L.ahead.unshift(...L.fx.filter(x => x.t === t && x.led).map(x => x.run));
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
// pic: a picture the teacher looks at, as JPEG in base64. mine: these are the student's own words, so what comes after them goes along
function say(L, text, pic, mine) {
  const t = L.turn, u = L.utt;
  // a phrase that has just begun gives way: the student tapped or typed instead
  if (u && !u.over) { if (L.ear) L.ear.drop(); u.over = true; if (u.sent) Live.end(); }
  if (t && !t.over) L.dropping = Date.now();
  if (t && !t.done) { if (t.held || Snd.at(t) < 0.15) dropTurn(L, t); else stopTurn(L, t); }
  L.fresh = true;
  L.putNext = null;
  L.mute = false;
  L.holdUntil = 0;
  L.waitSince = Date.now();
  if (u) u.done = true;
  if (typeof text === 'function') text = text();
  if (!text) { L.waitSince = 0; return false; }
  const next = mine ? lead(L, false) : '', s = screenText(L), note = [...notesNow(L), s !== L.told && !text.includes(s) ? s : '', next].filter(Boolean).join(' ');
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
    // the teacher who reads the words may think ahead while the student is silent
    hush: on => { if (S.L === L && Live.mind && L.utt && L.utt.sent && !L.utt.over) { Live.flush(); Live.send({ studella: { hush: on } }); } },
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
    if (heardIt) { u.cut = t; stopTurn(L, t); if (t.clip) note.push(...notesNow(L)); } else { if (t.clip) L.clipped = L.clipped.filter(x => x !== t.clip); dropTurn(L, t); }
  }
  L.fresh = true;
  L.putNext = null;
  L.mute = false;
  L.holdUntil = 0;
  L.waitSince = 0;
  const next = Live.ready ? u.cut && u.cut.clip && clipCut(L, u.cut) || lead(L, !(more && u0.log), more) : '', s = screenText(L);
  if (s !== L.told) { note.push(s); if (Live.ready) L.told = s; }
  note.push(next);
  const all = note.filter(Boolean);
  if (Live.ready) { u.sent = true; Live.begin(all.length ? `[${all.join(' ')}]` : ''); } else L.notesTo.push(...all);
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
  if (!u.log) { u.log = addLog('s', u.full); u.log.el = u.el || null; u.log.from = u.at; } else u.log.x = u.full;
  const n = L.utt;
  if (n !== u && n.more && n.before === u && !n.log) { n.log = u.log; if (!n.text) n.full = u.full; }
  u.log.at = now;
  L.saidAt = now;
  L.heardAt = now;
  L.confused = 0;
  seen(L, true);
  // what a phrase was: an answer to a task and the words of a role say nothing about the student's own life
  if (first) { const c = L.on, task = isTask(c) && !answered(c); if (!u.log.k) u.log.k = task ? 'answer to a task' : L.roleAt && !L.roleDone ? 'in a role-play' : ''; u.log.slips = task && !c.open && !ASKED_OVER.test(u.log.x); moodOf(L, u.log, task); }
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
  // the way on was told together with the noise, and the answer to it was never heard: it is told once more
  if (L.moved) { L.notesTo.push(`This still has to be said, with your next words: ${L.moved}`); L.moved = ''; }
  if (t && t.part) L.soft.push(MSG.noise(dots(t.text).split(' ').slice(-8).join(' ')));
  paintCaps();
}

// ---------- the teacher's tool calls ----------
function onToolCall(L, tc) {
  const calls = tc.functionCalls || [], out = [];
  if (!calls.length) return;
  const gone = deaf(L);
  // what comes after the answer is a new piece of speech: if it begins with the same words again, they are not heard twice
  if (!gone) { L.toolAt = Date.now(); const t = turnNow(L); t.tools = true; if (t.raw.length > t.gen) t.piece(); }
  for (const fc of calls) {
    let result;
    if (gone) result = 'cancelled: the student began to speak';
    else { try { result = String(runTool(L, fc.name, fc.args || {}) || 'ok'); } catch (e) { console.error(e); result = 'error: ' + e.message; } }
    const r = { id: fc.id, name: fc.name, response: { result: gone ? result : `${result} [${screenText(L)} ${where(L)}]` } };
    if (Live.compat > 0) r.scheduling = 'WHEN_IDLE';
    out.push(r);
  }
  if (!gone) { L.told = screenText(L); L.waitSince = L.waitSince || Date.now(); }
  Live.send({ toolResponse: { functionResponses: out } });
}
const TRUE = v => v === true || v === 'true';
const NO_IDEA = /(?:я )?(?:не знаю|не понимаю|не поняла?|не помню|без понятия|не могу)(?![а-яё])|\b(?:i )?(?:do not|don['’]?t) (?:know|understand|remember)\b|\bno idea\b/i;
// ---------- the lesson changes with the student ----------
// what: see change_plan in tutor.js. The teacher calls it, or the student does it in the menu of the lesson
const HARDER = 'From now on ask for more: whole sentences of the student\'s own, less help, "why" after an answer. The simplest tasks are left out.';
const HARDEST = 'They say again that it is too easy, and they may be right. No excuses and no defence of the exercise. For the next two or three turns do not go back to it: ask for something demanding that needs today\'s topic and their own mind, one thing at a time: say the same in a formal letter and to a friend, defend an opinion, find a shade of meaning between two sentences. Be exact about every slip, however small.';
const EASIER = 'From now on take smaller steps: shorter sentences, more help and more Russian, one new thing at a time. The hardest tasks are left out.';
const setPace = n => { S.set = { ...S.set, pace: PACES[Math.max(0, Math.min(2, PACES.indexOf(wayOf('pace')) + n))] }; save(); };
function changePlan(L, what, topic = '') {
  const left = L.len - L.elapsed / 60000, list = stageList(L), i = list.findIndex(x => x[0] === L.stage), mixed = n => { S.mix = Math.max(-2, Math.min(2, (S.mix || 0) + n)); save(); return `Do it from the next sentence on, without a word about it. ${talkLang(S.level === 'A0' ? 'A0' : courseLevel() || L.lesson.level)}`; };
  if (what === 'more_russian') { L.enOnly = false; return mixed(-1); }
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
  // asked once: whoever has said that they go on is not asked again and again
  if (!L.stayAsked) { L.stayAsked = true; return `Do not answer it and do not discuss it. Ask in Russian whether they want to go on with the lesson or to stop for today, and wait. If they go on: ${back}`; }
  return `Do not discuss it, and do not offer to stop. Make one short English sentence of their own subject${L.lesson.rule ? ' with today\'s rule' : ''} and let them say it or finish it; then: ${back}`;
}
// how a card of the material is brought in
const CARD_HOW = {
  scene: 'Read its lines aloud in English, word for word as they stand on the card, like a short radio play. Then ask one simple question about it and wait.', role: 'Say in one sentence who you both are, then say your first line and wait.',
  rule: 'Explain it in your own words, two or three short sentences, then ask one short question to check it.', table: 'Point to one or two forms the student needs now, then let them use one.', words: 'Say each word once with its meaning, then let the student use two of them.'
};
// a beginner hears the English first and then what it was about, never the Russian alone
const cardHow = it => it.k === 'talk' ? capital(talkStep(S.L, 0)) : it.k === 'scene' && S.L && ['A0', 'A1', ...(S.L.trial ? ['A2'] : [])].includes(S.L.level || S.L.lesson.level) ? CARD_HOW.scene.replace('play. Then', 'play. Then say in one short Russian sentence what happens in it and') : CARD_HOW[it.k] || '';
const WANT_STOP = /законч|заканч|хватит|стоп|остановим|прекрат|заверш|на сегодня|(?:мне|нам) пора|устал|надо (?:идти|бежать)|не хочу|до свидания|\bstop|\bfinish|\benough|have to go|need to go|got to go|\btired|\bbye/i;
// The student has said in the talk what they skipped in the interview: now it is known. A name only when it was really heard
function keepTold(L, a) {
  const name = String(a.name || '').replace(/[^а-яёa-z '-]/gi, '').trim().slice(0, 40), low = x => x.toLowerCase().replace(/ё/g, 'е');
  if (!goalOf(S.goal) && TOLD_GOAL[a.goal]) S.goal = TOLD_GOAL[a.goal];
  if (!aimOf(S.aim) && aimOf(a.first)) S.aim = a.first;
  if (!S.name && name.length > 1 && L.log.some(e => e.r === 's' && low(e.x).includes(low(name).slice(0, 4)))) S.name = capital(name);
  save();
}
function runTool(L, name, a) {
  const str = (v, n = 300) => String(v == null ? '' : v).slice(0, n).trim(), arr = (v, n = 12) => Array.isArray(v) ? v.slice(0, n) : [];
  switch (name) {
    case 'start_lesson': {
      if (L.level) return 'The mini-lesson is on already: go on with it.';
      keepTold(L, a);
      return startDemo(L, a.level);
    }
    case 'show_task': {
      if (L.trial && !L.pack) return `There are no tasks before the mini-lesson. Finish getting to know the student, then call start_lesson.`;
      // a question has just been asked: the next task in the same breath would leave it without an answer
      if (L.whyAt > L.saidAt) { L.whyAt = 0; return 'Not yet: stop and wait for the answer of the student. The next task comes after it.'; }
      const n = Math.round(Number(a.number)) || 0, wait = justPut(L, n && L.taskCards[n]);
      if (wait && !(L.on && !L.on.n && sameAnswer(str(a.prompt), L.on.prompt || ''))) return wait;
      demoOn(L);
      if (n && L.tasks[n - 1]) { const it = showTask(L, n); return `${readIt(it)} ${cardHolds(L, it)}`; }
      const p = str(a.prompt);
      if (!p) return n ? `error: there is no task ${n}; today's tasks are 1 to ${L.tasks.length}. There are no others.` : 'error: give the number of a task.';
      const o = arr(a.options, 6).map(x => str(x, 80)).filter(Boolean), k = L.tasks.findIndex(t => sameAnswer(p, t.p));
      if (k >= 0) { const it = showTask(L, k + 1); return `${readIt(it)} ${cardHolds(L, it)}`; }
      if (isTask(L.on) && !answered(L.on) && sameAnswer(p, L.on.prompt)) return 'It is already on the screen. Wait for the answer.';
      if (a.by === 'draw' && L.taskLog.filter(x => x.kind === 'draw' && !x.n).length >= 2) return 'refused: there has been enough drawing today. Give a task to say or to write.';
      if (!L.trial) return `refused: tasks come only from the material. ${nextTask(L)}`;
      const it = taskCard({ k: o.length > 2 && manyOf(a.answer).length > 1 ? 'pick' : o.length > 1 ? 'choose' : a.by === 'write' || a.by === 'draw' ? a.by : 'answer', p, o: o.length > 1 ? o : [], a: str(a.answer, 200) }, 0, 0);
      L.taskLog.push(it);
      undoable(L, () => { L.taskLog = L.taskLog.filter(x => x !== it); });
      show(L, it);
      return readIt(it);
    }
    case 'check': {
      const n = Math.round(Number(a.number)) || 0, it = (n && L.taskCards[n]) || (isTask(L.on) ? L.on : null) || L.desk.find(isTask);
      if (!it) return 'There is no task on the screen. Put a task on the screen with show_task before you ask it.';
      L.plan = null;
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
      // a drawing that has not come cannot be right; told in words it can
      if (it.kind === 'draw' && !(it.pad && it.pad.shown) && nEn(text || said) < 4) return 'No drawing has come: you have seen nothing, so do not praise it. Say that the picture comes to you when they press the arrow under the sheet. If they cannot draw now, let them say in one English sentence what would be in it.';
      // «не знаю» is no answer, however kind the teacher is
      const lost = NO_IDEA.test(text || said) && nEn((text || said).replace(NO_IDEA, '')) < 2;
      if (lost) a = { ...a, correct: false };
      if (it.talk) { const all = L.log.filter(e => e.r === 's' && e.at > it.at).map(e => e.x).join(' '), lv = nEn(all.replace(NO_IDEA, '')) < 4 ? 'A0' : ['A0', ...LV].includes(a.level) ? a.level : ''; verdict(L, it, true, 'teacher', lv); return afterCheck(L, it); }
      // right or wrong is clear when the student picked one of the ready answers
      if (it.answers) {
        const a1 = saidOptions(it, text), set = withHad(it, a1.length ? a1 : saidOptions(it, said)), ok = set.length > 1 || !TRUE(a.correct) ? allGood(it, set) : true;
        it.sel = ok ? goodSet(it) : set;
        verdict(L, it, ok, 'teacher');
        return `${ok !== TRUE(a.correct) ? `The student named «${selText(it, set)}», and that is ${ok ? 'right' : 'wrong'}. ` : ''}${afterCheck(L, it)}`;
      }
      // what can be compared word by word is not left to the teacher's ear: right is right, and a missing article is a missing article
      const opt = it.answer ? optionOf(it, text, said) : null, slip = opt || it.open ? '' : plainSlip(it, text), sure = opt || it.open || !it.answer || !text ? null : answerParts(it, text).some(y => exactly(it, y)) ? true : slip ? false : null;
      const ok0 = opt ? cmpNorm(opt) === cmpNorm(it.answer) : sure != null ? sure : TRUE(a.correct);
      const bad = ok0 && !opt && !sure ? stillWrong(it, text) : '', ok = ok0 && !bad;
      if (opt) it.picked = it.options.indexOf(opt); else if (it.kind !== 'draw' && !(it.kind === 'write' && it.said)) it.said = text || said;
      // «Annie» was written down where the teacher heard the right option, «any»: the student reads what they have said
      if (!opt && ok && it.options.length > 1 && it.answer && u && u.log && text.split(/\s+/).length <= it.answer.split(/\s+/).length + 1) { it.picked = it.options.indexOf(it.answer); it.said = ''; u.log.x = `${capital(it.answer)}.`; paintCaps(); }
      if (ok && !it.tries && cameLate(L, it)) it.late = true;
      verdict(L, it, ok, 'teacher');
      if (slip) return `Marked${it.state === 'try' ? ' as a first try' : ' wrong'}. Say this in Russian, nothing else about the mistake: «${slip}». Then let the student say the whole sentence once, and wait.`;
      if (sure && !TRUE(a.correct)) return `The app has compared the words: «${text}» is right. Do not correct it. ${afterCheck(L, it)}`;
      return `${bad ? `It is not right yet: ${bad} ` : ''}${opt && ok !== TRUE(a.correct) ? `The student said «${opt}», and that is ${ok ? 'right' : 'wrong'}. ` : ''}${afterCheck(L, it)}`;
    }
    case 'take_back': {
      const u = L.utt, m = u && u.text ? misheard(u.full) : null, said = str(a.said, 160);
      if (u && u.redo) return 'The app has taken it back already: follow its last message.';
      if (u) u.redo = true;
      clearTimeout(L.redoT);
      return takeBack(L, said && !(misheard(said) || {}).sure ? said : m ? m.rest : '');
    }
    case 'show_theory': {
      const T = L.th;
      if (!T) return 'There is no theory for this topic: explain it with show_rule and show_table.';
      const n = Math.round(Number(a.part)) || 0, back = n > 0 && n <= L.thAt, k = back ? n : L.thAt + 1;
      if (k > T.parts.length) return `All ${T.parts.length} parts have been shown. ${nextTask(L)} To show one again give its number.`;
      if (L.stage !== 'new' && !back && ['warmup', 'review'].includes(L.stage)) return `Not yet: the theory comes in the step "new". Go on now: ${stepIdeas(L, L.stage)}.`;
      { const wait = justPut(L, L.thCards[k]); if (wait) return wait; }
      showPart(L, k);
      return back ? `Part ${k} is on the screen once more: «${bare(T.parts[k - 1].t)}». Answer the student's question about it in one or two sentences, with a new example, and go on. ${nextTask(L)}` : partText(T, k);
    }
    case 'show_card': {
      // the rule is taught part by part first; as one card it comes afterwards
      if (a.card === 'rule' && L.th && !L.thAt) return runTool(L, 'show_theory', {});
      if (!L.pack) return L.trial ? 'There is no material before the mini-lesson. Do not mention any card.' : 'The material is not ready yet. Do not mention any card.';
      // the warm-up is only a talk: the cards of the new topic come in their step
      if (!L.trial && L.stage === 'warmup') return `Not yet: this card comes later in the lesson, do not mention it. Now only talk: ${stepIdeas(L, 'warmup')}.`;
      { const p = L.turn && L.turn.put, wait = p && p.k === a.card ? '' : justPut(L); if (wait) return wait; }
      demoOn(L);
      if (a.card === 'talk') {
        const n = L.bit ? nth(L, L.bit.at) : 0, step = L.bit && !/card with talk/.test(L.beat) ? talkStep(L, n) : '';
        if (L.trial || L.stage !== 'speaking' && !Acts.due(L) || L.roleAt && !L.roleDone) return 'Not now: there is no such card yet. Do not mention it and go on.';
        if (step) return `Not yet: the part on the screen is not over. ${capital(step)}`;
      }
      const it = materialCard(L, String(a.card || ''));
      if (!it) return `There is no such card. ${cardsLeft(L)} Do not mention it.`;
      if (it.k !== 'talk') show(L, it);
      return it.k === 'goal' ? 'Say it in one sentence of your own, once.' : `${cardHow(it)} ${cardHolds(L, it)}`;
    }
    case 'show_rule': {
      { const wait = justPut(L); if (wait) return wait; }
      demoOn(L);
      const it = { k: 'rule', title: str(a.title, 120), lines: arr(a.lines, 6).map(x => str(x, 200)).filter(Boolean), example: str(a.example, 200), hook: str(a.hook, 160) };
      if (!it.title || !it.lines.length) return 'error: a title and lines are needed, so nothing was shown.';
      show(L, noted(L, it));
      return 'The rule is on the screen.';
    }
    case 'show_table': {
      { const wait = justPut(L); if (wait) return wait; }
      const it = { k: 'table', title: str(a.title, 120), cols: tableCols(a.columns), rows: tableRows(a.rows) };
      if (it.rows.length < 1 || it.cols.length < 2) return 'error: the table is empty, so nothing was shown. Give columns, and rows as strings with cells separated by " | ". Do not mention a table until it is on the screen.';
      demoOn(L);
      show(L, noted(L, it));
      return 'The table is on the screen.';
    }
    case 'show_words': {
      { const wait = justPut(L); if (wait) return wait; }
      const w = (typeof a.words === 'string' ? a.words.split(/\n|;\s*/).slice(0, 12) : arr(a.words, 12)).map(wordOf).filter(x => x.en);
      if (!w.length) return 'error: no words were given, so nothing was shown. Give a list of {en, ru}.';
      demoOn(L);
      const it = noted(L, { k: 'words', words: w });
      show(L, it);
      meanings(L, it);
      return `The words are on the screen. ${CARD_HOW.words}`;
    }
    case 'show_scene': {
      { const wait = justPut(L); if (wait) return wait; }
      const lines = (typeof a.lines === 'string' ? a.lines.split(/\n+/) : arr(a.lines, 7)).map(x => str(x, 220)).filter(Boolean).slice(0, 7);
      if (lines.length < 2) return 'error: the scene needs at least two lines, each "Name: English line", so nothing was shown.';
      if (++L.scenes > 4) return 'refused: there have been enough scenes today. Give a task, or let the student tell a short story themselves.';
      demoOn(L);
      show(L, noted(L, { k: 'scene', title: str(a.title, 80) || 'Сценка', lines, hook: '' }));
      return 'The scene is on the screen. Read it aloud, then ask one simple question about it.';
    }
    case 'mark_mistake': {
      if (L.stage === 'test') return 'Not during the test: do not correct the student now.';
      const f = { said: str(a.said, 200), correct: str(a.correct, 200), note: str(a.note, 200) }, m = L.mistakes[L.mistakes.length - 1], card = { k: 'fix', ...f }, e = lastS(L);
      if (!f.correct || (m && !m.app && norm(m.correct) === norm(f.correct))) return 'It is already on the screen.';
      if (f.said && !/[a-z]{2}/i.test(f.said)) return 'That was Russian, there is nothing to correct in it. Go on.';
      if (norm(f.said) === norm(f.correct) || /нет ошиб|без ошиб|вс[её] (?:отлично|верно|правильно|хорошо)/i.test(f.note)) return 'There is no mistake in it: say nothing about a mistake, praise it in a few words and go on.';
      // the app has written it down itself a moment ago
      L.mistakes = L.mistakes.filter(x => !(x.app && sameSlip(x, f)));
      if (e && e.w) f.w = 1;
      L.mistakes.push(f);
      noteFixes(L);
      L.lastFix = { m: f, it: card, at: Date.now() };
      undoable(L, () => { L.mistakes = L.mistakes.filter(x => x !== f); L.lastFix = null; noteFixes(L); });
      // an open task stays in front: the correction waits in its tab
      if (isTask(L.on) && !answered(L.on)) return 'Saved for the summary; the task stays on the screen.';
      if (justPut(L)) return 'Saved for the summary. One correction at a time: the student says the first one right.';
      show(L, card);
      later(L, () => cheer('near'));
      return 'The correction is on the screen. Say the right version and ask the student to repeat it.';
    }
    case 'next_step': return justPut(L) || nextStep(L);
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
      const item = { key: `${L.lesson.level}+${Date.now().toString(36)}`, level: L.lesson.level, t: str(a.title, 80), g: str(a.grammar, 120), v: str(a.vocabulary, 120), own: true, later: a.when === 'later', why: str(a.reason, 200) };
      if (!item.t || !item.g) return 'error: title and grammar are needed.';
      S.own.push(item);
      L.added.push(item);
      save();
      return `Added to the student's plan${item.later ? ', for later' : ': it is the next lesson'}.`;
    }
    case 'stop_lesson': case 'finish_lesson': {
      const left = L.len * 60000 - L.elapsed, last = !stepAfter(L), n = repliesOf(L, L.stepAt), no = why => {
        const t = L.turn;
        // a goodbye that has already begun is not heard to the end
        if (t && t.len && !t.done) Snd.trim(t, Snd.at(t));
        return why;
      };
      if (!L.ending && !L.timeUp && !L.finishing) {
        // a lesson never stops because the teacher thinks it is over: only its last step ends it, or the student's own wish, asked about once
        if (!last && left > 90000) {
          if (!L.stopAsked && !L.log.filter(e => e.r === 's').slice(-2).some(e => WANT_STOP.test(e.x))) return no(`Not yet: the student has not asked to stop. ${notOver(L)}`);
          if (!L.stopAsked) { L.stopAsked = Date.now(); return no('Not yet: ask in one short sentence whether they really want to stop now, and wait. If they do, call stop_lesson again; if not, go on with the lesson.'); }
        } else if (!last) { /* the last minute: a goodbye is in place whatever the step */ } else if (L.trial && left > 60000 && /\?\s*$/.test((lastS(L) || {}).x || '') && L.askedLast !== lastS(L)) {
          L.askedLast = lastS(L);
          // answered already, and no goodbye in it: what has been said stays, and is not said twice
          const x = L.turn && !L.turn.done ? L.turn.text : '';
          if (x.length > 25 && !BYE_SAID.test(x)) return 'Not yet: they have asked something, so wait for what they say to your answer. You have answered: say nothing more now.';
          return no('Not yet: the student has just asked something. Answer it in one or two sentences, ask whether there is anything else, and wait.');
        } else if (L.trial ? !n && left > 60000 : !L.summed && left > 100000) return no(`Not yet: ${L.trial ? 'first ask whether the student has questions about the lessons, and wait.' : `first ${lowEn(endBeat(L, Math.min(6, n + 1)).say)}`}`);
      }
      // the steps have their names only for the teacher: «мы завершили ==wrapup==»
      L.summary = str(a.summary, 700).replace(/==\s*(?:wrap-?up|warm-?up|review|new|practice|speaking)\s*==/gi, 'урок').replace(/(^|[^=])=([^=\n]{2,40})=(?!=)/g, '$1==$2==');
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
  // a plan that was not told in its step is not due any more: a word like «today» in a question must not bring it over the task
  const was = { stage: L.stage, stageAt: L.stageAt, stepAt: L.stepAt, extra: L.extra, planDue: L.planDue };
  Object.assign(L, { stage: st, stageAt: L.elapsed, stepAt: Date.now(), extra: 0, stepOk: '', planDue: false });
  undoable(L, () => { Object.assign(L, was); });
  later(L, paintStages);
}
// the mini-lesson of the trial begins with its first card
function demoOn(L) { if (L.trial && L.pack && L.stage !== 'questions') setStage(L, 'demo'); }
const STEP_IDEAS = {
  warmup: 'ask about the student\'s day, their plans, their work, or further about what they have just said',
  meet: 'get to know the student: their work or studies, why they learn English, what they enjoy; ask follow-up questions',
  review: 'go over the last lessons: their words, mistakes and homework, and ask the student to make sentences with them',
  new: 'go deeper: more examples from the student\'s own life, how the rule differs from a similar one, three sentences of the student\'s own, short questions that check understanding',
  practice: 'sentences of the student\'s own with today\'s words, each about another thing of their life: their town, their work, what stands around them',
  speaking: 'ask open questions on today\'s topic, do a short role-play, or ask the student to tell a short story with today\'s grammar',
  mend: 'take one more mistake of the talk (mark_mistake) and let the student say it right in a new sentence',
  wrapup: 'ask two or three quick questions on the main points of today'
};
const TRIAL_GOON = {
  hello: 'finish getting to know the student, then call start_lesson',
  demo: 'one more task on the same point, a little harder (show_task), or ask the student for a sentence of their own',
  questions: 'ask whether the student has more questions about the lessons'
};
const stepIdeas = (L, id) => id === 'new' && L.th && L.thAt < L.th.parts.length ? L.thAt ? `finish part ${L.thAt} of the theory with its tasks, then call show_theory for the next one` : 'call show_theory for the first part of the theory' : (id === 'warmup' && L.first ? STEP_IDEAS.meet : STEP_IDEAS[id]) || STEP_IDEAS.practice;
// the shortest time a step takes when its material is not over yet, in minutes of a 50-minute lesson
const STEP_MIN = { warmup: 3, review: 4, new: 6, practice: 7, speaking: 5, mend: 3 };
// When the step of now has had its time, in minutes. The clock is not a timetable: what one step saves goes to the exercises and to the talk, and a
// lesson that is late takes a little from every step. The end keeps its minutes
const PRACTICE = 1.3, END_MIN = 4.2;
function stepEnd(L) {
  const list = stageList(L), i = Math.max(0, list.findIndex(x => x[0] === L.stage)), id = L.stage, at = L.stageAt / 60000, plan = stepMin(L, id);
  if (i === list.length - 1) return L.len;
  const room = Math.max(1, L.len - END_MIN * L.len / 50 - at), k = room / list.slice(i, -1).reduce((n, x) => n + stepMin(L, x[0]), 0);
  return at + (i === list.length - 2 ? room : Math.min(plan * k, plan * (id === 'practice' || id === 'speaking' ? PRACTICE : 1))) + L.extra;
}
const stepDue = L => !L.trial && !L.finishing && !!stepAfter(L) && L.stage !== 'warmup' && L.elapsed / 60000 >= stepEnd(L) && nextOpen(L);
// all that the step holds has been done
function stepDone(L) {
  const all = f => L.tasks.every((t, i) => !f(t) || L.taskCards[i + 1] && answered(L.taskCards[i + 1])), k = nth(L, lastAt(L));
  return L.stage === 'review' ? all(t => t.review) && k >= OLD_TALK : L.stage === 'new' ? !!(L.pack || L.th) && !cardNext(L, ['scene', 'rule', 'table', 'words'].filter(x => !L.th || x === 'scene' || x === 'words')) && all(t => t.nw || t.th) && k > OWN_TURNS : false;
}
const partsLeft = L => L.th && L.stage === 'new' ? L.th.parts.length - L.thAt : 0;
// may the lesson go on to its next step now
function nextOpen(L) {
  const nx = stepAfter(L), min = L.elapsed / 60000;
  if (L.trial || !nx) return false;
  if (L.ending || L.timeUp || L.stepOk === L.stage) return true;
  // the beginning is over when the plan has been told
  if (L.stage === 'warmup') return !!L.planAt || min > stepMin(L, 'warmup') + 1.5;
  // the whole rule is told before the exercises on it begin
  if (partsLeft(L) && min - stepEnd(L) < 5) return false;
  return nx === 'wrapup' ? min >= L.len - END_MIN * L.len / 50 : stepDone(L) || min >= L.stageAt / 60000 + (STEP_MIN[L.stage] || 0) * L.len / 50;
}
function nextStep(L) {
  const nx = stepAfter(L), rest = partsLeft(L);
  if (!nx) return 'This is the last step.';
  if (!nextOpen(L) && L.stage === 'warmup') { L.planDue = true; return `Not yet: first tell what you will do today, the plan comes to the screen as you speak: ${mapText(L)}. Then ask whether they are ready to begin, and wait.`; }
  if (!nextOpen(L)) return rest ? `Not yet: ${rest} of ${L.th.parts.length} parts of the theory ${rest === 1 ? 'is' : 'are'} left.${L.elapsed / 60000 - stepEnd(L) > -2 ? ' There is little time for them: two sentences and one task for each.' : ''} ${nextTask(L)}` : `Not yet. Say nothing about steps or time. Go on now: ${stepIdeas(L, L.stage)}.`;
  const missed = rest ? `First say in one sentence each what is left of the theory: ${L.th.parts.slice(L.thAt).map(p => bare(p.t)).join('; ')}. ` : '';
  if (rest) L.thAt = L.th.parts.length;
  return missed + stepOn(L, nx);
}
// the lesson goes on to a step: its first card comes by itself, and the teacher hears what is on it
const MAP_SEC = 2.6;
function stepOn(L, st) {
  const t = L.turn, prev = L.stage, first = prev === 'warmup', off = !first && !L.trial && t && !t.done && !L.fresh && t.state !== 'cut' ? t.len + MAP_SEC : undefined;
  setStage(L, st);
  // between two steps the plan is seen for a moment: what is behind and what comes now
  if (off != null) { mapCard(L).just = prev; show(L, mapCard(L)); }
  const was = L.on;
  stageCards(L, st, off);
  // a step without a first card: the plan leaves by itself
  if (L.on === was && was && was.k === 'map') { L.on = null; if (t) t.put = null; laterSeen(L, () => { if (L.front === was) { L.front = null; paintBoard(); } }, off == null ? undefined : off + 2); }
  const it = L.on, open = isTask(it) && !answered(it), th = it && it.k === 'theory';
  return `The step "${st}" begins, go over to it in one short sentence. ${th || open || it && it.k !== 'map' && it.k !== 'sum' ? '' : stepText(L, st)} ${th ? partText(L.th, it.part) : open ? `Now this task: ${readIt(it)} ${cardHolds(L, it)}` : it && it.k !== 'map' ? `Now this card: ${cardHow(it)} ${cardHolds(L, it)}` : ''}`;
}
// the card a step begins with
function stageCards(L, st, off) {
  const pk = L.pack;
  if (L.trial) {
    if (st === 'questions') show(L, planCard());
    return;
  }
  if (st === 'wrapup') return show(L, { k: 'sum' }, off);
  if (st === 'review' && L.tasks.length && L.tasks[0].review) showTask(L, 1, off);
  if (st === 'new' && L.th && !(pk && pk.scene) && !L.thAt) showPart(L, 1, off);
  if (st === 'speaking') {
    const n = L.lesson.talk ? nextUp(L).n : 0;
    if (n) showTask(L, n, off); else if (pk && pk.role && !L.lesson.talk) show(L, roleCard(pk, L), off); else openTalk(L, off);
    return;
  }
  if (!pk) return;
  if (st === 'new' && (pk.scene || !L.th)) show(L, materialCard(L, pk.scene ? 'scene' : 'rule'), off);
  if (st === 'practice') Acts.mix(L);
  if (st === 'practice') { const rule = materialCard(L, 'rule'), k = L.tasks.findIndex((t, i) => !t.review && !t.th && !L.taskCards[i + 1]) + 1; if (rule && !L.desk.includes(rule)) show(L, rule, off); if (k) showTask(L, k, off); }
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
  // a few easy ones go with the rule at once, the others wait for the practice
  let quick = L.th ? 0 : 3;
  const more = (pk ? pk.tasks : []).map(t => ['choose', 'pick', 'fill'].includes(t.k) && quick-- > 0 ? { ...t, nw: true } : t);
  // what has a number already keeps it
  if (L.tasks.length) { L.tasks = [...L.tasks, ...more]; return; }
  L.tasks = [...(L.first || late || !stageList(L).some(x => x[0] === 'review') ? [] : reviewTasks()), ...theoryTasks(L.th), ...more];
}
// The theory of a lesson with all the page needs to draw it. Without it the lesson goes on as it did: the rule comes from the material
const theoryFor = ls => ls && ls.key && topicOf(ls.key) ? theoryOf(ls.key) ? Promise.resolve(theoryOf(ls.key)) : loadTheory(ls.level).then(() => theoryOf(ls.key), () => null) : Promise.resolve(null);
// Checked sentences of a topic as tasks. what: how many of each kind; had: the sentences the student has seen already
function fromBank(key, what, had = []) {
  const b = typeof bankOf === 'function' ? bankOf(key) : { tip: '', list: [] }, seen = new Set(had.map(norm)), list = mixed(b.list.filter(x => !x.o.includes('–') && !/^–/.test(x.a) && !seen.has(norm(saidWith(x)))));
  const take = (n, f) => { const out = []; for (let i = 0; i < list.length && out.length < n;) { const t = f(list[i]); if (t) { out.push(t); list.splice(i, 1); } else i++; } return out; }, gap = x => `${x.a}___${x.z}`;
  return [
    ...take(what.choose || 0, x => x.o.length > 2 ? { k: 'choose', p: gap(x), o: mixed(x.o), a: x.o[0], h: b.tip, ru: x.ru } : null),
    ...take(what.fill || 0, x => { const f = baseOf(x); return f && f !== x.o[0].toLowerCase() ? { k: 'fill', p: `${gap(x)} (${f})`, o: [], a: x.o[0], h: b.tip, ru: x.ru } : null; }),
    ...take(what.fix || 0, x => { const w = slipsOf(x)[0]; return w ? { k: 'fix', p: saidWith(x, w), o: [], a: saidWith(x), h: b.tip, ru: x.ru } : null; }),
    ...take(what.translate || 0, x => ({ k: 'translate', p: x.ru, o: [], a: saidWith(x), h: b.tip }))];
}
// While the last tasks are done the text model writes new ones: today's rule, today's mistakes, no sentence that was there before. Three times at most
const MORE = 3, MORE_AT = 4;
// two sentences about the same thing: most of the longer words of the shorter one stand in the other
const PLAIN = new Set('the and are was were for with his her their our your this that these those they she you has have had not does did will can now today usually always every day'.split(' '));
const mainWords = x => new Set(norm(x).split(' ').filter(w => w.length > 2 && !PLAIN.has(w)).map(w => w.length > 4 ? w.replace(/(?:ing|ed|es|s)$/, '') : w));
function alike(a, b) { const A = mainWords(a), B = mainWords(b), n = Math.min(A.size, B.size), k = [...A].filter(w => B.has(w)).length; return n > 1 && k / n > 0.65; }
function askMore(L) {
  const done = (t, i) => { const c = L.taskCards[i + 1]; return t.review || t.mix || c && (answered(c) || c.left || c.tries); };
  if (L.trial || !L.pack || L.pack.mine || L.pack.play || L.moreBusy || (L.mores || 0) >= MORE || L.tasks.filter((t, i) => !done(t, i)).length > MORE_AT || L.len * 60000 - L.elapsed < 420000) return;
  L.moreBusy = true;
  L.mores = (L.mores || 0) + 1;
  const pk = L.pack, own = L.lesson, full = t => /_{2,}/.test(t.p) ? fillIn(t.p, t.a).replace(/ \([^)]*\)$/, '') : t.k === 'translate' || t.k === 'fix' ? t.a : t.p;
  askText('more', { level: own.level, topic: own.t, rule: [pk.rule.title, ...pk.rule.lines].join(' ').slice(0, 700), words: pk.words.map(w => w.en).join(', ').slice(0, 300), ease: L.ease, wrong: L.mistakes.slice(-6).map(m => `${m.said} → ${m.correct}`).join('; ').slice(0, 700), had: L.tasks.map(full).slice(-40).join(' | ').slice(0, 2600) }).then(x => {
    const had = L.tasks.map(full), list = cleanTasks(JSON.parse(x).tasks).filter(t => !['draw', 'write'].includes(t.k) && !had.some(y => norm(y) === norm(full(t)) || alike(y, full(t))) && had.push(full(t)));
    if (S.L === L && !L.ended && L.lesson === own && list.length) { L.tasks.push(...list); paintTasks(); }
  }).catch(e => console.warn('more', e && e.message)).finally(() => { L.moreBusy = false; });
}
// the practice never runs dry: the number of the first of the new tasks, or 0
function moreTasks(L) {
  if (L.trial || !topicOf(L.lesson.key) || L.tasks.length > 40 || L.pack && L.pack.play) return 0;
  const more = fromBank(L.lesson.key, L.ease < 0 ? { choose: 2, fill: 1 } : L.ease > 0 ? { fix: 2, translate: 2 } : { choose: 1, fill: 1, fix: 1, translate: 1 }, L.tasks.map(t => /_{2,}/.test(t.p) ? fillIn(t.p, t.a).replace(/ \([^)]*\)$/, '') : t.a));
  if (!more.length) more.push(...mixTasks(L));
  return more.length ? L.tasks.push(...more) - more.length + 1 : 0;
}
// then today's rule is mixed with what the student has had before: the weakest of these topics first, two sentences of each
function mixTasks(L) {
  const lv = L.lesson.level + '.', had = L.tasks.map(t => t.mix).filter(Boolean);
  const keys = Object.entries(S.know).filter(([key, k]) => key.startsWith(lv) && key !== L.lesson.key && topicOf(key) && !had.includes(key) && (k.n || k.v >= FIRM)).sort((a, b) => a[1].v - b[1].v).map(x => x[0]);
  return had.length > 11 ? [] : keys.slice(0, 2).flatMap(key => mixed(fromBank(key, L.ease < 0 ? { choose: 2 } : { choose: 1, fill: 1, fix: 1, translate: 1 })).slice(0, 2).map(t => ({ ...t, mix: key })));
}
// The material when nobody has written it: our own theory, sentences of the tests and the words of the topic
async function ownPack(ls) {
  const T = theoryOf(ls.key);
  if (!T) return null;
  await Promise.all([loadSets().catch(() => {}), loadQuiz([ls.level]).catch(() => {})]);
  const tasks = [...fromBank(ls.key, { choose: 3, fill: 2, fix: 2, translate: 2 }),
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
  // the first lesson has not chosen its tasks yet: every level has as many
  const pend = (L.tasks.length ? L.tasks.filter((t, i) => !L.taskCards[i + 1]).length : L.trial ? DEMO.A1.tasks.length : 0);
  return { done: L.taskLog.filter(tried).length, all: L.taskLog.length + pend, pend };
}

// ---------- the conversation so far ----------
// w: written, not said aloud
function addLog(r, x, w) {
  const L = S.L, e = { id: 'e' + (++L.seq), r, x, at: Date.now(), ...(w ? { w } : {}) };
  L.log.push(e);
  if (L.log.length > 400) L.log.splice(0, L.log.length - 400);
  return e;
}
const BYE_SAID = /до (?:встречи|свидания|скорого)|увидимся|хорошего дня|good ?bye|see you/i;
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
const loadVad = () => vadBin || (vadBin = fetch(fileAt('vad.bin')).then(r => { if (!r.ok) throw new Error('vad'); return r.arrayBuffer(); }).catch(() => { vadBin = null; return null; }));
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
// everything a lesson knows, at its beginning. The show on the main page (preview.js) begins with the same
const blankLesson = (lesson, trial, text) => ({
  t: teacher(), lesson, len: trial ? 10 : LESSON, trial, first: !trial && !S.history.some(h => h.min >= 3), review: trial ? [] : S.parked.slice(0, 4),
  level: null, strengths: '', focus: [], summary: '', homework: '', next: '',
  // the screen: desk and on are what the teacher has put up, view and front what the student sees
  desk: [], on: null, view: [], front: null, peek: null, fx: [], told: '', boards: [], wins: [],
  pack: null, near: false, whyAt: 0, th: trial ? null : theoryOf(lesson.key), thAt: 0, thCards: {}, tasks: [], taskCards: {}, taskLog: [], asked: [], qCards: {}, tested: [], own: '', skipTest: false, q: 0, right: 0, wrong: 0, lastCheck: null, lastFix: null, redoT: 0,
  mistakes: [], words: [], parked: [], notes: [], facts: [], added: [],
  // how the lesson has changed with the student: run of right (+) or wrong (-) answers, what is asked of them, time added
  run: 0, row: 0, ease: 0, extra: 0, swaps: 0, scenes: 0, astray: 0, proofs: [], mastery: '', wished: false,
  // what the app has told the teacher to do next, and whether the plan has been told
  beat: '', beats: 0, stepOk: '', deck: null, bit: null, bits: [], coming: false, leading: false, ahead: [], lastCard: null, map: null, planAt: 0, planDue: false, putNext: null, roleAt: 0, roleDone: 0, steerAt: 0, stopAsked: 0, byeOk: null,
  // the talk
  turn: null, fresh: true, utt: null, log: [], seq: 0, holdUntil: 0, mute: false, dropping: 0, notesTo: [], sum: '', summing: false, sumAt: 0, langAt: 0, soft: [], softAt: 0, lastSaid: '', saidAt: 0, heardAt: 0, soon: [], soonAt: 0, dueAt: 0,
  stage: trial ? 'hello' : 'warmup', stageAt: 0, stepAt: Date.now(), nudged: [], live: false, elapsed: 0, t0: 0, tick: null, warned: trial, timeUp: false, ending: 0, finishing: 0, confused: 0,
  lastOut: 0, lastEnd: 0, lastIn: 0, actAt: Date.now(), toolAt: 0, waitSince: 0, kicks: 0, kickAt: 0, pokes: 0, pokeAt: 0, watchAt: 0,
  mic: !text, text, hold: !text && S.answer === 'hold', ear: null, typedAt: 0, typeOnce: false, ended: false, paused: false, failed: false, typing: '', fixing: null, lv: 0
});
// ---------- a lesson that was cut off by the page itself ----------
// The page was opened anew, the phone has thrown it out of its memory: a lesson that is paid for goes on from the same place. This is what has to
// be known for that; it lies in the browser (keep in wire.js), and the server lets the lesson in again by its number
const KEPT = ['len', 'elapsed', 'stage', 'stageAt', 'extra', 'stepOk', 'planAt', 'pack', 'thAt', 'tasks', 'sum', 'mistakes', 'words', 'parked', 'notes', 'facts', 'added', 'strengths', 'focus', 'right', 'wrong', 'row', 'run', 'ease', 'enOnly', 'mores', 'swaps', 'scenes', 'astray', 'stayAsked', 'proofs', 'wished', 'roleAt', 'roleDone', 'bits', 'mixed', 'summed', 'warned', 'first', 'review', 'seq', 'till'];
const CARD_KEPT = ['state', 'tries', 'picked', 'sel', 'bad', 'sent', 'said', 'again', 'left', 'paced', 'late', 'by', 'doneAt'];
const snapOf = L => L.trial || !L.live || L.finishing || L.ending ? null : {
  lesson: L.lesson, at: Date.now(), from: L.from || (L.from = Date.now() - L.elapsed), ...Object.fromEntries(KEPT.map(k => [k, L[k]])),
  cards: Object.entries(L.taskCards).map(([n, it]) => [n, Object.fromEntries(CARD_KEPT.filter(k => it[k] != null).map(k => [k, it[k]]))]), shown: [...new Set(L.boards.map(x => x.k))], open: L.on && L.on.n && !answered(L.on) ? L.on.n : 0, card: L.lastCard && !L.lastCard.part ? L.lastCard.k : '',
  log: L.log.filter(e => e.x).slice(-120).map(e => ({ r: e.r, x: e.x, at: e.at, ...(e.from ? { from: e.from } : {}), ...(e.k ? { k: e.k } : {}), ...(e.sum ? { sum: true } : {}), ...(e.w ? { w: 1 } : {}) }))
};
// can the lesson still go on: as long as its pauses have not run out, and the last three minutes are not worth it
const canGoOn = k => !!k && !!k.lesson && Date.now() < (k.till ? holdEnd(k) : k.from + 74 * 60000) && k.elapsed > 20000 && k.len * 60000 - k.elapsed > 180000;
function putBack(L, k) {
  Object.assign(L, Object.fromEntries(KEPT.filter(x => k[x] !== undefined).map(x => [x, k[x]])), { from: k.from, log: k.log.map((e, i) => ({ ...e, id: 'e' + (i + 1), done: true, slips: true })), saidAt: k.at, lastEnd: Date.now() });
  L.seq = L.log.length;
  for (const [n, c] of k.cards) if (L.tasks[n - 1]) { const it = Object.assign(taskCard(L.tasks[n - 1], Number(n), L.tasks.length), c, { at: 0 }); L.taskCards[n] = it; L.taskLog.push(it); }
  L.boards = k.shown.map(x => ({ k: x, at: 0 }));
}
// early: what the page before the first lesson has already asked the server for. was: a lesson that goes on
function startLesson(early, text = S.answer === 'type', was = null) {
  if (!(text ? canHear() : canTalk())) return openVeil(sheet('dialog', 'Нужен другой браузер', NO_VOICE, '<button class="btn wide" data-act="sheet-close">Понятно</button>'));
  if (!Snd.warm) { Snd.stop(); Snd.init(newAudio()); }
  const lesson = was ? was.lesson : nextLesson(), trial = lesson === TRIAL;
  const L = S.L = blankLesson(lesson, trial, text);
  if (was) putBack(L, was); else if (!trial && (L.th || S.packs[packKey(lesson)])) setPack(L, S.packs[packKey(lesson)] || null);
  // the rules of spelling of answers.js: they come with the homework, and a lesson can be there first
  if (typeof SPELL === 'undefined') loadScript('right.js').catch(() => {});
  Live.reset();
  if (was) { L.wire = was.id; Live.everReady = true; Live.after = MSG.reopened; }
  document.body.classList.add('in-call');
  renderCall();
  if (was) { const it = was.open ? showTask(L, was.open) : was.card ? materialCard(L, was.card) : null; if (it && !was.open) show(L, it); Wire.goesOn(L); } else if (!trial && L.pack) stageCards(L, L.stage);
  if (text) openType('', 'say', { quiet: true });
  wake(true);
  // the page that comes after the lesson is asked for ahead
  setTimeout(() => { if (S.L === L) loadReport().catch(() => {}); }, 15000);
  // and our own sentences, for a practice that outlasts its material
  if (!trial && topicOf(lesson.key)) setTimeout(() => { if (S.L === L) loadQuiz([lesson.level]).catch(() => {}); }, 60000);
  const { models, vad } = early || { models: loadModels(), vad: loadVad() }, th = trial || L.th ? null : Promise.race([theoryFor(lesson), new Promise(r => setTimeout(r, 6000))]);
  const go = async () => {
    if (!L.text) {
      await Snd.startMic(f => { if (S.L === L && L.ear && !L.paused && !L.failed) L.ear.push(f); });
      // the network that tells a voice from a noise is a quarter of a megabyte: on a slow line the lesson begins without it and gets it a little later
      const net = vad.then(b => b ? new Hear.Vad(b.slice(0)) : null).catch(() => null), own = await Promise.race([net, new Promise(r => setTimeout(r, 1500, 0))]);
      if (!L.text) { const ear = L.ear = makeEar(L, own || null); if (own === 0) net.then(v => { ear.vad = v; }); }
    }
    const m = await models;
    // the tasks of the theory stand before those of the material
    if (th) { L.th = await th || null; if (!was) L.tasks = []; }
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
    // The step has had its time: the teacher hears it with every answer. When nobody says a word, the app itself goes on
    const now = Date.now(), st = L.stage;
    L.dueAt = stepDue(L) || st === 'warmup' && nextOpen(L) && L.elapsed / 60000 > stepEnd(L) + 1.5 ? L.dueAt || now : 0;
    if (L.dueAt && now - L.dueAt > 60000 && calm(L) && !L.soon.length && !(isTask(L.on) && !answered(L.on))) { L.dueAt = now; appSay(L, () => { if (L.stage !== st) return ''; L.planAt = L.planAt || now; return `[It is time. ${nextStep(L)}]`; }); }
  }
  // whatever the lesson was busy with, it ends in its last step
  if (!L.trial && left <= 170000 && stepAfter(L) && !L.finishing && !L.ending && calm(L)) { const ids = stageList(L); setStage(L, ids[ids.length - 1][0]); stageCards(L, L.stage); }
  if (!L.warned && left <= 120000) { L.warned = true; if (!L.finishing && !L.summed) appSay(L, () => { if (L.summed) return ''; L.summed = Date.now(); return MSG.twoLeft(L); }); }
  if (!L.timeUp && left <= 0) { L.timeUp = true; if (!L.finishing) appSay(L, () => MSG.timeUp(L)); }
  if (L.timeUp && left <= -75000) return endLesson('time');
  const now = Date.now(), quiet = calm(L) && L.lastEnd && now - L.lastEnd > 1500;
  if (L.finishing || L.ending || L.stage === 'wrapup') readTail(L, L.finishing || L.ending ? 'bye' : 'end');
  if (L.finishing && ((quiet && L.lastEnd > L.finishing) || now - L.finishing > 30000)) return endLesson('finished');
  if (L.ending && ((quiet && L.lastEnd > L.ending && now - L.lastEnd > 4000) || now - L.ending > 40000)) return endLesson('ended');
  freshen(L, true);
}
// the trial by the clock: the app itself moves on, so the teacher is never told off for being early or late
// Nobody is examined in the first lesson. What it is about comes from the test of the level, if there was one; if not, from what the student has said of
// themselves and how much English they speak. Someone who is lost gets an easier one. The student does not hear of it
const LOST = /не понима|ничего не (?:помню|знаю)|(?:can'?t|do(?:n'?t| not)|not) understand/i;
const OWN_LEVEL = [[/с нуля|никогда не (?:учи|изуча)|вообще не (?:знаю|учи|говорю)|\bnever (?:learn|stud)/i, 'A0'], [/\b([ABC][12])\b/i, 0], [/upper[- ]intermediate|выше среднего/i, 'B2'], [/pre[- ]intermediate|элементарн|\belementary/i, 'A2'], [/\badvanced|продвинут|свободно (?:говорю|владею)/i, 'C1'], [/\bintermediate|средн(?:ий|его) уров|уровень средн/i, 'B1'], [/\bbeginner|начальн|новичок|плохо (?:говорю|знаю|помню)|мало (?:знаю|помню)|очень мало|почти (?:не|всё забы|все забы)/i, 'A1']];
function guessLevel(L, own) {
  if (S.gauge && Place.scale.includes(S.gauge.lv)) return S.gauge.lv;
  const said = [...L.log.filter(e => e.r === 's').map(e => e.x), L.utt && !L.utt.done && L.utt.full || ''].join(' '), en = (said.replace(/\b[ABC][12]\b/g, ' ').match(/[a-z']{2,}/gi) || []).length, told = OWN_LEVEL.find(x => x[0].test(said));
  let i = Place.scale.indexOf(told ? told[1] || told[0].exec(said)[1].toUpperCase().replace('C2', 'C1') : own);
  if (i < 0) i = en < 6 ? 1 : 2;
  // a high level is taken on trust only from someone who has spoken English, and in more than short phrases
  const long = Math.max(0, ...said.replace(/\b[ABC][12]\b/g, ' ').split(/[.!?]+/).map(x => (x.match(/[a-z']+/gi) || []).length));
  if (i > 3 && (en < 12 || long < 10)) i = 3;
  if (i > 2 && en < 4) i = 2;
  // «у меня C1», and then plain mistakes: what is heard counts for more than what is claimed
  const slips = L.log.filter(e => e.r === 's').reduce((n, e) => n + slipsIn(e.x).length, 0);
  if (slips && i > 3) i = 3;
  if (slips > 1 && i > 2) i = 2;
  if (LOST.test(said) && i > 1) i--;
  return Place.scale[i];
}
// The first guess may be wrong: whoever is lost or fails twice gets an easier topic, whoever finds it easy a harder one, twice at most and not in the
// role-play. Nobody hears a word about a level
function trialFit(L, said = '') {
  if (!L.trial || !L.pack || L.stage !== 'demo' || L.roleAt || L.finishing || L.elapsed > 360000 || (L.fits = L.fits || []).length > 1) return;
  const i = Place.scale.indexOf(L.level), done = L.taskLog.filter(x => x.k === 'task' && x.at > (L.fitAt || 0) && answered(x)), last = done.slice(-3), bad = last.slice(-2);
  const down = i > 1 && (LOST.test(said) || bad.length > 1 && bad.every(x => x.state === 'bad')), up = i < 5 && !down && (TOO_EASY.test(said) || i > 1 && last.length > 2 && last.every(x => x.state === 'ok' && !x.tries && !x.open));
  // back to where they come from would be a circle
  const lv = down ? Place.scale[i > 3 && !done.some(x => x.state === 'ok') ? i - 2 : i - 1] : up ? Place.scale[Math.max(i, 1) + 1] : '';
  if (!lv || L.fits.includes(lv)) return;
  L.fits.push(L.level);
  L.fitAt = Date.now();
  if (L.on && isTask(L.on) && !answered(L.on)) L.on.left = true;
  Object.assign(L, { level: lv, pack: demoFor(lv), taskCards: {}, on: null, plan: null, clipped: [], arm: 0, cutAt: null, boards: L.boards.filter(x => x.k !== 'rule') });
  L.tasks = L.pack.tasks;
  const how = down ? 'This was hard, and that is no fault of theirs: say in one warm short sentence that you will take something else now' : 'This was easy for them: say in one short sentence that you will take something more interesting now';
  appSay(L, () => Clip.on(L) && clipNext(L) ? clipArm(L, `${how}. No word about a level.`) : `${how}; no word about a level. From now on: ${talkLang(lv)}\n${putCard(L, 'rule')}`);
}
function startDemo(L, own) {
  if (L.level) return '';
  const was = { level: L.level, pack: L.pack, tasks: L.tasks }, lv = guessLevel(L, own);
  undoable(L, () => Object.assign(L, was));
  Object.assign(L, { level: lv, pack: demoFor(lv) });
  L.tasks = L.pack.tasks;
  return `The mini-lesson begins, there is no test and you name no level. The language from now on: ${talkLang(lv)}\nWhat you have just said is not said again. If you have not reacted yet, do it in a few words, answer a question if there was one, then say in one short sentence what they will be able to do in some minutes: «${L.pack.goal}». ${putCard(L, 'scene')}`;
}
function trialTime(L, left) {
  const on = (i, at) => !L.nudged[i] && L.elapsed >= at && left > 30000 && !L.finishing && (L.nudged[i] = true);
  if (on(0, 140000) && L.stage === 'hello') { if (Clip.on(L)) L.gotGoal = true; else appSay(L, () => L.level ? '' : MSG.trialDemo(L)); }
  if (on(3, 480000) && L.stage !== 'questions') if (Clip.on(L)) L.questDue = true; else appSay(L, () => { setStage(L, 'questions'); stageCards(L, 'questions'); return MSG.trialAsk; });
  if (on(4, 540000)) appSay(L, () => MSG.trialBye(L));
}
// What the clock wants to say goes along with the next answer (takeSoon). When there is none, it waits until nobody speaks, and longer while the
// student thinks about a task: nobody's sentence is cut
function appSay(L, text) {
  if (!L.soon.length) L.soonAt = Date.now();
  L.soon.push(text);
}
function flushSoft(L, now) {
  if (L.finishing) { L.soft = []; L.soon = []; }
  if (!L.soft.length && !L.soon.length || !Live.ready || L.paused || L.failed || typingNow(L) || inkNow(L) || L.ptt || (L.ear && L.ear.state !== 'idle')) return;
  const quiet = calm(L) ? now - Math.max(L.lastEnd, L.lastIn) : 0, open = isTask(L.on) && !answered(L.on), soon = L.soon.length && (quiet > (open ? 20000 : 5000) || now - L.soonAt > 90000);
  if (!soon && !(L.soft.length && quiet > 1200)) return;
  const list = [...L.soft.splice(0), ...(soon ? L.soon.splice(0) : [])];
  say(L, () => list.map(x => typeof x === 'function' ? x() : x).filter(Boolean).join(' '));
}
// the student did something (spoke, typed, tapped): the silence count starts again
function seen(L, talk) {
  const now = Date.now();
  L.actAt = now;
  if (talk) L.lastIn = now;
  L.pokes = 0;
}
// did the last words of the teacher leave the student without anything to answer: «а теперь скажи в», «повтори:», «давай сделаем задание»
function halfSaid(L) {
  const x = String(L.lastSaid || '').trim(), it = L.on;
  if (!x) return false;
  if (/(?:[:,–—]|(?:^|\s)(?:в|на|и|а|с|по|скажи|повтори|переведи|вставь|say|the|a|to|in))$/iu.test(x)) return true;
  if (!isTask(it) || answered(it) || it.k === 'q' || /\?["»”]?$/.test(x)) return false;
  const all = ` ${norm(L.log.filter(e => e.r === 't' && e.at > it.at - 15000).map(e => e.x).join(' '))} `, w = norm(it.prompt.replace(/_/g, ' ')).split(' ').filter(y => y.length > 2);
  return w.length > 0 && w.filter(y => all.includes(` ${y} `)).length / w.length < 0.34;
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
  if (!L.live || (!L.hold && !L.mic && !L.text) || !$('#veil').hidden || pop || L.peek && L.peek.k !== 'ink' || L.soft.length || L.soon.length) return;
  // the teacher has announced a task and has not read it, or stopped in the middle of a sentence: it is not the student who is silent
  if (now - Math.max(L.lastEnd, L.lastIn) > 2600 && L.halfAt !== L.lastEnd && halfSaid(L)) { L.halfAt = L.lastEnd; return say(L, `[You stopped before you had asked anything. ${isTask(L.on) && !answered(L.on) ? `Read the task on the screen now, only that, and wait. ${readIt(L.on)}` : 'Finish the sentence and ask one short question.'}]`); }
  // a long text is read in silence: nobody is hurried before there was time for it, about a hundred words a minute
  const text = L.on && L.on.text, read = text && L.bit && L.bit.it === L.on && /^f:(?:text|source)$/.test(L.on.id) && !repliesOf(L, L.on.at) ? text.reduce((n, x) => n + String(x.m || '').split(/\s+/).length, 0) * 600 : 0;
  const lv = levelNow(L), slow = isTask(L.on) && !answered(L.on) && (L.on.kind === 'write' || L.on.kind === 'draw' || L.on.kind === 'dictate') || !!L.peek || !!(L.on && L.on.text), wait = (slow ? Math.max(50000, read) : L.hold || L.text ? 25000 : /^(?:P|A0|A1)$/.test(lv) ? 16000 : 13000) + L.pokes * 6000, since = Math.max(L.lastEnd, L.lastIn, L.actAt);
  if (now - Math.max(since, L.pokeAt) < wait) return;
  if (L.pokes >= 3) return pauseLesson('away');
  L.pokes++;
  L.pokeAt = now;
  const n = L.pokes;
  say(L, read ? '[The student is reading in silence, that is as it should be. Ask in one short sentence whether they need more time or help with a word. Do not tell what the text says.]' : MSG.silent(Math.round((now - since) / 1000), L.quiets = (L.quiets || 0) + 1));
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
  const log = L.log.filter(e => e.x).slice(-120).map(e => ({ r: e.r, x: e.x, ...(e.tr ? { tr: e.tr } : {}), ...(e.w ? { w: 1 } : {}) }));
  const rep = { at: Date.now(), key: L.lesson.key, title: L.lesson.t, trial: L.trial, level: L.level || (L.trial ? '' : L.lesson.level), strengths: L.strengths, focus: L.focus, min: Math.max(1, Math.round(L.elapsed / 60000)), len: L.len, summary: L.summary, homework: L.homework, next: L.next, notes: L.notes, facts: L.facts, added: L.added.map(x => ({ t: x.t, g: x.g, why: x.why })), talk: !!L.lesson.talk, astray: L.astray, mistakes: L.mistakes, words: L.words, parked: L.parked, pics: L.log.filter(e => e.img).slice(-3).map(e => ({ img: e.img, q: e.q || '' })), log, how, right: L.right, total: taskStats(L).done };
  Wire.done(L, rep);
  const real = L.live && L.elapsed > 15000;
  if (real) { S.history.unshift(rep); S.history = S.history.slice(0, 20); }
  // after the trial the course starts at the level found; a full trial without a level starts at A1
  if (L.trial && L.level) { if (!S.gauge) S.level = L.level; S.trial = true; } else if (L.trial && full) S.trial = true;
  S.parked = [...new Set([...L.parked, ...(full ? S.parked.filter(p => !L.review.includes(p)) : S.parked)])].slice(0, 8);
  { const w = L.wished ? S.wish : null; if (real || full) planAfter(L, rep, full); if (w) S.wish = w; }
  // the words of their own dictionary that came up in the revision: the next repetition is planned
  if (real) for (const it of L.taskLog) if (it.word && tried(it)) { const d = S.dict.find(x => norm(x.en) === norm(it.answer)); if (d) stepBox(d, it.state === 'ok' && !it.tries); }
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
  openVeil(sheet('alertdialog', title, esc(msg) + holdLine(L), `<button class="btn wide" data-act="retry">Попробовать снова</button>${extra}<button class="btn glass wide" data-act="quit">Выйти</button>`));
  paintStatus();
}
// ---------- how long a lesson waits ----------
// All the pauses of a lesson together may last a little over an hour (LIMITS.rest of the server, which counts for itself and closes the lesson
// whatever the page says): enough for a call, a child, the way home, and nobody has one lesson for a month. Whoever is back in time still has every
// minute that was left. L.till: the end of it all, as the server has said it
const holdEnd = L => L.till ? L.till - Math.max(0, L.len * 60000 - L.elapsed) - 20000 : 0;
const clockOf = at => new Date(at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
const holdText = at => { const ms = at - Date.now(); return ms > 600000 ? `Урок ждёт тебя до\u00a0${clockOf(at)}` : `Вернись за\u00a0${mmss(Math.max(0, ms))}, иначе урок закроется`; };
const holdLine = L => holdEnd(L) ? `<br><span id="p-hold">${holdText(holdEnd(L))}</span>` : '';
// a word on the page that comes after the lesson
function afterCall(title, x, n = 40) {
  if (S.L) return;
  if (S.screen !== 'call' && $('#veil')) return openVeil(sheet('alertdialog', title, x, '<button class="btn wide" type="button" data-act="sheet-close">Понятно</button>'));
  if (n) setTimeout(() => afterCall(title, x, n - 1), 250);
}
function holdWatch() {
  const L = S.L, at = L && !L.ended && (L.paused || L.failed) ? holdEnd(L) : 0, name = L && `${L.lesson.t} · ${BRAND}`;
  if (!at) { if (L && L.told) { L.told = false; document.title = name; } return; }
  if (Date.now() > at) { document.title = name; endLesson('late'); return void afterCall('Урок закрыт', 'Пауза длилась слишком долго. Всё, что вы успели, сохранено: итоги, ошибки и\u00a0домашнее задание уже здесь.'); }
  const x = $('#p-hold'), t = holdText(at);
  if (x && x.textContent !== t) x.textContent = t;
  // the page may lie behind other tabs: its name says it, too
  if (at - Date.now() < 600000) { L.told = true; document.title = `Вернись на урок: ${mmss(at - Date.now())}`; }
}
setInterval(holdWatch, 1000);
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
  openVeil(sheet('dialog', why === 'audio' ? 'Звук на паузе' : 'Пауза', `${text}${esc(L.lesson.t)}${L.live ? `<br>Осталось ${mmss(left)}` : ''}${holdLine(L)}`, '<button class="btn wide" data-act="resume">Продолжить урок</button><button class="btn glass wide" data-act="end">Завершить урок</button>'));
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
  // the phone was asleep: the pause has run out meanwhile
  if (holdEnd(L) && Date.now() > holdEnd(L)) return holdWatch();
  $('#veil').hidden = true;
  if (Snd.ctx && Snd.ctx.state !== 'running') Snd.ctx.resume().catch(() => {});
  wake(true);
  if (!L.paused) return;
  L.paused = false;
  seen(L);
  if (Live.everReady) Live.after = L.ending ? MSG.end(L) : MSG.back;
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
