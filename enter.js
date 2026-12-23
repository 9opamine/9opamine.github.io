'use strict';
// The way in, and every change of the account, in one frame: a living panel of light (glow.js) and beside it, or under it on a
// phone, one question, its answer and one large button. The light answers too: it brightens with every letter, runs round the
// panel while the server thinks and turns green when the way is open.

// ---------- the marks of the other ways in ----------
const WAY_IC = {
  google: '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285f4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10.1 10.1 0 0 1-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z"/><path fill="#34a853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.9-12.3-9.1H4.3v5.7A22 22 0 0 0 24 46z"/><path fill="#fbbc05" d="M11.7 28.2a13.2 13.2 0 0 1 0-8.4v-5.7H4.3a22 22 0 0 0 0 19.8z"/><path fill="#ea4335" d="M24 10.7c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A21.2 21.2 0 0 0 24 2 22 22 0 0 0 4.3 14.1l7.4 5.7c1.8-5.2 6.6-9.1 12.3-9.1z"/></svg>',
  apple: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>',
  face: sv('<path d="M3.6 8V6.6a3 3 0 0 1 3-3H8M16 3.6h1.4a3 3 0 0 1 3 3V8M20.4 16v1.4a3 3 0 0 1-3 3H16M8 20.4H6.6a3 3 0 0 1-3-3V16"/><path d="M8.6 9v1.3M15.4 9v1.3M12.2 9v3.2c0 .6-.4 1-1 1M8.8 15.5a4.7 4.7 0 0 0 6.4 0"/>', 'stroke-width="1.7"'),
  hand: sv('<path d="M12 10.6v3.1c0 2.3-.4 4.3-1.3 6.2M8.5 19c.7-1.6 1-3.3 1-5.2v-2.9a2.5 2.5 0 0 1 5 0v2.6c0 2.3-.3 4.3-.9 6.2M5.5 16.3c.4-1.2.6-2.4.6-3.7v-1.7a5.9 5.9 0 0 1 9.3-4.8M17.5 8.9c.3.6.4 1.3.4 2v2.3c0 1.8-.2 3.5-.5 5.1M4.3 7.7A9 9 0 0 1 12 3.3c3.1 0 5.8 1.6 7.4 4"/>', 'stroke-width="1.7"'),
  key: sv('<circle cx="8.3" cy="12" r="4.3"/><path d="M12.6 12H21M18 12v3.2M15.2 12v2"/>', 'stroke-width="1.8"')
};
// the marks in the round places of the fields and buttons (Lucide, ISC, see LICENSES.md)
const MARKS = Object.fromEntries(Object.entries({
  at: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  key: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  again: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2" ry="2"/><path d="M12 18h.01"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  trash: '<path d="M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
}).map(([k, v]) => [k, sv(v, 'stroke-width="1.7"')]));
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
const otpHTML = (name, auto) => `<div class="otp"><input class="otp-x" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="${auto ? 'one-time-code' : 'off'}" autocorrect="off" spellcheck="false" aria-label="${name}">${'<i></i>'.repeat(6)}</div>`;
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
    this.at.forEach((s, i) => { const b = s.getBoundingClientRect(), d = mid - (b.left + b.width / 2); s.animate([{ transform: 'none', borderRadius: getComputedStyle(s).borderRadius }, { transform: `translate3d(${d}px,0,0) scale(${(62 / b.width).toFixed(3)},${(62 / b.height).toFixed(3)})`, borderRadius: `${(b.width / 2).toFixed(1)}px / ${(b.height / 2).toFixed(1)}px` }], { duration: 460, delay: Math.abs(i - 2.5) * 16, easing: E, fill: 'both' }); });
    o.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.72)' }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 300, delay: 300, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'both' });
    o.firstElementChild.firstElementChild.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 260, delay: 470, easing: 'cubic-bezier(.3,0,.1,1)', fill: 'both' });
    await new Promise(ok => setTimeout(ok, 640));
    this.at.forEach(s => { s.style.opacity = '0'; });
    await new Promise(ok => setTimeout(ok, 220));
    return o;
  }
}

