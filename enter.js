'use strict';
// The way in, and every change of the account: one thing at a time on one scene. What is typed stands on a line of light,
// and the light answers: it jumps with every letter, runs while the server thinks and turns green when the way is open.

// ---------- the marks of the other ways in ----------
const WAY_IC = {
  google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285f4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10.1 10.1 0 0 1-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z"/><path fill="#34a853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.9-12.3-9.1H4.3v5.7A22 22 0 0 0 24 46z"/><path fill="#fbbc05" d="M11.7 28.2a13.2 13.2 0 0 1 0-8.4v-5.7H4.3a22 22 0 0 0 0 19.8z"/><path fill="#ea4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A21.2 21.2 0 0 0 24 2 22 22 0 0 0 4.3 14.1l7.4 5.7c1.8-5.2 6.6-9.1 12.3-9.1z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
  face: sv('<path d="M3.6 8V6.6a3 3 0 0 1 3-3H8M16 3.6h1.4a3 3 0 0 1 3 3V8M20.4 16v1.4a3 3 0 0 1-3 3H16M8 20.4H6.6a3 3 0 0 1-3-3V16"/><path d="M8.6 9v1.3M15.4 9v1.3M12.2 9v3.2c0 .6-.4 1-1 1M8.8 15.5a4.7 4.7 0 0 0 6.4 0"/>', 'stroke-width="1.7"'),
  hand: sv('<path d="M12 10.6v3.1c0 2.3-.4 4.3-1.3 6.2M8.5 19c.7-1.6 1-3.3 1-5.2v-2.9a2.5 2.5 0 0 1 5 0v2.6c0 2.3-.3 4.3-.9 6.2M5.5 16.3c.4-1.2.6-2.4.6-3.7v-1.7a5.9 5.9 0 0 1 9.3-4.8M17.5 8.9c.3.6.4 1.3.4 2v2.3c0 1.8-.2 3.5-.5 5.1M4.3 7.7A9 9 0 0 1 12 3.3c3.1 0 5.8 1.6 7.4 4"/>', 'stroke-width="1.7"'),
  key: sv('<circle cx="8.3" cy="12" r="4.3"/><path d="M12.6 12H21M18 12v3.2M15.2 12v2"/>', 'stroke-width="1.8"')
};
const onApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// a passkey under the name this device gives it: [in the line «Вход по …», its mark]
const KEY_AS = onApple ? ['Face ID', 'face'] : /Mac/.test(navigator.platform) ? ['Touch ID', 'hand'] : /Android/.test(navigator.userAgent) ? ['отпечатку', 'hand'] : /Win/.test(navigator.platform) ? ['Windows Hello', 'key'] : ['ключу', 'key'];
const canKey = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);

// ---------- a little work for every letter ----------
// Whoever asks for a letter pays with a fraction of a second of counting: for one person it is nothing, for a flood it is a lot
const Toil = (() => {
  const K = [], H = [], fr = x => (x - Math.floor(x)) * 4294967296 | 0;
  for (let n = 2; K.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H.length < 8) H.push(fr(Math.sqrt(n))); K.push(fr(Math.cbrt(n))); } }
  const w = new Int32Array(64), k = Int32Array.from(K);
  // one block of SHA-256 over the state h
  const block = (h, m, o) => {
    for (let i = 0; i < 16; i++) w[i] = m[o + i * 4] << 24 | m[o + i * 4 + 1] << 16 | m[o + i * 4 + 2] << 8 | m[o + i * 4 + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10) | 0; }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], q = h[7];
    for (let i = 0; i < 64; i++) {
      const t = q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + k[i] + w[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0;
      q = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0;
    }
    h[0] = h[0] + a | 0; h[1] = h[1] + b | 0; h[2] = h[2] + c | 0; h[3] = h[3] + d | 0; h[4] = h[4] + e | 0; h[5] = h[5] + f | 0; h[6] = h[6] + g | 0; h[7] = h[7] + q | 0;
  };
  const en = new TextEncoder();
  return {
    // the number after which the hash of the text begins with this many zero bits; in small pieces, so nothing stops moving
    find(text, bits, signal) {
      const pre = en.encode(text), whole = pre.length >> 6 << 6, base = Int32Array.from(H), rest = pre.subarray(whole), m = new Uint8Array(192), h = new Int32Array(8);
      for (let o = 0; o < whole; o += 64) block(base, pre, o);
      let n = Math.floor(Math.random() * 1e6);
      return new Promise((ok, no) => {
        const go = () => {
          if (signal && signal.aborted) return no(new Error('old'));
          const end = performance.now() + 7;
          do {
            for (let r = 0; r < 60; r++) {
              const s = (n++).toString(36), len = rest.length + s.length, most = len + 9 > 64 ? len + 9 > 128 ? 192 : 128 : 64, all = (pre.length + s.length) * 8;
              m.fill(0); m.set(rest);
              for (let i = 0; i < s.length; i++) m[rest.length + i] = s.charCodeAt(i);
              m[len] = 128; m[most - 1] = all & 255; m[most - 2] = all >> 8 & 255; m[most - 3] = all >> 16 & 255;
              h.set(base);
              for (let o = 0; o < most; o += 64) block(h, m, o);
              if (Math.clz32(h[0]) >= bits) return ok(s);
            }
          } while (performance.now() < end);
          setTimeout(go, 0);
        };
        go();
      });
    }
  };
})();

