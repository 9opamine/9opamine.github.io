// A lesson with a shape of its own is cut off by the page and goes on in a new one: the same task, the same parts, something to do next.  node actback.cjs
const { open, launch, sleep } = require('./mock.cjs');
(async () => {
  const br = await launch(); let bad = 0;
  await Promise.all(['A1.menu', 'B1.mail-w', 'A1.snd-long', 'A2.life-hear', 'A2.past', 'B1.rev-c'].map(async key => {
    const store = { trial: true, level: key.slice(0, 2), name: 'Саша', history: [] }, a = await open({ browser: br, w: 800, h: 700, store });
    await sleep(500);
    const snap = await a.p.evaluate(async key => {
      const ls = topicOf(key) || COURSE[key.slice(0, 2)].find(x => x.form); await loadQuiz([ls.level]); const pk = await prepPack(ls) || await ownPack(ls);
      const L = S.L = blankLesson(ls, false, false); setPack(L, pk); L.planAt = 1; L.live = true; L.elapsed = 900000; L.from = Date.now() - 900000; setStage(L, ls.form ? 'speaking' : 'practice'); if (!ls.form) Acts.mix(L);
      L.bits = ls.form ? Form.row(L).filter(x => typeof x === 'string').slice(0, 1) : arrOf(L.bits); showTask(L, 1); const s = snapOf(L); S.L = null; return JSON.parse(JSON.stringify(s));
    }, key);
    await a.p.close();
    const b = await open({ browser: br, w: 800, h: 700, store }); await sleep(500);
    const r = await b.p.evaluate(async k => {
      try { startLesson(null, false, { ...k, id: 'x' }); await new Promise(ok => setTimeout(ok, 1500)); const L = S.L, on = L.on && L.on.k, up = [];
        for (let i = 0; i < 6; i++) { const u = nextUp(L); up.push(u ? Object.keys(u)[0] + ':' + String(Object.values(u)[0]).slice(0, 14) : 'none'); if (u && u.say) up.push(String(u.say).slice(0, 160)); if (u && u.n) { const it = showTask(L, u.n); it.state = 'ok'; } else break; }
        return { on, prompt: L.on && L.on.prompt, tasks: L.tasks.length === k.tasks.length, up }; } catch (e) { return { err: e.stack.slice(0, 300) }; }
    }, snap);
    const ok = !r.err && r.on === 'task' && r.tasks && !r.up.includes('none') && !b.errs.length; if (!ok) bad++;
    console.log(ok ? 'ok ' : 'BAD', key, JSON.stringify(r).slice(0, 420), b.errs.join(' ').slice(0, 200)); await b.p.close();
  }));
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 600)); process.exit(1); });
