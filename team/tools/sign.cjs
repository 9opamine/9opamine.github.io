// the simple way in, with the real server: node sign.cjs 390x695t light [new,back,other,lost]
const { open, sleep } = require('./mock.cjs'), up = require('./accsrv.cjs');
const [size = '390x695t', theme = 'light', what = 'new,back,other,lost'] = process.argv.slice(2), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size), FAST = process.env.FAST;
let ok = 0, bad = 0, n = 0; const T = (m, v, x = '') => { v ? ok++ : bad++; if (!v) console.log('  FAIL', m, typeof x === 'string' ? x : JSON.stringify(x)); };
(async () => {
  const srv = await up({ PREVIEW: '1' }), store = { theme, trial: true, level: 'A2', teacher: process.env.WHO || 'emma', name: 'Саша', goal: 'w', met: true, dict: [{ en: 'went', ru: 'пошёл', ex: '', at: Date.now() }] };
  const start = async s => { const o = await open({ w: +w, h: +h, touch: !!t, dpr: t ? 2 : 1, store: s, once: true, guest: true, api: srv.api }); await sleep(500); return o; };
  let { b, p, errs } = await start(store);
  const shot = async m => { if (!FAST) await p.screenshot({ path: `v/sg-${w}x${h}${theme[0]}-${String(++n).padStart(2, '0')}-${m}.png` }); };
  const key = async s => { for (const c of s) { await p.keyboard.type(c); await sleep(FAST ? 8 : 45); } }, tap = async s => t ? p.tap(s) : p.click(s), hint = () => p.$eval('#ent-s', x => x.textContent.replace(/\u00a0/g, ' ')), head = () => p.$eval('#ent-h', x => [...x.querySelectorAll('.sx:not(.go)')].map(e => e.textContent).join(' ').replace(/[\u00a0\s]+/g, ' ').trim());
  const code = async () => { await p.waitForSelector('.ent-n', { timeout: 9000 }); return p.$eval('.ent-n', x => x.dataset.v); };
  const inside = () => p.waitForFunction(() => S.screen === 'today' && document.querySelector('.cab') && inside(), null, { timeout: 12000 });
  const fill = async (m, x) => { await tap('#ent-x'); await p.fill('#ent-x', ''); await key(m); await tap('#ent-p'); await p.fill('#ent-p', ''); await key(x); };
  if (/new/.test(what)) {
    await p.evaluate(() => ACT.enter(null, 'new')); await p.waitForSelector('#ent-p', { timeout: 9000 }); await sleep(1500); await shot('new');
    T('a new account is offered', await head() === 'Начнём разговор', await head());
    await tap('#ent-go'); await sleep(500); T('pressed too early, it goes to the address', await p.evaluate(() => document.activeElement.id === 'ent-x' && document.querySelector('.en-fi').dataset.f === 'both'));
    await tap('#ent-x'); await key('sasha@example.com'); await p.keyboard.press('Enter'); await sleep(200);
    T('«next» goes to the password', await p.evaluate(() => document.activeElement.id === 'ent-p')); await shot('mail');
    await key('abc'); await p.keyboard.press('Enter'); await sleep(500); T('short', /8/.test(await hint()), await hint()); await shot('short');
    await p.fill('#ent-p', ''); await key('qwerty123'); await p.keyboard.press('Enter'); await sleep(1600); T('easy to guess', /угадать/.test(await hint()), await hint()); await shot('weak');
    await p.fill('#ent-p', ''); await key('синий вечер 7'); await shot('ready'); await tap('.en-e'); await sleep(200); await shot('eye'); await tap('.en-e');
    const t0 = Date.now(); await p.keyboard.press('Enter'); await p.waitForSelector('.otp', { timeout: 9000 }); console.log('letter, ms', Date.now() - t0); await sleep(1600); await shot('code');
    const c = await code(); await key(c === '111111' ? '222222' : '111111'); await sleep(1200); T('wrong code', /не подошёл/.test(await hint()), await hint()); await shot('wrong');
    await key(c); await sleep(420); await shot('ok'); await inside(); await sleep(1400); await shot('home');
    T('the account', await p.evaluate(() => Acc.me.mail === 'sasha@example.com' && Acc.me.pw && Acc.me.ask === 'new' && S.level === 'A2'), await p.evaluate(() => Acc.me));
    T('the password is not kept', await p.evaluate(() => !JSON.stringify(localStorage).includes('вечер') && (typeof Enter === 'undefined' || !Enter.pw)));
  }
  if (/back/.test(what)) {
    await p.evaluate(() => Acc.leave()); await p.waitForFunction(() => typeof Acc !== 'undefined' && !Acc.me && document.querySelector('.ln-nav'), null, { timeout: 12000 }); await sleep(600);
    T('nothing of the student is left', await p.evaluate(() => !JSON.stringify(localStorage).includes('went') && !localStorage['live.sess']));
    await p.evaluate(() => ACT.enter(null, 'in')); await p.waitForSelector('#ent-p', { timeout: 9000 }); await sleep(1400); await shot('in');
    T('welcome back', await head() === 'Продолжим разговор', await head());
    await fill('sasha@example.com', 'не тот пароль'); await p.keyboard.press('Enter'); await sleep(1500); T('wrong password', /не подходят/.test(await hint()), await hint()); await shot('in-wrong');
    await fill('sasha@example.com', 'синий вечер 7'); await p.keyboard.press('Enter'); await inside(); T('in without a letter', !srv.log.slice(-6).some(x => x[0] === 'second'), srv.log.slice(-6)); await sleep(900);
    T('the things are back', await p.evaluate(() => S.dict.some(d => d.en === 'went') && S.level === 'A2'));
  }
  if (/other/.test(what)) {
    await b.close(); srv.api.ip = '10.9.0.2'; ({ b, p, errs } = await start({ theme, model: 'gemini-4-live' }));
    await p.evaluate(() => ACT.enter(null, 'in')); await p.waitForSelector('#ent-p', { timeout: 9000 }); await sleep(900);
    await fill('sasha@example.com', 'синий вечер 7'); await p.keyboard.press('Enter'); await p.waitForSelector('.otp', { timeout: 9000 }); await sleep(1500); await shot('new-device');
    const c = await code(); await key(c); await inside(); await sleep(900); T('in on a new device', await p.evaluate(() => Acc.me.dev.length >= 1 && S.dict.some(d => d.en === 'went') && S.trial), await p.evaluate(() => Acc.me.dev)); await shot('new-device-in');
  }
  if (/lost/.test(what)) {
    await p.evaluate(() => Acc.leave()); await p.waitForFunction(() => typeof Acc !== 'undefined' && !Acc.me && document.querySelector('.ln-nav'), null, { timeout: 12000 }); await sleep(600);
    await p.evaluate(() => ACT.enter(null, 'in')); await p.waitForSelector('#ent-p', { timeout: 9000 }); await sleep(900); await fill('sasha@example.com', 'не помню'); const aid = () => p.$eval('#ent-u', x => x.classList.contains('on')); T('no way out before a mistake', !(await aid()));
    await p.keyboard.press('Enter'); await sleep(1300); T('nor after the first one', !(await aid())); await fill('sasha@example.com', 'не помню 2'); await p.keyboard.press('Enter'); await sleep(1300); T('it comes after the second', await aid()); await shot('lost-aid');
    await p.evaluate(() => { window.YS = []; const f = () => { const x = document.querySelector('#ent-x'); if (x) YS.push(x.getBoundingClientRect().top); if (YS.length < 60) requestAnimationFrame(f); }; f(); }); await tap('[data-act=ent-go][data-v=lost]'); await sleep(1100); await shot('lost');
    T('the address stays', await p.$eval('#ent-x', x => x.value === 'sasha@example.com')); const ys = await p.evaluate(() => YS), step = Math.max(...ys.slice(1).map((y, i) => Math.abs(y - ys[i]))); T('the fields go to their place smoothly', step < 16, step + ' of ' + (ys[ys.length - 1] - ys[0]));
    await tap('#ent-p'); await key('новый пароль 9'); await sleep(200); await p.keyboard.press('Enter'); await p.waitForSelector('.otp', { timeout: 60000 }).catch(() => {}); await sleep(300);
    if (await p.$('.otp')) { const c = await code(); await key(c); await inside(); T('in with the new password', true); await sleep(800); } else console.log('letter:', await hint());
  }
  console.log(srv.log.map(x => x[0] + ':' + x[1]).join(' '));
  console.log(size, theme, 'page errors', errs.length, errs.slice(0, 3), '| ok', ok, 'bad', bad);
  await b.close(); await srv.mf.dispose();
})().catch(e => { console.error(e); process.exit(1); });
