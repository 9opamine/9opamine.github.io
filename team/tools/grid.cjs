// the main page on many screens at once: node grid.cjs name light|dark place WxH[t],WxH…   place: 0, s1…s5, #id, %N
const { launch, sleep } = require('./mock.cjs');
const [, , name, th, places, sizes] = process.argv;
(async () => {
  const b = await launch(), list = sizes.split(','), bad = [];
  const one = async wh => {
    const t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number);
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ignoreHTTPSErrors: true, hasTouch: t, isMobile: t }), p = await ctx.newPage();
    p.on('pageerror', e => console.log(wh, 'PAGE ERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
    await p.addInitScript(([t, st]) => { try { localStorage.setItem('live.theme', JSON.stringify(t)); for (const [k, v] of Object.entries(st)) localStorage.setItem('live.' + k, JSON.stringify(v)); } catch {} }, [th, JSON.parse(process.env.ST || '{}')]);
    await p.goto('https://9opamine.github.io/#today');
    await p.waitForFunction(() => document.querySelector('.land'));
    await sleep(+(process.env.WAIT || 1300));
    let i = 0;
    for (const y of places.split(',')) {
      await p.evaluate(y => { const H = document.documentElement.scrollHeight, v = /^u/.test(y) ? Land.u0 + Land.ul * Number(y.slice(1)) : /^s/.test(y) ? Land.y0 + Land.len * Number(y.slice(1)) / TOUR.length : /^#|^\./.test(y) ? document.querySelector(y).getBoundingClientRect().top + scrollY : /^%/.test(y) ? (H - innerHeight) * Number(y.slice(1)) / 100 : Number(y); scrollTo({ top: v, behavior: 'instant' }); }, y);
      await sleep(+(process.env.PAUSE || 1500));
      await p.screenshot({ path: `G-${name}-${wh}-${++i}.png` });
    }
    const o = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    if (o[0] > o[1]) console.log(wh, 'OVERFLOW', o.join('/'));
    await ctx.close();
  };
  // two pages at a time: the light is drawn by the processor here
  const q = list.slice(); await Promise.all([0, 1, 2].map(async () => { while (q.length) { const x = q.shift(); try { await one(x); } catch (e) { console.log(x, e.message.slice(0, 200)); } } }));
  await b.close();
})();
