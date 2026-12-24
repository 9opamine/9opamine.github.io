'use strict';
// Short exercises without a teacher: the check of a module, the exam of a level and the practice of a few minutes. They are made of the
// sentences of the bank (bank/a1.js and so on): out of one sentence comes a choice, a form to write, a phrase to build, a dictation or a
// mistake to find. There is one attempt for each. After a mistake the right answer and the rule stand on the card at once; in a
// practice the question comes back at the end.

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
    plain && voice && n > 2 && n < 9 && !names && !/\d/.test(en) ? 'ear' : '', slipsOf(x).length ? 'spot' : ''].filter(Boolean);
}
// how large a part of a test each kind has, whose picture it takes
const PORTION = { pick: 0.36, build: 0.2, type: 0.16, spot: 0.16, ear: 0.12 }, FACE = { pick: 'words', build: 'build', type: 'story', spot: 'fix', ear: 'ear' };
// list: [[lesson, sentence]…]. Every one gets a kind, those with the least choice first; two of a kind or of a lesson do not stand together
function dealt(list) {
  const voice = !!window.speechSynthesis && !Say.no && !!Say.voice(), left = {}, can = list.map(([key, i]) => kindsOf(bankOf(key).list[i], voice)), rest = [], out = [];
  for (const k in PORTION) left[k] = PORTION[k] * list.length;
  for (const j of mixUp([...list.keys()]).sort((a, b) => can[a].length - can[b].length)) { const k = can[j].reduce((a, b) => left[b] > left[a] ? b : a); left[k]--; rest.push([...list[j], k]); }
  rest.splice(0, rest.length, ...mixUp(rest));
  while (rest.length) {
    const l = out[out.length - 1], i = [x => l ? x[2] !== l[2] && x[0] !== l[0] : x[2] === 'pick', x => !l || x[2] !== l[2], () => true].map(f => rest.findIndex(f)).find(i => i >= 0);
    out.push(rest.splice(i, 1)[0]);
  }
  return out;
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
// the right sentence; what was missed in it stands out
const bestHTML = (x, r) => { let h = '', i = 0; for (const w of r ? r.lost : []) if (w.a >= i) { h += `${esc(x.slice(i, w.a))}<b>${esc(x.slice(w.a, w.b))}</b>`; i = w.b; } return `<p class="tn-e" lang="en">${h}${esc(x.slice(i))}</p>`; };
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
function asked([key, i, k], n) {
  const x = bankOf(key).list[i], full = saidWith(x), q = { n, key, x, kind: k, pic: FACE[k], full, tip: tipOf(key), ru: x.ru };
  if (k === 'pick') return { ...q, k: 'pick', label: 'Выбери вариант', html: holed(x), wide: twoLines(full).replace('<br>', '\n') + ' ooo', en: full, en2: true, right: x.o[0], wrong: x.o.slice(1).map(w => w === '–' ? 'без артикля' : w), close: fillGap };
  if (k === 'type') return { ...q, k: 'type', label: 'Впиши слово в нужной форме', html: holed(x, baseOf(x)), wide: twoLines(full).replace('<br>', '\n') + ' ooo', en: x.o[0], strict: true, ph: 'нужная форма', close: fillGap };
  // the first word keeps its capital letter: the order begins with it
  if (k === 'build') { const own = new Set(full.toLowerCase().split(/[^a-z']+/)), more = [...new Set(x.o.slice(1).flatMap(w => w.split(' ')))].filter(w => /^[A-Za-z']+$/.test(w) && !own.has(w.toLowerCase())); return { ...q, k: 'build', label: 'Собери фразу', en: full, cap: true, extra: mixUp(more).slice(0, 2), best: r => bestHTML(full, r) }; }
  if (k === 'ear') return { ...q, k: 'ear', label: 'Послушай и запиши', en: full, best: r => `${bestHTML(full, r)}<p>${esc(x.ru)}</p>`, tip: '' };
  const bad = mixUp(slipsOf(x))[0], said = saidWith(x, bad), at = said.length - x.z.length - bad.length, from = said.slice(0, at).split(' ').length - 1, to = from + bad.split(' ').length, w = said.split(' '), tail = /[^\p{L}\p{N}]*$/u.exec(w.slice(from, to).join(' '))[0];
  return { ...q, k: 'spot', label: 'Найди ошибку', en: full, line: said, at: from, bits: [...w.slice(0, from), w.slice(from, to).join(' '), ...w.slice(to)], now: x.o[0] + tail };
}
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

// ---------- a test from the first question to the last ----------
const Quiz = {
  key: '', how: '', qs: [], list: [], sc: null, tr: null,
  // v: A1#3 the check of a module, A1! the exam of a level, = and lessons after it: a practice, keys: the lessons it is about
  open(v, keys = []) {
    const how = v[0] === '=' ? 'train' : v.endsWith('!') ? 'exam' : 'check', half = how === 'train' ? null : halfTest(v), lv = v.split(/[#!]/)[0];
    if (how !== 'train' && !testOpen(v)) return void Cab.open('plan', lv);
    this.stop();
    let qs = half && half.qs.every(([key, i]) => bankOf(key).list[i]) && half.qs;
    if (!qs) {
      const m = how === 'check' && modOf(v), n = how === 'train' ? TRAIN_LEN : testLen(v), take = [];
      if (m) for (const x of m.list) take.push(...drawn(x.key, 2));
      // all modules have the same part of an exam, their rules a larger one than their topics
      else if (how === 'exam') MODS[lv].forEach((m, i, L) => { const k = Math.floor(n * (i + 1) / L.length) - Math.floor(n * i / L.length), r = mixUp(m.list.filter(x => x.rule)), t = mixUp(m.list.filter(x => !x.rule)); for (const x of [...r.slice(0, Math.max(k - 1, k - t.length)), ...t, ...r].filter((x, i, a) => a.indexOf(x) === i).slice(0, k)) take.push(...drawn(x.key, 1)); });
      else { const each = Math.ceil(n / keys.length); for (const k of mixUp(keys)) take.push(...drawn(k, each)); take.length = Math.min(n, take.length); }
      qs = dealt(m ? mixUp(take).slice(0, n) : take);
    }
    if (!qs.length) return void Cab.open('plan');
    Object.assign(this, { key: v, how, qs, list: half && qs === half.qs ? half.list : [], at: Date.now() });
    screenIn('test');
    const name = how === 'exam' ? `Экзамен ${lv}` : how === 'check' ? `Проверка «${modOf(v).t}»` : 'Тренировка', sc = this.sc = new Stage('hk', teacher());
    document.title = `${name} · ${BRAND}`;
    document.body.classList.add('doing');
    bringPics(new Set(qs.map(q => FACE[q[2]])));
    sc.part(FACE[qs[this.list.length][2]]);
    sc.head(`<button class="ib" data-act="cab" data-v="plan" aria-label="К плану">${IC.chevL}</button><h1 class="hs-n">${name}</h1>`, '<p class="hk-c"></p>');
    this.keep();
    this.tr = new Trainer(sc, qs.map(asked).slice(this.list.length), {
      test: how === 'train' ? 'back' : 'once', before: this.list.length, last: 'Готово',
      count: (n, m, again) => { $('.hk-c').textContent = again ? 'Ещё раз' : `${Math.min(n + 1, m)} из ${m}`; sc.steps(again ? m : n, m); this.ticks(); },
      step: (q, how, t) => {
        if (q.again) return;
        this.list.push([how ? 1 : 0, how ? '' : String(t.said || '').slice(0, 120)]);
        Diary.quiz(!!how);
        this.keep();
        this.ticks();
        save();
      },
      end: () => this.end()
    });
  },
  // what was wrong stays seen on the line
  ticks() { const g = $('.hs-g'); if (!g) return; g.classList.add('tst'); [...g.children].forEach((x, i) => { const a = this.list[i]; x.classList.toggle('no', !!a && !a[0]); if (a) x.classList.add('on'); }); },
  // a check that has been left goes on from the same place within a day
  keep() { if (this.how !== 'train') store.set('quiz', { key: this.key, at: this.at, qs: this.qs, list: this.list }); },
  stop() { if (this.tr) this.tr.stop(); if (this.sc) { Say.stop(); this.sc.end(); } this.sc = this.tr = null; document.body.classList.remove('doing'); },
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
    const x = bankOf(key).list[i], one = k !== 'build' && k !== 'ear', d = !one && said ? wordDiff(said, saidWith(x)) : null, no = said && one ? `<del>${esc(said)}</del> ` : '';
    return `<p class="qz-e" lang="en">${d ? d.map(p => p.bad ? `${p.bad.length ? `<del>${esc(p.bad.join(' '))}</del> ` : ''}<b>${esc(p.good.map(g => g.t).join(' '))}</b>` : esc(p.b)).join(' ') : twoLines(`${esc(x.a)}${no}<b>${esc(x.o[0])}</b>${esc(x.z)}`)}${sayBtn(saidWith(x))}</p><p class="qz-u">${twoLines(esc(x.ru))}</p>`;
  }
};
