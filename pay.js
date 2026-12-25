'use strict';
// What is paid for: the pages that wait for it, and the cash desk. The server decides (pay.js there): it says with the account what is
// open, how many lessons are left and what they cost. As long as it says nothing about it (Acc.me.pay), there is no payment,
// and nothing of this is seen.
// a day whose number and month stay on one line
const payDay = t => fmtDate(t).replace(' ', '\u00a0');
const Pay = {
  // the pages that open with the lessons
  PART: ['work', 'words', 'stat'],
  pick: '', busy: false, was: null, yes: false,
  get me() { return inside() && Acc.me && Acc.me.pay || null; },
  get shut() { const p = this.me; return !!p && !p.open; },
  get left() { const p = this.me; return p ? p.left : Infinity; },
  // the first lesson is a present and stands before everything else
  get first() { return !S.trial; },
  closed(s) { return this.shut && this.PART.includes(s); },
  // what leads into a closed page from outside of it comes to the cash desk; true: it is taken care of
  bar(rep) { if (!this.shut || (rep && rep.trial)) return false; if (this.first) Cab.open('work'); else Cab.open('pay'); return true; },
  // before a lesson
  need() { if (!this.me || this.left > 0) return false; Cab.open('pay'); return true; },
  word(x) { return this.me && !this.first && this.left < 1 ? 'Выбрать уроки' : x; },
  // how many lessons there are, for the line under the lesson
  note(x) { return this.me && !this.first && this.left > 0 ? `${x}. ${this.left === 1 ? 'Остался' : 'Осталось'}\u00a0${this.left}\u00a0${LESSONS(this.left)}` : x; },
  money: c => (c / 100).toFixed(2).replace('.', ',').replace(/,00$/, '') + '\u00a0€',

  // ---------- a page that is closed ----------
  // Nothing of the student is drawn on it: a picture of a lock, what is there, and the way to open it
  page(s) {
    const SAY = {
      work: ['Задания|после урока', 'Домашнее задание по\u00a0твоим ошибкам входит в\u00a0каждый урок'],
      words: ['Словарь|вместе с\u00a0уроками', 'Слова с\u00a0уроков, темы и\u00a0повторение по\u00a0дням'],
      stat: ['Статистика|вместе с\u00a0уроками', 'Точность, навыки и\u00a0время после каждого урока']
    }[s], KEEP = { work: 'Задания', words: 'Твой словарь', stat: 'Твоя статистика' }[s], first = this.first, had = this.me && this.me.had;
    return {
      at: '', start() {}, html: () => '',
      light: () => ({ h: had && !first ? `${KEEP}|${s === 'work' ? 'сохранены' : s === 'stat' ? 'сохранена' : 'сохранён'}` : SAY[0], a: first ? 'Начни с\u00a0первого урока: он бесплатный и\u00a0идёт 10\u00a0минут' : had ? 'Всё откроется сразу после оплаты' : SAY[1], show: 'glass', glass: LOCKED, full: true, b: [first ? { x: 'Начать урок', act: 'start' } : { x: 'Выбрать уроки', act: 'cab', v: 'pay' }] })
    };
  },
  // a tile of the first page that leads to a closed one: its name and a lock, without the figure
  tile(id, name, o) {
    const to = { hw: 'work', test: 'work', 'wd-go': 'words' }[o.act] || (o.act === 'cab' && o.v);
    if (!this.closed(to)) return '';
    return `<section class="ds-t py-t" data-c="${id}"><h2>${name}</h2><button class="ds-b" type="button" data-act="cab" data-v="${this.first ? to : 'pay'}" aria-label="${name}: откроется вместе с уроками"><i aria-hidden="true">${IC.lock}</i></button><p class="ds-s">${{ row: 'Дни занятий подряд', work: 'После каждого урока', weak: 'По\u00a0твоим ошибкам', new: 'Слова по\u00a0темам', rep: 'Слова в\u00a0нужный день', stat: 'После каждого урока', day: 'Минуты английского' }[id === 'work' && to === 'stat' ? 'day' : id] || ''}</p></section>`;
  },

  // ---------- the cash desk ----------
  async go(b) {
    if (this.busy) return;
    // the server sells nothing without it either
    if (!this.yes) { const y = $('.py-y'); if (!y) return; y.classList.remove('ask'); void y.offsetWidth; y.classList.add('ask'); return y.querySelector('input').focus({ preventScroll: true }); }
    this.busy = true; b.disabled = true;
    const r = await Acc.call('pay/start', { plan: this.plan().id, yes: true });
    this.busy = false;
    if (b.isConnected) b.disabled = false;
    // the card is typed on the page of Stripe; nothing else is opened from here
    if (r.url) { let u = null; try { u = new URL(r.url); } catch {} if (!u || u.origin !== 'https://checkout.stripe.com') return this.fail(''); try { sessionStorage.setItem('live.paid', String(Date.now())); } catch {} return void location.assign(u.href); }
    // the last payment was found only now: it is shown, and nothing is sold once more
    if (r.err === 'have') { hideVeil(); await Acc.sync(); const x = this.news(); return x ? Won.win(x) : void (Cab.s === 'pay' && renewPage()); }
    if (r.test) { this.ask = r.test; const x = this.plan(); return void openVeil(sheet('dialog', 'Пробная касса', `Здесь деньги не\u00a0списываются. На\u00a0этом месте откроется страница банка: ${this.money(x.cost)}.`, '<button class="btn wide" type="button" data-act="pay-yes">Оплата прошла</button><button class="btn glass wide" type="button" data-act="pay-no">Банк отказал</button>')); }
    this.fail(r.err);
  },
  fail(err) {
    const [h, a] = { net: ['Нет соединения', 'Проверь интернет и\u00a0попробуй ещё раз.'], busy: ['Касса не\u00a0отвечает', 'Попробуй ещё раз через минуту. Если оплата уже прошла, она засчитается сама.'], off: ['Оплата сейчас закрыта', 'Деньги не\u00a0списались. Попробуй позже.'], often: ['Слишком много попыток', 'Деньги не\u00a0списались. Попробуй завтра или напиши\u00a0нам.'] }[err] || ['Оплата не\u00a0прошла', 'Деньги не\u00a0списались. Попробуй ещё раз или\u00a0возьми другую карту.'];
    openVeil(sheet('alertdialog', h, a, '<button class="btn wide" type="button" data-act="sheet-close">Понятно</button>'));
  },
  // Back from the window (#paid), or something is open: the server asks the cash desk itself. Whether it has been paid is only what it says then
  looked: 0, back: false,
  returned() { this.back = true; Won.x = null; Won.late = false; Cab.open('paid'); setTimeout(() => this.look()); },
  // a purchase of this hour that has not been shown here yet
  news() { const x = this.me && this.me.list && this.me.list[0]; return x && x.fresh && !x.bank && x.gone < x.n && store.get('won', '') !== x.id ? x : null; },
  async look() {
    if (!this.me || this.looking || !(this.me.check || this.back)) return;
    let at = 0; try { at = Number(sessionStorage.getItem('live.paid')) || 0; sessionStorage.removeItem('live.paid'); } catch {}
    const paid = this.back, was = this.me.left, wait = paid || Date.now() - at < 1800000;
    if (!wait && Date.now() - this.looked < 60000) return;
    const from = this.looked = Date.now();
    this.looking = true;
    // What this browser remembers is older than the payment, so the server is always asked first. Its message from the cash desk may have
    // been here before the student: then nothing is open any more, and the lessons are there
    let got = null;
    for (let i = 0; i < (paid ? 10 : wait ? 2 : 1); i++) {
      if (i) await new Promise(r => setTimeout(r, 2500));
      const r = await Acc.call('pay/check', {}), p = this.me;
      got = r.ok && this.news();
      if (got || !p || (r.ok && !p.check)) break;
    }
    // the words that it is being looked at are read, not only seen to flicker
    if (paid && Date.now() - from < 900) await new Promise(r => setTimeout(r, 900 - Date.now() + from));
    this.looking = this.back = false;
    if (got && (Cab.s === 'paid' || Cab.s === 'pay')) return Won.win(got);
    if (Cab.s === 'paid' && !Won.x) { if (!this.me || !this.me.check) Cab.open(this.me ? 'pay' : 'today'); else if (!Won.late) { Won.late = true; Won.rest(); Cab.paint(); this.later(); } }
    else if (this.me && this.me.left > was && Cab.s === 'pay') renewPage();
  },
  // the bank takes its time: it is asked now and then while the window is open
  async later(n = 0) {
    await new Promise(r => setTimeout(r, 10000));
    if (Cab.s !== 'paid' || !Won.late || n > 60) return;
    if (!document.hidden) await Acc.call('pay/check', {});
    const x = this.news();
    if (Cab.s === 'paid' && Won.late) x ? Won.win(x) : this.later(n + 1);
  },
  async done() {
    const r = await Acc.call('pay/test', { id: this.ask });
    hideVeil();
    if (!r.ok) return this.fail(r.err);
    Won.win(this.me.list[0]);
    prepSoon();
  },

  // ---------- what has been bought ----------
  // the sum of some lessons of a purchase
  sum(x, n) { return this.money(x.cost / x.n * n); },
  // Lessons that have been held say how fast they go: the day when those that are left will be over. Two weeks at least are looked at
  until() {
    const l = S.history.filter(h => !h.trial && Date.now() - h.at < 28 * 864e5), days = l.length && Math.max(14, Math.min(28, (Date.now() - Math.min(...l.map(h => h.at))) / 864e5));
    return l.length > 1 && this.left > 0 ? Date.now() + this.left * days / l.length * 864e5 : 0;
  },
  // the lessons that are the first to be over: how many, after which day, and is it near
  over() {
    const l = this.me ? this.me.list.filter(x => x.left && x.end).sort((a, b) => a.end - b.end) : [];
    return l.length ? { at: l[0].end, n: l[0].left, near: l[0].end - Date.now() < 30 * 864e5 } : null;
  },
  // the tile of the profile (me.js)
  tile0: {
    h: 'Уроки', top: () => Pay.me.list.length ? '<button type="button" data-act="pay-list">Покупки</button>' : '',
    html() {
      const p = Pay.me, n = p.left, on = p.list.filter(x => x.left), all = on.reduce((k, x) => k + x.n - x.gone - x.hold - x.lost, 0), last = Pay.until(), free = Pay.first, end = Pay.over();
      const say = free ? 'Первый урок бесплатный, он идёт 10\u00a0минут' : end && (end.near || last > end.at) ? `${end.n < n ? `${end.n} из\u00a0них ${nWord(end.n, 'сгорит', 'сгорят', 'сгорят')}` : n > 1 ? 'Сгорят' : 'Сгорит'} после\u00a0${payDay(end.at)}, успей пройти` : n > 1 ? [last && `В\u00a0твоём темпе хватит до\u00a0${payDay(last)}`, end && `Действуют до\u00a0${payDay(end.at)}`].filter(Boolean).join('. ') : n ? `Пора пополнить${last ? `: урок закончится к\u00a0${payDay(last)}` : ', чтобы не\u00a0прерываться'}${end ? `. Действует до\u00a0${payDay(end.at)}` : ''}` : p.tail ? `Задания и\u00a0словарь открыты до\u00a0${payDay(p.tail)}` : p.had ? 'Задания и\u00a0словарь сохранены и\u00a0откроются сразу после оплаты' : `${Pay.money(p.offer[0].cost / p.offer[0].n)} за\u00a0урок, пакеты от\u00a0${p.offer[0].n}\u00a0уроков`;
      return `<p class="mt-v"><b>${n}</b><span>${nWord(n, 'урок остался', 'урока осталось', 'уроков осталось')}</span></p>${n && all <= 24 ? `<p class="py-k" aria-hidden="true">${Array.from({ length: all }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</p>` : ''}<p class="mt-n">${say}</p>
        <button class="py-m${n < 2 ? ' on' : ''}" type="button" data-act="${free ? 'start' : 'pay-see'}"><span>${free ? 'Начать урок' : p.had ? 'Пополнить' : 'Выбрать уроки'}</span>${IC.arrow}</button>`;
    }
  },
  // the list of purchases, and the way to get the money back for what has not been held
  bills() {
    const row = x => {
      const used = x.n - x.left - x.hold - x.gone - x.lost, now = x.bank ? 'Оплату оспаривает банк' : x.gone === x.n ? 'Деньги возвращены' : [used && `${nWord(used, 'Пройден', 'Пройдено', 'Пройдено')}\u00a0${used}`, x.left && `${nWord(x.left, 'остался', 'осталось', 'осталось')}\u00a0${x.left}${x.end ? ` до\u00a0${payDay(x.end)}` : ''}`, x.lost && `${nWord(x.lost, 'сгорел', 'сгорело', 'сгорело')}\u00a0${x.lost}`, x.gone && `${nWord(x.gone, 'возвращён', 'возвращено', 'возвращено')}\u00a0${x.gone}`, x.hold && `возвращаем ${this.sum(x, x.hold)}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase());
      return `<li><p><b>${x.n} ${LESSONS(x.n)}</b><b>${this.money(x.cost)}</b></p><p><span>${payDay(x.at)}</span><span>${now}</span></p>${x.back ? `<button type="button" data-act="pay-undo" data-v="${x.id}">Вернуть деньги<span>до\u00a0${payDay(x.till)}</span></button>` : ''}</li>`;
    };
    openVeil(`<div class="sheet chg py-b" role="dialog" aria-modal="true" aria-labelledby="shh"><header class="chg-t"><h3 id="shh">Покупки</h3><button class="ib" type="button" data-act="sheet-close" aria-label="Закрыть">${IC.x}</button></header><ul>${this.me.list.map(row).join('')}</ul><p class="py-f">За\u00a0непройденные уроки можно вернуть деньги в\u00a0течение 14\u00a0дней после покупки. Позже <a href="#contact">напиши нам</a>.</p></div>`);
  },
  // n: what is shown is what is sent; when a lesson has begun meanwhile, the server says so and it is asked once more
  undo(id, more = '') {
    const x = this.me.list.find(x => x.id === id), used = x ? x.n - x.left - x.hold - x.gone - x.lost : 0;
    if (!x || !x.back) return this.bills();
    this.said = x.left;
    openVeil(sheet('alertdialog', `Вернуть ${this.sum(x, x.left)}?`, `${more}Это деньги за\u00a0${x.left} ${nWord(x.left, 'непройденный урок', 'непройденных урока', 'непройденных уроков')}, ${x.left > 1 ? 'они' : 'он'} сразу ${x.left > 1 ? 'исчезнут' : 'исчезнет'} со\u00a0счёта.${used ? ` За\u00a0${used > 1 ? 'пройденные' : 'пройденный'} деньги не\u00a0возвращаются.` : ''}`, `<button class="btn wide" type="button" data-act="pay-undo-yes" data-v="${x.id}">Отказаться и\u00a0вернуть деньги</button><button class="btn glass wide" type="button" data-act="sheet-close">Оставить уроки</button>`));
  },
  async giveBack(b, id) {
    const x = this.me && this.me.list.find(x => x.id === id);
    if (!x || this.busy) return;
    this.busy = true; b.disabled = true;
    const n = this.said, r = await Acc.call('pay/undo', { id, n });
    this.busy = false;
    if (r.err === 'other') return this.undo(id, 'Число уроков изменилось. ');
    const [h, a] = r.ok ? r.wait ? ['Отказ принят', `Stripe сейчас не\u00a0отвечает. Мы отправим ${this.sum(x, n)} сами, нажимать ещё раз не\u00a0нужно.`] : ['Деньги возвращаются', `${this.sum(x, n)} придут на\u00a0ту\u00a0же карту, обычно за\u00a05–10 рабочих дней. Срок зависит от\u00a0банка.`]
      : { net: ['Нет соединения', 'Проверь интернет и\u00a0попробуй ещё раз.'], bank: ['Вернуть не\u00a0получилось', 'Уроки остались на\u00a0счёте. Попробуй завтра или напиши\u00a0нам.'], late: ['Прошло больше 14\u00a0дней', 'Напиши\u00a0нам, и\u00a0мы разберёмся.'], none: ['Возвращать нечего', 'Все уроки этой покупки уже пройдены или возвращены.'] }[r.err] || ['Не\u00a0получилось', 'Уроки остались на\u00a0счёте. Попробуй ещё раз через минуту.'];
    openVeil(sheet('alertdialog', h, a, '<button class="btn wide" type="button" data-act="sheet-close">Понятно</button>'));
  },
  plan() { const l = this.me.offer; return l.find(x => x.id === this.pick) || l[1] || l[0]; },

  // Closed again: the server gives nothing of it out any more, and what lies in this browser goes too. It is all kept there, and it
  // refuses to delete or change what a closed page does not see; after a payment it sends everything anew
  clear() {
    const list = S.history.filter(h => h.trial);
    if (Acc.how || !this.me.had || !(S.dict.length || S.notes.length || S.past.length || list.length < S.history.length)) return;
    Object.assign(S, { dict: [], notes: [], verbs: {}, past: [], days: {}, play: {}, packs: {}, history: list });
    for (const n of Object.keys(Acc.sums)) if (/^(?:dict|note|verb|past|day|play|less)\|/.test(n)) delete Acc.sums[n];
    Acc.keep(); save();
  },
  // the account has changed: what is open now is shown as open, on every page
  sync() {
    const p = this.me, k = p ? `${p.open}${p.left}${S.trial}` : '';
    document.documentElement.toggleAttribute('data-shut', this.shut);
    if (this.shut) this.clear();
    if (this.was !== null && this.was !== k && Cab.s && Cab.s !== 'paid' && $('.cab') && !S.L && this.was.startsWith('true') !== k.startsWith('true')) {
      // what has just been shut is not looked at any longer. The light may stand among it: it is taken out first
      if (Cab.s !== 'me') { Cab.back(); $('#cb-main').innerHTML = ''; }
      renewPage();
    }
    this.was = k;
    if (Cab.s === 'me' && typeof Me !== 'undefined') Me.redo('les');
    if (p && (p.check || this.back)) this.look();
  }
};
const LESSONS = n => nWord(n, 'урок', 'урока', 'уроков');
const LOCKED = ['lock', c => { c.scale(7, 7); c.translate(-12, -12); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.roundRect(5.6, 10.6, 12.8, 9.2, 2.6); c.fill(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(8.3, 11); c.lineTo(8.3, 8.4); c.arc(12, 8.4, 3.7, Math.PI, 0); c.lineTo(15.7, 11); c.stroke(); }, ''];

// The number of the lessons as a thing of glass
const PACK_SIGN = n => ['n' + n, c => { c.font = `500 ${n > 9 ? 150 : 190}px Studella`; c.letterSpacing = '-8px'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(n); c.fillText(n, -3, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }, String(n)];

// The page of the lessons that are paid for: what there is on the light, what can be taken beside it
const Till = {
  name: 'Оплата', of: 'me', at: '',
  start() { Pay.yes = false; },
  light() {
    const p = Pay.me;
    if (!p) return { h: 'Уроки', show: 'ball', b: [] };
    const x = Pay.plan(), each = `${Pay.money(x.cost / x.n)} за\u00a0урок`, a = `${each}${p.left ? `, на\u00a0счёте ещё\u00a0${p.left}` : ''}`;
    // one thing shines on the page: what is chosen, and its price. On a computer it is the light itself, on a phone the card in the middle
    if (Cab.wide) return { h: `${x.n} ${LESSONS(x.n)}|${Pay.money(x.cost)}`, a, show: 'glass', glass: PACK_SIGN(x.n), fit: 1.3, b: [] };
    return { h: this.say(p), a, show: 'none', b: [] };
  },
  say: p => p.had ? 'Продолжим|говорить?' : 'Хватит молчать|по-английски',
  // a phone: the cards go sideways, and the one in the middle is the one that is taken
  laid() {
    const box = $('.py-l');
    if (!box || Cab.wide) return;
    const l = [...box.children], to = (x, smooth) => box.scrollTo({ left: x.offsetLeft + x.offsetWidth / 2 - box.clientWidth / 2, behavior: smooth && !calmNow ? 'smooth' : 'instant' });
    let wait = 0;
    const look = () => {
      wait = 0;
      const m = box.scrollLeft + box.clientWidth / 2;
      let best = null, far = 1e9;
      for (const x of l) { const d = (x.offsetLeft + x.offsetWidth / 2 - m) / x.offsetWidth; x.style.setProperty('--d', Math.max(-1, Math.min(1, d)).toFixed(3)); if (Math.abs(d) < far) { far = Math.abs(d); best = x; } }
      if (best && best.dataset.v !== Pay.plan().id) this.take(best.dataset.v);
    };
    to(l.find(x => x.dataset.v === Pay.plan().id) || l[0]); look();
    box.addEventListener('scroll', () => { wait = wait || requestAnimationFrame(look); }, { passive: true });
    this.to = v => to(l.find(x => x.dataset.v === v), true);
  },
  to: null,
  take(v) {
    Pay.pick = v;
    const x = Pay.plan();
    for (const o of document.querySelectorAll('#py [data-act=pay-pick]')) o.setAttribute('aria-checked', String(o.dataset.v === x.id));
    for (const b of document.querySelectorAll('.py-go>span')) b.textContent = `Взять ${x.n} ${LESSONS(x.n)}`;
    if (Cab.wide) Cab.paint();
  },
  html() {
    const p = Pay.me;
    if (!p) return '';
    const x = Pay.plan(), [h1, h2] = this.say(p).split('|');
    const card = o => `<button class="py-o" type="button" role="radio" aria-checked="${o === x}" aria-label="${o.n} ${LESSONS(o.n)}, ${Pay.money(o.cost)}" data-act="pay-pick" data-v="${o.id}">${Cab.wide ? '' : `<i class="py-0" aria-hidden="true">${o.n}</i><img src="img/card/n${o.n}.webp" alt="" width="660" height="991" decoding="async">`}<span class="py-n">${Cab.wide ? `${o.n} ` : ''}${LESSONS(o.n)}</span><b class="py-c">${Pay.money(o.cost)}</b></button>`;
    const go = `<button class="en-go py-go" type="button" data-act="pay-take"><span>Взять ${x.n} ${LESSONS(x.n)}</span><i>${IC.arrow}</i></button>`;
    const gets = [
      ['<b>50</b> минут', 'Говорите только вы двое', 'Живой разговор голосом, один на\u00a0один. Ни\u00a0группы, ни\u00a0чужих глаз.'],
      ['<span lang="en">I <s>go</s> <em>went</em> home</span>', 'Ошибку слышат сразу', 'Преподаватель поправит и\u00a0даст сказать ещё раз, уже как надо.'],
      ['<span lang="en">to figure out</span>', 'Слова не\u00a0уходят по-английски', 'Они остаются в\u00a0твоём словаре и\u00a0возвращаются, когда почти забыты.'],
      ['<span lang="en">She <u></u> to work</span>', 'Домашнее по\u00a0твоим ошибкам', 'Собрано из\u00a0того, на\u00a0чём споткнулся сегодня. И\u00a0проверено.'],
      ['<b>24/7</b>', 'Урок, когда удобно тебе', 'Преподаватель – ИИ. Он не\u00a0занят, не\u00a0спит и\u00a0помнит, о\u00a0чём вы говорили.']
    ];
    return `<div class="py" id="py">${Cab.wide ? `<h2 class="py-h">${h1}<b>${h2}</b></h2>` : ''}<div class="py-l" role="radiogroup" aria-label="Сколько уроков">${p.offer.map(card).join('')}</div>
      ${Cab.wide ? '' : `<div class="py-d" aria-hidden="true">${p.offer.map(o => `<button type="button" tabindex="-1" aria-checked="${o === x}" data-act="pay-pick" data-v="${o.id}">${o.n}</button>`).join('')}</div>`}
      ${go}
      <ul class="py-g">${gets.map(([v, h, t]) => `<li><p class="py-v" aria-hidden="true">${v}</p><div><h3>${h}</h3><p>${t}</p></div></li>`).join('')}</ul></div>`;
  },
  // The last step before the page of Stripe: what is taken, till when it can be given back, till when it lasts. It is agreed to here
  ask() {
    const p = Pay.me, x = Pay.plan(), d = new Date(), k = d.getDate(), back = Date.now() + 14 * 864e5;
    d.setDate(1); d.setMonth(d.getMonth() + p.term); d.setDate(Math.min(k, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    const row = (a, b) => `<li><span>${a}</span><span>${b}</span></li>`;
    openVeil(`<div class="sheet py-s" role="dialog" aria-modal="true" aria-labelledby="shh"><button class="ib" type="button" data-act="sheet-close" aria-label="Закрыть">${IC.x}</button><h3 id="shh">${x.n} ${LESSONS(x.n)}<b>${Pay.money(x.cost)}</b></h3>
      <ul>${row('Один урок', `50\u00a0минут, ${Pay.money(x.cost / x.n)}`)}${row('Платёж', 'Разовый, без\u00a0подписки')}${row('Передумаешь', `До\u00a0${payDay(back)} вернём за\u00a0непройденные`)}${row('Срок', `До\u00a0${payDay(d.getTime())}. Потом сгорят без\u00a0возврата денег`)}</ul>
      <label class="py-y"><input type="checkbox" id="py-yes"${Pay.yes ? ' checked' : ''}><i aria-hidden="true">${IC.check}</i><span>Начинаю сразу, <a href="#terms">условия</a> подходят</span></label>
      <button class="en-go" id="py-go" type="button" data-act="pay-go"><span>Оплатить ${Pay.money(x.cost)}</span><i>${IC.arrow}</i></button></div>`);
    const y = $('#py-yes');
    y.addEventListener('change', () => { Pay.yes = y.checked; y.closest('.py-y').classList.remove('ask'); });
  }
};

// The window after the page of Stripe: first it looks, then it says that it has been paid. The light turns green for a moment, as it does after a right
// answer in a lesson. It opens by itself only from what the server has said
const PAID_TICK = ['tick', c => { c.scale(7, 7); c.translate(-12, -12); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(5.4, 12.7); c.lineTo(10, 17.2); c.lineTo(18.7, 7.4); c.stroke(); }, ''];
const Won = {
  name: 'Оплата', of: 'me', at: '', x: null, late: false,
  start() {}, html: () => '',
  light() {
    const p = Pay.me, x = this.x;
    if (x && p) return { h: 'Оплата|прошла', a: `${x.n} ${LESSONS(x.n)} за\u00a0${Pay.money(x.cost)}. ${p.left > x.left ? `Всего у\u00a0тебя теперь ${p.left}` : x.end ? `Действуют до\u00a0${payDay(x.end)}` : 'Уже на\u00a0твоём счёте'}`, show: 'glass', glass: PAID_TICK, full: true, b: [{ x: 'Начать урок', act: 'start' }, { x: 'Мои уроки', act: 'cab', v: 'me' }] };
    if (this.late) return { h: 'Банк ещё|проверяет', a: 'Уроки появятся сами. Платить второй раз не\u00a0нужно', show: 'ball', full: true, b: [{ x: 'На\u00a0главную', act: 'cab', v: 'today' }] };
    return { h: 'Проверяю|оплату', a: 'Обычно это несколько секунд', show: 'ball', full: true, b: [] };
  },
  // The light is a file of its own and may still be on its way: what is asked of it waits till it is seen, but not for ever
  lit(fn, ms = 4000) {
    const c = $('.cab'), g = Cab.glow;
    clearTimeout(this.t);
    if (!c || Cab.s !== 'paid') return;
    if (g && g.ok && c.classList.contains('gl')) fn(g); else if (ms > 0 && !c.classList.contains('nogl')) this.t = setTimeout(() => this.lit(fn, ms - 100), 100); else fn(null);
  },
  open() { if (!this.x && !this.late) this.lit(g => { if (g && !this.x && !this.late) g.wait(true); }); },
  rest() { if (Cab.glow) Cab.glow.wait(false); },
  close() { this.rest(); },
  win(x) {
    store.set('won', x.id);
    this.x = x; this.late = false;
    if (Cab.s !== 'paid') Cab.open('paid');
    // the words and the green come together
    this.lit(g => {
      this.rest(); Cab.paint();
      const c = $('.cab');
      c.classList.add('py-ok');
      setTimeout(() => c.classList.remove('py-ok'), 2600);
      if (g) g.flash();
    }, 2500);
    // loaded anew, or come back to, it is the page of the lessons
    try { history.replaceState({ ...history.state, s: 'paid' }, '', location.pathname + location.search + '#pay'); } catch {}
  }
};
Object.assign(LAND, {
  'pay-list'() { Pay.bills(); },
  'pay-undo'(b, v) { Pay.undo(v); },
  'pay-undo-yes'(b, v) { Pay.giveBack(b, v); },
  'pay-pick'(b, v) { Cab.wide || !Till.to ? Till.take(v) : Till.to(v); },
  'pay-take'() { Till.ask(); },
  'pay-go'(b) { Pay.go(b); },
  'pay-yes'(b) { b.disabled = true; Pay.done(); },
  'pay-no'() { Pay.fail(''); },
  'pay-see'() { Cab.open('pay'); },
  'pay-out'() { endLesson('quit'); Cab.open('pay'); }
});
document.addEventListener('acc', () => Pay.sync());
Pay.sync();
