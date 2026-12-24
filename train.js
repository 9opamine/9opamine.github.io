'use strict';
// Exercises that are answered by writing. The homework, the repetition of words and the tests are made of them. One question stands on
// the screen at a time, on a card. After the first mistake only its place is marked with the teacher's felt pen; after the
// second the right answer is shown and has to be written; what was not right at once comes back. In a test there is one attempt.

// ---------- the voice for words and sentences: the best one this device has ----------
const Say = {
  u: null, no: false,
  // voices that only make jokes
  odd: /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|kathy|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i,
  voice() {
    const she = /female|samantha|ava\b|serena|karen|moira|tessa|martha|nicky|allison|susan|kate|stephanie|aria|jenny|sonia|libby|zira|hazel/i, f = !!teacher().f;
    const score = v => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 60 : 0) + (/google|online/i.test(v.name) ? 30 : 0) + (/^en[-_](?:gb|us)/i.test(v.lang) ? 20 : 0) + (she.test(v.name) === f ? 9 : 0) - (this.odd.test(v.name) ? 200 : 0) - (/compact|eloquence/i.test(v.voiceURI || '') ? 25 : 0);
    return speechSynthesis.getVoices().filter(v => /^en\b/i.test(v.lang.replace('_', '-'))).sort((a, b) => score(b) - score(a))[0] || null;
  },
  // true when the voice has begun; false when this browser has none
  say(x, rate = 1, end) {
    this.stop();
    return new Promise(done => {
      if (this.no || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return done(false);
      const u = this.u = new SpeechSynthesisUtterance(String(x).replace(/\s*\([^)]*\)/g, '').replace(/…/g, ' ')), v = this.voice();
      let on = false;
      const over = ok => { clearTimeout(t); if (!on) done(ok); on = true; }, t = setTimeout(() => { if (!speechSynthesis.speaking) { this.no = true; this.stop(); over(false); } else over(true); }, 1600);
      if (v) u.voice = v;
      u.lang = v ? v.lang.replace('_', '-') : 'en-GB';
      u.rate = rate;
      u.onstart = () => over(true);
      u.onend = () => { over(true); if (this.u === u) this.u = null; if (end) end(); };
      u.onerror = e => { over(/interrupted|canceled/.test(e.error)); if (end) end(); };
      try { speechSynthesis.speak(u); } catch { over(false); }
    });
  },
  stop() { this.u = null; try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch {} }
};
if (window.speechSynthesis) try { speechSynthesis.getVoices(); } catch {}
const sayBtn = (x, cls = '') => `<button class="ib spk ${cls}" type="button" data-act="say" data-v="${esc(x)}" aria-label="Прослушать: ${esc(x)}">${IC.vol}</button>`;

// ---------- what is written and what is right ----------
// British and American spelling, digits and words mean the same
const SPELL = [[/\b(col|fav|flav|hon|hum|lab|neighb|rum|behavi|harb|od|vap|arm|glam)our/g, '$1or'], [/\b(cent|theat|lit|met|kilomet|fib)re(s?)\b/g, '$1er$2'], [/\b(trave|cance|mode|labe|fue|marve|signa)ll(ed|er|ers|ing)\b/g, '$1l$2'], [/\bgrey/g, 'gray'],
  [/\b(real|organ|apolog|recogn|memor|emphas|critic|summar|special|general|final|minim|maxim|author|civil|modern|fantas|social|visual)is(e|ed|es|er|ing|ation|ations)\b/g, '$1iz$2'], [/\banalys(e|ed|es|ing)\b/g, 'analyz$1'], [/\bpractis/g, 'practic'], [/\blicence/g, 'license'], [/\b(defen|offen|preten)ce/g, '$1se'], [/\bprogramme(s?)\b/g, 'program$1'], [/\b(dia|cata|ana)logue/g, '$1log'], [/\bjewellery/g, 'jewelry'],
  [/\bmum(s|my)?\b/g, 'mom$1'], [/\bpyjamas/g, 'pajamas'], [/\bcheque/g, 'check'], [/\btyre/g, 'tire'], [/\bcosy/g, 'cozy'], [/\baeroplane/g, 'airplane'], [/\bokay\b/g, 'ok'], [/\bmoustache/g, 'mustache'], [/\bsceptic/g, 'skeptic'], [/\bplough/g, 'plow'], [/\bstorey/g, 'story'], [/\btowards\b/g, 'toward'],
  [/\b(learn|burn|dream|spoil|spill|lean|leap)t\b/g, '$1ed'], [/\bspelt\b/g, 'spelled'], [/\bsmelt\b/g, 'smelled'], [/\bgotten\b/g, 'got']];
