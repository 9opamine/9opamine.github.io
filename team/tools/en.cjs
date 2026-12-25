// quick look at the way in: node en.cjs out "WxH[t],theme,mode[,js]" ...   mode: in new lost miss code
const { open, sleep } = require('./mock.cjs');
(async () => {
  const [out, ...list] = process.argv.slice(2);
  await Promise.all(list.map(async (spec, n) => {
    const [size, theme = 'light', mode = 'in', ...js] = spec.split(','), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size);
    const api = r => { const u = r.request().url(), name = u.split('/api/')[1].split('?')[0]; const ways = process.env.WAYS ? { mail: 1, google: 1, apple: 1 } : { mail: 1 };
      const a = { hello: { ways, work: { c: 'c', bits: 6 } }, password: { err: 'pass' }, code: { ok: 1, wait: 45, letter: { code: '418206' } } }[name] || { err: 'server' };
      return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(a) }); };
    const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: t ? 2 : 1, store: { theme, ...(process.env.TRIAL ? { trial: true, level: 'B1' } : {}) }, once: true, guest: true, api });
    await sleep(300);
    await p.evaluate(m => ACT.enter(null, m === 'miss' ? 'in' : m === 'code' ? 'new' : m), mode);
    await p.waitForSelector('#ent-h', { timeout: 9000 }); await sleep(1700);
    if (mode === 'miss') { for (let i = 0; i < 2; i++) { await p.fill('#ent-x', 'sasha@example.com'); await p.fill('#ent-p', 'не тот' + i); await p.click('#ent-go'); await sleep(900); } await sleep(600); }
    if (mode === 'code') { await p.fill('#ent-x', 'sasha@example.com'); await p.fill('#ent-p', 'синий вечер 7'); await p.click('#ent-go'); await p.waitForSelector('.otp', { timeout: 9000 }); await sleep(2200); }
    if (js.length) { await p.evaluate(js.join(',')); await sleep(900); }
    await p.screenshot({ path: `v/en-${out}-${n + 1}.png` });
    const over = await p.evaluate(() => { const E = document.querySelector('.ent').getBoundingClientRect(), bad = []; for (const x of document.querySelectorAll('.ent button,.ent input:not(.vh),.ent h1,.ent #ent-s,.ent #ent-nt,.ent .en-i')) { if (x.closest('.go')) continue; const r = x.getBoundingClientRect(); if (r.width && (r.left < E.left - .5 || r.right > E.right + .5 || r.top < E.top - .5 || r.bottom > E.bottom + .5)) bad.push((x.id || x.className) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); } return bad; });
    console.log(n + 1, spec, 'errors', errs.length, errs.slice(0, 2), 'out', over.join(' | ') || 'none');
    await b.close();
  }));
})().catch(e => { console.error(e); process.exit(1); });
