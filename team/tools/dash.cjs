// the first page of a student: node dash.cjs <WxH[t]-light|dark[-state]> …   pictures v/ds-<w><l|d>-<state>.png (phones: the whole page)
// states: full (a student with a history) | first (day one) | new (after the first lesson) | calm (all words repeated, homework done) | half (homework begun) | check | exam | lapse | b2
// env: VIEW=1 only what is seen, DPR, JS, WAIT, KIND=w|f|i|x|t the thing for the day, DAY=n another day
const { launch, sleep, inside } = require('./mock.cjs'), fs = require('fs'), E = process.env;
const J = fs.readFileSync('../cf/pv/journal.js', 'utf8').replace("'use strict';", '');
const KEYS = ['words', 'build', 'story', 'ear', 'fix', 'trans', 'text', 'talk'];
const ST = { trial: true, level: 'A2', name: 'Саша', goal: 'w', aim: 'talk', age: 29, likes: ['film'], teacher: 'emma', dict: [], history: [], met: true };
const hist = (at, k) => ({ at, key: 'A2.past', title: 'Past Simple', level: 'A2', min: 50, sec: 3000, homework: 'x', teacher: 'emma', words: [], mistakes: [], right: 9, total: 11, hwk: { sum: { parts: 8, done: k, begun: k > 0, min: 34, all: 46, ok: 41, list: KEYS.map((id, i) => [id, i < k, i < k ? 6 : 0, 6, i < k ? 5 : 0, 4]) } } });
(async () => {
  const b = await launch(), errs = [];
  await Promise.all(process.argv.slice(2).map(async (spec, i) => {
    const [size, th, state = 'full'] = spec.split('-'), m = /^(\d+)x(\d+)(t?)$/.exec(size), w = +m[1], h = +m[2], touch = !!m[3], now = Date.now();
    await sleep(i * 300);
    const ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: +E.DPR || 1 }), p = await ctx.newPage(), tag = `${w}${th[0]}-${state}`;
    p.on('pageerror', e => errs.push(tag + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(tag + ': ' + m.text().slice(0, 300)); });
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, ...ST, ...(state === 'b2' ? { level: 'B2' } : {}) }));
    if (E.DAY) await p.addInitScript(n => { const D = Date, d = n * 864e5; window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + d); } static now() { return D.now() + d; } }; }, +E.DAY);
    await p.goto('https://9opamine.github.io/');
    await p.waitForSelector('.cab.gl', { timeout: 9000 }).catch(() => errs.push(tag + ': no light'));
    await sleep(200);
    await p.evaluate(`${J}; { const st = '${state}', H = ${hist.toString()}, KEYS = ${JSON.stringify(KEYS)}; const j = journal(Date.now(), topicOf);
      if (st === 'first' || st === 'new') { j.past = []; j.days = {}; j.know = {}; j.dict = []; }
      Object.assign(S, j);
      S.history = st === 'first' ? [] : [H(Date.now() - 864e5, st === 'calm' ? 8 : st === 'half' ? 3 : 0)];
      if (st === 'new') { S.past = [Diary.from(S.history[0])]; S.dict = S.dict.slice(0, 3); addWord('journey', 'поездка', 'How was your journey?'); }
      if (st === 'calm') { S.dict.forEach((d, i) => { d.seen = Date.now(); d.box = 2 + i % 3; }); for (const k in S.verbs) S.verbs[k].seen = Date.now(); }
      if (st === 'lapse') for (const k of Object.keys(S.days)) if (dayAt(k) > dayBack(4)) delete S.days[k];
      const lv = courseLevel(); if (st === 'check' || st === 'exam') { for (const m of MODS[lv].slice(0, st === 'exam' ? 99 : 3)) { if (st === 'exam' || m.n < 3) S.know[m.key] = { v: .92, n: 1, at: 1 }; for (const x of m.list) S.know[x.key] = { v: .88, n: 1, at: 1 }; } for (const m of MODS.A1) for (const x of m.list) delete S.know[x.key]; }
      ${E.KIND ? `await loadDaily(); { const of = dailyOf; dailyOf = 0; }` : ''}
      Cab.go('today', true); }`.replace(/await loadDaily\(\); \{[^}]*\}/, ''));
    await sleep(1700);
    if (E.JS) { await p.evaluate(E.JS); await sleep(+E.WAIT || 900); }
    const o = await p.evaluate(() => {
      const out = [], W = innerWidth, D = document.querySelector('#cb-m');
      if (document.documentElement.scrollWidth > W) out.push('wide ' + document.documentElement.scrollWidth);
      if (Cab.wide) out.push(`page ${D.scrollHeight}/${D.clientHeight}`);
      for (const t of document.querySelectorAll('.ds-t')) {
        const T = t.getBoundingClientRect(), L = [...t.querySelectorAll('h2,.ds-n b,.ds-n span,.ds-e,.ds-y,.ds-s,.ds-u b,.ds-k,.ds-o,.ds-w,.ds-l,.ds-c,.ds-b i,.ds-v button')].map(e => { if (e.tagName !== 'H2') return [e, e.getBoundingClientRect()]; const g = document.createRange(); g.selectNodeContents(e); return [e, g.getBoundingClientRect()]; }).filter(x => x[1].width);
        for (const [e, r] of L) if (r.right > T.right - 5 || r.bottom > T.bottom - 3 || r.left < T.left - 1) out.push(`out ${t.dataset.c} ${e.className || e.tagName}`);
        for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const [a, x] = L[i], [c, y] = L[j]; if (a.contains(c) || c.contains(a)) continue; const dx = Math.min(x.right, y.right) - Math.max(x.left, y.left), dy = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (dx > 2 && dy > 3) out.push(`over ${t.dataset.c}: ${a.className || a.tagName} / ${c.className || c.tagName} ${Math.round(dx)}x${Math.round(dy)}`); }
        for (const e of t.querySelectorAll('h2,.ds-u b,.ds-e,.ds-s')) if (e.scrollWidth > e.clientWidth + 1) out.push(`cut ${t.dataset.c} ${e.textContent.slice(0, 30)}`);
      }
      return out;
    });
    console.log(tag, o.join(' | '));
    if (!E.VIEW && !touch) { /* the whole of the list is seen in a window that is as high */ const H = await p.evaluate(`Cab.wide ? document.querySelector('#cb-m').scrollHeight : 0`); if (H > h + 4) { await p.setViewportSize({ width: w, height: H }); await sleep(700); } }
    await p.screenshot({ path: `v/ds-${tag}.png`, fullPage: !E.VIEW && touch });
    await ctx.close();
  }));
  console.log('errors', errs.length, errs.slice(0, 6)); await b.close();
})();
