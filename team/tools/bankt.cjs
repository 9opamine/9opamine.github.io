// checks the bank of exercises: every lesson has some, every line can be read, the options differ, words are counted
const vm = require('vm'), fs = require('fs'), R = '/home/user/9opamine.github.io/';
const c = vm.createContext({ console });
vm.runInContext(['data.js', 'course.js'].map(f => fs.readFileSync(R + f, 'utf8').replace("'use strict';", '')).join('\n') + ';this.M=MODS;this.C=COURSE;this.B={};function bank(l,t){B[l]=t}', c);
let all = 0, bad = 0;
const err = (...x) => { bad++; console.log('!', ...x); };
for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) {
  vm.runInContext(fs.readFileSync(R + 'bank/' + lv.toLowerCase() + '.js', 'utf8'), c);
  const keys = new Set(c.C[lv].map(x => x.key.slice(3))), got = {}, seen = new Set();
  let k = '';
  for (const l of c.B[lv].split('\n')) {
    if (!l.trim()) continue;
    if (l[0] === '@') { k = l.slice(1).trim(); if (!keys.has(k)) err(lv, 'no such lesson', k); if (got[k]) err(lv, 'twice', k); got[k] = { q: 0, tip: 0 }; continue; }
    if (l[0] === '!') { got[k].tip++; if (l.length > 170) err(lv, k, 'long tip', l.length); continue; }
    const at = l.lastIndexOf('='), en = l.slice(0, at), ru = l.slice(at + 1), m = en.match(/\[([^\]]*)\]/g);
    if (at < 0 || !/[а-яё]/i.test(ru)) err(lv, k, 'no translation', l);
    if (/[а-яё]/i.test(en)) err(lv, k, 'cyrillic in English', l);
    if (!m || m.length !== 1) { err(lv, k, 'brackets', l); continue; }
    const o = m[0].slice(1, -1).split('|');
    if (o.length < 3 && !/a-an/.test(k)) if (o.length < 2) err(lv, k, 'options', l);
    if (new Set(o.map(x => x.toLowerCase())).size !== o.length) err(lv, k, 'same options', l);
    if (o.some(x => x !== x.trim() || !x)) err(lv, k, 'spaces', l);
    const full = en.replace(/\[([^|\]]*)[^\]]*\]/, '$1');
    if (seen.has(full)) err(lv, k, 'sentence twice', full);
    seen.add(full);
    if (!/[.!?»]$/.test(full) && !/Nina$/.test(full)) err(lv, k, 'no end', l);
    if (!/[.!?»…]$/.test(ru) && !/Нина$/.test(ru) && !/example\.com\.$/.test(ru)) err(lv, k, 'no end ru', l);
    got[k].q++;
    all++;
  }
  for (const x of c.C[lv]) { const g = got[x.key.slice(3)]; if (!g) err(lv, 'empty', x.key); else { if (!g.tip) err(lv, 'no tip', x.key); if (g.q < (x.rule ? 6 : 5)) err(lv, 'few', x.key, g.q); } }
  console.log(lv, Object.keys(got).length, 'lessons', Object.values(got).reduce((a, x) => a + x.q, 0), 'exercises');
}
console.log('all', all, 'bad', bad);
