'use strict';
// What is kept about a student, how the school works, and a letter to it: three short pages in one frame, #privacy, #terms and
// #contact. They open as a layer over the page they were called from, so nothing that is typed or read there is lost. Every sentence about data is true to the
// code: the test of the server looks for a voice, a password and an address in the storage itself
const Legal = (() => {
  // From the owner: the address for questions and who stands behind the school. While they are empty, their line is not shown
  const MAIL = 'hello@studella.net', WHO = '', SINCE = '25 декабря 2026';
  // whether anything is sold: the server says it with the account (pay.js)
  const paid = () => typeof Pay !== 'undefined' && !!Pay.me;
  const link = (x, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${x}${IC.arrow}</a>`;
  const nums = list => `<ul class="lg-n" style="--n:${list.length}">${list.map(([n, u, t]) => `<li><b>${n}${u ? `<small>${u}</small>` : ''}</b><span>${t}</span></li>`).join('')}</ul>`;
  // what lies here about this very person
  const mine = () => {
    const n = Diary.all, w = S.dict.length, f = S.mem.facts.length, l = [n && `${n} ${nWord(n, 'урок', 'урока', 'уроков')}`, w && `${w} ${nWord(w, 'слово', 'слова', 'слов')}`, f && `${f} ${nWord(f, 'факт', 'факта', 'фактов')} о\u00a0тебе`].filter(Boolean);
    return l.length ? ` Сейчас сохранено: ${l.length > 1 ? l.slice(0, -1).join(', ') + ' и\u00a0' + l[l.length - 1] : l[0]}.` : '';
  };
  // [what it is about, in one line; the text, a paragraph each]
  const PAGES = {
    privacy: {
      name: 'Данные', h: 'Твои|данные', sub: 'Что мы\u00a0храним, где и\u00a0как долго',
      rows: () => [
        ['Голос на\u00a0уроке', 'Во время урока и\u00a0теста уровня твой голос обрабатывает Google Gemini. Мы\u00a0не\u00a0сохраняем аудиозапись, после занятия остаётся только текст разговора.', 'Рассказ из\u00a0домашнего задания остаётся в\u00a0твоём браузере и\u00a0никуда не\u00a0передаётся.'],
        ['Занятия', `Чтобы подбирать материал для\u00a0следующих уроков, мы\u00a0храним имя, цель, интересы, настройки, план, итоги занятий, результат теста уровня, ошибки и\u00a0слова.${mine()}`, 'Преподаватель запоминает отдельные факты, которые ты рассказываешь о\u00a0себе. Эти заметки видны в\u00a0профиле, там же их\u00a0можно удалить.'],
        ['Фото профиля', 'Снимок обрезается прямо на\u00a0твоём устройстве. Мы\u00a0получаем только уменьшенную квадратную картинку, исходный файл никуда не\u00a0отправляется. Вместо фото можно выбрать рисунок.'],
        ['Аккаунт', 'Мы\u00a0храним адрес почты и\u00a0данные о\u00a0последних входах: устройство, город и\u00a0время. Пароль хранится в\u00a0таком виде, что прочитать его\u00a0не\u00a0можем даже мы.', 'Письма отправляет и\u00a0принимает почтовый сервис. Сообщения, которые ты нам пишешь, на\u00a0сервере сайта не\u00a0сохраняются.'],
        ...(paid() ? [['Банковская карта', 'Данные карты и\u00a0почта для\u00a0чека вводятся на\u00a0странице платёжного сервиса Stripe. Данных карты мы\u00a0не\u00a0видим. У нас остаются только номер заказа, сумма и\u00a0количество уроков.']] : []),
        ['Где хранятся данные', 'Данные сайта находятся на\u00a0серверах Cloudflare. Голос и\u00a0тексты уроков обрабатывает Google: компания не\u00a0использует их\u00a0для\u00a0улучшения своих продуктов и\u00a0хранит запросы до\u00a055\u00a0дней, чтобы выявлять нарушения.', link('Правила Google', 'https://ai.google.dev/gemini-api/terms')],
        ['Кто их\u00a0видит', 'Владельцу школы доступны имя, почта, уровень, цель, количество уроков и\u00a0дата последнего визита. Тексты разговоров в\u00a0этот список не\u00a0входят.', 'Мы\u00a0не\u00a0продаём данные, не\u00a0показываем рекламу и\u00a0не\u00a0используем сторонние счётчики.'],
        ['Сроки хранения', nums([['10', 'минут', 'код из\u00a0письма для\u00a0входа'], ['2', 'дня', 'отпечаток сетевого адреса для\u00a0учёта лимитов'], ['90', 'дней', 'вход на\u00a0устройстве, которым давно не\u00a0пользовались'], ['1', 'год', 'метка устройства: бесплатный урок даётся один раз']])],
        ['Как удалить данные', 'Открой в\u00a0профиле раздел «Защита и\u00a0данные». Там можно скачать все данные одним файлом или\u00a0удалить аккаунт. Резервные копии удаляются в\u00a0течение 30\u00a0дней.', 'Если аккаунта нет, достаточно очистить данные сайта в\u00a0настройках браузера.', inside() ? `<button class="en-v lg-b" type="button" data-act="lg-safe"><span>Защита и\u00a0данные</span></button>` : '']
      ]
    },
    terms: {
      name: 'Условия', h: 'Условия|занятий', get sub() { return paid() ? 'Стоимость, возврат и\u00a0правила' : 'Стоимость, аккаунт и\u00a0правила'; },
      rows: () => [
        ['Стоимость', nums([['0\u00a0€', '', 'первый урок: 10\u00a0минут, один раз\u00a0для\u00a0каждого'], ['0\u00a0€', '', 'первый тест уровня: грамматика, чтение, аудирование, письмо и\u00a0речь'], ['9,29\u00a0€', '', 'урок курса: 50\u00a0минут вместе с\u00a0домашним заданием']])],
        ...(paid() ? [['Оплата', 'Уроки продаются пакетами по\u00a03, 5, 8\u00a0и\u00a012. Это разовая покупка, а\u00a0не\u00a0подписка.', 'Пакет действует 6\u00a0месяцев со дня покупки, точная дата окончания указана в\u00a0профиле. Уроки, не\u00a0пройденные за\u00a0это время, сгорают, их\u00a0стоимость не\u00a0возвращается. За 30\u00a0и\u00a0за\u00a07\u00a0дней до\u00a0окончания срока мы\u00a0пришлём напоминание на\u00a0почту. Задания и\u00a0словарь будут доступны ещё 30\u00a0дней после него.'],
        ['Возврат денег', 'В течение 14\u00a0дней после покупки можно вернуть деньги за\u00a0все непройденные уроки. Для этого открой в\u00a0профиле «Уроки», затем «Покупки». Стоимость пройденного урока, 9,29\u00a0€, не\u00a0возвращается. Деньги поступят на\u00a0ту же карту, обычно за\u00a05–10\u00a0рабочих дней.', 'Если урок прервался в\u00a0первые три минуты, он вернётся на\u00a0счёт. Это работает до\u00a0трёх раз\u00a0в\u00a0день.']] : [['Оплата', 'Оплата на\u00a0сайте пока недоступна. Сейчас платить не\u00a0нужно, данные карты мы\u00a0не\u00a0запрашиваем.']]),
        ['Преподаватель', 'Уроки проводит искусственный интеллект, а\u00a0не\u00a0человек. Он может ошибаться, поэтому важные сведения стоит перепроверять.'],
        ['Уровень английского', 'Уровень на\u00a0сайте\u00a0– это наша оценка по\u00a0урокам и\u00a0проверочным заданиям. Официальный сертификат она не\u00a0заменяет. Повторить тест можно один раз\u00a0сразу, а\u00a0затем раз\u00a0в\u00a0месяц.', 'Мы\u00a0не\u00a0обещаем определённый уровень к\u00a0конкретной дате: у\u00a0каждого свой темп.'],
        ['Аккаунт', 'Один аккаунт предназначен для\u00a0одного человека. Не\u00a0передавай никому пароль и\u00a0коды из\u00a0писем, мы\u00a0никогда о\u00a0них не\u00a0спрашиваем.', 'Сервис рассчитан на\u00a0взрослых от\u00a018\u00a0лет.'],
        ['Правила', 'Нельзя причинять вред другим людям и\u00a0сервису, взламывать его, перегружать, обходить ограничения и\u00a0выдавать себя за\u00a0другого человека. За нарушение мы\u00a0можем закрыть аккаунт.'],
        ['Изменения и\u00a0перерывы', 'О\u00a0важных изменениях мы\u00a0заранее сообщим на\u00a0этой странице. Сервис может временно не\u00a0работать из-за\u00a0обновления или\u00a0сбоя на\u00a0нашей стороне либо на\u00a0стороне Google.']
      ]
    },
    contact: { name: 'Контакты', h: 'Напиши|нам', sub: 'Ответим на\u00a0почту' }
  };
  // What has been typed stays while the page is open. The server sends it on as a letter to our mailbox
  const ask = { mail: '', text: '' };
  const letter = () => `<form class="lg-m" novalidate><label class="en-i"><i>${MARKS.at}</i><input type="email" name="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="next" placeholder="Почта для ответа" aria-label="Почта для ответа" value="${esc(ask.mail || (Acc.me && Acc.me.mail) || '')}"></label>
    <textarea name="text" maxlength="3000" placeholder="Твоё сообщение" aria-label="Сообщение">${esc(ask.text)}</textarea><button class="en-go" type="submit" disabled><span>Отправить</span><i>${IC.arrow}</i></button><p class="lg-a">Наш адрес: <a href="mailto:${MAIL}">${MAIL}</a></p></form>`;
  const last = () => [WHO, MAIL && `Вопросы: <a href="mailto:${MAIL}">${MAIL}</a>`, `Действует с\u00a0${SINCE}`].filter(Boolean).map(x => `<p>${x}</p>`).join('');
  // A voice: words of different length with pauses between them. Three of the same in a row, so that it can run without an end
  const wave = () => {
    let d = '';
    for (let i = 0; i < 216; i++) { const k = i % 72, a = k / 36 * Math.PI, word = Math.max(0, Math.sin(a * 5 + Math.sin(a * 2) * 1.6)), h = 1 + 47 * word * (0.42 + 0.58 * Math.abs(Math.sin(k * 2.4) * Math.cos(k * 0.83))); d += `M${i * 10 + 5} ${(50 - h).toFixed(1)}V${(50 + h).toFixed(1)}`; }
    return `<svg viewBox="0 0 2160 100" preserveAspectRatio="none"><path d="${d}"/></svg>`;
  };
  return {
    el: null, k: '',
    get wide() { return matchMedia('(min-width:900px) and (min-height:520px)').matches; },
    get side() { return this.wide || matchMedia('(min-width:560px) and (max-height:519px)').matches; },
    // what is scrolled: the card beside the light, or the whole layer
    get roll() { return this.side ? this.el.querySelector('.lg-r') : this.el; },
    open(k) {
      if (!PAGES[k]) return;
      if (this.el) return this.show(k);
      const e = this.el = document.createElement('section'), a = document.activeElement;
      // over: there is a page under the layer
      Object.assign(this, { over: !!S.screen, from: a && a !== document.body ? a : null, title: document.title, tone: Theme.tone, k: '' });
      e.className = 'lg'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-labelledby', 'lg-h');
      e.innerHTML = `<header class="lg-t"><button class="en-b" type="button" data-act="lg-x" aria-label="Закрыть">${IC.x}</button><div class="en-s" style="--n:${Object.keys(PAGES).length}" role="group" aria-label="О чём рассказать"><b></b>${Object.entries(PAGES).map(([v, p]) => `<button type="button" data-act="lg" data-v="${v}">${p.name}</button>`).join('')}</div>${themeBtn('en-b')}</header>
        <div class="lg-l ${Lit.on}"><i class="en-p"></i><canvas aria-hidden="true"></canvas><div class="lg-o" aria-hidden="true"><div class="lg-w">${wave()}</div></div><div class="lg-q"><h1 class="en-h" id="lg-h"></h1><p class="en-a" id="lg-s"></p></div></div>
        <div class="lg-r" tabindex="0"><div></div></div>`;
      document.body.append(e);
      app.inert = true;
      this.off = new AbortController();
      const s = { signal: this.off.signal };
      // Escape closes the layer and nothing under it
      window.addEventListener('keydown', ev => { if (ev.key !== 'Escape') return; ev.stopPropagation(); ev.preventDefault(); this.close(); }, { ...s, capture: true });
      // the wheel over the light scrolls the text beside it
      e.addEventListener('wheel', ev => { if (!this.side || ev.ctrlKey || ev.target.closest('.lg-r')) return; ev.preventDefault(); this.roll.scrollTop += ev.deltaY * (ev.deltaMode ? 30 : 1); }, { ...s, passive: false });
      e.addEventListener('scroll', () => { const y = e.scrollTop; e.classList.toggle('lg-dn', y > 24); e.classList.toggle('lg-on', y > e.querySelector('.lg-r').offsetTop - 28); this.head(); }, { ...s, passive: true });
      Theme.tone = ['#e6e7ec', '#000000']; Theme.put();
      this.show(k, true);
      this.light();
      this.roll.focus({ preventScroll: true });
      const come = this.over && move(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }), hush = () => { if (this.el === e) Cover.set(true); };
      if (come) come.onfinish = hush; else hush();
      for (const [q, d, y] of [['.lg-l', 0, 26], ['.lg-r', 60, 44]]) move(e.querySelector(q), [{ opacity: 0, transform: `translate3d(0,${y}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 640, delay: d, fill: 'backwards' });
    },
    // what stands over the light is white; when the text has come under the bar it is as the text. On a computer only the way out stands on the light
    head() { const t = this.el && this.el.querySelector('.lg-t'); if (!t) return; const up = !this.el.classList.contains('lg-on'); Lit.over(t, up && !this.side); Lit.over(t.firstElementChild, !!this.side); },
    // one of the three
    show(k, first) {
      const e = this.el, p = PAGES[k], r = e.querySelector('.lg-r'), was = r.firstElementChild;
      if (this.k === k) return;
      this.k = e.dataset.k = k;
      document.title = `${p.name} · ${BRAND}`;
      e.querySelector('.en-s').style.setProperty('--i', String(Object.keys(PAGES).indexOf(k)));
      for (const b of e.querySelectorAll('.en-s button')) b.setAttribute('aria-pressed', String(b.dataset.v === k));
      swapText(e.querySelector('.en-h'), p.h, false); swapText(e.querySelector('.en-a'), p.sub, false);
      const put = () => {
        r.innerHTML = p.rows ? `<dl class="lg-d">${p.rows().map(([t, ...x]) => `<div><dt>${t}</dt><dd>${x.filter(Boolean).map(y => /^<(?:ul|button)/.test(y) ? y : `<p>${y}</p>`).join('')}</dd></div>`).join('')}</dl><footer class="lg-f">${last()}</footer>` : letter();
        if (p.rows) tidy(r); else this.form(r.firstElementChild);
        this.roll.scrollTop = 0; e.classList.remove('lg-dn', 'lg-on'); this.head();
        [...r.firstElementChild.children].slice(0, 7).forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: (first ? 180 : 30) + i * 45, fill: 'backwards' }));
      };
      const a = first ? null : move(was, [{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: 'ease-in' });
      if (a) a.onfinish = put; else put();
      this.size();
    },
    // the title over the light says what has become of the letter
    say(h, sub, bad) { const e = this.el, s = e.querySelector('.en-a'); if (h) swapText(e.querySelector('.en-h'), h, false); s.classList.toggle('bad', !!bad); swapText(s, sub, false); },
    form(f) {
      const e = this.el, [m, t] = [f.elements.email, f.elements.text], b = f.querySelector('.en-go'), good = () => Enter.isMail(m.value.trim()) && t.value.trim().length > 4;
      const look = () => { b.disabled = f.dataset.on === '1' || !good(); m.closest('.en-i').classList.toggle('full', !!m.value); };
      f.addEventListener('input', () => { ask.mail = m.value.trim(); ask.text = t.value; if (e.querySelector('.en-a.bad')) this.say('', PAGES.contact.sub); look(); });
      m.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !good()) { ev.preventDefault(); t.focus({ preventScroll: true }); } });
      // on a phone the keyboard takes the lower half: the form stands right over it
      const aim = () => { if (!f.isConnected || this.side || !('kb' in e.dataset)) return; const c = f.parentElement, y = c.offsetTop - 70, low = c.offsetTop + f.offsetTop + f.offsetHeight + 12 - e.clientHeight; e.scrollTo({ top: Math.max(y, low), behavior: 'smooth' }); };
      f.addEventListener('focusin', () => { if (mouse() || this.wide) return; e.dataset.kb = ''; setTimeout(aim, 60); });
      visualViewport.addEventListener('resize', () => setTimeout(aim, 120), { signal: this.off.signal });
      f.addEventListener('focusout', ev => { if (!f.contains(ev.relatedTarget)) delete e.dataset.kb; });
      f.addEventListener('submit', async ev => {
        ev.preventDefault();
        if (!good() || f.dataset.on === '1') return;
        f.dataset.on = '1'; b.classList.add('busy'); look();
        const to = m.value.trim().toLowerCase(), said = t.value.trim(), r = await Acc.toil('contact', to, { text: said });
        if (!f.isConnected) return;
        delete f.dataset.on; b.classList.remove('busy'); look();
        if (r.err) return this.say('', r.err === 'full' || r.err === 'off' ? 'Письмо не\u00a0отправлено. Попробуй ещё раз завтра.' : r.err === 'text' ? 'Сообщение слишком короткое.' : wrongText(r), true);
        ask.text = '';
        if (document.activeElement) document.activeElement.blur();
        this.say('Письмо|отправлено', `Ответ придёт на\u00a0${to}`);
        // the field dissolves, and what was written stays as the letter that has gone
        f.innerHTML = `<div class="lg-ok"><span class="lg-v" aria-hidden="true"><i></i><svg viewBox="0 0 100 100"><path pathLength="1" d="M31 52.5 44.5 66 70 37"/></svg></span><div class="lg-y"><p>${esc(said)}</p></div></div><button class="en-go" type="button" data-act="lg-x"><span>Готово</span></button>`;
        // a drop of the light swells, the tick is drawn in it, one ring runs out of it; then the letter and the button
        const [v, l] = f.firstElementChild.children, up = (x, delay) => move(x, [{ opacity: 0, transform: 'translate3d(0,18px,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay, fill: 'backwards' });
        move(v, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: 'none' }], { duration: 900, easing: SPRING });
        move(v.lastElementChild.firstElementChild, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 460, delay: 330, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
        move(v.firstElementChild, [{ opacity: 0.7, transform: 'none' }, { opacity: 0, transform: 'scale(1.75)' }], { duration: 1100, delay: 420, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'backwards' });
        up(l, 480); up(f.lastElementChild, 560);
        if (!this.side) e.scrollTo({ top: 0, behavior: 'smooth' });
      });
      look();
      if (mouse()) (m.value ? t : m).focus({ preventScroll: true });
    },
    // the living light of the frame: a voice runs over it, the sign of the school stands in it as glass, or a drop of it
    light() {
      const c = this.el.querySelector('canvas');
      loadScript('glow.js').then(() => {
        if (!window.Glow || !c.isConnected) return;
        this.glow = new Glow(c);
        this.ro = new ResizeObserver(() => this.size());
        this.ro.observe(c); this.ro.observe(this.el.querySelector('.lg-o'));
      }, () => {});
    },
    size() {
      this.head();
      const g = this.glow, e = this.el;
      if (!g || !g.ok || !e) return;
      const p = e.querySelector('.lg-l').getBoundingClientRect(), o = e.querySelector('.lg-o').getBoundingClientRect(), k = Math.min(o.height / 150, p.width * 0.5 / 126, 3.4);
      if (p.width) g.place({ x: p.width / 2, y: p.height / 2, w: p.width, h: p.height, r: parseFloat(getComputedStyle(e.querySelector('.en-p')).borderTopLeftRadius) || 44, lx: 0, ly: p.top + p.height / 2 - o.top - o.height / 2, k: this.k !== 'privacy' && k > 0.36 ? k : 0, mo: this.k === 'contact' ? 1 : 0 }, !this.sized);
      this.sized = true;
    },
    // Away with the layer. The page under it is the same as it was; at an address of its own the main page takes its place
    close() {
      if (!this.el) return;
      if (this.over) return void history.back();
      try { history.replaceState({ s: 'home' }, '', location.pathname + location.search); } catch {}
      this.hide(); renderHome(true);
    },
    // the history has moved. true: that was about this layer, the page under it stays as it is
    back() {
      if (!this.el) return false;
      const k = location.hash.slice(1), over = this.over;
      if (PAGES[k]) { this.show(k); return true; }
      this.hide();
      return over;
    },
    hide() {
      const e = this.el, g = this.glow, from = this.from;
      this.off.abort();
      if (this.ro) this.ro.disconnect();
      this.el = this.glow = this.ro = null; this.sized = false;
      app.inert = false; Cover.set(false);
      document.title = this.title; Theme.tone = this.tone; Theme.put();
      e.inert = true; e.style.pointerEvents = 'none';
      const a = move(e, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,18px,0)' }], { duration: 240, easing: 'ease-in', fill: 'forwards' }), done = () => { if (g) g.end(); e.remove(); };
      if (a) a.onfinish = done; else done();
      if (from && from.isConnected) from.focus({ preventScroll: true });
    }
  };
})();
Object.assign(ACT, {
  lg(b, v) { if (Legal.k === v) return; try { history.replaceState(history.state, '', '#' + v); } catch {} Legal.show(v); },
  'lg-x'() { Legal.close(); },
  // to where everything can be taken away or deleted
  'lg-safe'() {
    if (Legal.over && Cab.s === 'me' && $('#mt[data-t=acc]')) Legal.close();
    else { try { history.replaceState({ s: 'me' }, '', '#profile/safe'); } catch {} Legal.hide(); Nav.route(); }
    loadSafe().then(() => Safe.more(), () => {});
  }
});
