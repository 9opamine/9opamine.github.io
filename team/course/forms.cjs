// Проверяет материал уроков всех уроков с видом: node team/course/forms.cjs. Формат описан в начале write, review, read, hear, sound и check.txt
const fs = require('fs'), rd = f => fs.readFileSync(`${__dirname}/${f}`, 'utf8').split('\n');
const C = new Map(); let bad = 0, n = 0;
for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) for (const l of rd(`out/${lv}.txt`)) { const f = l.split('|'); if (l[0] !== '#' && f.length > 5) C.set(`${lv}.${f[0]}`, { i: n++, kind: f[8] }); }
const tasks = new Set(); for (const lv of ['A1', 'A2', 'B1', 'B2', 'C1']) for (const l of rd(`tasks-${lv}.txt`)) if (l[0] === '@') tasks.add(`${lv}.${l.slice(1)}`);
const read = (f, tr) => { const m = new Map(); let k, was = ''; for (const l of rd(f)) { if (!l.trim() || l[0] === '#') continue; if (l[0] === '@') { k = l.slice(1); if (m.has(k)) err(k, 'дважды'); m.set(k, {}); } else { if (!/^([a-z=]|q[123]) \S/.test(l)) err(k, 'строка', l); if (tr && /^[msxf]/.test(was) !== (l[0] === '=')) err(k, 'перевод', l); if (l[0] === '=' && !/[а-яё]/i.test(l)) err(k, 'перевод не по-русски', l); const c = l.split(' ')[0]; (m.get(k)[c] ||= []).push(l.slice(c.length + 1)); } was = l; } return m; };
const err = (...x) => { bad++; console.log('!', ...x); }, ru = x => /[а-яё]/i.test(x), cnt = (d, c) => (d[c] || []).length;
const between = (k, d, c, a, b) => { if (cnt(d, c) < a || cnt(d, c) > b) err(k, c, 'строк', cnt(d, c)); };
const W = read('write.txt', 1), R = read('review.txt', 1), T = read('read.txt'), H = read('hear.txt'), S = read('sound.txt'), K = read('check.txt');
for (const [kind, M] of [['write', W], ['review', R], ['read', T], ['hear', H], ['sound', S], ['check', K]]) {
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
const words = d => (d.m.join(' ').match(/[A-Za-z0-9][\w'’.,:-]*/g) || []).length;
for (const M of [T, H]) for (const [k, d] of M) {
  between(k, d, 'g', 1, 1); between(k, d, 'b', 1, 1); between(k, d, 'm', 1, 60); between(k, d, 'v', 3, 12); between(k, d, 'q1', 1, 1); between(k, d, 'q2', 3, 6); between(k, d, 'q3', 1, 4); between(k, d, 'd', 2, 2);
  for (const x of [...d.g, ...d.b]) if (!ru(x)) err(k, 'нужен русский', x);
  const text = d.m.join(' ').toLowerCase();
  for (const x of d.v) { const [e, r] = x.split('='); if (!r || ru(e) || !ru(r)) err(k, 'слово', x); }
  for (const q of ['q1', 'q2', 'q3']) for (const x of d[q]) { const o = (x.match(/\[([^\]]*)\]$/) || [])[1]; if (!o || ru(x)) { err(k, 'вопрос', x); continue; } const y = o.split('|'); if (y.length !== 3 || new Set(y.map(z => z.toLowerCase())).size !== 3 || y.some(z => !z || z !== z.trim())) err(k, 'варианты', x); }
  for (const x of [...d.d, ...(d.h || [])]) if (ru(x)) err(k, 'русские буквы', x);
  if (M === T) { between(k, d, 'h', 1, 8); for (const x of d.m) if (ru(x)) err(k, 'русские буквы', x); continue; }
  between(k, d, 'a', 1, 6); between(k, d, 'l', 2, 3);
  const A = d.a.map(x => x.split('|')), names = A.map(x => x[0]), used = new Set();
  for (const x of A) if (x.length !== 4 || !/^[mf]$/.test(x[1]) || !/^(slow|calm|fast)$/.test(x[2])) err(k, 'голос', x.join('|'));
  const first = names.map(n => n.replace(/^(Mr|Mrs|Ms|Dr) /, '')[0]); if (new Set(first).size !== first.length) err(k, 'имена на одну букву', names.join(', '));
  for (const x of d.m) { const n = x.slice(0, x.indexOf(':')); if (!names.includes(n)) err(k, 'кто говорит?', x); used.add(n); if (ru(x.replace(/\[[^\]]*\]/g, ''))) err(k, 'русские буквы', x); }
  for (const n of names) if (!used.has(n)) err(k, 'молчит', n);
  for (const x of d.l) { const [e, r] = x.split('|'); if (!r || !ru(r)) err(k, 'трудное место', x); if (!text.includes(e.toLowerCase().replace(/[.?!,]$/, ''))) err(k, 'нет в записи', e); }
}
if (process.argv[2]) for (const [n, M] of [['чтение', T], ['аудирование', H]]) console.log(n, [...M].map(([k, d]) => `${k} ${words(d)}`).join(', '));
const three = (k, x) => { const o = (x.match(/\[([^\]]*)\]$/) || [])[1], y = o ? o.split('|') : []; if (y.length !== 3 || new Set(y.map(z => z.toLowerCase())).size !== 3 || y.some(z => !z || z !== z.trim())) err(k, 'варианты', x); };
const pair = (k, x) => { const at = x.lastIndexOf('='); if (at < 1 || ru(x.slice(0, at)) || !ru(x.slice(at + 1))) err(k, 'фраза и перевод', x); };
for (const [k, d] of S) {
  between(k, d, 'g', 1, 1); between(k, d, 'r', 3, 4); between(k, d, 'p', 4, 8); between(k, d, 'u', 6, 6); between(k, d, 'y', 6, 6); between(k, d, 'z', 1, 1); between(k, d, 'x', 1, 1);
  for (const x of [...d.g, ...d.r]) if (!ru(x)) err(k, 'нужен русский', x);
  for (const x of d.p) if (x.split('|').length !== 2) err(k, 'пара', x);
  for (const x of d.u) { three(k, x); if (ru(x) || !/^(\[[^\]]+\] )?[^|]+\|[^|]+\? \[/.test(x)) err(k, 'слушаем', x); }
  for (const x of d.y) { pair(k, x); if (!/[A-Z]{2}/.test(x)) err(k, 'нет ударения', x); if (x.split('=')[0].includes('|')) err(k, 'черта в фразе', x); }
  if (ru(d.z[0])) err(k, 'русские буквы', d.z[0]);
  const [r, e] = d.x[0].split('|'); if (!ru(r) || !e) err(k, 'игра', d.x[0]); else pair(k, e);
}
for (const [k, d] of K) {
  between(k, d, 'g', 1, 1); between(k, d, 'p', 4, 4); between(k, d, '=', 4, 4); between(k, d, 'q', 12, 24); between(k, d, 'e', 8, 8); between(k, d, 'h', 4, 5); between(k, d, 'c', 4, 4); between(k, d, 'o', 1, 1); between(k, d, 'r', 3, 3);
  let m = 0; for (const x of d.p) { const f = x.split('|'); if (f.length !== 4 || !ru(f[0]) || ru(f[2] + f[3]) || !(+f[1] > 0)) err(k, 'часть', x); m += +f[1]; } if (m < 20 || m > 35) err(k, 'минут', m);
  for (const x of [...d.q, ...d.e, ...(d.i || [])]) if (ru(x)) err(k, 'русские буквы', x);
  for (const x of [...d.h, ...d.o]) pair(k, x);
  for (const x of d.c) if (x.split('|').length !== 3) err(k, 'на что смотреть', x);
}
console.log('звуки', S.size, 'итоговые', K.size, 'чтение', T.size, 'аудирование', H.size, 'письмо', W.size, 'повторение', R.size, 'ошибок', bad);
