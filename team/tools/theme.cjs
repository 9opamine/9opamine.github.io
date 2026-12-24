// the theme from the first page to the call: no stored choice, then the button, then the device changes
const { open, sleep } = require('./mock.cjs');
(async () => {
  const dark = process.argv[2] === 'dark', W = dark ? 'dark' : 'light', O = dark ? 'light' : 'dark';
  const { b, p } = await open({ w: 390, h: 844, touch: true, dark, store: {} });
  let ok = 0, bad = 0; const T = (n, v, x) => { v ? ok++ : bad++; console.log(v ? '  ok  ' : '  FAIL', n, v ? '' : JSON.stringify(x)); };
  const th = () => p.evaluate(() => [document.documentElement.dataset.theme, S.screen, JSON.parse(localStorage.getItem('live.theme') || 'null')]);
  await p.evaluate(() => { localStorage.removeItem('live.theme'); S.theme = ''; Theme.put(); }); await sleep(900);
  let s = await th(); T('главная как устройство: ' + W, s[0] === W && s[1] === 'home', s);
  await p.evaluate(() => new Promise(ok => { const c = document.querySelector('.cab'); if (!c) { document.querySelector('.cta [data-act=start], [data-act=start]').click(); return ok(); } if (Today.subs().length && Today.at !== 'les') Cab.to('les'); setTimeout(() => { ok(); document.querySelector('#cb-go').click(); }, 700); })); await sleep(1500);
  s = await th(); T('вход в урок такой же', s[0] === W && s[1] === 'gate', s); await p.screenshot({ path: `R-${W}-1.png` });
  await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find(e => /микрофон/i.test(e.textContent)); x.click(); }); await sleep(1800);
  await p.evaluate(() => { const x = [...document.querySelectorAll('button,a')].find(e => /без проверки/i.test(e.textContent)); if (x) x.click(); });
  for (let i = 0; i < 20 && (await th())[1] !== 'call'; i++) await sleep(300);
  await sleep(1500); s = await th(); T('звонок такой же', s[0] === W && s[1] === 'call', s); await p.screenshot({ path: `R-${W}-2.png` });
  await p.emulateMedia({ colorScheme: O }); await sleep(500); s = await th(); T('устройство сменило тему, урок за ним', s[0] === O && !s[2], s);
  await p.emulateMedia({ colorScheme: W }); await sleep(500);
  await p.evaluate(() => document.querySelector('.thb').click()); await sleep(1300); s = await th(); T('кнопка меняет тему и запоминает', s[0] === O && s[2] === O, s); await p.screenshot({ path: `R-${W}-3.png` });
  await p.emulateMedia({ colorScheme: O }); await p.emulateMedia({ colorScheme: W }); await sleep(400); s = await th(); T('выбор ученика важнее устройства', s[0] === O, s);
  console.log(ok + ' ok, ' + bad + ' fail'); await b.close();
})().catch(e => { console.log('FAILED', e.message.slice(0, 300)); process.exit(1); });
