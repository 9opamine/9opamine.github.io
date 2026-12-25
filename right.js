'use strict';
// What is written and what is right: an answer is compared with the right one word by word, so the page can say where the mistake is and
// does not call a mistake what is none: another spelling, a digit in place of a word, a capital letter, a full stop, an apostrophe that was
// left out. The page and our server judge by this one file.

// ---------- words ----------
// British and American spelling mean the same
const SPELL = [[/\b(col|fav|flav|hon|hum|lab|neighb|rum|behavi|harb|od|vap|arm|glam)our/g, '$1or'], [/\b(cent|theat|lit|met|kilomet|fib)re(s?)\b/g, '$1er$2'], [/\b(trave|cance|mode|labe|fue|marve|signa)ll(ed|er|ers|ing)\b/g, '$1l$2'], [/\bgrey/g, 'gray'],
  [/\b(real|organ|apolog|recogn|memor|emphas|critic|summar|special|general|final|minim|maxim|author|civil|modern|fantas|social|visual)is(e|ed|es|er|ing|ation|ations)\b/g, '$1iz$2'], [/\banalys(e|ed|es|ing)\b/g, 'analyz$1'], [/\bpractis/g, 'practic'], [/\blicence/g, 'license'], [/\b(defen|offen|preten)ce/g, '$1se'], [/\bprogramme(s?)\b/g, 'program$1'], [/\b(dia|cata|ana)logue/g, '$1log'], [/\bjewellery/g, 'jewelry'],
  [/\bmum(s|my)?\b/g, 'mom$1'], [/\bpyjamas/g, 'pajamas'], [/\bcheque/g, 'check'], [/\btyre/g, 'tire'], [/\bcosy/g, 'cozy'], [/\baeroplane/g, 'airplane'], [/\bokay\b/g, 'ok'], [/\bmoustache/g, 'mustache'], [/\bsceptic/g, 'skeptic'], [/\bplough/g, 'plow'], [/\bstorey/g, 'story'], [/\btowards\b/g, 'toward'],
  [/\b(learn|burn|dream|spoil|spill|lean|leap)t\b/g, '$1ed'], [/\bspelt\b/g, 'spelled'], [/\bsmelt\b/g, 'smelled'], [/\bgotten\b/g, 'got']];
