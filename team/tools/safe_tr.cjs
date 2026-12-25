// the section «Вход и защита» with the real server and a made-up Face ID: node safe.cjs 390x844t light [mail,pass,key,totp,dev,all,wipe]
const { open, sleep } = require('./mock.cjs'), up = require('./accsrv.cjs'), jsQR = require('../qr/node_modules/jsqr'), crypto = require('crypto');
const [size = '390x844t', theme = 'light', what = 'pass,ask,mail,key,totp,dev,all,wipe'] = process.argv.slice(2), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size), tag = `v/sf-${w}${theme[0]}-`, do_ = new Set(what.split(','));
let ok = 0, bad = 0; const T = (n, v, x = '') => { v ? ok++ : bad++; if (!v) console.log('  FAIL', n, typeof x === 'string' ? x : JSON.stringify(x)); };
const totp = (key, at = Date.now()) => { let v = 0n; for (const c of key) v = v << 5n | BigInt('ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c)); const k = Buffer.from(v.toString(16).padStart(40, '0'), 'hex'), m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(Math.floor(at / 30000))); const x = crypto.createHmac('sha1', k).update(m).digest(), o = x[19] & 15; return String((x.readUInt32BE(o) & 0x7fffffff) % 1000000).padStart(6, '0'); };
(async () => {
  const srv = await up({ PREVIEW: '1', SURE: process.env.SURE || '600000' });
  const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: t ? 2 : 1, store: { theme, trial: true, level: 'A2', teacher: process.env.WHO || 'emma', name: 'Саша', met: true, dict: [{ en: 'went', ru: 'пошёл', ex: '', at: Date.now() }] }, once: true, guest: true, api: srv.api });
  p.setDefaultTimeout(9000); global.PG = p;
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('WebAuthn.enable'); await cdp.send('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } });
  let n = 0; const shot = async x => { if (!process.env.FAST) await p.screenshot({ path: `${tag}${String(++n).padStart(2, '0')}-${x}.png` }); };
  const key = s => p.keyboard.type(s, { delay: 25 }), go = async x => { await p.waitForSelector(x, { timeout: 9000 }); }, h1 = () => p.$eval('#ent-h', x => x.textContent.replace(/[\u00a0\s]+/g, ' ').trim()), press = async () => { await p.click('#ent-go'); };
  const field = async () => { await sleep(700); const f = await p.$('.en-fi:not(.go) :is(#ent-x,.otp-x)'); await f.evaluate(x => x.focus()); }, back = async () => { await p.waitForFunction(() => S.screen === 'me' && document.querySelector('#me-safe .ro-z'), null, { timeout: 9000 }); await sleep(600); };
  const open1 = async v => { await p.evaluate(v => document.querySelector(`#me-safe [data-act=sf][data-v="${v}"]`).click(), v); }, letter = async () => { await go('.ent-n'); await sleep(500); return p.$eval('.ent-n', x => x.dataset.v); };
  // ---- in, by the shortest way ----
  await sleep(300); await p.evaluate(() => { window.__tr = []; const t0 = performance.now(), wrap = (o, k, n) => { const f = o[k]; o[k] = function (...a) { __tr.push(Math.round(performance.now() - t0) + ' ' + n + ' ' + String(a[0]).slice(0, 14) + ' < ' + new Error().stack.split('\n').slice(2, 5).map(x => x.trim().replace(/https:..9opamine.github.io./, '').slice(3, 60)).join(' < ')); return f.apply(this, a); }; }; wrap(Cab, 'open', 'Cab.open'); addEventListener('popstate', () => __tr.push(Math.round(performance.now() - t0) + ' pop ' + JSON.stringify(history.state)), true); ACT.enter(null, 'new'); }); await go('#ent-p'); await sleep(500);
  await p.fill('#ent-x', 'sasha@example.com'); await p.fill('#ent-p', 'первый пароль 1'); await press(); await go('.otp'); await field(); await key(await letter()); await go('.cab'); await sleep(900);
  await p.evaluate(() => Cab.open('me')); await sleep(900); await shot('list');
  await p.evaluate(() => Cab.to('acc')); await go('#me-safe .ro-z'); await sleep(900); await shot('safe');
  const unfold = async k => { await p.evaluate(k => { const b = document.querySelector(`#me-safe .ro-r[data-k=${k}] > .ro-b`); if (b.getAttribute('aria-expanded') !== 'true') b.click(); }, k); await sleep(1100); };
  const more = () => unfold('more');
  if (!t || +h > 700) { await p.evaluate(() => window.scrollTo(0, 9e4)); await sleep(500); await shot('safe-end'); await p.evaluate(() => window.scrollTo(0, 0)); }
  T('the address remembers the section', await p.evaluate(() => location.hash === '#profile/acc'), await p.evaluate(() => location.hash));
  if (do_.has('pass')) {
    await open1('pass'); await go('.ent #ent-x'); await field(); await sleep(500); await shot('pass');
    await key('qwerty'); await press(); await sleep(900); T('a poor password', /Коротко/.test((await p.$eval('#ent-s', x => x.textContent)).replace(/\u00a0/g, ' ')), await p.$eval('#ent-s', x => x.textContent)); await shot('pass-bad');
    await p.$eval('#ent-x', x => { x.value = ''; }); await key('тихий синий вечер 7'); await press(); await back(); T('a password is set', await p.evaluate(() => Acc.me.pw)); await shot('after-pass');
    T('back at the same address', await p.evaluate(() => location.hash === '#profile/acc'));
  }
  if (do_.has('ask')) {
    await open1('ask'); await go('#ent-go'); await sleep(1000); await shot('ask'); await press(); await back(); T('a letter on every visit', await p.evaluate(() => Acc.me.ask === 'always'), await p.evaluate(() => Acc.me)); await shot('after-ask');
    await open1('ask'); await go('#ent-go'); await sleep(900); await press(); await back(); T('and back', await p.evaluate(() => Acc.me.ask === 'new'));
  }
  if (do_.has('key') || do_.has('totp')) { await more(); await p.evaluate(() => document.querySelector('#me-safe .ro-r[data-k=more]').scrollIntoView({ block: 'center' })); await sleep(300); await shot('more'); }
  if (do_.has('mail')) {
    await open1('mail'); await go('.ent #ent-x'); await field(); await key('new@example.com'); await press(); await go('.otp'); await field(); const c = await letter(); await shot('mail-code'); await key(c); await back();
    T('a new address', await p.evaluate(() => Acc.me.mail === 'new@example.com'));
  }
  if (do_.has('key')) {
    await open1('key'); await go('#ent-go'); await sleep(1100); await shot('key'); await press(); await sleep(500); await shot('key-done'); await back(); T('a passkey', await p.evaluate(() => Acc.me.keys.length === 1), await p.evaluate(() => Acc.me.keys)); await shot('after-key');
    await open1('key'); await go('#ent-go'); await sleep(900); await press(); await sleep(1200); T('one key for a device', /уже включено/.test((await p.$eval('#ent-s', x => x.textContent)).replace(/\u00a0/g, ' ')), await p.$eval('#ent-s', x => x.textContent)); await p.evaluate(() => ACT['ent-x']()); await back();
  }
  if (do_.has('totp')) {
    await open1('totp'); await go('#ent-go'); await sleep(1200); await shot('totp-1');
    const url = t ? await p.$eval('#ent-go', x => x.getAttribute('href')) : null, sec = u => /secret=([A-Z2-7]+)/.exec(u)[1];
    let k;
    if (t) { k = sec(url); await p.evaluate(() => { const a = document.querySelector('#ent-go'); a.addEventListener('click', e => e.preventDefault()); }); await press(); }
    else {
      const box = await (await p.$('.sf-q')).boundingBox(), img = await p.screenshot({ clip: box }), { PNG } = (() => { try { return require('../qr/node_modules/pngjs'); } catch { return {}; } })();
      if (PNG) { const im = PNG.sync.read(img), r = jsQR(new Uint8ClampedArray(im.data), im.width, im.height); T('a camera reads the code', r && /^otpauth:\/\/totp\/Studella/.test(r.data), r && r.data); k = r && sec(r.data); }
      await p.evaluate(() => document.querySelector('[data-act=ent-go][data-v=word]').click()); await sleep(1100); await shot('totp-word');
      if (!k) k = await p.$eval('.sf-k', x => x.dataset.v);
      await press();
    }
    await go('.otp'); await field(); await sleep(400); await shot('totp-2'); await key(totp(k)); await go('.sf-s'); await sleep(1300); await shot('spare');
    T('eight spare codes', await p.$$eval('.sf-s li', x => x.length === 8 && x.every(y => /^[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(y.textContent))));
    await press(); await sleep(900); await shot('spare-2'); await press(); await back(); T('two steps', await p.evaluate(() => Acc.me.totp && Acc.me.spare === 8)); await shot('after-totp');
    await open1('totp'); await go('#ent-go'); await sleep(900); await shot('totp-on'); await p.evaluate(() => document.querySelector('[data-act=ent-go][data-v=off]').click()); await sleep(1100); await shot('totp-off'); await press(); await back(); T('off again', await p.evaluate(() => !Acc.me.totp));
  }
  if (do_.has('dev')) {
    const other = async ua => { const { page } = await import('../server/test/run.mjs'), o = page(srv.mf, { ua }); const mail = await p.evaluate(() => Acc.me.mail); await sleep(300); let r = await o.join(mail); return { o, r }; };
    const a = await other('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140 Safari/537'); T('another device is in', a.r.ok, a.r);
    await p.evaluate(() => Acc.sync()); await sleep(900); await unfold('dev'); await sleep(300); await shot('devices');
    T('two devices are seen', await p.$$eval('[data-act=sf-dev]', x => x.length === 1));
    await p.click('[data-act=sf-dev]'); await sleep(500); await shot('dev-undo'); await sleep(4600); T('it is out', await p.evaluate(() => Acc.me.dev.length === 1), await p.evaluate(() => Acc.me.dev)); const r = await a.o.renew(); T('and cannot come back', r.err === 'out', r);
    await more(); await p.evaluate(() => document.querySelector('.sf-l').scrollIntoView({ block: 'center' })); await sleep(400); await shot('log');
  }
  if (do_.has('all')) {
    const [d] = await Promise.all([p.waitForEvent('download', { timeout: 9000 }), open1('all')]); const f = JSON.parse(require('fs').readFileSync(await d.path(), 'utf8')); T('everything in one file', f.data.some(x => x.id === 'went') && f.account.mail && !JSON.stringify(f).includes('"h":'), Object.keys(f)); console.log('file', d.suggestedFilename()); await sleep(400);
  }
  if (do_.has('leave')) { await p.evaluate(() => { window.scrollTo(0, 0); }); await sleep(500); await p.evaluate(() => { const b = document.querySelector('[data-act=leave]'); b.scrollIntoView({ block: 'center' }); b.click(); }); await sleep(500); await shot('leave'); await p.evaluate(() => document.querySelector('[data-act=leave]').click()); await p.waitForFunction(() => typeof Acc !== 'undefined' && !Acc.me && document.querySelector('.land'), null, { timeout: 9000 }); T('out, nothing stays', await p.evaluate(() => !localStorage['live.dict'] && !localStorage['live.sess'])); await sleep(800); await shot('out'); }
  if (do_.has('wipe')) {
    await open1('wipe'); await go('#ent-go'); await sleep(1100); await shot('wipe'); await press(); await sleep(600); await shot('wiped'); await p.waitForFunction(() => typeof Acc !== 'undefined' && !Acc.me && document.querySelector('.land'), null, { timeout: 9000 }); await sleep(700);
    T('nothing is left here', await p.evaluate(() => !localStorage['live.dict'] && !localStorage['live.sess'] && S.level === '?'));
  }
  console.log(srv.log.map(x => x[0] + ':' + x[1]).join(' '));
  console.log('page errors', errs.length, errs.slice(0, 3).join(' | '), '| ok', ok, 'bad', bad);
  await b.close(); await srv.mf.dispose();
})().catch(async e => { console.error(String(e).slice(0,200)); if (global.PG) console.log((await global.PG.evaluate(() => window.__tr)).slice(-16).join('\n')); process.exit(1); });
