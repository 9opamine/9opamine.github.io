'use strict';
// The results of a lesson: one page in the frame of the student's pages (cab.js). The light says how it went and leads to the
// homework; beside it, or under it on a phone, stands one plain list: what the teacher says, the mistakes, the new words. A mistake
// is put right with one press: its letters fall off the line ("Letter Silt") and the right word takes their place. The question at
// the end is "Helpful Pulse", both of SmoothUI; the felt pen goes over the main words (pen.js). All MIT, see LICENSES.md.

// what the pen goes over: words the teacher put between two == signs, or else the English words of a Russian text
function penned(x) {
  const s = String(x || ''), mark = y => `<span class="mrk" data-m="hl">${esc(y)}</span>`;
  if (/==[^=]+==/.test(s)) return s.split(/==([^=]+)==/).map((y, i) => i % 2 ? mark(y) : txt(y)).join('');
  if (!/[а-яё]/i.test(s)) return esc(s);
  let n = 0;
  return s.split(/([A-Za-z][A-Za-z'’-]*(?:\s+[A-Za-z][A-Za-z'’-]*)*)/).map((y, i) => i % 2 && y.length > 1 && y.length < 40 && n++ < 6 ? mark(y) : txt(y)).join('');
}
const lessonFull = rep => rep.how === 'time' || rep.min >= (rep.len || LESSON) * 0.6;
const lessonWork = rep => !rep.trial && !!(rep.homework || rep.hwk || rep.min >= 5);

