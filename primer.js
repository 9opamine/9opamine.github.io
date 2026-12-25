'use strict';
// The theory of a lesson without a teacher, on the sheets of hw.js: one thought with its drawing, then its tasks, then the next thought. In the
// end the whole rule stands on one sheet, and it goes into the notes. The parts come from theory/a1.js and so on (theory.js), the drawings from figure.js

// ---------- the kinds ----------
// What can be heard of a drawing: its lines one after another, and the one that sounds stays bright. A line with a Russian word in it is for the eyes only
const heardLines = box => [...box.querySelectorAll('.fg-order .fg-r:not(.fg-o),.fg-turn .fg-r:not(.h),.fg-not .fg-r:not(.no,.fg-o),.fg-talk .fg-b,.fg-one .fg-r,.fg-vs p,.fg-count p,.fg-nest p,.fg-scale .fg-r,.fg-time .fg-l,.fg-place .fg-c,.fg-parts .fg-g')].map(el => {
  const c = el.cloneNode(true), cells = el.matches('.fg-turn .fg-r');
  for (const x of c.querySelectorAll('.fg-q,i,u,small,svg')) x.remove();
  return { el, x: (cells ? [...c.children].map(y => y.textContent) : [...c.querySelectorAll('span:not(span span)')].map(y => y.textContent).filter(Boolean)).join(cells ? ', ' : ' ').replace(/\s+/g, ' ').trim() || c.textContent.replace(/\s+/g, ' ').trim() };
}).filter(l => /[a-z]/i.test(l.x) && !/[а-яё]/i.test(l.x));
PAPER.rule = {
  name: 'Теория', own: true, btn: 'Понятно', redo: 'Показать ещё раз',
  title: P => [bare(P.T.p.t), ''],
  open(P, T) {
    const { p } = T, say = p.say && !/преподавател/i.test(p.say) ? p.say : '';
    P.w.innerHTML = `<div class="hq th" data-i="0"><div class="th-d">${Fig.html(p.f, p.ru)}</div>${p.x.length ? `<div class="th-x">${p.x.map(x => `<p>${marked(x)}</p>`).join('')}</div>` : ''}${say ? `<p class="th-v"><i aria-hidden="true">${SIGNS.talk}</i><span>${txt(say)}</span></p>` : ''}<div class="hq-n" role="status"></div><div class="th-b"></div></div>`;
    const el = P.w.firstChild, d = this.d = $('.th-d', el), hear = !Say.no && heardLines(d).length;
    P.L = [{ el, q: {}, i: 0, K: this, st: 'read' }];
    $('.th-b', el).innerHTML = `${hear ? `<button class="hq-m" type="button" data-act="th-hear" aria-pressed="false">${IC.vol}<span>Послушать</span></button>` : ''}<button class="hq-m" type="button" data-act="hw-ask">${IC.help}<span>Спросить</span></button>`;
    P.el.toggleAttribute('data-still', calmMotion());
    Fig.play(d, 520);
  },
  // the lines one after another; asked for once more it stops
  hear(P) {
    const on = this.on;
    this.hush(P);
    if (on) return;
    const n = this.n, L = heardLines(this.d), b = $('[data-act=th-hear]', P.w);
    this.on = true;
    if (b) { b.setAttribute('aria-pressed', 'true'); b.innerHTML = `${IC.pause}<span>Остановить</span>`; }
    const next = i => {
      if (this.n !== n) return;
      if (!L[i]) return this.hush(P);
      Say.say(L[i].x, 0.88, () => { if (this.n === n) this.t = setTimeout(next, 420, i + 1); }).then(ok => {
        if (this.n !== n) return;
        if (!ok) { this.hush(P); return P.note(P.L[0], 'На этом устройстве нет английского голоса.'); }
        this.d.setAttribute('data-on', '');
        for (const l of L) l.el.classList.toggle('on', l === L[i]);
      });
    };
    next(0);
  },
  hush(P) {
    this.n = (this.n || 0) + 1;
    clearTimeout(this.t);
    if (!this.on) return;
    this.on = false;
    Say.stop();
    const b = $('[data-act=th-hear]', P.w);
    if (b) { b.setAttribute('aria-pressed', 'false'); b.innerHTML = `${IC.vol}<span>Послушать</span>`; }
    this.d.removeAttribute('data-on');
    for (const x of this.d.querySelectorAll('.on')) x.classList.remove('on');
  },
  hint(P) { this.hush(P); Fig.play(this.d); },
  ready: () => true,
  go(P) { P.o.step(P.T, 0, 1, '', false); P.fin = true; P.marks(); P.next(); },
  stop(P) { this.hush(P); P.el.removeAttribute('data-still'); }
};
// The tasks of a thought are of different kinds: each line says what is to be done with it
PAPER.mix = { name: 'Задания', ask: 'Проверь себя', of: q => PAPER[q.k] };
// a sentence is made into another one: a question, a "no", another person
PAPER.turn = { ...PAPER.trans, name: 'Перестрой фразу', ask: 'Перестрой фразу', sub: '', html: q => `<p class="hq-s" lang="en">${esc(q.said)}</p>${hfHTML({ line: true, max: 200 })}` };
// The whole rule: its thoughts one under the other, each with the line of its drawing in which it can be seen
PAPER.sum = {
  name: 'Правило целиком', own: true, btn: 'Потренироваться',
  title: P => [P.T.h, P.T.kept ? 'Правило сохранено в\u00a0конспектах' : ''],
  open(P, T) { P.w.innerHTML = `<ol class="hq th-l">${T.parts.map(p => { const x = briefly(p); return `<li><b>${marked(p.t)}</b>${x ? `<span class="fg" lang="en">${x}</span>` : ''}</li>`; }).join('')}</ol>`; P.el.setAttribute('data-still', ''); },
  ready: () => true,
  go(P) { P.o.step(P.T, 0, 1, '', false); P.fin = true; P.marks(); P.o.end(P); },
  stop(P) { P.el.removeAttribute('data-still'); }
};
// the line of a drawing that says it all
function briefly(p) {
  if (!p.f) return '';
  const { k, s } = p.f, ru = x => /[а-яё]/i.test(x.replace(/\{[^}]*\}/g, '')), rows = (by, of, w = '<br>') => s.split(by).map(x => x.trim()).filter(Boolean).map(of).filter(x => x && !ru(x)).slice(0, 3).map((x, i, l) => w ? wordsOf(x) : `<span class="th-w">${wordsOf(x)}${i < l.length - 1 ? ' <i>·</i>' : ''}</span>`).slice(0, w ? 2 : 3).join(w || ' ');
  if (k === 'order') { const l = s.split('>').pop(); return ru(l) ? '' : wordsOf(l); }
  if (k === 'not') return rows(';', x => x.split('>')[1]);
  if (k === 'turn') return rows(';', x => x[0] === '^' ? '' : x.split('>').map(y => y.trim()).join(' – '), '');
  if (k === 'talk') return s.split('|').map(x => x.replace(/^\s*[A-Z][a-z]*:\s*/, '').trim()).slice(0, 2).map(wordsOf).join('<br>');
  if (k === 'one') return rows(';', x => x, '');
  if (k === 'when') return rows(';', x => x.slice(x.indexOf(':') + 1), '<br>');
  if (k === 'nest') return rows(';', x => x.replace(':', ''), '');
  if (k === 'count') return rows(';', x => x, '');
  if (k === 'vs') return rows(';', x => x.slice(x.indexOf(':') + 1).split('|')[0]);
  if (k === 'parts') return s.split(';').map(x => x.split(':')[0].trim()).map(wordsOf).join(' ');
  return '';
}

