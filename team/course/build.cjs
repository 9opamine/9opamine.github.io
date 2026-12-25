// Builds the course from src/*.txt and checks it.
// node team/course/build.cjs <folder with course.js and sets.js of the site>
const fs = require('fs'), path = require('path'), dir = __dirname, site = process.argv[2] || path.join(dir, '../..');
const LV = ['A1', 'A2', 'B1', 'B2', 'C1'], bad = [], warn = [];
const raw = fs.readFileSync(path.join(site, 'course.js'), 'utf8').match(/const PLAN_RAW = \{([\s\S]*?)\n\};/)[1];
const old = {}, oldMod = {};
for (const l of LV) {
  let m = 0; const text = raw.match(new RegExp(`(?:^|\\n)\\s*${l}: \`([\\s\\S]*?)\``))[1];
  for (const row of text.trim().split('\n')) {
    if (row[0] === '#') { m++; oldMod[`${l}#${m}`] = row.slice(2); continue; }
    const f = row.split('|'); old[`${l}.${f[0]}`] = { f, mod: `${l}#${m}` };
  }
}
const sets = new Set([...fs.readFileSync(path.join(site, 'sets.js'), 'utf8').matchAll(/^([a-zA-Z0-9 -]+)\|[^|]+\|[A-C][12]\|/gm)].map(x => x[1]));
sets.add('British and American');
const KIND = ['', 'sound', 'hear', 'read', 'write', 'review', 'check'], N = ['id', 't', 'rule', 'g', 'v', 'say', 'can', 'use', 'kind', 'err', 'role'];
const all = [], mods = [], used = {}, moved = {};
for (const l of LV) {
  let mod;
  for (const row of fs.readFileSync(path.join(dir, 'src', l + '.txt'), 'utf8').split('\n')) {
    if (!row.trim()) continue;
    if (row[0] === '#') { const [t, goal, not, src] = row.slice(2).split('|'); mod = { l, n: mods.filter(m => m.l === l).length + 1, t, goal, not, src, list: [] }; mods.push(mod); if (!src) bad.push('module without source ' + t); continue; }
    const f = row.slice(1).split('|'); let x = {};
    if (row[0] === '=') {
      const o = old[`${l}.${f[0]}`]; if (!o) { bad.push('no old lesson ' + l + '.' + f[0]); continue; }
      N.slice(0, 8).forEach((k, i) => x[k] = o.f[i] || ''); x.kind = ''; x.err = f[1]; x.role = f[2]; x.old = o.mod;
      for (const e of f.slice(3)) { const [, k, add, v] = e.match(/^(\w+)(\+?)=(.*)$/); x[k] = add ? x[k] + '; ' + v : v; x.edited = true; }
      (moved[o.mod] ||= {})[`${mod.n}`] = (moved[o.mod][mod.n] || 0) + 1;
    } else { if (f.length !== 11) bad.push(`${l}.${f[0]}: ${f.length} fields`); N.forEach((k, i) => x[k] = (f[i] || '').trim()); if (old[`${l}.${x.id}`]) bad.push('key taken ' + l + '.' + x.id); }
    x.key = `${l}.${x.id}`; x.l = l; x.mod = mod; mod.list.push(x); all.push(x);
  }
}
const by = {}; for (const x of all) { if (by[x.key]) bad.push('double key ' + x.key); by[x.key] = x; }
for (const k in old) if (!by[k]) bad.push('lost old key ' + k);
// new sets come first in their lessons, old sets that nobody used are put to work
const rows = f => fs.readFileSync(path.join(dir, f), 'utf8').trim().split('\n').map(r => r.split('|')), fresh = rows('words.txt');
const put = (set, keys, front) => { for (const k of keys.split(' ')) { const x = by[k]; if (!x) { bad.push(set + ': no lesson ' + k); continue; } const v = x.v.split(', ').filter(s => s !== set); x.v = (front ? [set, ...v].slice(0, 3) : [...v.slice(0, 2), set]).join(', '); } };
for (const [n, , , , k] of [...fresh].reverse()) { if (sets.has(n)) bad.push('set exists ' + n); put(n, k, true); }
for (const [n, k] of rows('reuse.txt')) put(n, k, false);
const titles = {}, says = {};
for (const x of all) {
  for (const k of ['t', 'g', 'v', 'say', 'can', 'err', 'role']) if (!x[k]) bad.push(`${x.key}: empty ${k}`);
  if (!KIND.includes(x.kind)) bad.push(`${x.key}: kind ${x.kind}`);
  if (x.kind && x.rule) bad.push(`${x.key}: rule and kind`);
  if (/[^cwtms]/.test(x.use)) bad.push(`${x.key}: aims ${x.use}`);
  if (x.say.split('=').length !== 2) bad.push(`${x.key}: say`);
  if (!x.err.split('; ').every(e => e.includes('>'))) warn.push(`${x.key}: err ${x.err}`);
  for (const e of x.err.split('; ')) { const [a, b] = e.split('>'); if (b && a.trim() === b.trim()) bad.push(`${x.key}: same pair ${e}`); }
  if (x.g.length > 330) warn.push(`${x.key}: g ${x.g.length}`);
  if (/[а-яё]/i.test(x.g)) bad.push(`${x.key}: Russian in g`);
  if (/!/.test(x.t + x.can)) x.old || warn.push(`${x.key}: exclamation`);
  if (!x.old && / (ты|я) [а-яё]+л(а)?(ся|ась)?\b/i.test(x.say)) warn.push(`${x.key}: gender ${x.say}`);
  if (titles[x.l + x.t]) warn.push(`${x.key}: title like ${titles[x.l + x.t]}`); titles[x.l + x.t] = x.key;
  const s = x.say.split('=')[0]; if (says[s]) warn.push(`${x.key}: phrase like ${says[s]}`); says[s] = x.key;
  for (const v of x.v.split(',').map(s => s.trim())) if (!sets.has(v)) (used[v] ||= []).push(x.key);
}
for (const m of mods) if (m.list.length < 6 || m.list.length > 8) warn.push(`${m.l}#${m.n}: ${m.list.length} lessons`);
// way: core = everybody, aim = only if the aim of the student matches
const BASIC = ['A2.clinic', 'A2.city', 'A2.return', 'A2.phone', 'A2.study', 'A2.house-rules'];
for (const x of all) x.way = x.rule || x.kind || x.l === 'A1' || BASIC.includes(x.key) || !x.use || x.use.includes('c') || x.use.length > 3 ? 'core' : 'aim';
// back: rules to bring back in the warm-up, further and further away, and the same rule one level lower
const rules = all.filter(x => x.rule);
for (const x of all) {
  const before = rules.filter(r => all.indexOf(r) < all.indexOf(x)), b = [2, 6, 15].map(d => before[before.length - d]).filter(Boolean).map(r => r.key);
  const low = LV.slice(0, LV.indexOf(x.l)).reverse().map(l => by[`${l}.${x.id}`]).find(r => r && r.rule && x.rule);
  x.back = [...new Set([...(low ? [low.key] : []), ...b])].slice(0, 4);
}
// coverage of two grammar books
const cov = { M: new Set, H: new Set };
for (const r of fs.readFileSync(path.join(dir, 'cover.txt'), 'utf8').split('\n')) {
  const m = r.match(/^([MH]) (\d+)(?:-(\d+))? (.+)$/); if (!m) continue;
  for (const k of m[4].split(' ')) if (!by[k]) bad.push('cover: no lesson ' + k);
  for (let i = +m[2]; i <= +(m[3] || m[2]); i++) cov[m[1]].add(i);
}
for (let i = 1; i <= 145; i++) cov.M.has(i) || bad.push('Murphy unit ' + i);
for (let i = 1; i <= 100; i++) cov.H.has(i) || bad.push('Hewings unit ' + i);
const words = fs.existsSync(path.join(dir, 'words.txt')) ? Object.fromEntries(fs.readFileSync(path.join(dir, 'words.txt'), 'utf8').trim().split('\n').map(r => { const [n, , , w] = r.split('|'); return [n, w.split(', ')]; })) : {};
for (const v in used) { if (!words[v]) bad.push(`new set without words: ${v} (${used[v].join(' ')})`); else if (words[v].length < 15 || words[v].length > 25) bad.push(`${v}: ${words[v].length} words`); }
for (const v in words) if (!used[v]) warn.push('set not used ' + v);
// output
fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
const NAMES = Object.fromEntries(fs.readFileSync(path.join(dir, 'names.txt'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => [l.split('|')[0], l.split('|')[1].split(' ')]));
for (const l in NAMES) if (NAMES[l].length !== mods.filter(m => m.l === l).length || new Set(NAMES[l]).size !== NAMES[l].length) throw Error('names of modules ' + l);
const named = m => NAMES[m.l] ? ' | ' + NAMES[m.l][mods.filter(x => x.l === m.l).indexOf(m)] : '';
for (const l of LV) fs.writeFileSync(path.join(dir, 'out', l + '.txt'), mods.filter(m => m.l === l).map(m => `# ${m.t}${named(m)}\n` + m.list.map(x => [x.id, x.t, x.rule, x.g, x.v, x.say, x.can, x.use, x.kind, x.err, x.back.join(' '), x.role, x.way].join('|')).join('\n')).join('\n') + '\n');
fs.writeFileSync(path.join(dir, 'out/modules.txt'), mods.map(m => `${m.l}#${m.n}|${m.t}|${m.goal}|${m.not}|${m.src}`).join('\n') + '\n');
fs.writeFileSync(path.join(dir, 'out/moved.txt'), Object.keys(moved).map(k => `${k} ${oldMod[k]} -> ${Object.entries(moved[k]).map(([n, c]) => `${k.slice(0, 3)}${n} (${c})`).join(', ')}`).join('\n') + '\n');
fs.writeFileSync(path.join(dir, 'out/new.txt'), all.filter(x => !x.old).map(x => `${x.key}|${x.kind || (x.rule ? 'rule' : 'say')}|${x.t}`).join('\n') + '\n');
const cnt = (a, f) => a.reduce((o, x) => (o[f(x)] = (o[f(x)] || 0) + 1, o), {});
console.log('lessons', all.length, cnt(all, x => x.l), 'modules', mods.length, cnt(mods, m => m.l));
console.log('kinds', cnt(all, x => x.kind || (x.rule ? 'rule' : 'say')), 'old', all.filter(x => x.old).length, 'old with new text', all.filter(x => x.edited).length);
for (const a of 'cwtms') console.log('aim', a, all.filter(x => x.way === 'core' || x.use.includes(a)).length);
console.log('core', all.filter(x => x.way === 'core').length, 'extra fields max', Math.max(...all.map(x => (x.err + x.role + x.back + x.mod.not).length)));
console.log('BAD', bad.length, bad.join('\n')); console.log('WARN', warn.length, warn.slice(0, 40).join('\n'));
process.exit(bad.length ? 1 : 0);
