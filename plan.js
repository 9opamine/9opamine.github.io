'use strict';
// The plan of the lessons. Nobody has to go through a fixed number of them: the topics of a level are a map, and the way over
// it is laid anew after every lesson, from what this student can do already, what was hard and what they need English for.
// The student may change the next lesson in any way: another topic, one of their own, only a talk, a shorter time.

// what English is needed for. en: as the teacher and the writer of the material read it
const GOALS = [
  { id: 'c', key: 'everyday', ru: 'Общение', why: 'Пригодится в разговоре', en: 'easy everyday conversation: friends, new people, small talk' },
  { id: 'w', key: 'work', ru: 'Работа', why: 'Пригодится на работе', en: 'work: meetings, interviews, messages to colleagues' },
  { id: 't', key: 'travel', ru: 'Путешествия', why: 'Пригодится в поездках', en: 'travel: airports, hotels, cafés, talking to people on the way' },
  { id: 'm', key: 'abroad', ru: 'Переезд', why: 'Пригодится после переезда', en: 'living abroad: housing, doctors, documents, shops, neighbours' },
  { id: 's', key: 'study', ru: 'Учёба', why: 'Пригодится в учёбе', en: 'studies and exams: clear answers, longer texts, arguments' }
];
const goalOf = id => GOALS.find(g => g.id === id || g.key === id) || null;
// what to work on first. sum: in the sentence about the programme; how: what the teacher does with it; pack: what the writer of
// the material does; part: which part of the homework comes first
const AIMS = [
  { id: 'talk', one: 'Речь', ru: 'Говорить свободнее', sum: 'упор на\u00a0речь', part: 'talk', en: 'speaking more freely', how: 'Give speaking the most room: explain briefly, turn tasks into a talk, let the student speak at length and correct after they have finished.', pack: 'Make the open tasks and the role-play about things worth talking over at length.' },
  { id: 'hear', one: 'Слух', ru: 'Понимать на\u00a0слух', sum: 'упор на\u00a0слух', part: 'ear', en: 'understanding spoken English', how: 'Train listening: three or four times in the lesson tell three to five sentences on the topic at a natural pace for the level without showing their text, then ask two questions about them; once say a sentence and let the student repeat it or type it.', pack: 'Write the scene and the sentences as people really speak, with short forms.' },
  { id: 'gram', one: 'Грамматика', ru: 'Разобраться в\u00a0грамматике', sum: 'упор на\u00a0грамматику', part: 'fix', en: 'understanding the grammar', how: 'They want to understand the grammar: ask why the form is what it is, compare it with a form they know, give two or three tasks more than usual.', pack: 'Make the lines of the rule exact: when the form is used, how it is built, what it is mixed up with.' },
  { id: 'word', one: 'Слова', ru: 'Расширить словарный запас', sum: 'упор на\u00a0новые слова', part: 'words', en: 'a larger vocabulary', how: 'They want more words: use every new word in two different situations, add one or two natural phrases of your own with show_words, and come back to all of them at the end.', pack: 'Give 10 words or phrases in place of 7, and use most of them in the scene and the tasks.' },
  { id: 'write', one: 'Письмо', ru: 'Писать без\u00a0ошибок', sum: 'упор на\u00a0письмо', part: 'text', en: 'writing without mistakes', how: 'They want to write well: twice in the lesson give a task of the kind write (a message, three to five sentences) and go over the text with them sentence by sentence.', pack: 'Make two of the tasks of the kind "write" in place of one "choose" and "draw".' }
];
const aimOf = id => AIMS.find(a => a.id === id) || null;
const LIKES = { film: ['Кино и\u00a0сериалы', 'films and series'], music: ['Музыка', 'music'], sport: ['Спорт', 'sport'], tech: ['Технологии', 'technology'], games: ['Игры', 'games'], books: ['Книги', 'books'], food: ['Еда', 'food and cooking'], trip: ['Путешествия', 'travelling'], biz: ['Бизнес', 'business'], science: ['Наука', 'science'], art: ['Искусство', 'art and design'], mind: ['Психология', 'psychology'], nature: ['Природа', 'nature'], auto: ['Авто', 'cars'], style: ['Стиль', 'fashion and style'], history: ['История', 'history'] };
const likesOf = list => arrOf(list).filter(k => LIKES[k]);
// what the material is written for: other answers, other material
const tasteOf = () => [S.goal, S.aim, likesOf(S.likes).join('+')].filter(Boolean).join(' ');
// who the student is, as the teacher and the writer of the material read it
const whoText = () => [S.age ? `They are ${S.age} years old.` : '', likesOf(S.likes).length ? `They like ${likesOf(S.likes).map(k => LIKES[k][1]).join(', ')}: take some of the examples from there.` : ''].filter(Boolean).join(' ');
// for which of them a topic is of special use, in the order of COURSE_RAW
const USE = {
  A1: ['cwtms', 'cwt', 'cm', 'wc', 'c', 'tm', 'mt', 'ws', 'cs', 'tm', 'c', 'cs'],
  A2: ['tc', 'cw', 'ms', 'tw', 'wc', 'ws', 'mw', 'cs', 'tm', 'c', 'wm', ''],
  B1: ['wc', 'ws', 'wt', 'cs', 'ct', 'ws', 'cw', 'ct', 'sm', 'cm', 'cmt', 'ws'],
  B2: ['ct', 'c', 'm', 'ws', 'w', 'cm', 'sw', 'cs', 'cst', 'w', 'ws', 'sw'],
  C1: ['s', 'ws', 'ws', 'wm', 's', 'cm', 'ct', 'wm', 'sc', 'w', 'ws', 'ct']
};
LV.forEach(l => COURSE[l].forEach((x, i) => { x.use = USE[l][i]; }));
const topicOf = key => COURSE[String(key).split('.')[0]] ? COURSE[String(key).split('.')[0]].find(x => x.key === key) : null;
// what the questions of the level test tell about the topics
const TESTS = {
  'A1-1': 'A1.1', 'A1-2': 'A1.1', 'A1-3': 'A1.5', 'A1-4': 'A1.7', 'A1-5': 'A1.3', 'A1-6': 'A1.1', 'A1-7': 'A1.3',
  'A2-1': 'A2.1', 'A2-2': 'A2.2', 'A2-3': 'A2.3', 'A2-4': 'A1.9', 'A2-5': 'A1.10', 'A2-6': 'A2.2', 'A2-7': 'A2.5',
  'B1-1': 'B1.2', 'B1-2': 'B1.3', 'B1-3': 'A2.6', 'B1-4': 'A2.8', 'B1-5': 'A2.7', 'B1-6': 'B1.6', 'B1-7': 'B1.2',
  'B2-1': 'B2.6', 'B2-2': 'B2.5', 'B2-3': 'B2.4', 'B2-4': 'B1.8', 'B2-5': 'B2.3', 'B2-6': 'B1.10', 'B2-7': 'B2.2',
  'C1-1': 'C1.1', 'C1-2': 'C1.3', 'C1-3': 'C1.1', 'C1-4': 'C1.6', 'C1-5': 'C1.1', 'C1-6': 'C1.6', 'C1-7': 'C1.3'
};

