// a whole lesson of the course with a made-up Google: node course.cjs WxH[t] light|dark
const { open, sleep } = require('./mock.cjs');
const wh = process.argv[2] || '1280x800', th = process.argv[3] || 'dark', t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number);
const pack = {
  goal: 'Сможешь рассказать, где ты был и что там делал.',
  scene: { title: 'Том и потерянный чемодан', lines: ['Anna: Tom, we **went** to Rome yesterday. Where is your bag?', 'Tom: I **left** it... on the kitchen table.', 'Mia: Dad, why **did** you **take** two pizzas and no bag?', '(Max sleeps in the bag at home)', 'Grandpa Joe: In my day we **took** only one shoe!'] },
  rule: { title: 'Past Simple: irregular verbs', lines: ['Эти глаголы не берут -ed: go → went, take → took', 'После did глагол снова в первой форме: did you go', 'Форма одна для всех: I went, she went'], example: 'We went to Rome and took a lot of photos.', hook: 'Том went без чемодана: где did, там снова go' },
  table: { title: 'Глаголы в дорогу', columns: ['сейчас', 'в прошлом', 'перевод'], rows: ['go | went | ехать, идти', 'take | took | брать', 'leave | left | оставлять, уезжать', 'see | saw | видеть'] },
  words: [{ en: 'a suitcase', ru: 'чемодан' }, { en: 'to miss a train', ru: 'опоздать на поезд' }, { en: 'a ticket', ru: 'билет' }, { en: 'to pack', ru: 'собирать вещи' }, { en: 'abroad', ru: 'за границей' }, { en: 'a flight', ru: 'рейс' }, { en: 'to get lost', ru: 'заблудиться' }],
  tasks: [
    { kind: 'choose', prompt: 'Last summer we ___ to Rome.', options: ['go', 'went', 'goed'], answer: 'went', hint: 'Это было прошлым летом' },
    { kind: 'choose', prompt: 'She ___ her bag at home.', options: ['left', 'leaved', 'leave'], answer: 'left', hint: 'Глагол leave в прошлом' },
    { kind: 'choose', prompt: 'We ___ the Colosseum.', options: ['seen', 'saw', 'see'], answer: 'saw', hint: 'Глагол see в прошлом' },
    { kind: 'fill', prompt: 'I ___ two pizzas with me. (take)', answer: 'took', hint: 'Глагол take в прошлом' },
    { kind: 'fill', prompt: 'They ___ the train. (miss)', answer: 'missed', hint: 'Обычный глагол' },
    { kind: 'translate', prompt: 'Мы ездили в Рим в мае.', answer: 'We went to Rome in May.', hint: 'Начни с We' },
    { kind: 'translate', prompt: 'Он забыл билет дома.', answer: 'He left his ticket at home.', hint: 'Глагол leave' },
    { kind: 'fix', prompt: 'Did you went to Italy?', answer: 'Did you go to Italy?', hint: 'Посмотри на глагол после did' },
    { kind: 'answer', prompt: 'Where did you go last summer?', answer: 'I went to the sea.', hint: 'Начни с I went' },
    { kind: 'answer', prompt: 'What did you see there?', answer: 'I saw an old castle.', hint: 'Начни с I saw' }
  ],
  role: { scene: 'Стойка регистрации: ты потерял чемодан, а Эмма работает в аэропорту', first_line: 'Hello! What happened to your suitcase?', phrases: ['I left it …', 'I saw it …', 'We went to …', 'I took …'] }
};
let pass = 0, fail = 0;
const T = (n, ok, info) => { ok ? pass++ : fail++; console.log(ok ? '  ok  ' : ' FAIL ', n, ok && !process.env.V ? '' : '→ ' + (typeof info === 'string' ? info : JSON.stringify(info) || '').slice(0, 700)); };
(async () => {
  const o = { w, h, touch: t, dpr: +(process.env.DPR || 1), pack, packLate: +(process.env.LATE || 0), store: { theme: th, trial: true, level: 'A2', name: 'Саша', history: [{ at: Date.now() - 864e5, key: 'A1-12', title: 'Мой день', trial: false, level: 'A1', min: 47, len: 50, summary: 'x', homework: 'Рассказать о вчерашнем дне', next: 'Начать с went', mistakes: [{ said: 'I goed home', correct: 'I went home', why: 'go меняется на went' }], words: [], notes: [], facts: [], added: [], log: [] }] } };
  const { b, p, errs } = await open(o);
  const until = async (fn, ms = 9000, a) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await p.evaluate(fn, a); if (v) return v; await sleep(60); } return null; };
  const tool = (n, a) => p.evaluate(([n, a]) => __tool(n, a), [n, a || {}]), teach = x => p.evaluate(x => { __teach(x); }, x), heard = () => until(() => S.L && S.L.turn && S.L.turn.done, 20000);
  const min = m => p.evaluate(m => { S.L.t0 = Date.now() - m * 60000; S.L.elapsed = m * 60000; S.L.nudged = [1, 1, 1, 1, 1, 1, 1]; }, m);
  const st = () => p.evaluate(() => ({ stage: S.L.stage, front: S.L.front && S.L.front.k + (S.L.front.n || ''), card: (document.querySelector('#b-view .slide:last-child') || { innerText: '' }).innerText.replace(/\s+/g, ' ').slice(0, 160), steps: document.querySelector('#c-prog').getAttribute('aria-valuetext'), over: [document.documentElement.scrollWidth - innerWidth, (e => e ? e.scrollHeight - e.clientHeight : 0)(document.querySelector('#b-view .slide:last-child'))] }));
  const shot = n => p.screenshot({ path: `K-${wh}-${th[0]}-${n}.png` });
  const answer = async (clip, text) => { const n = await p.evaluate(() => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length); await p.evaluate(c => __say(c), clip); await until(n => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length > n, 7000, n); await p.evaluate(x => __heard(x), text); await sleep(350); };
  // says a line; the cards of this turn come with its words
  const says = async (x, ms = 500) => { await teach(x); await heard(); await sleep(ms); };
  await sleep(700);
  await p.evaluate(() => new Promise(ok => setTimeout(() => { (document.querySelector('#cb-go') || document.querySelector('[data-act=start]')).click(); ok(); }, 700)));
  T('урок начался без экрана пробного', await until(() => S.L && Live.ready, 14000) && await p.evaluate(() => !S.L.trial && S.L.stage === 'warmup' && S.screen === 'call'), await p.evaluate(() => S.screen));
  T('материал урока получен один раз', await p.evaluate(() => !!S.L.pack && S.L.tasks.length === 11 && S.L.tasks[0].review) && o.packAsked === 1, [o.packAsked, await p.evaluate(() => S.L.tasks.length)]);
  const sys = await p.evaluate(() => JSON.stringify(__sent.find(m => m.setup)));
  T('первые указания короткие: материал приходит со своим шагом', !/Том и потерянный чемодан/.test(sys) && sys.length < 16000, sys.length);
  T('шкала урока называет шаг', await p.evaluate(() => /^Разминка, \d+ %$/.test(document.querySelector('#c-prog').getAttribute('aria-valuetext'))), await p.evaluate(() => document.querySelector('.call').innerText.slice(0, 200)));
  await says('Hi Саша! Good to see you again. How was your day?'); await shot('1-warmup');
  await answer('m_ok', 'It was good, thank you.');
  let r = await tool('next_step'); T('раньше времени шаг не меняется', /^Not yet/.test(r) && (await st()).stage === 'warmup', r);
  await min(5); r = await tool('next_step');
  T('повторение начинается с прошлой ошибки', /The step "review" begins/.test(r) && /I goed home|went home/.test(r), r);
  await says('Начнём с твоей прошлой ошибки. Fix this sentence: I goed home.'); let s = await st();
  T('карточка с ошибкой на экране', s.stage === 'review' && /^task/.test(s.front) && /goed/.test(s.card), s); await shot('2-review');
  await answer('m_went', 'I went home.'); r = await tool('check', { correct: true, said: 'I went home' });
  T('верный ответ засчитан', /correct|right|marked/i.test(r) && await p.evaluate(() => S.L.right === 1), r);
  await says('Exactly! I went home.');
  await min(12); r = await tool('next_step'); T('новая тема начинается со сценки', /The step "new" begins/.test(r), r);
  await says('Прочитаем сценку. Tom and Anna went to Rome.', 700); s = await st(); T('сценка на экране', s.front === 'scene' && /потерянный чемодан/i.test(s.card), s); await shot('3-scene');
  for (const [k, line] of [['rule', 'Посмотри на правило. Go, went. Take, took.'], ['table', 'Посмотри на таблицу. Leave, left.'], ['words', 'А вот слова: suitcase, ticket, flight.']]) { r = await tool('show_card', { card: k }); await says(line, 700); s = await st(); T(`карточка ${k} на экране, учитель о ней знает`, s.front === k && /screen/i.test(r), [s, r]); await shot('4-' + k); }
  await min(24); r = await tool('next_step'); T('практика начинается с первого задания урока', /The step "practice" begins/.test(r), r);
  await says('Now practice. Last summer we... to Rome.', 700); s = await st(); T('задание на экране', /^task/.test(s.front) && /Rome/.test(s.card) && s.stage === 'practice', s); await shot('5-task');
  for (const [i, a, c] of [[0, 'went', 'm_went'], [1, 'left', 'm_is'], [2, 'saw', 'm_is'], [3, 'took', 'm_is']]) {
    await answer(c, a); r = await tool('check', { correct: true, said: a });
    if (i === 3) break;
    r = await tool('show_task', { number: i + 3 }); await says('Good! Next one.', 250);
  }
  s = await st(); T('четыре задания подряд засчитаны', await p.evaluate(() => S.L.right === 5), [s, r]);
  r = await tool('show_task', { number: 9 }); await says('Find the mistake: Did you went to Italy?', 700); s = await st(); T('задание «исправь ошибку»', /went to Italy/.test(s.card), s); await shot('6-fix');
  await answer('m_wrong', 'Did you went to Italy'); r = await tool('check', { correct: false, said: 'Did you went to Italy' }); await tool('mark_mistake', { said: 'Did you went', correct: 'Did you go', why: 'после did первая форма' });
  await says('Почти. После did — первая форма: did you go.', 700); await shot('7-wrong');
  await min(37); r = await tool('next_step'); T('разговор начинается с ролевой игры', /The step "speaking" begins/.test(r), r);
  await says('Hello! What happened to your suitcase?', 700); s = await st(); T('роль на экране', s.front === 'role' && /чемодан/.test(s.card), s); await shot('8-role');
  await min(44); r = await tool('next_step'); T('последний шаг', /The step "wrapup" begins/.test(r), r);
  await says('Подведём итоги урока.', 700); s = await st(); T('итог на экране', s.front === 'sum', s); await shot('9-sum');
  r = await tool('finish_lesson', { summary: 'x' }); T('раньше времени урок не заканчивается', /^Not yet/.test(r), r);
  await min(48.7); r = await tool('finish_lesson', { summary: 'Ты рассказал о поездке в Рим и ни разу не перепутал went и go.', homework: 'Расскажи вслух о своей последней поездке.', next_time: 'Начать с вопросов в прошедшем времени', mastery: 'solid' });
  T('итоги сохранены', /Saved/.test(r), r);
  await says('Great job today! See you soon. Bye!', 100);
  T('после прощания открылись итоги', await until(() => S.screen === 'report', 12000), await p.evaluate(() => S.screen)); await sleep(1300); await shot('10-report');
  const rep = await p.evaluate(() => ({ done: !!(S.know['A2.pres'] && S.know['A2.pres'].n === 1), next: nextLesson().key, n: S.history.length, h: S.history[0].how, right: S.history[0].right, total: S.history[0].total, m: S.history[0].mistakes.length, notes: S.history[0].notes.length, words: S.history[0].words.length, conf: !!document.querySelector('.conf'), txt: document.querySelector('#app').innerText.replace(/\s+/g, ' ').slice(0, 400) }));
  T('урок отмечен пройденным, следующий по плану', rep.done && rep.next === 'A2.q-order' && rep.n === 2 && rep.h === 'finished', rep);
  T('в итогах ошибка, конспект и счёт', rep.m === 1 && rep.notes >= 3 && rep.right === 5 && rep.total === 6 && rep.words === 7, rep);
  T('конфетти', rep.conf, rep.conf);
  await sleep(1200);
  { const j = await p.evaluate(() => ({ p: S.past[0], n: S.past.length, d: Object.values(S.days), h: S.history[0] && { r: S.history[0].right, t: S.history[0].total, m: S.history[0].mistakes.length } }));
    T('журнал: урок записан', j.p && !j.p.trial && j.p.sec > 2800 && j.p.r === j.h.r && j.p.n === j.h.t && j.p.b === j.h.m && j.p.k && Object.values(j.p.k).reduce((a, x) => a + x[1], 0) >= 5 && j.p.e > 10 && j.p.w > 20 && j.d.length === 1 && j.d[0][0] === j.p.sec, j); }
  T('ошибок страницы нет', !errs.length, errs);
  console.log(pass + ' ok, ' + fail + ' fail'); await b.close();
})().catch(e => { console.log('ERR', e.message.slice(0, 400)); process.exit(1); });
