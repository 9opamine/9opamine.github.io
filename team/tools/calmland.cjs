// the main page with reduced motion, and for a student who opens it from the profile: node calmland.cjs WxH[t]
const { launch, sleep, open } = require('./mock.cjs');
const wh = process.argv[2] || '1440x900', t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number);
(async () => {
  const b = await launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: t, isMobile: t, reducedMotion: 'reduce' }), p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await p.goto('https://9opamine.github.io/'); await p.waitForFunction(() => document.querySelector('.land')); await sleep(1500);
  let n = 0;
  for (const s of ['#us', '#way', '#vs']) { await p.evaluate(s => window.scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY + (s === '#us' ? 0 : 60), behavior: 'instant' }), s); await sleep(1300); await p.screenshot({ path: `v/calm-${wh}-${++n}.png` }); }
  const w0 = await p.evaluate(() => { const q = document.querySelector('#way').getBoundingClientRect(); window.scrollTo({ top: scrollY + q.top + 60, behavior: 'instant' }); return Land.way; }); await sleep(6000);
  console.log('way by itself with reduced motion:', w0, '->', await p.evaluate(() => Land.way), ' words lit', await p.evaluate(() => document.querySelectorAll('.us-t i.on').length + '/' + document.querySelectorAll('.us-t i').length));
  await b.close();
})();
