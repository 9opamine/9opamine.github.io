'use strict';
// The journal of a student: one short line for every lesson with its homework, and one for every day with practice. The results of a
// lesson are kept for the last twenty only, the journal stays: the page of statistics is counted from it alone.

// a day by its name, 20261223, and back to its first moment
const dayKey = (t = Date.now()) => { const d = new Date(t); return String(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()); };
const dayAt = k => new Date(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6, 8)).getTime();
// the beginning of the day that was so many days before
const dayBack = (n, at) => { const d = at ? new Date(at) : new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n).getTime(); };

// ---------- what kind of mistake it was ----------
// Worked out from the two sentences alone: which words are not the same, and in what way
const SLIPS = { verb: 'Глаголы', prep: 'Предлоги', art: 'Артикли', order: 'Порядок слов', form: 'Формы слов', word: 'Выбор слова' };
const slipOf = (() => {
  const set = x => new Set(x.split(' ')), ART = set('a an the'), BE = set('am is are was were be been being'), AUX = set('am is are was were be been being do does did done have has had having will would shall should can could may might must');
  const PREP = set('in on at to for from of with by about into onto over under between during since until till through across against without within towards near behind before after off up down out than as');
  // words whose forms are not made by an ending
  const KIN = ['i me my mine', 'he him his', 'she her hers', 'we us our ours', 'they them their theirs', 'you your yours', 'it its', 'who whom whose', 'this these', 'that those', 'child children', 'man men', 'woman women', 'person people', 'foot feet', 'tooth teeth', 'mouse mice', 'good well better best', 'bad badly worse worst', 'more most', 'less least'];
  const DAILY = set('work live like want need play study help call ask talk listen watch use try start stop open close love hate look walk travel visit cook clean finish change move wait stay learn enjoy believe hope plan decide depend seem happen agree prefer remember arrive worry cost rain belong');
  const SOFT = set('always never often usually sometimes also really just only still already'), ONE = set('he she it who that which everybody everyone nobody someone i you we they'), COUNT = set('a an the my your his her its our their this that these those many much some any few several two three four five six seven eight nine ten of no all other every each new good big'), MODAL = set('can could must should may might will would shall');
  let row = null;
  const fam = w => { if (!row) { row = new Map(); for (const g of VERBS) for (const v of g.list) for (const x of `${v.a}/${v.b}/${v.c}`.split('/')) if (!row.has(x)) row.set(x, v.a); for (const [k, l] of [['be', 'am is are being'], ['do', 'does doing'], ['have', 'has having'], ['go', 'goes going']]) for (const x of l.split(' ')) row.set(x, k); KIN.forEach((l, i) => { for (const x of l.split(' ')) row.set(x, '#' + i); }); } return row.get(w); };
  const CUT = [[/ies$/, 'y'], [/ied$/, 'y'], [/(ss|sh|ch|x|o)es$/, '$1'], [/s$/, ''], [/ed$/, ''], [/ed$/, 'e'], [/ing$/, ''], [/ing$/, 'e'], [/([bdgklmnprt])\1(?:ed|ing|er|est)$/, '$1'], [/ily$/, 'y'], [/ly$/, ''], [/i?er$/, ''], [/er$/, 'e'], [/i?est$/, ''], [/est$/, 'e'], [/ier$/, 'y'], [/iest$/, 'y']];
  const roots = w => new Set([w, ...CUT.filter(([re]) => re.test(w)).map(([re, to]) => w.replace(re, to))].filter(x => x.length > 1));
  // an irregular verb has endings too: takes, taking
  const verbOf = w => { for (const x of roots(w)) { const f = fam(x); if (f && f[0] !== '#') return f; } return ''; };
  const list = x => String(x || '').toLowerCase().replace(/[’`´]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\b(?:can't|cannot)\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not').replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ve\b/g, ' have').replace(/'ll\b/g, ' will').replace(/'d\b/g, ' would').replace(/\b(he|she|it|that|there|here|what|who|where|how)'s\b/g, '$1 is').replace(/'s\b/g, " 's").split(/\s+/).filter(x => x && x !== "'");
  const without = (a, b) => { const r = [...b]; return a.filter(x => { const i = r.indexOf(x); if (i < 0) return true; r.splice(i, 1); return false; }); };
  const before = (l, w) => { let i = l.indexOf(w) - 1; while (i >= 0 && SOFT.has(l[i])) i--; return i < 0 ? '' : l[i]; };
  const ends = (w, e) => w.endsWith(e) && w.length > e.length + 1;
  // two forms of one word: is it a verb
  const pair = (x, y, B) => {
    const a = fam(x), b = fam(y), p = before(B, y);
    if (a && a === b) return a[0] === '#' ? 'form' : 'verb';
    if (verbOf(x) && verbOf(x) === verbOf(y)) return COUNT.has(p) && !ONE.has(p) ? 'form' : 'verb';
    const r = roots(y);
    if (![...roots(x)].some(z => r.has(z))) return '';
    const long = w => ends(w, 'ed') || ends(w, 'ing');
    if (long(x) && long(y)) return BE.has(p) || /^(?:very|so|get|got|feel|felt)$/.test(p) ? 'form' : 'verb';
    if (long(x) || long(y)) return 'verb';
    if (ends(x, 's') !== ends(y, 's')) return ONE.has(p) && !(p === 'that' || p === 'it') || (!COUNT.has(p) && [...r].some(z => DAILY.has(z))) || p === 'it' ? 'verb' : 'form';
    return 'form';
  };
  return (said, correct) => {
    const A = list(said), B = list(correct), a = without(A, B), rest = without(B, A), odd = [], n = { verb: 0, form: 0 };
    if (!A.length || !B.length || A.join() === B.join()) return 'word';
    const same = (l, o) => { const r = [...o]; return l.filter(x => { const i = r.indexOf(x); if (i < 0) return true; r.splice(i, 1); return false; }).join(); }, turned = same(A, a) !== same(B, rest);
    if (!a.length && !rest.length) return 'order';
    // "to" before a verb belongs to it: want to go
    const all = [...a, ...rest], l = a.includes('to') ? A : B, i = l.lastIndexOf('to'), inf = all.includes('to') && (MODAL.has(l[i - 1]) || !!verbOf(l[i + 1] || '') || DAILY.has(l[i + 1]));
    for (const x of a) { const j = rest.findIndex(y => pair(x, y, B)); if (j < 0) odd.push(x); else n[pair(x, rest.splice(j, 1)[0], B)]++; }
    odd.push(...rest);
    if (n.verb) return 'verb';
    if (n.form) return 'form';
    const free = odd.filter(x => !AUX.has(x) && !PREP.has(x) && !ART.has(x) && x !== 'not' && x !== "'s" && x !== 'more' && x !== 'most');
    if (free.length) return turned ? 'order' : 'word';
    if (odd.some(x => AUX.has(x)) || inf) return 'verb';
    if (odd.some(x => PREP.has(x))) return 'prep';
    if (odd.some(x => x === "'s" || x === 'more' || x === 'most')) return 'form';
    return odd.some(x => ART.has(x)) ? 'art' : 'word';
  };
})();

// ---------- the journal ----------
// S.past, the newest first: { at, key, t, lv, tr, sec, r, n: right and all answers, k: { kind of a task: [right at once, all], chat: [typed phrases
// without a mistake, all] }, e, u: English and Russian words the student said aloud, x: English words they typed (the lessons before did not tell the
// two apart, there is no x in them), w: words of the teacher, s: spoken phrases of three English words and more, b: mistakes marked in them, m: { the
// kind of a mistake: how many },
// d: new words, v, trial, h: { l: [[part of the homework, done, right at once, answers]], s: seconds, end } }
// S.days: { 20261223: [seconds of lessons, of homework, of practice: words and tests, words that were right, words that were asked, answers of tests that
// were right, all of them] }
const Diary = {
  on: 0, t: 0,
  day(t) { const k = dayKey(t), d = S.days[k] || (S.days[k] = []); while (d.length < 7) d.push(0); return d; },
  from(h, log = h.log, sec = (h.min || 0) * 60) {
    const p = { at: h.at, key: h.key, t: h.title, lv: h.level || '', sec, r: h.right || 0, n: h.total || 0, e: 0, u: 0, w: 0, s: 0, b: 0, m: {}, d: arrOf(h.words).length };
    if (h.trial) p.trial = 1;
    if (h.v != null) p.v = h.v;
    const typed = arrOf(log).some(x => x.w), chat = [0, 0];
    if (typed) p.x = 0;
    for (const x of arrOf(log)) {
      const e = (String(x.x).match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g) || []).length, u = (String(x.x).match(/[А-Яа-яЁё]+(?:-[а-яё]+)*/g) || []).length;
      if (x.r === 't') p.w += e + u; else if (x.w) { p.x += e; if (e > 2) chat[1]++; } else { p.e += e; p.u += u; if (e > 2) p.s++; }
    }
    for (const x of arrOf(h.mistakes)) { const k = slipOf(x.said, x.correct); p.m[k] = (p.m[k] || 0) + 1; if (x.w) chat[0]++; else p.b++; }
    if (chat[1]) p.k = { chat: [Math.max(0, chat[1] - chat[0]), chat[1]] };
    return p;
  },
  put(p) { S.past = [p, ...S.past.filter(x => x.at !== p.at)].sort((a, b) => b.at - a.at).slice(0, 400); return p; },
  // a lesson has ended
  lesson(L, rep) {
    const p = this.from(rep, L.log, Math.round(L.elapsed / 1000)), k = p.k = p.k || {};
    p.x = p.x || 0;
    // the questions of the level test count as well; its last one is a talk, there is nothing right or wrong in it
    for (const it of L.taskLog) if (tried(it) && !it.talk) { const id = it.k === 'q' ? it.options.length ? 'choose' : 'translate' : ({ turn: 'fix', order: 'fix', heard: 'choose', dictate: 'write', ask: 'answer' })[it.kind] || it.kind, c = k[id] || (k[id] = [0, 0]); c[1]++; if (it.state === 'ok' && !it.tries && !it.late) c[0]++; }
    this.put(p);
    this.day(rep.at)[0] += p.sec;
  },
  // right at the first try in the tasks of a lesson, and all of them
  first(p) { const l = Object.entries(p.k || {}).filter(([k]) => k !== 'chat').map(x => x[1]); return l.length ? l.reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]) : [p.r, p.n]; },
  // how many lessons there were: the reports are kept for the last twenty only
  get all() { return Math.max(S.past.length, S.history.length); },
  of(rep) { return S.past.find(p => p.at === rep.at) || this.put(this.from(rep)); },
  // the homework has gone on
  work(rep) {
    const s = rep.hwk && rep.hwk.sum;
    if (!s) return;
    const p = this.of(rep);
    p.h = { l: s.list.map(([id, done, n = 0, , ok = 0]) => [id, done, ok, n]), s: p.h ? p.h.s : 0, ...(rep.hwk.end ? { end: rep.hwk.end } : {}) };
  },
  // a word was asked
  word(ok) { const d = this.day(); d[4]++; if (ok) d[3]++; },
  // a question of a test or of a practice
  quiz(ok) { const d = this.day(); d[6]++; if (ok) d[5]++; },
  // The time of the homework and of the words goes from one touch to the next; a longer pause counts as a minute
  tick() {
    const now = Date.now(), on = S.screen === 'homework' ? 1 : /^(?:again|test|theory|play)$/.test(S.screen) ? 2 : 0, sec = on && on === this.on ? Math.min(60, (now - this.t) / 1000) : 0;
    this.on = on; this.t = now;
    if (!sec) return;
    const d = this.day(), p = on === 1 && typeof Work !== 'undefined' && Work ? this.of(Work.rep) : null;
    d[on] = Math.round(d[on] + sec);
    if (p && p.h) p.h.s = Math.round(p.h.s + sec);
  },
  // seconds of practice on a day, and how many of them make a full day
  sec: t => (S.days[dayKey(t)] || []).slice(0, 3).reduce((a, x) => a + x, 0),
  goal: () => (S.set.day || 20) * 60,
  // Days in a row. A day counts from its first minute on; today does not break the row while it is still going on
  row() {
    const on = t => this.sec(t) >= 60, keys = Object.keys(S.days).filter(k => on(dayAt(k))).sort(), now = on(Date.now());
    let n = 0, best = 0, run = 0, was = 0;
    for (let i = now ? 0 : 1; on(dayBack(i)); i++) n++;
    for (const k of keys) { const t = dayAt(k); run = was && dayBack(1, t) === was ? run + 1 : 1; best = Math.max(best, run); was = t; }
    return { n, best, keys, now };
  },
  // this week from its Monday
  week() { const a = (new Date().getDay() + 6) % 7; return Array.from({ length: 7 }, (_, i) => { const t = dayBack(a - i); return { t, s: i > a ? 0 : this.sec(t), now: i === a, far: i > a }; }); },
  // what was there before the journal, or has come from another device without it
  fill() {
    for (const h of S.history) if (!S.past.some(p => p.at === h.at)) this.put(this.from(h));
    for (const h of S.history) if (h.hwk && h.hwk.sum && !this.of(h).h) this.work(h);
    const by = {};
    for (const p of S.past) { const k = dayKey(p.at); by[k] = (by[k] || 0) + p.sec; }
    for (const [k, s] of Object.entries(by)) { const d = this.day(dayAt(k)); if (d[0] < s) d[0] = s; }
    const all = Object.keys(S.days).sort();
    for (const k of all.slice(0, Math.max(0, all.length - 800))) delete S.days[k];
  }
};
if (!PREVIEW) {
  for (const x of ['pointerdown', 'keydown']) document.addEventListener(x, () => Diary.tick(), { capture: true, passive: true });
  window.addEventListener('pagehide', () => { if (Diary.on) { Diary.tick(); save(); } });
}
