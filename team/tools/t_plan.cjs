// the plan alone, without a page: node t_plan.cjs
const fs = require('fs'), vm = require('vm'), R = '/home/user/9opamine.github.io/';
const S = { goal: '', know: {}, own: [], wish: null, trial: true, level: 'A2', history: [], past: [], mem: { facts: [] }, likes: [] };
const src = ['data.js', 'course.js', 'plan.js'].map(f => fs.readFileSync(R + f, 'utf8').replace("'use strict';", '')).join('\n');
const ctx = vm.createContext({ console, S, store: { get: (k, d) => k === 'know' ? {} : d }, save() {}, arrOf: v => Array.isArray(v) ? v : [], courseLevel: () => S.level === '?' ? null : S.level === 'A0' ? 'A1' : S.level, answered: it => it.state === 'ok' || it.state === 'bad', Math, Date });
vm.runInContext(src + '\nthis.X = { routeOf, route, standOf, openTopic, ownOpen, isBase, topLevel, nextLesson, upNext, stepName, planAfter, checkAfter, ownLesson, shiftOf, gradeOf, renewKeys, topicOf, modOf, GOALS, COURSE, MODS, LV, TESTS, ONCE_KEYS };', ctx);
const X = ctx.X, { route, standOf, openTopic, ownOpen, nextLesson, upNext, planAfter, checkAfter, ownLesson, shiftOf } = X;
let ok = 0, bad = 0, T = 1000;
const is = (x, c, y = '') => { c ? ok++ : bad++; console.log(c ? '  ok  ' : '  FAIL', x, c ? '' : JSON.stringify(y)); };
const fresh = (o = {}) => Object.assign(S, { goal: '', know: {}, own: [], wish: null, trial: true, level: 'A2', history: [], past: [] }, o);
const lv = () => S.level === 'A0' ? 'A1' : S.level, keys = l => l.map(x => x.key).join(' ');
const lesson = (say = 'solid', right = 8, all = 8, ls = nextLesson()) => { T += 10; const L = { lesson: ls, mastery: say, tested: [], taskLog: Array.from({ length: all }, (_, i) => ({ k: 'task', state: i < right ? 'ok' : 'bad', tries: 0 })) }, rep = { at: T, key: ls.key, level: ls.level }; planAfter(L, rep, true); return { key: ls.key, rep }; };
const check = (key, part = 1, per = 2) => { T += 10; const list = (key.endsWith('!') ? X.COURSE[key.slice(0, 2)] : X.modOf(key).list).flatMap(x => Array(per).fill(x.key)); return checkAfter(key, list.map((k, i) => ({ key: k, ok: i < Math.round(list.length * part) })), T); };
const nextIs = () => { const x = upNext(); return x.lesson ? x.lesson.key : x.check ? x.check.key : x.exam + '!'; };

for (const l of X.LV) is(`${l}: ${X.MODS[l].length} modules, ${X.COURSE[l].length} lessons, the rules stand first in every module`, X.MODS[l].every(m => { const i = m.list.findIndex(x => !x.rule); return i > 0 && m.list.slice(i).every(x => !x.rule); }));
is('no lesson twice', new Set(X.LV.flatMap(l => X.COURSE[l].map(x => x.key))).size === X.LV.reduce((n, l) => n + X.COURSE[l].length, 0));
is('every question of the level test and every old key leads to a lesson', Object.values(X.TESTS).every(k => X.topicOf(k)) && X.LV.every(l => X.ONCE_KEYS[l].split(',').every(x => x.split(' ').every(id => X.topicOf(`${l}.${id}`)))), [Object.values(X.TESTS).filter(k => !X.topicOf(k)), X.LV.flatMap(l => X.ONCE_KEYS[l].split(',').flatMap(x => x.split(' ')).filter(id => !X.topicOf(`${l}.${id}`)))]);

