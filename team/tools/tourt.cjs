// what the phone on the main page shows at each step of the text, second by second: node tourt.cjs WxH[t] light|dark
const { launch, sleep } = require('./mock.cjs');
const wh = process.argv[2] || '1440x900', t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number), dark = process.argv[3] === 'dark';
(async () => {
  const b = await launch(), c = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: t, isMobile: t, colorScheme: dark ? 'dark' : 'light' }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://9opamine.github.io/'); await sleep(2600);
  const n = await p.evaluate(() => document.querySelectorAll('.tx[data-i]').length);
  for (let i = 1; i <= n; i++) {
    // as a person scrolls: a quick move to the next step
    const y = await p.evaluate(i => { const s = document.querySelector('#how').getBoundingClientRect(), n = +getComputedStyle(document.querySelector('#how')).getPropertyValue('--n'); return [s.top + scrollY, s.height, n, innerHeight]; }, i);
    const total = y[1] - y[3], to = y[0] + total * i / y[2];
    const from = await p.evaluate(() => scrollY); for (let k = 1; k <= 14; k++) { await p.evaluate(v => scrollTo({ top: v, behavior: 'instant' }), from + (to - from) * k / 14); await sleep(26); }
    let at = 0;
    for (const s of (process.argv[4] || '600,1800,3500').split(',').map(Number)) { await sleep(s - at); at = s; await p.screenshot({ path: `v/tour-${wh}-${dark ? 'd' : 'l'}-${i}-${s}.png` }); }
    console.log(i, await p.evaluate(() => [...document.querySelectorAll('.tx')].filter(e => getComputedStyle(e).opacity > 0.5).map(e => e.textContent.slice(0, 40)).join('|')), await p.evaluate(() => { try { return document.querySelector('.dv-phone iframe, iframe').contentWindow.Preview.part; } catch (e) { return e.message; } }));
  }
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