// ---------- how well a topic is known ----------
// know[key] = { v: from 0 to 1, n: how many lessons it has had (0: only seen in the test), at: when the last one was }
const FIRM = 0.6;
const SAY = { solid: 1, partly: 0.62, weak: 0.25 };
// say: what the teacher thinks of it; right of all: the tasks answered right at the first try
function gradeOf({ say = '', right = 0, all = 0 }) {
  const a = SAY[say], b = all ? right / all : null;
  return a == null ? b == null ? FIRM : b : all >= 3 ? a * 0.55 + b * 0.45 : a;
}
const learnt = (k, v, at) => ({ v: Math.round((k && k.n ? k.v * 0.3 + v * 0.7 : v) * 100) / 100, n: (k ? k.n : 0) + 1, at });

// ---------- the way over a level ----------
// st: { goal, know, own }. What comes first is first; topics that are known already are at the end.
// kind: 'own' asked for by the student or the teacher, 'gap' from a level below, 'again' did not settle, 'new', 'sure' known
function routeOf(lv, st) {
  const know = st.know || {}, goal = st.goal || '', below = LV.slice(0, Math.max(0, LV.indexOf(lv))), none = { v: 0, n: 0, at: 0 };
  // what is missing from the levels below comes in between
  const gaps = below.flatMap(l => COURSE[l]).filter(x => know[x.key] && know[x.key].v < 0.45 && know[x.key].n < 3).map(x => ({ ...x, gap: true }));
  const all = [...COURSE[lv], ...gaps, ...(st.own || []).filter(x => x.level === lv)].map((x, i) => {
    const k = know[x.key] || none;
    return { ...x, k, i, fit: !!goal && (x.use || '').includes(goal), kind: x.gap ? 'gap' : k.n ? k.v < FIRM && k.n < 4 ? 'again' : 'sure' : x.own ? 'own' : 'new' };
  });
  const last = Math.max(0, ...all.map(x => x.k.n ? x.k.at : 0)), of = (...kinds) => all.filter(x => kinds.includes(x.kind));
  // the first topic of a level opens it, a look back closes it; the others move up when they serve the aim or were wrong in
  // the test, and wait when the test has shown that they are known
  const seen = x => x.k.at && !x.k.n, place = x => /^review/.test(x.g) ? 99 : x.i === 0 && !(seen(x) && x.k.v >= FIRM) ? -9 : x.i - (x.fit ? 2.6 : 0) + (seen(x) ? x.k.v >= FIRM ? 5 : -3 : 0);
  const own = of('own'), fresh = [...of('new').sort((a, b) => place(a) - place(b)), ...own.filter(x => x.later)];
  // what did not work at all comes back at once, in another way; what worked in part waits for one new lesson
  const hard = of('again', 'gap').sort((a, b) => a.k.v - b.k.v), now = hard.filter(x => x.k.n && (x.k.at !== last || x.k.v < 0.35)).slice(0, 1), rest = hard.filter(x => !now.includes(x));
  const way = [...own.filter(x => !x.later), ...now];
  while (fresh.length || rest.length) { if (fresh.length) way.push(fresh.shift()); if (rest.length) way.push(rest.shift()); }
  const why = x => x.kind === 'gap' ? `Пробел уровня ${x.level}: закроем его` : x.kind === 'again' ? x.k.v < 0.35 ? 'Пройдём ещё раз, другим способом' : 'Закрепим: получалось не всё'
    : x.why || (x.kind === 'new' && seen(x) ? x.k.v >= FIRM ? 'Судя по тесту, знакомо: пройдём быстрее' : 'В тесте здесь была ошибка' : x.fit ? goalOf(goal).why : '');
  return [...way, ...of('sure').sort((a, b) => b.k.at - a.k.at)].map((x, i) => ({ ...x, why: why(x), n: i + 1 }));
}

