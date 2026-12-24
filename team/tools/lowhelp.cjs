// the hint of an exercise on a low screen: node lowhelp.cjs WxH[t] light|dark kind(build|type|gaps)   pictures v/lh-<w><l|d>-<kind>-<n>.png
const { launch, sleep, inside } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'light', kind = process.argv[4] || 'build', [w, h, touch] = [+mm[1], +mm[2], !!mm[3]];
(async () => {
  const b = await launch(), errs = [], ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await require('./mock.cjs').REPO; 
  await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, trial: true, level: 'A1', name: 'Саша', know: {}, history: [], dict: [], met: true }));
  await p.goto('https://9opamine.github.io/#words/idioms-animals'); await p.waitForSelector('.wl .wl-r', { timeout: 15000 }); await sleep(700);
  await p.evaluate(() => LAND['wd-go'](null, 's:idioms-animals')); await p.waitForFunction(() => typeof TR === 'function' && TR(), null, { timeout: 15000 }); await sleep(900);
  await p.evaluate(k => { const t = TR(), i = t.list.findIndex(q => q.k === k || (k === 'type' && q.k === undefined)); const q = t.list[i]; t.list = [t.list[0], q, ...t.list.slice(i + 1)]; }, kind);
  await p.evaluate(() => document.querySelector('.tn-go').click()); await sleep(1500);
  const O = `v/lh-${w}${th[0]}-${kind}-`; let n = 0; const shot = async () => p.screenshot({ path: `${O}${++n}.png` });
  await shot();
  for (let i = 0; i < 3; i++) { const ok = await p.evaluate(() => { const x = document.querySelector('.tn-h:not([hidden])'); if (!x || !x.offsetWidth) return false; x.click(); return true; }); if (!ok) break; await sleep(900); await shot(); }
  console.log(w + 'x' + h, th, kind, 'pictures', n, 'errors', errs.length, errs.slice(0, 2)); await b.close(); process.exit(0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
