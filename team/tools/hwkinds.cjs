// The homework of every nth lesson of all levels, laid for two students: one who hears badly and mixes the forms, one with no weak place.  node hwkinds.cjs [n]
const { open, sleep } = require('./mock.cjs');
(async () => {
  const nth = Number(process.argv[2]) || 6, { p, errs } = await open({ w: 1280, h: 800, store: { trial: true, level: 'B1', name: 'Саша', history: [] } });
  await sleep(600);
  const r = await p.evaluate(async nth => {
    await loadQuiz(['A1', 'A2', 'B1', 'B2', 'C1']);
    const out = { sheets: {}, weak: {}, even: {}, bad: [], n: 0, lines: 0 };
    const past = { weak: [{ at: 1, h: { l: [['ear', 1, 3, 12], ['form', 1, 4, 12], ['gap', 1, 20, 20]] }, k: {} }], even: [] };
    for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) { S.level = lv; COURSE[lv].forEach((x, i) => { S.know[x.key] = { v: i % 5 ? 0.8 : 0.4, n: 1, at: 1 }; });
      for (const [i, ls] of COURSE[lv].entries()) if (i % nth === 0) for (const who of ['weak', 'even']) {
        S.past = past[who]; S.history = Array.from({ length: i / nth % 13 | 0 }, (_, j) => ({ at: j + 1, key: 'A1.be', hwk: { tasks: [] } }));
        const rep = { at: 1e9 + i, key: ls.key, title: ls.t, level: lv, mistakes: [], words: [], log: [], notes: [] };
        let w; try { w = setWork(rep, null, null); } catch (e) { out.bad.push(ls.key + ' ' + e.stack.slice(0, 200)); continue; }
        out.n++; if (w.tasks.length < 5) out.bad.push(`${ls.key} only ${w.tasks.length}`);
        const seen = new Set();
        for (const T of w.tasks) { out[who][T.k] = (out[who][T.k] || 0) + T.q.length; out.sheets[T.k] = (out.sheets[T.k] || 0) + 1; out.lines += T.q.length;
          if (!HWK[T.k] || !PAPER[T.k]) out.bad.push('no kind ' + T.k);
          for (const [j, q] of T.q.entries()) { if (q.o && (new Set(q.o.map(o => o.toLowerCase())).size !== q.o.length || q.r < 0)) out.bad.push(`${ls.key} ${T.k} ${q.o.join('|')}`);
            if (T.k === 'miss') { if (norm(q.said) === norm(q.en)) out.bad.push('nothing is missing: ' + q.said); (out.show = out.show || []).push(`${q.said} → ${q.en}`); }
            if (T.k === 'heard') (out.ears = out.ears || []).push(q.o.join(' | ')); if (T.k === 'mean') (out.means = out.means || []).push(`${q.en} → ${q.o.join(' | ')}`);
            const h = hardOf(T, j); if (h && /undefined/.test(JSON.stringify(h) + missHTML({ T, i: j, said: 'x' }))) out.bad.push('undefined in ' + T.k);
            const li = PAPER[T.k].html && PAPER[T.k].html(q, j, T); if (li && /undefined/.test(li)) out.bad.push('undefined on the sheet ' + T.k); } } } }
    for (const k of ["show", "ears", "means"]) out[k] = [...new Set(arrOf(out[k]))].filter((_, i, a) => i % Math.ceil(a.length / 24) === 0);
    return out;
  }, nth);
  console.log(JSON.stringify(r, null, 1)); if (errs.length) console.log('page errors', errs);
  process.exit(r.bad.length || errs.length ? 1 : 0);
})();
