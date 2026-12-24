// everything that can be pressed on the main page: node landt.cjs WxH[t]
const { launch, sleep } = require('./mock.cjs');
const wh = process.argv[2] || '1440x900', t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number);
(async () => {
  const b = await launch(), ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: t, isMobile: t, colorScheme: 'light' }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')); });
  p.on('console', m => { if (/error/.test(m.type()) && !/ReadPixels|GL Driver/.test(m.text())) console.log('CONSOLE', m.text().slice(0, 200)); });
  const ok = (n, v, x = '') => console.log(v ? 'ok  ' : 'FAIL', n, x);
  p.setDefaultTimeout(5000); await p.goto('https://9opamine.github.io/', { timeout: 20000 }); await sleep(2500);
  const tap = s => t ? p.tap(s) : p.click(s), ev = f => p.evaluate(f);
  const themes = () => ev(() => [document.documentElement.dataset.theme, ...[...document.querySelectorAll('iframe')].map(f => { try { return f.contentDocument.documentElement.dataset.theme; } catch { return 'x'; } })].join());
  const t0 = await themes();
  if (await ev(() => !document.querySelector('.ln-acts [data-act=theme]') || !document.querySelector('.ln-acts [data-act=theme]').offsetWidth)) { await tap('.ln-more'); await sleep(600); await tap('#ln-menu [data-act=theme]'); } else await tap('.ln-acts [data-act=theme]');
  await sleep(260); await p.screenshot({ path: `LT-${wh}-theme.png` }); await sleep(1500);
  const t1 = await themes(); ok('theme flips everywhere', t0.startsWith('light') && t1.split(',').slice(0, 2).every(x => x === 'dark'), t0 + ' -> ' + t1);
  if (t || w < 900) {
    if (await ev(() => document.querySelector('#ln-menu').hidden)) await tap('.ln-more'); await sleep(600); await p.screenshot({ path: `LT-${wh}-menu.png` });
    ok('menu opens', await ev(() => !document.querySelector('#ln-menu').hidden));
    await tap('#ln-menu [data-v=vs]');
  } else { await p.hover('.ln-links a:nth-child(2)'); await sleep(150); await p.screenshot({ path: `LT-${wh}-hover.png`, clip: { x: w / 2 - 260, y: 10, width: 520, height: 80 } }); await tap('.ln-links a:nth-child(2)'); }
  await sleep(2600);
  ok('goes to the comparison', await ev(() => Math.abs(document.querySelector('#vs').getBoundingClientRect().top) < 40), await ev(() => Math.round(document.querySelector('#vs').getBoundingClientRect().top)));
  ok('the light is on our column', await ev(() => { const c = document.querySelector('.vs-p>canvas'); return !!c && document.querySelector('.vs-p').classList.contains('gl') && c.width > 40; }));
  if (await ev(() => !!document.querySelector('.vs-s'))) {
    const seen = () => ev(() => [...document.querySelectorAll('.vs-r:not(.vs-h) .vs-o')].filter(x => getComputedStyle(x).visibility !== 'hidden').map(x => x.textContent.replace(/\u00a0/g, ' ')));
    const one = await seen(); await tap('.vs-s button >> nth=1'); await sleep(700); const two = await seen();
    ok('the switch shows another one', one.length === 7 && two.length === 7 && one[0] === 'Живой человек' && two[0] === 'Приложение', one[0] + ' -> ' + two[0]);
    await p.screenshot({ path: `LT-${wh}-vs.png` });
  } else ok('all three stand side by side', await ev(() => [...document.querySelectorAll('.vs-r:not(.vs-h) .vs-o')].filter(x => x.offsetWidth).length === 21));
  await ev(() => { const r = document.querySelector('#wy').getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top - 120, behavior: 'instant' }); }); await sleep(1500);
  const w0 = await ev(() => Land.way); await sleep(5200); const w1 = await ev(() => Land.way);
  ok('the way goes on by itself', w1 !== w0, w0 + ' -> ' + w1);
  await tap('.wy-l li:nth-child(3) button'); await sleep(900);
  ok('a step is chosen by hand and stays', await ev(() => Land.way === 2 && document.querySelector('.wy-a .on').textContent === 'go')); await sleep(5200);
  ok('it stays there', await ev(() => Land.way === 2));
  await ev(() => document.querySelector('.ln-who').scrollIntoView({ behavior: 'instant' })); await sleep(900);
  await tap('.hx-r[data-t=mia] .hx-h'); await sleep(1100); await tap('.hx-r[data-t=mia] .hx-c'); await sleep(500);
  ok('chooses Mia', await ev(() => S.teacher === 'mia' && document.querySelector('.hx-r[data-t=mia] .hx-c').disabled && !document.querySelector('.hx-r[data-t=emma] .hx-c').disabled));
  await p.screenshot({ path: `LT-${wh}-mia.png` });
  await ev(() => document.querySelector('#faq').scrollIntoView({ behavior: 'instant' })); await sleep(900);
  await tap('.ac button >> nth=1'); await sleep(900); await p.screenshot({ path: `LT-${wh}-faq.png` });
  ok('question opens', await ev(() => document.querySelectorAll('#faq [aria-expanded=true]').length === 1));
  await ev(() => document.querySelector('#foot').scrollIntoView({ behavior: 'instant' })); await sleep(1500);
  await tap('.soc button >> nth=1'); await sleep(700);
  ok('social', await ev(() => /Bluesky/.test(document.querySelector('#soc-t').textContent) && document.querySelector('.soc').style.getPropertyValue('--i') === '1'), await ev(() => document.querySelector('#soc-t').textContent));
  await p.screenshot({ path: `LT-${wh}-soc.png` });
  if (t) { await ev(() => document.querySelector('.ln-last .btn').scrollIntoView({ block: 'center', behavior: 'instant' })); await sleep(700); await tap('.ln-last .btn'); } else await tap('.ln-go');
  await sleep(2200);
  ok('goes to the gate', await ev(() => S.screen === 'gate' && location.hash === '#start'), await ev(() => S.screen + location.hash)); await p.screenshot({ path: `LT-${wh}-gate.png` });
  await p.goBack(); await sleep(1800);
  ok('back returns home', await ev(() => S.screen === 'home' && !!document.querySelector('.land') && document.querySelectorAll('iframe').length > 0), await ev(() => S.screen));
  await p.goForward(); await sleep(1500); ok('forward to the gate', await ev(() => S.screen === 'gate'), await ev(() => S.screen));
  console.log('errors', errs.length); await b.close();
})();