// ---------- the student's own plan ----------
const route = lv => routeOf(lv, S);
const LENS = [20, 35, 50];
const lessonLen = () => LENS.includes(S.len) ? S.len : 50;
const capital = x => x ? x[0].toUpperCase() + x.slice(1) : x;
// a lesson on what the student has asked for in their own words
function ownLesson(lv, x) {
  const t = String(x).replace(/\s+/g, ' ').trim().slice(0, 160);
  return { key: `${lv}~${Math.random().toString(36).slice(2, 8)}`, level: lv, t: capital(t.length > 46 ? t.slice(0, 44).replace(/\s+\S*$/, '') + '…' : t), g: '', v: '', ask: t, own: true, why: 'Твоя тема', kind: 'own', k: { v: 0, n: 0, at: 0 } };
}
const freeTalk = lv => ({ key: `${lv}~talk`, level: lv, t: 'Свободный разговор', g: '', v: '', own: true, talk: true, kind: 'own', why: '', k: { v: 0, n: 0, at: 0 } });
// what the student has chosen for the next lesson: { key } a topic of the plan, { own } a lesson of their own, talk: no new rule
function nextLesson() {
  if (!S.trial || (S.wish && S.wish.trial)) return TRIAL;
  const w = S.wish || {}, lv = courseLevel() || 'A1', list = route(lv), x = w.own || list.find(x => x.key === w.key) || (w.key && topicOf(w.key)) || list.find(x => x.kind !== 'sure') || freeTalk(lv);
  return w.talk ? { ...x, talk: true } : x;
}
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
  const list = L.taskLog.filter(it => it.k === 'task' && !it.open && !it.review && answered(it));
  rep.v = gradeOf({ say: L.mastery, right: list.filter(it => it.state === 'ok' && !it.tries).length, all: list.length });
  S.know[ls.key] = learnt(S.know[ls.key], rep.v, at);
  // a topic of the student's own may come back too
  if (ls.own && !S.own.some(x => x.key === ls.key)) S.own.push({ key: ls.key, level: ls.level, t: ls.t, g: ls.g, v: ls.v, ask: ls.ask, own: true, why: ls.why });
  S.own = S.own.slice(-40);
  const lv = courseLevel(), way = route(lv), firm = way.filter(x => x.kind === 'sure').length;
  // four firm topics, and nobody is a complete beginner any more
  if (S.level === 'A0' && firm >= 4) S.level = 'A1';
  if (firm === way.length) { const up = LV[LV.indexOf(lv) + 1]; if (up) { S.level = up; rep.up = up; } }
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
