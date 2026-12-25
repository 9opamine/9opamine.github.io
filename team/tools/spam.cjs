// the step with the code of a letter: node spam.cjs "WxH[t],theme" ...   pictures v/sp-<w>x<h><l|d>-<1 ask,2 wrong>.png
const { open, sleep } = require('./mock.cjs'), up = require('./accsrv.cjs');
(async () => {
  const srv = await up({ PREVIEW: '1' }); let k = 0;
  for (const a of process.argv.slice(2)) {
    const [size, theme] = a.split(','), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size), tag = `v/sp-${w}x${h}${theme[0]}-`;
    srv.api.ip = '10.7.0.' + ++k;
    const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: t ? 2 : 1, store: { theme, trial: true, level: 'A2', teacher: 'emma', name: 'Саша' }, once: true, guest: true, api: srv.api });
    await p.evaluate(() => { ACT.enter(null, 'new'); }); await p.waitForSelector('#ent-p', { timeout: 9000 }); await sleep(1100);
    const m = `sasha${k}@example.com`; await p.fill('#ent-x', m); await p.fill('#ent-p', 'синий вечер 7'); await p.focus('#ent-p'); await p.keyboard.press('Enter'); await p.waitForSelector('.otp', { timeout: 9000 }); await p.waitForSelector('.ent-n', { timeout: 9000 });
    const c = await p.$eval('.ent-n', x => x.dataset.v); await p.evaluate(() => { const n = document.querySelector('.ent-n'); if (n) n.style.display = 'none'; }); await sleep(2100);
    await p.screenshot({ path: tag + '1.png' });
    const r = await p.evaluate(() => { const g = s => { const x = document.querySelector(s); if (!x) return null; const r = x.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }; return { tip: g('#ent-tp'), sub: g('#ent-s'), otp: g('.otp'), go: g('#ent-go'), low: document.querySelector('.ent').dataset.low, over: document.documentElement.scrollHeight - innerHeight }; });
    await p.focus('.otp-x'); for (const d of c === '111111' ? '222222' : '111111') { await p.keyboard.type(d); await sleep(40); } await sleep(1300); await p.screenshot({ path: tag + '2.png' });
    for (const d of c) { await p.keyboard.type(d); await sleep(40); } await sleep(700); const gone = await p.evaluate(() => { const x = document.querySelector('#ent-tp'); return !x || x.hidden || getComputedStyle(x).opacity < 0.1; });
    console.log(size, theme, JSON.stringify(r), 'tip gone after the code:', gone, 'errors', errs.length, errs.slice(0, 2)); await b.close();
  }
  await srv.mf.dispose(); process.exit(0);
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
