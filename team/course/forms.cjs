// Проверяет материал уроков письма и повторения: node team/course/forms.cjs. Формат описан в начале write.txt и review.txt
const fs = require('fs'), rd = f => fs.readFileSync(`${__dirname}/${f}`, 'utf8').split('\n');
const C = new Map(); let bad = 0, n = 0;
for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) for (const l of rd(`out/${lv}.txt`)) { const f = l.split('|'); if (l[0] !== '#' && f.length > 5) C.set(`${lv}.${f[0]}`, { i: n++, kind: f[8] }); }
const tasks = new Set(); for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) for (const l of rd(`tasks-${lv}.txt`)) if (l[0] === '@') tasks.add(`${lv}.${l.slice(1)}`);
const read = f => { const m = new Map(); let k, was = ''; for (const l of rd(f)) { if (!l.trim() || l[0] === '#') continue; if (l[0] === '@') { k = l.slice(1); if (m.has(k)) err(k, 'дважды'); m.set(k, {}); } else { if (!/^[a-z=] \S/.test(l)) err(k, 'строка', l); if (/^[msxf]/.test(was) !== (l[0] === '=')) err(k, 'перевод', l); if (l[0] === '=' && !/[а-яё]/i.test(l)) err(k, 'перевод не по-русски', l); (m.get(k)[l[0]] ||= []).push(l.slice(2)); } was = l; } return m; };
const err = (...x) => { bad++; console.log('!', ...x); }, ru = x => /[а-яё]/i.test(x), cnt = (d, c) => (d[c] || []).length;
const between = (k, d, c, a, b) => { if (cnt(d, c) < a || cnt(d, c) > b) err(k, c, 'строк', cnt(d, c)); };
const W = read('write.txt'), R = read('review.txt');
for (const [kind, M] of [['write', W], ['review', R]]) {
  for (const [k, x] of C) if (x.kind === kind && !M.has(k)) err(k, 'нет материала');
  for (const k of M.keys()) { if (!C.has(k) || C.get(k).kind !== kind) err(k, 'не тот урок'); if (!tasks.has(k)) err(k, 'нет заданий'); }
}
for (const [k, d] of W) {
  between(k, d, 'n', 1, 1); between(k, d, 'g', 1, 1); between(k, d, 'm', 1, 30); between(k, d, 'p', 3, 5); between(k, d, 'w', 1, 1); between(k, d, 'c', 3, 4);
  const [a, b] = d.n[0].split('-').map(Number), w = (d.m.join(' ').match(/[A-Za-z0-9][\w'’.,:-]*/g) || []).length;
  if (w < a || w > b * 1.05) err(k, 'слов в образце', w, 'а просим', d.n[0]);
  for (const x of [...d.m, ...(d.t || [])]) if (ru(x)) err(k, 'русские буквы', x);
  for (const x of d.p) { const [r, e] = x.split('|'); if (!e || !ru(r) || ru(e)) err(k, 'план', x); }
  for (const x of [...d.g, ...d.w, ...d.c]) if (!ru(x)) err(k, 'нужен русский', x);
}
for (const [k, d] of R) {
  between(k, d, 'k', 1, 1); between(k, d, 'g', 1, 1); between(k, d, 's', 4, 5); between(k, d, 'x', 1, 2); between(k, d, 'f', 1, 1);
  for (const x of [...d.s, ...d.x]) { const [r, e] = x.split('|'); if (!e || !ru(r) || ru(e)) err(k, 'сцена', x); }
  if (d.k[0] !== '*') for (const y of d.k[0].split(' ')) { const q = y.includes('.') ? y : `${k.slice(0, 2)}.${y}`, z = C.get(q); if (!z) err(k, 'нет урока', y); else if (z.kind) err(k, 'урок с видом', y); else if (z.i > C.get(k).i) err(k, 'ещё не проходили', y); }
}
console.log('письмо', W.size, 'повторение', R.size, 'ошибок', bad);
