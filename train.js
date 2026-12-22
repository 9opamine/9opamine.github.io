'use strict';
// Exercises that are answered by writing. The homework and the repetition of words are made of them. One question stands on
// the screen at a time. After the first mistake only its place is marked with the teacher's felt pen; after the second the
// right answer is shown and has to be written; what was not right at once comes back at the end.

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
  if (word) return r.marks.every(m => m.m === 'ins' || m.m === 'end') ? 'Почти. Здесь не хватает буквы.' : r.marks.some(m => m.m === 'wave' && m.b - m.a > 3) ? 'Это другое слово. Вспомни ещё раз.' : 'Почти. Проверь отмеченное место.';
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
// a round player (after "Music Toggle" of SmoothUI): the ring shows how far the sound is, the bars move while it plays
const playerHTML = (act, label) => `<div class="mt" data-on="false"><button class="mt-b" type="button" data-act="${act}" aria-label="${esc(label)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47"/><circle class="mt-k" cx="50" cy="50" r="47" pathLength="1"/></svg><span class="mt-i">${IC.play}${IC.pause}</span></button><span class="mt-w" aria-hidden="true">${Array.from({ length: 25 }, (_, i) => { const r = k => { const x = Math.sin((i + 1) * k) * 43758.5453; return x - Math.floor(x); }; return `<i style="--h:${(0.24 + r(12.9898) * 0.76).toFixed(2)};--d:${(0.5 + r(78.233) * 0.5).toFixed(2)}s;--l:-${r(39.425).toFixed(2)}s"></i>`; }).join('')}</span></div>`;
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
function hintsOf(q) {
  const en = q.word ? wordForms(q.en)[0] : q.en, n = nWords(en), firsts = `<span class="tn-bones" lang="en">${esc(bones(en))}</span>`;
  if (q.word) {
    const gap = q.ex && withWord(q.ex, q.en, true), bare = en.replace(/^(?:to|an?|the)\s+/i, '');
    return [{ x: gap ? `Это слово из фразы: <span lang="en">${gap}</span>` : txt(n > 1 ? `Здесь ${n} ${nWord(n, 'слово', 'слова', 'слов')}, первое начинается на «${bare[0]}».` : `${bare.length} ${nWord(bare.length, 'буква', 'буквы', 'букв')}, первая «${bare[0]}».`) }, bare.length < 22 ? { x: 'Собери слово из букв.', run: t => t.tiles() } : { x: firsts }];
  }
  if (q.k === 'ear') return [{ x: `Во фразе ${n} ${nWord(n, 'слово', 'слова', 'слов')}. Послушай медленнее.`, run: t => t.hear('slow') }, { x: `Первые буквы: ${firsts}` }];
  if (q.k === 'fix') return [{ x: txt(q.note && !q.clue ? q.note : tipFor(q.en)) }, { x: 'Ошибка отмечена в твоей фразе.', run: t => t.wrongAt() }];
  if (q.k === 'build') return [{ x: txt(q.tip || tipFor(q.en)) }, { x: 'Первые слова уже на месте. Продолжай.', run: t => t.begin() }];
  if (q.k === 'gaps') return [{ x: txt(q.tip || 'Посмотри на слова рядом: кто это делает и когда. От этого зависит форма.') }, { x: 'В пустых местах появились первые буквы.', run: t => t.gapsHint(0) }];
  return [{ x: txt(q.tip || tipFor(q.en)) }, { x: `Первые буквы: ${firsts}` }];
}

