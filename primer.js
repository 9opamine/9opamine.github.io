'use strict';
// The theory of a lesson without a teacher: one thought on a card with its drawing, after it its tasks. In the end the whole rule
// stands on one card, and it goes into the notes. The parts come from theory/a1.js and so on (theory.js), the cards are those of the trainer

// A part of the theory: the thought stands on the colour, the drawing on the sheet. There is nothing to answer
ASK.rule = {
  own: true,
  kick: () => 'Прочитай и запомни.',
  mount(t, q) {
    const p = q.p;
    t.st = 'read';
    t.n++;
    t.u.innerHTML = q.all ? `<ol class="th-l">${q.all.map(x => `<li>${marked(x)}</li>`).join('')}</ol>` : `<div class="thc" data-act="th-play">${theoryHTML(p)}</div>`;
    const en = q.all ? '' : Primer.voice(p), say = p && p.say && !/преподавател/i.test(p.say) ? p.say : '';
    if (say) t.u.insertAdjacentHTML('beforeend', `<p class="th-v"><i>${SIGNS.talk}</i><span>${txt(say)}</span></p>`);
    t.b.insertAdjacentHTML('afterend', q.all ? '<button class="th-b th-t" type="button" data-act="cab" data-v="plan">К плану</button>' : `<span class="th-b">${p.f && !calmMotion() ? `<button class="th-r" type="button" data-act="th-play" aria-label="Показать ещё раз" title="Показать ещё раз">${IC.replay}</button>` : ''}${en ? `<button class="th-r" type="button" data-act="say" data-v="${esc(en)}" aria-label="Послушать" title="Послушать">${IC.vol}</button>` : ''}</span>`);
    t.off.push(() => { for (const x of t.box.querySelectorAll('.th-b')) x.remove(); });
    if (q.all) [...t.u.querySelectorAll('.th-l li')].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 260 + i * 90, fill: 'backwards' }));
    else Fig.play(t.u, t.n > 1 ? 460 : 620);
  },
  ready: () => true
};

const Primer = {
  key: '', sc: null, tr: null,
  // the English sentences of a drawing, to be listened to
  voice(p) {
    if (!p.f) return '';
    const en = x => bare(x).trim(), only = l => l.map(en).filter(x => x && !/[а-яё]/i.test(x)).join(' ');
    const { k, s } = p.f;
    if (k === 'order') return only(s.split('>'));
    if (k === 'not') return only(s.split(';').map(x => x.split('>')[1] || ''));
    if (k === 'talk') return only(s.split('|').map(x => x.replace(/^\s*[A-Z]:\s*/, '')));
    if (k === 'one') return only(s.split(';'));
    return '';
  },
  // a task of the theory as the trainer asks it
  ask(t, i) {
    const q = { part: i, ru: t.ru || '', kind: t.k };
    if (t.k === 'choose' || t.k === 'fill') {
      const [a, z = ''] = t.p.split('___'), x = { a, z, o: [t.a, ...(t.o || []).filter(w => w !== t.a)], ru: t.ru || '' }, full = saidWith(x), wide = twoLines(full).replace('<br>', '\n') + ' ooo';
      return t.k === 'choose' ? { ...q, k: 'pick', pic: 'words', x, full, label: 'Выбери вариант', html: holed(x), wide, en: full, en2: true, right: x.o[0], wrong: x.o.slice(1).map(w => w === '–' ? 'без артикля' : w), close: fillGap }
        : { ...q, k: 'type', pic: 'story', x, full, label: 'Впиши пропущенное', html: holed(x), wide, en: t.a, close: fillGap };
    }
    if (t.k === 'fix') {
      // one word in the place of another is found by a tap; what is missing or stands wrong is written
      const a = t.p.split(' '), b = t.a.split(' ');
      let i = 0, j = 0;
      while (i < a.length && i < b.length && a[i] === b[i]) i++;
      while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
      const bad = a.slice(i, a.length - j), good = b.slice(i, b.length - j);
      if (bad.length && bad.length < 3 && good.length) return { ...q, k: 'spot', pic: 'fix', label: 'Найди ошибку', en: t.a, full: t.a, line: t.p, at: i, bits: [...a.slice(0, i), bad.join(' '), ...a.slice(a.length - j)], now: good.join(' ') };
      return { ...q, k: 'fix', pic: 'fix', ask: 'Исправь ошибку', said: t.p, en: t.a };
    }
    if (t.k === 'turn') return { ...q, k: 'type', pic: 'build', label: t.kick || 'Перестрой фразу', show: t.p, en: t.a };
    return { ...q, k: 'trans', pic: 'trans', ru: t.p, en: t.a };
  },
  open(key) {
    const T = theoryOf(key), ls = topicOf(key), n = T.parts.length, name = ls.rule || ls.t, qs = [];
    this.stop();
    screenIn('theory');
    document.title = `${name} · ${BRAND}`;
    document.body.classList.add('doing');
    this.key = key;
    const sc = this.sc = new Stage('hk', teacher());
    T.parts.forEach((p, i) => { const x = bare(p.t); qs.push({ k: 'rule', pic: 'text', p, part: i + 1, label: p.f && p.f.k === 'not' ? 'Частые ошибки' : 'Теория', html: `<p class="tp"><span>${txt(x)}</span></p>`, wide: x }, ...p.c.map(t => this.ask(t, i + 1))); });
    qs.push({ k: 'rule', pic: 'text', all: T.parts.map(p => p.t), part: n + 1, label: ls.rule ? 'Правило целиком' : 'Коротко о главном', html: `<p class="tp"><span>${txt(name)}</span></p>`, wide: name });
    bringPics(new Set(qs.map(q => q.pic)));
    sc.part('text');
    sc.head(`<button class="ib" data-act="cab" data-v="plan" aria-label="К плану">${IC.chevL}</button><h1 class="hs-n">${esc(name)}</h1>`, '<p class="hk-c"></p>');
    PlanPage.want = key;
    this.tr = new Trainer(sc, qs, {
      whole: true, last: 'Потренироваться',
      count: (k, m, again, q) => { $('.hk-c').textContent = again ? 'Ещё раз' : q.part > n ? 'Итог' : `Часть ${q.part} из ${n}`; sc.steps(again ? m : k, m); if (q.part > n && q.k === 'rule') this.note(ls, T); },
      step: (q, how) => { if (!q.again && q.k !== 'rule') Diary.quiz(how === 1); save(); },
      end: () => openQuiz('=' + key)
    });
  },
  // the rule stays in the notes, as after a lesson
  note(ls, T) {
    const d = theoryRule(T, ls.rule || ls.t), had = S.notes.find(x => x.k === 'rule' && x.lesson === ls.key);
    if (had) { if (had.d.lines.length < d.lines.length) had.d = { ...d, example: had.d.example || '' }; } else { S.notes.push({ id: ++S.nid, k: 'rule', title: d.title, d, lesson: ls.key, lt: ls.t, at: Date.now() }); if (S.notes.length > 150) S.notes.splice(0, S.notes.length - 150); }
    save();
  },
  stop() { if (this.tr) this.tr.stop(); if (this.sc) { Say.stop(); this.sc.end(); } this.sc = this.tr = null; document.body.classList.remove('doing'); }
};
Object.assign(ACT, { 'th-play'() { const t = trainerNow; if (t && t.q && t.q.k === 'rule') Fig.play(t.u); } });
