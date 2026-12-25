'use strict';
// One task on one sheet. The homework is made of it: a task is seen whole, with several sentences in it, and one button looks through
// all of them. On a computer the menu and the list of the tasks stand beside the sheet, on a phone the list flows out of the light at
// the top. What is right stays as it is. What is not gets its place marked and a hint; after the second try the right answer
// stands there with a word on why. Nothing jumps: what has to make room glides.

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
const holeIn = (q, hole) => heldBy(twoSaid(`${esc(q.a)}\u0001${esc(q.z)}`), ruBtn(q.ru)).replace('\u0001', hole);
const hqOpts = (list, ru) => `<div class="hq-o" role="group">${list.map((x, i) => `<button class="hq-x" type="button" data-i="${i}" aria-pressed="false"${ru ? '' : ' lang="en"'}><span>${x === '–' ? 'без артикля' : ru ? txt(x) : esc(x)}</span></button>`).join('')}</div>`;
// The button and the rhythm of the phrase. The wave is made of the letters, so the same phrase looks the same; it fills in one run beside the
// voice, moved by the browser itself
const hqWave = (x, n = 44) => { const w = waveOf(x, n).map(h => `<i style="--h:${h.toFixed(2)}"></i>`).join(''); return `<span class="hv-w" aria-hidden="true"><span>${w}</span><span class="on">${w}</span></span>`; };
const hqVoice = (x, k = '') => `<div class="hv" data-on="false" data-x="${esc(x)}"><button class="hv-b" type="button" data-act="hw-say"${k ? ` data-v="${k}"` : ''} aria-label="Послушать">${IC.play}${IC.pause}</button>${hqWave(x)}<button class="hv-s" type="button" data-act="hw-slow" aria-label="Послушать медленнее">0,6×</button></div>`;
// a word comes to its new place from where it was
const flyFrom = (el, a, o) => { const b = el.getBoundingClientRect(); if (a && a.width && b.width) return move(el, [{ transform: `translate3d(${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px,${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 480, ...o }); };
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
// name: in the list; ask: what is to be done, over the sheet; min: minutes. For a line: html(q, i, T), on(L, P): it is laid, full(L): there is
// an answer, test(L): { ok, r } is it right, no(L, P, x): the first time it is not, ok and bad: how it stands in the end, why(L, x, end): what is said
// about it, hints(L): steps of help { x, run }. tries: how many of them there are, when not two
const pickOne = {
  on(L, P) { L.X = [...L.el.querySelectorAll('.hq-x')]; L.el.addEventListener('click', e => { const b = e.target.closest('.hq-x'); if (b && P.can(L)) this.pick(L, P, +b.dataset.i); }); },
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

// which time or which form it is may be told by the translation alone
const inDoubt = T => T.q.every(q => q.ru) && wayOf('tr') !== 1 ? 'Если сомневаешься, открой\u00a0перевод' : '';
// until the sign has been touched for the first time the sheet says what it is for
const RU_SIGN = 'Значок в\u00a0конце фразы откроет перевод';
const ruTold = () => PREVIEW || wayOf('tr') === 1 || !!store.get('rusign', 0);
// A slip does not count as a mistake. Where the form of the word is the task (exact), only two letters in each other's place are one
const slipped = (K, r) => !!r && !!r.slip && (!K.exact || !!r.swap);
const PAPER = {
  gap: {
    ...pickOne, name: HWK.gap, ask: 'Выбери верное слово', min: 2,
    html: q => `${hqEn(holeIn(q, `<span class="hq-g"><b></b>${q.o.map(x => `<i>${x === '–' ? '' : esc(x)}</i>`).join('')}</span>`))}${hqRu(q.ru)}${hqOpts(q.o)}`,
    why: (L, x, end) => tipGap(L.q, L.q.o[L.q.r], end),
    test: L => ({ ok: L.v === L.q.r, v: L.q.o[L.v] }),
    // the options that the model has written may fit both
    mine: L => !!L.q.m && !!L.said,
    good(L, said) { L.v = L.q.o.indexOf(said); if (L.v < 0) return; const b = L.X[L.v]; b.classList.add('ok'); b.insertAdjacentHTML('beforeend', TICK); this.fill(L); this.shut(L); },
    hints: L => [{ x: txt(tipGap(L.q, L.q.o[L.q.r])) }, L.X.filter(b => !b.disabled).length > 2 && { x: 'Один лишний вариант убран.', run: () => { const b = L.X.find((b, i) => i !== L.q.r && !b.disabled && i !== L.v) || L.X.find((b, i) => i !== L.q.r && !b.disabled); b.disabled = true; b.classList.add('off'); if (L.v === +b.dataset.i) { L.v = null; b.setAttribute('aria-pressed', 'false'); $('.hq-g b', L.el).textContent = ''; } } }]
  },
  tf: {
    ...pickOne, name: HWK.tf, ask: 'Послушай и реши', min: 2, tries: 1,
    head: T => T.text ? hqVoice(T.text, 'all') : '',
    html: q => `${q.say ? hqVoice(q.say) : ''}<p class="hq-s hq-t"${hasRu(q.x) ? '' : ' lang="en"'}>${txt(q.x)}</p>${hqOpts(['Верно', 'Неверно'], true)}`,
    test: L => ({ ok: (L.v === 0) === !!L.q.ok }),
    set(L) { L.q.r = L.q.ok ? 0 : 1; },
    // what was heard can be read afterwards
    why: L => L.q.say ? `<span lang="en">${esc(L.q.say)}</span>${L.q.ru ? ` ${txt(L.q.ru)}` : ''}` : txt(L.q.why || ''), html_: true,
    after(P, T) { if (T.text) P.under(`<p class="hq-c" lang="en">${esc(T.text)}</p>`); },
    hints: L => [{ x: 'Послушай ещё раз, медленнее.', run: P => P.say(L.q.say ? $('.hv', L.el) : $('.hv', P.head), 0.62) }]
  },
  form: {
    ...writeIt, exact: true, name: HWK.form, ask: 'Поставь слово в\u00a0нужную форму', sub: T => inDoubt(T), min: 2, big: 1.42,
    html: q => `${hqEn(holeIn(q, `${hfHTML({ max: 60 })}${q.b ? ` <em>(${esc(q.b)})</em>` : ''}`))}${hqRu(q.ru)}`,
    // one may write the whole sentence too: then only its place counts
    test(L) { const q = L.q, v = Hf.val(L.F[0]), a = nearest(v, [q.en, ...arrOf(q.also)]), r = a.ok ? a : inPlace(v, q, [q.b || '']) || a; return { ok: r.ok, r, said: r.right, v }; },
    mine: () => true,
    bad(L) { const v = Hf.val(L.F[0]); Hf.end(L.F[0], `${v ? `<s>${esc(v)}</s> ` : ''}<b>${esc(L.q.en)}</b>`, 'mend'); },
    why: (L, x, end) => tipGap(L.q, L.q.en, end),
    hints: L => [{ x: txt(tipGap(L.q, L.q.en)) }, { x: `Первая буква и длина: <span class="hq-z" lang="en">${esc(bones(L.q.en))}</span>` }]
  },
  ear: {
    ...writeIt, name: HWK.ear, ask: 'Запиши на слух', min: 2, big: 1.42,
    html: q => `${hqVoice(q.en)}${hfHTML({ line: true, max: 200 })}`,
    test(L) { const v = Hf.val(L.F[0]), r = weigh(v, L.q.en); return { ok: r.ok, r, said: L.q.en, v }; },
    bad(L, P, x) { writeIt.bad.call(this, L, P, x); const b = $('.hq-b', L.el); b.insertAdjacentHTML('beforeend', ruBtn(L.q.ru)); b.insertAdjacentHTML('afterend', hqRu(L.q.ru)); },
    why: () => '',
    first: (L, x) => faultText(x.r),
    hints: L => [{ x: `Во фразе ${nWords(L.q.en)} ${nWord(nWords(L.q.en), 'слово', 'слова', 'слов')}. Послушай медленнее.`, run: P => P.say($('.hv', L.el), 0.62) }, { x: `Первые буквы: <span class="hq-z" lang="en">${esc(bones(L.q.en))}</span>` }]
  },
  trans: {
    ...writeIt, name: HWK.trans, ask: 'Переведи', min: 3, big: 1.42,
    kind: q => q.o ? pickOne : writeIt,
    html: q => q.o ? `${hqEn(sayLine(q.en))}${hqOpts(q.o, true).replace('hq-o', 'hq-o hq-3')}` : `<p class="hq-s">${txt(q.ru)}</p>${hfHTML({ line: true, max: 200, label: 'По-английски' })}`,
    on(L, P) { this.kind(L.q).on.call(this.kind(L.q), L, P); },
    pick(L, P, i, q) { pickOne.pick(L, P, i, q); },
    key(L, P, n) { if (L.q.o) pickOne.key(L, P, n); },
    full(L) { return this.kind(L.q).full(L); },
    keep(L) { return this.kind(L.q).keep(L); },
    back(L, P, v) { this.kind(L.q).back(L, P, v); },
    test(L) { if (L.q.o) return pickOne.test(L); const v = Hf.val(L.F[0]), r = nearest(v, waysOf(L.q)); return { ok: r.ok, r, said: r.ok ? r.right : v, v }; },
    no(L, P, x) { this.kind(L.q).no(L, P, x); }, ok(L, P, x) { this.kind(L.q).ok(L, P, x); }, bad(L, P, x) { this.kind(L.q).bad(L, P, x); },
    mine: L => !L.q.o,
    why: L => L.q.o ? '' : L.q.tip || tipFor(L.q.en),
    hints: L => L.q.o ? pickOneOut(L) : [{ x: txt(L.q.tip || tipFor(L.q.en)) }, { x: `Первые буквы: <span class="hq-z" lang="en">${esc(bones(L.q.en))}</span>` }]
  },
  words: {
    ...writeIt, name: HWK.words, ask: 'Вспомни слова', min: 3, cls: 'hq-2',
    html: q => `<p class="hq-s">${txt(q.ru)}</p>${hfHTML({ line: true, max: 60, label: 'По-английски' })}`,
    test(L) { const v = Hf.val(L.F[0]), r = nearest(v, [...wordForms(L.q.en), ...arrOf(L.q.also)]); return { ok: r.ok, r, said: r.ok ? r.right : L.q.en, v, near: r.ok || r.slip ? '' : twinOf(v, L.q) }; },
    no(L, P, x) { if (!x.near) writeIt.no(L, P, x); },
    mine: L => L.st === 'bad',
    first: (L, x) => faultText(x.r, true),
    why: L => L.q.ex ? `<span lang="en">${exHTML(L.q.ex, L.q.en)}</span>` : '', html_: true,
    hints: L => { const gap = L.q.ex && withWord(L.q.ex, L.q.en, true), en = wordForms(L.q.en)[0], bare = en.replace(/^(?:to|an?|the)\s+/i, ''); return [{ x: gap ? `Это слово из фразы: <span lang="en">${gap}</span>` : txt(`${bare.length} ${nWord(bare.length, 'буква', 'буквы', 'букв')}, первая «${bare[0]}».`) }, { x: `Первая буква и длина: <span class="hq-z" lang="en">${esc(bones(en))}</span>` }]; }
  },
  // The sentence lies in pieces. A piece leaves its shadow in its place, so nothing in the row moves when it is taken
  build: {
    name: HWK.build, ask: 'Собери фразы', min: 2,
    // an expression of the dictionary is asked for in Russian; what a sentence means is told when it is asked
    html: q => `${q.word && q.ru ? `<p class="hq-s">${txt(q.ru)}</p>` : ''}<div class="hq-l" lang="en"><span${/[.?!]$/.test(q.en) ? ` data-z="${q.en.slice(-1)}"` : ''}></span>${q.word ? '' : ruBtn(q.ru)}</div>${q.word ? '' : hqRu(q.ru)}<div class="hq-k" lang="en">${q.w.map((w, i) => `<button class="hq-x" type="button" data-i="${i}"><span>${esc(w)}</span></button>`).join('')}</div>`,
    on(L, P) {
      L.X = [...L.el.querySelectorAll('.hq-k .hq-x')];
      L.line = $('.hq-l span', L.el);
      L.w = [];
      L.el.addEventListener('click', e => { const b = e.target.closest('.hq-x'); if (!b || !P.can(L) || b.disabled) return; if (b.parentElement === L.line) this.out(L, b); else this.put(L, b); P.changed(L); });
    },
    // from the row into the line and back
    put(L, b, still) { const c = b.cloneNode(true), a = b.getBoundingClientRect(); this.glide(L, () => { L.line.append(c); L.w.push(+b.dataset.i); }, still); b.disabled = true; b.classList.add('gone'); if (!still) flyFrom(c, a); this.paint(L); },
    out(L, c) { const b = L.X[+c.dataset.i], a = c.getBoundingClientRect(); this.glide(L, () => { c.remove(); L.w = L.w.filter(i => i !== +c.dataset.i); }); b.disabled = false; b.classList.remove('gone'); flyFrom(b, a); this.paint(L); },
    // the pieces that stay in the line move together
    glide(L, f, still) { const C = [...L.line.children], a = C.map(x => x.getBoundingClientRect()); f(); if (still) return; C.forEach((x, i) => { if (x.isConnected) { const b = x.getBoundingClientRect(); if (Math.abs(a[i].left - b.left) + Math.abs(a[i].top - b.top) > 0.5) move(x, [{ transform: `translate3d(${(a[i].left - b.left).toFixed(1)}px,${(a[i].top - b.top).toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 380 }); } }); },
    paint(L) { for (const x of L.line.children) x.classList.remove('no'); L.line.parentElement.classList.toggle('full', L.w.length > 0); },
    said: L => L.w.map(i => L.q.w[i]).join(' '),
    full: L => L.w.length >= bitsOf(L.q.en).length,
    keep: L => L.w,
    back(L, P, v) { for (const i of arrOf(v)) if (L.X[i] && !L.X[i].disabled) this.put(L, L.X[i], true); },
    test(L) { const r = nearest(this.said(L), waysOf(L.q)); return { ok: r.ok, r, said: r.ok ? r.right : this.said(L) }; },
    // the pieces that stand where they should stay as they are
    no(L, P, x) { const C = [...L.line.children], A = C.map(c => norm(c.textContent)), B = bitsOf(L.q.en).map(norm), hold = new Set(common(A, B, (a, b) => a === b).map(p => p[0])); C.forEach((c, i) => { if (!hold.has(i)) { c.classList.add('no'); shakeIt(c); } }); },
    ok(L) { for (const c of L.line.children) { c.classList.remove('no'); c.classList.add('ok'); c.disabled = true; } this.shut(L); },
    bad(L) {
      const W = bitsOf(L.q.en), at = new Map();
      for (const c of L.line.children) at.set(norm(c.textContent), c.getBoundingClientRect());
      L.line.innerHTML = W.map(w => `<button class="hq-x ok" type="button" disabled><span>${esc(w)}</span></button>`).join('');
      for (const c of L.line.children) flyFrom(c, at.get(norm(c.textContent)));
      this.shut(L);
    },
    shut(L) { L.el.classList.add('done'); $('.hq-l', L.el).insertAdjacentHTML('beforeend', sayBtn(L.q.en)); },
    mine: L => L.st === 'bad',
    good(L, said) { L.line.innerHTML = said.split(' ').map(w => `<button class="hq-x ok" type="button" disabled><span>${esc(w)}</span></button>`).join(''); L.line.parentElement.classList.add('full'); this.shut(L); },
    // an expression of the dictionary has nothing to explain in its order
    why: L => L.q.word ? '' : L.q.tip || tipFor(L.q.en),
    hints: L => [!L.q.word && { x: txt(L.q.tip || tipFor(L.q.en)) }, { x: 'Начало уже на месте. Продолжай.', run: () => { const W = bitsOf(L.q.en), n = Math.min(W.length - 2, Math.max(1, Math.round(W.length / 3))); for (const c of [...L.line.children]) PAPER.build.out(L, c); for (const w of W.slice(0, n)) { const b = L.X.find(x => !x.disabled && norm(x.textContent) === norm(w)); if (b) PAPER.build.put(L, b); } } }]
  },
  // Every word can be touched: the one that is touched opens and is written anew in its place. Wrong words that stand together open together
  spot: {
    name: HWK.spot, ask: 'Найди и исправь ошибку', min: 2, big: 1.42,
    // the sentence must say what its translation says
    sub: T => inDoubt(T),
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
    first(L) { return [...L.p.querySelectorAll('.hf')].length ? 'Место верное. Нужна другая форма.' : 'Здесь всё верно. Ищи дальше.'; },
    ok(L) { this.shut(L); },
    bad(L) { this.shut(L); },
    // what was wrong is struck through, beside it stands how it should be
    shut(L) {
      const D = wordDiff(L.q.said, L.q.en);
      L.p.innerHTML = D ? diffHTML(D) + sayBtn(L.q.en) + ruBtn(L.q.ru) : `<b>${sayLine(L.q.en, ruBtn(L.q.ru))}</b>`;
      L.el.classList.add('done');
      const b = $('b', L.p); if (b) move(b, [{ opacity: 0, transform: 'translate3d(0,-.4em,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 120, fill: 'backwards' });
    },
    // when the place itself is wrong there is nothing to argue about
    mine: L => L.st === 'bad' || !!$('.hf', L.p),
    good(L, said) { L.el.classList.add('done'); L.p.innerHTML = `<b>${sayLine(said, ruBtn(L.q.ru))}</b>`; },
    why: (L, x, end) => tipSpot(L.q, end),
    hints: L => [{ x: txt(tipSpot(L.q)) }, { x: 'Ошибка отмечена.', run: () => { for (const i of PAPER.spot.where(L).set) { const b = $(`.hq-w[data-i="${i}"]`, L.p); if (b) b.classList.add('here'); } } }]
  },
  // Two rows and lines between them. A line is drawn with the finger, or one word is touched and then the other
  pairs: {
    name: HWK.pairs, ask: 'Найди пару', min: 1, whole: true,
    page(T) { const n = T.q.length, m = T.m && T.m.length === n ? T.m : T.q.map((_, i) => i); return `<div class="hq hq-p" style="--n:${n}"><svg class="hp-l" aria-hidden="true"></svg>${T.q.map((q, i) => `<button class="hq-x hp-a" type="button" data-i="${i}" lang="en"><span>${esc(q.en)}</span></button><button class="hq-x hp-b" type="button" data-i="${m[i]}"><span>${txt(T.q[m[i]].ru)}</span></button>`).join('')}<div class="hq-n" role="status"></div></div>`; },
    lay(P, T, D) {
      const box = this.box = $('.hq-p', P.w), g = $('.hp-l', box), A = [...box.querySelectorAll('.hp-a')], B = [...box.querySelectorAll('.hp-b')];
      Object.assign(D, { box, g, A, B, link: new Map(), path: new Map(), on: null });
      const at = b => [b.offsetLeft + (b.classList.contains('hp-a') ? b.offsetWidth : 0), b.offsetTop + b.offsetHeight / 2];
      const d = ([x1, y1], [x2, y2]) => { const k = (x2 - x1) * 0.52; return `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 + k).toFixed(1)} ${y1.toFixed(1)} ${(x2 - k).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
      const line = () => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('pathLength', '1'); g.append(p); return p; };
      const side = b => b.classList.contains('hp-a'), num = b => +b.dataset.i, sel = b => { if (D.on) D.on.classList.remove('sel'); D.on = b; if (b) b.classList.add('sel'); };
      D.draw = () => { for (const [i, p] of D.path) p.setAttribute('d', d(at(A[i]), at(B.find(b => num(b) === D.link.get(i))))); };
      const cut = i => { const p = D.path.get(i); if (!p) return; const j = D.link.get(i), b = B.find(x => num(x) === j); D.path.delete(i); D.link.delete(i); A[i].classList.remove('on'); b.classList.remove('on'); const a = move(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); if (a) a.onfinish = () => p.remove(); else p.remove(); };
      D.cut = cut;
      // from: where the free end of the line was let go
      const tie = D.tie = (a, b, p, from, still) => {
        const i = num(a), j = num(b);
        cut(i);
        for (const [k, v] of D.link) if (v === j) cut(k);
        p = p || line();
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
      let drag = null;
      box.addEventListener('pointerdown', e => { const b = e.target.closest('.hq-x'); if (!b || e.button || lock(b)) return; drag = { b, id: e.pointerId, x: e.clientX, y: e.clientY, p: null, to: null }; });
      box.addEventListener('pointermove', e => {
        if (!drag || drag.id !== e.pointerId) return;
        const o = box.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.p) { if (Math.hypot(dx, dy) < 8 || Math.abs(dx) < Math.abs(dy) * 0.6) return; try { box.setPointerCapture(e.pointerId); } catch {} drag.p = line(); drag.p.classList.add('free'); sel(null); if (side(drag.b)) cut(num(drag.b)); else for (const [k, v] of D.link) if (v === num(drag.b)) cut(k); drag.b.classList.add('sel'); }
        const pt = [e.clientX - o.left, e.clientY - o.top], from = at(drag.b), left = side(drag.b);
        // the nearest word of the other row takes the line a little before it is touched
        let to = null, best = 1e9;
        for (const b of left ? B : A) { if (b.disabled) continue; const r = b.getBoundingClientRect(), y = Math.max(0, Math.abs(e.clientY - r.top - r.height / 2) - r.height / 2), x = Math.max(0, r.left - e.clientX, e.clientX - r.right), q = Math.hypot(x, y); if (q < best && q < 26) { best = q; to = b; } }
        if (to !== drag.to) { if (drag.to) drag.to.classList.remove('sel'); if (to) to.classList.add('sel'); drag.to = to; }
        const end = to ? at(to) : pt;
        drag.end = pt;
        drag.p.setAttribute('d', left ? d(from, end) : d(end, from));
      });
      const up = e => {
        const k = drag;
        if (!k || k.id !== e.pointerId) return;
        drag = null;
        for (const b of [k.b, k.to]) if (b) b.classList.remove('sel');
        if (k.p) {
          box._eat = true; setTimeout(() => { box._eat = false; }, 50);
          if (!k.to || e.type !== 'pointerup') { const a = move(k.p, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }); if (a) a.onfinish = () => k.p.remove(); else k.p.remove(); return P.changed(D); }
          tie(side(k.b) ? k.b : k.to, side(k.b) ? k.to : k.b, k.p, { x: k.end[0], y: k.end[1], side: side(k.b) });
          P.changed(D);
        }
      };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
      box.addEventListener('click', e => {
        const b = e.target.closest('.hq-x');
        if (!b || box._eat || lock(b)) return;
        if (!D.on || side(D.on) === side(b)) return sel(D.on === b ? null : b);
        const a = D.on; sel(null);
        tie(side(a) ? a : b, side(a) ? b : a);
        P.changed(D);
      });
      const ro = new ResizeObserver(() => { if (box.isConnected) D.draw(); else ro.disconnect(); });
      ro.observe(box);
    },
    full: D => D.link.size === D.A.length,
    keep: D => D.A.map((_, i) => D.link.has(i) ? D.link.get(i) : -1),
    back(D, P, v) { arrOf(v).forEach((j, i) => { const b = D.B.find(x => +x.dataset.i === j); if (b && D.A[i]) D.tie(D.A[i], b, null, null, true); }); },
    // → for every pair: is it right
    test: D => D.A.map((_, i) => D.link.get(i) === i),
    ok(D, i) { D.path.get(i).setAttribute('class', 'ok'); for (const b of [D.A[i], D.B.find(x => +x.dataset.i === i)]) { b.classList.add('ok'); b.disabled = true; } },
    no(D, i) { const p = D.path.get(i), j = D.link.get(i), X = [D.A[i], D.B.find(x => +x.dataset.i === j)]; if (!p) return; p.setAttribute('class', 'no'); X.forEach(shakeIt); setTimeout(() => { if (D.path.get(i) === p) D.cut(i); }, 620); },
    bad(D, i) { const b = D.B.find(x => +x.dataset.i === i); if (D.link.get(i) !== i) D.tie(D.A[i], b); this.ok(D, i); D.A[i].classList.add('mend'); b.classList.add('mend'); },
    say: n => `Ещё раз ${n} ${nWord(n, 'пара', 'пары', 'пар')}.`,
    // help draws one of the lines
    hint(P, D) { const i = D.st.findIndex((s, k) => !s && D.link.get(k) !== k); if (i < 0) return; D.helped = [...arrOf(D.helped), i]; D.tie(D.A[i], D.B.find(b => +b.dataset.i === i)); D.st[i] = 2; this.ok(D, i); P.o.step(P.T, i, 2, '', P.again); if (D.st.every(Boolean)) P.done(0); else P.changed(D); }
  },
  // a story with places to fill: all of it stands on one sheet, a place is a field in the line
  story: {
    exact: true, name: HWK.story, ask: T => T.title || 'Заполни пропуски', min: 3, whole: true, sub: 'Впиши слова',
    page(T) { let n = 0; return `<div class="hq hq-y">${T.lines.map(l => `<p lang="en">${esc(l).replace(/\{([^{}|]+)(?:\|([^{}]*))?\}/g, (m, a, c) => `${hfHTML({ max: 40, cls: 'g' + n++ })}${c ? ` <em>(${c})</em>` : ''}`)}</p>`).join('')}<div class="hq-n" role="status"></div></div>`; },
    lay(P, T, D) { D.F = [...P.w.querySelectorAll('.hf')]; D.box = $('.hq-y', P.w); D.lines = T.q.map((q, i) => ({ q, i, F: [D.F[i]], el: D.F[i], tries: 0, help: 0, st: 'ask' })); D.F.forEach((f, i) => { const x = Hf.of(f); writeIt.wire(f, D, P); x.addEventListener('focus', () => { D.now = i; }); }); },
    full: D => D.F.every(f => f.classList.contains('end') || Hf.val(f)),
    keep: D => D.F.map(f => Hf.val(f)),
    back(D, P, v) { arrOf(v).forEach((x, i) => { if (x && D.F[i]) Hf.set(D.F[i], x); }); },
    test: (D, T) => D.F.map((f, i) => nearest(Hf.val(f), T.q[i].en.split('/').map(x => x.trim()))),
    ok(D, i, T, r) { Hf.end(D.F[i], esc(r && r.ok ? r.right : T.q[i].en.split('/')[0].trim()), 'ok'); },
    no(D, i, T, r) { Hf.mark(D.F[i], r.marks); },
    bad(D, i, T) { const v = Hf.val(D.F[i]); Hf.end(D.F[i], `${v ? `<s>${esc(v)}</s> ` : ''}<b>${esc(T.q[i].en.split('/')[0].trim())}</b>`, 'mend'); },
    say: n => `Проверь ${n} ${nWord(n, 'место', 'места', 'мест')}: они отмечены.`,
    // the place the hand was at last
    which: D => D.now != null && !D.F[D.now].classList.contains('end') ? D.now : D.F.findIndex(f => !f.classList.contains('end')),
    hints: (D, T) => { const q = T.q[D.i]; return [{ x: txt(q.c ? 'Посмотри, кто это делает и когда. От этого зависит форма слова.' : 'Прочитай фразу целиком: чего в ней не хватает по смыслу?') }, { x: `Первая буква и длина: <span class="hq-z" lang="en">${esc(bones(q.en.split('/')[0].trim()))}</span>` }]; }
  }
};
// one's own sentence from the lesson: a wrong word is touched, or the whole line is written anew
PAPER.fix = {
  ...PAPER.spot, name: HWK.fix, ask: 'Так прозвучало на уроке', sub: 'Найди ошибку и исправь',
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
class Paper {
  // how(T): what has come out of the lines of a task before; step(T, i, how, said, again): a line is finished, 1 right at once, 2 with help or at the second
  // try, 3 it had to be shown; said: what stood there when it was wrong for the first time; draft(T), keep(T, x): what has been begun; tries: how many there are;
  // close, end, review; last: the last button; dock: the section in the menu; long: the names in the list are sentences; into: another place than the page (preview.js). final: a finished sheet stays as it came out; strict: a test, one try and no help
  constructor(o) {
    Object.assign(this, { o, tasks: [], at: -1, L: [], T: null, K: null, kb: false, wide: broad(), over: '', part: 0, okNow: false });
    paperNow = this;
    (o.into || app).innerHTML = this.html();
    if (!o.into) app.classList.remove('in');
    this.el = $('.hw'); this.p = $('.hw-p'); this.head = $('.hw-h'); this.bg = $('.hw-bg'); this.a = $('.hw-a'); this.m = $('.hw-m'); this.w = $('.hw-w'); this.f = $('.hw-f'); this.list = $('.hw-l');
    this.list.inert = !this.wide;
    if (!o.into) { Theme.tone = this.wide ? ['#ffffff', '#000000'] : ['#e6e7ec', '#161618']; Theme.put(); }
    if (this.wide) { Dock.put(); Dock.sync(o.dock || 'work', true); }
    this.H = this.el.clientHeight; this.W0 = this.el.clientWidth;
    this.ro = new ResizeObserver(() => { if (!this.el.isConnected) return this.ro.disconnect(); if (broad() !== this.wide) return this.turn(); this.settle(); });
    for (const x of [this.el, this.head, this.w]) this.ro.observe(x);
    this.m.addEventListener('scroll', () => tails(this.m), { passive: true });
    this.key = e => this.keys(e);
    document.addEventListener('keydown', this.key);
  }
  html() {
    const { o } = this;
    return `<div class="hw"${o.strict ? ' data-strict' : ''}${o.long ? ' data-long' : ''} style="${tv(o.t)}">${this.wide ? Dock.html() : ''}<aside class="hw-l" id="hw-l"><header><h1>${o.title}</h1><p>${txt(o.sub)}</p></header><ol></ol><p class="hw-n"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="21" pathLength="1"/><path pathLength="1" d="M17.6 19.2v2.6"/><path pathLength="1" d="M30.4 19.2v2.6"/><path pathLength="1" d="M15.8 28.2c2 3.2 4.9 4.8 8.2 4.8s6.2-1.6 8.2-4.8"/></svg><span></span></p></aside>
<main class="hw-p"><canvas class="hw-c" aria-hidden="true"></canvas><header class="hw-h"><i class="hw-bg en-p" aria-hidden="true"></i><div class="hw-t"><div class="hw-sd"><button class="en-b" type="button" data-act="hw-back" aria-label="К предыдущему заданию" title="К предыдущему заданию" hidden>${IC.chevL}</button></div><div class="hw-z">${LOGO}<button class="hw-i" type="button" data-act="hw-list" aria-expanded="false" aria-controls="hw-l"><span></span>${IC.chevD}</button></div><div class="hw-sd"><button class="en-b" type="button" data-act="hw-hint" aria-label="Подсказка" title="Подсказка">${IC.bulb}</button><button class="en-b" type="button" data-act="hw-x" aria-label="Закрыть" title="Закрыть">${IC.x}</button></div></div><div class="hw-g">${progHTML('hw-p', 'Пройдено')}</div><div class="hw-a"></div></header><section class="hw-m" tabindex="-1"><div class="hw-w"></div></section><footer class="hw-f"><button class="en-go" type="button" data-act="hw-go"><span>Проверить</span><i>${IC.arrow}</i></button></footer></main><div class="veil fix" id="veil" hidden></div></div>`;
  }
  // the homework is still being written
  wait(x) {
    this.el.setAttribute('data-wait', '');
    this.a.innerHTML = `<h2>${this.o.title}</h2><p>${thinkHTML(x)}</p>`;
    $('.hw-i span', this.head).textContent = this.o.title;
    $('ol', this.list).innerHTML = '<li class="sk"></li>'.repeat(7);
    this.w.innerHTML = '<div class="hq sk"><i></i><i></i><b></b><b></b><b></b></div>'.repeat(3);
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
    $('ol', this.list).innerHTML = `${R.map(([i], n) => `<li data-i="${n}" data-k="${tasks[i].k}"><button type="button" data-act="hw-to" data-v="${n}"><i>${n + 1}</i><b>${tasks[i].name || PAPER[tasks[i].k].name}</b>${TICK}</button></li>`).join('')}<li class="hw-ln" aria-hidden="true"><b></b></li>`;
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
    if (this.K && this.K.stop) this.K.stop(this);
    this.ro.disconnect();
    document.removeEventListener('keydown', this.key);
    if (this.glow) { this.glow.end(); this.glow = null; }
    if (this.wide) Dock.close();
    if (!this.o.into) { Theme.tone = null; Theme.put(); }
  }
  // the window has become wide or narrow: the same sheet is laid anew, what has been begun stays
  turn() { const i = this.at >= this.tasks.length ? 'cap' : this.at, end = this.over; this.stop(); if (this.tasks.length && this.o.again) this.o.again(i, end); }

  // ---------- the light ----------
  // It comes in the end and fills the sheet. When a sheet is opened again it goes, and the next one gets a clean canvas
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
  // other sizes: the words take the size that fits
  settle() {
    const H = this.el.clientHeight, was = this.top;
    this.keyb(H);
    if (H !== this.H || this.el.clientWidth !== this.W0) { this.H = H; this.W0 = this.el.clientWidth; this.heading(); if (!this.kb) this.fit(); }
    this.top = this.m.offsetTop;
    if (was != null && Math.abs(was - this.top) > 2 && !this.fresh) move(this.w, [{ transform: `translate3d(0,${was - this.top}px,0)` }, { transform: 'none' }], { duration: 320 });
    this.fresh = false;
    this.shine();
    this.line();
    tails(this.m);
    if (this.over) { const e = $('.hw-e', this.p); if (e) this.rays(e); }
  }
  // the keyboard of a phone is up: the head becomes a narrow strip, the sheet keeps the place
  keyb(H) { const x = document.activeElement, on = !this.wide && !!x && this.p.contains(x) && Keyb.typed(x) && window.innerHeight - H > 110; if (on === this.kb) return; this.kb = on; this.el.toggleAttribute('data-kb', on); if (on) setTimeout(() => this.see(x), 60); }
  // on a phone that lies on its side the head has a height of its own: a long task takes smaller letters and stands whole in it
  heading() {
    const h = $('h2', this.a);
    if (!h) return;
    h.style.fontSize = '';
    if (!matchMedia('(min-width:560px) and (max-height:519px)').matches) return;
    const room = this.head.getBoundingClientRect().bottom - $('.hw-g', this.head).getBoundingClientRect().bottom - 26;
    for (let n = parseFloat(getComputedStyle(h).fontSize); this.a.offsetHeight > room && n > 13; n -= 1) h.style.fontSize = n + 'px';
  }
  // the largest size at which all of the sheet is seen at once
  fit() {
    if (!this.T) return;
    // a little room is left for what will be said about a line
    const { m, w } = this, max = this.K.big || (this.wide ? 1.22 : 1.12), room = this.L.length > 1 ? parseFloat(getComputedStyle(w).fontSize) * 2.2 : 0;
    const full = () => w.scrollHeight + room > m.clientHeight + 1, run = () => { for (const z of [1.42, 1.32, 1.22, 1.12, 1.04, 0.97, 0.9, 0.84].filter(z => z <= max)) { w.style.setProperty('--z', z); if (!full() && (z < 1.05 || !this.wraps()) && !this.tornWord()) break; } };
    this.el.removeAttribute('data-tight');
    if (this.K.flat && this.K.flat(this)) { w.style.removeProperty('--z'); this.el.toggleAttribute('data-tight', !this.wide && this.el.clientHeight < 640); } else { run(); if (!this.wide && full()) { this.el.setAttribute('data-tight', ''); run(); } }
    if (this.whole && this.whole.draw) this.whole.draw();
  }
  // a word that is longer than its button
  tornWord() { return [...this.w.querySelectorAll('.hq-p .hq-x span')].some(x => x.scrollWidth > x.offsetWidth + 1); }
  // a sentence that goes over its line: larger words are not worth it
  wraps() { return [...this.w.querySelectorAll('.hq-s')].some(p => p.offsetHeight > parseFloat(getComputedStyle(p).fontSize) * 2.1); }
  see(x) { const m = this.m, a = m.getBoundingClientRect(), L = x.closest('.hq:not(.hq-y)') || x, r = (L.offsetHeight < a.height - 20 ? L : x).getBoundingClientRect(), d = r.top < a.top + 14 ? r.top - a.top - 14 : r.bottom > a.bottom - 34 ? Math.min(r.bottom - a.bottom + 34, r.top - a.top - 14) : 0; if (d) m.scrollBy({ top: d, behavior: calmMotion() ? 'instant' : 'smooth' }); }

  // ---------- a task ----------
  // i: its number, or 'cap', the sheet with what came out of all of them
  open(i, now) {
    const cap = i === 'cap', T = cap ? { k: 'cap' } : this.tasks[i];
    if (!T) return;
    const at = cap ? this.tasks.length : i, back = at < this.at, was = this.at >= 0 && !now && !calmMotion() ? this.w : null;
    this.save();
    if (this.K && this.K.stop) this.K.stop(this);
    Say.stop();
    if (this.over) this.unend();
    Object.assign(this, { at, T, K: PAPER[T.k], fin: false, whole: null, L: [], busy: false, cur: null, part: 0, okNow: false, fresh: true });
    this.el.dataset.k = T.k;
    this.p.classList.toggle('quiet', !!this.K.quiet);
    const { K } = this, how = arrOf(this.o.how(T)), past = !cap && this.full(i), again = past && !this.o.final, d = past ? null : this.o.draft(T);
    this.again = again;
    if (again) for (const q of T.q) ruShown.delete(q.ru);
    // the sheet before goes a little to the side and out of sight
    if (was) { const g = was.cloneNode(true); g.className = `${was.className} hw-old`; g.inert = true; g.setAttribute('aria-hidden', 'true'); g.style.top = `${was.offsetTop - this.m.scrollTop}px`; this.m.append(g); const a = move(g, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${back ? 24 : -24}px,0,0)` }], { duration: 200, easing: 'ease-in', fill: 'forwards' }); if (a) a.finished.then(() => g.remove(), () => g.remove()); else g.remove(); }
    this.w.className = `hw-w hw-${T.k}`;
    this.w.removeAttribute('style');
    this.m.scrollTop = 0;
    this.go(K.btn || 'Проверить');
    this.help();
    $('[data-act=hw-back]', this.head).hidden = !at || cap || !!this.o.strict;
    if (K.own) { const [h, x] = K.title(this); this.title(h, x, !now, K.head ? K.head(T) : ''); K.open(this, T); this.paint(); }
    else {
      const sub = T.sub || (typeof K.sub === 'function' ? K.sub(T) : K.sub) || '', say = x => this.title(T.ask || (typeof K.ask === 'function' ? K.ask(T) : K.ask), x, !now, K.head ? K.head(T) : '');
      if (K.whole) {
        say(sub);
        this.w.innerHTML = K.page(T);
        const D = this.whole = { st: T.q.map((_, k) => again ? 0 : how[k] || 0), tries: T.q.map((_, k) => d && d.t ? d.t[k] || 0 : 0), T, i: 0 };
        K.lay(this, T, D);
        // what is finished stands there as it should be
        T.q.forEach((q, k) => { if (D.st[k]) { if (D.tie) D.tie(D.A[k], D.B.find(b => +b.dataset.i === k), null, null, true); K.ok(D, k, T, null); } });
        if (d) K.back(D, this, arrOf(d.v).map((x, k) => D.st[k] ? null : x));
      } else {
        // on one sheet there may be lines of different kinds (K.of), each of them then says what is to be done
        const of = q => K.of ? K.of(q) : K;
        say(sub);
        this.w.innerHTML = T.q.map((q, k) => `<div class="hq ${of(q).cls || ''}" data-i="${k}">${q.do ? `<p class="hq-d">${txt(q.do)}</p>` : ''}${of(q).html(q, k, T)}<div class="hq-n" role="status"></div></div>`).join('') + '<div class="hq-u"></div>';
        this.L = T.q.map((q, k) => ({ q, i: k, K: of(q), el: this.w.children[k], st: 'ask', tries: d && d.t ? d.t[k] || 0 : 0, help: 0 }));
        if (!past && !ruTold() && $('.trb', this.w)) { const p = $('p', this.a); if (p) p.innerHTML = txt(RU_SIGN); else $('h2', this.a).insertAdjacentHTML('afterend', `<p>${txt(RU_SIGN)}</p>`); }
        for (const L of this.L) {
          if (L.K.set) L.K.set(L);
          L.K.on(L, this);
          const h = again ? 0 : how[L.i];
          if (h) this.rest(L, h); else if (d && d.v && d.v[L.i] != null) L.K.back(L, this, d.v[L.i]);
        }
      }
      this.paint();
      if (past && !again) this.done(this.L.filter(x => x.st === 'bad').length, true);
    }
    this.fit();
    this.marks(now);
    this.come(now, back);
    if (mouse() && !now) this.focus();
  }
  // what has been begun is kept in this browser
  save() { clearTimeout(this.dt); const { K, L, whole: D, T } = this; if (!K || K.own || this.fin || this.busy || !T) return; this.o.keep(T, { v: D ? K.keep(D) : L.map(x => x.st === 'ok' || x.st === 'bad' ? null : x.K.keep(x)), t: D ? D.tries : L.map(x => x.tries) }); }
  // the sentences come one after another
  come(now, back) { const X = this.K.whole || this.K.own ? [...this.w.querySelectorAll('.hq>*:not(.hq-n):not(svg),.hq-y>p')] : [...this.w.children]; X.filter(x => x.offsetHeight).forEach((x, i) => move(x, [{ opacity: 0, transform: now ? 'translate3d(0,24px,0)' : `translate3d(${back ? -24 : 24}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 520, delay: (now ? 160 : 70) + Math.min(9, i) * 40, fill: 'backwards' })); }
  // what is to be done, over the sentences; under it the player when one text belongs to all of the sheet
  title(h, x = '', soft = false, more = null) {
    if (more == null) { const m = $('.hw-o,.hv', this.a); more = m ? m.outerHTML : ''; }
    h = String(h).replace(/([^.])\.$/, '$1');
    this.a.innerHTML = `<h2>${txt(h)}</h2>${x ? `<p>${txt(x)}</p>` : ''}${more}`;
    this.a.classList.toggle('long', h.length > 34);
    this.a.classList.toggle('xl', h.length > 90);
    this.heading();
    if (soft) [...this.a.children].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,.3em,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 40 + i * 60, fill: 'backwards' }));
  }
  // help that belongs to all of the sheet stands over it; asked for once more it goes
  tell(html) { const p = $('p', this.a) || this.a.insertBefore(document.createElement('p'), $('h2', this.a).nextSibling); if (p._was != null) { p.innerHTML = p._was; p._was = null; } else { p._was = p.innerHTML; p.innerHTML = html; } move(p, [{ opacity: 0, transform: 'translate3d(0,-6px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420 }); }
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
  changed(L) { if (L.st === 'no') { L.st = 'ask'; L.el.dataset.st = 'ask'; } if (L.skip) this.unskip(L); if (L === this.whole) L.new = true; this.here(L); this.paint(); clearTimeout(this.dt); this.dt = setTimeout(() => this.save(), 400); }
  here(L) { if (L !== this.whole) this.cur = L; }
  ready() { const { K, L, whole: D } = this; return K.own ? K.ready(this) : D ? K.full(D) && (D.new || !D.tried) : L.every(x => x.st === 'ok' || x.st === 'bad' || x.skip || (x.st === 'ask' && x.K.full(x))); }
  // what is not known can be passed over: in a test, and where the page says so (o.pass: with which word)
  get may() { return !this.K.own && !this.whole && (this.o.pass || (this.o.strict ? 'Не знаю' : '')); }
  paint() { const b = $('.en-go', this.f), ok = this.fin || this.ready(), may = this.may, pass = !!may && !ok; b.disabled = !ok && !pass; b.classList.toggle('soft', pass); if (may && !this.fin) this.go(pass ? may : 'Проверить'); this.f.classList.toggle('on', ok); this.line(); }
  // A line that is not known is passed over, one after another. Touched again it can be answered after all
  blank(L) { return !L.skip && (L.st === 'no' || (L.st === 'ask' && !L.K.full(L))); }
  skip() {
    const L = this.cur && this.blank(this.cur) ? this.cur : this.L.find(x => this.blank(x));
    if (!L) return;
    L.skip = true;
    L.el.dataset.skip = '';
    this.note(L, 'Без ответа');
    this.paint();
    const n = this.L.find(x => x.i > L.i && this.blank(x)) || this.L.find(x => this.blank(x)), f = n && n.F && n.F[0];
    if (f && (mouse() || this.kb)) Hf.of(f).focus({ preventScroll: true }); else if (this.w.contains(document.activeElement)) document.activeElement.blur();
    if (n) this.see(f || n.el);
  }
  unskip(L) { L.skip = false; delete L.el.dataset.skip; this.note(L, ''); }
  go(x) { swapText($('.en-go', this.f).firstElementChild, x); }
  // the first line that waits for an answer
  next1() { return this.L.find(x => x.st === 'no' && !x.skip) || this.L.find(x => x.st === 'ask' && !x.skip && !x.K.full(x)); }
  focus() { const f = this.whole ? this.whole.F && this.whole.F.find(f => !f.classList.contains('end') && !Hf.val(f)) : (L => L && L.F && L.F[0])(this.next1()), x = f ? Hf.of(f) : $('textarea:not([readonly])', this.w); if (x) x.focus({ preventScroll: true }); }
  enter(i) { const all = [...this.w.querySelectorAll('.hf:not(.end) :is(input,textarea)')], at = all.indexOf(i), n = [...all.slice(at + 1), ...all.slice(0, at)].find(x => !x.value.trim()); if (n) return void (n.focus({ preventScroll: true }), this.see(n)); if (this.ready()) this.press(); }
  keys(e) {
    if (!this.el.isConnected || !this.T || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || !$('#veil').hidden) return;
    if (e.key === 'Escape' && this.el.hasAttribute('data-list')) return this.menu(false);
    if (Keyb.typed(e.target)) return;
    if (e.key === 'Enter' && !e.target.closest('button,a')) { const b = $('.hw-e .en-go', this.p) || $('.en-go', this.f); if (!b.disabled) { e.preventDefault(); b.click(); } return; }
    const L = this.L.find(x => (x.st === 'ask' || x.st === 'no') && x.X && !x.K.full(x)) || (this.cur && this.can(this.cur) ? this.cur : null);
    if (/^[1-9]$/.test(e.key) && L && L.K.key) L.K.key(L, this, +e.key - 1);
  }

  // ---------- the check ----------
  // the large button
  press() { if (this.busy || $('.en-go', this.f).disabled) return; if (this.K.own && (!this.fin || this.K === PAPER.cap)) return this.K.go(this); if (this.fin) return this.next(); if (this.may && !this.ready()) return this.skip(); this.check(); }
  async check() {
    const { K, T, whole: D } = this, tries = this.o.tries || K.tries || 2, gap = calmMotion() ? 0 : 90, me = this.at;
    this.busy = true;
    Say.stop();
    const wait = ms => new Promise(ok => setTimeout(ok, ms)), here = () => paperNow === this && this.at === me, told = new Set();
    let left = 0, bad = 0;
    if (D) {
      const R = K.test(D, T);
      D.tried = true; D.new = false;
      for (let i = 0; i < R.length; i++) {
        if (D.st[i]) continue;
        const r = R[i], ok = r === true || !!r.ok;
        if (ok) { D.st[i] = D.tries[i] || arrOf(D.helped).includes(i) ? 2 : 1; K.ok(D, i, T, r); }
        else if (slipped(K, r) || ++D.tries[i] < tries) { left++; K.no(D, i, T, r); }
        else { D.st[i] = 3; bad++; K.bad(D, i, T, r); }
        if (D.st[i]) this.o.step(T, i, D.st[i], '', this.again);
        await wait(gap); if (!here()) return;
      }
      this.note({ el: D.box }, left ? txt(K.say(left)) : '');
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
      await wait(gap); if (!here()) return;
    }
    this.busy = false;
    if (left) { this.save(); this.paint(); this.after(); } else this.done(bad);
  }
  right(L, x, note = '') { const how = L.tries || L.help ? 2 : 1; L.st = 'ok'; L.el.dataset.st = 'ok'; this.flow(() => L.K.ok(L, this, x)); this.note(L, note); this.o.step(this.T, L.i, how, L.miss || '', this.again); }
  // told: what has been said on this sheet; the same rule is not told twice
  wrong(L, x, told) { const { K } = L, y = K.why(L, x, true), w = told.has(y) ? '' : y; told.add(y); if (L.miss == null) L.miss = L.said; L.st = 'bad'; L.el.dataset.st = 'bad'; this.flow(() => K.bad(L, this, x)); this.note(L, (K.html_ ? w : txt(w)) + this.mineBtn(L), 'no'); this.o.step(this.T, L.i, 3, L.miss, this.again); }
  // the answer of the student was right too: the line is laid anew with it
  pardon(L, said, note) {
    const { K } = L, late = L.st === 'bad', at = L.el;
    this.flow(() => { at.innerHTML = `${L.q.do ? `<p class="hq-d">${txt(L.q.do)}</p>` : ''}${K.html(L.q, L.i, this.T)}<div class="hq-n" role="status"></div>`; });
    const n = at.cloneNode(true);
    at.replaceWith(n);
    Object.assign(L, { el: n, st: 'ok', w: [], v: null, bad: null });
    K.on(L, this);
    n.dataset.st = 'ok';
    if (L.F) { Hf.set(L.F[0], said); writeIt.ok(L, this, { said }); } else if (K.good) K.good(L, said);
    this.note(L, note ? txt(note) : '');
    this.o.step(this.T, L.i, late || L.tries < 2 ? 1 : 2, said, this.again);
    if (!this.fin) { if (this.L.every(x => x.st === 'ok' || x.st === 'bad')) this.done(0); else this.paint(); }
  }
  // the first line that has to be looked at again
  after() { const L = this.L.find(x => x.st === 'no'), f = this.whole ? this.whole.F && this.whole.F.find(f => !f.classList.contains('end')) : L && L.F && L.F[0]; if (f && (mouse() || this.kb)) Hf.of(f).focus({ preventScroll: true }); const x = f || L && L.el; if (x) setTimeout(() => this.see(x), 260); }
  // the whole sheet is done; quiet: it was done before
  done(bad, quiet) {
    this.fin = true;
    this.part = 1;
    this.o.keep(this.T, null);
    if (document.activeElement && this.w.contains(document.activeElement)) document.activeElement.blur();
    if (this.K.after) this.K.after(this, this.T);
    const more = this.tasks.some((_, i) => !this.full(i));
    this.go(more ? 'Дальше' : this.o.last || 'Готово');
    if (this.o.strict && !quiet) this.m.scrollTo({ top: 0, behavior: calmMotion() ? 'instant' : 'smooth' });
    if (this.o.strict) this.title(bad ? `Верно ${this.L.length - bad} из\u00a0${this.L.length}` : 'Всё верно', '', true);
    this.paint();
    this.marks();
    if (quiet) return;
    // Enter leads on, and no frame stands round the button
    this.m.focus({ preventScroll: true });
  }
  full(i) { const T = this.tasks[i], h = arrOf(this.o.how(T)), n = PAPER[T.k].own ? 1 : T.q.length; return h.length >= n && h.slice(0, n).every(Boolean); }
  // the next one that is not done; when there is none, all of it is
  next() { const n = this.tasks.length, i = [...Array(n).keys()].map(k => (this.at + 1 + k) % n).find(k => !this.full(k)); if (i == null) return this.o.end(this); this.open(i); }

  // ---------- what is said about a line ----------
  // what stands lower makes room and glides there
  flow(f) { const X = [...this.w.querySelectorAll('.hq,.hq-u')], a = X.map(x => x.getBoundingClientRect().top); f(); X.forEach((x, i) => { if (!x.isConnected) return; const d = a[i] - x.getBoundingClientRect().top; if (Math.abs(d) > 0.5) move(x, [{ transform: `translate3d(0,${d.toFixed(1)}px,0)` }, { transform: 'none' }], { duration: 440 }); }); tails(this.m); }
  note(L, html, cls = '') { const n = $('.hq-n', L.el); if (!n || (!html && !n.innerHTML)) return; this.flow(() => { n.className = `hq-n ${cls}`; n.innerHTML = html ? `<p>${html}</p>` : ''; }); if (html) move(n.firstChild, [{ opacity: 0, transform: 'translate3d(0,-6px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60, fill: 'backwards' }); }
  under(html) { const u = $('.hq-u', this.w); if (!u) return; this.flow(() => { u.innerHTML = html; }); move(u.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 480, fill: 'backwards' }); setTimeout(() => { if (u.isConnected) this.see(u); }, 480); }
  mineBtn(L) { return this.o.mine && L.said && L.K.mine && L.K.mine(L) ? ' <button class="hq-m" type="button" data-act="hw-mine">Я считаю, что верно</button>' : ''; }
  // the button at the left of the head: help, and on a sheet that is only looked at the same once more
  help() { const b = $('[data-act=hw-hint]', this.head), x = this.K.redo || 'Подсказка'; if (b.title === x) return; b.title = x; b.setAttribute('aria-label', x); b.innerHTML = this.K.redo ? IC.replay : IC.bulb; }
  // help goes in steps: the rule, then something plainer, then a question of one's own
  hint() {
    const { K, whole: D } = this;
    if (!K || this.fin || this.busy || this.o.strict) return;
    if (K.hint) return K.hint(this, D);
    const L = D || (this.cur && (this.cur.st === 'ask' || this.cur.st === 'no') && !(this.cur.K.full(this.cur) && this.cur.st === 'ask' && this.next1()) ? this.cur : this.next1() || this.L.find(x => x.st === 'ask'));
    if (!L) return;
    if (D) { const i = K.which(D); if (i < 0) return; if (D.i !== i) { D.i = i; D.hs = 0; } D.helped = [...new Set([...arrOf(D.helped), i])]; } else L.help++;
    const box = D ? { el: D.box } : L, H = (D ? K : L.K).hints(L, this.T).filter(Boolean), n = L.hs || 0;
    if (n >= H.length) return this.askOne(box, L);
    L.hs = n + 1;
    this.note(box, H[n].x + (n + 1 >= H.length && this.o.ask ? ' <button class="hq-m" type="button" data-act="hw-ask">Спросить</button>' : ''));
    if (H[n].run) H[n].run(this);
    this.paint();
    setTimeout(() => this.see(D && D.F ? D.F[D.i] : box.el), 60);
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
    this.see(i);
  }

  // ---------- the voice ----------
  // The browser does not let its voice be measured, so the wave goes by the length of the text
  say(v, rate = 0.94) {
    if (!v) return;
    const x = v.dataset.x, on = v.dataset.on === 'true', w = $('.on', v), quiet = () => { v.dataset.on = 'false'; $('.hv-b', v).setAttribute('aria-label', 'Послушать'); if (v._a) { v._a.cancel(); v._a = null; } };
    for (const o of this.p.querySelectorAll('.hv')) if (o !== v && o._q) o._q();
    v._q = quiet;
    if (on && rate > 0.7) { Say.stop(); return quiet(); }
    quiet();
    const n = v._n = (v._n || 0) + 1, len = (x.length / 13.5 / rate + 0.35) * 1000;
    Say.say(x, rate, () => { if (v._n === n) quiet(); }).then(ok => {
      if (!v.isConnected || v._n !== n) return;
      if (!ok) return this.read(v);
      v.dataset.on = 'true';
      $('.hv-b', v).setAttribute('aria-label', 'Остановить');
      v._a = w.animate([{ clipPath: 'inset(-4px 100% -4px 0)' }, { clipPath: 'inset(-4px 0% -4px 0)' }], { duration: len, fill: 'forwards', easing: 'linear' });
    });
  }
  // a device without voices shows the phrase for a moment: it is written from memory
  read(v) { let m = v.nextElementSibling; if (!m || !m.classList.contains('hv-t')) { v.insertAdjacentHTML('afterend', `<p class="hv-t" lang="en">${esc(v.dataset.x)}</p>`); m = v.nextElementSibling; } m.classList.remove('gone'); clearTimeout(m._t); m._t = setTimeout(() => m.classList.add('gone'), 1200 + v.dataset.x.length * 75); }

  // ---------- the list ----------
  // a line in the colour of the task runs to the one that is open and grows with every sentence that is done
  line() {
    const row = this.R ? this.row : -1, li = this.list.querySelector(`li[data-i="${row}"]`), n = $('.hw-ln', this.list), D = this.whole;
    if (li && n) n.style.transform = `translate3d(0,${li.offsetTop + li.offsetHeight}px,0)`;
    // in the end and over the review no task is the open one
    if (n) n.classList.toggle('off', !li || !!this.over);
    // a long list (an exam) keeps the open one in sight
    const box = li && (this.wide ? li.parentElement : this.list);
    if (box && box.scrollHeight > box.clientHeight + 2) box.scrollTop = li.offsetTop + li.offsetHeight / 2 - box.clientHeight / 2;
    const T = this.T && this.T.q, k = this.fin ? 1 : !T || this.K.own ? this.part : (D ? D.st.filter((s, i) => s || (D.link && D.link.has(i))).length : this.L.filter(x => x.st === 'ok' || x.st === 'bad' || (x.st === 'ask' && x.K.full(x))).length) / T.length, r = row < 0 ? [] : this.R[row];
    this.el.style.setProperty('--k', (r.length > 1 ? (r.filter(i => i !== this.at && this.full(i)).length + k) / r.length : k).toFixed(3));
    // the line on top is the one of the lesson: every answer moves it on, and nothing takes it back
    if (this.R) setProg($('#hw-p', this.head), this.R.reduce((a, r) => a + (r.every(i => this.full(i)) ? 1 : (r.filter(i => i !== this.at && this.full(i)).length + (r.includes(this.at) && !this.over ? k : 0)) / r.length), 0) / (this.R.length || 1));
  }
  marks(now) {
    const T = this.R, at = this.row, done = T.map(r => r.every(i => this.full(i))), n = done.filter(Boolean).length;
    this.list.querySelectorAll('li[data-i]').forEach((li, i) => { const b = li.firstElementChild; li.classList.toggle('ok', done[i]); if (i === at && !this.over) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    const s = $('.hw-n', this.list);
    s.style.setProperty('--k', (n / T.length).toFixed(4));
    s.classList.toggle('all', n === T.length);
    $('span', s).textContent = `${n} из\u00a0${T.length}`;
    swapText($('.hw-i span', this.head), this.over || (at >= 0 ? `${at + 1} из\u00a0${T.length}` : 'Разбор'), now === true);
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
    for (const x of [this.m, this.f, this.a]) x.inert = on;
    this.list.inert = !on;
    if (on) [...this.list.querySelectorAll('li[data-i],.hw-n')].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,-10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 60 + i * 26, fill: 'backwards' }));
  }

  // ---------- the end ----------
  // the light fills all of the sheet, and out of it come rays
  finish(o) {
    this.fin = true;
    if (this.K && this.K.stop) this.K.stop(this);
    if (this.el.hasAttribute('data-list')) this.menu(false);
    const n = this.R.length;
    this.over = o.short || 'Готово';
    this.el.style.setProperty('--lh', this.p.clientHeight - 2 * this.head.offsetTop + 'px');
    this.el.setAttribute('data-end', '');
    Lit.over(this.p, true);
    this.light();
    for (const x of [this.m, this.f, this.a]) x.inert = true;
    const e = document.createElement('section');
    e.className = 'hw-e';
    e.innerHTML = `<div><h2 lang="en"${o.now ? '' : ' class="new"'}>Congratulations</h2><p class="hw-8"><b>${n}</b><i>/</i><b>${n}</b></p><p class="hw-x">${txt(o.x)}</p></div><footer><button class="en-go" type="button" data-act="hw-x"><span>Готово</span><i>${IC.arrow}</i></button>${o.more ? `<button class="en-v" type="button" data-act="hw-end"><span>${o.more}</span></button>` : ''}</footer>`;
    this.p.append(e);
    this.rays(e);
    this.marks();
    if (!o.now && !calmMotion()) { [...$('div', e).children, $('footer', e)].forEach((x, i) => move(x, [{ opacity: 0, transform: `translate3d(0,${i ? 18 : 0}px,0)${i ? '' : ' scale(.94)'}` }, { opacity: 1, transform: 'none' }], { duration: 760, delay: 260 + i * 110, fill: 'backwards' })); }
    this.m.blur();
  }
  rays(e) {
    const d = $('div', e), a = e.getBoundingClientRect(), b = d.getBoundingClientRect(), f = $('footer', e).getBoundingClientRect(), old = $('.hw-r', e), y = b.top + b.height / 2, top = a.top + (this.wide ? 0 : parseFloat(getComputedStyle(e).paddingTop) - 14);
    // on a phone held sideways they are short, and the last of them stands before the cross
    const low = !this.wide && a.width > a.height, room = Math.min(y - top, f.top - y) - (low ? 12 : 0);
    if (old) old.remove();
    d.insertAdjacentHTML('beforebegin', raysHTML(low ? a.width - 150 : a.width, 2 * room, b.width, b.height, this.wide ? parseFloat(getComputedStyle($('h2', d)).fontSize) / 96 : Math.max(0.34, Math.min(0.82, (room - b.height / 2 - 4) / 66))));
    const r = $('.hw-r', e), h = r.viewBox.baseVal.height;
    r.style.height = h + 'px';
    r.style.top = y - a.top - h / 2 + 'px';
  }
  unend() { this.over = ''; this.unlight(); Lit.over(this.p, false); this.el.removeAttribute('data-end'); const e = $('.hw-e', this.p); if (e) e.remove(); for (const x of [this.m, this.f, this.a]) x.inert = false; }
}
// Strokes round the words, long and short in turn: they shoot out and then breathe one after another. On a narrow screen there is no room for them
// at the sides, so they stand over the words and under them. W, H: the sheet, w, h: the words, u: a unit
function raysHTML(W, H, w, h, u) {
  // a round with flat sides, just as large as it takes to leave air at the corners of the words
  const n = 2.5, air = 24 * u;
  let e = 30 * u;
  const A = () => w / 2 + e, B = () => Math.min(h / 2 + e * 0.8, Math.max(H / 2 - 56 * u, h / 2 + 10 * u));
  while (e < 900 * u && ((w / 2 + air) / A()) ** n + ((h / 2 + air) / B()) ** n > 1) e += 2 * u;
  const a = A(), b = B(), at = t => { const c = Math.cos(t), s = Math.sin(t); return [a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(s) * Math.abs(s) ** (2 / n)]; };
  // equal steps along a quarter of it; the other three are its mirror
  const P = [];
  let len = 0, o = at(-Math.PI / 2);
  for (let k = 0; k <= 1500; k++) { const p = at(-Math.PI / 2 + k / 1500 * Math.PI / 2); len += Math.hypot(p[0] - o[0], p[1] - o[1]); P.push([len, ...p]); o = p; }
  const q = 2 * Math.max(2, Math.round(len / 46 / u / 2)), out = [];
  for (let i = 0; i < 4 * q; i++) {
    const s = Math.floor(i / q), j = s % 2 ? q - i % q : i % q, p = P.find(x => x[0] >= len * j / q - 0.01) || P[P.length - 1], x = p[1] * (s > 1 ? -1 : 1), y = p[2] * (s === 1 || s === 2 ? -1 : 1);
    const ex = Math.sign(x) * Math.abs(x / a) ** (n - 1) / a, ey = Math.sign(y) * Math.abs(y / b) ** (n - 1) / b, d = Math.hypot(ex, ey), l = (i % 2 ? 22 : 44) * u, X = x + ex / d * l, Y = y + ey / d * l;
    if (Math.abs(X) < W / 2 - 14 * u && Math.abs(Y) < H / 2 - 6 * u) out.push(`<path pathLength="1" style="--i:${i}" d="M${x.toFixed(1)} ${y.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}"/>`);
  }
  return `<svg class="hw-r" viewBox="${(-W / 2).toFixed(1)} ${(-H / 2).toFixed(1)} ${W.toFixed(1)} ${H.toFixed(1)}" style="stroke-width:${(3.2 * u).toFixed(2)}" aria-hidden="true">${out.join('')}</svg>`;
}

Object.assign(ACT, {
  'hw-to'(b, v) { const p = paperNow; if (!p) return; p.menu(false); if (+v !== p.row || p.over || p.fin) p.to(+v); },
  'hw-go'() { if (paperNow) paperNow.press(); },
  'hw-hint'(b) { if (paperNow) { paperNow.hint(); move(b, [{ transform: 'scale(.86)' }, { transform: 'none' }], { duration: 420, easing: SPRING }); } },
  'hw-back'() { const p = paperNow; if (p && p.at > 0) p.to(p.at - 1); },
  'hw-list'() { if (paperNow && paperNow.tasks.length && !paperNow.over) paperNow.menu(); },
  'hw-x'() { if (paperNow) paperNow.o.close(paperNow); },
  'hw-end'() { if (paperNow && paperNow.o.review) paperNow.o.review(paperNow); },
  'hw-say'(b) { if (paperNow) paperNow.say(b.closest('.hv')); },
  'hw-tr'(b) { const p = paperNow && paperNow.el.contains(b) ? paperNow : null; if (!store.get('rusign', 0)) store.set('rusign', 1); if (ruTurn(b, p ? f => p.flow(f) : undefined) && p) setTimeout(() => { if (b.isConnected) p.see(b); }, 460); },
  'hw-slow'(b) { if (paperNow) paperNow.say(b.closest('.hv'), 0.62); },
  'hw-ask'(b) { const p = paperNow; if (!p) return; const el = b.closest('.hq'), L = p.whole || p.L.find(x => x.el === el); if (L) p.askOne({ el }, L); },
  'hw-mine'(b) { const p = paperNow, el = b.closest('.hq'), L = p && p.L.find(x => x.el === el); if (L && p.o.mine) p.o.mine(p, L); }
});