// ---------- which sheets ----------
// A task of a thought as a line. When it does not come right, its own note says why, or the words under the drawing. Under the mistakes put right
// stands a word about one of them only, and it does not fit the others
const DOES = { choose: 'Выбери верное слово', fill: 'Впиши пропущенное', fix: 'Найди и\u00a0исправь ошибку', translate: 'Переведи' };
function theoryLine(t, tip) {
  const q = { ...(tip ? { tip } : {}), ...(t.ru ? { ru: t.ru } : {}), ...(t.also ? { also: t.also } : {}), do: t.kick || DOES[t.k] };
  if (t.k === 'choose' || t.k === 'fill') { const [a, z = ''] = t.p.split('___'); return t.k === 'choose' ? { k: 'gap', ...pickLine({ a, z }, t.a, t.o.filter(w => w !== t.a)), ...q } : { k: 'form', a, z, en: t.a, ...q }; }
  if (t.k === 'fix') return { k: 'spot', said: t.p, en: t.a, ...q };
  if (t.k === 'turn') return { k: 'turn', said: t.p, en: t.a, ...q };
  return { k: 'trans', ...q, ru: t.p, en: t.a };
}
// a thought and its tasks are one row of the list
function theorySheets(T, h) {
  const out = [];
  T.parts.forEach((p, g) => {
    const name = bare(p.t), tip = p.f && p.f.k === 'not' ? '' : bare(p.x.join(' ')) || name, L = p.c.map(t => theoryLine(t, t.tip || tip)), one = L.length && L.every(q => q.k === L[0].k && q.do === L[0].do);
    out.push({ k: 'rule', g, name, p, q: [0] });
    for (const q of evenly(L, 3)) if (q.length) out.push(one ? { k: q[0].k, g, name, ask: q[0].do, q: q.map(({ do: _, ...x }) => x) } : { k: 'mix', g, name, q: q.map(x => x.do === DOES.fix ? { ...x, do: 'Исправь ошибку. Слово может быть неверным, лишним или пропущенным' } : x) });
  });
  return [...out, { k: 'sum', g: 'sum', h, parts: T.parts, q: [0] }];
}

