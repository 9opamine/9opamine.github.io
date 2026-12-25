'use strict';
// The first page of a student: the coming lesson in the middle and what this day is about round it. On the left is how it goes: the days in a
// row, the homework, the answers. On the right is what to do: to repeat, to learn, to make firm. Under the lesson lies one small thing for the day.
// A tile has one figure or one word and is one button. What has nothing to say yet gives its place to something that always has
const loadDaily = () => loadScript('daily.js'), dailyHere = () => typeof DAILY !== 'undefined';
const Today = {
  key: '',
  // ---------- the light: the lesson ----------
  light() {
    const next = upNext(), x = next.lesson, one = x === TRIAL, test = next.check ? next.check.key : next.exam ? next.exam + '!' : '', m = Cab.wide && !lying() && this.mod(next), top = m ? { hero: `mod${m.key}${m.pass}`, html: this.scale(m), set() {} } : {};
    // the lessons of the module are passed: its check comes next, a lesson on what was the hardest stands beside it
    if (test) return { ...top, h: next.check ? `Проверка|${next.check.t}` : `Экзамен|уровня ${next.exam}`, a: halfTest(test) ? PlanPage.left(halfTest(test)) : `${testLen(test)}\u00a0${nWord(testLen(test), 'задание', 'задания', 'заданий')}, ${testTime(test)}`, show: 'ball', b: [{ x: halfTest(test) ? 'Продолжить' : 'Начать', act: 'test', v: test }, { x: 'Урок на\u00a0закрепление', act: 'start' }] };
    return { ...top, h: one ? S.gauge ? '|Первый урок' : 'Знакомство|и\u00a0уровень' : `|${nameOf(x)}`, a: Pay.note(`${x.no ? `Урок\u00a0${x.no}, ` : ''}${minOf(one ? 10 : 50)} с\u00a0${teacher().ins}`), show: 'ball', b: [{ x: one ? 'Начать урок' : Pay.word('Начать урок'), act: 'start' }, ...(one && !S.gauge ? [{ x: halfGauge() ? 'Продолжить тест уровня' : 'Тест уровня', act: 'gauge', soft: true }] : [])] };
  },
  // the module the next step belongs to, and how much of it is done
  mod(next = upNext()) { const x = next.lesson, s = standOf(courseLevel() || 'A1', S); return next.check ? s.mods.find(m => m.key === next.check.key) : x && x !== TRIAL && s.mods.find(m => m.list.some(y => y.key === x.key)) || null; },
  scale: m => `<button class="ds-m" type="button" data-act="cab" data-v="plan" aria-label="Модуль ${m.n}, ${esc(m.t)}: пройдено ${m.pass} из ${m.list.length}. К плану"><b>Модуль\u00a0${m.n}</b><i class="prog" style="--p:${(m.pass / m.list.length).toFixed(3)}"><i></i></i><span>${m.pass} из\u00a0${m.list.length}</span></button>`,

  // ---------- the tiles ----------
  // o: { act, v, sub: where it leads, say: the same in words, html, cls, x: other buttons }
  tile: (id, name, o) => Pay.tile(id, name, o) || `<section class="ds-t${o.cls ? ' ' + o.cls : ''}" data-c="${id}"${o.css ? ` style="${o.css}"` : ''}><h2>${name}</h2>${o.act ? `<button class="ds-b" type="button" data-act="${o.act}" data-v="${esc(o.v || '')}"${o.sub ? ` data-sub="${o.sub}"` : ''} aria-label="${o.say}"><i>${IC.arrow}</i></button>` : o.x || ''}${o.html}</section>`,
  num: (n, words, unit = '') => `<p class="ds-n"><b style="${airOf(n)}">${n}${unit ? `<i>${unit}</i>` : ''}</b><span>${words}</span></p>`,
  foot: (name, k, n, hue) => `<div class="ds-f"${hue == null ? '' : ` data-hue="${hue}"`}>${name ? `<p class="ds-s">${name}</p>` : ''}<i class="ds-k" style="--n:${n};--k:${k}"></i></div>`,
  wait: (id, name) => `<section class="ds-t wait" data-c="${id}" aria-hidden="true"><h2>${name}</h2></section>`,
  // days in a row, over this week. The day that is touched says how long it was
  row() {
    const r = Diary.row(), w = Diary.week(), say = r.n ? `${r.n}|${nWord(r.n, 'день', 'дня', 'дней')}<br>подряд` : '';
    return this.tile('row', 'Серия', { act: 'cab', v: 'stat', sub: 'prog', say: `Серия: ${r.n ? `${r.n} ${nWord(r.n, 'день', 'дня', 'дней')} подряд` : 'ещё не начата'}. К статистике`,
      html: `${say ? this.num(...say.split('|')) : '<p class="ds-n"><b class="t">Начни<br>сегодня</b></p>'}<div class="ds-w" aria-hidden="true">${w.map((d, i) => `<span class="${d.now ? 'now' : d.far ? 'far' : ''}" data-i="${i}"><u>${WEEK[i]}</u><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16"/>${d.s >= 60 ? `<circle class="on" cx="18" cy="18" r="16" pathLength="1" style="--p:${Math.max(0.06, Math.min(1, d.s / Diary.goal())).toFixed(3)}"/>` : ''}</svg><em>${new Date(d.t).getDate()}</em></span>`).join('')}</div>` });
  },
  // the homework: a ring with a part for every task
  work() {
    const r = lastWork(), s = workSum(r), n = s ? s.parts : 0, k = s ? s.done : 0;
    if (!r) return this.day1();
    if (s && k === n) { const v = Math.round(s.all ? s.ok / s.all * 100 : 100); return this.tile('work', 'Задания', { act: 'hw', v: 'end', cls: 'ok', say: `Домашнее задание сделано, верно ${v} %. К разбору`, html: this.num(v, 'верных<br>ответов', '%') + this.ring(partsHTML(n, k), IC.check) }); }
    return this.tile('work', 'Задания', { act: 'hw', say: `Домашнее задание: ${s ? `осталось ${n - k} из ${n}` : 'к последнему уроку'}. ${s && s.begun ? 'Продолжить' : 'Начать'}`, html: s ? this.num(n - k, s.begun ? `осталось<br>из\u00a0${n}` : `${nWord(n, 'задание', 'задания', 'заданий')}<br>${minOf(s.min)}`) + this.ring(partsHTML(n, s.list.map(x => !!x[1])), '') : `<p class="ds-n"><b class="t">К\u00a0уроку</b></p><p class="ds-s">${esc(nameOf(r))}</p>` });
  },
  ring: (svg, x) => `<div class="ds-o" aria-hidden="true">${svg}${x}</div>`,
  // before the first homework: the minutes of this day
  day1() {
    const g = Diary.goal(), t = Diary.sec(Date.now()), m = Math.floor(t / 60);
    return this.tile('work', 'Цель дня', { act: 'cab', v: 'stat', sub: 'prog', cls: t >= g ? 'ok' : '', say: `Цель дня: ${m} из ${g / 60} минут. К статистике`, html: this.num(m, `из\u00a0${g / 60}<br>минут`) + this.ring(`<svg class="td-o" viewBox="-100 -100 200 200" aria-hidden="true"><circle r="94"/>${m ? `<circle class="on" r="94" pathLength="1" style="--p:${Math.min(1, t / g).toFixed(3)}"/>` : ''}</svg>`, t >= g ? IC.check : '') });
  },
  get last() { return !!S.history[0] && Date.now() - S.history[0].at < 3 * DAY; },
  // For a few days what the last lesson has left: its synopsis, mistakes and words. Later the last lessons: what was right at the first try
  stat() {
    const h = S.history[0];
    if (this.last) {
      const n = h.total || 0, k = Math.min(n, h.right || 0), name = h.trial ? 'Первый урок' : nameOf(h);
      return this.tile('stat', 'Итоги', { act: 'open', v: h.at, say: `Прошлый урок: ${esc(name)}. ${n ? `Верно ${k} из ${n}. ` : ''}К итогам, конспекту и ошибкам`, html: (n ? this.num(k, `из\u00a0${n}<br>верно`) : this.num(h.min, `${nWord(h.min, 'минута', 'минуты', 'минут')}<br>разговора`)) + (n ? this.foot(hang(esc(name)), k, n) : `<div class="ds-f"><p class="ds-s">${hang(esc(name))}</p></div>`) });
    }
    const L = S.past.filter(p => !p.trial).map(Diary.first).filter(x => x[1] > 0).slice(0, 10).reverse();
    if (L.length < 2) return this.level();
    const v = Math.round(L.reduce((a, x) => a + x[0], 0) / L.reduce((a, x) => a + x[1], 0) * 100);
    return this.tile('stat', 'Статистика', { act: 'cab', v: 'stat', say: `Верных ответов ${v} %. Вся статистика`, html: this.num(v, 'верных<br>ответов', '%') + this.line(L.map(x => x[0] / x[1])) });
  },
  // a smooth line that never goes higher or lower than its points
  line(l) {
    const lo = Math.min(...l), hi = Math.max(...l), d = hi - lo || 1, p = l.map((v, i) => [i / (l.length - 1) * 100, 36 - (v - lo) / d * 30]), s = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0])), t = p.map((_, i) => i === 0 ? s[0] : i === p.length - 1 ? s[i - 1] : s[i - 1] * s[i] <= 0 ? 0 : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i])), f = x => x.toFixed(2);
    const way = 'M' + p[0].map(f).join(' ') + p.slice(1).map((q, i) => { const h = (q[0] - p[i][0]) / 3; return `C${f(p[i][0] + h)} ${f(p[i][1] + t[i] * h)} ${f(q[0] - h)} ${f(q[1] - t[i + 1] * h)} ${f(q[0])} ${f(q[1])}`; }).join('');
    return `<div class="ds-l" aria-hidden="true"><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path class="a" d="${way}L100 40L0 40Z"/><path d="${way}"/></svg><i style="top:${f(p[p.length - 1][1] / 40 * 100)}%"></i></div>`;
  },
  // before there is anything to count: where the student stands
  level() {
    const lv = courseLevel() || 'A1', s = standOf(lv, S), k = s.mods.filter(m => m.ok).length;
    if (!S.gauge && !S.trial) return this.tile('stat', 'Уровень', { act: 'gauge', say: `Тест уровня: грамматика, чтение, слух, письмо и речь. ${halfGauge() ? 'Продолжить' : 'Начать'}`, html: `<p class="ds-n"><b class="t">${halfGauge() ? 'Тест<br>не\u00a0закончен' : 'Пройди<br>тест'}</b></p><p class="ds-s">${halfGauge() ? 'Ответы сохранены' : 'Около 20\u00a0минут'}</p>` });
    if (!S.trial) return this.tile('stat', 'Уровень', { act: 'gauge', v: 'end', say: `Уровень ${S.gauge.lv}. К результату теста`, html: this.num(S.gauge.lv === 'A0' ? 0 : S.gauge.lv, `${LV_NAME[S.gauge.lv].toLowerCase()}<br>по\u00a0тесту`) });
    return this.tile('stat', 'Уровень', { act: 'cab', v: 'plan', say: `Уровень ${lv}: пройдено ${k} из ${s.mods.length} модулей. К плану`, html: this.num(lv, `${k} из\u00a0${s.mods.length}<br>модулей`) + this.foot('', k, s.mods.length) });
  },
  // the words that are due, their names stand in the tile
  rep() {
    const l = wordsToday(), v = l.length ? 0 : WordsPage.verb, n = l.length || v, w = v ? VERBS.flatMap(g => g.list).filter(x => S.verbs[x.a] && isDue(verbState(x))).map(x => x.a) : l.map(x => x.en);
    if (n) return this.tile('rep', 'Повторить', { act: 'wd-go', v: v ? 'verbs' : 'words', say: `Повторить: ${n} ${v ? nWord(n, 'глагол', 'глагола', 'глаголов') : nWord(n, 'слово', 'слова', 'слов')} на сегодня`, html: this.num(n, `${v ? nWord(n, 'глагол', 'глагола', 'глаголов') : nWord(n, 'слово', 'слова', 'слов')}<br>на\u00a0сегодня`) + `<p class="ds-c" lang="en" aria-hidden="true">${w.slice(0, 14).map(x => `<span>${esc(x)}</span>`).join('')}</p>` });
    if (!S.dict.length) return this.small();
    const at = Math.min(...S.dict.filter(d => d.seen).map(dueAt)), k = S.dict.filter(d => day0(dueAt(d)) === day0(at)).length;
    return this.tile('rep', 'Повторить', { act: 'wd-go', v: 'more', cls: 'ok', say: 'На сегодня слова повторены. Повторить ещё', html: `<p class="ds-n"><b class="t">Всё<br>повторено</b></p>${Number.isFinite(at) ? `<p class="ds-s ds-g">${capital(dayWord(at))}<br>${k}\u00a0${nWord(k, 'слово', 'слова', 'слов')}</p>` : ''}${this.ring('<svg class="td-o" viewBox="-100 -100 200 200" aria-hidden="true"><circle class="on" r="94" pathLength="1" style="--p:1"/></svg>', IC.check)}` });
  },
  // the next words: the topic that has been begun, or the one of the coming lesson
  fresh() {
    if (!setsHere()) return this.wait('new', 'Выучить');
    const m = dictBy(), x = setsNow(1, m)[0];
    if (!x) return this.tile('new', 'Словарь', { act: 'cab', v: 'words', sub: 'topics', say: 'К словарю', html: this.num(S.dict.length, nWord(S.dict.length, 'слово', 'слова', 'слов')) });
    const k = setSum(x.s, m), f = faceOf(x.s), hue = Math.max(0, SHELVES.indexOf(x.s.shelf)) % 6;
    return this.tile('new', 'Выучить', { act: 'wd-go', v: 's:' + x.s.id, say: `Выучить: ${esc(plainOf(x.s.t))}, ${k.got} из ${k.n}`, html: `<p class="ds-e" lang="en" data-hue="${hue}" style="--l:${Math.max(5, f.length)}">${esc(f)}</p>${this.foot(hang(esc(x.s.t)), k.got, k.n, hue)}` });
  },
  // the topics that sit worst, and a practice about them; without any a short practice about everything
  weak() {
    const l = lessonsOf(standOf(courseLevel() || 'A1', S)).filter(x => x.k.at && x.k.v < PASS && topicOf(x.key)).sort((a, b) => a.k.v - b.k.v || b.k.at - a.k.at).slice(0, 3);
    if (!l.length) return this.tile('weak', 'Тренировка', { act: 'test', v: '=', say: `Короткая тренировка: ${TRAIN_LEN} вопросов`, html: this.num(TRAIN_LEN, 'вопросов<br>5\u00a0минут') + this.foot('', 0, TRAIN_LEN) });
    return this.tile('weak', 'Закрепить', { act: 'test', v: '=' + l.map(x => x.key).join(), say: `Закрепить: ${l.map(x => esc(nameOf(x))).join(', ')}`, html: `<ul class="ds-u">${l.map(x => `<li><b>${esc(nameOf(x))}</b><span>${Math.round(x.k.v * 100)}\u00a0%</span><i style="--k:${x.k.v}"></i></li>`).join('')}</ul>` });
  },
  // on a phone the module is a tile, on a computer it stands in the light
  plan() { const m = this.mod(); return m ? this.tile('mod', `Модуль\u00a0${m.n}`, { act: 'cab', v: 'plan', say: `Модуль ${m.n}, ${esc(m.t)}: пройдено ${m.pass} из ${m.list.length}. К плану`, html: this.num(m.pass, `из\u00a0${m.list.length}<br>${nWord(m.list.length, 'урока', 'уроков', 'уроков')}`) + this.foot(esc(m.t), m.pass, m.list.length) }) : ''; },

  // ---------- the small thing for the day ----------
  // its voice, and a place in the dictionary for what is a word
  tools(x) { const can = x.k !== 't' && !/[,.]/.test(x.en) && x.en.split(' ').length < 8; return `<div class="ds-v"><button class="en-b" type="button" data-act="wsay" data-v="${esc(x.en)}" aria-label="Послушать: ${esc(x.en)}">${IC.vol}</button>${can ? waddHTML(x.en, x.ru, x.k === 'w' ? x.line.replace(/\s*\([^)]*\)$/, '') : '').replace('class="wadd"', 'class="en-b wadd"') : ''}</div>`; },
  words(x) { return `<p class="ds-e" lang="en" style="--l:${Math.max(8, x.en.length)}">${esc(x.en)}</p><div class="ds-q"><p class="ds-y">${hang(esc(x.ru))}</p><p class="ds-s"${/[а-яё]/i.test(x.line) ? '' : ' lang="en"'}>${hang(x.k === 'w' ? exHTML(x.line, x.en) : esc(x.line))}</p></div>`; },
  day() { if (!dailyHere()) return this.wait('day', '\u00a0'); const x = dailyOf(courseLevel() || 'A1'); return `<section class="ds-t" data-c="day" data-k="${x.k}"><h2>${DAILY_KIND[x.k]}</h2>${this.tools(x)}${this.words(x)}</section>`; },
  // a second one, of another kind, while there are no words to repeat
  small() {
    if (!dailyHere()) return this.wait('rep', '\u00a0');
    const lv = courseLevel() || 'A1', x = dailyOf(lv), d = Math.floor(day0(Date.now()) / DAY) + 180;
    let y = x;
    // a low screen has a small tile: only what is short stands in it
    const long = z => lying() && (z.k === 'f' || z.en.length > 18 || z.ru.length + z.line.length > 50);
    for (let i = 1; i < 60 && (y.k === x.k || y.k === 't' || y.en === x.en || long(y)); i++) y = dailyOf(lv, d + i);
    return `<section class="ds-t" data-c="rep" data-k="${y.k}"><h2>${DAILY_KIND[y.k]}</h2>${this.tools(y)}${this.words(y)}</section>`;
  },

  // ---------- the page ----------
  html() {
    this.key = dayKey();
    // on a phone there is no place for two things of the day: while there are no words to repeat, the new ones take the whole line
    const few = !Cab.wide && !S.dict.length && !WordsPage.verb, end = [this.stat(), this.weak()], mod = Cab.wide ? '' : this.plan();
    // before the first lesson, and before one on a topic of the student's own, there is no module: its place goes to the level
    const lone = Cab.wide || mod ? '' : end[0].includes('<h2>Уровень') ? 'lev' : 'yes';
    // what the last lesson has left stands first on a phone, beside its homework
    const last = !Cab.wide && this.last;
    return `<div class="ds" id="ds"${few ? ' data-few' : ''}${last ? ` data-last${mod ? '' : ' data-lone'}` : lone ? ` data-lone="${lone}"` : end.every(x => x.includes('ds-f"')) ? ' data-two' : ''}>${[this.row(), few ? '' : this.rep(), this.work(), this.fresh(), end[0], this.day(), end[1], mod].join('')}</div>`;
  },
  // on a computer the light lies among the tiles
  laid(now) {
    const box = $('#ds');
    if (Cab.wide) box.prepend(holdWords($('#cb-p')));
    if (!now && !calmMotion()) { box.classList.add('rise'); setTimeout(() => box.classList.remove('rise'), 1500); }
    const w = $('.ds-w', box), n = $('.ds-t[data-c=row] .ds-n span', box), days = Diary.week(), was = n && n.innerHTML;
    if (n) w.addEventListener('pointerover', e => { const d = e.target.closest('span'); if (d) this.said(n, days[d.dataset.i], was, e.pointerType !== 'mouse'); });
    if (n) w.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') this.said(n, null, was); });
  },
  said(n, d, was, touch) {
    clearTimeout(this.tm);
    const b = n.previousElementSibling, x = d && !d.far ? [Math.round(d.s / 60), `${nWord(Math.round(d.s / 60), 'минута', 'минуты', 'минут')}<br>${['в\u00a0понедельник', 'во\u00a0вторник', 'в\u00a0среду', 'в\u00a0четверг', 'в\u00a0пятницу', 'в\u00a0субботу', 'в\u00a0воскресенье'][(new Date(d.t).getDay() + 6) % 7]}`] : [Diary.row().n, was];
    if (n.innerHTML === x[1]) return;
    b.textContent = x[0]; n.innerHTML = x[1];
    if (touch && d) this.tm = setTimeout(() => { if (n.isConnected) this.said(n, null, was); }, 2600);
  },
  // the words by topics and the things for the day are files of their own
  open() { loadSets().then(() => this.put('new', 'fresh'), () => {}); loadDaily().then(() => { this.put('day', 'day'); if ($('.ds-t.wait[data-c=rep]')) this.put('rep', 'rep'); }, () => {}); },
  put(id, f) {
    const t = Cab.s === 'today' && $(`#ds .wait[data-c="${id}"]`);
    if (!t) return;
    t.insertAdjacentHTML('afterend', this[f]());
    const n = t.nextElementSibling;
    t.remove();
    for (const x of n.children) move(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
  },
  close() { clearTimeout(this.tm); }
};
const WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
// the page of yesterday is not left standing
document.addEventListener('visibilitychange', () => { if (!document.hidden && Cab.s === 'today' && Today.key !== dayKey()) renewPage(); });