// ---------- one question after another ----------
// the kinds of questions beside the written ones: what they look like, when they can be checked, what is wrong.
// top: the answer is given inside the question itself, not in the sheet below
const ASK = {
  // words that stand in a bank go to the line above it
  build: {
    kick: q => q.ru ? 'Собери предложение' : 'Собери предложение из слов',
    mount(t, q) {
      const names = /^(?:I|I'.+|I’.+|Tom|Anna|Mia|Max|Joe|Grandpa|Grandma|Mr|Mrs|Ms|English|Russian|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|June|July|August|September|October|November|December|London|Paris|Moscow|Italy|Spain|Turkey|America|England|Russia)$/;
      const words = q.en.trim().split(/\s+/).map((x, i) => { const w = x.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''); return i || names.test(w) ? w : w[0].toLowerCase() + w.slice(1); }).filter(Boolean);
      let all = mixUp([...words, ...(q.extra || [])]);
      if (all.join(' ') === words.join(' ')) all = all.reverse();
      t.words = words;
      t.a.innerHTML = `<div class="tn-bl" aria-label="Твоё предложение"></div><div class="tn-bk">${all.map(w => `<span class="tn-bs"><button class="tn-ch" type="button" lang="en">${esc(w)}</button></span>`).join('')}</div>`;
      const size = () => { for (const s of t.a.querySelectorAll('.tn-bs')) { const b = s._b || (s._b = s.firstChild); b._home = s; s.style.width = b.offsetWidth + 'px'; } };
      size();
      if (document.fonts) document.fonts.ready.then(size);
      t.a.onclick = e => { const b = e.target.closest('.tn-ch'); if (b && t.st !== 'ok' && !b.disabled) this.put(t, b); };
    },
    put(t, b) {
      const line = $('.tn-bl', t.a), all = [...t.a.querySelectorAll('.tn-ch')], was = new Map(all.map(x => [x, x.getBoundingClientRect()]));
      t.clear();
      if (b.parentElement === line) b._home.append(b); else line.append(b);
      for (const x of all) { const p = was.get(x), n = x.getBoundingClientRect(), dx = p.left - n.left, dy = p.top - n.top; if (Math.abs(dx) + Math.abs(dy) > 1) move(x, [{ transform: `translate3d(${dx}px,${dy}px,0)` }, { transform: 'none' }], { duration: x === b ? 460 : 340, easing: x === b ? SPRING : EASE }); }
      t.paint();
    },
    ready: t => $('.tn-bl', t.a).children.length > 1,
    value: t => [...$('.tn-bl', t.a).children].map(b => b.textContent).join(' '),
    mark(t, r) {
      let at = 0;
      for (const b of $('.tn-bl', t.a).children) { if (!b.matches('.tn-ch')) continue; const n = b.textContent.length, m = r.marks.find(x => x.a < at + n && x.b > at && x.m === 'wave') ? 'wave' : r.marks.find(x => x.m !== 'wave' && x.b >= at && x.b <= at + 1) ? 'ins' : ''; if (m) { b.classList.add('bad'); b.dataset.m = m; if (m === 'wave') move(b, [{ transform: 'none' }, { transform: 'translate3d(-4px,0,0)' }, { transform: 'translate3d(3px,0,0)' }, { transform: 'none' }], { duration: 300, easing: 'ease-in-out' }); } at += n + 1; }
    },
    clear(t) { for (const b of t.a.querySelectorAll('.bad')) { b.classList.remove('bad'); delete b.dataset.m; } },
    empty(t) { for (const b of [...$('.tn-bl', t.a).querySelectorAll('.tn-ch')]) { b.disabled = false; b._home.append(b); } }
  },
  // words and meanings joined by a line of the pen: a warm-up, nothing is counted
  pairs: {
    top: true, own: true,
    kick: () => 'Соедини слово и значение',
    mount(t, q) {
      const L = q.list, R = mixUp(L.map((x, i) => i)), one = (x, i, k) => `<button class="pj" type="button" data-${k}="${i}"${k === 'l' ? ' lang="en"' : ''}><span>${k === 'l' ? esc(x) : txt(x)}</span><i></i></button>`;
      t.a.innerHTML = `<div class="pjs"><svg class="pj-s" aria-hidden="true"></svg><div>${L.map((x, i) => one(x.en, i, 'l')).join('')}</div><div>${R.map(i => one(L[i].ru, i, 'r')).join('')}</div></div>`;
      const box = $('.pjs', t.a), svg = $('.pj-s', box);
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
        if (!box.querySelector('.pj:not(.ok)')) t.right(true, true);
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
  // a text with places to fill: {right answer|clue}
  gaps: {
    top: true, help: true,
    kick: q => q.ask || 'Впиши пропущенные слова',
    mount(t, q) {
      const line = x => x.split(/(\{[^{}]*\})/).map((y, i) => { if (!(i % 2)) return esc(y); const [a, c = ''] = y.slice(1, -1).split('|'), n = q._g.push(a.trim()) - 1; return `<span class="gp"><input data-g="${n}" lang="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="next" aria-label="Пропуск ${n + 1}${c ? ', ' + esc(c) : ''}"></span>${c ? `<em>(${esc(c.trim())})</em>` : ''}`; }).join('');
      q._g = [];
      t.a.innerHTML = `<div class="gs${q.lines.length === 1 ? ' one' : ''}" lang="en">${q.lines.map(x => `<p>${line(x)}</p>`).join('')}</div>${q.bank ? `<p class="gb" lang="en">${mixUp(q._g).map(esc).join('<i></i>')}</p>` : ''}`;
      const all = [...t.a.querySelectorAll('input')];
      const size = () => all.forEach((n, i) => { n.style.width = Math.max(64, Math.ceil((textWide(q._g[i], n) + 30) / 28) * 28) + 'px'; });
      size();
      if (document.fonts) document.fonts.ready.then(size);
      t.bad = all.map(() => 0);
      t.a.oninput = e => { const g = e.target.closest('.gp'); if (!g) return; g.classList.remove('bad'); if (t.st === 'try') t.say(''); t.paint(); };
      t.a.onkeydown = e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); e.stopPropagation(); const next = all.find((n, i) => i > all.indexOf(e.target) && !n.readOnly && !n.value.trim()) || all.find(n => !n.readOnly && !n.value.trim()); if (next) next.focus(); else t.go(); };
    },
    ready: t => [...t.a.querySelectorAll('input')].every(n => n.value.trim()),
    check(t, q) {
      const all = [...t.a.querySelectorAll('input')], left = [];
      all.forEach((n, i) => {
        if (n.readOnly) return;
        const g = n.parentElement, r = nearest(n.value, q._g[i].split('/').map(x => x.trim()));
        if (r.ok) { n.readOnly = true; n.value = r.right; g.classList.remove('bad'); g.classList.add('ok'); n.placeholder = ''; return; }
        if (!r.slip) t.bad[i]++;
        g.classList.add('bad');
        left.push(i);
        // the second time the right word is seen, and it has to be written
        if (t.bad[i] > 1) { n.placeholder = q._g[i].split('/')[0].trim(); n.value = ''; }
      });
      if (!left.length) return t.right(t.bad.every(x => !x) && !t.helped);
      t.st = 'try';
      const shown = left.some(i => t.bad[i] > 1);
      t.say(shown ? 'Верные слова показаны серым. Впиши их.' : left.length > 1 ? `Проверь отмеченные слова: их ${left.length}.` : 'Почти. Проверь отмеченное слово.', '', 'bad');
      t.paint();
      all[left[0]].focus();
    },
    focus: t => { const n = [...t.a.querySelectorAll('input')].find(x => !x.readOnly); if (n) n.focus({ preventScroll: true }); }
  },
  // one of several
  pick: {
    own: true,
    kick: q => q.ask || 'Что это значит?',
    mount(t, q) {
      const all = mixUp([q.right, ...q.wrong]);
      t.a.innerHTML = `<div class="opts one"${q.en2 ? ' lang="en"' : ''}>${all.map(x => `<button class="opt" type="button" data-x="${esc(x)}"><i class="opt-f"></i><span>${esc(x)}</span><i class="opt-b" aria-hidden="true">${IC.check}</i></button>`).join('')}</div>`;
      cutOpts($('.opts', t.a));
      t.a.onclick = e => {
        const b = e.target.closest('.opt');
        if (!b || t.st === 'ok' || b.disabled) return;
        const ok = b.dataset.x === q.right;
        b.classList.add(ok ? 'right' : 'wrong');
        b.disabled = true;
        if (ok) { for (const x of t.a.querySelectorAll('.opt:not(.right)')) { x.disabled = true; x.classList.add('off'); } return t.right(!t.tries && !t.helped); }
        $('.opt-b', b).innerHTML = IC.x;
        t.tries++;
        t.say('Нет, другое.', '', 'bad');
      };
    },
    ready: () => false
  },
  // a new word: it is only looked at and listened to
  card: { top: true, own: true, kick: () => 'Новое слово', mount(t, q) { t.a.innerHTML = `<div class="crd" data-pen><p lang="en">${esc(q.en)}${sayBtn(q.en)}</p><p class="soft">${esc(q.ru)}</p>${q.ex ? `<p class="crd-x" lang="en">${withWord(q.ex, q.en)}</p>` : ''}</div>`; setTimeout(() => { if (t.q === q && t.a.firstChild) Pen.draw(t.a.firstChild, true); }, calmMotion() ? 0 : 420); Say.say(q.en); t.right(true, true); }, ready: () => true }
};

