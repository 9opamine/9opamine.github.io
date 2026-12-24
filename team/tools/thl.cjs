// a lesson with the theory taught part by part: node thl.cjs WxH[t] light|dark [key] [nopack]
const { open, sleep } = require('./mock.cjs');
const wh = process.argv[2] || '390x844t', th = process.argv[3] || 'light', key = process.argv[4] || 'A1.be', nopack = process.argv[5] === 'nopack', t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number), pack = nopack ? null : require('./packs.json');
let pass = 0, fail = 0;
const T = (n, ok, info) => { ok ? pass++ : fail++; console.log(ok ? '  ok  ' : ' FAIL ', n, ok && !process.env.V ? '' : '→ ' + (typeof info === 'string' ? info : JSON.stringify(info) || '').slice(0, 900)); };
const hist = { at: Date.now() - 864e5, key: 'A1.hello', title: 'Знакомство', trial: false, level: 'A1', min: 47, len: 50, v: 0.7, summary: 'x', homework: '', next: '', mistakes: [{ said: 'She have a dog', correct: 'She has a dog', why: '' }], words: [], notes: [], log: [], facts: [], added: [], parked: [], focus: [] };
(async () => {
  const lv = key.split('.')[0], o = { w, h, touch: t, pack, dpr: +(process.env.DPR || 1), packLate: nopack ? 60000 : 0, store: { theme: th, trial: true, level: lv, name: 'Саша', history: [hist] } };
  const { b, p, errs } = await open(o);
  const until = async (fn, ms = 9000, a) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await p.evaluate(fn, a); if (v) return v; await sleep(60); } return null; };
  const tool = (n, a) => p.evaluate(([n, a]) => __tool(n, a), [n, a || {}]), heard = () => until(() => S.L && S.L.turn && S.L.turn.done, 20000);
  const says = async (x, ms = 300) => { await p.evaluate(x => { __teach(x); }, x); await heard(); await sleep(ms); };
  const min = m => p.evaluate(m => { S.L.t0 = Date.now() - m * 60000; S.L.elapsed = m * 60000; S.L.nudged = [1, 1, 1, 1, 1, 1, 1]; }, m);
  const st = () => p.evaluate(() => ({ stage: S.L.stage, at: S.L.thAt, front: S.L.front && S.L.front.k + (S.L.front.n || S.L.front.part || ''), tasks: S.L.tasks.map(t => t.review ? 'r' : t.th ? 't' + t.th : 'p').join(' '), card: (document.querySelector('#b-view .slide:last-child') || { innerText: '' }).innerText.replace(/\s+/g, ' ').slice(0, 150), over: (e => e ? e.scrollHeight - e.clientHeight : 0)(document.querySelector('#b-view .slide:last-child')) }));
  const shot = n => p.screenshot({ path: `v/thl-${wh}${th[0]}-${n}.png` });
  const answer = async text => { const n = await p.evaluate(() => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length); await p.evaluate(() => __say('m_ok')); await until(n => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length > n, 7000, n); await p.evaluate(x => __heard(x), text); await sleep(350); };
  await sleep(600);
  await p.evaluate(k => { const was = nextLesson; window.__key = k; S.wish = null; const ls = COURSE[k.split('.')[0]].find(x => x.key === k); window.__ls = ls; }, key);
  await p.evaluate(() => { nextLesson = () => __ls; startLesson(); });
  T('урок начался с теорией', await until(() => S.L && Live.ready, 20000) && await p.evaluate(() => !!S.L.th), await p.evaluate(() => [S.screen, !!S.L.th, !!S.L.pack]));
  const sys = await p.evaluate(() => __sent.find(m => m.setup).setup);
  T('преподаватель знает части темы и свой инструмент', /show_theory/.test(JSON.stringify(sys.tools)) && /The parts: 1\)/.test(sys.systemInstruction.parts[0].text), sys.systemInstruction.parts[0].text.length);
  if (process.env.SYS) console.log(sys.systemInstruction.parts[0].text.split('# The lesson')[1].slice(0, 6500));
  let s = await st(), r; T('задания: повторение, теория, материал', /^(r )?t1/.test(s.tasks) && / p/.test(s.tasks), s.tasks);
  await says('Hi! How are you?'); await min(5); r = await tool('next_step'); await says('Повторим.', 100);
  r = await tool('show_theory'); T('до своего шага теория не идёт', /^Not yet/.test(r), r);
  await min(11); r = await tool('next_step'); s = await st(); T('новая тема', s.stage === 'new' && /The parts/.test(r), r); await says('Прочитаем сценку.', 200);
  const N = await p.evaluate(() => S.L.th.parts.length);
  for (let k = 1; k <= N; k++) {
    r = await tool('show_theory'); if (process.env.V) console.log(r);
    await says('Посмотри на экран. Это очень просто.', 2600); s = await st();
    T(`часть ${k} на экране`, s.front === 'theory' + k && s.at === k && s.over <= 0, s); await shot(k);
    if (k === 1) { r = await tool('next_step'); T('пока теория не закончена, шаг не меняется', /^Not yet/.test(r) && /show_task|show_theory/.test(r), r); }
    for (;;) {
      const n = await p.evaluate(k => { const i = S.L.tasks.findIndex((t, i) => t.th === k && !S.L.taskCards[i + 1]); return i + 1; }, k); if (!n) break;
      r = await tool('show_task', { number: n }); await says('Задание.', 700); s = await st(); if (n < 9) await shot(`${k}-task${n}`); if (s.over > 0) T(`задание ${n} помещается`, false, s);
      await answer(await p.evaluate(() => S.L.on.answer)); r = await tool('check', { correct: true, said: 'x' }); await says('Верно!', 60);
    }
    T(`после части ${k} дальше ${k < N ? 'следующая' : 'слова и свои фразы'}`, k < N ? new RegExp(`part ${k + 1} of`).test(r) : /All parts of the theory are done/.test(r), r);
  }
  r = await tool('show_theory', { part: 2 }); await says('Ещё раз.', 900); s = await st(); T('прошлую часть можно вернуть', s.front === 'theory2' && /once more/.test(r), r); await shot('back');
  T('правило собралось в конспект', await p.evaluate(() => S.notes.some(n => n.k === 'rule' && n.d.lines.length === S.L.th.parts.length)), await p.evaluate(() => S.notes));
  await p.evaluate(() => document.querySelector('#b-pin').click()); await sleep(1000); await shot('pin'); await p.evaluate(() => { const c = document.querySelector('.chip'); if (c) c.click(); }); await sleep(1500); await shot('pin2');
  await min(30); r = await tool('next_step'); s = await st(); T('практика начинается с задания материала', s.stage === 'practice' && await p.evaluate(() => { const c = S.L.on; return c && c.n && !S.L.tasks[c.n - 1].th && !S.L.tasks[c.n - 1].review; }), [s, r]);
  await says('Практика.', 600); await shot('practice');
  await min(41); r = await tool('next_step'); T('разговор с вопросами темы', /Questions for the talk/.test(r), r);
  console.log('pass', pass, 'fail', fail, 'errors', errs.filter(e => !/ERR_|404/.test(e)).slice(0, 4)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