// ---------- from the first thought to the last ----------
const Primer = {
  key: '', paper: null,
  open(key) {
    const T = theoryOf(key), ls = topicOf(key), name = ls.rule || ls.t;
    this.stop();
    screenIn('theory');
    document.title = `${name} · ${BRAND}`;
    document.body.classList.add('doing');
    this.key = PlanPage.want = key;
    this.lay(theorySheets(T, name), 0);
  },
  lay(tasks, at) {
    const T = theoryOf(this.key), ls = topicOf(this.key), lv = ls.level;
    const p = this.paper = new Paper({
      title: ls.rule || ls.t, sub: 'Теория', t: teacher(), dock: 'plan', last: 'Дальше', final: true, long: true, pass: 'Не знаю',
      how: T => T.how || [],
      draft: T => T.d || null,
      keep: (T, x) => { T.d = x; },
      step: (S, i, how) => { const H = S.how = S.how || [], own = PAPER[S.k].own; if (!H[i] && !own) { Diary.quiz(how === 1); save(); } H[i] = how; if (own && !this.kept && tasks.every(x => x.k !== 'rule' || x.how)) this.kept = this.note(ls, T); const s = tasks[tasks.length - 1]; s.kept = !!this.kept; },
      mine: (P, L) => mineOk(P, L),
      // a question about a thought, or about a line under it: it is explained, the answer is not given away
      ask: (S, L, x) => L.K === PAPER.rule ? helpText(lv, { ask: `The student reads a rule: «${bare(S.p.t)}». ${S.p.x.map(bare).join(' ')} ${S.p.f ? bare(S.p.f.s) : ''}`.slice(0, 296) }, {}, x) : helpText(lv, { ask: L.q.do || S.ask || PAPER[S.k].ask }, { ru: L.q.ru, said: L.q.said, answer: L.q.a != null ? saidOf(L.q, L.q.o ? L.q.o[L.q.r] : L.q.en) : L.q.en }, x),
      close: () => Nav.back(() => Cab.open('plan', lv)),
      end: () => openQuiz('=' + this.key),
      again: i => { if (this.paper === p) this.lay(p.tasks, i); }
    });
    p.fill(tasks);
    p.open(at, true);
  },
  // the rule stays in the notes, as after a lesson
  note(ls, T) {
    const d = theoryRule(T, ls.rule || ls.t), had = S.notes.find(x => x.k === 'rule' && x.lesson === ls.key);
    if (had) { if (had.d.lines.length < d.lines.length) had.d = { ...d, example: had.d.example || '' }; } else { S.notes.push({ id: ++S.nid, k: 'rule', title: d.title, d, lesson: ls.key, lt: ls.t, at: Date.now() }); if (S.notes.length > 150) S.notes.splice(0, S.notes.length - 150); }
    save();
    return true;
  },
  stop() { const p = this.paper; if (!p) return; this.paper = null; this.kept = false; p.stop(); document.body.classList.remove('doing'); }
};
Object.assign(ACT, { 'th-hear'() { const p = paperNow; if (p && p.K === PAPER.rule) p.K.hear(p); } });
