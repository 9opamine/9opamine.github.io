// a whole homework done as a person does it, with mistakes and with the translation opened: node whole.cjs WxH[t] light|dark -> v/wh-<w>-<what>.png
const fs = require('fs'), { launch, sleep, inside } = require('./mock.cjs');
const src = fs.readFileSync(__dirname + '/scheme.cjs', 'utf8'), TASKS = eval(src.slice(src.indexOf('const TASKS = ') + 14, src.indexOf('];\n(async')) + ']');
const m = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3], [w, h, touch] = [+m[1], +m[2], !!m[3]], log = [], errs = [];
(async () => {
  const b = await launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: 1 }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1]));
  await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, trial: true, level: 'A2', name: 'Саша', goal: 'w', aim: 'talk', age: 29, likes: ['film'], teacher: 'emma', met: true, dict: [], history: [] }));
  await p.goto('https://9opamine.github.io/#today'); await p.waitForFunction(() => typeof Late === 'undefined' || Late.here, null, { timeout: 15000 }); await p.waitForSelector('.cab', { timeout: 9000 });
  await p.evaluate(T => { S.history = [{ at: Date.now() - 864e5, key: 'A2.past', title: 'Past Simple', level: 'A2', min: 50, sec: 3000, teacher: 'emma', words: [], mistakes: [], right: 9, total: 11, log: [], hwk: { v: 2, at: Date.now(), tasks: T, st: {}, hard: [], doubt: [] } }]; return loadStudy().then(() => openWork(S.history[0])); }, TASKS);
  await sleep(1100);
  const W = '.hw-w:not(.hw-old) ', q = i => W + `.hq[data-i="${i}"] `, shot = n => p.screenshot({ path: `v/wh-${w}-${n}.png` });
  const tap = async s => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded({ timeout: 600 }).catch(() => {}); await (touch ? l.tap({ timeout: 900 }) : l.click({ timeout: 900 })).catch(e => errs.push('tap ' + s + ' ' + e.message.split('\n')[0])); await sleep(60); };
  const say = (s, x) => tap(W + `${s}:has-text("${x}")`), go = async (ms = 900) => { await tap('.hw-f .en-go'); await sleep(ms); };
  const type = async (s, x) => { await tap(s); const f = p.locator(s + ' textarea, ' + s + ' input').first(); await f.fill(x, { timeout: 2000 }).catch(e => errs.push('type ' + s + ' ' + e.message.split('\n')[0])); await sleep(40); };
  const now = async n => { const x = await p.evaluate(() => { const P = Work.paper; return [P.at, P.T && P.T.k, P.L ? P.L.map(l => l.st || '-').join() : '', document.querySelector('.hw-f .en-go').textContent.trim()].join(' '); }); log.push(n + ': ' + x); };
  if (process.argv[4] !== '2') {
  // 1. gap: one of them wrong, its translation opened
  await tap(q(0) + '.hq-x[data-i="0"]'); await tap(q(1) + '.hq-x[data-i="0"]'); await tap(q(2) + '.hq-x[data-i="0"]'); await go(); await tap(q(1) + '.trb'); await sleep(900); await now('gap wrong'); await shot('1no');
  await tap(q(1) + '.hq-x[data-i="1"]'); await go(1100); await now('gap right'); await go(1000);
  // 2. pairs
  for (const [x, y] of [['suitcase', 'чемодан'], ['departure', 'вылет'], ['delay', 'задержка'], ['boarding pass', 'посадочный талон']]) { await say('.hq-x', x); await say('.hq-x', y); } await go(1100); await now('pairs'); await shot('2ok'); await go(1000);
  // 3. heard: true or false; after it the line is written and can be translated
  await tap(q(0) + '.hq-x[data-i="0"]'); await tap(q(1) + '.hq-x[data-i="0"]'); await go(1000); await now('tf wrong'); await shot('3ok'); await tap(W + '.hq-n .trb, ' + W + '.trb'); await sleep(600); await shot('3tr'); await go(1000); await now('to build');
  // 4. build
  const piece = async (i, x) => { const l = p.locator(q(i) + '.hq-k .hq-x:not(.gone)').filter({ hasText: new RegExp('^' + x + '$', 'i') }).first(); await (touch ? l.tap({ timeout: 900 }) : l.click({ timeout: 900 })).catch(e => errs.push('piece ' + x + ' ' + e.message.split('\n')[0])); await sleep(260); };
  for (const x of ['we', 'missed', 'the', 'last', 'train', 'home']) await piece(0, x);
  for (const x of ['where', 'you', 'did', 'buy', 'this', 'suitcase']) await piece(1, x);
  await tap(q(0) + '.trb'); await sleep(700); await go(1100); await now('build wrong'); await shot('4no');
  await now('build');
  } else {
  await p.evaluate(() => { const w = S.history[0].hwk; w.tasks.slice(0, 4).forEach(T => { w.st[T.k] = T.q.map(() => 1); }); Work.paper.open(4, true); }); await sleep(900);
  // 5. translation: one typed with a slip, one chosen, one typed right
  await type(q(0) + '.hf', 'We arrive late yesterday'); await tap(q(1) + '.hq-x[data-i="0"]'); await type(q(2) + '.hf', 'What time was your flight?'); await go(1000); await now('trans wrong'); await shot('5no');
  await type(q(0) + '.hf', 'We arrived late yesterday'); await go(1000); await now('trans right'); await go(1000);
  // 6. the mistake: the last word of a line, a wrong place, the right one
  await tap(q(0) + '.hq-w[data-i="6"]'); await now('spot end'); await tap(q(0) + '.hq-w[data-i="1"]'); await sleep(200); await type(q(0) + '.hf', 'bought'); await tap(q(0) + '.trb'); await sleep(500); await shot('6a');
  await tap(q(1) + '.hq-w[data-i="2"]'); await type(q(1) + '.hf', 'go'); await tap(q(2) + '.hq-w[data-i="1"]'); await type(q(2) + '.hf', 'is'); await go(1000); await now('spot wrong'); await shot('6no');
  await type(q(2) + '.hf', 'be'); await go(1000); await now('spot twice wrong'); await shot('6bad'); await go(1000);
  // 7. the form
  await type(q(0) + '.hf', 'came'); await type(q(1) + '.hf', 'sended'); await type(q(2) + '.hf', 'stayed'); await go(1000); await now('form wrong'); await shot('7no');
  await type(q(1) + '.hf', 'sent'); await go(1000); await now('form right'); await go(2600); await shot('8'); log.push('end: ' + await p.evaluate(() => JSON.stringify([Work.paper.over, document.querySelectorAll('.hw-l li.ok').length, !!document.querySelector('.hw-e'), document.querySelector('.hw-ln').className])));
  await tap('[data-act="hw-end"]'); await sleep(1300); await shot('9'); log.push('review: ' + await p.evaluate(() => Work.paper.over + '|' + document.querySelector('.hw-i').textContent.trim() + '|' + document.querySelectorAll('.hw canvas').length));
  }
  log.push('sign touched: ' + await p.evaluate(() => !!store.get('rusign', 0)));
  console.log(log.join('\n')); console.log('errors', errs.length, errs.slice(0, 5)); await b.close();
})().catch(e => { console.log(log.join('\n')); console.log('FAIL', e.message.slice(0, 300), errs.slice(0, 3)); process.exit(1); });
