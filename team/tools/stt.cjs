// the page of statistics: node stt.cjs WxH[t] light|dark tab,tab,... [name]   whole pages into v/ss-<w><l|d>-<tab>.png
// env: JS what to do before the picture (the page is open), VIEW=1 only what is seen, FLAT=1 tables, EMPTY=1 no lessons, FEW=1 one lesson
const { launch, sleep, inside } = require('./mock.cjs'), fs = require('fs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'light', [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], O = `v/ss-${process.argv[5] || w + th[0]}-`;
const J = fs.readFileSync('../cf/pv/journal.js', 'utf8').replace("'use strict';", ''), E = process.env;
const ST = { trial: true, level: 'A2', name: 'Саша', goal: 'w', aim: 'talk', age: 29, likes: ['film'], teacher: 'emma', dict: [], history: [] };
(async () => {
  const b = await launch(), errs = [], tabs = (process.argv[4] || 'prog,skill,task,word').split(',');
  const one = async tab => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: +E.DPR || 1, reducedMotion: E.CALM ? 'reduce' : 'no-preference' }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(tab + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(tab + ': ' + m.text().slice(0, 300)); });
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, ...ST }));
    await p.goto('https://9opamine.github.io/');
    await p.waitForSelector('.cab.gl', { timeout: 15000 }).catch(() => errs.push(tab + ': no light'));
    await sleep(200);
    await p.evaluate(`${J}; { const j = journal(Date.now(), topicOf); ${E.EMPTY ? 'j.past = []; j.days = {}; j.know = {}; j.dict = [];' : E.FEW ? 'j.past = j.past.slice(0, 1); j.days = {}; j.dict = j.dict.slice(0, 3); j.know = {};' : ''} Object.assign(S, j); S.history = j.past.slice(0, 8).filter(x => !x.trial).map(x => ({ at: x.at, key: x.key, title: x.t, level: x.lv, min: 48, homework: 'x', teacher: 'emma', words: [], notes: [], log: [], mistakes: [{ said: 'I go to Turkey last summer', correct: 'I went to Turkey last summer.' }, { said: 'He is teacher', correct: 'He is a teacher.' }, { said: 'It depends from the weather', correct: 'It depends on the weather.' }] })); ${E.FLAT ? 'loadStats().then(() => {});' : ''} } Cab.open('stat', '${tab}')`);
    await sleep(1500);
    if (E.FLAT) { await p.evaluate(`Stats.turn()`); await sleep(300); }
    if (E.JS) { await p.evaluate(E.JS); await sleep(+E.WAIT || 900); }
    if (!E.VIEW) {
      if (!touch && w >= 560) { const H = await p.evaluate(`document.querySelector('#cb-m').scrollHeight`); await p.setViewportSize({ width: w, height: Math.max(h, H) }); await sleep(500); }
      await p.evaluate(`document.querySelectorAll('.ss-c').forEach(x => x.classList.add('in'))`);
      await sleep(1700);
    }
    await p.screenshot({ path: O + tab + '.png', fullPage: !E.VIEW && touch });
    const bad = await p.evaluate(() => { const W = innerWidth, out = []; if (document.documentElement.scrollWidth > W) out.push('wide ' + document.documentElement.scrollWidth); for (const t of document.querySelectorAll('.ss-t')) { const T = t.getBoundingClientRect(); for (const e of t.querySelectorAll('h2,b,span,u,em,small,p,li,button')) { const r = e.getBoundingClientRect(); if (r.width && !e.closest('.ss-y,.pr-o') && (r.left < T.left + 4 || r.right > T.right - 4)) out.push(t.dataset.c + ': ' + e.tagName + ' «' + e.textContent.slice(0, 22) + '» ' + Math.round(r.left - T.left) + '..' + Math.round(T.right - r.right)); } } for (const e of document.querySelectorAll('.cb-w button,.cb-n span,.en-h,.en-a,.en-go span')) { const r = e.getBoundingClientRect(); if (r.width && (r.left < 4 || r.right > W - 4)) out.push('out «' + e.textContent.slice(0, 20) + '»'); } const n = [...document.querySelectorAll('.cb-n span')].map(e => e.getBoundingClientRect()); n.forEach((r, i) => { if (i && r.left < n[i - 1].right + 2) out.push('bar ' + i); }); const c = [...document.querySelectorAll('.cb-w button')].map(e => e.getBoundingClientRect()); c.forEach((r, i) => { if (i && r.left < c[i - 1].right + 4) out.push('tab ' + i); }); return [...new Set(out)].slice(0, 14); });
    if (bad.length) console.log(tab, bad.join(' | '));
    await ctx.close();
  };
  for (let i = 0; i < tabs.length; i += 2) await Promise.all(tabs.slice(i, i + 2).map(one));
  console.log(process.argv[2], th, 'errors', errs.length, errs.slice(0, 6)); await b.close();
})();
