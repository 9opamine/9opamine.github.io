// node team/tools/bank3.cjs: the texts and recordings of team/bank-3.js against those that are in the test already: form, length, options, letters
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), { G_READ_3, G_HEAR_3 } = require('../bank-3.js');
const old = new Function(fs.readFileSync(R + '/gauge/bank.js', 'utf8') + ';return { G_READ, G_HEAR };')(), bad = [];
const words = x => x.join(' ').split(/\s+/).filter(w => /\w/.test(w)).length, say = (t, m) => bad.push(`${t.id}: ${m}`);
for (const [name, neu, was, nq] of [['read', G_READ_3, old.G_READ, 4], ['hear', G_HEAR_3, old.G_HEAR, 3]]) {
  const ids = new Set(was.map(t => t.id));
  let long = 0, all = 0;
  for (const t of neu) {
    if (ids.has(t.id)) say(t, 'the name is taken'); ids.add(t.id);
    if (!t.id.startsWith(t.lv)) say(t, 'the level');
    const len = was.filter(x => x.lv === t.lv).map(x => words(x.x)), n = words(t.x);
    if (n < Math.min(...len) * 0.8 || n > Math.max(...len) * 1.25) say(t, `${n} words, those before have ${len.join(' and ')}`);
    if (t.q.length !== nq) say(t, `${t.q.length} questions`);
    if (/["']/.test(JSON.stringify(t.x).replace(/^\["|","|"\]$/g, '')) || /'/.test(JSON.stringify(t.q))) say(t, 'a straight quotation mark');
    if (name === 'read' ? /[а-яё]/i.test(JSON.stringify(t)) : /[а-яё]/i.test(JSON.stringify([t.x, t.q]))) say(t, 'Russian letters');
    for (const [q, ...o] of t.q) {
      all++;
      if (!/[?…]$/.test(q)) say(t, 'no question: ' + q);
      if (o.length !== 3 || new Set(o.map(x => x.toLowerCase())).size !== 3) say(t, 'options: ' + q);
      if (new Set(o.map(x => /[.?!]$/.test(x))).size > 1) say(t, 'points at the end: ' + q);
      if (o[0].length > Math.max(o[1].length, o[2].length)) long++;
      // the right answer may not be found by its length alone
      if (o[0].length > 1.9 * Math.max(o[1].length, o[2].length) && o[0].length > 24) say(t, 'the right one is by far the longest: ' + q);
    }
  }
  for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) { const k = neu.filter(t => t.lv === lv).length; if (k !== 4) bad.push(`${name} ${lv}: ${k}`); }
  console.log(name, neu.length, 'texts,', all, 'questions; the right answer is the longest in', Math.round(100 * long / all) + '%', '(before:', Math.round(100 * was.flatMap(t => t.q).filter(([, a, b, c]) => a.length > Math.max(b.length, c.length)).length / was.flatMap(t => t.q).length) + '%)');
}
console.log(bad.length ? bad.join('\n') : 'ALL OK');
