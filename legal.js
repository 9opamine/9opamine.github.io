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
    return l.length ? ` Сейчас это ${l.length > 1 ? l.slice(0, -1).join(', ') + ' и\u00a0' + l[l.length - 1] : l[0]}.` : '';
  };
  const PAGES = {
    privacy: {
      name: 'Данные', h: 'Что мы|храним', sub: 'И чего не храним',
      rows: () => [
        ['Голос', 'Запись не хранится.', 'Во время урока и теста уровня звук уходит в Google Gemini, у нас остаётся только текст. Рассказ из домашнего задания не покидает твой браузер.'],
        ['Занятия', 'По ним собирается следующий урок.', `Имя, цель, интересы, настройки, план, итоги, результат теста, ошибки, слова и то, что преподаватель запомнил о тебе. Запомненное видно в профиле, там же его можно стереть.${mine()}`],
        ['Фото', 'Остаётся только маленький квадрат.', 'Снимок для аватара обрезается на твоём устройстве, сам файл никуда не уходит. Заменить фото на рисунок можно в профиле.'],
        ['Аккаунт', 'Прочитать пароль не можем даже мы.', 'Ещё здесь почта и последние входы: устройство, город и время. Письма доставляет почтовый сервис, через него же приходят письма нам: на сервере они не хранятся.'],
        ...(paid() ? [['Карта', 'Мы её не видим.', 'Данные карты и почту для чека вводят на странице Stripe. У нас остаётся номер заказа, сумма и число уроков.']] : []),
        ['Где лежит', 'На серверах Cloudflare.', `Голос и тексты уроков обрабатывает Google. Свои продукты он на них не улучшает, а запросы хранит до 55\u00a0дней, чтобы находить нарушения. ${link('Правила Google', 'https://ai.google.dev/gemini-api/terms')}`],
        ['Кто видит', 'Рекламы, чужих счётчиков и продажи данных нет.', 'Владелец школы видит имя, почту, уровень, цель, число уроков и день последнего визита. Разговоров в его списке нет.'],
        ['Как долго', '', nums([['10', 'минут', 'код из письма'], ['2', 'дня', 'отпечаток сетевого адреса, чтобы считать лимиты'], ['90', 'дней', 'вход на забытом устройстве'], ['1', 'год', 'метка устройства, чтобы бесплатный урок был один']])],
        ['Как удалить', 'В профиле, в строке «Защита и\u00a0данные».', `Там же можно скачать всё одним файлом. Резервные копии исчезают за 30\u00a0дней. Без аккаунта достаточно очистить данные сайта в браузере.${inside() ? `<button class="en-v lg-b" type="button" data-act="lg-safe"><span>Защита и\u00a0данные</span></button>` : ''}`]
      ]
    },
    terms: {
      name: 'Условия', h: 'Как мы|работаем', sub: 'Коротко о главном',
      rows: () => [
        ['Главное', '', nums([['0\u00a0€', '', 'первый урок, 10\u00a0минут, один на человека'], ['0\u00a0€', '', 'первый тест уровня: грамматика, чтение, слух, письмо и\u00a0речь'], ['9,29\u00a0€', '', 'урок курса, 50\u00a0минут, вместе с домашним заданием']])],
        ...(paid() ? [['Оплата', 'Уроки продаются пакетами по 3, 5, 8 и\u00a012.', 'Это разовая покупка, а не подписка. На уроки есть 6\u00a0месяцев со дня покупки, последний день стоит в профиле. Что не пройдено за это время, сгорает, и деньги за это не возвращаются. За 30 и за 7\u00a0дней до этого мы напомним письмом. Задания и словарь открыты ещё 30\u00a0дней после последнего.'],
        ['Возврат', '14\u00a0дней, чтобы передумать.', 'Вернём деньги за все непройденные уроки: в профиле открой «Уроки», «Покупки». Пройденный урок стоит 9,29\u00a0€, за него деньги не возвращаются. Возврат приходит на ту же карту, обычно за 5–10 рабочих дней. Урок, который оборвался в первые три минуты, вернётся на счёт, до трёх раз в день.']] : [['Оплата', 'Появится позже.', 'До этого ничего платить не нужно, и карту мы не просим.']]),
        ['Преподаватель', 'Это искусственный интеллект, а не человек.', 'Он может ошибиться. Переспрашивай и проверяй то, от чего многое зависит.'],
        ['Результат', 'Уровень на сайте – наша оценка по урокам и проверкам.', 'Официальный сертификат она не заменяет. Тест можно повторить сразу один раз, дальше раз в\u00a0месяц. Сроков не обещаем: у каждого свой темп.'],
        ['Аккаунт', 'Он для одного человека.', 'Пароль и коды из писем не передавай никому: мы их не спрашиваем. Сервис рассчитан на взрослых, от 18\u00a0лет.'],
        ['Правила', 'Нельзя вредить людям и сервису:', 'взламывать, перегружать, обходить лимиты, выдавать себя за другого. За это аккаунт можно потерять.'],
        ['Изменения', 'О важных предупредим здесь заранее.', 'Иногда сервис останавливается: на обновление или из-за сбоя у нас либо у Google.']
      ]
    },
    contact: { name: 'Контакты', h: 'Напиши|нам', sub: 'Ответ придёт на\u00a0почту' }
  };
  // What has been typed stays while the page is open. The server sends it on as a letter to our mailbox
  const ask = { mail: '', text: '' };
  const letter = () => `<form class="lg-m" novalidate><label class="en-i"><i>${MARKS.at}</i><input type="email" name="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="next" placeholder="Почта для ответа" aria-label="Почта для ответа" value="${esc(ask.mail || (Acc.me && Acc.me.mail) || '')}"></label>
    <textarea name="text" maxlength="3000" placeholder="Вопрос, идея или жалоба" aria-label="Сообщение">${esc(ask.text)}</textarea><button class="en-go" type="submit" disabled><span>Отправить</span><i>${IC.arrow}</i></button><p class="lg-a">Или напиши на <a href="mailto:${MAIL}">${MAIL}</a></p></form>`;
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
        r.innerHTML = p.rows ? `<dl class="lg-d">${p.rows().map(([t, b, x]) => `<div><dt>${t}</dt><dd>${b ? `<b>${b}</b> ` : ''}${x}</dd></div>`).join('')}</dl><footer class="lg-f">${last()}</footer>` : letter();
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
        if (r.err) return this.say('', r.err === 'full' || r.err === 'off' ? 'Сейчас письмо не\u00a0уйдёт. Попробуй завтра.' : r.err === 'text' ? 'Напиши хотя бы пару слов.' : wrongText(r), true);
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
      this.hide(); renderHome();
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
