'use strict';
// What is paid for: the pages that wait for it, and the cash desk. The server decides (pay.js there): it says with the account what is
// open, how many lessons are left and what they cost. As long as it says nothing about it (Acc.me.pay), there is no payment,
// and nothing of this is seen.
const Pay = {
  // the pages that open with the lessons
  PART: ['work', 'words', 'stat'],
  pick: '', busy: false, was: null,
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
    this.busy = true; b.disabled = true;
    const r = await Acc.call('pay/start', { plan: this.plan().id });
    this.busy = false;
    if (b.isConnected) b.disabled = false;
    // the card is typed on the page of Stripe; nothing else is opened from here
    if (r.url) { let u = null; try { u = new URL(r.url); } catch {} if (!u || u.origin !== 'https://checkout.stripe.com') return this.fail(''); try { sessionStorage.setItem('live.paid', String(Date.now())); } catch {} return void location.assign(u.href); }
    // the last payment was found only now: it is shown, and nothing is sold once more
    if (r.err === 'have') { await Acc.sync(); Till.fresh = Date.now(); return void (Cab.s === 'pay' && renewPage()); }
    if (r.test) { this.ask = r.test; const x = this.plan(); return void openVeil(sheet('dialog', 'Пробная касса', `Здесь деньги не\u00a0списываются. На\u00a0этом месте откроется страница банка: ${this.money(x.cost)}.`, '<button class="btn wide" type="button" data-act="pay-yes">Оплата прошла</button><button class="btn glass wide" type="button" data-act="pay-no">Банк отказал</button>')); }
    this.fail(r.err);
  },
  fail(err) {
    const [h, a] = { net: ['Нет соединения', 'Проверь интернет и\u00a0попробуй ещё раз.'], busy: ['Касса не\u00a0отвечает', 'Попробуй ещё раз через минуту. Если оплата уже прошла, она засчитается сама.'], off: ['Оплата сейчас закрыта', 'Деньги не\u00a0списались. Попробуй позже.'], often: ['Слишком много попыток', 'Деньги не\u00a0списались. Попробуй завтра или напиши\u00a0нам.'] }[err] || ['Оплата не\u00a0прошла', 'Деньги не\u00a0списались. Попробуй ещё раз или\u00a0возьми другую карту.'];
    openVeil(sheet('alertdialog', h, a, '<button class="btn wide" type="button" data-act="sheet-close">Понятно</button>'));
  },
  // Back from the window (#paid), or something is open: the server asks the cash desk itself. Whether it has been paid is only what it says then
  looked: 0, back: false,
  returned() { this.back = true; setTimeout(() => this.look()); },
  async look() {
    if (!this.me || this.looking || !(this.me.check || this.back)) return;
    let at = 0; try { at = Number(sessionStorage.getItem('live.paid')) || 0; sessionStorage.removeItem('live.paid'); } catch {}
    const paid = this.back, was = this.me.left, wait = paid || Date.now() - at < 1800000;
    if (!wait && Date.now() - this.looked < 60000) return;
    this.looking = true; this.looked = Date.now();
    // What this browser remembers is older than the payment, so the server is always asked first. Its message from the cash desk may have
    // been here before the student: then nothing is open any more, and the lessons are there
    let got = false;
    for (let i = 0; i < (paid ? 10 : wait ? 2 : 1); i++) {
      if (i) await new Promise(r => setTimeout(r, 2500));
      const r = await Acc.call('pay/check', {}), p = this.me;
      got = !!p && (p.left > was || (paid && !!r.ok && !p.check && p.left > 0));
      if (got || !p || (r.ok && !p.check)) break;
    }
    this.looking = this.back = false;
    if (got) Till.fresh = Date.now();
    if ((got || paid) && Cab.s === 'pay') renewPage();
  },
  async done() {
    Till.fresh = Date.now() + 5000;
    const r = await Acc.call('pay/test', { id: this.ask });
    hideVeil();
    if (!r.ok) { Till.fresh = 0; return this.fail(r.err); }
    Till.fresh = Date.now();
    if (Cab.s === 'pay') renewPage(); else Cab.open('pay');
    prepSoon();
  },
  plan() { const l = this.me.offer; return l.find(x => x.id === this.pick) || l[0]; },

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
    if (this.was !== null && this.was !== k && Cab.s && $('.cab') && !S.L && this.was.startsWith('true') !== k.startsWith('true')) { $('#cb-main').innerHTML = ''; renewPage(); }
    this.was = k;
    if (p && (p.check || this.back)) this.look();
  }
};
const LESSONS = n => nWord(n, 'урок', 'урока', 'уроков');
const LOCKED = ['lock', c => { c.scale(7, 7); c.translate(-12, -12); c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.roundRect(5.6, 10.6, 12.8, 9.2, 2.6); c.fill(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(8.3, 11); c.lineTo(8.3, 8.4); c.arc(12, 8.4, 3.7, Math.PI, 0); c.lineTo(15.7, 11); c.stroke(); }, ''];

// The page of the lessons that are paid for: what there is on the light, what can be taken beside it
const Till = {
  name: 'Оплата', of: 'me', at: '', fresh: 0,
  start() {},
  light() {
    const p = Pay.me;
    if (!p) return { h: 'Уроки', show: 'ball', b: [] };
    const go = [{ x: 'Начать урок', act: 'start' }];
    if (Pay.back) return { h: 'Проверяю|оплату', a: 'Обычно это несколько секунд', show: 'ball' };
    if (Date.now() - this.fresh < 5000) return { h: 'Готово,|всё открыто', a: `${p.left} ${LESSONS(p.left)} ${p.left > 1 ? 'ждут' : 'ждёт'} тебя`, show: 'ball', b: go };
    if (p.left) return { h: `${p.left === 1 ? 'Остался' : 'Осталось'}|${p.left} ${LESSONS(p.left)}`, show: 'ball', b: go };
    return { h: p.had ? 'Продолжим|заниматься?' : 'Выбери,|сколько уроков', a: !p.had ? `${Pay.money(p.offer[0].cost / p.offer[0].n)} за\u00a0урок` : p.tail ? `Задания и\u00a0словарь открыты до\u00a0${fmtDate(p.tail)}` : 'Прогресс, слова и\u00a0задания сохранены', show: 'ball' };
  },
  html() {
    const p = Pay.me;
    if (!p) return '';
    const x = Pay.plan();
    const card = o => `<button class="py-o" type="button" role="radio" aria-checked="${o === x}" data-act="pay-pick" data-v="${o.id}"><span class="py-n">${o.n} ${LESSONS(o.n)}</span><b class="py-c">${Pay.money(o.cost)}</b></button>`;
    return `<div class="py" id="py"><div class="py-l" role="radiogroup" aria-label="Сколько уроков">${p.offer.map(card).join('')}</div>
      <button class="en-go" id="py-go" type="button" data-act="pay-go"><span>Оплатить ${Pay.money(x.cost)}</span><i>${IC.arrow}</i></button>
      <p class="py-p">${Pay.money(x.cost / x.n)} за\u00a0урок в\u00a0любом пакете. Спишется один раз, это не\u00a0подписка. Уроки не\u00a0сгорают, а\u00a0задания и\u00a0словарь открыты ещё 30\u00a0дней после последнего. Карту вводишь на\u00a0странице Stripe, к\u00a0нам она не\u00a0попадает.</p>
      <ul class="py-u">${['50\u00a0минут разговора один на\u00a0один', 'Домашнее задание с\u00a0проверкой', 'Словарь, повторение и\u00a0статистика'].map(t => `<li>${IC.check}<span>${t}</span></li>`).join('')}</ul></div>`;
  }
};
Object.assign(LAND, {
  'pay-pick'(b, v) { Pay.pick = v; const x = Pay.plan(); for (const o of b.parentElement.children) o.setAttribute('aria-checked', String(o === b)); swapText($('#py-go').firstElementChild, `Оплатить ${Pay.money(x.cost)}`); },
  'pay-go'(b) { Pay.go(b); },
  'pay-yes'(b) { b.disabled = true; Pay.done(); },
  'pay-no'() { Pay.fail(''); },
  'pay-see'() { Cab.open('pay'); },
  'pay-out'() { endLesson('quit'); Cab.open('pay'); }
});
document.addEventListener('acc', () => Pay.sync());
Pay.sync();
