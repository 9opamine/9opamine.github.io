// Writes forms/<level>.js, the material of the 153 lessons with a shape of their own, from the files *.txt of this folder.
//   node team/course/forms-js.cjs            only forms/
//   node team/course/forms-js.cjs --lessons  and, once, the lines of these lessons in course.js and their sentences in bank/
const fs = require('fs'), path = require('path');
const D = __dirname, R = path.join(D, '../..'), rd = f => fs.readFileSync(path.join(D, f), 'utf8'), LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const FILES = ['write', 'read', 'hear', 'sound', 'review', 'check'], all = {};
const opts = x => { const m = /^(.*?)\s*\[([^\]]+)\]$/.exec(x); if (!m) throw new Error('question: ' + x); return { q: m[1], o: m[2].split('|') }; };
for (const f of FILES) for (const part of rd(f + '.txt').split(/^@/m).slice(1)) {
  const [head, ...rows] = part.trim().split('\n'), key = head.trim(), x = { f, lv: key.slice(0, 2) };
  let last = null;
  const push = (k, v) => { (x[k] = x[k] || []).push(v); last = v; };
  for (const row of rows) {
    if (!row.trim() || row[0] === '#') continue;
    const i = row.indexOf(' '), c = row.slice(0, i), v = row.slice(i + 1).trim(), P = v.split('|').map(y => y.trim());
    if (c === 'g' || c === 'n' || c === 'b' || c === 'w' || c === 'z') x[c] = v;
    else if (c === '=') { if (last && f === 'write') last.ru = v; }
    else if (c === 'q1' || c === 'q2' || c === 'q3') push(c, opts(v));
    else if (f === 'write') c === 'm' ? push('x', { m: v }) : c === 'p' ? push('p', P) : push(c, v);
    else if (f === 'read') c === 'h' ? push('x', { h: v }) : c === 'm' ? push('x', { m: v }) : c === 'v' ? push('v', v.split('=')) : push(c, v);
    else if (f === 'hear') c === 'm' ? push('x', [v.slice(0, v.indexOf(':')), v.slice(v.indexOf(':') + 1).trim()]) : c === 'v' ? push('v', v.split('=')) : c === 'a' || c === 'l' ? push(c, P) : push(c, v);
    else if (f === 'sound') { if (c === 'u') { const k = v.indexOf('|'); push('u', { say: v.slice(0, k), ...opts(v.slice(k + 1)) }); } else if (c === 'p') push('p', P); else if (c === 'y') push('y', v.split('=')); else if (c === 'x') x.i = P.map(y => y.split('=')[0]); else push(c, v); }
    else if (f === 'review') { if (c === 'k') x.k = v.split(' '); else if (c === 's') push('s', P); else if (c === 'x') { const k = v.indexOf('|'); x.i = [v.slice(0, k), v.slice(k + 1)]; } else if (c === 'f') x.e = v; else throw new Error(row); }
    else if (f === 'check') {
      if (c === 'p') push('p', { t: P[0], min: +P[1], r: P[2], o: P[3], q: [], e: [] });
      else if ('qe'.includes(c)) x.p[x.p.length - 1][c].push(v);
      else if (c === 'i') (x.p[x.p.length - 1].i = x.p[x.p.length - 1].i || []).push(v);
      else if (c === 'h') push('h', v.split('=')); else if (c === 'c') push('c', P); else if (c === 'o') x.o = v; else push(c, v);
    }
  }
  if (all[key]) throw new Error('twice: ' + key);
  all[key] = x;
}
fs.mkdirSync(path.join(R, 'forms'), { recursive: true });
for (const lv of LV) {
  const mine = Object.keys(all).filter(k => k.startsWith(lv + '.'));
  fs.writeFileSync(path.join(R, 'forms', lv.toLowerCase() + '.js'), `'use strict';\n// The lessons of ${lv} with a shape of their own. Written by team/course/forms-js.cjs out of team/course/*.txt: change it there\nforms('${lv}', {\n${mine.map(k => `'${k.slice(3)}': ${JSON.stringify(all[k])}`).join(',\n')}\n});\n`);
  console.log(lv, mine.length);
}
if (process.argv.includes('--lessons')) {
  let src = fs.readFileSync(path.join(R, 'course.js'), 'utf8');
  for (const lv of LV) {
    const a = src.indexOf(`${lv}: \``) + lv.length + 3, b = src.indexOf('`', a), rows = src.slice(a, b).split('\n'), out = rd(`out/${lv}.txt`).trim().split('\n');
    let mod = '', prev = '', n = 0;
    // a lesson stands after the one it follows in the programme; the first of a module stands under its name
    for (const line of out) {
      if (line.startsWith('#')) { mod = line.split('|').pop().trim(); prev = ''; continue; }
      const p = line.split('|'), id = p[0];
      if (rows.some(r => r.startsWith(id + '|'))) { prev = id; continue; }
      if (!FILES.includes(p[8])) { console.log('left out:', lv, id, p[8]); continue; }
      if (!all[`${lv}.${id}`]) throw new Error('no material: ' + id);
      const at = prev ? rows.findIndex(r => r.startsWith(prev + '|')) : rows.findIndex(r => /^#/.test(r) && r.split('|').pop().trim() === mod);
      if (at < 0) throw new Error(`no place: ${lv} ${mod} ${prev} ${id}`);
      rows.splice(at + 1, 0, p.slice(0, 9).join('|'));
      prev = id; n++;
    }
    src = src.slice(0, a) + rows.join('\n') + src.slice(b);
    // the sentences
    const file = path.join(R, 'bank', lv.toLowerCase() + '.js');
    let bank = fs.readFileSync(file, 'utf8');
    const T = rd(`tasks-${lv}.txt`).split(/^@/m).slice(1).filter(x => all[`${lv}.${x.split('\n')[0].trim()}`] && !bank.includes(`\n@${x.split('\n')[0].trim()}\n`)).map(x => '@' + x.trim());
    const end = bank.lastIndexOf('`');
    bank = bank.slice(0, end).trimEnd() + '\n' + T.join('\n') + '\n' + bank.slice(end);
    fs.writeFileSync(file, bank);
    console.log(lv, 'lessons', n, 'sets of sentences', T.length);
  }
  fs.writeFileSync(path.join(R, 'course.js'), src);
}
