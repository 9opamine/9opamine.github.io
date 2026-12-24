'use strict';
// Short exercises without a teacher: the check of a module, the exam of a level and the practice of a few minutes. They are made of the
// sentences of the bank (bank/a1.js and so on): out of one sentence comes a choice, a form to write, a phrase to build, a dictation or a
// mistake to find. They stand on the sheets of the homework (hw.js), several of a kind at once. In a check and in an exam there is one attempt
// and no help, and after it the right answers and the rules stand there; in a practice there are two, and hints.

// ---------- the bank ----------
// @lesson, ! its rule in a sentence or two, then sentences: before [right|wrong|wrong] after=in Russian. A dash among the options: no word at all.
// ~wrong: the sentence with it is English too, only not the best one or not what the Russian line says. It stands among the options and makes no «mistake to find»
const BANK = {}, NAMES = new Set();
function bank(lv, text) {
  const L = BANK[lv] = {};
  let x = null;
  for (const l of text.split('\n')) {
    if (l[0] === '@') x = L[`${lv}.${l.slice(1).trim()}`] = { tip: '', list: [] };
    else if (l[0] === '!') x.tip = l.slice(1).trim();
    else if (l.trim()) {
      const at = l.lastIndexOf('='), m = /^(.*?)\[([^\]]*)\](.*)$/.exec(l.slice(0, at));
      x.list.push({ a: m[1], o: m[2].split('|').map(w => w.replace('~', '')), z: m[3], ru: l.slice(at + 1).trim(), soft: m[2].split('|').filter(w => w[0] === '~').map(w => w.slice(1)) });
      for (const w of l.slice(0, at).matchAll(/[a-z,]\s([A-Z][a-z]+)/g)) NAMES.add(w[1]);
    }
  }
}
const bankOf = key => (BANK[String(key).split('.')[0]] || {})[key] || { tip: '', list: [] };
// the sentence with one of its options
const saidWith = (x, w = x.o[0]) => (w === '–' ? `${x.a.trimEnd()} ${x.z.trimStart()}` : x.a + w + x.z).trim().replace(/\s+([.,!?])/g, '$1').replace(/^[a-z]/, c => c.toUpperCase());
// two people talk: each of them has a line
const twoLines = h => /^–/.test(h) ? h.replace(/\s–\s/g, '<br>– ') : h;