// ---------- a code in six places ----------
// After "OTP Slots" of SmoothUI (MIT, see LICENSES.md): one field under six places, a digit rises into its place and fills it.
// When the code is right, the places run together into one circle
const otpHTML = (name, auto) => { const g = '<span class="otp-g"><i></i><i></i><i></i></span>'; return `<div class="otp"><input class="otp-x" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="${auto ? 'one-time-code' : 'off'}" autocorrect="off" spellcheck="false" aria-label="${name}">${g}<b aria-hidden="true"></b>${g}</div>`; };
class Otp {
  constructor(box, full, hit) {
    Object.assign(this, { box, full, hit, x: box.querySelector('input'), at: [...box.querySelectorAll('i')], v: '' });
    this.x.addEventListener('input', () => this.put(this.x.value));
    for (const e of ['focus', 'blur']) this.x.addEventListener(e, () => this.mark());
    this.x.addEventListener('select', () => { const n = this.x.value.length; if (this.x.selectionStart !== n) this.x.setSelectionRange(n, n); });
  }
  put(v) {
    v = String(v).replace(/\D/g, '').slice(0, 6);
    if (this.x.value !== v) this.x.value = v;
    if (v === this.v) return;
    const more = v.length > this.v.length, was = this.v;
    this.v = v;
    this.at.forEach((s, i) => {
      if (v[i] === was[i]) return;
      s.classList.toggle('has', !!v[i]);
      s.innerHTML = v[i] ? `<em style="--n:${more && v.length - was.length > 1 ? i - was.length : 0}">${v[i]}</em>` : '';
    });
    this.mark();
    this.hit(more);
    if (v.length === 6) this.full(v);
  }
  mark() { const on = document.activeElement === this.x && !this.box.classList.contains('busy'); this.at.forEach((s, i) => s.classList.toggle('on', on && i === Math.min(5, this.v.length) && this.v.length < 6)); }
  busy(on) { this.box.classList.toggle('busy', on); this.x.readOnly = on; this.mark(); }
  bad() {
    this.busy(false);
    move(this.box, [0, -9, 8, -6, 4, -2, 0].map(x => ({ transform: `translate3d(${x}px,0,0)` })), { duration: 460, easing: 'linear' });
    setTimeout(() => { if (this.box.isConnected) { this.x.value = ''; this.put(''); } }, calmMotion() ? 0 : 420);
  }
  // the places come together; gives back the circle they have become
  async good() {
    const r = this.box.getBoundingClientRect(), mid = r.left + r.width / 2, o = document.createElement('span');
    o.className = 'otp-ok';
    o.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.6l4.1 4.1L18.2 8" pathLength="1"/></svg>';
    this.box.append(o);
    this.box.classList.add('done');
    if (calmMotion()) { this.box.classList.add('calm'); return o; }
    const E = 'cubic-bezier(.6,0,.15,1)';
    this.at.forEach((s, i) => { const b = s.getBoundingClientRect(), d = mid - (b.left + b.width / 2); s.animate([{ transform: 'none', borderRadius: getComputedStyle(s).borderRadius }, { transform: `translate3d(${d}px,0,0) scale(1,${(60 / b.height).toFixed(3)})`, borderRadius: '30px' }], { duration: 460, delay: Math.abs(i - 2.5) * 16, easing: E, fill: 'both' }); });
    o.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.72)' }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 300, delay: 300, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'both' });
    o.firstElementChild.firstElementChild.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: 470, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'both' });
    await new Promise(ok => setTimeout(ok, 640));
    this.at.forEach(s => { s.style.opacity = '0'; });
    await new Promise(ok => setTimeout(ok, 220));
    return o;
  }
}