// numbers: [how much, 1 when it is "which one": first, second]
const NUMS = new Map();
'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').forEach((w, i) => NUMS.set(w, [i, 0]));
'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth'.split(' ').forEach((w, i) => NUMS.set(w, [i + 1, 1]));
'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').forEach((w, i) => { NUMS.set(w, [i * 10 + 20, 0]); NUMS.set(w.replace(/y$/, 'ieth'), [i * 10 + 20, 1]); });
const numKey = (n, th) => n + (th ? 'th' : '');
// the number that begins with this word: [how much, which one, how many words it takes]
function numberAt(W, i) {
  const low = j => { const a = NUMS.get(W[j]), b = a && !a[1] && a[0] > 19 && NUMS.get(W[j + 1]); return !a ? null : b && b[0] > 0 && b[0] < 10 ? [a[0] + b[0], b[1], 2] : [a[0], a[1], 1]; };
  let r = /^an?$/.test(W[i]) && /^(?:hundred|thousand)$/.test(W[i + 1]) ? [1, 0, 1] : low(i);
  if (!r) return null;
  for (const [w, k] of [['hundred', 100], ['thousand', 1000]]) {
    if (r[1] || W[i + r[2]] !== w) continue;
    r = [r[0] * k, 0, r[2] + 1];
    const and = W[i + r[2]] === 'and' ? 1 : 0, b = low(i + r[2] + and);
    if (b) r = [r[0] + b[0], b[1], r[2] + and + b[2]];
  }
  return r;
}
const ONEWORD = { "can't": ['can', 'not'], cannot: ['can', 'not'], "won't": ['will', 'not'], "shan't": ['shall', 'not'], gonna: ['going', 'to'], wanna: ['want', 'to'], gotta: ['got', 'to'], "let's": ['let', 'us'], "ain't": ["ain't"], "o'clock": ["o'clock"] };
const SHORT = { m: 'am', re: 'are', ve: 'have', ll: 'will', d: '~d', s: '~s' };
// written together and apart
const TIED = { "o clock": "o'clock", 't shirt': 'tshirt', 't shirts': 'tshirts', 'e mail': 'email', 'e mails': 'emails' };
// Short forms without their apostrophe, or with it in a wrong place: everybody types so on a phone
const LAZY = { cant: 'can not', wont: 'will not', oclock: "o'clock", im: 'i am', thatll: 'that will', itll: 'it will', itd: 'it ~d' };
for (const w of 'do does did is are was were has have had would could should must need'.split(' ')) LAZY[w + 'nt'] = `${w} not`;
for (const w of 'you they'.split(' ')) for (const [a, b] of [['re', 'are'], ['ve', 'have'], ['ll', 'will'], ['d', '~d']]) LAZY[w + a] = `${w} ${b}`;
Object.assign(LAZY, { weve: 'we have', ive: 'i have', hed: 'he ~d' });
for (const w of 'he she that what where who how when why there here someone somebody everyone everybody nobody something everything nothing'.split(' ')) LAZY[w + 's'] = `${w} ~s`;
// these are words themselves: taken for a short form only when the right answer has one there
const TWOFACE = { its: 'it ~s', were: 'we are', ill: 'i will', well: 'we will', hell: 'he will', shell: 'she will', id: 'i ~d', shed: 'she ~d', wed: 'we ~d', lets: 'let us' };
// a letter of the Russian keyboard that looks the same
const TWINS = 'АВЕКМНОРСТХІаеорсухі', LATIN = 'ABEKMHOPCTXIaeopcyxi';
const latin = w => { if (!/[а-яёі]/i.test(w)) return w; const x = [...w].map(c => { const i = TWINS.indexOf(c); return i < 0 ? c : LATIN[i]; }).join(''); return /[а-яёі]/i.test(x) ? w : x; };
const plainWord = x => latin(x).toLowerCase().replace(/[’`ʼ]/g, "'").replace(/'+$/, '');
function keysOf(x) {
  const w = plainWord(x);
  if (ONEWORD[w]) return ONEWORD[w];
  const n = NUMS.get(w), d = /^(\d+)(?:st|nd|rd|th)$/.exec(w);
  if (n || d) return [n ? numKey(...n) : numKey(+d[1], 1)];
  let m = /^(.+)n't$/.exec(w);
  if (m) return [m[1], 'not'];
  const lazy = LAZY[w.replace(/'/g, '')];
  m = /^(.+)'(m|re|ve|ll|d|s)$/.exec(w);
  if (m) return [...keysOf(m[1]), SHORT[m[2]]];
  return lazy ? lazy.split(' ') : [SPELL.reduce((s, [a, b]) => s.replace(a, b), w)];
}
// 's is "is" or "has", 'd is "would" or "had"
const LONG = { '~s': ['is', 'has', 'us', 'does'], '~d': ['would', 'had', 'did'] };
const sameKey = (a, b) => a === b || (LONG[a] || []).includes(b) || (LONG[b] || []).includes(a);
// every word with its place in the line. near: the words of the right answer
function wordsIn(x, near) {
  const T = [...x.matchAll(/\d{1,3}(?:,\d{3})+(?!\d)|[\p{L}\p{N}]+(?:['’`ʼ][\p{L}]+)*['’]?/gu)].map(m => ({ w: m[0], a: m.index, b: m.index + m[0].length })), W = T.map(t => plainWord(t.w)), out = [];
  for (let i = 0, n = 0; i < T.length; n++) {
    const two = TIED[`${W[i]} ${W[i + 1]}`], num = two ? null : numberAt(W, i), k = two ? 2 : num ? num[2] : 1, both = near && TWOFACE[W[i]] && TWOFACE[W[i]].split(' '), a = T[i].a, b = T[i + k - 1].b;
    const keys = two ? [two] : num ? [numKey(num[0], num[1])] : both && !near.some(y => y.k === W[i]) && near.some((y, j) => y.k === both[0] && near[j + 1] && sameKey(near[j + 1].k, both[1])) ? both : keysOf(/^\d{1,3},/.test(T[i].w) ? T[i].w.replace(/,/g, '') : T[i].w);
    for (const key of keys) out.push({ k: key, a, b, w: x.slice(a, b), i: n });
    i += k;
  }
  return out;
}

