'use strict';
// The test of the level: a scene of its own. A panel of light says which part it is, beside it (on a phone under it) lies one question.
// Between the parts the light takes the whole window for a moment, then it draws back to its place. What is right is not shown on the way:
// the level is counted at the end, by the same file on the page and on the server (gauge/bank.js). A test that is left goes on where it was.
const Gauge = {
  d: null, glow: null, stop0: null, part: '', q: null, sized: false, wide: false, fin: false,
  NAME: { use: 'Грамматика и\u00a0слова', read: 'Чтение', hear: 'Слух', write: 'Письмо', talk: 'Речь' },
  // what stands before a part: its title, what will be asked, the way past it
  SAY: {
    use: ['Грамматика|и\u00a0слова', 'До\u00a016 коротких вопросов. Не\u00a0знаешь ответа\u00a0– так и\u00a0скажи, угадывать не\u00a0нужно'],
    read: ['Чтение|', 'Два текста и\u00a0вопросы к\u00a0ним. К\u00a0тексту можно вернуться в\u00a0любой момент', 'Пропустить'],
    hear: ['Слух|', 'Две или три записи. Каждую можно послушать два раза', 'Сейчас без звука'],
    write: ['Письмо|', 'Один небольшой текст своими словами. По\u00a0ошибкам видно, что подтянуть, поэтому не\u00a0бойся их', 'Пропустить'],
    talk: ['Речь|', 'Три вопроса. На\u00a0каждый отвечай вслух, сколько получится, до\u00a045 секунд', 'Сейчас без микрофона']
  },
  // the signs of the parts, of glass (glow.js); 24 wide, their middle in the middle
  GLASS: Object.fromEntries(Object.entries({
    use: c => { c.lineWidth = 2.7; c.beginPath(); c.moveTo(2.6, 18.4); c.lineTo(7.7, 5.4); c.lineTo(12.8, 18.4); c.moveTo(4.6, 14); c.lineTo(10.8, 14); c.stroke(); c.beginPath(); c.arc(17.6, 14.9, 3.4, 0, 7); c.moveTo(21.1, 11.2); c.lineTo(21.1, 18.4); c.stroke(); },
    read: c => { for (const s of [1, -1]) { c.save(); c.translate(12, 0); c.scale(s, 1); c.beginPath(); c.moveTo(0.95, 7.1); c.quadraticCurveTo(4.6, 4.1, 9.6, 4.9); c.lineTo(9.6, 17.6); c.quadraticCurveTo(4.6, 16.8, 0.95, 19.7); c.closePath(); c.fill(); c.lineWidth = 1; c.stroke(); c.restore(); } },
    hear: c => { c.lineWidth = 2.6; c.beginPath(); c.arc(12, 12.6, 8.1, Math.PI, 0); c.lineTo(20.1, 15); c.moveTo(3.9, 12.6); c.lineTo(3.9, 15); c.stroke(); for (const x of [2.7, 16.5]) { c.beginPath(); c.roundRect(x, 12.6, 4.8, 7.6, 2.3); c.fill(); } },
    write: c => { c.translate(12, 12); c.rotate(Math.PI / 4); c.beginPath(); c.roundRect(-2.9, -10.4, 5.8, 3.6, [1.8, 1.8, 0, 0]); c.fill(); c.beginPath(); c.moveTo(-2.9, -5.4); c.lineTo(2.9, -5.4); c.lineTo(2.9, 5.2); c.lineTo(0, 10.8); c.lineTo(-2.9, 5.2); c.closePath(); c.fill(); },
    talk: c => { c.beginPath(); c.roundRect(8.4, 2.4, 7.2, 12.4, 3.6); c.fill(); c.lineWidth = 2.4; c.beginPath(); c.arc(12, 11.2, 7, 0.05, Math.PI - 0.05); c.moveTo(12, 18.4); c.lineTo(12, 21.4); c.stroke(); }
  }).map(([k, f]) => [k, c => { c.scale(4.7, 4.7); c.translate(-12, -12); c.lineCap = c.lineJoin = 'round'; f(c); }])),
  WAIT: 45, FRESH: 40 * 3600000,

  // ---------- the scene ----------
  open(end) {
    landStop();
    screenIn('gauge');
    document.title = `Тест уровня · ${BRAND}`;
    const parts = Rate.parts.map(k => `<li data-k="${k}"><i>${IC.check}</i><span>${this.NAME[k]}</span></li>`).join('');
    app.innerHTML = `<div class="gz" data-full="1">
      <canvas class="en-l" id="gz-l" aria-hidden="true"></canvas>
      <div class="gz-p en-p" id="gz-p" aria-hidden="true"></div>
      <header class="gz-t" id="gz-t"><button class="en-b gz-no1" id="gz-no" type="button" data-act="gz-parts" aria-label="Разделы теста">${sv('<path d="M9.5 6.5h10.5M9.5 12h10.5M9.5 17.5h10.5M4.6 6.5h.01M4.6 12h.01M4.6 17.5h.01"/>')}</button><div class="gz-n"><b id="gz-n">Тест уровня</b><span id="gz-of"></span></div><button class="en-b" type="button" data-act="gz-x" aria-label="Выйти из теста">${IC.x}</button>${progHTML('gz-g', 'Тест')}</header>
      <div class="gz-w" id="gz-w" aria-hidden="true"><b id="gz-wn"></b><span id="gz-wo"></span></div>
      <div class="gz-bl" id="gz-b" aria-hidden="true"></div>
      <ol class="gz-s" id="gz-s">${parts}</ol>
      <section class="gz-i" id="gz-i"></section>
      <main class="gz-c" id="gz-c" tabindex="-1"></main>
      <div class="veil fix" id="veil" hidden></div></div>`;
    toTop();
    this.stop0 = new AbortController();
    this.sized = this.fin = false;
    this.glow = window.Glow ? new Glow($('#gz-l')) : null;
    if (!this.glow) $('.gz').classList.add('nogl');
    const s = { signal: this.stop0.signal };
    this.ro = new ResizeObserver(() => this.size());
    for (const x of ['.gz', '#gz-p']) this.ro.observe($(x));
    document.addEventListener('keydown', e => this.key(e), s);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.halt(); }, s);
    Theme.tone = ['#e6e7ec', '#000000'];
    Theme.put();
    const d = store.get('gz', null);
    this.d = d && !d.zero && Date.now() - d.at < this.FRESH ? d : null;
    if (end && S.gauge) return this.result(S.gauge, true);
    this.cover();
  },
  stop() {
    this.halt();
    this.quiet();
    if (this.stop0) this.stop0.abort();
    if (this.ro) this.ro.disconnect();
    if (this.glow) this.glow.end();
    Theme.tone = null;
    this.stop0 = this.ro = this.glow = this.q = null;
    for (const u of Object.values(this.made)) URL.revokeObjectURL(u);
    this.made = {};
  },
  get on() { return !!this.stop0 && S.screen === 'gauge'; },
  keep() { store.set('gz', this.d); },
  // the light takes the place of the panel, in one spring; the glass stands in the free middle of it
  size() {
    const box = $('.gz'), g = this.glow;
    if (!box) return;
    this.wide = window.matchMedia('(min-width:900px) and (min-height:520px)').matches;
    const full = !!box.dataset.full;
    Lit.over($('#gz-i'), full); for (const x of ['#gz-t', '#gz-w', '#gz-s']) Lit.over($(x), true);
    if (!g || !g.ok) return;
    const a = box.getBoundingClientRect(), p = $('#gz-p').getBoundingClientRect(), o = $(full ? '#gz-o' : '#gz-w');
    if (!p.width) return;
    const r = parseFloat(getComputedStyle($('#gz-p')).borderTopLeftRadius) || 40, at = { x: p.left - a.left + p.width / 2, y: p.top - a.top + p.height / 2, w: p.width, h: p.height, r, lx: 0, ly: 0, k: 0, mo: 0 };
    if (o && full) { const b = o.getBoundingClientRect(); at.ly = p.top + p.height / 2 - b.top - b.height / 2; at.k = this.show === 'none' ? 0 : Math.min(b.height / 150, p.width * 0.44 / 126, 3.2); if (at.k < 0.4) at.k = 0; }
    // while the student speaks, the ball listens
    else if (box.dataset.p === 'talk') { const b = $('#gz-b').getBoundingClientRect(); at.ly = p.top + p.height / 2 - b.top - b.height / 2; at.lx = b.left + b.width / 2 - p.left - p.width / 2; at.k = Math.min(b.height / 126, b.width / 126, 2.4); at.mo = 1; }
    g.place(at, !this.sized);
    this.sized = true;
  },
  // done: which part is open, and how far the whole test has come
  steps() {
    const d = this.d || { over: {} }, L = Rate.parts;
    for (const li of $('#gz-s').children) { const k = li.dataset.k; li.className = d.over[k] ? d.over[k] === 'skip' ? 'off' : 'ok' : k === this.part ? 'on' : ''; if (k === this.part && !d.over[k]) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }
    const at = k => d.over[k] ? 1 : k !== this.part ? 0 : k === 'use' ? d.use.length / 16 : k === 'read' || k === 'hear' ? Math.min(0.95, (d[k].length + (this.q && this.q.a ? this.q.a.length / this.q.x.q.length : 0)) / (k === 'read' ? 2 : 2.5)) : k === 'talk' ? (this.q ? this.q.i / 3 : 0) : 0;
    setProg($('#gz-g'), L.reduce((a, k) => a + at(k), 0) / L.length, 'Тест');
    // there is no way back in this test; on a phone, where the list of the parts is not seen, a button on the left shows it
    $('#gz-no').hidden = !L.includes(this.part);
  },
  head(name, of = '') { for (const [a, b] of [['#gz-n', name], ['#gz-wn', name], ['#gz-of', of], ['#gz-wo', of]]) swapText($(a), b, !this.sized); },

  // ---------- the whole window of light: the beginning, what stands before a part, the wait ----------
  // o: { h, a, b: [[word, action, value]…], show, sign, wait }
  big(o) {
    const box = $('.gz'), i = $('#gz-i'), was = i.firstElementChild, full = !!box.dataset.full;
    this.halt();
    this.show = o.show || '';
    box.dataset.full = '1';
    delete box.dataset.end;
    $('#gz-c').inert = true; i.inert = false;
    const [l, b] = o.h.split('|');
    i.innerHTML = `<div class="gz-1${calmMotion() ? '' : ' in'}"><div class="gz-o" id="gz-o"><svg class="en-m" viewBox="32 28 128.5 114" aria-hidden="true"><path d="${MARK}"/></svg></div><div class="gz-h"><h1 class="en-h">${b ? `<span>${l}</span><br><span class="b">${b}</span>` : `<span class="b">${l}</span>`}</h1><p class="en-a" id="gz-a" aria-live="polite">${o.a || ''}</p></div><div class="gz-f">${(o.b || []).map(([x, act, v], n) => n ? `<button class="en-v" type="button" data-act="${act}" data-v="${v || ''}">${x}</button>` : `<button class="en-go" type="button" data-act="${act}" data-v="${v || ''}"><span>${x}</span><i>${IC.arrow}</i></button>`).join('')}</div></div>`;
    if (this.glow) { this.glow.wait(!!o.wait); this.glow.mood(''); if (o.sign) this.glow.sign('gz-' + o.sign, this.GLASS[o.sign]); else this.glow.sign(); if (!full) this.glow.soft(500); }
    this.size();
    const g = i.querySelector('.en-go');
    if (g && !matchMedia('(pointer:coarse)').matches) g.focus({ preventScroll: true });
  },
  cover() {
    const d = this.d, k = d && Rate.parts.find(x => !d.over[x]);
    this.part = ''; this.fin = false;
    this.head('Тест уровня');
    this.steps();
    if (d && d.use.length) return this.big({ h: 'Продолжим|тест?', a: `Дальше\u00a0– ${this.NAME[k] ? this.NAME[k].toLowerCase() : 'результат'}. Всё, что уже сделано, сохранено`, b: [['Продолжить', 'gz-on'], ['Начать заново', 'gz-new']] });
    if (gaugeRest()) return this.rests({ err: 'rest', at: S.gauge.next });
    this.big({ h: 'Тест|уровня', a: S.gauge && S.gauge.tries ? 'Около\u00a020 минут, вопросы новые. Следующий тест после этого откроется через месяц' : 'Грамматика, чтение, слух, письмо и\u00a0речь. Около\u00a020 минут, можно прерваться и\u00a0продолжить позже', b: [['Начать', 'gz-new'], ...(S.gauge && S.gauge.tries ? [] : [['Я\u00a0начинаю с\u00a0нуля', 'gz-zero']])] });
  },
  // no new test now: too early, or it belongs to the lessons
  rests(r) {
    // no way to go along, so no line
    $('.gz').classList.add('gz-from0');
    const see = S.gauge ? ['К\u00a0результату', 'gz-last'] : ['К\u00a0плану', 'gz-plan'];
    this.big(r.err === 'pay' ? { h: 'Повторный тест|откроется с\u00a0уроками', a: 'Он доступен, пока на\u00a0счету есть уроки или оплачена подписка', show: 'none', b: [see] }
      : { h: `Новый тест|с\u00a0${gaugeRest(r.at)}`, a: 'Уровень меняется не\u00a0за\u00a0неделю, поэтому между тестами проходит месяц', show: 'none', b: [see] });
  },
  async begin(zero) {
    const go = $('#gz-i .en-go');
    if (go) { if (go.disabled) return; go.classList.add('busy'); go.disabled = true; }
    const r = await this.ask('gauge/start');
    if (!this.on) return;
    if (go) { go.classList.remove('busy'); go.disabled = false; }
    if (r.err === 'pay' || r.err === 'rest' && r.at > Date.now()) return this.rests(r);
    if (r.err) return this.trouble(r, '#gz-a');
    this.d = { id: r.id, had: r.had || [], was: r.was || null, at: Date.now(), use: [], read: [], hear: [], write: null, talk: 0, over: {} };
    // who starts from nothing is asked nothing, so there is no line to go along either
    $('.gz').classList.toggle('gz-from0', !!zero);
    if (zero) { this.d.zero = 1; for (const k of Rate.parts) this.d.over[k] = 'skip'; }
    this.keep();
    this.go();
  },
  ask: (name, b) => typeof GAUGE_PV === 'function' ? GAUGE_PV(name, b) : Acc.call(name, b),
  why(r) { return r.err === 'often' ? 'Сегодня тест уже проходили несколько раз. Завтра можно снова' : r.err === 'off' || r.err === 'pen' ? 'Проверка сейчас не\u00a0отвечает. Попробуй ещё раз через минуту' : r.err === 'old' ? 'Этот тест уже закончен. Начни новый' : 'Нет соединения. Проверь интернет и\u00a0попробуй ещё раз'; },
  trouble(r, to) { const el = $(to); if (el) swapText(el, this.why(r)); if (this.glow) this.glow.flash(true); },
  // what comes now: the part that is not over yet, or the end
  go() {
    const d = this.d, k = Rate.parts.find(x => !d.over[x]);
    this.q = null;
    if (!k) return this.finish();
    this.part = k;
    this.steps();
    this.head(this.NAME[k]);
    this.soon(k);
    const [h, a, no] = this.SAY[k];
    if (k === 'talk' && !canTalk()) { d.over.talk = 'skip'; this.keep(); return this.go(); }
    this.big({ h, a, sign: k, b: [['Начать', 'gz-part', k], ...(no ? [[no, 'gz-skip', k]] : [])] });
  },
  over(k, how = 'ok') { this.d.over[k] = how; this.keep(); this.go(); },
  // the light draws back to its panel, the question comes in beside it
  small() {
    const box = $('.gz');
    if (!box.dataset.full && box.dataset.p === this.part) return;
    const calm = calmMotion(), was = $('#gz-i').firstElementChild;
    box.dataset.p = this.part;
    delete box.dataset.full;
    $('#gz-i').inert = true; $('#gz-c').inert = false;
    if (was) { const a = calm ? null : move(was, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' }); if (a) a.onfinish = () => was.remove(); else was.remove(); }
    if (this.glow) this.glow.wait(false);
    this.size();
    if (!calm) for (const x of [$('#gz-c'), ...(this.wide ? [$('#gz-w'), $('#gz-s')] : [])]) move(x, [{ opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 0, transform: 'translate3d(0,18px,0)', offset: 0.35 }, { opacity: 1, transform: 'none' }], { duration: 720 });
  },
  // one question gives its place to the next: the old one leaves to the left, the new one comes from the right
  put(html, back) {
    const c = $('#gz-c'), old = c.firstElementChild, el = document.createElement('div');
    el.className = 'gz-q';
    el.innerHTML = html;
    if (!old || $('.gz').dataset.full || calmMotion()) { c.replaceChildren(el); return el; }
    for (const x of c.querySelectorAll('.go')) x.remove();
    old.classList.add('go');
    old.inert = true;
    c.append(el);
    const d = back ? -28 : 28, a = move(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${-d}px,0,0)` }], { duration: 200, fill: 'forwards' });
    if (a) a.onfinish = () => old.remove(); else old.remove();
    move(el, [{ opacity: 0, transform: `translate3d(${d}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 90, fill: 'backwards' });
    return el;
  },
  // the options in an order of their own; the file has the right one first
  mix: n => { const l = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; },
  opts: (o, order, on, lang = 'en') => `<div class="gz-a" role="group" aria-label="Ответы">${order.map((n, i) => `<button type="button" data-act="gz-pick" data-v="${n}" aria-pressed="${n === on}" lang="${lang}"><i aria-hidden="true">${i + 1}</i><b>${esc(o[n])}</b></button>`).join('')}</div>`,
  dunno: '<button class="en-v gz-no" type="button" data-act="gz-pick" data-v="-1">Не\u00a0знаю</button>',
  pick(v, b) {
    const q = this.q;
    if (!q || q.shut || !q.pick) return;
    q.shut = true;
    if (b) for (const x of $('#gz-c').querySelectorAll('.gz-q:not(.go) .gz-a button')) x.setAttribute('aria-pressed', String(x === b));
    if (this.glow) this.glow.hit(0.5);
    setTimeout(() => { if (this.on && this.q === q) { q.shut = false; q.pick(v); } }, calmMotion() ? 120 : v < 0 ? 60 : 340);
    if (q.show) q.show(v);
  },
  key(e) {
    if (!this.on || !$('#veil').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') return ACT['gz-x']();
    if (/^(?:INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '') || $('.gz').dataset.full) return;
    const b = $('#gz-c').querySelectorAll('.gz-q:not(.go) .gz-a button')[+e.key - 1];
    if (/^[1-4]$/.test(e.key) && b) { e.preventDefault(); b.click(); }
    else if (e.key === '0') { const n = $('#gz-c .gz-q:not(.go) .gz-no'); if (n) n.click(); }
  },

  // ---------- grammar and words ----------
  use() {
    const d = this.d, x = Rate.next(d.use, d.had, d.was);
    if (!x) {
      // who knows hardly a word is not asked to write and to speak
      if (d.use.length < 10 && Rate.mean(Rate.use(d.use, d.had, d.was)) < 0.75) for (const k of ['read', 'hear', 'write', 'talk']) if (!d.over[k]) d.over[k] = 'skip';
      return this.over('use');
    }
    const n = d.use.length + 1, [a, z] = x.p.split('___');
    this.head(this.NAME.use, `Вопрос ${n}`);
    this.put(`<div class="gz-m"><p class="gz-x" lang="en" style="--l:${x.p.length}">${esc(a)}<u id="gz-gap"><i></i></u>${esc(z || '')}</p>${this.opts(x.o, this.mix(4), null)}</div><div class="gz-b">${this.dunno}</div>`);
    this.q = { show: v => { const g = $('#gz-c .gz-q:not(.go) u'); if (!g || v < 0) return; g.innerHTML = `<b>${esc(x.o[v])}</b>`; g.className = 'on'; }, pick: v => { d.use.push([x.id, v]); this.keep(); this.steps(); this.use(); } };
    this.steps();
  },

  // ---------- reading and listening ----------
  from() { return this.d.use.length ? Rate.mean(Rate.use(this.d.use, this.d.had, this.d.was)) : 2.4; },
  had(k) { const c = k === 'read' ? 'r' : 'h'; return this.d.had.filter(x => x[0] === c && x.length === 4).map(x => x.slice(1)); },
  read() { this.sheet('read'); },
  hear() { this.sheet('hear'); },
  sheet(k) {
    const d = this.d, half = d.half && d.half.k === k ? Rate.sheets(k).find(s => s.id === d.half.id) : null, x = half || Rate.sheet(k, d[k], this.from(), this.had(k), d.was);
    if (!x) return this.over(k);
    const q = this.q = { k, x, i: half ? d.half.a.length : 0, a: half ? d.half.a.slice() : [], order: x.q.map(l => this.mix(l.length - 1)), plays: half ? d.half.plays || 0 : 0 };
    this.head(this.NAME[k], k === 'read' ? `Текст ${d.read.length + 1} из\u00a02` : `Запись ${d.hear.length + 1}`);
    const left = k === 'read' ? `<article class="gz-r" lang="en" tabindex="0" aria-label="Текст"><h2>${esc(x.h)}</h2>${x.x.map(p => `<p>${esc(p)}</p>`).join('')}</article>`
      : `<div class="gz-r gz-v"><button class="gz-y" type="button" data-act="gz-play" aria-label="Слушать">${IC.play || ''}</button><div class="gz-z" id="gz-z" aria-hidden="true">${'<i></i>'.repeat(44)}</div><h2>${esc(x.h)}</h2><p id="gz-pl" aria-live="polite"></p></div>`;
    this.put(`${k === 'read' ? `<div class="en-s gz-sw" role="group" aria-label="Что показать"><b aria-hidden="true"></b><button type="button" data-act="gz-side" data-v="0" aria-pressed="true">Текст</button><button type="button" data-act="gz-side" data-v="1" aria-pressed="false">Вопросы</button></div>` : ''}<div class="gz-2" data-k="${k}" data-side="0">${left}<div class="gz-e"><div class="gz-l"></div></div></div>${k === 'read' ? `<div class="gz-b gz-bt"><button class="en-go" type="button" data-act="gz-side" data-v="1"><span>К\u00a0вопросам</span><i>${IC.arrow}</i></button></div>` : ''}`);
    if (k === 'hear') { this.load(x.id).then(u => { if (this.q === q) this.waves(x.id); return u; }, () => {}); this.plays(); }
    q.pick = v => {
      q.a[q.i] = v;
      if (++q.i < x.q.length) { d.half = { k, id: x.id, a: q.a.slice(), plays: q.plays }; this.keep(); this.steps(); return this.line(); }
      delete d.half;
      d[k].push([x.id, q.a.slice()]);
      this.keep();
      this.hush();
      this.steps();
      this.sheet(k);
    };
    this.line(true);
    this.steps();
  },
  // one of the questions to a text
  line(first, back) {
    const q = this.q, box = $('#gz-c .gz-q:not(.go) .gz-l'), l = q.x.q[q.i], el = document.createElement('div'), old = box.firstElementChild, ru = /[а-яё]/i.test(l[0]) ? 'ru' : 'en';
    el.className = 'gz-u';
    el.innerHTML = `<p class="gz-k"><span>Вопрос ${q.i + 1} из\u00a0${q.x.q.length}</span></p><p class="gz-j" lang="${ru}">${esc(l[0])}</p>${this.opts(l.slice(1), q.order[q.i], q.a[q.i], ru)}${this.dunno}`;
    if (first || !old || calmMotion()) return void box.replaceChildren(el);
    for (const x of box.querySelectorAll('.go')) x.remove();
    old.classList.add('go'); old.inert = true;
    box.append(el);
    const d = back ? -22 : 22, a = move(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(${-d}px,0,0)` }], { duration: 180, fill: 'forwards' });
    if (a) a.onfinish = () => old.remove(); else old.remove();
    move(el, [{ opacity: 0, transform: `translate3d(${d}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 70, fill: 'backwards' });
  },
  side(v) { const q = $('#gz-c .gz-q:not(.go)'), b = q.querySelector('.gz-2'); if (b.dataset.side === v) return; b.dataset.side = v; const s = q.querySelector('.gz-sw'); s.style.setProperty('--i', v); [...s.querySelectorAll('button')].forEach((x, i) => x.setAttribute('aria-pressed', String(i === +v))); q.classList.toggle('asks', v === '1'); move(b.children[+v], [{ opacity: 0, transform: `translate3d(${v === '1' ? 22 : -22}px,0,0)` }, { opacity: 1, transform: 'none' }], { duration: 380 }); },

  // ---------- the recordings ----------
  // A recording is fetched as a whole and played from the memory: Safari would ask for it in pieces, and a tap has to be answered at once
  made: {}, peaks: {}, au: null,
  async load(id) {
    if (this.made[id]) return this.made[id];
    const r = await fetch(fileAt(`gauge/${id}.mp3`));
    if (!r.ok) throw new Error('sound');
    const b = await r.arrayBuffer(), u = this.made[id] = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }));
    try {
      const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new O(1, 1, 24000), a = await new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }), f = a.getChannelData(0), n = 44, w = Math.floor(f.length / n), l = [];
      for (let i = 0; i < n; i++) { let s = 0; for (let j = i * w; j < (i + 1) * w; j += 7) s += f[j] * f[j]; l.push(Math.sqrt(s / (w / 7))); }
      const m = Math.max(...l) || 1;
      this.peaks[id] = l.map(v => v / m);
    } catch {}
    return u;
  },
  // what the next part will need
  soon(k) {
    if (k === 'hear') { const x = Rate.sheet('hear', this.d.hear, this.from(), this.had('hear'), this.d.was, () => 0); if (x) this.load(x.id).catch(() => {}); }
    if (k === 'talk') for (const n of [1, 2, 3]) this.load(this.lvOf() + n).catch(() => {});
  },
  waves(id) { const l = this.peaks[id], z = $('#gz-c .gz-q:not(.go) .gz-z'); if (l && z) [...z.children].forEach((x, i) => x.style.setProperty('--v', l[i].toFixed(2))); },
  plays() {
    const q = this.q, b = $('#gz-c .gz-q:not(.go) .gz-y'), t = $('#gz-c .gz-q:not(.go) #gz-pl'), now = this.au && !this.au.paused;
    if (!b) return;
    b.disabled = now || q.plays > 1;
    b.classList.toggle('on', !!now);
    b.innerHTML = now ? '<i></i><i></i><i></i>' : IC.play;
    b.setAttribute('aria-label', q.plays ? 'Послушать ещё раз' : 'Слушать');
    const x = now ? 'Слушай' : ['Нажми и\u00a0слушай', 'Можно послушать ещё раз', 'Запись прозвучала два раза'][Math.min(2, q.plays)];
    if (t.textContent !== x) swapText(t, x, !t.textContent);
  },
  // over: what happens when it has been heard to the end
  async sound(id, tick, over) {
    this.hush();
    const a = this.au = new Audio();
    // the element is woken in the tap itself
    a.src = this.made[id] || '';
    if (!this.made[id]) { try { a.src = await this.load(id); } catch { if (this.au === a) { this.au = null; this.trouble({ err: 'net' }, '#gz-pl'); } return false; } }
    if (this.au !== a) return false;
    a.onended = () => { if (this.au === a) { this.au = null; if (this.glow) this.glow.voice(0); over(); } };
    const l = this.peaks[id], step = () => { if (this.au !== a) return; const k = a.duration ? a.currentTime / a.duration : 0; tick(k); if (this.glow && l) this.glow.voice(0.7 * l[Math.min(43, Math.floor(k * 44))]); requestAnimationFrame(step); };
    try { await a.play(); } catch { if (this.au === a) this.au = null; return false; }
    step();
    return true;
  },
  async play() {
    const q = this.q;
    if (!q || q.k !== 'hear' || q.plays > 1 || this.au) return;
    const far = k => { const z = $('#gz-c .gz-q:not(.go) .gz-z'), n = Math.round(k * 44); if (z && q.far !== n) { q.far = n; [...z.children].forEach((x, i) => x.classList.toggle('on', i < n)); } };
    const ok = this.sound(q.x.id, k => far(k), () => { far(q.plays > 1 ? 1 : 0); this.plays(); });
    q.plays++;
    this.plays();
    if (!(await ok)) { q.plays--; this.plays(); return; }
    this.plays();
    if (this.d.half) { this.d.half.plays = q.plays; this.keep(); }
  },
  hush() { const a = this.au; this.au = null; if (a) { a.pause(); if (this.glow) this.glow.voice(0); } },

  // ---------- writing ----------
  lvOf() { const t = this.d.use.length ? Rate.all({ use: this.d.use, read: this.d.read, hear: this.d.hear }, this.d.had, this.d.was).t : 1; return LV[Math.max(0, Math.min(4, Math.floor(t + 0.15) - 1))]; },
  count: x => (x.match(/[A-Za-zÀ-ÿ0-9]+(?:['’-][A-Za-z]+)*/g) || []).length,
  write() {
    const d = this.d, w = d.write || (d.write = { lv: this.lvOf(), n: Math.random() < 0.5 ? 0 : 1, x: '' }), [min, ...T] = G_WRITE[w.lv], p = T[w.n], ru = /[а-яё]/i.test(p);
    this.keep();
    this.head(this.NAME.write, `Около ${min} слов`);
    this.q = { min };
    const el = this.put(`<div class="gz-2" data-k="write"><div class="gz-r gz-ta"><p class="gz-j" lang="${ru ? 'ru' : 'en'}">${esc(p)}</p>${ru ? '<p class="gz-hn">Писать нужно по-английски</p>' : ''}<button class="en-v" type="button" data-act="gz-other">Другая тема</button></div><div class="gz-e gz-pa"><textarea id="gz-tx" lang="en" maxlength="3000" autocomplete="off" autocorrect="off" autocapitalize="sentences" spellcheck="false" aria-label="Твой текст" placeholder="Пиши здесь"></textarea><div class="gz-wc"><i class="prog" style="--p:0"><i></i></i><span id="gz-wn2" aria-live="off"></span></div></div></div><div class="gz-b"><button class="en-go" type="button" data-act="gz-sent"><span>Готово</span><i>${IC.arrow}</i></button></div>`), t = el.querySelector('textarea');
    t.value = w.x;
    const see = () => { const n = this.count(t.value); w.x = t.value; el.querySelector('.gz-wc .prog').style.setProperty('--p', Math.min(1, n / min).toFixed(3)); el.querySelector('#gz-wn2').textContent = `${n} ${nWord(n, 'слово', 'слова', 'слов')}${n < min ? ` из\u00a0${min}` : ''}`; el.querySelector('.en-go').disabled = n < Math.min(5, min); clearTimeout(this.sv); this.sv = setTimeout(() => this.d && this.keep(), 500); };
    t.addEventListener('input', () => { see(); if (this.glow) this.glow.hit(0.12); });
    see();
    if (!matchMedia('(pointer:coarse)').matches) setTimeout(() => { if (t.isConnected) t.focus({ preventScroll: true }); }, 500);
    this.steps();
  },
  sent() {
    const w = this.d.write, n = this.count(w.x);
    if (n < 5) return;
    if (n < this.q.min * 0.5 && !this.q.sure) { this.q.sure = true; return openVeil(sheet('dialog', 'Текст короткий', `По\u00a0${n}\u00a0${nWord(n, 'слову', 'словам', 'словам')} уровень видно плохо. Лучше дописать хотя бы до\u00a0${this.q.min}.`, '<button class="btn wide" data-act="sheet-close">Допишу</button><button class="btn glass wide" data-act="gz-sure">Оставить так</button>')); }
    this.judge();
    this.over('write');
  },
  // The text is read while the student goes on. What has come back is only that it has been read
  judge() {
    const d = this.d, w = d.write;
    if (!w || w.ok) return Promise.resolve(true);
    return this.wj = this.ask('gauge/write', { id: d.id, lv: w.lv, n: w.n, text: w.x }).then(r => { w.ok = r.ok ? 1 : 0; w.err = r.err || ''; if (this.d === d) this.keep(); return !!r.ok; });
  },

  // ---------- speech ----------
  talk() {
    const d = this.d, lv = d.tlv || (d.tlv = this.lvOf());
    this.keep();
    this.say = this.say && this.say.id === d.id ? this.say : { id: d.id, l: [[], [], []] };
    this.voice(0);
  },
  voice(i, back) {
    const d = this.d, l = G_TALK[d.tlv];
    this.halt();
    this.q = { k: 'talk', i, id: d.tlv + (i + 1) };
    this.head(this.NAME.talk, `Вопрос ${i + 1} из\u00a03`);
    this.put(`<div class="gz-m gz-tk"><p class="gz-x" lang="en" style="--l:${l[i].length}">${esc(l[i])}</p><button class="en-v gz-hq" type="button" data-act="gz-q">${IC.vol}<span>Послушать вопрос</span></button></div><div class="gz-b gz-mc"><p id="gz-mt" aria-live="polite">Подумай немного, потом нажми и\u00a0говори</p><div class="gz-mr"><button class="en-v gz-re" type="button" data-act="gz-again" hidden>Ещё раз</button><button class="gz-mi" type="button" data-act="gz-mic" aria-label="Начать отвечать"><svg class="gz-ri" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="1"/></svg>${IC.mic}</button><button class="en-v gz-nx" type="button" data-act="gz-next" hidden>Дальше</button></div></div>`, back);
    this.steps();
    this.small();
    this.size();
  },
  ear: null, ctx: null,
  async mic() {
    const q = this.q;
    if (!q || q.k !== 'talk' || q.busy) return;
    if (this.ear) return this.halt(true);
    this.hush();
    q.busy = true;
    const b = $('#gz-c .gz-q:not(.go) .gz-mi');
    b.classList.add('wait');
    try {
      if (!Snd.warm) { Snd.stop(); Snd.init(new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' })); }
      const e = { q, l: [], n: 0, loud: 0, floor: 0.01, last: 0, at: 0 };
      await Snd.startMic(f => this.frame(e, f));
      if (!this.on || this.q !== q) { this.quiet(); return; }
      this.ear = e;
    } catch (err) { this.quiet(); q.busy = false; b.classList.remove('wait'); openVeil(sheet('dialog', 'Микрофон не включился', esc(micError(err)).replace('Без микрофона урок не начнётся. ', ''), '<button class="btn wide" data-act="sheet-close">Понятно</button><button class="btn glass wide" data-act="gz-nomic">Пропустить речь</button>')); return; }
    q.busy = false;
    b.classList.remove('wait'); b.classList.add('on'); b.setAttribute('aria-label', 'Закончить ответ');
    b.lastElementChild.outerHTML = '<s></s>';
    for (const x of ['.gz-re', '.gz-nx']) $('#gz-c .gz-q:not(.go) ' + x).hidden = true;
    this.tell('Слушаю, 0:00');
  },
  tell(x) { const t = $('#gz-c .gz-q:not(.go) #gz-mt'); if (!t) return; if (/\d:\d\d/.test(t.textContent) && /\d:\d\d/.test(x) && t.textContent.replace(/\d+:\d\d/, '') === x.replace(/\d+:\d\d/, '')) t.textContent = x; else swapText(t, x); },
  frame(e, f) {
    if (this.ear !== e) return;
    // silence before the first word and long pauses are not sent: they say nothing and cost time
    const m = Math.max(...f.mic);
    e.floor = Math.min(0.03, m < e.floor ? m * 0.4 + e.floor * 0.6 : e.floor * 1.002);
    const on = m > Math.max(0.006, e.floor * 2.6);
    e.loud += (Math.min(1, m * 9) - e.loud) * 0.4;
    if (on) { e.last = e.n; if (!e.at) e.at = 1; }
    e.n++;
    e.l.push(f.pcm.slice ? f.pcm.slice() : new Int16Array(f.pcm)); (e.v = e.v || []).push(on ? 1 : 0);
    if (this.glow) this.glow.voice(e.loud);
    const s = e.n * 0.032, r = $('#gz-c .gz-q:not(.go) .gz-ri circle');
    if (r) r.style.strokeDashoffset = String(1 - Math.min(1, s / this.WAIT));
    if (!(e.n % 8)) this.tell(`Слушаю, ${mmss(s * 1000)}`);
    if (s >= this.WAIT) this.halt(true);
  },
  // the answer is over: it is packed and waits for the others
  halt(kept) {
    clearTimeout(this.sv);
    const e = this.ear;
    this.ear = null;
    if (!e) return;
    if (this.glow) this.glow.voice(0);
    const b = $('#gz-c .gz-q:not(.go) .gz-mi');
    if (b) { b.classList.remove('on'); b.setAttribute('aria-label', 'Ответить'); b.lastElementChild.outerHTML = IC.mic; const r = b.querySelector('circle'); if (r) r.style.strokeDashoffset = ''; }
    const take = this.cut(e), sec = take.length / 16000;
    if (sec < 0.8) { this.say.l[e.q.i] = []; this.tell(kept ? 'Не\u00a0слышно ответа. Нажми и\u00a0скажи ещё раз' : 'Нажми и\u00a0говори'); return; }
    const out = [];
    for (let i = 0; i < take.length; i += 16000) out.push(b64url(Slim.pack(take.subarray(i, i + 16000), 1.6)));
    this.say.l[e.q.i] = out;
    this.tell(`Записано, ${mmss(e.n * 32)}`);
    for (const x of ['.gz-re', '.gz-nx']) { const y = $('#gz-c .gz-q:not(.go) ' + x); if (y) { y.hidden = false; move(y, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 380 }); } }
    const box = $('#gz-c .gz-q:not(.go) .gz-mr');
    if (box) box.classList.add('set');
  },
  // pauses longer than a second become a second, the edges a third of it
  cut(e) {
    const V = e.v || [], keep = [], pad = 10, first = V.indexOf(1), last = V.lastIndexOf(1);
    if (first < 0) return new Int16Array(0);
    let still = 0;
    for (let i = Math.max(0, first - pad); i <= Math.min(V.length - 1, last + pad); i++) { still = V[i] ? 0 : still + 1; if (still < 32) keep.push(e.l[i]); }
    if (V.reduce((a, b) => a + b, 0) < 14) return new Int16Array(0);
    const out = new Int16Array(keep.length * 512);
    keep.forEach((x, i) => out.set(x, i * 512));
    return out;
  },
  quiet() { this.hush(); if (Snd.ctx && !(S.L && !S.L.ended)) Snd.stop(); },
  next() {
    if (!this.q) return;
    const i = this.q.i;
    this.halt(true);
    if (i < 2) return this.voice(i + 1);
    this.quiet();
    this.heard();
    this.over('talk', this.say.l.some(x => x.length) ? 'ok' : 'skip');
  },
  heard() {
    const d = this.d, s = this.say;
    if (d.talk || !s || s.id !== d.id || !s.l.some(x => x.length)) return Promise.resolve(!!d.talk);
    return this.tj = this.ask('gauge/talk', { id: d.id, lv: d.tlv, say: s.l }).then(r => { d.talk = r.ok ? 1 : 0; d.terr = r.err || ''; if (this.d === d) this.keep(); return !!r.ok; });
  },

  // ---------- the end ----------
  async finish(again) {
    const d = this.d;
    this.part = '';
    this.steps();
    this.head('Тест уровня');
    this.big({ h: d.zero ? 'Начнём|с\u00a0самого начала' : 'Считаем|уровень', a: d.zero ? '' : d.over.talk === 'ok' && !d.talk ? 'Рэй слушает твои ответы. Это займёт до\u00a0минуты' : 'Это займёт несколько секунд', wait: true });
    const w = d.over.write === 'ok', t = d.over.talk === 'ok', [a, b] = await Promise.all([!w || (this.wj && !again ? this.wj : this.judge()), !t || (this.tj && !again ? this.tj : this.heard())]);
    if (!this.on || this.d !== d) return;
    this.wj = this.tj = null;
    // a part that could not be looked at: once more, or without it. The sound of an answer lives only as long as this page is open
    if ((!a || !b) && !d.bare) {
      const lost = !b && !(this.say && this.say.id === d.id), what = !a && !b ? 'Письмо и\u00a0речь' : !a ? 'Письмо' : 'Речь';
      return this.big({ h: `${what}|${!a && !b ? 'не\u00a0проверены' : a ? 'не\u00a0проверена' : 'не\u00a0проверено'}`, a: lost ? 'Запись не\u00a0сохранилась после закрытия страницы. Можно ответить ещё раз' : 'Не\u00a0получилось связаться с\u00a0проверкой. Ответы сохранены', show: 'none', b: [[lost ? 'Ответить ещё раз' : 'Проверить ещё раз', lost ? 'gz-redo' : 'gz-retry'], ['Показать без\u00a0этого', 'gz-bare']] });
    }
    // who starts from nothing has answered no question: the first ones count as not known
    const use = d.zero && d.use.length < 6 ? Array.from({ length: 6 }, (_, i) => [`A1.${i}`, -1]) : d.use;
    const r = await this.ask('gauge/done', { id: d.id, use, read: d.read, hear: d.hear, ...(d.zero ? { zero: 1 } : {}) });
    if (!this.on || this.d !== d) return;
    if (r.err) return this.big({ h: 'Результат|не\u00a0сохранился', a: this.why(r), show: 'none', b: [[r.err === 'old' ? 'Начать заново' : 'Попробовать ещё раз', r.err === 'old' ? 'gz-new' : 'gz-retry']] });
    S.gauge = r.rec;
    save();
    store.set('gz', null);
    this.d = null;
    // the level and what is known come with the next exchange
    if (Acc.me) await Promise.race([Acc.sync(), new Promise(ok => setTimeout(ok, 2500))]);
    if (!this.on) return;
    if (this.glow) { this.glow.wait(false); this.glow.hit(1); }
    if (d.zero) { this.fin = true; return this.big({ h: 'Начнём|с\u00a0нуля', a: 'Первые уроки\u00a0– самые простые слова и\u00a0фразы. Тест можно пройти в\u00a0любой момент', b: [[S.trial ? 'К\u00a0плану' : 'К\u00a0первому уроку', 'gz-plan']] }); }
    this.result(r.rec);
  },
  // r: the record of the test (level.js of the server)
  result(r, calm) {
    const box = $('.gz'), lv = r.lv, name = LV_NAME[lv], L = Rate.parts, parts = L.map(k => r.by[k] == null ? [k, null] : [k, r.by[k]]);
    this.part = ''; this.q = null; this.fin = true;
    const bar = ([k, v]) => `<li${v == null ? ' class="off"' : ''}><span>${this.NAME[k]}</span><i class="gz-ba" aria-hidden="true">${v == null ? '' : `<i style="--v:${(Math.max(0.12, v) / 6).toFixed(3)}"></i>`}</i><b>${v == null ? 'не\u00a0проверяли' : Rate.name(v)}</b></li>`;
    const fixes = f => (f || []).map(x => { const D = wordDiff(x.said, x.correct); return `<li><p lang="en">${D ? diffHTML(D, 'del') : `<del>${esc(x.said)}</del> <b>${esc(x.correct)}</b>`}</p><span>${esc(capital(x.why))}</span></li>`; }).join('');
    const look = (h, x) => x ? `<section class="gz-ca"><h2>${h}<em>${x.level}</em></h2>${x.good ? `<p>${hang(esc(x.good))}</p>` : ''}${x.next ? `<p>${hang(esc(x.next))}</p>` : ''}${(x.fixes || []).length ? `<ul class="gz-fx">${fixes(x.fixes)}</ul>` : ''}</section>` : '';
    const no = (r.no || []).map(k => [k, topicOf(k)]).filter(x => x[1]).slice(0, 5), more = !!no.length + !!r.talk + !!r.write, note = 'Это оценка по\u00a0общей шкале A1–C1, а\u00a0не\u00a0официальный сертификат. ' + (gaugeRest(r.next) ? `Новый тест откроется ${gaugeRest(r.next)}` : 'Пройти тест заново можно в\u00a0профиле'), html = `<div class="gz-re0${more ? '' : ' gz-lone'}" style="--n:${more || 1}"><div class="gz-co"><section class="gz-ca gz-sk"><h2>По\u00a0частям</h2><ul>${parts.map(bar).join('')}</ul><div class="gz-ax" aria-hidden="true">${Rate.lv.map(x => `<i>${x}</i>`).join('')}</div></section>
      ${no.length ? `<section class="gz-ca"><h2>Что подтянуть</h2><ul class="gz-to">${no.map(([k, x]) => `<li><button type="button" data-act="gz-topic" data-v="${k}"><b>${esc(nameOf(x))}</b><span>${k.slice(0, 2)}</span>${IC.arrow}</button></li>`).join('')}</ul></section>` : ''}</div>
      <div class="gz-co">${look('Твоя речь', r.talk)}${look('Твой текст', r.write)}</div>
      <p class="gz-nt">${note}</p></div>
      <div class="gz-b"><p class="gz-nf">${note}</p><button class="en-go" type="button" data-act="gz-plan"><span>${S.trial ? 'К\u00a0плану' : 'К\u00a0первому уроку'}</span><i>${IC.arrow}</i></button></div>`;
    this.head('Твой уровень', `${lv === 'A0' ? '' : lv + ', '}${lv === 'A0' ? name : name.toLowerCase()}`);
    $('#gz-w').innerHTML = `<span>Твой уровень</span><b class="gz-lv">${lv === 'A0' ? '0' : lv}</b><span>${name}</span>`;
    const show = () => {
      if (!this.on) return;
      this.part = 'end';
      box.dataset.end = '1';
      const c = $('#gz-c');
      c.replaceChildren();
      this.put(html);
      this.small();
      if (!calmMotion()) c.querySelector('.gz-q').classList.add('come');
    };
    if (calm || calmMotion()) return show();
    // first the level alone, in the whole light
    this.big({ h: `Твой уровень|${lv === 'A0' ? 'с\u00a0нуля' : lv}`, a: lv === 'A0' ? 'Начнём с\u00a0самых простых слов' : name, show: 'none' });
    $('#gz-i').firstElementChild.classList.add('gz-lvl', ...(lv === 'A0' ? ['zero'] : []));
    setTimeout(show, 2300);
  },
  parts() {
    const d = this.d; if (!d || !this.on) return;
    openVeil(`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shh"><h3 id="shh">Разделы теста</h3><ol class="gz-ls">${Rate.parts.map(k => { const o = d.over[k], c = o ? o === 'skip' ? 'off' : 'ok' : k === this.part ? 'on' : ''; return `<li class="${c}"><i>${IC.check}</i><b>${this.NAME[k]}</b><span>${{ ok: 'пройден', off: 'пропущен', on: 'сейчас' }[c] || ''}</span></li>`; }).join('')}</ol><button class="btn wide" data-act="sheet-close">Продолжить</button></div>`);
  },
  leave() { const d = this.d; if (d && !$('.gz').dataset.end && (d.use.length || this.part)) return openVeil(sheet('dialog', 'Прервать тест?', 'Ответы сохранятся. Продолжить можно на этом устройстве в\u00a0течение суток.', '<button class="btn wide" data-act="sheet-close">Остаться</button><button class="btn glass wide" data-act="gz-out">Выйти</button>')); this.out(); },
  out() { hideVeil(); Nav.back(() => Cab.open('today')); }
};
Object.assign(ACT, {
  'gz-x'() { Gauge.leave(); },
  'gz-parts'() { Gauge.parts(); },
  'gz-out'() { Gauge.halt(); Gauge.out(); },
  'gz-new'() { Gauge.begin(); },
  'gz-last'() { Gauge.result(S.gauge, true); },
  'gz-zero'() { Gauge.begin(true); },
  'gz-on'() { Gauge.go(); },
  'gz-part'(b, v) { Gauge[v](); Gauge.small(); },
  'gz-skip'(b, v) { Gauge.over(v, 'skip'); },
  'gz-pick'(b, v) { Gauge.pick(+v, v === '-1' ? null : b); },
  'gz-side'(b, v) { Gauge.side(v); },
  'gz-play'() { Gauge.play(); },
  'gz-other'() { const w = Gauge.d.write; w.n = 1 - w.n; Gauge.write(); },
  'gz-sent'() { Gauge.sent(); },
  'gz-sure'() { hideVeil(); Gauge.sent(); },
  'gz-q'(b) { const q = Gauge.q; if (Gauge.ear || !q) return; b.classList.add('on'); Gauge.sound(q.id, () => {}, () => b.classList.remove('on')).then(ok => { if (!ok) b.classList.remove('on'); }); },
  'gz-mic'() { Gauge.mic(); },
  'gz-again'() { Gauge.mic(); },
  'gz-next'() { Gauge.next(); },
  'gz-nomic'() { hideVeil(); Gauge.quiet(); Gauge.over('talk', 'skip'); },
  'gz-retry'() { Gauge.finish(true); },
  'gz-redo'() { delete Gauge.d.over.talk; Gauge.keep(); Gauge.go(); },
  'gz-bare'() { Gauge.d.bare = 1; Gauge.finish(); },
  'gz-topic'(b, v) { PlanPage.want = v; Cab.open('plan', v.slice(0, 2)); },
  'gz-plan'() { Cab.open(S.trial ? 'plan' : 'today'); }
});
