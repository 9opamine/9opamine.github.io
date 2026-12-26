'use strict';
// The page of statistics: four parts, each of a few tiles, and one of them is the light, on every part in another place and of another
// form. A tile asks one thing, answers it with one large figure and draws it under the figure. Everything is counted from the journal (diary.js), the dictionary and the map of the topics; what is only a
// calculation says so. Every drawing can be read by hand, by keys and as a table.
const Stats = (() => {
  // ---------- figures and dates ----------
  const NB = '\u00a0', MON = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], WD = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  const sum = l => l.reduce((a, b) => a + b, 0), pc = (a, b) => b ? Math.round(a / b * 100) : 0, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), pct = k => `${Math.round(k * 100)}${NB}%`, num = n => n > 9999 ? n.toLocaleString('ru-RU') : String(n);
  const dm = t => { const d = new Date(t), m = d.getMonth(); return `${d.getDate()}${NB}${m === 4 ? 'мая' : MON[m]}`; }, long = t => `${WEEKDAYS[new Date(t).getDay()]}, ${fmtDate(t)}`;
  // so many days before a day: by the calendar, a day is not always 24 hours
  const back = (n, t = Date.now()) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n).getTime(); };
  const dayIn = t => S.days[dayKey(t)] || [0, 0, 0, 0, 0, 0, 0], busy = d => d[0] + d[1] + d[2];
  const mins = s => s > 0 ? Math.max(1, Math.round(s / 60)) : 0;
  const parts = s => { const m = mins(s), h = Math.floor(m / 60), r = m % 60; return h ? r ? [[h, 'ч'], [r, 'мин']] : [[h, 'ч']] : [[m, 'мин']]; };
  const span = s => parts(s).map(x => x.join(NB)).join(' '), big = (...l) => l.map(([n, u]) => `${typeof n === 'number' ? num(n) : n}${u ? `<i${u === '%' ? ' class="p"' : ''}>${u}</i>` : ''}`).join('');
  const times = n => `${n}${NB}${nWord(n, 'ошибка', 'ошибки', 'ошибок')}`, lessons = n => `${n}${NB}${nWord(n, 'урок', 'урока', 'уроков')}`, wordsN = n => `${num(n)}${NB}${nWord(n, 'слово', 'слова', 'слов')}`;

  // ---------- what is counted ----------
  const past = () => S.past, real = () => S.past.filter(p => !p.trial), last = (l, n) => l.slice(0, n).reverse();
  const first = Diary.first;
  // it is known which words were said and which were typed
  const voiced = p => p.x != null;
  const works = () => S.past.filter(p => p.h && p.h.l.length);
  const home = p => p.h.l.reduce((a, [id, , ok, n]) => id === 'text' || id === 'talk' ? a : [a[0] + ok, a[1] + n], [0, 0]);
  // The five skills: right answers of all answers from one day to another. A phrase counts as right when no mistake was marked in it
  const SKILL = [['talk', 'Речь', 'talk', 'фразы без ошибок'], ['hear', 'Слух', 'hear', 'диктанты'], ['gram', 'Грамматика', 'gram', 'задания на\u00a0правила'], ['word', 'Слова', 'word', 'ответы при повторении'], ['write', 'Письмо', 'write', 'переводы и\u00a0тексты']];
  const DAT = { talk: 'речи', hear: 'слуху', gram: 'грамматике', word: 'словам', write: 'письму' };
  function skills(from, to) {
    const o = { talk: [0, 0], hear: [0, 0], gram: [0, 0], word: [0, 0], write: [0, 0] }, add = (k, ok, n) => { o[k][0] += ok; o[k][1] += n; };
    const KIND = { choose: 'gram', pick: 'gram', fill: 'gram', fix: 'gram', translate: 'write', write: 'write', chat: 'write' }, PART = { words: 'word', pairs: 'word', gap: 'gram', form: 'gram', build: 'gram', story: 'gram', spot: 'gram', fix: 'gram', ear: 'hear', tf: 'hear', heard: 'hear', mean: 'word', miss: 'gram', trans: 'write' };
    for (const p of S.past) {
      if (p.at < from || p.at >= to) continue;
      add('talk', Math.max(0, p.s - p.b), p.s);
      if (p.k) for (const [k, [a, n]] of Object.entries(p.k)) { if (KIND[k]) add(KIND[k], a, n); } else if (!p.trial) add('gram', p.r, p.n);
      if (p.h) for (const [id, , a, n] of p.h.l) if (PART[id]) add(PART[id], a, n);
    }
    for (const [k, d] of Object.entries(S.days)) { const t = dayAt(k); if (t >= back(0, from) && t < to) add('word', d[3], d[4]); }
    return o;
  }
  const ENOUGH = 5;
  // the last thirty days beside the thirty before; after a long break: everything there is
  function skillNow() {
    const now = Date.now(), all = !S.past.some(p => p.at > now - 30 * DAY), a = skills(all ? 0 : now - 30 * DAY, now + 1), b = all ? null : skills(now - 60 * DAY, now - 30 * DAY);
    return { all, list: SKILL.map(([id, name, aim, what]) => ({ id, name, aim, what, n: a[id][1], v: a[id][1] >= ENOUGH ? a[id][0] / a[id][1] : null, was: b && b[id][1] >= ENOUGH ? b[id][0] / b[id][1] : null })) };
  }
  // the tasks of a homework are other ones each time, so its picture is drawn by what they train
  const SIDES = [['Слова', 'words pairs mean'], ['Грамматика', 'gap form story build spot fix miss'], ['На\u00a0слух', 'ear tf heard'], ['Перевод', 'trans'], ['Свой текст', 'text'], ['Рассказ вслух', 'talk']].map(([name, ids]) => ({ name, ids: ids.split(' ') }));
  // how likely a word is remembered so many days after it was right: the curve of the open scheduler FSRS, nine of ten on the day it is due
  const recall = (days, hold) => Math.pow(1 + 19 / 81 * Math.max(0, days) / hold, -0.5);

  // ---------- drawings ----------
  // whole steps for the lines behind the columns: two or three of them
  const steps = (max, list) => { const s = list.find(x => max / x <= 3) || list[list.length - 1], n = Math.max(1, Math.ceil(max / s)); return { top: s * n, at: Array.from({ length: n }, (_, i) => s * (i + 1)) }; };
  const MIN = [5, 10, 15, 20, 30, 60, 120, 180, 240, 300, 600, 1200, 1800, 3000, 6000], CNT = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000];
  const grid = (at, f) => at.map(([y, x]) => `<i style="--y:${y.toFixed(4)}"><u>${x}</u></i>`).join('');
  const under = list => `<div class="ss-x" style="--n:${list.length}">${list.map((x, i) => { const c = [x.now ? 'now' : '', /\d/.test(x.x || '') ? i ? i === list.length - 1 ? 'r' : '' : 'l' : ''].filter(Boolean).join(' '); return `<span${c ? ` class="${c}"` : ''}>${x.x || ''}</span>`; }).join('')}</div>`;
  // columns; a column of several parts has them one over another. top: what stands over a column
  const cols = (list, colors, sc, lab) => `<div class="ss-g">${grid(sc.at.map(y => [y / sc.top, lab(y)]))}<div class="ss-b" style="--n:${list.length}">${list.map((p, i) => { const e = p.v.map(Boolean).lastIndexOf(true); return `<span class="ss-i" data-i="${i}" style="--i:${i}"><span class="ss-a" style="--h:${(sum(p.v) / sc.top).toFixed(4)}">${p.v.map((v, j) => v ? `<b${j === e ? ' class="e"' : ''} style="--p:${v};--c:var(--${Array.isArray(colors[0]) ? colors[i][j] : colors[j]})"></b>` : '').join('')}</span>${p.top != null ? `<em style="--h:${(sum(p.v) / sc.top).toFixed(4)}">${p.top}</em>` : ''}</span>`; }).join('')}</div></div>${under(list)}`;
  // a line that goes through every point and never beyond them
  function curve(P) {
    const n = P.length, dx = [], m = [], t = [], f = v => v.toFixed(2);
    for (let i = 0; i < n - 1; i++) { dx[i] = P[i + 1][0] - P[i][0]; m[i] = (P[i + 1][1] - P[i][1]) / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    let d = `M${f(P[0][0])} ${f(P[0][1])}`;
    for (let i = 0; i < n - 1; i++) d += `C${f(P[i][0] + dx[i] / 3)} ${f(P[i][1] + t[i] * dx[i] / 3)} ${f(P[i + 1][0] - dx[i] / 3)} ${f(P[i + 1][1] - t[i + 1] * dx[i] / 3)} ${f(P[i + 1][0])} ${f(P[i + 1][1])}`;
    return d;
  }
  const low = l => { const m = Math.min(...l), lo = m >= 0.6 ? 0.5 : m >= 0.35 ? 0.25 : 0; return { f: v => (v - lo) / (1 - lo), at: (lo === 0.5 ? [0.5, 0.75, 1] : lo ? [0.25, 0.5, 0.75, 1] : [0, 0.5, 1]).map(v => [(v - lo) / (1 - lo), pct(v)]) }; };
  // lines: [{ y: [from 0 to 1], c, area }]; dots: a mark on every point of the first line; ends: what stands at the end of a line
  const lines = (L, at, x, { dots = false } = {}) => {
    const n = L[0].y.length, X = i => n > 1 ? i / (n - 1) * 100 : 50;
    return `<div class="ss-g ss-l${L.some(l => l.end) ? ' ends' : ''}">${grid(at)}<div class="ss-b"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${L.map(l => { const d = curve(l.y.map((y, i) => [X(i), 100 - y * 100])); return `${l.area ? `<path class="f" d="${d}L100 100L0 100Z" style="--c:var(--${l.c})"/>` : ''}<path d="${d}" style="--c:var(--${l.c})"/>`; }).join('')}</svg><s></s>${L[0].y.map((_, i) => `<span class="ss-i" data-i="${i}" style="left:${X(i).toFixed(2)}%">${L.map(l => `<b class="${dots || i === n - 1 ? 'on' : ''}" style="--y:${l.y[i].toFixed(4)};--c:var(--${l.c})"></b>`).join('')}</span>`).join('')}${L.filter(l => l.end).map(l => `<em style="--y:${l.y[n - 1].toFixed(4)}">${l.end}</em>`).join('')}</div></div><div class="ss-x two"><span>${x[0]}</span><span>${x[1]}</span></div>`;
  };
  // a scale of ticks: the coloured part is the value, the thin line is where it stood before
  const ticks = (v, was) => `<span class="ss-m" style="--v:${(v || 0).toFixed(4)}"><i></i>${was != null ? `<u style="--w:${was.toFixed(4)}"></u>` : ''}</span>`;
  const bar = v => `<span class="ss-r" style="--v:${v.toFixed(4)}"><i></i></span>`;
  // the name of a colour with its figure
  const keys = l => `<ul class="ss-k${l.some(x => x[2]) ? ' v' : ''}">${l.map(([c, name, v]) => `<li>${c === 'line' ? '<i class="l"></i>' : c ? `<i style="background:${c}"></i>` : ''}${name}${v ? `<b>${v}</b>` : ''}</li>`).join('')}</ul>`;
  const own = c => `var(--${c})`, mix = (k, c = 'sc') => `color-mix(in oklab,var(--${c}) ${k}%,var(--sg))`;

  // ---------- the tiles ----------
  // fig: a small one, its figure is all of it; of: what is counted; few: said in place of the drawing when there is too little; say: the figure and the line beside it; draw; key: the names of the
  // colours; tip: what a place of the drawing says; table: the same as a table
  const TASK = { choose: 'Выбор ответа', pick: 'Выбор ответа', fill: 'Пропуск', translate: 'Перевод', fix: 'Исправить фразу', answer: 'Ответ на\u00a0вопрос', write: 'Письмо', draw: 'Запись от\u00a0руки', chat: 'Фразы в\u00a0чате' };
  const HOLD = ['новые', '1\u00a0день', '3\u00a0дня', 'неделя', '2\u00a0недели', 'месяц'];
  const by = p => [p.t, dm(p.at)].join(', ');
  const TILE = {
    less: { h: 'Уроков всего', fig: 1, of: () => ({ n: S.past.length, s: sum(S.past.map(p => p.sec)) }), say: d => [big([d.n, '']), `вместе это ${span(d.s)}`] },
    loud: { h: 'Сказано вслух', fig: 1, of: () => ({ n: sum(S.past.filter(voiced).map(p => p.e)), x: sum(S.past.map(p => p.x || 0)) }), say: d => [big([d.n, '']), `${nWord(d.n, 'английское слово', 'английских слова', 'английских слов')}${d.x ? `, ещё\u00a0${num(d.x)}\u00a0– письменно` : ' за\u00a0все уроки'}`] },
    gave: { h: 'Ответов дома', fig: 1, of: () => ({ n: sum(works().flatMap(p => p.h.l.map(x => x[3]))), t: works().flatMap(p => p.h.l).filter(x => x[1] && (x[0] === 'text' || x[0] === 'talk')).length }), say: d => [big([d.n, '']), d.t ? `и\u00a0${d.t} ${nWord(d.t, 'свой текст', 'своих текста', 'своих текстов')}` : 'за\u00a0всё время'] },
    sure: { h: 'Верно при повторении', fig: 1, of() { const l = Object.entries(S.days).filter(([k]) => dayAt(k) > back(30)).map(x => x[1]); return { a: sum(l.map(x => x[3])), n: sum(l.map(x => x[4])) }; }, few: d => !d.n && 'Появится после первого повторения', say: d => [big([pc(d.a, d.n), '%']), 'за\u00a030\u00a0дней'] },
    time: {
      h: 'Время практики', wide: 1, opt: [['w', 'Неделя'], ['m', 'Месяц'], ['y', 'Год']],
      of(o) {
        if (o === 'y') {
          const d = new Date(), list = Array.from({ length: 12 }, (_, i) => { const a = new Date(d.getFullYear(), d.getMonth() - 11 + i, 1); return { id: a.getFullYear() * 12 + a.getMonth(), v: [0, 0, 0], x: MON[a.getMonth()], now: i === 11, t: a.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }) }; });
          for (const [k, v] of Object.entries(S.days)) { const m = list.find(x => x.id === +k.slice(0, 4) * 12 + +k.slice(4, 6) - 1); if (m) for (let i = 0; i < 3; i++) m.v[i] += v[i]; }
          return { list, all: sum(list.map(x => sum(x.v))), was: null };
        }
        const n = o === 'w' ? 7 : 30, list = Array.from({ length: n }, (_, i) => { const t = back(n - 1 - i); return { v: dayIn(t).slice(0, 3), x: o === 'w' ? WD[new Date(t).getDay()] : (n - 1 - i) % 7 ? '' : dm(t), now: i === n - 1, t: long(t) }; });
        return { list, all: sum(list.map(x => sum(x.v))), was: sum(Array.from({ length: n }, (_, i) => busy(dayIn(back(n + i))))) };
      },
      say(d, o) { const x = mins(d.all) - mins(d.was || 0), ago = o === 'w' ? 'неделей раньше' : 'месяцем раньше'; return [big(...parts(d.all)), o === 'y' ? 'за\u00a0двенадцать месяцев' : !d.was ? o === 'w' ? 'за\u00a0семь дней' : 'за\u00a0тридцать дней' : x ? `на\u00a0${span(Math.abs(x) * 60)} ${x > 0 ? 'больше' : 'меньше'}, чем ${ago}` : `столько\u00a0же, сколько ${ago}`]; },
      draw(d) { const sc = steps(Math.max(5, ...d.list.map(x => sum(x.v) / 60)), MIN); return cols(d.list.map(x => ({ ...x, v: x.v.map(s => s / 60) })), ['s1', 's2', 's3'], sc, y => y < 60 ? `${y}${NB}мин` : `${String(y / 60).replace('.', ',')}${NB}ч`); },
      key: d => [0, 1, 2].map(i => [own('s' + (i + 1)), ['Уроки', 'Задания', 'Практика'][i], span(sum(d.list.map(x => x.v[i])))]),
      tip: (d, i) => [d.list[i].t, sum(d.list[i].v) ? d.list[i].v.map((s, j) => s && [span(s), ['уроки', 'задания', 'слова'][j], 's' + (j + 1)]).filter(Boolean) : [['0\u00a0мин', '']]],
      table: (d, o) => [[o === 'y' ? 'Месяц' : 'День', 'Уроки', 'Задания', 'Практика'], d.list.slice().reverse().map(x => [x.t, ...x.v.map(span)])]
    },
    days: {
      h: 'Дни занятий',
      of() {
        const w = Cab.wide ? 18 : 16, mon = back((new Date().getDay() + 6) % 7), list = [];
        for (let i = 0; i < w * 7; i++) { const t = back((w - 1) * 7 - i, mon); list.push({ t, s: t > Date.now() ? -1 : busy(dayIn(t)) }); }
        const { n: row, best, keys } = Diary.row();
        return { w, list, row, best, all: keys.length, m: keys.filter(k => dayAt(k) > back(30)).length };
      },
      say: d => d.row > 1 ? [big([d.row, `${nWord(d.row, 'день', 'дня', 'дней')} подряд`]), d.row < d.best ? `лучший результат ${d.best}` : 'лучший результат'] : [big([d.m, nWord(d.m, 'день', 'дня', 'дней')]), `с\u00a0занятиями за\u00a0месяц${d.best > 1 ? `, подряд до\u00a0${d.best}` : ''}`],
      shade: s => s < 60 ? 0 : s < 900 ? 1 : s < 1800 ? 2 : s < 3000 ? 3 : 4,
      draw(d) { return `<div class="ss-d" style="--n:${d.w}">${['Пн', '', 'Ср', '', 'Пт', '', ''].map(x => `<u>${x}</u>`).join('')}${d.list.map((x, i) => `<i${x.s < 0 ? '' : ` class="ss-i q${this.shade(x.s)}" data-i="${i}"`}></i>`).join('')}</div><div class="ss-x two in"><span>${dm(d.list[0].t)}</span><span>сегодня</span></div>`; },
      key: () => [[mix(28), 'до\u00a015\u00a0мин'], [mix(52), 'до\u00a030'], [mix(76), 'до\u00a050'], [own('sc'), 'больше']],
      tip: (d, i) => [long(d.list[i].t), [[d.list[i].s ? span(d.list[i].s) : 'без занятий', '']]],
      table: d => [['День', 'Практика'], d.list.filter(x => x.s > 0).reverse().map(x => [long(x.t), span(x.s)])]
    },
    map: {
      h: 'Карта уроков',
      // a level below the student's own was not gone through here: the test has let them past it
      of() { const at = LV.indexOf(courseLevel() || 'A1'), list = LV.flatMap((l, i) => standOf(l, S).mods.map(m => ({ l, t: m.t, n: m.pass, all: m.list.length, s: m.ok ? 4 : m.pass ? Math.max(1, Math.min(3, Math.round(m.pass / m.list.length * 3))) : 0, by: i < at && !m.ok && !m.pass }))); return { list, w: Math.max(...LV.map(l => list.filter(x => x.l === l).length)), ok: list.filter(x => x.s === 4).length, n: list.reduce((n, x) => n + x.n, 0) }; },
      say: d => d.ok ? [big([d.ok, nWord(d.ok, 'модуль', 'модуля', 'модулей')]), `пройдено из\u00a0${d.list.length}`] : [big([d.n, nWord(d.n, 'урок', 'урока', 'уроков')]), 'пройдено по\u00a0плану'],
      draw(d) { let k = 0; return `<div class="ss-n" style="--n:${d.w}">${LV.map(l => { const row = d.list.filter(x => x.l === l); return `<u>${l}</u>${Array.from({ length: d.w }, (_, i) => row[i] ? `<i class="ss-i q${row[i].s}" data-i="${k++}"></i>` : '<s></s>').join('')}<b>${row.filter(x => x.s === 4).length}</b>`; }).join('')}</div>`; },
      key: () => [[own('sc'), 'пройден'], [mix(52), 'в\u00a0работе'], ['var(--s0)', 'впереди']],
      tip: (d, i) => { const x = d.list[i]; return [x.l, [[x.t, x.s === 4 ? 'пройден' : x.by ? 'зачтён тестом уровня' : `${x.n} из\u00a0${x.all}`]]]; },
      table: d => [['Модуль', 'Уровень', 'Уроки'], d.list.filter(x => x.n || x.s).map(x => [x.t, x.l, x.s === 4 ? 'пройден' : `${x.n} из\u00a0${x.all}`])]
    },
    first: {
      h: 'Верно с\u00a0первого раза', wide: 1,
      of() { const list = last(real().filter(p => first(p)[1] > 2), 20).map(p => ({ p, v: first(p) })), l5 = list.slice(-5); return { list, v: pc(sum(l5.map(x => x.v[0])), sum(l5.map(x => x.v[1]))), n: l5.length }; },
      few: d => d.list.length < 2 && 'Линия появится после двух уроков с\u00a0заданиями',
      say: d => [big([d.v, '%']), d.n < 5 ? `ответов за\u00a0${lessons(d.n)}` : 'ответов за\u00a0пять последних уроков'],
      draw(d) { const y = d.list.map(x => x.v[0] / x.v[1]), { f, at } = low(y); return lines([{ y: y.map(f), c: 'sc' }], at, [dm(d.list[0].p.at), dm(d.list[d.list.length - 1].p.at)], { dots: true }); },
      tip: (d, i) => [by(d.list[i].p), [[pct(d.list[i].v[0] / d.list[i].v[1]), `${d.list[i].v[0]} из\u00a0${d.list[i].v[1]}`]]],
      table: d => [['Урок', 'Дата', 'Верно сразу'], d.list.slice().reverse().map(x => [x.p.t, dm(x.p.at), `${x.v[0]} из\u00a0${x.v[1]}`])]
    },

    skill: {
      h: 'Пять навыков', wide: 1,
      of: skillNow,
      say: d => { const l = d.list.filter(x => x.v != null); return l.length ? [big([Math.round(sum(l.map(x => x.v)) / l.length * 100), '%']), d.all ? 'верно в\u00a0среднем' : 'верно в\u00a0среднем за\u00a030\u00a0дней'] : ['', '']; },
      draw: d => `<ol class="ss-s">${d.list.map((x, i) => `<li class="ss-i" data-i="${i}" style="--i:${i}"><b>${x.name}</b><span${x.v == null ? ' aria-label="мало ответов">–' : '>' + pct(x.v)}</span>${ticks(x.v, x.v == null ? null : x.was)}</li>`).join('')}</ol>`,
      key: d => d.list.some(x => x.v != null && x.was != null) ? [['line', 'месяцем раньше']] : null,
      tip: (d, i) => { const x = d.list[i]; return [x.what, x.v == null ? [[`${x.n} из\u00a0${ENOUGH}`, 'нужных ответов']] : [[pct(x.v), `${x.n} ${nWord(x.n, 'ответ', 'ответа', 'ответов')}`], ...(x.was != null ? [[pct(x.was), 'месяцем раньше']] : [])]]; },
      table: d => [['Навык', 'Верно', 'Раньше', 'Ответов'], d.list.map(x => [x.name, x.v == null ? '–' : pct(x.v), x.was == null ? '–' : pct(x.was), num(x.n)])]
    },
    slips: {
      h: 'Ошибки по\u00a0видам',
      of() { const l = S.past.slice(0, 10), m = {}; for (const p of l) for (const [k, n] of Object.entries(p.m || {})) m[k] = (m[k] || 0) + n; const list = Object.entries(m).filter(([k]) => SLIPS[k]).sort((a, b) => b[1] - a[1]); return { list, n: sum(list.map(x => x[1])), of: l.length }; },
      few: d => !d.n && 'Здесь будет видно, что даётся труднее',
      say: d => [big([d.n, nWord(d.n, 'ошибка', 'ошибки', 'ошибок')]), `за\u00a0${lessons(d.of)}`],
      draw: d => `<ol class="ss-s">${d.list.map(([k, n], i) => `<li style="--i:${i}"><button type="button" data-act="ss-m" data-v="${k}" aria-expanded="false"><b>${SLIPS[k]}</b><span>${n}</span>${bar(n / d.list[0][1])}</button><div class="pr-o" data-shut="1" inert><div><div class="ss-w"></div></div></div></li>`).join('')}</ol>`,
      table: d => [['Вид', 'Ошибок'], d.list.map(([k, n]) => [SLIPS[k], num(n)])]
    },
    said: {
      h: 'Слов вслух за\u00a0урок',
      of() { const list = last(real().filter(p => p.sec > 600 && voiced(p) && p.e), 12), l5 = list.slice(-5); return { list, v: l5.length ? Math.round(sum(l5.map(p => p.e)) / l5.length) : 0, n: l5.length }; },
      few: d => !d.list.length && 'Появится после первого урока вслух',
      say: d => [big([d.v, nWord(d.v, 'слово', 'слова', 'слов')]), d.n < 2 ? 'по-английски' : 'по-английски в\u00a0среднем'],
      draw(d) { return cols(d.list.map((p, i) => ({ v: [p.e], x: !i || i === d.list.length - 1 && i > 3 ? dm(p.at) : '' })), ['sc'], steps(Math.max(5, ...d.list.map(p => p.e)), CNT), num); },
      tip: (d, i) => [by(d.list[i]), [[wordsN(d.list[i].e), 'по-английски']]],
      table: d => [['Урок', 'Дата', 'Слов'], d.list.slice().reverse().map(p => [p.t, dm(p.at), num(p.e)])]
    },
    share: {
      h: 'Кто говорит на\u00a0уроке',
      of() { const list = last(real().filter(p => p.e + p.u > 20), 12), l5 = list.slice(-5), me = p => p.e + p.u; return { list, v: pc(sum(l5.map(me)), sum(l5.map(p => me(p) + p.w))) }; },
      few: d => !d.list.length && 'Появится после первого урока',
      say: d => [big([d.v, '%']), 'слов говоришь\u00a0ты'],
      draw: d => cols(d.list.map((p, i) => { const k = (p.e + p.u) / (p.e + p.u + p.w); return { v: [k, 1 - k], x: !i || i === d.list.length - 1 && i > 3 ? dm(p.at) : '' }; }), ['sc', 's6'], { top: 1, at: [0.5, 1] }, pct),
      key: () => [[own('sc'), 'ты'], [own('s6'), 'преподаватель']],
      tip: (d, i) => { const p = d.list[i], k = (p.e + p.u) / (p.e + p.u + p.w); return [by(p), [[pct(k), 'ты'], [pct(1 - k), 'преподаватель']]]; },
      table: d => [['Урок', 'Дата', 'Твоя доля'], d.list.slice().reverse().map(p => [p.t, dm(p.at), pct((p.e + p.u) / (p.e + p.u + p.w))])]
    },
    eng: {
      h: 'Английский в\u00a0твоей речи',
      of() { const list = last(real().filter(p => p.e + p.u > 20), 20), l5 = list.slice(-5); return { list, v: pc(sum(l5.map(p => p.e)), sum(l5.map(p => p.e + p.u))) }; },
      few: d => d.list.length < 2 && 'Линия появится после двух уроков',
      say: d => [big([d.v, '%']), 'остальное по-русски'],
      draw: d => lines([{ y: d.list.map(p => p.e / (p.e + p.u)), c: 'sc', area: 1 }], [[0.5, pct(0.5)], [1, pct(1)]], [dm(d.list[0].at), dm(d.list[d.list.length - 1].at)]),
      tip: (d, i) => { const p = d.list[i]; return [by(p), [[pct(p.e / (p.e + p.u)), 'по-английски']]]; },
      table: d => [['Урок', 'Дата', 'По-английски'], d.list.slice().reverse().map(p => [p.t, dm(p.at), pct(p.e / (p.e + p.u))])]
    },

    home: {
      h: 'Домашние задания', wide: 1,
      of() { const n = Cab.wide ? 14 : 9, all = works(), list = last(all, n), l = all.flatMap(p => p.h.l), end = pc(l.filter(x => x[1]).length, l.length); return { list, n: all.length, end, cells: SIDES.flatMap(({ name, ids }) => list.map(p => { const l = p.h.l.filter(x => ids.includes(x[0])); return { name, p, has: l.length > 0, done: l.length > 0 && l.every(x => x[1]), ok: sum(l.map(x => x[2])), n: sum(l.map(x => x[3])), one: ids.includes('text') || ids.includes('talk') }; })) }; },
      few: d => !d.n && 'Появятся после первого задания',
      say: d => [big([d.end, '%']), 'всех частей сделано'],
      shade: x => !x.done ? 0 : x.one || !x.n ? 4 : x.ok / x.n >= 0.9 ? 4 : x.ok / x.n >= 0.6 ? 3 : 1,
      draw(d) { const w = d.list.length; return `<div class="ss-f" style="--n:${w}">${SIDES.map(({ name }, r) => `<u>${name}</u>${d.cells.slice(r * w, r * w + w).map((x, i) => `<i class="ss-i ${x.has ? `q${this.shade(x)}` : 'no'}" data-i="${r * w + i}"></i>`).join('')}`).join('')}<u></u>${d.list.map((p, i) => `<small>${i === 0 || i === w - 1 && w > 3 ? dm(p.at) : ''}</small>`).join('')}</div>`; },
      key: () => [[own('sc'), 'почти без ошибок'], [mix(76), 'больше половины'], [mix(28), 'трудно'], ['var(--s0)', 'не\u00a0сделано']],
      get across() { return data.home.list.length; },
      tip: (d, i) => { const x = d.cells[i]; return [`${x.name}, ${dm(x.p.at)}`, [[!x.has ? 'не\u00a0было в\u00a0задании' : !x.done ? x.n ? 'начато' : 'не\u00a0сделано' : x.one || !x.n ? 'готово' : `${x.ok} из\u00a0${x.n}`, x.done && !x.one && x.n ? 'верно сразу' : '']]]; },
      table: d => [['Урок', 'Дата', 'Сделано', 'Верно сразу'], d.list.slice().reverse().map(p => { const [a, n] = home(p); return [p.t, dm(p.at), `${p.h.l.filter(x => x[1]).length} из\u00a0${p.h.l.length}`, n ? pct(a / n) : '–']; })]
    },
    part: {
      h: 'Верно сразу', opt: [['h', 'Дома'], ['l', 'На\u00a0уроке']],
      of(o) {
        const m = {}, add = (k, a, n) => { if (!n) return; m[k] = m[k] || [0, 0]; m[k][0] += a; m[k][1] += n; };
        if (o === 'h') for (const p of S.past) { if (p.h) for (const [id, , a, n] of p.h.l) if (id !== 'text' && id !== 'talk') add(HWK[id], a, n); } else for (const p of S.past) { for (const [k, [a, n]] of Object.entries(p.k || {})) add(TASK[k], a, n); add('Живая речь', Math.max(0, p.s - p.b), p.s); }
        const list = Object.entries(m).map(([k, [a, n]]) => ({ k, a, n })).sort((x, y) => y.a / y.n - x.a / x.n);
        return { list, v: pc(sum(list.map(x => x.a)), sum(list.map(x => x.n))) };
      },
      few: d => !d.list.length && 'Пока нет ответов',
      say: (d, o) => [big([d.v, '%']), o === 'l' ? 'ответов и\u00a0фраз без ошибки' : 'ответов с\u00a0первой попытки'],
      draw: d => `<ol class="ss-s">${d.list.map((x, i) => `<li class="ss-i" data-i="${i}" style="--i:${i}"><b>${x.k}</b><span>${pct(x.a / x.n)}</span>${bar(x.a / x.n)}</li>`).join('')}</ol>`,
      tip: (d, i) => [d.list[i].k, [[`${d.list[i].a} из\u00a0${d.list[i].n}`, 'верно сразу']]],
      table: d => [['Задание', 'Верно сразу', 'Ответов'], d.list.map(x => [x.k, pct(x.a / x.n), num(x.n)])]
    },
    long: {
      h: 'Время на\u00a0задание',
      of() { const list = last(works().filter(p => p.h.s > 60), 12); return { list, v: list.length ? sum(list.map(p => p.h.s)) / list.length : 0 }; },
      few: d => !d.list.length && 'Время считается, пока идут ответы',
      say: d => [big(...parts(d.v)), 'в\u00a0среднем'],
      draw: d => cols(d.list.map((p, i) => ({ v: [p.h.s / 60], x: !i || i === d.list.length - 1 && i > 3 ? dm(p.at) : '' })), ['sc'], steps(Math.max(5, ...d.list.map(p => p.h.s / 60)), MIN), y => `${y}${NB}мин`),
      tip: (d, i) => [by(d.list[i]), [[span(d.list[i].h.s), '']]],
      table: d => [['Урок', 'Дата', 'Время'], d.list.slice().reverse().map(p => [p.t, dm(p.at), span(p.h.s)])]
    },

    grow: {
      h: 'Рост словаря', wide: 1, opt: [['m', 'Месяц'], ['q', '3\u00a0месяца'], ['a', 'Всё']],
      of(o) {
        const at = S.dict.map(d => d.at || 0).sort((a, b) => a - b), from = o === 'a' ? Math.min(back(13), day0(at.find(Boolean) || Date.now())) : back(o === 'm' ? 29 : 89), n = Math.round((day0(Date.now()) - from) / DAY) + 1, k = Math.max(1, Math.ceil(n / 60)), list = [];
        for (let i = n - 1; i >= 0; i -= k) { const t = back(i); list.push({ t, v: at.filter(x => x < back(i - 1)).length }); }
        if (list[list.length - 1].t !== back(0)) list.push({ t: back(0), v: at.length });
        const up = at.length - at.filter(x => x < from).length, was = o === 'm' ? at.filter(x => x < from && x >= back(59)).length : 0;
        return { list, all: at.length, up, was, week: Math.max(1, Math.round(at.length / Math.max(1, n / 7))) };
      },
      few: d => !d.all && 'Нажми на\u00a0уроке на\u00a0английское слово, и\u00a0оно попадёт в\u00a0словарь',
      say: (d, o) => o === 'a' ? [big([d.week, nWord(d.week, 'слово', 'слова', 'слов')]), 'в\u00a0неделю в\u00a0среднем'] : [big([`+${num(d.up)}`, nWord(d.up, 'слово', 'слова', 'слов')]), o === 'q' ? 'за\u00a0три месяца' : !d.was ? 'за\u00a0месяц' : d.up === d.was ? 'столько\u00a0же, сколько месяцем раньше' : `на\u00a0${num(Math.abs(d.up - d.was))} ${d.up > d.was ? 'больше' : 'меньше'}, чем месяцем раньше`],
      draw(d) { const sc = steps(Math.max(5, d.all), CNT); return lines([{ y: d.list.map(x => x.v / sc.top), c: 'sc', area: 1 }], sc.at.map(y => [y / sc.top, num(y)]), [dm(d.list[0].t), 'сегодня']); },
      tip: (d, i) => [long(d.list[i].t), [[wordsN(d.list[i].v), 'в\u00a0словаре']]],
      table: d => [['День', 'Слов'], d.list.slice().reverse().filter((x, i, a) => i === a.length - 1 || x.v !== a[i + 1].v).map(x => [dm(x.t), num(x.v)])]
    },
    box: {
      h: 'Прочность слов',
      of() { const n = [0, 0, 0, 0, 0, 0]; for (const d of S.dict) n[d.seen ? clamp(d.box || 0, 0, 5) : 0]++; return { n, firm: n[4] + n[5] }; },
      few: () => !S.dict.length && 'Пока в\u00a0словаре пусто',
      say: d => [big([d.firm, nWord(d.firm, 'слово', 'слова', 'слов')]), 'помнишь две недели и\u00a0дольше'],
      draw: d => cols(d.n.map((v, i) => ({ v: [v], x: HOLD[i], top: v })), ['sc'], { top: Math.max(4, ...d.n) * 1.16, at: [] }, num),
      tip: (d, i) => [i ? `Помнишь ${HOLD[i]}` : 'Ещё не\u00a0повторялись', [[wordsN(d.n[i]), '']]],
      table: d => [['Держится', 'Слов'], d.n.map((v, i) => [HOLD[i], num(v)])]
    },
    next: {
      h: 'Повторение на\u00a0неделю',
      of() { const list = Array.from({ length: 7 }, (_, i) => ({ t: back(-i), v: [0], x: WD[new Date(back(-i)).getDay()], now: !i })); for (const d of S.dict) { const t = dueAt(d), i = Math.max(0, Math.round((day0(t || Date.now()) - back(0)) / DAY)); if (i < 7) list[i].v[0]++; } return { list, n: sum(list.map(x => x.v[0])) }; },
      few: () => !S.dict.length && 'Пока повторять нечего',
      say: d => { const n = d.list[0].v[0], m = d.n - n; return [big([n, nWord(n, 'слово', 'слова', 'слов')]), `сегодня${m ? `, ещё ${num(m)} до\u00a0конца недели` : ''}`]; },
      draw: d => cols(d.list.map(x => ({ ...x, top: x.v[0] })), d.list.map((x, i) => [i ? 'sl' : 'sc']), { top: Math.max(4, ...d.list.map(x => x.v[0])) * 1.16, at: [] }, num),
      tip: (d, i) => [long(d.list[i].t), [[wordsN(d.list[i].v[0]), '']]],
      table: d => [['День', 'Слов'], d.list.map(x => [long(x.t), num(x.v[0])])]
    },
    fade: {
      h: 'Что останется через месяц',
      of() {
        const L = S.dict.map(d => ({ b: clamp(d.box || 0, 0, 5), at: day0(d.seen || d.at) })), now = back(0), free = [], kept = [], W = L.map(x => ({ ...x }));
        for (let i = 0; i <= 30; i++) {
          const t = now + i * DAY, mean = l => sum(l.map(x => recall((t - x.at) / DAY, BOXES[x.b]))) / Math.max(1, l.length);
          free.push(mean(L));
          // by the plan: on the day a word is due it is repeated, and the next pause is longer
          for (const x of W) if ((t - x.at) / DAY >= BOXES[x.b]) { x.at = t; x.b = Math.min(5, x.b + 1); }
          kept.push(mean(W));
        }
        return { free, kept };
      },
      few: () => S.dict.length < 5 && 'Нужно хотя\u00a0бы пять слов в\u00a0словаре',
      say: d => [big([Math.round(d.free[30] * 100), '%']), 'слов без повторения'],
      draw(d) { const { f, at } = low([...d.free, ...d.kept]); return lines([{ y: d.kept.map(f), c: 'sc', end: pct(d.kept[30]) }, { y: d.free.map(f), c: 's5', end: pct(d.free[30]) }], at, ['сегодня', 'через 30\u00a0дней']); },
      key: () => [[own('sc'), 'с\u00a0повторением'], [own('s5'), 'без него'], ['', 'расчёт']],
      tip: (d, i) => [i ? `Через ${i} ${nWord(i, 'день', 'дня', 'дней')}` : 'Сегодня', [[pct(d.kept[i]), 'с\u00a0повторением', 'sc'], [pct(d.free[i]), 'без него', 's5']]],
      table: d => [['Через', 'С\u00a0повторением', 'Без него'], [0, 5, 10, 15, 20, 25, 30].map(i => [`${i} ${nWord(i, 'день', 'дня', 'дней')}`, pct(d.kept[i]), pct(d.free[i])])]
    },
    hard: {
      h: 'Трудные слова',
      of: () => ({ list: hardWords().slice(0, 5), n: hardWords().length }),
      few: d => !d.n && 'Слова, в\u00a0которых бывают ошибки, соберутся здесь',
      say: d => [big([d.n, nWord(d.n, 'слово', 'слова', 'слов')]), 'с\u00a0ошибками при повторении'],
      draw: d => `<ol class="ss-u">${d.list.map((x, i) => `<li style="--i:${i}"><b lang="en">${esc(x.en)}</b><span>${esc(x.ru)}</span><em>${times(x.no)}</em></li>`).join('')}</ol><button class="en-v" type="button" data-act="wd-go" data-v="hard">Повторить их</button>`,
      table: () => [['Слово', 'Перевод', 'Ошибок'], hardWords().map(x => [esc(x.en), esc(x.ru), num(x.no)])]
    }
  };
  const PART = { prog: ['less', 'time', 'days', 'map', 'first'], skill: ['loud', 'skill', 'slips', 'said', 'share', 'eng'], task: ['gave', 'home', 'part', 'long'], word: ['sure', 'grow', 'box', 'next', 'fade', 'hard'] };

  // ---------- the page ----------
  const data = {}, opt = { time: 'w', part: 'h', grow: 'm' };
  let at = null, eye = null, flat = false;
  const optHTML = (id, T) => T.opt ? `<div class="ss-o" role="group" aria-label="${T.h}">${T.opt.map(([v, x]) => `<button type="button" data-act="ss-o" data-v="${id}.${v}" aria-pressed="${opt[id] === v}">${x}</button>`).join('')}</div>` : '';
  const plain = x => String(x).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  function bodyHTML(id) {
    const T = TILE[id], o = opt[id], d = data[id] = T.of(o), few = T.few && T.few(d);
    if (few) return `<p class="ss-e">${txt(few)}</p>`;
    const [v, note] = T.say(d, o), k = !flat && T.key && T.key(d);
    if (T.fig) return `<p class="ss-v"><b style="--l:${v.replace(/<[^>]+>/g, '').length};${airOf(v)}">${v}</b><span>${txt(note)}</span></p>`;
    return `<p class="ss-v"><b style="${airOf(v)}">${v}</b><span>${txt(note)}</span></p>${flat ? tableHTML(T.table(d, o)) : `<div class="ss-c" ${T.tip ? `tabindex="0" role="group" aria-roledescription="график"` : 'role="group"'} aria-label="${esc(plain(`${T.h}: ${v} ${note}`))}">${T.draw(d, o)}</div>${k ? keys(k) : ''}`}`;
  }
  const tableHTML = ([head, rows]) => `<div class="ss-y"><table><thead><tr>${head.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  // what a drawing grows from is shown when it comes into view
  function watch(root) {
    const l = [...root.querySelectorAll('.ss-c')];
    if (calmMotion() || !eye) { for (const x of l) x.classList.add('in'); return; }
    for (const x of l) eye.observe(x);
  }
  // ---------- the place under the hand ----------
  function hide() { if (!at) return; const { c } = at; at = null; c.removeAttribute('data-on'); for (const x of c.querySelectorAll('.me')) x.classList.remove('me'); const q = $('.ss-q'); if (q) q.removeAttribute('data-on'); }
  function show(c, i) {
    const box = $('#ss'), id = c.closest('.ss-t').dataset.c, T = TILE[id], el = c.querySelector(`.ss-i[data-i="${i}"]`), q = $('.ss-q');
    if (!T.tip || !el || !q) return hide();
    if (at && at.c === c && at.i === i) return;
    const fresh = !at || at.c !== c;
    if (at && at.c !== c) hide();
    for (const x of c.querySelectorAll('.me')) x.classList.remove('me');
    el.classList.add('me');
    c.dataset.on = i;
    at = { c, i };
    const [t, rows] = T.tip(data[id], i), line = c.querySelector('.ss-l s');
    if (line) line.style.left = el.style.left;
    q.innerHTML = `${rows.map(([v, x, k]) => `<p>${k ? `<i style="background:var(--${k})"></i>` : ''}<b></b> <span></span></p>`).join('')}<small></small>`;
    rows.forEach(([v, x], j) => { const p = q.children[j]; p.querySelector('b').textContent = v; p.querySelector('span').textContent = x || ''; });
    q.lastElementChild.textContent = t;
    const B = box.getBoundingClientRect(), a = (el.querySelector('.ss-a') || el.querySelector('b') || el).getBoundingClientRect(), w = q.offsetWidth, h = q.offsetHeight, low = a.top - h - 12 < (Cab.wide ? 8 : 70);
    if (fresh) q.style.transition = 'opacity .16s';
    q.style.transform = `translate3d(${clamp(a.left + a.width / 2 - B.left - w / 2, 6, B.width - w - 6).toFixed(1)}px,${(low ? a.bottom - B.top + 12 : a.top - B.top - h - 12).toFixed(1)}px,0)`;
    if (fresh) { q.getBoundingClientRect(); q.style.transition = ''; }
    q.dataset.on = '';
  }
  function over(e) {
    const c = e.target.closest && e.target.closest('.ss-c');
    if (!c || c.tabIndex !== 0) return hide();
    const z = (e.pointerType === 'mouse' ? e.target : document.elementFromPoint(e.clientX, e.clientY) || e.target).closest('.ss-i'), b = c.querySelector('.ss-b');
    if (z) return show(c, +z.dataset.i);
    // between two cells the last one stays
    if (!b) { if (!c.querySelector('.ss-d,.ss-n,.ss-f')) hide(); return; }
    const r = b.getBoundingClientRect(), n = c.querySelectorAll('.ss-i').length;
    if (e.clientY < r.top - 20 || e.clientY > r.bottom + 30 || !n) return hide();
    const k = clamp((e.clientX - r.left) / r.width, 0, 0.9999);
    show(c, b.closest('.ss-l') ? Math.round(k * (n - 1)) : Math.floor(k * n));
  }
  function key(e) {
    const c = e.target;
    if (!c.matches || !c.matches('.ss-c')) return;
    const n = c.querySelectorAll('.ss-i').length, w = TILE[c.closest('.ss-t').dataset.c].across || 0, i = at && at.c === c ? at.i : -1, col = c.querySelector('.ss-d') ? 7 : 1, d = { ArrowRight: col, ArrowLeft: -col, ArrowDown: w || 1, ArrowUp: -(w || 1), Home: -1e6, End: 1e6 }[e.key];
    if (e.key === 'Escape') { hide(); return; }
    if (!d || !n) return;
    e.preventDefault();
    const cells = [...c.querySelectorAll('.ss-i')], l = cells.map(x => +x.dataset.i);
    // the levels are of different lengths: up and down go to the cell of the same column
    if (i >= 0 && c.querySelector('.ss-n') && /^Arrow(Up|Down)$/.test(e.key)) { const x = cells[l.indexOf(i)], same = cells.filter(y => y.offsetLeft === x.offsetLeft), to = same[same.indexOf(x) + (e.key === 'ArrowDown' ? 1 : -1)]; return show(c, to ? +to.dataset.i : i); }
    show(c, i < 0 ? l[0] : l.includes(i + d) ? i + d : Math.abs(d) > 1e5 ? d < 0 ? l[0] : l[l.length - 1] : i);
  }

  return {
    name: 'Статистика', tab: 'prog', TILE, skills, recall,
    get none() { return !S.past.length; },
    subs() { return this.none ? [] : [['prog', 'Прогресс'], ['skill', 'Навыки'], ['task', 'Задания'], ['word', 'Слова']]; },
    get at() { return this.tab; },
    start(sub) { Diary.fill(); this.tab = PART[sub] ? sub : 'prog'; },
    // the light says one thing about the open part and has the button that moves it
    light() {
      if (this.none) return { h: 'Здесь появится|твой прогресс', a: 'Первые цифры будут после урока', show: 'glass', full: true, b: [{ x: 'Начать урок', act: 'start' }] };
      const go = { x: 'Начать урок', act: 'start' };
      if (this.tab === 'skill') {
        const l = skillNow().list.filter(x => x.v != null).sort((a, b) => b.v - a.v), a = l[0], z = l[l.length - 1];
        if (l.length < 2) return { h: 'Навыки|проявятся скоро', a: `Нужно хотя\u00a0бы ${ENOUGH} ответов в\u00a0каждом`, show: 'glass', b: [go] };
        const on = aimsOf(S.aim).some(a => a.id === z.aim);
        return { h: `Сильнее всего|${a.name.toLowerCase()}`, show: 'none', a: on ? `Упор уже на\u00a0${aimOf(z.aim).one.toLowerCase()}` : `Больше практики нужно ${DAT[z.id]}`, b: [on ? go : { x: Cab.wide ? aimOf(z.aim).sum.replace(/^упор/, 'Упор') : 'Сделать упор', act: 'ss-aim', v: z.aim }] };
      }
      if (this.tab === 'task') {
        const n = works().filter(p => p.h.l.every(x => x[1])).length, due = Tasks.due ? { x: 'К\u00a0заданию', act: 'cab', v: 'work' } : go;
        return n ? { ...WordsPage.num(n, `${nWord(n, 'задание', 'задания', 'заданий')}|${nWord(n, 'сделано', 'сделаны', 'сделано')}`, '', due), mood: 'work' } : { h: 'Домашние задания|впереди', a: '', show: 'glass', mood: 'work', b: [due] };
      }
      if (this.tab === 'word') {
        const n = S.dict.length, k = WordsPage.due;
        return n ? { ...WordsPage.num(n, `${nWord(n, 'слово', 'слова', 'слов')}|в\u00a0словаре`, '', k ? { x: `Повторить ${k}`, act: 'wd-go', v: 'words' } : { x: 'Повторить ещё', act: 'wd-go', v: 'more' }) } : { h: 'Словарь|пока пуст', a: '', show: 'glass', b: [go] };
      }
      const lv = courseLevel() || 'A1', s = standOf(lv, S), n = s.pass, all = S.past.length;
      return n ? WordsPage.num(n, `${nWord(n, 'урок', 'урока', 'уроков')} из\u00a0${s.all}|уровня ${lv}`, '', go) : WordsPage.num(all, `${nWord(all, 'урок', 'урока', 'уроков')}|за\u00a0всё время`, '', go);
    },
    html() { return this.none ? '' : `<div class="ss" id="ss" data-t="${this.tab}">${PART[this.tab].map((id, i) => `<section class="ss-t${TILE[id].wide ? ' wide' : TILE[id].fig ? ' ss-z' : ''}" data-c="${id}" style="--i:${i};grid-area:${id}"><header class="ss-h"><h2>${TILE[id].h}</h2>${optHTML(id, TILE[id])}</header>${bodyHTML(id)}</section>`).join('')}<button class="ss-j" type="button" data-act="ss-flat" aria-pressed="${flat}">${flat ? 'Показать графиками' : 'Показать таблицами'}</button><div class="ss-q" role="status"></div></div>`; },
    // the light has its place among the tiles
    laid() { $('#ss').prepend(holdWords($('#cb-p'))); },
    open() {
      const box = $('#ss');
      if (!box) return;
      eye = 'IntersectionObserver' in window ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); eye && eye.unobserve(e.target); } }, { threshold: 0.25 }) : null;
      watch(box);
      box.addEventListener('pointermove', over);
      box.addEventListener('pointerdown', over);
      box.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
      box.addEventListener('keydown', key);
      box.addEventListener('focusout', e => { if (at && at.c === e.target) hide(); });
      this.sc = () => hide();
      (Cab.wide ? $('#cb-m') : window).addEventListener('scroll', this.sc, { passive: true });
    },
    close() { if (eye) eye.disconnect(); eye = null; at = null; const m = $('#cb-m'); if (m) m.removeEventListener('scroll', this.sc); window.removeEventListener('scroll', this.sc); },
    // another span of time in one tile: the drawing grows anew
    pick(id, v) {
      const t = $(`.ss-t[data-c="${id}"]`);
      if (!t || opt[id] === v) return;
      hide();
      opt[id] = v;
      for (const b of t.querySelectorAll('.ss-o button')) b.setAttribute('aria-pressed', String(b.dataset.v === `${id}.${v}`));
      while (t.children.length > 1) t.lastElementChild.remove();
      t.insertAdjacentHTML('beforeend', bodyHTML(id));
      move(t.children[1], [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
      requestAnimationFrame(() => requestAnimationFrame(() => { const c = $('.ss-c', t); if (c) c.classList.add('in'); }));
    },
    turn() { flat = !flat; hide(); const b = $('.ss-j').getBoundingClientRect().top; Cab.back(); $('#cb-main').innerHTML = this.html(); this.laid(); $('#ss').classList.add('still'); this.close(); this.open(); const m = $('.ss-j').getBoundingClientRect().top - b, y = Cab.wide ? $('#cb-m') : document.documentElement; y.scrollTop += m; Cab.size(); $('.ss-j').focus({ preventScroll: true }); },
    // what mistakes of a kind there were: the texts are kept with the last lessons
    slips(b, k) {
      const li = b.closest('li'), on = li.classList.contains('open');
      for (const x of li.parentElement.querySelectorAll('.open')) { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); x.querySelector('.pr-o').inert = true; }
      if (on) return;
      const l = S.history.flatMap(h => arrOf(h.mistakes)).filter(m => slipOf(m.said, m.correct) === k).slice(0, 3);
      $('.ss-w', li).innerHTML = l.length ? l.map(m => `<p lang="en"><span>${esc(m.said)}</span><b>${esc(m.correct)}</b></p>`).join('') : `<p><span>${txt('Примеры хранятся для двадцати последних уроков')}</span></p>`;
      li.classList.add('open'); b.setAttribute('aria-expanded', 'true'); li.querySelector('.pr-o').inert = false;
    }
  };
})();
Object.assign(ACT, {
  'ss-o'(b, v) { Stats.pick(...v.split('.')); },
  'ss-flat'() { Stats.turn(); },
  'ss-m'(b, v) { Stats.slips(b, v); },
  'ss-aim'(b, v) { S.aim = aimPut(S.aim, v); S.wish = null; save(); prepSoon(); Cab.paint(); }
});
