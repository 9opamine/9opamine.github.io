// the opening of the sign-in frame by frame: node film_ent.cjs WxH[t] theme t1,t2,… [slow]
const { open, sleep } = require('./mock.cjs');
(async () => {
  const [size, theme, ts, slow] = process.argv.slice(2), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size);
  const api = r => { const name = r.request().url().split('/api/')[1].split('?')[0], a = { hello: { ways: { mail: 1 }, work: { c: 'c', bits: 6 } } }[name] || { err: 'server' }; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(a) }); };
  const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: 1, store: { theme }, once: true, guest: true, api });
  await sleep(900);
  if (slow) { const c = await p.context().newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: +slow }); }
  const t0 = Date.now(); await p.evaluate(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; ACT.enter(null, 'new'); });
  let i = 0; for (const x of ts.split(',').map(Number)) { const d = t0 + x - Date.now(); if (d > 0) await sleep(d); await p.screenshot({ path: `v/au/fn-${w}-${i++}.png` }); console.log(x, Date.now() - t0, await p.evaluate(() => { const m = document.querySelector('.en-m'), y = document.querySelector('#ent-y'); return JSON.stringify([m && getComputedStyle(m).opacity, y && getComputedStyle(y).opacity, document.querySelector('.ent') && document.querySelector('.ent').className, !!(window.Enter && Enter.orb && Enter.orb.ready)]); })); }
  console.log('errors', errs.length); await b.close();
})();