// ---------- words for what went wrong ----------
function waitText(n) {
  const [k, ...w] = n > 5400 ? [n / 3600, 'час', 'часа', 'часов'] : n > 90 ? [n / 60, 'минуту', 'минуты', 'минут'] : [n, 'секунду', 'секунды', 'секунд'], x = Math.max(1, Math.ceil(k));
  return `${x}\u00a0${nWord(x, ...w)}`;
}
// not about what has been typed: it stays as it is, and nothing is painted red
const ASIDE = /^(?:net|server|often|full|post|off|out)$/;
function wrongText(r) {
  const tries = n => `${nWord(n, 'Осталась', 'Осталось', 'Осталось')} ${n} ${nWord(n, 'попытка', 'попытки', 'попыток')}.`, soon = `через ${waitText(r.wait || 3600)}`;
  return {
    net: navigator.onLine === false ? 'Нет интернета. Проверь связь и\u00a0попробуй ещё раз.' : 'Сервер не\u00a0отвечает. Проверь интернет или попробуй чуть позже.',
    server: 'Сервер сейчас не\u00a0отвечает. Попробуй чуть позже.',
    full: `Письма на\u00a0сегодня закончились. ${Enter.hello && (Enter.hello.ways || {}).google ? `Войди через Google или попробуй ${soon}.` : `Попробуй ${soon}, прогресс сохранён.`}`,
    late: 'Прошло много времени. Войди ещё раз.',
    mail: 'Проверь адрес: кажется, в\u00a0нём ошибка.',
    off: 'Вход по почте сейчас недоступен.',
    post: 'Письмо не отправилось. Попробуй ещё раз.',
    often: `Слишком много попыток. Подожди ${waitText(r.wait || 60)}.`,
    slow: `Слишком много попыток. Подожди ${waitText(r.wait || 60)}.`,
    code: r.left === 0 ? 'Код не подошёл, попытки закончились. Запроси новый.' : `Код не подошёл.${r.left ? ' ' + tries(r.left) : ''}`,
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
  mail: '', pw: '', lit: null,
  html() {
    return `<div class="screen ent" style="${tv(teacher())}"><i class="en-p" id="ent-pn"></i><canvas class="en-l" id="ent-l" aria-hidden="true"></canvas><i class="en-k" id="ent-k"></i>
      <button class="en-b en-x" type="button" data-act="ent-x" aria-label="Закрыть">${IC.x}</button>
      <header class="en-t"><button class="en-b en-w" id="ent-w" type="button" data-act="ent-go" aria-label="Назад" hidden>${IC.chevL}</button><div class="en-c" id="ent-c"></div>${themeBtn('en-b')}</header>
      <div class="en-o" id="ent-o"><svg class="en-m" viewBox="32 28 128.5 114" aria-hidden="true"><path d="${MARK}"/></svg></div><div class="en-y" id="ent-y" aria-hidden="true">${LOGO}</div>
      <div class="en-q" id="ent-q"><h1 class="en-h" id="ent-h"></h1><p class="en-a" id="ent-s" role="status"></p></div>
      <form class="en-f" id="ent-m" novalidate><div class="en-g" id="ent-f"></div><div class="en-d" id="ent-b"></div></form>
      <p class="en-n" id="ent-nt"></p>
      <div class="veil fix" id="veil" hidden></div></div>`;
  },
  // flow: what is asked here, a chain of questions; back: the page to go back to
  open(flow, back) {
    this.stop();
    landStop();
    screenIn(back ? 'guard' : 'enter');
    app.innerHTML = this.html();
    // the light has come along from the results of the first lesson: its place is taken before anything is drawn
    const lit = this.lit, y = lit && lit.y;
    this.lit = null;
    if (lit) { const c = lit.c; c.id = 'ent-l'; c.className = 'en-l'; c.style.cssText = ''; $('#ent-l').replaceWith(c); $('.ent').classList.add('gl'); }
    toTop();
    document.title = `${back ? 'Защита' : 'Вход'} · ${BRAND}`;
    this.back = back || null;
    this.run = {};
    this.miss = 0;
    this.sized = false;
    this.end = new AbortController();
    if (lit) { this.orb = lit.orb; this.orb.shift(-y); this.orb.mood(''); this.sized = true; }
    else this.orb = window.Glow ? new Glow($('#ent-l')) : null;
    const f = $('#ent-m'), s = { signal: this.end.signal };
    f.addEventListener('submit', () => this.send());
    // a tap on a button keeps the keyboard of the phone open
    f.addEventListener('mousedown', e => { if (e.target.closest('button') && document.activeElement && document.activeElement.tagName === 'INPUT') e.preventDefault(); });
    this.ro = new ResizeObserver(() => this.size());
    for (const x of ['.ent', '#ent-pn', '#ent-o']) this.ro.observe($(x));
    if (window.visualViewport) visualViewport.addEventListener('resize', () => this.size(), s);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#veil').hidden) ACT['ent-x'](); }, s);
    Theme.tone = ['#efeff3', '#000000'];
    Theme.put();
    if (!back && !inside()) Wire.seen('enter');
    flow(this.run);
    if (!lit) return;
    const up = (x, d, y) => move($(x), [{ opacity: 0, transform: `translate3d(0,${y}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 640, delay: d, fill: 'backwards' });
    app.classList.remove('in');
    move($('.ent'), [{ backgroundColor: lit.gd }, { backgroundColor: getComputedStyle($('.ent')).backgroundColor }], { duration: 520 });
    up('.en-t', 60, -18); up('#ent-q', 110, 34); up('#ent-m', 170, 46);
  },
  stop() {
    this.run = null;
    this.pw = '';
    clearInterval(this.tick);
    if (this.end) { this.end.abort(); Theme.tone = null; }
    if (this.ro) this.ro.disconnect();
    if (this.keys) this.keys.abort();
    if (this.orb) this.orb.end();
    if (this.field) this.field.remove();
    if (this.wk) this.wk.stop.abort();
    this.orb = this.ro = this.end = this.keys = this.step = this.field = this.wk = this.otp = null;
  },
  // the light fills the panel, the glass stands in the free place over the words
  size() {
    const box = $('.ent'), H = box ? box.clientHeight : 0, g = this.orb;
    if (!H) return;
    box.dataset.low = box.clientWidth > 559 ? 0 : H < 340 ? 2 : H < 480 ? 1 : 0;
    $('#ent-o').dataset.m = this.show;
    if (!g || !g.ok) return;
    const a = box.getBoundingClientRect(), p = $('#ent-pn').getBoundingClientRect(), o = $('#ent-o').getBoundingClientRect(), full = !!box.dataset.full, wide = !full && p.height > a.height * 0.9;
    const m = box.dataset.full === 'low' ? this.room() : null, k = m ? Math.min(m.h * 0.7 / 116, p.width * 0.4 / 126, 3.6) : Math.min((o.height - (wide ? 0 : 30)) / (wide ? 290 : 116), p.width * (wide ? 0.42 : 0.46) / 126, wide ? 4.4 : 1.75);
    g.place({ x: p.left - a.left + p.width / 2, y: p.top - a.top + p.height / 2, w: p.width, h: p.height, r: parseFloat(getComputedStyle($('#ent-pn')).borderTopLeftRadius) || 44, lx: 0, ly: m ? -m.y : p.top + p.height / 2 - o.top - o.height / 2, k: this.show === 'none' || this.late || k < 0.36 ? 0 : k * (this.show === 'ball' ? 1.12 : 1), mo: this.show === 'ball' ? 1 : 0 }, !this.sized);
    if (this.step && this.step.o.laid) this.step.o.laid();
    this.sized = true;
  },
  // a computer: the light stands beside the card and has a lot of room
  get wide() { return window.matchMedia('(min-width:900px) and (min-height:520px)').matches; },
  // the unit of its sizes (--u in kit.css)
  get u() { return this.wide ? Math.max(0.9, Math.min(window.innerWidth / 1440, window.innerHeight / 860, 1.9)) : 1; },
  // the panel of the answers as it will stand when everything has come to its place, from the middle of the light
  card() {
    const pi = parseFloat(getComputedStyle($('#ent-k')).marginTop) * -1 || 0, g = $('#ent-f'), b = $('#ent-b'), q = $('#ent-q'), p = $('#ent-pn'), a = $('.ent').dataset.full === 'mid' ? q : g, z = $('.ent').dataset.full === 'end' ? g : b;
    const top = a.offsetTop - pi, low = z.offsetTop + z.offsetHeight + pi;
    return { w: g.offsetWidth + pi * 2, h: low - top, y: (top + low) / 2 - p.offsetTop - p.offsetHeight / 2 };
  },
  // the free place between the words and that panel, in the same measure
  room() { const q = $('#ent-q'), p = $('#ent-pn'), k = this.card(), top = q.offsetTop + q.offsetHeight - p.offsetTop - p.offsetHeight / 2, low = k.y - k.h / 2; return { y: (top + low) / 2, h: Math.max(0, low - top) }; },
  hit(more = true) { if (this.orb) this.orb.hit(more ? 1 : 0.4); },

  // ---------- one question ----------
  // o: { h, sub, f (the field), b (the word on the button), note (small, at the foot of the card),
  //   tabs ('in' or 'new'), at ([which, of how many]), back (the name of the way back), low: [[text, name]] other ways,
  //   show ('ball', 'none' or the glass), hero (what stands in the light instead of it), check(v) → { err } or the answer,
  //   full: the light takes the whole window and the answers lie on one panel, 'low' at its foot, 'mid' in the very middle,
  //   'end' in the middle with the button at the foot; laid(): called when the sizes are known }
  // gives { v, r } when the check has let it through, or { go: name } when another way was chosen
  ask(o) {
    const run = this.run;
    return new Promise(ok => {
      const back = !!this.step, box = $('.ent'), was = back ? this.places() : null, full = o.full || '';
      this.old = was && { ...was, f: box.dataset.f, full: box.dataset.full || '', ask: box.classList.contains('en-ask'), low: box.dataset.low };
      const far = this.far = !!was && this.old.full !== full, q0 = (far || (was && this.old.f === 'hi')) && $('#ent-q').cloneNode(true);
      this.step = { o, ok: x => { if (this.run === run && run) ok(x); }, n: (this.step ? this.step.n : 0) + 1 };
      this.busy = false;
      const l = $('.ent-n');
      if (l) ACT['ent-n'](l);
      // a word that stands in the light goes first, then the glass comes to its place
      const word = !!was && !!this.orb && !!this.orb.type && this.orb.type.on > 0;
      if (word) this.orb.write([]);
      box.dataset.f = o.f || '';
      if (full) box.dataset.full = full; else delete box.dataset.full;
      box.classList.toggle('en-ask', !!o.at && !full);
      // another scene: the words begin when the title is near its new place
      $('#ent-q').style.setProperty('--dl', far ? '330ms' : was && this.old.f === 'hi' ? '300ms' : was ? '140ms' : '70ms');
      this.top(o, !back);
      // out of its scene the old title goes with it, the new one begins anew
      if (q0) { q0.style.cssText = 'width:100%;height:100%;margin:0'; if (this.old.f !== 'hi') this.leave(q0, was.q, '', 150); for (const x of ['#ent-h', '#ent-s']) { const e = $(x); e.replaceChildren(); e._x = ''; } }
      swapText($('#ent-h'), o.h, !back);
      this.say(o.sub || '', false, !back);
      const nt = $('#ent-nt');
      if (nt.innerHTML !== (o.note || '')) { nt.innerHTML = o.note || ''; if (back) move(nt, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 200, fill: 'backwards' }); }
      const y = $('#ent-y');
      if (!y.querySelector('.logo')) y.innerHTML = LOGO;
      this.hero(o, !back);
      this.put(o, back);
      this.foot(o, back);
      clearTimeout(this.wake);
      this.late = far || word;
      if (this.late) this.wake = setTimeout(() => { this.late = false; if (this.step) this.size(); }, 300);
      this.size();
      if (was) this.fly(was, far);
      this.old = null;
    });
  },
  // the large button and what stands beside it. A button that goes on being one stays the same, only its words change
  foot(o, back) {
    const b = $('#ent-b'), low = (o.low || []).filter(Boolean), one = !!o.b && !o.link && !o.red && !o.ways && !low.length, old = one && back && b.children.length === 1 && $('#ent-go'), word = `<span></span><i>${IC.arrow}</i>`;
    if (old && old.matches('button:not(.red)')) {
      const gone = old.getAnimations().filter(a => a.effect && a.effect.getTiming().fill === 'forwards');
      old.classList.remove('busy');
      for (const a of gone) a.cancel();
      if (gone.length) move(old, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 160, fill: 'backwards' });
      return this.btn({ x: o.b, ic: o.ic, soft: o.soft, off: o.off, v: o.bv });
    }
    const was = b.querySelector('.en-go');
    if (was && !o.b && back && this.old) this.leave(was, this.old.go, 'en-d', 140);
    b.innerHTML = `${o.b ? o.link ? `<a class="en-go" id="ent-go" href="${esc(o.link)}">${word}</a>` : `<button class="en-go${o.red ? ' red' : ''}" id="ent-go" type="submit">${word}</button>` : ''}${o.ways ? '<div class="en-j" id="ent-j" hidden></div>' : ''}${low.length ? `<div class="en-j">${low.map(([x, v]) => `<button class="en-v" type="button" data-act="ent-go" data-v="${v}">${x}</button>`).join('')}</div>` : ''}`;
    if (o.b) this.btn({ x: o.b, ic: o.ic, soft: o.soft, off: o.off, v: o.bv }, true);
    // the application opens over the page; when the student is back, the next question is here
    if (o.link) b.firstElementChild.addEventListener('click', () => { const s = this.step; setTimeout(() => { if (this.step === s) s.ok({ v: '' }); }, 900); });
    if (o.ways) this.ways(o);
  },
  // where everything stands now, as it is seen
  places() {
    const r = x => { const e = $(x); return e ? e.getBoundingClientRect() : null; };
    return { q: r('#ent-q'), b: r('#ent-b'), go: r('#ent-go'), k: r('#ent-k'), c: r('#ent-c'), w: r('#ent-w'), x: r('.en-x'), th: r('.en-t .thb'), g: r('#ent-f'), o: r('#ent-o'), p: r('#ent-pn'), a: r('.ent'), cw: r('#ent-c > *') };
  },
  // Everything goes to its new place from where it was. Within a scene that is quick; from scene to scene the card itself changes
  // its place and its shape, the light flows under it, and all of it starts and stops softly together
  fly(was, far) {
    const T = far ? { duration: 860, easing: 'cubic-bezier(.45,0,.1,1)' } : { duration: 560 }, at = {}, el = { q: $('#ent-q'), b: $('#ent-b'), go: $('#ent-go'), k: $('#ent-k'), c: $('#ent-c'), w: $('#ent-w'), x: $('.en-x'), th: $('.en-t .thb') };
    for (const a of this.going || []) a.cancel();
    this.going = [];
    for (const k in el) at[k] = el[k] ? el[k].getBoundingClientRect() : null;
    // 'add' keeps what only moves on the same clock as the panel, whose size changes too: nothing runs ahead of it
    const go = (e, frames, o = T) => { const a = move(e, frames, frames.every(f => f.transform && f.opacity == null) ? { ...o, composite: 'add' } : o); if (a) this.going.push(a); return a; }, mid = r => r.left + r.width / 2, some = r => r && r.width > 0;
    const shift = (k, dy) => { const a = was[k], z = at[k]; if (!some(a) || !some(z)) return; const dx = mid(a) - mid(z), y = dy(a, z); if (Math.abs(dx) + Math.abs(y) > 0.6) go(el[k], [{ transform: `translate3d(${dx}px,${y}px,0)` }, { transform: 'none' }]); };
    if (!far) shift('q', (a, z) => a.bottom - z.bottom);
    shift('b', (a, z) => a.top - z.top);
    for (const k of ['c', 'w', 'th', 'x']) if (some(was[k]) && some(at[k]) && Math.abs(mid(was[k]) - mid(at[k])) > 300 && k !== 'c') go(el[k], [{ opacity: 0 }, { opacity: 1 }], { duration: 480, delay: 320, fill: 'backwards' }); else shift(k, (a, z) => a.top - z.top);
    // the button and the scale keep their middle and change their width
    for (const [k, e] of [['go', el.go], ['c', el.c.firstElementChild]]) { const a = k === 'c' ? this.old.cw : was[k], z = k === 'c' ? e && e.getBoundingClientRect() : at[k]; if (e && some(a) && some(z) && Math.abs(a.width - z.width) > 1) go(e, [{ width: a.width + 'px', marginLeft: (z.width - a.width) / 2 + 'px' }, { width: z.width + 'px', marginLeft: '0px' }]); }
    if (!far || calmMotion()) return;
    // the card. On a phone the ground under the light becomes the panel, and the other way round
    const a = was.a, ground = r => ({ left: a.left, right: a.right, width: a.width, top: r.bottom, height: a.bottom - r.bottom }), k0 = some(was.k) ? was.k : ground(was.p), shown = some(at.k), p1 = $('#ent-pn').getBoundingClientRect(), k1 = shown ? at.k : ground(p1), from = some(was.k);
    const c = document.createElement('i'), s = r => ({ left: r.left - a.left + 'px', top: r.top - a.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    c.className = 'en-k';
    c.style.cssText = 'display:block;position:absolute;inset:auto;margin:0;grid-area:auto;background:var(--kg)';
    el.k.after(c);
    el.k.style.visibility = 'hidden';
    const m = go(c, [{ ...s(k0), opacity: from ? 1 : 0, ...(from ? {} : { borderRadius: '0px' }) }, { opacity: 1, offset: from ? 0.01 : 0.2 }, { ...s(k1), opacity: shown ? 1 : 0, ...(shown ? {} : { borderRadius: '0px' }) }]), gone = () => { c.remove(); if (!$('.ent') || !$('.ent').querySelector('.en-k[style*="absolute"]')) el.k.style.visibility = ''; };
    if (m) { m.onfinish = gone; m.oncancel = gone; } else gone();
    // what comes lies on the card, so it comes with it; what was on the card goes out with it
    const by = [mid(k0) - mid(k1), k0.top + k0.height / 2 - k1.top - k1.height / 2];
    if (shown) for (const x of [$('#ent-f'), $('.ent').dataset.full === 'mid' && $('#ent-q')]) if (x) go(x, [{ transform: `translate3d(${by[0]}px,${by[1]}px,0)` }, { transform: 'none' }]);
    if (this.ghosts) for (const h of this.ghosts) go(h, [{ transform: 'none' }, { transform: `translate3d(${-by[0]}px,${-by[1]}px,0)` }]);
  },
  // What goes away stays where it stood and as it looked, whatever the new question says about it: a frame of its own keeps it
  leave(e, r, cls, ms = 170) {
    const o = this.old, g = document.createElement('div'), h = document.createElement('div');
    if (!o || !r || !r.width || calmMotion()) return e.remove();
    g.className = `ent en-old${o.ask ? ' en-ask' : ''}`;
    g.dataset.f = o.f || ''; g.dataset.low = o.low || 0;
    if (o.full) g.dataset.full = o.full;
    g.inert = true;
    h.className = cls;
    h.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0`;
    g.style.cssText = $('.ent').style.cssText;
    h.append(e); g.append(h); app.append(g);
    for (const x of g.querySelectorAll('[id]')) x.removeAttribute('id');
    if (this.far && (cls === 'en-g' || cls === 'en-d')) (this.ghosts = this.ghosts || []).push(h);
    const done = () => { g.remove(); this.ghosts = null; }, m = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
    m.onfinish = done;
  },
  // over the words: the way back, and in the middle the choice between the two doors, how far the talk is, or the name
  top(o, now) {
    const c = $('#ent-c'), w = $('#ent-w'), kind = o.tabs ? 'tabs' : o.at ? 'at' : 'name';
    w.hidden = !o.back;
    w.dataset.v = o.back || '';
    $('.ent').classList.toggle('en-bk', !!o.back);
    if (c.dataset.k !== kind) {
      c.dataset.k = kind;
      c.innerHTML = kind === 'tabs' ? '<div class="en-s" role="group" aria-label="Вход или регистрация"><b></b><button type="button" data-act="ent-go" data-v="in">Вход</button><button type="button" data-act="ent-go" data-v="new">Регистрация</button></div>' : kind === 'at' ? `<div class="en-r">${progHTML('ent-at', 'Вопросы')}</div>` : `<span class="en-z">${LOGO}</span>`;
      if (!now) move(c.firstElementChild, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
      if (kind === 'at') c.getBoundingClientRect();
    }
    if (kind === 'tabs') { c.firstElementChild.dataset.on = o.tabs; for (const b of c.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.v === o.tabs)); }
    if (kind === 'at') { const p = $('#ent-at'), [i, n] = o.at; p.style.setProperty('--p', i / n); p.setAttribute('aria-valuenow', Math.round(i / n * 100)); p.setAttribute('aria-valuetext', `${i} из ${n}`); }
  },
  // what stands in the light: the glass, the ball of a teacher, or a thing of the question itself
  hero(o, now) {
    const w = $('#ent-o'), old = w.querySelector('.en-u:not(.go)'), html = o.hero || '';
    this.show = o.show || (html ? 'none' : '');
    if ((w._h || '') === html) return;
    w._h = html;
    if (old) { old.classList.add('go'); if (this.old) this.leave(old, this.old.o, 'en-o', 240); else { const a = move(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 220, fill: 'forwards' }); if (a) a.onfinish = () => old.remove(); else old.remove(); } }
    if (!html) return;
    const d = document.createElement('div');
    d.className = 'en-u';
    d.innerHTML = html;
    w.append(d);
    if (!now) move(d, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: this.old && this.old.f === 'hi' ? 300 : 120, fill: 'backwards' });
  },
  // the large button: its word, its mark, and whether it calls (dark) or waits (quiet). v: another way instead of the answer
  btn({ x, ic = 'arrow', soft = false, off = false, v = '' }, now) {
    const b = $('#ent-go');
    if (!b) return;
    swapText(b.firstElementChild, x, now);
    if (b.dataset.ic !== ic) { b.dataset.ic = ic; b.lastElementChild.innerHTML = MARKS[ic] || IC[ic] || ''; }
    b.classList.toggle('soft', soft);
    if (b.tagName !== 'BUTTON') return;
    b.disabled = off;
    b.type = v ? 'button' : 'submit';
    if (v) { b.dataset.act = 'ent-go'; b.dataset.v = v; } else { delete b.dataset.act; delete b.dataset.v; }
  },
  // the line under the title: a hint, or what went wrong. The place is the same, so nothing moves
  say(x, bad, now, en) {
    const s = $('#ent-s');
    if (!s) return;
    s.classList.toggle('bad', !!bad);
    s.lang = en ? 'en' : 'ru';
    // one sentence on a plate needs no full stop
    swapText(s, bad && !/[.!?]\s/.test(x) ? x.replace(/\.$/, '') : x, now);
  },
  eye: `<button class="en-e" type="button" data-act="ent-eye" aria-label="Показать пароль" aria-pressed="false">${IC.eye}</button>`,
  row: (ic, input, end = '') => `<label class="en-i"><i>${MARKS[ic]}</i>${input}${end}</label>`,
  fields: {
    // the address over the password, both in one form: the browser offers them together and keeps them together
    both: v => Enter.row('at', `<input id="ent-x" type="email" name="email" inputmode="email" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="next" placeholder="Почта" aria-label="Почта" value="${esc(v.mail || '')}">`)
      + Enter.row('key', `<input id="ent-p" type="password" name="password" maxlength="200" enterkeyhint="go" placeholder="Пароль" aria-label="Пароль" value="${esc(v.pass || '')}">`, `<u id="ent-z"></u>${Enter.eye}`)
      + '<div class="en-aid" id="ent-u" inert><div><button class="en-v" type="button" data-act="ent-go" data-v="lost">Не помню пароль</button></div></div>',
    mail: v => Enter.row('at', `<input id="ent-x" type="email" name="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="go" placeholder="Новая почта" aria-label="Новая почта" value="${esc(v || '')}">`),
    name: v => Enter.row('user', `<input id="ent-x" type="text" name="given-name" autocomplete="given-name" autocapitalize="words" autocorrect="off" spellcheck="false" maxlength="40" enterkeyhint="go" placeholder="Имя" aria-label="Имя" value="${esc(v || '')}">`),
    pass: (v, m) => `<input class="vh" type="text" name="username" autocomplete="username" value="${esc(m || '')}" tabindex="-1" aria-hidden="true" readonly>${Enter.row('key', '<input id="ent-x" type="password" name="password" autocomplete="current-password" maxlength="200" enterkeyhint="go" placeholder="Пароль" aria-label="Пароль">', Enter.eye)}`,
    fresh: (v, m) => `<input class="vh" type="text" name="username" autocomplete="username" value="${esc(m || '')}" tabindex="-1" aria-hidden="true" readonly>${Enter.row('key', '<input id="ent-x" type="password" name="new-password" autocomplete="new-password" maxlength="200" enterkeyhint="go" placeholder="Новый пароль" aria-label="Новый пароль">', `<u id="ent-z"></u>${Enter.eye}`)}`,
    spare: () => Enter.row('shield', '<input class="mono" id="ent-x" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="11" enterkeyhint="go" placeholder="XXXXX-XXXXX" aria-label="Запасной код">'),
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
    el.className = 'en-fi';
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
    else for (const i of [x, p]) if (i) i.addEventListener('input', () => { if (o.f === 'spare') { const v = x.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10); x.value = v.length > 5 ? v.slice(0, 5) + '-' + v.slice(5) : v; } this.hit(); this.clean(); this.long(); if (i === x) this.count(); });
    this.long();
    // on a phone the first question is seen whole, so the keyboard waits for a tap
    if (x && (mouse() || back)) (p && x.value ? p : x).focus({ preventScroll: true });
    if (was) {
      was.inert = true;
      if (this.old) this.leave(was, this.old.g, 'en-g', this.far ? 140 : 170); else was.remove();
      // one after another, from below
      const items = el.children.length === 1 && el.firstElementChild.children.length > 1 && !el.querySelector('.en-i,.otp,.qa-n') ? el.firstElementChild.children : el.children;
      [...items].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: (this.far ? this.old.k && this.old.k.width && !this.old.full && this.wide ? 560 : 380 : this.old && this.old.f === 'hi' ? 240 : 90) + i * 28, fill: 'backwards' }));
    }
  },
  // which password this is, for the student and for the browser that remembers it
  dress(el, o) {
    const x = el.querySelector('#ent-x'), p = el.querySelector('#ent-p'), t = o.fresh ? 'Придумай пароль' : 'Пароль', was = p.placeholder;
    x.autocomplete = o.fresh ? 'username' : 'username webauthn';
    p.autocomplete = o.fresh ? 'new-password' : 'current-password';
    p.placeholder = t;
    p.setAttribute('aria-label', o.fresh ? 'Новый пароль' : 'Пароль');
    if (was !== t && !p.value) move(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
    this.aid(o.tabs === 'in' && this.miss > 1);
    this.long(o);
    this.count(o);
  },
  // how much is missing in a new password, at the end of its line
  long(o = this.step && this.step.o) {
    const z = $('#ent-z'), i = z && z.parentElement.querySelector('input');
    if (!z || !o) return;
    const n = [...i.value.trim()].length, fresh = o.fresh || o.f === 'fresh';
    z.textContent = !fresh || n >= 8 ? '' : n ? `ещё ${8 - n}` : window.innerWidth < 375 ? 'от\u00a08' : 'от\u00a08 знаков';
    i.closest('.en-i').classList.toggle('full', !!i.value);
  },
  // the way out for who has forgotten: it comes after the second password that did not fit
  aid(on) { const u = $('#ent-u'); if (!u || u.classList.contains('on') === on) return; u.classList.toggle('on', on); u.inert = !on; },
  get v() {
    const f = this.field, x = f && f.querySelector('#ent-x'), p = f && f.querySelector('#ent-p');
    return this.otp ? this.otp.v : p ? { mail: x.value.trim(), pass: p.value.trim() } : x ? x.value.trim() : '';
  },
  // typing again takes the reproach away
  clean() { for (const x of document.querySelectorAll('.en-i.bad')) x.classList.remove('bad'); const s = $('#ent-s'); if (s && s.classList.contains('bad') && this.step) this.say(this.step.o.sub || ''); },
  isMail: v => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v),
  good(o, v) { return o.f === 'both' ? this.isMail(v.mail) && !!v.pass || this.filled() : o.f === 'mail' ? this.isMail(v) : o.f === 'spare' ? v.length === 11 : o.f === 'code' || o.f === 'app' ? v.length === 6 : o.f === 'fresh' || o.f === 'pass' || o.f === 'name' ? v.length > 0 : true; },
  filled() { try { return !!this.field.querySelector('#ent-p:autofill'); } catch { return false; } },
  // the button of a form always calls: pressed too early, it goes to what is missing
  lack() {
    const o = this.step.o, f = this.field, x = f && f.querySelector('#ent-x'), p = f && f.querySelector('#ent-p'), i = p && this.isMail(x.value.trim()) ? p : x || f && f.querySelector('.otp-x');
    if (!i) return;
    i.focus({ preventScroll: true });
    if (i === x && x.value.trim() && (o.f === 'both' || o.f === 'mail')) { this.say('Проверь адрес почты', true); x.closest('.en-i').classList.add('bad'); }
    move(i.closest('.en-i') || i.parentElement, [0, -7, 6, -4, 2, 0].map(x => ({ transform: `translate3d(${x}px,0,0)` })), { duration: 400, easing: 'linear' });
  },
  async send(code) {
    const s = this.step, v = code || this.v;
    if (!s || this.busy) return;
    if (!this.good(s.o, v)) return this.lack();
    const o = s.o, b = $('#ent-go');
    if (b && b.disabled && !code) return;
    if (!o.check) return s.ok({ v });
    this.busy = true;
    if (b && !code) { b.disabled = true; b.classList.add('busy'); }
    if (this.otp) this.otp.busy(true);
    // a quick answer needs no sign of waiting
    const t = setTimeout(() => { if (this.orb) this.orb.wait(true); }, 220), at = Date.now();
    let r = await o.check(v) || {};
    // the line has broken: a code is asked about once more by itself, the server gives the same answer again
    for (let i = 0; i < 2 && r.err === 'net' && this.otp && Date.now() - at < 9000 && this.step === s; i++) { this.say('Связь прервалась. Пробуем ещё раз'); await new Promise(ok => setTimeout(ok, 1200 + i * 1800)); if (this.step === s) r = await o.check(v) || {}; }
    clearTimeout(t);
    if (this.orb) this.orb.wait(false);
    if (this.step !== s || !this.run) return;
    this.busy = false;
    if (b) b.classList.remove('busy');
    if (r.err === 'late') return s.ok({ go: 'late' });
    if (r.err) {
      const x = this.field.querySelector(o.f === 'both' && r.err !== 'mail' ? '#ent-p' : 'input:not(.vh)'), row = x && x.closest('.en-i'), aside = ASIDE.test(r.err);
      if (this.otp && aside && o.tick) { this.otp.busy(false); this.held = this.otp.v; o.tick(); } else if (this.otp) this.otp.bad(); else if (row && !aside) { row.classList.add('bad'); move(row, [0, -7, 6, -4, 2, 0].map(x => ({ transform: `translate3d(${x}px,0,0)` })), { duration: 400, easing: 'linear' }); }
      if (this.orb) this.orb.flash(true);
      this.say(wrongText(r), true);
      if (b && !code) b.disabled = false;
      if (x && !aside && (mouse() || this.field.contains(document.activeElement))) { x.focus({ preventScroll: true }); if (o.f === 'both') x.select(); }
      return;
    }
    s.ok({ v, r });
  },

  // ---------- the other ways ----------
  // what the server can do, and the question for the work before a letter
  async greet(again) { if (again || !this.hello || this.hello.err || Date.now() - this.hello.at > 1200000) this.hello = { ...(await Acc.ask('hello')), at: Date.now() }; return this.hello; },
  async ways(o) {
    const run = this.run, w = $('#ent-j'), known = this.hello && this.hello.ways, h = await this.greet(), list = h.ways ? ['google', 'apple'].filter(k => h.ways[k]) : [];
    if (this.run !== run || !w.isConnected) return;
    if (list.length) {
      w.innerHTML = list.map(k => `<button class="en-v" type="button" data-act="ent-way" data-v="${k}">${WAY_IC[k]}${k === 'apple' ? 'Apple' : 'Google'}</button>`).join('');
      w.setAttribute('role', 'group');
      w.setAttribute('aria-label', 'Войти через');
      w.hidden = false;
      if (!known) move(w, [{ opacity: 0, transform: 'translate3d(0,10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520 });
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
      if (this.orb) this.orb.wait(true);
      const r = await Acc.ask('passkey', { t: a.t, cred, key: await Acc.key() });
      if (this.orb) this.orb.wait(false);
      if (r.err) { this.say(wrongText(r), true); return this.keyList(run); }
      this.step.ok({ in: r });
    } catch {}
  },

  // ---------- coming in ----------
  // mode: 'in' for who has been here, 'new' for a new account, 'lost' for a password that is forgotten
  async in(mode, note = '') {
    if (!mode) mode = S.trial ? 'new' : 'in';
    for (;;) {
      const old = mode === 'in', lost = mode === 'lost', lv = S.trial && S.level !== '?' ? S.level : '';
      const a = await this.ask({
        f: 'both', fresh: !old, ways: !lost, v: { mail: this.mail, pass: this.pw }, tabs: lost ? '' : mode, back: lost ? 'in' : '',
        h: old ? 'Продолжим|разговор' : lost ? 'Новый|пароль' : 'Начнём|разговор',
        sub: note || (old ? 'Преподаватель помнит, на\u00a0чём вы остановились' : lost ? 'Придумай другой, а\u00a0мы пришлём код для\u00a0подтверждения' : lv ? `Сохраним уровень ${lv} и\u00a0соберём программу под\u00a0тебя` : 'Создай аккаунт, и\u00a0мы соберём программу под\u00a0тебя'),
        b: old ? 'Войти' : lost ? 'Получить код' : 'Создать аккаунт',
        note: old ? 'На\u00a0новом устройстве попросим код из\u00a0письма' : lost || S.trial ? '' : 'Первый урок бесплатный: 10\u00a0минут, без\u00a0карты',
        check: async v => {
          if (!old) return [...v.pass].length < 8 ? { err: 'weak', why: 'short' } : this.letter(v.mail, v.pass);
          const r = await Acc.ask('password', { mail: v.mail, pass: v.pass, key: await Acc.key() });
          if (r.err === 'pass' && ++this.miss > 1 || r.err === 'often') this.aid(true);
          return r;
        }
      });
      note = '';
      if (this.keys) this.keys.abort();
      if (a.in) return this.came(a.in);
      if (a.go) { const v = this.v; if (v && v.mail != null) { this.mail = v.mail; this.pw = ''; } mode = a.go; continue; }
      this.mail = a.v.mail; this.pw = a.v.pass;
      const r = old ? await this.second(a.r) : await this.code(a.r);
      if (r && r.note) note = r.note; else if (r) return this.came(r);
    }
  },
  // the letter after the address and the password: it proves the address
  async code(got) {
    // the first talk comes right after the code: its files are asked for now
    loadStyle('meet.css').catch(() => {}); loadScript('meet.js').catch(() => {}); loadScript('meadow.js').catch(() => {});
    const a = await this.slots({ to: this.mail, got, back: 'mail', first: () => this.letter(this.mail, this.pw), check: async v => Acc.ask('enter', { mail: this.mail, code: v, pass: this.pw, key: await Acc.key() }) });
    return a.go || a.err ? null : this.second(a.r);
  },
  // the second step, when it is needed: a letter on a new device, or the application with codes for who has added it
  async second(r) {
    if (!r.need) return r;
    const key = await Acc.key(), check = v => Acc.ask('second', { p: r.p, code: v, key, pass: this.pw || undefined }), late = { note: wrongText({ err: 'late' }) };
    if (r.need === 'mail') {
      const a = await this.slots({ to: this.mail, sub: 'Новое устройство. ', got: r, back: 'in', first: () => Acc.ask('second/again', { p: r.p, key }), check });
      return a.go === 'late' || a.err ? late : a.go ? null : a.r;
    }
    for (let spare = false; ;) {
      const a = await this.ask({ f: spare ? 'spare' : 'app', h: spare ? 'Запасной|код' : 'Код из|приложения', sub: spare ? 'Каждый код срабатывает один раз' : 'Открой приложение с\u00a0кодами на\u00a0телефоне', back: 'in', b: spare ? 'Войти' : '', low: [[spare ? 'Код из\u00a0приложения' : 'Запасной код', 'other']], check });
      if (a.go === 'other') { spare = !spare; continue; }
      return a.go === 'late' ? late : a.go ? null : a.r;
    }
  },
  // six digits of a letter. first() sends it, got: it is on its way already. A new one can be sent after a while
  async slots({ to = '', sub = '', low = [], back = '', first, check, got }) {
    let r = got || null;
    const sent = sub + (to ? `${sub ? 'Код отправили' : 'Отправили код'} на\u00a0${to}` : 'Отправили код на\u00a0почту');
    for (let n = 0; ; n++) {
      let until = 0;
      this.held = '';
      const wait = { ic: 'again', soft: true, v: 'again' };
      // a whole code that could not be asked about waits in its places: the button asks once more
      const tick = () => { if (this.busy) return; if (this.held && this.otp && this.otp.v === this.held) return this.btn({ x: 'Проверить код' }); const k = Math.ceil((until - Date.now()) / 1000); if (k > 0) return this.btn({ ...wait, x: `Новый код через ${mmss(k * 1000)}`, off: true }, true); clearInterval(this.tick); this.btn({ ...wait, x: 'Отправить новый код' }); };
      const p = this.ask({ f: 'code', h: 'Проверь|почту', sub: r ? sent : 'Отправляем код', still: n > 0, low, back, check, tick, b: 'Отправляем код', ic: 'again', soft: true, off: true, bv: 'again' });
      if (!r) r = await first();
      if (r.err === 'late' || (r.err && !n && r.err !== 'often')) return r;
      // the letter did not go out: the reason, and in a moment one more try
      if (r.err) { this.say(wrongText(r), true); until = Date.now() + Math.min(r.wait || 8, 60) * 1000; }
      else { this.step.o.sub = sent; this.say(sent); until = Date.now() + (r.wait || 45) * 1000; if (r.letter) this.post(r.letter); }
      clearInterval(this.tick);
      tick();
      this.tick = setInterval(tick, 1000);
      const a = await p;
      clearInterval(this.tick);
      if (a.go === 'again') { r = null; continue; }
      return a;
    }
  },
  // the door is open: the light turns green, the things of this student come from the server
  async came(r) {
    const run = this.run, ring = this.otp ? this.otp.good() : null, l = $('.ent-n');
    if (l) ACT['ent-n'](l);
    this.pw = '';
    if (this.orb) this.orb.flash();
    this.say(r.fresh ? 'Создаём аккаунт' : 'Готово');
    const b = $('#ent-go');
    if (b && !ring) this.btn({ x: 'Готово', ic: 'check' }); else if (b) { move(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: 'forwards' }); b.disabled = true; }
    await Acc.took(r);
    // the first lesson goes to the server, or everything of an old student comes from there. Nobody waits for the first
    const slow = setTimeout(() => { if (this.run === run) this.busyLook(r.fresh ? 'Создаём|аккаунт' : 'Загружаем|уроки', false); }, 1600);
    await Promise.race([Acc.join(), new Promise(ok => setTimeout(ok, r.fresh ? 5000 : 25000))]);
    clearTimeout(slow);
    if (ring) await ring;
    if (this.run !== run) return;
    if (this.orb) this.orb.wait(false);
    if (!(await this.whole())) return;
    // a new student is asked a few questions first
    if (!S.met && !S.history.some(h => !h.trial)) return this.meet();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    this.home();
  },
  // An old student on a new device: until the lessons and the words have come nothing is asked, or the talk would begin anew
  // and write over what is there already. True when everything is here
  async whole() {
    const run = this.run;
    while (Acc.how === 2 && Acc.s) {
      const p = this.ask({ h: 'Связь|прервалась', sub: 'Уроки и\u00a0слова в\u00a0целости, осталось их\u00a0загрузить', b: 'Попробовать ещё раз', ic: 'again', check: async () => await Acc.join() ? {} : { err: 'net' } }), step = this.step, stop = new AbortController();
      // they may come by themselves in the meantime
      document.addEventListener('news', () => { if (!Acc.how) step.ok({}); }, { signal: stop.signal });
      await p;
      stop.abort();
      if (this.run !== run) return false;
    }
    return true;
  },
  // the first talk: a file of its own
  async meet() {
    const run = this.run;
    // the page was opened anew before the things of an old student had come
    if (Acc.how === 2) { this.busyLook('Загружаем|уроки'); await Promise.race([Acc.join(), new Promise(ok => setTimeout(ok, 15000))]); if (this.run !== run) return; if (this.orb) this.orb.wait(false); if (!(await this.whole())) return; if (S.met || S.history.some(h => !h.trial)) return this.home(); }
    try { await loadScript('meet.js'); } catch { return this.home(); }
    if (this.run === run) Meet.start();
  },
  // back from Google or Apple
  async hand(t) {
    this.busyLook('Входим');
    let r = { err: 'none' };
    if (t !== 'no') for (let i = 0; i < 3; i++) { r = await Acc.ask('handoff', { t, key: await Acc.key() }); if (r.err !== 'net' || !this.run) break; await new Promise(ok => setTimeout(ok, 1500)); }
    if (this.orb) this.orb.wait(false);
    if (!this.run) return;
    if (r.err) return this.in('in', t === 'no' ? 'Вход отменён. Попробуй ещё раз или выбери другой способ.' : wrongText(r.err === 'old' ? {} : r));
    const x = await this.second(r);
    if (x && !x.note) this.came(x); else this.in('in', x ? x.note : '');
  },
  busyLook(h, now = true) { this.top({}, now); swapText($('#ent-h'), h, now); this.say('', false, now); if (this.orb) this.orb.wait(true); this.size(); },
  // into the profile: the light floods the screen and draws together again as the light of the first page
  // fall: out of the programme just made. Its panel falls to dust, the title comes down and this is the first page already
  home(fall) {
    const el = $('.ent'), g = this.orb, lit = el && g && g.ok && g.ready && !calmMotion() ? g : null, W = el ? el.clientWidth : 0, H = el ? el.clientHeight : 0, r = x => $(x).getBoundingClientRect();
    const at = fall && lit ? { h: r('#ent-h'), go: r('#ent-go'), a: $('#ent-s')._x || '', x: $('#ent-go').firstElementChild._x || '', gd: getComputedStyle(el).backgroundColor, fs: parseFloat(getComputedStyle($('#ent-h')).fontSize) } : null;
    if (at && !(window.Dust && Dust.blow([$('#ent-k'), ...$('#ent-f').querySelectorAll('li')]))) this.fade([$('#ent-k'), $('#ent-f')]);
    if (lit) this.orb = null;
    this.stop();
    try { history.replaceState({ s: 'home' }, '', location.pathname + location.search); } catch {}
    S.screen = '';
    if (!lit) return Cab.open('today');
    if (at) { Cab.lit = { c: $('#ent-l'), orb: lit, at }; return Cab.open('today'); }
    el.inert = true;
    el.classList.add('en-off');
    lit.place({ x: W / 2, y: H / 2, w: W + 4, h: H + 4, r: 0, k: 0 });
    setTimeout(() => { Cab.lit = { c: $('#ent-l'), orb: lit }; Cab.open('today'); }, 430);
  },
  // without the graphics card the panel only goes out: a still picture of it does that over the page that comes
  fade(els) {
    const w = document.createElement('div'), box = $('.ent');
    w.className = 'ent en-old'; w.inert = true;
    w.dataset.f = box.dataset.f; w.dataset.full = box.dataset.full;
    w.style.cssText = `${box.style.cssText};position:fixed;z-index:95`;
    for (const x of els) { const b = x.getBoundingClientRect(), k = x.cloneNode(true); for (const y of [k, ...k.querySelectorAll('[id]')]) y.removeAttribute('id'); k.style.cssText = `position:absolute;left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px;margin:0`; w.append(k); }
    document.body.append(w);
    w.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,-14px,0)' }], { duration: 460, easing: 'ease-in', fill: 'forwards' }).onfinish = () => w.remove();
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
  'ent-go'(b, v) { const s = Enter.step; if (s && !Enter.busy && !(s.o.tabs && s.o.tabs === v)) s.ok({ go: v }); },
  'ent-eye'(b) { const x = b.parentNode.querySelector('input:not(.vh)'), on = x.type === 'password', n = x.value.length; x.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Скрыть пароль' : 'Показать пароль'); x.focus({ preventScroll: true }); x.setSelectionRange(n, n); },
  'ent-n'(b, v) { if (v && Enter.otp) Enter.otp.put(v); const a = move(b, [{ transform: 'translate3d(-50%,0,0)' }, { transform: 'translate3d(-50%,-130%,0)' }], { duration: 320, fill: 'forwards' }); if (a) a.onfinish = () => b.remove(); else b.remove(); },
  async 'ent-way'(b, v) {
    if (Enter.busy) return;
    // the page is left only when there is somebody to go to
    if (!Enter.hello || Date.now() - Enter.hello.at > 60000) { const g = await Enter.greet(true); if (g.err) return Enter.say(wrongText(g), true); }
    const k = await Acc.key(), h = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(k))));
    location.href = `${API}/api/${v}?page=${encodeURIComponent(location.origin)}&k=${h}`;
  }
});
