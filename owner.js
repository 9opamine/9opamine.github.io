'use strict';
// The page of the owner: how far people come, what a day brings, what it costs, what breaks and who the students are. Nothing leads
// here. Whose page it is, the server decides; for everybody else it is not there. The page only shows what the server has counted.
const Owner = (() => {
  const NB = '\u00a0', MON = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'], WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], DAY_MS = 864e5;
  // What Google takes for a million tokens, in dollars, and from which day on: sound, text and pictures that go in, sound and text that come
  // out, the same for the texts. What Google counts without saying what it is (hid) goes by the price of text. A new price or another model is
  // one line here
  const PRICE = { at: '23 декабря 2026', src: 'https://ai.google.dev/gemini-api/docs/pricing', list: [
    ['gemini-4-live', '', { ia: 3, it: 0.75, iv: 1, oa: 12, ot: 4.5 }],
    ['gemini-3.5-flash-lite', '', { ti: 0.3, to: 2.5 }],
    ['gemini-3.8-flash', '', { ti: 0.75, to: 3.75 }], ['gemini-3.8-flash', '2027-01-01', { ti: 1.5, to: 7.5 }]
  ] };
  const STEPS = [['visit', 'Зашли на сайт'], ['enter', 'Открыли вход'], ['signup', 'Создали аккаунт'], ['trial', 'Начали первый урок'], ['trial-end', 'Закончили первый урок'], ['second', 'Пришли на второй урок']];
  const BY = { visit: ['Посещения', 'z1', ['посещение', 'посещения', 'посещений']], signup: ['Аккаунты', 'z2', ['новый аккаунт', 'новых аккаунта', 'новых аккаунтов']], less: ['Уроки', 'z3', ['урок', 'урока', 'уроков']], min: ['Минуты', 'z4', ['минута разговора', 'минуты разговора', 'минут разговора']] };
  const WHY = { 'x:cut': 'Google оборвал связь', 'x:gone': 'Страница ученика замолчала', 'x:google': 'Google отказал', 'x:quota': 'Google ограничил запросы', 'x:money': 'Счёт Google пуст', 'x:key': 'Нет ключа Google', 'x:place': 'Google закрыт в этой стране', 'x:day': 'Вышли минуты ученика за\u00a0день', 'x:all': 'Вышли минуты на\u00a0всех', 'x:rate': 'Слишком частые запросы', 'x:form': 'Страница прислала лишнее', 'no:day': 'Не\u00a0начался: вышли минуты ученика', 'no:all': 'Не\u00a0начался: вышли минуты на\u00a0всех', 'no:often': 'Не\u00a0начался: слишком много попыток', 'no:free': 'Не\u00a0начался: бесплатный урок уже был' };
  // A month of the school before the owner has written anything: rough guesses of ours, each marked as one (g) until it is changed. How many
  // lessons there are and what one of them costs at Google comes from the counter (auto); n and google stand in for it while there are too few
  // lessons: fifty minutes, some hundred and fifty answers, and with every answer the whole talk goes in anew
  const PART = { in: 'Доходы', team: 'Команда', tax: 'Налоги и\u00a0комиссии', tech: 'Сервисы', rest: 'Офис и\u00a0реклама' };
  const UNIT = { mon: '$ в\u00a0месяц', les: '$ за\u00a0урок', inc: '% от\u00a0дохода', pay: '% от\u00a0зарплат', pro: '% от\u00a0прибыли' }, UNITS = { in: ['mon', 'les'], team: ['mon', 'les', 'inc'] };
  const GUESS = { n: 1000, google: 12, rows: [
    ['in', 'Уроки', 8, 'les'],
    ['team', 'Разработчик', 2500, 'mon'], ['team', 'Методист', 800, 'mon'], ['team', 'Поддержка учеников', 600, 'mon'], ['team', 'Маркетолог', 1000, 'mon'],
    ['tax', 'Налог с дохода', 10, 'inc'], ['tax', 'Налоги на зарплаты', 25, 'pay'], ['tax', 'Приём оплаты', 6, 'inc'],
    ['tech', 'Google: голос и тексты', null, 'les'], ['tech', 'Программы и подписки', 150, 'mon'], ['tech', 'Сервер, почта, домен', 20, 'mon'],
    ['rest', 'Реклама', 1500, 'mon'], ['rest', 'Офис', 500, 'mon'], ['rest', 'Бухгалтер и юрист', 200, 'mon']
  ] };
  const TILES = ['way', 'hero', 'days', 'cost', 'plan', 'less', 'bad'], SORT = [['at', 'Новые'], ['seen', 'Недавние'], ['min', 'Активные']];
  const num = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, NB), pct = (a, b) => b ? `${Math.round(a / b * 100)}${NB}%` : '–', share = (a, b) => b ? Math.min(1, a / b) : 0, sum = l => l.reduce((a, b) => a + b, 0), many = (n, [a, b, c]) => nWord(n, a, b, c);
  const usd = v => v > 0 && v < 0.01 ? `<${NB}$0,01` : '$' + (v >= 1000 ? num(v) : v.toFixed(2).replace('.', ',')), time = s => { const m = Math.round(s / 60), h = Math.floor(m / 60); return h ? `${num(h)}${NB}ч${m % 60 ? `${NB}${m % 60}${NB}мин` : ''}` : `${m}${NB}мин`; };
  const utc = d => Date.parse(d + 'T00:00:00Z'), iso = t => new Date(t).toISOString().slice(0, 10), dm = d => { const x = new Date(utc(d)); return `${x.getUTCDate()}${NB}${MON[x.getUTCMonth()]}`; };
  // a moment of a student's visit, by the clock of the owner
  const ago = t => { const d = new Date(t), a = new Date().setHours(0, 0, 0, 0), n = Math.round((a - new Date(t).setHours(0, 0, 0, 0)) / DAY_MS); return n <= 0 ? 'сегодня' : n === 1 ? 'вчера' : n < 7 ? `${n}${NB}${nWord(n, 'день', 'дня', 'дней')} назад` : `${d.getDate()}${NB}${MON[d.getMonth()]}${d.getFullYear() === new Date().getFullYear() ? '' : `${NB}${d.getFullYear()}`}`; };
  const big = (n, u = '') => `<b>${n}${u ? `<i>${u}</i>` : ''}</b>`, head = (h, more = '') => `<div class="z-tt"><h2>${h}</h2>${more}</div>`, say = (b, s = '') => `<div class="z-v">${b}${s ? `<span>${s}</span>` : ''}</div>`;
  const pick = (act, list, on, label) => `<div class="z-pk" role="group" aria-label="${label}">${list.map(([v, t]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${v === String(on)}">${t}</button>`).join('')}</div>`;
  // a sum of a month, a figure in a field, and what has been typed into one
  const sumOf = v => { const a = Math.abs(v), r = a >= 100 ? num(a) : a.toFixed(2).replace('.00', '').replace('.', ','); return `${v < 0 && r !== '0' ? '−' : ''}$${r}`; }, field = v => { const [a, b] = String(Math.round(v * 100) / 100).split('.'); return num(+a) + (b ? ',' + b : ''); }, typed = x => { const n = parseFloat(String(x).replace(/[^\d.,]/g, '').replace(',', '.')); return n >= 0 ? Math.min(1e9, Math.round(n * 100) / 100) : 0; };
  // rows of a name, a figure and a thin bar under them. p: from 0 to 1
  const rows = (l, c) => `<ul class="z-rw" style="--c:var(--${c})">${l.map(([name, p, n, s], i) => `<li style="--p:${p.toFixed(4)};--i:${i}"><span>${name}</span><b>${n}</b>${s === undefined ? '' : `<em>${s}</em>`}<i></i></li>`).join('')}</ul>`;
  // whole steps behind the columns
  const scale = max => { const k = 10 ** Math.floor(Math.log10(Math.max(1, max))), s = [0.5, 1, 2, 2.5, 5, 10].map(x => x * k).find(x => max / x <= 3 && x >= 1) || k, n = Math.max(1, Math.ceil(max / s)); return { top: s * n, at: max > 0 ? Array.from({ length: n }, (_, i) => s * (i + 1)) : [] }; };

  const pic = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`, svgFind = pic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.9-3.9"/>'), svgTab = pic('<rect x="3.5" y="4.5" width="17" height="15" rx="3.2"/><path d="M3.5 9.7h17M3.5 14.6h17M9.6 9.7v9.8"/>'), svgCols = pic('<path d="M6 19v-6M12 19V5M18 19v-9"/>');

  const O = {
    span: 30, by: 'visit', tab: false, sort: 'at', q: '', list: [], n: 0, d: null, at: 0, run: null, who: null, plan: null, mine: false, due: null, gone: null,
    // ---------- whose page this is ----------
    async open(r) {
      const run = this.run = {};
      this.span = store.get('num', 30);
      r = r || await Acc.call('numbers', { days: Math.max(30, this.span * 2) });
      if (this.run !== run) return;
      if (r.err === 'confirm') return this.prove(r);
      // for anybody else there is no such page
      if (r.err) { renderHome(); return r.err === 'net' ? noNet() : undefined; }
      const w = await Acc.call('numbers', { who: { sort: this.sort } });
      if (this.run !== run) return;
      this.took(r); this.list = w.list || []; this.n = w.n || 0; this.q = '';
      this.show(); this.send();
    },
    // a proof that is older than a day is not enough: a code or the password, in the scene of «Вход и защита»
    async prove(r) {
      try { await loadSafe(); } catch { renderHome(); return noNet(); }
      Safe.m = r;
      Enter.open(async run => {
        const ok = await Safe.may();
        if (Enter.run !== run) return;
        if (ok !== true) return renderHome();
        const ring = Enter.otp ? Enter.otp.good() : null;
        if (Enter.orb) Enter.orb.flash();
        await Promise.all([ring, new Promise(k => setTimeout(k, 520))]);
        if (Enter.run === run) this.open();
      }, () => renderHome());
    },
    // the days as they come from the server become { day: { what: how many } }
    took(r) {
      this.last = r;
      const D = {};
      for (const [d, k, n] of r.days || []) (D[d] = D[d] || {})[k] = n;
      this.d = D; this.all = r.all || {}; this.to = r.to || iso(Date.now()); this.at = Date.now();
      // a table that is being written here is newer than the one of the server
      const p = r.plan || { n: null, rows: GUESS.rows.map(([k, t, v, u]) => ({ k, t, v, u, ...(v === null ? { auto: 1 } : k === 'in' ? {} : { g: 1 }) })) };
      if (!(this.due && this.plan) && JSON.stringify(p) !== JSON.stringify(this.plan)) { this.plan = p; this.mine = !!r.plan; this.gone = null; this.anew = true; }
      // what a lesson has cost in the last thirty days, with the free ones and the texts; a handful of lessons says nothing yet
      const l = this.days(30), n = this.sum('less', l);
      this.real = { n, cost: n < 5 ? 0 : this.cost(l).all / n };
    },
    // so many days, the last one is n days before the newest
    days(len = this.span, n = 0) { const t = utc(this.to) - n * DAY_MS; return Array.from({ length: len }, (_, i) => iso(t - (len - 1 - i) * DAY_MS)); },
    of(d, k) { const x = this.d[d] || {}; return k === 'min' ? (x.sec || 0) / 60 : x[k] || 0; },
    sum(k, l = this.days()) { return sum(l.map(d => this.of(d, k))); },
    // in dollars: the voice, the talk that goes in anew with every answer, and the texts; no: a model without a price here
    cost(l = this.days()) {
      const o = { voice: 0, talk: 0, text: 0, no: new Set() };
      for (const d of l) for (const [k, n] of Object.entries(this.d[d] || {})) {
        const m = /^(ia|it|iv|oa|ot|ti|to|hid):(.+)$/.exec(k), p = m && PRICE.list.filter(x => x[0] === m[2] && x[1] <= d).pop();
        if (!m) continue;
        if (!p) { o.no.add(m[2]); continue; }
        o[m[1][0] === 't' ? 'text' : m[1][0] === 'o' ? 'voice' : 'talk'] += n * (p[2][m[1] === 'hid' ? 'it' : m[1]] || 0) / 1e6;
      }
      o.all = o.voice + o.talk + o.text;
      return o;
    },

    // ---------- the page ----------
    show() {
      screenIn('owner');
      document.title = 'Цифры · ' + BRAND;
      app.innerHTML = `<div class="z-o">
        <header class="z-hd"><div class="z-lg">${LOGO}</div>${pick('own-d', [['7', '7 дней'], ['30', '30 дней'], ['90', '90 дней']], this.span, 'За какой срок')}<div class="z-ac">${themeBtn('z-rb')}<button class="z-rb" type="button" data-act="home" aria-label="Закрыть">${IC.x}</button></div></header>
        <h1 class="vh">Цифры Studella</h1>
        <main class="z-m" id="z-m">${[...TILES, 'who'].map((k, i) => `<section class="z-t z-${k}${k === 'hero' ? ' ' + Lit.on : ''}" id="z-${k}" style="--i:${i}"></section>`).join('')}</main>
        <div class="veil fix" id="veil" hidden></div></div>`;
      Theme.tone = null; Theme.put(); toTop();
      this.draw(); this.people(true); this.light();
      requestAnimationFrame(() => requestAnimationFrame(() => { const m = $('#z-m'); if (m) m.classList.add('z-go'); }));
    },
    // the panel that is alive
    light() {
      const c = $('#z-light');
      if (!c) return;
      loadScript('glow.js').then(() => {
        if (!window.Glow || !c.isConnected) return;
        const g = this.glow = new Glow(c), size = () => { if (!c.isConnected) { ro.disconnect(); return g.end(); } const w = c.clientWidth, h = c.clientHeight; g.place({ x: w / 2, y: h / 2, w, h, r: parseFloat(getComputedStyle(c.parentElement).borderRadius) || 30, lx: 0, ly: 0, k: 0, mo: 1 }, true); }, ro = new ResizeObserver(size);
        ro.observe(c);
      }, () => {});
    },
    draw() {
      for (const k of TILES) { const e = $('#z-' + k); if (k === 'plan' && e.firstElementChild) { if (this.anew) this.lines(); else this.total(); continue; } const h = this[k + 'HTML'](), was = e.querySelector('.z-hw'); if (was) was.outerHTML = h; else e.innerHTML = (k === 'hero' ? '<canvas id="z-light" aria-hidden="true"></canvas>' : '') + h; tidy(e); if (k === 'plan') this.lines(); }
      for (const b of document.querySelectorAll('.z-hd [data-act=own-d]')) b.setAttribute('aria-pressed', String(+b.dataset.v === this.span));
    },
    wayHTML() {
      const l = STEPS.map(([k, t]) => [t, this.sum(k)]), top = Math.max(1, ...l.map(x => x[1])), h = l.map(x => x[1] ? Math.max(1.4, x[1] / top * 100) : 0);
      // the stream: as high over every step as people have come there, with a smooth fall between two steps
      let p = `M0 ${100 - h[0]}`;
      h.forEach((y, i) => { const a = i * 100 + 62, b = (i + 1) * 100, z = 100 - (h[i + 1] === undefined ? y : h[i + 1]); p += `L${a} ${100 - y}` + (i < 5 ? `C${a + 26} ${100 - y} ${b - 14} ${z} ${b + 8} ${z}` : `L600 ${100 - y}`); });
      return head('Путь человека') + say(big(l[0][1] ? pct(l[5][1], l[0][1]) : '0'), l[0][1] ? `посетителей доходят до\u00a0второго урока` : 'пока никто не\u00a0заходил')
        + `<ol class="z-st">${l.map(([t, n], i) => `<li style="--p:${(n / top).toFixed(4)};--i:${i}"><span>${t}</span><b>${num(n)}</b><em>${i ? pct(n, l[i - 1][1]) : ''}${i ? '<i class="vh"> от прошлого шага</i>' : ''}</em><i></i></li>`).join('')}</ol>`
        + `<div class="z-sv" aria-hidden="true"><svg viewBox="0 0 600 100" preserveAspectRatio="none"><path d="${p}L600 100L0 100Z"/></svg></div><p class="z-nt">Проценты\u00a0– доля от\u00a0прошлого шага. Один человек считается раз в\u00a0день.</p>`;
    },
    heroHTML() {
      const a = this.all, n = a.n || 0;
      return `<div class="z-hw"><b>${num(n)}</b><p>${many(n, ['ученик', 'ученика', 'учеников'])}<br><strong>${n ? `${num(a.week || 0)} ${many(a.week || 0, ['активный', 'активных', 'активных'])} за\u00a0неделю` : 'пока нет'}</strong></p><dl><div><dt>На\u00a0второй урок пришли</dt><dd>${num(a.back || 0)}</dd></div><div><dt>Уроков у\u00a0всех</dt><dd>${num(a.less || 0)}</dd></div></dl></div>`;
    },
    // the columns: a day, or a week when there are ninety of them
    parts() {
      const l = this.days(), n = this.span > 31 ? 7 : 1, out = [];
      for (let i = l.length; i > 0; i -= n) out.unshift(l.slice(Math.max(0, i - n), i));
      return out.map(x => ({ x, v: this.sum(this.by, x), t: x.length > 1 ? `${dm(x[0])}\u00a0– ${dm(x[x.length - 1])}` : new Date(utc(x[0])).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }), d: x[0] }));
    },
    daysHTML() {
      const [, c, w] = BY[this.by], l = this.parts(), all = this.sum(this.by), was = this.sum(this.by, this.days(this.span, this.span)), dif = Math.round(all) - Math.round(was), sc = scale(Math.max(...l.map(x => x.v))), n = l.length;
      const x = l.map((p, i) => n === 7 ? WD[new Date(utc(p.d)).getUTCDay()] : (n - 1 - i) % (n > 20 ? 7 : 4) ? '' : dm(p.d));
      this.cols = l;
      const top = head('По\u00a0дням', `<button class="z-ib" type="button" data-act="own-tab" aria-pressed="${this.tab}" aria-label="Все цифры таблицей" title="${this.tab ? 'Столбцами' : 'Таблицей'}">${this.tab ? svgCols : svgTab}</button>` + pick('own-by', Object.entries(BY).map(([k, v]) => [k, v[0]]), this.by, 'Что показать'));
      const fig = say(big(num(all)), `${many(Math.round(all), w)}${was ? `, ${dif ? `на\u00a0${num(Math.abs(dif))} ${dif > 0 ? 'больше' : 'меньше'}` : 'столько\u00a0же, сколько'}${dif ? ', чем' : ''} за\u00a0прошлые ${this.span}\u00a0дней` : ''}`);
      if (this.tab) return top + fig + `<div class="z-tb" tabindex="0" role="region" aria-label="Цифры по дням"><table><thead><tr><th scope="col">${l[0].x.length > 1 ? 'Неделя' : 'День'}</th>${Object.entries(BY).map(([k, v]) => `<th scope="col"${k === this.by ? ' class="z-me"' : ''}>${v[0]}</th>`).join('')}</tr></thead><tbody>${l.map(p => `<tr><th scope="row">${p.x.length > 1 ? p.t : `${WD[new Date(utc(p.d)).getUTCDay()]}, ${dm(p.d)}`}</th>${Object.keys(BY).map(k => `<td${k === this.by ? ' class="z-me"' : ''}>${num(this.sum(k, p.x))}</td>`).join('')}</tr>`).reverse().join('')}</tbody></table></div>`;
      return top + fig
        + `<div class="z-pl" tabindex="0" role="group" aria-label="${esc(BY[this.by][0])} по дням, стрелки показывают каждый столбец" style="--c:var(--${c});--n:${n}"><div class="z-gr" aria-hidden="true">${sc.at.map(y => `<i style="--y:${(y / sc.top).toFixed(4)}"><u>${num(y)}</u></i>`).join('')}<div class="z-cl">${l.map((p, i) => `<s data-i="${i}" style="--h:${(p.v / sc.top).toFixed(4)};--i:${i}"${p.v ? '' : ' class="z-nil"'}></s>`).join('')}</div></div><div class="z-ax" aria-hidden="true">${x.map(t => `<span>${t}</span>`).join('')}</div><div class="z-tp" role="status"></div></div>`;
    },
    costHTML() {
      const c = this.cost(), sec = this.sum('sec') || 0, P = [['Голос преподавателя', c.voice, 'z4'], ['Память разговора', c.talk, 'z1'], ['Материал и\u00a0переводы', c.text, 'z3']];
      const s = sum(this.days().map(d => (this.d[d] || {}).sec || 0)), hour = s > 60 ? (c.voice + c.talk) / s * 3000 : 0;
      return head('Расход на\u00a0Google') + say(big(usd(c.all)), s ? `примерно, за\u00a0${time(s)} разговора` : 'разговоров ещё не\u00a0было')
        + (c.all ? `<div class="z-sg" aria-hidden="true">${P.map(([, v, k]) => v > 0 ? `<i style="--c:var(--${k});flex:${(v / c.all).toFixed(4)}"></i>` : '').join('')}</div>` : '')
        + `<dl class="z-dl">${P.map(([t, v, k]) => `<div><dt><i style="--c:var(--${k})"></i>${t}</dt><dd>${usd(v)}</dd></div>`).join('')}${hour ? `<div class="z-tl"><dt>50\u00a0минут разговора</dt><dd>${usd(hour)}</dd></div>` : ''}</dl>`
        + `<p class="z-nt">По\u00a0счётчику Google и\u00a0<a href="${PRICE.src}" target="_blank" rel="noopener noreferrer">ценам</a> на\u00a0${PRICE.at.replace(/ /g, NB)}. ${c.no.size ? `Без ${esc([...c.no].join(', '))}: цены здесь ещё нет.` : 'Память\u00a0– это весь разговор, он уходит в\u00a0модель с\u00a0каждым ответом.'}</p>`;
    },
    // ---------- what a month brings and costs ----------
    get lessons() { return this.plan.n === null ? this.real.cost ? this.real.n : GUESS.n : this.plan.n; },
    val(r) { return r.v === null ? this.real.cost || GUESS.google : r.v; },
    // What comes in, what goes out, and what every line makes of it, when there are n lessons and each brings up dollars more. A share of the
    // salaries counts all of the team, a share of the profit what is left after everything else
    month(n = this.lessons, up = 0) {
      const of = new Map(), all = (l, base) => sum(l.map(r => { const x = this.val(r) * base; of.set(r, x); return x; })), rows = (f, u) => this.plan.rows.filter(r => f(r.k) && r.u === u), inn = k => k === 'in', team = k => k === 'team', else_ = k => k !== 'in' && k !== 'team';
      const inc = all(rows(inn, 'les'), n) + all(rows(inn, 'mon'), 1) + n * up, cost = f => all(rows(f, 'mon'), 1) + all(rows(f, 'les'), n) + all(rows(f, 'inc'), inc / 100), pay = cost(team), out = pay + cost(else_) + all(rows(else_, 'pay'), pay / 100), left = inc - out, tax = all(rows(else_, 'pro'), Math.max(0, left) / 100);
      return { inc, out: out + tax, gross: left, left: left - tax, of };
    },
    // Everything goes along a straight line, so two points of it say the rest: what one lesson leaves, from how many lessons on a month is not a
    // loss (0: from the first one, Infinity: never), and at which price it would not be one now
    zero(n = this.lessons) {
      const at = this.month(0).gross, one = this.month(1).gross - at, gives = sum(this.plan.rows.filter(r => r.k === 'in' && r.u === 'les').map(r => this.val(r))), now = this.month(n).gross, more = this.month(n, 1).gross - now;
      return { one, gives, takes: gives - one, n: at >= 0 && one >= 0 ? 0 : one > 0 ? -at / one : Infinity, price: more > 0 ? gives - now / more : 0 };
    },
    noteOf(r) { return r.auto && r.v === null ? this.real.cost ? 'из\u00a0счётчика' : 'прикидка' : r.auto ? `<button type="button" data-act="own-auto">вернуть ${this.real.cost ? 'счётчик' : 'прикидку'}</button>` : r.g ? 'прикидка' : ''; },
    lineHTML(r) {
      const name = esc(r.t || 'строка');
      return `<li class="z-ln"><input class="z-nn" value="${esc(r.t)}" maxlength="60" placeholder="Название" aria-label="Название строки" autocomplete="off" spellcheck="false" enterkeyhint="next"><input class="z-vv" value="${field(this.val(r))}" inputmode="decimal" maxlength="14" aria-label="${name}: сколько" autocomplete="off" enterkeyhint="done"><label class="z-un"><select aria-label="${name}: как считать">${(UNITS[r.k] || Object.keys(UNIT)).map(u => `<option value="${u}"${u === r.u ? ' selected' : ''}>${UNIT[u]}</option>`).join('')}</select></label><span class="z-gs">${this.noteOf(r)}</span><b class="z-am"></b><button class="z-xx" type="button" data-act="own-del" aria-label="Удалить: ${name}" title="Удалить">${IC.x}</button></li>`;
    },
    // the parts of the table; every line on the page holds the row it stands for. at: the row that takes the focus, in: the field of it
    lines(at, field = '.z-nn') {
      const b = $('#z-plan .z-pb'), G = this.gone, all = [];
      this.anew = false;
      b.innerHTML = Object.entries(PART).map(([k, t]) => {
        const l = this.plan.rows.filter(r => r.k === k), li = l.map(r => this.lineHTML(r));
        all.push(...l);
        // what has been thrown away can be taken back from the place where it was
        if (G && G.r.k === k) li.splice(G.at, 0, `<li class="z-bk"><button class="z-lk" type="button" data-act="own-back">Вернуть${G.r.t ? ` «${esc(G.r.t)}»` : ''}</button></li>`);
        return `<section class="z-pt" data-k="${k}" style="--c:var(--z${k === 'in' ? 3 : 4})"><header><h3>${t}</h3><button class="z-ad" type="button" data-act="own-add" data-v="${k}" aria-label="Добавить строку: ${t}" title="Добавить">${IC.plus}</button><b></b><i></i></header><ul>${li.join('')}</ul></section>`;
      }).join('');
      const li = [...b.querySelectorAll('.z-ln')];
      li.forEach((x, i) => { x.row = all[i]; });
      tidy(b); this.total();
      const x = at && li.find(x => x.row === at);
      if (x) x.querySelector(field).focus({ preventScroll: true });
    },
    planHTML() {
      this.scaled = false;
      return `<div class="z-pa">${head('Доходы и\u00a0расходы')}<div class="z-v z-tv"><b class="z-left"></b><span>в\u00a0месяц</span><p class="z-ok" role="status"></p></div><p class="z-tx"></p><div class="z-sl"><label><span>Уроков в\u00a0месяц</span><input class="z-vv" id="z-n" inputmode="numeric" maxlength="9" autocomplete="off" enterkeyhint="done"></label><div class="z-rg"><i><u>ноль</u></i><input type="range" id="z-r" min="0" aria-label="Уроков в месяц"></div><p class="z-fr"></p></div><dl class="z-sm"><div><dt>За\u00a0год</dt><dd data-k="year"></dd></div><div><dt>Остаётся с\u00a0одного урока</dt><dd data-k="one"></dd></div><div><dt>Цена урока без убытка</dt><dd data-k="price"></dd></div></dl><p class="z-nt"></p></div><div class="z-pb"></div>`;
    },
    // the figures after every touch; the fields themselves stay as they are, somebody is typing in them
    total() {
      const e = $('#z-plan'), n = this.lessons, m = this.month(n), z = this.zero(n), at = z.n < 100 ? Math.ceil(z.n) : Math.ceil(z.n / 10) * 10, top = Math.max(m.inc, m.out, 1), put = (x, t) => { if (x.now !== t) x.innerHTML = x.now = t; }, R = $('#z-r'), N = $('#z-n');
      if (!R) return;
      put(e.querySelector('.z-left'), sumOf(m.left));
      put(e.querySelector('.z-tx'), hang(z.n === 0 ? 'В плюсе с первого урока.' : z.n < Infinity ? `Без убытка с ${num(at)} ${at % 10 === 1 && at % 100 !== 11 ? 'урока' : 'уроков'} в месяц${at > 45 ? `, это ${num(Math.ceil(at / 30))} в день` : ''}.` : z.gives ? `Каждый урок пока в минус: приносит ${sumOf(z.gives)}, стоит ${sumOf(z.takes)}.` : 'Доход пока не вписан.'));
      for (const [k, v] of [['year', sumOf(m.left * 12)], ['one', z.gives ? sumOf(z.one) : '–'], ['price', z.price > 0 ? sumOf(Math.ceil(z.price * 100) / 100) : '–']]) put(e.querySelector(`.z-sm [data-k=${k}]`), v);
      for (const li of e.querySelectorAll('.z-ln')) { const f = li.querySelector('.z-vv'); put(li.querySelector('.z-am'), sumOf(m.of.get(li.row) || 0)); put(li.querySelector('.z-gs'), this.noteOf(li.row)); if (li.row.v === null && document.activeElement !== f) f.value = field(this.val(li.row)); }
      for (const s of e.querySelectorAll('.z-pt')) { const x = sum(this.plan.rows.filter(r => r.k === s.dataset.k).map(r => m.of.get(r) || 0)); put(s.querySelector('header b'), sumOf(x)); s.style.setProperty('--p', (x / top).toFixed(4)); }
      // where the number of lessons comes from
      const self = this.real.cost ? num(this.real.n) : num(GUESS.n);
      put(e.querySelector('.z-fr'), this.plan.n !== null ? `<button class="z-lk" type="button" data-act="own-real">${this.real.cost ? 'Вернуть счётчик' : 'Вернуть прикидку'}: ${self}</button>` : this.real.cost ? 'Из\u00a0счётчика за\u00a030\u00a0дней' : 'Прикидка: уроков на\u00a0сайте пока мало');
      put(e.querySelector('.z-nt'), `${this.mine ? 'Меняй любую сумму' : 'Суммы примерные. Нажми на\u00a0любую и\u00a0впиши свою'}, остальное пересчитается само. Доход считается по\u00a0цене урока: оплаты на\u00a0сайте пока нет.${this.mine ? ' <button class="z-lk" type="button" data-act="own-fresh">Вернуть примерные суммы</button>' : ''}`);
      // the scale moves only when the hand is not on it, and only when the figure or the zero point does not sit well on it
      const wide = +R.max, fits = n <= wide * 0.92 && n >= wide * 0.04 && !(z.n > wide && z.n < n * 14);
      if (!this.hold && !(this.scaled && fits)) { this.scaled = true; const far = Math.max(1000, n * 1.6, z.n < Infinity ? Math.min(z.n * 1.5, n * 20 + 20000) : 0), k = 10 ** Math.floor(Math.log10(far)), max = Math.ceil(far / k * 2) / 2 * k; R.max = max; R.step = max <= 2000 ? 10 : max <= 20000 ? 50 : k / 20; }
      if (document.activeElement !== N) N.value = field(n);
      if (+R.value !== n) R.value = n;
      const w = R.parentElement; w.style.setProperty('--x', Math.min(1, n / R.max).toFixed(4)); w.style.setProperty('--at', Math.min(1, z.n / R.max).toFixed(4)); w.classList.toggle('z-no-at', !(z.n > 0 && z.n <= R.max));
    },
    // it is kept by itself, a moment after the last touch. What has not been taken by the server stays due: nothing that was typed is lost
    keep() {
      this.due = {};
      if (!this.mine) { this.mine = true; this.total(); }
      clearTimeout(this.wait); this.wait = setTimeout(() => this.send(), 700);
    },
    async send(last) {
      clearTimeout(this.wait); this.wait = 0;
      const due = this.due;
      if (!due) return;
      const r = await Acc.call('numbers', { plan: this.plan }, last), b = S.screen === 'owner' && $('#z-plan .z-ok');
      if (!r.err && this.due === due) this.due = null;
      if (r.err === 'confirm') return b && this.prove(r);
      if (b) { b.textContent = r.err ? 'Нет связи, сохраню позже' : 'Сохранено'; b.classList.add('z-on'); clearTimeout(this.said); if (!r.err) this.said = setTimeout(() => b.classList.remove('z-on'), 1600); }
      if (r.err === 'net' && this.due && !this.wait) this.wait = setTimeout(() => this.send(), 5000);
    },
    lessHTML() {
      const g = this.sum('on-g'), ge = this.sum('fin-g'), on = this.sum('on'), l = this.sum('less'), e = Math.max(0, l - this.sum('left')), again = this.sum('again'), tests = this.sum('check') + this.sum('exam'), of = (a, b) => `${num(Math.min(a, b))} из\u00a0${num(b)}`;
      return head('Уроки') + say(big(g + on ? pct(Math.min(ge, g) + Math.min(e, on), g + on) : '0'), g + on ? 'доведены до\u00a0конца' : 'уроков ещё не\u00a0было')
        + rows([['Бесплатные', share(ge, g), of(ge, g)], ['Уроки курса', share(e, on), of(e, on)]], 'z3')
        + `<dl class="z-dl"><div><dt>Вернулись после обрыва</dt><dd>${num(again)}</dd></div><div><dt>Проверки и\u00a0экзамены</dt><dd>${num(tests)}</dd></div></dl>`;
    },
    badHTML() {
      const l = Object.keys(WHY).map(k => [WHY[k], this.sum(k)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]), n = sum(l.map(x => x[1])), on = this.sum('on-g') + this.sum('on'), top = l.length ? l[0][1] : 1;
      return head('Обрывы и\u00a0отказы') + say(big(num(n)), n ? `на\u00a0${num(on)}\u00a0${many(on, ['урок', 'урока', 'уроков'])}` : on ? 'всё спокойно' : 'пока нечему обрываться') + (n ? rows(l.slice(0, 6).map(([t, v]) => [t, v / top, num(v)]), 'z4') : '');
    },

    // ---------- the students ----------
    people(whole) {
      const e = $('#z-who');
      if (!e) return;
      const l = this.list, row = p => `<li><span class="z-nm"><b>${esc(p.name || 'Без имени')}</b><i>${esc(p.mail || 'вход без почты')}</i></span><span class="z-lv">${esc(p.level && p.level !== '?' ? p.level : '–')}</span><span class="z-a">${num(p.less)}<i> ${many(p.less, ['урок', 'урока', 'уроков'])}</i></span><span class="z-b">${num(p.min)}<i> мин</i></span><span class="z-c">${num(p.words)}</span><span class="z-c">${num(p.hw)}</span><span class="z-c">${ago(p.at)}</span><span class="z-s">${ago(p.seen)}</span></li>`;
      if (whole) e.innerHTML = head('Ученики', pick('own-s', SORT, this.sort, 'Порядок')) + `<div class="z-fn"><label class="z-in">${svgFind}<input id="z-q" type="search" placeholder="Имя или почта" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="Найти ученика" value="${esc(this.q)}"></label><button class="z-bt" type="button" data-act="own-csv">${IC.down}<span><i>Таблица </i>CSV</span></button></div><div class="z-ls"></div>`;
      const b = e.querySelector('.z-ls');
      b.innerHTML = l.length ? `<div class="z-lh" aria-hidden="true"><span>Ученик</span><span>Уровень</span><span>Уроки</span><span>Минуты</span><span>Слова</span><span>Задания</span><span>Регистрация</span><span>Был на\u00a0сайте</span></div><ul>${l.map(row).join('')}</ul>${l.length < this.n ? `<button class="z-bt" type="button" data-act="own-more">Показать ещё</button>` : ''}` : `<p class="z-no">${this.q ? 'Никого не\u00a0нашлось' : 'Здесь появятся ученики, как только кто-то создаст аккаунт'}</p>`;
      for (const x of e.querySelectorAll('[data-act=own-s]')) x.setAttribute('aria-pressed', String(x.dataset.v === this.sort));
    },
    async find(more) {
      const run = this.who = {}, r = await Acc.call('numbers', { who: { sort: this.sort, q: this.q, from: more ? this.list.length : 0 } });
      if (this.who !== run || S.screen !== 'owner' || r.err) return r.err === 'net' && noNet();
      this.list = more ? [...this.list, ...r.list] : r.list; this.n = r.n;
      this.people();
    },
    async csv(b) {
      const all = [];
      b.disabled = true;
      for (let from = 0; from < 20000; from += 500) { const r = await Acc.call('numbers', { who: { sort: 'at', from, size: 500 } }); if (r.err) { b.disabled = false; return noNet(); } all.push(...r.list); if (all.length >= r.n || !r.list.length) break; }
      // a name that begins like a formula must not become one in a table
      const cell = x => { const s = String(x ?? ''), v = /^[=+\-@\t\r]/.test(s) ? "'" + s : s; return `"${v.replace(/"/g, '""')}"`; }, date = t => new Date(t).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
      const text = '\ufeff' + [['Имя', 'Почта', 'Уровень', 'Уроки', 'Минуты', 'Слова', 'Задания', 'Возраст', 'Регистрация', 'Последний визит'], ...all.map(p => [p.name, p.mail, p.level, p.less, p.min, p.words, p.hw, p.age || '', date(p.at), date(p.seen)])].map(r => r.map(cell).join(';')).join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = `studella-${iso(Date.now())}.csv`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      b.disabled = false;
    },

    // ---------- what is pressed ----------
    async again(days) {
      const run = this.run = {}, m = $('#z-m');
      m.classList.add('z-wt');
      const r = await Acc.call('numbers', { days: Math.max(30, days * 2) });
      if (this.run !== run || S.screen !== 'owner') return;
      m.classList.remove('z-wt');
      if (r.err) return r.err === 'confirm' ? this.prove(r) : noNet();
      this.span = days; store.set('num', days);
      this.took(r); this.draw();
    },
    // what the place under the hand says
    tip(p, i) {
      const l = this.cols, t = p.querySelector('.z-tp'), c = p.querySelectorAll('.z-cl s');
      for (const x of c) x.classList.toggle('z-me', +x.dataset.i === i);
      p.classList.toggle('z-on', i >= 0);
      if (i < 0 || !l[i]) return;
      p.at = i;
      t.innerHTML = `<b>${num(l[i].v)}</b> ${many(Math.round(l[i].v), BY[this.by][2])}<small>${esc(l[i].t)}</small>`;
      const a = c[i].getBoundingClientRect(), b = p.getBoundingClientRect(), w = t.offsetWidth, x = Math.max(0, Math.min(b.width - w, a.left + a.width / 2 - b.left - w / 2)), h = parseFloat(c[i].style.getPropertyValue('--h')) * a.height;
      t.style.transform = `translate3d(${x.toFixed(1)}px,${Math.max(-8, a.bottom - b.top - h - t.offsetHeight - 10).toFixed(1)}px,0)`;
    }
  };
  ACT['own-d'] = (b, v) => { if (+v !== O.span) O.again(+v); };
  const days = focus => { const e = $('#z-days'); e.innerHTML = O.daysHTML(); tidy(e); const x = e.querySelector(focus); if (x) x.focus({ preventScroll: true }); };
  ACT['own-by'] = (b, v) => { O.by = v; days(`[data-v=${v}]`); };
  ACT['own-tab'] = () => { O.tab = !O.tab; days('[data-act=own-tab]'); };
  ACT['own-s'] = (b, v) => { O.sort = v; for (const x of document.querySelectorAll('[data-act=own-s]')) x.setAttribute('aria-pressed', String(x.dataset.v === v)); O.find(); };
  ACT['own-more'] = b => { b.disabled = true; O.find(true); };
  ACT['own-csv'] = b => { O.csv(b); };
  // ---- the table of a month: every word and figure is typed over in its place ----
  const rowOf = e => (e.closest('.z-ln') || {}).row;
  // a new line comes right under the head it was asked for at
  ACT['own-add'] = (b, k) => { const r = { k, t: '', v: 0, u: 'mon' }, i = O.plan.rows.findIndex(x => x.k === k); O.gone = null; O.plan.rows.splice(i < 0 ? O.plan.rows.length : i, 0, r); O.lines(r); O.keep(); };
  ACT['own-del'] = b => { const r = rowOf(b), i = O.plan.rows.indexOf(r); O.gone = { r, i, at: O.plan.rows.slice(0, i).filter(x => x.k === r.k).length }; O.plan.rows.splice(i, 1); O.lines(); $('[data-act=own-back]').focus({ preventScroll: true }); O.keep(); };
  ACT['own-back'] = () => { const { r, i } = O.gone; O.gone = null; O.plan.rows.splice(i, 0, r); O.lines(r); O.keep(); };
  ACT['own-auto'] = b => { const r = rowOf(b); r.v = null; O.lines(r, '.z-vv'); O.keep(); };
  ACT['own-real'] = () => { O.plan.n = null; O.total(); O.keep(); };
  // the way back to the guesses takes the owner's own sums away, so it asks once more
  ACT['own-fresh'] = async b => {
    if (!b.classList.contains('z-sure')) { b.classList.add('z-sure'); b.textContent = 'Точно? Твои суммы пропадут'; setTimeout(() => { if (b.isConnected) { b.classList.remove('z-sure'); b.textContent = 'Вернуть примерные суммы'; } }, 4000); return; }
    clearTimeout(O.wait); O.wait = 0;
    const r = await Acc.call('numbers', { plan: null });
    if (r.err) { if (O.due) O.keep(); return r.err === 'confirm' ? O.prove(r) : noNet(); }
    O.due = O.gone = null; O.took({ ...O.last, plan: null }); O.lines();
  };
  const plan = f => e => { if (S.screen === 'owner' && e.target.closest && e.target.closest('#z-plan')) f(e.target, e); };
  document.addEventListener('input', plan(t => {
    const r = rowOf(t);
    if (t.id === 'z-r') { O.hold = true; O.plan.n = +t.value; } else if (t.id === 'z-n') O.plan.n = Math.min(1e6, Math.round(typed(t.value)));
    else if (t.classList.contains('z-nn')) r.t = t.value.trim();
    else if (t.classList.contains('z-vv')) { r.v = typed(t.value); delete r.g; } else return;
    O.total(); O.keep();
  }));
  document.addEventListener('change', plan(t => {
    if (t.id === 'z-r') { O.hold = false; O.total(); }
    if (t.tagName === 'SELECT') { const r = rowOf(t); r.u = t.value; delete r.g; O.total(); O.keep(); }
  }));
  // a field shows its bare figure while it is being changed
  document.addEventListener('focusin', plan(t => { if (t.classList.contains('z-vv')) { t.value = t.value.replace(/[\s\u00a0]/g, ''); t.select(); } }));
  document.addEventListener('focusout', plan(t => {
    const r = rowOf(t), li = t.closest('.z-ln');
    if (t.classList.contains('z-vv')) t.value = field(r ? O.val(r) : O.lessons);
    // a new line that has stayed empty goes again
    if (r && !r.t && !r.v && !r.auto) setTimeout(() => { const i = O.plan.rows.indexOf(r); if (i < 0 || !li.isConnected || li.contains(document.activeElement)) return; O.plan.rows.splice(i, 1); li.remove(); O.keep(); }, 0);
  }));
  // Enter goes on, the arrows make a figure larger or smaller by a step of its own size
  document.addEventListener('keydown', plan((t, e) => {
    if (e.key === 'Enter' && t.tagName === 'INPUT') { e.preventDefault(); if (t.classList.contains('z-nn')) t.closest('.z-ln').querySelector('.z-vv').focus(); else t.blur(); }
    if (!/^Arrow(?:Up|Down)$/.test(e.key) || !t.classList.contains('z-vv')) return;
    e.preventDefault();
    const v = typed(t.value), k = v < 20 ? t.id === 'z-n' ? 1 : 0.5 : v < 100 ? 5 : v < 1000 ? 50 : 100;
    t.value = String(Math.max(0, v + (e.key === 'ArrowUp' ? k : -k))).replace('.', ',');
    t.dispatchEvent(new Event('input', { bubbles: true }));
  }));
  // what has just been typed is not lost with the page
  document.addEventListener('visibilitychange', () => { if (document.hidden) O.send(true); });
  let t = 0;
  document.addEventListener('input', e => { if (e.target.id !== 'z-q') return; O.q = e.target.value.trim(); clearTimeout(t); t = setTimeout(() => O.find(), 320); });
  const over = e => { const p = e.target.closest && e.target.closest('.z-pl'); if (!p) return; const r = p.querySelector('.z-cl').getBoundingClientRect(), n = O.cols.length, i = Math.floor((e.clientX - r.left) / r.width * n); O.tip(p, i >= 0 && i < n ? i : -1); };
  document.addEventListener('pointermove', over); document.addEventListener('pointerdown', over);
  document.addEventListener('pointerout', e => { const p = e.target.closest && e.target.closest('.z-pl'); if (p && e.pointerType === 'mouse' && !p.contains(e.relatedTarget)) O.tip(p, -1); });
  document.addEventListener('focusout', e => { if (e.target.classList && e.target.classList.contains('z-pl')) O.tip(e.target, -1); });
  document.addEventListener('keydown', e => { const p = e.target.classList && e.target.classList.contains('z-pl') ? e.target : null, k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!p || !k) return; e.preventDefault(); const n = O.cols.length; O.tip(p, Math.max(0, Math.min(n - 1, (p.at === undefined ? k > 0 ? -1 : n : p.at) + k))); });
  // whoever comes back to the page after a while sees the numbers of now
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.screen === 'owner' && Date.now() - O.at > 60000) O.again(O.span); });
  return O;
})();
