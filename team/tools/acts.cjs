// Whole lessons played by the app's own lead, without a voice: every lesson with a shape of its own, and rules and topics with their games.
//   node acts.cjs [form|plain|all] [every nth lesson]     V=1 prints the row of each lesson
const { open, sleep } = require('./mock.cjs');
const what = process.argv[2] || 'all', nth = Number(process.argv[3]) || 1;
(async () => {
  const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const out = await Promise.all(LV.map(async lv => {
    const { p, b, errs } = await open({ w: 1280, h: 800, store: { trial: true, level: lv, name: 'Саша', history: [] } });
    await sleep(700);
    const r = await p.evaluate(async ([lv, what, nth]) => {
      const res = [], real = Date.now.bind(Date); let skip = 0; Date.now = () => real() + skip;
      await loadQuiz([lv]);
      const list = COURSE[lv].filter(x => what === 'all' || (what === 'form') === !!x.form).filter((x, i) => i % nth === 0);
      for (const ls of list) {
        const L = S.L = blankLesson(ls, false, true), bad = [];
        S.history = res.map((x, i) => ({ key: 'A1.x', at: i, trial: false }));
        renderCall();
        Object.assign(L, { text: true, live: true, elapsed: 5 * 60000 }); clearInterval(L.tick);
        const pk = ls.form ? await prepPack(ls) : (await loadTheory(lv), L.th = theoryOf(ls.key) || null, await ownPack(ls));
        if (!pk) { res.push({ key: ls.key, bad: ['no material'] }); continue; }
        setPack(L, pk);
        const row = [], first = ls.form ? 'speaking' : 'practice';
        if (!ls.form) { L.thAt = L.th ? L.th.parts.length : 0; L.elapsed = 22 * 60000; for (let i = 0; i < L.tasks.length; i++) if (L.tasks[i].th || L.tasks[i].nw) { const c = taskCard(L.tasks[i], i + 1, L.tasks.length); c.state = 'ok'; c.at = 1; L.taskCards[i + 1] = c; } }
        setStage(L, first); stageCards(L, first);
        let on = null, still = 0, notes = new Set(), same = 0;
        for (let i = 0; i < 260 && (L.stage === 'speaking' || L.stage === 'practice'); i++) {
          skip += 21000; L.elapsed += 21000; L.turn = null; L.fresh = true;
          if (L.on !== on) { on = L.on; still = 0; if (on) row.push(on.k === 'task' ? on.kind : on.k === 'talk' ? on.id : on.k); } else still++;
          if (still > 14 && L.stage === 'practice') bad.push('stands still at ' + (on && (on.id || on.kind)));
          const it = L.on;
          if (isTask(it) && !answered(it)) {
            const h = `${readIt(it)} ${cardHolds(L, it)}`; if (/undefined|\[object|NaN|\{topic|\{mend/.test(h)) bad.push('note: ' + h.slice(0, 160));
            if (it.say && !Acts.mute(L, { r: 't', at: Date.now() })) bad.push('the phrase can be read');
            if (it.say && it.kind !== 'heard' && it.prompt.includes(it.say)) bad.push('the phrase stands on the card');
            if (it.kind === 'order' && norm(it.prompt.replace(/ \/ /g, ' ')) === norm(it.answer)) bad.push('in order already: ' + it.prompt);
            if (it.options.length && (new Set(it.options.map(o => o.toLowerCase())).size !== it.options.length || !it.options.includes(it.answer) && !it.answers)) bad.push('options: ' + it.options.join('|'));
            addLog('s', it.answer || 'I think it is good for me and my family.'); L.saidAt = Date.now(); skip += 50;
            const n = row.length; verdict(L, it, true, 'teacher'); const x = afterCheck(L, it); if (/undefined|\[object|\{topic|\{mend/.test(x)) bad.push('after: ' + x.slice(0, 200));
          } else {
            addLog('s', 'I think it is very interesting because I like it.'); L.saidAt = Date.now(); skip += 50;
            const x = lead(L, false) || ''; if (/undefined|\[object|\{topic|\{mend/.test(x)) bad.push('lead: ' + x.slice(Math.max(0, x.search(/undefined|\[object|\{topic|\{mend/) - 80)).slice(0, 200));
            if (x && L.beat) { if (notes.has(x)) same++; notes.add(x); }
          }
          try { paintBoard(); paintCaps(); } catch (e) { bad.push('paint: ' + e.message); break; }
          if (x0()) bad.push('html'); function x0() { const c = document.querySelector('#b-view'); return c && /undefined|\[object/.test(c.innerText); }
        }
        const left = ls.form ? Form.row(L).filter(y => y.a && !L.bits.includes('f:' + y.a)).length : 0;
        const size = JSON.stringify(L.pack).length;
        res.push({ key: ls.key, form: ls.form || '', row: row.join(' '), min: Math.round(L.elapsed / 60000), left, games: L.bits.filter(x => !x.startsWith('f:')).join(' '), same, size, bad: [...new Set(bad)] });
        S.L = null;
      }
      return res;
    }, [lv, what, nth]).catch(e => [{ key: lv, bad: ['CRASH ' + e.message.slice(0, 400)] }]);
    await b.close();
    return [lv, r, errs];
  }));
  let fail = 0;
  for (const [lv, r, errs] of out) {
    for (const x of r) { if (x.bad.length) fail++; if (process.env.V || x.bad.length) console.log(x.key, x.form, x.min, 'min', x.left ? 'left ' + x.left : '', x.same ? 'same ' + x.same : '', '\n   ', x.row, '\n   ', x.bad.join('\n    ')); }
    if (errs.length) { fail++; console.log(lv, 'page errors', [...new Set(errs)].slice(0, 5)); }
    const g = new Set(r.flatMap(x => (x.games || '').split(' ').filter(Boolean))), near = r.slice(1).map((x, i) => (x.games || '').split(' ').filter(y => y && (r[i].games || '').split(' ').includes(y)).length);
    console.log(lv, 'lessons', r.length, 'with faults', r.filter(x => x.bad.length).length, '| different games', g.size, '| games the same as in the lesson before', near.reduce((a, x) => a + x, 0));
  }
  console.log(fail ? 'FAULTS ' + fail : 'all right');
  process.exit(fail ? 1 : 0);
})();
