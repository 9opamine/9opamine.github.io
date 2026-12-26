// the page after a test: node quizr.cjs WxH[t] light|dark check,fail,exam,ones,train,all   pictures v/qr-<w><l|d>-<case>.png (+ -open: a row with a mistake opened)
const { launch, sleep, inside } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'light', [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], O = `v/qr-${w}${th[0]}-`;
const firm = (v, ...l) => Object.fromEntries(l.map(k => [k, { v, n: 1, at: Date.now() - 9e7 }])), R = ['A2.pres', 'A2.q-order', 'A2.past', 'A2.past-did', 'A2.look', 'A2.met'];
// what is done: the key of the test, how many are wrong, what the student knows
const CASES = { check: ['A2#1', 2, firm(0.86, ...R)], fail: ['A2#1', 6, firm(0.7, ...R)], ones: ['A2#1', 0, firm(0.86, ...R)], exam: ['A2!', 5, firm(0.9, ...Array.from({ length: 10 }, (_, i) => 'A2#' + (i + 1)))], exfail: ['A2!', 17, firm(0.8, ...R)], train: ['=A2.pres,A2.past', 3, firm(0.86, ...R)] };
(async () => {
  const b = await launch(), errs = [];
  const one = async k => {
    const [key, bad, know] = CASES[k], ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: +process.env.DPR || 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(k + ': ' + e.message + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(k + ': ' + m.text().slice(0, 300)); });
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, trial: true, level: 'A2', name: 'Саша', know, history: [], met: true }));
    await p.goto('https://9opamine.github.io/#today');
    await p.waitForSelector('.cab', { timeout: 15000 });
    await sleep(300);
    await p.evaluate(`loadQuiz(['A1', 'A2']).then(() => { openQuiz('${key}'); setTimeout(() => { const Q = Quiz; Q.list = Q.qs.map((q, i) => { const x = bankOf(q[0]).list[q[1]]; return i % Math.floor(Q.qs.length / ${bad || 1e-9}) === 1 && ${bad} ? [false, q[2] === 'build' ? 'was yesterday at the sea they' : q[2] === 'ear' ? 'I was going to school' : x.o[1]] : [true, x.o[0]]; }); Q.end(); }, 900); })`);
    await sleep(3600);
    await p.screenshot({ path: `${O}${k}.png` });
    const bads = await p.evaluate(() => { const W = innerWidth, out = []; if (document.documentElement.scrollWidth > W) out.push('wide ' + document.documentElement.scrollWidth); for (const e of document.querySelectorAll('.cab button,.cab h1,.cab p,.cab small,.cab b')) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && (r.left < -1 || r.right > W + 1) && getComputedStyle(e).visibility !== 'hidden') out.push((e.className || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } return out.slice(0, 6); });
    if (bads.length) console.log(k, bads.join(' | '));
    if (bad) { await p.evaluate(`{ const x = document.querySelector('#ro .ro-b[aria-expanded]'); if (x) x.click(); }`); await sleep(900); await p.screenshot({ path: `${O}${k}-open.png` }); }
    await ctx.close();
  };
  const list = (process.argv[4] || 'check,fail,exam').split(',');
  for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(one));
  console.log(process.argv[2], th, 'errors', errs.length, errs.slice(0, 8)); await b.close();
})();
