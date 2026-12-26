'use strict';
// One task on one sheet. Its lines stand one under the other like the words of a song: the one that is open is in the middle, bright and with
// all that is needed to answer it, the others are pale and short. After an answer the next one glides to the middle; a wheel or a finger leafs
// through them. One button looks through all of the lines at once. What is right stays as it is. What is not gets its place marked and
// a hint; after the second try the right answer stands there with a word on why. On a computer the menu and the list of the tasks stand
// beside the sheet, on a phone the list flows out of the top.

// ---------- a field ----------
// It is as long as what is written in it: the same words stand behind it and give it its size, and on them the pen marks the letters
const hfHTML = (o = {}) => { const a = `lang="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="next" maxlength="${o.max || 160}" aria-label="${o.label || 'Твой ответ'}"`, v = esc(o.v || ''); return `<label class="hf ${o.line ? 'hf-l' : 'hf-w'}${o.cls ? ' ' + o.cls : ''}" data-pen><span class="hf-m" lang="en" aria-hidden="true">${v}</span>${o.line ? `<textarea rows="1" ${a}>${v}</textarea>` : `<input type="text" ${a} value="${v}">`}<i class="hf-u" aria-hidden="true"></i></label>`; };
const Hf = {
  of: f => $('input,textarea', f),
  val: f => Hf.of(f).value.replace(/\s+/g, ' ').trim(),
  fit(f) { if (f._pen) { f._pen.remove(); f._pen = null; } $('.hf-m', f).textContent = Hf.of(f).value; f.classList.toggle('full', !!Hf.val(f)); },
  set(f, v) { Hf.of(f).value = v; Hf.fit(f); },
  // the places the pen goes over; the letters of a line begin where the field begins
  mark(f, marks) {
    const v = Hf.of(f).value;
    let h = '', at = 0;
    for (const m of marks.slice().sort((a, b) => a.a - b.a)) { if (m.a < at) continue; const e = Math.min(v.length, m.b); h += `${esc(v.slice(at, m.a))}<span class="mrk" data-m="${m.m}">${esc(v.slice(m.a, e)) || '&nbsp;'}</span>`; at = Math.max(at, e); }
    $('.hf-m', f).innerHTML = h + esc(v.slice(at));
    Pen.draw(f, true);
  },
  // the field is closed, and what stands in it now is right
  end(f, x, cls) { const i = Hf.of(f); if (f._pen) { f._pen.remove(); f._pen = null; } i.readOnly = true; i.tabIndex = -1; i.blur(); $('.hf-m', f).innerHTML = x; f.classList.add('end', cls); }
};
const TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.8l4.6 4.5L19.2 7.4"/></svg>';

