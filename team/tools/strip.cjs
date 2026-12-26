// the page while it is scrolled, picture after picture: node strip.cjs out WxH[t] light|dark from step count   (from: a place as in grid.cjs, step in parts of the window)
const { launch, sleep } = require('./mock.cjs');
const [, , out, wh, th, from, step, count] = process.argv;
(async () => {
  const b = await launch(), t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number);
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ignoreHTTPSErrors: true, hasTouch: t, isMobile: t }), p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await p.addInitScript(t => { try { localStorage.setItem('live.theme', JSON.stringify(t)); } catch {} }, th);
  await p.goto('https://9opamine.github.io/#today');
  await p.waitForFunction(() => document.querySelector('.land'));
  await sleep(900);
  const y0 = await p.evaluate(y => /^u/.test(y) ? Land.u0 + Land.ul * Number(y.slice(1)) : /^s/.test(y) ? Land.y0 + Land.len * Number(y.slice(1)) / Land.steps.length : /^[#.]/.test(y) ? document.querySelector(y).getBoundingClientRect().top + scrollY : Number(y), from);
  await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y0 - 300);
  await sleep(2500);
  for (let i = 0; i < +count; i++) {
    await p.evaluate(y => window.scrollTo({ top: y, behavior: 'instant' }), y0 + i * step * h);
    await sleep(420);
    await p.screenshot({ path: `v/st-${out}-${i + 1}.png` });
  }
  await b.close();
})();
