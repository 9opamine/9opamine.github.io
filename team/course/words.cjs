// Собирает новые наборы слов в формате sets.js. Запуск: node words.cjs <папка с sets.js>. Пишет out/sets.txt
const fs = require('fs'), R = f => fs.readFileSync(__dirname + '/' + f, 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|'));
const ru = new Map(R('words-ru.txt').map(x => [x[0], x[1].split(';').map(w => w.trim())])), out = [], old = fs.readFileSync(process.argv[2] + '/sets.js', 'utf8');
let bad = 0, n = 0;
const err = (...x) => { bad++; console.log('!', ...x); };
for (const [name, lv, t, words] of R('words.txt')) {
  const w = words.split(',').map(x => x.trim().replace(/'/g, '’')), r = ru.get(name) || [];
  ru.delete(name);
  if (w.length !== r.length) { err(name, 'слов', w.length, 'переводов', r.length); w.forEach((x, i) => console.log('   ', x, '=', r[i])); continue; }
  if (r.some(x => !/[а-яё]/i.test(x) || /[a-z=|]/i.test(x))) err(name, 'перевод', r.find(x => !/[а-яё]/i.test(x) || /[a-z=|]/i.test(x)));
  if (new Set(w).size !== w.length) err(name, 'слово дважды');
  const d = r.filter((x, i) => r.indexOf(x) !== i); if (d.length) err(name, 'одинаковый перевод', d.join(' / '));
  if (old.includes('\n' + name + '|')) err(name, 'такое имя уже есть');
  n += w.length;
  out.push([name, t, lv, w.map((x, i) => x + '=' + r[i]).join(';')].join('|'));
}
for (const k of ru.keys()) err('лишний набор', k);
fs.writeFileSync(__dirname + '/out/sets.txt', out.join('\n') + '\n');
console.log('наборов', out.length, 'слов', n, 'ошибок', bad);
