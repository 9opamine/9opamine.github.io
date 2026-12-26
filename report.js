'use strict';
// The results of a lesson: one page in the frame of the student's pages (cab.js). The light says how it went and leads to the
// homework; beside it, or under it on a phone, stands one plain list in four parts: what the teacher says, the synopsis, the mistakes, the
// new words. The mistakes are put right already, as on paper: the wrong word is crossed out, the right one stands behind it, and under
// the line it says why. The question at the end is "Helpful Pulse" of SmoothUI; the felt pen goes over the main words (pen.js). Both
// MIT, see LICENSES.md.

// what the pen goes over: words the teacher put between two == signs, or else the English words of a Russian text
// the model sometimes sticks a marked word to its neighbour («в==речи==») and shouts at the end of a Russian sentence: a space is put in, a point ends it
const spacedOut = s => s.split(/==([^=]+)==/).map((y, i, A) => i % 2
  ? (/[\p{L}\d,.;:!?]$/u.test(A[i - 1]) ? ' ' : '') + `==${y.trim()}==` + (/^[\p{L}\d]/u.test(A[i + 1]) ? ' ' : '')
  : y.replace(/([а-яё»)\d])!+(?=\s|$)/gi, '$1.').replace(/^!+(?=\s|$)/, m => i ? '.' : m)).join('');
function penned(x) {
  const s = spacedOut(String(x || '')), mark = y => `<span class="mrk" data-m="hl">${esc(y)}</span>`;
  if (/==[^=]+==/.test(s)) return s.split(/==([^=]+)==/).map((y, i) => i % 2 ? mark(y) : txt(y)).join('');
  if (!/[а-яё]/i.test(s)) return esc(s);
  let n = 0;
  return s.split(/([A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)*)/).map((y, i) => i % 2 && y.length > 1 && y.length < 40 && n++ < 6 ? mark(y) : txt(y)).join('');
}
// a line of the synopsis: what is English in it stands out
const enOut = x => { const s = hang(unstar(x)); return /[а-яё]/i.test(s) ? s.split(/(-?[A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)*)/).map((y, i) => i % 2 ? `<b lang="en">${esc(y)}</b>` : esc(y)).join('') : `<b lang="en">${esc(s)}</b>`; };
const lessonFull = rep => rep.how === 'time' || rep.min >= (rep.len || LESSON) * 0.6;
// the pages of the synopsis: the rules, tables and scenes of the board. The mistakes and the words have parts of their own
const notesOf = rep => { const ids = arrOf(rep.notes); return S.notes.filter(n => (ids.length ? ids.includes(n.id) : n.lesson === rep.key) && /^(?:rule|table|scene)$/.test(n.k)); };
const lessonWork = rep => !rep.trial && !!(rep.homework || rep.hwk || rep.min >= 5);