// ---------- which exercises can be made of a sentence ----------
const BASES = { am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be', has: 'have', does: 'do', goes: 'go', better: 'good', best: 'good', worse: 'bad', worst: 'bad', men: 'man', women: 'woman', people: 'person', children: 'child', feet: 'foot', teeth: 'tooth', mice: 'mouse', me: 'I', my: 'I', him: 'he', his: 'he', us: 'we', our: 'we', them: 'they', their: 'they' };
for (const g of VERBS) for (const v of g.list) for (const f of `${v.b}/${v.c}`.split('/')) if (f !== v.a && !BASES[f]) BASES[f] = v.a;
const STEMS = [[/ies$/, 'y'], [/ied$/, 'y'], [/(ss|sh|ch|x|o)es$/, '$1'], [/s$/, ''], [/ed$/, ''], [/ed$/, 'e'], [/ing$/, ''], [/ing$/, 'e'], [/([bdgklmnprt])\1(?:ed|ing|er|est)$/, '$1'], [/ily$/, 'y'], [/ly$/, ''], [/er$/, ''], [/er$/, 'e'], [/est$/, ''], [/est$/, 'e'], [/ier$/, 'y'], [/iest$/, 'y']];
const stemsOf = w => STEMS.filter(([re]) => re.test(w)).map(([re, to]) => w.replace(re, to)).filter(x => x.length > 1);
// The word whose form is asked for: known by the table, or seen among the options. Without one there is nothing to put into a form
function baseOf(x) {
  const r = x.o[0].toLowerCase(), all = x.o.slice(1).map(w => w.toLowerCase()).filter(isWord);
  if (!/^[a-z]+$/.test(r)) return '';
  if (BASES[r]) return BASES[r];
  const s = stemsOf(r), w = all.find(w => s.includes(w));
  return w || all.flatMap(stemsOf).filter(w => s.includes(w)).sort((a, b) => a.length - b.length)[0] || '';
}
const ARTS = /^(?:an?|the)$/i, LOOSE = /\b(?:sometimes|usually|often|really|also|too|only|even|still|again|now|soon|here|there|together|probably|maybe|perhaps|recently|actually|already|just|today|tomorrow|yesterday|tonight|and|or|but)\b|ly\b/i;
// a wrong form that can be seen in the sentence: an article in the place of another one is no clear mistake, another way to write the right one is none
const slipsOf = x => x.o.slice(1).filter(w => w !== '–' && !x.soft.includes(w) && w.split(' ').length < 4 && !(ARTS.test(w) && ARTS.test(x.o[0]) && /^the$/i.test(w + x.o[0].replace(/^an?$/i, ''))) && !(ARTS.test(x.o[0]) && /^the$/i.test(x.o[0])) && !weigh(saidWith(x, w), saidWith(x)).ok);
function kindsOf(x, voice) {
  const en = saidWith(x), n = en.split(' ').length, plain = !/^–|[«»“”():;/]/.test(en), names = en.split(/[^A-Za-z]+/).some(w => NAMES.has(w)), b = baseOf(x);
  return ['pick', b && b !== x.o[0].toLowerCase() ? 'type' : '',
    // the words of the sentence may stand in one order only
    plain && n > 2 && n < 10 && !LOOSE.test(en.replace(/^\S+/, '')) ? 'build' : '',
    plain && voice && n > 2 && n < 9 && !names && heardWell(en) ? 'ear' : '', slipsOf(x).length ? 'spot' : ''].filter(Boolean);
}
// how large a part of a test each kind has
const PORTION = { pick: 0.36, build: 0.2, type: 0.16, spot: 0.16, ear: 0.12 };
// list: [[lesson, sentence]…]. Every one gets a kind, those with the least choice first
function dealt(list) {
  const voice = !!window.speechSynthesis && !Say.no && !!Say.voice(), left = {}, can = list.map(([key, i]) => kindsOf(bankOf(key).list[i], voice)), out = [];
  for (const k in PORTION) left[k] = PORTION[k] * list.length;
  for (const j of mixUp([...list.keys()]).sort((a, b) => can[a].length - can[b].length)) { const k = can[j].reduce((a, b) => left[b] > left[a] ? b : a); left[k]--; out.push([...list[j], k]); }
  // one line alone makes a poor sheet: it takes the kind of another one
  for (const q of out) if (out.filter(x => x[2] === q[2]).length === 1 && out.length > 4) { const can = kindsOf(bankOf(q[0]).list[q[1]], voice).filter(k => out.some(x => x !== q && x[2] === k)); if (can.length) q[2] = can.sort((a, b) => out.filter(x => x[2] === a).length - out.filter(x => x[2] === b).length)[0]; }
  return mixUp(out);
}
// n sentences of a lesson, first those that have not been asked lately
function drawn(key, n) {
  const seen = store.get('asked', null) || {}, was = arrOf(seen[key]), all = [...bankOf(key).list.keys()], L = mixUp(all).sort((a, b) => was.indexOf(b) < 0 ? was.indexOf(a) < 0 ? 0 : 1 : was.indexOf(a) < 0 ? -1 : was.indexOf(b) - was.indexOf(a)).slice(0, n);
  seen[key] = [...L, ...was.filter(i => !L.includes(i))].slice(0, Math.max(0, all.length - 2));
  store.set('asked', seen);
  return L.map(i => [key, i]);
}

// ---------- the questions as the trainer asks them ----------
const holed = (x, clue = '') => `<p class="tp" lang="en"><span>${twoLines(`${esc(x.a)}\u0001${esc(x.z)}`).replace('\u0001', `<i class="qz-g">${esc(clue)}</i>`)}</span></p><p class="tn-c">${twoLines(esc(x.ru))}</p>`;
// the place in the sentence is filled, now it can be listened to
function fillGap(t) {
  const g = $('.qz-g', t.h), q = t.q;
  if (!g) return;
  const was = g.offsetWidth;
  g.classList.add('on');
  g.innerHTML = `<b>${esc(q.x.o[0])}</b>`;
  move(g, [{ width: was + 'px' }, { width: g.offsetWidth + 'px' }], { duration: 460 });
  move(g.firstChild, [{ opacity: 0, transform: 'translate3d(0,.3em,0)' }, { opacity: 1, transform: 'none' }], { duration: 460 });
  $('.tp', t.h).insertAdjacentHTML('beforeend', sayBtn(q.full));
  move($('.spk', t.h), [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 160, easing: SPRING, fill: 'backwards' });
}
// a rule explains any mistake in its sentences, the note of a topic only one of them
const tipOf = key => (topicOf(key) || {}).rule ? bankOf(key).tip : '';
// the sentence is cut into words, one of them is wrong. It is crossed out and the right one is written beside it
ASK.spot = {
  own: true,
  kick: () => 'Найди в предложении ошибку.',
  mount(t, q) {
    t.u.innerHTML = `<p class="qz-s" lang="en" data-pen>${q.bits.map((b, i) => `<button class="qz-w" type="button" data-i="${i}">${esc(b)}</button>`).join(' ')}</p>`;
    t.u.onclick = e => {
      const b = e.target.closest('.qz-w'), p = $('.qz-s', t.u);
      if (!b || t.fin) return;
      const ok = +b.dataset.i === q.at, w = p.children[q.at + (p._pen ? 1 : 0)];
      if (!ok) { b.classList.add('miss'); move(b, [{ transform: 'none' }, { transform: 'translate3d(-5px,0,0)' }, { transform: 'translate3d(4px,0,0)' }, { transform: 'none' }], { duration: 320, easing: 'ease-in-out' }); }
      for (const x of p.querySelectorAll('.qz-w')) x.disabled = true;
      w.innerHTML = `<span class="mrk" data-m="cut">${w.innerHTML}</span>`;
      w.insertAdjacentHTML('afterend', ` <b class="qz-n">${esc(q.now)}${sayBtn(q.full)}</b>`);
      const n = w.nextElementSibling;
      move(n, [{ opacity: 0, transform: 'translate3d(0,-.4em,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 340, fill: 'backwards' });
      if (ok) t.right(true, null, '', b); else t.miss(null, q.bits[q.at]);
      Pen.draw(p, true);
    };
  },
  ready: () => false
};

// ---------- a test on its sheets ----------
// which sheet it is and how many lines stand on it at most; the hand does something else on each next one
const SHEET = { pick: ['gap', 3], type: ['form', 4], build: ['build', 2], ear: ['ear', 2], spot: ['spot', 3] };
// a sentence of the bank with one of its wrong words in it, and where they stand
function faultLine(x, bad) { const said = saidWith(x, bad), en = saidWith(x), from = said.slice(0, said.length - x.z.length - bad.length).split(' ').length - 1; return { said, en, at: [from, from + bad.split(' ').length, en.split(' ').slice(from, from + x.o[0].split(' ').length).join(' ')] }; }
// mix: the same order whenever this test is opened
function lineOf([key, i, k], mix) {
  const x = bankOf(key).list[i], en = saidWith(x), tip = tipOf(key), q = { key, ru: x.ru, ...(tip ? { tip } : {}) };
  if (k === 'pick') return { ...pickLine(x, x.o[0], x.o.slice(1), mix), ...q };
  if (k === 'type') return { a: x.a, z: x.z, en: x.o[0], b: baseOf(x), ...q };
  if (k === 'ear') return { key, en, ru: x.ru };
  if (k === 'spot') { const bad = mix(slipsOf(x))[0] || x.o[1]; return { ...faultLine(x, bad), bad, ...q }; }
  // two words that do not belong there lie among the pieces, never one that would be right too
  const own = new Set(en.toLowerCase().split(/[^a-z']+/)), more = [...new Set(x.o.slice(1).filter(w => !x.soft.includes(w)).flatMap(w => w.split(' ')))].filter(w => /^[A-Za-z']+$/.test(w) && !own.has(w.toLowerCase()));
  return { en, w: piecesOf(en, mix(more).slice(0, 2), mix), ...q };
}
// The questions by kinds. n: their numbers in the test. On one sheet stand sentences of different lessons as far as it goes
function sheetsOf(qs, seed) {
  const all = {}, out = [];
  qs.forEach(([, , k], i) => { (all[k] = all[k] || []).push(i); });
  for (const k in all) {
    const had = {}, turn = new Map(all[k].map(i => [i, had[qs[i][0]] = (had[qs[i][0]] || 0) + 1])), L = all[k].sort((a, b) => turn.get(a) - turn.get(b) || a - b), m = Math.ceil(L.length / SHEET[k][1]);
    all[k] = Array.from({ length: m }, (_, j) => L.slice(Math.floor(L.length * j / m), Math.floor(L.length * (j + 1) / m)));
  }
  for (let j = 0; Object.values(all).some(x => x[j]); j++) for (const k in SHEET) if (all[k] && all[k][j]) out.push({ k: SHEET[k][0], n: all[k][j], q: all[k][j].map(i => lineOf(qs[i], mixBy(seed + i * 7919))) });
  return out;
}

// ---------- a test from the first sheet to the last ----------
const Quiz = {
  // list: how it went, by the numbers of the questions: [right at once, what was written instead, 1 right 2 with help 3 shown]
  key: '', how: '', qs: [], list: [], at: 0, begun: {}, tasks: [], paper: null,
  // v: A1#3 the check of a module, A1! the exam of a level, = and lessons after it: a practice, keys: the lessons it is about
  open(v, keys = []) {
    const how = v[0] === '=' ? 'train' : v.endsWith('!') ? 'exam' : 'check', lv = v.split(/[#!]/)[0];
    let half = how === 'train' ? null : halfTest(v);
    if (how !== 'train' && !testOpen(v)) return void Cab.open('plan', lv);
    this.stop();
    if (half && !half.qs.every(([key, i, k]) => SHEET[k] && bankOf(key).list[i])) half = null;
    let qs = half && half.qs;
    if (!qs) {
      const m = how === 'check' && modOf(v), n = how === 'train' ? TRAIN_LEN : testLen(v), take = [];
      // every lesson of the module twice, and some of them once more
      if (m) { const L = m.list.map(x => drawn(x.key, Math.ceil(n / m.list.length))); take.push(...L.flatMap(x => x.slice(0, 2)), ...mixUp(L.flatMap(x => x.slice(2))).slice(0, Math.max(0, n - 2 * L.length))); }
      // all modules have the same part of an exam, their rules a larger one than their topics
      else if (how === 'exam') MODS[lv].forEach((m, i, L) => { const k = Math.floor(n * (i + 1) / L.length) - Math.floor(n * i / L.length), r = mixUp(m.list.filter(x => x.rule)), t = mixUp(m.list.filter(x => !x.rule)); for (const x of [...r.slice(0, Math.max(k - 1, k - t.length)), ...t, ...r].filter((x, i, a) => a.indexOf(x) === i).slice(0, k)) take.push(...drawn(x.key, 1)); });
      else { const each = Math.ceil(n / keys.length); for (const k of mixUp(keys)) take.push(...drawn(k, each)); take.length = Math.min(n, take.length); }
      qs = dealt(m ? mixUp(take).slice(0, n) : take);
    }
    if (!qs.length) return void Cab.open('plan');
    const at = half ? half.at : Date.now();
    Object.assign(this, { key: v, how, qs, at, list: qs.map((_, i) => half && half.list[i] || null), begun: half && half.d || {}, tasks: sheetsOf(qs, at % 1e9) });
    screenIn('test');
    document.title = `${this.name()} · ${BRAND}`;
    document.body.classList.add('doing');
    this.keep();
    this.lay(Math.max(0, this.tasks.findIndex(T => !T.n.every(i => this.list[i]))));
  },
  name() { return this.how === 'exam' ? `Экзамен ${this.key.slice(0, 2)}` : this.how === 'check' ? `Проверка «${modOf(this.key).t}»` : 'Тренировка'; },
  lay(at) {
    const { how, key } = this, train = how === 'train', L = [...new Set(this.qs.map(q => q[0]))], me = this;
    const p = this.paper = new Paper({
      title: how === 'check' ? 'Проверка' : this.name(), sub: how === 'check' ? modOf(key).t : how === 'exam' ? (LV_NAME[key.slice(0, 2)] || '') : L.length < 3 ? L.map(k => nameOf(topicOf(k))).join(', ') : 'Пройденное',
      look: lookNow(), t: teacher(), dock: 'plan', last: 'Готово', final: true, strict: !train, tries: train ? 0 : 1,
      how: T => T.n.map(i => { const a = this.list[i]; return a ? a[2] || (a[0] ? 1 : 3) : 0; }),
      // what has been begun is kept by questions
      draft: T => ({ v: T.n.map(i => (this.begun[i] || [])[0]), t: T.n.map(i => (this.begun[i] || [])[1] || 0) }),
      keep: (T, x) => { T.n.forEach((i, j) => { if (x && x.v && x.v[j] != null) this.begun[i] = [x.v[j], x.t[j]]; else delete this.begun[i]; }); this.keep(); },
      step: (T, i, how, said) => { const n = T.n[i], k = this.qs[n][2]; if (!this.list[n]) Diary.quiz(how === 1); this.list[n] = [how === 1 ? 1 : 0, how === 1 ? '' : (k === 'spot' ? T.q[i].bad : String(said || '')).slice(0, 120), how]; this.keep(); save(); },
      // the model has read it and says that it is right too: the whole sentence goes to the server, which has heard the same
      mine: (P, L) => mineOk(P, L).then(x => { const n = P.T && P.T.n && P.T.n[L.i]; if (x && this.paper === P && n != null) { this.list[n] = [1, x.slice(0, 200), 1]; this.keep(); } }),
      ...(train ? { ask: (T, L, x) => askText('help', { level: String(L.q.key).slice(0, 2), task: PAPER[T.k].ask, ru: L.q.ru || '', said: L.q.said || '', answer: T.k === 'gap' || T.k === 'form' ? saidOf(L.q, T.k === 'gap' ? L.q.o[L.q.r] : L.q.en) : L.q.en, mine: '', ask: x }).then(r => String(r || '').trim().slice(0, 400)) } : {}),
      close: () => Cab.open('plan', train ? undefined : key.slice(0, 2)),
      end: () => this.end(),
      again: at => { if (me.paper === p) me.lay(at); }
    });
    p.fill(this.tasks);
    p.open(at, true);
  },
  // a check that has been left goes on from the same place within a day
  keep() { if (this.how !== 'train') store.set('quiz', { key: this.key, at: this.at, qs: this.qs, list: this.list, d: this.begun }); },
  stop() { const p = this.paper; if (!p) return; this.paper = null; p.stop(); document.body.classList.remove('doing'); },
  end() {
    const list = this.qs.map(([key, i, k], n) => ({ key, i, k, ok: !!this.list[n][0], said: this.list[n][1] })), at = Date.now();
    store.set('quiz', null);
    Score.show(this.key, list, this.how === 'train' ? trainAfter(this.key, list, at) : checkAfter(this.key, list, at));
  }
};

// ---------- how it went ----------
// a page of the student's frame, in the place of the plan: the right answers go round the ring, beside it the lessons with their mistakes
const Score = {
  name: 'Результат', of: 'plan', key: '', list: [], res: null, play: false,
  show(key, list, res) { Object.assign(this, { key, list, res, play: true }); Cab.open('test'); if (res.ok && res.key && (res.exam || res.first)) setTimeout(() => { if (Cab.s === 'test') cheers(teacher()); }, 620); },
  light() {
    const { key, res, list } = this, n = list.length, k = list.filter(x => x.ok).length, need = Math.ceil(n * PASS - 1e-6), again = { x: 'Пройти ещё раз', act: 'test', v: key }, plan = { x: 'К\u00a0плану', act: 'cab', v: 'plan' };
    const ring = { mood: res.ok ? 'done' : '', show: 'none', hero: 'score', html: `<div class="rc-o" style="--g:${Math.round(Math.min(90, 1100 / n))}ms">${partsHTML(n, 0)}<b class="rc-n"></b></div>`, set: el => Recap.score.call(this, el.firstElementChild, k) }, score = `Верно ${k}\u00a0из\u00a0${n}`;
    if (!res.key) return { ...ring, h: k === n ? '|Без ошибок' : 'Тренировка|готова', a: res.base ? `Правила модуля «${res.base}» закреплены: темы открыты` : k === n ? 'Все ответы верны с\u00a0первого раза' : 'Ошибки собраны по\u00a0темам', b: [{ x: 'Ещё одна', act: 'test', v: key }, plan] };
    if (res.exam) {
      const up = LV[LV.indexOf(res.lv) + 1];
      if (res.ok) return { ...ring, h: `Уровень ${res.lv}|пройден`, a: `${score}. ${up ? `Дальше темы ${up}` : 'Это последний уровень программы'}`, b: [{ x: up ? `К\u00a0темам ${up}` : 'К\u00a0плану', act: 'cab', v: 'plan', sub: res.up || '' }] };
      return { ...ring, h: k / n < 0.6 ? '|Пока рано' : '|Ещё немного', a: `Для зачёта нужно ${need}${res.mods.length ? `. ${res.mods.length} ${nWord(res.mods.length, 'модуль зачтён', 'модуля зачтены', 'модулей зачтены')}` : ''}`, b: [this.train(), again].filter(Boolean) };
    }
    const next = MODS[res.lv][modOf(res.key).n];
    if (res.ok) return { ...ring, h: 'Модуль|пройден', a: `${score}. ${next ? `Дальше «${next.t}»` : 'Остался экзамен уровня'}`, b: [{ x: next ? 'Следующий модуль' : 'К\u00a0экзамену', act: 'cab', v: 'plan' }] };
    return { ...ring, h: k / n < 0.6 ? '|Пока рано' : '|Ещё немного', a: `Для зачёта нужно ${need}. Начни с\u00a0отмеченных тем`, b: [this.train(), again].filter(Boolean) };
  },
  train() { const w = this.res.weak; return w.length ? { x: 'Тренировка', act: 'test', v: '=' + w.slice(0, 12).join() } : null; },
  // the lessons of the module, the modules of the level or what the practice was about
  html() {
    const { list, res } = this, group = res.exam ? MODS[res.lv].map(m => [m.key, m.t, x => m.list.some(l => l.key === x.key)]) : [...new Set(list.map(x => x.key))].sort((a, b) => { const A = topicOf(a), B = topicOf(b); return LV.indexOf(A.level) - LV.indexOf(B.level) || COURSE[A.level].indexOf(A) - COURSE[B.level].indexOf(B); }).map(k => { const l = topicOf(k); return [k, nameOf(l), x => x.key === k]; });
    return `<ol class="ro ro-p rc qz" id="ro">${mouse() ? '<i class="ro-h" aria-hidden="true"></i>' : ''}${group.map(([k, t, of]) => this.row(k, t, list.filter(of))).join('')}</ol>`;
  },
  row(k, t, part) {
    if (!part.length) return '';
    const bad = part.filter(x => !x.ok), head = `<i>${bad.length ? IC.replay : IC.check}</i><b>${esc(t)}</b><span>${part.length - bad.length}\u00a0из\u00a0${part.length}</span>`;
    if (!bad.length) return `<li class="ro-r ok" data-k="${k}"><div class="ro-b">${head}</div></li>`;
    // what is wrong, by lessons: under their sentences the rule of the lesson
    const keys = [...new Set(bad.map(x => x.key))];
    return `<li class="ro-r" data-k="${k}"><button class="ro-b" type="button" data-act="row" aria-expanded="false">${head}</button><div class="pr-o" data-shut="1" inert><div><div class="ro-o">${keys.map(key => `${bad.filter(x => x.key === key).map(x => this.wrong(x)).join('')}${tipOf(key) ? `<p class="qz-t">${esc(tipOf(key))}</p>` : ''}`).join('')}</div></div></div></li>`;
  },
  wrong({ key, i, k, said }) {
    const x = bankOf(key).list[i], one = k !== 'build' && k !== 'ear' && !(k === 'type' && nWords(said) > nWords(x.o[0]) + 1), d = !one && said ? wordDiff(said, saidWith(x)) : null, no = said && one ? `<del>${esc(said)}</del> ` : '';
    return `<p class="qz-e" lang="en">${d ? d.map(p => p.bad ? `${p.bad.length ? `<del>${esc(p.bad.join(' '))}</del> ` : ''}<b>${esc(p.good.map(g => g.t).join(' '))}</b>` : esc(p.b)).join(' ') : twoLines(`${esc(x.a)}${no}<b>${esc(x.o[0])}</b>${esc(x.z)}`)}${sayBtn(saidWith(x))}</p><p class="qz-u">${twoLines(esc(x.ru))}</p>`;
  }
};