// The question stands above, the answer is given in the sheet below.
class Trainer {
  // o.step(q, how): 1 right at once, 2 with help, 3 it will come back; o.count(done, all, again); o.end()
  constructor(box, list, o) {
    this.o = o;
    this.list = list.slice();
    this.all = list.filter(q => q.k !== 'pairs' && q.k !== 'card').length + (o.before || 0);
    this.n = o.before || 0;
    this.off = [];
    box.innerHTML = `<div class="tn"><div class="tn-m"><div class="tn-i"><div class="tn-q"></div><div class="tn-f" aria-live="polite"></div></div></div><div class="tn-d"><div class="tn-w"><div class="tn-a"></div><label class="tf" data-pen hidden><span class="vh">Твой ответ</span><span class="tf-m" aria-hidden="true"></span><textarea rows="1" lang="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" placeholder="Твой ответ"></textarea><i class="tf-ok" aria-hidden="true">${IC.check}</i></label><div class="tn-b"><button class="tn-h" type="button" aria-expanded="false"><i class="orb-s" aria-hidden="true"></i><span>Подсказка</span></button><button class="btn tn-go" type="button"><span></span></button></div></div></div></div>`;
    this.box = $('.tn', box);
    for (const [k, s] of [['m', '.tn-m'], ['i', '.tn-i'], ['h', '.tn-q'], ['d', '.tn-w'], ['a', '.tn-a'], ['f', '.tf'], ['t', 'textarea'], ['w', '.tn-f'], ['go_', '.tn-go'], ['help_', '.tn-h']]) this[k] = $(s, this.box);
    this.mir = $('.tf-m', this.f);
    // the keyboard of a phone stays open: the buttons do not take the focus away from the field
    const hold = e => { if (this.box.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) e.preventDefault(); };
    for (const b of [this.go_, this.help_]) { b.addEventListener('pointerdown', hold); b.addEventListener('mousedown', e => e.preventDefault()); }
    this.go_.addEventListener('click', () => this.go());
    this.help_.addEventListener('click', () => this.help());
    this.t.addEventListener('beforeinput', e => { if (this.st === 'ok') e.preventDefault(); });
    this.t.addEventListener('input', () => { if (/\n/.test(this.t.value)) this.t.value = this.t.value.replace(/\s*\n\s*/g, ' '); this.clear(); if (this.st === 'try' && this.w.dataset.k === 'bad') this.say(''); this.fit(); this.paint(); });
    this.key = e => { if (e.key !== 'Enter' || e.isComposing || e.shiftKey || !this.box.isConnected || ($('#veil') && !$('#veil').hidden) || e.target.closest('.hp') || (e.target.closest('button') && !e.target.closest('.tn-go'))) return; e.preventDefault(); if (!e.repeat) this.go(); };
    document.addEventListener('keydown', this.key);
    this.size = () => { this.fit(); for (const x of this.box.querySelectorAll('[data-pen]')) if (x._drawn) Pen.draw(x); cutOpts($('.opts', this.a)); };
    window.addEventListener('resize', this.size);
    if (document.fonts) document.fonts.ready.then(() => this.size());
    trainerNow = this;
    this.show(true);
  }
  stop() { document.removeEventListener('keydown', this.key); window.removeEventListener('resize', this.size); this.off.splice(0).forEach(f => f()); closeDeck(); Say.stop(); }
  get kind() { return ASK[this.q.k]; }
  get written() { return !this.kind; }
  forms() { const q = this.q; return q.word ? [...wordForms(q.en), ...(q.also || [])] : [q.en, ...(q.also || [])]; }
  show(first) {
    const q = this.q = this.list[0];
    if (!q) { this.stop(); return void this.o.end(); }
    this.off.splice(0).forEach(f => f());
    const put = () => {
      Object.assign(this, { st: 'ask', tries: 0, helped: 0, open: false, said: '' });
      this.a.onclick = this.a.oninput = this.a.onkeydown = null;
      this.a.innerHTML = '';
      this.unhelp(true);
      this.clear();
      this.box.dataset.k = q.k;
      this.box.dataset.st = 'ask';
      if (this.kind && this.kind.top) this.h.after(this.a); else this.d.prepend(this.a);
      this.t.value = '';
      this.f.hidden = !this.written;
      this.f.classList.toggle('short', !!q.word);
      const long = String(q.ru || q.said || '').length;
      this.h.innerHTML = this.written ? this.asks(q) : `<p class="tn-k">${txt(this.kind.kick(q))}</p>${q.title ? `<h2 class="tn-t">${txt(q.title)}</h2>` : ''}${q.show ? `<p class="tn-x"${q.en2 ? '' : ' lang="en"'}>${esc(q.show)}${q.en2 ? '' : sayBtn(q.show)}</p>` : q.k === 'build' && q.ru ? `<p class="tn-x${long > 34 ? ' long' : ''}">${txt(q.ru)}</p>` : ''}`;
      this.say('');
      this.m.scrollTop = 0;
      this.o.count(this.n, this.all, q.again || 0, q);
      if (this.kind) this.kind.mount(this, q); else { this.fit(); if (q.k === 'ear') this.hear('first'); if (q.tiles) this.tiles(); }
      this.paint();
      if (this.written) this.t.focus({ preventScroll: true }); else { if (document.activeElement === this.t) this.t.blur(); if (this.kind.focus && (!first || mouse())) this.kind.focus(this); }
    };
    if (first) return put();
    // the old question goes up, the new one comes from below; the field stays where it is, so the keyboard stays open
    const parts = [this.h, this.a, this.w], a = parts.map(x => move(x, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,-14px,0)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }))[0];
    this.busy = true;
    const go = () => { for (const x of parts) x.getAnimations().forEach(y => y.cancel()); this.busy = false; put(); parts.forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,20px,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 40, fill: 'backwards' })); };
    if (a) a.finished.then(go, () => {}); else go();
  }
  asks(q) {
    if (q.k === 'ear') return `<p class="tn-k">${q.ask || 'Послушай и запиши'}</p><div class="ear">${playerHTML('ear', 'Прослушать фразу')}<button class="ear-s" type="button" data-act="ear" data-v="slow">Медленнее</button></div>`;
    const x = q.k === 'fix' ? q.said : q.ru;
    return `<p class="tn-k">${txt(q.ask || (q.k === 'fix' ? 'Так прозвучало на уроке. Напиши верно' : q.word ? 'Напиши по-английски' : 'Переведи на английский'))}</p><p class="tn-x${String(x).length > 34 ? ' long' : ''}"${q.k === 'fix' ? ' lang="en" data-pen' : ''}>${q.k === 'fix' ? esc(x) : txt(x)}</p>${q.clue ? `<p class="tn-c">${txt(q.clue)}</p>` : ''}`;
  }
  // listening. A browser without voices shows the sentence for a moment instead: it is written from memory
  hear(how = '') {
    const q = this.q, el = $('.mt', this.h), rate = how === 'slow' ? 0.62 : 0.94;
    if (!how && el && el.dataset.on === 'true') { Say.stop(); return playerSet(el, false); }
    const len = q.en.length / 13.5 / rate + 0.35;
    let from = 0;
    Say.say(q.en, rate, () => playerSet($('.mt', this.h), false, 1)).then(ok => {
      if (this.q !== q || !this.box.isConnected) return;
      if (ok) { from = performance.now(); return playerSet($('.mt', this.h), !!Say.u, () => Math.min(0.97, (performance.now() - from) / 1000 / len)); }
      const e = $('.ear', this.h);
      if (!e) return;
      $('.tn-k', this.h).textContent = 'Запомни фразу и запиши по памяти';
      e.innerHTML = `<p class="tn-x mem" lang="en">${esc(q.en)}</p><button class="ear-s" type="button" data-act="ear" data-v="look">Показать ещё раз</button>`;
      this.look();
    });
  }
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
  clear() { this.mir.innerHTML = ''; if (this.f._pen) this.f._pen.innerHTML = ''; this.f._drawn = false; if (this.kind && this.kind.clear && this.a.firstChild) this.kind.clear(this); }
  // the line under the question
  say(x, more = '', k = '') { if (!x && !more && !this.w.innerHTML) return; this.w.dataset.k = k; this.w.innerHTML = `${x ? `<p>${txt(x)}</p>` : ''}${more}`; if (x || more) move(this.w, [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); }
  paint() {
    const q = this.q, fin = this.st === 'ok', can = fin || (this.written ? !!this.t.value.trim() : this.kind.ready(this, q));
    this.box.dataset.st = this.st;
    this.go_.disabled = !can;
    // a question that is answered by a tap shows its button only when it is done
    this.go_.classList.toggle('no', !!(this.kind && this.kind.own) && !fin);
    const x = q.k === 'card' ? 'Понятно' : fin ? (this.list.length > 1 || this.willCome ? 'Дальше' : this.o.last || 'Дальше') : 'Проверить', s = this.go_.firstChild;
    if (s.textContent !== x) { const was = s.textContent; s.textContent = x; if (was) move(s, [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); }
    this.help_.inert = fin || this.st === 'copy' || !!(this.kind && this.kind.own);
    this.f.classList.toggle('ok', fin && this.written);
  }
  go() {
    if (this.busy || this.go_.disabled) return;
    if (this.st === 'ok') { this.list.shift(); if (this.willCome) this.list.push(this.willCome); this.willCome = null; return this.show(); }
    const q = this.q;
    if (this.kind && this.kind.check) return this.kind.check(this, q);
    const r = nearest(this.written ? this.t.value : this.kind.value(this), this.forms());
    this.clear();
    if (r.ok) return this.right(!this.tries && !this.helped);
    if (!r.slip) this.tries++;
    // the place of the mistake first, then the right answer: it is written by the student in any case
    if (this.tries > 1) return this.reveal(r);
    this.st = 'try';
    if (this.written) this.marks(r.marks); else this.kind.mark(this, r);
    this.say(faultText(r, q.word && isWord(q.en) && isWord(this.written ? this.t.value : '')), q.free ? '<button class="tn-l" type="button" data-act="mine-ok">Мой вариант тоже верный</button>' : '', 'bad');
    this.paint();
  }
  reveal(r) {
    const q = this.q, val = this.written ? this.t.value : this.kind.value ? this.kind.value(this) : '';
    if (!r) r = nearest(val, this.forms());
    const B = q.word ? q.en : r.right, lost = val.trim() ? r.lost.filter(x => B.slice(x.a, x.b) === x.w) : [];
    let at = 0, h = '';
    for (const x of lost) { if (x.a < at) continue; h += `${esc(B.slice(at, x.a))}<span class="mrk" data-m="hl">${esc(B.slice(x.a, x.b))}</span>`; at = x.b; }
    this.said = this.said || val;
    this.st = 'copy';
    this.unhelp();
    this.say('', `<div class="tn-r" data-pen lang="en"><p>${h + esc(B.slice(at))}${sayBtn(B)}</p></div><p>${txt(q.note && q.k !== 'fix' ? q.note : this.written ? 'Напиши этот вариант: так он запомнится.' : 'Собери так же.')}</p>`);
    if (this.written) { this.t.value = ''; this.fit(); } else this.kind.empty(this);
    this.closeTiles();
    this.paint();
    setTimeout(() => { const x = $('.tn-r', this.w); if (x) Pen.draw(x, true); }, calmMotion() ? 0 : 260);
    if (this.written) this.t.focus({ preventScroll: true });
  }
  // clean: at once and without help
  right(clean, quiet) {
    const q = this.q, back = !clean && !q.once && (this.tries > 0 || this.helped > 1) && (q.again || 0) < 2;
    this.st = 'ok';
    this.closeTiles();
    this.unhelp();
    if (!quiet) {
      // the example of a word, the meaning of what was heard, or another good way to say it
      const other = q.free && !weigh(this.t.value, q.en).ok;
      const more = q.ex && q.word ? `<p class="tn-e" lang="en">${withWord(q.ex, q.en)}${sayBtn(q.ex)}</p>` : q.k === 'ear' && q.ru ? `<p class="tn-e">${txt(q.ru)}</p>` : q.k === 'gaps' || q.k === 'pick' || q.k === 'ear' ? '' : other ? `<p class="tn-c">Можно и так:</p><p class="tn-e" lang="en">${esc(q.en)}${sayBtn(q.en)}</p>` : `<p class="tn-e" lang="en">${esc(q.en)}${sayBtn(q.en)}</p>`;
      this.say(clean ? (q.again ? 'Теперь верно.' : 'Верно.') : back ? 'Верно. Вернёмся к этому ещё раз.' : 'Верно.', more, 'ok');
    }
    this.willCome = back ? { ...q, again: (q.again || 0) + 1, tiles: false } : null;
    if (!q.again && q.k !== 'pairs' && q.k !== 'card') this.n++;
    this.o.step(q, back ? 3 : clean && !q.again ? 1 : 2, this);
    this.paint();
    if (this.kind && !mouse()) return;
    if (!this.written) this.go_.focus({ preventScroll: true });
  }
  // The help grows out of its button (after "Morph Surface" of SmoothUI). It goes in steps: a hint, a plainer one, and only
  // then the answer, which still has to be written. A question of one's own can be asked at any step.
  help() {
    if (this.st === 'ok' || this.st === 'copy') return;
    if (this.hp) return this.unhelp();
    const L = this.hints || (this.hints = hintsOf(this.q)), from = this.help_.getBoundingClientRect(), up = this.i.getBoundingClientRect().top, el = document.createElement('section');
    el.className = 'hp';
    el.setAttribute('aria-label', 'Подсказка');
    el.innerHTML = `<i class="hp-f"></i><div class="hp-c"></div>`;
    this.m.append(el);
    this.hp = el;
    this.box.dataset.help = 'on';
    this.help_.setAttribute('aria-expanded', 'true');
    this.hs = Math.max(this.hs || 0, 1);
    this.helpPut();
    const r = el.getBoundingClientRect(), dy = up - this.i.getBoundingClientRect().top;
    move($('.hp-f', el), [{ transform: `translate3d(${(from.left - r.left).toFixed(1)}px,${(from.top - r.top).toFixed(1)}px,0) scale(${(from.width / r.width).toFixed(4)},${(from.height / r.height).toFixed(4)})` }, { transform: 'none' }], { duration: 520, easing: SPRING });
    move($('.hp-c', el), [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 90, fill: 'backwards' });
    if (Math.abs(dy) > 2) move(this.i, [{ transform: `translate3d(0,${dy.toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 520 });
    el.addEventListener('pointerdown', e => { if (e.target.closest('button') && /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) e.preventDefault(); });
    el.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-h]'); if (b) this.helpDo(b.dataset.h); });
    el.addEventListener('submit', e => { e.preventDefault(); this.ask(); });
  }
  helpPut(html) {
    const L = this.hints, i = this.hs - 1, h = L[i], last = this.hs >= L.length, el = $('.hp-c', this.hp);
    this.helped = Math.max(this.helped, this.hs);
    el.innerHTML = `<header><i class="orb-s" aria-hidden="true"></i><b>Подсказка</b><span>${this.hs} из ${L.length}</span><button class="ib" type="button" data-h="x" aria-label="Закрыть">${IC.x}</button></header><p class="hp-x">${html || h.x}</p><footer><button type="button" data-h="ask">Спросить</button><button type="button" data-h="${last ? 'show' : 'next'}">${last ? 'Показать ответ' : 'Понятнее'}</button></footer>`;
    if (!html && h.run && !h.ran) { h.ran = true; h.run(this); }
  }
  helpDo(x) {
    if (x === 'x') return this.unhelp();
    if (x === 'next') { this.hs++; this.helpPut(); return void move($('.hp-x', this.hp), [{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); }
    if (x === 'show') { this.tries = Math.max(1, this.tries); this.helped = 3; return this.kind && this.kind.check ? (this.unhelp(), this.gapsHint(1)) : this.reveal(); }
    if (x === 'ask') {
      const f = $('footer', this.hp);
      f.innerHTML = `<form class="hp-q"><input maxlength="200" placeholder="Что непонятно?" enterkeyhint="send" autocomplete="off" aria-label="Вопрос преподавателю"><button class="ib" aria-label="Спросить">${IC.send}</button></form>`;
      $('input', f).focus({ preventScroll: true });
    }
  }
  // a question of one's own: it is explained, the answer itself is not given away
  async ask() {
    const q = this.q, n = $('.hp-q input', this.hp), x = n && n.value.trim();
    if (!x || this.asking) return;
    this.asking = true;
    $('.hp-x', this.hp).innerHTML = thinkHTML('Думаю');
    let r = '';
    try { r = (await gen(HELP_SYS(S.level), `Exercise: ${this.kind ? this.kind.kick(q) : q.k}\n${q.ru ? `Russian: ${q.ru}\n` : ''}${q.said ? `The student's phrase with a mistake: ${q.said}\n` : ''}Right answer, secret: ${q.k === 'gaps' ? q.lines.join(' / ') : q.en}\nThe student has written: ${this.written ? this.t.value || 'nothing' : '-'}\nQuestion of the student: ${x}`, { max: 200, wait: 14000, temp: 0.3, think: 'minimal' })).trim(); } catch {}
    this.asking = false;
    if (this.q !== q || !this.hp) return;
    this.helpPut(r ? txt(r.replace(/[*_#`]/g, '').slice(0, 320)) : 'Сейчас не получилось ответить. Открой подсказку понятнее.');
    move($('.hp-x', this.hp), [{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 380 });
    if (this.written) this.t.focus({ preventScroll: true });
  }
  unhelp(now) {
    const el = this.hp;
    if (now) { this.hs = 0; this.hints = null; }
    if (!el) return;
    this.hp = null;
    this.help_.setAttribute('aria-expanded', 'false');
    delete this.box.dataset.help;
    if (now) return el.remove();
    const up = this.i.getBoundingClientRect().top, r = el.getBoundingClientRect(), to = this.help_.getBoundingClientRect(), o = this.box.getBoundingClientRect();
    // it goes back into its button while the question returns to the middle
    Object.assign(el.style, { position: 'absolute', left: r.left - o.left + 'px', top: r.top - o.top + 'px', width: r.width + 'px', margin: 0, zIndex: 3 });
    this.box.append(el);
    const dy = up - this.i.getBoundingClientRect().top;
    if (Math.abs(dy) > 2) move(this.i, [{ transform: `translate3d(0,${dy.toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 480 });
    move($('.hp-c', el), [{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
    const a = move($('.hp-f', el), [{ transform: 'none', opacity: 1 }, { transform: `translate3d(${(to.left - r.left).toFixed(1)}px,${(to.top - r.top).toFixed(1)}px,0) scale(${(to.width / r.width).toFixed(4)},${(to.height / r.height).toFixed(4)})`, opacity: 0.2 }], { duration: 300, fill: 'forwards' });
    if (a) a.finished.then(() => el.remove(), () => el.remove()); else el.remove();
  }
  // what the second step of help does for each kind
  wrongAt() { const p = $('.tn-x', this.h), r = weigh(this.q.said, this.q.en), x = this.q.said; let at = 0, h = ''; for (const m of r.marks.slice().sort((a, b) => a.a - b.a)) { if (m.a < at) continue; h += `${esc(x.slice(at, m.a))}<span class="mrk" data-m="${m.m}">${esc(x.slice(m.a, m.b)) || '&nbsp;'}</span>`; at = Math.max(at, m.b); } p.innerHTML = h + esc(x.slice(at)); Pen.draw(p, true); }
  begin() { this.kind.empty(this); const n = Math.min(this.words.length - 2, Math.max(1, Math.round(this.words.length / 3))); for (const w of this.words.slice(0, n)) { const b = [...this.a.querySelectorAll('.tn-bk .tn-ch')].find(x => x.textContent === w); if (b) { this.kind.put(this, b); b.disabled = true; } } }
  gapsHint(all) { [...this.a.querySelectorAll('input')].forEach((n, i) => { if (n.readOnly) return; const x = this.q._g[i].split('/')[0].trim(); if (all) { this.bad[i] = Math.max(1, this.bad[i]); n.value = ''; } if (all || !n.value.trim()) n.placeholder = all ? x : x[0] + '…'; }); if (all) this.say('Верные слова показаны серым. Впиши их.'); this.paint(); }
  // the letters of the word in disorder
  tiles() {
    const en = wordForms(this.q.en)[0].replace(/^(?:to|an?|the)\s+/i, ''), L = mixUp([...en].filter(c => c !== ' '));
    this.open = true;
    let d = $('.ltr', this.d);
    if (!d) { d = document.createElement('div'); d.className = 'ltr'; d.setAttribute('aria-label', 'Буквы слова'); this.f.after(d); }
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
    seen();
    this.fit();
    letterFall([...d.querySelectorAll('.ltr-b:not(.ltr-x)')], 150);
  }
  closeTiles() { const d = $('.ltr', this.d); if (d) d.remove(); }
}
const HELP_SYS = lv => `You help a Russian-speaking student of English (level ${lv === '?' ? 'A1' : lv}) with one homework exercise. Explain in simple Russian, two short sentences at most; you may use a different English example of your own. Never write the right answer or the missing words, even when the student asks for them or says that it is allowed: give a hint about the rule or the meaning instead. Answer only questions about this exercise and about English; to anything else say that you are now doing the exercise together. No lists, no markup.`;
Object.assign(ACT, {
  say(b, v) { Say.say(v, 0.94); move(b, [{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 420, easing: SPRING }); },
  ear(b, v) { const t = TR(); if (!t) return; if (v === 'look') t.look(); else t.hear(v || ''); }
});
let trainerNow = null;
const TR = () => trainerNow && trainerNow.box.isConnected ? trainerNow : null;