const COUNT = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const ONEWORD = { "can't": ['can', 'not'], cannot: ['can', 'not'], "won't": ['will', 'not'], "shan't": ['shall', 'not'], gonna: ['going', 'to'], wanna: ['want', 'to'], gotta: ['got', 'to'], "let's": ['let', 'us'], "ain't": ["ain't"], "o'clock": ["o'clock"] };
const SHORT = { m: 'am', re: 'are', ve: 'have', ll: 'will', d: '~d', s: '~s' };
function keysOf(x) {
  const w = x.toLowerCase().replace(/[’`ʼ]/g, "'").replace(/'+$/, ''), n = COUNT.indexOf(w);
  if (ONEWORD[w]) return ONEWORD[w];
  if (n >= 0) return [String(n)];
  let m = /^(.+)n't$/.exec(w);
  if (m) return [m[1], 'not'];
  m = /^(.+)'(m|re|ve|ll|d|s)$/.exec(w);
  return m ? [...keysOf(m[1]), SHORT[m[2]]] : [SPELL.reduce((s, [a, b]) => s.replace(a, b), w)];
}
// 's is "is" or "has", 'd is "would" or "had"
const LONG = { '~s': ['is', 'has', 'us', 'does'], '~d': ['would', 'had', 'did'] };
const sameKey = (a, b) => a === b || (LONG[a] || []).includes(b) || (LONG[b] || []).includes(a);
// every word with its place in the line
function wordsIn(x) {
  const out = [], re = /[\p{L}\p{N}]+(?:['’`ʼ][\p{L}]+)*['’]?/gu;
  let m, i = 0;
  while ((m = re.exec(x))) { for (const k of keysOf(m[0])) out.push({ k, a: m.index, b: m.index + m[0].length, w: m[0], i }); i++; }
  return out;
}
// the longest common part of two lists: pairs of their places
function common(A, B, eq) {
  const n = A.length, m = B.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), out = [];
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = eq(A[i], B[j]) ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n && j < m;) { if (eq(A[i], B[j])) out.push([i++, j++]); else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return out;
}
// one letter off, and no other form of the word: a slip of the finger
function slip(a, b) {
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || a === b) return false;
  let i = 0, e = 0;
  while (i < a.length && a[i] === b[i]) i++;
  while (e < Math.min(a.length, b.length) - i && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  const x = a.slice(i, a.length - e), y = b.slice(i, b.length - e);
  if (x.length === 2 && y.length === 2 && x[0] === y[1] && x[1] === y[0]) return true;
  if (x.length + y.length === 1) { const c = x || y; return b[i - 1] === c || b[i] === c || a[i - 1] === c || a[i] === c ? !/^(?:s|ed|d)$/.test(a.slice(b.length) + b.slice(a.length)) || e > 0 : e > 1 && a.length > 6; }
  return x.length === 1 && y.length === 1 && Math.min(a.length, b.length) > 7;
}
// where the letters of one word differ from another
function letterMarks(a, b, at) {
  const A = [...a.toLowerCase().replace(/[’`ʼ]/g, "'")], B = [...b.toLowerCase().replace(/[’`ʼ]/g, "'")], P = common(A, B, (x, y) => x === y);
  if (P.length < Math.max(A.length, B.length) * 0.5 || A.length < 3) return [{ a: at, b: at + a.length, m: 'wave' }];
  const out = [];
  let i = 0, j = 0;
  for (const [p, q] of [...P, [A.length, B.length]]) {
    if (p > i) out.push({ a: at + i, b: at + p, m: 'wave' });
    else if (q > j) out.push({ a: at + i, b: at + i + 1, m: i < A.length ? 'ins' : 'end' });
    i = p + 1; j = q + 1;
  }
  return out;
}
// n: how many faults, marks: their places in what was written, lost: words of the right answer that are not there
function weigh(said, right) {
  const A = wordsIn(said), B = wordsIn(right), P = common(A, B, (x, y) => sameKey(x.k, y.k)), r = { right, n: 0, slips: 0, less: 0, more: 0, marks: [], lost: [], order: false };
  const bag = L => L.map(x => x.k).sort().join(' ');
  let i = 0, j = 0;
  for (const [p, q] of [...P, [A.length, B.length]]) {
    const da = A.slice(i, p), db = B.slice(j, q);
    if (da.length && db.length) {
      r.n += Math.max(da.length, db.length);
      if (da.length === 1 && db.length === 1 && slip(da[0].k, db[0].k)) r.slips++;
      if (da.length === 1 && db.length === 1 && !/'/.test(da[0].w + db[0].w)) r.marks.push(...letterMarks(da[0].w, db[0].w, da[0].a)); else for (const x of da) r.marks.push({ a: x.a, b: x.b, m: 'wave' });
    } else if (da.length) { r.n += da.length; r.more += da.length; for (const x of da) r.marks.push({ a: x.a, b: x.b, m: 'wave' }); }
    else if (db.length) { r.n += db.length; r.less += db.length; const x = A[p]; r.marks.push(x ? (x.a ? { a: x.a - 1, b: x.a, m: 'gap' } : { a: 0, b: 1, m: 'ins' }) : { a: said.trimEnd().length, b: said.trimEnd().length + 1, m: 'end' }); }
    for (const x of db) r.lost.push(x);
    i = p + 1; j = q + 1;
  }
  r.marks = r.marks.filter((x, k, L) => L.findIndex(y => y.a === x.a && y.b === x.b) === k);
  r.order = r.n > 0 && A.length === B.length && bag(A) === bag(B);
  r.ok = !r.n;
  r.slip = r.n > 0 && r.n === r.slips;
  return r;
}
// the right answer nearest to what was written
const nearest = (said, all) => all.map(x => weigh(said, x)).reduce((a, b) => b.n < a.n ? b : a);
const isWord = x => !/\s/.test(String(x).trim());
function faultText(r, word) {
  if (r.slip) return 'Опечатка. Поправь отмеченную букву.';
  if (r.order) return 'Слова верные. Проверь их порядок.';
  if (word) return r.marks.every(m => m.m === 'ins' || m.m === 'end') ? 'Почти. Здесь не хватает буквы.' : r.marks.some(m => m.m === 'wave' && m.b - m.a > 2) ? 'Это другое слово. Вспомни ещё раз.' : 'Почти. Проверь отмеченное место.';
  if (r.less && r.less === r.n) return r.n > 1 ? 'Не хватает слов. Места отмечены.' : 'Не хватает слова. Место отмечено.';
  if (r.more && r.more === r.n) return r.n > 1 ? 'Есть лишние слова. Они отмечены.' : 'Одно слово лишнее. Оно отмечено.';
  return r.n > 3 ? 'Пока не так. Проверь отмеченные места.' : 'Почти. Проверь отмеченное место.';
}
// two more marks of the felt pen: a word or a letter is missing here
Object.assign(Pen.kinds, {
  ins: (b, r) => [[`M${(b.x - 6 + r()).toFixed(1)} ${(b.y + b.h * 1.08).toFixed(1)}L${b.x.toFixed(1)} ${(b.y + b.h * 0.86).toFixed(1)}L${(b.x + 6 + r()).toFixed(1)} ${(b.y + b.h * 1.1).toFixed(1)}`, 2.4]],
  gap: (b, r) => Pen.kinds.ins({ ...b, x: b.x + b.w / 2 }, r),
  end: (b, r) => Pen.kinds.ins({ ...b, x: b.x + 3 }, r)
});

// ---------- small parts of these screens ----------
const mixUp = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// first letters of a sentence: "I w___ t_ t__ p___"
const bones = x => String(x).replace(/[\p{L}\p{N}'’]+/gu, w => w.length < 2 ? w : w[0] + '_'.repeat(w.length - 1));
// a sentence with its word under the marker, or with a gap in its place
function withWord(x, en, gap) {
  const m = wordPlace(x, en), a = m && m.index + m[1].length;
  return m ? `${esc(x.slice(0, a))}${gap ? '<i class="tn-gap"></i>' : `<span class="mrk" data-m="hl">${esc(m[2])}</span>`}${esc(x.slice(m.index + m[0].length))}` : gap ? '' : esc(x);
}
// a player (after "Music Toggle" of SmoothUI): the button and the wave of the phrase. The wave is made of the letters, so the
// same phrase always looks the same, and it fills while the phrase sounds
const waveOf = (x, n = 34) => Array.from({ length: n }, (_, i) => { const c = String(x).charCodeAt(Math.floor(i / n * String(x).length)) || 97, k = Math.abs(Math.sin(c * 12.9898 + i * 4.137)), e = Math.sin((i + 0.5) / n * Math.PI); return (0.16 + 0.84 * k * (0.35 + 0.65 * e)) * (/\s/.test(String.fromCharCode(c)) ? 0.3 : 1); });
const playerHTML = (act, label, x, more = '') => `<div class="mt" data-on="false"><button class="mt-b" type="button" data-act="${act}" aria-label="${esc(label)}"><span class="mt-i">${IC.play}${IC.pause}</span></button><span class="mt-w" aria-hidden="true">${waveOf(x).map(h => `<i style="--h:${h.toFixed(2)}"></i>`).join('')}</span>${more}</div>`;
function playerSet(el, on, at) {
  if (!el) return;
  el.dataset.on = String(on);
  $('.mt-b', el).setAttribute('aria-pressed', String(on));
  cancelAnimationFrame(el._raf);
  const L = [...el.querySelectorAll('.mt-w i')];
  let was = -1;
  const put = k => { const n = Math.round(Math.max(0, Math.min(1, k)) * L.length); if (n === was) return; was = n; L.forEach((b, i) => { b.classList.toggle('on', i < n); b.classList.toggle('now', on && i >= n - 2 && i < n + 1); }); };
  if (!on) return put(at || 0);
  const step = () => { if (!el.isConnected) return; put(at()); el._raf = requestAnimationFrame(step); };
  step();
}
// Letters fall into their places (after "Gravity Letters" of SmoothUI). The fall is counted beforehand and then played by
// the browser itself, so it stays smooth on a phone; at the end every letter stands straight in its row.
function fallOf(h, side, spin) {
  const out = [], dt = 1 / 60;
  let y = -h, v = 0, x = side, a = spin, w = 0;
  for (let i = 0; i < 110; i++) {
    out.push({ transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(1)}deg)`, opacity: Math.min(1, i / 5) });
    v += 2600 * dt; y += v * dt;
    if (y > 0) { y = 0; v = -v * 0.36; if (Math.abs(v) < 60) v = 0; }
    // on the ground it rolls into its place
    const k = y === 0 || v < 0 ? 200 : 6;
    w += (-k * a - 17 * w) * dt; a += w * dt;
    x += -x * Math.min(1, (k > 100 ? 9 : 1.4) * dt);
    if (y === 0 && !v && Math.abs(a) < 0.4 && Math.abs(x) < 0.4) break;
  }
  out.push({ transform: 'none', opacity: 1 });
  return { frames: out, duration: out.length * 1000 / 60 };
}
const letterFall = (list, high) => list.forEach((b, i) => { const f = fallOf(high + Math.random() * 40, (Math.random() - 0.5) * 60, (Math.random() - 0.5) * 150); move(b, f.frames, { duration: f.duration, delay: i * 34, easing: 'linear', fill: 'backwards' }); });
// A card with what stands behind a marked place: whose words they were, why, and the next one (after "Cite Deck" of SmoothUI)
let deckOn = null;
function closeDeck() { if (!deckOn) return; const { el, off, from } = deckOn; deckOn = null; off.abort(); if (from) from.classList.remove('on'); const a = move(el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,6px,0) scale(.98)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }); if (a) a.finished.then(() => el.remove(), () => el.remove()); else el.remove(); }
// list: { k: small line above, x: the main line (html), s: the line under it (html), to: its place on the page }
function openDeck(list, at = 0, o = {}) {
  closeDeck();
  if (!list.length) return;
  const el = document.createElement('div'), off = new AbortController(), g = { signal: off.signal };
  el.className = 'dk';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', o.label || 'Подробнее');
  ($('.screen') || document.body).append(el);
  let i = at;
  const put = dir => {
    const c = list[i], to = c.to || o.from;
    el.innerHTML = `<div class="dk-c"><p class="dk-k">${txt(c.k || '')}</p><p class="dk-x" lang="en">${c.x}</p>${c.s ? `<p class="dk-s">${c.s}</p>` : ''}</div><div class="dk-b">${list.length > 1 ? `<button class="ib" type="button" data-d="-1" aria-label="Предыдущее"${i ? '' : ' disabled'}>${IC.chevL}</button><span aria-live="polite">${i + 1} из ${list.length}</span><button class="ib" type="button" data-d="1" aria-label="Следующее"${i < list.length - 1 ? '' : ' disabled'}>${IC.chevR}</button>` : '<span></span>'}${o.go ? `<button class="btn dk-go" type="button"><span>${txt(o.go)}</span></button>` : ''}</div>`;
    if (deckOn && deckOn.from) deckOn.from.classList.remove('on');
    if (to) { to.classList.add('on'); if (dir) to.scrollIntoView({ block: 'center', behavior: calmMotion() ? 'instant' : 'smooth' }); }
    deckOn = { el, off, from: to };
    const r = to ? to.getBoundingClientRect() : { left: innerWidth / 2, right: innerWidth / 2, top: innerHeight / 2, bottom: innerHeight / 2 }, w = el.offsetWidth, h = el.offsetHeight, up = r.top > h + 90;
    el.style.left = Math.max(12, Math.min(innerWidth - w - 12, (r.left + r.right) / 2 - w / 2)) + 'px';
    if (!dir) { el.style.top = Math.max(12, Math.min(innerHeight - h - 12, up ? r.top - h - 12 : r.bottom + 12)) + 'px'; el.style.transformOrigin = `50% ${up ? '100%' : '0%'}`; }
    if (dir) move($('.dk-c', el), [{ opacity: 0, transform: `translate3d(${dir * 26}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 340 }); else move(el, [{ opacity: 0, transform: `translate3d(0,${up ? 10 : -10}px,0) scale(.96)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: SPRING });
  };
  put(0);
  el.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { i += Number(b.dataset.d); put(Number(b.dataset.d)); } else if (e.target.closest('.dk-go')) { closeDeck(); o.run(i); } }, g);
  setTimeout(() => { if (!off.signal.aborted) document.addEventListener('pointerdown', e => { if (!el.contains(e.target)) closeDeck(); }, { ...g, capture: true }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); closeDeck(); } }, { ...g, capture: true });
}

// ---------- help, step by step ----------
// what the sentence is built with, said without its words
const IRREG = 'went|gone|did|done|was|were|been|had|made|took|taken|came|saw|seen|got|gave|given|told|said|thought|bought|brought|caught|left|lost|met|paid|put|ran|sent|slept|spoke|spoken|spent|stood|swam|won|wrote|written|ate|eaten|drank|drove|driven|flew|flown|forgot|forgotten|knew|known|began|begun|broke|broken|chose|chosen|fell|fallen|felt|found|heard|held|kept|read|sat|sold|taught|understood|wore|worn|built|cut|cost|hit|let|grew|grown|threw|thrown|woke|woken';
const TIPS = [
  [/^(?:\w+ )?did(?:n't| not)?\b[^.!]*\?/i, 'Вопрос о прошлом: did, потом тот, кто делал, и глагол в первой форме.'],
  [/\bdid(?:n't| not)\b/i, 'Отрицание в прошлом: didn’t и глагол в первой форме.'],
  [/\b(?:have|has|'ve|'s) (?:\w+ )?(?:been )\w+ing\b/i, 'Действие началось раньше и ещё идёт: have или has, been и глагол с -ing.'],
  [new RegExp(`\\b(?:have|has|haven't|hasn't|'ve)\\b (?:\\w+ )?(?:\\w+ed|${IRREG})\\b`, 'i'), 'Важен результат к этому моменту: have или has и третья форма глагола.'],
  [/\b(?:was|were)\b (?:\w+ )?\w+ing\b/i, 'Действие шло в тот момент: was или were и глагол с -ing.'],
  [/\bgoing to\b/i, 'Планы: am, is или are, потом going to и глагол.'],
  [/\b(?:am|is|are|'m|'re|'s|isn't|aren't)\b (?:\w+ )?(?!(?:thing|morning|evening|interesting|boring|amazing)\b)\w+ing\b/i, 'Действие идёт сейчас: am, is или are и глагол с -ing.'],
  [/\bif\b.*\bwould\b|\bwould\b.*\bif\b/i, 'Условие не о реальном: после if прошедшее время, в другой части would и глагол.'],
  [/\bif\b.*\b(?:will|'ll)\b|\b(?:will|'ll)\b.*\bif\b/i, 'После if нужно настоящее время, will остаётся в другой части.'],
  [/\b(?:will|won't|'ll)\b/i, 'О будущем: will и сразу глагол, без to.'],
  [/\b(?:can|can't|could|should|must|may|might)\b/i, 'После такого слова глагол стоит в первой форме, без to.'],
  [/\bthere (?:is|are|was|were)\b/i, 'Начни с there: так говорят, что где-то есть.'],
  [/\b(?:more|less|\w+er) (?:\w+ )?than\b/i, 'Сравнение: короткое слово с -er, длинное с more, потом than.'],
  [/^(?:\w+ )?does(?:n't| not)?\b[^.!]*\?/i, 'Вопрос о привычке: does, потом he, she или it и глагол без -s.'],
  [/\bdoes(?:n't| not)\b/i, 'После he, she, it отрицание с doesn’t, глагол без -s.'],
  [/^(?:\w+ )?do\b[^.!]*\?/i, 'Вопрос о привычке: do, потом тот, кто делает, и глагол.'],
  [/\bdo(?:n't| not)\b/i, 'Отрицание о привычке: don’t и глагол.'],
  [/\b(?:was|were)\b/i, 'О прошлом: was для одного, were для you, we, they.'],
  [new RegExp(`\\b(?:\\w{2,}ed|${IRREG})\\b`, 'i'), 'Действие уже закончилось: глагол нужен в прошедшем времени.'],
  [/^(?:he|she|it|[A-Z][a-z]+) (?:\w+ly )?(?!is\b|was\b|has\b)\w+s\b/, 'После he, she, it глагол получает -s.'],
  [/\b(?:am|is|are|'m|'re)\b/i, 'Не потеряй am, is или are: по-русски этого слова не видно.']
];
const tipFor = en => (TIPS.find(([re]) => re.test(en)) || [0, 'Порядок слов: кто, что делает, кого или что, где, когда.'])[1];
// the steps of help for one question: what is said and what happens; the last one is always the answer
function hintsOf(q, g) {
  if (q.k === 'gaps') {
    const x = q._g[g].split('/')[0].trim(), c = q._c[g];
    return [{ x: txt(q.tip || (c ? 'Посмотри, кто это делает и когда. От этого зависит форма слова.' : 'Прочитай фразу целиком: чего в ней не хватает по смыслу?')) }, { x: `Первая буква и длина: <span class="tn-bones" lang="en">${esc(bones(x))}</span>` }];
  }
  const en = q.word ? wordForms(q.en)[0] : q.en, n = nWords(en), firsts = `<span class="tn-bones" lang="en">${esc(bones(en))}</span>`;
  if (q.word) {
    const gap = q.ex && withWord(q.ex, q.en, true), bare = en.replace(/^(?:to|an?|the)\s+/i, '');
    return [{ x: gap ? `Это слово из фразы: <span lang="en">${gap}</span>` : txt(n > 1 ? `Здесь ${n} ${nWord(n, 'слово', 'слова', 'слов')}, первое начинается на «${bare[0]}».` : `${bare.length} ${nWord(bare.length, 'буква', 'буквы', 'букв')}, первая «${bare[0]}».`) }, bare.length < 22 ? { x: 'Собери слово из букв.', run: t => t.tiles() } : { x: firsts }];
  }
  if (q.k === 'ear') return [{ x: `Во фразе ${n} ${nWord(n, 'слово', 'слова', 'слов')}. Послушай медленнее.`, run: t => t.hear('slow') }, { x: `Первые буквы: ${firsts}` }];
  if (q.k === 'fix') return [{ x: txt(q.note && !q.clue ? q.note : tipFor(q.en)) }, { x: 'Ошибка отмечена в твоей фразе.', run: t => t.wrongAt() }];
  if (q.k === 'build') return [{ x: txt(q.tip || tipFor(q.en)) }, { x: 'Первые слова уже на месте. Продолжай.', run: t => t.begin() }];
  return [{ x: txt(q.tip || tipFor(q.en)) }, { x: `Первые буквы: ${firsts}` }];
}

// ---------- the scene ----------
// The lesson is black and white with one arc of light. Here the page is calm, and one bright thing stands on it: a card. Every
// kind of task has a colour and a picture of glass of its own (img/hw). What is asked stands on the picture, the answer is
// written on the white sheet of the same card; a right answer dissolves the sheet, and the picture is seen whole.
const topIn = (x, root) => { let y = 0; for (let e = x; e && e !== root; e = e.offsetParent) y += e.offsetTop - (e === x ? 0 : e.scrollTop); return y; };
// where the question and the sheet stand side by side. The wide picture is the high one with more of its calm wall on the right
const SIDE = '(min-width:900px) and (min-height:520px),(min-width:560px) and (max-height:500px)', sideNow = () => matchMedia(SIDE).matches;
const picOf = (id, wide) => `img/hw/${id}${wide ? '-w' : ''}.webp`;
const artHTML = (id, wide = true) => `<picture class="art">${wide ? `<source media="${SIDE}" srcset="${picOf(id, true)}">` : ''}<img src="${picOf(id)}" alt="" draggable="false" decoding="async" onload="this.classList.add('on')"></picture>`;
// id: whose colour and picture; ask: what stands on the picture; body and low: the sheet and the buttons on it; no body: no sheet
// the pictures that are here already: a card that turns to one of them shows it at once
const seenPics = new Set();
const bringPics = list => { for (const id of list) if (!seenPics.has(id)) { const i = new Image(); i.onload = () => seenPics.add(id); i.src = picOf(id, sideNow()); } };
const cardHTML = (id, ask, body, low, cls = '') => `<div class="tn ${cls}" data-p="${id}" data-st="ask"><i class="tn-s" aria-hidden="true"></i><i class="tn-s" aria-hidden="true"></i><div class="tn-x">${artHTML(id)}<div class="tn-p"><div class="tn-v"><div class="tn-t">${ask}</div></div></div><div class="tn-y"><i class="tn-fl" aria-hidden="true">${artHTML(id)}</i><div class="tn-m"><div class="tn-o">${body}</div></div><div class="tn-d">${low}</div></div></div></div>`;
class Stage {
  constructor(cls, t) {
    app.innerHTML = `<div class="screen hs-w" style="${tv(t)}"><div class="hs ${cls}"><header class="hs-h"><div class="hs-t"></div><div class="hs-g" aria-hidden="true"></div><div class="hs-r"></div></header><main class="hs-b" tabindex="-1"></main></div><div class="veil fix" id="veil" hidden></div></div>`;
    this.wrap = $('.hs-w');
    this.el = $('.hs');
    this.box = $('.hs-b');
    this.t = t;
    this.H = this.W = this.h0 = 0;
    Theme.tone = ['#f1f1f5', '#0a0a0d'];
    Theme.put();
    this.ro = new ResizeObserver(() => { if (this.el.isConnected) this.settle(); else this.ro.disconnect(); });
  }
  end() { this.ro.disconnect(); Theme.tone = null; Theme.put(); }
  // whose colour the screen has now: words, build, story, ear, fix, trans, text, talk, cap
  part(id) { this.pic = id || 'cap'; if (id) this.wrap.dataset.p = id; else delete this.wrap.dataset.p; }
  head(left, right) { $('.hs-t', this.el).innerHTML = left; $('.hs-r', this.el).innerHTML = right; $('.hs-g', this.el).innerHTML = ''; }
  // how far one is inside a part: a piece of the line for every question
  steps(n, all) {
    const g = $('.hs-g', this.el);
    if (g.childElementCount !== (all > 1 ? all : 0)) g.innerHTML = all > 1 ? '<i></i>'.repeat(all) : '';
    g.classList.toggle('thin', all > 20);
    [...g.children].forEach((x, i) => { x.classList.toggle('on', i < n); x.classList.toggle('now', i === n); });
  }
  // another picture on the same scene
  put(html, v) {
    this.el.dataset.v = v;
    this.box.innerHTML = html;
    this.box.scrollTop = 0;
    this.ro.disconnect();
    for (const x of [this.el, ...this.box.querySelectorAll('.tn-o,.tn-d')]) this.ro.observe(x);
    this.settle();
    return this.box.firstElementChild;
  }
  // a line more, the help, the keyboard of the phone: the sheet flows to its new size and place
  settle() {
    const H = this.el.clientHeight, jump = this.H && this.H !== H, c = $('.tn-x', this.box), y = c && $('.tn-y', c);
    this.H = H;
    if (!y || !c.clientWidth) return;
    // the picture keeps its size when the keyboard opens
    if (this.W !== c.clientWidth) { this.W = c.clientWidth; this.h0 = 0; }
    if (c.clientHeight > this.h0) this.wrap.style.setProperty('--h0', (this.h0 = c.clientHeight) + 'px');
    const m = $('.tn-m', y), run = y._a && y._a.playState === 'running', was = run ? y.offsetHeight : y._h, top = y._t;
    if (y._a) { y._a.cancel(); y._a = null; }
    const h = y._h = y.offsetHeight, t = y._t = y.offsetTop;
    if (jump) { if (top != null && Math.abs(top - t) > 2) for (const x of [y, $('.tn-p', c)]) move(x, [{ transform: `translate3d(0,${top - t}px,0)` }, { transform: 'none' }], { duration: 300 }); return tails(m); }
    tails(m);
    // while things move, the sheet seems longer than it is
    clearTimeout(this.late);
    this.late = setTimeout(() => tails($('.tn-m', this.box)), 800);
    if (was != null && Math.abs(was - h) > 2 && !sideNow()) y._a = move(y, [{ height: was + 'px' }, { height: h + 'px' }], { duration: 460 });
  }
  mode(m, lv = 0) { const x = $('.tn', this.box); if (!x) return; x.dataset.m = m; x.style.setProperty('--lv', lv.toFixed(3)); }
  // where the sheet begins to dissolve: at the place that was pressed
  flood(from) {
    const y = $('.tn-y', this.box), a = y && y.getBoundingClientRect(), b = from && from.offsetWidth ? from.getBoundingClientRect() : a;
    if (!a || !a.width) return;
    y.style.setProperty('--fx', ((b.left + b.width / 2 - a.left) / a.width * 100).toFixed(1) + '%');
    y.style.setProperty('--fy', ((b.top + b.height / 2 - a.top) / a.height * 100).toFixed(1) + '%');
    void y.offsetWidth;
  }
  // The card of the list opens into the card of the task, or goes back into its place in the list. It is the same picture, so
  // only its size and its edges move. card: its place in the list; open: into the task on the screen, otherwise out of `from`
  fly(id, card, from = null) {
    const tn = $('.tn', this.box), at = from || (tn && $('.tn-x', tn).getBoundingClientRect()), o = this.box.getBoundingClientRect(), open = !from;
    if (!card || !at || !card.width || !at.width || calmMotion()) return;
    // The high picture is the left part of the wide one, so the wide one can lie in both places. s: how large the picture is in
    // the list and in the task, x: where its left edge is
    const side = sideNow(), s0 = Math.max(card.width / 780, card.height / 1000), x0 = (card.width - 780 * s0) / 2, sw = Math.max(at.width / 1280, at.height / 720), s1 = side ? sw * 0.72 : at.width * 1.12 / 780, x1 = side ? (at.width - 1280 * sw) / 2 : at.width * -0.06;
    // the box holds both the place in the list (from 0 to its width) and the place in the task (from l), whichever is larger
    const k = s1 / s0, l = x0 - x1 / k, L = Math.min(0, l), W = Math.max(card.width, l + at.width / k) - L, H = Math.max(card.height, at.height / k), X = at.left - card.left + x1 - k * x0 + (k - 1) * L, Y = at.top - card.top, r = parseFloat(getComputedStyle(this.el).getPropertyValue('--rd')) || 32;
    const el = document.createElement('div'), img = (src, w) => `<img src="${src}" alt="" style="left:${x0 - L}px;width:${w}px;height:${1000 * s0}px">`;
    el.className = 'fly';
    el.dataset.p = id;
    el.innerHTML = img(picOf(id), 780 * s0) + (side ? img(picOf(id, true), 1000 * s0 * 1280 / 720) : '');
    el.style.cssText = `left:${card.left + L - o.left}px;top:${card.top - o.top}px;width:${W}px;height:${H}px`;
    if (open) { this.box.prepend(el); tn.classList.add('flying'); } else this.box.append(el);
    const px = v => Math.max(0, v).toFixed(1) + 'px', clip = (x, w, h, r) => `inset(0px ${px(W - x + L - w)} ${px(H - h)} ${px(x - L)} round ${r.toFixed(1)}px)`;
    const A = { transform: 'none', clipPath: clip(0, card.width, card.height, r) }, B = { transform: `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${k.toFixed(4)})`, clipPath: clip(l, at.width / k, at.height / k, r / k) };
    const a = move(el, open ? [A, B] : [B, A], { duration: 560, easing: 'cubic-bezier(.32,.86,.24,1)', fill: 'forwards' }), off = () => { if (open) tn.classList.remove('flying'); requestAnimationFrame(() => el.remove()); };
    if (a) a.finished.then(off, off); else off();
    if (!open) return;
    // what is asked comes with the picture, the sheet rises over it
    move($('.tn-y', tn), sideNow() ? [{ opacity: 0, transform: 'translate3d(-60px,0,0)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: 'translate3d(0,70%,0)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 170, fill: 'backwards' });
    [...$('.tn-t', tn).children].forEach((e, i) => move(e, [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 210 + i * 60, fill: 'backwards' }));
  }
}

// ---------- the line of the answer and the buttons ----------
// The answer is a line of the same size as the question. The field itself is not seen: the page draws what is typed, so new
// letters light up, the caret glides, and a right answer that has been shown waits dimly to be written over
const lineHTML = '<label class="tf" data-pen><span class="vh">Твой ответ</span><span class="tf-m" lang="en" aria-hidden="true"></span><textarea rows="1" lang="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go"></textarea></label>';
const CRT = '<i class="crt"><b></b></i>', YES = '<svg class="yes" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.6l4.6 4.6L19.4 7.2"/></svg>';
const goHTML = (w, x, act = '') => `<button class="tn-go" type="button" data-w="${w}"${act ? ` data-act="${act}"` : ''} aria-label="${x}"><i class="go-f" aria-hidden="true"></i><span>${x}</span>${IC.send}${IC.arrow}</button>`;
const barHTML = `<div class="tn-b"><div class="hb"><i class="hb-f" aria-hidden="true"></i><div class="hp" aria-live="polite" hidden></div><form class="hp-q" hidden><input maxlength="200" placeholder="Что непонятно?" enterkeyhint="send" autocomplete="off" aria-label="Вопрос преподавателю"></form><div class="hb-b"><button class="tn-h" type="button">${IC.help}<span>Подсказка</span></button><button class="tn-h tn-as" type="button" hidden><span>Спросить</span></button></div></div>${goHTML('ask', 'Проверить')}</div>`;
// the round button opens into a pill with a word, or closes again
function goPut(b, w, x) {
  const s = $('span', b), was = b.offsetWidth;
  b.setAttribute('aria-label', x);
  if (b.dataset.w === w && (w === 'ask' || s.textContent === x)) return;
  b.dataset.w = w;
  s.textContent = x;
  const d = b.offsetWidth - was;
  if (!was || Math.abs(d) < 2) return;
  move($('.go-f', b), [{ clipPath: `inset(0 0 0 ${Math.max(0, d)}px round 29px)` }, { clipPath: 'inset(0 0 0 0px round 29px)' }], { duration: 520, easing: SPRING });
  if (d > 0) move(s, [{ opacity: 0, transform: 'translate3d(14px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 90, fill: 'backwards' });
}
// the glass of the hint grows out of its button and goes back into it (after "Morph Surface" of SmoothUI)
const glassBox = f => { const r = f.getBoundingClientRect(); return { l: r.left, b: r.bottom, w: r.width, h: r.height, r: getComputedStyle(f).borderTopLeftRadius }; };
function glassTo(f, was) {
  // a move that is still going on would be taken for the new size
  for (const a of f.getAnimations()) a.cancel();
  const n = glassBox(f), s = getComputedStyle(f), l = parseFloat(s.left), b = parseFloat(s.bottom);
  if (Math.abs(n.w - was.w) + Math.abs(n.h - was.h) < 3) return;
  move(f, [{ left: `${l + was.l - n.l}px`, bottom: `${b + n.b - was.b}px`, width: `${was.w}px`, height: `${was.h}px`, borderRadius: was.r }, { left: `${l}px`, bottom: `${b}px`, width: `${n.w}px`, height: `${n.h}px`, borderRadius: n.r }], { duration: 540 });
}
// how wide a text is with letters of one pixel
function textWide(x) { const g = textWide.g || (textWide.g = document.createElement('canvas').getContext('2d')); g.font = '540 100px Studella,sans-serif'; return (g.measureText(x).width - String(x).length * 4.4) / 100; }

// ---------- one question after another ----------
// the kinds of questions beside the written ones: what they look like, when they can be checked, what is wrong.
// own: there is nothing to check, the tap is the answer; field: the answer is typed, but it is shown in the text itself
const ASK = {
  // words that stand in a bank go to the line of the sentence
  build: {
    kick: q => q.ru ? 'Собери эту фразу по-английски.' : 'Собери предложение.',
    mount(t, q) {
      const names = /^(?:I|I'.+|I’.+|Tom|Anna|Mia|Max|Joe|Grandpa|Grandma|Mr|Mrs|Ms|English|Russian|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|June|July|August|September|October|November|December|London|Paris|Moscow|Italy|Spain|Turkey|America|England|Russia)$/;
      const words = q.en.trim().split(/\s+/).map((x, i) => { const w = x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''); return i || q.cap || names.test(w) ? w : w[0].toLowerCase() + w.slice(1); }).filter(Boolean);
      let all = mixUp([...words, ...(q.extra || [])]);
      if (all.join(' ') === words.join(' ')) all = all.reverse();
      t.words = words;
      t.u.innerHTML = `<div class="tn-bl" lang="en" aria-label="Твоё предложение"><i class="gho"></i></div>`;
      t.a.innerHTML = `<div class="tn-bk" lang="en">${all.map(w => `<span class="tn-bs"><button class="tn-ch" type="button">${esc(w)}</button></span>`).join('')}</div>`;
      const size = () => { for (const s of t.a.querySelectorAll('.tn-bs')) { const b = s._b || (s._b = s.firstChild); b._home = s; if (b.parentElement === s) { s.style.width = ''; s.style.width = Math.ceil(b.getBoundingClientRect().width) + 'px'; } } };
      size();
      if (document.fonts) document.fonts.ready.then(size);
      t.a.onclick = t.u.onclick = e => { const b = e.target.closest('.tn-ch'); if (b && !t.fin && !b.disabled) this.put(t, b); };
      this.ghost(t);
    },
    // the word flies from the bank into the sentence and grows to its size, or goes back
    put(t, b) {
      const line = $('.tn-bl', t.u), all = [...t.box.querySelectorAll('.tn-ch')], at = x => { const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, f: parseFloat(getComputedStyle(x).fontSize) }; }, was = new Map(all.map(x => [x, at(x)]));
      t.clear();
      t.w.classList.add('past');
      if (b.parentElement === line) b._home.append(b); else $('.gho', line).before(b);
      for (const x of all) { const p = was.get(x), n = at(x), dx = p.x - n.x, dy = p.y - n.y; if (Math.abs(dx) + Math.abs(dy) > 1) move(x, [{ transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${(p.f / n.f).toFixed(3)})` }, { transform: 'none' }], { duration: x === b ? 480 : 340 }); }
      this.ghost(t);
      t.paint();
    },
    ready: t => t.u.querySelectorAll('.tn-ch').length > 1,
    any: t => !!$('.tn-ch', t.u),
    value: t => [...t.u.querySelectorAll('.tn-ch')].map(b => b.textContent).join(' '),
    // while the right answer is copied, the words that are still missing stand dimly behind the ones already put
    ghost(t) { const g = $('.gho', t.u), n = t.u.querySelectorAll('.tn-ch').length; if (!g) return; const x = t.st === 'copy' ? t.words.slice(n).join(' ') : ''; g.textContent = t.st === 'copy' && !n ? x[0].toUpperCase() + x.slice(1) : x; },
    mark(t, r) {
      let at = 0;
      for (const b of t.u.querySelectorAll('.tn-ch')) { const n = b.textContent.length, m = r.marks.find(x => x.a < at + n && x.b > at && x.m === 'wave') ? 'wave' : r.marks.find(x => x.m !== 'wave' && x.b >= at && x.b <= at + 1) ? 'ins' : ''; if (m) { b.classList.add('bad'); b.dataset.m = m; if (m === 'wave') move(b, [{ transform: 'none' }, { transform: 'translate3d(-4px,0,0)' }, { transform: 'translate3d(3px,0,0)' }, { transform: 'none' }], { duration: 300, easing: 'ease-in-out' }); } at += n + 1; }
    },
    clear(t) { for (const b of t.u.querySelectorAll('.bad')) { b.classList.remove('bad'); delete b.dataset.m; } },
    empty(t) { for (const b of t.u.querySelectorAll('.tn-ch')) { b.disabled = false; b._home.append(b); } this.ghost(t); }
  },
  // words and meanings joined by a line: a warm-up, nothing is counted
  pairs: {
    own: true,
    kick: () => 'Соедини слова и значения.',
    ask: () => 'Соедини слова и значения',
    mount(t, q) {
      const L = q.list, R = mixUp(L.map((x, i) => i)), one = (x, i, k) => `<button class="pj" type="button" data-${k}="${i}"${k === 'l' ? ' lang="en"' : ''}><span>${k === 'l' ? esc(x) : txt(x)}</span><i></i></button>`;
      t.u.innerHTML = `<div class="pjs"><svg class="pj-s" aria-hidden="true"></svg><div>${L.map((x, i) => one(x.en, i, 'l')).join('')}</div><div>${R.map(i => one(L[i].ru, i, 'r')).join('')}</div></div>`;
      const box = $('.pjs', t.u), svg = $('.pj-s', box);
      let on = null, live = null, from = null;
      const dot = b => { const r = $('i', b).getBoundingClientRect(), o = box.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
      const path = (a, b, k) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), m = (a[0] + b[0]) / 2; p.setAttribute('d', `M${a[0].toFixed(1)} ${a[1].toFixed(1)}C${m.toFixed(1)} ${a[1].toFixed(1)} ${m.toFixed(1)} ${b[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`); p.setAttribute('class', k); p.setAttribute('pathLength', '1'); svg.append(p); return p; };
      const pick = b => { if (on) on.classList.remove('on'); on = b; if (b) b.classList.add('on'); }, isL = b => b.dataset.l != null, id = b => b.dataset.l != null ? b.dataset.l : b.dataset.r;
      const join = (a, b) => {
        const [l, r] = isL(a) ? [a, b] : [b, a], ok = id(l) === id(r), p = path(dot(l), dot(r), ok ? 'ok' : 'no');
        pick(null);
        if (!ok) { for (const x of [l, r]) move(x, [{ transform: 'none' }, { transform: 'translate3d(-5px,0,0)' }, { transform: 'translate3d(4px,0,0)' }, { transform: 'none' }], { duration: 320, easing: 'ease-in-out' }); setTimeout(() => p.remove(), 620); return; }
        l._to = r;
        for (const x of [l, r]) { x.classList.add('ok'); x.disabled = true; }
        if (!box.querySelector('.pj:not(.ok)')) setTimeout(() => { if (t.q === q) t.right(true, 'Теперь вспомни их по одному.', '', r); }, calmMotion() ? 0 : 420);
      };
      box.onpointerdown = e => { const b = e.target.closest('.pj:not(.ok)'); if (!b) return; if (e.pointerType !== 'mouse') e.preventDefault(); from = b; if (on && on !== b && isL(on) !== isL(b)) { join(on, b); from = null; } else pick(b); };
      box.onpointermove = e => { if (!from || !e.buttons) return; const o = box.getBoundingClientRect(), a = dot(from), b = [e.clientX - o.left, e.clientY - o.top]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 26 && !live) return; if (live) live.remove(); live = path(a, b, 'live'); };
      const up = e => { if (live) { live.remove(); live = null; const h = document.elementFromPoint(e.clientX, e.clientY), b = h && h.closest('.pj:not(.ok)'); if (from && b && isL(b) !== isL(from)) join(from, b); else pick(null); } from = null; };
      box.onpointerup = up;
      box.onpointercancel = up;
      box.onkeydown = e => { const b = e.target.closest('.pj:not(.ok)'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); e.stopPropagation(); if (on && on !== b && isL(on) !== isL(b)) join(on, b); else pick(b); };
      const ro = new ResizeObserver(() => { for (const p of svg.querySelectorAll('.ok')) p.remove(); for (const l of box.querySelectorAll('.pj.ok[data-l]')) if (l._to) path(dot(l), dot(l._to), 'ok still'); });
      ro.observe(box);
      t.off.push(() => ro.disconnect());
    },
    ready: () => false
  },
  // A text with places to fill: {right answer|clue}. One place is open at a time, what is typed is seen in the text at once
  gaps: {
    field: true,
    kick: q => q.ask || 'Впиши пропущенное слово.',
    mount(t, q) {
      q._g = [];
      q._c = [];
      const line = x => x.replace(/"([^"]*)"/g, '“$1”').split(/(\{[^{}]*\})/).map((y, i) => { if (!(i % 2)) return esc(y); const [a, c = ''] = y.slice(1, -1).split('|'), n = q._g.push(a.trim()) - 1; q._c.push(c.trim()); return `<button class="gp" type="button" data-g="${n}" aria-label="Пропуск ${n + 1}"><span></span></button>`; }).join('');
      t.u.innerHTML = `<div class="gs${q.lines.length === 1 ? ' one' : ''}" lang="en">${q.lines.map(x => `<p>${line(x)}</p>`).join('')}</div>`;
      t.d.prepend(t.w);
      t.gaps = [...t.u.querySelectorAll('.gp')];
      t.bad = q._g.map(() => 0);
      t.hlp = q._g.map(() => 0);
      t.txt = q._g.map(() => '');
      (q.done || []).forEach((v, i) => { if (v && t.gaps[i]) this.fill(t, i, q._g[i].split('/')[0].trim()); });
      t.u.onclick = e => { const b = e.target.closest('.gp:not(.ok)'); if (b && t.st !== 'ok') { this.open(t, q, Number(b.dataset.g)); t.t.focus({ preventScroll: true }); } };
      const first = t.gaps.findIndex(b => !b.classList.contains('ok'));
      if (first >= 0) this.open(t, q, first, true);
    },
    fill(t, i, x) { const b = t.gaps[i]; b.classList.remove('now', 'bad'); b.classList.add('ok'); b.firstChild.textContent = x; b.disabled = true; },
    open(t, q, n, first) {
      const was = t.g;
      if (was != null && t.gaps[was] && !t.gaps[was].classList.contains('ok')) { t.txt[was] = t.t.value; t.gaps[was].firstChild.textContent = t.t.value; }
      t.g = n;
      t.gaps.forEach((b, i) => b.classList.toggle('now', i === n));
      t.u.querySelectorAll('.gs p').forEach(p => { p.classList.toggle('on', p.contains(t.gaps[n])); p.classList.toggle('done', !$('.gp:not(.ok)', p) && (!!$('.gp', p) || !!(p.compareDocumentPosition(t.gaps[n]) & 4))); });
      const c = q._c[n], b = t.gaps[n];
      Object.assign(t, { st: 'ask', tries: t.bad[n], helped: t.hlp[n], ink: b.firstChild, was: '', mid: false, sample: '', lost: [], ph: c });
      t.unhelp(true);
      t.clear();
      t.t.value = t.txt[n] || '';
      t.line(true);
      t.say(c ? `Поставь «${c}» в нужную форму.` : this.kick(q));
      t.o.count(t.gaps.filter(x => x.classList.contains('ok')).length, t.gaps.length, 0, q);
      t.paint();
      const m = t.m, y = topIn(b, m);
      // the field itself is not seen, but it stands at the place: the browser of a phone keeps what it writes in sight
      t.f.classList.add('ov');
      t.f.style.top = topIn(b, t.c) + 'px';
      m.scrollTo({ top: Math.max(0, y - m.clientHeight * 0.42), behavior: first || calmMotion() ? 'instant' : 'smooth' });
    },
    mark(t) { t.gaps[t.g].classList.add('bad'); },
    clear(t) { if (t.gaps && t.gaps[t.g]) t.gaps[t.g].classList.remove('bad'); },
    forms: (t, q) => q._g[t.g].split('/').map(x => x.trim()),
    // the place is filled: on to the next one, or the text is ready
    done(t, q, r) {
      const n = t.g, how = t.bad[n] || t.hlp[n] > 1 ? 2 : 1;
      this.fill(t, n, r.right);
      t.txt[n] = '';
      move(t.gaps[n], [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      if (t.o.gap) t.o.gap(n, how, t);
      const left = t.gaps.map((b, i) => i).filter(i => !t.gaps[i].classList.contains('ok')), next = left.find(i => i > n) ?? left[0];
      if (next == null) { t.t.value = ''; t.t.blur(); t.f.hidden = true; t.u.querySelectorAll('.gs p').forEach(p => p.classList.add('on')); t.m.scrollTo({ top: 0, behavior: calmMotion() ? 'instant' : 'smooth' }); return t.right(t.bad.every((x, i) => !x && t.hlp[i] < 2), 'Рассказ готов.', `<button class="tn-l" type="button" data-act="say" data-v="${esc(q.lines.join(' ').replace(/\{([^{}|/]+)[^{}]*\}/g, '$1'))}">Послушать целиком</button>`); }
      this.open(t, q, next);
    }
  },
  // one of several
  pick: {
    own: true,
    kick: q => q.ask || 'Что это значит?',
    mount(t, q) {
      const all = mixUp([q.right, ...q.wrong]);
      t.u.innerHTML = `<div class="opts one"${q.en2 ? ' lang="en"' : ''}>${all.map(x => `<button class="opt" type="button" data-x="${esc(x)}"><i class="opt-f"></i><span>${esc(x)}</span><i class="opt-b" aria-hidden="true">${IC.check}</i></button>`).join('')}</div>`;
      cutOpts($('.opts', t.u));
      t.u.onclick = e => {
        const b = e.target.closest('.opt');
        if (!b || t.fin || b.disabled) return;
        const ok = b.dataset.x === q.right, test = !!t.o.test;
        b.classList.add(ok ? 'right' : 'wrong');
        b.disabled = true;
        if (ok) { for (const x of t.u.querySelectorAll('.opt:not(.right)')) { x.disabled = true; x.classList.add('off'); } return t.right(!t.tries && !t.helped, null, '', b); }
        $('.opt-b', b).innerHTML = IC.x;
        if (test) { for (const x of t.u.querySelectorAll('.opt')) { x.disabled = true; if (x !== b) x.classList.add(x.dataset.x === q.right ? 'miss' : 'off'); } return t.miss(null, b.dataset.x); }
        t.tries++;
        t.say('Нет, другое. Попробуй ещё раз.', '', 'bad');
      };
    },
    ready: () => false
  },
  // A new word: it is only looked at and listened to. The word is the picture of its card, under it the translation and a sentence
  card: {
    own: true, kick: () => 'Новое слово. Послушай и повтори вслух.',
    mount(t, q) {
      t.u.innerHTML = `<div class="crd"><p class="crd-l">${/ – /.test(q.en) ? 'Новая пара' : /\S \S/.test(q.en.replace(/^(?:to|an?|the) /i, '')) ? 'Новое выражение' : 'Новое слово'}</p><p class="crd-w" lang="en"><span>${esc(q.en)}</span>${sayBtn(q.en)}</p><p class="crd-t">${txt(q.ru)}</p>${q.ex ? `<p class="crd-x" lang="en">${withWord(q.ex, q.en)}</p>` : ''}</div>`;
      t.a.innerHTML = q.known ? '<button class="crd-k" type="button" data-act="tn-know">Уже знаю</button>' : '';
      Say.say(q.en);
      t.right(true, '');
    },
    ready: () => true
  }
};

// what is still to be written while a shown answer is copied: whole words are counted, so a slip in one of them moves nothing
const restOf = (x, v) => { const A = x.split(' '), B = v.split(' '), n = B.length - 1; return n < A.length ? A[n].slice(B[n].length) + A.slice(n + 1).map(w => ' ' + w).join('') : ''; };
// what is said small above the question
const labelOf = q => q.label || (q.k === 'fix' ? q.ask || 'Так прозвучало на уроке' : q.k === 'pick' ? q.ask || 'Что это значит?' : { type: 'Напиши по-английски', build: 'Собери фразу', ear: 'Послушай и запиши', trans: 'Переведи', pairs: 'Разминка', gaps: 'Впиши слова' }[q.k] || '');
const tallest = { w: 0, h: 0 };
class Trainer {
  // sc: the scene; o.step(q, how, this): 1 right at once, 2 with help, 3 it will come back; o.gap(i, how): one place of a text;
  // o.count(done, all, again, q); o.end(). o.whole: new words and pairs are counted too. o.test: there is one attempt and no help, how is 1 or 0; 'back': what was wrong is asked again at the end
  constructor(sc, list, o) {
    this.sc = sc;
    this.o = o;
    this.list = list.slice();
    this.all = list.filter(q => this.counts(q)).length + (o.before || 0);
    this.n = o.before || 0;
    this.off = [];
    this.box = sc.put(cardHTML(sc.pic, '<p class="tn-k"></p><div class="tn-q"></div>', `<div class="tn-u"></div>${lineHTML}<div class="tn-w" role="status"></div>`, `<div class="tn-a"></div>${barHTML}`), 'task');
    for (const [k, s] of [['card', '.tn-x'], ['pic', '.tn-p'], ['side', '.tn-t'], ['y', '.tn-y'], ['m', '.tn-m'], ['c', '.tn-o'], ['k', '.tn-k'], ['h', '.tn-q'], ['u', '.tn-u'], ['w', '.tn-w'], ['d', '.tn-d'], ['a', '.tn-a'], ['b', '.hb'], ['f', '.tf'], ['mir', '.tf-m'], ['t', 'textarea'], ['hp', '.hp'], ['ask_', '.hp-q'], ['go_', '.tn-go'], ['help_', '.tn-h'], ['as_', '.tn-as']]) this[k] = $(s, this.box);
    // the keyboard of a phone stays open: the buttons do not take the focus away from the field
    this.box.addEventListener('mousedown', e => { if (e.target.closest('button') && /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) e.preventDefault(); });
    this.go_.addEventListener('click', () => this.asking ? this.ask() : this.go());
    this.help_.addEventListener('click', () => this.asking ? this.askOff() : this.help());
    this.hp.addEventListener('click', e => { if (e.target.closest('.hp-x')) this.unhelp(); });
    this.as_.addEventListener('click', () => this.askOn());
    this.ask_.addEventListener('submit', e => { e.preventDefault(); this.ask(); });
    $('input', this.ask_).addEventListener('input', () => this.paint());
    this.t.addEventListener('beforeinput', e => { if (this.fin) e.preventDefault(); });
    this.t.addEventListener('input', () => { if (/\n/.test(this.t.value)) this.t.value = this.t.value.replace(/\s*\n\s*/g, ' '); this.clear(); this.w.classList.add('past'); if (this.t.value.length > 14 || this.long) { this.long = this.t.value.length > 14; this.scale(); } this.line(); this.paint(); });
    for (const e of ['focus', 'blur']) this.t.addEventListener(e, () => { this.box.classList.toggle('foc', e === 'focus'); });
    // the caret has been moved by a tap or an arrow
    this.moved = () => { if (document.activeElement === this.t && !this.fin && this.t.selectionEnd !== this.at) this.line(true); };
    document.addEventListener('selectionchange', this.moved);
    this.t.addEventListener('keyup', this.moved);
    // a tap anywhere on the lines is a tap into the answer
    this.m.addEventListener('click', e => { if (!e.target.closest('button,textarea,[role=button]') && this.field && !this.fin && !this.asking) this.t.focus({ preventScroll: true }); });
    this.key = e => {
      // the options answer to their numbers
      if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !this.field && this.box.isConnected && !this.fin) { const x = this.u.querySelectorAll('.opt')[e.key - 1]; if (x) return void x.click(); }
      if (e.key !== 'Enter' || e.isComposing || e.shiftKey || !this.box.isConnected || ($('#veil') && !$('#veil').hidden) || e.target.closest('.hp-q') || (e.target.closest('button') && !e.target.closest('.tn-go'))) return;
      e.preventDefault();
      if (!e.repeat) this.go();
    };
    document.addEventListener('keydown', this.key);
    this.size = () => { this.scale(); for (const x of this.box.querySelectorAll('[data-pen]')) if (x._drawn) Pen.draw(x); cutOpts($('.opts', this.u)); tails(this.m); };
    window.addEventListener('resize', this.size);
    this.m.addEventListener('scroll', () => tails(this.m), { passive: true });
    if (document.fonts) document.fonts.ready.then(() => { if (this.box.isConnected) this.size(); });
    trainerNow = this;
    this.show(true);
  }
  stop() { document.removeEventListener('keydown', this.key); document.removeEventListener('selectionchange', this.moved); window.removeEventListener('resize', this.size); this.off.splice(0).forEach(f => f()); closeDeck(); Say.stop(); this.sc.mode('wait'); }
  get kind() { return ASK[this.q.k]; }
  counts(q) { return !!this.o.whole || (q.k !== 'pairs' && q.k !== 'card'); }
  // there is nothing more to do here: it is right, or in a test wrong
  get fin() { return this.st === 'ok' || this.st === 'no' || this.st === 'read'; }
  // the answer is typed
  get field() { return !this.kind || !!this.kind.field; }
  forms() { const q = this.q; return this.kind && this.kind.forms ? this.kind.forms(this, q) : q.word ? [...wordForms(q.en), ...(q.also || [])] : [q.en, ...(q.also || [])]; }
  show(first) {
    const was = first || !this.list[0] ? null : this.leave(), q = this.q = this.list[0];
    if (!q) { this.stop(); return void this.o.end(); }
    if (q.pic && q.pic !== this.sc.pic) this.face(q.pic);
    this.off.splice(0).forEach(f => f());
    Object.assign(this, { st: 'ask', tries: 0, helped: 0, said: '', g: null, gaps: null, was: '', sample: '', lost: [], mk: null, mid: false, ink: this.mir, slid: false, ph: q.ph || (q.k === 'ear' ? 'что слышно' : q.k === 'fix' ? 'как правильно' : 'ответ') });
    for (const x of [this.a, this.u]) { x.onclick = x.oninput = x.onkeydown = null; x.innerHTML = ''; }
    this.t.value = '';
    this.unhelp(true);
    this.f.className = 'tf';
    this.mir.setAttribute('aria-hidden', 'true');
    this.f.removeAttribute('style');
    if (this.f._pen) this.f._pen.innerHTML = '';
    this.f.hidden = !this.field;
    // what is said about the answer stands under it; beside a long text it stands by the buttons (gaps)
    this.c.append(this.w);
    this.box.classList.add('quick');
    this.box.dataset.k = q.k;
    this.k.textContent = labelOf(q);
    this.h.innerHTML = this.asks(q);
    // how many cards still wait under this one
    this.box.dataset.left = String(Math.min(2, this.list.length - 1));
    this.m.scrollTop = 0;
    this.o.count(this.n, this.all, q.again || 0, q);
    this.say('');
    this.scale();
    if (this.kind) this.kind.mount(this, q); else { if (q.k === 'ear') this.hear('first'); if (q.tiles) this.tiles(); }
    if (this.field) this.line(true);
    this.paint();
    void this.h.offsetWidth;
    this.box.classList.remove('quick');
    this.sc.settle();
    tails(this.m);
    if (this.field) this.t.focus({ preventScroll: true }); else if (document.activeElement === this.t) this.t.blur();
    if (was) this.arrive();
  }
  // what is asked turns over: on its other side is what the answer was about
  turn(k, h) {
    const q = this.q, put = () => { this.k.textContent = k; this.h.innerHTML = h; this.scale(); const p = $('[data-pen]', this.h); if (p) setTimeout(() => { if (this.q === q && p.isConnected) Pen.draw(p, true); }, calmMotion() ? 0 : 300); }, a = move(this.side, [{ transform: 'none' }, { transform: 'rotateX(-88deg)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    if (!a) return put();
    a.finished.then(() => { if (this.q !== q || this.st !== 'ok') return a.cancel(); put(); a.cancel(); move(this.side, [{ transform: 'rotateX(88deg)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.3,1)' }); }, () => {});
  }
  // in a test every kind of question has its own picture and colour
  face(id) {
    this.sc.part(id);
    this.box.dataset.p = id;
    for (const x of this.card.querySelectorAll('.art')) { x.outerHTML = artHTML(id); }
    if (seenPics.has(id)) for (const x of this.card.querySelectorAll('.art img')) x.classList.add('on');
  }
  // The card that is done flies away, the next one rises from under it. It leaves with its own colours and in the state it was in
  leave() {
    if (calmMotion()) return false;
    const w = document.createElement('div'), g = this.card.cloneNode(true), t = $('textarea', g);
    if (t) t.remove();
    w.className = [...this.box.classList].filter(x => !/^(?:quick|foc|flying|asks)$/.test(x)).join(' ') + ' out';
    w.style.cssText = this.box.style.cssText;
    Object.assign(w.dataset, { p: this.box.dataset.p, st: this.box.dataset.st, k: this.box.dataset.k });
    w.inert = true;
    w.setAttribute('aria-hidden', 'true');
    w.append(g);
    $('.tn-m', g).scrollTop = this.m.scrollTop;
    this.box.after(w);
    const a = move(g, [{ transform: 'none' }, { transform: 'translate3d(-118%,-2%,0) rotate(-8deg)' }], { duration: 460, easing: 'cubic-bezier(.45,0,.8,.5)', fill: 'forwards' }), off = () => w.remove();
    if (a) a.finished.then(off, off); else off();
    return true;
  }
  arrive() {
    move(this.card, [{ transform: 'translate3d(0,16px,0) scale(.93)' }, { transform: 'none' }], { duration: 560, delay: 90, fill: 'backwards' });
    [this.k, this.h, this.u, this.f, this.w, this.a].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 190 + i * 34, fill: 'backwards' }));
  }
  // the question itself: one large line
  asks(q) {
    if (q.html) return q.html;
    if (q.k === 'ear') return playerHTML('ear', 'Прослушать фразу', q.en, `<button class="mt-s" type="button" data-act="ear" data-v="slow" aria-label="Медленнее">0,6×</button>`);
    if (q.k === 'pairs') return '<p class="tp">Соедини слова и\u00a0значения</p>';
    if (q.k === 'card') return '';
    const en = q.k === 'fix' || (q.show && !q.en2), x = q.k === 'gaps' ? q.title || 'История' : q.show || (q.k === 'fix' ? q.said : q.ru) || (q.k === 'build' ? 'Собери предложение' : '');
    return x ? `<p class="tp"${en ? ' lang="en"' : ''}${q.k === 'fix' ? ' data-pen' : ''}><span>${en ? esc(x) : txt(x)}</span>${q.show && en ? sayBtn(q.show) : ''}</p>` : '';
  }
  // The letters are as large as their half of the card allows. A phone counts with its keyboard from the beginning, so
  // nothing changes its size when the keyboard opens
  scale() {
    const q = this.q, W = this.c.clientWidth, w = this.h.clientWidth;
    if (!q || !W || !w) return;
    // the height of the screen without its keyboard: some browsers make the whole page lower when it opens
    if (tallest.w !== innerWidth) { tallest.w = innerWidth; tallest.h = 0; }
    const L = tallest.h = Math.max(tallest.h, document.documentElement.clientHeight), side = sideNow(), kb = this.field && !mouse() && !side;
    const fit = (x, W, H, hi, lo) => { const L = String(x).split('\n').map(textWide), b = Math.max(1, ...String(x).split(/[ \n]+/).map(textWide)); let f = hi; while (f > lo && (L.reduce((n, a) => n + Math.ceil(a * f / (W * 0.95)), 0) * f * 1.16 > H || b * f > W)) f -= 0.5; return f; };
    const low = side && this.card.clientHeight < 330, A = q.wide || ($('.tp', this.h) || {}).textContent || '', room = side ? this.card.clientHeight * 0.5 : kb ? Math.max(64, Math.min(250, L * 0.145)) : 110;
    if (A) this.box.style.setProperty('--fq', fit(A, w - (q.k === 'trans' ? 36 : 0), room, Math.min(low ? 34 : side ? 58 : 40, w / 7), side ? 24 : 21) + 'px');
    // the word of a card takes the place it is given: on one line, a phrase on two or three
    if (q.k === 'card') this.box.style.setProperty('--fw', fit(q.en, W - (side ? 74 : 62), low ? 60 : side ? this.card.clientHeight * 0.3 : 150, low ? 44 : side ? 104 : 68, 26) + 'px');
    const own = this.kind && this.kind.own, B = own || q.k === 'gaps' || q.k === 'build' ? '' : this.forms()[0];
    // a long answer of one's own gets smaller letters too
    const C = B && this.t.value.length > B.length ? this.t.value : B;
    this.box.style.setProperty('--f', (q.k === 'gaps' ? Math.min(side ? 30 : 24, W / 13) : q.k === 'build' ? Math.min(low ? 18 : side ? 26 : 22, W / 13) : B ? fit(C, W - (q.k === 'trans' ? 36 : 0), side ? this.y.clientHeight * (low ? 0.32 : 0.45) : 92, Math.min(low ? 28 : side ? 44 : 34, W / 8.6), 20) : 24).toFixed(1) + 'px');
  }
  // listening. A browser without voices shows the sentence for a moment instead: it is written from memory
  hear(how = '') {
    const q = this.q, el = $('.mt', this.h), rate = how === 'slow' ? 0.62 : 0.94, quiet = () => { playerSet($('.mt', this.h), false, 1); this.sc.mode('wait'); };
    if (!how && el && el.dataset.on === 'true') { Say.stop(); this.sc.mode('wait'); return playerSet(el, false); }
    const len = q.en.length / 13.5 / rate + 0.35;
    Say.say(q.en, rate, quiet).then(ok => {
      if (this.q !== q || !this.box.isConnected) return;
      // the wave moves with the voice: the browser does not let its sound be measured, so the rhythm is made up
      if (ok) { const from = performance.now(); return playerSet($('.mt', this.h), !!Say.u, () => { const s = (performance.now() - from) / 1000; this.sc.mode('talk', 0.12 + 0.5 * Math.abs(Math.sin(s * 7.3) * Math.sin(s * 2.9 + 0.8))); return Math.min(0.97, s / len); }); }
      const e = $('.mt', this.h);
      if (!e) return;
      this.say('Запомни фразу и напиши её по памяти.', this.moreBtn('look', 'Показать ещё раз'));
      e.outerHTML = `<p class="tp mem" lang="en">${esc(q.en)}</p>`;
      this.scale();
      this.look();
    });
  }
  moreBtn(v, x) { return `<button class="tn-l" type="button" data-act="ear" data-v="${v}">${x}</button>`; }
  look() { const m = $('.mem', this.h); if (!m) return; m.classList.remove('gone'); clearTimeout(this.memT); this.memT = setTimeout(() => m.classList.add('gone'), 1200 + this.q.en.length * 75); }
  // The typed text as the page draws it. New letters light up, the caret glides to its place and stands still while one writes.
  // fresh: everything is drawn anew
  line(fresh) {
    const v = this.t.value, box = this.ink, was = this.was, at = this.at = document.activeElement === this.t ? this.t.selectionEnd : v.length, c = $('.crt', box), from = c ? c.getBoundingClientRect() : null;
    if (!fresh && c && !this.mk && !this.mid && at === v.length && v.length > was.length && v.startsWith(was)) { const s = document.createElement('i'); s.className = 'fresh'; s.textContent = v.slice(was.length); c.before(s); }
    else {
      const cut = (a, b) => at > a && at <= b ? `${esc(v.slice(a, at))}${CRT}${esc(v.slice(at, b))}` : esc(v.slice(a, b));
      let h = at ? '' : CRT, i = 0;
      for (const m of (this.mk || []).slice().sort((x, y) => x.a - y.a)) { if (m.a < i) continue; const e = Math.min(v.length, m.b); h += `${cut(i, m.a)}<span class="mrk" data-m="${m.m}">${cut(m.a, e) || '&nbsp;'}</span>`; i = Math.max(i, e); }
      box.innerHTML = `${h}${cut(i, v.length)}<i class="gho"></i>`;
    }
    this.was = v;
    this.mid = at < v.length;
    const gh = $('.gho', box), rest = this.sample ? restOf(this.sample, v) : v ? '' : this.ph;
    if (this.sample && rest) { const o = this.sample.length - rest.length; let h = '', i = 0; for (const x of this.lost) { const a = Math.max(i, x.a - o), b = x.b - o; if (b <= a) continue; h += `${esc(rest.slice(i, a))}<b>${esc(rest.slice(a, b))}</b>`; i = b; } gh.innerHTML = h + esc(rest.slice(i)); } else gh.textContent = rest;
    const n = $('.crt', box), r = n.getBoundingClientRect(), dx = from ? from.left - r.left : 0;
    for (const a of n.firstChild.getAnimations ? n.firstChild.getAnimations() : []) if (a.animationName) a.currentTime = 0;
    if (from && Math.abs(from.top - r.top) < 4 && Math.abs(dx) > 0.5) move(n.firstChild, [{ transform: `translate3d(${dx.toFixed(1)}px,0,0)` }, { transform: 'none' }], { duration: 110, easing: 'ease-out' });
  }
  marks(list) { this.mk = list; this.line(true); Pen.draw(this.f, true); }
  clear() { this.mk = null; if (this.f._pen) this.f._pen.innerHTML = ''; this.f._drawn = false; if (this.kind && this.kind.clear) this.kind.clear(this); }
  // a word about the answer, small, under it
  say(x, more = '', k = '') {
    const had = this.w.childElementCount;
    this.w.dataset.k = k;
    this.w.classList.remove('past');
    this.w.innerHTML = `${x ? `<p>${txt(x)}</p>` : ''}${more}`;
    if (x || more || had) [...this.w.children].forEach((e, i) => move(e, [{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 90, fill: 'backwards' }));
  }
  paint() {
    const q = this.q, fin = this.fin, own = !!(this.kind && this.kind.own), val = this.field ? !!this.t.value.trim() : !!(this.kind.any && this.kind.any(this)), can = this.asking ? !!$('input', this.ask_).value.trim() && !this.busyAsk : fin || (this.field ? val : this.kind.ready(this, q));
    // options may stand in another way when it is answered: their outlines follow
    if (this.box.dataset.st !== this.st) { this.box.dataset.st = this.st; cutOpts($('.opts', this.u)); }
    this.go_.disabled = !can;
    // a question that is answered by a tap shows its button only when it is done
    this.go_.classList.toggle('no', own && !fin);
    goPut(this.go_, fin ? 'next' : 'ask', this.asking ? 'Спросить' : q.k === 'card' || (q.k === 'rule' && !q.all) ? 'Понятно' : fin ? (this.list.length > 1 || this.willCome ? 'Дальше' : this.o.last || 'Дальше') : 'Проверить');
    const off = own || fin || this.st === 'copy' || !!this.o.test;
    this.b.inert = off;
    this.b.classList.toggle('no', off);
    $('span', this.help_).textContent = this.asking ? 'Назад' : !this.hon ? 'Подсказка' : this.hs < this.hints.length ? 'Понятнее' : 'Показать ответ';
    this.as_.hidden = !this.hon || !!this.asking;
  }
  go() {
    if (this.busy || this.go_.disabled) return;
    if (this.fin) { this.list.shift(); if (this.willCome) this.list.push(this.willCome); this.willCome = null; return this.show(); }
    const q = this.q, copy = this.st === 'copy', r = nearest(this.field ? this.t.value : this.kind.value(this), this.forms()), mark = () => { if (this.kind && this.kind.mark) this.kind.mark(this, r); else this.marks(r.marks); };
    this.clear();
    if (r.ok) return this.kind && this.kind.done ? this.kind.done(this, q, r) : this.right(!this.tries && !this.helped);
    // in a test there is one attempt. A slip of the finger is no mistake, unless the letters are what is asked for
    if (this.o.test) { if (!r.slip || q.strict) return this.miss(r); this.slid = true; return this.right(true, 'Верно. Опечатка исправлена.'); }
    // the shown answer has been copied with a slip: the place is marked, nothing begins anew
    if (copy) { mark(); this.nudge(); return void this.say('Почти. Сверь отмеченное место.', '', 'bad'); }
    if (!r.slip) { this.tries++; if (this.bad && this.g != null) this.bad[this.g]++; }
    this.unhelp();
    // the place of the mistake first, then the right answer: it is written by the student in any case
    if (this.tries > 1) return this.reveal(r);
    this.st = 'try';
    mark();
    this.nudge();
    this.say(faultText(r, (q.word || q.k === 'gaps') && isWord(this.forms()[0]) && isWord(this.field ? this.t.value : '')), q.free ? '<button class="tn-l" type="button" data-act="mine-ok">Мой вариант тоже верный</button>' : '', 'bad');
    this.paint();
  }
  nudge() { move(this.q.k === 'gaps' ? this.ink : this.field ? this.f : this.u, [{ transform: 'none' }, { transform: 'translate3d(-7px,0,0)' }, { transform: 'translate3d(5px,0,0)' }, { transform: 'translate3d(-2px,0,0)' }, { transform: 'none' }], { duration: 380, easing: 'ease-in-out' }); }
  // the right answer comes dimly into the line, and the student writes it over: what was wrong in it is brighter
  reveal(r) {
    const q = this.q, val = this.field ? this.t.value : this.kind.value ? this.kind.value(this) : '';
    if (!r) r = nearest(val, this.forms());
    this.said = this.said || val;
    this.st = 'copy';
    this.clear();
    this.unhelp();
    this.closeTiles();
    this.sample = q.word || q.k === 'gaps' ? this.forms()[0] : r.right;
    this.lost = val.trim() && !q.word && q.k !== 'gaps' ? r.lost.filter(x => this.sample.slice(x.a, x.b) === x.w) : [];
    this.say(q.note && q.k !== 'fix' ? q.note : this.field ? `Напиши ${q.word || q.k === 'gaps' ? 'слово поверх: так оно' : 'фразу поверх: так она'} лучше запомнится.` : 'Собери так же.');
    if (this.field) { this.t.value = ''; this.line(true); move($('.gho', this.ink), [{ opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)' }], { duration: 620 }); this.t.focus({ preventScroll: true }); } else this.kind.empty(this);
    this.paint();
    this.sc.settle();
  }
  // A test, and the answer is wrong. It stays as it was given with its mistakes marked, under it stands how it should be and why
  miss(r, said = '') {
    const q = this.q, back = this.o.test === 'back' && (q.again || 0) < 2;
    this.said = said || (this.field ? this.t.value.trim() : this.kind && this.kind.value ? this.kind.value(this) : '');
    this.tries = 1;
    this.st = 'no';
    if (r) { if (this.kind && this.kind.mark) this.kind.mark(this, r); else this.marks(r.marks); this.nudge(); }
    if (this.field) { this.f.classList.add('ok'); this.t.blur(); }
    if (q.k === 'ear') Say.stop();
    if (q.close) q.close(this);
    this.say('', `${q.best ? q.best(r) : ''}${q.tip ? `<p>${txt(q.tip)}</p>` : ''}`, 'no');
    this.willCome = back ? { ...q, again: (q.again || 0) + 1 } : null;
    if (!q.again) this.n++;
    this.o.step(q, 0, this);
    this.paint();
    this.sc.settle();
    if (mouse()) this.go_.focus({ preventScroll: true });
  }
  // clean: at once and without help; x: what to say instead of the usual words; from: what was pressed, if not the button
  right(clean, x = null, more = '', from = null) {
    const q = this.q, back = !clean && !q.once && q.k !== 'gaps' && (this.tries > 0 || this.helped > 1) && (q.again || 0) < 2, spk = q.html ? '' : sayBtn(q.en);
    this.st = 'ok';
    this.closeTiles();
    this.unhelp();
    // the line is finished: a tick is drawn behind it and the sheet dissolves
    if (this.field && q.k !== 'gaps') {
      const v = q.k === 'ear' || this.slid ? q.en : this.t.value.trim(), i = v.lastIndexOf(' ') + 1;
      this.mir.innerHTML = `<span class="fin">${esc(v.slice(0, i))}<span class="nb">${esc(v.slice(i))}${YES}${spk}</span></span>`;
      this.mir.removeAttribute('aria-hidden');
      this.f.classList.add('ok');
    }
    if (q.k === 'ear') Say.stop();
    if (q.k === 'build') $('.gho', this.u).insertAdjacentHTML('beforebegin', `${YES}${spk}`);
    if (q.k !== 'card') this.sc.flood(from || this.go_);
    if (x != null) this.say(x, more, 'ok');
    else {
      // the example of a word, or another good way to say it
      const other = q.free && !weigh(this.t.value, q.en).ok, line = y => `<p class="tn-e" lang="en">${y}</p>`;
      this.say(back ? 'Верно. Вернёмся к этому ещё раз.' : clean && q.again ? 'Теперь верно.' : '', other ? line(`<span lang="ru">Можно и так: </span>${esc(q.en)}`) : q.k === 'ear' && q.ru ? `<p>${txt(q.ru)}</p>` : back || q.again ? '' : '<p class="vh">Верно</p>', 'ok');
    }
    // the word is seen at work; in one's own phrase the pen crosses out what was wrong
    if (q.word && q.ex) this.turn('В разговоре', `<p class="tp" lang="en" data-pen><span>${withWord(q.ex, q.en)}</span>${sayBtn(q.ex)}</p>`);
    if (q.k === 'fix') this.wrongAt('cut');
    if (q.close) q.close(this);
    this.willCome = back ? { ...q, again: (q.again || 0) + 1, tiles: false } : null;
    if (!q.again && this.counts(q)) this.n++;
    this.o.step(q, back ? 3 : clean && !q.again ? 1 : 2, this);
    this.paint();
    this.sc.settle();
    if (!this.field && mouse()) this.go_.focus({ preventScroll: true });
  }
  // The help grows out of its button. It goes in steps: a hint, a plainer one, and only then the answer, which still has to be
  // written. A question of one's own can be asked at any step.
  help() {
    if (this.fin || this.st === 'copy') return;
    if (!this.hon) { this.hints = this.hints || hintsOf(this.q, this.g); this.hs = Math.max(this.hs || 0, 1); return this.helpPut(); }
    if (this.hs < this.hints.length) { this.hs++; return this.helpPut(); }
    this.tries = Math.max(1, this.tries);
    this.helped = 3;
    if (this.g != null && this.hlp) { this.hlp[this.g] = 3; this.bad[this.g] = Math.max(1, this.bad[this.g]); }
    this.reveal();
  }
  // everything that changes the size of the glass goes through here: it flows to its new size
  glass(f) { const g = $('.hb-f', this.b), was = glassBox(g); f(); glassTo(g, was); }
  helpPut(html) {
    const h = this.hints[this.hs - 1];
    this.helped = Math.max(this.helped, this.hs);
    if (this.g != null && this.hlp) this.hlp[this.g] = Math.max(this.hlp[this.g], this.hs);
    this.glass(() => { this.hon = true; this.box.dataset.help = 'on'; this.hp.hidden = false; this.hp.innerHTML = `<p>${html || h.x}</p><button class="hp-x" type="button" aria-label="Закрыть подсказку">${IC.x}</button>`; this.paint(); });
    move(this.hp.firstChild, [{ opacity: 0, transform: 'translate3d(0,12px,0)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 90, fill: 'backwards' });
    if (!html && h.run && !h.ran) { h.ran = true; h.run(this); }
  }
  unhelp(now) {
    if (now) { this.hs = 0; this.hints = null; }
    if (!this.hon && !this.asking) return;
    const off = () => { this.askOff(true); this.hon = false; delete this.box.dataset.help; this.hp.hidden = true; this.hp.innerHTML = ''; if (!now) this.paint(); };
    if (now) off(); else this.glass(off);
  }
  // a question of one's own is written in the glass, the answer that was begun waits
  askOn() { this.glass(() => { this.asking = true; this.box.classList.add('asks'); this.ask_.hidden = false; $('input', this.ask_).value = ''; this.paint(); }); $('input', this.ask_).focus({ preventScroll: true }); }
  askOff(quiet) { if (!this.asking) return; const f = () => { this.asking = false; this.box.classList.remove('asks'); this.ask_.hidden = true; if (!quiet) this.paint(); }; if (quiet) return f(); this.glass(f); if (this.field) this.t.focus({ preventScroll: true }); }
  // it is explained, the answer itself is not given away
  async ask() {
    const q = this.q, g = this.g, n = $('input', this.ask_), x = n.value.trim();
    if (!x || this.busyAsk) return;
    this.busyAsk = true;
    n.blur();
    this.glass(() => { this.askOff(true); this.hp.innerHTML = `<p>${thinkHTML('Думаю')}</p>`; this.paint(); });
    this.sc.mode('think');
    let r = '';
    try { r = (await askText('help', { level: S.level, task: this.kind ? this.kind.kick(q) : q.k, ru: q.ru, said: q.said, answer: q.k === 'gaps' ? `${q._g[g]} in the text: ${q.lines.join(' / ')}` : q.en, mine: this.field ? this.t.value || 'nothing' : '-', ask: x })).trim(); } catch {}
    this.busyAsk = false;
    this.sc.mode('wait');
    if (this.q !== q || this.g !== g || !this.hon) return;
    this.helpPut(r ? txt(r.replace(/[*_#`]/g, '').slice(0, 320)) : 'Сейчас не получилось ответить. Открой подсказку понятнее.');
  }
  // what the second step of help does for each kind
  wrongAt(as = '') { const p = $('.tp span', this.h), r = weigh(this.q.said, this.q.en), x = this.q.said; let at = 0, h = ''; for (const m of r.marks.slice().sort((a, b) => a.a - b.a)) { if (m.a < at) continue; if (as && m.a === m.b) continue; h += `${esc(x.slice(at, m.a))}<span class="mrk" data-m="${as || m.m}">${esc(x.slice(m.a, m.b)) || '&nbsp;'}</span>`; at = Math.max(at, m.b); } p.innerHTML = h + esc(x.slice(at)); Pen.draw(p.parentElement, true); }
  begin() { this.kind.empty(this); const n = Math.min(this.words.length - 2, Math.max(1, Math.round(this.words.length / 3))); for (const w of this.words.slice(0, n)) { const b = [...this.a.querySelectorAll('.tn-ch')].find(x => x.textContent === w); if (b) { this.kind.put(this, b); b.disabled = true; } } }
  // the letters of the word in disorder
  tiles() {
    const en = wordForms(this.q.en)[0].replace(/^(?:to|an?|the)\s+/i, ''), L = mixUp([...en].filter(c => c !== ' '));
    let d = $('.ltr', this.a);
    if (!d) { d = document.createElement('div'); d.className = 'ltr'; d.setAttribute('aria-label', 'Буквы слова'); this.a.append(d); }
    d.innerHTML = L.map(c => `<button class="ltr-b" type="button" lang="en">${esc(c)}</button>`).join('') + `<button class="ltr-b ltr-x" type="button" aria-label="Стереть букву">${IC.undo}</button>`;
    // a letter goes into the line, a space comes by itself
    d.onclick = e => {
      const b = e.target.closest('.ltr-b'), v = this.t.value;
      if (!b || this.fin) return;
      if (b.classList.contains('ltr-x')) this.t.value = v.slice(0, -1).trimEnd(); else { const n = v.length + 1; this.t.value = v + b.textContent + (en[n] === ' ' && en.slice(0, n).toLowerCase() === (v + b.textContent).toLowerCase() ? ' ' : ''); }
      this.t.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const seen = () => { const left = [...this.t.value.toLowerCase()]; for (const b of d.querySelectorAll('.ltr-b:not(.ltr-x)')) { const i = left.indexOf(b.textContent.toLowerCase()); b.disabled = i >= 0; if (i >= 0) left.splice(i, 1); } };
    this.t.addEventListener('input', seen);
    this.off.push(() => { this.t.removeEventListener('input', seen); d.remove(); });
    // the letters are tapped, so the keyboard of a phone gives them its place
    if (!mouse()) this.t.blur();
    this.t.value = '';
    this.clear();
    this.say('');
    this.line(true);
    seen();
    this.paint();
    letterFall([...d.querySelectorAll('.ltr-b:not(.ltr-x)')], 150);
  }
  closeTiles() { const d = $('.ltr', this.a); if (d) d.remove(); }
}
Object.assign(ACT, {
  say(b, v) { Say.say(v, 0.94); move(b, [{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 420, easing: SPRING }); },
  ear(b, v) { const t = TR(); if (!t) return; if (v === 'look') t.look(); else t.hear(v || ''); },
  'tn-know'() { const t = TR(); if (t && t.fin && t.q.known) t.q.known(t); }
});
let trainerNow = null;
const TR = () => trainerNow && trainerNow.box.isConnected ? trainerNow : null;
