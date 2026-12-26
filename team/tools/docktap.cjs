// the menu under a finger on a phone held sideways: node docktap.cjs WxH light|dark
const { launch, sleep, inside } = require('./mock.cjs'); const fs = require('fs');
const src = fs.readFileSync('cabn.cjs', 'utf8'), at = Date.now() - 864e5, S = new Function('at', src.slice(src.indexOf('const ST = '), src.indexOf('const cab = ')) + '; return { FREE, WITH, SHIFT };')(at);
const [, , size, th] = process.argv, [w, h] = size.split('x').map(Number), tag = `${w}${th[0]}`;
(async () => {
  const b = await launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, colorScheme: th, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, ...S.WITH }));
  await p.goto('https://9opamine.github.io/#today'); await p.waitForSelector('.cab.gl', { timeout: 15000 });
  await sleep(900);
  const tap = i => p.evaluate(i => { const r = document.querySelectorAll('.dk-i')[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, i).then(([x, y]) => p.touchscreen.tap(x, y));
  let n = 0;
  for (const i of [1, 2, 3, 0]) {
    await tap(i); await sleep(1500);
    const o = await p.evaluate(() => ({ s: Cab.s, on: Dock.on, out: Dock.r.x, y: Math.abs(Dock.y.x - Dock.at[Dock.cur]) < 1 }));
    console.log(i, JSON.stringify(o));
    await p.screenshot({ path: `v/dt-${tag}-${n++}.png` });
  }
  console.log('errors', errs.length, errs.slice(0, 3));
  await b.close();
})();
