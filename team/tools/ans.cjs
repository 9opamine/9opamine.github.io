// the checking of typed answers against every sentence of the banks, and the cases the owner has found
const { open, sleep } = require('./mock.cjs');
(async () => {
  const o = await open({ w: 393, h: 695, guest: false, dark: true }), p = o.page || o.p || o;
  await sleep(700);
  const r = await p.evaluate(async () => {
    await loadQuiz(['A1', 'A2', 'B1', 'B2', 'C1']);
    const T = [], ok = (n, c, x) => { T.push([c ? 'ok ' : 'NO ', n, c ? '' : JSON.stringify(x)].join(' ')); };
    const W = (a, b) => weigh(a, b).ok;
    ok('30 = thirty', W('I am 30', 'I am thirty'), weigh('I am 30', 'I am thirty'));
    ok('thirty = 30', W('thirty', '30'));
    ok('25 = twenty-five', W('She is 25', 'She is twenty-five'), weigh('She is 25', 'She is twenty-five'));
    ok('twenty five = 25', W('twenty five', '25'));
    ok('1st = first', W('the 1st day', 'the first day'));
    ok('hes = he is', W('hes from Spain', 'He is from Spain'));
    ok("hes = he's", W('hes from Spain', "He's from Spain"));
    ok("dont = don't", W('I dont know', "I don't know"));
    ok('dont = do not', W('I dont know', 'I do not know'));
    ok('cant = can not', W('I cant swim', 'I cannot swim'));
    ok('its stays its', W('its tail', 'its tail'));
    ok("its = it's", W('its cold', "It's cold"));
    ok('were not we are', !W('were', 'was'));
    ok('were ok', W('they were here', 'They were here'));
    ok('were = we are only when asked', W('were here', "We're here"));
    ok('well ok', W('well done', 'Well done'));
    ok('is not he', !W('she from Spain', 'She is from Spain'));
    ok('were is not a slip of we are', !W('we here', "We're here"));
    const g = weigh('grecee', 'Greece');
    ok('grecee text', faultText(g, true) === 'Две буквы стоят наоборот. Поменяй их местами.', [g, faultText(g, true)]);
    ok('grecee one mark', g.marks.length === 1 && g.marks[0].b - g.marks[0].a === 2, g.marks);
    // the banks: the short answer, the whole sentence, and a wrong form in both
    let n = 0, bad = [], keys = Object.values(BANK).flatMap(b => Object.keys(b));
    for (const key of keys) (bankOf(key).list || []).forEach((x, i) => {
      if (x.o[0] === '–') return;
      const q = { en: x.o[0], all: [x.a, x.z] }, f = v => { const a = inGap(v, q); return weigh(a ? a.v : v, q.en); }, S = w => saidWith(x, w);
      n++;
      const say = (t, c, v) => { if (!c) bad.push([key, i, t, v, x.o[0], S(x.o[0])].join(' | ')); };
      say('short', f(x.o[0]).ok, x.o[0]);
      say('whole', f(S(x.o[0])).ok, S(x.o[0]));
      say('whole lower, no stop', f(S(x.o[0]).toLowerCase().replace(/[.!?,]/g, '')).ok, S(x.o[0]).toLowerCase());
      const far = S(x.o[0]).split(' '), k = far.findIndex(w => w.length > 5 && !x.o[0].includes(w.replace(/[.,!?]/g, ''))); if (k >= 0 && far.length > 5) { far[k] = far[k].slice(0, 2) + far[k].slice(3); say('typo elsewhere', f(far.join(' ')).ok, far.join(' ')); }
      for (const w of x.o.slice(1)) if (w !== '–' && !weigh(w, x.o[0]).ok) { say('wrong short', !f(w).ok, w); say('wrong whole', !f(S(w)).ok, S(w)); }
    });
    for (const x of ["It's nina at example dot com.", 'My name is N-I-N-A.', 'Room 12 is free.', 'What is on TV?']) ok('not for the ear: ' + x, !hearable(x)); for (const x of ["It's a good idea.", "I don't know.", 'How are you today?', "It's five o'clock."]) ok('for the ear: ' + x, hearable(x));
    const all = keys.flatMap(k => bankOf(k).list), ears = all.filter(x => hearable(saidWith(x))).length; T.push('for the ear ' + ears + ' of ' + all.length);
    return { T, n, keys: keys.length, bad: bad.slice(0, 40), bads: bad.length };
  }).catch(e => ({ T: ['NO ' + e.message], bad: [] }));
  console.log(r.T.join('\n')); console.log('sentences', r.n, 'lessons', r.keys, 'bad', r.bads); console.log(r.bad.join('\n'));
  process.exit(0);
})();
