// The cards of the games and of the lessons with a shape of their own, as they stand in the lesson.  node actshot.cjs 393x695t light A1.menu:f:text,A2.past:judge [out folder]
const { open, launch, sleep } = require('./mock.cjs');
const [size, theme, list, dir = 'v'] = process.argv.slice(2), [w, h] = size.split('x').map(parseFloat);
(async () => {
  const br = await launch();
  await Promise.all(list.split(',').map(async item => {
    const [key, ...r] = item.split(':'), id = r.join(':'), { p, b } = await open({ browser: br, w, h, dpr: 1, touch: /t$/.test(size), dark: theme === 'dark', store: { trial: true, level: key.slice(0, 2), name: 'Саша', history: [] } });
    await sleep(600);
    await p.evaluate(async ([key, id]) => {
      const ls = topicOf(key), pk = await prepPack(ls) || (await loadTheory(ls.level), await ownPack(ls));
      await loadQuiz([ls.level]); nextLesson = () => ls; startLesson(); const L = S.L; L.text = false;
      await new Promise(ok => setTimeout(ok, 1500));
      setPack(L, pk); L.planAt = 1; L.elapsed = 600000; L.t0 = Date.now() - 600000; setStage(L, ls.form ? 'speaking' : 'practice');
      if (id.startsWith('t')) { if (!ls.form) Acts.mix(L); const k = id.slice(1); showTask(L, /^\d+$/.test(k) ? +k : L.tasks.findIndex(t => t.k === k) + 1); }
      else { const it = Acts.card(L, id, 0); show(L, it); L.bit = { id, at: it.at, it, r: 0, stage: L.stage }; }
      addLog('t', 'Now listen carefully, I will say it only once or twice.'); paintCaps(); paintBoard();
    }, [key, id]);
    await sleep(2200);
    await p.screenshot({ path: `${dir}/${key}_${id.replace(':', '-')}_${size}_${theme}.png` });
    await p.close();
  }));
  process.exit(0);
})();
