// an impatient hand: next, back and theme pressed at random while everything is still flying: node hurry.cjs WxH[t] light|dark [calm] [nogl]
const { open, sleep } = require('./mock.cjs');
(async () => {
  const [size, th, ...how] = process.argv.slice(2), m = /^(\d+)x(\d+)(t?)$/.exec(size), w = +m[1], h = +m[2], touch = !!m[3];
  const { b, p, errs } = await open({ w, h, touch, dark: th === 'dark', calm: how.includes('calm'), once: true, guest: true, store: { theme: th }, api: r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }) });
  if (how.includes('nogl')) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
  await p.goto('https://9opamine.github.io/#today'); await sleep(400);
  await p.evaluate(async () => { S.name = 'Назар'; await loadEnter(); Acc.took = async () => {}; Enter.open(() => Enter.meet()); });
  await p.waitForFunction(() => document.querySelector('.ent') && document.querySelector('.ent').dataset.f, null, { timeout: 12000 });
  let seed = Number(process.env.SEED || 7); const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const log = [], put = [];
  const sane = async when => { const r = await p.evaluate(() => { const E = document.querySelector('.ent:not(.en-old)'), bad = []; if (!E) return ['no scene ' + document.querySelector('#app').className]; if (document.querySelectorAll('.en-old').length) bad.push('ghosts ' + document.querySelectorAll('.en-old').length); if (E.querySelectorAll('.en-k').length !== 1) bad.push('panels ' + E.querySelectorAll('.en-k').length); const k = E.querySelector('#ent-k'); if (E.dataset.full && getComputedStyle(k).visibility !== 'visible') bad.push('panel hidden'); if (E.querySelectorAll('.en-fi').length !== 1) bad.push('fields ' + E.querySelectorAll('.en-fi').length); if (E.querySelectorAll('.sx.go').length) bad.push('old words ' + E.querySelectorAll('.sx.go').length); if (E.querySelectorAll('.hi').length > (E.dataset.f === 'hi' ? 1 : 0)) bad.push('meadow'); for (const x of E.querySelectorAll('#ent-q,#ent-b,#ent-go,#ent-f,#ent-c,#ent-w,.en-x,.en-t .thb')) { const s = getComputedStyle(x); if (s.opacity < 1 && s.visibility === 'visible' && !x.disabled) bad.push((x.id || x.className) + ' opacity ' + s.opacity); if (s.transform !== 'none' && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(s.transform)) bad.push((x.id || x.className) + ' ' + s.transform); } return bad.length ? [E.dataset.f, ...bad] : []; }); if (r.length) log.push(when + ': ' + r.join(' | ')); };
  for (let i = 0; i < 46; i++) {
    const x = rnd();
    const what = await p.evaluate(([x, late]) => { const E = document.querySelector('.ent:not(.en-old)'); if (!E) return 'gone'; const f = E.dataset.f; if (f === 'sum') return 'sum'; const w = E.querySelector('#ent-w'), go = E.querySelector('#ent-go'); if ((x < .3 || (f === 'who' && !late)) && w && !w.hidden) { w.click(); return f + ' back'; } if (x < .36) { const t = E.querySelector('.thb'); if (t) t.click(); return f + ' theme'; } if (x < .62) { const l = [...E.querySelectorAll('.en-fi:not(.go) button')]; if (l.length) { l[Math.floor(x * 1000) % l.length].click(); return f + ' pick'; } } if (go) { go.click(); return f + ' next'; } return f + ' -'; }, [x, i > 40]);
    put.push(what);
    if (what === 'sum' || what === 'gone') break;
    await sleep(40 + rnd() * 380);
    if (i % 12 === 11) { await sleep(2300); await sane('after ' + i); }
  }
  await sleep(2600);
  await sane('end');
  await p.screenshot({ path: `v/hurry-${w}${th[0]}${how.join('')}.png` });
  console.log(size, th, how.join(' '), 'errors', errs.length, errs.slice(0, 3), log.length ? log : 'sane', '\n  ', put.join(', '));
  await b.close();
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
