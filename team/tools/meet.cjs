// the interview: node meet.cjs 390x695t light [trial|new] ; pictures v/mt-…
const { open, sleep } = require('./mock.cjs'), up = require('./accsrv.cjs');
const [size = '390x695t', theme = 'light', kind = 'trial'] = process.argv.slice(2), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size), FAST = process.env.FAST;
let ok = 0, bad = 0, n = 0; const T = (m, v, x = '') => { v ? ok++ : bad++; if (!v) console.log('  FAIL', m, typeof x === 'string' ? x : JSON.stringify(x)); };
(async () => {
  const srv = await up({ PREVIEW: '1' });
  const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: t ? 2 : 1, once: true, guest: true, api: srv.api, store: kind === 'trial' ? { theme, trial: true, level: process.env.LV || 'A2', teacher: 'emma', name: 'Саша', goal: process.env.GOAL || '' } : { theme } });
  p.setDefaultTimeout(9000);
  const shot = async m => { if (!FAST) await p.screenshot({ path: `v/mt-${w}x${h}${theme[0]}-${String(++n).padStart(2, '0')}-${m}.png` }); };
  const tap = s => t ? p.tap(s) : p.click(s), head = () => p.$eval('#ent-h', x => [...x.querySelectorAll('.sx:not(.go)')].map(e => e.textContent).join(' ').replace(/[\u00a0\s]+/g, ' ').trim());
  // nothing stands on anything else, nothing is cut
  const fits = async m => { const r = await p.evaluate(() => { const E = document.querySelector('.ent').getBoundingClientRect(), box = q => { const e = document.querySelector(q); if (!e || !e.textContent.trim() && !e.querySelector('canvas,button,svg')) return null; const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.height > 2 && b.width > 2 && c.display !== 'none' && c.opacity !== '0' && c.clipPath === 'none' ? [q, Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)] : null; }; const l = ['.en-t', '#ent-o .en-u:not(.go) > :not(canvas)', '#ent-h', '#ent-s', '.en-fi:not(.go)', '#ent-b'].map(box).filter(Boolean), bad = []; l.forEach((a, i) => { if (a[4] > E.bottom + 1 || a[2] < E.top || a[1] < E.left - 1 || a[3] > E.right + 1) bad.push(['out', ...a, E.width, E.height]); l.slice(i + 1).forEach(c => { const ox = Math.min(a[3], c[3]) - Math.max(a[1], c[1]), oy = Math.min(a[4], c[4]) - Math.max(a[2], c[2]); if (ox > 1 && oy > 2) bad.push(['over', a[0], c[0], ox, oy]); }); }); for (const e of document.querySelectorAll('.en-fi:not(.go) button span,.en-fi:not(.go) button b,.en-fi:not(.go) button small,.en-fi:not(.go) li b,.en-go span')) if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') bad.push(['cut', e.textContent, e.scrollWidth, e.clientWidth]); return bad; }); T('fits: ' + m, !r.length, r); };
  await p.evaluate(() => ACT.enter(null, 'new')); await p.waitForSelector('#ent-p'); await sleep(400);
  await p.fill('#ent-x', 'sasha@example.com'); await p.fill('#ent-p', 'первый пароль 1'); await p.keyboard.press('Enter'); await p.waitForSelector('.ent-n'); await sleep(900);
  const c = await p.$eval('.ent-n', x => x.dataset.v); await p.evaluate(() => { const x = document.querySelector('.otp-x'); x.focus(); }); await p.keyboard.type(c, { delay: 20 });
  if (kind === 'new') { await p.waitForFunction(() => document.querySelector('.ent').dataset.f === 'name', null, { timeout: 12000 }); await sleep(1300); await shot('name'); await fits('name'); await tap('#ent-x'); await p.keyboard.type('Саша', { delay: 40 }); await p.keyboard.press('Enter'); }
  await p.waitForFunction(() => document.querySelector('.ent').dataset.f === 'hi', null, { timeout: 12000 }); await sleep(3000); await shot('hello'); await fits('hello');
  await tap('#ent-go');
  const steps = await p.evaluate(() => Meet.list.filter(k => k !== 'name')); console.log(steps.join(' '));
  const PICK = { goal: 'w', aim: 'talk', who: process.env.WHO || 'mia' };
  for (const k of steps) {
    await p.waitForFunction(k => document.querySelector('.ent').dataset.f === ({ age: 'age', likes: 'likes', who: 'who' }[k] || 'list') && !document.querySelector('.en-old'), k); await sleep(1100); await fits(k); await shot(k);
    if (k === 'age') {
      T('nothing chosen: the button lets it be', await p.$eval('#ent-go', x => /указывать/.test(x.textContent) && x.classList.contains('soft')), await p.$eval('#ent-go', x => x.textContent));
      const r = await (await p.$('.qa-n canvas')).boundingBox(), y = r.y + r.height / 2, x = r.x + r.width / 2;
      await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i < 9; i++) { await p.mouse.move(x - i * 6, y); await sleep(16); } await sleep(120); await p.mouse.up(); await sleep(900);
      const a = await p.$eval('.qa-age', x => +x.textContent); T('the tape gives a number', a > 25 && a < 34, a); await shot('age-set');
      if (!t) { await p.keyboard.type('31'); await sleep(900); T('the number can be typed', await p.$eval('.qa-age', x => x.textContent) === '31', await p.$eval('.qa-age', x => x.textContent)); }
      await tap('#ent-go');
    } else if (k === 'likes') { for (const v of ['film', 'tech', 'trip']) { await tap(`[data-act=qa-like][data-v=${v}]`); await sleep(200); } await sleep(600); await shot('likes-set'); await tap('#ent-go'); }
    else {
      if (k === 'aim') { await tap('#ent-w'); await sleep(900); const h = await head(); T('one step back', /Для чего|Сколько/.test(h), h); T('the answer is still there', await p.evaluate(() => document.querySelector('.en-fi:not(.go) [aria-pressed=true]') !== null || document.querySelector('.qa-age.set') !== null)); await tap('#ent-go'); await sleep(1500); }
      await tap(`[data-act=qa-pick][data-v="${PICK[k]}"]`); await sleep(k === 'who' ? 560 : 380); await sleep(500); await shot(k + '-set'); await fits(k + ' chosen'); await tap('#ent-go');
    }
  }
  await p.waitForFunction(() => document.querySelector('.ent') && document.querySelector('.ent').dataset.f === 'sum');
  const t0 = Date.now(); await sleep(700); await fits('sum'); for (const ms of [900, 1700, 2600, 3300, 4100, 4900, 5700, 6500]) { const d = ms - (Date.now() - t0); if (d > 0) await sleep(d); await shot('sum' + ms); }
  await p.waitForFunction(() => document.querySelector('.ent[data-full=end] #ent-go'), null, { timeout: 12000 }); await sleep(900); await fits('ready'); await shot('ready'); await tap('#ent-go');
  await p.waitForFunction(() => S.screen === 'today' && document.querySelector('.cab')); console.log('home after, ms', Date.now() - t0); await sleep(300); await shot('home-in'); await sleep(1700); await shot('home');
  T('the answers are kept', await p.evaluate(() => S.met && S.goal === 'w' && S.aim === 'talk' && S.likes.join() === 'film,tech,trip' && S.age >= 18), await p.evaluate(() => [S.met, S.goal, S.aim, S.likes, S.age, S.teacher]));
  await sleep(1600);
  T('and are on the server', await p.evaluate(async () => { const r = await Acc.call('sync', { since: 0, put: [] }), m = Object.fromEntries((r.items || r.got || []).filter(x => x[0] === 'pref').map(x => [x[1], x[2]])); return m.met === true && m.aim === 'talk' && m.age >= 18 && m.likes.length === 3 ? 1 : JSON.stringify(r).slice(0, 300); }) === 1, 'see sync');
  console.log(size, theme, kind, 'page errors', errs.length, errs.slice(0, 3), '| ok', ok, 'bad', bad);
  await b.close(); await srv.mf.dispose();
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
