// the word tasks with a sentence, and the longest new questions of the tests: node fit.cjs "<WxH[t]>:<light|dark>,…" -> v/fit-<w>.png v/fitq-<w>.png
const { launch, sleep, inside } = require('./mock.cjs');
(async () => {
  const b = await launch(), errs = [];
  await Promise.all(process.argv[2].split(',').map(async one => {
    const [size, th] = one.split(':'), m = /^(\d+)x(\d+)(t?)$/.exec(size), [w, h, touch] = [+m[1], +m[2], !!m[3]];
    const ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(w + ': ' + e.message + (e.stack || '').split('\n')[1]));
    const D = [['receipt', 'чек', 'Keep the receipt, please.'], ['narrow', 'узкий', 'The street is very narrow.'], ['borrow', 'брать взаймы', 'Can I borrow your pen for a minute?'], ['exhausted', 'без сил', 'I was exhausted after the flight.'], ['whole', 'весь, целый', 'We spent the whole day at the beach.'], ['turn down', 'отказаться', 'She turned down the offer.'], ['delay', 'задержка', 'There was a long delay at the airport.']];
    const L = (a, z, o, ru) => ({ a, z, o, r: 0, ru });
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, trial: true, level: 'A2', name: 'Саша', teacher: 'emma', met: true, dict: D.map(([en, ru, ex]) => ({ en, ru, ex, at: Date.now() - 5 * 864e5 })), history: [{ at: Date.now() - 864e5, key: 'A2.past', title: 'Past Simple', level: 'A2', min: 50, sec: 3000, teacher: 'emma', words: [], mistakes: [], right: 9, total: 11, log: [], hwk: { v: 2, at: Date.now(), tasks: [{ k: 'gap', q: [
      L("Where are my glasses? I'm looking ", ' them everywhere.', ['for', 'after', 'at'], 'Где мои очки? Я ищу их повсюду.'), L('What ', ' is your bag, red or blue?', ['colour', 'size', 'day'], 'Какого цвета твоя сумка, красного или синего?'), L('Before you share the news, check the ', '.', ['source', 'sauce', 'spring'], 'Прежде чем делиться новостью, проверь источник.')] }], st: {}, hard: [], doubt: [] } }] }));
    await p.goto('https://9opamine.github.io/#today'); await p.waitForFunction(() => typeof Late === 'undefined' || Late.here, null, { timeout: 15000 }); await sleep(400);
    const say = () => p.evaluate(() => paperNow.K.name + ' «' + document.querySelector('.hw-a h2').innerText.replace(/\s+/g, ' ') + '» ' + [...document.querySelectorAll('.hw-a p')].map(x => x.innerText).join(';') + ' | ' + [...document.querySelectorAll('.hw-w:not(.hw-old) .hq')].map(x => x.innerText.replace(/\s+/g, ' ').trim()).join(' / ')).catch(e => e.message.slice(0, 200));
    await p.evaluate(() => openAgain('more')); await p.waitForFunction(() => typeof paperNow !== 'undefined' && paperNow, null, { timeout: 15000 }); await sleep(1200);
    console.log(w, await p.evaluate(() => { const P = paperNow, i = P.tasks.findIndex(t => t.k === 'fit'); if (i > 0) P.open(i, true); return P.tasks.map(t => t.k + (t.q ? t.q.length : '')).join(' ') + ', fit at ' + i; })); await sleep(1500);
    console.log(w, await say()); await p.screenshot({ path: `v/fit-${w}.png` });
    // write the first word right, the second wrong
    const F = await p.locator('.hw-w:not(.hw-old) .hf').count(); console.log(w, 'fields', F, 'signs', await p.locator('.hw-w:not(.hw-old) .trb').count());
    await p.evaluate(() => loadStudy().then(() => openWork(S.history[0]))); await sleep(1900); console.log(w, await say()); await p.screenshot({ path: `v/fitq-${w}.png` });
    const bad = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth ? 'wide ' + document.documentElement.scrollWidth : ''); if (bad) errs.push(w + ': ' + bad);
  }));
  console.log('errors', errs.length, errs.slice(0, 4)); await b.close();
})().catch(e => { console.log('FAILED', e.message.slice(0, 400)); process.exit(1); });
