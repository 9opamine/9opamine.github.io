// Слова в верных ответах, которых не было ни в этом уроке, ни раньше. Запуск: node early.cjs <папка с сайтом> A1
const fs = require('fs'), [site, lv = 'A1'] = process.argv.slice(2), rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : [], LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const words = s => s.toLowerCase().replace(/[’]/g, "'").match(/[a-z]+/g) || [], known = new Set('a an the and or but of to in on at for from with by is am are was were be been do does did have has had not no yes i you he she it we they me him her us them my your his its our their this that these those who what where when why how mr mrs re ve ll don doesn didn isn aren wasn weren won couldn shouldn wouldn hasn haven t s d m'.split(' '));
const IRR = {}; for (const l of rd(`${site}/data.js`)) for (const m of l.matchAll(/\ba: ?'([a-z]+)', ?b: ?'([a-z/]+)', ?c: ?'([a-z/]+)'/g)) for (const f of `${m[2]}/${m[3]}`.split('/')) IRR[f] = m[1];
const stems = w => [w, IRR[w], w.replace(/ies$|ied$|ier$|iest$|ily$/, 'y'), w.replace(/(es|ed|er|est|ing|ly|s|d|r)$/, ''), w.replace(/(ed|er|est|ing|es)$/, 'e'), w.replace(/([a-z])\1(ed|er|est|ing)$/, '$1')].filter(Boolean);
const sets = new Map([...rd(`${site}/sets.js`), ...rd(`${__dirname}/out/sets.txt`)].filter(l => l.split('|').length === 4).map(l => [l.split('|')[0], l.split('|')[3].split(';').map(x => x.split('=')[0]).join(' ')]));
let n = 0;
for (const l of LV.slice(0, LV.indexOf(lv) + 1)) {
  const T = {}; let k = '';
  for (const f of [`${site}/bank/${l.toLowerCase()}.js`, `${__dirname}/tasks-${l}.txt`]) for (const r of rd(f)) if (r[0] === '@') T[k = r.slice(1).trim()] = { own: f.includes('tasks-'), q: [] }; else if (T[k] && /\[.*\].*=/.test(r)) T[k].q.push(r.slice(0, r.lastIndexOf('=')).replace(/\[([^|\]]*)[^\]]*\]/, '$1'));
  rd(`${__dirname}/out/${l}.txt`).filter(r => r && r[0] !== '#').forEach((r, i) => {
    const f = r.split('|'), t = T[f[0]] || { q: [] };
    for (const w of words([f[2], f[3], f[4].split(',').map(x => sets.get(x.trim()) || '').join(' '), f[5].split('=')[0], f[9], f[11]].join(' '))) stems(w).forEach(x => known.add(x));
    const miss = [];
    for (const q of t.q) { const names = new Set((q.match(/(?<=[a-z,] )[A-Z][a-z]+/g) || []).map(x => x.toLowerCase())); for (const w of words(q)) if (!names.has(w) && !stems(w).some(x => known.has(x))) miss.push(w); }
    if (l === lv && t.own && miss.length) { console.log(i + 1, f[0], [...new Set(miss)].join(' ')); n += new Set(miss).size; }
    for (const q of t.q) for (const w of words(q)) stems(w).forEach(x => known.add(x));
  });
}
console.log(lv, 'новых слов', n);
