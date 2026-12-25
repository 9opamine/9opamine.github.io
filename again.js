'use strict';
// The words on the sheets of hw.js. New ones are looked at and listened to, then recognised, put together of letters, and in the end written from memory. The ones of
// this day are written at once, in their own sentence when they have one. What had to be shown comes once more at the end.

// ---------- the kinds ----------
// New words. There is nothing to answer: they are said one after another, and the one that sounds stands in colour
PAPER.meet = {
  name: 'Новые слова', own: true, btn: 'Понятно', redo: 'Послушать все слова', sign: () => IC.vol,
  title: P => [P.T.ask, Say.no ? 'Прочитай вслух' : 'Нажми на\u00a0слово, послушай и\u00a0повтори'],
  // the three forms of a verb stand in the columns in which they are written afterwards
  row: (w, i) => `<div class="hq hm" data-i="${i}"><button class="hm-b" type="button" data-act="hw-word" data-v="${i}" aria-label="Прослушать: ${esc(w.en)}"><b lang="en">${w.v ? [w.v.a, w.v.b, w.v.c].map(x => `<i>${esc(x)}</i>`).join('') : esc(w.en)}</b><span class="hm-t"><span>${txt(w.ru)}</span>${w.ex ? `<small lang="en">${exHTML(w.ex, w.en)}</small>` : ''}</span></button><button class="hm-k" type="button" data-act="hw-know" data-v="${i}">Уже знаю</button></div>`,
  // a long expression takes all of the width, and the button stands beside its translation
  wide(P) { const l = P.T.q.filter(Boolean); P.w.classList.toggle('hm-w', l.some(w => w.v || w.en.length > 15)); P.w.classList.toggle('hm-3', l.some(w => w.v)); },
  open(P, T) {
    P.w.innerHTML = T.q.map((w, i) => w ? this.row(w, i) : '').join('');
    this.wide(P);
  },
  rowOf: (P, i) => $(`.hm[data-i="${i}"]`, P.w),
  // from this word to the last one; one: only this
  play(P, i, wait, one) {
    const all = this.all && !one;
    this.hush(P);
    this.all = all;
    this.sound(P);
    const n = this.n, w = P.T.q[i], el = w && this.rowOf(P, i);
    if (!el) { if (w === undefined) { this.all = false; return this.sound(P); } return this.play(P, i + 1, wait, one); }
    this.t = setTimeout(() => {
      if (Say.no) return;
      const off = () => { if (this.n !== n) return; el.classList.remove('on'); if (!one) this.play(P, i + 1, 900); };
      Say.say(w.en.replace(/ – /g, ', '), 0.9, off).then(ok => { if (ok && this.n === n && Say.u) el.classList.add('on'); });
    }, wait);
  },
  hush(P) { this.n = (this.n || 0) + 1; clearTimeout(this.t); Say.stop(); if (this.all) { this.all = false; this.sound(P); } for (const x of P.w.querySelectorAll('.hm.on')) x.classList.remove('on'); },
  // all of them, one after another; touched once more they stop
  hint(P) { if (this.all) return this.hush(P); this.play(P, 0, 0); this.all = true; this.sound(P); },
  sound(P) { const b = $('[data-act=hw-hint]', P.head), on = !!this.all; if (!b || P.K !== this) return; b.innerHTML = on ? IC.pause : IC.vol; b.title = on ? 'Остановить' : this.redo; b.setAttribute('aria-label', b.title); },
  ready: () => true,
  go(P) { P.o.step(P.T, 0, 1, '', false); P.fin = true; P.marks(); P.next(); },
  // a word that is known already goes away, the next one that waits comes in its place
  know(P, i) {
    const el = this.rowOf(P, i), w = P.T.q[i];
    if (!el || !w || el.inert) return;
    this.hush(P);
    el.inert = true;
    const n = P.o.know(P.T, i), out = move(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(-28px,0,0)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }), next = () => {
      if (paperNow !== P || !el.isConnected) return;
      if (!n) { P.flow(() => el.remove()); if (!P.T.q.some(Boolean)) P.o.none(P); return; }
      el.insertAdjacentHTML('afterend', this.row(n, i));
      el.remove();
      this.wide(P);
      move(this.rowOf(P, i), [{ opacity: 0, transform: 'translate3d(28px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: 460 });
    };
    if (out) out.finished.then(next, next); else next();
  },
  stop(P) { this.hush(P); }
};
// What a word means, or which word it is. A wrong choice is not lost: it says what it means itself
PAPER.mean = {
  ...pickOne, name: 'Значение', ask: 'Что это значит', cls: 'hq-i',
  html: q => `<p class="hq-s"${q.back ? `>${txt(q.ru)}` : ` lang="en">${sayLine(q.en)}`}</p>${hqOpts(q.o, !q.back)}`,
  test: L => ({ ok: L.v === L.q.r, i: L.v }),
  first: (L, x) => { const a = L.q.o[x.i], b = L.q.t[x.i], A = a[0].toUpperCase() + a.slice(1); return L.q.back ? `${A} – это «${b}».` : `«${A}» – это ${b}.`; },
  why: () => '',
  hints: pickOneOut
};
// A new word is put together of its letters, before it is written from memory. The letters can be typed as well
PAPER.spell = {
  ...PAPER.build, name: 'По буквам', ask: 'Собери слово', sub: 'Нажимай на\u00a0буквы по\u00a0порядку. Их\u00a0можно переставлять', sec: 8, cls: 'hq-ab', sep: '',
  first: () => 'Буквы верные, но\u00a0порядок другой.',
  bits: L => [...L.q.en],
  type(L, x) { const b = L.X.find(b => !b.disabled && b.textContent.toLowerCase() === x.toLowerCase()); if (b) b.click(); },
  erase(L) { const c = L.line.lastElementChild; if (c && !c.disabled) c.click(); }
};
// letters that do not stand right from the start
const lettersOf = en => { const a = [...en]; let m = a; for (let i = 0; i < 9 && m.join('') === en; i++) m = mixUp(a); return m; };
// An irregular verb: its second and third form
PAPER.verbs = {
  ...writeIt, exact: true, name: 'Три формы', ask: 'Впиши вторую и\u00a0третью форму', cls: 'hq-v',
  html: q => `<div class="hq-f"><p><b lang="en">${esc(q.v.a)}</b><span>${txt(q.ru)}</span></p>${['Вторая форма', 'Третья форма'].map(label => hfHTML({ line: true, max: 24, label })).join('')}</div>`,
  // be has two second forms: one of them is enough
  forms: x => { const l = x.split('/'); return l.length > 1 ? [...l, l.join(' '), l.join(', '), x] : l; },
  right: L => [L.q.v.b, L.q.v.c],
  full: L => L.F.every(f => f.classList.contains('end') || Hf.val(f)),
  test(L) { const R = this.right(L).map((w, i) => nearest(Hf.val(L.F[i]), this.forms(w))); return { ok: R.every(r => r.ok), R, r: R.find(r => !r.ok) || R[0], v: L.F.map(Hf.val).join(' – ') }; },
  first: (L, x) => faultText(x.r, true),
  no(L, P, x) { x.R.forEach((r, i) => { if (r.ok) Hf.end(L.F[i], esc(Hf.val(L.F[i])), 'ok'); else Hf.mark(L.F[i], r.marks); }); },
  ok(L) { this.right(L).forEach((w, i) => Hf.end(L.F[i], esc(w), 'ok')); this.say(L); },
  bad(L) { this.right(L).forEach((w, i) => { const v = Hf.val(L.F[i]), ok = nearest(v, this.forms(w)).ok; Hf.end(L.F[i], `${v && !ok ? `<s>${esc(v)}</s> ` : ''}<b>${esc(w)}</b>`, ok ? 'ok' : 'mend'); }); this.say(L); },
  say(L) { $('.hq-f span', L.el).insertAdjacentHTML('beforeend', sayBtn([L.q.v.a, ...this.right(L)].join(', ').replace(/\//g, ', '))); },
  why: () => '',
  // two verbs that change in the same way, then the first letters
  hints(L) { const g = VERBS.find(g => g.list.some(v => v.a === L.q.v.a)), like = g ? mixUp(g.list.filter(v => v.a !== L.q.v.a)).slice(0, 2) : []; return [like.length && { x: `Меняется так же, как <span lang="en">${like.map(v => esc(`${v.a} – ${v.b} – ${v.c}`)).join('</span> и\u00a0<span lang="en">')}</span>` }, { x: `Первые буквы: <span class="hq-z" lang="en">${this.right(L).map(w => esc(bones(w))).join(' – ')}</span>` }]; }
};
// A word is written into its own sentence. The right word in another form, or another word that would do there, is told of and does not count
PAPER.fit = {
  ...PAPER.form, exact: false, name: 'В предложении', ask: 'Впиши слово', sub: '', mine: L => L.st === 'bad',
  // what the word means is the question here, it stands there from the start
  html: q => `${hqEn(holeIn({ ...q, ru: '' }, hfHTML({ max: 60 })))}<p class="hq-r">${twoSaid(txt(q.ru))}</p>`,
  test(L) { const x = PAPER.form.test.call(this, L), q = L.q; return x.ok ? x : { ...x, near: wordForms(q.w.en).some(f => weigh(x.v, f).ok) ? 'Слово верное. Здесь нужна другая его форма.' : twinOf(x.v, { en: q.en, ru: q.ru }) }; }
};

// ---------- which sheets ----------
// a word of a set or of the dictionary as a line; w: whose it is
const recallLine = w => ({ en: w.en, ru: w.ru, ex: w.ex || '', w });
// where a word stands in its own sentence, once and only once, and the sentence is a short one
function inOwn(w) {
  const m = w.ex && nWords(w.ex) < 13 && !/\b(?:some(?:one|body|thing)|one['’]s)\b/i.test(w.en) && wordPlace(w.ex, w.en);
  if (!m) return null;
  const at = m.index + m[1].length, a = w.ex.slice(0, at), z = w.ex.slice(at + m[2].length);
  return wordPlace(z, w.en) || nWords(a + z) < 2 ? null : { a, en: m[2], z, ru: w.ru, w, tip: wordForms(w.en).some(x => norm(x) === norm(m[2])) ? '' : 'Слово стоит не в\u00a0начальной форме: её подсказывают соседи.' };
}
// The names of the rows. n: how many stand on the sheet, i: which one it is, of how many
const NUM_OF = ['', 'одно', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь'], ONE_OF = { пара: 'одна', глагол: 'один' }, UP1 = x => x[0].toUpperCase() + x.slice(1);
const countName = (n, W, i, of) => { const x = n === 1 ? ONE_OF[W] || NUM_OF[1] : W === 'пары' && n === 2 ? 'две' : NUM_OF[n]; return i === 0 ? UP1(`${x} ${W}`) : i === of - 1 && of > 2 && n > 1 ? `Последние ${x}` : `${['', 'Ещё', 'И\u00a0ещё', 'И\u00a0снова'][i] || 'Ещё'} ${x}`; };
const wordsN = n => nWord(n, 'слово', 'слова', 'слов');
// The words from memory. A phrase is put together, of a pair the second half is written, every other word that has a sentence is written into it.
// Sheets of one kind are one row of the list, words stand before the others and after them; when there is one kind only, every sheet has its row
function recall(list) {
  const by = { words: [], own: [], build: [], half: [] };
  for (const w of list) {
    if (/ – /.test(w.en)) { const [a, ...b] = w.en.split(' – '); by.half.push({ a: `${a} – `, en: b.join(' – '), z: '', ru: w.ru, w }); continue; }
    if (wordForms(w.en)[0].split(/\s+/).length > 3) { const en = w.en.replace(/\s*\([^)]*\)/g, ''); by.build.push({ en, ru: w.ru, w: piecesOf(en), word: w }); continue; }
    const s = by.own.length <= by.words.length ? inOwn(w) : null;
    if (s) by.own.push(s); else by.words.push(recallLine(w));
  }
  const W = evenly(by.words, 8), O = evenly(by.own, 6), B = evenly(by.build, 4), H = evenly(by.half, 6), n = [W, O, B, H].filter(x => x.length).length;
  const put = (L, g, name, T, w) => L.map((q, i) => n > 1 ? { g, name, ...T, q } : { name: countName(q.length, w(q.length), i, L.length), ...T, q });
  const cut = n > 1 && W.length > 2 ? Math.ceil(W.length / 2) : W.length;
  return [
    ...put(W.slice(0, cut), 'mem', 'По памяти', { k: 'words' }, wordsN),
    ...put(O, 'own', 'В предложении', { k: 'fit' }, n => nWord(n, 'предложение', 'предложения', 'предложений')),
    ...put(B, 'build', 'Фразы', { k: 'build' }, n => nWord(n, 'фраза', 'фразы', 'фраз')),
    ...put(H, 'half', 'Пары слов', { k: 'fit', ask: 'Впиши вторую половину пары' }, n => nWord(n, 'пара', 'пары', 'пар')),
    ...put(W.slice(cut), 'mem2', 'Ещё слова', { k: 'words' }, wordsN)
  ];
}
const recallVerbs = list => evenly(mixUp(list), 6).map((q, i, L) => ({ k: 'verbs', name: countName(q.length, nWord(q.length, 'глагол', 'глагола', 'глаголов'), i, L.length), q: q.map(v => ({ v, ru: v.ru, en: v.a })) }));
// a question about a new word with two wrong answers of its set; back: from Russian
function meanLine(w, s, back) {
  const k = back ? 'en' : 'ru', t = back ? 'ru' : 'en', no = wrongsOf(w, s, k), o = mixUp([w[k], ...no]);
  return { en: w.en, ru: w.ru, back, o, r: o.indexOf(w[k]), t: o.map(x => (s.words.find(y => y[k] === x) || w)[t]), w };
}
// The way of new words: the groups are met and asked about one after another, then come all of them. was: the sheets that are here already
function learnSheets(me, was = []) {
  const { G, set } = me, all = G.flat(), out = [], old = new Map(was.filter(T => T.how || T === (me.paper && me.paper.T)).map(T => [T.id, T]));
  const put = (id, T) => { if (T.q.length) out.push(old.get(id) || { id, ...T }); };
  G.forEach((g, n) => {
    const one = g.length === 1, W = nameSet(set, one ? 1 : 2), name = countName(g.length, nameSet(set, g.length), n, G.length);
    put('meet' + n, { k: 'meet', g: n, name, ask: set.verbs ? 'Запомни три формы' : `${!one ? 'Новые' : W === 'пара' ? 'Новая' : 'Новое'} ${W}`, q: g });
    if (set.verbs) put('verbs' + n, { k: 'verbs', g: n, name, q: mixUp(g).map(w => ({ v: w.v, ru: w.ru, en: w.a, w })) });
    else {
      put('mean' + n, { k: 'mean', g: n, name, once: true, ask: n % 2 ? 'Как это по-английски' : 'Что это значит', q: mixUp(g).map(w => meanLine(w, set, n % 2 === 1)) });
      put('spell' + n, { k: 'spell', g: n, name, once: true, q: mixUp(g.filter(w => /^[a-z]{3,11}$/i.test(w.en))).map(w => ({ en: w.en, ru: w.ru, w: lettersOf(w.en), word: w })) });
    }
  });
  if (set.verbs) return out;
  const short = mixUp(all.filter(w => w.en.length < 18 && w.ru.length < 24)).slice(0, 5);
  if (short.length > 3) put('pairs', { k: 'pairs', name: 'Пары', once: true, q: short.map(recallLine), m: mixUp(short.map((_, i) => i)) });
  const done = new Set([...old.values()].filter(T => /^all/.test(T.id)).flatMap(T => { out.push(T); return T.q.map(q => q.word || q.w); }));
  const rest = recall(mixUp(all.filter(w => !done.has(w)))), one = !rest.some(T => T.g);
  rest.forEach((T, i) => out.push({ id: `all${done.size}-${i}`, ...T, ...(one ? { g: 'mem', name: 'По памяти' } : {}) }));
  return out;
}
// three at a time, and never one alone when it can be two and two
const inThrees = list => { const l = list.slice(), out = []; while (l.length) out.push(l.splice(0, l.length === 4 || l.length === 2 ? 2 : 3)); return out; };

// ---------- from the first sheet to the last ----------
const Again = {
  now: null,
  // words: those of this day; more: a few before their day; hard: where there were mistakes; verbs and g3: the irregular verbs;
  // s:fruit new words of a set, r:fruit its words once more
  open(kind) {
    const [, way, id] = /^([sr]):(.+)$/.exec(kind) || [], g = /^g(\d+)$/.exec(kind), set = way ? setBy(id) : g ? VSETS[g[1]] : null, verbs = !!g || kind === 'verbs', m = dictBy();
    const fresh = way === 's' ? set.words.filter(w => boxOf(set, w, m) < 1) : g ? set.words.filter(w => boxOf(set, w, m) < 0) : [];
    // a pattern of verbs is learnt while there are new ones in it, then it is repeated
    const learn = way === 's' || (g && fresh.length > 0);
    const due = l => l.slice().sort((a, b) => byDue(verbState(a), verbState(b))).slice(0, ONCE);
    const list = learn ? fresh.splice(0, verbs ? 8 : ONCE_NEW) : way ? set.words.map(w => m.get(w.en.toLowerCase())).filter(Boolean).sort(byDue).slice(0, ONCE)
      : g ? due(VERBS[g[1]].list) : verbs ? due(VERBS.flatMap(x => x.list).filter(v => S.verbs[v.a] && isDue(verbState(v)))) : kind === 'more' ? S.dict.slice().sort(byDue).slice(0, 12) : kind === 'hard' ? hardWords().slice(0, 12) : wordsToday();
    if (!list.length) return void (S.screen === 'again' && Cab.open('words', set ? set.id : ''));
    this.stop();
    screenIn('again');
    document.title = `${learn ? 'Новые слова' : 'Повторение'} · ${BRAND}`;
    document.body.classList.add('doing');
    // n: how many words are done, miss: those that had to be shown
    const me = this.now = { kind, set, verbs, learn, wait: fresh, known: new Set(), n: 0, miss: [], home: set ? set.id : verbs ? 'verbs' : '', title: set && !verbs ? set.t : verbs ? 'Глаголы' : kind === 'hard' ? 'Трудные слова' : 'Слова', sub: learn && !verbs ? 'Новые слова' : g ? set.t : 'Повторение' };
    if (learn) me.G = verbs ? evenly(list, 4) : inThrees(list);
    // what did not come right is looked at first and only then written
    const hard = kind === 'hard' ? inThrees(list).map(q => ({ k: 'meet', g: 'meet', name: 'Вспомнить', ask: 'Вспомни эти слова', q })) : [];
    this.lay(learn ? learnSheets(me) : verbs ? recallVerbs(list) : [...hard, ...recall(mixUp(list))], 0);
  },
  lay(tasks, at, over) {
    const me = this.now, p = me.paper = new Paper({
      title: me.title, sub: me.sub, t: teacher(), dock: 'words', last: 'Готово', final: true, pass: 'Не помню',
      how: T => T.how || [],
      draft: T => T.d || null,
      keep: (T, x) => { T.d = x; },
      step: (T, i, how) => this.step(T, i, how),
      know: (T, i) => this.know(T, i),
      none: P => this.none(P),
      mine: (P, L) => mineOk(P, L),
      ask: (T, L, x) => { const q = L.q || T.q[0]; return helpText(courseLevel() || 'A1', T, { ru: q.ru, answer: q.v ? `${q.v.a} – ${q.v.b} – ${q.v.c}` : q.a != null ? q.a + q.en + q.z : q.en }, x); },
      close: () => Cab.open('words', me.home),
      end: P => this.end(P),
      again: i => { if (this.now === me && me.paper === p) this.lay(p.tasks, i); }
    });
    p.fill(tasks);
    p.open(at, true);
  },
  // Recognising is not counted, and neither is the second time. A new word begins its way in the dictionary, an old one takes a step on it
  step(T, i, how) {
    const me = this.now, q = T.q[i], H = T.how = T.how || [], had = H[i];
    H[i] = how;
    if (T.once || T.more || T.k === 'meet') return;
    const w = q.v || q.word || q.w, d = q.v ? null : S.dict.find(x => x.en.toLowerCase() === w.en.toLowerCase());
    // the answer that was taken for a mistake has turned out to be right
    if (had) { me.miss = me.miss.filter(x => x !== w); if (d) { d.box = Math.max(1, d.box || 0); if (d.no) d.no--; } return void save(); }
    if (how === 3) me.miss.push(w);
    if (q.v) stepBox(S.verbs[q.v.a] || (S.verbs[q.v.a] = { box: 0, seen: 0 }), how === 1);
    else if (me.learn) keepWord(w, how === 1 ? 1 : 0, me.set.id);
    else if (d) { stepBox(d, how === 1); if (how !== 1) d.no = (d.no || 0) + 1; }
    Diary.word(how === 1);
    me.n++;
    save();
  },
  // the sheets that are left when a word is known already
  left(P, gone) { const me = this.now; return me.G ? learnSheets(me, P.tasks.filter(T => T !== gone)) : P.tasks.map(T => T.how || T.k === 'meet' ? T : { ...T, q: T.q.filter(q => !me.known.has(q.word || q.w)) }).filter(T => T !== gone && T.q.length); },
  // → the word that comes in its place
  know(T, i) {
    const me = this.now, P = me.paper, w = T.q[i], n = me.wait.shift() || null;
    if (w.v) S.verbs[w.a] = { box: 4, seen: Date.now() }; else if (me.learn) keepWord(w, 4, me.set.id); else { w.box = 4; w.seen = Date.now(); delete w.no; }
    me.known.add(w);
    me.n++;
    save();
    T.q = T.q.map((x, k) => k === i ? n : x);
    if (me.G) me.G[T.g] = T.q.filter(Boolean);
    if (T.q.some(Boolean)) P.relay(this.left(P));
    return n;
  },
  // every word of a sheet is known: it goes, and the next one opens
  none(P) { const at = P.at, l = this.left(P, P.T); if (!l.length) return this.finish(); P.relay(l, at - 1); P.next(); },
  end(P) {
    const me = this.now, L = me.miss.splice(0);
    if (!L.length || me.over) return this.finish();
    me.over = true;
    const at = P.tasks.length, more = (me.verbs ? recallVerbs(L) : recall(L)).map(T => ({ ...T, g: 'more', more: true, name: 'Ещё раз', ask: 'Ещё раз', sub: T.ask || PAPER[T.k].ask }));
    P.relay([...P.tasks, ...more]);
    P.open(at);
  },
  finish() { const me = this.now; WordsPage.done = me.verbs ? 0 : me.n; WordsPage.did = me.learn ? 'выучено' : 'повторено'; Cab.open('words', me.home); },
  stop() { const me = this.now; if (!me) return; this.now = null; if (me.paper) me.paper.stop(); document.body.classList.remove('doing'); }
};
Object.assign(ACT, {
  'hw-word'(b, v) { const p = paperNow; if (p && p.K === PAPER.meet) PAPER.meet.play(p, +v, 0, true); },
  'hw-know'(b, v) { const p = paperNow; if (p && p.K === PAPER.meet) PAPER.meet.know(p, +v); }
});