fresh();
{ const s = standOf('A2', S), [a, b] = s.mods, rules = a.list.filter(x => x.rule); console.log('  A2:', keys(a.list));
  is('at first the rules of the first module are open and nothing else', rules.every(x => !x.lock) && a.list.filter(x => !x.rule).every(x => x.lock === 'base') && b.lock === 'mod' && b.list.every(x => x.lock === 'mod') && s.exam.lock === '' && !s.own && s.now.key === 'A2#1');
  is('the way goes over the module in its order, rules first', keys(route('A2')) === keys(a.list), keys(route('A2')));
  is('levels above are closed, levels below are open', standOf('B1', S).mods.every(m => m.lock === 'level' && m.list.every(x => x.lock === 'level')) && standOf('B1', S).exam.lock === 'level' && standOf('A1', S).mods.every(m => !m.lock && m.list.every(x => !x.lock)));
  const topic = a.list.find(x => !x.rule).key, second = rules[1].key, far = b.list[0].key;
  is('what is closed is not taken', !openTopic(topic) && !openTopic(far) && !openTopic('B1.perf-past') && openTopic(second).key === second && !!openTopic('A1.be'));
  S.wish = { key: topic }; is('not even by a wish', nextLesson().key === rules[0].key, nextLesson().key);
  S.wish = { key: second }; is('another rule of the module may be chosen', nextLesson().key === second);
  S.wish = { own: ownLesson('A2', 'собеседование в пятницу') }; is('a topic of one\'s own waits', nextLesson().key === rules[0].key, nextLesson().key);
  S.wish = { key: second, talk: true }; is('a rule cannot be left for a talk', !nextLesson().talk);
  S.wish = { key: 'A1.be', talk: true }; is('nor can one of a level below that has not been shown', !nextLesson().talk); }

fresh({ goal: 't' }); { const all = X.MODS.A2.map(m => { const s = standOf('A2', S).mods[m.n - 1]; return s.list.filter(x => x.fit).length; }); console.log('  fits travel, by modules:', all.join(' ')); is('an aim marks topics in most of the modules', all.filter(Boolean).length > 5); }

fresh(); const M1 = X.MODS.A2[0], R1 = M1.list.filter(x => x.rule).length; let r;
r = lesson('weak', 1, 8); is('what did not work comes back at once', nextLesson().key === r.key, nextLesson().key);
r = lesson('partly', 5, 8); is('what worked in part waits for something new', nextLesson().key !== r.key || S.know[r.key].v >= 0.6, nextLesson().key);
let n = 2; while (standOf('A2', S).mods[0].left && n < 40) { r = lesson(); n++; }
is(`the rules are firm after ${n} lessons (${R1} of them in the module): the topics open and the results say so`, r.rep.base === M1.t && standOf('A2', S).mods[0].list.every(x => !x.lock) && standOf('A2', S).mods[1].lock === 'mod', r.rep);
while (!r.rep.check && n < 60) { r = lesson(); n++; }
is('after the last lesson comes the check, the next module still waits', r.rep.check === 'A2#1' && nextIs() === 'A2#1' && standOf('A2', S).mods[1].lock === 'mod', [r.rep, nextIs()]); console.log('  ', X.stepName(upNext()), '/ a lesson instead:', nextLesson().key, nextLesson().why);
let c = check('A2#1', 0.6); is('a check that is not passed opens nothing', !c.ok && c.weak.length > 0 && standOf('A2', S).mods[1].lock === 'mod', c); console.log('   weak:', c.weak.join(' '), '| next:', nextIs());
c = check('A2#1', 0.9); is('a passed one opens the next module', c.ok && c.first && standOf('A2', S).mods[0].ok && !standOf('A2', S).mods[1].lock && nextIs() === X.MODS.A2[1].list[0].key, [c, nextIs()]);
c = check('A2#1', 0.5); is('a worse result later takes nothing back', S.know['A2#1'].v >= 0.8 && standOf('A2', S).mods[0].ok && !c.first);
c = check('A2#2', 1); is('a check may be taken at once: the module is passed without its lessons', c.ok && standOf('A2', S).mods[1].ok && standOf('A2', S).mods[1].list.every(x => x.ok) && nextIs() === X.MODS.A2[2].list[0].key, nextIs());
S.own.push({ key: 'A2+x', level: 'A2', t: 'Артикли', g: 'articles', v: '', own: true, by: 'emma', why: 'путались a и the' }); is('a lesson the teacher has added comes next', nextLesson().key === 'A2+x' && nextIs() === 'A2+x'); r = lesson(); is('and leaves the plan when it is passed', nextLesson().key === X.MODS.A2[2].list[0].key && standOf('A2', S).more[0].ok);
c = check('A2!', 0.5); is('an exam that is not passed: the level stays, modules with everything right are passed', !c.ok && S.level === 'A2' && c.mods.length > 0 && c.mods.every(k => standOf('A2', S).mods.find(m => m.key === k).ok), c.mods); console.log('   passed by it:', c.mods.join(' '), '| next:', nextIs());
for (const m of X.MODS.A2) if (!standOf('A2', S).mods[m.n - 1].ok) check(m.key, 1);
is('all modules are passed: the exam comes next, own topics are open', nextIs() === 'A2!' && ownOpen('A2') && !ownOpen('B1'), nextIs()); S.wish = { own: ownLesson('A2', 'собеседование в пятницу') }; is('now an own topic is taken', nextLesson().ask === 'собеседование в пятницу' && nextLesson().t === 'Собеседование в пятницу'); lesson(); is('the wish is over after the lesson', S.wish === null);
c = check('A2!', 0.85); is('the exam lifts the level', c.ok && c.up === 'B1' && S.level === 'B1' && nextIs() === X.MODS.B1[0].list[0].key, [c.up, S.level, nextIs()]);
is('the level behind stays open, own topics too', standOf('A2', S).mods.every(m => m.ok) && ownOpen('A2') && !ownOpen('B1') && route('A2').length === 0, route('A2').length);

