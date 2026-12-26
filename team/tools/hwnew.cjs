// The new sheets of the homework (heard, mean, miss): how they look, that a wrong answer is not taken and the right one is.  node hwnew.cjs 393x695t light [out folder]
const { open, launch, sleep } = require('./mock.cjs');
const [size = '393x695t', theme = 'light', dir = '.'] = process.argv.slice(2), [w, h] = size.split('x').map(parseFloat);
(async () => {
  const br = await launch(); let bad = 0;
  for (const k of ['heard', 'mean', 'miss']) {
    const { p, errs } = await open({ browser: br, w, h, dpr: 1, touch: /t$/.test(size), dark: theme === 'dark', store: { trial: true, level: 'B1', name: 'Саша', history: [] } });
    await sleep(500);
    const at = await p.evaluate(async k => {
      const lv = k === 'miss' ? 'B2' : 'B1', C = COURSE[lv]; await loadQuiz([lv]); const key = C.find(x => /used to/i.test(x.t + ' ' + (x.g || ''))).key, rep = { at: Date.now() - 1e6, key, title: 'Урок', level: lv, min: 40, mistakes: [], words: [], log: [], notes: [], points: [] };
      const i = C.findIndex(x => x.key === key); C.slice(0, i + 1).forEach(x => { S.know[x.key] = { v: 0.5, n: 1, at: 1 }; }); S.level = lv; S.history = [rep];
      const sets = JSON.stringify(WORK_SETS.rule); for (let n = 0; n < 20; n++) { WORK_SETS.rule = [k + ' gap spot trans']; setWork(rep, null, null); if (rep.hwk.tasks.some(T => T.k === k)) break; } WORK_SETS.rule = JSON.parse(sets);
      openHomework(rep); return rep.hwk.tasks.findIndex(T => T.k === k);
    }, k);
    await sleep(900);
    if (at < 0) { console.log(k, 'no sheet of it'); bad++; await p.close(); continue; }
    await p.evaluate(at => { const P = Work.paper || (Work.paper = workPaper(Work.rep), Work.paper.fill(partsOf(Work.rep.hwk)), Work.paper); P.open(at, true); }, at);
    await sleep(1200); await p.screenshot({ path: `${dir}/hw_${k}_${size}_${theme}.png` });
    const r = await p.evaluate(async ({ k, at }) => {
      const P = Work.paper, D = P.D || P, T = partsOf(Work.rep.hwk)[at], K = PAPER[k], el = document.querySelectorAll('.hq'), out = [];
      const L = { el: el[0], q: T.q[0], v: null, X: [...el[0].querySelectorAll('.hq-x')], F: [...el[0].querySelectorAll('.hf')] };
      if (T.q[0].o) { L.v = (T.q[0].r + 1) % 3; out.push(K.test(L).ok); L.v = T.q[0].r; out.push(K.test(L).ok); } else { Hf.set(L.F[0], T.q[0].said); out.push(K.test(L).ok); Hf.set(L.F[0], T.q[0].en); out.push(K.test(L).ok); }
      return { out, lines: T.q.length, wide: document.documentElement.scrollWidth - innerWidth };
    }, { k, at });
    const ok = r.out[0] === false && r.out[1] === true && r.wide <= 0 && !errs.length; if (!ok) bad++;
    console.log(k, ok ? 'ok' : 'BAD', JSON.stringify(r), errs.join(' ')); await p.close();
  }
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 500)); process.exit(1); });
