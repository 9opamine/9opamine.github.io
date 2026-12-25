// pinned windows at work: node wins.cjs WxH light|dark
const { open, sleep } = require('./mock.cjs');
const [w, h] = (process.argv[2] || '1919x920').split('x').map(Number), dark = process.argv[3] === 'dark', T = `${w}-${dark ? 'd' : 'l'}`;
const toDemo = p => p.evaluate(() => {
  __tool('start_test', { level: 'A2' });
  for (let i = 0; i < 12; i++) { const it = S.L.on; if (!it || it.k !== 'q' || answered(it)) break; const ok = ['A0', 'A1'].includes(it.lv), x = it.talk ? 'I like my city.' : ok ? it.answer : it.options.find(o => o !== it.answer) || 'I not know'; S.L.saidAt = Date.now() + 5; S.L.utt = { over: true, done: false, text: x, full: x, at: 0, endAt: Date.now() + 9 }; __tool('check', { correct: ok, said: x, level: 'A1' }); if (S.L.turn) { S.L.turn.over = true; settle(S.L, S.L.turn); } }
  __tool('set_level', { strengths: 'Ты уверенно строишь простые фразы и понимаешь вопросы на слух.', focus: ['Past Simple'] });
  run(); fin(); S.L.lastCheck = null;
});
(async () => {
  const { b, p, errs } = await open({ w, h, store: { theme: dark ? 'dark' : 'light' } });
  p.setDefaultTimeout(5000);
  let bad = 0, n = 0; const ok = (x, v, y = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', x, typeof y === 'string' ? y : JSON.stringify(y)); }, ev = (f, a) => p.evaluate(f, a), shot = async x => { await p.screenshot({ path: `v/wn-${T}-${String(++n).padStart(2, '0')}-${x}.png` }); };
  await ev(() => { startLesson(); }); await p.waitForFunction(() => S.L && Live.ready, null, { timeout: 15000 });
  await ev(() => { window.run = () => { for (const x of S.L.fx.splice(0)) x.run(); }; window.fin = () => { S.L.fx = []; S.L.log = []; S.L.utt = null; }; });
  await toDemo(p);
  await ev(() => { __tool('show_card', { card: 'rule' }); run(); __tool('show_table', { title: 'Present Simple: to be', columns: ['Кто', 'Утверждение', 'Вопрос'], rows: [['I', 'am', 'Am I…?'], ['you, we, they', 'are', 'Are you…?'], ['he, she, it', 'is', 'Is she…?']] }); run(); __tool('show_words', { words: [{ en: 'nurse', ru: 'медсестра' }, { en: 'to look after', ru: 'присматривать, заботиться' }, { en: 'shift', ru: 'смена' }] }); run(); __tool('show_task', { number: 1 }); run(); });
  await sleep(600);
  const pin = k => ev(k => { const it = S.L.view.find(x => x.k === k) || S.L.boards.find(x => x.k === k); if (!S.L.view.includes(it)) S.L.view.push(it); pinBoard(it.uid); }, k);
  // nothing lies on anything, nothing is cut, the lesson is whole
  const clean = async x => { await sleep(900); const r = await ev(() => { const q = s => [...document.querySelectorAll(s)], R = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width }; }, W = q('.win').map(R), C = R(document.querySelector('.c-talk')), hit = (a, b) => a.x < b.r - 1 && b.x < a.r - 1 && a.y < b.b - 1 && b.y < a.b - 1; let o = []; W.forEach((a, i) => { W.slice(i + 1).forEach(b => { if (hit(a, b)) o.push('windows'); }); if (hit(a, C)) o.push('lesson'); if (a.x < 0 || a.y < 0 || a.r > innerWidth || a.b > innerHeight) o.push('screen'); }); q('.win-c').forEach(c => { if (c.scrollHeight > c.clientHeight + 1) o.push('cut ' + (c.scrollHeight - c.clientHeight)); if (c.scrollWidth > c.clientWidth + 1) o.push('wide'); }); return { o, w: W.map(a => Math.round(a.w)), fs: q('.win').map(e => parseFloat(e.style.fontSize)), col: Math.round(C.w), x: Math.round(C.x) }; }); ok(x, !r.o.length, r); return r; };
  await pin('rule'); const a0 = await clean('one window');
  await pin('table'); await clean('two windows');
  await pin('words'); await clean('three windows'); await shot('three');
  const box = async i => p.locator('.win').nth(i).boundingBox(), drag = async (x, y, dx, dy, s = 12) => { await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + dx, y + dy, { steps: s }); return p.mouse.up(); };
  // by the body, over the lesson: it stops beside the lesson, or the lesson moves over
  let r = await box(0); await drag(r.x + r.width / 2, r.y + r.height - 30, w * 0.3, 40); await clean('dropped over the lesson'); await shot('over');
  // onto another window
  r = await box(0); const r1 = await box(1); await drag(r.x + 60, r.y + 14, r1.x - r.x, r1.y - r.y + 30); await clean('dropped on another window'); await shot('onto');
  // the corner: larger letters
  r = await box(0); const f0 = await ev(() => parseFloat(document.querySelector('.win').style.fontSize)); const left = r.x < w / 2;
  await p.mouse.move(left ? r.x + r.width - 6 : r.x + 6, r.y + r.height - 6); await p.mouse.down(); await p.mouse.move(left ? r.x + r.width + 90 : r.x - 90, r.y + r.height + 130, { steps: 14 }); await sleep(60); await shot('stretching'); await p.mouse.up(); const big = await clean('larger by the corner'); ok('the letters have grown', big.fs[0] > f0 + 1.5, [f0, big.fs[0]]); await shot('large');
  // the corner: smaller
  r = await box(0); await p.mouse.move(left ? r.x + r.width - 6 : r.x + 6, r.y + r.height - 6); await p.mouse.down(); await p.mouse.move(left ? r.x + 150 : r.x + r.width - 150, r.y + 120, { steps: 14 }); await p.mouse.up(); const small = await clean('as small as it gets'); ok('the letters are small but can be read', small.fs[0] >= 12.5 && small.fs[0] < f0, small.fs[0]); await shot('small');
  // only the side: the lines are laid anew, the letters stay
  r = await box(1); const g0 = await ev(() => document.querySelectorAll('.win')[1].style.fontSize); const l1 = r.x < w / 2; await p.mouse.move(l1 ? r.x + r.width - 3 : r.x + 3, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(l1 ? r.x + r.width - 60 : r.x + 60, r.y + r.height / 2, { steps: 8 }); await p.mouse.up(); await clean('narrower by its side'); const g1 = await ev(() => document.querySelectorAll('.win')[1].style.fontSize); ok('its letters did not grow', parseFloat(g1) <= parseFloat(g0), [g0, g1]);
  // a tap on a word still opens it, a drag does not
  await ev(() => document.querySelectorAll('.win')[0].focus()); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Shift+ArrowRight'); await clean('moved and sized with the keys');
  // the notebook opens: the lesson stays whole
  await ev(() => openDrawer('notes')); await sleep(900); const d = await ev(() => { const a = document.querySelector('.drawer').getBoundingClientRect(), c = document.querySelector('.c-talk').getBoundingClientRect(); return [Math.round(a.left), Math.round(c.right), [...document.querySelectorAll('.win[data-s=r]')].map(e => getComputedStyle(e).opacity)]; }); ok('the notebook does not lie on the lesson', d[1] <= d[0] + 1 || w < 1100, d); await shot('notebook'); await ev(() => closeDrawer()); await clean('the notebook is closed');
  // the place is remembered
  const keep = await ev(() => JSON.parse(localStorage.getItem('live.wgeo'))); ok('the places are remembered', Array.isArray(keep) && keep.some(Boolean), keep);
  // double click: back to its own size
  r = await box(0); await p.mouse.dblclick(r.x + 40, r.y + 12); await clean('double click puts it back'); await shot('back');
  // another size of the screen
  await p.setViewportSize({ width: Math.max(1000, w - 420), height: Math.max(640, h - 160) }); await clean('a smaller screen'); await shot('smaller');
  await p.setViewportSize({ width: 700, height: 900 }); await sleep(600); ok('a narrow screen: tabs instead of windows', await ev(() => document.querySelectorAll('.chip').length === 3 && !document.querySelector('.win:not(.tab)') && !document.querySelector('.call').style.getPropertyValue('--pl'))); await p.setViewportSize({ width: w, height: h }); await clean('and wide again');
  while (await ev(() => S.L.wins.length)) { await ev(() => closeWin(S.L.wins[0].id)); await sleep(350); } await sleep(700); const e = await ev(() => { const c = document.querySelector('.c-talk').getBoundingClientRect(); return Math.round(c.left + c.width / 2 - innerWidth / 2); }); ok('without windows the lesson is in the middle', Math.abs(e) < 2, e);
  console.log(w, h, 'errors', errs.length, errs.slice(0, 3), 'failed', bad); await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 600)); process.exit(1); });
