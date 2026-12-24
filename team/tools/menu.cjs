// the menu of the landing on a phone, opened: node menu.cjs WxH[t] light|dark
const { open, sleep } = require('./mock.cjs');
const [, w, h, t] = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2] || '393x695t'), th = process.argv[3] || 'light';
(async () => {
  const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: t ? 2 : 1, guest: true, store: process.env.IN ? { theme: th, trial: true, level: 'A2', name: 'Саша' } : { theme: th } });
  await sleep(1500);
  await (t ? p.tap('.ln-more') : p.click('.ln-more')); await sleep(900);
  await p.screenshot({ path: `v/menu-${w}${th[0]}.png` });
  console.log(await p.evaluate(() => { const m = document.querySelector('#ln-menu'), c = getComputedStyle(m); return { d: c.display, dir: c.flexDirection, cols: c.gridTemplateColumns, flow: c.gridAutoFlow, box: ['left', 'top', 'width', 'height'].map(k => Math.round(m.getBoundingClientRect()[k])), items: [...m.children].map(x => { const r = x.getBoundingClientRect(); return [x.textContent.trim().slice(0, 18), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(' '); }) }; }));
  console.log('errors', errs.length, errs.slice(0, 3));
  await b.close();
})();
