'use strict';
// The page of the student: who they are, how their lessons go, how the app looks, how the way in is protected. Tiles on the bare ground, like
// today and the statistics. A choice shows what it changes: a phrase at the chosen pace, a mistake that is corrected at once or at the end,
// the words of two languages in their share. All of it is chosen in its place, only the name and the picture have a sheet
// What the teacher has noted, each thing once: «студент», «Nazar is a student» and «назар студент» are one note. The words are compared in Latin
// letters, without the name; a note that says more takes the place of a shorter one
const factsOf = list => {
  const M = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  const lat = x => String(x).toLowerCase().replace(/[а-яё]/g, c => M[c]).split(/[^a-z0-9]+/).filter(Boolean), off = new Set([...lat(S.name), 'is', 'a', 'an', 'the', 'he', 'she', 'zovut', 'imya']);
  const out = [];
  for (const f of list) {
    const w = new Set(lat(f.x).filter(x => !off.has(x))), ru = /[а-яё]/i.test(f.x);
    if (!w.size) continue;
    const g = out.find(o => { const [a, b] = o.w.size < w.size ? [o.w, w] : [w, o.w]; return [...a].every(x => b.has(x)) && ![...b].some(x => !a.has(x) && /^(ne|not|no|bolshe)$/.test(x)); });
    if (!g) { out.push({ x: f.x, at: f.at, all: [f.x], w, ru }); continue; }
    g.all.push(f.x);
    if (w.size > g.w.size || w.size === g.w.size && (ru && !g.ru || ru === g.ru && f.x.length < g.x.length)) Object.assign(g, { x: f.x, w, ru });
  }
  return out;
};
const Me = (() => {
  const NB = '\u00a0', PART = { you: ['goal', 'aim', 'like', 'lv', 'day', 'mem'], less: ['pace', 'mix', 'fix', 'firm', 'cap', 'tr', 'ans'], look: ['lit', 'theme', 'size'], acc: ['way', 'dev', 'guard', 'log', 'data', 'info'] };
  const WAY = { set: 'less', who: 'less', less: 'less', look: 'look', acc: 'acc', safe: 'acc' };
  let at = 'you', eye = null, tint = 0, pic = '', all = false, side = 0;

  // ---------- parts of a tile ----------
  const fig = (b, s = '') => `<p class="mt-v"><b>${b}</b>${s ? `<span>${s}</span>` : ''}</p>`;
  const seg = (act, name, items, on) => `<div class="mt-q" role="group" aria-label="${name}" style="--n:${items.length};--at:${Math.max(0, items.findIndex(x => String(x[0]) === String(on)))}"><i aria-hidden="true"></i>${items.map(([v, x]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${String(v) === String(on)}">${x}</button>`).join('')}</div>`;
  const segSet = (el, v) => { [...el.querySelectorAll('button')].forEach((b, i) => { const on = b.dataset.v === String(v); b.setAttribute('aria-pressed', String(on)); if (on) el.style.setProperty('--at', i); }); };
  const tune = k => seg('me-set', TUNES[k][0], TUNES[k][1], tuneOf(k)[0]);
  // a phrase whose words come one after another; [text, its class]
  const line = (list, cls = '') => { let i = 0; return `<p class="mt-s ${cls}" lang="en">${list.map(([x, c = '']) => x.split(' ').map(w => `<span class="${c}" style="--i:${i++}">${w}</span>`).join(' ')).join(' ')}</p>`; };
  const days = () => TUNES.day[1].map(x => x[0]);

  // how much English there would be with the ruler at this place
  const shareAt = v => { const m = S.mix; S.mix = v - 2; const n = englishShare(S.level === 'A0' ? 'A0' : courseLevel() || 'A1'); S.mix = m; return n; };
  const TALK = [
    [15, [['Как прошли выходные? Ответь по-английски:', 'r'], ['I was at home.']]],
    [40, [['How was your weekend?'], ['Расскажи пару слов, можно коротко.', 'r']]],
    [65, [['How was your weekend? Tell me two things you did.'], ['Слово подскажу.', 'r']]],
    [90, [['How was your weekend? Where did you go, who did you see?'], ['Помогу.', 'r']]],
    [101, [['How was your weekend? Where did you go, who did you see, what did you like?']]]
  ];
  const mixLine = n => line(TALK.find(x => n <= x[0])[1], 'mt-mix');

  const wait = () => PREVIEW ? '' : '<div class="mt-y" aria-hidden="true"><i></i><i></i><i></i></div>';

  // ---------- the tiles ----------
  const facts = () => {
    const l = factsOf(S.mem.facts).reverse(), few = all || l.length < 5 ? l : l.slice(0, 3);
    return l.length ? `<ul class="mt-f">${few.map(f => `<li><span>${esc(f.x[0].toUpperCase() + f.x.slice(1))}<small>${whenOf(f.at)}</small></span><button class="k-x" type="button" data-act="forget" data-v="${esc(f.x)}" aria-label="Забыть: ${esc(f.x)}">${IC.x}</button></li>`).join('')}</ul>${l.length > few.length ? `<button class="mt-j" type="button" data-act="me-all">Ещё${NB}${l.length - few.length}</button>` : ''}` : '<p class="mt-e">Здесь появится то, что ты рассказываешь на\u00a0уроках. Лишнее можно убрать.</p>';
  };
  const FIRM = [['I was so', ''], ['boring', 'k0'], ['at home, because Anna', ''], ['don’t came', 'k1'], ['', ''], ['in the Monday.', 'k2']];
  const TILE = {
    lv: {
      h: 'Уровень', top: () => !halfGauge() && gaugeRest() ? `<span class="me-rs">Новый тест с\u00a0${gaugeRest()}</span>` : `<button type="button" data-act="gauge">${halfGauge() ? 'Продолжить тест' : S.gauge ? 'Пройти тест заново' : 'Пройти тест уровня'}</button>`,
      // what is not reached yet is opened by the test
      html() { const l = ['A0', ...LV], up = l.indexOf(topLevel()), n = l.indexOf(S.level); return `${fig(n < 0 ? '?' : n ? S.level : '0', n < 0 ? 'покажет тест уровня' : LV_NAME[S.level].toLowerCase() + (S.gauge ? `, <button type="button" data-act="gauge" data-v="end">${S.gauge.lv === S.level ? '' : S.gauge.lv + ' '}по\u00a0тесту</button>` : `, <button type="button" data-act="gauge">уточнить тестом</button>`))}<div class="mt-l" role="group" aria-label="Уровень">${l.map((x, i) => `<button type="button" data-act="me-lv" data-v="${x}" style="--k:${i}" aria-label="${x}, ${LV_NAME[x].toLowerCase()}" aria-pressed="${i === n}"${i <= n ? ' data-on' : ''}${i > Math.max(1, up) ? ' disabled' : ''}><i></i><span>${i ? x : '0'}</span></button>`).join('')}</div>`; }
    },
    day: { h: 'Цель на\u00a0день', html() { const l = days(), v = Number(tuneOf('day')[0]); return `${fig(v, 'минут, чтобы замкнуть кольцо')}${rulerHTML('me-day', 'Минут в день', l.length, l.indexOf(v), l[0], l[l.length - 1]).replace(/<p .*<\/p>/, `<p class="mt-dl" aria-hidden="true">${l.map(x => `<span${x === v ? ' class="on"' : ''}>${x}</span>`).join('')}</p>`)}`; } },
    mem: { h: `${teacher().ru} о\u00a0тебе помнит`, html: facts },

    pace: { h: 'Темп речи', seg: () => tune('pace'), html: () => line([['How was your weekend? Tell me about it.']], 'mt-pace ' + tuneOf('pace')[0]) },
    mix: { h: 'Английского на\u00a0уроке', html() { const n = shareAt(mixAt()); return `${fig(`${n}${NB}%`)}<div id="me-mx">${mixLine(n)}</div>${rulerHTML('me-mix', 'Язык преподавателя', 5, mixAt(), 'Русский', 'Английский')}`; } },
    fix: {
      h: 'Исправления', seg: () => tune('fix'),
      html: () => tuneOf('fix')[0] === 'now' ? line([['Yesterday I'], ['goed', 'mt-bad'], ['went', 'mt-ok'], ['to the cinema with Anna.', 'on']], 'mt-fix now') : `${line([['Yesterday I'], ['goed', 'mt-bad'], ['to the cinema with Anna.', 'on']], 'mt-fix after')}<p class="mt-a" lang="en"><s>goed</s><b>went</b></p>`
    },
    firm: {
      h: 'Требовательность', seg: () => tune('firm'),
      html() { const n = ['soft', 'even', 'firm'].indexOf(tuneOf('firm')[0]); return `<p class="mt-s mt-firm" lang="en" style="--l:${n}">${FIRM.map(([x, c]) => c ? `<u class="${c}${Number(c[1]) <= n ? ' on' : ''}">${x}</u>` : x).join(' ')}</p><p class="mt-n">${['Поправит одну ошибку: она меняет смысл', 'Поправит две важные, мелочь пропустит', 'Поправит все три'][n]}</p>`; }
    },
    cap: { h: 'Субтитры', seg: () => tune('cap'), html() { const v = tuneOf('cap')[0]; return `<div class="mt-c c${v}"><span class="mt-w" aria-hidden="true">${'<i></i>'.repeat(9)}</span>${line([['So, how was your day?']])}</div>`; } },
    tr: { h: 'Перевод', seg: () => tune('tr'), html: () => `<div class="mt-r${tuneOf('tr')[0] ? ' on' : ''}"><p class="mt-s" lang="en"><span>Could you help me?</span><i aria-hidden="true">${IC.tr}</i></p><p>Можешь помочь мне?</p></div>` },
    ans: { h: 'Твои ответы', seg: () => seg('me-ans', 'Ответы', ANSWERS, S.answer || 'auto'), html: () => `<div class="mt-o"><i aria-hidden="true">${{ type: IC.kb, hold: IC.paw }[S.answer] || IC.mic}</i><p>${ansAbout()}</p></div>` },

    theme: { h: 'Оформление', html: () => `<div class="mt-m" role="group" aria-label="Оформление">${[['light', 'Светлое'], ['dark', 'Тёмное'], ['', 'Авто']].map(([v, x]) => `<button type="button" data-act="me-look" data-v="${v}" aria-pressed="${(S.theme || '') === v}"><i class="mt-mw" aria-hidden="true">${(v ? [v] : ['light', 'dark half']).map(c => `<s class="${c}"><b></b><b></b><b></b></s>`).join('')}<u class="${Lit.on}"></u></i><span>${x}</span></button>`).join('')}</div>` },
    lit: { h: 'Свет', top: () => `<span id="me-lit">${tuneOf('lit')[1]}</span>`, html: () => `<div class="mt-g" role="group" aria-label="Свет">${TUNES.lit[1].map(([v, x], i) => `<button type="button" data-act="me-lit" data-v="${v}" style="--i:${i}" aria-label="${x}" aria-pressed="${Lit.now === v}"><i aria-hidden="true"></i><span aria-hidden="true">${x}</span></button>`).join('')}</div>`, seg: () => seg('me-flat', TUNES.flat[0], TUNES.flat[1], tuneOf('flat')[0]) },
    size: { h: 'Размер текста', html: () => `<div class="mt-z" role="group" aria-label="Размер текста">${TUNES.size[1].map(x => `<button type="button" data-act="me-set" data-v="${x[0]}" class="${x[0]}" aria-pressed="${tuneOf('size')[0] === x[0]}"><b lang="en">Aa</b><span>${x[1]}</span></button>`).join('')}</div>` },

    // these are drawn by the file of the protection, until then their rows are only outlined
    way: { h: 'Вход', html: wait }, dev: { h: 'Устройства', html: wait }, guard: { h: 'Дополнительная защита', html: wait }, log: { h: 'Последние события', html: wait }, data: { h: 'Твои данные', html: wait },
    info: { h: '', html: () => `<ul class="mt-u">${[['about', `О\u00a0${BRAND}`], ['me-mail', 'Написать нам'], ['leave', 'Выйти']].map(([a, x]) => `<li><button type="button" data-act="${a}"><b>${x}</b>${IC.arrow}</button></li>`).join('')}</ul>` }
  };
  const body = k => `<div class="mt-b">${TILE[k].html()}</div>`;
  // on its sheet, if that is open
  const tile = k => $(`.me-q [data-c="${k}"]`) || $(`#mt [data-c="${k}"]`);
  // the drawing of a tile anew, its choice stays where it is
  function redo(k) {
    const t = tile(k), b = t && t.querySelector('.mt-b');
    if (!b) return;
    b.outerHTML = body(k);
    move(t.querySelector('.mt-b'), [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
  }
  // ---------- what the lessons are made for: a thing for each of it ----------
  // The page shows what is chosen, the choice itself is a sheet. note: what it changes in the lessons, in plain words
  const CHOICE = {
    goal: { act: 'me-goal', h: 'Для\u00a0чего английский', note: 'От\u00a0этого зависят порядок тем, ситуации и\u00a0роли в\u00a0разговоре.', list: () => GOALS.map(g => [g.id, g.ru]), on: () => goalOf(S.goal) ? [goalOf(S.goal).id] : [], no: 'w' },
    aim: { act: 'me-aim', h: 'Что подтянуть', note: 'Этому будет больше места на\u00a0уроке и\u00a0в\u00a0домашнем задании. Можно выбрать несколько.', list: () => AIMS.map(x => [x.id, x.one]), on: () => aimsOf(S.aim).map(a => a.id), no: 'talk' },
    like: { act: 'me-like', h: 'Интересы', note: 'Отсюда часть примеров и\u00a0историй на\u00a0уроках. Можно выбрать до\u00a012.', list: () => Object.entries(LIKES).map(([k, x]) => [k, { film: 'Кино', trip: 'Поездки' }[k] || x[0]]), on: () => likesOf(S.likes), no: 'film' }
  };
  const SHEET = {
    lv: { h: 'Уровень', note: 'С\u00a0него начинаются темы, от\u00a0него зависит язык преподавателя.' },
    day: { h: 'Цель на\u00a0день', note: 'Сюда входят уроки, домашние задания и\u00a0повторение слов.' },
    mem: { h: `${teacher().ru} о\u00a0тебе помнит`, note: 'Это помогает вести разговор о\u00a0твоей жизни. Лишнее можно убрать.' }
  };
  // [the thing, its name, what is chosen, nothing is chosen yet]
  const shown = k => {
    if (k === 'lv') { const n = ['A0', ...LV].indexOf(S.level); return ['level' + Math.max(1, n + 1), 'Уровень', n < 0 ? 'Покажет тест' : n ? S.level : 'С\u00a0нуля', n < 0]; }
    if (k === 'day') { const v = Number(tuneOf('day')[0]); return ['day' + v, 'Цель на\u00a0день', `${v}\u00a0${nWord(v, 'минута', 'минуты', 'минут')}`]; }
    if (k === 'mem') { const n = factsOf(S.mem.facts).length; return ['note', `${teacher().ru} помнит`, n ? `${n}\u00a0${nWord(n, 'факт', 'факта', 'фактов')}` : 'Пока ничего', !n]; }
    const c = CHOICE[k], name = Object.fromEntries(c.list()), l = c.on().map((v, i) => i ? name[v].toLowerCase() : name[v]), two = l.length === 2 && l.join(', ').length < 14;
    return [c.on()[0] || c.no, c.h, l.length ? two ? l.join(', ') : l[0] + (l.length > 1 ? `\u00a0и\u00a0ещё\u00a0${l.length - 1}` : '') : 'Выбрать', !l.length];
  };
  const thingHTML = k => { const [pic, h, x, no] = shown(k); return `<button type="button" data-act="me-ask" data-v="${k}"${no ? ' class="no"' : ''}><span class="tg-i">${Thing.html(pic)}</span><small>${h}</small><b>${x}</b></button>`; };
  // after a choice the page has it at once
  const put = k => { const t = $(`#mt .tg[data-c="${k}"]`), h = t && thingHTML(k); if (!t || t._x === h) return; const was = t.querySelector('img').dataset.k; t._x = h; t.innerHTML = h; const i = t.querySelector('img'); if (i.dataset.k !== was) move(i, [{ opacity: 0, transform: 'translate3d(0,14px,0) scale(.86)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: SPRING }); };

  // the colours of a picture may be too dark for the words on the light, or too bright for the white ones at night
  // on the silk the words are always white, there the colours stay as they are
  const calmer = l => { if (Lit.now !== 'aura') return l; const dark = Theme.now === 'dark'; return l.map(h => { let c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const lum = () => c.map(x => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0); for (let n = 0; n < 24 && (dark ? lum() > 0.16 : lum() < 0.3); n++) c = c.map(x => dark ? x * 0.92 : x + (255 - x) * 0.08); return '#' + c.map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); }); };
  const LOCK = ['lock', c => { c.scale(7, 7); c.translate(-12, -12); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.roundRect(5.6, 10.6, 12.8, 9.2, 2.6); c.fill(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(8.3, 11); c.lineTo(8.3, 8.4); c.arc(12, 8.4, 3.7, Math.PI, 0); c.lineTo(15.7, 11); c.stroke(); }, ''];

  // ---------- the colours of a picture ----------
  // Four of them for the light, from pale to deep, as TINTS has them. The colour there is most of, and another one if there is enough of
  // it; a grey picture gives a grey light. They are kept, so that the page opens with them at once
  const inkOf = (L, C, H) => {
    for (let c = C; ; c -= 0.008) {
      const a = Math.cos(H) * Math.max(0, c), b = Math.sin(H) * Math.max(0, c), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, t = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
      const o = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * t, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * t, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * t];
      if (c > 0 && o.some(v => v < -0.0005 || v > 1.0005)) continue;
      return '#' + o.map(v => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16).padStart(2, '0'); }).join('');
    }
  };
  const huesOf = d => {
    const N = 36, bin = Array.from({ length: N }, () => [0, 0, 0, 0]), lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    let n = 0, vivid = 0, ax = 0, bx = 0;
    for (let i = 0; i < d.length; i += 4) {
      const R = lin(d[i]), G = lin(d[i + 1]), B = lin(d[i + 2]), l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), t = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
      const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * t, b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * t, C = Math.hypot(a, b);
      n++; ax += a; bx += b;
      if (C < 0.035) continue;
      vivid++;
      const o = bin[Math.floor((Math.atan2(b, a) / Math.PI / 2 + 1) % 1 * N) % N];
      o[0] += C; o[1] += a; o[2] += b; o[3]++;
    }
    const grey = Math.atan2(bx, ax), all = i => [0, 1, 2, 3].map(k => bin[(i + N - 1) % N][k] * 0.6 + bin[i][k] + bin[(i + 1) % N][k] * 0.6), top = ok => bin.reduce((b, _, i) => { const v = all(i); return ok(i) && v[0] > b[1][0] ? [i, v] : b; }, [0, [0, 0, 0, 0]]);
    if (vivid < n * 0.05) return [inkOf(0.8, 0.008, grey), inkOf(0.62, 0.012, grey), inkOf(0.46, 0.014, grey), inkOf(0.7, 0.01, grey)];
    const one = top(() => true), two = top(i => { const q = Math.abs(i - one[0]); return Math.min(q, N - q) > 3; }), h = v => Math.atan2(v[2], v[1]), c = v => Math.min(0.2, Math.max(0.06, v[0] / v[3] * 1.3));
    const A = one[1], B = two[1][0] > A[0] * 0.2 ? two[1] : A;
    return [inkOf(0.84, c(B) * 0.6, h(B)), inkOf(0.68, c(B), h(B)), inkOf(0.56, c(A) * 1.1, h(A)), inkOf(0.66, c(A), h(A))];
  };
  const sumOf = v => { let h = 5381; for (let i = 0; i < v.length; i += 7) h = (h * 33 ^ v.charCodeAt(i)) >>> 0; return v.length + '.' + h.toString(36); };
  let had = null, asked = '';
  const hues = v => {
    const id = sumOf(v);
    if (!had) had = store.get('hues', null) || [];
    if (had[0] === id) return had[1];
    if (asked !== id) {
      asked = id;
      const x = new Image();
      x.onload = () => {
        try { const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 40; g.drawImage(x, 0, 0, 40, 40); had = [id, huesOf(g.getImageData(0, 0, 40, 40).data)]; store.set('hues', had); } catch { return; }
        if (Cab.s === 'me' && Ava.of().pic === v) Cab.paint();
      };
      x.src = v;
    }
    return had[1] || null;
  };

  // ---------- the sheet with the name and the picture ----------
  // the pictures of the school: shapes of our own, each with its colours. A chosen one is kept in the account like a photo
  const SHOW = [['knot', 'Узел'], ['petals', 'Лепестки'], ['discs', 'Диски'], ['ripple', 'Круги на\u00a0воде'], ['pearl', 'Жемчуг'], ['fan', 'Веер'], ['rays', 'Лучи'], ['dune', 'Дюна'], ['spiral', 'Спираль'], ['orbit', 'Орбиты']], got = [];
  const take = i => got[i] || (got[i] = fetch(`img/ava/${SHOW[i][0]}.webp?v=${VERSION}`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => new Promise((ok, no) => { const f = new FileReader(); f.onerror = no; f.onload = () => ok(got[i].v = f.result.replace(/^data:[^;,]*/, 'data:image/webp')); f.readAsDataURL(b); })).catch(e => { got[i] = null; throw e; }));
  const ours = v => got.findIndex(x => x && x.v === v);
  const snaps = () => { const a = Ava.of(), own = pic && pic !== a.pic; return `<button class="en-v" type="button" data-act="me-pic">${IC.camera}<span>${pic ? 'Другое фото' : 'Выбрать фото'}</span></button>${own ? `<button class="en-v me-my" type="button" data-act="me-own"><img src="${pic}" alt="" draggable="false"><span>Твоё фото</span></button>` : ''}`; };
  const heads = () => {
    const a = Ava.of(), on = x => ` aria-pressed="${x}"`;
    if (!a.pic) tint = a.c;
    return `<div class="en-s me-es" role="group" aria-label="Аватар" style="--i:${side}"><b aria-hidden="true"></b>${['Картинки', 'Знаки'].map((x, i) => `<button type="button" data-act="me-side" data-v="${i}" aria-pressed="${i === side}">${x}</button>`).join('')}</div>
      <div class="me-eb" data-on="${side}"><div class="av-g" role="group" aria-label="Картинка"${side ? ' inert' : ''}>${SHOW.map((x, i) => `<button type="button" data-act="me-show" data-v="${i}" aria-pressed="false" aria-label="${x[1]}"></button>`).join('')}</div>
      <div class="me-eg"${side ? '' : ' inert'}><div class="av-s" role="group" aria-label="Знак" style="${Ava.tint(tint)}">${HEADS.map((h, i) => `<button type="button" data-act="me-sign" data-v="${i}"${on(!a.pic && i === a.s)} aria-label="${h[0]}">${Ava.sign(i)}</button>`).join('')}</div>
      <div class="av-c" role="group" aria-label="Цвет">${TINTS.map((t, i) => `<button type="button" data-act="me-tint" data-v="${i}"${on(!a.pic && i === a.c)} aria-label="${t[0]}"><i class="av" style="${Ava.tint(i)}"></i></button>`).join('')}</div></div></div>`;
  };
  // the picture over its own light
  const bust = () => { const h = Ava.html(); return `<div class="me-el" aria-hidden="true">${h}</div>${h}`; };

  // how wide a name is, in its own height: a long one is written smaller
  const wideOf = x => { const c = wideOf.c || (wideOf.c = document.createElement('canvas').getContext('2d')); c.font = '400 100px Studella,sans-serif'; return Math.max(1, c.measureText(x).width / 100 - x.length * 0.06); };
  // today's minutes close the ring round the picture
  const DAY = () => { const g = Math.round(Diary.goal() / 60), n = Math.floor(Diary.sec(Date.now()) / 60); return { n, g, k: Math.min(1, Diary.sec(Date.now()) / Diary.goal()) }; };
  const ringHTML = () => `<svg class="me-r" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.6"/><circle class="on" cx="50" cy="50" r="48.6" pathLength="1"/></svg>`;
  const ringPut = el => { const c = el && el.querySelector('.me-r .on'), k = DAY().k; if (c) { c.style.strokeDashoffset = String(1 - k); c.style.opacity = k ? '1' : '0'; } };
  const sums = () => { const n = Diary.all, k = S.dict.length, r = Diary.row().n; return n || k ? `<ul class="me-n">${[[n, nWord(n, 'урок', 'урока', 'уроков')], [k, nWord(k, 'слово', 'слова', 'слов')], [r, `${nWord(r, 'день', 'дня', 'дней')} подряд`]].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>` : ''; };

  return {
    subs: () => [['you', 'О\u00a0тебе'], ['less', 'Уроки'], ['look', 'Вид'], ['acc', 'Аккаунт']],
    get at() { return at; },
    get tint() { return tint; }, get pic() { return pic; },
    start(sub) { at = WAY[sub] || 'you'; all = false; },
    light() {
      if (at === 'less') { const t = teacher(); return { h: `|${t.ru}`, a: `${t.f ? 'Рада' : 'Рад'} тебя видеть`, show: 'ball' }; }
      if (at === 'look') { const still = wayOf('calm') || Eco.on; return { h: Lit.flat ? 'Цвет|ровный и\u00a0спокойный' : still ? 'Свет|стоит на\u00a0месте' : 'Свет|живёт и\u00a0дышит', a: Eco.on ? 'Так легче твоему устройству' : still ? 'Страницы открываются сразу' : 'Страницы плавно сменяют друг друга', show: 'glass', fit: 0.9, b: [{ x: still ? 'Включить движение' : 'Выключить движение', act: 'me-calm' }] }; }
      if (at === 'acc') return { h: 'Твой|аккаунт', a: Acc.me && Acc.me.mail || '', show: 'glass', glass: LOCK };
      const a = Ava.of(), face = { hero: 'me', html: `<button class="me-0" type="button" data-act="me-edit" aria-label="Изменить имя и аватар">${ringHTML()}<i class="me-i"></i><u class="me-pen">${IC.pen}</u></button>` };
      const own = { ...face, show: 'glass', fit: 1.06, glass: !a.pic && Ava.glass(a), set: el => { el.querySelector('.me-i').innerHTML = Ava.sign(a.s); ringPut(el); } };
      const flat = { ...face, show: 'none', hero: 'pic', set: el => { const w = el.querySelector('.me-i'), x = Ava.html(); if (w._x !== x) { const was = w._x; w._x = x; w.innerHTML = x; if (was) move(w, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: SPRING }); } ringPut(el); } };
      const of = a.pic ? hues(a.pic) : a.c > 0 && TINTS[a.c].slice(1);
      return { h: S.name || 'Как тебя|зовут?', a: '', ...(a.pic || Ava.plain(a) ? flat : own), mood: of && calmer(of) };
    },
    html() {
      const l = PART[at].filter(k => k !== 'size' || Sizer.can), one = k => { const T = TILE[k]; if (at === 'you') return `<section class="mt-t tg" data-c="${k}" style="--i:${l.indexOf(k)};grid-area:${k}">${thingHTML(k)}</section>`; return `<section class="mt-t" data-c="${k}" style="--i:${l.indexOf(k)};grid-area:${k}">${T.h ? `<header class="mt-h"><h2>${T.h}</h2>${T.top ? T.top() : ''}</header>` : ''}${body(k)}${T.seg ? T.seg() : ''}</section>`; };
      // the tiles of the account are of any height: on a computer they stand in two columns of their own
      return `<div class="mt" id="mt" data-t="${at}">${at === 'acc' ? [0, 1].map(n => `<div class="mt-2">${l.filter((k, i) => i % 2 === n).map(one).join('')}</div>`).join('') : l.map(one).join('')}</div>`;
    },
    // the light has its place among the tiles; in the part about lessons the voice is chosen under its words
    laid() {
      const p = holdWords($('#cb-p'));
      $('#mt').prepend(p);
      if (at === 'you') { p.style.setProperty('--nw', wideOf(S.name || 'Как тебя').toFixed(2)); return void $('.cb-q', p).insertAdjacentHTML('beforeend', sums()); }
      if (at !== 'less') return;
      const l = TUNES.voice[1], v = wayOf('voice');
      p.insertAdjacentHTML('beforeend', `<div class="mt-p"><div class="en-s" role="group" aria-label="Голос" style="--i:${l.findIndex(x => x[0] === v)}"><b aria-hidden="true"></b>${l.map(([k, x]) => `<button type="button" data-act="me-voice" data-v="${k}" aria-pressed="${k === v}">${x}</button>`).join('')}</div></div>`);
    },
    // the protection is a file of its own: it is asked for ahead
    open() {
      const box = $('#mt');
      eye = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('in', e.isIntersecting); }, { threshold: 0.2 });
      for (const t of box.querySelectorAll('.mt-t')) eye.observe(t);
      const r = $('#me-mix');
      if (r) { const R = new Ruler(r, mixAbout, v => { S.mix = v - 2; save(); prepSoon(); }), go = R.go, n = tile('mix').querySelector('.mt-v b'); let was = shareAt(mixAt()); R.go = v => { go.call(R, v); const x = shareAt(Math.round(v)); if (x === was) return; was = x; n.textContent = `${x}${NB}%`; $('#me-mx').innerHTML = mixLine(x); }; }
      if (at === 'acc' && !PREVIEW) loadSafe().then(() => this.safe(), () => {});
    },
    safe() { if (at !== 'acc' || Cab.s !== 'me') return; Safe.draw(); Safe.news(); if (!Acc.busy) Acc.sync(); },
    close() { undoAll(); if (eye) eye.disconnect(); eye = null; Voices.stop(); const w = $('#cb-p :is(.mt-p,.me-n)'); if (w) w.remove(); },
    names() { if (Cab.s !== 'me') return; if (at === 'you') $('#cb-p').style.setProperty('--nw', wideOf(S.name || 'Как тебя').toFixed(2)); const w = $('#me-ew'), h = w && bust(); if (w && w._x !== h) { w._x = h; w.innerHTML = h; if (!S.name || Ava.of().pic || w._v !== S.ava) move(w.lastElementChild, [{ transform: 'scale(.9)' }, { transform: 'none' }], { duration: 520, easing: SPRING }); w._v = S.ava; } this.face(); Cab.paint(); },
    day() { ringPut($('#cb-o')); put('day'); },
    // the picture has changed: everywhere it is seen
    face() { const b = $('#cb-me'), h = Ava.html(); if (b && b._x !== h) { b._x = h; b.innerHTML = h; } if (Cab.wide) Dock.face(); },
    redo, segSet, put,
    // the level on its sheet: the letters over the stair
    named(t) { const x = document.createElement('div'); x.innerHTML = TILE.lv.html(); t.querySelector('.mt-v').replaceWith(x.querySelector('.mt-v')); move(t.querySelector('.mt-v'), [{ opacity: 0 }, { opacity: 1 }], { duration: 260 }); },
    more() { all = true; redo('mem'); },
    // the sheet of one thing. What is chosen on it stands on the page at once
    ask(k) {
      const c = CHOICE[k], x = c || SHEET[k], on = c && c.on(), T = TILE[k];
      all = true;
      openVeil(`<div class="sheet me-q" data-q="${k}" role="dialog" aria-modal="true" aria-labelledby="me-qh"><header class="chg-t"><h3 id="me-qh">${x.h}</h3><button class="ib" type="button" data-act="sheet-close" aria-label="Закрыть">${IC.x}</button></header><p class="me-qn">${x.note}</p>
        ${c ? `<div class="me-ql" role="group" aria-label="${x.h}">${c.list().map(([v, w]) => `<button type="button" data-act="${c.act}" data-v="${v}" aria-pressed="${on.includes(v)}">${Thing.html(v, k === 'like')}<span>${w}</span><i aria-hidden="true">${IC.check}</i></button>`).join('')}</div>` : `<div class="mt-t" data-c="${k}">${body(k)}</div>`}
        <div class="me-qf">${T && T.top ? `<span class="me-qt">${T.top()}</span>` : ''}<button class="btn wide" type="button" data-act="sheet-close">Готово</button></div></div>`);
      const d = $('#me-day');
      if (d) { const l = days(), R = new Ruler(d, v => `${l[v]} минут`, v => { S.set = { ...S.set, day: l[v] }; save(); this.day(); }), go = R.go, n = tile('day').querySelector('.mt-v b'); R.go = v => { go.call(R, v); n.textContent = l[Math.round(v)]; tile('day').querySelectorAll('.mt-dl span').forEach((x, i) => x.classList.toggle('on', i === Math.round(v))); }; }
    },
    // the name and the picture: the light behind the sheet changes along with them
    edit() {
      openVeil(`<div class="sheet me-e" role="dialog" aria-modal="true" aria-labelledby="me-eh"><header class="chg-t"><h3 id="me-eh">Имя и\u00a0аватар</h3><button class="ib" type="button" data-act="sheet-close" aria-label="Закрыть">${IC.x}</button></header>
        <div class="me-ew" id="me-ew">${bust()}</div>
        <div class="me-ep" id="me-ep">${snaps()}</div>
        <div class="me-ef"><label><span>Имя</span><input data-input="name" value="${esc(S.name)}" placeholder="Как к тебе обращаться" autocomplete="given-name" maxlength="40" enterkeyhint="done"></label></div>
        ${heads()}<button class="btn wide" type="button" data-act="sheet-close">Готово</button></div>`);
      const e = $('.me-e'), g = e.querySelector('.av-g');
      $('#me-ew')._x = bust(); $('#me-ew')._v = S.ava;
      SHOW.forEach((_, i) => take(i).then(v => { const b = g.children[i]; if (!e.isConnected || b.firstChild) return; b.innerHTML = `<img src="${v}" alt="" draggable="false">`; if (v === S.ava) pickSet(g, String(i)); if (v === pic) { pic = ''; $('#me-ep').innerHTML = snaps(); } }, () => {}));
      // a photo may be dropped on the sheet
      const over = on => e.toggleAttribute('data-drop', on);
      e.addEventListener('dragover', x => { x.preventDefault(); over(true); });
      e.addEventListener('dragleave', x => { if (!e.contains(x.relatedTarget)) over(false); });
      e.addEventListener('drop', x => { x.preventDefault(); over(false); const f = x.dataTransfer && [...x.dataTransfer.files].find(f => /^image\//.test(f.type)); if (f) this.crop(f); });
    },
    crop(f) { loadScript('ava.js').then(() => Crop.open(f), noNet); },
    show(i) { take(i).then(v => this.wear(v), noNet); },
    side(i) { side = i; const e = $('.me-e'), s = e.querySelector('.me-es'), b = e.querySelector('.me-eb'); s.style.setProperty('--i', i); [...s.querySelectorAll('button')].forEach((x, n) => x.setAttribute('aria-pressed', String(n === i))); b.dataset.on = i; [...b.children].forEach((x, n) => { x.inert = n !== i; }); },
    wear(v) {
      const a = Ava.of(v), was = Ava.of(), e = $('.me-e');
      if (v === S.ava) return;
      // a photo of one's own waits in the sheet while something else is worn
      if (was.pic && ours(was.pic) < 0) pic = was.pic;
      if (a.pic && ours(a.pic) < 0) pic = a.pic;
      if (!a.pic) tint = a.c;
      S.ava = v; save();
      if (e) {
        const c = e.querySelector('.av-c'), s = e.querySelector('.av-s');
        pickSet(c, a.pic ? '-' : String(a.c)); pickSet(s, a.pic ? '-' : String(a.s)); pickSet(e.querySelector('.av-g'), a.pic ? String(ours(a.pic)) : '-');
        s.style.cssText = Ava.tint(tint);
        $('#me-ep').innerHTML = snaps();
      }
      this.names();
    }
  };
})();
// what is chosen in a tile: kept, shown in the drawing of the tile, heard by the teacher in the next lesson
Object.assign(ACT, {
  forget(b, v) { undoRow(b.closest('li'), 'Больше не помнит', () => { const g = factsOf(S.mem.facts).find(f => f.x === v), out = g ? g.all : [v]; S.mem.facts = S.mem.facts.filter(f => !out.includes(f.x)); save(); if (Cab.s === 'me') { Me.redo('mem'); Me.put('mem'); } }); },
  // the test once more: it begins like the first lesson, everything else stays
  retrial() { S.wish = { trial: true }; save(); Gate.open(); },
  'me-all'() { Me.more(); },
  'me-edit'() { Me.edit(); },
  'me-mail'() { location.hash = '#contact'; },
  'me-lv'(b, v) { if (S.level === v) return; S.level = v; S.wish = null; save(); prepSoon(); const n = +b.style.getPropertyValue('--k'), t = b.closest('.mt-t'); [...b.parentElement.children].forEach((x, i) => { x.toggleAttribute('data-on', i <= n); x.setAttribute('aria-pressed', String(i === n)); }); Me.named(t); Me.put('lv'); },
  'me-ask'(b, v) { Me.ask(v); },
  'me-goal'(b, v) { S.goal = S.goal === v ? '' : v; save(); pickSet(b.parentElement, S.goal); prepSoon(); Me.put('goal'); },
  'me-aim'(b, v) { S.aim = aimPut(S.aim, v); save(); pickSet(b.parentElement, S.aim.split(',')); prepSoon(); Me.put('aim'); },
  'me-like'(b, v) { const on = b.getAttribute('aria-pressed') !== 'true', l = likesOf(S.likes).filter(k => k !== v); if (on && l.length > 11) return void move(b, [{ transform: 'none' }, { transform: 'translate3d(5px,0,0)' }, { transform: 'translate3d(-4px,0,0)' }, { transform: 'none' }], { duration: 280 }); S.likes = on ? [...l, v] : l; save(); pickSet(b.parentElement, S.likes); prepSoon(); Me.put('like'); },
  'me-tint'(b, v) { const a = Ava.of(); Me.wear(Ava.id(+v, a.pic ? 0 : a.s)); },
  'me-sign'(b, v) { Me.wear(Ava.id(Me.tint, +v)); },
  'me-show'(b, v) { Me.show(+v); },
  'me-side'(b, v) { Me.side(+v); },
  'me-own'() { Me.wear(Me.pic); },
  'me-pic'() { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = () => { const x = f.files && f.files[0]; if (x) Me.crop(x); }; f.click(); },
  'me-set'(b, v) {
    const k = b.closest('.mt-t').dataset.c, x = TUNES[k][1].find(x => String(x[0]) === v);
    if (!x || x[0] === tuneOf(k)[0]) return;
    S.set = { ...S.set, [k]: x[0] }; save();
    if (k === 'size') { pickSet(b.parentElement, v); return void Sizer.put(); }
    Me.segSet(b.parentElement, v);
    Me.redo(k);
  },
  'me-ans'(b, v) { S.answer = v; save(); Me.segSet(b.parentElement, v); Me.redo('ans'); },
  'me-calm'() { const still = wayOf('calm') || Eco.on; if (Eco.on) Eco.off(); S.set = { ...S.set, calm: still ? 0 : 1 }; save(); Calm.put(); Cab.paint(); },
  // the ball says a few words in the new voice, when they are recorded
  'me-voice'(b, v) {
    const g = Cab.glow, see = x => { if (g && g.ok) g.voice(x); };
    if (wayOf('voice') !== v) { S.set = { ...S.set, voice: v }; save(); pickSet(b.parentElement, v); b.parentElement.style.setProperty('--i', TUNES.voice[1].findIndex(x => x[0] === v)); if (g) g.hit(); Cab.paint(); }
    if (Voices.id === v) return Voices.stop();
    Voices.stop(); Voices.play(v, see, () => see(0));
  },
  'me-flat'(b, v) { if (+v === wayOf('flat')) return; Lit.even(+v, b, () => { Me.segSet(b.parentElement, v); Cab.paint(); }); },
  'me-lit'(b, v) { Lit.to(v, b, () => { pickSet(b.parentElement, v); $('#me-lit').textContent = tuneOf('lit')[1]; }); },
  'me-look'(b, v) { Theme.to(v, b, () => { pickSet(b.parentElement, v); Cab.paint(); }); }
});