// ---------- words for what went wrong ----------
const waitText = n => n > 90 ? `${Math.ceil(n / 60)} ${nWord(Math.ceil(n / 60), 'минуту', 'минуты', 'минут')}` : `${Math.max(1, Math.ceil(n))} ${nWord(Math.max(1, Math.ceil(n)), 'секунду', 'секунды', 'секунд')}`;
function wrongText(r) {
  const tries = n => `${nWord(n, 'Осталась', 'Осталось', 'Осталось')} ${n} ${nWord(n, 'попытка', 'попытки', 'попыток')}.`;
  return {
    net: 'Нет связи с сервером. Проверь интернет и попробуй ещё раз.',
    mail: 'Проверь адрес: кажется, в\u00a0нём ошибка.',
    off: 'Вход по почте сейчас недоступен.',
    post: 'Письмо не отправилось. Попробуй ещё раз.',
    often: `Слишком много попыток. Подожди ${waitText(r.wait || 60)}.`,
    slow: `Слишком много попыток. Подожди ${waitText(r.wait || 60)}.`,
    code: `Код не подошёл.${r.left ? ' ' + tries(r.left) : ''}`,
    old: 'Этот код больше не действует. Запроси новый.',
    pass: 'Почта или пароль не подходят.',
    wrong: 'Пароль не подходит.',
    key: 'Не получилось войти. Попробуй ещё раз или введи пароль.',
    weak: r.why === 'short' ? 'Коротко: нужно хотя бы 8\u00a0знаков.' : r.why === 'long' ? 'Слишком длинно: не больше 200 знаков.' : 'Такой пароль легко угадать. Придумай посложнее.',
    taken: 'Этот адрес уже занят другим аккаунтом.',
    last: 'Сначала добавь почту: без неё войти будет нечем.',
    many: 'Уже добавлено десять устройств. Убери лишнее.',
    have: 'На\u00a0этом устройстве это уже включено.',
    nokey: 'Не включилось. Попробуй ещё раз.',
    nosign: 'Подтверждение отменено. Попробуй ещё раз.',
    out: 'Сеанс завершён. Войди снова.'
  }[r.err] || 'Не получилось. Попробуй ещё раз.';
}

