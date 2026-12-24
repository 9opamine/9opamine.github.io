// a lesson that changes while it goes: pace by answers, change_plan, keep_focus, the sheet «Изменить», a talk, twenty minutes
// node adapt.cjs pace|change|focus|talk|short|trial [WxH[t]] [light|dark]
const { open, sleep } = require('./mock.cjs');
const what = process.argv[2], wh = process.argv[3] || '390x844t', th = process.argv[4] || 'light', t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number), pack = require('./packs.json');
let pass = 0, fail = 0;
const T = (n, ok, info) => { ok ? pass++ : fail++; console.log(ok ? '  ok  ' : ' FAIL ', n, ok && !process.env.V ? '' : '→ ' + (typeof info === 'string' ? info : JSON.stringify(info) || '').slice(0, 600)); };
const hist = { at: Date.now() - 864e5, key: 'A2.past-did', title: 'Расспроси о прошлом', trial: false, level: 'A2', min: 47, len: 50, v: 0.7, summary: 'x', homework: '', next: '', mistakes: [{ said: 'I goed home', correct: 'I went home', why: 'go — неправильный глагол' }], words: [], notes: [], log: [], facts: [], added: [], parked: [], focus: [] };
(async () => {
  const o = { w, h, touch: t, pack, store: { theme: th, trial: true, level: 'A2', name: 'Саша', goal: 'w', know: { 'A2.past-did': { v: 0.7, n: 1, at: hist.at } }, history: [hist], ...(what === 'talk' ? { wish: { talk: true }, len: 35, know: Object.fromEntries(['A2.pres', 'A2.q-order', 'A2.past', 'A2.past-did'].map(k => [k, { v: 0.8, n: 1, at: hist.at }])) } : what === 'change' ? { know: Object.fromEntries(Array.from({ length: 10 }, (_, i) => ['A2#' + (i + 1), { v: 0.9, n: 1, at: hist.at }])), wish: { own: { key: 'A2~abc12', level: 'A2', t: 'Новости недели', ask: 'новости недели', g: '', v: '', own: true, why: 'Твоя тема' } } } : what === 'short' ? { len: 20 } : what === 'trial' ? { trial: false, level: '?' } : {}) } };
  const { b, p, errs } = await open(o);
  const until = async (fn, ms = 9000, a) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await p.evaluate(fn, a); if (v) return v; await sleep(60); } return null; };
  const tool = (n, a) => p.evaluate(([n, a]) => __tool(n, a), [n, a || {}]), heard = () => until(() => S.L && S.L.turn && S.L.turn.done, 20000);
  const says = async (x, ms = 300) => { await p.evaluate(x => { __teach(x); }, x); await heard(); await sleep(ms); };
  const min = m => p.evaluate(m => { S.L.t0 = Date.now() - m * 60000; S.L.elapsed = m * 60000; S.L.nudged = [1, 1, 1, 1, 1, 1, 1]; }, m);
  const st = () => p.evaluate(() => ({ stage: S.L.stage, front: S.L.front && S.L.front.k, ease: S.L.ease, run: S.L.run, title: S.L.lesson.t, key: S.L.lesson.key, talk: !!S.L.lesson.talk, prog: document.querySelector('#c-prog').getAttribute('aria-valuetext'), card: (document.querySelector('#b-view .slide:last-child') || { innerText: '' }).innerText.replace(/\s+/g, ' ').slice(0, 140) }));
  const answer = async (clip, text) => { const n = await p.evaluate(() => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length); await p.evaluate(c => __say(c), clip); await until(n => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length > n, 7000, n); await p.evaluate(x => __heard(x), text); await sleep(350); };
  const shot = n => p.screenshot({ path: `v/ad-${what}-${wh}${th[0]}-${n}.png` });
  const type = async x => { await p.evaluate(x => { const L = S.L; L.typing = x; }, x); };
  await sleep(700);
  await p.evaluate(() => new Promise(ok => { const c = document.querySelector('.cab'); if (!c) { document.querySelector('.cta [data-act=start], [data-act=start]').click(); return ok(); } setTimeout(() => { ok(); document.querySelector('#cb-go').click(); }, 700); }));
  if (what === 'trial') { await sleep(900); await p.evaluate(() => document.querySelector('[data-act=gate-text]').click()); }
  T('урок начался', await until(() => S.L && Live.ready, 14000), await p.evaluate(() => S.screen));
  let r, s; const KEY = await p.evaluate(() => S.L.lesson.key);
  if (what === 'locked') {
    await says('Hi! How are you?'); await min(14); for (let i = 0; i < 3; i++) { s = await st(); if (s.stage === 'new') break; await tool('next_step'); await says('Next.', 100); }
    s = await st(); T('урок по правилу модуля', s.key === 'A2.pres' && s.stage === 'new', s);
    r = await tool('change_plan', { what: 'talk' }); s = await st(); T('пока правило не освоено, урок не превращается в болтовню', !s.talk && /opens the next topics/.test(r), r);
    r = await tool('change_plan', { what: 'topic', topic: 'футбол' }); s = await st(); T('своя тема закрыта, но входит в примеры', s.key === 'A2.pres' && /open when the whole level is passed/.test(r) && /футбол/.test(r), r);
    await p.evaluate(() => CALL.change(S.L)); await sleep(700); await shot('sheet'); T('в меню нет закрытого', await p.evaluate(() => !document.querySelector('.chg-f') && document.querySelectorAll('.chg-l button').length === 1), 0);
  }
  if (what === 'pace') {
    await says('Hi! How are you?'); await min(24); for (let i = 0; i < 4; i++) { s = await st(); if (s.stage === 'practice') break; await tool('next_step'); await says('Next.', 100); }
    s = await st(); T('идёт практика', s.stage === 'practice', s);
    const seenTasks = [];
    for (let i = 0; i < 4; i++) { const n = await p.evaluate(() => { const m = /number (\d+)/.exec(nextTask(S.L)); return m ? +m[1] : 0; }); seenTasks.push(n); if (/No new task yet/.test(r)) { await says('Why is it so?', 60); await answer('m_ok', 'It is past.'); } r = await tool('show_task', { number: n }); await says('Listen to the task and answer.', 60); const a = await p.evaluate(() => S.L.on.answer); await answer('m_went', a); r = await tool('check', { correct: true, said: a }); }
    s = await st(); T('четыре верных подряд: задания сложнее', s.ease === 1 && /Four right at once/.test(r), [s, r, seenTasks]);
    const nx = await p.evaluate(() => { const m = /number (\d+)/.exec(nextTask(S.L)); return m ? S.L.tasks[+m[1] - 1].kind || S.L.tasks[+m[1] - 1].k : ''; }); T('простые задания пропущены', !/choose|pick/.test(nx), nx);
    const all = [];
    for (let i = 0; i < 2; i++) { const n = await p.evaluate(() => { const m = /number (\d+)/.exec(nextTask(S.L)); return m ? +m[1] : 0; }); r = await tool('show_task', { number: n }); await says('Next task.', 60); for (let k = 0; k < 3; k++) { await answer('m_wrong', 'no idea'); r = await tool('check', { correct: false, said: 'no idea' }); all.push(r); if (process.env.V) console.log(i, k, await p.evaluate(() => [S.L.on.state, S.L.on.tries, S.L.run, S.L.ease].join()), JSON.stringify(r).slice(0, 330)); await says('Not quite. Try once more.', 80); if (await p.evaluate(() => S.L.on.state === 'bad')) break; } }
    s = await st(); T('две ошибки подряд: задания проще', s.ease === 0 && /Two wrong in a row/.test(all.join(' ')), [s, all]);
  }
  if (what === 'change') {
    await says('Hi! How are you?');
    await p.evaluate(() => CALL.clock(S.L)); await sleep(700); await shot('menu');
    await p.evaluate(() => CALL.change(S.L)); await sleep(700); await shot('sheet');
    const fit = await p.evaluate(() => { const s = document.querySelector('.chg').getBoundingClientRect(); return { top: Math.round(s.top), bottom: Math.round(innerHeight - s.bottom), h: Math.round(s.height), sc: document.querySelector('.chg').scrollHeight - document.querySelector('.chg').clientHeight }; }); T('окно помещается', fit.top >= 8 && fit.bottom >= 8 && fit.sc <= 0, fit);
    const n0 = await p.evaluate(() => __sent.length); await p.focus('#chg-m'); await p.keyboard.press('ArrowLeft'); await sleep(600); await sleep(900);
    const sent = await p.evaluate(n => JSON.stringify(__sent.slice(n)), n0); T('преподаватель узнал: больше русского', /changed the lesson/.test(sent) && /About 60 %/.test(sent) && await p.evaluate(() => S.mix === -1), sent); await shot('after');
    await says('Хорошо, продолжим.');
    r = await tool('change_plan', { what: 'easier' }); s = await st(); T('проще', s.ease === -1 && /show_task|easier|simpl|smaller steps/i.test(r) && !/show_task with number/.test(r), r);
    r = await tool('change_plan', { what: 'harder' }); s = await st(); T('сложнее', s.ease === 0, r);
    r = await tool('change_plan', { what: 'repeat' }); T('объяснить ещё раз: время добавлено', /another side/.test(r) && await p.evaluate(() => S.L.extra === 4), r);
    r = await tool('change_plan', { what: 'topic', topic: 'собеседование' }); s = await st(); T('другая тема, материал готовится', /writing the material/.test(r) && /обеседование/.test(s.title), [r, s]);
    const got = await until(() => S.L.pack && S.L.tasks.length, 6000); T('материал новой темы пришёл', !!got && /material/i.test(await p.evaluate(() => JSON.stringify(__sent.slice(-3)))), await p.evaluate(() => JSON.stringify(__sent.slice(-3)).slice(0, 500)));
    await says('Давай про собеседование.'); s = await st(); await shot('topic');
    await min(26); r = await tool('next_step'); await says('Дальше.'); s = await st(); T('урок идёт дальше по новой теме', !/error/.test(r) && s.key !== 'A2~abc12', [r, s]);
    r = await tool('change_plan', { what: 'talk' }); s = await st(); T('дальше просто разговор', s.talk && s.stage === 'speaking' && /conversation/.test(r), [r, s]); await says('So, tell me more.'); await shot('talk');
    r = await tool('change_plan', { what: 'topic', topic: 'путешествия' }); s = await st(); T('вторая смена темы', /путешествия/i.test(s.title), r);
    r = await tool('change_plan', { what: 'topic', topic: 'спорт' }); T('третья уже нет', /twice today/.test(r), r);
    await min(41); await p.evaluate(() => { S.L.swaps = 0; }); r = await tool('change_plan', { what: 'topic', topic: 'спорт' }); T('поздно: тема станет следующим уроком', /next lesson/.test(r) && await p.evaluate(() => S.wish && S.wish.own && /порт/.test(S.wish.own.t)), r);
  }
  if (what === 'focus') {
    await says('Hi! How are you?'); await min(24); for (let i = 0; i < 4; i++) { s = await st(); if (s.stage === 'practice') break; await tool('next_step'); await says('Next.', 100); }
    const a = []; for (let i = 0; i < 4; i++) { r = await tool('keep_focus', { about: 'погода' }); a.push(r); }
    T('четыре степени строгости', new Set(a.map(x => x.slice(0, 40))).size >= 3 && /friendly/.test(a[0]) && /stop for today/.test(a[3]), a);
    T('каждый раз возвращает к уроку', a.every(x => /task|Then|go on/i.test(x)), a);
    r = await tool('show_task', { prompt: 'Draw a cat', kind: 'draw' }); await says('Draw it.', 100); await answer('m_ok', 'cat'); await tool('check', { correct: true, said: 'cat' });
    r = await tool('show_task', { prompt: 'Draw a dog', kind: 'draw' }); await says('Draw it.', 100); await tool('check', { correct: true, said: 'dog' });
    r = await tool('show_task', { prompt: 'Draw a house', kind: 'draw' }); T('третий рисунок преподавателю не дают', !/on the screen/i.test(r) || /not|enough|no more/i.test(r), r);
  }
  if (what === 'talk' || what === 'short') {
    s = await p.evaluate(() => ({ len: S.L.len, stages: stageList(S.L).map(x => x[0]).join(), talk: !!S.L.lesson.talk })); T(what === 'talk' ? 'разговор: 50 минут без нового правила' : 'старая длина 20 минут не действует: урок 50 минут', what === 'talk' ? s.len === 50 && s.talk && !/new|practice/.test(s.stages) : s.len === 50 && /review/.test(s.stages), s);
    await says('Hi! How are you?'); await shot('1');
    const order = [], len = s.len; for (const m of [4, 8, 12, 16, 20, 24, 28, 32].map(m => m * len / 34)) { await min(m); r = await tool('next_step'); await says('And now...', 80); const x = await st(); if (order[order.length - 1] !== x.stage) { order.push(x.stage); await shot('s-' + x.stage); } }
    T('шаги по порядку', order.join() === (what === 'talk' ? 'speaking,mend,wrapup' : 'review,new,practice,speaking,wrapup'), order);
    await min(len - 1.2); r = await tool('finish_lesson', { summary: 'Поговорили о планах.', homework: 'x', next_time: 'y', mastery: 'solid' }); T('итоги приняты', /Saved/.test(r), r);
    await says('Bye!', 100); T('открылись итоги', await until(() => S.screen === 'report', 12000), await p.evaluate(() => S.screen)); await sleep(900);
    s = await p.evaluate(KEY => ({ know: S.know[KEY], wish: S.wish, v: S.history[0].v, talk: S.history[0].talk, next: nextLesson().key, len: S.history[0].len }), KEY); T(what === 'talk' ? 'после разговора план не сдвинулся наугад' : 'тема засчитана', what === 'talk' ? !!s.know && s.wish === null : s.know && s.know.n === 1 && s.know.v >= 0.6, s); await shot('report');
  }
  if (what === 'trial') {
    await sleep(500); await p.evaluate(() => CALL.clock(S.L)); await sleep(500); await shot('menu'); await p.evaluate(() => CALL.change(S.L)); await sleep(600); await shot('sheet');
    T('на пробном можно менять только язык', await p.evaluate(() => document.querySelectorAll('.chg .rul').length === 1 && !document.querySelector('.chg-f')), 0);
  }
  T('ошибок страницы нет', !errs.length, errs);
  console.log(what, pass + ' ok, ' + fail + ' fail'); await b.close();
})().catch(e => { console.log('ERR', e.message.slice(0, 500)); process.exit(1); });
