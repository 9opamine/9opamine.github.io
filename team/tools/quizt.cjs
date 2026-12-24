// the questions of a test, one kind after another: node quizt.cjs WxH[t] light|dark pick,type,build,ear,spot [name]
// pictures v/qz-<name><w><l|d>-<kind>-{ask,no,ok}.png; env JS: what is done in the page before the test
const { launch, sleep, inside } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'light', [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], O = `v/qz-${process.argv[5] || ''}${w}${th[0]}-`;
const ITEMS = { pick: [['A2.pres', 0], ['A2.pres', 7]], type: [['A2.past', 0], ['A2.past', 2]], build: [['A2.pres', 3], ['A2.past', 3]], ear: [['A2.past', 1], ['A2.past', 4]], spot: [['A2.pres', 1], ['A2.pres', 2]], two: [['A2.met', 5], ['A2.q-order', 6]] };
const HELP = `
window.__q = () => Quiz.tr.q;
window.__put = v => { const t = Quiz.tr.t; t.focus(); t.value = v; t.dispatchEvent(new Event('input', { bubbles: true })); };
window.__do = async ok => {
  const t = Quiz.tr, q = t.q, wait = ms => new Promise(r => setTimeout(r, ms));
  if (q.k === 'pick') { const b = [...document.querySelectorAll('.tn:not(.out) .opt')].find(x => (x.dataset.x === q.right) === ok); b.click(); }
  else if (q.k === 'spot') { const L = [...document.querySelectorAll('.tn:not(.out) .qz-w')]; L[ok ? q.at : (q.at + 1) % L.length].click(); }
  else if (q.k === 'build') { const need = ok ? t.words : [...t.words].reverse(); for (const x of need) { const b = [...document.querySelectorAll('.tn:not(.out) .tn-bk .tn-ch')].find(y => y.textContent === x); b.click(); await wait(60); } await wait(300); document.querySelector('.tn:not(.out) .tn-go').click(); }
  else { __put(ok ? q.en : q.k === 'type' ? q.en + 's' : q.en.replace(/(\\w+)(\\W*)$/, 'something$2')); await wait(200); document.querySelector('.tn:not(.out) .tn-go').click(); }
};
Say.voice = () => ({ name: 'x', lang: 'en-GB' });
Say.say = function (x, r, end) { this.u = {}; window.__said = x; setTimeout(() => { this.u = null; if (end) end(); }, 1500); return Promise.resolve(true); };
Say.stop = function () { this.u = null; };`;
(async () => {
  const b = await launch(), errs = [];
  const one = async k => {
    const at = Date.now(), ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: +process.env.DPR || 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(k + ': ' + e.message + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(k + ': ' + m.text().slice(0, 300)); });
    const kind = k === 'two' ? 'pick' : k;
    await p.addInitScript(o => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, trial: true, level: 'A2', name: 'Саша', know: {}, history: [], quiz: { key: 'A2#1', at, qs: [...ITEMS[k].map(x => [...x, kind]), ['A2.look', 0, 'pick']], list: [] } }));
    await p.goto('https://9opamine.github.io/');
    await p.waitForSelector('.cab', { timeout: 15000 });
    await sleep(300);
    await p.evaluate(`loadQuiz(['A2']).then(() => { ${HELP}; ${process.env.JS || ''}; openQuiz('A2#1'); })`);
    await sleep(1500);
    await p.screenshot({ path: `${O}${k}-ask.png` });
    await p.evaluate(`__do(false)`);
    await sleep(1400);
    await p.screenshot({ path: `${O}${k}-no.png` });
    const bad = await p.evaluate(() => { const W = innerWidth, out = [], m = document.querySelector('.tn:not(.out) .tn-m'); if (document.documentElement.scrollWidth > W) out.push('wide ' + document.documentElement.scrollWidth); if (m && m.scrollHeight > m.clientHeight + 1) out.push('scrolls ' + (m.scrollHeight - m.clientHeight)); for (const e of document.querySelectorAll('.hs button,.hs p,.hs h1,.hs span')) { const r = e.getBoundingClientRect(); if (r.width > 1 && r.bottom > 0 && r.top < innerHeight && (r.left < -1 || r.right > W + 1) && getComputedStyle(e).visibility !== 'hidden') out.push((e.className || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right)); } return out.slice(0, 6); });
    if (bad.length) console.log(k, bad.join(' | '));
    await p.evaluate(`document.querySelector('.tn:not(.out) .tn-go').click()`);
    if (k === 'pick') { await sleep(230); await p.screenshot({ path: `${O}${k}-fly.png` }); }
    await sleep(1300);
    await p.evaluate(`__do(true)`);
    await sleep(1500);
    await p.screenshot({ path: `${O}${k}-ok.png` });
    await ctx.close();
  };
  const list = (process.argv[4] || 'pick,type,build,ear,spot').split(',');
  for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(one));
  console.log(process.argv[2], th, 'errors', errs.length, errs.slice(0, 8)); await b.close();
})();
