'use strict';
// The plan of the lessons. The programme is one for all (course.js), the way over it is laid anew after every lesson, from what this
// student can do already, what was hard and what they need English for.
// A level is a row of modules, and every module stands on its rules: until they are firm, its topics are closed. A check ends the module and
// opens the next one. It may be taken at once: nobody has to sit through lessons on what they know. A topic of one's own comes last,
// when all modules of the level are passed.

// what English is needed for. en: as the teacher and the writer of the material read it
const GOALS = [
  { id: 'c', key: 'everyday', ru: 'Общение', why: 'Пригодится в разговоре', en: 'easy everyday conversation: friends, new people, small talk' },
  { id: 'w', key: 'work', ru: 'Работа', why: 'Пригодится на работе', en: 'work: meetings, interviews, messages to colleagues' },
  { id: 't', key: 'travel', ru: 'Поездки', why: 'Пригодится в поездках', en: 'travel: airports, hotels, cafés, talking to people on the way' },
  { id: 'm', key: 'abroad', ru: 'Переезд', why: 'Пригодится после переезда', en: 'living abroad: housing, doctors, documents, shops, neighbours' },
  { id: 's', key: 'study', ru: 'Учёба', why: 'Пригодится в учёбе', en: 'studies and exams: clear answers, longer texts, arguments' }
];
const goalOf = id => GOALS.find(g => g.id === id || g.key === id) || null;
// what to work on first. sum: in the sentence about the programme; how: what the teacher does with it; pack: what the writer of
// the material does; part: which part of the homework comes first
const AIMS = [
  { id: 'talk', one: 'Речь', ru: 'Говорить свободнее', sum: 'упор на\u00a0речь', part: 'talk', en: 'speaking more freely', how: 'Give speaking the most room: explain briefly, turn tasks into a talk, let the student speak at length and correct after they have finished.', pack: 'Make the open tasks and the role-play about things worth talking over at length.' },
  { id: 'hear', one: 'Слух', ru: 'Понимать на\u00a0слух', sum: 'упор на\u00a0слух', part: 'ear', en: 'understanding spoken English', how: 'Train listening: three or four times in the lesson tell three to five sentences on the topic at a natural pace for the level without showing their text, then ask two questions about them; once say a sentence and let the student repeat it or type it.', pack: 'Write the scene and the sentences as people really speak, with short forms.' },
  { id: 'gram', one: 'Правила', ru: 'Понять грамматику', sum: 'упор на\u00a0грамматику', part: 'fix', en: 'understanding the grammar', how: 'They want to understand the grammar: ask why the form is what it is, compare it with a form they know, give two or three tasks more than usual.', pack: 'Make the lines of the rule exact: when the form is used, how it is built, what it is mixed up with.' },
  { id: 'word', one: 'Слова', ru: 'Знать больше\u00a0слов', sum: 'упор на\u00a0новые слова', part: 'words', en: 'a larger vocabulary', how: 'They want more words: use every new word in two different situations, add one or two natural phrases of your own with show_words, and come back to all of them at the end.', pack: 'Give 10 words or phrases in place of 7, and use most of them in the scene and the tasks.' },
  { id: 'write', one: 'Письмо', ru: 'Писать без\u00a0ошибок', sum: 'упор на\u00a0письмо', part: 'text', en: 'writing without mistakes', how: 'They want to write well: twice in the lesson give a task of the kind write (a message, three to five sentences) and go over the text with them sentence by sentence.', pack: 'Make two of the tasks of the kind "write" in place of one "choose" and "draw".' }
];
// one or several, kept in one line: "talk,word"
const aimsOf = v => { const l = String(v || '').split(','); return AIMS.filter(a => l.includes(a.id)); };
const aimPut = (v, id) => AIMS.filter(a => (a.id === id) !== aimsOf(v).includes(a)).map(a => a.id).join(',');
// several of them are one aim whose words are put together
const aimOf = v => {
  const l = aimsOf(v), all = k => l.map(a => a[k]).join(' '), low = x => x[0].toLowerCase() + x.slice(1);
  if (l.length < 2) return l[0] || null;
  return { id: l.map(a => a.id).join(','), one: l.map((a, i) => i ? low(a.one) : a.one).join(', '), sum: `упор на\u00a0${l.map(a => a.sum.replace(/^упор на\s/, '')).join(', ')}`, en: l.map(a => a.en).join(', '), how: `They have chosen several things: share the lesson out among them, none of them is left out and none takes it over. ${all('how')}`, pack: all('pack') };
};
const LIKES = { film: ['Кино и\u00a0сериалы', 'films and series'], music: ['Музыка', 'music'], sport: ['Спорт', 'sport'], tech: ['Технологии', 'technology'], games: ['Игры', 'games'], books: ['Книги', 'books'], food: ['Еда', 'food and cooking'], trip: ['Путешествия', 'travelling'], biz: ['Бизнес', 'business'], science: ['Наука', 'science'], art: ['Искусство', 'art and design'], mind: ['Психология', 'psychology'], nature: ['Природа', 'nature'], auto: ['Авто', 'cars'], style: ['Стиль', 'fashion and style'], history: ['История', 'history'] };
const likesOf = list => arrOf(list).filter(k => LIKES[k]);
// what the material is written for: other answers, other material
const tasteOf = () => [S.goal, S.aim, likesOf(S.likes).join('+')].filter(Boolean).join(' ');
// who the student is, as the teacher and the writer of the material read it
const whoText = () => likesOf(S.likes).length ? `They like ${likesOf(S.likes).map(k => LIKES[k][1]).join(', ')}: take some of the examples from there.` : '';
// a lesson of the programme by its key, A2.past; a module by its own, A1#first
const topicOf = key => { const l = String(key).split('.')[0]; return COURSE[l] ? COURSE[l].find(x => x.key === key) || null : null; };
const modOf = key => { const L = MODS[String(key).split('#')[0]]; return L ? L.find(m => m.key === key) || null : null; };
// The name of a lesson as the student reads it: of its rule, or of its topic. x: a lesson or a report on one
const nameOf = x => { const l = topicOf(x.key) || x; return l.rule || l.t || l.title; };
// what the questions of the level test tell about the lessons
const TESTS = {
  'A1-1': 'A1.be', 'A1-2': 'A1.be', 'A1-3': 'A1.ps-q', 'A1-4': 'A1.there', 'A1-5': 'A1.my', 'A1-6': 'A1.be', 'A1-7': 'A1.have',
  'A2-1': 'A2.past', 'A2-2': 'A2.past-did', 'A2-3': 'A2.comp', 'A2-4': 'A1.pc', 'A2-5': 'A1.some', 'A2-6': 'A2.past-did', 'A2-7': 'A2.will',
  'B1-1': 'A2.since', 'B1-2': 'A2.cond1', 'B1-3': 'A2.perf', 'B1-4': 'A2.past-both', 'B1-5': 'A2.must', 'B1-6': 'A2.passive', 'B1-7': 'A2.since',
  'B2-1': 'B1.wish', 'B2-2': 'B2.fut-perf', 'B2-3': 'B1.rep-q', 'B2-4': 'B2.rep-verbs', 'B2-5': 'B1.passive', 'B2-6': 'B2.get-used', 'B2-7': 'B1.cond3',
  'C1-1': 'C1.inversion', 'C1-2': 'C1.no-if', 'C1-3': 'C1.inversion', 'C1-4': 'C1.unreal', 'C1-5': 'C1.inversion', 'C1-6': 'C1.unreal', 'C1-7': 'C1.relative'
};
// The programme had twelve topics on a level once. What was passed then, by its number, is passed in the lessons that teach the same now
const ONCE_KEYS = {
  A1: 'be hello,be-not be-q wh,my have family,ps ps-s week,ps-not ps-q like-ing,time price,there place town,can,pc pc-q,some much,was,past weekend,weather clothes,ticket',
  A2: 'past,past-did,comp super,plans,will pred,perf,must should,past-cont past-both,move,look,meet,q-order,pres,hotel airport',
  B1: 'perf-past,perf-cont,cond1 when,cond2,deduct likely,passive,reported,ger-inf,rel,habit,phrasal,opinion,interview,health',
  B2: 'narr,cond3 mixed,passive have-done,reported,fut-perf fut-long,wish,contrast,must-have,prefix,phrasal,meeting,partly,said-to,repair',
  C1: 'inversion,cleft,no-if,hedge,participle,modals,idioms,style,linkers,speech,odds,summary,humour,stories'
};
// The modules of a level as they were when they had numbers, and their lessons. Passed then, a module stands for a new one that is made of it by half or more
const ONCE_MODS = {
  A1: 'be be-not be-q wh abc hello,a-an this my poss adj family lost,ps ps-s ps-not ps-q freq time job week,some much would cafe price taste,there place imper flat way town,can like-ing obj have want hobby invite,pc pc-q ps-pc weather clothes call,was past irr past-q weekend ticket bio,going comp super body trip party',
  A2: 'pres q-order past past-did look met,past-cont past-both link story film report,plans will pred cond1 meet airport,art quant enough some-one return cook,comp super adv city hotel wild,perf yet perf-past since dream chores,must should could might clinic house-rules study,to-do doing phrasal so-do job talk,who-which mine move passive explain tour,used cond2 said school phone email',
  B1: 'state perf-cont perf-two perf-past diet pace,past-perf narr habit tale news sport,future when fut-cont likely career world,cond1 cond2 cond12 wish money choice,oblige able deduct manners health complain,passive passive-mod the process cinema green,reported rep-q rep-to retell interview phone,ger-inf adj-to prep phrasal learn habits,rel ed-ing so-such more-the place people,tags indirect echo both opinion network,cond3 should-have must-have fail crime sorry,words link colloc letter present debate',
  B2: 'questions do-did perf impress mystery hard-q,narr had-been get-used adverbs journey twist,fut-perf fut-long about-to climate risk goals,cond cond3 mixed wish survive regret,must-have neednt rather senses argue body,passive said-to have-done justice fake repair,rep-verbs reported ger-inf deal music sleep,contrast rel part what-i ads startup,uncount quant articles prefix city science,adj-order phrasal confused register fashion review,markers time-win partly meeting data society,idioms rephrase linked art culture essay',
  C1: 'have habits perfect self turn generations,inversion cleft front speech critic expert,unreal no-if mixed ethics wealth what-if,hedge distance modals research refuse odds,v-obj having participle get medicine screen,linkers comment ellipsis nominal academic report,nouns articles relative intens wild taste,phrasal idioms colloc family humour language,linked stress accents podcast slang subtitles,impersonal future subj lead crisis pitch,argument summary law progress debate identity,traps style stories talk exam life'
};
function renewKeys(know) {
  let n = 0;
  for (const [lv, was] of Object.entries(ONCE_MODS)) {
    const of = {}, had = [];
    was.split(',').forEach((ids, i) => { const key = `${lv}#${i + 1}`; for (const id of ids.split(' ')) of[id] = know[key]; if (know[key]) had.push(key); });
    if (!had.length) continue;
    for (const m of MODS[lv]) {
      const all = m.list.map(x => x.key.slice(3)).filter(id => id in of), ok = all.map(id => of[id]).filter(k => k && k.v >= PASS);
      if (ok.length && ok.length * 2 >= all.length && !know[m.key]) know[m.key] = { v: Math.max(...ok.map(k => k.v)), n: 0, at: Math.max(...ok.map(k => k.at || 0)) };
    }
    for (const key of had) { delete know[key]; n++; }
  }
  for (const old of Object.keys(know)) {
    const m = /^([ABC][12])\.(\d+)$/.exec(old), to = m && ONCE_KEYS[m[1]].split(',')[m[2] - 1];
    if (!m) continue;
    for (const id of to ? to.split(' ') : []) { const key = `${m[1]}.${id}`; if (!know[key]) know[key] = { ...know[old] }; }
    delete know[old]; n++;
  }
  return n;
}

