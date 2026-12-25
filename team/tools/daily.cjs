// every small thing of the day in its two tiles: does it fit, does anything stand on anything: node daily.cjs WxH[t] …
const { open, launch, sleep } = require('./mock.cjs');
(async () => {
  const br = await launch();
  for (const a of process.argv.slice(2)) {
    const [, w, h, t] = /^(\d+)x(\d+)(t?)$/.exec(a);
    const { p, errs, ctx } = await open({ browser: br, w: +w, h: +h, touch: !!t, dpr: 1, store: { theme: 'light', trial: true, level: 'A1', name: 'Саша', age: 29, goal: 'w', aim: ['talk'], met: true, history: [], dict: [], know: {} } });
    await p.waitForFunction(() => typeof dailyHere === 'function' && dailyHere() && document.querySelector('.ds-t[data-c=day]'), null, { timeout: 15000 }); await sleep(900);
    const r = await p.evaluate(() => {
      const L = [...DAILY].map(x => x), out = { n: L.length, day: [], rep: [] };
      const box = e => e.getBoundingClientRect(), txt = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
      for (const c of ['day', 'rep']) {
        const old = document.querySelector(`.ds-t[data-c=${c}]`); if (!old) { continue; }
        const s = document.createElement('section'); s.className = 'ds-t'; s.dataset.c = c; s.style.animation = 'none'; old.replaceWith(s);
        for (const x of L) { if (c === 'rep' && typeof lying === 'function' && lying() && (x.k === 'f' || x.k === 't' || x.en.length > 18 || x.ru.length + x.line.length > 50)) continue;
          s.dataset.k = x.k; s.innerHTML = `<h2>${DAILY_KIND[x.k]}</h2>${Today.tools(x)}${Today.words(x)}`;
          const T = box(s), H = txt(s.querySelector('h2')), E = txt(s.querySelector('.ds-e')), Y = txt(s.querySelector('.ds-y')), S = txt(s.querySelector('.ds-s')), V = box(s.querySelector('.ds-v')), bad = [];
          if (E.right > Y.left + 2 && E.bottom - (E.height * 0.12) > Y.top + 1) bad.push('word on translation ' + Math.round(E.bottom - Y.top));
          if (E.top + E.height * 0.12 < H.bottom - 1) bad.push('word on heading ' + Math.round(H.bottom - E.top));
          if (S.bottom > T.bottom - 6) bad.push('below the edge ' + Math.round(S.bottom - T.bottom));
          if (E.right > T.right - 4) bad.push('wide ' + Math.round(E.right - T.right));
          if (E.right > V.left && E.top + E.height * 0.15 < V.bottom) bad.push('under the buttons');
          if (bad.length) out[c].push(x.k + ' ' + x.en + ': ' + bad.join(', '));
        }
        s.replaceWith(old);
      }
      return out;
    });
    console.log(a, 'things', r.n, '| day bad', r.day.length, r.day.slice(0, 5), '| rep bad', r.rep.length, r.rep.slice(0, 5), 'errors', errs.length);
    await p.close(); if (ctx && ctx.close) await ctx.close().catch(() => {});
  }
  await br.close(); process.exit(0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
