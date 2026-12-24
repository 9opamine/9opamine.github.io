// the results of a lesson as a page: node res.cjs out steps "WxH[t],theme[,variant]" …
// steps: sum low use bad rub fix fixn new off talk pics    variants (rec.cjs make): trial lost short plain long up one tall pics wN past guest calm nogl
const { open, sleep } = require('./mock.cjs'), { make } = require('./rec.cjs');
(async () => {
  const [out, what, ...list] = process.argv.slice(2), want = what.split('+');
  await Promise.all(list.map(async (spec, n) => {
    const [size, theme = 'light', v = ''] = spec.split(','), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size), rep = make(v), trial = /trial|lost/.test(v), guest = trial || /guest/.test(v);
    if (/past/.test(v)) rep.at -= 864e5;
    const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: +(process.env.DPR || (t ? 2 : 1)), calm: /calm/.test(v), once: true, guest, store: { theme, name: guest ? '' : 'Саша', level: 'A2', trial: true, history: [rep], ...(guest ? {} : { met: true }) } });
    if (/nogl/.test(v)) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; }), await p.reload();
    await sleep(300);
    await p.evaluate(f => openReport(S.history[0], f), !/past/.test(v));
    const shot = async (m, ms = 1500) => { if (!want.includes(m)) return; await sleep(ms); await p.screenshot({ path: `v/rs-${out}${n + 1}-${m}.png` });
      const bad = await p.evaluate(() => { const E = document.querySelector('.cab:not(.cb-old)'), W = innerWidth, bad = [], Q = document.querySelector('#cb-p').getBoundingClientRect(), T = document.querySelector('.cb-t,.cb-z'), H = document.querySelector('#cb-h').getBoundingClientRect(), O = document.querySelector('#cb-o .en-u'), t = T && T.getBoundingClientRect(), o = O && O.firstElementChild.getBoundingClientRect();
        if (document.documentElement.scrollWidth > W + 1) bad.push('page is wider than the screen ' + document.documentElement.scrollWidth);
        if (t && H.top < t.bottom) bad.push('title under the bar');
        if (o) { bad.push(`hero ${Math.round(o.width)}x${Math.round(o.height)}`); if (o.bottom > H.top + 1) bad.push('hero over the title'); if (t && o.top < t.bottom - 1 && !E.dataset.w) bad.push('hero under the bar'); }
        for (const x of E.querySelectorAll('button,h1,p,.ro-b b,.ro-b span')) { const r = x.getBoundingClientRect(); if (!r.width || x.closest('.pr-o[data-shut="1"]')) continue; if (r.left < -.5 || r.right > W + .5) bad.push('out ' + (x.id || x.className || x.textContent.slice(0, 20))); if (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).textOverflow === 'ellipsis') bad.push('cut: ' + x.textContent.slice(0, 30)); }
        return bad; });
      console.log(n + 1, spec, m, bad.join(' | ')); };
    const press = q => p.evaluate(q => { const e = document.querySelector(q); if (!e) throw new Error('no ' + q); e.click(); }, q), tab = x => press(`#cb-w [data-sub=${x}]`), down = () => p.evaluate(() => { const m = document.querySelector('#cb-m'); if (Cab.wide) m.scrollTop = 1e5; else scrollTo(0, 1e5); }), up = () => p.evaluate(() => { const m = document.querySelector('#cb-m'); if (Cab.wide) m.scrollTop = 0; else scrollTo(0, 0); });
    try {
      await p.waitForSelector('.cab[data-s=rep]', { timeout: 15000 });
      await shot('sum', 3000);
      if (want.includes('low')) { await down(); await shot('low', 700); }
      if (want.includes('use')) { await press('.rc-u [data-v=up]'); await shot('use', 1300); }
      if (want.includes('talk')) { await press('[data-k=talk] .ro-b'); await shot('talk', 1500); }
      if (want.includes('pics')) { await press('[data-k=pics] .ro-b'); await shot('pics', 1500); }
      if (/bad|rub|fix/.test(what)) {
        await tab('bad'); await shot('bad', 1700);
        if (want.includes('rub')) { await press('[data-k=e0] .ro-b'); for (const [i, ms] of [150, 170, 200, 260, 500].entries()) { await sleep(ms); await p.screenshot({ path: `v/rs-${out}${n + 1}-rub${i}.png` }); } await shot('fix', 2200); }
        if (want.includes('fixn')) { const k = await p.evaluate(() => Recap.bad.length); for (let i = 0; i < k; i++) if (await p.evaluate(i => !Recap.done.has(i), i)) { await press(`[data-k=e${i}] .ro-b`); await sleep(300); } await shot('fixn', 3200); }
      }
      if (want.includes('new')) { await tab('new'); await shot('new', 1700); if (want.includes('off')) { await press('.rc-w:nth-of-type(2) .ro-b'); await shot('off', 800); } }
    } catch (e) { console.log(n + 1, spec, 'STOPPED', String(e).slice(0, 300)); await p.screenshot({ path: `v/rs-${out}${n + 1}-stop.png` }); }
    console.log(n + 1, spec, 'errors', errs.length, errs.slice(0, 3));
    await b.close();
  }));
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