// ---------- one line beside the other ----------
// the longest common part of two lists: pairs of their places
function common(A, B, eq) {
  const n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), out = [];
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = eq(A[i], B[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) { if (eq(A[i], B[j])) out.push([i++, j++]); else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return out;
}
// where two neighbours have changed their places; -1: nowhere, or not only that
function swapAt(a, b) {
  if (a.length !== b.length || a === b) return -1;
  let i = 0;
  while (a[i] === b[i]) i++;
  return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2) ? i : -1;
}
// one letter off, and neither another form of the word nor another word: a slip of the finger
const OTHERS = new Set('three there|quite quiet|angle angel|trial trail|diary dairy|causal casual|tried tired|untied united|scared sacred|dessert desert|latter later|dinner diner|hopping hoping|supper super|planned planed|filling filing|starring staring|through though|through thorough|county country'.split('|').flatMap(x => [x, x.split(' ').reverse().join(' ')]));
function slip(a, b) {
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || a === b || OTHERS.has(`${a} ${b}`)) return false;
  if (swapAt(a, b) >= 0) return true;
  let i = 0, e = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (e < Math.min(a.length, b.length) - i && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  const x = a.slice(i, a.length - e), y = b.slice(i, b.length - e);
  // a double letter written once, or a letter too many inside a long word; the ends of a word are what its forms differ in
  if (x.length + y.length === 1) { const c = x || y, l = x ? a : b; return l[i - 1] === c || l[i + 1] === c || (i > 1 && e > 1 && l.length > 6); }
  return x.length === 1 && y.length === 1 && i > 1 && e > 1 && Math.min(a.length, b.length) > 7;
}
// where the letters of one word differ from another
function letterMarks(a, b, at) {
  const low = x => x.toLowerCase().replace(/[’`ʼ]/g, "'"), A = [...low(a)], B = [...low(b)], P = common(A, B, (x, y) => x === y), sw = swapAt(low(a), low(b));
  if (sw >= 0) return [{ a: at + sw, b: at + sw + 2, m: 'wave', swap: true }];
  if (P.length < Math.max(A.length, B.length) * 0.5 || A.length < 3) return [{ a: at, b: at + a.length, m: 'wave' }];
  const out = [];
  let i = 0, j = 0;
  for (const [p, q] of [...P, [A.length, B.length]]) {
    if (p > i) out.push({ a: at + i, b: at + p, m: 'wave' });
    else if (q > j) out.push({ a: at + i, b: at + i + 1, m: i < A.length ? 'ins' : 'end' });
    i = p + 1; j = q + 1;
  }
  return out;
}
// n: how many faults, marks: their places in what was written, lost: words of the right answer that are not there
function weigh(said, right) {
  const B = wordsIn(right), A = wordsIn(said, B), P = common(A, B, (x, y) => sameKey(x.k, y.k)), r = { right, n: 0, slips: 0, less: 0, more: 0, marks: [], lost: [], order: false };
  const bag = L => L.map(x => x.k).sort().join(' ');
  let i = 0, j = 0;
  for (const [p, q] of [...P, [A.length, B.length]]) {
    const da = A.slice(i, p), db = B.slice(j, q);
    if (da.length && db.length) {
      r.n += Math.max(da.length, db.length);
      if (da.length === 1 && db.length === 1 && slip(da[0].k, db[0].k)) r.slips++;
      if (da.length === 1 && db.length === 1 && !/'/.test(da[0].w + db[0].w)) r.marks.push(...letterMarks(da[0].w, db[0].w, da[0].a)); else for (const x of da) r.marks.push({ a: x.a, b: x.b, m: 'wave' });
    } else if (da.length) { r.n += da.length; r.more += da.length; for (const x of da) r.marks.push({ a: x.a, b: x.b, m: 'wave' }); }
    else if (db.length) { r.n += db.length; r.less += db.length; const x = A[p]; r.marks.push(x ? (x.a ? { a: x.a - 1, b: x.a, m: 'gap' } : { a: 0, b: 1, m: 'ins' }) : { a: said.trimEnd().length, b: said.trimEnd().length + 1, m: 'end' }); }
    for (const x of db) r.lost.push(x);
    i = p + 1; j = q + 1;
  }
  r.marks = r.marks.filter((x, k, L) => L.findIndex(y => y.a === x.a && y.b === x.b) === k);
  r.order = r.n > 0 && A.length === B.length && bag(A) === bag(B);
  r.ok = !r.n;
  r.slip = r.n > 0 && r.n === r.slips;
  // nothing but two letters that have changed their places
  r.swap = r.n === 1 && r.marks.length === 1 && !!r.marks[0].swap;
  return r;
}
// the right answer nearest to what was written
const nearest = (said, all) => all.map(x => weigh(said, x)).reduce((a, b) => b.n < a.n ? b : a);
// One word was asked for, and the whole sentence is written: only what stands in the place of that word is judged. q: { a, en, z }: what is
// before it, the word, what is after it; no: the forms that are wrong there. null: it is not the whole sentence
function inPlace(said, q, no = []) {
  const lo = q.a.length, hi = lo + q.en.length, B = wordsIn(q.a + q.en + q.z), A = wordsIn(said, B), at = B.map(x => x.b > lo && x.a < hi), n = at.filter(Boolean).length, from = at.indexOf(true), to = from + n;
  if (A.length < Math.min(n + 2, B.length) || !n) return null;
  const P = common(A, B, (x, y) => sameKey(x.k, y.k)), was = P.filter(p => p[1] < from).pop(), next = P.find(p => p[1] >= to);
  if (!was && !next) return null;
  const i = was ? was[0] + 1 : 0, j = next ? next[0] : A.length, held = P.filter(p => p[1] >= from && p[1] < to), rest = A.slice(i, j).filter((_, k) => !held.some(p => p[0] === i + k)), bad = new Set(no.flatMap(w => wordsIn(w).map(x => x.k)));
  const ok = held.length === n && !rest.some(x => bad.has(x.k)) && rest.length <= (next ? next[1] : B.length) - (was ? was[1] + 1 : 0) - n, x = A[i] && i < j ? A[i] : A[j], end = said.trimEnd().length;
  return { right: q.en, ok, n: ok ? 0 : 1, slips: 0, less: 0, more: 0, lost: [], order: false, slip: !ok && n === 1 && rest.length === 1 && slip(rest[0].k, B[from].k), marks: ok ? [] : i < j ? rest.map(y => ({ a: y.a, b: y.b, m: 'wave' })) : [x ? { a: Math.max(0, x.a - 1), b: x.a || 1, m: x.a ? 'gap' : 'ins' } : { a: end, b: end + 1, m: 'end' }] };
}
const isWord = x => !/\s/.test(String(x).trim());
function faultText(r, word) {
  if (r.swap) return 'Две буквы стоят наоборот. Поменяй их местами.';
  if (r.slip && r.marks.every(m => m.m === 'ins' || m.m === 'end')) return r.slips > 1 ? 'Не хватает букв. Места отмечены.' : 'Не хватает буквы. Место отмечено.';
  if (r.slip) return r.slips > 1 ? 'Опечатки. Поправь отмеченные буквы.' : 'Опечатка. Поправь отмеченную букву.';
  if (r.order) return 'Слова верные. Проверь их порядок.';
  if (word) return r.marks.every(m => m.m === 'ins' || m.m === 'end') ? 'Почти. Здесь не хватает буквы.' : r.marks.some(m => m.m === 'wave' && m.b - m.a > 2) ? 'Это другое слово. Вспомни ещё раз.' : 'Почти. Проверь отмеченное место.';
  if (r.less && r.less === r.n) return r.n > 1 ? 'Не хватает слов. Места отмечены.' : 'Не хватает слова. Место отмечено.';
  if (r.more && r.more === r.n) return r.n > 1 ? 'Есть лишние слова. Они отмечены.' : 'Одно слово лишнее. Оно отмечено.';
  return r.n > 3 ? 'Пока не так. Проверь отмеченные места.' : 'Почти. Проверь отмеченное место.';
}
// what can be written by ear in one way only: no addresses, numbers of phones, names letter by letter
const heardWell = x => !/[@\d]|\b(?:dot|at)\s+(?:com|example)\b|(?:^|[^\w'’])[b-hj-z](?![\w'’])/i.test(x) && !/(?:\b[A-Za-z]-){2}/.test(x);
// «In the morning I drink tea» and «I drink tea in the morning» are the same: words of time may stand at either end of a sentence, and so may
// its smaller part: «If it rains, we'll stay» and «We'll stay if it rains»
const WHEN = "(?:yesterday|today|tomorrow|tonight|now|one day|(?:yesterday|tomorrow|this|last|next|every|on) (?:morning|afternoon|evening|night|day|week|weekend|month|year|summer|winter|spring|autumn|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)|at (?:night|noon|midnight|the weekend|weekends|\\w+ o['’]clock|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))|in (?:the (?:morning|afternoon|evening|summer|winter|spring|autumn)|summer|winter|spring|autumn|january|february|march|april|may|june|july|august|september|october|november|december)|(?:after|before) (?:lunch|dinner|breakfast|work|school)|(?:an?|two|three|five|ten|many|\\w+) (?:minutes?|hours?|days?|weeks?|months?|years?) ago)";
const WHEN_A = new RegExp(`^(${WHEN}),? (.+)$`, 'i'), WHEN_Z = new RegExp(`^(.+?),? (${WHEN})$`, 'i'), PART = '(?:if|when|because|unless|although|though|while|as soon as|before|after|until)', PART_A = new RegExp(`^(${PART} [^,]+), ([^,]+)$`, 'i'), PART_Z = new RegExp(`^([^,]+?),? ((?:if|when|because|unless|although|though|while|as soon as) .+)$`, 'i');
// one order only: «The meeting is on Monday», «It is late now», «I don't know if he is here», «He talks as if he owned the place», «Now is the time»
const FIXED = /^(?:it|today|tomorrow|yesterday)\b|^(?:is|are|was|were|has|have|will|can|does|do|did)\b|\b(?:is|are|was|were|am|be|know|knows|knew|ask|asks|asked|wonder|wondered|sure|tell|told|say|said|see|remember|doubt|like|love|hate|means|goal)(?: \w+)?$|\b(?:goal is|means) |\b(?:as|the|an?|even|only|just|that's|and|or|but|of|to|for|with|day|days|time|moment|year|reason|see if)$/i;
function turnedOf(en) {
  const x = en.replace(/[.!…]+$/, ''), a = PART_A.exec(x) || WHEN_A.exec(x), b = a ? null : WHEN_Z.exec(x) || PART_Z.exec(x), [first, rest] = a ? [a[2], a[1]] : b ? [b[2], b[1]] : [];
  return !first || /[?–]/.test(en) || (a ? /^(?:is|are|was|were)\b/i.test(first) : FIXED.test(rest) || /,/.test(rest)) ? [] : [`${first} ${rest}`];
}
// every way a sentence may be said: its own, the ones known to be right too, the same with its time at the other end
const waysOf = q => { const L = [q.en, ...arrOf(q.also)]; return [...L, ...L.flatMap(turnedOf)]; };
