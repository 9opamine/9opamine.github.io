'use strict';
// The homework after a lesson: about twenty minutes in five to nine tasks. Every task is one sheet (hw.js) with four to twenty lines on it. They are
// made of the words, the mistakes and the grammar of this very lesson, and they are other ones each time. The answers are kept, so it can
// be done in pieces; the teacher gets the results with the next lesson.

const MIN_WORDS = { A0: 30, A1: 40, A2: 60, B1: 80, B2: 100, C1: 120 };
const hasRu = x => /[а-яё]/i.test(x), nWords = x => (String(x || '').match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []).length;

// ---------- the material, checked: what cannot work is left out and filled from the lesson itself ----------
const HOLE = /\{([^{}|]+)(?:\|([^{}]*))?\}/g;
const HELPERS = /^(?:would|could|should|might|must|will|shall|have|has|had|been|being|were|was|does|did|don['’]t|didn['’]t|doesn['’]t|when|while|that|than|with|from|into|this|there|they|what|where|which|because)$/i;
// said to a man only: «ты потерял», «выбрал бы ты»
const MANLY = /(?:^|[^а-яё])ты(?:\s+[а-яё-]+){0,2}\s+[а-яё]+л(?:ся)?(?![а-яё])|[а-яё]+л(?:ся)?\s+(?:бы\s+)?ты(?![а-яё])/i;
function tidyWork(j) {
  const s = (v, n = 200) => String(v == null ? '' : v).replace(/\s+/g, ' ').replace(/\s?—\s?/g, ' – ').trim().slice(0, n), a = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], o = v => v && typeof v === 'object' ? v : {};
  const en = v => { const x = s(v); return x && !hasRu(x) ? x : ''; }, w = {}, seen = new Set(), once = x => { const k = norm(x); if (!k || seen.has(k)) return false; seen.add(k); return true; };
  // a hint must not give the answer away: the small words of grammar may be named, unless they are the answer themselves, and one word of a whole sentence
  const tip = (x, right = x.en) => { const t = s(x.tip, 160), W = wordsIn(s(right)).map(y => y.w), big = W.filter(y => y.length > 3 && !HELPERS.test(y)), told = (big.length ? big : W.length < 4 ? W : []).filter(y => new RegExp(`\\b${y.replace(/[^A-Za-z]/g, '.')}\\b`, 'i').test(t)).length; return hasRu(t) && told <= (W.length > 3 ? 1 : 0) ? t : ''; };
  j = o(j);
  w.words = a(j.words, 14).map(x => ({ en: en(o(x).en).replace(/[.!?]+$/, ''), ru: s(o(x).ru, 90), ex: en(o(x).ex) })).filter(x => x.en && x.ru && x.en.length < 40 && once(x.en)).slice(0, 12);
  w.fix = a(j.fix, 8).map(o).map(x => ({ said: en(x.said), en: en(x.en), tip: s(x.tip, 160) })).filter(x => { const n = nWords(x.en); return x.said && n > 2 && n < 13 && norm(x.said) !== norm(x.en) && near(x.said, x.en) * 2 >= n && once(x.en); }).map(x => ({ ...x, tip: hasRu(x.tip) ? x.tip : '' })).slice(0, 5);
  w.gap = a(j.gap, 14).map(o).map(x => { const r = en(x.right), no = a(x.wrong, 3).map(en).filter(y => y && norm(y) !== norm(r)).filter((y, i, L) => L.findIndex(z => norm(z) === norm(y)) === i).slice(0, 2), A = String(x.a || '').replace(/\s+/g, ' ').slice(0, 120), Z = String(x.z || '').replace(/\s+/g, ' ').slice(0, 120); return { a: A.trimStart() && !/\s$/.test(A) ? `${A.trimStart()} ` : A.trimStart(), z: Z && !/^[\s.,!?’']/.test(Z) ? ` ${Z.trimEnd()}` : Z.trimEnd(), right: r, wrong: no, ru: s(x.ru), tip: tip(x, r) }; }).filter(x => x.right && x.wrong.length && !hasRu(x.a + x.z) && !/_{2}/.test(x.a + x.z) && nWords(x.a + x.z) > 1 && nWords(x.a + x.z) < 14 && hasRu(x.ru) && once(x.a + x.right + x.z)).slice(0, 10);
  w.build = a(j.build, 8).map(x => ({ en: en(o(x).en), ru: s(o(x).ru), tip: tip(o(x)), extra: a(o(x).extra, 3).map(y => en(y).toLowerCase()).filter(y => y && isWord(y)) })).filter(x => { const n = nWords(x.en); return n > 3 && n < 11 && x.en.length <= ONE_LINE && hasRu(x.ru) && once(x.en); }).map(x => ({ ...x, extra: x.extra.filter(y => !wordsIn(x.en).some(z => z.w.toLowerCase() === y)).slice(0, 1) })).slice(0, 6);
  const st = o(j.story), lines = a(st.lines, 12).map(x => s(x, 220)).filter(Boolean), gaps = (lines.join(' ').match(HOLE) || []).length;
  w.story = gaps > 3 && gaps < 13 && !hasRu(lines.join(' ').replace(HOLE, '')) ? { title: s(st.title, 60), lines } : null;
  // a talk to listen to and what is said about it: some of it must be true and some not
  const h = o(j.listen), T = en(h.text) || s(h.text, 500), say = a(h.say, 8).map(o).map(x => ({ x: s(x.x, 140), ok: x.ok === true })).filter(x => x.x && once(x.x)).slice(0, 6);
  w.listen = !hasRu(T) && nWords(T) > 11 && nWords(T) < 90 && say.length > 1 && say.some(x => x.ok) && say.some(x => !x.ok) ? { text: T, say } : null;
  w.ear = a(j.dictation, 8).map(x => ({ en: en(o(x).en), ru: s(o(x).ru) })).filter(x => nWords(x.en) > 2 && nWords(x.en) < 13 && heardWell(x.en) && once(x.en)).slice(0, 5);
  w.trans = a(j.translate, 9).map(x => ({ ru: s(o(x).ru), en: en(o(x).en), tip: tip(o(x)), also: a(o(x).also, 4).map(en).filter(Boolean) })).filter(x => hasRu(x.ru) && nWords(x.en) > 1 && once(x.en)).slice(0, 6);
  w.back = a(j.back, 6).map(o).map(x => ({ en: en(x.en), ru: s(x.ru, 120), wrong: a(x.wrong, 3).map(y => s(y, 120)).filter(y => hasRu(y) && norm(y) !== norm(s(x.ru))).slice(0, 2) })).filter(x => x.en && hasRu(x.ru) && x.wrong.length && once(x.en)).slice(0, 4);
  const t = o(j.text), k = o(j.talk), l = o(j.life), plan = (x, n) => { const L = a(x, n).map(y => s(y, 90)).filter(Boolean), M = L.filter(y => !MANLY.test(y)); return M.length > 1 ? M : L; };
  w.text = hasRu(s(t.topic)) ? { topic: s(t.topic, 260), plan: plan(t.plan, 4), use: a(t.use, 5).map(x => en(x).replace(/[.!?]+$/, '')).filter(x => x && x.length < 30), min: 0 } : null;
  w.talk = hasRu(s(k.topic)) ? { topic: s(k.topic, 220), plan: plan(k.plan, 5) } : null;
  w.life = en(l.en) && hasRu(s(l.ru)) ? { en: en(l.en), ru: s(l.ru), when: s(l.when) } : null;
  return w;
}
// what is missing comes from the lesson itself: so many lines a sheet should have
const ENOUGH = { words: 10, gap: 8, build: 5, ear: 5, trans: 6 };
function fillWork(w, own) {
  for (const p in ENOUGH) { const had = new Set(w[p].map(lineKey)); for (const x of own[p]) if (w[p].length < ENOUGH[p] && !had.has(lineKey(x)) && !(p === 'words' && w[p].some(y => norm(y.ru) === norm(x.ru)))) { had.add(lineKey(x)); w[p] = [...w[p], x]; } }
  for (const p of ['story', 'text', 'talk']) if (!w[p]) w[p] = own[p];
  // «your mistakes» are only what the student has really said
  const mine = (w.fix || []).filter(x => own.said.some(y => near(y, x.said) * 2 >= Math.min(nWords(y), nWords(x.said))));
  return { ...w, text: { ...w.text, min: own.text.min }, spot: own.spot, fix: mine.length ? mine : own.fix };
}
const lineKey = x => norm(x.right ? x.a + x.right + x.z : x.en.replace(/^(?:to|an?|the)\s+/i, ''));
const cleanWork = (j, own) => fillWork(tidyWork(j), own);
// The second reading: the model gets its keys once more, line by line, and names what is wrong in them (TELL.proof). at: whose line it is
function proofOf(w, rule = '') {
  const at = [], out = rule ? [`LESSON: ${rule}`] : [], one = (k, i, x) => { at.push([k, i]); out.push(`${at.length}. ${x}`); }, L = x => x.join(' / '), tip = x => x.tip ? ` TIP: ${x.tip}` : '';
  w.fix.forEach((x, i) => one('fix', i, `WRONG: ${x.said} EN: ${x.en}`));
  w.gap.forEach((x, i) => one('gap', i, `RU: ${x.ru} EN: ${x.a}[${x.right}]${x.z} NOT: ${L(x.wrong)}${tip(x)}`));
  w.build.forEach((x, i) => one('build', i, `RU: ${x.ru} EN: ${x.en}${tip(x)}`));
  w.ear.forEach((x, i) => one('ear', i, `RU: ${x.ru} EN: ${x.en}`));
  w.trans.forEach((x, i) => one('trans', i, `RU: ${x.ru} EN: ${x.en}${x.also.length ? ` ALSO: ${L(x.also)}` : ''}${tip(x)}`));
  w.back.forEach((x, i) => one('back', i, `EN: ${x.en} RU: ${x.ru} NOT: ${L(x.wrong)}`));
  if (w.story) { let n = 0; for (const l of w.story.lines) { const H = [...l.matchAll(HOLE)]; if (!H.length) out.push(`STORY: ${l}`); for (const h of H) one('story', n++, `STORY: ${l.replace(HOLE, (m, a, c, p) => p === h.index ? `[${a.trim()}]` : a)} CLUE: ${h[2] || ''}`); } }
  if (w.listen) { out.push(`TALK: ${w.listen.text}`); w.listen.say.forEach((x, i) => one('say', i, `ABOUT THE TALK: ${x.x} KEY: ${x.ok}`)); }
  return { at, text: out.join('\n') };
}
// a line with a wrong key goes, so does a wrong choice that would be right; one more right answer is added to a gap of the story
function provedWork(w, at, r) {
  const o = r && typeof r === 'object' ? r : {}, of = n => at[n - 1] || [], bad = arrOf(o.bad).filter(n => of(n)[0]), gone = {}, lose = (k, i) => { (gone[k] = gone[k] || new Set()).add(i); }, more = {};
  // who finds everything wrong has not understood the task
  if (bad.length * 2 > at.length) return w;
  for (const n of bad) lose(...of(n));
  for (const { n, x } of arrOf(o.drop).filter(Boolean)) { const [k, i] = of(n), q = k && arrOf(w[k])[i], p = k === 'trans' ? 'also' : 'wrong'; if (!q || !Array.isArray(q[p])) continue; q[p] = q[p].filter(y => norm(y) !== norm(String(x))); if (p === 'wrong' && !q.wrong.length) lose(k, i); }
  for (const { n, x } of arrOf(o.more).filter(Boolean)) { const [k, i] = of(n), t = String(x || '').trim(); if (k === 'story' && t && t.length < 30 && !/[{}|/]/.test(t) && !hasRu(t)) (more[i] = more[i] || []).push(t); }
  for (const k of ['fix', 'gap', 'build', 'ear', 'trans', 'back']) if (gone[k]) w[k] = w[k].filter((_, i) => !gone[k].has(i));
  if (gone.story) w.story = null; else if (w.story) { let n = 0; w.story.lines = w.story.lines.map(l => l.replace(HOLE, (m, a, c) => { const L = arrOf(more[n++]).filter(x => norm(x) !== norm(a)).slice(0, 2); return `{${[a.trim(), ...L].join(' / ')}${c ? `|${c}` : ''}}`; })); }
  if (gone.say) { const S = w.listen.say.filter((_, i) => !gone.say.has(i)); w.listen = S.length > 1 && S.some(x => x.ok) && S.some(x => !x.ok) ? { ...w.listen, say: S } : null; }
  return w;
}
// the same without the model: from what the lesson itself has left
function ownWork(rep) {
  const pk = S.packs[rep.key] || {}, tasks = pk.tasks || [], seen = new Set(), once = x => { const k = norm(x); if (!k || seen.has(k)) return false; seen.add(k); return true; };
  const good = x => { const n = nWords(x); return n > 3 && n < 11 && !hasRu(x) && !/[…_{}|/()]/.test(x); }, heard = en => { const h = heardIn(rep, en); return h ? h.a + h.w + h.b : ''; };
  const words = [...rep.words, ...(pk.words || [])].filter(w => w.en && w.ru && w.en.length < 40 && !/…/.test(w.en) && once(w.en)).slice(0, 12).map(w => ({ en: w.en.replace(/\s*\([^)]*\)/g, ''), ru: w.ru, ex: heard(w.en) }));
  // those the teacher has put right on the board first, then those the app has heard itself
  const fix = fixable(rep).sort((a, b) => (a.app || 0) - (b.app || 0)).filter(m => /[a-z]{2}/i.test(m.said) && m.said.length < 110 && nWords(m.correct) > 1 && once(m.correct)).slice(0, 5).map(m => ({ said: m.said, en: m.correct, tip: m.note || '' }));
  const trans = tasks.filter(t => t.k === 'translate' && hasRu(t.p) && once(t.a)).map(t => ({ ru: t.p, en: t.a, also: [] }));
  const pick = tasks.filter(t => t.k === 'choose' && t.a && /_{2,}/.test(t.p) && good(t.p.replace(/_{2,}/, t.a)) && once(t.p.replace(/_{2,}/, t.a)));
  const gap = pick.slice(0, 4).map(t => { const [a, z] = t.p.split(/_{2,}/); return { a, z: z || '', right: t.a, wrong: arrOf(t.o).filter(x => x !== t.a).slice(0, 2), ru: '' }; }).filter(x => x.wrong.length);
  const build = pick.slice(4).map(t => ({ ru: '', en: t.p.replace(/_{2,}/, t.a), extra: [] })).slice(0, 2);
  const spot = tasks.filter(t => t.k === 'fix' && t.p && t.a && good(t.a) && once(t.a)).map(t => ({ said: t.p, en: t.a, ru: '' })).slice(0, 2);
  const ear = [pk.rule && pk.rule.example, ...tasks.filter(t => t.k === 'draw').map(t => t.p), ...rep.log.filter(e => e.r === 't').flatMap(e => String(e.x).match(/[^.!?…\n]+[.!?]/g) || [])].map(x => String(x || '').trim()).filter(x => good(x) && heardWell(x) && once(x)).slice(0, 5).map(en => ({ en, ru: '' }));
  const sc = pk.scene && pk.scene.lines ? pk.scene.lines.filter(x => /\*\*[^*]+\*\*/.test(x)) : [];
  let n = 0;
  const lines = sc.map(x => x.replace(/\*\*([^*]+)\*\*/g, (m, y) => n++ < 10 ? `{${y}}` : y));
  const un = x => String(x || '').replace(/==/g, '').trim(), free = tasks.find(t => (t.k === 'write' || t.k === 'answer') && t.p);
  const topic = un(rep.homework) || (free ? free.p : 'Расскажи о вчерашнем дне и о планах на завтра.');
  return { said: arrOf(rep.mistakes).map(m => m.said), words, gap, build, spot, fix, trans, ear, back: [], listen: null, story: n > 3 ? { title: pk.scene.title || 'Брауны', lines } : null,
    text: { topic, plan: [], use: words.slice(0, 4).map(w => w.en), min: MIN_WORDS[rep.level] || 60 },
    talk: { topic: `Расскажи вслух, о чём был урок «${nameOf(rep)}», и приведи примеры из своей жизни.`, plan: ['Что нового было на уроке', 'Где это пригодится', 'Два примера о себе', 'Что пока трудно'] }, life: null };
}

// ---------- which tasks, and in which order ----------
// The sets follow each other from one homework to the next, two tasks of a kind of work do not stand side by side. 'fix' is one's own mistakes; when
// there are none, sentences with a mistake in them take its place
const WORK_SETS = {
  rule: ['gap pairs form tf fix trans build text', 'heard pairs form miss fix words build talk', 'mean form ear gap fix trans words text', 'gap fix ear words build form trans talk', 'pairs gap form story spot trans text', 'gap words fix tf form build trans talk', 'pairs gap ear form fix trans build text'],
  topic: ['pairs gap tf words build trans text', 'heard words mean build fix trans talk', 'words miss heard pairs trans fix text', 'words gap ear build fix trans talk', 'pairs gap story words trans build text', 'gap pairs tf fix trans talk'],
  talk: ['tf words fix trans talk text', 'heard words fix mean trans talk', 'pairs ear fix build trans text', 'words tf fix trans talk']
};
// what the student wants to work on first of all gets one task more
const AIM_MORE = { talk: ['talk'], ear: ['heard', 'ear'], fix: ['form', 'spot'], words: ['words', 'pairs'], text: ['text'] };
// what comes in the place of a task that this lesson has no material for
const INSTEAD = { form: ['trans', 'ear', 'build'], trans: ['form', 'ear'], ear: ['trans', 'form'], story: ['form', 'trans', 'ear'], words: ['trans', 'ear'], pairs: ['words', 'build'], build: ['trans', 'form'], gap: ['form'], tf: ['heard', 'gap'], heard: ['tf', 'ear', 'gap'], mean: ['tf', 'gap'], miss: ['form', 'spot', 'trans'] };
const ALIKE = { heard: 'pick', mean: 'pick', miss: 'type', gap: 'pick', tf: 'pick', pairs: 'pick', words: 'type', form: 'type', trans: 'type', ear: 'type', story: 'type', spot: 'find', fix: 'find', build: 'lay' };
// How well each kind of work goes, over the last lessons and homeworks: [right at once, all]. What goes badly comes more often and has more lines,
// what always goes well makes room for it
const LIKE_HW = { choose: 'gap', pick: 'gap', fill: 'form', fix: 'spot', translate: 'trans', heard: 'heard' };
function kindSkill(past = S.past) {
  const k = {}, add = (id, a, n) => { if (!id || !n) return; const x = k[id] || (k[id] = [0, 0]); x[0] += a; x[1] += n; };
  for (const p of arrOf(past).slice(0, 10)) { if (p.h) for (const [id, , a, n] of arrOf(p.h.l)) add(id === 'fix' ? 'spot' : id, a, n); for (const [id, [a, n]] of Object.entries(p.k || {})) add(LIKE_HW[id], a, n); }
  const L = Object.entries(k).filter(([id]) => id !== 'text' && id !== 'talk');
  return { weak: L.filter(([, [a, n]]) => n >= 6 && a / n < 0.7).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).map(x => x[0]).slice(0, 3), firm: L.filter(([, [a, n]]) => n >= 12 && a / n >= 0.93).map(x => x[0]) };
}
// the sentence without a small word that must be there and can be only this one; '' when it has none
const DROP = [/\b((?:want|wants|wanted|decided|able|hope|hopes|hoping|listen|listens|listened|listening|used|refused|managed|promised|supposed)) to\b/i, /\b((?:go|goes|went|going)) to(?= (?:work|bed|school)\b)/i, /\b(lot|lots|kind|cup|glass|piece|bottle|afraid|tired|proud|capital|full|instead|plenty|front) of\b/i, /\b(once|twice|times) a\b/i, /\b(quite|not|is|are|have|has|had|got|spent|it's|there's) a(?= lot\b)/i, /\b((?:good|bad|better) )at(?= \w)/i, /\b(depends|depend|depending) on\b/i];
function dropOne(en) { for (const x of DROP) if (x.test(en)) return en.replace(x, '$1').replace(/\s+/g, ' ').trim(); return ''; }
// two forms that nobody can tell apart by ear are no choice for the ear
const heardAs = x => x.toLowerCase().replace(/['’]/g, '').replace(/\b(theyre|their)\b/g, 'there').replace(/\byoure\b/g, 'your').replace(/\bwhos\b/g, 'whose').replace(/\btoo\b/g, 'to').replace(/[^a-z0-9]/g, '');
const byEar = (a, b) => heardAs(a) !== heardAs(b);
// how much of the thought two English sentences share: from half on, their translations may mean the same
const PLAIN_EN = new Set('the and you she they are was were has have had not but for with this that his her our your their him them its can could would will did does don didn hadn wasn isn aren been please very there what when who how'.split(' '));
const sharesOf = (a, b) => { const W = x => [...new Set(norm(x).split(' '))].filter(w => w.length > 2 && !PLAIN_EN.has(w)), A = W(a), B = W(b); return A.filter(w => B.includes(w)).length / Math.max(1, Math.min(A.length, B.length)); };
function layWork(rep, m, before = null) {
  const lv = String(rep.key).split('.')[0], ls = topicOf(rep.key), kind = ls ? ls.rule ? 'rule' : 'topic' : rep.talk || (S.own.find(x => x.key === rep.key) || {}).talk ? 'talk' : 'rule', turn = S.history.filter(h => h.hwk && h !== rep).length, voice = !!window.speechSynthesis && !Say.no;
  // the sentences of the bank: of this lesson, then of the ones before it in its module
  const mod = ls && typeof BANK !== 'undefined' && BANK[lv] ? MODS[lv].find(x => x.list.some(y => y.key === rep.key)) : null, had = mod ? mod.list.slice(0, mod.list.findIndex(y => y.key === rep.key)).filter(y => S.know[y.key]).reverse() : [], skill = kindSkill(), plus = k => skill.weak.includes(k) ? 3 : 0;
  // what does not sit yet goes first, also from other modules of the level
  const shaky = mod ? COURSE[lv].filter(y => y.key !== rep.key && !had.includes(y) && S.know[y.key] && S.know[y.key].n && S.know[y.key].v < FIRM).sort((a, b) => S.know[a.key].v - S.know[b.key].v).slice(0, 3) : [], old = [...shaky, ...had.slice().sort((a, b) => (S.know[a.key].v < FIRM ? 0 : 1) - (S.know[b.key].v < FIRM ? 0 : 1))];
  const pool = mod ? [...drawn(rep.key, 99), ...old.slice(0, 10).flatMap(y => mixUp(drawn(y.key, 99)).slice(0, 6))].map(([key, i]) => ({ key, x: bankOf(key).list[i] })) : [], used = new Set(), tipHere = key => (topicOf(key) || {}).rule ? bankOf(key).tip : '';
  const take = (k, n) => { const out = []; for (const y of pool) { if (out.length === n) break; if (used.has(y) || !kindsOf(y.x, voice).includes(k)) continue; used.add(y); out.push(y); } return out; };
  const line = (x, right, wrong, ru, tip) => ({ ...pickLine(x, right, wrong), ru, ...(tip ? { tip } : {}) });
  // lines of the bank as the ones that have been met already: a sheet of this lesson is filled with them when it has too few of its own
  const bankSpot = n => take('spot', n).map(({ key, x }) => ({ ...faultLine(x, mixUp(slipsOf(x))[0]), ru: x.ru, ...(tipHere(key) ? { tip: tipHere(key) } : {}) }));
  const bankSaid = n => {
    // a sentence is heard, and what stands below is its translation or another one's
    const L = take('ear', n), other = pool.map(y => y.x).filter(x => !/^–/.test(x.ru)), no = new Set(mixUp(L.map((_, i) => i)).slice(0, Math.max(L.length > 3 ? 2 : 1, Math.round(L.length / 2 - Math.random() * 0.8))));
    // no statement stands twice; the translation of a line that got a foreign one is free for another line
    const seen = new Set(L.filter((_, i) => !no.has(i)).map(l => l.x.ru));
    return L.map(({ x }, i) => { const ok = !no.has(i), y = ok ? x : other.filter(z => !seen.has(z.ru) && z.ru !== x.ru).sort((a, b) => near(b.ru, x.ru) - near(a.ru, x.ru))[0] || x; seen.add(y.ru); return { say: saidWith(x), x: y.ru, ok: y === x, ru: x.ru }; });
  };
  const MAKE = {
    gap: () => { const own = m.gap.map(x => ({ ...line(x, x.right, x.wrong, x.ru, x.tip), m: 1 })), b = take('pick', Math.max(4, 12 - own.length)).map(({ key, x }) => line(x, x.o[0], x.o.slice(1, 3), x.ru, tipHere(key))); return { q: [...b.slice(0, 2), ...mixUp([...b.slice(2), ...own])].slice(0, 14) }; },
    form: () => ({ q: take('type', 6 + plus('form')).map(({ key, x }) => ({ a: x.a, z: x.z, en: x.o[0], b: baseOf(x), ru: x.ru, ...(tipHere(key) ? { tip: tipHere(key) } : {}) })) }),
    spot: () => ({ q: [...m.spot, ...bankSpot(5 + plus('spot'))].slice(0, 5 + plus('spot')) }),
    // one's own mistakes stand first, sentences of the lesson with a mistake in them follow
    fix: () => { const own = m.fix.map(x => ({ ...x, own: 1, w: oneWrong(x.said, x.en) ? 1 : 0 })), more = own.length ? bankSpot(Math.max(0, 6 - own.length)).map(x => ({ ...x, w: 1 })) : []; return { q: [...own.map(x => more.length ? { ...x, do: 'Твои фразы с\u00a0урока' } : x), ...more.map(x => ({ ...x, do: 'Похожие ошибки' }))] }; },
    build: () => ({ q: [...m.build, ...take('build', 5 + plus('build')).map(({ x }) => ({ en: saidWith(x), ru: x.ru, extra: [] }))].slice(0, 5 + plus('build')).map(x => ({ en: x.en, ru: x.ru, w: piecesOf(x.en, x.extra), ...(x.tip ? { tip: x.tip } : {}) })) }),
    // both ways: some are written in English, some are understood
    trans: () => { const a = [...m.trans, ...take('build', Math.max(0, 4 + plus('trans') - m.trans.length)).map(({ x }) => ({ ru: x.ru, en: saidWith(x), also: [] }))].slice(0, 6 + plus('trans')), b = m.back.slice(0, 3).map(x => { const o = mixUp([x.ru, ...x.wrong]); return { en: x.en, o, r: o.indexOf(x.ru) }; }), out = []; a.slice(0, (b.length ? 5 : 6) + plus('trans')).forEach((x, i) => { out.push(x); if (b[i]) out.push(b[i]); }); return { q: out }; },
    tf: () => {
      if (!voice) return { q: [] };
      if (!m.listen) return { q: bankSaid(6) };
      const more = m.listen.say.length < 4 ? bankSaid(3) : [];
      return { text: m.listen.text, q: [...m.listen.say.map(x => more.length ? { ...x, do: 'По рассказу' } : x), ...more.map(x => ({ ...x, do: 'По фразе' }))] };
    },
    ear: () => ({ q: voice ? [...m.ear, ...take('ear', 4 + plus('ear')).map(({ x }) => ({ en: saidWith(x), ru: x.ru }))].slice(0, 5 + plus('ear')) : [] }),
    // the right one and two with another form in the same place, as long as the ear can tell them apart
    heard: () => {
      const q = [];
      if (voice) for (const y of pool) {
        if (q.length === 6 + plus('heard')) break;
        const { x } = y, en = saidWith(x), no = used.has(y) || !kindsOf(x, voice).includes('ear') ? [] : [...new Set(slipsOf(x).map(w => saidWith(x, w)))].filter(z => byEar(z, en));
        if (no.length < 2 || !byEar(no[0], no[1])) continue;
        used.add(y);
        const o = mixUp([en, no[0], no[1]]);
        q.push({ en, o, r: o.indexOf(en), ru: x.ru });
      }
      return { q };
    },
    // the wrong translations are the nearest ones of the whole level that speak of something else, in Russian and in English
    mean: () => {
      const all = mod ? COURSE[lv].flatMap(y => bankOf(y.key).list).filter(x => !/^–/.test(x.ru)) : [], more = (a, b, len) => { const A = new Set(norm(a).split(' ')); return norm(b).split(' ').filter(w => w.length >= len && !A.has(w)).length; };
      const other = (x, z) => more(x.ru, z.ru, 3) > 1 && more(z.ru, x.ru, 3) > 0 && more(saidWith(x), saidWith(z), 4) > 1 && more(saidWith(z), saidWith(x), 4) > 0 && sharesOf(saidWith(x), saidWith(z)) <= 0.5, like = (x, z) => Math.abs(z.ru.length - x.ru.length) < 0.5 * x.ru.length + 6;
      return { q: pool.filter(y => !used.has(y) && !/^–/.test(y.x.ru) && saidWith(y.x).split(' ').length > 3).slice(0, 6 + plus('mean')).map(y => {
        used.add(y);
        const { x } = y, no = [];
        for (const z of all.filter(z => like(x, z) && other(x, z)).map(z => [near(z.ru, x.ru), z]).sort((a, b) => b[0] - a[0]).slice(0, 12).map(a => a[1])) if (no.length < 2 && !no.some(n => !other(n, z))) no.push(z);
        const o = mixUp([x, ...no].map(z => z.ru));
        return { en: saidWith(x), o, r: o.indexOf(x.ru), ru: x.ru };
      }).filter(q => q.o.length === 3) };
    },
    // only a word that has no other in its place: want to, once a week, a lot of
    miss: () => ({ q: pool.filter(y => !used.has(y) && dropOne(saidWith(y.x))).slice(0, 5 + plus('miss')).map(y => { used.add(y); const { x } = y, en = saidWith(x); return { said: dropOne(en), en, ru: x.ru }; }) }),
    words: () => ({ q: m.words.slice(0, 12) }),
    // no word stands opposite its pair: the lines cross. Five stand together, so the partner is among these five
    pairs: () => { const q = mixUp(m.words.filter((x, i, L) => x.en.length < 26 && x.ru.length < 34 && L.findIndex(y => norm(y.ru) === norm(x.ru)) === i)).slice(0, 10), p = []; for (const B of evenly(q.map((_, i) => i), 5)) { let x = B; if (B.length > 2) do x = mixUp(B); while (x.some((y, i) => y === B[i])); p.push(...x); } return { q: q.map(({ en, ru }) => ({ en, ru })), m: p }; },
    story: () => m.story ? { title: m.story.title, lines: m.story.lines, q: holesOf(m.story.lines) } : { q: [] },
    text: () => ({ one: !!m.text, q: [] }), talk: () => ({ one: !!m.talk, q: [] })
  };
  const made = {}, make = k => { if (!(k in made)) { const T = MAKE[k](); made[k] = T.one || T.q.length >= LEAST ? { k, ...T } : null; if (made[k]) delete made[k].one; } return made[k]; };
  // the same optional tasks do not come twice in a row
  const sets = WORK_SETS[kind], was = before || (S.history.find(h => h !== rep && h.hwk && h.hwk.tasks) || { hwk: {} }).hwk.tasks || [];
  let ks = sets[turn % sets.length].split(' ');
  if (was.length && ks.filter(k => was.some(T => T.k === k)).length === ks.length) ks = sets[(turn + 1) % sets.length].split(' ');
  // one's own mistakes come first of all: they are what the lesson has shown
  if (m.fix.length < 1) ks = ks.map(k => k === 'fix' ? 'spot' : k).filter((k, i, L) => L.indexOf(k) === i); else if (!ks.includes('fix')) ks = ks.map(k => k === 'spot' ? 'fix' : k);
  for (const k of aimsOf(S.aim).flatMap(a => AIM_MORE[a.part].slice(0, aimsOf(S.aim).length > 2 ? 1 : 2))) if (!ks.includes(k)) ks.splice(k === 'text' || k === 'talk' ? ks.length : Math.max(1, ks.length - 2), 0, k);
  // what goes badly takes the place of what always goes well, or is one task more
  for (const k of skill.weak.slice(0, 2)) if (MAKE[k] && !ks.includes(k)) { const i = ks.findIndex(x => skill.firm.includes(x) && !['fix', 'words'].includes(x)); ks.splice(i < 0 ? Math.max(1, ks.length - 2) : i, i < 0 ? 0 : 1, k); }
  // a word can be chosen for any sentence of the bank, the other kinds are more particular: they take theirs first
  for (const k of ['miss', 'heard', 'form', 'ear', 'build', 'trans', 'fix', 'spot', 'tf', 'mean', 'gap']) if (ks.includes(k)) make(k);
  let out = ks.filter(make);
  out = ks.map(k => { const x = make(k) ? k : arrOf(INSTEAD[k]).find(y => !out.includes(y) && make(y)); if (x && x !== k) out.push(x); return x; }).filter(Boolean).map(make);
  for (const k of ['gap', 'spot', 'build', 'tf', 'ear', 'pairs', 'words', 'story', 'trans', 'form', 'mean', 'heard']) if (out.length < 5 && !out.some(T => T.k === k)) { const T = make(k); if (T) out.splice(Math.max(0, out.length - 1), 0, T); }
  out = out.slice(0, 9);
  out = apart(out);
  const has = k => out.some(T => T.k === k);
  return { tasks: out, ...(has('fix') ? { fix: out.find(T => T.k === 'fix').q.filter(x => x.own) } : {}), ...(has('text') ? { text: m.text } : {}), ...(has('talk') ? { talk: m.talk } : {}), life: m.life };
}
// fewer lines than this are no sheet
const LEAST = 4;
// Two tasks where the hand does the same do not stand side by side. The order stays as it was as far as it can; the text and the talk come last
function apart(L) {
  const end = L.filter(T => !ALIKE[T.k]), rest = L.filter(T => ALIKE[T.k]), out = [];
  while (rest.length) {
    const was = out.length ? ALIKE[out[out.length - 1].k] : '', n = {};
    for (const T of rest) n[ALIKE[T.k]] = (n[ALIKE[T.k]] || 0) + 1;
    // what there is too much of goes first, else nothing is left to put between
    const much = Object.keys(n).find(k => k !== was && n[k] > rest.length / 2), i = rest.findIndex(T => much ? ALIKE[T.k] === much : ALIKE[T.k] !== was);
    out.push(rest.splice(Math.max(0, i), 1)[0]);
  }
  return [...out, ...end];
}
const holesOf = lines => [...lines.join(' ').matchAll(HOLE)].map(m => ({ en: m[1].trim(), ...(m[2] ? { c: m[2].trim() } : {}) }));
// how many words two sentences have in common: the nearer, the harder to tell them apart
const near = (a, b) => { const A = new Set(norm(a).split(/\s+/)); return norm(b).split(/\s+/).filter(x => A.has(x)).length; };
// the mistake is in one place or in two: then it is found and written anew in its place. Else the whole line is written
const oneWrong = (said, en) => { const { runs, gaps } = wrongPlace(said, en), n = runs.length + gaps.length; return n > 0 && n < 3 && nWords(said) > 2 && runs.every(r => r[1] - r[0] < 4) && gaps.every(g => g[1].split(' ').length < 3); };

const makingWork = {};
function prepWork(rep) {
  if (rep.hwk) return Promise.resolve(newWork(rep));
  if (!makingWork[rep.at]) makingWork[rep.at] = (async () => {
    const lv = String(rep.key).split('.')[0], bankHere = topicOf(rep.key) ? loadQuiz([lv]).catch(() => {}) : Promise.resolve(), late = ms => new Promise((ok, no) => setTimeout(() => no(new Error('late')), ms));
    const ask = async () => { const m = wired() ? [''] : [...new Set([...(S.pmodels || []).slice(0, 1), S.tmodel].filter(Boolean))]; let err; for (const x of m.length ? m : ['']) try { return JSON.parse(await askText('work', rep, { model: x, only: !!x })); } catch (e) { err = e; } throw err; };
    let w = null;
    try { w = tidyWork(await Promise.race([ask(), late(45000)])); } catch {}
    if (w) try { const g = topicOf(rep.key) || S.own.find(x => x.key === rep.key), p = proofOf(w, g && g.g); w = provedWork(w, p.at, JSON.parse(await Promise.race([askText('proof', { text: p.text }), late(20000)]))); } catch {}
    await bankHere;
    setWork(rep, null, w);
    save();
    return rep.hwk;
  })().finally(() => { delete makingWork[rep.at]; });
  return makingWork[rep.at];
}
// j: what the model has written, w: the same when it is read already, or nothing
function setWork(rep, j, w = j && tidyWork(j)) { const own = ownWork(rep); rep.hwk = { v: 2, at: Date.now(), aim: S.aim || '', ...layWork(rep, w ? fillWork(w, own) : own), st: {}, hard: [], no: {}, doubt: [] }; sumWork(rep); return rep.hwk; }
// a homework of the time of the cards: the same answers on the new sheets
function newWork(rep) {
  const w = rep.hwk;
  if (w.v >= 2) return w;
  const L = k => arrOf(w[k]), mixed = x => mixUp([...bitsOf(x.en), ...arrOf(x.extra).slice(0, 2)]), T = {
    words: () => ({ q: L('words') }), build: () => ({ q: L('build').map(x => ({ en: x.en, ru: x.ru, w: mixed(x), tip: x.tip || '' })) }), story: () => w.story ? { title: w.story.title, lines: w.story.lines, q: holesOf(w.story.lines) } : { q: [] },
    ear: () => ({ q: L('ear') }), fix: () => ({ q: L('fix').map(x => ({ said: x.said, en: x.en, tip: x.tip || x.note || '', w: oneWrong(x.said, x.en) ? 1 : 0 })) }), trans: () => ({ q: L('trans') }), text: () => ({ q: [], one: !!w.text }), talk: () => ({ q: [], one: !!w.talk })
  };
  w.tasks = Object.keys(T).map(k => ({ k, ...T[k]() })).filter(x => x.one || x.q.length).map(({ one, ...x }) => x);
  for (const k of ['words', 'build', 'story', 'ear', 'trans']) delete w[k];
  if (w.fix) w.fix = (w.tasks.find(x => x.k === 'fix') || { q: [] }).q;
  w.v = 2;
  sumWork(rep);
  return w;
}

// ---------- the parts of the work ----------
const partsOf = w => arrOf(w.tasks);
// how far a part is: done answers and the ones that were right at once
function partState(w, T) {
  const st = w.st[T.k];
  if (T.k === 'text' || T.k === 'talk') return { all: 1, n: st && st.ok ? 1 : 0, ok: 0, done: !!(st && st.ok), begun: !!(st && (st.x || st.s)) };
  const all = T.q.length, L = Array.isArray(st) ? st.slice(0, all) : [], n = L.filter(Boolean).length;
  return { all, n, ok: L.filter(x => x === 1).length, done: n >= all, begun: n > 0 };
}
// what the other screens and the teacher need to know about it
// how long a sheet takes, in minutes
const minsOf = T => { const K = PAPER[T.k]; return K.own ? K.min : Math.max(1, Math.round(T.q.length * K.sec / 60)); };
function sumWork(rep) {
  const w = rep.hwk, L = partsOf(w), min = minsOf, st = L.map(p => partState(w, p)), one = L.map((p, i) => [p, st[i]]).filter(([p]) => p.k !== 'text' && p.k !== 'talk');
  w.sum = { list: L.map((p, i) => [p.k, st[i].done ? 1 : 0, st[i].n, st[i].all, st[i].ok, min(p)]), parts: L.length, done: st.filter(x => x.done).length, min: L.reduce((n, p) => n + min(p), 0), left: L.reduce((n, p, i) => n + (st[i].done ? 0 : min(p)), 0), ok: one.reduce((n, [, x]) => n + x.ok, 0), all: one.reduce((n, [, x]) => n + x.all, 0), begun: st.some(x => x.begun || x.n) };
  if (w.sum.done === w.sum.parts && !w.end) w.end = Date.now();
  if (!PREVIEW) Diary.work(rep);
  return w.sum;
}

// ---------- the screen ----------
let Work = null;
function workStop() { if (!Work) return; const p = Work.paper; Work = null; if (p) p.stop(); document.body.classList.remove('doing'); }
function openWork(rep, part = '') {
  if (!rep) return renderHome();
  workStop();
  screenIn('homework');
  document.title = 'Домашнее задание · ' + BRAND;
  document.body.classList.add('doing');
  const me = Work = { rep, paper: null };
  me.paper = workPaper(rep);
  const go = () => {
    if (Work !== me) return;
    const w = rep.hwk, L = partsOf(w), sum = sumWork(rep), i = L.findIndex(T => T.k === part);
    me.paper.fill(L);
    if (part === 'end' && sum.done === sum.parts) workEnd(me.paper, true);
    else if (i >= 0) me.paper.open(i, true);
    else if (sum.done === sum.parts) workEnd(me.paper, true);
    else me.paper.open(L.findIndex(T => !partState(w, T).done), true);
  };
  if (rep.hwk) { newWork(rep); go(); } else { me.paper.wait('Составляю по твоему уроку'); prepWork(rep).then(go); }
}
function workPaper(rep) {
  const kept = () => { sumWork(rep); save(); }, drafts = () => { const d = store.get('hwd', null); return d && d.at === rep.at && d.t ? d : { at: rep.at, t: {} }; };
  return new Paper({
    title: 'Домашнее задание', sub: nameOf(rep), t: teacher(), rep, last: 'Готово',
    how: T => T.k === 'text' || T.k === 'talk' ? [partState(rep.hwk, T).done ? 1 : 0] : arrOf(rep.hwk.st[T.k]),
    draft: T => drafts().t[T.k] || null,
    keep(T, x) { const d = drafts(); if (x) d.t[T.k] = x; else if (T.k in d.t) delete d.t[T.k]; else return; store.set('hwd', d); },
    step(T, i, how, said, again) {
      const w = rep.hwk, q = T.q[i];
      if (T.k === 'words' || T.k === 'pairs') wordMet(q.en, q.ru, q.ex, how, rep);
      if (again) return;
      const st = w.st[T.k] = Array.from({ length: T.q.length }, (_, n) => arrOf(w.st[T.k])[n] || 0);
      st[i] = how;
      const x = hardOf(T, i), had = x ? w.hard.findIndex(y => y.en === x.en) : -1;
      const no = w.no = w.no || {}, N = no[T.k] = no[T.k] || {};
      if (how > 1) N[i] = String(said || '').slice(0, 160); else delete N[i];
      if (how > 1) { if (x && had < 0) w.hard.push(x); } else if (had >= 0 && w.hard[had].k === T.k) w.hard.splice(had, 1);
      kept();
    },
    ask: (T, L, x) => { const q = L.q || T.q[0], h = hardOf(T, L.q ? L.i : L.now || 0) || {}; return helpText(rep.level, T, { ru: h.ru, said: q.said, answer: h.en }, x); },
    mine: (P, L) => mineOk(P, L, x => rep.hwk.doubt.push(x)),
    close: () => Nav.back(() => { if (inside()) Cab.open('work'); else renderHome(); }),
    end: P => workEnd(P),
    again: (at, over) => { if (!Work || Work.rep !== rep) return; const p = Work.paper = workPaper(rep); p.fill(partsOf(rep.hwk)); if (over) workEnd(p, true); else p.open(at, true); }
  });
}
// the sentence behind a line of any kind: it is shown among the hard ones and told to the teacher
function hardOf(T, i) {
  const q = T.q[i];
  if (!q) return null;
  if (T.k === 'gap' || T.k === 'form') return { k: T.k, en: saidOf(q, T.k === 'gap' ? q.o[q.r] : q.en), ru: q.ru || '' };
  if (T.k === 'tf') return q.say ? { k: 'tf', en: q.say, ru: q.ru || '' } : null;
  if (T.k === 'heard') return { k: 'heard', en: q.en, ru: q.ru || '' };
  if (T.k === 'story') return { k: 'story', en: gapLine(T.lines, i), ru: '' };
  return { k: T.k, en: q.en, ru: q.o ? q.o[q.r] : q.ru || '', ...(q.said ? { said: q.said } : {}) };
}
const saidOf = (q, w) => (w === '–' ? `${q.a.trimEnd()} ${q.z.trimStart()}` : q.a + w + q.z).trim().replace(/\s+([.,!?])/g, '$1').replace(/^[a-z]/, c => c.toUpperCase());
// ---------- what came out of it ----------
// Everything is done: the light fills the sheet with the number, then the mistakes lie beside it, and they can be done once more
function workEnd(P, now) {
  const { rep } = P.o, w = rep.hwk, t = teacher(), bad = missesOf(w), left = bad.filter(x => !x.ok), read = w.st.text && w.st.text.later && w.text;
  sumWork(rep);
  w.read = true;
  save();
  P.finish({ now, t: 'Домашнее задание готово', short: 'Готово', n: w.sum.ok, all: w.sum.all, row: partsOf(w).filter(T => T.q.length).flatMap(T => T.q.map((_, i) => arrOf(w.st[T.k])[i] === 1)),
    x: `${w.sum.all ? 'Верно с\u00a0первого раза. ' : ''}${t.ru} ${read ? 'прочитает твой текст и\u00a0' : ''}начнёт следующий урок с\u00a0${bad.length ? 'трудных мест' : 'новой темы'}`,
    html: reviewHTML(rep, bad), go: left.length ? [['Повторить ошибки', 'hw-redo'], ['Готово', 'hw-x']] : [['Готово', 'hw-x']] });
}
// the lines that were not right at once: { T, i, said, ok: it has come right since then }
function missesOf(w) {
  const no = w.no || {}, redo = w.redo || {};
  return partsOf(w).filter(T => T.q.length).flatMap(T => arrOf(w.st[T.k]).map((how, i) => how > 1 && T.q[i] ? { T, i, how, said: (no[T.k] || {})[i] || '', ok: !!(redo[T.k] || {})[i] } : null).filter(Boolean));
}
// one of them: what stood there and what should
// the signs never stand alone on a line: the last word goes there with them. If it is inside a tag, the tag is closed before it and opened anew
function heldLast(h, x) {
  let i = 0;
  for (const m of h.matchAll(/ (?![^<>]*>)/g)) i = m.index + 1;
  const a = h.slice(0, i), t = (a.match(/<(\w+)[^>]*>(?![\s\S]*<\/\1>)[^<]*$/) || [])[1];
  return `${a}${t && t !== 'br' ? `</${t}>` : ''}<span class="nb">${t && t !== 'br' ? `<${t}>` : ''}${h.slice(i)}${x}</span>`;
}
function missHTML({ T, i, said, ok }) {
  const q = T.q[i], k = T.k, h = hardOf(T, i) || {}, del = x => x ? `<del>${esc(x)}</del> ` : '', li = (en, ru = '', say = h.en) => `<li${ok ? ' data-ok' : ''}><p lang="en">${heldLast(en, (say ? sayBtn(say) : '') + (ru ? ruBtn(ru) : ''))}</p>${ru ? hqRu(ru) : ''}</li>`, bare = x => x === '–' ? '' : x;
  if (k === 'gap' || k === 'form') { const right = k === 'gap' ? q.o[q.r] : q.en; return li(twoSaid(`${esc(q.a)}${norm(said) === norm(right) ? '' : del(bare(said))}<b>${esc(bare(right)) || '–'}</b>${esc(q.z)}`), q.ru); }
  if (k === 'story') { const x = storyLine(T.lines, i); return li(`${esc(x.a)}${del(said)}<b>${esc(x.en)}</b>${esc(x.z)}`); }
  if (k === 'tf') return `<li${ok ? ' data-ok' : ''}><p${hasRu(q.x) ? '' : ' lang="en"'}>${txt(q.x)}</p><p class="hq-r"><b>${q.ok ? 'Верно' : 'Неверно'}</b>${q.say ? `: <span lang="en">${sayLine(q.say)}</span>` : ''}</p></li>`;
  if (k === 'words' || k === 'pairs') return `<li${ok ? ' data-ok' : ''}><p lang="en">${del(said)}<b>${sayLine(q.en)}</b></p><p class="hq-r">${txt(q.ru)}</p></li>`;
  if (k === 'heard') return li(`<b>${esc(q.en)}</b>`, q.ru);
  if (q.o) return `<li${ok ? ' data-ok' : ''}><p lang="en">${sayLine(q.en)}</p><p class="hq-r"><b>${txt(q.o[q.r])}</b></p></li>`;
  const was = said || q.said || '', D = was && norm(was) !== norm(q.en) ? wordDiff(was, q.en) : null;
  return li(D ? diffHTML(D, 'del') : `<b>${esc(q.en)}</b>`, q.ru);
}
function reviewHTML(rep, bad) {
  const w = rep.hwk, st = w.st.text || {}, by = [];
  for (const x of bad) { const l = by[by.length - 1]; if (l && l[0].T === x.T) l.push(x); else by.push([x]); }
  const own = st.x && w.text ? `<h3>Твой текст${arrOf(st.fixes).length ? ' после правки' : ''}</h3><p class="ht-r" lang="en">${markedText(st)}</p>${st.better ? `<p class="he-o"><span>Можно сказать естественнее:</span> <span lang="en">${sayLine(st.better)}</span></p>` : ''}` : '', life = w.life ? `<h3>${txt(w.life.when || 'Фраза для жизни')}</h3><p class="he-l" lang="en">${sayLine(w.life.en, ruBtn(w.life.ru))}</p>${hqRu(w.life.ru)}` : '';
  return by.length || own || life ? `<h2>${by.length ? 'Разбор ошибок' : 'Без ошибок'}</h2>${by.map(L => `<h3>${L[0].T.name || PAPER[L[0].T.k].name}</h3><ul>${L.map(missHTML).join('')}</ul>`).join('')}${own}${life}` : '';
}
// The mistakes once more, by the same kinds of work: a pair is written from memory, a place of a story is a line of its own. What comes right gets its tick
function redoTasks(w) {
  const by = new Map();
  for (const { T, i, ok } of missesOf(w)) if (!ok) { if (!by.has(T)) by.set(T, []); by.get(T).push(i); }
  return [...by].map(([T, at]) => ({ ...(T.k === 'pairs' ? { k: 'words' } : T.k === 'story' ? { k: 'form' } : { k: T.k }), ...(T.k === 'tf' && T.text ? { text: T.text } : {}), name: PAPER[T.k].name, src: T.k, at, q: at.map(i => T.k === 'story' ? storyLine(T.lines, i) : { ...T.q[i] }) }));
}
function workRedo() {
  if (!Work || !Work.paper) return;
  const { rep } = Work, w = rep.hwk, L = redoTasks(w), me = Work, back = () => { if (Work !== me) return; const p = me.paper = me.paper.stop() || workPaper(rep); p.fill(partsOf(w)); workEnd(p, true); };
  if (!L.length) return;
  const lay = (at, tasks) => {
    if (me.paper) me.paper.stop();
    const p = me.paper = new Paper({
      title: 'Повторить ошибки', sub: nameOf(rep), t: teacher(), rep, last: 'Готово', final: true,
      how: T => T.how || [], draft: T => T.d || null, keep: (T, x) => { T.d = x; },
      step(T, i, how) { (T.how = T.how || [])[i] = how; if (how < 3) { const R = w.redo = w.redo || {}; (R[T.src] = R[T.src] || {})[T.at[i]] = 1; save(); } },
      ask: (T, l, x) => helpText(rep.level, T, { ru: l.q.ru, said: l.q.said, answer: (hardOf(T, l.i) || {}).en }, x),
      mine: (P, l) => mineOk(P, l, x => w.doubt.push(x)),
      close: back, end: back, again: at => { if (Work === me) lay(at, tasks); }
    });
    p.fill(tasks);
    p.open(at, true);
  };
  lay(0, L);
}
// the sentence of a story around one of its places, with the right words in it
function gapLine(lines, n) {
  let at = 0;
  for (const y of lines.flatMap(x => x.match(/[^.!?]+[.!?]*/g) || [x])) { const g = (y.match(HOLE) || []).length; if (n < at + g) return y.replace(HOLE, (m, a) => a.split('/')[0].trim()).trim(); at += g; }
  return '';
}
// the same place as a line of its own: { a, z, en, b: the word it is made of }
function storyLine(lines, n) {
  let at = 0;
  for (const y of lines.flatMap(x => x.match(/[^.!?]+[.!?]*/g) || [x])) {
    const G = [...y.matchAll(HOLE)];
    if (n >= at + G.length) { at += G.length; continue; }
    const g = G[n - at], fill = x => x.replace(HOLE, (m, a) => a.split('/')[0].trim()), [en, ...also] = g[1].split('/').map(x => x.trim());
    return { a: fill(y.slice(0, g.index)).trimStart(), z: fill(y.slice(g.index + g[0].length)).trimEnd(), en, ...(also.length ? { also } : {}), ...(g[2] ? { b: g[2].trim() } : {}), ru: '' };
  }
  return { a: '', z: '', en: '', ru: '' };
}
// a word of the homework goes into the dictionary, and its next repetition is planned
function wordMet(en, ru, ex, how, rep) {
  addWord(en, ru, ex || '');
  const d = S.dict.find(x => x.en.toLowerCase() === en.toLowerCase());
  if (!d) return;
  if (!d.lt) { d.lt = rep.title; d.lat = rep.at; }
  stepBox(d, how === 1);
}
// a question about a line: it is explained, the answer itself is not given away. x: { ru, said, answer }
const helpText = (level, T, x, ask) => askText('help', { level, task: T.ask || (typeof PAPER[T.k].ask === 'function' ? 'Fill the gaps of a story' : PAPER[T.k].ask), ru: x.ru || '', said: x.said || '', answer: x.answer || '', mine: '', ask }).then(r => String(r || '').replace(/\*+/g, '').trim().slice(0, 400));
// the student is sure that another translation is right too: the text model decides, or later the teacher
// doubt: what is written down when nobody could answer; without it the line stays as it is. → the sentence that is right too
async function mineOk(P, L, doubt) {
  // a word in a sentence is judged together with it
  const q = L.q, said = L.said, me = P.at, one = L.K === PAPER.gap, right = one ? q.o[q.r] : q.en, all = q.a != null ? x => inPlace(x, { a: q.a, z: q.z, en: right }) ? x : saidOf(q, x) : x => x;
  if (!said) return;
  P.note(L, thinkHTML('Проверяю твой вариант'));
  let r = null;
  try { r = JSON.parse(await askText('own', { ru: q.ru || 'The student corrects a sentence', en: all(right), said: all(said) })); } catch {}
  if (paperNow !== P || P.at !== me) return;
  if (r && r.right === false) return P.note(L, txt(String(r.why || 'Здесь всё-таки есть ошибка.').slice(0, 240)), 'no');
  const sure = !!r && r.right === true;
  // nobody could look at it: it does not become right by that, the teacher comes back to it
  if (!sure) { if (doubt && !L.told) { L.told = true; doubt({ ru: q.ru || all(right), said: all(said) }); } return P.note(L, `Сейчас не получилось проверить.${doubt ? ' Спроси об этом на\u00a0уроке или попробуй позже.' : ' Попробуй ещё раз.'}${P.mineBtn(L)}`, 'no'); }
  if (one) q.r = q.o.indexOf(said); else q.also = [...arrOf(q.also), said];
  P.pardon(L, said, 'Да, так тоже верно.');
  return all(said);
}

// ---------- a text about oneself ----------
const usedWord = (x, w) => { const A = wordsIn(x).map(y => y.k), B = wordsIn(w).map(y => y.k), like = (a, b) => sameKey(a, b) || (b.length > 3 && a.startsWith(b.slice(0, -1)) && a.length < b.length + 4); return B.length > 0 && A.some((_, i) => B.every((b, j) => A[i + j] && like(A[i + j], b))); };
// The sheet is the page to write on: the questions of the plan stand in it until the first word, the words to use light up under it. When it is read,
// the places to put right are fields in the text itself, and under the text stands why
PAPER.text = {
  name: HWK.text, ask: 'Напиши о себе', min: 5, own: true,
  // the page to write on has a size of its own
  flat: P => !$('.ht-r', P.w),
  open(P, T) {
    const { rep } = P.o, w = rep.hwk, st = w.st.text = w.st.text || { x: rep.hw || '' };
    if (st.fixes || st.later) return this.read(P);
    this.write(P, w.text, st);
  },
  title: P => { const d = P.o.rep.hwk.text; return [d.topic, `От\u00a0${d.min} ${nWord(d.min, 'слова', 'слов', 'слов')}`]; },
  write(P, d, st) {
    const plan = d.plan.length ? d.plan.join('\n') : 'Начни с первой мысли';
    P.w.innerHTML = `<div class="hq ht" data-st="write"><label class="ht-f"><span class="vh">Твой текст</span><textarea maxlength="1500" lang="en" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="${esc(plan)}"></textarea></label><div class="ht-b">${d.use.length ? `<p class="ht-w" id="ht-w">Используй эти слова, чтобы закрепить урок</p><p class="ht-u" aria-labelledby="ht-w">${d.use.map(x => `<span lang="en" data-w="${esc(x)}">${esc(x)}${TICK}</span>`).join('')}</p>` : ''}<p class="ht-n" role="status"></p></div></div>`;
    const t = $('textarea', P.w), n = $('.ht-n', P.w);
    t.value = st.x || '';
    const see = () => { const k = nWords(t.value), ok = k >= d.min; P.okNow = ok; P.part = Math.min(1, k / d.min) * 0.8; n.textContent = ok ? `${k} ${nWord(k, 'слово', 'слова', 'слов')}` : `${k} из\u00a0${d.min} слов`; for (const x of P.w.querySelectorAll('.ht-u span')) x.classList.toggle('ok', usedWord(t.value, x.dataset.w)); P.paint(); };
    const keep = () => { clearTimeout(this.t); const r = P.o.rep; st.x = t.value.trim().slice(0, 1500); r.hw = st.x; sumWork(r); save(); };
    t.addEventListener('input', () => { see(); clearTimeout(this.t); this.t = setTimeout(keep, 500); });
    t.addEventListener('blur', keep);
    see();
  },
  hint(P) { const d = P.o.rep.hwk.text, u = $('.ht', P.w); if (u && u.dataset.st === 'write' && d.plan.length) P.tell(d.plan.map(txt).join('<br>')); else if (u && u.dataset.st === 'mend') { const f = this.now(P); if (f) Hf.of(f).focus(); } },
  go(P) { const s = ($('.ht', P.w) || { dataset: {} }).dataset.st; if (s === 'write') this.send(P); else if (s === 'mend') this.check(P); },
  ready: P => !!P.okNow,
  async send(P) {
    const { rep } = P.o, w = rep.hwk, st = w.st.text, box = $('.ht', P.w), t = $('textarea', box), me = P.at;
    st.x = t.value.trim().slice(0, 1500);
    rep.hw = st.x;
    save();
    t.readOnly = true;
    t.blur();
    box.dataset.st = 'wait';
    P.okNow = false;
    P.paint();
    P.title('Читаю твой текст', ' ', true);
    let r = null;
    try { r = JSON.parse(await askText('read', { level: rep.level, topic: w.text.topic, text: st.x })); } catch {}
    if (paperNow !== P || P.at !== me) return;
    const s = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
    // no connection with the model: the teacher reads it at the lesson
    if (!r) { st.ok = true; st.later = true; sumWork(rep); save(); return this.read(P, true); }
    st.good = s(r.good, 260);
    st.better = hasRu(s(r.better, 200)) ? '' : s(r.better, 200);
    let at = 0;
    st.fixes = arrOf(r.fixes).map(f => ({ was: s(f && f.was, 160), now: s(f && f.now, 180), why: s(f && f.why, 200) })).filter(f => { if (!f.was || !f.now || hasRu(f.now) || weigh(f.was, f.now).ok) return false; const i = st.x.indexOf(f.was, at) >= 0 ? st.x.indexOf(f.was, at) : -1; if (i < 0) return false; f.at = i; at = i + f.was.length; return true; }).slice(0, 8);
    st.good = st.good.replace(/!+/g, '.');
    st.lv = [1, 2, 3, 4].includes(r.ok) ? r.ok : st.fixes.length ? 2 : 1;
    // the whole text without a mistake, when it is really this text
    st.clean = String(r.clean || '').trim().slice(0, 2400);
    if (hasRu(st.clean) || near(st.clean, st.x) * 2 < new Set(norm(st.x).split(/\s+/)).size) st.clean = '';
    // no text at all: it is written once more
    if (st.lv === 4) { delete st.fixes; delete st.lv; save(); this.write(P, w.text, st); P.title('Это пока не\u00a0похоже на\u00a0рассказ', st.good || 'Напиши несколько фраз по\u00a0теме', true); return P.help(); }
    // the model puts several mistakes into one piece: each place gets its own, and what nobody could guess is shown put right
    let n = 0;
    st.fixes = st.fixes.flatMap((f, g) => { const l = splitFix(f), hide = st.lv === 3 || l.some(x => x.hard) || (n && n + l.length > 9); if (!hide) n += l.length; return hide ? l.length ? [{ ...f, g, st: 3, show: 1 }] : [] : l.map(({ hard, ...x }) => ({ ...x, g })); });
    const G = [...new Set(st.fixes.map(f => f.g))];
    for (const f of st.fixes) f.g = G.indexOf(f.g);
    if (st.fixes.every(f => f.st)) st.ok = true;
    sumWork(rep);
    save();
    this.read(P, true);
  },
  // The text with its places; soft: it has just been read. It reads as a plain text: what is to be put right has a wave under it, what is right by
  // now a quiet line. Why it is so stands on one card at the foot, for the place that is chosen
  read(P, soft) {
    const { rep } = P.o, st = rep.hwk.st.text, F = arrOf(st.fixes), left = F.filter(f => !f.st).length, t = teacher();
    P.part = 0.8;
    P.okNow = false;
    // first of all what the text is like, then what there is to do
    if (st.later) P.title('Проверить пока не\u00a0получилось', `Текст сохранён. Нажми «Проверить ещё раз» или иди дальше: ${t.ru} разберёт его на\u00a0уроке`, soft);
    else P.title(st.lv === 3 ? 'Местами трудно понять' : left ? 'Понятно, но\u00a0есть ошибки' : F.some(f => !f.show) ? 'Ошибки исправлены' : F.length ? 'Понятно, но\u00a0есть ошибки' : 'Хороший текст, ошибок нет', left ? this.todo(left) : st.good, soft);
    P.w.innerHTML = `<div class="hq ht" data-st="${left ? 'mend' : 'end'}"><p class="ht-r" lang="en">${markedText(st, true)}</p>${st.later ? '<button class="hq-m" type="button" data-act="hw-reread">Проверить ещё раз</button>' : ''}${left ? '' : this.more(st)}<div class="ht-e" aria-live="polite"></div></div>`;
    P.m.scrollTop = 0;
    const T = $('.ht-r', P.w), pick = e => { const g = e.target.closest('.ht-g'); if (g) this.why(P, g); };
    T.addEventListener('click', pick);
    T.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.ht-g')) { e.preventDefault(); pick(e); } });
    for (const f of P.w.querySelectorAll('.hf')) {
      const i = Hf.of(f), v = i.value;
      writeIt.wire(f, { st: 'ask', el: $('.ht', P.w) }, P);
      Hf.mark(f, [{ a: 0, b: v.length, m: 'wave' }]);
      i.addEventListener('input', () => this.see(P));
      i.addEventListener('focus', () => this.why(P, f));
    }
    if (soft) [...$('.ht', P.w).children].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 80 + i * 60, fill: 'backwards' }));
    if (!left) { this.why(P); return P.done(0, !soft); }
    this.why(P, this.open_(P)[0]);
    P.go('Проверить');
    this.see(P);
  },
  todo: n => `Исправь ${n} ${nWord(n, 'подчёркнутое место', 'подчёркнутых места', 'подчёркнутых мест')}`,
  // the card of one place: why it is wrong, and what stood there when it is right already
  why(P, el) {
    const st = P.o.rep.hwk.st.text, e = $('.ht-e', P.w), x = el && (st.fixes || [])[+el.dataset.i], was = el && el.dataset.o;
    if (!e) return;
    for (const c of P.w.querySelectorAll('.ht-r .cur')) if (c !== el) c.classList.remove('cur');
    if (el) el.classList.add('cur');
    const h = el ? `${was ? `<p class="ht-ew">Было: <span lang="en">${esc(was)}</span></p>` : ''}${x && x.why ? `<p>${txt(x.why)}</p>` : ''}` : $('.ht-g', P.w) ? '<p class="ht-ew">Нажми на\u00a0подчёркнутое, чтобы увидеть, что было</p>' : '';
    if (e._h === h) return;
    e._h = h;
    e.innerHTML = h;
    if (h) move(e, [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 320 });
  },
  // one thought said better
  more: st => st.better ? `<div class="ht-o"><p>Одну мысль можно сказать естественнее</p><p lang="en">${sayLine(st.better)}</p></div>` : '',
  // it could not be looked at before: once more
  again(P) { const st = P.o.rep.hwk.st.text; delete st.later; st.ok = false; P.fin = false; P.w.classList.remove('fin'); this.write(P, P.o.rep.hwk.text, st); this.send(P); },
  open_: P => [...P.w.querySelectorAll('.hf:not(.end)')],
  now(P) { return this.open_(P).find(f => Hf.val(f) === f.dataset.was) || this.open_(P)[0]; },
  see(P) { const F = this.open_(P); P.okNow = F.length > 0 && F.every(f => Hf.val(f) && Hf.val(f) !== f.dataset.was); P.paint(); },
  check(P) {
    const { rep } = P.o, st = rep.hwk.st.text;
    let left = 0;
    for (const f of this.open_(P)) {
      const x = st.fixes[+f.dataset.i], c = cutFix(x), r = weigh(Hf.val(f), c.now);
      x.t = (x.t || 0) + 1;
      if (r.ok) { x.st = x.t > 1 ? 2 : 1; Hf.end(f, esc(c.now), 'ok'); }
      else if (x.t < 2) { left++; f.dataset.was = Hf.val(f); Hf.mark(f, r.marks.length ? r.marks : [{ a: 0, b: Hf.val(f).length, m: 'wave' }]); shakeIt(f); }
      else { x.st = 3; Hf.end(f, `<b>${esc(c.now)}</b>`, 'mend'); }
    }
    if (st.fixes.every(f => f.st)) st.ok = true;
    sumWork(rep);
    save();
    if (left) { P.title('Понятно, но\u00a0есть ошибки', this.todo(left), true); this.see(P); const f = this.open_(P)[0]; this.why(P, f); if (f && mouse()) Hf.of(f).focus({ preventScroll: true }); return; }
    P.title('Ошибки исправлены', st.good, true);
    this.why(P);
    P.done(0);
    // the fields have shown what is right: the text stands without them
    setTimeout(() => {
      const r = $('.ht-r', P.w), h = $('.ht', P.w);
      if (!r || !P.fin || !h) return;
      r.innerHTML = markedText(st, true);
      h.dataset.st = 'end';
      move(r, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 420 });
      this.why(P);
      const n = this.more(st);
      if (n) { $('.ht-e', h).insertAdjacentHTML('beforebegin', n); move($('.ht-o', h), [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520 }); }
    }, 900);
  },
  stop() { clearTimeout(this.t); }
};
// One correction of the model by its places: only the words that change, each with the piece of the text it stands on. hard: nobody can guess it
function splitFix(f) {
  const cut = x => [...x.matchAll(/\S+/g)].map(m => ({ x: m[0], i: m.index })), A = cut(f.was), B = cut(f.now), P = common(A, B, (a, b) => bareWord(a.x) === bareWord(b.x)), R = [];
  let i = 0, j = 0;
  for (const [p, q] of [...P, [A.length, B.length]]) { if (p > i || q > j) R.push([i, p, j, q]); i = p + 1; j = q + 1; }
  // a word that is missing or is one too many takes its neighbour along
  for (const r of R) { r.hard = r[1] - r[0] + r[3] - r[2] > 4 || r[3] - r[2] - (r[1] - r[0]) > 1; if (r[0] === r[1] || r[2] === r[3]) { if (r[1] < A.length && r[3] < B.length) { r[1]++; r[3]++; } else if (r[0] && r[2]) { r[0]--; r[2]--; } } }
  const J = [];
  for (const r of R) { const l = J[J.length - 1]; if (l && (r[0] <= l[1] && r[0] < l[1] || r[2] < l[3])) { l[1] = r[1]; l[3] = r[3]; l.hard = l.hard || r.hard; } else J.push(r); }
  return J.filter(r => r[1] > r[0] && r[3] > r[2]).map(r => {
    const a = A[r[0]], z = A[r[1] - 1], was = f.was.slice(a.i, z.i + z.x.length), end = /[.!?,;:]+$/.exec(was), s = was.slice(0, end ? -end[0].length : undefined);
    return { was: s, now: B.slice(r[2], r[3]).map(w => w.x).join(' ').replace(/[.!?,;:]+$/, ''), why: f.why, at: f.at + a.i, ...(r.hard ? { hard: 1 } : {}) };
  });
}
// of a place only the words that change: the same beginning and the same end stay in the text
function cutFix(f) {
  const A = f.was.split(' '), B = f.now.split(' '), eq = (a, b) => norm(a) === norm(b) && /[,;:]$/.test(a) === /[,;:]$/.test(b);
  let i = 0, e = 0;
  while (i < A.length && i < B.length && eq(A[i], B[i])) i++;
  while (e < A.length - i && e < B.length - i && eq(A[A.length - 1 - e], B[B.length - 1 - e])) e++;
  // a word is missing: the one before it is written anew together with it
  if (A.length - e === i || B.length - e === i) { if (i) i--; else if (e) e--; }
  const a = A.slice(0, i).join(' '), tail = /[.!?,;:]+$/.exec(A.slice(i, A.length - e).join(' ')), was = A.slice(i, A.length - e).join(' ').slice(0, tail ? -tail[0].length : undefined);
  return { from: a ? a.length + 1 : 0, was, now: B.slice(i, B.length - e).join(' ').replace(/[.!?,;:]+$/, '') };
}
// The student's text with its places: a field where something is to be put right, what is done has a line under it and opens what stood there.
// When nothing is left to do, the rest takes its capitals and commas, and a word here and there, from the text the model has read clean
function markedText(st, live) {
  const L = [], open = live && arrOf(st.fixes).some(f => !f.st);
  let at = 0;
  arrOf(st.fixes).map((f, i) => [f, i, cutFix(f)]).sort((a, b) => a[0].at - b[0].at).forEach(([f, i, c]) => {
    const from = f.at + c.from;
    if (from < at || !c.was) return;
    L.push({ x: st.x.slice(at, from) }, { f, i, c });
    at = from + c.was.length;
  });
  L.push({ x: st.x.slice(at) });
  const good = (now, was, i) => live ? `<span class="ht-g" role="button" tabindex="0" data-i="${i}" data-o="${esc(was)}">${esc(now)}</span>` : `<b>${esc(now)}</b>`;
  if (!open && st.clean) cleanRest(L, st.clean);
  return L.map(p => p.c ? p.f.st || !live ? good(p.c.now, p.c.was, p.i) : `<span class="${p.c.was.length > 24 ? '' : 'ht-m'}">${hfHTML({ max: 90, v: p.c.was, line: p.c.was.length > 24, label: 'Исправь это место' }).replace('data-pen', `data-pen data-i="${p.i}" data-was="${esc(p.c.was)}"`)}</span>` : p.t ? p.t.map(w => w.o ? good(w.x, w.o, -1) + w.s : esc(w.x + w.s)).join('') : esc(p.x)).join('').replace(/\n+/g, '<br>');
}
function cleanRest(L, clean) {
  const A = [], B = clean.split(/\s+/).filter(Boolean);
  for (const p of L) if (p.c) for (const x of p.c.now.split(' ')) A.push({ x }); else p.t = [...p.x.matchAll(/(\S+)(\s*)|^\s+/g)].map(m => { const w = { x: m[1] || '', s: m[1] ? m[2] : m[0], p }; if (w.x && bareWord(w.x)) A.push(w); return w; });
  const P = common(A, B, (a, b) => bareWord(a.x) === bareWord(b));
  let i = 0, j = 0;
  for (const [a, b] of [...P, [A.length, B.length]]) {
    // one or two words that the list of mistakes has left out
    const w = A.slice(i, a), n = B.slice(j, b);
    if (w.length && n.length && w.length < 3 && n.length < 4 && w.every(x => x.p && x.p === w[0].p)) { w[0].o = w.map(x => x.x).join(' ').replace(/[.!?,;:]+$/, ''); w[0].x = n.join(' '); w[0].s = w[w.length - 1].s; if (w[1]) w[1].x = w[1].s = ''; }
    if (a < A.length && A[a].p) A[a].x = B[b];
    i = a + 1; j = b + 1;
  }
}

// ---------- a minute of talk ----------
// the voice is recorded only for the student: it stays in this window and goes nowhere
class Recorder {
  constructor(o) { this.o = o; this.voiced = 0; this.level = 0; this.chunks = []; }
  async start() {
    // Safari lets the sound graph run only when it is made in the tap itself, before the microphone is waited for
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { this.ctx.close().catch(() => {}); this.ctx = null; throw e; }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const src = this.ctx.createMediaStreamSource(this.stream), an = this.an = this.ctx.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    if (window.MediaRecorder) { const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(x => MediaRecorder.isTypeSupported(x)); this.mr = new MediaRecorder(this.stream, type ? { mimeType: type } : undefined); this.mr.ondataavailable = e => { if (e.data.size) this.chunks.push(e.data); }; this.mr.start(1000); }
    this.at = this.last = performance.now();
    this.floor = 0.01;
    const buf = new Float32Array(an.fftSize);
    this.id = setInterval(() => {
      an.getFloatTimeDomainData(buf);
      let s = 0;
      for (const v of buf) s += v * v;
      const r = Math.sqrt(s / buf.length), now = performance.now();
      // the quietest sound of the room, so a noisy room is not taken for speech
      this.floor = r < this.floor ? r * 0.5 + this.floor * 0.5 : Math.min(0.03, this.floor * 1.004);
      const on = r > Math.max(0.008, this.floor * 2.6);
      if (on) this.held = now;
      if (this.held && now - this.held < 420) this.voiced += now - this.last;
      this.last = now;
      this.level = Math.min(1, r * 7);
      this.o.tick((now - this.at) / 1000, this.voiced / 1000, this.level);
    }, 60);
  }
  // → the address of the recording
  stop(quiet) {
    clearInterval(this.id);
    const free = () => { if (this.stream) this.stream.getTracks().forEach(t => t.stop()); if (this.ctx) this.ctx.close().catch(() => {}); this.stream = this.ctx = null; };
    return new Promise(done => {
      if (!this.mr || this.mr.state === 'inactive') { free(); return done(''); }
      this.mr.onstop = () => { const url = quiet || !this.chunks.length ? '' : URL.createObjectURL(new Blob(this.chunks, { type: this.mr.mimeType })); free(); done(url); };
      this.mr.stop();
    });
  }
}
const TALK = 60, TALK_MIN = 30;
// The ball of the teacher in the light is the button, and it moves with the voice. The plan stands on the sheet as the words of a song: while one
// speaks, its lines light up one after another
PAPER.talk = {
  name: HWK.talk, ask: 'Расскажи вслух', min: 2, own: true,
  title: P => [P.o.rep.hwk.talk.topic, ''],
  head: () => `<div class="hw-o"><button class="hw-ball" type="button" data-act="hw-talk" aria-label="Начать запись"><svg class="hw-br" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/><circle cx="50" cy="50" r="48" pathLength="1"/></svg><span>${IC.mic}${IC.stop}${IC.play}${IC.pause}</span></button></div>`,
  open(P) {
    const d = P.o.rep.hwk.talk, L = d.plan.length ? d.plan : [d.topic];
    this.k = { st: 'ask', n: 0, url: '', s: 0 };
    P.w.innerHTML = `<div class="hq hk"><ol class="hk-l">${L.map(x => `<li>${txt(x)}</li>`).join('')}</ol><div class="hq-n" role="status"></div></div>`;
    P.okNow = true;
    this.view(P, 'ask');
    this.tell(P, partState(P.o.rep.hwk, { k: 'talk' }).done ? 'Рассказ готов. Если хочешь, запиши его ещё раз.' : 'Говори одну минуту. Запись останется только у тебя.');
  },
  ready: P => P.okNow,
  tell(P, x) { const L = { el: $('.hk', P.w) }; if (L.el) P.note(L, x ? txt(x) : ''); },
  view(P, v) {
    const b = $('.hw-ball', P.v), L = [...P.w.querySelectorAll('.hk-l li')];
    this.k.st = v;
    if (!b) return;
    b.dataset.st = v;
    b.dataset.play = 'false';
    b.setAttribute('aria-label', { ask: 'Начать запись', on: 'Закончить', wait: 'Подожди', done: 'Послушать себя', free: 'Готово' }[v]);
    P.okNow = v !== 'wait';
    P.go({ ask: 'Начать запись', on: 'Закончить', wait: 'Закончить', done: 'Дальше', free: 'Готово' }[v]);
    if (v !== 'on') { for (const x of L) x.className = ''; this.ring(P, 0); }
    P.paint();
  },
  ring(P, x) { const c = $('.hw-br circle+circle', P.v); if (c) c.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, x))); },
  line(P, i) { [...P.w.querySelectorAll('.hk-l li')].forEach((x, n) => { x.className = n === i ? 'on' : n < i ? 'past' : 'far'; if (n === i) P.see(x); }); },
  go(P) { const s = this.k.st; if (s === 'done' || s === 'free') return this.end(P); this.press(P); },
  hint(P) { this.tell(P, 'Говори просто: по две-три фразы на каждый пункт. Ошибаться можно.'); },
  async press(P, again) {
    const k = this.k;
    if (!k || k.busy) return;
    if (k.st === 'on') return this.halt(P);
    if (k.st === 'done' && !again) return this.play(P);
    if (k.st === 'free') return this.end(P);
    this.hush(P);
    if (k.url) { URL.revokeObjectURL(k.url); k.url = ''; }
    Say.stop();
    k.busy = true;
    const n = P.w.querySelectorAll('.hk-l li').length || 1, here = () => paperNow === P && this.k === k;
    let line = 0;
    const r = new Recorder({ tick: (s, v, lv) => { if (!here() || k.st !== 'on') return; k.s = v; const i = Math.min(n - 1, Math.floor(s / TALK * n)), x = mmss(Math.max(0, TALK - s) * 1000); if (i !== line) this.line(P, line = i); if (x !== k.x) { k.x = x; const c = $('.hq-n p', P.w); if (c) c.textContent = x; } this.ring(P, s / TALK); P.part = Math.min(1, s / TALK); P.line(); if (P.glow) P.glow.voice(lv); else $('.hw-ball', P.v).style.setProperty('--v', lv.toFixed(2)); if (s >= TALK) this.halt(P); } });
    try { await r.start(); } catch (e) {
      k.busy = false;
      if (!here()) return;
      // without a microphone the story is told aloud and asked for at the lesson
      this.view(P, 'free');
      return this.tell(P, `${micError(e)} Расскажи вслух без записи: преподаватель попросит этот рассказ на уроке.`);
    }
    k.busy = false;
    if (!here()) return void r.stop(true);
    this.rec = r;
    k.n++;
    this.view(P, 'on');
    this.tell(P, '1:00');
    this.line(P, 0);
  },
  async halt(P) {
    const k = this.k, r = this.rec;
    if (!r || k.st !== 'on') return;
    this.view(P, 'wait');
    this.rec = null;
    const url = await r.stop();
    if (paperNow !== P || this.k !== k) return void (url && URL.revokeObjectURL(url));
    k.url = url;
    const s = Math.round(k.s || 0);
    // a few words are not a story: once more, with the plan
    if (s < TALK_MIN && k.n < 3) { P.part = 0; this.view(P, 'ask'); return this.tell(P, s < 4 ? 'Речи не слышно. Проверь микрофон и попробуй ещё раз.' : `Речи ${s} ${nWord(s, 'секунда', 'секунды', 'секунд')}, нужно хотя бы ${TALK_MIN}. Пройди по плану подробнее.`); }
    P.part = 1;
    this.view(P, url ? 'done' : 'free');
    P.note({ el: $('.hk', P.w) }, url ? `Послушай себя: так лучше слышны паузы и\u00a0окончания. <button class="hq-m" type="button" data-act="hw-retalk">Записать заново</button>` : 'Рассказ готов.');
  },
  play(P) {
    const k = this.k, b = $('.hw-ball', P.v), show = on => { if (b) b.dataset.play = String(on); };
    if (!k.url) return;
    if (k.a) return this.hush(P);
    // a recording of the browser does not know its length until its end: it is known here
    const a = k.a = new Audio(k.url), end = () => { if (k.a === a) { k.a = null; show(false); this.ring(P, 0); } }, step = () => { if (k.a !== a || !b.isConnected) return; this.ring(P, a.currentTime / Math.max(1, isFinite(a.duration) ? a.duration : k.s + 1)); requestAnimationFrame(step); };
    a.onended = end;
    a.play().then(() => { show(true); step(); }, end);
  },
  hush(P) { const k = this.k; if (k && k.a) { k.a.pause(); k.a = null; const b = $('.hw-ball', P.v); if (b) b.dataset.play = 'false'; this.ring(P, 0); } },
  end(P) {
    const { rep } = P.o, k = this.k;
    this.hush(P);
    rep.hwk.st.talk = k.st === 'free' ? { s: 0, ok: true, free: true } : { s: Math.round(k.s), ok: true };
    if (k.url) { URL.revokeObjectURL(k.url); k.url = ''; }
    sumWork(rep);
    save();
    P.fin = true;
    P.marks();
    P.next();
  },
  stop(P) { this.hush(P); if (this.rec) { this.rec.stop(true); this.rec = null; } if (this.k && this.k.url) URL.revokeObjectURL(this.k.url); this.k = null; }
};

Object.assign(ACT, {
  'hw-talk'() { if (paperNow && paperNow.K === PAPER.talk) PAPER.talk.press(paperNow); },
  'hw-redo'() { workRedo(); },
  'hw-reread'() { if (paperNow && paperNow.K === PAPER.text) PAPER.text.again(paperNow); },
  'hw-retalk'() { if (paperNow && paperNow.K === PAPER.talk) PAPER.talk.press(paperNow, true); }
});
