// the way through a test: node quizw.cjs WxH[t] light|dark   a check from the plan to the next module, left and gone on with, loaded again, an exam, a practice, a guest
const { launch, sleep, inside } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2] || '1440x900'), th = process.argv[3] || 'light', [w, h, touch] = [+mm[1], +mm[2], !!mm[3]];
const firm = (v, ...l) => Object.fromEntries(l.map(k => [k, { v, n: 1, at: Date.now() - 9e7 }])), R = ['A2.pres', 'A2.q-order', 'A2.past', 'A2.past-did', 'A2.look', 'A2.met'];
const HELP = `Say.voice = () => ({ name: 'x', lang: 'en-GB' }); Say.say = function (x, r, end) { this.u = {}; setTimeout(() => { this.u = null; if (end) end(); }, 200); return Promise.resolve(true); }; Say.stop = function () { this.u = null; };
window.__one = async ok => {
  const t = Quiz.tr, q = t.q, wait = ms => new Promise(r => setTimeout(r, ms)), go = () => document.querySelector('.tn:not(.out) .tn-go'), put = v => { t.t.focus(); t.t.value = v; t.t.dispatchEvent(new Event('input', { bubbles: true })); };
  if (q.k === 'pick') [...document.querySelectorAll('.tn:not(.out) .opt')].find(x => (x.dataset.x === q.right) === ok).click();
  else if (q.k === 'spot') { const L = [...document.querySelectorAll('.tn:not(.out) .qz-w')]; L[ok ? q.at : (q.at + 1) % L.length].click(); }
  else if (q.k === 'build') { for (const x of ok ? t.words : [...t.words].reverse()) { [...document.querySelectorAll('.tn:not(.out) .tn-bk .tn-ch')].find(y => y.textContent === x).click(); await wait(20); } await wait(120); go().click(); }
  else { put(ok ? q.en : 'something else'); await wait(60); go().click(); }
  await wait(420);
  const st = t.box.dataset.st, said = [q.k, st];
  go().click();
  await wait(260);
  return said;
};`;
(async () => {
  const b = await launch(), errs = []; let ok = 0, bad = 0;
  const t = (x, y, m = '') => { if (x) ok++; else { bad++; console.log('  no:', y, m); } };
  const page = async (store, me = true) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th }), p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(m.text().slice(0, 300)); }); const S = { theme: th, trial: true, level: 'A2', name: 'Саша', history: [], met: true, ...store }; await p.addInitScript(o => { if (sessionStorage.seeded) return; sessionStorage.seeded = 1; for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, me ? inside(S) : S); await p.goto('https://9opamine.github.io/'); await p.waitForSelector(me ? '.cab' : '#app *', { timeout: 15000 }); await sleep(500); return p; };
  const ev = (p, js) => p.evaluate(js);
  // a check from the plan
  const check = async () => {
    const p = await page({ know: firm(0.86, ...R) });
    t(await ev(p, `JSON.stringify((upNext().check || {}).key || upNext())`) === '"A2#1"', 'the check comes next');
    await ev(p, `Cab.open('plan')`); await sleep(1300);
    const lock = await ev(p, `standOf('A2', S).mods[1].lock`);
    t(lock === 'mod', 'the second module is closed before the check', lock);
    const go = await ev(p, `(() => { const b = document.querySelector('#cb-go'); return b && [b.textContent.trim(), b.dataset.act, b.dataset.v].join('|'); })()`);
    t(/проверку\|test\|A2#1/i.test(go || ''), 'the button of the check', go);
    await ev(p, `document.querySelector('#cb-go').click()`); await p.waitForSelector('.hs .tn', { timeout: 9000 }); await ev(p, HELP); await sleep(500);
    t(await ev(p, 'location.hash') === '#test', 'the address');
    for (let i = 0; i < 3; i++) await ev(p, `__one(${i !== 1})`);
    t(await ev(p, `Quiz.list.length`) === 3, 'three answers kept', await ev(p, `Quiz.list.length`));
    // left with the button at the top
    await ev(p, `document.querySelector('.hs-h button').click()`); await sleep(1300);
    t(await ev(p, `Cab.s + S.screen`) === 'planplan', 'back in the plan', await ev(p, `Cab.s + S.screen`));
    const more = await ev(p, `document.querySelector('#cb-go').textContent.trim() + '|' + document.querySelector('#cb-a').textContent`);
    t(/Продолжить/.test(more) && /Осталось/.test(more), 'it can be gone on with', more);
    await ev(p, `document.querySelector('#cb-go').click()`); await sleep(900);
    t(await ev(p, `document.querySelector('.hk-c').textContent`) === `4 из ${await ev(p, 'Quiz.qs.length')}`, 'from the fourth', await ev(p, `document.querySelector('.hk-c').textContent`));
    // loaded again
    await p.reload(); await p.waitForSelector('.hs .tn', { timeout: 12000 }).catch(() => {}); await sleep(600); await ev(p, HELP);
    t(await ev(p, `typeof Quiz !== 'undefined' && Quiz.list.length`) === 3, 'after loading again', await ev(p, `location.hash + (typeof Quiz !== 'undefined' && Quiz.list.length)`));
    const n = await ev(p, 'Quiz.qs.length'), kinds = {};
    for (let i = 3; i < n; i++) { const [k, st] = await ev(p, `__one(true)`); kinds[k] = (kinds[k] || 0) + 1; if (st !== 'ok') t(false, 'a right answer is right', k); }
    await sleep(1500);
    t(await ev(p, `S.screen`) === 'score', 'the result', await ev(p, `S.screen`));
    t(/Модуль\s*пройден/.test(await ev(p, `document.querySelector('#cb-h').innerText`)), 'the module is passed', await ev(p, `document.querySelector('#cb-h').innerText`));
    t(await ev(p, `standOf('A2', S).mods[1].lock`) === '', 'the second module has opened');
    t(await ev(p, `Object.values(S.days).at(-1).slice(5).join()`) === `${n - 1},${n}`, 'the answers are counted', await ev(p, `JSON.stringify(S.days)`));
    await ev(p, `document.querySelector('#cb-go').click()`); await sleep(1400);
    t(await ev(p, `PlanPage.mod`) === 'A2#2', 'the plan shows the next module', await ev(p, `PlanPage.mod`));
    t(await ev(p, `upNext().lesson && upNext().lesson.key`) === await ev(p, `MODS.A2[1].list[0].key`), 'its first lesson comes next', await ev(p, `JSON.stringify(upNext().lesson && upNext().lesson.key)`));
    // back in the browser from the plan goes to no test
    await p.goBack().catch(() => {}); await sleep(900); t(!/test|score/.test(await ev(p, `S.screen`)), 'no way back into the test', await ev(p, `S.screen`));
    console.log('  kinds', JSON.stringify(kinds)); await p.context().close();
  };
  const exam = async () => {
    const p = await page({ know: firm(0.9, ...Array.from({ length: 10 }, (_, i) => 'A2#' + (i + 1))) });
    t(await ev(p, `JSON.stringify(upNext())`) === '{"exam":"A2"}', 'the exam comes next', await ev(p, `JSON.stringify(upNext()).slice(0, 80)`));
    await ev(p, `loadQuiz(['A2']).then(() => openQuiz('A2!'))`); await p.waitForSelector('.hs .tn', { timeout: 9000 }); await ev(p, HELP); await sleep(400);
    const n = await ev(p, 'Quiz.qs.length'), mods = await ev(p, `new Set(Quiz.qs.map(q => (modOf(q[0]) || MODS.A2.find(m => m.list.some(l => l.key === q[0]))).key)).size`);
    t(n === 40 && mods === 10, 'forty questions of all modules', n + ' ' + mods);
    for (let i = 0; i < 4; i++) await ev(p, `__one(true)`);
    await ev(p, `Quiz.list = Quiz.qs.map(() => [true, '']); Quiz.end()`); await sleep(1500);
    t(await ev(p, `S.level`) === 'B1', 'the level goes up', await ev(p, `S.level`));
    await ev(p, `document.querySelector('#cb-go').click()`); await sleep(1300);
    t(await ev(p, `PlanPage.lv`) === 'B1', 'the plan of the next level', await ev(p, `PlanPage.lv`));
    await p.context().close();
  };
  const train = async () => {
    const p = await page({ know: { ...firm(0.9, 'A2.pres'), ...firm(0.4, 'A2.past') } });
    await ev(p, `loadQuiz(['A2']).then(() => openQuiz('=A2.past'))`); await p.waitForSelector('.hs .tn', { timeout: 9000 }); await ev(p, HELP); await sleep(400);
    const n = await ev(p, 'Quiz.qs.length');
    await ev(p, `__one(false)`); let i = 1;
    for (; i < 40 && await ev(p, `S.screen`) === 'test'; i++) await ev(p, `__one(true)`);
    await sleep(1500);
    t(i === n + 1, 'the wrong one comes back at the end', `${i} of ${n}`);
    t(await ev(p, `S.screen`) === 'score', 'the end of the practice');
    t(await ev(p, `S.know['A2.past'].v`) >= 0.6, 'the lesson is firm now', await ev(p, `JSON.stringify(S.know['A2.past'])`));
    t(await ev(p, `store.get('quiz')`) == null, 'nothing is left behind');
    await p.context().close();
  };
  const guest = async () => { const p = await page({ trial: false, level: '' }, false); await ev(p, `openQuiz('A2#1')`); await sleep(1600); t(await ev(p, `S.screen`) === 'enter', 'a guest signs in first', await ev(p, `S.screen`)); await p.context().close(); };
  await Promise.all([check(), exam().then(train), guest()].map(x => x.catch(e => { bad++; console.log('  crashed', e.message.slice(0, 300)); })));
  console.log(process.argv[2], th, 'ok', ok, 'bad', bad, 'errors', errs.length, errs.slice(0, 6)); await b.close();
})();
