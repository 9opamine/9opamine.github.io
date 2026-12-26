// the addresses of the site: node addr.cjs [1440x900|393x695t]
const { open, sleep } = require('./mock.cjs');
const [size, t] = (/^(\d+x\d+)(t?)/.exec(process.argv[2] || '1440x900') || []).slice(1), [w, h] = size.split('x').map(Number);
const STORE = { met: true, name: 'Саша', level: 'A2', trial: { at: Date.now() - 864e5, lv: 'A2' }, theme: 'light' };
let ok = 0, bad = 0; const T = (n, v, x = '') => { v ? ok++ : bad++; console.log(v ? '  ok  ' : '  FAIL', n, v ? '' : JSON.stringify(x)); };
const at = p => p.evaluate(() => [S.screen, location.hash, document.querySelector('.land') ? 'site' : document.querySelector('.cab') ? 'cab-' + Cab.s : document.querySelector('.ent') ? 'enter' : '?'].join(' '));
const wait = (p, x, n) => p.waitForFunction(x => [S.screen, location.hash, document.querySelector('.land') ? 'site' : document.querySelector('.cab') ? 'cab-' + Cab.s : document.querySelector('.ent') ? 'enter' : '?'].join(' ') === x, x, { timeout: 9000 }).then(async () => T(n, true), async () => T(n, false, [x, await at(p)]));
const SITE = 'home  site', DAY = 'today #today cab-today';
(async () => {
  const o = { w, h, touch: !!t, store: STORE }, errs = [];
  let x = await open({ ...o, at: '' }), p = x.p;
  await wait(p, SITE, 'who is in, at the bare address: the main page');
  T('its button says where it leads', /К\s+урокам/.test(await p.evaluate(() => document.querySelector('.ln-go').textContent)), await p.evaluate(() => document.querySelector('.ln-go').textContent));
  await sleep(1200); await p.evaluate(() => document.querySelector('.ln-go').click()); await wait(p, DAY, 'the button leads to today');
  await p.goBack(); await wait(p, SITE, 'back: the main page'); await p.goForward(); await wait(p, DAY, 'forward: today');
  await p.reload(); await wait(p, DAY, 'a reload stays at today');
  await p.evaluate(() => ACT.cab(null, 'plan')); await wait(p, 'plan #plan cab-plan', 'the plan'); await p.reload(); await wait(p, 'plan #plan cab-plan', 'a reload stays at the plan');
  await p.evaluate(() => document.querySelector('.dk-z, .cb-z').click()); await wait(p, DAY, 'the logo inside leads to today');
  await p.goBack(); await wait(p, 'plan #plan cab-plan', 'back: the plan');
  await p.evaluate(() => ACT.cab(null, 'me')); await sleep(1200); await p.evaluate(() => { location.hash = '#terms'; }); await p.waitForSelector('.lg'); await sleep(900);
  await p.evaluate(() => document.querySelector('.lg [data-act=lg-x]').click()); await sleep(900); T('the cross of the terms: the profile is still there', /^me #profile/.test(await at(p)) && !await p.$('.lg'), await at(p));
  await p.evaluate(() => ACT.about()); await wait(p, SITE, 'about the school: the main page'); await p.goBack(); await sleep(1200); T('back: the profile', /^me #profile/.test(await at(p)), await at(p));
  errs.push(...x.errs); await x.b.close();
  for (const [a, to, n] of [['#about', SITE, 'the old address of the main page'], ['#price', 'home #price site', 'a part of the main page'], ['#profile', 'me #profile cab-me', 'the profile'], ['#lesson', DAY, 'a lesson that is over'], ['#login', DAY, 'the way in, for who is in'], ['#start', DAY, 'the start, for who has begun'], ['#nothing', DAY, 'an unknown address']]) {
    x = await open({ ...o, at: a }); await wait(x.p, to, `${a}: ${n}`); errs.push(...x.errs); await x.b.close();
  }
  x = await open({ ...o, at: '#terms' }); p = x.p; await p.waitForSelector('.lg'); await sleep(900); await p.evaluate(() => document.querySelector('.lg [data-act=lg-x]').click()); await wait(p, SITE, 'the cross of the terms opened by a link: the main page');
  errs.push(...x.errs); await x.b.close();
  // the talk after the registration was broken off
  x = await open({ ...o, store: { ...STORE, met: false, acc: { name: 'Саша', mail: 'sasha@example.com', at: Date.now(), trial: true, pw: true, ids: [], keys: [], dev: [], log: [] } }, at: '' }); p = x.p; await wait(p, SITE, 'not yet met: the main page all the same');
  await sleep(1200); await p.evaluate(() => document.querySelector('.ln-go').click()); await p.waitForSelector('.ent', { timeout: 9000 }).catch(() => {}); await sleep(900); T('its button: the talk goes on', await p.evaluate(() => typeof Meet !== 'undefined' && !!Meet.on), await at(p));
  await p.evaluate(() => Meet.skip()); await wait(p, DAY, 'the talk is left: today'); await p.goBack(); await wait(p, SITE, 'back: the main page');
  errs.push(...x.errs); await x.b.close();
  // nobody is in
  for (const [a, to] of [['', SITE], ['#about', SITE], ['#today', SITE], ['#plan', SITE], ['#login', 'enter #login enter']]) { x = await open({ w, h, touch: !!t, guest: true, store: { theme: 'light' }, at: a }); await wait(x.p, to, `nobody is in, ${a || 'the bare address'}`); errs.push(...x.errs); await x.b.close(); }
  console.log(size, 'errors', errs.length, errs.slice(0, 3).join(' | '), 'ok', ok, 'bad', bad);
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
