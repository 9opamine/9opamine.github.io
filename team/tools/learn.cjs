// learning the words of a topic: node learn.cjs WxH[t] light|dark [set] [look|walk|know]   look: one of each kind with pictures; walk, know: all of it, without movement   pictures v/ln-<w><l|d>-<n>-<kind>.png
const { launch, sleep, inside } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'light', set = process.argv[4] || 'fruit', how = process.argv[5] || 'look', know = how === 'know', look = how === 'look', [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], O = `v/ln-${w}${th[0]}-`;
(async () => {
  const b = await launch(), errs = [], ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, reducedMotion: how === 'look' ? 'no-preference' : 'reduce', hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: +process.env.DPR || 1 }), p = await ctx.newPage();
  let ok = 0, bad = 0; const T = (x, name, more) => { x ? ok++ : bad++; if (!x) console.log('FAIL', name, more === undefined ? '' : JSON.stringify(more)); };
  p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, trial: true, level: 'A1', name: 'Саша', know: {}, history: [], dict: [], met: true }));
  const ev = (f, a) => p.evaluate(f, a), w8 = ms => sleep(look ? ms : ms / 6);
  await p.goto('https://9opamine.github.io/#words/' + set);
  await p.waitForSelector('.wl .wl-r', { timeout: 15000 });
  await sleep(900);
  T(await ev(() => WordsPage.set && location.hash.startsWith('#words/')), 'the address opens a set', await ev(() => location.hash));
  await ev(`LAND['wd-go'](null, 's:${set}')`);
  await p.waitForFunction(() => typeof TR === 'function' && TR(), null, { timeout: 15000 });
  await sleep(1100);
  if (look) await ev(() => { const t = TR(), k = {}; t.list = t.list.filter((q, i) => i < 1 || (!k[q.k] && (k[q.k] = 1) && q.k !== 'card')); });
  const seen = {}, kinds = []; let n = 0;
  const sel = '#app .tn-go,.tn-go';
  for (let i = 0; i < 60; i++) {
    const q = await ev(() => { const t = TR(); return t && t.q ? { k: t.q.k, en: t.q.en, ru: t.q.ru, way: t.q.way, right: t.q.right, again: !!t.q.again, left: t.list.length, pairs: t.q.list ? t.q.list.length : 0, fin: !!t.fin } : null; });
    if (!q) break;
    kinds.push(q.k + (q.again ? '!' : ''));
    if (look && !seen[q.k]) { await sleep(700); await p.screenshot({ path: `${O}${++n}-${q.k}.png` }); }
    if (q.k === 'card' && know && !seen.know) { seen.know = 1; const was = await ev(() => TR().list.length); await p.click('[data-act=tn-know]'); await w8(900); T(await ev(e => S.dict.some(d => d.en === e && d.box === 4), q.en), 'a known word is in the dictionary at once', q.en); T(await ev(e => !TR().list.some(x => x.w && x.w.en === e), q.en), 'and it is not asked any more'); seen[q.k] = 1; continue; }
    // the answer
    if (q.k === 'pick') await ev(() => { const t = TR(), l = [...document.querySelectorAll('.tn .opt')], x = l.find(e => e.textContent.trim().replace(/\u00a0/g, ' ').includes(String(t.q.right).replace(/\u00a0/g, ' '))); x.click(); });
    if (q.k === 'pairs') for (let j = 0; j < q.pairs; j++) { await ev(() => { const l = document.querySelector('.pj[data-l]:not(.ok)'), r = l && document.querySelector(`.pj[data-r="${l.dataset.l}"]`); for (const x of [l, r]) if (x) x.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' })); }); await w8(420); }
    if (q.k === 'type') { await ev(e => { const x = document.querySelector('.tn input,.tn textarea'); x.focus(); x.value = e; x.dispatchEvent(new Event('input', { bubbles: true })); }, q.en); await w8(120); }
    if (q.k === 'gaps') { await ev(() => { const t = TR(), x = t.t, g = t.q._g[t.g].split('/')[0].trim(); x.focus(); x.value = g; x.dispatchEvent(new Event('input', { bubbles: true })); }); await w8(120); }
    if (q.k === 'build') { const n = await ev(() => TR().words.length); for (let j = 0; j < n; j++) { await ev(j => { const x = TR().words[j], b = [...document.querySelectorAll('.tn:not(.out) .tn-bk .tn-ch')].find(y => y.textContent === x); if (b) b.click(); }, j); await w8(160); } }
    await w8(260);
    if (look && !seen[q.k] && q.k !== 'card') await p.screenshot({ path: `${O}${++n}-${q.k}-in.png` });
    await ev(() => { const g = document.querySelector('.tn-go'); if (g && !g.disabled) g.click(); }); await w8(520);
    if (await ev(() => { const t = TR(); return !!(t && t.fin); })) { if (look && !seen[q.k] && q.k !== 'card') { await sleep(800); await p.screenshot({ path: `${O}${++n}-${q.k}-ok.png` }); } await ev(() => { const g = document.querySelector('.tn-go'); if (g && !g.disabled) g.click(); }); }
    seen[q.k] = 1;
    await w8(720);
  }
  await sleep(1500);
  console.log(kinds.join(' '));
  T(await ev(() => S.screen === 'words' && !!WordsPage.set), 'back at the set', await ev(() => [S.screen, location.hash]));
  if (!look) T(await ev(() => S.dict.filter(d => d.set).length) === (know ? 8 : 7), 'seven words are in the dictionary', await ev(() => S.dict.map(d => [d.en, d.box, d.set])));
  T(await ev(() => S.dict.every(d => d.box >= 1 && d.seen)), 'and they are learnt');
  if (!look) T(await ev(() => { const d = S.days[Object.keys(S.days)[0]]; return d && d[4] === 7; }), 'counted in the day', await ev(() => S.days));
  await p.screenshot({ path: `${O}${++n}-end.png` });
  await ctx.close();
  console.log(process.argv[2], th, set, 'ok', ok, 'bad', bad, 'errors', errs.length, errs.slice(0, 6)); await b.close();
})();
