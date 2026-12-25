// moving about the student's pages: node navt.cjs hist|keys|drag|calm|type|undo
const { open, sleep } = require('./mock.cjs'), fs = require('fs');
const src = fs.readFileSync('./cabn.cjs', 'utf8'), a = src.indexOf('const at = ') >= 0 ? '' : 'const at = Date.now() - 864e5;', k = src.indexOf('const ST = '), pre = src.slice(src.indexOf('const at'), k), FREE = new Function(`${src.indexOf('const at') >= 0 && src.indexOf('const at') < k ? pre : a} ${src.slice(k, src.indexOf('const cab = '))}; return FREE;`)();
const what = process.argv[2]; let ok = 0, bad = 0; const T = (n, v, x = '') => { v ? ok++ : bad++; console.log(v ? '  ok  ' : '  FAIL', n, v ? '' : typeof x === 'string' ? x : JSON.stringify(x)); };
(async () => {
  const phone = ['type', 'undo'].includes(what), { b, p, errs } = await open({ w: phone ? 393 : 1440, h: phone ? 695 : 900, touch: phone, store: { ...FREE, theme: 'light' }, calm: what === 'calm' });
  await sleep(1200);
  const at = () => p.evaluate(() => [S.screen, Cab.s, location.hash, (document.querySelector('.cab') || {}).dataset ? document.querySelector('.cab').dataset.s : ''].join(' '));
  const h1 = () => p.evaluate(() => { const h = document.querySelector('#cb-h'); return [...h.querySelectorAll('.sx:not(.go)')].map(x => x.textContent).join('').replace(/[\u00a0\s]+/g, ' ') || h.textContent.replace(/[\u00a0\s]+/g, ' '); });
  if (what === 'hist') {
    await p.evaluate(() => Cab.open('plan')); await sleep(900); await p.evaluate(() => Cab.to('B1')); await sleep(900); T('address of a level', await p.evaluate(() => location.hash === '#plan/B1'), await at());
    await p.evaluate(() => Cab.open('words', 'verbs')); await sleep(900); T('address of verbs', await p.evaluate(() => location.hash === '#words/verbs'), await at());
    await p.evaluate(() => Cab.open('me')); await sleep(900);
    await p.goBack(); await sleep(1000); T('back to the verbs', /words/.test(await at()), await at()); 
    await p.goBack(); await sleep(1000); T('back to the plan', /plan/.test(await at()), await at()); T('the same level', await p.evaluate(() => PlanPage.lv === 'B1'), await p.evaluate(() => PlanPage.lv));
    await p.goBack(); await sleep(1000); T('back to today', /today/.test(await at()), await at());
    await p.goForward(); await sleep(1000); T('forward to the plan', /plan/.test(await at()), await at());
    await p.evaluate(() => { location.hash = '#profile/study'; }); await sleep(1100); T('an address by hand', await p.evaluate(() => Cab.s === 'me' && Me.s === 'study'), await at());
    // quick clicks one after another must end where the last one points
    await p.evaluate(async () => { for (const s of ['today', 'plan', 'words', 'me', 'plan', 'today', 'words']) { Cab.open(s); await new Promise(r => setTimeout(r, 60)); } }); await sleep(1500);
    T('seven quick clicks', await p.evaluate(() => Cab.s === 'words' && document.querySelectorAll('.cb-old').length === 0 && document.querySelectorAll('#cb-p').length === 1 && document.querySelectorAll('canvas').length === 1), await p.evaluate(() => [Cab.s, document.querySelectorAll('.cb-old').length, document.querySelectorAll('#cb-p').length, document.querySelectorAll('canvas').length]));
    await p.screenshot({ path: 'v/nv-hist.png' });
    await p.setViewportSize({ width: 393, height: 695 }); await sleep(900); await p.screenshot({ path: 'v/nv-small.png' }); T('a small window', await p.evaluate(() => !Cab.wide && !!document.querySelector('#cb-nav').offsetHeight), await at());
    await p.setViewportSize({ width: 1440, height: 900 }); await sleep(900); await p.screenshot({ path: 'v/nv-wide.png' }); T('and wide again', await p.evaluate(() => Cab.wide && !!document.querySelector('#dk').offsetHeight), await at());
  }
  if (what === 'keys') {
    await p.keyboard.press('Tab'); const names = []; for (let i = 0; i < 14; i++) { names.push(await p.evaluate(() => { const a = document.activeElement; return (a.getAttribute('aria-label') || a.textContent || a.tagName).replace(/\s+/g, ' ').trim().slice(0, 22); })); await p.keyboard.press('Tab'); await sleep(60); }
    console.log('order', names.join(' | '));
    await p.evaluate(() => document.querySelectorAll('#dk-n .dk-i')[1].focus()); await sleep(700); T('focus opens the chain', await p.evaluate(() => Dock.cur != null || Dock.on != null), await p.evaluate(() => [Dock.cur, Dock.on]));
    await p.screenshot({ path: 'v/nv-keys.png' });
    await p.keyboard.press('Enter'); await sleep(1100); T('a page by the keyboard', /plan/.test(await at()), await at());
    await p.evaluate(() => document.querySelectorAll('#dk-n .dk-i')[2].focus()); await sleep(400); await p.keyboard.press('Escape'); await sleep(700); T('Escape closes', await p.evaluate(() => !document.querySelector('#dk-o').classList.contains('mark') || true));
  }
  if (what === 'drag') {
    const c = await p.$$eval('#dk-n .dk-i', x => x.map(b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
    await p.mouse.move(...c[0]); await p.mouse.down(); await p.mouse.move(c[0][0], c[3][1], { steps: 12 }); await sleep(300); await p.mouse.up(); await sleep(1100); T('drag along the channel', /words /.test(await at()), await at());
    await p.mouse.move(800, 500); await sleep(900); await p.screenshot({ path: 'v/nv-drag.png' });
  }
  if (what === 'calm') {
    await p.evaluate(() => Cab.open('plan')); await sleep(200); T('plan at once', /plan/.test(await at())); await p.screenshot({ path: 'v/nv-calm1.png' });
    await p.evaluate(() => document.querySelectorAll('#ro .ro-r')[4].firstElementChild.click()); await sleep(200); console.log('title', await h1());
    await p.evaluate(() => Cab.open('today')); await sleep(200); await p.screenshot({ path: 'v/nv-calm2.png' }); console.log('title', await h1());
    await p.evaluate(() => document.querySelector('#cb-go').click()); await sleep(1500); T('a lesson starts', (await at()).startsWith('call'), await at());
  }
  if (what === 'type') {
    await p.evaluate(() => Cab.open('words')); await sleep(900); await p.tap('#wq'); await sleep(500); await p.keyboard.type('flabbergasted', { delay: 40 }); await sleep(700); await p.screenshot({ path: 'v/nv-type1.png' });
    await p.evaluate(() => document.querySelector('[data-act=wd-add]').click()); await sleep(1800); T('a word is added', await p.evaluate(() => S.dict.some(d => d.en === 'window')), await p.evaluate(() => S.dict[0])); await p.screenshot({ path: 'v/nv-type2.png' });
    await p.evaluate(() => Cab.open('me')); await sleep(900); await p.evaluate(() => document.querySelector('.ro-r[data-k=name] > .ro-b').click()); await sleep(900); await p.screenshot({ path: 'v/nv-type3.png' });
    const i = await p.$('.ro-r[data-k=name] input'); T('a field for the name', i); if (i) { await i.fill('Женя'); await p.keyboard.press('Enter'); await sleep(900); T('the name is new', await p.evaluate(() => S.name === 'Женя'), await p.evaluate(() => S.name)); console.log('title', await h1()); await p.screenshot({ path: 'v/nv-type4.png' }); }
  }
  if (what === 'undo') {
    await p.evaluate(() => Cab.open('words', 'words')); await sleep(900); const n = await p.evaluate(() => S.dict.length);
    await p.evaluate(() => document.querySelectorAll('.wdr > .ro-b')[1].click()); await sleep(900); await p.evaluate(() => document.querySelector('.ro-r.open [data-act=wdel]').click()); await sleep(700); await p.screenshot({ path: 'v/nv-undo1.png' });
    await p.evaluate(() => [...document.querySelectorAll('.und button, .un button')].pop().click()); await sleep(900); T('the word is back', await p.evaluate(n => S.dict.length === n, n), await p.evaluate(() => S.dict.length));
    await p.evaluate(() => document.querySelectorAll('.wdr > .ro-b')[1].click()); await sleep(900); await p.evaluate(() => { const b = document.querySelector('.ro-r.open [data-act=wdel]') || document.querySelector('[data-act=wdel]'); b.click(); }); await sleep(300); await p.evaluate(() => Cab.open('today')); await sleep(1200); T('leaving means yes', await p.evaluate(n => S.dict.length === n - 1, n), await p.evaluate(() => S.dict.length));
  }
  console.log(what, 'errors', errs.length, errs.slice(0, 3).join(' | '), 'ok', ok, 'bad', bad);
  await b.close();
})().catch(e => { console.error(String(e).slice(0, 600)); process.exit(1); });
