// Проверяет задания для новых уроков. Запуск: node tasks.cjs <папка с сайтом> [A1]. Формат описан в quiz.js
const fs = require('fs'), [site, lv = 'A1'] = process.argv.slice(2), rd = f => fs.readFileSync(f, 'utf8').split('\n');
const course = new Map(rd(`${__dirname}/out/${lv}.txt`).filter(l => l && l[0] !== '#').map(l => [l.split('|')[0], l.split('|')]));
const old = rd(`${site}/bank/${lv.toLowerCase()}.js`), full = l => l.slice(0, l.lastIndexOf('=')).replace(/\[([^|\]]*)[^\]]*\]/, '$1');
const seen = new Set(old.filter(l => /\[.*\].*=/.test(l)).map(full)), has = new Set(old.filter(l => l[0] === '@').map(l => l.slice(1).trim()));
let k = '', bad = 0, n = 0; const got = {};
const err = (...x) => { bad++; console.log('!', k, ...x); };
for (const l of rd(`${__dirname}/tasks-${lv}.txt`)) {
  if (!l.trim()) continue;
  if (l[0] === '@') { k = l.slice(1); if (!course.has(k)) err('нет урока'); if (got[k] || has.has(k)) err('урок уже есть'); got[k] = { q: 0, tip: 0 }; continue; }
  if (l[0] === '!') { got[k].tip++; if (l.length > 170) err('длинное правило', l.length); continue; }
  const at = l.lastIndexOf('='), en = l.slice(0, at), ru = l.slice(at + 1), m = en.match(/\[([^\]]*)\]/g);
  if (at < 0 || !/[а-яё]/i.test(ru)) err('нет перевода', l);
  if (/[а-яё]/i.test(en)) err('русские буквы', l);
  if (!m || m.length !== 1) { err('скобки', l); continue; }
  const o = m[0].slice(1, -1).split('|');
  if (o.length !== 3) err('не три варианта', l);
  if (new Set(o.map(x => x.toLowerCase())).size !== o.length || o.some(x => !x || x !== x.trim())) err('варианты', l);
  if (seen.has(full(l))) err('фраза уже есть', full(l));
  if (!/[.!?»]$/.test(full(l)) || !/[.!?»]$/.test(ru)) err('нет точки', l);
  seen.add(full(l)); got[k].q++; n++;
}
k = '';
const later = lv > 'A2'; // в B1–C1 уроки с видом ждут, пока сайт научится их вести
for (const [key, f] of course) if (!(later && f[8]) && !has.has(key) && !(got[key] && got[key].tip === 1 && got[key].q >= 6)) err('мало заданий', key);
console.log(lv, 'уроков', Object.keys(got).length, 'заданий', n, 'ошибок', bad);
