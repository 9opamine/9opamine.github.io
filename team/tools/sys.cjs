// the instruction of the teacher as it is really sent, for several students: node sys.cjs [full]
const { launch, sleep } = require('./mock.cjs');
(async () => {
  const b = await launch(), ctx = await b.newContext({ viewport: { width: 1200, height: 800 }, ignoreHTTPSErrors: true }), p = await ctx.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('https://9opamine.github.io/'); await sleep(500);
  const out = await p.evaluate(PK => {
    const mk = o => {
      Object.assign(S, { trial: true, level: 'A2', name: 'Саша', goal: 'w', know: {}, own: [], wish: null, len: 50, mix: 0, history: [], dict: [] }, o);
      const ls = nextLesson(), pk = ls === TRIAL ? null : cleanPack(PK), L = { t: teacher(), first: false, review: [], text: false, words: [], mistakes: [], parked: [], level: null, tested: [], boards: [], desk: [], view: [], fx: [], qCards: {}, asked: [], proofs: [], swaps: 0, scenes: 0, trial: ls === TRIAL, lesson: ls, len: ls === TRIAL ? 10 : lessonLen(), stage: ls === TRIAL ? 'meet' : 'warmup', pack: null, tasks: [], taskCards: {}, notes: [], log: [], elapsed: 0, ease: 0, run: 0, extra: 0, astray: 0, taskLog: [], hist: [] }; if (pk) setPack(L, pk);
      return { key: ls.key, talk: !!ls.talk, len: L.len, lang: talkLang(S.level === 'A0' ? 'A0' : courseLevel() || 'A1'), sys: systemText(L), stages: stageList(L).map(x => x[0] + ':' + stepMin(L, x[0])).join(' ') };
    };
    const at = Date.now() - 864e5;
    return {
      trial: mk({ trial: false, level: '?' }), A0: mk({ level: 'A0' }), A1: mk({ level: 'A1', know: { 'A1.1': { v: 0.9, n: 1, at }, 'A1.4': { v: 0.8, n: 1, at } } }), A2short: mk({ level: 'A2', len: 20 }), B1: mk({ level: 'B1', mix: -1 }), C1: mk({ level: 'C1' }),
      own: mk({ level: 'B1', wish: { own: ownLesson('B1', 'собеседование в пятницу') } }), talk: mk({ level: 'B2', wish: { talk: true }, len: 35 }), again: mk({ level: 'A2', know: { 'A2.1': { v: 0.3, n: 1, at } }, history: [{ at, key: 'A2.1', title: 'Мои выходные', trial: false, level: 'A2', min: 50, len: 50, v: 0.3, summary: 'x', homework: '', mistakes: [{ said: 'I goed', correct: 'I went', why: 'неправильный глагол' }], words: [], notes: [], log: [] }] })
    };
  }, require('./packs.json'));
  for (const k in out) { const o = out[k]; console.log(`== ${k}: ${o.key}${o.talk ? ' talk' : ''} ${o.len} min, ${o.sys.length} chars, ${o.stages}${/undefined|NaN|\[object|null/.test(o.sys) ? '  !!! ' + (/.{60}(undefined|NaN|\[object|null).{40}/s.exec(o.sys) || [''])[0] : ''}`); console.log('   ' + o.lang.replace(/\n/g, ' ').slice(0, 700)); }
  if (process.argv[2]) require('fs').writeFileSync('sys-' + process.argv[2] + '.txt', out[process.argv[2]].sys);
  console.log('errors', errs.length, errs[0] || ''); await b.close();
})();