fresh(); planAfter({ trial: true, level: 'A2', tested: [{ id: 'A2-1', ok: true }, { id: 'A2-2', ok: false }, { id: 'B1-5', ok: false }, { id: 'A2-5', ok: false }, { id: 'A1-1', ok: true }] }, { at: 100 }, true);
{ const s = standOf('A2', S); console.log('  after a test:', keys(route('A2')), '|', route('A2').map(x => x.why || '-').join(' / ')); is('an error of the level below becomes a gap and stands in the way', keys(s.gaps) === 'A1.some' && route('A2').some(x => x.key === 'A1.some'), keys(s.gaps)); is('a right answer of the test does not pass a lesson', !s.mods[0].list.some(x => x.ok));
  S.wish = { key: 'A1.some' }; lesson(); is('a gap that is closed stays in sight', standOf('A2', S).gaps.length === 1 && standOf('A2', S).gaps[0].ok && !route('A2').some(x => x.key === 'A1.some')); }
fresh({ level: 'A0' }); for (let i = 0; i < 4; i++) lesson(); is('four firm lessons: no longer a complete beginner', S.level === 'A1', S.level);
fresh({ level: 'B1' }); { const k = X.MODS.B1[0].list[0].key; for (let i = 0; i < 4; i++) { S.wish = { key: k }; lesson('weak', 1, 8); } is('a rule that does not come is passed after four lessons: nobody is stuck', standOf('B1', S).mods[0].list[0].ok && nextLesson().key !== k, nextLesson().key); }
fresh({ level: 'C1' }); for (const m of X.MODS.C1) check(m.key); is('the last level: the exam, then free talks', nextIs() === 'C1!'); c = check('C1!'); is('nothing stands above it', c.ok && !c.up && S.level === 'C1' && nextIs() === 'C1~talk', nextIs());
fresh({ know: { 'A2.1': { v: 0.9, n: 1, at: 5 }, 'A2.2': { v: 0.4, n: 1, at: 6 }, 'A2.77': { v: 1, n: 1, at: 1 }, 'A2.past': { v: 0.5, n: 2, at: 9 } } }); X.renewKeys(S.know); is('old keys become new ones, a new mark is not lost', !Object.keys(S.know).some(k => /\.\d/.test(k)) && S.know['A2.past'].v === 0.5 && S.know['A2.past-did'].v === 0.4, S.know);
fresh({ past: [{ lv: 'B1' }] }); is('the highest level is remembered', X.topLevel() === 'B1');
fresh({ history: [0, 1, 2].map(() => ({ level: 'A2', v: 0.95 })) }); is('three easy lessons in a row', shiftOf() === 1); S.history = [0, 1].map(() => ({ level: 'A2', v: 0.2 })); is('two hard ones', shiftOf() === -1);
fresh({ trial: false, level: '?' }); is('without a level: the first lesson', !!nextLesson() && upNext().lesson === nextLesson() && standOf('A1', S).now.key === 'A1#1');
console.log(`${ok} ok, ${bad} fail`);
