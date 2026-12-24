// what a student sees when Google refuses the lesson (the real worker, one try): node nocredit.cjs
const { open, sleep } = require('./mock.cjs');
(async () => {
  const { b, p, errs } = await open({ w: 390, h: 844, touch: true, dpr: 2, real: true, store: { theme: 'light' } });
  const log = []; p.on('console', m => log.push(m.type() + ': ' + m.text().slice(0, 260)));
  await sleep(1200);
  await p.evaluate(() => new Promise(ok => { const c = document.querySelector('.cab'); if (!c) { document.querySelector('.cta [data-act=start], [data-act=start]').click(); return ok(); } if (Today.subs().length && Today.at !== 'les') Cab.to('les'); setTimeout(() => { ok(); document.querySelector('#cb-go').click(); }, 700); }));
  await sleep(1500);
  await p.evaluate(() => { if (S.screen === 'gate') startLesson(); });
  for (const s of [1, 3, 6, 10, 16]) { await sleep(s === 1 ? 1000 : 2500); console.log(s, await p.evaluate(() => ({ screen: S.screen, failed: S.L && S.L.failed, hint: (document.querySelector('#c-hint') || {}).innerText, veil: (document.querySelector('#veil:not([hidden])') || {}).innerText }))); if (await p.evaluate(() => S.L && S.L.failed)) break; }
  await p.screenshot({ path: 'NC.png' });
  console.log(log.filter(x => !/GL Driver|ReadPixels/.test(x)).join('\n'), errs);
  await b.close();
})().catch(e => { console.log('ERR', e.message.slice(0, 300)); process.exit(1); });
