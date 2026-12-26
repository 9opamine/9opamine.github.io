'use strict';
// What stands behind a stop of the road (way.js): one thing to do on the screen, a line on top that says how far it has come, and one window at the
// bottom for what is said about an answer and for the button. Nothing here asks a model, and nothing sounds or is translated until it is asked for.
//
// The material is in way/1.js … way/5.js, one text for a section; «@» begins the next stop. A line begins with what kind it is:
//   ~ text = in Russian          a story: what is told            {word|слово} can be touched
//   Name: text = in Russian      a story: what somebody says;     ^Name: it is heard first, and read when it is asked for
//   Name? right | wrong | wrong # why = in Russian                a story: which answer fits; the right one is then said
//   ? question | right | wrong | wrong                            a story or a recording: what was understood
//   a Name: text = in Russian    a recording; the questions after it belong to it
//   r title | example | the rule | English=Russian; …             a rule
//   w word=слово; …              the words of the stop, then: pairs [which six], l word (of its letters), hw right|wrong|wrong (by ear)
//   g before [right|wrong|wrong] after=in Russian # why           b sentence=in Russian (of its words)       h right|wrong|wrong (by ear)
//   f before [mistake>right|wrong|wrong] after=…                  t before [word] after=… (typed)            d sentence=in Russian (written by ear)
//   x title | what to write | least words | what it has to have: regular expression; … | how it can look
const Play = (() => {
  const RAW = {}, NB = '\u00a0', box = () => $('.py');
  const put = (n, x) => { RAW[n] = x.split(/^@\s*$/m).slice(1); };
  const cut2 = (x, by) => { const i = x.lastIndexOf(by); return i < 0 ? [x.trim(), ''] : [x.slice(0, i).trim(), x.slice(i + by.length).trim()]; };
  // ---------- the text becomes tasks ----------
  function read(raw) {
    const Q = [], words = [];
    let tale = null, rec = null;
    const add = q => { tale = null; if (q.k !== 'ask') rec = null; Q.push(q); };
    const line = l => { if (!tale) { tale = { k: 'tale', L: [] }; rec = null; Q.push(tale); } tale.L.push(l); };
    const gloss = x => x.replace(/\{([^|}]+)\|([^}]+)\}/g, (_, en, ru) => { if (!words.some(w => w.en === en)) words.push({ en, ru }); return en; });
    for (const row of raw.split('\n').map(x => x.trim()).filter(Boolean)) {
      let m;
      if (m = /^~ (.*)$/.exec(row)) { const [x, ru] = cut2(m[1], ' = '); gloss(x); line({ x, ru }); }
      else if (m = /^(\^?)([A-Z][\w ]*): (.*)$/.exec(row)) { const [x, ru] = cut2(m[3], ' = '); gloss(x); line({ who: m[2], x, ru, hid: !!m[1] }); }
      else if (m = /^([A-Z][\w ]*)\? (.*)$/.exec(row)) { const [a, ru] = cut2(m[2], ' = '), [b, why] = cut2(a, ' # '); line({ who: m[1], o: b.split(' | '), why, ru, say: true }); }
      else if (m = /^\? (.*)$/.exec(row)) { const [b, why] = cut2(m[1], ' # '), [q, ...o] = b.split(' | '); if (rec) add({ k: 'ask', rec, q, o, why }); else line({ q, o, why }); }
      else if (m = /^a (\w+): (.*)$/.exec(row)) { const [x, ru] = cut2(m[2], ' = '); tale = null; rec = { who: m[1], x, ru }; }
      else if (m = /^r (.*)$/.exec(row)) { const [t, s, x, e] = m[1].split(' | '); add({ k: 'rule', t, s, x, e: e.split(';').map(y => y.trim().split('=')) }); }
      else if (m = /^w (.*)$/.exec(row)) { for (const y of m[1].split(';')) { const [en, ru] = y.trim().split('='); words.push({ en, ru }); } }
      else if (m = /^pairs ?(\d?)$/.exec(row)) { const n = Number(m[1] || 0); add({ k: 'pairs', w: words.slice(n * 6, n * 6 + 6) }); }
      else if (m = /^l (.*)$/.exec(row)) add({ k: 'letters', en: m[1], ru: (words.find(w => w.en === m[1]) || {}).ru });
      else if (m = /^hw? (.*)$/.exec(row)) add({ k: 'hear', o: m[1].split('|'), w: row[1] === 'w' });
      else if (m = /^([gfbtdx]) (.*)$/.exec(row)) {
        const k = m[1];
        if (k === 'x') { const [t, x, n, by, best] = m[2].split(' | '); add({ k: 'text', t, x, n0: +n, best, by: by.split('; ').map(y => { const i = y.indexOf(': '); return { t: y.slice(0, i), re: new RegExp(y.slice(i + 2), 'im') }; }) }); continue; }
        const [a, why] = cut2(m[2], ' # '), i = a.lastIndexOf('='), en = a.slice(0, i), ru = a.slice(i + 1), h = /^(.*?)\[([^\]]+)\](.*)$/.exec(en);
        if (k === 'b') add({ k: 'build', en, ru, why });
        else if (k === 'd') add({ k: 'dict', en, ru, why });
        else if (k === 'g') { const o = h[2].split('|'); add({ k: 'gap', a: h[1], z: h[3], o, ru, why, en: h[1] + o[0] + h[3] }); }
        else if (k === 't') { const b = / \((\w+)\)$/.exec(h[3]), z = b ? h[3].slice(0, b.index) : h[3]; add({ k: 'type', a: h[1], z, w: h[2], base: b ? b[1] : '', ru, why, en: h[1] + h[2] + z }); }
        else { const [no, r] = h[2].split('>'), o = r.split('|'); add({ k: 'fix', a: h[1].trim(), no, z: h[3].trim(), o, ru, why, en: h[1] + o[0] + h[3] }); }
      }
      else console.warn('way: a line of no kind', row);
    }
    // how much of the line on top a task takes
    for (const q of Q) q.n = q.k === 'tale' ? q.L.length * 0.55 : q.k === 'text' ? 4 : 1;
    return { Q, words };
  }

  // ---------- what is open ----------
  // i: which stop; Q: its tasks; k: the one on the screen; first: how many were right at once, of all; no: what was not
  let P = null, T = null, was = {};
  const total = () => P.Q.reduce((a, q) => a + q.n, 0), gone = () => P.Q.slice(0, P.k).reduce((a, q) => a + q.n, 0) + (T && T.part || 0) * (T ? T.q.n : 0);
  const line = () => { const l = $('#py-l'); if (l) l.style.transform = `scaleX(${Math.min(1, gone() / total()).toFixed(4)})`; };
  const keep = () => store.set('stop', P && !P.fin ? { i: P.i, k: P.k, first: P.first, all: P.all, no: P.no } : null);
  const trBtn = ru => ru ? `<button class="ib spk trb" type="button" data-act="py-tr" data-x="${esc(ru)}" aria-expanded="false" aria-label="Перевод" title="Перевод">${IC.tr}</button>` : '';
  // the signs at the end of a sentence never stand alone on a line
  const tail = (h, more) => { const i = h.lastIndexOf(' ') + 1; return more ? `${h.slice(0, i)}<span class="nb">${h.slice(i)}${more}</span>` : h; };
  const enP = (x, ru, cls = '', spk = true) => `<p class="py-s ${cls}" lang="en">${tail(esc(x), (spk ? sayBtn(x) : '') + trBtn(ru))}</p>`;
  const optHTML = (o, act = 'py-o', en = true) => `<div class="py-o${o.every(x => x.length < 13) ? ' s' : ''}"${en ? ' lang="en"' : ''}>${o.map(x => `<button type="button" data-act="${act}" data-v="${esc(x)}"><span>${txt(x)}</span></button>`).join('')}</div>`;
  const rus = x => /[а-яё]/i.test(x), mix = q => q.mix || (q.mix = q.o.every(x => /^\d+$/.test(x)) ? q.o.slice().sort((a, b) => a - b) : mixUp(q.o));
  const wave = x => `<span class="py-w" aria-hidden="true">${waveOf(x, 40).map(h => `<i style="--h:${h.toFixed(2)}"></i>`).join('')}</span>`;
  // a recording: play it, play it slowly
  const ear = x => `<div class="py-e" data-x="${esc(x)}"><button class="py-p" type="button" data-act="py-play" aria-label="Слушать">${IC.play}</button>${wave(x)}<button class="py-sl" type="button" data-act="py-play" data-v="slow">Медленнее</button></div>`;

  // The window at the bottom: what is said, and one button. kind: ok, no or nothing
  function bar(kind, t, x, btn, off) {
    const b = $('#py-b');
    b.dataset.k = kind || '';
    b.classList.toggle('full', !!(t || x));
    swapText($('#py-t'), t || ''); swapText($('#py-x'), x || '');
    const g = $('.btn', b);
    g.hidden = !btn; g.disabled = !!off;
    if (btn) swapText($('span', g), btn);
    b.classList.toggle('none', !btn && !t && !x);
  }
  // what a sentence without a hint of its own says: a guess about its grammar could be wrong
  const AGAIN = 'Прочитай фразу целиком ещё раз. Перевод открывается по\u00a0значку рядом с\u00a0ней.';
  const YES = ['Верно', 'Да, верно', 'Всё верно', 'Точно'];
  // An answer. ok; why: what is said about it; hint: what helps after the first mistake; end(): puts the right one on the screen
  function judge(ok, o = {}) {
    const q = T.q;
    if (T.over) return;
    if (ok) {
      T.over = true;
      if (!T.miss && !q.again) P.first++;
      if (!q.again) { P.all++; Diary.quiz(!T.miss); }
      bar('ok', T.miss ? 'Теперь верно' : YES[P.k % YES.length], o.why || '', 'Дальше');
      T.part = 1; line();
      return true;
    }
    T.miss = (T.miss || 0) + 1;
    if (T.miss === 1 && !o.last) { bar('no', 'Пока нет', o.hint || q.why || 'Попробуй ещё раз.', T.btn || '', !!T.btn); return false; }
    T.over = true;
    if (!q.again) { P.all++; Diary.quiz(false); const { mix, ...copy } = q; P.Q.push({ ...copy, again: true }); if (q.en || q.o) P.no.push(q.en || q.o[0]); }
    if (o.end) o.end();
    bar('no', 'Верный ответ на экране', o.why || q.why || 'Это задание вернётся в конце.', 'Дальше');
    T.part = 1; line();
    return false;
  }

  // ---------- the kinds of tasks ----------
  // t: what is to be done; html; on(el): when it is there; act: what the button does before the answer
  const pickOne = (b, v) => {
    const right = T.q.o[0], ok = v === right, all = [...b.parentElement.children];
    if (T.over) return;
    b.classList.add(ok ? 'ok' : 'no');
    if (!ok) { shakeIt(b); b.disabled = true; }
    const close = () => { for (const x of all) { if (x.dataset.v === right) x.classList.add('ok'); x.disabled = true; } if (K[T.q.k].done) K[T.q.k].done($('.py-q:not(.go)')); };
    if (judge(ok, { why: ok ? '' : T.q.why, hint: T.q.k === 'hear' ? 'Послушай ещё раз, можно медленнее.' : T.q.k === 'ask' ? 'Послушай это место ещё раз.' : T.q.why || AGAIN, end: close })) close();
  };
  const field = (q, n, long) => `<input class="py-i${long ? ' long' : ''}" lang="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="done" maxlength="120" aria-label="Твой ответ"${long ? ' placeholder="Напиши, что слышишь"' : ` style="width:${Math.max(3, n + 1.6)}ch"`}>`;
  // the sign that says the whole sentence has its place from the beginning, and is seen when the sentence is known: nothing moves then
  const later = en => sayBtn(en).replace('class="', 'inert class="lt '), heard = el => { const b = $('.lt', el); if (b) { b.classList.remove('lt'); b.inert = false; move(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); } };
  const K = {
    gap: {
      t: 'Выбери подходящее слово', pick: pickOne,
      html: q => `<p class="py-s" lang="en">${tail(`${esc(q.a)}\u0001${esc(q.z)}`, later(q.en) + trBtn(q.ru)).replace('\u0001', `<u class="py-g" style="min-width:${(Math.max(...q.o.map(x => x.length)) * 0.52 + 0.5).toFixed(1)}em"><b></b></u>`)}</p>${optHTML(mix(q))}`,
      done(el) { const g = $('.py-g', el); g.classList.add('on'); $('b', g).textContent = T.q.o[0]; heard(el); }
    },
    ask: { t: 'Послушай и ответь', pick: pickOne, html: q => `${ear(q.rec.x)}<p class="py-s">${txt(q.q)}</p>${optHTML(mix(q), 'py-o', false)}`,
      done(el) { if (!P.Q.slice(P.k + 1).some(x => x.k === 'ask' && x.rec === T.q.rec)) { const e = $('.py-e', el); e.insertAdjacentHTML('afterend', `<button class="py-r" type="button" data-act="py-read">Показать текст</button>`); move(e.nextElementSibling, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); } } },
    hear: { t: q => q.w ? 'Какое слово звучит?' : 'Что ты слышишь?', pick: pickOne, html: q => `${ear(q.o[0])}${optHTML(mix(q))}` },
    rule: { t: '', html: q => `<div class="py-u"><h2>${txt(q.t)}</h2><p>${txt(q.x)}</p><ul>${q.e.map(([en, ru]) => `<li>${enP(en, ru)}</li>`).join('')}</ul></div>`, on() { T.over = true; bar('', '', '', 'Понятно'); } },
    build: {
      t: 'Собери фразу',
      html: q => `<div class="py-m hq-ab0">${PAPER.build.html({ ...q, w: q.w || (q.w = bitsMixed(q.en)) }).replace(/<p class="hq-r">.*?<\/p>/, '')}</div>`,
      on(el) {
        const L = T.L = { el: $('.py-m', el), q: { ...T.q, tip: T.q.why } };
        T.btn = 'Проверить';
        T.can = { can: () => !T.over, cur: L, changed: () => { const full = PAPER.build.full(L); bar('', '', '', 'Проверить', !full); } };
        PAPER.build.on(L, T.can); PAPER.build.size(L);
        bar('', '', '', 'Проверить', true);
      },
      act() {
        const L = T.L, r = PAPER.build.test(L);
        if (r.ok) { judge(true); PAPER.build.ok(L); } else if (judge(false, { hint: [PAPER.build.first(L), T.q.why].filter(Boolean).join(' '), end: () => PAPER.build.bad(L), why: T.q.why }) === false && !T.over) PAPER.build.no(L, T.can, r);
      }
    },
    type: {
      t: q => q.base ? 'Поставь слово в\u00a0нужную форму' : 'Впиши слово',
      html: q => `<p class="py-s" lang="en">${tail(`${esc(q.a)}\u0001${esc(q.z)}`, later(q.en) + trBtn(q.ru)).replace('\u0001', field(q, q.w.length))}</p>${q.base ? `<p class="py-n">Слово: <b lang="en">${esc(q.base)}</b></p>` : `<p class="py-n">${nWord(q.w.length, 'Буква', 'Буквы', 'Букв').replace(/^/, q.w.length + NB).toLowerCase()}</p>`}`,
      on(el) { typing(el); },
      act() { const f = $('.py-q:not(.go) .py-i'), v = f.value.trim(), ok = nearest(T.q.a + v + T.q.z, [T.q.en]).ok; f.classList.remove('no'); if (ok) { f.value = T.q.w; judge(true); shut(f, 'ok'); heard(f.closest('.py-q')); } else { f.classList.add('no'); shakeIt(f); judge(false, { hint: T.q.why || AGAIN, end: () => { f.value = T.q.w; f.classList.remove('no'); shut(f, 'was'); heard(f.closest('.py-q')); } }); } }
    },
    dict: {
      t: 'Запиши на слух', html: q => `${ear(q.en)}${field(q, 0, true)}<div class="py-d"></div>`, on(el) { typing(el); },
      act() {
        const f = $('.py-q:not(.go) .py-i'), r = nearest(f.value.trim(), [T.q.en]), d = $('.py-q:not(.go) .py-d'), show = () => { shut(f, r.ok ? 'ok' : 'was'); d.innerHTML = `<p class="py-s m" lang="en">${tail(r.ok ? esc(T.q.en) : hqBest(T.q.en, r), sayBtn(T.q.en) + trBtn(T.q.ru))}</p>`; move(d, [{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420 }); };
        if (r.ok) { judge(true); show(); } else { shakeIt(f); const n = r.lost ? r.lost.length : 0; judge(false, { hint: n ? `Не\u00a0совпадает ${n}${NB}${nWord(n, 'слово', 'слова', 'слов')}. Послушай ещё раз, можно медленнее.` : 'Послушай ещё раз, можно медленнее.', end: show }); }
      }
    },
    fix: {
      t: 'Найди ошибку', html: q => { const w = x => x.split(' ').filter(Boolean).map(y => `<button type="button" data-act="py-w">${esc(y)}</button>`).join(' '); return `<p class="py-s py-f" lang="en">${w(q.a)} <button type="button" data-act="py-w" data-v="1">${esc(q.no)}</button> ${w(q.z)} <span class="nb">${later(q.en)}${trBtn(q.ru)}</span></p><div class="py-c"></div>`; },
      on() { bar('', '', 'Нажми на\u00a0слово, которое здесь не\u00a0подходит.'); },
      pick(b, v) { pickOne(b, v); },
      done(el) { const x = $('.py-f [data-v]', el); x.textContent = T.q.o[0]; x.className = 'ok'; for (const y of el.querySelectorAll('.py-f button')) y.disabled = true; heard(el); }
    },
    pairs: {
      t: 'Найди пары', html: q => `<div class="py-2"><ul lang="en">${mixUp(q.w).map(w => `<li><button type="button" data-act="py-pair" data-v="${esc(w.en)}">${esc(w.en)}</button></li>`).join('')}</ul><ul>${mixUp(q.w).map(w => `<li><button type="button" data-act="py-pair" data-v="${esc(w.en)}" data-ru>${txt(w.ru)}</button></li>`).join('')}</ul></div>`
    },
    letters: {
      t: 'Собери слово', html: q => `<p class="py-s">${txt(q.ru)}</p><div class="py-a" lang="en">${[...q.en].map(() => '<i></i>').join('')}${later(q.en)}</div><div class="py-k" lang="en" style="--n:${q.en.length < 7 ? q.en.length : Math.ceil(q.en.length / 2)}">${jumble(q.en).map(c => `<button type="button" data-act="py-c">${c}</button>`).join('')}</div>`,
      on() { T.w = []; }
    },
    text: {
      t: '', html: q => `<div class="py-x"><h2>${txt(q.t)}</h2><p>${txt(q.x)}</p><textarea id="py-ta" lang="en" rows="6" maxlength="1200" placeholder="Пиши по-английски" autocorrect="off" spellcheck="false"></textarea><ul>${q.by.map(y => `<li><i>${IC.check}</i><span>${txt(y.t)}</span></li>`).join('')}</ul></div>`,
      on(el) {
        const a = $('textarea', el), s = store.get('playtext', {});
        if (s.i === P.i) a.value = s.x;
        const see = () => { const n = nWords(a.value), left = T.q.n0 - n, all = [...el.querySelectorAll('.py-x li')], ok = T.q.by.map(y => y.re.test(a.value)); all.forEach((li, i) => li.classList.toggle('on', ok[i])); T.ok = ok; if (!T.over) bar('', `${n}${NB}${nWord(n, 'слово', 'слова', 'слов')}`, left > 0 ? `Нужно хотя бы ${T.q.n0}` : ok.every(Boolean) ? 'Всё из\u00a0списка есть' : 'Посмотри, чего ещё нет в\u00a0списке', 'Готово', left > 0); };
        a.addEventListener('input', () => { store.set('playtext', { i: P.i, x: a.value }); see(); }); see();
      },
      act() {
        const el = $('.py-q:not(.go)'), a = $('textarea', el), no = T.ok.filter(x => !x).length;
        T.over = true; P.all++; if (!no) P.first++;
        a.readOnly = true;
        $('.py-x', el).insertAdjacentHTML('beforeend', `<section><h3>Так это может звучать</h3>${enP(T.q.best, '', 'm')}</section>`);
        const s = $('section', el); move(s, [{ opacity: 0, transform: 'translate3d(0,16px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520 });
        s.scrollIntoView({ block: 'nearest', behavior: calmMotion() ? 'auto' : 'smooth' });
        store.set('playtext', null);
        bar('', 'Сравни с\u00a0примером', no ? `Из\u00a0списка не\u00a0хватает: ${no}. Грамматику здесь никто не\u00a0проверяет.` : 'Всё из\u00a0списка есть. Грамматику здесь никто не\u00a0проверяет.', 'Дальше'); T.part = 1; line();
      }
    },
    tale: {
      t: '', html: () => `<div class="py-h" id="py-h" tabindex="-1"><div class="py-op"><img src="${Thing.src(Way.of(P.i).pic)}" data-k="${Way.of(P.i).pic}" alt="" draggable="false"><h1>«${Way.of(P.i).t}»</h1></div></div>`, on() { T.at = 0; T.over = false; T.ok = [0, 0]; tell(); },
      act() { if (T.wait) return; tell(); }
    }
  };
  const jumble = w => { for (let i = 0; i < 9; i++) { const a = mixUp([...w]); if (a.join('') !== w) return a; } return [...w].reverse(); };
  const bitsMixed = en => { const low = x => /^(?:I|I['’]\w+)$/.test(x) || /^(?:Mia|Leo|Tom|Anna|Sara|Rome|Berlin|France|Spain|Italian|English|Spanish|Friday|Thursday|Monday)$/.test(x) ? x : x[0].toLowerCase() + x.slice(1), W = bitsOf(en).map((x, i) => i ? x : low(x)); return jumbleWords(W); };
  const jumbleWords = W => { for (let i = 0; i < 9; i++) { const a = mixUp(W); if (a.join() !== W.join()) return a; } return W.slice().reverse(); };
  function typing(el) {
    const f = $('.py-i', el);
    T.btn = 'Проверить'; bar('', '', '', 'Проверить', true);
    f.addEventListener('input', () => { f.classList.remove('no'); if (!T.over) bar('', '', '', 'Проверить', !f.value.trim()); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter' && f.value.trim()) { e.preventDefault(); e.stopPropagation(); act(); } });
    if (mouse()) setTimeout(() => f.isConnected && f.focus({ preventScroll: true }), 380);
  }
  const shut = (f, c) => { f.readOnly = true; f.classList.add(c); f.blur(); };

  // ---------- a story: line after line, as people talk ----------
  const words1 = x => esc(x).replace(/\{([^|}]+)\|([^}]+)\}/g, '<button class="py-v" type="button" data-act="py-v" data-v="$2">$1</button>'), plain = x => x.replace(/\{([^|}]+)\|[^}]+\}/g, '$1');
  const saidHTML = l => `${l.who ? `<b>${esc(l.who)}</b>` : ''}<p lang="en">${tail2(words1(l.x), sayBtn(plain(l.x)) + trBtn(l.ru))}</p>`;
  // the last word goes with the signs, also when it is a word that can be touched
  const tail2 = (h, more) => { const m = /(?:<button[^>]*>[^<]*<\/button>[^\s<]*|[^\s<>]+)$/.exec(h); return m ? `${h.slice(0, m.index)}<span class="nb">${m[0]}${more}</span>` : h + more; };
  function tell() {
    const h = $('#py-h'), l = T.q.L[T.at], d = document.createElement('div');
    if (!l) { T.over = true; return next(); }
    T.at++; T.l = l; T.wait = false; T.lm = 0;
    d.className = 'py-ln' + (l.who ? '' : ' n') + (l.q ? ' q' : '') + (l.say ? ' s' : '');
    if (l.o) {
      d.innerHTML = l.say ? `<b>${esc(l.who)}</b><small>Что здесь подойдёт?</small>${optHTML(mix(l), 'py-to')}` : `<p>${txt(l.q)}</p>${optHTML(mix(l), 'py-to', false)}`;
      T.wait = true; bar();
    } else if (l.hid && !Say.no) {
      d.innerHTML = `<b>${esc(l.who)}</b>${ear(l.x)}<button class="py-r" type="button" data-act="py-un">Показать текст</button>`; bar('', '', '', 'Дальше');
    } else { d.innerHTML = saidHTML(l); bar('', '', '', 'Дальше'); }
    for (const x of h.querySelectorAll('.py-ln')) x.classList.add('old');
    h.append(d);
    down(d);
    T.part = T.at / T.q.L.length * 0.98; line();
  }
  // the new line comes from below, what stands there goes up with it: only moved, nothing is laid anew
  function down(d) {
    const h = $('#py-h'), a = h.scrollTop;
    h.scrollTop = h.scrollHeight;
    const by = Math.min(h.clientHeight, h.scrollTop - a) || 0;
    for (const x of h.children) if (x !== d && by && x.offsetTop + x.offsetHeight > h.scrollTop - by) move(x, [{ transform: `translate3d(0,${by}px,0)` }, { transform: 'none' }], { duration: 520 });
    move(d, [{ opacity: 0, transform: `translate3d(0,${by + 22}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 560 });
  }
  function taleO(b, v) {
    const l = T.l, ok = v === l.o[0], d = b.closest('.py-ln');
    if (!T.wait) return;
    if (!ok) {
      b.classList.add('no'); b.disabled = true; shakeIt(b); T.lm++;
      if (T.lm === 1) return bar('no', 'Пока нет', l.why || (l.say ? 'Прочитай, что было сказано перед этим.' : 'Ответ есть в\u00a0том, что уже было сказано.'));
    }
    T.wait = false;
    P.all++; if (!T.lm) P.first++; Diary.quiz(!T.lm);
    if (l.say) { const x = l.o[0], y = d.offsetHeight; d.innerHTML = saidHTML({ who: l.who, x, ru: l.ru }); d.classList.remove('s'); move(d, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 380 }); if (d.offsetHeight > y) down(d); }
    else for (const x of d.querySelectorAll('.py-o button')) { if (x.dataset.v === l.o[0]) x.classList.add('ok'); x.disabled = true; }
    bar(ok ? 'ok' : 'no', ok ? T.lm ? 'Теперь верно' : YES[T.at % YES.length] : 'Верный ответ на экране', ok ? '' : l.why, 'Дальше');
  }

  // ---------- from one to the next ----------
  function show(back) {
    const q = P.Q[P.k], c = $('#py-c'), old = $('.py-q:not(.go)', c), d = document.createElement('section'), k = K[q.k], t = typeof k.t === 'function' ? k.t(q) : k.t;
    hush();
    T = { q, part: 0 };
    d.className = 'py-q k-' + q.k;
    d.innerHTML = `${t ? `<h1>${q.again ? 'Ещё раз. ' : ''}${txt(t)}</h1>` : ''}<div class="py-in">${k.html(q)}</div>`;
    if (old) { old.classList.add('go'); old.inert = true; const m = move(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(-28px,0,0)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }); if (m) m.finished.then(() => old.remove(), () => old.remove()); else old.remove(); }
    bar();
    c.append(d);
    if (k.on) k.on(d);
    move(d, [{ opacity: 0, transform: old ? 'translate3d(34px,0,0)' : 'translate3d(0,24px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: old ? 120 : 60, fill: 'backwards' });
    line();
  }
  function next() { P.k++; keep(); if (P.k >= P.Q.length) return end(); show(); }
  function act() {
    if (!P || !T) return;
    if (P.fin) return leave();
    const k = K[T.q.k];
    if (T.over) return next();
    if (k.act && !$('#py-b .btn').disabled) k.act();
  }
  let tune = null;
  const hush = () => { if (typeof Say !== 'undefined') Say.stop(); if (tune) { tune.classList.remove('on'); tune = null; } };
  async function sound(b, slow) {
    const e = b.closest('.py-e'), x = e.dataset.x;
    if (tune === e) return hush();
    hush(); tune = e;
    const n = e.querySelectorAll('.py-w i').length, bars = [...e.querySelectorAll('.py-w i')], rate = slow ? 0.68 : 0.94, sec = x.length / Say.speed(rate), t0 = performance.now();
    e.classList.add('on'); bars.forEach(i => i.classList.remove('on'));
    const run = () => { if (tune !== e || !e.isConnected) return; const at = Math.min(n, Math.floor((performance.now() - t0) / 1000 / sec * n)); for (let i = 0; i < at; i++) bars[i].classList.add('on'); if (at < n) requestAnimationFrame(run); };
    requestAnimationFrame(run);
    const ok = await Say.say(x, rate, full => { if (tune === e) { tune = null; e.classList.remove('on'); if (full) bars.forEach(i => i.classList.add('on')); } });
    if (!ok && tune === e) { hush(); bar('', 'В этом браузере нет английского голоса', 'Ниже написано, что здесь звучит.', T.over || (T.q.k === 'tale' && !T.wait) ? 'Дальше' : T.btn || '', !T.over && !!T.btn && T.q.k !== 'tale'); if (!$('.py-tx', e.parentElement)) e.insertAdjacentHTML('afterend', `<p class="py-tx" lang="en">${esc(x)}</p>`); }
  }

  // ---------- the end ----------
  function end() {
    const x = Way.of(P.i), had = P.words.filter(w => !inDict(w.en)), c = $('#py-c'), n = P.no.length;
    hush(); P.fin = true; keep();
    Way.done(P.i, P.first, P.all);
    T = { q: { k: 'end', n: 0 }, over: true, part: 0 };
    $('#py-l').style.transform = 'scaleX(1)';
    c.replaceChildren();
    c.innerHTML = `<section class="py-q py-z"><div class="py-th" id="py-th"></div><h1>${txt(P.first === P.all ? 'Без единой ошибки' : 'Готово')}</h1><p class="py-n">«${x.t}»</p>
      <dl><div><dt>${P.first} из ${P.all}</dt><dd>с\u00a0первого раза</dd></div><div><dt>${Math.max(1, Math.round((P.sec + (Date.now() - P.t0) / 1000) / 60))}${NB}мин</dt><dd>заняло</dd></div></dl>
      ${n ? `<div class="py-er"><h2>Стоит запомнить</h2>${P.no.slice(0, 3).map(y => enP(y, '', 'm')).join('')}</div>` : ''}
      ${had.length ? `<button class="py-add" type="button" data-act="py-add"><span>Добавить в\u00a0словарь ${had.length}${NB}${nWord(had.length, 'слово', 'слова', 'слов')}</span></button>` : ''}</section>`;
    [...$('.py-z').children].forEach((e, i) => move(e, [{ opacity: 0, transform: 'translate3d(0,20px,0)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 60 + i * 70, fill: 'backwards' }));
    Way.face(P.i, $('#py-th'));
    bar('', '', '', 'Дальше по дороге');
  }
  function leave() { hush(); Nav.back(() => Way.open()); }

  // ---------- the page ----------
  async function open(i) {
    const s = Math.floor(i / 5) + 1, x = Way.of(i);
    if (!RAW[s]) await loadScript(`way/${s}.js`);
    const { Q, words } = read(RAW[s][i % 5]), old = store.get('stop', null);
    P = { i, Q, words, k: 0, first: 0, all: 0, no: [], sec: 0, t0: Date.now() };
    if (old && old.i === i && old.k > 0 && old.k < Q.length) Object.assign(P, { k: old.k, first: old.first, all: old.all, no: old.no });
    T = null;
    screenIn('play');
    document.title = `${x.t} · ${BRAND}`;
    app.classList.remove('in');
    Theme.tone = ['#ffffff', '#000000']; Theme.put();
    app.innerHTML = `<div class="screen py hw0" style="${tv(teacher())}"><header class="py-top"><div class="py-pr"><i id="py-l"></i></div><button class="ib" type="button" data-act="py-out" aria-label="Выйти">${IC.x}</button></header>
      <main class="py-c" id="py-c"></main><section class="py-b" id="py-b" aria-live="polite"><p><b id="py-t"></b><span id="py-x"></span></p><button class="btn" type="button" data-act="py-go"><span></span></button></section><div class="veil fix" id="veil" hidden></div></div>`;
    show();
    keep();
    document.addEventListener('keydown', keys);
  }
  function stop() { hush(); document.removeEventListener('keydown', keys); T = null; }
  function keys(e) {
    if (!box() || !T || e.metaKey || e.ctrlKey || e.altKey || !$('#veil').hidden) return;
    const typing = /^(?:INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && !document.activeElement.readOnly;
    if (e.key === 'Enter' && !typing && document.activeElement.tagName !== 'BUTTON') { e.preventDefault(); return act(); }
    if (typing) return;
    const q = $('.py-q:not(.go)'), o = q && [...q.querySelectorAll('.py-ln:last-child .py-o button,.py-in>.py-o button,.py-c .py-o button')];
    if (/^[1-4]$/.test(e.key) && o && o[e.key - 1]) return o[e.key - 1].click();
    if (T.q.k === 'letters' && /^[a-z]$/i.test(e.key)) { const b = [...q.querySelectorAll('.py-k button:not(:disabled)')].find(x => x.textContent === e.key.toLowerCase()); if (b) b.click(); }
    if (T.q.k === 'letters' && e.key === 'Backspace' && T.w.length) { const a = [...q.querySelectorAll('.py-a i.on')].pop(); if (a) a.click(); }
  }

  Object.assign(ACT, {
    'py-go': act,
    'py-out': leave,
    'py-o'(b, v) { K[T.q.k].pick(b, v); },
    'py-to': taleO,
    'py-play'(b, v) { sound(b, v === 'slow'); },
    'py-tr'(b) {
      const on = b.getAttribute('aria-expanded') !== 'true', p = b.closest('p'), y = p.nextElementSibling;
      b.setAttribute('aria-expanded', String(on));
      if (!on) { if (y && y.matches('.py-ru')) y.remove(); return; }
      p.insertAdjacentHTML('afterend', `<p class="py-ru">${txt(b.dataset.x)}</p>`);
      const r = p.nextElementSibling; move(r, [{ opacity: 0, transform: 'translate3d(0,-6px,0)' }, { opacity: 1, transform: 'none' }], { duration: 360 });
      const h = b.closest('#py-h'); if (h && b.closest('.py-ln') === h.lastElementChild) h.scrollTo({ top: h.scrollHeight, behavior: calmMotion() ? 'auto' : 'smooth' });
    },
    // the meaning of a word of the story stands over it for a moment
    'py-v'(b, v) { for (const x of document.querySelectorAll('.py-bu')) x.remove(); const i = document.createElement('span'); i.className = 'py-bu'; i.textContent = v; b.append(i); const r = i.getBoundingClientRect(), d = Math.min(0, innerWidth - 12 - r.right) || Math.max(0, 12 - r.left); i.style.marginLeft = d + 'px'; move(i, [{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 260 }); setTimeout(() => i.remove(), 2600); },
    'py-un'(b) { const d = b.closest('.py-ln'); hush(); d.innerHTML = saidHTML(T.q.L.find(l => l.x === $('.py-e', d).dataset.x)); move(d, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 360 }); },
    'py-read'(b) { const r = T.q.rec; b.outerHTML = `<div class="py-tt">${enP(r.x, r.ru, 'm', false)}</div>`; },
    // the mistake is looked for: a word that is right here costs nothing
    'py-w'(b, v) {
      if (T.over || T.open) return;
      if (!v) { shakeIt(b); return bar('', '', `«${b.textContent.replace(/[.,!?]+$/, '')}» здесь на\u00a0месте. Ищи дальше.`); }
      T.open = true; b.classList.add('no'); bar('', '', 'Да, ошибка здесь. Чем заменить?');
      const c = $('.py-q:not(.go) .py-c'); c.innerHTML = optHTML(mix(T.q)); move(c, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 440 });
    },
    'py-pair'(b, v) {
      if (T.over || b.classList.contains('ok')) return;
      const a = T.sel;
      if (!a || a.hasAttribute('data-ru') === b.hasAttribute('data-ru')) { if (a) a.classList.remove('on'); T.sel = a === b ? null : b; if (T.sel) b.classList.add('on'); return; }
      T.sel = null; a.classList.remove('on');
      if (a.dataset.v !== v) { T.miss = (T.miss || 0) + 1; shakeIt(a); shakeIt(b); return; }
      for (const x of [a, b]) { x.classList.add('ok'); x.disabled = true; }
      T.got = (T.got || 0) + 1; T.part = T.got / T.q.w.length; line();
      if (T.got === T.q.w.length) { const m = T.miss || 0; if (m < 2) T.miss = 0; judge(true); }
    },
    'py-c'(b) {
      if (T.over) return;
      const q = $('.py-q:not(.go)'), A = [...q.querySelectorAll('.py-a i')], i = A.findIndex(x => !x.textContent);
      if (i < 0) return;
      A[i].textContent = b.textContent; A[i].className = 'on'; A[i]._b = b; b.disabled = true;
      flyFrom(A[i], b.getBoundingClientRect());
      A[i].onclick = () => { if (T.over) return; A[i].textContent = ''; A[i].className = ''; A[i]._b.disabled = false; T.w = T.w.filter(x => x !== i); };
      T.w.push(i);
      if (A.some(x => !x.textContent)) return;
      const said = A.map(x => x.textContent).join(''), done = c => { for (const x of A) x.className = 'on ' + c; heard(q); };
      if (said === T.q.en) { judge(true); return done('ok'); }
      // the letters that stand right stay, the others go back
      const back = () => A.forEach((x, k) => { if (x.textContent !== T.q.en[k]) x.click(); });
      shakeIt($('.py-a', q));
      const n = [...said].findIndex((c, k) => c !== T.q.en[k]);
      if (judge(false, { hint: n ? 'Верные буквы остались на\u00a0месте. Собери остальные.' : `Слово начинается на\u00a0«${T.q.en[0]}».`, end: () => { [...T.q.en].forEach((c, k) => { A[k].textContent = c; }); done('was'); }, why: 'Это слово ещё вернётся в\u00a0конце.' }) === false && !T.over) setTimeout(back, 260);
    },
    'py-add'(b) { let n = 0; for (const w of P.words) if (addWord(w.en, w.ru)) n++; b.disabled = true; swapText($('span', b), 'Слова уже в\u00a0словаре'); }
  });
  return { put, open, stop, read, get now() { return P; }, get task() { return T; } };
})();
