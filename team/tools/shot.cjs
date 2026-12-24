// quick pictures of the lesson: node shot.cjs WxH[t] light,dark names...   (env OUT, DPR, WHO). One browser per theme, the main page is skipped
const { open, launch, sleep } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), themes = process.argv[3].split(','), only = process.argv.slice(4);
const [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], OUT = process.env.OUT || 'v/s';
const start = async (browser, th, o = {}) => {
  const r = await open({ browser, w, h, touch, dpr: +(process.env.DPR || 1), store: { theme: th, ...(process.env.WHO ? { teacher: process.env.WHO } : {}), ...(o.store || {}) }, ...o });
  await r.p.evaluate(() => { startLesson(); window.S = S; });
  await r.p.waitForFunction(() => S.L && Live.ready, null, { timeout: 15000 });
  await r.p.evaluate(() => { window.run = () => { for (const x of S.L.fx.splice(0)) x.run(); };
    window.talk = list => { S.L.log = list.map(([r, x], i) => ({ id: 'e' + i, at: i, r, x })); S.L.turn = null; S.L.utt = null; paintCaps(); };
    window.fin = () => { S.L.fx = []; S.L.log = []; S.L.utt = null; }; });
  return r;
};
const test = p => p.evaluate(() => { __tool('start_test', { level: 'A2' }); run(); });
const toDemo = p => p.evaluate(() => {
  __tool('start_test', { level: 'A2' });
  for (let i = 0; i < 12; i++) { const it = S.L.on; if (!it || it.k !== 'q' || answered(it)) break; const ok = ['A0', 'A1'].includes(it.lv), x = it.talk ? 'I like my city.' : ok ? it.answer : it.options.find(o => o !== it.answer) || 'I not know'; S.L.saidAt = Date.now() + 5; S.L.utt = { over: true, done: false, text: x, full: x, at: 0, endAt: Date.now() + 9 }; __tool('check', { correct: ok, said: x, level: 'A1' }); if (S.L.turn) { S.L.turn.over = true; settle(S.L, S.L.turn); } }
  __tool('set_level', { strengths: 'Ты уверенно строишь простые фразы и понимаешь вопросы на слух.', focus: ['Past Simple'] });
  run(); fin(); S.L.lastCheck = null;
});
const task = (p, n = 1) => p.evaluate(n => { __tool('show_task', { number: n }); run(); }, n);
const all = {
  hello: async p => { await p.evaluate(() => talk([['t', 'Привет! Я Эмма. Как тебя зовут?']])); },
  talk: async p => { await p.evaluate(() => { talk([['t', 'Привет! Я Эмма. Как тебя зовут?'], ['s', 'Меня зовут Саша.']]); __teach('Очень приятно, Саша! Расскажи немного о себе. Why do you want to learn English?'); }); await sleep(3600); },
  hear: async p => { await p.evaluate(() => { talk([['t', 'Очень приятно, Саша! Why do you want to learn English?']]); __say('m_about'); }); await sleep(500); return 900; },
  think: async p => { await p.evaluate(() => { talk([['t', 'Очень приятно, Саша! Why do you want to learn English?'], ['s', 'I want to travel a lot.']]); S.L.waitSince = Date.now(); }); },
  test: async p => { await test(p); await p.evaluate(() => { talk([['s', 'Okay, let’s go!'], ['t', 'Первый вопрос. She ___ from Spain. Какое слово пропущено?']]); }); },
  level: async p => { await toDemo(p); await p.evaluate(() => { talk([['t', 'Твой уровень сейчас — A1. Ты уверенно строишь простые фразы и понимаешь вопросы на слух.']]); }); },
  rule: async p => { await toDemo(p); await p.evaluate(() => { __tool('show_card', { card: 'rule' }); run(); talk([['s', 'Да, давай.'], ['t', 'Смотри, правило на экране. Глагол to be меняется: I am, he is, they are.']]); }); },
  scene: async p => { await toDemo(p); await p.evaluate(() => { __tool('show_card', { card: 'scene' }); run(); talk([['t', 'Вот маленькая сценка. Прочитай первую строчку вслух.']]); }); },
  task: async p => { await toDemo(p); await task(p); await p.evaluate(() => talk([['t', 'Отлично! Теперь первое задание. Какое слово подходит?']])); },
  right: async p => { await toDemo(p); await task(p); await p.evaluate(() => { const it = S.L.on; const i = it.options.findIndex(o => cmpNorm(o) === cmpNorm(it.answer)); talk([['t', 'Теперь первое задание. Какое слово подходит?'], ['s', it.answer]]); it.picked = i; verdict(S.L, it, true, 'tap'); }); return +(process.env.AT || 260); },
  right2: async p => { await toDemo(p); await task(p); await p.evaluate(() => { const it = S.L.on; const i = it.options.findIndex(o => cmpNorm(o) === cmpNorm(it.answer)); talk([['s', it.answer], ['t', 'Верно! Давай дальше.']]); it.picked = i; verdict(S.L, it, true, 'tap'); }); },
  wrong: async p => { await toDemo(p); await task(p); await p.evaluate(() => { const it = S.L.on; const i = it.options.findIndex(o => cmpNorm(o) !== cmpNorm(it.answer)); talk([['s', it.options[i]], ['t', 'Почти. Подумай, кто здесь главный: я, ты или она?']]); it.picked = i; verdict(S.L, it, false, 'tap'); }); },
  long: async p => { await toDemo(p); await p.evaluate(() => { let n = 1; while (n <= 5) { __tool('show_task', { number: n }); run(); if (S.L.on.kind === 'translate') break; n++; } talk([['t', 'А теперь переведи это предложение на английский.']]); }); },
  table: async p => { await toDemo(p); await p.evaluate(() => { __tool('show_table', { title: 'Present Simple: to be', columns: ['Кто', 'Утверждение', 'Вопрос'], rows: [['I', 'am', 'Am I…?'], ['you, we, they', 'are', 'Are you…?'], ['he, she, it', 'is', 'Is she…?']] }); run(); talk([['t', 'Вот таблица. Первая строка: I am, вопрос — Am I?']]); }); },
  words: async p => { await toDemo(p); await p.evaluate(() => { __tool('show_card', { card: 'rule' }); __tool('show_words', { words: [{ en: 'nurse', ru: 'медсестра' }, { en: 'to look after', ru: 'присматривать, заботиться' }, { en: 'neighbour', ru: 'сосед, соседка' }] }); run(); talk([['t', 'Записала три новых слова: nurse, to look after и neighbour.']]); }); },
  fix: async p => { await toDemo(p); await p.evaluate(() => { __tool('mark_mistake', { said: 'I have 25 years', correct: 'I am 25 years old', note: 'Про возраст по-английски говорят через to be' }); run(); talk([['s', 'I have 25 years.'], ['t', 'Почти! Мы говорим: I am 25 years old.']]); }); },
  chip: async p => { await all.pins(p); await sleep(500); await p.click('.chip'); },
  menu: async p => { await toDemo(p); await task(p); await p.click('#c-clock'); },
  pins: async p => { await toDemo(p); await p.evaluate(() => { __tool('show_card', { card: 'rule' }); run(); }); await task(p); await p.evaluate(() => { pinBoard(S.L.view.find(x => x.k === 'rule').uid); talk([['t', 'Правило справа, а это задание для тебя.']]); }); },
  pins2: async p => { await toDemo(p); await p.evaluate(() => { __tool('show_card', { card: 'scene' }); __tool('show_card', { card: 'rule' }); __tool('show_table', { title: 'Present Simple: to be', columns: ['Кто', 'Утверждение', 'Вопрос'], rows: [['I', 'am', 'Am I…?'], ['you, we, they', 'are', 'Are you…?'], ['he, she, it', 'is', 'Is she…?']] }); run(); }); await task(p); await p.evaluate(() => { for (const k of ['rule', 'table']) pinBoard(S.L.view.find(x => x.k === k).uid); }); await sleep(700); await p.evaluate(() => {  }); },
  notes: async p => { await toDemo(p); await p.evaluate(() => { __tool('show_card', { card: 'rule' }); run(); }); await task(p); await p.evaluate(() => openDrawer('notes')); },
  tasks: async p => { await toDemo(p); await task(p); await p.evaluate(() => openDrawer('tasks')); },
  chat: async p => { await toDemo(p); await p.evaluate(() => { talk([['t', 'Привет! Я Эмма. Как тебя зовут?'], ['s', 'Меня зовут Саша.'], ['t', 'Очень приятно, Саша! Сначала короткий тест: шесть вопросов, говори ответ вслух.'], ['s', 'Okay, let’s go!'], ['t', 'Look at the scene. Tom is a taxi driver, and Anna works at a school.']]); openDrawer('talk'); }); },
  open: async p => { await toDemo(p); await task(p); await p.evaluate(() => { talk([['t', 'Привет! Я Эмма. Как тебя зовут?'], ['s', 'Меня зовут Саша.'], ['t', 'Очень приятно, Саша! Сначала короткий тест: шесть вопросов, говори ответ вслух.'], ['s', 'Okay, let’s go!'], ['t', 'Look at the scene. Tom is a taxi driver, and Anna works at a school.'], ['s', 'Anna is a teacher.'], ['t', 'Верно! А теперь задание. Какое слово подходит?']]); }); await p.mouse.move(w / 2, h - 210); },
  type: async p => { await toDemo(p); await task(p); await p.evaluate(() => openType()); },
  redo: async p => { await test(p); await p.evaluate(() => { const L = S.L, it = L.on, o = it.options.find(x => x !== it.answer) || 'I not know'; talk([['t', 'Первый вопрос. ' + it.prompt], ['s', o]]); it.picked = it.options.indexOf(o); L.lastCheck = null; verdict(L, it, false, 'voice'); L.lastCheck.log = L.log[1]; }); },
  pause: async p => { await toDemo(p); await p.evaluate(() => pauseLesson()); },
  end: async p => { await toDemo(p); await p.click('[data-act=end]'); },
  pop: async p => { await toDemo(p); await p.evaluate(() => talk([['t', 'Look at the scene. Tom is a taxi driver, and Anna works at a school.']])); await sleep(300); const r = await p.evaluate(() => { const n = document.querySelector('.t-line').firstChild, i = n.data.indexOf('driver'), g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 6); const b = g.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }); await p.mouse.click(...r); }
};
let more = {}; try { more = require('./states2.cjs')({ test, toDemo, task, sleep, w, h, all }); } catch (e) { if (!/Cannot find/.test(e.message)) throw e; }
Object.assign(all, more);
(async () => {
  const names = only.length ? only : Object.keys(all);
  await Promise.all(themes.map(async th => {
    const browser = await launch();
    for (const n of names) {
      try { const f = all[n], { ctx, p, errs } = await start(browser, th, f.o || {}); const ms = await f(p); await sleep(ms || 1300); await p.screenshot({ path: `${OUT}-${w}${th[0]}-${n}.png` }); if (errs.length) console.log(n, errs.slice(0, 3)); await ctx.close(); } catch (e) { console.log(n, 'FAIL', String(e).slice(0, 300)); }
    }
    await browser.close();
  }));
})();
