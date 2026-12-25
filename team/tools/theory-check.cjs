// node team/tools/theory-check.cjs a1 [key,key]   what is wrong with the theory of a level and what is still missing
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '../../');
const lv = (process.argv[2] || 'a1').toUpperCase(), only = process.argv[3] ? process.argv[3].split(',') : null;
const c = vm.createContext({ console });
const src = f => fs.readFileSync(R + f, 'utf8').replace("'use strict';", '');
vm.runInContext(`${src('data.js').replace(/\blocation\b/g, '({hostname:"",search:"",origin:""})')}\n${src('course.js')}\n${src('theory.js')}\nthis.COURSE=COURSE;this.MODS=MODS;this.THEORY=THEORY;`, c);
const file = `theory/${lv.toLowerCase()}.js`;
if (fs.existsSync(R + file)) vm.runInContext(src(file), c);
const T = c.THEORY[lv] || {}, bare = x => String(x || '').replace(/[*[\]{}~]/g, '').replace(/\s+/g, ' ').trim(), norm = x => bare(x).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-zа-яё0-9' ]/gi, '').trim();
const bad = [], missing = []; let parts = 0, tasks = 0, done = 0;
const no = (k, x) => bad.push(`${k}: ${x}`), cyr = x => /[а-яё]/i.test(x), lat = x => /[a-z]/i.test(x);
for (const ls of c.COURSE[lv]) {
  const k = ls.key, t = T[k], id = k.split('.')[1];
  if (only && !only.includes(id)) continue;
  if (!t) { missing.push(id); continue; }
  done++; parts += t.parts.length;
  const rule = !!ls.rule, [lo, hi] = rule ? [3, 6] : [2, 4];
  if (t.parts.length < lo || t.parts.length > hi) no(k, `частей ${t.parts.length}`);
  if (t.ask.length < 2) no(k, 'вопросов для разогрева меньше двух');
  if (t.talk.length < 2) no(k, 'вопросов для разговора меньше двух');
  if (t.ask.some(cyr)) no(k, 'вопрос для разогрева не по-английски');
  if (rule && !t.parts.some(p => p.f && p.f.k === 'not') && t.parts.flatMap(p => p.c).filter(q => q.k === 'fix').length < 2) no(k, 'нет типичных ошибок: ни рисунка not, ни двух заданий x');
  const seen = new Set(); let n = 0;
  t.parts.forEach((p, i) => {
    const at = `${k} часть ${i + 1}`, drawn = p.f ? p.f.s.split(/[>;|]/).map(x => norm(x.replace(/^\s*[AB]:/, ''))) : [];
    if (bare(p.t).length > 52) no(at, `заголовок ${bare(p.t).length} знаков`);
    if (!p.f) no(at, 'нет рисунка');
    if (p.f && p.f.k === 'not' && p.f.s.split(';').filter(x => x.trim()).length > 3) no(at, 'в not больше трёх пар');
    if (p.x.length > 2) no(at, `строк текста ${p.x.length}`);
    for (const x of p.x) if (bare(x).length > 190) no(at, `строка текста ${bare(x).length} знаков`);
    if (!p.say && !(p.f && p.f.k === 'not')) no(at, 'нет строки «> …»');
    if (!p.c.length) no(at, 'нет задания');
    if (p.note && cyr(p.note) && !lat(p.note)) no(at, 'подсказка преподавателю не по-английски');
    for (const q of p.c) {
      n++; tasks++;
      const o = q.o.map(norm);
      if (!q.a || !q.p) no(at, `пустое задание ${JSON.stringify(q)}`);
      if (q.k === 'choose' && (new Set(o).size !== o.length || o.length > 4)) no(at, `варианты: ${q.o.join(' | ')}`);
      if (q.k === 'fix' && norm(q.p) === norm(q.a) && q.p.trim() === q.a.trim()) no(at, `ошибки нет: ${q.p}`);
      if (q.k === 'translate' && (!cyr(q.p) || cyr(q.a))) no(at, `перевод: ${q.p} = ${q.a}`);
      if (/choose|fill/.test(q.k) && !cyr(q.ru || '')) no(at, `нет перевода: ${q.p}`);
      const s = norm(/choose|fill/.test(q.k) ? q.p.replace('___', q.a) : q.a);
      if (rule && drawn.includes(s)) no(at, `предложение уже есть в рисунке: ${s}`);
      if (seen.has(s)) no(at, `повтор задания: ${s}`);
      seen.add(s);
    }
    for (const x of [p.t, ...p.x, p.say, p.ru, p.f ? p.f.s : '']) {
      if (/—/.test(x)) no(at, `длинное тире: ${x.slice(0, 60)}`);
      const m = /[a-z][а-яё]|[а-яё][a-z]/i.exec(bare(x).replace(/-/g, ' ')); if (m) no(at, `буквы двух алфавитов в одном слове: …${bare(x).slice(Math.max(0, m.index - 8), m.index + 8)}…`);
    }
  });
  if (n < (rule ? 4 : 2)) no(k, `заданий ${n}`);
}
console.log(`${lv}: уроков ${done} из ${c.COURSE[lv].length}, частей ${parts}, заданий ${tasks}`);
if (missing.length) console.log('не написаны:', missing.join(' '));
console.log(bad.length ? bad.join('\n') : 'ошибок нет');
process.exit(bad.length ? 1 : 0);