const Recap = {
  name: 'Итоги урока', rep: null, fresh: false, tab: 'sum',
  show(rep, fresh) {
    Object.assign(this, { rep, fresh, play: fresh, tab: 'sum', done: new Set() });
    this.bad = fixable(rep);
    this.words = rep.words.filter(w => w.en && w.ru).slice(0, 24);
    // the words of the lesson are in the dictionary at once: here one can only take them out again
    if (fresh) { for (const w of this.words) { const h = heardIn(rep, w.en); addWord(w.en, w.ru, h ? h.a + h.w + h.b : '', rep); } makeWork(rep); prepPack(nextLesson()); }
    if (Cab.s === 'rep') { Cab.close(); app.replaceChildren(); }
    // the first lesson is over before there is an account: the same page, without the menu
    Cab.open('rep', '', fresh, rep.trial);
    if (fresh && (rep.level && rep.trial || lessonFull(rep))) setTimeout(() => { if (this.rep === rep && Cab.s === 'rep') cheers(this.t); }, 620);
  },
  get t() { return TEACHERS.find(x => x.id === this.rep.teacher) || teacher(); },
  // the place in the menu the page belongs to
  get of() { return this.fresh ? 'today' : 'plan'; },
  get at() { return this.tab; },
  get left() { return this.bad.length - this.done.size; },
  subs() { return [['sum', 'Итог'], ...(this.bad.length ? [['bad', `Ошибки<small>${this.left || ''}</small>`]] : []), ...(this.words.length ? [['new', `Слова<small>${this.words.length}</small>`]] : [])]; },
  start(sub) { this.tab = this.subs().some(x => x[0] === sub) ? sub : 'sum'; },
  light() {
    const { rep, fresh } = this, n = rep.total || 0, k = Math.min(n, rep.right || 0), full = lessonFull(rep), by = minOf(rep.min), s = rep.hwk && rep.hwk.sum, num = (x, h, a, b) => ({ ...WordsPage.num(x, h, a), b, mood: 'done' });
    if (rep.trial) return rep.level ? num(rep.level, 'Твой|уровень', LV_NAME[rep.level], [{ x: 'Продолжить', act: 'rc-in' }])
      : { h: 'Уровень|не\u00a0определён', a: 'Урок закончился раньше проверки', show: 'ball', b: [{ x: 'Начать заново', act: 'rc-again' }] };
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
  html() { return `<ol class="ro ro-p rc" id="ro">${mouse() ? '<i class="ro-h" aria-hidden="true"></i>' : ''}${this.tab === 'bad' ? this.wrong() : this.tab === 'new' ? this.list() : this.sum()}</ol>`; },
  // what the teacher says: the first sentence is large
  sum() {
    const { rep, fresh } = this, all = String((rep.trial ? rep.strengths : rep.summary) || '').trim(), m = /^(.{12,150}?[.!?…])\s+(\S.*)$/s.exec(all), cut = m && (m[1].split('==').length % 2) ? [m[1], m[2]] : [all], n = rep.log.length, name = this.t.ru, pics = rep.pics || [];
    let who = '';
    const said = n ? rep.log.map(x => { const w = x.r === who ? '' : x.r === 't' ? name : 'Ты'; who = x.r; return `<p class="${x.r === 't' ? 'rc-a' : 'rc-b'}"><i>${w}</i><span>${esc(x.x)}${x.tr ? `<small>${esc(x.tr)}</small>` : ''}</span></p>`; }).join('') : '';
    return (all ? `<li class="rc-t">${cut.map((x, i) => `<p${i || all.length > 260 && cut.length < 2 ? '' : ' class="rc-l"'}>${penned(x)}</p>`).join('')}${rep.trial && (rep.focus || []).length ? '<p>На уроках разберём:</p>' : ''}</li>` : '')
      + (rep.trial ? (rep.focus || []).map((x, i) => `<li class="ro-r rc-h"><div class="ro-b"><i>${i + 1}</i><b>${esc(capital(x))}</b></div></li>`).join('') : '')
      + (rep.up && rep.total ? `<li class="ro-r"><div class="ro-b"><b>Верных ответов</b><span>${rep.right} из ${rep.total}</span></div></li>` : '')
      + (rep.base && fresh ? leadHTML('base', 'Открылись темы', `Модуль «${esc(rep.base)}»`, 'cab', 'plan') : '')
      + (fresh && !rep.trial ? leadHTML('next', 'Дальше', esc(stepName(upNext())), 'cab', 'plan') : '')
      + (pics.length ? rowHTML('pics', 'Рисунки', pics.length, `<div class="rc-p">${pics.map(p => `<figure><img src="${p.img}" alt="${esc(p.q || 'Мой рисунок')}">${p.q ? `<figcaption>${esc(p.q)}</figcaption>` : ''}</figure>`).join('')}</div>`) : '')
      + (n ? rowHTML('talk', 'Разговор', `${n} ${nWord(n, 'реплика', 'реплики', 'реплик')}`, `<div class="rc-s" tabindex="0" data-tr>${said}</div>`) : '')
      + (rep.trial || !n ? '' : this.use());
  },
  // ---------- mistakes ----------
  wrong() { return this.bad.map((m, i) => `<li class="ro-r rc-e" data-k="e${i}">${this.done.has(i) ? this.right(m, i) : `<button class="ro-b" type="button" data-act="rc-fix" data-v="${i}" aria-expanded="false" aria-label="${esc(m.said)}. Исправить"><i>${i + 1}</i><b lang="en">${m.parts.map((p, k) => p.bad ? `<span class="rc-x">${esc(p.bad.join(' '))}</span>` : `<span data-k="${k}">${esc(p.a)}</span>`).join(' ')}</b><u>${IC.rub}</u></button>`}<div class="pr-o" data-shut="1" inert><div><div class="ro-o">${m.note ? `<p>${txt(m.note)}</p>` : ''}</div></div></div></li>`).join(''); },
  right: (m, i) => `<button class="ro-b" type="button" data-act="rc-fix" data-v="${i}" aria-expanded="false"><i>${IC.check}</i><b lang="en">${m.parts.map((p, k) => p.bad ? p.good.map(g => `<span class="${g.n ? 'rc-g' : ''}">${esc(g.t)}</span>`).join(' ') : `<span data-k="${k}">${esc(p.b)}</span>`).filter(Boolean).join(' ')}</b></button>`,
  // the wrong letters fall down on the line under the row, the right words take their place and the others move over
  fix(b, i) {
    const li = b.closest('li'), m = this.bad[i], more = $('.ro-o', li), calm = calmMotion();
    if (this.done.has(i)) return void (m.note && openRow(li));
    const o = li.getBoundingClientRect(), was = {}, fall = [], x = $('b', b), f = getComputedStyle(x);
    for (const s of x.querySelectorAll('.rc-x')) for (let k = 0, r = document.createRange(), t = s.firstChild; k < t.length; k++) { r.setStart(t, k); r.setEnd(t, k + 1); const z = r.getBoundingClientRect(); if (z.width && t.data[k] !== ' ') fall.push([t.data[k], z.left - o.left, z.top - o.top, z.width, z.height]); }
    for (const s of x.querySelectorAll('[data-k]')) was[s.dataset.k] = s.getBoundingClientRect();
    this.done.add(i);
    b.insertAdjacentHTML('afterend', this.right(m, i));
    const n = b.nextElementSibling;
    b.remove();
    n.focus({ preventScroll: true });
    if (m.note) openRow(li);
    const c = $('#cb-w [data-sub=bad] small');
    if (c) c.textContent = this.left || '';
    if (Cab.glow) Cab.glow.hit(0.6);
    if (calm) return;
    for (const s of n.querySelectorAll('[data-k]')) { const a = was[s.dataset.k], z = s.getBoundingClientRect(); if (a && Math.abs(a.left - z.left) + Math.abs(a.top - z.top) > 0.5) { s.style.display = 'inline-block'; const w = move(s, [{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px)` }, { transform: 'none' }], { duration: 560, delay: 120, fill: 'backwards' }); if (w) w.onfinish = () => { s.style.display = ''; }; } }
    n.querySelectorAll('.rc-g').forEach((s, k) => { s.style.display = 'inline-block'; const w = move(s, [{ opacity: 0, transform: 'translate3d(0,-.5em,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 200 + k * 70, fill: 'backwards' }); if (w) w.onfinish = () => { s.style.display = ''; }; });
    move(n.firstElementChild, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 160, easing: SPRING, fill: 'backwards' });
    // they fall as far as the line will be when the row is open
    const box = document.createElement('div'), low = n.offsetHeight + (m.note ? more.offsetHeight : 0) - 5;
    box.className = 'rc-f';
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = `font:${f.font};letter-spacing:${f.letterSpacing}`;
    li.append(box);
    fall.forEach(([ch, l, t, w, h], k) => {
      const e = document.createElement('i'), r = Math.sin((k + 3) * 19.17 + i * 5) , d = low - t - h * 0.79, dx = r * 9, a = r * 70, up = Math.min(12, d * 0.12), at = (x, y, z, q = 1) => ({ transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${z.toFixed(0)}deg) scale(${q})` });
      e.textContent = ch;
      e.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px;line-height:${h}px`;
      box.append(e);
      const T = 300 + Math.sqrt(Math.max(1, d)) * 24;
      e.animate([{ ...at(0, 0, 0), opacity: 1, easing: 'cubic-bezier(.5,0,.9,.6)' }, { ...at(dx * 0.6, d, a * 0.7, 0.72), offset: 0.3, easing: 'cubic-bezier(.1,.5,.4,1)' }, { ...at(dx * 0.85, d - up, a * 0.9, 0.7), offset: 0.38, easing: 'cubic-bezier(.6,0,.9,.6)' }, { ...at(dx, d, a, 0.7), offset: 0.46, opacity: 1 }, { ...at(dx, d, a, 0.7), offset: 0.8, opacity: 1 }, { ...at(dx, d, a, 0.7), opacity: 0 }], { duration: T * 2.9, delay: k * 26, fill: 'both' });
    });
    setTimeout(() => box.remove(), 2900);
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
  laid(now) {
    const t = $('.rc-t');
    if (!t || !t.querySelector('.mrk')) return;
    setTimeout(() => { if (!t.isConnected) return; Pen.draw(t, !now); new ResizeObserver((_, o) => { if (t.isConnected) Pen.draw(t); else o.disconnect(); }).observe(t); }, now || calmMotion() ? 0 : 760 + (parseFloat($('#cb-main').style.getPropertyValue('--in')) || 0));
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
  'rc-fix'(b, v) { Recap.fix(b, +v); },
  'rc-word'(b, v) { const w = Recap.words[v], on = !inDict(w.en); if (on) { const h = heardIn(Recap.rep, w.en); addWord(w.en, w.ru, h ? h.a + h.w + h.b : '', Recap.rep); } else dropWord(w.en); b.setAttribute('aria-pressed', String(on)); if (Cab.glow) Cab.glow.hit(0.5); },
  'rc-use'(b, v) { Recap.useful(b, v); },
  'rc-hw'() { openHomework(Recap.rep); },
  'rc-again'() { Gate.open(); },
  // the light goes on into the registration
  'rc-in'() { Cab.on(); }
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