const Recap = {
  name: 'Итоги урока', rep: null, fresh: false, tab: 'sum',
  show(rep, fresh, sub = '') {
    Object.assign(this, { rep, fresh, play: fresh, tab: 'sum', seen: false });
    this.bad = fixable(rep);
    this.notes = notesOf(rep);
    this.words = rep.words.filter(w => w.en && w.ru).slice(0, 24);
    // the words of the lesson are in the dictionary at once: here one can only take them out again
    if (fresh) { for (const w of this.words) { const h = heardIn(rep, w.en); addWord(w.en, w.ru, h ? h.a + h.w + h.b : '', rep); } makeWork(rep); prepPack(nextLesson()); }
    if (Cab.s === 'rep') { Cab.close(); app.replaceChildren(); }
    Cab.open('rep', sub, fresh);
    if (fresh && (rep.level && rep.trial || lessonFull(rep))) setTimeout(() => { if (this.rep === rep && Cab.s === 'rep') cheers(this.t); }, 620);
  },
  get t() { return teacher(); },
  // the place in the menu the page belongs to
  get of() { return this.fresh ? 'today' : 'plan'; },
  get at() { return this.tab; },
  // the theory of the lesson, where it has been written
  get theory() { const x = topicOf(this.rep.key); return !!x && hasTheory(x); },
  subs() { return [['sum', 'Итог'], ...(this.notes.length || this.theory ? [['note', 'Конспект']] : []), ...(this.bad.length ? [['bad', `Ошибки<small>${this.bad.length}</small>`]] : []), ...(this.words.length ? [['new', `Слова<small>${this.words.length}</small>`]] : [])]; },
  start(sub) { this.tab = this.subs().some(x => x[0] === sub) ? sub : 'sum'; },
  light() {
    const { rep, fresh } = this, n = rep.total || 0, k = Math.min(n, rep.right || 0), full = lessonFull(rep), by = minOf(rep.min), s = rep.hwk && rep.hwk.sum, num = (x, h, a, b) => ({ ...WordsPage.num(x, h, a), b, mood: 'done' });
    // nobody's level is found in the first lesson: the test of the level is a thing of its own
    if (rep.trial) return { h: rep.level ? 'Первый урок|пройден' : 'Первый урок|прерван', a: `${by} с\u00a0${this.t.ins}`, mood: rep.level ? 'done' : '', show: 'ball', b: [rep.level ? { x: 'К\u00a0плану', act: 'cab', v: 'plan' } : { x: 'Начать заново', act: 'rc-again' }, ...(S.gauge ? [] : [{ x: 'Тест уровня', act: 'gauge', soft: true }])] };
    const go = lessonWork(rep) ? [{ x: s && s.done === s.parts ? 'Разбор задания' : s && s.begun ? 'Продолжить задание' : 'Домашнее задание', act: 'rc-hw' }] : fresh ? [{ x: 'Начать заново', act: 'start' }] : [];
    if (rep.up) return num(rep.up, `Уровень ${LV[LV.indexOf(rep.up) - 1] || 'A0'}|пройден`, `Дальше темы ${rep.up}`, go);
    const score = n ? `${k} из ${n} верно` : '';
    return { h: `|${rep.trial ? rep.title : nameOf(rep)}`, a: !full && fresh ? `Урок прерван на\u00a0${rep.min}-й минуте` : fresh ? score ? `${score}, ${by}` : `${by} с\u00a0${this.t.ins}` : `${whenOf(rep.at)}, ${score || by}`, mood: full ? 'done' : '', b: go, ...(n ? { show: 'none', hero: 'score', html: `<div class="rc-o" style="--g:${Math.round(Math.min(90, 1100 / n))}ms">${partsHTML(n, 0)}<b class="rc-n"></b></div>`, set: el => this.score(el.firstElementChild, k) } : { show: 'ball' }) };
  },
  // the right answers go round the ring one after another, the number goes with them
  score(o, k) {
    if (o._k === k) return;
    const now = !this.play;
    o._k = k;
    this.play = false;
    const b = o.lastElementChild, P = o.querySelectorAll('path'), g = parseFloat(o.style.getPropertyValue('--g')), on = () => P.forEach((p, i) => p.classList.toggle('on', i < k));
    if (now || calmMotion()) { b.textContent = k; return on(); }
    b.textContent = 0;
    let i = 0;
    setTimeout(() => { if (!o.isConnected) return; on(); const t = setInterval(() => { if (i >= k || !o.isConnected) return clearInterval(t); b.textContent = ++i; }, g); }, 520);
  },
  html() { return `<ol class="ro ro-p rc" id="ro">${mouse() ? '<i class="ro-h" aria-hidden="true"></i>' : ''}${({ bad: this.wrong, new: this.list, note: this.pages }[this.tab] || this.sum).call(this)}</ol>`; },
  // what the teacher says: the first sentence is large
  sum() {
    const { rep, fresh } = this, all = String(rep.trial && rep.strengths || rep.summary || '').trim(), m = /^(.{12,150}?[.!?…])\s+(\S.*)$/s.exec(all), cut = m && (m[1].split('==').length % 2) ? [m[1], m[2]] : [all], n = rep.log.length, name = this.t.ru, pics = rep.pics || [];
    let who = '';
    const said = n ? rep.log.map(x => { const w = x.r === who ? '' : x.r === 't' ? name : 'Ты'; who = x.r; return `<p class="${x.r === 't' ? 'rc-a' : 'rc-b'}"><i>${w}</i><span>${esc(x.x)}${x.tr ? `<small>${esc(x.tr)}</small>` : ''}</span></p>`; }).join('') : '';
    return (all ? `<li class="rc-t">${cut.map((x, i) => `<p${i || all.length > 260 && cut.length < 2 ? '' : ' class="rc-l"'}>${penned(x)}</p>`).join('')}${rep.trial && (rep.focus || []).length ? '<p>На уроках разберём:</p>' : ''}</li>` : '')
      + (rep.trial ? (rep.focus || []).map((x, i) => `<li class="ro-r rc-h"><div class="ro-b"><i>${i + 1}</i><b>${esc(capital(x))}</b></div></li>`).join('') : '')
      + (rep.up && rep.total ? `<li class="ro-r"><div class="ro-b"><b>Верных ответов</b><span>${rep.right} из ${rep.total}</span></div></li>` : '')
      + (rep.base && fresh ? leadHTML('base', 'Открылись темы', `Модуль «${esc(rep.base)}»`, 'cab', 'plan') : '')
      + (fresh && (rep.level || !rep.trial) ? this.next() : '')
      + (pics.length ? rowHTML('pics', 'Рисунки', pics.length, `<div class="rc-p">${pics.map(p => `<figure><img src="${p.img}" alt="${esc(p.q || 'Мой рисунок')}">${p.q ? `<figcaption>${esc(p.q)}</figcaption>` : ''}</figure>`).join('')}</div>`) : '')
      + (n ? rowHTML('talk', 'Разговор', `${n} ${nWord(n, 'реплика', 'реплики', 'реплик')}`, `<div class="rc-s" tabindex="0" data-tr>${said}</div>`) : '')
      + (rep.trial || !n ? '' : this.use());
  },
  // What comes next opens here: the student looks at it and stays with the results
  next() {
    const n = upNext(), x = n.lesson, k = n.check ? n.check.key : n.exam ? n.exam + '!' : '', num = k ? testLen(k) : 0;
    return rowHTML('next', 'Дальше', esc(stepName(n)), (k ? `<p>${num}\u00a0${nWord(num, 'задание', 'задания', 'заданий')}, ${testTime(k)}</p>` : x.say ? `<p class="rc-m" lang="en">${esc(x.say[0])}</p><p>${txt(x.say[1])}</p>` : `<p>${txt(x.why || 'Правило, слова и задания подберём под эту тему')}</p>`) + '<button class="en-v" type="button" data-act="rc-plan">Открыть в\u00a0плане</button>');
  },
  // ---------- the synopsis ----------
  // what stood on the board, one page under another; nothing has to be opened
  pages() {
    return this.notes.map(n => `<li class="ro-r rc-k" data-k="n${n.id}" data-tr><h2>${titleHTML(miniName(noteItem(n)))}</h2>${this.page(noteItem(n))}</li>`).join('')
      + (this.theory ? leadHTML('th', 'Теория', 'с\u00a0примерами и\u00a0вопросами', 'theory', this.rep.key) : '');
  },
  page(it) {
    const list = l => `<ul>${l.map(x => `<li>${enOut(x)}</li>`).join('')}</ul>`, say = x => x ? `<p class="rc-m" lang="en">${esc(unstar(x))}</p>` : '', why = x => x ? `<p>${enOut(x)}</p>` : '';
    if (it.k === 'table') return `<div class="rc-kt"><table><thead><tr>${it.cols.map(x => `<th>${txt(x)}</th>`).join('')}</tr></thead><tbody>${it.rows.map(r => `<tr>${r.map(x => `<td>${enOut(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (it.k === 'scene') return `<dl>${arrOf(it.lines).map(x => { const [who, y] = sceneRow(x); return `<dt>${who}</dt><dd>${y}</dd>`; }).join('')}</dl>${why(it.hook)}`;
    return list(arrOf(it.lines)) + say(it.example) + why(it.hook);
  },
  // ---------- mistakes ----------
  wrong() {
    const mend = D => diffHTML(D, 'del').replace(/<del>/g, '<del class="mrk" data-m="cut">');
    return this.bad.map((m, i) => `<li class="ro-r rc-e" data-k="e${i}" style="--g:${i}"><div class="ro-b"><i>${i + 1}</i><div data-tr><p class="rc-m" lang="en">${mend(m.parts)}</p>${m.note ? `<p>${txt(m.note)}</p>` : ''}</div><button class="en-b" type="button" data-act="wsay" data-v="${esc(m.correct)}" aria-label="Послушать: ${esc(m.correct)}">${IC.vol}</button></div></li>`).join('');
  },
  // ---------- words ----------
  list() { return this.words.map((w, i) => `<li class="ro-r rc-w"><button class="ro-b" type="button" data-act="rc-word" data-v="${i}" aria-pressed="${inDict(w.en)}"><b lang="en">${esc(w.en)}</b><span>${esc(w.ru)}</span><u>${IC.check}${IC.plus}</u></button></li>`).join(''); },
  // ---------- was the lesson useful ----------
  // two answers, then one question; the teacher gets it before the next lesson
  use() {
    const p = this.rep.pulse;
    return `<li class="ro-r rc-u" data-k="use"><div class="ro-b"><b>Урок был полезен?</b><span role="group" aria-label="Урок был полезен?">${[['up', 'Да'], ['dn', 'Нет']].map(([k, x]) => `<button class="k-s" type="button" data-act="rc-use" data-v="${k}" aria-pressed="${!!p && p.v === k}" aria-label="${x}">${IC[k]}</button>`).join('')}</span></div><div class="pr-o" data-shut="1" inert><div><div class="ro-o"><label class="en-i"><i>${IC.pen}</i><input id="rc-x" type="text" maxlength="300" autocomplete="off" enterkeyhint="done" value="${esc(p && p.x || '')}"></label></div></div></div></li>`;
  },
  useful(b, v) {
    const { rep } = this, li = b.closest('li'), x = $('#rc-x'), ask = v === 'up' ? 'Что понравилось?' : 'Что изменить?';
    rep.pulse = { v, x: (rep.pulse || {}).x || '', at: Date.now() };
    save();
    for (const y of b.parentElement.children) y.setAttribute('aria-pressed', String(y === b));
    move($('svg', b), [{ transform: `rotate(${v === 'up' ? -22 : 22}deg) scale(.7)` }, { transform: 'none' }], { duration: 640, easing: SPRING });
    if (Cab.glow) { Cab.glow.hit(); if (v === 'up') Cab.glow.flash(); }
    x.placeholder = ask;
    x.setAttribute('aria-label', ask);
    if (!li.classList.contains('open')) openRow(li);
    if (mouse()) x.focus({ preventScroll: true });
  },
  // ---------- the page ----------
  // the pen comes when the lines have come: it goes over the main words, or it crosses out what was wrong, one line after another
  laid(now) {
    const t = [...document.querySelectorAll(this.tab === 'bad' ? '#ro .rc-e' : '#ro .rc-t')].filter(x => x.querySelector('.mrk')), play = now !== true && !calmMotion() && !(this.tab === 'bad' && this.seen), ol = $('#ro');
    if (!t.length) return;
    const draw = first => t.forEach((x, i) => Pen.draw(x, !!first && play, i * 170));
    if (this.tab === 'bad') { ol.classList.toggle('mend', play); this.seen = true; }
    setTimeout(() => { if (!ol.isConnected) return; draw(true); new ResizeObserver((_, o) => { if (ol.isConnected) draw(); else o.disconnect(); }).observe(ol); }, play ? now ? 420 : 760 + (parseFloat($('#cb-main').style.getPropertyValue('--in')) || 0) : 0);
  },
  open() {
    const x = $('#rc-x'), put = () => { const { rep } = this; if (rep.pulse && rep.pulse.x !== x.value.trim()) { rep.pulse.x = x.value.trim().slice(0, 300); save(); } };
    if (!x) return;
    x.addEventListener('change', put);
    x.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); put(); x.blur(); openRow(x.closest('li')); });
  }
};

// the homework is made while the results are read
function makeWork(rep) {
  if (!lessonWork(rep) || rep.hwk) return;
  loadStudy().then(() => prepWork(rep)).catch(() => {}).then(() => { if (/^(?:today|rep)$/.test(Cab.s) && $('.cab') && !S.L) Cab.paint(); });
}

Object.assign(ACT, {
  'rc-plan'() { PlanPage.want = ''; Cab.open('plan'); },
  'rc-word'(b, v) { const w = Recap.words[v], on = !inDict(w.en); if (on) { const h = heardIn(Recap.rep, w.en); addWord(w.en, w.ru, h ? h.a + h.w + h.b : '', Recap.rep); } else dropWord(w.en); b.setAttribute('aria-pressed', String(on)); if (Cab.glow) Cab.glow.hit(0.5); },
  'rc-use'(b, v) { Recap.useful(b, v); },
  'rc-hw'() { soon(() => openHomework(Recap.rep)); },
  'rc-again'() { Gate.open(); }
});
// the lesson is over: confetti from both lower corners in the colours of the teacher, with the sign of the school among
// the pieces (canvas-confetti, ISC, as in "Confetti" of Magic UI). The file is loaded only here.
async function cheers(t) {
  if (calmMotion()) return;
  try { await loadScript('confetti.js'); } catch { return; }
  if (!['report', 'score'].includes(S.screen) || !window.confetti) return;
  const c = document.createElement('canvas');
  c.className = 'conf';
  c.setAttribute('aria-hidden', 'true');
  document.body.append(c);
  const fire = window.confetti.create(c, { resize: true, useWorker: false, disableForReducedMotion: true }), wide = window.innerWidth >= 760, dark = Theme.now === 'dark';
  let sign = null;
  try { sign = window.confetti.shapeFromPath({ path: MARK }); } catch {}
  const o = { colors: [...t.o, dark ? '#ffffff' : '#0b0b0d'], ticks: 200, gravity: 1, decay: 0.925, spread: 58, startVelocity: wide ? 78 : 58, scalar: wide ? 1.08 : 0.92 };
  const both = (n, x = {}) => { fire({ ...o, ...x, particleCount: n, angle: 62, origin: { x: -0.02, y: 0.98 } }); return fire({ ...o, ...x, particleCount: n, angle: 118, origin: { x: 1.02, y: 0.98 } }); };
  both(wide ? 44 : 26);
  if (sign) both(wide ? 9 : 6, { shapes: [sign], scalar: wide ? 2.6 : 2.1, ticks: 300 });
  for (let i = 1; i < 6; i++) { await new Promise(r => setTimeout(r, 170)); if (S.screen !== 'report') break; both(wide ? 9 : 5, { startVelocity: o.startVelocity * (1 - i * 0.05) }); }
  await both(4);
  c.remove();
}