// ---------- how well a topic is known ----------
// know[key] = { v: from 0 to 1, n: how many lessons it has had (0: only seen in a test), at: when the last one was }. The key of a module, A1#2, or
// of the exam of a level, A1!, holds the best result of its check in the same way, n: how many times it has been taken
const FIRM = 0.6;
// the share of right answers that passes a check
const PASS = 0.8;
const SAY = { solid: 1, partly: 0.62, weak: 0.25 };
// say: what the teacher thinks of it; right of all: the tasks answered right at the first try
function gradeOf({ say = '', right = 0, all = 0 }) {
  const a = SAY[say], b = all ? right / all : null;
  return a == null ? b == null ? FIRM : b : all >= 3 ? a * 0.55 + b * 0.45 : a;
}
const learnt = (k, v, at) => ({ v: Math.round((k && k.n ? k.v * 0.3 + v * 0.7 : v) * 100) / 100, n: (k ? k.n : 0) + 1, at });

// a lesson is passed when it has gone well, or after four times; without a lesson, when a check has shown it
const firmIn = (know, key) => { const k = know[key]; return !!k && (k.n ? k.v >= FIRM || k.n >= 4 : k.v >= PASS); };

// ---------- the way over a level ----------
// st: { level, goal, know, own }
const levelIn = st => LV.includes(st.level) ? st.level : 'A1';
// How a level stands: its modules with their lessons, each of which knows what it is now.
// kind: 'own' added by the teacher or asked for by the student, 'gap' from a level below, 'again' did not settle, 'new', 'sure' passed;
// ok: passed, or its whole module is. lock: 'base' closed until the rules before it in the module are firm, 'mod' its module has not come yet, 'level' of a level that has
// not come yet, 'all' a topic of the student's own while there are modules to be passed
// at: below or above the level of the student; now: the module they are in; own: topics of one's own are open, asked: the ones there have been
function standOf(lv, st) {
  const know = st.know || {}, goal = st.goal || '', at = LV.indexOf(lv) - LV.indexOf(levelIn(st)), none = { v: 0, n: 0, at: 0 };
  const done = key => !!know[key] && know[key].v >= PASS, whole = done(lv + '!');
  const make = (x, more) => { const k = know[x.key] || none; return { ...x, ...more, k, lock: '', fit: !!goal && (x.use || '').includes(goal), kind: firmIn(know, x.key) ? 'sure' : k.n ? 'again' : more && more.gap ? 'gap' : x.own ? 'own' : 'new' }; };
  let before = true;
  const mods = MODS[lv].map(m => {
    const over = whole || done(m.key), list = m.list.map(x => make(x)), on = at < 0 || (!at && before) || list.some(x => x.k.n), left = list.filter(x => x.rule && x.kind !== 'sure').length;
    let r = 0, wait = 0;
    // r: the rule a topic stands after; wait: how many rules before it are not firm yet
    for (const x of list) { x.ok = over || x.kind === 'sure'; if (x.rule) { r = x.n; if (x.kind !== 'sure') wait++; } x.r = r; x.wait = wait; x.lock = x.k.n || at < 0 || over ? '' : at > 0 ? 'level' : !on ? 'mod' : !x.rule && wait ? 'base' : ''; }
    before = over;
    return { ...m, list, left, ok: over, k: know[m.key] || none, pass: list.filter(x => x.ok).length, lock: at > 0 ? 'level' : on ? '' : 'mod' };
  });
  const mine = (st.own || []).filter(x => x.level === lv).map(x => make(x)), below = LV.slice(0, Math.max(0, LV.indexOf(lv)));
  // what is missing from the levels below comes on the way here, and stays in sight when it is passed
  const gaps = at ? [] : below.flatMap(l => COURSE[l]).filter(x => { const k = know[x.key]; return k && (k.g === lv || (k.v < 0.45 && k.n < 3)); }).map(x => make(x, { gap: true }));
  const full = whole || mods.every(m => m.ok), all = mods.reduce((n, m) => n + m.list.length, 0);
  for (const x of mine) { x.ok = x.kind === 'sure'; if (x.ask && !x.k.n && !(at <= 0 && full)) x.lock = 'all'; }
  for (const x of gaps) x.ok = x.kind === 'sure';
  return { lv, at, mods, gaps, more: mine.filter(x => !x.ask), asked: mine.filter(x => x.ask), now: at ? null : mods.find(m => !m.ok) || null, all, pass: mods.reduce((n, m) => n + m.pass, 0), own: at <= 0 && full, exam: { key: lv + '!', ok: whole, k: know[lv + '!'] || none, lock: at > 0 ? 'level' : '' } };
}
// The lessons that are still to come, the first of them is the next one. Closed ones stand after what opens them
function routeOf(lv, st) {
  const s = standOf(lv, st), goal = st.goal || '', cur = s.now ? s.now.list : [], open = x => !x.ok && !x.lock, seen = x => x.k.at && !x.k.n;
  // the rules go in their order. The topics between two of them move up when they serve the aim or were wrong in a test, and wait when a test has shown that they are known
  const place = x => x.rule ? x.n * 100 : x.r * 100 + 50 + x.n - x.r - (x.fit ? 2.6 : 0) + (seen(x) ? x.k.v >= FIRM ? 5 : -3 : 0);
  const own = [...s.asked, ...s.more].filter(x => x.kind === 'own' && !x.lock), fresh = [...cur.filter(x => x.kind === 'new').sort((a, b) => place(a) - place(b)), ...own.filter(x => x.later)];
  // what did not work at all comes back at once, in another way; what worked in part waits for one new lesson
  const had = [...s.gaps, ...s.mods.flatMap(m => m.list), ...s.more, ...s.asked], last = Math.max(0, ...had.map(x => x.k.n ? x.k.at : 0));
  const hard = had.filter(x => open(x) && (x.kind === 'again' || x.kind === 'gap')).sort((a, b) => a.k.v - b.k.v), now = hard.filter(x => x.k.n && (x.k.at !== last || x.k.v < 0.35)).slice(0, 1), rest = hard.filter(x => !now.includes(x));
  const way = [...own.filter(x => !x.later), ...now];
  while (fresh.length || rest.length) { if (fresh.length) way.push(fresh.shift()); if (rest.length) way.push(rest.shift()); }
  const why = x => x.lock ? '' : x.kind === 'gap' ? `Пробел уровня ${x.level}: закроем его` : x.kind === 'again' ? x.k.v < 0.35 ? 'Пройдём ещё раз, другим способом' : 'Закрепим: получалось не всё'
    : x.why || (x.kind === 'new' && seen(x) ? x.k.v >= FIRM ? 'Судя по тесту, знакомо: пройдём быстрее' : 'В тесте здесь была ошибка' : x.fit && !x.rule ? goalOf(goal).why : '');
  return way.map(x => ({ ...x, why: why(x) }));
}

