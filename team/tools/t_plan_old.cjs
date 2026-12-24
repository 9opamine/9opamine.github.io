// the plan alone, without a page
const fs = require('fs'), vm = require('vm'), R = '/home/user/9opamine.github.io/';
const S = { goal: '', know: {}, own: [], wish: null, len: 50, trial: true, level: 'A2', history: [], past: [], mem: { facts: [] } };
const src = ['data.js', 'plan.js'].map(f => fs.readFileSync(R + f, 'utf8').replace("'use strict';", '')).join('\n');
const ctx = vm.createContext({ console, S, store: { get: (k, d) => k === 'know' ? {} : d }, save() {}, arrOf: v => Array.isArray(v) ? v : [], courseLevel: () => S.level === 'A0' ? 'A1' : S.level, answered: it => it.state === 'ok' || it.state === 'bad', Math, Date });
vm.runInContext(src + '\nthis.X = { routeOf, route, standOf, openTopic, ownOpen, isBase, topLevel, nextLesson, planAfter, ownLesson, shiftOf, gradeOf, GOALS, COURSE, LV, BASE, AFTER };', ctx);
const X = ctx.X, { route, standOf, openTopic, ownOpen, nextLesson, planAfter, ownLesson, shiftOf } = X;
let ok = 0, bad = 0;
const is = (x, c, y = '') => { c ? ok++ : bad++; console.log(c ? '  ok  ' : '  FAIL', x, c ? '' : y); };
const lv = () => S.level === 'A0' ? 'A1' : S.level, top = (n = 5) => route(lv()).slice(0, n).map(x => `${x.key}${x.kind === 'new' ? '' : ':' + x.kind}${x.lock ? '*' : ''}`).join(' ');
const lesson = (say, right, all, at) => { const ls = nextLesson(), L = { lesson: ls, mastery: say, tested: [], taskLog: Array.from({ length: all }, (_, i) => ({ k: 'task', state: i < right ? 'ok' : 'bad', tries: 0 })) }, rep = { at, key: ls.key, level: ls.level }; planAfter(L, rep, true); S.history.unshift(rep); return Object.assign(ls, { rep }); };
for (const l of X.LV) { const c = X.COURSE[l]; is(`${l}: 14 topics, 6 of them the base, every one has a place`, c.length === 14 && c.filter(x => x.base).length === 6 && new Set([...X.BASE[l].map(x => x[0]), ...X.AFTER[l]]).size === 14 && c.every(x => x.base || x.at >= 0)); }
console.log('A2, no aim:  ', top(14));
is('only the base is open', route('A2').filter(x => !x.lock).every(x => x.base) && route('A2').filter(x => x.lock === 'base').length === 8);
is('the rules go in their order', route('A2').filter(x => !x.lock).map(x => x.rule).join() === X.BASE.A2.map(x => x[1]).join());
const base = top(14); S.goal = 't'; console.log('A2, travel:  ', top(14)); is('the aim changes the order of the topics, not of the rules', base !== top(14) && top(6) === base.split(' ').slice(0, 6).join(' '));
is('levels above are closed, levels below are open', route('B1').every(x => x.lock === 'level') && route('A1').every(x => !x.lock));
is('a closed topic is not taken', openTopic('A2.3') === null && openTopic('B1.1') === null && openTopic('A2.4').key === 'A2.4' && openTopic('A1.6').key === 'A1.6');
S.wish = { key: 'A2.3' }; is('not even by a wish', nextLesson().key === 'A2.13', nextLesson().key); S.wish = { key: 'A2.5' }; is('another rule of the base may be chosen', nextLesson().key === 'A2.5');
S.wish = { own: ownLesson('A2', 'собеседование в пятницу') }; is('a topic of one\'s own waits', nextLesson().key === 'A2.13', nextLesson().key); S.wish = { key: 'A2.13', talk: true }; is('a rule cannot be left for a talk', !nextLesson().talk); S.wish = null;
planAfter({ trial: true, level: 'A2', tested: [{ id: 'A2-1', ok: true }, { id: 'A2-2', ok: false }, { id: 'B1-5', ok: false }, { id: 'A2-5', ok: false }, { id: 'A1-1', ok: true }] }, { at: 100 }, true);
console.log('after a test:', top(14)); console.log('             ', route('A2').slice(0, 4).map(x => x.why || '-').join(' / '));
is('a gap of the level below belongs to the base', standOf('A2', S).base.some(x => x.key === 'A1.10' && x.kind === 'gap') && standOf('A2', S).base.length === 7);
const a = lesson('weak', 1, 8, 200); is('what did not work comes back at once', nextLesson().key === a.key, nextLesson().key);
const b = lesson('partly', 5, 8, 300); is('then something new', nextLesson().key !== b.key, nextLesson().key); console.log('after a weak and a partly one:', top(8));
let n = 0, r; while (!standOf('A2', S).open && n < 40) { r = lesson('solid', 8, 8, 400 + n); n++; if (n === 3) { const s = standOf('A2', S); console.log('   on the way:', s.base.map(x => (x.kind === 'sure' ? '+' : '') + x.key).join(' '), `${s.n}/${s.base.length}`); is('what is passed stands first', s.base.slice(0, s.n).every(x => x.kind === 'sure') && s.base.slice(s.n).every(x => x.kind !== 'sure')); } }
{ const s = standOf('A2', S); console.log(`base after ${n + 2} lessons:`, s.base.map(x => x.key).join(' '), '|', s.topics.map(x => x.key).join(' ')); is('the base is passed: the topics are open', s.n === s.base.length && s.topics.every(x => !x.lock) && r.rep.base === 'A2'); is('the gap has stayed in the list', s.base.some(x => x.key === 'A1.10')); is('own topics are still closed', !s.own && !ownOpen()); is('a mistake of the test leads, then the aim', nextLesson().key === 'A2.7' && route('A2')[1].key === 'A2.14', top(3)); }
S.own.push({ key: 'A2+x', level: 'A2', t: 'Артикли', g: 'articles', v: '', own: true, by: 'emma', why: 'путались a и the' }); is('a lesson of the teacher comes next and closes nothing', nextLesson().key === 'A2+x' && standOf('A2', S).open && standOf('A2', S).topics.some(x => x.key === 'A2+x' && !x.lock));
n = 0; while (S.level === 'A2' && n < 60) { r = lesson('solid', 9, 10, 500 + n); n++; }
console.log('more lessons to the next level:', n, '->', S.level); is('the level goes up when all is passed', S.level === 'B1' && r.rep.up === 'B1' && n < 14, n);
is('own topics are open on the level that is passed, closed on the new one', ownOpen('A2') && !ownOpen('B1'));
S.wish = { own: ownLesson('A2', 'собеседование в пятницу') }; is('an own topic is next', nextLesson().ask === 'собеседование в пятницу' && nextLesson().t === 'Собеседование в пятницу'); S.wish.talk = true; is('and may be only a talk', nextLesson().talk === true);
lesson('solid', 8, 8, 900); is('the wish is over after the lesson', S.wish === null); is('a talk leaves no mark', !Object.keys(S.know).some(k => k.includes('~')));
S.past = [{ lv: 'B1' }, { lv: 'A2' }]; S.level = 'A2'; is('the highest level is remembered', X.topLevel() === 'B1'); is('back on a level that is passed: everything is open', route('A2').every(x => !x.lock)); S.past = [];
S.level = 'A0'; S.know = {}; S.own = []; S.goal = ''; console.log('from zero:   ', top(14)); for (let i = 0; i < 4; i++) lesson('solid', 8, 8, 1900 + i); is('four firm topics: no longer a complete beginner', S.level === 'A1', S.level);
S.level = 'C1'; S.know = Object.fromEntries(X.COURSE.C1.map(x => [x.key, { v: 0.9, n: 1, at: 1 }])); is('everything known: a free talk', nextLesson().talk && nextLesson().key === 'C1~talk', nextLesson().key); is('and own topics', ownOpen());
S.level = 'B1'; S.know = {}; for (let i = 0; i < 4; i++) S.know['B1.1'] = { v: 0.3, n: 4, at: 5 }; is('a rule that does not come is passed after four lessons: nobody is stuck', route('B1').find(x => x.key === 'B1.1').kind === 'sure');
console.log(`${ok} ok, ${bad} fail`);