// ---------- the scene ----------
const Enter = {
  mail: '', pw: '',
  html() {
    return `<div class="screen ent" style="${tv(teacher())}"><canvas class="cb-light" id="ent-l" aria-hidden="true"></canvas>
      <header class="cb-top"><button class="cb-logo" data-act="ent-x" aria-label="${BRAND}, выйти">${LOGO}</button><div class="c-acts">${themeBtn()}<button class="ib" data-act="ent-x" aria-label="Закрыть">${IC.x}</button></div></header>
      <form class="ent-m" id="ent-m" novalidate><div class="ent-q"><p class="ent-o" id="ent-o"></p><h1 class="ent-h" id="ent-h"></h1></div><div class="ent-f" id="ent-f"></div><p class="ent-s" id="ent-s" role="status"></p><div class="ent-b" id="ent-b"></div></form>
      <div class="veil fix" id="veil" hidden></div></div>`;
  },
  // flow: what is asked here, a chain of questions; back: the page to go back to
  open(flow, back) {
    this.stop();
    landStop();
    screenIn(back ? 'guard' : 'enter');
    app.innerHTML = this.html();
    toTop();
    document.title = `${back ? 'Защита' : 'Вход'} · ${BRAND}`;
    this.back = back || null;
    this.run = {};
    this.end = new AbortController();
    this.orb = window.Orb ? new Orb($('#ent-l'), teacher().o, { mode: 'talk' }) : null;
    this.calm();
    const f = $('#ent-m'), s = { signal: this.end.signal };
    f.addEventListener('submit', () => this.send());
    f.addEventListener('mousedown', e => { if (e.target.closest('button') && document.activeElement && document.activeElement.tagName === 'INPUT') e.preventDefault(); });
    this.ro = new ResizeObserver(() => this.size());
    this.ro.observe($('.ent')); this.ro.observe($('#ent-f'));
    if (window.visualViewport) visualViewport.addEventListener('resize', () => this.size(), s);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#veil').hidden) ACT['ent-x'](); }, s);
    Theme.put();
    flow(this.run);
  },
  stop() {
    this.run = null;
    this.pw = '';
    this.held = false;
    clearInterval(this.tick); clearTimeout(this.hush);
    if (this.end) this.end.abort();
    if (this.ro) this.ro.disconnect();
    if (this.keys) this.keys.abort();
    if (this.orb) this.orb.end();
    if (this.field) this.field.remove();
    if (this.wk) this.wk.stop.abort();
    this.orb = this.ro = this.end = this.keys = this.step = this.field = this.wk = null;
  },
  // the light is the line under the field
  size() {
    const box = $('.ent'), f = $('#ent-f'), H = box ? box.clientHeight : 0;
    if (!H) return;
    box.dataset.low = H < 360 ? 2 : H < 470 ? 1 : 0;
    if (!this.orb || !this.orb.ok || this.held) return;
    // the interview on a phone that lies on its side: the answers are beside the question, the light stays at the bottom
    const W = box.clientWidth, a = box.getBoundingClientRect(), b = f.getBoundingClientRect(), r = W * (W < 760 ? 8 : 4.6), y = this.side() ? H - 3 : Math.round(b.bottom - a.top) + (W < 760 ? 10 : 18);
    this.orb.place({ x: W / 2, y: y + r, r, g: Math.min(240, 84 + W * 0.09), b: 0, h: 1 }, !this.sized);
    this.sized = true;
  },
  side() { const f = this.step ? this.step.o.f : ''; return window.innerWidth >= 560 && window.innerHeight < 520 && /^(?:list|who|len|likes|age|sum)$/.test(f); },
  calm() { if (this.orb) this.orb.set('talk', 0.16); },
  hit(more = true) { if (!this.orb) return; this.orb.set('talk', more ? 0.55 + Math.random() * 0.45 : 0.3); clearTimeout(this.hush); this.hush = setTimeout(() => this.calm(), 130); },

  // ---------- one question ----------
  // o: { cap, h, sub, f (the field), b (the button), low: [[text, name]] at the bottom, check(v) → { err } or the answer }
  // gives { v, r } when the check has let it through, or { go: name } when another way was chosen
  ask(o) {
    const run = this.run;
    return new Promise(ok => {
      const back = !!this.step, wide = window.innerWidth >= 760 && window.innerHeight >= 520;
      // where the words and the buttons stand now: they glide to their new places
      const parts = back ? [['.ent-q', wide ? 'bottom' : 'top'], ['#ent-s', 'top'], ['#ent-b', wide ? 'top' : 'bottom']].map(([x, k]) => ({ el: $(x), k, at: $(x).getBoundingClientRect()[k] })) : [];
      this.step = { o, ok: x => { if (this.run === run && run) ok(x); }, n: (this.step ? this.step.n : 0) + 1 };
      this.busy = false;
      const l = $('.ent-n');
      if (l) ACT['ent-n'](l);
      swapText($('#ent-o'), o.cap || '', !back);
      swapText($('#ent-h'), o.h, !back);
      this.say(o.sub || '', false, !back);
      this.put(o, back);
      const b = $('#ent-b'), low = (o.low || []).filter(Boolean);
      b.innerHTML = `${o.b ? o.link ? `<a class="btn big" id="ent-go" href="${esc(o.link)}">${o.b}</a>` : `<button class="btn big${o.red ? ' red' : ''}" id="ent-go" type="submit">${o.b}</button>` : ''}${low.map(([x, v]) => `<button class="me-a" type="button" data-act="ent-go" data-v="${v}">${x}</button>`).join('')}${o.ways ? '<div class="ent-w" id="ent-w" hidden></div>' : ''}${o.fine || ''}`;
      if (back) move(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 80, fill: 'backwards' });
      // the application opens over the page; when the student is back, the next question is here
      if (o.link) b.firstElementChild.addEventListener('click', () => { const s = this.step; setTimeout(() => { if (this.step === s) s.ok({ v: '' }); }, 900); });
      $('.ent').dataset.f = o.f || '';
      this.ready();
      if (o.ways) this.ways(o);
      this.size();
      for (const q of parts) { if (q.el._go) q.el._go.cancel(); const d = q.at - q.el.getBoundingClientRect()[q.k]; q.el._go = Math.abs(d) > 1 ? move(q.el, [{ transform: `translate3d(0,${d}px,0)` }, { transform: 'none' }], { duration: 640 }) : null; }
    });
  },
  // the line under the light: a hint, or what went wrong. The place is the same, so nothing moves
  say(x, bad, now, link) {
    const s = $('#ent-s');
    if (!s) return;
    clearInterval(this.tick);
    s.classList.toggle('bad', !!bad);
    if (link) { s._x = null; s.innerHTML = `<button class="me-a" type="button" data-act="ent-go" data-v="${link[1]}">${link[0]}</button>`; if (!now) move(s, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); return; }
    if (s.querySelector('button')) { s.innerHTML = ''; s._x = null; }
    swapText(s, x, now);
  },
  eye: `<button class="ib ent-e" type="button" data-act="ent-eye" aria-label="Показать пароль" aria-pressed="false">${IC.eye}</button>`,
  fields: {
    // the address over the password, both in one form: the browser offers them together and keeps them together
    both: v => `<div class="ent-r"><input class="ent-i" id="ent-x" type="email" name="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="next" placeholder="Почта" aria-label="Почта" value="${esc(v.mail || '')}"></div><div class="ent-r"><input class="ent-i eyed" id="ent-p" type="password" name="password" maxlength="200" enterkeyhint="go" aria-label="Пароль" value="${esc(v.pass || '')}">${Enter.eye}</div>`,
    mail: v => `<input class="ent-i" id="ent-x" type="email" name="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="go" placeholder="Почта" aria-label="Почта" value="${esc(v || '')}">`,
    name: v => `<input class="ent-i" id="ent-x" type="text" name="given-name" autocomplete="given-name" autocapitalize="words" autocorrect="off" spellcheck="false" maxlength="40" enterkeyhint="go" placeholder="Имя" aria-label="Имя" value="${esc(v || '')}">`,
    pass: (v, m) => `<input class="vh" type="text" name="username" autocomplete="username" value="${esc(m || '')}" tabindex="-1" aria-hidden="true" readonly><input class="ent-i eyed" id="ent-x" type="password" name="password" autocomplete="current-password" maxlength="200" enterkeyhint="go" placeholder="Пароль" aria-label="Пароль">${Enter.eye}`,
    fresh: (v, m) => `<input class="vh" type="text" name="username" autocomplete="username" value="${esc(m || '')}" tabindex="-1" aria-hidden="true" readonly><input class="ent-i eyed" id="ent-x" type="password" name="new-password" autocomplete="new-password" maxlength="200" enterkeyhint="go" placeholder="Новый пароль" aria-label="Новый пароль">${Enter.eye}`,
    spare: () => '<input class="ent-i mono" id="ent-x" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="11" enterkeyhint="go" placeholder="XXXXX-XXXXX" aria-label="Запасной код">',
    code: () => otpHTML('Код из письма', true),
    app: () => otpHTML('Код из приложения', true)
  },
  // the new field comes while the old one still holds the keyboard of the phone
  put(o, back) {
    const was = this.field;
    if (was && o.still) return;
    // the way in, a new account and a new password are the same two fields: they stay where they are
    if (was && o.f === 'both' && was.dataset.f === 'both') return this.dress(was, o);
    const box = $('#ent-f'), el = document.createElement('div');
    el.className = 'ent-fi';
    el.dataset.f = o.f || '';
    el.innerHTML = o.html || (this.fields[o.f] ? this.fields[o.f](o.v || '', o.who || this.mail) : '');
    this.field = el;
    this.otp = null;
    box.append(el);
    const x = el.querySelector('#ent-x,.otp-x'), p = el.querySelector('#ent-p');
    if (p) {
      this.dress(el, o);
      // «next» on the keyboard goes to the password, not into the form that is only half full
      x.addEventListener('keydown', e => { if (e.key === 'Enter' && !p.value) { e.preventDefault(); p.focus({ preventScroll: true }); } });
    }
    if (el.querySelector('.otp')) this.otp = new Otp(el.querySelector('.otp'), v => this.send(v), more => { this.hit(more); if (more) this.clean(); });
    else for (const i of [x, p]) if (i) i.addEventListener('input', () => { if (o.f === 'spare') { const v = x.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); x.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v; } this.hit(); this.clean(); this.ready(); if (i === x) this.count(); });
    // on a phone the first question is seen whole, so the keyboard waits for a tap
    if (x && (mouse() || back)) (p && x.value ? p : x).focus({ preventScroll: true });
    if (was) {
      was.inert = true;
      was.classList.add('go');
      const gone = () => was.remove(), a = move(was, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,-10px,0)' }], { duration: 200, fill: 'forwards' });
      if (a) a.onfinish = gone; else gone();
      move(el, [{ opacity: 0, transform: 'translate3d(0,16px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 90, fill: 'backwards' });
    }
  },
  // which password this is, for the student and for the browser that remembers it
  dress(el, o) {
    const x = el.querySelector('#ent-x'), p = el.querySelector('#ent-p'), t = o.fresh ? 'Придумай пароль' : 'Пароль', was = p.placeholder;
    x.autocomplete = o.fresh ? 'username' : 'username webauthn';
    p.autocomplete = o.fresh ? 'new-password' : 'current-password';
    p.placeholder = t;
    p.setAttribute('aria-label', o.fresh ? 'Новый пароль' : 'Пароль');
    if (was && was !== t && !p.value) move(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
    this.count(o);
  },
  get v() {
    const f = this.field, x = f && f.querySelector('#ent-x'), p = f && f.querySelector('#ent-p');
    return this.otp ? this.otp.v : p ? { mail: x.value.trim(), pass: p.value.trim() } : x ? x.value.trim() : '';
  },
  // typing again takes the reproach away
  clean() { const s = $('#ent-s'); if (s && s.classList.contains('bad') && this.step) { this.say(this.step.o.sub || ''); if (this.step.o.tick) this.step.o.tick(); } },
  isMail: v => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v),
  good(o, v) { return o.f === 'both' ? this.isMail(v.mail) && !!v.pass : o.f === 'mail' ? this.isMail(v) : o.f === 'spare' ? v.length === 11 : o.f === 'code' || o.f === 'app' ? v.length === 6 : o.f === 'fresh' || o.f === 'pass' || o.f === 'name' ? v.length > 0 : true; },
  ready() { const b = $('#ent-go'), s = this.step; if (b && s) b.disabled = !this.good(s.o, this.v); },
  async send(code) {
    const s = this.step, v = code || this.v;
    if (!s || this.busy || !this.good(s.o, v)) return;
    const o = s.o, b = $('#ent-go');
    if (b && b.disabled) return;
    if (!o.check) return s.ok({ v });
    this.busy = true;
    if (b) b.disabled = true;
    if (this.otp) this.otp.busy(true);
    clearTimeout(this.hush);
    // a quick answer needs no sign of waiting
    const t = setTimeout(() => { if (this.orb) this.orb.set('wait'); }, 220), r = await o.check(v) || {};
    clearTimeout(t);
    if (this.step !== s || !this.run) return;
    this.busy = false;
    this.calm();
    if (r.err) {
      if (this.otp) this.otp.bad(); else move(this.field, [0, -7, 6, -4, 2, 0].map(x => ({ transform: `translate3d(${x}px,0,0)` })), { duration: 400, easing: 'linear' });
      this.say(wrongText(r), true);
      this.ready();
      const x = this.field.querySelector(o.f === 'both' && r.err !== 'mail' ? '#ent-p' : 'input:not(.vh)');
      if (x && (mouse() || this.field.contains(document.activeElement))) { x.focus({ preventScroll: true }); if (o.f === 'both') x.select(); }
      return;
    }
    s.ok({ v, r });
  },

  // ---------- the other ways ----------
  // what the server can do, and the question for the work before a letter
  async greet(again) { if (again || !this.hello || this.hello.err || Date.now() - this.hello.at > 1200000) this.hello = { ...(await Acc.ask('hello')), at: Date.now() }; return this.hello; },
  async ways(o) {
    const run = this.run, w = $('#ent-w'), h = await this.greet(), list = h.ways ? ['google', 'apple'].filter(k => h.ways[k]) : [];
    if (this.run !== run || !w.isConnected) return;
    if (list.length) {
      const b = $('#ent-go'), y = b.getBoundingClientRect().top;
      w.innerHTML = list.map(k => `<button class="lens" type="button" data-act="ent-way" data-v="${k}" aria-label="Войти через ${k === 'apple' ? 'Apple' : 'Google'}">${WAY_IC[k]}</button>`).join('');
      w.hidden = false;
      const d = y - b.getBoundingClientRect().top;
      for (const x of $('#ent-b').children) if (x !== w && d) move(x, [{ transform: `translate3d(0,${d}px,0)` }, { transform: 'none' }], { duration: 520 });
      move(w, [{ opacity: 0, transform: 'translate3d(0,8px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520 });
    }
    if (h.ways && !h.ways.mail) this.say(list.length ? 'По почте сейчас войти нельзя. Выбери другой способ.' : 'Вход скоро откроется. Прогресс на этом устройстве сохранён.');
    if (o.fresh) this.count(); else if (canKey() && !h.err) this.keyList(run);
  },
  // the count for the letter begins while the address is still being typed
  count(o = this.step && this.step.o) {
    if (!o || !o.fresh) return null;
    const v = this.v, m = String(v && v.mail || '').toLowerCase(), h = this.hello;
    if (this.wk && this.wk.m === m) return this.wk.p;
    if (this.wk) this.wk.stop.abort();
    this.wk = null;
    if (!h || !h.work || !this.isMail(m)) return null;
    const stop = new AbortController(), p = Toil.find(`${h.work.c}:${m}:`, h.work.bits, stop.signal).then(n => ({ c: h.work.c, n }));
    p.catch(() => {});
    this.wk = { m, stop, p };
    return p;
  },
  // a letter with a code to this address. A password that will not do is refused before the letter
  async letter(mail, pass) {
    const m = mail.toLowerCase();
    for (let i = 0; i < 2; i++) {
      const h = await this.greet(i > 0);
      if (h.err) return h;
      if (i && this.wk) { this.wk.stop.abort(); this.wk = null; }
      let work = null;
      if (this.wk && this.wk.m === m) try { work = await this.wk.p; } catch {}
      if (!work) work = { c: h.work.c, n: await Toil.find(`${h.work.c}:${m}:`, h.work.bits) };
      const r = await Acc.ask('code', { mail: m, work, ...(pass ? { pass } : {}) });
      if (r.err !== 'work') return r;
    }
    return { err: 'server' };
  },
  // passkeys: whoever has added one in the settings finds it over the keyboard
  async keyAsk() { const a = this.kq && Date.now() - this.kq.at < 240000 ? this.kq : { ...(await Acc.ask('passkey/ask')), at: Date.now() }; this.kq = a.err ? null : a; return a; },
  async keyGet(a, more) {
    const c = await navigator.credentials.get({ publicKey: { challenge: unb64url(a.c), rpId: a.rp, userVerification: 'required', timeout: 120000 }, ...more }), r = c.response;
    this.kq = null;
    return { id: c.id, user: r.userHandle ? b64url(r.userHandle) : '', clientData: b64url(r.clientDataJSON), authData: b64url(r.authenticatorData), sig: b64url(r.signature) };
  },
  async keyList(run) {
    try {
      if (!PublicKeyCredential.isConditionalMediationAvailable || !(await PublicKeyCredential.isConditionalMediationAvailable())) return;
      const a = await this.keyAsk();
      if (a.err || this.run !== run) return;
      if (this.keys) this.keys.abort();
      this.keys = new AbortController();
      const cred = await this.keyGet(a, { mediation: 'conditional', signal: this.keys.signal });
      if (this.run !== run) return;
      if (this.orb) this.orb.set('wait');
      const r = await Acc.ask('passkey', { t: a.t, cred, key: await Acc.key() });
      this.calm();
      if (r.err) { this.say(wrongText(r), true); return this.keyList(run); }
      this.step.ok({ in: r });
    } catch {}
  },

  // ---------- coming in ----------
  // mode: 'in' for who has been here, 'new' for a new account, 'lost' for a password that is forgotten
  async in(mode, note = '') {
    if (!mode) mode = S.trial ? 'new' : 'in';
    for (;;) {
      const old = mode === 'in', lost = mode === 'lost';
      const a = await this.ask({
        f: 'both', fresh: !old, ways: true, v: { mail: this.mail, pass: this.pw },
        cap: old ? 'Вход' : lost ? 'Восстановление доступа' : S.trial && S.level !== '?' ? `Сохраним уровень ${S.level} и\u00a0план` : 'Регистрация',
        h: old ? 'С\u00a0возвращением' : lost ? 'Новый пароль' : 'Создай аккаунт',
        sub: note || (old ? '' : 'Пароль от\u00a08 знаков. На\u00a0почту придёт код.'),
        b: old ? 'Войти' : 'Продолжить',
        low: old ? [['Не помню пароль', 'lost'], ['Создать аккаунт', 'new']] : lost ? [['Назад ко\u00a0входу', 'in']] : [['Уже есть аккаунт', 'in']],
        check: async v => old ? Acc.ask('password', { mail: v.mail, pass: v.pass, key: await Acc.key() }) : [...v.pass].length < 8 ? { err: 'weak', why: 'short' } : this.letter(v.mail, v.pass)
      });
      note = '';
      if (this.keys) this.keys.abort();
      if (a.in) return this.came(a.in);
      if (a.go) { mode = a.go; continue; }
      this.mail = a.v.mail; this.pw = a.v.pass;
      const r = old ? await this.second(a.r) : await this.code(a.r);
      if (r && r.note) note = r.note; else if (r) return this.came(r);
    }
  },
  // the letter after the address and the password: it proves the address
  async code(got) {
    // the first talk comes right after the code: its files are asked for now
    loadStyle('meet.css').catch(() => {}); loadScript('meet.js').catch(() => {}); loadScript('meadow.js').catch(() => {});
    const a = await this.slots({ cap: this.mail, got, low: [['Другая почта', 'mail']], first: () => this.letter(this.mail, this.pw), check: async v => Acc.ask('enter', { mail: this.mail, code: v, pass: this.pw, key: await Acc.key() }) });
    return a.go ? null : this.second(a.r);
  },
  // the second step, when it is needed: a letter on a new device, or the application with codes for who has added it
  async second(r) {
    if (!r.need) return r;
    const key = await Acc.key(), check = v => Acc.ask('second', { p: r.p, code: v, key, pass: this.pw || undefined });
    if (r.need === 'mail') {
      const a = await this.slots({ cap: this.mail ? `Новое устройство, ${this.mail}` : 'Новое устройство', got: r, low: [['Назад ко\u00a0входу', 'in']], first: () => Acc.ask('second/again', { p: r.p, key }), check });
      return a.go ? null : a.r;
    }
    for (let spare = false; ;) {
      const a = await this.ask({ f: spare ? 'spare' : 'app', cap: 'Подтверждение входа', h: spare ? 'Запасной код' : 'Код из\u00a0приложения', sub: spare ? 'Каждый код срабатывает один раз.' : 'Открой приложение с\u00a0кодами на\u00a0телефоне.', b: spare ? 'Войти' : '', low: [[spare ? 'Код из\u00a0приложения' : 'Запасной код', 'other']], check });
      if (a.go) { spare = !spare; continue; }
      return a.r;
    }
  },
  // six digits of a letter. first() sends it, got: it is on its way already. A new one can be sent after a while
  async slots({ cap, low = [], first, check, got }) {
    let r = got || null;
    for (let n = 0; ; n++) {
      let until = 0;
      const tick = () => { const n = Math.ceil((until - Date.now()) / 1000), s = $('#ent-s'); if (!s || s.classList.contains('bad')) return; if (n > 0) this.tickText(`Новый код через ${mmss(n * 1000)}`); else { clearInterval(this.tick); this.say('', false, false, ['Отправить новый код', 'again']); } };
      const go = () => { clearInterval(this.tick); if (!until) return; tick(); this.tick = setInterval(tick, 1000); };
      const p = this.ask({ f: 'code', cap, h: 'Код из\u00a0письма', sub: r ? '' : 'Отправляем код', still: n > 0, low, check, tick: go });
      if (!r) r = await first();
      if (r.err && !n && r.err !== 'often') return r;
      // the letter did not go out: the reason, and in a moment one more try
      if (r.err) { this.say(wrongText(r), true); until = Date.now() + Math.min(r.wait || 8, 60) * 1000; setTimeout(() => { const s = $('#ent-s'); if (s && this.step && this.step.o.check === check) { s.classList.remove('bad'); go(); } }, 4200); }
      else { until = Date.now() + (r.wait || 45) * 1000; go(); if (r.letter) this.post(r.letter); }
      const a = await p;
      clearInterval(this.tick);
      if (a.go === 'again') { r = null; continue; }
      return a;
    }
  },
  tickText(x) { const s = $('#ent-s'), i = s.querySelector('.sx:not(.go)'); if (!i || s.querySelector('button')) return this.say(x); s._x = x; i.className = 'sx still'; i.innerHTML = x.split(' ').map(w => `<i>${esc(w)}</i>`).join(' '); },
  // the door is open: the light turns green, the things of this student come from the server
  async came(r) {
    const run = this.run, ring = this.otp ? this.otp.good() : null, l = $('.ent-n');
    if (l) ACT['ent-n'](l);
    this.pw = '';
    if (this.orb) this.orb.flash();
    this.say(r.fresh ? 'Создаём аккаунт' : 'Готово');
    await Acc.took(r);
    const o = ring ? await ring : null;
    if (this.run !== run) return;
    // a new student is asked a few questions first
    if (!S.met && !S.history.some(h => !h.trial)) return this.meet();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    this.home(o);
  },
  // the first talk: a file of its own
  async meet() {
    const run = this.run;
    try { await loadScript('meet.js'); } catch { return this.home(null); }
    if (this.run === run) Meet.start();
  },
  // back from Google or Apple
  async hand(t) {
    this.busyLook('Входим');
    const r = t === 'no' ? { err: 'none' } : await Acc.ask('handoff', { t, key: await Acc.key() });
    if (!this.run) return;
    if (r.err) return this.in('in', t === 'no' ? 'Вход отменён. Попробуй ещё раз или выбери другой способ.' : wrongText(r.err === 'old' ? {} : r));
    const x = await this.second(r);
    if (x) this.came(x); else this.in('in');
  },
  busyLook(h) { swapText($('#ent-h'), h, true); if (this.orb) this.orb.set('wait'); this.size(); },
  // into the profile: the light goes over to it, the circle becomes the button of the lesson
  home(o) {
    const lit = this.orb && this.orb.ok && !calmMotion() ? { c: $('#ent-l'), orb: this.orb } : null, b = o && o.getBoundingClientRect();
    if (lit) { this.orb = null; Today.given = lit; }
    this.stop();
    try { history.replaceState({ s: 'home' }, '', location.pathname + location.search); } catch {}
    S.screen = '';
    Cab.open('today');
    const g = $('#td-go');
    if (!b || !b.width || !g || calmMotion()) return;
    const a = g.getBoundingClientRect(), f = document.createElement('div'), at = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    f.className = 'cb-mic';
    document.body.append(f);
    g.style.opacity = '0';
    f.animate([at(b), at(a)], { duration: 720, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' }).onfinish = () => { g.style.opacity = ''; f.remove(); };
  },
  // the letter of a preview, where no mail is sent
  post(l) {
    const w = $('.ent'), old = $('.ent-n'), n = document.createElement('button');
    if (old) old.remove();
    n.className = 'ent-n glass';
    n.type = 'button';
    n.dataset.act = 'ent-n';
    n.dataset.v = l.code;
    n.innerHTML = `<span class="ent-ni"><svg viewBox="32 28 128.5 114" aria-hidden="true"><path d="${MARK}"/></svg></span><span><b>Письмо от Studella</b><i>Код ${esc(l.code.slice(0, 3) + ' ' + l.code.slice(3))}</i></span><time>сейчас</time>`;
    w.append(n);
    move(n, [{ transform: 'translate3d(-50%,-130%,0)' }, { transform: 'translate3d(-50%,0,0)' }], { duration: 640, delay: 700, fill: 'backwards', easing: SPRING });
  }
};

Object.assign(ACT, {
  // out of the scene: to the page it was opened from
  'ent-x'() { if (typeof Meet !== 'undefined' && Meet.on) return Meet.skip(); const b = Enter.back; Enter.stop(); if (b) return b(); renderHome(); toTop(); },
  'ent-go'(b, v) { const s = Enter.step; if (s && !Enter.busy) s.ok({ go: v }); },
  'ent-eye'(b) { const x = b.parentNode.querySelector('input:not(.vh)'), on = x.type === 'password', n = x.value.length; x.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Скрыть пароль' : 'Показать пароль'); x.focus({ preventScroll: true }); x.setSelectionRange(n, n); },
  'ent-n'(b, v) { if (v && Enter.otp) Enter.otp.put(v); const a = move(b, [{ transform: 'translate3d(-50%,0,0)' }, { transform: 'translate3d(-50%,-130%,0)' }], { duration: 320, fill: 'forwards' }); if (a) a.onfinish = () => b.remove(); else b.remove(); },
  async 'ent-way'(b, v) {
    if (Enter.busy) return;
    const k = await Acc.key(), h = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(k))));
    location.href = `${API}/api/${v}?page=${encodeURIComponent(location.origin)}&k=${h}`;
  }
});