// ---------- the student's own plan ----------
const route = lv => routeOf(lv, S);
const capital = x => x ? x[0].toUpperCase() + x.slice(1) : x;
// a lesson on what the student has asked for in their own words
function ownLesson(lv, x) {
  const t = String(x).replace(/\s+/g, ' ').trim().slice(0, 160);
  return { key: `${lv}~${Math.random().toString(36).slice(2, 8)}`, level: lv, t: capital(t.length > 46 ? t.slice(0, 44).replace(/\s+\S*$/, '') + '…' : t), g: '', v: '', ask: t, own: true, why: 'Твоя тема', kind: 'own', k: { v: 0, n: 0, at: 0 } };
}
const freeTalk = lv => ({ key: `${lv}~talk`, level: lv, t: 'Свободный разговор', g: '', v: '', own: true, talk: true, kind: 'own', why: '', k: { v: 0, n: 0, at: 0 } });
// every lesson of a level as it stands now
const lessonsOf = s => [...s.gaps, ...s.mods.flatMap(m => m.list), ...s.more, ...s.asked];
// the lesson of the plan under this key, if it may be taken now. A gap is a lesson of the level the student is on
const openTopic = key => { const x = key && (topicOf(key) || S.own.find(o => o.key === key)), y = x && (standOf(courseLevel() || 'A1', S).gaps.find(o => o.key === key) || lessonsOf(standOf(x.level, S)).find(o => o.key === key)); return y && !y.lock ? y : null; };
// may a lesson be about whatever the student likes? When all modules of the level are passed
const ownOpen = (lv = courseLevel() || 'A1') => standOf(lv, S).own;
// a lesson on a rule that is not firm yet: it cannot be left for a talk
const isBase = ls => !!(ls && (ls.rule || ls.gap || ls.kind === 'gap')) && !firmIn(S.know, ls.key);
// Is there a lesson left before the check? Without one the module is known, and what was the hardest in it can be gone over with the teacher
const lessonLeft = lv => routeOf(lv, S).find(x => !x.lock);
const hardest = lv => { const m = standOf(lv, S).now, x = m && [...m.list].sort((a, b) => a.k.v - b.k.v || a.n - b.n)[0]; return x ? { ...x, kind: 'again', why: 'Закрепим перед проверкой' } : freeTalk(lv); };
// what the student has chosen for the next lesson: { key } a topic of the plan, { own } a lesson of their own, talk: no new rule.
// What is closed is not taken, whoever has asked for it
function nextLesson() {
  if (!S.trial || (S.wish && S.wish.trial)) return TRIAL;
  const w = S.wish || {}, lv = courseLevel() || 'A1', x = (w.own && (!w.own.ask || ownOpen(w.own.level)) ? w.own : null) || openTopic(w.key) || lessonLeft(lv) || hardest(lv);
  return w.talk && !isBase(x) ? { ...x, talk: true } : x;
}
// what comes next at all: { lesson }, { check: the module } or { exam: the level }
function upNext() {
  const lv = courseLevel() || 'A1', w = S.wish || {}, s = standOf(lv, S);
  if (!S.trial || w.trial || w.own || openTopic(w.key) || lessonLeft(lv)) return { lesson: nextLesson() };
  return s.now ? { check: s.now } : s.exam.ok ? { lesson: nextLesson() } : { exam: lv };
}
const stepName = x => x.check ? `Проверка: ${x.check.t}` : x.exam ? `Экзамен\u00a0${x.exam}` : nameOf(x.lesson);
// the highest level the student has had: by the test or by passing the ones before it. A higher one is not simply chosen
const topLevel = () => LV[Math.max(0, LV.indexOf(courseLevel()), ...S.past.map(p => LV.indexOf(p.lv)))];
// the material of a talk is not the material of a lesson on the same topic
const packKey = ls => ls.key + (ls.talk ? ':talk' : '');
// the lesson is over: how the topic went. When all of a level is firm, the next one begins
function planAfter(L, rep, full) {
  const ls = L.lesson, at = rep.at;
  if (L.trial) {
    if (S.wish && S.wish.trial) S.wish = null;
    // right and wrong answers of the test already say something about the topics
    if (L.level) for (const r of L.tested) { const key = TESTS[r.id], k = key && S.know[key]; if (key && !(k && k.n)) S.know[key] = { v: r.ok ? k && k.at === at ? Math.min(k.v, 0.7) : 0.7 : 0.2, n: 0, at }; }
    return;
  }
  if (!full) return;
  S.wish = null;
  if (ls.talk && !ls.g) return;
  const lv = courseLevel(), mod = standOf(lv, S).mods.find(m => m.list.some(x => x.key === ls.key));
  const list = L.taskLog.filter(it => it.k === 'task' && !it.open && !it.review && !it.mix && answered(it));
  rep.v = gradeOf({ say: L.mastery, right: list.filter(it => it.state === 'ok' && !it.tries).length, all: list.length });
  S.know[ls.key] = { ...learnt(S.know[ls.key], rep.v, at), ...(ls.gap ? { g: lv } : {}) };
  // a topic of the student's own may come back too
  if (ls.own && !S.own.some(x => x.key === ls.key)) S.own.push({ key: ls.key, level: ls.level, t: ls.t, g: ls.g, v: ls.v, ask: ls.ask, own: true, why: ls.why });
  S.own = S.own.slice(-40);
  const now = standOf(lv, S), m = mod && now.mods[mod.n - 1];
  // four firm lessons, and nobody is a complete beginner any more
  if (S.level === 'A0' && now.pass >= 4) S.level = 'A1';
  // the last rule of the module has become firm: its topics are open; the last lesson: the check comes next
  if (m && !m.ok) { if (mod.left && !m.left) rep.base = m.t; if (m.list.every(x => x.ok)) rep.check = m.key; }
}
// A check or an exam is over. list: [{ key: the lesson a question was about, ok }]. A check that is passed opens the next module, an exam the next level;
// one that is not says what is known already and what is not
function checkAfter(key, list, at) {
  const exam = key.endsWith('!'), lv = key.split(/[#!]/)[0], v = Math.round(list.filter(x => x.ok).length / (list.length || 1) * 100) / 100, k = S.know[key], by = {}, set = (key, v) => { S.know[key] = { v, n: 0, at }; };
  for (const x of list) { const b = by[x.key] = by[x.key] || [0, 0]; b[1]++; if (x.ok) b[0]++; }
  for (const [key, [ok, n]] of Object.entries(by)) {
    const k = S.know[key], s = ok / n;
    if (k && k.n) k.v = Math.round((k.v * 0.7 + s * 0.3) * 100) / 100;
    else if (s < 0.7) set(key, 0.3);
    else if (s === 1 && n > 1) set(key, PASS);
  }
  const res = { key, lv, exam, v, ok: v >= PASS, first: !(k && k.v >= PASS), weak: Object.entries(by).filter(([, [ok, n]]) => ok / n < 0.7).map(([key]) => key), up: '', mods: [] };
  S.know[key] = { v: Math.max(k ? k.v : 0, v), n: (k ? k.n : 0) + 1, at };
  // an exam that is not passed still passes the modules in which everything was right
  if (exam && !res.ok) for (const m of MODS[lv]) { const a = m.list.map(x => by[x.key]).filter(Boolean), n = a.reduce((s, x) => s + x[1], 0); if (n > 2 && a.every(x => x[0] === x[1]) && !(S.know[m.key] && S.know[m.key].v >= PASS)) { set(m.key, PASS); res.mods.push(m.key); } }
  if (exam && res.ok && courseLevel() === lv) { const up = LV[LV.indexOf(lv) + 1]; if (up) S.level = res.up = up; }
  save();
  return res;
}
// ---------- tests and practice without the teacher (quiz.js) ----------
// a check asks twice about every lesson of its module, an exam goes over the whole level, a practice takes about five minutes
const EXAM_LEN = 40, TRAIN_LEN = 12;
const testLen = key => key.endsWith('!') ? EXAM_LEN : Math.max(14, modOf(key).list.length * 2);
const testTime = key => key.endsWith('!') ? 'около\u00a025\u00a0минут' : 'около\u00a08\u00a0минут';
// may it be taken now?
function testOpen(key) { const m = modOf(key), lv = m ? m.lv : key.slice(0, -1); if (!LV.includes(lv)) return false; const s = standOf(lv, S); return m ? !s.mods[m.n - 1].lock : !s.exam.lock; }
// a check that has been left goes on for a day
function halfTest(key) { const h = store.get('quiz', null); return h && h.key === key && arrOf(h.qs).length > halfDone(h) && Date.now() - h.at < 864e5 ? h : null; }
const halfDone = h => arrOf(h.list).filter(Boolean).length;
// What a practice is about. '=A1.be,A1.have': these lessons. '=': what the student has had, the weakest first, or the beginning of their module
function trainKeys(v) {
  const L = v.slice(1).split(',').filter(topicOf), s = standOf(courseLevel() || 'A1', S), all = [...s.gaps, ...s.mods.flatMap(m => m.list)];
  if (L.length) return L;
  const had = all.filter(x => x.k.at).sort((a, b) => a.k.v - b.k.v || b.k.at - a.k.at), far = had.slice(4).sort((a, b) => a.k.at - b.k.at), more = (s.now || s.mods[0]).list.filter(x => !x.k.at);
  return [...had.slice(0, 4), ...far, ...more].slice(0, 6).map(x => x.key);
}
// A practice is over. A lesson that has not settled counts as firm when its practice has gone well: nobody pays twice for the same rule
function trainAfter(key, list, at) {
  const by = {}, lv = courseLevel() || 'A1', left = standOf(lv, S).mods.map(m => m.left);
  for (const x of list) { const b = by[x.key] = by[x.key] || [0, 0]; b[1]++; if (x.ok) b[0]++; }
  let n = 0;
  for (const [key, [ok, all]] of Object.entries(by)) { const k = S.know[key]; if (k && k.n && k.v < FIRM && all > 4 && ok / all >= PASS) { k.v = FIRM; n++; } }
  if (n) save();
  const m = n && standOf(lv, S).mods.find((m, i) => left[i] && !m.left);
  return { key: '', ok: list.filter(x => x.ok).length / (list.length || 1) >= PASS, weak: Object.entries(by).filter(([, [ok, all]]) => ok < all).map(([key]) => key), base: m ? m.t : '', firm: n, mods: [] };
}
// the homework says something about the topic too, once
function planWork(rep) {
  const s = rep.hwk && rep.hwk.sum, k = S.know[rep.key];
  if (!s || rep.hwk.kn || !k || !s.all || s.done < s.parts) return;
  rep.hwk.kn = 1;
  k.v = Math.round((k.v * 0.7 + s.ok / s.all * 0.3) * 100) / 100;
}
// is the level right? 1: three easy lessons in a row, -1: two that were too hard
function shiftOf() {
  const lv = courseLevel(), i = LV.indexOf(lv), v = S.history.filter(h => !h.trial && h.v != null).slice(0, 3).filter(h => h.level === lv).map(h => h.v);
  return v.length === 3 && v.every(x => x >= 0.9) && i < LV.length - 1 ? 1 : v.length > 1 && v[0] < 0.36 && v[1] < 0.36 && i > 0 ? -1 : 0;
}

// a plan of an older version: which lessons are done, and the ones a teacher has added
if (!store.get('know')) {
  for (const [key, on] of Object.entries(store.get('done', {}) || {})) if (on && topicOf(key)) S.know[key] = { v: 0.75, n: 1, at: 1 };
  for (const [lv, list] of Object.entries(store.get('plan', {}) || {})) if (LV.includes(lv)) for (const x of arrOf(list)) if (x && x.added && x.t) S.own.push({ key: String(x.key), level: lv, t: x.t, g: x.g || '', v: x.v || '', own: true, why: x.why || '' });
  if (Object.keys(S.know).length || S.own.length) save();
}
if (renewKeys(S.know)) save();