// ---------- the pieces of a sentence ----------
const hqEn = (x, cls = '') => `<p class="hq-s ${cls}" lang="en">${x}</p>`;
// What a sentence means is not told at first: a sign at its end opens the translation under it and takes it away again. Whoever has chosen in
// the settings to see it always has it at once; what was opened by hand stays so until the page is left
const ruShown = new Map(), ruIs = x => ruShown.has(x) ? ruShown.get(x) : wayOf('tr') === 1;
const ruBtn = x => x ? `<button class="ib spk trb" type="button" data-act="hw-tr" data-x="${esc(x)}" aria-expanded="${ruIs(x)}" aria-label="Перевод" title="Перевод">${IC.tr}</button>` : '';
const hqRu = x => x && ruIs(x) ? `<p class="hq-r">${twoSaid(txt(x))}</p>` : '';
// What stands under it glides to its new place; flow: so does the rest of the sheet
function ruTurn(b, flow = f => f()) {
  const x = b.dataset.x, on = b.getAttribute('aria-expanded') !== 'true', at = b.closest('.hq-l,.hq-lr,p'), box = at.parentElement, was = at.nextElementSibling, L = [...box.children].slice([...box.children].indexOf(at) + 1).filter(y => on || y !== was), a = L.map(y => y.offsetTop);
  ruShown.set(x, on);
  b.setAttribute('aria-expanded', String(on));
  if (on) flow(() => { const p = document.createElement('p'); p.className = 'hq-r'; p._x = ''; at.after(p); swapText(p, /^–/.test(x) ? x.replace(/\s–\s/g, '|– ') : x); });
  else if (was && was.matches('.hq-r')) {
    const g = was.cloneNode(true), y = was.offsetTop;
    g.setAttribute('aria-hidden', 'true');
    g.style.cssText = `position:absolute;left:${was.offsetLeft}px;top:${y}px;width:${was.offsetWidth}px;margin:0;pointer-events:none`;
    flow(() => was.remove());
    box.append(g);
    const m = move(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }), end = () => g.remove();
    if (m) m.finished.then(end, end); else end();
  }
  L.forEach((y, i) => { const d = a[i] - y.offsetTop; if (d) move(y, [{ transform: `translate3d(0,${d}px,0)` }, { transform: 'none' }], { duration: 440 }); });
  return on;
}
// two people talk: each of them has a line
const twoSaid = h => /^–/.test(h) ? h.replace(/\s–\s/g, '<br>– ') : h;
const heldBy = (h, x) => { const i = h.lastIndexOf(' ') + 1; return x ? `${h.slice(0, i)}<span class="nb">${h.slice(i)}${x}</span>` : h; };
// The word a form is made of stands before its field: go → went. safe: it is written for the page already
const baseBy = (b, f, safe) => b ? `<span class="hq-by"><em>${safe ? b : esc(b)}</em><i aria-hidden="true">→</i>${f}</span>` : f;
// the comma or the dot after the place stays with it
const holeIn = (q, hole) => heldBy(twoSaid(`${esc(q.a)}\u0001${esc(q.z)}`), ruBtn(q.ru)).replace(/\u0001([,.!?;:]*)/, (_, x) => x ? `<span class="hq-w1">${hole}${x}</span>` : hole);
const hqOpts = (list, ru, more = '') => `<div class="hq-o${more}" role="group">${list.map((x, i) => `<button class="hq-x" type="button" data-i="${i}" aria-pressed="false"${ru ? '' : ' lang="en"'}><span>${x === '–' ? 'без артикля' : ru ? txt(x) : esc(x)}</span></button>`).join('')}</div>`;
// The button and the rhythm of the phrase. The wave is made of the letters, so the same phrase looks the same. It goes with
// the voice, and a touch on it leads to that place
const hqWave = (x, n = 44) => { const w = waveOf(x, n).map(h => `<i style="--h:${h.toFixed(2)}"></i>`).join(''); return `<span class="hv-w" role="slider" tabindex="0" aria-label="Место в\u00a0записи" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span>${w}</span><span class="on">${w}</span></span>`; };
const hqVoice = (x, k = '') => `<div class="hv" data-on="false" data-x="${esc(x)}"><button class="hv-b" type="button" data-act="hw-say"${k ? ` data-v="${k}"` : ''} aria-label="Послушать">${IC.play}${IC.pause}</button>${hqWave(x)}<button class="hv-s" type="button" data-act="hw-slow" aria-pressed="false" aria-label="Медленнее" title="Медленнее">0,6×</button></div>`;
// a word comes to its new place from where it was
// the colour spreads over a button from the finger
const inkAt = (b, e) => { const r = b.getBoundingClientRect(), k = e && e.detail ? [e.clientX - r.left, e.clientY - r.top] : [r.width / 2, r.height / 2]; b.style.setProperty('--x', k[0].toFixed(0) + 'px'); b.style.setProperty('--y', k[1].toFixed(0) + 'px'); };
const flyFrom = (el, a, o) => { const b = el.getBoundingClientRect(); if (a && a.width && b.width) return move(el, [{ transform: `translate3d(${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px,${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 620, easing: SPRING, ...o }); };
const shakeIt = el => move(el, [{ transform: 'none' }, { transform: 'translate3d(-6px,0,0)' }, { transform: 'translate3d(5px,0,0)' }, { transform: 'translate3d(-3px,0,0)' }, { transform: 'none' }], { duration: 380, easing: 'ease-in-out' });
// Where a sentence is wrong. set: its words that have to go, or the two between which a word is missing; runs: the ones that stand together
// [from, to, what stands there in the right one]; at: the place is known beforehand
function wrongPlace(said, en, at) {
  const A = said.split(' '), B = en.trim().split(/\s+/), P = common(A, B, (a, b) => bareWord(a) === bareWord(b)), set = new Set(), runs = [], gaps = [];
  let i = 0, j = 0;
  for (const [p, q] of [...P, [A.length, B.length]]) {
    if (p > i) runs.push([i, p, B.slice(j, q).join(' ')]);
    else if (q > j) { gaps.push([p, B.slice(j, q).join(' ')]); if (p) set.add(p - 1); if (p < A.length) set.add(p); }
    i = p + 1; j = q + 1;
  }
  // the words are all there and only stand in another order: they are written anew as one place
  if (!at && runs.length + gaps.length > 1 && A.map(bareWord).sort().join() === B.map(bareWord).sort().join()) { const s = A.findIndex((w, k) => bareWord(w) !== bareWord(B[k])), e = A.length - A.findLastIndex((w, k) => bareWord(w) !== bareWord(B[k])) - 1; at = [s, A.length - e, B.slice(s, B.length - e).join(' ')]; gaps.length = 0; }
  const R = at ? [[at[0], at[1], at[2]]] : runs;
  if (at) set.clear();
  for (const r of R) for (let k = r[0]; k < r[1]; k++) set.add(k);
  return { set, runs: R, gaps };
}
// Why it is so, for one place of a sentence: a general rule is named only when it speaks of this very place
function tipAt(q, en, a, b, or) { if (q.tip) return q.tip; for (const [re, x] of TIPS) { const m = re.exec(en); if (m && m.index < b && m.index + m[0].length > a) return x; } return or; }
// end: the right answer stands there already, and an advice on how to look for it comes too late
const tipGap = (q, w, end) => tipAt(q, q.a + w + q.z, q.a.length, q.a.length + w.length, end ? '' : 'Прочитай фразу целиком: соседние слова подсказывают, какое здесь нужно.');
const tipSpot = (q, end) => { const l = weigh(q.said, q.en).lost[0]; return l ? tipAt(q, q.en, l.a, l.b, end ? '' : 'Проверь каждое слово: время, форму, предлог и артикль.') : q.tip || (end ? '' : 'Посмотри, нет ли здесь лишнего слова.'); };
// the right sentence, and what was missed in it stands out
function hqBest(x, r) { let h = '', i = 0; for (const w of r ? r.lost.slice().sort((a, b) => a.a - b.a) : []) if (w.a >= i) { h += `${esc(x.slice(i, w.a))}<b>${esc(x.slice(w.a, w.b))}</b>`; i = w.b; } return h + esc(x.slice(i)); }

// ---------- the kinds ----------
// name: in the list; ask: what is to be done, over the lines; sec: how long one line takes. For a line: html(q, i, T), on(L, P): it is laid, full(L): there is
// an answer, test(L): { ok, r } is it right, no(L, P, x): the first time it is not, ok and bad: how it stands in the end, why(L, x, end): what is said
// about it, hints(L): steps of help { x, run }. tries: how many of them there are, when not two
// quick: so long after the answer the sheet goes on by itself
const pickOne = {
  quick: 460,
  on(L, P) { L.X = [...L.el.querySelectorAll('.hq-x')]; L.el.addEventListener('click', e => { const b = e.target.closest('.hq-x'); if (b && P.can(L)) { inkAt(b, e); this.pick(L, P, +b.dataset.i); } }); },
  pick(L, P, i, quiet) {
    if (L.v === i || L.X[i].disabled) return;
    L.v = i;
    L.X.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    this.fill(L, L.X[i]);
    if (!quiet) P.changed(L);
  },
  fill(L, b) { const g = $('.hq-g b', L.el); if (!g) return; const x = L.q.o[L.v]; g.textContent = x === '–' ? '' : x; g.parentElement.classList.add('on'); g.parentElement.classList.toggle('none', x === '–'); if (b) flyFrom(g, b.firstChild.getBoundingClientRect()); },
  key(L, P, n) { if (L.X[n]) this.pick(L, P, n); },
  full: L => L.v != null,
  test: L => ({ ok: L.v === L.q.r }),
  back(L, P, v) { this.pick(L, P, v, true); },
  keep: L => L.v,
  no(L) { const b = L.X[L.v]; b.classList.add('no'); b.disabled = true; b.setAttribute('aria-pressed', 'false'); shakeIt(b); L.v = null; },
  ok(L) { const b = L.X[L.q.r]; b.classList.add('ok'); b.insertAdjacentHTML('beforeend', TICK); this.shut(L); },
  bad(L) {
    const b = L.X[L.v];
    if (b) { b.classList.add('no'); b.setAttribute('aria-pressed', 'false'); shakeIt(b); }
    L.v = L.q.r;
    L.X[L.v].classList.add('ok');
    this.fill(L, L.X[L.v]);
    this.shut(L);
  },
  shut(L) { for (const b of L.X) { b.disabled = true; if (!b.classList.contains('ok') && !b.classList.contains('no')) b.classList.add('off'); } const g = $('.hq-g', L.el); if (g) { const w = g.offsetWidth; g.classList.add('end'); move(g, [{ width: w + 'px' }, { width: g.offsetWidth + 'px' }], { duration: 420 }); } }
};
// what is written into a field
const writeIt = {
  on(L, P) {
    L.F = [...L.el.querySelectorAll('.hf')];
    for (const f of L.F) this.wire(f, L, P);
  },
  wire(f, L, P) {
    const i = Hf.of(f);
    Hf.fit(f);
    i.addEventListener('input', () => { if (/\n/.test(i.value)) i.value = i.value.replace(/\n+/g, ' '); Hf.fit(f); P.changed(L); });
    i.addEventListener('focus', () => { P.here(L); });
    i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); P.enter(i); } });
  },
  full: L => L.F.every(f => Hf.val(f)),
  keep: L => L.F.map(f => Hf.val(f)),
  back(L, P, v) { arrOf(v).forEach((x, i) => { if (L.F[i]) Hf.set(L.F[i], x); }); },
  no(L, P, x) { Hf.mark(L.F[0], x.r.marks); },
  ok(L, P, x) { Hf.end(L.F[0], esc(x && x.said || Hf.val(L.F[0])), 'ok'); L.F[0].insertAdjacentHTML('beforeend', TICK); },
  bad(L, P, x) { const v = Hf.val(L.F[0]); Hf.end(L.F[0], v ? `<s>${esc(v)}</s>` : '', 'no'); this.best(L, L.q.en, x && x.r); },
  best(L, en, r) { L.el.querySelector('.hq-n').insertAdjacentHTML('beforebegin', `<p class="hq-b" lang="en">${hqBest(en, r)}${sayBtn(en)}</p>`); }
};

// A slip does not count as a mistake. Where the form of the word is the task (exact), only two letters in each other's place are one
const slipped = (K, r) => !!r && !!r.slip && (!K.exact || !!r.swap);
// How wide a text is, in parts of its own size: a line can choose its size before it is laid
const wideOf = (() => { let c; return (x, e) => { c = c || document.createElement('canvas').getContext('2d'); const s = getComputedStyle(e), k = parseFloat(s.letterSpacing) / parseFloat(s.fontSize) || 0; c.font = `${s.fontWeight} 100px ${s.fontFamily}`; return c.measureText(x).width / 100 + k * x.length; }; })();
// words in one row, or in two of about the same length when one is too small for them: where the second begins
// put together it stands in one line: so many letters are still easy to read on a small phone
const ONE_LINE = 44;
const halfOf = (W, gap) => { const len = L => L.reduce((a, b) => a + b, 0) + gap * (L.length - 1); let at = 0, best = Infinity; for (let i = 1; i < W.length; i++) { const m = Math.max(len(W.slice(0, i)), len(W.slice(i))); if (m < best) { best = m; at = i; } } return [at, best]; };
const PAPER = {
  gap: {
    ...pickOne, name: HWK.gap, ask: 'Выбери верное слово', sec: 9,
    html: q => `${hqEn(holeIn(q, `<span class="hq-g"><b></b>${q.o.map(x => `<i>${x === '–' ? '' : esc(x)}</i>`).join('')}</span>`))}${hqRu(q.ru)}${hqOpts(q.o, false, ' in')}`,
    why: (L, x, end) => tipGap(L.q, L.q.o[L.q.r], end),
    test: L => ({ ok: L.v === L.q.r, v: L.q.o[L.v] }),
    // the options that the model has written may fit both
    mine: L => !!L.q.m && !!L.said,
    good(L, said) { L.v = L.q.o.indexOf(said); if (L.v < 0) return; const b = L.X[L.v]; b.classList.add('ok'); b.insertAdjacentHTML('beforeend', TICK); this.fill(L); this.shut(L); },
    hints: L => [{ x: txt(tipGap(L.q, L.q.o[L.q.r])) }, L.X.filter(b => !b.disabled).length > 2 && { x: 'Один лишний вариант убран.', run: () => { const b = L.X.find((b, i) => i !== L.q.r && !b.disabled && i !== L.v) || L.X.find((b, i) => i !== L.q.r && !b.disabled); b.disabled = true; b.classList.add('off'); if (L.v === +b.dataset.i) { L.v = null; b.setAttribute('aria-pressed', 'false'); $('.hq-g b', L.el).textContent = ''; } } }]
  },
  tf: {
    ...pickOne, name: HWK.tf, ask: 'Послушай и реши', sub: T => T.text ? 'Верно ли это по\u00a0рассказу' : T.q.every(q => hasRu(q.x)) ? 'Верно ли переведено то, что звучит' : 'Верно ли написанное', sec: 15, tries: 1,
    head: T => T.text ? hqVoice(T.text, 'all') : '',
    html: q => `${q.say ? hqVoice(q.say) : ''}<p class="hq-s hq-t"${hasRu(q.x) ? '' : ' lang="en"'}>${txt(q.x)}</p>${hqOpts(['Верно', 'Неверно'], true)}`,
    test: L => ({ ok: (L.v === 0) === !!L.q.ok }),
    set(L) { L.q.r = L.q.ok ? 0 : 1; },
    // what was heard can be read afterwards
    why: L => L.q.say ? `<span lang="en">${esc(L.q.say)}</span>${L.q.ru ? ` ${txt(L.q.ru)}` : ''}` : txt(L.q.why || ''), html_: true,
    after(P, T) { if (T.text) P.under(`<p class="hq-c" lang="en">${esc(T.text)}</p>`); },
    hints: L => [{ x: 'Послушай ещё раз, медленнее.', run: P => P.say(L.q.say ? $('.hv', L.el) : $('.hv', P.v), 0.62) }]
  },
  form: {
    ...writeIt, exact: true, name: HWK.form, ask: 'Поставь слово в\u00a0нужную форму', sub: 'Перед стрелкой стоит начальная форма', sec: 17,
    html: q => `${hqEn(holeIn(q, `${baseBy(q.b, hfHTML({ max: 60 }))}`))}${hqRu(q.ru)}`,
    // one may write the whole sentence too: then only its place counts
    test(L) { const q = L.q, v = Hf.val(L.F[0]), a = nearest(v, [q.en, ...arrOf(q.also)]), r = a.ok ? a : inPlace(v, q, [q.b || '']) || a; return { ok: r.ok, r, said: r.right, v }; },
    mine: () => true,
    bad(L) { const v = Hf.val(L.F[0]); Hf.end(L.F[0], `${v ? `<s>${esc(v)}</s> ` : ''}<b>${esc(L.q.en)}</b>`, 'mend'); },
    why: (L, x, end) => tipGap(L.q, L.q.en, end),
    hints: L => [{ x: txt(tipGap(L.q, L.q.en)) }, { x: `Первая буква и длина: <span class="hq-z" lang="en">${esc(bones(L.q.en))}</span>` }]
  },
  ear: {
    ...writeIt, name: HWK.ear, ask: 'Запиши на слух', sub: 'По-английски, слово в\u00a0слово', sec: 26,
    html: q => `${hqVoice(q.en)}${hfHTML({ line: true, max: 200 })}`,
    test(L) { const v = Hf.val(L.F[0]), r = weigh(v, L.q.en); return { ok: r.ok, r, said: L.q.en, v }; },
    bad(L, P, x) { writeIt.bad.call(this, L, P, x); const b = $('.hq-b', L.el); b.insertAdjacentHTML('beforeend', ruBtn(L.q.ru)); b.insertAdjacentHTML('afterend', hqRu(L.q.ru)); },
    why: () => '',
    first: (L, x) => faultText(x.r),
    hints: L => [{ x: `Во фразе ${nWords(L.q.en)} ${nWord(nWords(L.q.en), 'слово', 'слова', 'слов')}. Послушай медленнее.`, run: P => P.say($('.hv', L.el), 0.62) }, { x: `Первые буквы: <span class="hq-z" lang="en">${esc(bones(L.q.en))}</span>` }]
  },
  trans: {
    ...writeIt, name: HWK.trans, ask: 'Переведи', sub: T => !T.q.some(q => q.o) ? 'Напиши по-английски' : T.q.every(q => q.o) ? 'Выбери верный перевод' : 'Русские фразы – на\u00a0английский, к\u00a0английским выбери перевод', sec: 30,
    kind: q => q.o ? pickOne : writeIt,
    html: q => q.o ? `${hqEn(sayLine(q.en))}${hqOpts(q.o, true, ' hq-3')}` : `<p class="hq-s">${txt(q.ru)}</p>${hfHTML({ line: true, max: 200, label: 'По-английски' })}`,
    on(L, P) { this.kind(L.q).on.call(this.kind(L.q), L, P); },
    pick(L, P, i, q) { pickOne.pick(L, P, i, q); },
    key(L, P, n) { if (L.q.o) pickOne.key(L, P, n); },
    full(L) { return this.kind(L.q).full(L); },
    keep(L) { return this.kind(L.q).keep(L); },
    back(L, P, v) { this.kind(L.q).back(L, P, v); },
    test(L) { if (L.q.o) return pickOne.test(L); const v = Hf.val(L.F[0]), r = nearest(v, waysOf(L.q)); return { ok: r.ok, r, said: r.ok ? r.right : v, v }; },
    no(L, P, x) { this.kind(L.q).no(L, P, x); }, ok(L, P, x) { this.kind(L.q).ok(L, P, x); }, bad(L, P, x) { this.kind(L.q).bad(L, P, x); },
    mine: L => !L.q.o,
    // a rule is told only when it is about the place where the mistake is
    why: (L, x) => L.q.o ? '' : L.q.tip || (x && x.r && x.r.lost[0] ? tipAt({}, L.q.en, x.r.lost[0].a, x.r.lost[0].b, '') : ''),
    hints: L => L.q.o ? pickOneOut(L) : [L.q.tip && { x: txt(L.q.tip) }, { x: `Первые буквы: <span class="hq-z" lang="en">${esc(bones(L.q.en))}</span>` }]
  },
  words: {
    ...writeIt, name: HWK.words, ask: 'Вспомни слова', sub: 'Напиши их\u00a0по-английски', sec: 12, cls: 'hq-2',
    html: q => `<p class="hq-s">${txt(q.ru)}</p>${hfHTML({ line: true, max: 60, label: 'По-английски' })}`,
    test(L) { const v = Hf.val(L.F[0]), r = nearest(v, [...wordForms(L.q.en), ...arrOf(L.q.also)]); return { ok: r.ok, r, said: r.ok ? r.right : L.q.en, v, near: r.ok || r.slip ? '' : twinOf(v, L.q) }; },
    no(L, P, x) { if (!x.near) writeIt.no(L, P, x); },
    mine: L => L.st === 'bad',
    first: (L, x) => faultText(x.r, true),
    why: L => L.q.ex ? `<span lang="en">${exHTML(L.q.ex, L.q.en)}</span>` : '', html_: true,
    hints: L => { const gap = L.q.ex && withWord(L.q.ex, L.q.en, true), en = wordForms(L.q.en)[0], bare = en.replace(/^(?:to|an?|the)\s+/i, ''); return [{ x: gap ? `Это слово из фразы: <span lang="en">${gap}</span>` : txt(`${bare.length} ${nWord(bare.length, 'буква', 'буквы', 'букв')}, первая «${bare[0]}».`) }, { x: `Первая буква и длина: <span class="hq-z" lang="en">${esc(bones(en))}</span>` }]; }
  },
  // The sentence lies in pieces: small ones, in one row, a long one in two. What is put together is a line of text and nothing else, always
  // one line: a long one is written smaller. A taken piece leaves its place empty, so nothing in the row moves
  build: {
    name: HWK.build, ask: 'Собери фразы', sub: T => `Нажимай на\u00a0слова по\u00a0порядку. Их\u00a0можно перетаскивать${T.q.some(q => q.w && q.w.length > bitsOf(q.en).length) ? ', а\u00a0одно бывает лишним' : ''}`, sec: 22, quick: 900,
    // an expression of the dictionary is asked for in Russian; the sign of the translation comes when the sentence is put together
    html: q => `${q.word && q.ru ? `<p class="hq-s">${txt(q.ru)}</p>` : ''}<div class="hq-l" lang="en"><span${/[.?!]$/.test(q.en) ? ` data-z="${q.en.slice(-1)}"` : ''}></span></div>${q.word || wayOf('tr') !== 1 ? '' : hqRu(q.ru)}<div class="hq-k" lang="en">${q.w.map((w, i) => `<button class="hq-x" type="button" data-i="${i}"><span>${esc(w)}</span></button>`).join('')}</div>`,
    on(L, P) {
      L.X = [...L.el.querySelectorAll('.hq-k .hq-x')];
      L.line = $('.hq-l span', L.el);
      L.w = [];
      // the width of the sheet changes, or its letters have come
      const see = () => { const w = L.el.clientWidth; if (w && w !== L.wide) { L.wide = w; this.size(L); } };
      if (window.ResizeObserver) new ResizeObserver(see).observe(L.el);
      if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => this.size(L));
      L.el.addEventListener('click', e => { const b = e.target.closest('.hq-x'); if (!b || !P.can(L) || b.disabled || L.eat) return; if (b.parentElement === L.line) this.out(L, b); else this.put(L, b); P.changed(L); });
      L.line.addEventListener('pointerdown', e => { const c = e.target.closest('.hq-x'); if (c && !e.button && !c.disabled && P.can(L) && L === P.cur) this.lift(L, P, c, e); });
      L.line.addEventListener('keydown', e => { const c = e.target.closest('.hq-x'), to = c && { ArrowLeft: c.previousElementSibling, ArrowRight: c.nextElementSibling }[e.key]; if (!to || !P.can(L)) return; e.preventDefault(); this.glide(L, () => e.key === 'ArrowLeft' ? to.before(c) : to.after(c)); c.focus(); this.order(L); P.changed(L); });
    },
    // The pieces: as large as one row allows, and when that is too small, two rows. The line: as large as the whole of it allows, so its
    // letters do not change their size with every word
    size(L) {
      const k = L.X[0].parentElement, l = L.line.parentElement, room = L.el.clientWidth - parseFloat(getComputedStyle(L.el).paddingLeft), big = parseFloat(getComputedStyle(k).columnGap) || 17, low = big * 0.8;
      if (room < 1) return;
      const W = L.X.map(b => wideOf(b.textContent, b)), gap = 0.34, all = W.map(w => Math.max(2.2, w + 1.3)), one = all.reduce((a, b) => a + b, 0) + gap * (all.length - 1);
      let f = Math.min(big, room / one), at = 0;
      if (f < low) { const [i, w] = halfOf(all, gap); at = i; f = Math.min(big, room / w); }
      k.style.setProperty('--cf', `${(f - 0.05).toFixed(2)}px`);
      let br = $('br', k);
      if (!at) { if (br) br.remove(); } else { br = br || document.createElement('br'); L.X[at].before(br); }
      const S = this.sep ? 0.27 : 0, long = A => A.reduce((a, x) => a + wideOf(x, L.X[0]), 0) + S * (A.length - 1) + 0.3, words = [...L.line.children].map(c => c.textContent), full = parseFloat(getComputedStyle(l).fontSize);
      const z = Math.min(full, room / Math.max(long(words), long(this.bits(L))));
      // homework of before may hold a longer one: letters of nine pixels help nobody, so only that one goes on in a second row
      l.classList.toggle('long', z < 12.5);
      l.style.setProperty('--lf', `${Math.max(12.5, z).toFixed(2)}px`);
    },
    order(L) { L.w = [...L.line.children].map(c => +c.dataset.i); this.paint(L); },
    // A piece of the line is taken with the finger and carried to another place, the others make room. Only touched, it goes back to the row
    lift(L, P, c, e) {
      const id = e.pointerId, box = L.line, x0 = e.clientX, y0 = e.clientY;
      let on = false, dx = 0, dy = 0, moved = false;
      const lay = () => { const o = box.getBoundingClientRect(); return [...box.children].map(k => ({ k, x: o.left + k.offsetLeft - box.offsetLeft, y: o.top + k.offsetTop - box.offsetTop, w: k.offsetWidth, h: k.offsetHeight })); };
      const go = y => {
        if (y.pointerId !== id) return;
        if (!on) { if (Math.hypot(y.clientX - x0, y.clientY - y0) < 6) return; on = true; const r = lay().find(r => r.k === c); dx = x0 - r.x; dy = y0 - r.y; c.classList.add('lift'); try { c.setPointerCapture(id); } catch {} }
        const R = lay(), me = R.find(r => r.k === c), mx = y.clientX - dx + me.w / 2, my = y.clientY - dy + me.h / 2, rest = R.filter(r => r.k !== c), near = Math.min(...rest.map(r => Math.abs(r.y + r.h / 2 - my)));
        // the row of the line that is nearest, and in it the first piece whose middle is further to the right
        const row = rest.filter(r => Math.abs(r.y + r.h / 2 - my) < near + 4), to = row.find(r => mx < r.x + r.w / 2), ref = to ? to.k : row.length ? row[row.length - 1].k.nextElementSibling : null;
        if (row.length && ref !== c && ref !== c.nextElementSibling) { this.glide(L, () => box.insertBefore(c, ref), false, c); moved = true; }
        const at = lay().find(r => r.k === c);
        c.style.transform = `translate3d(${(y.clientX - dx - at.x).toFixed(1)}px,${(y.clientY - dy - at.y).toFixed(1)}px,0)`;
      };
      const end = y => {
        if (y.pointerId !== id) return;
        for (const [k, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) window.removeEventListener(k, f);
        if (!on) return;
        const a = c.style.transform;
        c.style.transform = '';
        c.classList.remove('lift');
        move(c, [{ transform: a }, { transform: 'none' }], { duration: 420, easing: SPRING });
        L.eat = true; setTimeout(() => { L.eat = false; }, 60);
        if (moved) { this.order(L); P.changed(L); }
      };
      for (const [k, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) window.addEventListener(k, f);
    },
    // from the row into the line and back
    put(L, b, still) { const c = b.cloneNode(true), a = b.getBoundingClientRect(); this.glide(L, () => { L.line.append(c); L.w.push(+b.dataset.i); }, still); b.disabled = true; b.classList.add('gone'); if (!still) flyFrom(c, a); this.paint(L); },
    out(L, c) { const b = L.X[+c.dataset.i], a = c.getBoundingClientRect(); this.glide(L, () => { c.remove(); L.w = L.w.filter(i => i !== +c.dataset.i); }); b.disabled = false; b.classList.remove('gone'); flyFrom(b, a); this.paint(L); },
    // the pieces that stay in the line move together
    glide(L, f, still, but) { const C = [...L.line.children].filter(x => x !== but), a = C.map(x => x.getBoundingClientRect()); f(); this.size(L); if (still) return; C.forEach((x, i) => { if (x.isConnected) { const b = x.getBoundingClientRect(); if (Math.abs(a[i].left - b.left) + Math.abs(a[i].top - b.top) > 0.5) move(x, [{ transform: `translate3d(${(a[i].left - b.left).toFixed(1)}px,${(a[i].top - b.top).toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 380 }); } }); },
    paint(L) { for (const x of L.line.children) x.classList.remove('no'); L.line.parentElement.classList.toggle('full', L.w.length > 0); },
    // what it is put together of, and what stands between the pieces
    bits: L => bitsOf(L.q.en), sep: ' ',
    said(L) { return L.w.map(i => L.q.w[i]).join(this.sep); },
    full(L) { return L.w.length >= this.bits(L).length; },
    keep: L => L.w,
    back(L, P, v) { for (const i of arrOf(v)) if (L.X[i] && !L.X[i].disabled) this.put(L, L.X[i], true); },
    test(L) { const r = nearest(this.said(L), waysOf(L.q)); return { ok: r.ok, r, said: r.ok ? r.right : this.said(L) }; },
    // the pieces that stand where they should stay as they are
    no(L, P, x) { const C = [...L.line.children], A = C.map(c => norm(c.textContent)), B = this.bits(L).map(norm), hold = new Set(common(A, B, (a, b) => a === b).map(p => p[0])); C.forEach((c, i) => { if (!hold.has(i)) { c.classList.add('no'); shakeIt(c); } }); },
    ok(L) { for (const c of L.line.children) { c.classList.remove('no'); c.classList.add('ok'); c.disabled = true; } this.shut(L); },
    bad(L) {
      const W = this.bits(L), at = new Map();
      for (const c of L.line.children) at.set(norm(c.textContent), c.getBoundingClientRect());
      L.line.innerHTML = W.map(w => `<button class="hq-x ok" type="button" disabled><span>${esc(w)}</span></button>`).join('');
      this.size(L);
      for (const c of L.line.children) flyFrom(c, at.get(norm(c.textContent)));
      this.shut(L);
    },
    shut(L) { L.el.classList.add('done'); const l = $('.hq-l', L.el); l.insertAdjacentHTML('beforeend', sayBtn(L.q.en) + (L.q.word ? '' : ruBtn(L.q.ru))); if (!L.q.word && !$('.hq-r', L.el)) l.insertAdjacentHTML('afterend', hqRu(L.q.ru)); },
    mine: L => L.st === 'bad',
    good(L, said) { L.line.innerHTML = said.split(this.sep).map(w => `<button class="hq-x ok" type="button" disabled><span>${esc(w)}</span></button>`).join(''); L.line.parentElement.classList.add('full'); this.size(L); this.shut(L); },
    first(L) {
      const A = [...L.line.children].map(c => norm(c.textContent)), B = bitsOf(L.q.en).map(norm), odd = A.some(w => A.filter(x => x === w).length > B.filter(x => x === w).length);
      return odd ? 'Одно слово здесь лишнее.' : A.length < B.length ? 'Здесь не\u00a0хватает слова.' : 'Слова верные, но\u00a0порядок другой.';
    },
    // an expression of the dictionary has nothing to explain in its order
    why: L => L.q.word ? '' : L.q.tip || tipOrder(L.q.en),
    hints: L => [!L.q.word && { x: txt(L.q.tip || tipOrder(L.q.en)) }, { x: 'Начало уже на месте. Продолжай.', run: () => { const K = L.K, W = K.bits(L), n = Math.min(W.length - 2, Math.max(1, Math.round(W.length / 3))); for (const c of [...L.line.children]) K.out(L, c); for (const w of W.slice(0, n)) { const b = L.X.find(x => !x.disabled && norm(x.textContent) === norm(w)); if (b) K.put(L, b); } } }]
  },
  // Every word can be touched: the one that is touched opens and is written anew in its place. Wrong words that stand together open together
  spot: {
    name: HWK.spot, ask: 'Найди и исправь ошибку', sec: 22,
    sub: 'Нажми на\u00a0слово и\u00a0исправь его. Если слова не\u00a0хватает, допиши рядом',
    word: (L, i) => `<button class="hq-w" type="button" data-i="${i}">${esc(L.W[i])}</button>`,
    html(q) { const L = { W: q.said.split(' ') }; return `${hqEn(L.W.map((_, i) => i < L.W.length - 1 ? this.word(L, i) : `<span class="nb">${this.word(L, i)}${ruBtn(q.ru)}</span>`).join(' '), 'hq-e')}${hqRu(q.ru)}`; },
    on(L, P) {
      L.p = $('.hq-e', L.el);
      L.W = L.q.said.split(' ');
      L.el.addEventListener('click', e => { const b = e.target.closest('.hq-w'); if (b && P.can(L)) { this.open(L, P, +b.dataset.i); P.changed(L); } });
    },
    where(L) { return L.bad || (L.bad = wrongPlace(L.q.said, L.q.en, L.q.at)); },
    fields: L => [...L.p.querySelectorAll('.hf')],
    was: (L, f) => L.W.slice(+f.dataset.i, +f.dataset.i + +f.dataset.n).join(' '),
    open(L, P, i, v) {
      const [a, z] = this.where(L).runs.find(r => i >= r[0] && i < r[1]) || [i, i + 1], b = $(`.hq-w[data-i="${a}"]`, L.p);
      if (!b) return;
      // the place that was opened before and has stayed as it was closes again
      for (const f of this.fields(L)) if (Hf.val(f) === this.was(L, f)) this.close(L, f);
      b.insertAdjacentHTML('beforebegin', hfHTML({ max: 60, v: v == null ? L.W.slice(a, z).join(' ') : v, label: 'Исправь это место' }));
      const f = b.previousElementSibling, x = Hf.of(f);
      f.dataset.i = a; f.dataset.n = z - a;
      for (let k = a; k < z; k++) { const c = $(`.hq-w[data-i="${k}"]`, L.p); if (k > a) (c.previousSibling || c.parentElement.previousSibling).remove(); c.remove(); }
      writeIt.wire(f, L, P);
      if (v == null) { x.focus({ preventScroll: true }); x.select(); }
    },
    close(L, f) { const i = +f.dataset.i; f.insertAdjacentHTML('beforebegin', Array.from({ length: +f.dataset.n }, (_, k) => this.word(L, i + k)).join(' ')); f.remove(); },
    said(L) { const W = L.W.slice(); for (const f of this.fields(L)) { W.fill('', +f.dataset.i, +f.dataset.i + +f.dataset.n); W[+f.dataset.i] = Hf.val(f); } return W.filter(Boolean).join(' '); },
    full(L) { return this.fields(L).some(f => Hf.val(f) !== this.was(L, f)); },
    keep(L) { return this.fields(L).filter(f => Hf.val(f) !== this.was(L, f)).map(f => [+f.dataset.i, Hf.val(f)]); },
    back(L, P, v) { for (const x of arrOf(v)) if (Array.isArray(x)) this.open(L, P, x[0], String(x[1])); },
    test(L) { const v = this.said(L), r = nearest(v, waysOf(L.q)); return { ok: r.ok, r, said: r.ok ? r.right : v, v }; },
    no(L) { const B = this.where(L).set; for (const f of this.fields(L)) { if (!B.has(+f.dataset.i) || Hf.val(f) === this.was(L, f)) this.close(L, f); else Hf.mark(f, [{ a: 0, b: Hf.of(f).value.length, m: 'wave' }]); } },
    // what the place needs: another word, one more or one less
    first(L) {
      const { set, runs } = this.where(L), f = this.fields(L).find(f => set.has(+f.dataset.i));
      if (!f) return 'Здесь всё верно. Ошибка в\u00a0другом месте.';
      const i = +f.dataset.i, r = runs.find(r => i >= r[0] && i < r[1]);
      return r ? r[2] ? 'Место найдено. Здесь нужно другое слово или другая форма.' : 'Место найдено. Это слово здесь лишнее, сотри его.' : 'Место найдено. Здесь не\u00a0хватает слова.';
    },
    ok(L) { this.shut(L); },
    bad(L) { this.shut(L); },
    // what was wrong is struck through, beside it stands how it should be
    shut(L) {
      const D = wordDiff(L.q.said, L.q.en);
      L.p.innerHTML = D ? diffHTML(D) + sayBtn(L.q.en) + ruBtn(L.q.ru) : `<b>${sayLine(L.q.en, ruBtn(L.q.ru))}</b>`;
      L.el.classList.add('done');
      const b = $('b', L.p); if (b) move(b, [{ opacity: 0, transform: 'translate3d(0,-.4em,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 120, fill: 'backwards' });
    },
    mine: () => true,
    good(L, said) { L.el.classList.add('done'); L.p.innerHTML = `<b>${sayLine(said, ruBtn(L.q.ru))}</b>`; },
    why: (L, x, end) => tipSpot(L.q, end),
    hints: L => [{ x: txt(tipSpot(L.q)) }, { x: 'Ошибка отмечена.', run: () => { for (const i of PAPER.spot.where(L).set) { const b = $(`.hq-w[data-i="${i}"]`, L.p); if (b) b.classList.add('here'); } } }]
  },
  // Two rows and lines between them. A line is drawn with the finger, or one word is touched and then the other. Five pairs stand together, the
  // next ones come when these are tied
  pairs: {
    name: HWK.pairs, ask: 'Найди пару', sub: 'Нажми на\u00a0слово, потом на\u00a0его перевод', sec: 7, whole: true,
    blocks: T => evenly(T.q.map((_, i) => i), 5),
    page(T) {
      const n = T.q.length, m = T.m && T.m.length === n ? T.m : T.q.map((_, i) => i);
      return this.blocks(T).map((B, k) => `<div class="hq hq-p" data-i="${k}"><svg class="hp-l" aria-hidden="true"></svg>${B.map(i => `<button class="hq-x hp-a" type="button" data-i="${i}" lang="en"><span>${esc(T.q[i].en)}</span></button><button class="hq-x hp-b" type="button" data-i="${m[i]}"><span>${txt(T.q[m[i]].ru)}</span></button>`).join('')}</div>`).join('');
    },
    lay(P, T, D) {
      const box = P.w, A = [...box.querySelectorAll('.hp-a')], B = [...box.querySelectorAll('.hp-b')];
      Object.assign(D, { box, A, B, link: new Map(), path: new Map(), on: null });
      D.S = [...box.querySelectorAll('.hq-p')].map((el, i) => ({ el, i, q: {}, st: 'ask', K: { quick: 620, full: () => [...el.querySelectorAll('.hp-a')].every(a => D.link.has(+a.dataset.i)) } }));
      const at = b => [b.offsetLeft + (b.classList.contains('hp-a') ? b.offsetWidth : 0), b.offsetTop + b.offsetHeight / 2], mate = (a, b) => a.parentElement === b.parentElement;
      const d = ([x1, y1], [x2, y2]) => { const k = (x2 - x1) * 0.52; return `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 + k).toFixed(1)} ${y1.toFixed(1)} ${(x2 - k).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
      const line = b => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('pathLength', '1'); $('.hp-l', b.parentElement).append(p); return p; };
      const side = b => b.classList.contains('hp-a'), num = b => +b.dataset.i, sel = b => { if (D.on) D.on.classList.remove('sel'); D.on = b; if (b) b.classList.add('sel'); };
      D.draw = () => { for (const [i, p] of D.path) p.setAttribute('d', d(at(A[i]), at(B.find(b => num(b) === D.link.get(i))))); };
      const cut = i => { const p = D.path.get(i); if (!p) return; const j = D.link.get(i), b = B.find(x => num(x) === j); D.path.delete(i); D.link.delete(i); A[i].classList.remove('on'); b.classList.remove('on'); const a = move(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); if (a) a.onfinish = () => p.remove(); else p.remove(); };
      D.cut = cut;
      // from: where the free end of the line was let go
      const tie = D.tie = (a, b, p, from, still) => {
        const i = num(a), j = num(b);
        cut(i);
        for (const [k, v] of D.link) if (v === j) cut(k);
        p = p || line(a);
        D.path.set(i, p); D.link.set(i, j);
        a.classList.add('on'); b.classList.add('on');
        const A1 = at(a), B1 = at(b);
        p.setAttribute('d', d(A1, B1));
        p.classList.remove('free');
        if (still || calmMotion()) return;
        if (!from) return void move(p, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration: 460 });
        // the end springs to its place
        const t0 = performance.now(), step = now => { const t = Math.min(1, (now - t0) / 260), k = 1 - (1 - t) ** 3; if (D.path.get(i) !== p) return; p.setAttribute('d', d(from.side ? A1 : [from.x + (A1[0] - from.x) * k, from.y + (A1[1] - from.y) * k], from.side ? [from.x + (B1[0] - from.x) * k, from.y + (B1[1] - from.y) * k] : B1)); if (t < 1 && p.isConnected) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      };
      const lock = b => b.disabled || !P.can(D);
      let drag = null, eat = false;
      const down = e => { const b = e.target.closest('.hq-x'); if (!b || e.button || lock(b)) return; drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, p: null, to: null }; };
      const go = e => {
        if (!drag || drag.id !== e.pointerId) return;
        const o = drag.b.parentElement.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.p) { if (Math.hypot(dx, dy) < 8 || Math.abs(dx) < Math.abs(dy) * 0.6) return; try { drag.b.parentElement.setPointerCapture(e.pointerId); } catch {} drag.p = line(drag.b); drag.p.classList.add('free'); sel(null); if (side(drag.b)) cut(num(drag.b)); else for (const [k, v] of D.link) if (v === num(drag.b)) cut(k); drag.b.classList.add('sel'); }
        const pt = [e.clientX - o.left, e.clientY - o.top], from = at(drag.b), left = side(drag.b);
        // the nearest word of the other row takes the line a little before it is touched
        let to = null, best = 1e9;
        for (const b of left ? B : A) { if (b.disabled || !mate(b, drag.b)) continue; const r = b.getBoundingClientRect(), y = Math.max(0, Math.abs(e.clientY - r.top - r.height / 2) - r.height / 2), x = Math.max(0, r.left - e.clientX, e.clientX - r.right), q = Math.hypot(x, y); if (q < best && q < 26) { best = q; to = b; } }
        if (to !== drag.to) { if (drag.to) drag.to.classList.remove('sel'); if (to) to.classList.add('sel'); drag.to = to; }
        const end = to ? at(to) : pt;
        drag.end = pt;
        drag.p.setAttribute('d', left ? d(from, end) : d(end, from));
      };
      const up = e => {
        const k = drag;
        if (!k || k.id !== e.pointerId) return;
        drag = null;
        for (const b of [k.b, k.to]) if (b) b.classList.remove('sel');
        if (k.p) {
          eat = true; setTimeout(() => { eat = false; }, 50);
          if (!k.to || e.type !== 'pointerup') { const a = move(k.p, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }); if (a) a.onfinish = () => k.p.remove(); else k.p.remove(); return P.changed(D); }
          tie(side(k.b) ? k.b : k.to, side(k.b) ? k.to : k.b, k.p, { x: k.end[0], y: k.end[1], side: side(k.b) });
          P.changed(D);
        }
      };
      const tap = e => {
        const b = e.target.closest('.hq-x');
        if (!b || eat || lock(b)) return;
        if (!D.on || side(D.on) === side(b) || !mate(D.on, b)) return sel(D.on === b ? null : b);
        const a = D.on; sel(null);
        tie(side(a) ? a : b, side(a) ? b : a);
        P.changed(D);
      };
      const ro = new ResizeObserver(() => { if (D.S[0].el.isConnected) D.draw(); else ro.disconnect(); });
      for (const { el } of D.S) { el.addEventListener('pointerdown', down); el.addEventListener('pointermove', go); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('click', tap); ro.observe(el); }
    },
    full: D => D.link.size === D.A.length, left: D => D.A.length - D.link.size,
    keep: D => D.A.map((_, i) => D.link.has(i) ? D.link.get(i) : -1),
    back(D, P, v) { arrOf(v).forEach((j, i) => { const b = D.B.find(x => +x.dataset.i === j); if (b && D.A[i] && b.parentElement === D.A[i].parentElement) D.tie(D.A[i], b, null, null, true); }); },
    // → for every pair: is it right
    test: D => D.A.map((_, i) => D.link.get(i) === i),
    ok(D, i) { D.path.get(i).setAttribute('class', 'ok'); for (const b of [D.A[i], D.B.find(x => +x.dataset.i === i)]) { b.classList.add('ok'); b.disabled = true; } },
    no(D, i) { const p = D.path.get(i), j = D.link.get(i), X = [D.A[i], D.B.find(x => +x.dataset.i === j)]; if (!p) return; p.setAttribute('class', 'no'); X.forEach(shakeIt); setTimeout(() => { if (D.path.get(i) === p) D.cut(i); }, 620); },
    bad(D, i) { const b = D.B.find(x => +x.dataset.i === i); if (D.link.get(i) !== i) D.tie(D.A[i], b); this.ok(D, i); D.A[i].classList.add('mend'); b.classList.add('mend'); },
    // help draws one of the lines
    hint(P, D) { const here = i => !P.cur || D.A[i].parentElement === P.cur.el, i = D.st.findIndex((s, k) => !s && D.link.get(k) !== k && here(k)); if (i < 0) return; D.helped = [...arrOf(D.helped), i]; D.tie(D.A[i], D.B.find(b => +b.dataset.i === i)); D.st[i] = 2; this.ok(D, i); P.o.step(P.T, i, 2, '', P.again); if (D.st.every(Boolean)) P.done(0); else P.changed(D); }
  },
  // a story with places to fill: all of it stands on one sheet, a place is a field in the line
  story: {
    exact: true, name: HWK.story, ask: T => T.title || 'Заполни пропуски', sec: 14, whole: true, sub: T => T.q.some(q => q.c) ? 'Впиши слова. Перед стрелкой стоит начальная форма' : 'Впиши слова',
    page(T) { let n = 0; return `<div class="hq hq-y">${T.lines.map(l => `<p lang="en">${esc(l).replace(/\{([^{}|]+)(?:\|([^{}]*))?\}/g, (m, a, c) => `${baseBy(c, hfHTML({ max: 40, cls: 'g' + n++ }), true)}`)}</p>`).join('')}<div class="hq-n" role="status"></div></div>`; },
    lay(P, T, D) { D.F = [...P.w.querySelectorAll('.hf')]; D.box = $('.hq-y', P.w); D.lines = T.q.map((q, i) => ({ q, i, F: [D.F[i]], el: D.F[i], tries: 0, help: 0, st: 'ask' })); D.F.forEach((f, i) => { const x = Hf.of(f); writeIt.wire(f, D, P); x.addEventListener('focus', () => { D.now = i; }); }); },
    full: D => D.F.every(f => f.classList.contains('end') || Hf.val(f)), left: D => D.F.filter(f => !f.classList.contains('end') && !Hf.val(f)).length,
    keep: D => D.F.map(f => Hf.val(f)),
    back(D, P, v) { arrOf(v).forEach((x, i) => { if (x && D.F[i]) Hf.set(D.F[i], x); }); },
    test: (D, T) => D.F.map((f, i) => nearest(Hf.val(f), T.q[i].en.split('/').map(x => x.trim()))),
    ok(D, i, T, r) { Hf.end(D.F[i], esc(r && r.ok ? r.right : T.q[i].en.split('/')[0].trim()), 'ok'); },
    no(D, i, T, r) { Hf.mark(D.F[i], r.marks); },
    bad(D, i, T) { const v = Hf.val(D.F[i]); Hf.end(D.F[i], `${v ? `<s>${esc(v)}</s> ` : ''}<b>${esc(T.q[i].en.split('/')[0].trim())}</b>`, 'mend'); },
    // the place the hand was at last
    which: D => D.now != null && !D.F[D.now].classList.contains('end') ? D.now : D.F.findIndex(f => !f.classList.contains('end')),
    hints: (D, T) => { const q = T.q[D.i]; return [{ x: txt(q.c ? 'Посмотри, кто это делает и когда. От этого зависит форма слова.' : 'Прочитай фразу целиком: чего в ней не хватает по смыслу?') }, { x: `Первая буква и длина: <span class="hq-z" lang="en">${esc(bones(q.en.split('/')[0].trim()))}</span>` }]; }
  }
};
// one's own sentence from the lesson: a wrong word is touched, or the whole line is written anew
// Three phrases that are nearly the same, and one of them sounds
PAPER.heard = {
  ...pickOne, name: HWK.heard, ask: 'Что звучит', sub: 'Послушай и\u00a0выбери фразу', sec: 13,
  html: q => `${hqVoice(q.en)}${hqOpts(q.o, false, ' hq-3')}`,
  why: L => L.q.ru ? txt(L.q.ru) : '', html_: true,
  hints: L => [{ x: 'Послушай ещё раз, медленнее.', run: P => P.say($('.hv', L.el), 0.62) }]
};
// an English phrase is read and understood exactly: the other translations are near
PAPER.mean = {
  ...pickOne, name: HWK.mean, ask: 'Что это значит', sub: 'Прочитай и\u00a0выбери точный смысл', sec: 12,
  html: q => `${hqEn(sayLine(q.en))}${hqOpts(q.o, true, ' hq-3')}`,
  why: () => '',
  hints: () => [{ x: 'Посмотри, кто это делает и\u00a0когда.' }]
};
// a small word has fallen out of the sentence; nothing shows where
PAPER.miss = {
  ...PAPER.trans, name: HWK.miss, ask: 'Верни пропавшее слово', sub: 'В\u00a0каждой фразе не\u00a0хватает одного слова. Напиши её\u00a0целиком', sec: 20,
  html: q => `<p class="hq-s" lang="en">${esc(q.said)}</p>${hfHTML({ line: true, max: 200 })}`
};
PAPER.fix = {
  ...PAPER.spot, name: HWK.fix, ask: 'Найди и исправь ошибку',
  kind: q => q.w ? PAPER.spot : writeIt,
  html: q => q.w ? PAPER.spot.html(q) : `<div class="hq-lr">${hfHTML({ line: true, max: 200, v: q.said })}${ruBtn(q.ru)}</div>${hqRu(q.ru)}`,
  on(L, P) { const K = this.kind(L.q); K.on.call(L.q.w ? this : K, L, P); },
  full(L) { return L.q.w ? PAPER.spot.full.call(this, L) : writeIt.full(L) && Hf.val(L.F[0]) !== L.q.said; },
  keep(L) { return L.q.w ? PAPER.spot.keep.call(this, L) : writeIt.keep(L); },
  back(L, P, v) { this.kind(L.q).back.call(L.q.w ? this : writeIt, L, P, v); },
  test(L) { if (L.q.w) return PAPER.spot.test.call(this, L); const v = Hf.val(L.F[0]), r = nearest(v, waysOf(L.q)); return { ok: r.ok, r, said: r.ok ? r.right : v, v }; },
  no(L, P, x) { if (L.q.w) PAPER.spot.no.call(this, L, P, x); else writeIt.no(L, P, x); },
  first(L, x) { return L.q.w ? PAPER.spot.first(L) : faultText(x.r); },
  ok(L, P, x) { if (L.q.w) this.shut(L); else writeIt.ok(L, P, x); },
  bad(L, P, x) { if (L.q.w) this.shut(L); else writeIt.bad(L, P, x); },
  hints: L => L.q.w ? PAPER.spot.hints(L) : [{ x: txt(tipSpot(L.q)) }, { x: `Первые буквы: <span class="hq-z" lang="en">${esc(bones(L.q.en))}</span>` }]
};
// a few on every sheet, and the sheets are of nearly the same length; sheets of different kinds take turns
const evenly = (L, most) => { const m = Math.ceil(L.length / most); return Array.from({ length: m }, (_, j) => L.slice(Math.floor(L.length * j / m), Math.floor(L.length * (j + 1) / m))); };
const byTurns = LL => { const out = []; for (let j = 0; LL.some(x => x[j]); j++) for (const x of LL) if (x[j]) out.push(x[j]); return out; };
const bitsOf = en => en.replace(/[.!?…]+$/, '').split(/\s+/).filter(Boolean);

// ---------- lines made of a sentence ----------
// mix: who shuffles. A test that was left is laid as it was: for the same number the order is the same
const mixBy = n => L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; const j = (n >>> 9) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickLine = (x, right, wrong, mix = mixUp) => { const o = mix([right, ...wrong]); return { a: x.a, z: x.z, o, r: o.indexOf(right) }; };
const NAMES_IN = /^(?:Tom|Anna|Mia|Max|Joe|Nina|Grandpa|English|Russian|Russia|Moscow|London|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|March|April|June|July|August|September|October|November|December|[A-Z]{2,}|I)(?:['’]s)?$/;
// the pieces lie in another order than in the sentence, and the first of them does not give itself away by its capital letter
function piecesOf(en, extra = [], mix = mixUp) {
  const low = x => /^(?:I|I['’]\w+)$/.test(x) || NAMES_IN.test(x) || (typeof NAMES !== 'undefined' && NAMES.has(x)) ? x : x[0].toLowerCase() + x.slice(1), W = bitsOf(en).map((x, i) => i ? x : low(x));
  let w = mix([...W, ...extra.map(low)]);
  for (let i = 0; i < 9 && W.length > 1 && w.slice(0, W.length).join(' ') === W.join(' '); i++) w = mix(w);
  return w;
}
const pickOneOut = L => [{ x: 'Один лишний вариант убран.', run: () => { const i = L.X.findIndex((b, k) => k !== L.q.r && !b.disabled && k !== L.v); if (i >= 0) { L.X[i].disabled = true; L.X[i].classList.add('off'); } } }];

// ---------- the sheet ----------
let paperNow = null;
// how far a thing is from its place while it still glides
const glideOf = x => x._mv && x._mv.playState === 'running' ? parseFloat(getComputedStyle(x).translate.split(' ')[1]) || 0 : 0;
class Paper {
  // how(T): what has come out of the lines of a task before; step(T, i, how, said, again): a line is finished, 1 right at once, 2 with help or at the second
  // try, 3 it had to be shown; said: what stood there when it was wrong for the first time; draft(T), keep(T, x): what has been begun; tries: how many there are;
  // close, end; last: the last button; dock: the section in the menu; long: the names in the list are sentences; into: another place than the page
  // (preview.js); final: a finished sheet stays as it came out; strict: a test, one try and no help; pass: what is not known can be passed over, with this word
  constructor(o) {
    Object.assign(this, { o, tasks: [], at: -1, L: [], S: null, T: null, K: null, cur: null, kb: false, wide: broad(), over: '', part: 0, okNow: false });
    paperNow = this;
    (o.into || app).innerHTML = this.html();
    if (!o.into) app.classList.remove('in');
    for (const [k, c] of Object.entries({ el: '', p: '-p', head: '-h', bg: '-bg', v: '-v', m: '-m', a: '-a', w: '-w', rl: '-rl', f: '-f', rs: '-rs', list: '-l' })) this[k] = $('.hw' + c);
    this.list.inert = !this.wide;
    if (!o.into) { Theme.tone = this.wide ? ['#ffffff', '#000000'] : ['#e6e7ec', '#161618']; Theme.put(); }
    if (this.wide) { Dock.put(); Dock.sync(o.dock || 'work', true); }
    this.H = this.el.clientHeight; this.W0 = this.el.clientWidth;
    this.ro = new ResizeObserver(() => { if (!this.el.isConnected) return this.ro.disconnect(); if (broad() !== this.wide) return this.turn(); this.settle(); });
    for (const x of [this.el, this.m]) this.ro.observe(x);
    this.m.addEventListener('scroll', () => this.scrolled(), { passive: true });
    // a line that is closed opens where it is touched
    this.w.addEventListener('click', e => { const el = this.S && !this.fin && e.target.closest('.hq'), L = el && this.S.find(x => x.el === el); if (L && L !== this.cur && L.st !== 'ok' && L.st !== 'bad') this.act(L, true); });
    this.el.addEventListener('pointerdown', e => { const w = e.target.closest('.hv-w'); if (w && !e.button) this.seek(w, e); });
    this.key = e => this.keys(e);
    document.addEventListener('keydown', this.key);
  }
  html() {
    const { o } = this;
    return `<div class="hw"${o.strict ? ' data-strict' : ''}${o.long ? ' data-long' : ''} style="${tv(o.t)}">${this.wide ? Dock.html() : ''}<aside class="hw-l" id="hw-l"><header><h1>${o.title}</h1><p>${txt(o.sub)}</p></header><ol></ol><p class="hw-n"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="21" pathLength="1"/><path pathLength="1" d="M17.6 19.2v2.6"/><path pathLength="1" d="M30.4 19.2v2.6"/><path pathLength="1" d="M15.8 28.2c2 3.2 4.9 4.8 8.2 4.8s6.2-1.6 8.2-4.8"/></svg><span></span></p></aside>
<main class="hw-p"><canvas class="hw-c" aria-hidden="true"></canvas><header class="hw-h"><i class="hw-bg" aria-hidden="true"></i><div class="hw-t"><div class="hw-sd"><button class="en-b" type="button" data-act="hw-back" aria-label="К предыдущему заданию" title="К предыдущему заданию" hidden>${IC.chevL}</button></div><div class="hw-z">${LOGO}<b class="hw-s" aria-hidden="true"></b><button class="hw-i" type="button" data-act="hw-list" aria-expanded="false" aria-controls="hw-l"><span></span>${IC.chevD}</button></div><div class="hw-sd"><button class="en-b" type="button" data-act="hw-hint" aria-label="Подсказка" title="Подсказка">${IC.bulb}</button><button class="en-b" type="button" data-act="hw-x" aria-label="Закрыть" title="Закрыть">${IC.x}</button></div></div><div class="hw-g">${progHTML('hw-p', 'Пройдено')}</div><div class="hw-v"></div></header><section class="hw-m" tabindex="-1"><div class="hw-a"></div><div class="hw-w"></div></section><nav class="hw-rl" aria-label="Вопросы" hidden></nav><footer class="hw-f"><p class="hw-rs" role="status"></p><button class="en-go" type="button" data-act="hw-go"><span>Проверить</span><i>${IC.arrow}</i></button></footer></main><div class="veil fix" id="veil" hidden></div></div>`;
  }
  // the homework is still being written
  wait(x) {
    this.el.setAttribute('data-wait', '');
    this.a.innerHTML = `<h2>${this.o.title}</h2><p>${thinkHTML(x)}</p>`;
    $('.hw-i span', this.head).textContent = this.o.title;
    $('ol', this.list).innerHTML = '<li class="sk"></li>'.repeat(8);
    this.w.innerHTML = '<div class="hq sk"><i></i><i></i></div>'.repeat(5);
  }
  // the tasks: { k, q: [...], … }
  fill(tasks) {
    this.el.removeAttribute('data-wait');
    this.w.innerHTML = '';
    this.rows(tasks);
  }
  // The rows of the list. Sheets with the same g that follow each other (new words and the questions about them, a thought and its tasks) are one row
  rows(tasks) {
    const R = this.R = [];
    this.tasks = tasks;
    tasks.forEach((T, i) => { const l = R[R.length - 1]; if (T.g != null && l && tasks[l[0]].g === T.g) l.push(i); else R.push([i]); });
    this.list.style.setProperty('--n', R.length);
    $('ol', this.list).innerHTML = R.map(([i], n) => `<li data-i="${n}"><button type="button" data-act="hw-to" data-v="${n}"><i><u>${n + 1}</u>${TICK}</i><b>${hang(tasks[i].name || PAPER[tasks[i].k].name)}</b></button></li>`).join('');
  }
  // the tasks have become others on the way: the list is laid anew without movement, the open sheet stays
  relay(tasks, at = tasks.indexOf(this.T)) { this.at = at; this.rows(tasks); this.marks(true); void this.list.offsetWidth; this.el.classList.add('mv'); }
  // the row of the sheet that is open
  get row() { return this.R.findIndex(r => r.includes(this.at)); }
  // a row is opened at what is not done in it
  to(n) { const r = this.R[n]; if (!r) return; const i = r.find(k => !this.full(k)); this.open(i == null ? r[0] : i); }
  stop() {
    if (paperNow === this) paperNow = null;
    this.save();
    Say.stop();
    clearTimeout(this.go1);
    clearTimeout(this.et);
    if (this.K && this.K.stop) this.K.stop(this);
    this.ro.disconnect();
    document.removeEventListener('keydown', this.key);
    if (this.glow) { this.glow.end(); this.glow = null; }
    if (this.wide) Dock.close();
    if (!this.o.into) { Theme.tone = null; Theme.put(); }
  }
  // the window has become wide or narrow: the same sheet is laid anew, what has been begun stays
  turn() { const i = this.at, end = this.over; this.stop(); if (this.tasks.length && this.o.again) this.o.again(i, end); }

  // ---------- the sheet in its window ----------
  settle() {
    const H = this.el.clientHeight, h = this.m.clientHeight, was = this.mh;
    this.keyb(H);
    if (h !== was) { this.mh = h; this.m.style.setProperty('--mh', h + 'px'); }
    if (H !== this.H || this.el.clientWidth !== this.W0 || h !== was) {
      this.H = H; this.W0 = this.el.clientWidth;
      if (this.whole && this.whole.draw) this.whole.draw();
      if (this.S) { this.low(); if (this.cur && !this.busy) this.m.scrollTop = this.spot(this.cur.el); }
    }
    this.shine(true);
    this.line();
    this.scrolled();
  }
  // the keyboard of a phone is up: the head becomes a narrow strip, the line that is open keeps its place
  keyb(H) { const x = document.activeElement, on = !this.wide && !!x && this.p.contains(x) && Keyb.typed(x) && window.innerHeight - H > 110; if (on === this.kb) return; this.kb = on; this.el.toggleAttribute('data-kb', on); if (on && !this.S) setTimeout(() => this.see(x), 60); }
  // few lines that fit into the window stand in its middle and need no room to be leafed through
  low() { this.m.removeAttribute('data-low'); const h = Math.max(0, ...[...this.w.children].map(x => x.offsetHeight && x.offsetTop + x.offsetHeight)); this.m.toggleAttribute('data-low', h + 26 < this.m.clientHeight); }
  scrolled() { const m = this.m, a = this.a; tails(m); this.el.toggleAttribute('data-past', m.scrollTop > a.offsetTop + a.offsetHeight - 6); }
  see(x) { const m = this.m, a = m.getBoundingClientRect(), L = x.closest('.hq:not(.hq-y)') || x, r = (L.offsetHeight < a.height - 20 ? L : x).getBoundingClientRect(), d = r.top < a.top + 30 ? r.top - a.top - 30 : r.bottom > a.bottom - 34 ? Math.min(r.bottom - a.bottom + 34, r.top - a.top - 30) : 0; if (d) m.scrollBy({ top: d, behavior: calmMotion() ? 'instant' : 'smooth' }); }

  // ---------- the ribbon ----------
  // What has to make room glides: all is measured, changed and measured again. at: this one comes to the middle; without it the page stays where it is
  glide(change, at) {
    const { m } = this, X = [this.a, ...this.w.children], y0 = m.scrollTop, a = X.map(x => x.offsetTop - y0 + glideOf(x));
    change();
    if (at) m.scrollTop = this.spot(at);
    const y = m.scrollTop, h = m.clientHeight, k = Math.max(0, X.indexOf(at));
    if (!calmMotion()) X.forEach((x, i) => {
      if (!x.isConnected) return;
      const b = x.offsetTop - y, e = x.offsetHeight, d = a[i] - b;
      if (x._mv) { x._mv.cancel(); x._mv = null; }
      if (Math.abs(d) < 0.5 || (b > h + 60 && a[i] > h + 60) || (b + e < -60 && a[i] + e < -60)) return;
      try { x._mv = x.animate([{ translate: `0 ${d.toFixed(1)}px` }, { translate: '0 0' }], { duration: 720, delay: Math.min(4, Math.abs(i - k)) * 26, easing: SPRING, fill: 'backwards' }); } catch {}
    });
    this.scrolled();
  }
  flow(f) { this.glide(f, this.S && this.cur && !this.fin ? this.cur.el : null); }
  // where the page has to stand for a line to be in the middle, a little higher than that, so that the next ones are seen
  spot(el) { const h = this.m.clientHeight, e = el.offsetHeight, y = el.offsetTop; if (el === this.w.firstElementChild && y + e < h - 40) return 0; return e > h - 50 ? y - 30 : y + e / 2 - h * (this.kb ? 0.5 : 0.45); }
  // does a line still wait for its answer
  waits(x) { return !x.skip && (x.st === 'no' || (x.st === 'ask' && !x.K.full(x))); }
  // the next one that does, after this one and then from the beginning
  nextOf(L) { const S = this.S || [], k = S.indexOf(L) + 1; return [...S.slice(k), ...S.slice(0, k)].find(x => x !== L && this.waits(x)); }
  // A line is opened, the one that was open closes. hand: it was touched, then the keyboard of a phone may come. No line: all of them are closed
  act(L, hand) {
    clearTimeout(this.go1);
    const was = this.cur;
    if (!this.S || (L && L === was && !hand)) return;
    if (L !== was) {
      this.cur = L || null;
      Say.stop();
      this.glide(() => { if (was) was.el.removeAttribute('data-on'); if (L) L.el.setAttribute('data-on', ''); }, L && L.el);
      // the pen is drawn anew where the letters stand now
      for (const x of [was, L]) for (const f of x && x.F || []) if (f._pen) { f._pen.style.opacity = 0; setTimeout(() => { if (f._pen && f.isConnected) { Pen.draw(f); f._pen.style.opacity = ''; } }, calmMotion() ? 0 : 740); }
      if (L) [...L.el.querySelectorAll('.hq-o .hq-x,.hq-k .hq-x:not(.gone),.hv')].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,14px,0) scale(.94)' }, { opacity: x.disabled ? 0.36 : 1, transform: 'none' }], { duration: 560, delay: 90 + i * 45, easing: SPRING, fill: 'backwards' }));
    }
    this.rail();
    const f = L && L.F && L.F.find(f => !f.classList.contains('end'));
    if (f && (hand || mouse() || this.kb)) Hf.of(f).focus({ preventScroll: true }); else if (!f && this.w.contains(document.activeElement)) document.activeElement.blur();
  }
  // After a quick answer the sheet goes on by itself; when there is nothing left to answer, the button calls
  onward(L) {
    const ms = typeof L.K.quick === 'function' ? L.K.quick(L) : L.K.quick;
    clearTimeout(this.go1);
    if (!ms || L !== this.cur) return;
    this.go1 = setTimeout(() => { if (this.cur !== L || this.busy || this.fin || !L.K.full(L)) return; const n = this.nextOf(L); if (n) this.act(n); else if (this.ready()) move($('.en-go', this.f), [{ transform: 'none' }, { transform: 'scale(1.035)' }, { transform: 'none' }], { duration: 620, easing: 'ease-in-out' }); }, calmMotion() ? 60 : ms);
  }
  // the marks at the edge: one for every line, they say which are answered and how, and lead to them
  rail() {
    const S = this.fin ? this.L.length ? this.L : null : this.S, n = S ? S.length : 0, r = this.rl;
    r.hidden = n < 4;
    if (r.hidden) return;
    if (r.childElementCount !== n) r.innerHTML = S.map((_, i) => `<button type="button" tabindex="-1" data-act="hw-line" data-v="${i}" aria-label="Вопрос ${i + 1}"><i></i></button>`).join('');
    S.forEach((L, i) => { const b = r.children[i], s = L.st !== 'ask' ? L.st : L.skip ? 'skip' : L.K.full(L) ? 'got' : ''; if (b.dataset.s !== s) b.dataset.s = s; b.toggleAttribute('data-on', !this.fin && L === this.cur); });
  }

  // ---------- a task ----------
  // again: it was done before and is done once more; what has come out of it stays
  open(i, now, again) {
    const T = this.tasks[i];
    if (!T) return;
    const back = i < this.at, was = this.at >= 0 && !now && !calmMotion();
    this.save();
    if (this.K && this.K.stop) this.K.stop(this);
    Say.stop();
    clearTimeout(this.go1);
    if (this.over) this.unend(); else if (was) this.leave(back || again);
    Object.assign(this, { at: i, T, K: PAPER[T.k], fin: false, whole: null, L: [], S: null, cur: null, busy: false, part: 0, okNow: false, again: !!again });
    this.el.dataset.k = T.k;
    const { K } = this, how = arrOf(this.o.how(T)), past = !again && this.full(i), d = past || again ? null : this.o.draft(T), kindOf = q => K.of ? K.of(q) : K;
    if (again) for (const q of T.q) ruShown.delete(q.ru);
    this.w.className = `hw-w hw-${T.k}`;
    this.w.removeAttribute('style');
    this.m.classList.toggle('own', !!K.own);
    this.m.scrollTop = 0;
    this.res('');
    this.go(K.btn || 'Проверить');
    $('[data-act=hw-back]', this.head).hidden = !i || !!this.o.strict;
    $('.hw-s', this.head).textContent = K.own ? T.name || K.name : bare(T.ask || (typeof K.ask === 'function' ? K.ask(T) : K.ask));
    if (K.own) { const [h, x] = K.title(this); this.title(h, x, false, K.head ? K.head(T) : ''); K.open(this, T); this.paint(); }
    else {
      const sub = T.sub || (typeof K.sub === 'function' ? K.sub(T) : K.sub) || '';
      this.title(T.ask || (typeof K.ask === 'function' ? K.ask(T) : K.ask), sub, false, K.head ? K.head(T) : '');
      if (K.whole) {
        this.w.innerHTML = K.page(T);
        const D = this.whole = { st: T.q.map((_, k) => again ? 0 : how[k] || 0), tries: T.q.map((_, k) => d && d.t ? d.t[k] || 0 : 0), T, i: 0 };
        K.lay(this, T, D);
        this.S = D.S || null;
        // what is finished stands there as it should be
        T.q.forEach((q, k) => { if (D.st[k]) { if (D.tie) D.tie(D.A[k], D.B.find(b => +b.dataset.i === k), null, null, true); K.ok(D, k, T, null); } });
        if (d) K.back(D, this, arrOf(d.v).map((x, k) => D.st[k] ? null : x));
      } else {
        // on one sheet there may be lines of different kinds (K.of), each of them then says what is to be done
        this.w.innerHTML = T.q.map((q, k) => `<div class="hq ${kindOf(q).cls || ''}" data-i="${k}">${this.inner(kindOf(q), q, k, T)}</div>`).join('') + '<div class="hq-u"></div>';
        this.L = this.S = T.q.map((q, k) => ({ q, i: k, K: kindOf(q), el: this.w.children[k], st: 'ask', tries: d && d.t ? d.t[k] || 0 : 0, help: 0 }));
        for (const L of this.L) {
          if (L.K.set) L.K.set(L);
          L.K.on(L, this);
          const h = again ? 0 : how[L.i];
          if (h) this.rest(L, h); else if (d && d.v && d.v[L.i] != null) L.K.back(L, this, d.v[L.i]);
          L.el.classList.toggle('got', L.K.full(L));
        }
      }
      if (this.S) {
        this.w.classList.add('rb');
        const L = past ? null : this.S.find(x => this.waits(x)) || this.S.find(x => x.st === 'ask');
        if (L) { L.el.setAttribute('data-on', ''); this.cur = L; }
        this.low();
        if (L) this.m.scrollTop = this.spot(L.el);
      }
      this.paint();
      if (past) this.done(this.L.filter(x => x.st === 'bad').length, true);
    }
    this.help();
    this.marks(now);
    this.come(now, back || again);
    if (mouse() && !now) this.focus();
    this.scrolled();
  }
  inner(K, q, i, T) { return `<i class="hq-tk" aria-hidden="true"><u>${i + 1}</u>${TICK}${IC.x}</i>${q.do && (PAPER[T.k].of || !i || T.q[i - 1].do !== q.do) ? `<p class="hq-d${PAPER[T.k].of ? '' : ' hq-dg'}">${txt(q.do)}</p>` : ''}${K.html(q, i, T)}<div class="hq-n" role="status"></div>`; }
  // what has been begun is kept in this browser
  save() { clearTimeout(this.dt); const { K, L, whole: D, T } = this; if (!K || K.own || this.fin || this.busy || this.again || !T) return; this.o.keep(T, { v: D ? K.keep(D) : L.map(x => x.st === 'ok' || x.st === 'bad' ? null : x.K.keep(x)), t: D ? D.tries : L.map(x => x.tries) }); }
  // the sheet before goes up and away
  leave(back) {
    const m = this.m, g = document.createElement('div'), y = m.scrollTop, h = m.clientHeight;
    g.className = 'hw-old';
    g.setAttribute('aria-hidden', 'true');
    g.inert = true;
    g.style.cssText = `top:${m.offsetTop}px;height:${h}px`;
    for (const x of [this.a, ...this.w.children]) if (x.offsetHeight && x.offsetTop + x.offsetHeight > y && x.offsetTop < y + h) { const r = x.cloneNode(true), b = document.createElement('div'), c = getComputedStyle(x); b.className = x === this.a ? '' : this.w.className; b.style.cssText = `position:absolute;display:block;padding:0;margin:0;max-width:none;left:${x.offsetLeft}px;width:${x.offsetWidth}px;top:${x.offsetTop - y}px`; r.style.margin = '0'; r.style.opacity = c.opacity; b.append(r); g.append(b); }
    this.p.append(g);
    const a = move(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(0,${back ? 46 : -46}px,0)` }], { duration: 240, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }), end = () => g.remove();
    if (a) a.finished.then(end, end); else end();
  }
  // the lines come one after another
  come(now, back) {
    const h = this.m.scrollTop + this.m.clientHeight, X = [this.a, ...(this.K.whole && !this.S || this.K.own ? this.w.querySelectorAll('.hq>*:not(.hq-n):not(svg),.hq-y>p') : this.w.children)].filter(x => x.offsetHeight && x.getBoundingClientRect().top < innerHeight && (x.offsetParent !== this.m || x.offsetTop < h));
    X.slice(0, 12).forEach((x, i) => { try { if (!calmMotion()) x.animate([{ opacity: 0, translate: `0 ${back ? -34 : 44 + i * 12}px` }, { translate: '0 0' }], { duration: 820, delay: (now ? 140 : 110) + i * 46, easing: SPRING, fill: 'backwards' }); } catch {} });
  }
  // what is to be done, over the lines; in the head the player when one text belongs to all of the sheet
  title(h, x = '', soft = false, more = null) {
    if (more != null) this.v.innerHTML = more;
    h = String(h).replace(/([^.])\.$/, '$1');
    this.a.innerHTML = `<h2>${txt(h)}</h2>${x ? `<p>${txt(x)}</p>` : ''}`;
    this.a.classList.toggle('long', h.length > 34);
    this.a.classList.toggle('xl', h.length > 90);
    if (soft) [...this.a.children].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,.3em,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 40 + i * 60, fill: 'backwards' }));
  }
  // help that belongs to all of the sheet stands over it; asked for once more it goes
  tell(html) { const p = $('p', this.a) || this.a.insertBefore(document.createElement('p'), $('h2', this.a).nextSibling); if (p._was != null) { p.innerHTML = p._was; p._was = null; } else { p._was = p.innerHTML; p.innerHTML = html; } move(p, [{ opacity: 0, transform: 'translate3d(0,-6px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420 }); }
  // how it went, over the button
  res(x) { const r = this.rs; if (r.textContent === x) return; r.textContent = x; r.classList.toggle('on', !!x); if (x) move(r, [{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SPRING }); }
  // a line that was finished before
  rest(L, h) {
    const { K } = L;
    L.st = h === 3 ? 'bad' : 'ok';
    L.el.dataset.st = L.st;
    if (K === PAPER.build) { const own = new Set(); K.back(L, this, bitsOf(L.q.en).map(w => { const i = L.q.w.findIndex((x, n) => !own.has(n) && norm(x) === norm(w)); own.add(i); return i; })); }
    if (L.X && L.q.r != null) pickOne.pick(L, this, L.q.r, true);
    K.ok(L, this, { said: L.q.en });
  }
  can(L) { return !this.busy && !this.fin && (L === this.whole || L.st === 'ask' || L.st === 'no'); }
  // something has been written or chosen
  changed(L) {
    if (L.st === 'no') { L.st = 'ask'; L.el.dataset.st = 'ask'; }
    if (L.skip) this.unskip(L);
    if (L === this.whole) L.new = true;
    this.here(L);
    if (L.el) L.el.classList.toggle('got', L.K ? L.K.full(L) : false);
    this.paint();
    clearTimeout(this.dt); this.dt = setTimeout(() => this.save(), 400);
    const x = L === this.whole ? this.S && this.cur : L;
    if (x && this.S && x.K && x.K.full(x)) this.onward(x);
  }
  here(L) { if (L === this.whole) return; if (this.S && this.S.includes(L)) this.act(L); else this.cur = L; }
  ready() { const { K, L, whole: D } = this; return K.own ? K.ready(this) : D ? K.full(D) && (D.new || !D.tried) : L.every(x => x.st === 'ok' || x.st === 'bad' || x.skip || (x.st === 'ask' && x.K.full(x))); }
  // what is not known can be passed over: in a test, and where the page says so
  get may() { return !this.K.own && !this.whole && (this.o.pass || (this.o.strict ? 'Не знаю' : '')); }
  // The large button checks all of the lines; before that it says how many are left and leads to the next of them
  paint() {
    const b = $('.en-go', this.f), ok = this.fin || this.ready(), pass = !!this.may && !ok, D = this.whole, n = ok || pass ? 0 : D ? this.K.left ? this.K.left(D) : 0 : this.S ? this.S.filter(x => this.waits(x)).length : 0;
    b.disabled = !ok && !pass && !n;
    b.classList.toggle('soft', pass || n > 0);
    b.classList.toggle('dn', n > 0);
    if (!this.fin && !this.K.own) this.go(pass ? this.may : n ? `Осталось ${n}` : 'Проверить', n > 0);
    this.f.classList.toggle('on', ok);
    this.rail();
    this.line();
  }
  // A line that is not known is passed over, one after another. Touched again it can be answered after all
  blank(L) { return !L.skip && (L.st === 'no' || (L.st === 'ask' && !L.K.full(L))); }
  skip() {
    const L = this.cur && this.blank(this.cur) ? this.cur : this.L.find(x => this.blank(x));
    if (!L) return;
    L.skip = true;
    L.el.dataset.skip = '';
    this.note(L, 'Без ответа');
    this.paint();
    const n = this.nextOf(L);
    if (n) this.act(n, mouse() || this.kb); else if (this.w.contains(document.activeElement)) document.activeElement.blur();
  }
  unskip(L) { L.skip = false; delete L.el.dataset.skip; this.note(L, ''); }
  // the same words with another number in them do not move
  go(x, still) { const s = $('.en-go', this.f).firstElementChild; swapText(s, x, still && /^Осталось/.test(s._x || '')); }
  focus() { const f = this.whole ? this.whole.F && this.whole.F.find(f => !f.classList.contains('end') && !Hf.val(f)) : this.cur && this.cur.F && this.cur.F[0], x = f ? Hf.of(f) : $('textarea:not([readonly])', this.w); if (x && !(this.S && f && !this.cur)) x.focus({ preventScroll: true }); }
  // Enter in a field: to the next field of this line, to the next line, and after the last one the sheet is checked
  enter(i) {
    const L = this.S && this.cur, all = [...(L ? L.el : this.w).querySelectorAll('.hf:not(.end) :is(input,textarea)')], at = all.indexOf(i), f = [...all.slice(at + 1), ...all.slice(0, at)].find(x => !x.value.trim());
    if (f) return void (f.focus({ preventScroll: true }), L || this.see(f));
    const n = L && this.nextOf(L);
    if (n) return this.act(n, true);
    if (this.ready()) this.press();
  }
  keys(e) {
    if (!this.el.isConnected || !this.T || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !$('#veil').hidden) return;
    if (e.key === 'Escape' && this.el.hasAttribute('data-list')) return this.menu(false);
    // up and down lead from line to line, from a field too
    const way = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (way && this.S && this.cur && !this.fin && !this.busy) { let k = this.S.indexOf(this.cur) + way; while (this.S[k] && !/ask|no/.test(this.S[k].st)) k += way; e.preventDefault(); if (this.S[k]) this.act(this.S[k], true); return; }
    if (Keyb.typed(e.target)) return;
    if (e.key === 'Enter' && !e.target.closest('button,a')) { const b = $('.hw-e .en-go', this.p) || $('.en-go', this.f); if (!b.disabled) { e.preventDefault(); b.click(); } return; }
    const L = this.cur, W = /^Arrow(?:Left|Right)$/.test(e.key) && e.target.closest('.hv-w');
    if (W) { const v = W.closest('.hv'), n = v.dataset.x.length; e.preventDefault(); return this.say(v, 0, this.wordAt(v, (v._at || 0) + (e.key === 'ArrowLeft' ? -1 : 1) * Math.max(6, n / 10))); }
    // a word of letters is typed as it is
    if (L && L.K && L.K.type && this.can(L)) { if (/^[a-z'-]$/i.test(e.key)) L.K.type(L, e.key); else if (e.key === 'Backspace') { e.preventDefault(); L.K.erase(L); } return; }
    if (/^[1-9]$/.test(e.key) && L && L.K && L.K.key && this.can(L)) L.K.key(L, this, +e.key - 1);
  }

  // ---------- the check ----------
  // the large button
  press() {
    if (this.busy || $('.en-go', this.f).disabled) return;
    if (this.K.own && !this.fin) return this.K.go(this);
    if (this.fin) return this.next();
    if (this.ready()) return this.check();
    if (this.may) return this.skip();
    const n = this.S && this.nextOf(this.cur), f = !this.S && this.whole && this.whole.F && this.whole.F.find(x => !x.classList.contains('end') && !Hf.val(x));
    if (f) { Hf.of(f).focus({ preventScroll: true }); this.see(f); } else if (n) this.act(n, true); else if (this.cur) this.act(this.cur, true);
  }
  async check() {
    const { K, T, whole: D } = this, tries = this.o.tries || K.tries || 2, me = this.at, m = this.m;
    this.busy = true;
    clearTimeout(this.go1);
    Say.stop();
    const wait = ms => calmMotion() ? null : new Promise(ok => setTimeout(ok, ms)), here = () => paperNow === this && this.at === me, told = new Set();
    let left = 0, bad = 0;
    // the open line closes, and a wave runs through all of them
    if (this.S && this.cur) { const c = this.cur; this.cur = null; this.glide(() => c.el.removeAttribute('data-on')); if (this.w.contains(document.activeElement) && !this.kb) document.activeElement.blur(); }
    this.w.classList.add('run');
    const seen = el => { const y = el.offsetTop - m.scrollTop; return y + el.offsetHeight > 0 && y < m.clientHeight; };
    if (D) {
      const R = K.test(D, T);
      D.tried = true; D.new = false;
      for (let i = 0; i < R.length; i++) {
        if (D.st[i]) continue;
        const r = R[i], ok = r === true || !!r.ok;
        if (ok) { D.st[i] = D.tries[i] || arrOf(D.helped).includes(i) ? 2 : 1; K.ok(D, i, T, r); }
        else { const said = K.said ? K.said(D, i, T) : ''; if (said && !(D.miss = D.miss || {})[i] && !slipped(K, r)) D.miss[i] = said; if (slipped(K, r) || ++D.tries[i] < tries) { left++; K.no(D, i, T, r); } else { D.st[i] = 3; bad++; K.bad(D, i, T, r); } }
        if (D.st[i]) this.o.step(T, i, D.st[i], (D.miss || {})[i] || '', this.again);
        await wait(80); if (!here()) return;
      }
    } else for (const L of this.L) {
      if (L.st === 'ok' || L.st === 'bad') continue;
      const { K } = L, skip = !!L.skip, x = skip ? { ok: false } : K.test(L, T), soft = !!x.near || slipped(K, x.r);
      L.said = x.v || x.said || '';
      if (skip) this.unskip(L);
      if (x.ok) this.right(L, x);
      // where nothing can be corrected a slip is only told of
      else if (this.o.strict && slipped(K, x.r)) this.right(L, x, 'Опечатка исправлена');
      // a slip of the finger is no mistake: it is put right and does not count; so does another word that would do here too (near: what is said about it)
      else if (!skip && (soft || ++L.tries < tries)) { const y = x.near || (soft || x.r && x.r.swap ? faultText(x.r) : K.first ? K.first(L, x) : K.why(L, x)); left++; L.st = 'no'; L.el.dataset.st = x.near ? 'near' : 'no'; if (L.miss == null && !soft) L.miss = L.said; K.no(L, this, x); this.note(L, (told.has(y) ? '' : txt(y)) + (soft ? '' : this.mineBtn(L)), 'no'); told.add(y); }
      else { bad++; this.wrong(L, x, told); }
      this.rail();
      await wait(seen(L.el) ? 85 : 34); if (!here()) return;
    }
    this.busy = false;
    this.w.classList.remove('run');
    if (left) { this.res(`Исправь ${left} ${nWord(left, 'ответ', 'ответа', 'ответов')}`); this.save(); this.paint(); this.after(); } else this.done(bad);
  }
  right(L, x, note = '') { const how = L.tries || L.help ? 2 : 1; L.st = 'ok'; L.el.dataset.st = 'ok'; this.flow(() => L.K.ok(L, this, x)); this.note(L, note); this.o.step(this.T, L.i, how, L.miss || '', this.again); }
  // told: what has been said on this sheet; the same rule is not told twice
  wrong(L, x, told) { const { K } = L, y = K.why(L, x, true), w = told.has(y) ? '' : y; told.add(y); if (L.miss == null) L.miss = L.said; L.st = 'bad'; L.el.dataset.st = 'bad'; this.flow(() => K.bad(L, this, x)); this.note(L, (K.html_ ? w : txt(w)) + this.mineBtn(L), 'no'); this.o.step(this.T, L.i, 3, L.miss, this.again); }
  // the answer of the student was right too: the line is laid anew with it
  pardon(L, said, note) {
    const { K } = L, late = L.st === 'bad', at = L.el;
    this.flow(() => { at.innerHTML = this.inner(K, L.q, L.i, this.T); });
    const n = at.cloneNode(true);
    at.replaceWith(n);
    Object.assign(L, { el: n, st: 'ok', w: [], v: null, bad: null });
    K.on(L, this);
    n.dataset.st = 'ok';
    n.classList.add('got');
    if (L.F) { Hf.set(L.F[0], said); writeIt.ok(L, this, { said }); } else if (K.good) K.good(L, said);
    this.note(L, note ? txt(note) : '');
    this.o.step(this.T, L.i, late || L.tries < 2 ? 1 : 2, said, this.again);
    this.rail();
    if (this.fin) return;
    if (this.L.every(x => x.st === 'ok' || x.st === 'bad')) return this.done(0);
    this.paint();
    const next = this.nextOf(L);
    if (next) this.go1 = setTimeout(() => { if (this.cur === L) this.act(next); }, 1500);
  }
  // to the first line that has to be looked at again
  after() {
    const L = this.S ? this.L.find(x => x.st === 'no') || this.S.find(x => this.waits(x)) : null, f = !this.S && this.whole && this.whole.F && this.whole.F.find(f => !f.classList.contains('end'));
    if (L) return void setTimeout(() => { if (!this.busy && !this.fin && !this.cur) this.act(L, mouse() || this.kb); }, calmMotion() ? 0 : this.whole ? 700 : 260);
    if (f) { if (mouse() || this.kb) Hf.of(f).focus({ preventScroll: true }); setTimeout(() => this.see(f), 260); }
  }
  // the whole sheet is done; quiet: it was done before
  done(bad, quiet) {
    const { T } = this, n = T.q.length, first = arrOf(this.o.how(T)).slice(0, n).filter(x => x === 1).length, c = this.cur;
    this.fin = true;
    this.part = 1;
    clearTimeout(this.go1);
    if (!this.again) this.o.keep(T, null);
    if (document.activeElement && this.w.contains(document.activeElement)) document.activeElement.blur();
    this.cur = null;
    this.glide(() => { if (c && c.el) c.el.removeAttribute('data-on'); this.w.classList.remove('run'); this.w.classList.add('fin'); });
    if (this.K.after) this.K.after(this, T);
    const more = this.tasks.some((_, i) => !this.full(i));
    this.go(more ? 'Дальше' : this.o.last || 'Готово');
    if (n > 1 && !this.K.own) this.res(this.o.strict ? bad ? `Верно ${n - bad} из\u00a0${n}` : 'Всё верно' : this.again ? 'Готово' : first === n ? 'Всё верно с\u00a0первого раза' : `С\u00a0первого раза верно ${first} из\u00a0${n}`);
    this.help();
    this.paint();
    this.marks();
    if (quiet) return;
    // what had to be shown is read first
    const L = bad && this.L.find(x => x.st === 'bad');
    if (L) setTimeout(() => { if (this.fin && L.el.isConnected && !this.over) this.glide(() => {}, L.el); }, calmMotion() ? 0 : 240);
    // Enter leads on, and no frame stands round the button
    this.m.focus({ preventScroll: true });
  }
  full(i) { const T = this.tasks[i], h = arrOf(this.o.how(T)), n = PAPER[T.k].own ? 1 : T.q.length; return h.length >= n && h.slice(0, n).every(Boolean); }
  // the next one that is not done; when there is none, all of it is
  next() { const n = this.tasks.length, i = [...Array(n).keys()].map(k => (this.at + 1 + k) % n).find(k => !this.full(k)); if (i == null) return this.o.end(this); this.open(i); }

  // ---------- what is said about a line ----------
  note(L, html, cls = '') { const n = $('.hq-n', L.el); if (!n || (!html && !n.innerHTML)) return; this.flow(() => { n.className = `hq-n ${cls}`; n.innerHTML = html ? `<p>${html}</p>` : ''; }); if (html) move(n.firstChild, [{ opacity: 0, transform: 'translate3d(0,-6px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60, fill: 'backwards' }); }
  under(html) { const u = $('.hq-u', this.w); if (!u) return; this.flow(() => { u.innerHTML = html; }); move(u.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 480, fill: 'backwards' }); }
  // when the right one has been shown: what was wrong in one's own answer, or that it is right too
  mineBtn(L) { return this.o.mine && L.st === 'bad' && L.said && L.K.mine && L.K.mine(L) ? ' <button class="hq-m" type="button" data-act="hw-mine">Разобрать мой ответ</button>' : ''; }
  // The button at the left of the head: help, and on a sheet that is only looked at the same once more. A finished sheet can be done anew where it does not count
  help() {
    const b = $('[data-act=hw-hint]', this.head), anew = this.fin && !this.o.final && !this.K.own, x = this.K.redo || (anew ? 'Ещё раз' : 'Подсказка');
    b.classList.toggle('off', !!this.fin && !anew && !this.K.redo);
    if (b.title === x) return;
    b.title = x;
    b.setAttribute('aria-label', x);
    b.innerHTML = this.K.sign ? this.K.sign() : this.K.redo || anew ? IC.replay : IC.bulb;
  }
  // help goes in steps: the rule, then something plainer, then a question of one's own
  hint() {
    const { K, whole: D } = this;
    if (!K || this.busy || this.over) return;
    if (this.fin && !this.o.final && !K.own) return this.open(this.at, false, true);
    if (this.fin || this.o.strict) return;
    if (K.hint) return K.hint(this, D);
    const L = D || (this.cur && /ask|no/.test(this.cur.st) ? this.cur : this.L.find(x => this.waits(x)));
    if (!L) return;
    if (D) { const i = K.which(D); if (i < 0) return; if (D.i !== i) { D.i = i; D.hs = 0; } D.helped = [...new Set([...arrOf(D.helped), i])]; } else { this.act(L); L.help++; }
    const box = D ? { el: D.box } : L, H = (D ? K : L.K).hints(L, this.T).filter(Boolean), n = L.hs || 0;
    if (n >= H.length) return this.askOne(box, L);
    L.hs = n + 1;
    this.note(box, H[n].x + (n + 1 >= H.length && this.o.ask ? ' <button class="hq-m" type="button" data-act="hw-ask">Спросить</button>' : ''));
    if (H[n].run) H[n].run(this);
    this.paint();
    if (!this.S) setTimeout(() => this.see(D && D.F ? D.F[D.i] : box.el), 60);
  }
  // a question of one's own under the line; it is explained, the answer itself is not given away
  askOne(box, L) {
    if (!this.o.ask) return;
    const n = $('.hq-n', box.el);
    this.flow(() => { n.innerHTML = `<form class="hq-q"><input type="text" maxlength="200" placeholder="Что непонятно?" enterkeyhint="send" autocomplete="off" aria-label="Что непонятно?"><button class="en-b" type="submit" aria-label="Спросить">${IC.send}</button></form>`; });
    const f = n.firstChild, i = $('input', f);
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const x = i.value.trim(), me = this.at;
      if (!x) return;
      i.blur();
      this.note(box, thinkHTML('Думаю'));
      const r = await this.o.ask(this.T, L, x).catch(() => '');
      if (paperNow !== this || this.at !== me) return;
      this.note(box, r ? txt(r) : 'Сейчас не получилось ответить. Попробуй ещё раз.');
    });
    i.focus({ preventScroll: true });
    if (!this.S) this.see(i);
  }

  // ---------- the voice ----------
  // The phrase is said piece by piece (Say.parts). The wave goes by the letters: as fast as this voice has spoken before, put right at every word the browser
  // tells of, and at the end of a piece it stands exactly there. v._at: the letter it has come to. rate: only for help, else the pace the button has set
  say(v, rate, from) {
    if (!v) return;
    if (rate) { this.pace(v, rate); from = 0; } else if (from == null && v.dataset.on === 'true') return this.hold(v);
    for (const o of this.p.querySelectorAll('.hv')) if (o !== v && o.dataset.on === 'true') this.hold(o);
    clearTimeout(v._t);
    const x = v.dataset.x, r = v._r || 0.94, n = v._n = (v._n || 0) + 1, P = Say.parts(x, from == null ? v._at || 0 : from, r), here = () => v.isConnected && v._n === n;
    if (!P.length) return;
    let i = 0, a = P[0][0], t0 = 0, k = 0, on = false, was = 0;
    v._w = v._at = a;
    const step = now => {
      if (!here()) return;
      if (on) v._at = Math.max(v._at, Math.min(P[i][1], a + (now - t0) * k));
      // a correction is a glide too
      v._w += (v._at - v._w) * Math.min(1, (now - (was || now)) / 110);
      was = now;
      this.wave(v, v._w / x.length);
      requestAnimationFrame(step);
    };
    const next = () => {
      const [s, e] = P[i];
      let t = 0;
      Say.say(x.slice(s, e), r, full => {
        if (!here()) return;
        if (!full) return this.hold(v);
        if (t) Say.learn(e - s, (performance.now() - t) / 1000, r);
        on = false;
        v._at = e;
        if (++i < P.length) return next();
        this.hold(v);
        v._at = 0;
        this.wave(v, 1, true);
        v._t = setTimeout(() => { if (v.isConnected && v.dataset.on !== 'true' && !v._at) this.wave(v, 0, true); }, 900);
      }, c => { const w = performance.now(); if (!here() || !on) return; a = s + c; t0 = w; if (c > 12) k = c / (w - t); }).then(ok => {
        if (!here()) return;
        if (!ok) { this.hold(v); return this.read(v); }
        a = s; t = t0 = performance.now(); k = Say.speed(r) / 1000; on = true;
        v.dataset.on = 'true';
        $('.hv-b', v).setAttribute('aria-label', 'Пауза');
      });
    };
    next();
    requestAnimationFrame(step);
  }
  // it stops where it is and goes on from the beginning of that word
  hold(v) {
    const on = v.dataset.on === 'true';
    v._n = (v._n || 0) + 1;
    v.dataset.on = 'false';
    if (on) Say.stop();
    v._at = this.wordAt(v, v._at || 0);
    $('.hv-b', v).setAttribute('aria-label', 'Послушать');
  }
  wordAt(v, i) { const x = v.dataset.x; return x.lastIndexOf(' ', Math.min(Math.max(0, Math.round(i)), x.length - 2)) + 1; }
  wave(v, k, jump) { const w = $('.hv-w', v), o = $('.on', w), p = Math.round(k * 100); o.style.transition = jump ? 'clip-path .3s' : 'none'; o.style.clipPath = `inset(-4px ${(100 - k * 100).toFixed(2)}% -4px 0)`; if (w.getAttribute('aria-valuenow') !== String(p)) w.setAttribute('aria-valuenow', p); }
  pace(v, rate) { v._r = rate; $('.hv-s', v).setAttribute('aria-pressed', String(rate < 0.7)); }
  // the wave is touched or drawn along: it sounds from the word that is there
  seek(w, e) {
    const v = w.closest('.hv'), on = v.dataset.on === 'true', len = v.dataset.x.length, at = y => { const r = w.getBoundingClientRect(); return Math.max(0, Math.min(1, (y.clientX - r.left) / r.width)); };
    const go = y => { if (y.pointerId === e.pointerId) this.wave(v, at(y)); }, end = y => { if (y.pointerId !== e.pointerId) return; for (const [k, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) w.removeEventListener(k, f); if (y.type === 'pointerup') this.say(v, 0, this.wordAt(v, at(y) * len)); else { this.wave(v, (v._at || 0) / len, true); if (on) this.say(v); } };
    if (on) this.hold(v);
    clearTimeout(v._t);
    try { w.setPointerCapture(e.pointerId); } catch {}
    for (const [k, f] of [['pointermove', go], ['pointerup', end], ['pointercancel', end]]) w.addEventListener(k, f);
    go(e);
  }
  // a device without voices shows the phrase for a moment: it is written from memory
  read(v) { let m = v.nextElementSibling; if (!m || !m.classList.contains('hv-t')) { this.flow(() => v.insertAdjacentHTML('afterend', `<p class="hv-t" lang="en">${esc(v.dataset.x)}</p>`)); m = v.nextElementSibling; } m.classList.remove('gone'); clearTimeout(m._t); m._t = setTimeout(() => m.classList.add('gone'), 1200 + v.dataset.x.length * 75); }

  // ---------- the list ----------
  // the number of the open task stands in a ring that closes with every line that is answered
  line() {
    const row = this.R ? this.row : -1, li = this.list.querySelector(`li[data-i="${row}"]`), D = this.whole;
    // a long list (an exam) keeps the open one in sight
    const box = li && (this.wide ? li.parentElement : this.list);
    if (box && box.scrollHeight > box.clientHeight + 2) box.scrollTop = li.offsetTop + li.offsetHeight / 2 - box.clientHeight / 2;
    const T = this.T && this.T.q, k = this.fin ? 1 : !T || this.K.own ? this.part : (D ? D.st.filter((s, i) => s || (D.link ? D.link.has(i) : Hf.val(D.F[i]))).length : this.L.filter(x => x.st === 'ok' || x.st === 'bad' || (x.st === 'ask' && x.K.full(x))).length) / T.length, r = row < 0 ? [] : this.R[row];
    this.el.style.setProperty('--k', (r.length > 1 ? (r.filter(i => i !== this.at && this.full(i)).length + k) / r.length : k).toFixed(3));
    if (this.R) setProg($('#hw-p', this.head), this.R.reduce((a, r) => a + (r.every(i => this.full(i)) ? 1 : (r.filter(i => i !== this.at && this.full(i)).length + (r.includes(this.at) && !this.over ? k : 0)) / r.length), 0) / (this.R.length || 1));
  }
  marks(now) {
    const T = this.R, at = this.row, done = T.map(r => r.every(i => this.full(i))), n = done.filter(Boolean).length;
    this.list.querySelectorAll('li[data-i]').forEach((li, i) => { const b = li.firstElementChild; li.classList.toggle('ok', done[i]); if (i === at && !this.over) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const s = $('.hw-n', this.list);
    s.style.setProperty('--k', (n / T.length).toFixed(4));
    s.classList.toggle('all', n === T.length);
    $('span', s).textContent = `${n} из\u00a0${T.length}`;
    swapText($('.hw-i span', this.head), this.over || `${at + 1} из\u00a0${T.length}`, now === true);
    this.el.classList.toggle('mv', now !== true);
    this.line();
  }
  // on a phone it flows out of the head
  menu(on) {
    if (this.wide) return;
    const b = $('.hw-i', this.head);
    if (on == null) on = !this.el.hasAttribute('data-list');
    if (on === this.el.hasAttribute('data-list')) return;
    if (on && document.activeElement) document.activeElement.blur();
    this.el.style.setProperty('--lh', `${Math.min(this.p.clientHeight - 2 * this.head.offsetTop, this.list.offsetTop - this.head.offsetTop + this.list.scrollHeight + 14)}px`);
    this.el.toggleAttribute('data-list', on);
    b.setAttribute('aria-expanded', String(on));
    for (const x of [this.m, this.f, this.v]) x.inert = on;
    this.list.inert = !on;
    if (on) [...this.list.querySelectorAll('li[data-i],.hw-n')].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,-10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + i * 26, fill: 'backwards' }));
  }

  // ---------- the end ----------
  // The light fills the sheet with what has come out, then it draws aside and what was wrong lies beside it. o: { now, t: what is done, n: how many were
  // right at once, all: of how many, x: the words under the number, row: a 1 or a 0 for every line, html: the mistakes, go: [[words, action], …] }
  finish(o) {
    if (this.over) this.unend();
    this.fin = true;
    if (this.K && this.K.stop) this.K.stop(this);
    Say.stop();
    clearTimeout(this.go1);
    if (this.el.hasAttribute('data-list')) this.menu(false);
    this.over = o.short || 'Готово';
    this.rl.hidden = true;
    for (const x of [this.m, this.f, this.v]) x.inert = true;
    const e = document.createElement('section'), still = o.now || calmMotion(), n = o.all ? o.n : '';
    e.className = 'hw-e';
    e.dataset.st = o.html && still ? 'list' : 'full';
    e.innerHTML = `<div class="he-h"><i class="he-b en-p" aria-hidden="true"></i><div class="he-c"><p class="he-t">${txt(o.t)}</p>${o.all ? `<p class="he-n"><b>${still ? n : 0}</b><span>из\u00a0${o.all}</span></p>` : ''}<p class="he-x">${txt(o.x)}</p>${o.row && o.row.length > 3 ? `<p class="he-r" aria-hidden="true">${o.row.map((x, i) => `<i style="--i:${i}"${x ? '' : ' class="no"'}></i>`).join('')}</p>` : ''}</div></div>${o.html ? `<div class="he-m" tabindex="-1"><div class="he-w">${o.html}</div></div>` : ''}<footer class="he-f">${o.go.map(([x, act], i) => i ? `<button class="en-v" type="button" data-act="${act}"><span>${x}</span></button>` : `<button class="en-go" type="button" data-act="${act}"><span>${x}</span><i>${IC.arrow}</i></button>`).join('')}</footer>`;
    this.el.setAttribute('data-end', '');
    this.p.append(e);
    this.bg = $('.he-h', e);
    Lit.over(this.bg, true);
    Lit.over(this.head, !still || !this.wide || !o.html);
    if (!o.html) Lit.over($('.he-f', e), true);
    this.light();
    this.marks();
    const m = $('.he-m', e);
    if (m) m.addEventListener('scroll', () => tails(m), { passive: true });
    tails(m);
    if (still) return;
    [...$('.he-c', e).children].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,26px,0)' }, { opacity: 1, transform: 'none' }], { duration: 820, delay: 260 + i * 120, easing: SPRING, fill: 'backwards' }));
    // the number runs up to what it is
    const b = $('.he-n b', e), t0 = performance.now() + 420, ms = 900, step = now => { if (!b || !b.isConnected) return; const t = Math.max(0, Math.min(1, (now - t0) / ms)); b.textContent = Math.round(n * (1 - (1 - t) ** 3)); if (t < 1) requestAnimationFrame(step); };
    if (b) requestAnimationFrame(step);
    const up = d => [...$('.he-f', e).children].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,26px,0)' }, { opacity: 1, transform: 'none' }], { duration: 760, delay: d + i * 80, easing: SPRING, fill: 'backwards' }));
    if (!o.html) return up(900);
    this.et = setTimeout(() => {
      if (!e.isConnected) return;
      const c = $('.he-c', e), a = c.getBoundingClientRect();
      e.dataset.st = 'list';
      if (this.wide) Lit.over(this.head, false);
      const z = c.getBoundingClientRect();
      move(c, [{ transform: `translate3d(${(a.left + a.width / 2 - z.left - z.width / 2).toFixed(1)}px,${(a.top + a.height / 2 - z.top - z.height / 2).toFixed(1)}px,0) scale(${Math.min(1.6, a.width / z.width).toFixed(3)})` }, { transform: 'none' }], { duration: 900, easing: SPRING });
      this.shine();
      up(260);
      [...$('.he-w', e).querySelectorAll('h2,h3,li,.he-o')].filter(x => x.getBoundingClientRect().top < innerHeight).forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,40px,0)' }, { opacity: 1, transform: 'none' }], { duration: 820, delay: 220 + i * 60, easing: SPRING, fill: 'backwards' }));
      tails(m);
    }, 2100);
  }
  unend() { clearTimeout(this.et); this.over = ''; Lit.over(this.head, false); this.unlight(); this.el.removeAttribute('data-end'); const e = $('.hw-e', this.p); if (e) e.remove(); this.bg = $('.hw-bg', this.p); for (const x of [this.m, this.f, this.v]) x.inert = false; }
  // The light comes in the end. When a sheet is opened again it goes, and the next one gets a clean canvas
  light() {
    const c = $('.hw-c', this.p);
    loadScript('glow.js').then(() => { if (this.glow || !this.over || !window.Glow || !c.isConnected) return; this.glow = new Glow(c, this.o.t.o); this.glow.mood('done'); this.shine(true); this.glow.hit(0.8); }, () => this.p.classList.add('nogl'));
  }
  unlight() {
    const g = this.glow, c = $('.hw-c', this.p), end = () => { g.end(); c.remove(); };
    if (!g) return;
    this.glow = null;
    this.p.classList.remove('gl');
    c.insertAdjacentHTML('beforebegin', '<canvas class="hw-c" aria-hidden="true"></canvas>');
    const a = move(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 360, fill: 'forwards' });
    if (a) a.finished.then(end, end); else end();
  }
  shine(now) {
    const g = this.glow;
    if (!g || !g.ok) return;
    const o = this.p.getBoundingClientRect(), b = this.bg.getBoundingClientRect(), r = parseFloat(getComputedStyle(this.bg).borderTopLeftRadius) || 30;
    if (b.width) g.place({ x: b.left - o.left + b.width / 2, y: b.top - o.top + b.height / 2, w: b.width, h: b.height, r: Math.min(r, b.height / 2), lx: 0, ly: 0, k: 0, mo: 1 }, now);
  }
}

Object.assign(ACT, {
  'hw-to'(b, v) { const p = paperNow; if (!p) return; p.menu(false); if (+v !== p.row || p.over) p.to(+v); },
  'hw-line'(b, v) { const p = paperNow, L = p && (p.fin ? p.L : p.S || [])[+v]; if (!L) return; if (p.fin) p.glide(() => {}, L.el); else if (/ask|no/.test(L.st)) p.act(L, true); },
  'hw-go'() { if (paperNow) paperNow.press(); },
  'hw-hint'(b) { if (paperNow) { paperNow.hint(); move(b, [{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 420, easing: SPRING }); } },
  'hw-back'() { const p = paperNow; if (p && p.at > 0 && !p.over) p.open(p.at - 1); },
  'hw-list'() { if (paperNow && paperNow.tasks.length && !paperNow.over) paperNow.menu(); },
  'hw-x'() { if (paperNow) paperNow.o.close(paperNow); },
  'hw-say'(b) { if (paperNow) paperNow.say(b.closest('.hv')); },
  'hw-tr'(b) { const p = paperNow && paperNow.el.contains(b) ? paperNow : null; if (ruTurn(b, p ? f => p.flow(f) : undefined) && p && !p.S) setTimeout(() => { if (b.isConnected) p.see(b); }, 460); },
  'hw-slow'(b) { const p = paperNow, v = b.closest('.hv'); if (!p) return; p.pace(v, v._r < 0.7 ? 0.94 : 0.62); p.say(v, 0, p.wordAt(v, v._at || 0)); },
  'hw-ask'(b) { const p = paperNow; if (!p) return; const el = b.closest('.hq'), L = p.whole || p.L.find(x => x.el === el); if (L) p.askOne({ el }, L); },
  'hw-mine'(b) { const p = paperNow, el = b.closest('.hq'), L = p && p.L.find(x => x.el === el); if (L && p.o.mine) p.o.mine(p, L); }
});
