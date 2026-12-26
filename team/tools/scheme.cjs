// the eight frames of the owner's sketch, one after another: node scheme.cjs "<WxH[t]>:<light|dark>,…" [frames] -> v/sc-<w><l|d>-<n>.png
const { launch, sleep, inside } = require('./mock.cjs');
const want = (process.argv[3] || '1,1t,2,3,4,4t,5,6,7,8').split(','), OUT = [];
const TASKS = [
  { k: 'gap', q: [
    { a: 'Last summer we ', z: ' to Italy by train.', o: ['went', 'go', 'gone'], r: 0, ru: 'Прошлым летом мы ездили в Италию на поезде.' },
    { a: 'She ', z: ' her keys on the bus yesterday.', o: ['lose', 'lost', 'losed'], r: 1, ru: 'Вчера она потеряла ключи в автобусе.' },
    { a: 'I ', z: ' him at the airport two hours ago.', o: ['saw', 'seen', 'have seen'], r: 0, ru: 'Я видел его в аэропорту два часа назад.' }] },
  { k: 'pairs', q: [{ en: 'suitcase', ru: 'чемодан' }, { en: 'departure', ru: 'вылет' }, { en: 'delay', ru: 'задержка' }, { en: 'boarding pass', ru: 'посадочный талон' }], m: [2, 3, 1, 0] },
  { k: 'tf', q: [{ say: 'The flight to Rome was delayed by an hour.', x: 'Рейс в Рим задержали на час.', ok: true, ru: 'Рейс в Рим задержали на час.' }, { say: 'He forgot his passport at home.', x: 'Он забыл паспорт в такси.', ok: false, ru: 'Он забыл паспорт дома.' }] },
  { k: 'build', q: [{ en: 'We missed the last train home.', ru: 'Мы опоздали на последний поезд домой.', w: ['train', 'we', 'last', 'missed', 'home', 'the'] }, { en: 'Where did you buy this suitcase?', ru: 'Где ты купил этот чемодан?', w: ['this', 'did', 'where', 'suitcase', 'buy', 'you'] }] },
  { k: 'trans', q: [{ ru: 'Вчера мы приехали поздно.', en: 'We arrived late yesterday.', also: [] }, { en: 'My luggage never arrived.', o: ['Мой багаж так и не прилетел.', 'Я никогда не беру багаж.', 'Мой багаж прилетел вовремя.'], r: 0 }, { ru: 'Во сколько был твой рейс?', en: 'What time was your flight?', also: [] }] },
  { k: 'spot', q: [{ said: 'She buyed a ticket at the station.', en: 'She bought a ticket at the station.', ru: 'Она купила билет на вокзале.' }, { said: 'Did you went there alone?', en: 'Did you go there alone?', ru: 'Ты ездил туда один?' }, { said: 'We was very tired after the trip.', en: 'We were very tired after the trip.', ru: 'После поездки мы очень устали.' }] },
  { k: 'form', q: [{ a: 'They ', z: ' home at midnight.', en: 'came', b: 'come', ru: 'Они пришли домой в полночь.' }, { a: 'He ', z: ' me a postcard from Spain.', en: 'sent', b: 'send', ru: 'Он прислал мне открытку из Испании.' }, { a: 'We ', z: ' in a small hotel near the sea.', en: 'stayed', b: 'stay', ru: 'Мы жили в небольшом отеле у моря.' }] }
];
(async () => {
  const b = await launch(), errs = [];
  await Promise.all(process.argv[2].split(',').map(async one => {
    const [size, th] = one.split(':'), m = /^(\d+)x(\d+)(t?)$/.exec(size), [w, h, touch] = [+m[1], +m[2], !!m[3]], name = `${w}${th[0]}`;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: +process.env.DPR || 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message + (e.stack || '').split('\n')[1]));
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, trial: true, level: 'A2', name: 'Саша', goal: 'w', aim: 'talk', age: 29, likes: ['film'], teacher: 'emma', met: true, dict: [], history: [] }));
    await p.goto('https://9opamine.github.io/#today');
    await p.waitForFunction(() => typeof Late === 'undefined' || Late.here, null, { timeout: 15000 });
    await p.waitForSelector('.cab', { timeout: 9000 }).catch(() => errs.push(name + ': no cab'));
    await p.evaluate(T => { S.history = [{ at: Date.now() - 864e5, key: 'A2.past', title: 'Past Simple', level: 'A2', min: 50, sec: 3000, teacher: 'emma', words: [], mistakes: [], right: 9, total: 11, log: [], hwk: { v: 2, at: Date.now(), tasks: T, st: {}, hard: [], doubt: [] } }]; return loadStudy().then(() => openWork(S.history[0])); }, TASKS);
    await sleep(1500);
    const shot = async n => { await p.screenshot({ path: `v/sc-${name}-${n}.png` }); OUT.push(`v/sc-${name}-${n}.png`); };
    for (let i = 0; i < 7; i++) {
      const n = String(i + 1);
      if (!want.some(x => x.startsWith(n))) continue;
      await p.evaluate(i => { const w = S.history[0].hwk; w.st = {}; w.tasks.slice(0, i).forEach(T => { w.st[T.k] = T.q.map(() => 1); }); Work.paper.open(i, true); }, i);
      await sleep(1100);
      if (process.env.JS && process.env.JS.split('::')[0] === n) { await p.evaluate(process.env.JS.split('::')[1]); await sleep(1300); }
      if (want.includes(n)) await shot(n);
      if (want.includes(n + 't')) { const q = p.locator('.hw-w:not(.hw-old) .trb').first(); if (await q.count()) { await q.click(); await sleep(1100); await shot(n + 't'); } else errs.push(name + ': no sign on ' + n); }
    }
    if (want.includes('8')) { await p.evaluate(() => { const w = S.history[0].hwk; w.tasks.forEach(T => { w.st[T.k] = T.q.map(() => 1); }); Work.paper.o.end(Work.paper); }); await sleep(+process.env.END || 3800); await shot('8'); }
    if (want.includes('9')) { await p.evaluate(() => Work.paper.open('cap')); await sleep(1500); await shot('9'); }
    const bad = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth ? 'wide ' + document.documentElement.scrollWidth : ''); if (bad) errs.push(name + ': ' + bad);
    await ctx.close();
  }));
  console.log('errors', errs.length, JSON.stringify(errs.slice(0, 6))); await b.close();
})();
