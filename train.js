'use strict';
// Exercises that are answered by writing. The homework and the repetition of words are made of them. One question stands on
// the screen at a time, on the same scene as the lesson. After the first mistake only its place is marked with the teacher's
// felt pen; after the second the right answer is shown and has to be written; what was not right at once comes back.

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
// a word of the dictionary: "to" and the article may be left out, "job / work" are two answers, notes in brackets are not said
function wordForms(en) {
  const out = [];
  for (const x of String(en || '').replace(/\([^)]*\)/g, ' ').split(/\s*[\/;,|]\s*/)) { const s = x.replace(/…|\.{3}/g, ' ').replace(/\s+/g, ' ').trim(); if (!s) continue; out.push(s); const cut = s.replace(/^(?:to|an?|the)\s+/i, ''); if (cut !== s && cut) out.push(cut); else if (!/\s/.test(s)) out.push('to ' + s, 'a ' + s, 'an ' + s, 'the ' + s); }
  return out.length ? out : [String(en || '')];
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
// how long a text is in the field where it will be written
function textWide(x, el) { const g = textWide.g || (textWide.g = document.createElement('canvas').getContext('2d')), s = getComputedStyle(el); g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; return g.measureText(x).width; }
// a sentence with its word under the marker, or with a gap in its place
const wordPlace = (x, en) => new RegExp(`(^|[^A-Za-z'’-])(${wordForms(en)[0].replace(/^(?:to|an?|the)\s+/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|es|d|ed|ing)?)(?![A-Za-z'’-])`, 'i').exec(x);
function withWord(x, en, gap) {
  const m = wordPlace(x, en), a = m && m.index + m[1].length;
  return m ? `${esc(x.slice(0, a))}${gap ? '<i class="tn-gap"></i>' : `<span class="mrk" data-m="hl">${esc(m[2])}</span>`}${esc(x.slice(m.index + m[0].length))}` : gap ? '' : esc(x);
}
// a player (after "Music Toggle" of SmoothUI): the ball of light is the button, the ring shows how far the sound is
const playerHTML = (act, label) => `<div class="mt" data-on="false"><button class="mt-b" type="button" data-ball data-act="${act}" aria-label="${esc(label)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="mt-k" cx="50" cy="50" r="49" pathLength="1"/></svg><span class="mt-i">${IC.play}${IC.pause}</span></button></div>`;
function playerSet(el, on, at) {
  if (!el) return;
  el.dataset.on = String(on);
  $('.mt-b', el).setAttribute('aria-pressed', String(on));
  cancelAnimationFrame(el._raf);
  const ring = $('.mt-k', el), put = k => { ring.style.strokeDashoffset = String(1 - Math.max(0, Math.min(1, k))); };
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
// The same one as in the lesson: the question is above, the light of the teacher under it, below are the words of the teacher
// and the answer. The light is an arc between the two parts, or a ball when there is something to listen to.
const topIn = (x, root) => { let y = 0; for (let e = x; e && e !== root; e = e.offsetParent) y += e.offsetTop - (e === x ? 0 : e.scrollTop); return y; };
class Stage {
  constructor(cls, t, label) {
    app.innerHTML = `<div class="screen hs ${cls}" style="${tv(t)}"><canvas class="hs-l" aria-hidden="true"></canvas><header class="c-top hs-h">${progHTML('hs-p', label)}<div class="hs-t"></div><div class="c-acts"></div></header><main class="hs-b" tabindex="-1"></main><div class="veil fix" id="veil" hidden></div></div>`;
    this.el = $('.hs');
    this.box = $('.hs-b');
    this.t = t;
    this.H = 0;
    this.orb = window.Orb ? new Orb($('.hs-l'), t.o, { mode: 'wait' }) : null;
    this.ro = new ResizeObserver(() => { if (this.el.isConnected) this.settle(); else this.ro.disconnect(); });
  }
  head(left, right, k) { $('.hs-t', this.el).innerHTML = left; $('.c-acts', this.el).innerHTML = right; this.prog(k); }
  prog(k) { setProg($('.prog', this.el), k); }
  // another picture on the same scene
  put(html, v) {
    this.el.dataset.v = v;
    this.box.innerHTML = html;
    this.box.scrollTop = 0;
    this.ro.disconnect();
    this.ro.observe(this.el);
    for (const x of this.box.querySelectorAll('[data-low],[data-ball]')) this.ro.observe(x);
    this.settle();
    return this.box.firstElementChild;
  }
  // a line more, the help, the keyboard of the phone: what stands above the change glides to its new place, and the light with it
  settle() {
    const H = this.el.clientHeight, jump = this.H !== H;
    this.H = H;
    for (const x of this.box.querySelectorAll('[data-glide]')) {
      const y = topIn(x, this.el), was = x._y;
      x._y = y;
      if (was == null || Math.abs(was - y) < 1 || !x.offsetHeight) continue;
      const on = new DOMMatrixReadOnly(getComputedStyle(x).transform).m42;
      move(x, [{ transform: `translate3d(0,${(was - y + on).toFixed(1)}px,0)` }, { transform: 'none' }], { duration: jump ? 280 : 520 });
    }
    this.light(jump);
  }
  light(now) {
    const o = this.orb, W = this.el.clientWidth, b = $('[data-ball]', this.box), low = $('[data-low]', this.box);
    if (!o || !o.ok || !W) return;
    if (b && b.offsetWidth) { const r = b.offsetWidth / 2, x = b.getBoundingClientRect(); return o.place({ x: x.left + x.width / 2 - this.el.getBoundingClientRect().left, y: topIn(b, this.el) + r, r, g: r * 1.05, b: 1, h: 0 }, now); }
    if (low) { const r = W * 3; o.place({ x: W / 2, y: topIn(low, this.el) + r, r, g: Math.min(130, 74 + W * 0.03), b: 0, h: 1 }, now); }
  }
  mode(m, lv = 0) { if (this.orb) this.orb.set(m, lv); }
  glad() { if (this.orb && this.orb.ok) this.orb.flash(); }
  // the light swells a little while the words come
  speak(n) { clearTimeout(this.sp); this.mode('talk', 0.42); this.sp = setTimeout(() => this.mode('wait'), 260 + Math.min(n, 24) * 40); }
}
// the words of the teacher light up one after another
const litHTML = (x, from = 0) => txt(x).split(' ').map((w, i) => `<span class="lw" style="--i:${Math.min(from + i, 26)}">${w}</span>`).join(' ');

// ---------- the field ----------
// The field of the lesson: dots in the colours of the teacher run along its edge with every letter. The help grows out of it.
const fieldHTML = `<div class="bx"><i class="bx-f" aria-hidden="true"></i><canvas class="bx-d" aria-hidden="true"></canvas><div class="hp" aria-live="polite" hidden></div>
  <label class="tf" data-pen><span class="vh">Твой ответ</span><span class="tf-m" aria-hidden="true"></span><textarea rows="1" lang="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Твой ответ"></textarea></label>
  <form class="hp-q" hidden><input maxlength="200" placeholder="Что непонятно?" enterkeyhint="send" autocomplete="off" aria-label="Вопрос преподавателю"></form>
  <div class="tn-b"><span class="tn-hs"><button class="tn-h" type="button">${IC.help}<span>Подсказка</span></button><button class="tn-h tn-as" type="button" hidden><span>Спросить</span></button></span><button class="tn-go" type="button" data-w="ask"><i class="go-f" aria-hidden="true"></i><span></span>${IC.send}${IC.arrow}</button></div></div>`;
// the round button opens into a pill with a word, or closes again
function goPut(b, w, x) {
  const s = $('span', b), was = b.offsetWidth;
  b.setAttribute('aria-label', x);
  if (b.dataset.w === w && (w === 'ask' || s.textContent === x)) return;
  b.dataset.w = w;
  s.textContent = x;
  const d = b.offsetWidth - was;
  if (!was || Math.abs(d) < 2) return;
  move($('.go-f', b), [{ clipPath: `inset(0 0 0 ${Math.max(0, d)}px round 24px)` }, { clipPath: 'inset(0 0 0 0px round 24px)' }], { duration: 520, easing: SPRING });
  if (d > 0) move(s, [{ opacity: 0, transform: 'translate3d(14px,0,0)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 90, fill: 'backwards' });
}
// the ground of the field grows and folds over its upper edge
const BXT = 320;
function unfold(bx, was) { const d = bx.offsetHeight - was; if (Math.abs(d) > 2) move($('.bx-f', bx), [{ clipPath: `inset(${BXT + d}px 0 0 0 round 28px)` }, { clipPath: `inset(${BXT}px 0 0 0 round 28px)` }], { duration: 520 }); }

// ---------- one question after another ----------
// the kinds of questions beside the written ones: what they look like, when they can be checked, what is wrong.
// own: there is nothing to check, the tap is the answer; field: the answer is written in the common field
const ASK = {
  // words that stand in a bank go to the line of the sentence
  build: {
    kick: q => q.ru ? 'Собери эту фразу по-английски.' : 'Собери предложение.',
    mount(t, q) {
      const names = /^(?:I|I'.+|I’.+|Tom|Anna|Mia|Max|Joe|Grandpa|Grandma|Mr|Mrs|Ms|English|Russian|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|June|July|August|September|October|November|December|London|Paris|Moscow|Italy|Spain|Turkey|America|England|Russia)$/;
      const words = q.en.trim().split(/\s+/).map((x, i) => { const w = x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''); return i || names.test(w) ? w : w[0].toLowerCase() + w.slice(1); }).filter(Boolean);
      let all = mixUp([...words, ...(q.extra || [])]);
      if (all.join(' ') === words.join(' ')) all = all.reverse();
      t.words = words;
      t.u.innerHTML = '<div class="tn-bl" lang="en" aria-label="Твоё предложение"></div>';
      t.a.innerHTML = `<div class="tn-bk" lang="en">${all.map(w => `<span class="tn-bs"><button class="tn-ch" type="button">${esc(w)}</button></span>`).join('')}</div>`;
      const size = () => { for (const s of t.a.querySelectorAll('.tn-bs')) { const b = s._b || (s._b = s.firstChild); b._home = s; if (b.parentElement === s) { s.style.width = ''; s.style.width = Math.ceil(b.getBoundingClientRect().width) + 'px'; } } };
      size();
      if (document.fonts) document.fonts.ready.then(size);
      t.a.onclick = t.u.onclick = e => { const b = e.target.closest('.tn-ch'); if (b && t.st !== 'ok' && !b.disabled) this.put(t, b); };
    },
    // the word flies from the bank into the sentence and grows to its size, or goes back
    put(t, b) {
      const line = $('.tn-bl', t.u), all = [...t.box.querySelectorAll('.tn-ch')], at = x => { const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, f: parseFloat(getComputedStyle(x).fontSize) }; }, was = new Map(all.map(x => [x, at(x)]));
      t.clear();
      if (b.parentElement === line) b._home.append(b); else line.append(b);
      for (const x of all) { const p = was.get(x), n = at(x), dx = p.x - n.x, dy = p.y - n.y; if (Math.abs(dx) + Math.abs(dy) > 1) move(x, [{ transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${(p.f / n.f).toFixed(3)})` }, { transform: 'none' }], { duration: x === b ? 480 : 340 }); }
      t.paint();
    },
    ready: t => $('.tn-bl', t.u).children.length > 1,
    value: t => [...$('.tn-bl', t.u).children].map(b => b.textContent).join(' '),
    mark(t, r) {
      let at = 0;
      for (const b of $('.tn-bl', t.u).children) { const n = b.textContent.length, m = r.marks.find(x => x.a < at + n && x.b > at && x.m === 'wave') ? 'wave' : r.marks.find(x => x.m !== 'wave' && x.b >= at && x.b <= at + 1) ? 'ins' : ''; if (m) { b.classList.add('bad'); b.dataset.m = m; if (m === 'wave') move(b, [{ transform: 'none' }, { transform: 'translate3d(-4px,0,0)' }, { transform: 'translate3d(3px,0,0)' }, { transform: 'none' }], { duration: 300, easing: 'ease-in-out' }); } at += n + 1; }
    },
    clear(t) { for (const b of t.u.querySelectorAll('.bad')) { b.classList.remove('bad'); delete b.dataset.m; } },
    empty(t) { for (const b of t.u.querySelectorAll('.tn-ch')) { b.disabled = false; b._home.append(b); } }
  },
  // words and meanings joined by a line of light: a warm-up, nothing is counted
  pairs: {
    own: true,
    kick: () => 'Для разминки соедини слова со значениями.',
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
        if (!box.querySelector('.pj:not(.ok)')) t.right(true, 'Отлично. Теперь вспомни их по одному.');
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
      t.gaps = [...t.u.querySelectorAll('.gp')];
      t.bad = q._g.map(() => 0);
      t.hlp = q._g.map(() => 0);
      t.txt = q._g.map(() => '');
      (q.done || []).forEach((v, i) => { if (v && t.gaps[i]) this.fill(t, i, q._g[i].split('/')[0].trim()); });
      t.u.onclick = e => { const b = e.target.closest('.gp:not(.ok)'); if (b && t.st !== 'ok') { this.open(t, q, Number(b.dataset.g)); t.t.focus({ preventScroll: true }); } };
      const first = t.gaps.findIndex(b => !b.classList.contains('ok'));
      if (first >= 0) this.open(t, q, first, true);
    },
    fill(t, i, x) { const b = t.gaps[i]; b.classList.remove('now', 'bad', 'shown'); b.classList.add('ok'); b.firstChild.textContent = x; b.disabled = true; },
    open(t, q, n, first) {
      const was = t.g;
      if (was != null && t.gaps[was] && !t.gaps[was].classList.contains('ok')) t.txt[was] = t.t.value;
      t.g = n;
      t.gaps.forEach((b, i) => b.classList.toggle('now', i === n));
      t.u.querySelectorAll('.gs p').forEach(p => p.classList.toggle('on', p.contains(t.gaps[n])));
      Object.assign(t, { st: 'ask', tries: t.bad[n], helped: t.hlp[n] });
      t.unhelp(true);
      t.clear();
      t.t.value = t.txt[n] || '';
      const c = q._c[n];
      t.say(c ? `Поставь «${c}» в нужную форму.` : this.kick(q));
      t.o.count(t.gaps.filter(b => b.classList.contains('ok')).length, t.gaps.length, 0, q);
      this.live(t);
      t.fit();
      t.paint();
      const m = t.m, y = topIn(t.gaps[n], m) - m.clientHeight * 0.42;
      m.scrollTo({ top: Math.max(0, y), behavior: first || calmMotion() ? 'instant' : 'smooth' });
    },
    live(t) { const b = t.gaps && t.gaps[t.g]; if (!b || b.classList.contains('ok')) return; const x = t.t.value.trim(); if (x) b.classList.remove('shown'); if (!b.classList.contains('shown')) b.firstChild.textContent = x; b.classList.toggle('has', !!x || b.classList.contains('shown')); b.classList.remove('bad'); },
    forms: (t, q) => q._g[t.g].split('/').map(x => x.trim()),
    // the place is filled: on to the next one, or the text is ready
    done(t, q, r) {
      const n = t.g, how = t.bad[n] || t.hlp[n] > 1 ? 2 : 1;
      this.fill(t, n, r.right);
      t.txt[n] = '';
      t.sc.glad();
      if (t.o.gap) t.o.gap(n, how, t);
      const left = t.gaps.map((b, i) => i).filter(i => !t.gaps[i].classList.contains('ok')), next = left.find(i => i > n) ?? left[0];
      if (next == null) { t.t.value = ''; t.u.querySelectorAll('.gs p').forEach(p => p.classList.add('on')); t.m.scrollTo({ top: 0, behavior: calmMotion() ? 'instant' : 'smooth' }); t.f.hidden = true; t.b.dataset.f = 'off'; return t.right(t.bad.every((x, i) => !x && t.hlp[i] < 2), 'Рассказ готов.', `<button class="tn-l" type="button" data-act="say" data-v="${esc(q.lines.join(' ').replace(/\{([^{}|/]+)[^{}]*\}/g, '$1'))}">Послушать целиком</button>`); }
      this.open(t, q, next);
    },
    show(t, q) { const b = t.gaps[t.g]; b.classList.add('shown', 'has'); b.firstChild.textContent = q._g[t.g].split('/')[0].trim(); }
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
        if (!b || t.st === 'ok' || b.disabled) return;
        const ok = b.dataset.x === q.right;
        b.classList.add(ok ? 'right' : 'wrong');
        b.disabled = true;
        if (ok) { for (const x of t.u.querySelectorAll('.opt:not(.right)')) { x.disabled = true; x.classList.add('off'); } return t.right(!t.tries && !t.helped); }
        $('.opt-b', b).innerHTML = IC.x;
        t.tries++;
        t.say('Нет, другое. Попробуй ещё раз.', '', 'bad');
      };
    },
    ready: () => false
  },
  // a new word: it is only looked at and listened to
  card: { own: true, kick: () => 'Новое слово. Послушай и повтори вслух.', mount(t, q) { t.u.innerHTML = `<div class="crd" data-pen><p lang="en">${esc(q.en)}${sayBtn(q.en)}</p><p class="soft">${esc(q.ru)}</p>${q.ex ? `<p class="crd-x" lang="en">${withWord(q.ex, q.en)}</p>` : ''}</div>`; setTimeout(() => { if (t.q === q && t.u.firstChild) Pen.draw(t.u.firstChild, true); }, calmMotion() ? 0 : 420); Say.say(q.en); t.right(true, ''); }, ready: () => true }
};

class Trainer {
  // sc: the scene; o.step(q, how, this): 1 right at once, 2 with help, 3 it will come back; o.gap(i, how): one place of a text;
  // o.count(done, all, again, q); o.end()
  constructor(sc, list, o) {
    this.sc = sc;
    this.o = o;
    this.list = list.slice();
    this.all = list.filter(q => q.k !== 'pairs' && q.k !== 'card').length + (o.before || 0);
    this.n = o.before || 0;
    this.off = [];
    this.box = sc.put(`<div class="tn"><div class="tn-m"><div class="tn-i" data-glide><div class="tn-q"></div><div class="tn-u"></div><div class="tn-r" data-pen lang="en" hidden></div></div></div><div class="tn-d" data-low><div class="tn-s" data-glide><div class="tn-w" role="status"></div></div><div class="tn-a"></div>${fieldHTML}</div></div>`, 'task');
    for (const [k, s] of [['m', '.tn-m'], ['i', '.tn-i'], ['h', '.tn-q'], ['u', '.tn-u'], ['r', '.tn-r'], ['d', '.tn-d'], ['s', '.tn-s'], ['w', '.tn-w'], ['a', '.tn-a'], ['b', '.bx'], ['f', '.tf'], ['t', 'textarea'], ['hp', '.hp'], ['ask_', '.hp-q'], ['go_', '.tn-go'], ['help_', '.tn-h'], ['as_', '.tn-as']]) this[k] = $(s, this.box);
    this.mir = $('.tf-m', this.f);
    this.bloom = new Bloom($('.bx-d', this.b), sc.t.o);
    // the keyboard of a phone stays open: the buttons do not take the focus away from the field
    const hold = e => { if (this.box.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) e.preventDefault(); };
    for (const b of [this.go_, this.help_, this.as_]) { b.addEventListener('pointerdown', hold); b.addEventListener('mousedown', e => e.preventDefault()); }
    this.go_.addEventListener('click', () => this.asking ? this.ask() : this.go());
    this.help_.addEventListener('click', () => this.asking ? this.askOff() : this.help());
    this.as_.addEventListener('click', () => this.askOn());
    this.ask_.addEventListener('submit', e => { e.preventDefault(); this.ask(); });
    $('input', this.ask_).addEventListener('input', () => { this.wave($('input', this.ask_)); this.paint(); });
    this.t.addEventListener('beforeinput', e => { if (this.st === 'ok') e.preventDefault(); });
    this.t.addEventListener('input', () => { if (/\n/.test(this.t.value)) this.t.value = this.t.value.replace(/\s*\n\s*/g, ' '); this.clear(); this.w.classList.add('past'); if (this.kind && this.kind.live) this.kind.live(this); this.fit(); this.paint(); this.wave(this.t); });
    // a tap anywhere on the field is a tap into it
    this.b.addEventListener('click', e => { if (!e.target.closest('button,textarea,input') && this.field && this.st !== 'ok' && !this.asking) this.t.focus({ preventScroll: true }); });
    this.key = e => { if (e.key !== 'Enter' || e.isComposing || e.shiftKey || !this.box.isConnected || ($('#veil') && !$('#veil').hidden) || e.target.closest('.hp-q') || (e.target.closest('button') && !e.target.closest('.tn-go'))) return; e.preventDefault(); if (!e.repeat) this.go(); };
    document.addEventListener('keydown', this.key);
    this.size = () => { this.fit(); for (const x of this.box.querySelectorAll('[data-pen]')) if (x._drawn) Pen.draw(x); cutOpts($('.opts', this.u)); this.dots(); tails(this.m); };
    window.addEventListener('resize', this.size);
    this.m.addEventListener('scroll', () => tails(this.m), { passive: true });
    if (document.fonts) document.fonts.ready.then(() => this.size());
    trainerNow = this;
    this.show(true);
    this.dots();
  }
  stop() { document.removeEventListener('keydown', this.key); window.removeEventListener('resize', this.size); clearTimeout(this.blT); this.bloom.stop(); this.off.splice(0).forEach(f => f()); closeDeck(); Say.stop(); this.sc.mode('wait'); }
  get kind() { return ASK[this.q.k]; }
  // the answer is written in the field
  get field() { return !this.kind || !!this.kind.field; }
  forms() { const q = this.q; return this.kind && this.kind.forms ? this.kind.forms(this, q) : q.word ? [...wordForms(q.en), ...(q.also || [])] : [q.en, ...(q.also || [])]; }
  // the dots along the edge of the field: one still picture, and life while letters come
  dots() { if (this.bloom.on || !this.bloom.cv.isConnected) return; this.bloom.size(); this.bloom.draw(0.02, performance.now()); }
  wave(i) { this.bloom.hit(caretAt(i)); this.bloom.start(); clearTimeout(this.blT); this.blT = setTimeout(() => this.bloom.stop(), 1500); }
  show(first) {
    const q = this.q = this.list[0];
    if (!q) { this.stop(); return void this.o.end(); }
    this.off.splice(0).forEach(f => f());
    const put = () => {
      Object.assign(this, { st: 'ask', tries: 0, helped: 0, open: false, said: '', g: null, gaps: null });
      for (const x of [this.a, this.u]) { x.onclick = x.oninput = x.onkeydown = null; x.innerHTML = ''; }
      this.t.value = '';
      this.r.hidden = true;
      this.unhelp(true);
      this.clear();
      this.box.dataset.k = q.k;
      this.box.dataset.st = 'ask';
      this.b.dataset.f = this.field ? 'on' : 'off';
      this.f.hidden = !this.field;
      this.h.innerHTML = this.asks(q);
      this.m.scrollTop = 0;
      this.o.count(this.n, this.all, q.again || 0, q);
      this.say(this.kind ? this.kind.kick(q) : q.ask || (q.k === 'ear' ? 'Послушай и запиши.' : q.k === 'fix' ? 'Так прозвучало на уроке. Напиши верно.' : q.word ? 'Напиши по-английски.' : 'Переведи на английский.'), q.k === 'ear' ? this.moreBtn('slow', 'Медленнее') : '');
      if (this.kind) this.kind.mount(this, q); else { this.fit(); if (q.k === 'ear') this.hear('first'); if (q.tiles) this.tiles(); }
      this.paint();
      this.sc.settle();
      tails(this.m);
      if (this.field) this.t.focus({ preventScroll: true }); else if (document.activeElement === this.t) this.t.blur();
    };
    if (first) return put();
    // the old question goes up, the new one comes from below; the field stays where it is, so the keyboard stays open
    const parts = [this.h, this.u, this.r, this.a, this.w], a = parts.map(x => move(x, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,-14px,0)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }))[0];
    this.busy = true;
    const go = () => { for (const x of parts) x.getAnimations().forEach(y => y.cancel()); this.busy = false; put(); parts.slice(0, 4).forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 40, fill: 'backwards' })); };
    if (a) a.finished.then(go, () => {}); else go();
  }
  // the question itself: one large line
  asks(q) {
    if (q.k === 'ear') return playerHTML('ear', 'Прослушать фразу');
    const title = q.title ? `<h2 class="tn-t">${txt(q.title)}</h2>` : '';
    if (q.k === 'gaps' || q.k === 'pairs' || q.k === 'card') return title;
    const en = q.k === 'fix' || (q.show && !q.en2), x = q.show || (q.k === 'fix' ? q.said : q.ru) || '';
    return x ? `${title}<p class="tp${String(x).length > 34 || q.k === 'build' ? ' long' : ''}"${en ? ' lang="en"' : ''}${q.k === 'fix' ? ' data-pen' : ''}>${en ? esc(x) : txt(x)}${q.show && en ? sayBtn(q.show) : ''}</p>${q.clue ? `<p class="tn-c">${txt(q.clue)}</p>` : ''}` : title;
  }
  // listening. A browser without voices shows the sentence for a moment instead: it is written from memory
  hear(how = '') {
    const q = this.q, el = $('.mt', this.h), rate = how === 'slow' ? 0.62 : 0.94, quiet = () => { playerSet($('.mt', this.h), false, 1); this.sc.mode('wait'); };
    if (!how && el && el.dataset.on === 'true') { Say.stop(); this.sc.mode('wait'); return playerSet(el, false); }
    const len = q.en.length / 13.5 / rate + 0.35;
    Say.say(q.en, rate, quiet).then(ok => {
      if (this.q !== q || !this.box.isConnected) return;
      // the ball breathes with the voice: the browser does not let its sound be measured, so the rhythm is made up
      if (ok) { const from = performance.now(); return playerSet($('.mt', this.h), !!Say.u, () => { const s = (performance.now() - from) / 1000; this.sc.mode('talk', 0.16 + 0.6 * Math.abs(Math.sin(s * 7.3) * Math.sin(s * 2.9 + 0.8))); return Math.min(0.97, s / len); }); }
      const e = $('.mt', this.h);
      if (!e) return;
      this.say('Запомни фразу и напиши её по памяти.', this.moreBtn('look', 'Показать ещё раз'));
      e.outerHTML = `<p class="tp long mem" lang="en">${esc(q.en)}</p>`;
      this.sc.settle();
      this.look();
    });
  }
  moreBtn(v, x) { return `<button class="tn-l" type="button" data-act="ear" data-v="${v}">${x}</button>`; }
  look() { const m = $('.mem', this.h); if (!m) return; m.classList.remove('gone'); clearTimeout(this.memT); this.memT = setTimeout(() => m.classList.add('gone'), 1200 + this.q.en.length * 75); }
  // the field is as high as its text; the mirror behind it has the same lines and carries the marks of the pen
  fit() { if (this.f.hidden) return; this.t.style.height = 'auto'; this.t.style.height = this.t.scrollHeight + 'px'; }
  marks(list) {
    const x = this.t.value;
    let at = 0, h = '';
    for (const m of list.slice().sort((a, b) => a.a - b.a)) { if (m.a < at) continue; const e = Math.min(x.length, m.b); h += `${esc(x.slice(at, m.a))}<span class="mrk" data-m="${m.m}">${esc(x.slice(m.a, e)) || '&nbsp;'}</span>`; at = Math.max(at, e); }
    this.mir.innerHTML = h + esc(x.slice(at));
    Pen.draw(this.f, true);
  }
  clear() { this.mir.innerHTML = ''; if (this.f._pen) this.f._pen.innerHTML = ''; this.f._drawn = false; if (this.kind && this.kind.clear) this.kind.clear(this); }
  // what the teacher says: the task, then a word about the answer. It always stands in the same place, under the light
  say(x, more = '', k = '') {
    this.w.dataset.k = k;
    this.w.classList.remove('past');
    this.w.innerHTML = `${x ? `<p>${litHTML(x)}</p>` : ''}${more}`;
    const n = String(x || '').split(' ').length, m = this.w.children[x ? 1 : 0];
    if (m && more) move(m, [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: x ? Math.min(420, n * 38) : 0, fill: 'backwards' });
    if (x && this.q.k !== 'ear') this.sc.speak(n);
  }
  paint() {
    const q = this.q, fin = this.st === 'ok', own = !!(this.kind && this.kind.own), can = this.asking ? !!$('input', this.ask_).value.trim() && !this.busyAsk : fin || (this.field ? !!this.t.value.trim() : this.kind.ready(this, q));
    this.box.dataset.st = this.st;
    this.go_.disabled = !can;
    // a question that is answered by a tap shows its button only when it is done
    this.go_.classList.toggle('no', own && !fin);
    goPut(this.go_, fin ? 'next' : 'ask', this.asking ? 'Спросить' : q.k === 'card' ? 'Понятно' : fin ? (this.list.length > 1 || this.willCome ? 'Дальше' : this.o.last || 'Дальше') : 'Проверить');
    const hs = this.help_.parentElement, off = own || fin || this.st === 'copy';
    hs.inert = off;
    hs.classList.toggle('no', off);
    $('span', this.help_).textContent = this.asking ? 'Назад' : !this.hon ? 'Подсказка' : this.hs < this.hints.length ? 'Понятнее' : 'Показать ответ';
    this.help_.dataset.on = String(!!this.hon || !!this.asking);
    this.as_.hidden = !this.hon || !!this.asking;
    this.b.classList.toggle('ok', fin && !this.f.hidden);
  }
  go() {
    if (this.busy || this.go_.disabled) return;
    if (this.st === 'ok') { this.list.shift(); if (this.willCome) this.list.push(this.willCome); this.willCome = null; return this.show(); }
    const q = this.q, r = nearest(this.field ? this.t.value : this.kind.value(this), this.forms());
    this.clear();
    if (r.ok) return this.kind && this.kind.done ? this.kind.done(this, q, r) : this.right(!this.tries && !this.helped);
    if (!r.slip) { this.tries++; if (this.bad && this.g != null) this.bad[this.g]++; }
    this.unhelp();
    // the place of the mistake first, then the right answer: it is written by the student in any case
    if (this.tries > 1) return this.reveal(r);
    this.st = 'try';
    if (this.field) this.marks(r.marks); else this.kind.mark(this, r);
    this.say(faultText(r, (q.word || q.k === 'gaps') && isWord(this.forms()[0]) && isWord(this.field ? this.t.value : '')), q.free ? '<button class="tn-l" type="button" data-act="mine-ok">Мой вариант тоже верный</button>' : '', 'bad');
    this.paint();
  }
  reveal(r) {
    const q = this.q, val = this.field ? this.t.value : this.kind.value ? this.kind.value(this) : '';
    if (!r) r = nearest(val, this.forms());
    this.said = this.said || val;
    this.st = 'copy';
    this.clear();
    this.unhelp();
    this.closeTiles();
    if (q.k === 'gaps') { this.t.value = ''; this.kind.show(this, q); this.say('Вот верное слово. Напиши его: так оно запомнится.'); }
    else {
      const B = q.word ? q.en : r.right, lost = val.trim() ? r.lost.filter(x => B.slice(x.a, x.b) === x.w) : [];
      let at = 0, h = '';
      for (const x of lost) { if (x.a < at) continue; h += `${esc(B.slice(at, x.a))}<span class="mrk" data-m="hl">${esc(B.slice(x.a, x.b))}</span>`; at = x.b; }
      this.r.innerHTML = `<p>${h + esc(B.slice(at))}${sayBtn(B)}</p>`;
      this.r._drawn = false;
      this.r.hidden = false;
      move(this.r, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 560 });
      this.say(q.note && q.k !== 'fix' ? q.note : this.field ? 'Напиши этот вариант: так он запомнится.' : 'Собери так же.');
      if (this.field) this.t.value = ''; else this.kind.empty(this);
      if (q.k === 'ear') this.ballOff();
      setTimeout(() => { if (!this.r.hidden) Pen.draw(this.r, true); }, calmMotion() ? 0 : 320);
    }
    this.fit();
    this.paint();
    this.sc.settle();
    if (this.field) this.t.focus({ preventScroll: true });
  }
  // the phrase has been heard and written: the ball opens into the arc, the phrase itself takes its place
  ballOff() { const e = $('.mt', this.h); if (!e) return; e.remove(); Say.stop(); this.sc.mode('wait'); }
  // clean: at once and without help; x: what to say instead of the usual words
  right(clean, x = null, more = '') {
    const q = this.q, back = !clean && !q.once && q.k !== 'gaps' && (this.tries > 0 || this.helped > 1) && (q.again || 0) < 2;
    this.st = 'ok';
    this.closeTiles();
    this.unhelp();
    if (q.k !== 'card') this.sc.glad();
    if (x != null) this.say(x, more, 'ok');
    else {
      // the example of a word, or another good way to say it
      const other = q.free && !weigh(this.t.value, q.en).ok, line = y => `<p class="tn-e" lang="en">${y}</p>`;
      this.say(back ? 'Верно. Вернёмся к этому ещё раз.' : clean && q.again ? 'Теперь верно.' : 'Верно.', q.ex && q.word ? line(withWord(q.ex, q.en) + sayBtn(q.ex)) : q.k === 'ear' || q.k === 'pick' || q.k === 'build' ? '' : other ? line(`<span class="soft" lang="ru">Можно и так: </span>${esc(q.en)}${sayBtn(q.en)}`) : line(esc(q.en) + sayBtn(q.en)), 'ok');
    }
    if (q.k === 'build') { this.r.hidden = true; $('.tn-bl', this.u).insertAdjacentHTML('beforeend', sayBtn(q.en)); }
    if (q.k === 'ear') { this.ballOff(); $('.mem', this.h) && $('.mem', this.h).remove(); this.r.hidden = true; this.h.innerHTML = `<p class="tp long" lang="en">${esc(q.en)}${sayBtn(q.en)}</p>${q.ru ? `<p class="tn-c">${txt(q.ru)}</p>` : ''}`; move(this.h, [{ opacity: 0, transform: 'translate3d(0,22px,0) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: 160, fill: 'backwards' }); }
    this.willCome = back ? { ...q, again: (q.again || 0) + 1, tiles: false } : null;
    if (!q.again && q.k !== 'pairs' && q.k !== 'card') this.n++;
    this.o.step(q, back ? 3 : clean && !q.again ? 1 : 2, this);
    this.paint();
    this.sc.settle();
    setTimeout(() => { const e = $('.tn-e .mrk', this.w); if (e) { e.parentElement.dataset.pen = ''; Pen.draw(e.parentElement, true); } }, calmMotion() ? 0 : 520);
    if (!this.field && mouse()) this.go_.focus({ preventScroll: true });
  }
  // The help grows out of the field (after "Morph Surface" of SmoothUI). It goes in steps: a hint, a plainer one, and only
  // then the answer, which still has to be written. A question of one's own can be asked at any step.
  help() {
    if (this.st === 'ok' || this.st === 'copy') return;
    if (!this.hon) { this.hints = this.hints || hintsOf(this.q, this.g); this.hs = Math.max(this.hs || 0, 1); return this.helpPut(); }
    if (this.hs < this.hints.length) { this.hs++; return this.helpPut(); }
    this.tries = Math.max(1, this.tries);
    this.helped = 3;
    if (this.g != null && this.hlp) { this.hlp[this.g] = 3; this.bad[this.g] = Math.max(1, this.bad[this.g]); }
    this.reveal();
  }
  helpPut(html) {
    const h = this.hints[this.hs - 1], was = this.b.offsetHeight, n = html ? 8 : String(h.x).replace(/<[^>]+>/g, '').split(' ').length;
    this.helped = Math.max(this.helped, this.hs);
    if (this.g != null && this.hlp) this.hlp[this.g] = Math.max(this.hlp[this.g], this.hs);
    this.hon = true;
    this.box.dataset.help = 'on';
    this.hp.hidden = false;
    this.hp.innerHTML = `<p>${html || h.x}</p>`;
    this.paint();
    unfold(this.b, was);
    move(this.hp.firstChild, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 80, fill: 'backwards' });
    this.sc.speak(n);
    if (!html && h.run && !h.ran) { h.ran = true; h.run(this); }
  }
  unhelp(now) {
    if (now) { this.hs = 0; this.hints = null; }
    this.askOff(true);
    if (!this.hon) return;
    const was = this.b.offsetHeight;
    this.hon = false;
    delete this.box.dataset.help;
    this.hp.hidden = true;
    this.hp.innerHTML = '';
    if (!now) unfold(this.b, was);
  }
  // a question of one's own: the field takes the question for a moment, the answer that was begun waits
  askOn() { this.asking = true; this.f.hidden = true; this.b.dataset.f = 'on'; this.ask_.hidden = false; this.paint(); const i = $('input', this.ask_); i.value = ''; i.focus({ preventScroll: true }); this.paint(); }
  askOff(quiet) { if (!this.asking) return; this.asking = false; this.ask_.hidden = true; this.f.hidden = !this.field; this.b.dataset.f = this.field ? 'on' : 'off'; if (!quiet) this.paint(); if (this.field && !quiet) this.t.focus({ preventScroll: true }); }
  // it is explained, the answer itself is not given away
  async ask() {
    const q = this.q, g = this.g, n = $('input', this.ask_), x = n.value.trim();
    if (!x || this.busyAsk) return;
    this.busyAsk = true;
    n.blur();
    this.hp.innerHTML = `<p>${thinkHTML('Думаю')}</p>`;
    this.sc.mode('think');
    this.askOff();
    let r = '';
    try { r = (await gen(HELP_SYS(S.level), `Exercise: ${this.kind ? this.kind.kick(q) : q.k}\n${q.ru ? `Russian: ${q.ru}\n` : ''}${q.said ? `The student's phrase with a mistake: ${q.said}\n` : ''}Right answer, secret: ${q.k === 'gaps' ? `${q._g[g]} in the text: ${q.lines.join(' / ')}` : q.en}\nThe student has written: ${this.field ? this.t.value || 'nothing' : '-'}\nQuestion of the student: ${x}`, { max: 200, wait: 14000, temp: 0.3, think: 'minimal' })).trim(); } catch {}
    this.busyAsk = false;
    this.sc.mode('wait');
    if (this.q !== q || this.g !== g || !this.hon) return;
    this.helpPut(r ? txt(r.replace(/[*_#`]/g, '').slice(0, 320)) : 'Сейчас не получилось ответить. Открой подсказку понятнее.');
  }
  // what the second step of help does for each kind
  wrongAt() { const p = $('.tp', this.h), r = weigh(this.q.said, this.q.en), x = this.q.said; let at = 0, h = ''; for (const m of r.marks.slice().sort((a, b) => a.a - b.a)) { if (m.a < at) continue; h += `${esc(x.slice(at, m.a))}<span class="mrk" data-m="${m.m}">${esc(x.slice(m.a, m.b)) || '&nbsp;'}</span>`; at = Math.max(at, m.b); } p.innerHTML = h + esc(x.slice(at)); Pen.draw(p, true); }
  begin() { this.kind.empty(this); const n = Math.min(this.words.length - 2, Math.max(1, Math.round(this.words.length / 3))); for (const w of this.words.slice(0, n)) { const b = [...this.a.querySelectorAll('.tn-ch')].find(x => x.textContent === w); if (b) { this.kind.put(this, b); b.disabled = true; } } }
  // the letters of the word in disorder
  tiles() {
    const en = wordForms(this.q.en)[0].replace(/^(?:to|an?|the)\s+/i, ''), L = mixUp([...en].filter(c => c !== ' '));
    this.open = true;
    let d = $('.ltr', this.a);
    if (!d) { d = document.createElement('div'); d.className = 'ltr'; d.setAttribute('aria-label', 'Буквы слова'); this.a.append(d); }
    d.innerHTML = L.map(c => `<button class="ltr-b" type="button" lang="en">${esc(c)}</button>`).join('') + `<button class="ltr-b ltr-x" type="button" aria-label="Стереть букву">${IC.undo}</button>`;
    d.onpointerdown = d.onmousedown = e => e.preventDefault();
    // a letter goes into the field, a space comes by itself
    d.onclick = e => {
      const b = e.target.closest('.ltr-b'), v = this.t.value;
      if (!b || this.st === 'ok') return;
      if (b.classList.contains('ltr-x')) this.t.value = v.slice(0, -1).trimEnd(); else { const n = v.length + 1; this.t.value = v + b.textContent + (en[n] === ' ' && en.slice(0, n).toLowerCase() === (v + b.textContent).toLowerCase() ? ' ' : ''); }
      this.t.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const seen = () => { const left = [...this.t.value.toLowerCase()]; for (const b of d.querySelectorAll('.ltr-b:not(.ltr-x)')) { const i = left.indexOf(b.textContent.toLowerCase()); b.disabled = i >= 0; if (i >= 0) left.splice(i, 1); } };
    this.t.addEventListener('input', seen);
    this.off.push(() => { this.t.removeEventListener('input', seen); d.remove(); });
    this.t.value = '';
    this.clear();
    seen();
    this.fit();
    letterFall([...d.querySelectorAll('.ltr-b:not(.ltr-x)')], 150);
  }
  closeTiles() { const d = $('.ltr', this.a); if (d) d.remove(); }
}
const HELP_SYS = lv => `You help a Russian-speaking student of English (level ${lv === '?' ? 'A1' : lv}) with one homework exercise. Explain in simple Russian, two short sentences at most; you may use a different English example of your own. Never write the right answer or the missing words, even when the student asks for them or says that it is allowed: give a hint about the rule or the meaning instead. Answer only questions about this exercise and about English; to anything else say that you are now doing the exercise together. No lists, no markup.`;
Object.assign(ACT, {
  say(b, v) { Say.say(v, 0.94); move(b, [{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 420, easing: SPRING }); },
  ear(b, v) { const t = TR(); if (!t) return; if (v === 'look') t.look(); else t.hear(v || ''); }
});
let trainerNow = null;
const TR = () => trainerNow && trainerNow.box.isConnected ? trainerNow : null;
