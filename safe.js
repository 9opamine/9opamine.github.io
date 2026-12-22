'use strict';
// How an account is guarded: a section of the profile, and the changes themselves. A change is a question on the scene of
// the way in. Before it the server wants a fresh proof that this is the student, not somebody at an open computer.

// ---------- a code for the camera of a phone ----------
// QR, model 2, bytes, error correction M, versions 1 to 13: enough for the address of any key
const QR = (() => {
  // of each version: bytes of correction in a block, blocks of the first kind, data bytes in them, blocks of the second kind
  const V = [, [10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0], [16, 4, 27, 0], [18, 4, 31, 0], [22, 2, 38, 2], [22, 3, 36, 2], [26, 4, 43, 1], [30, 1, 50, 4], [22, 6, 36, 2], [22, 8, 37, 1]];
  const E = new Uint8Array(512), L = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) { E[i] = x; L[x] = i; x = x << 1 ^ (x & 128 ? 285 : 0); }
  for (let i = 255; i < 512; i++) E[i] = E[i - 255];
  const mul = (a, b) => a && b ? E[L[a] + L[b]] : 0;
  // the bytes of correction of one block
  const fix = (d, n) => {
    let g = [1];
    for (let i = 0; i < n; i++) { const h = new Array(g.length + 1).fill(0); g.forEach((c, k) => { h[k] ^= c; h[k + 1] ^= mul(c, E[i]); }); g = h; }
    const r = [...d, ...new Array(n).fill(0)];
    for (let i = 0; i < d.length; i++) { const f = r[i]; if (f) g.forEach((c, k) => { r[i + k] ^= mul(c, f); }); }
    return r.slice(d.length);
  };
  const bch = (v, g, n) => { let x = v << n; while (32 - Math.clz32(x) > n) x ^= g << 32 - Math.clz32(x) - n - 1; return v << n | x; };
  const MASK = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y >> 1) + (x / 3 | 0)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2];
  function make(text) {
    const bytes = new TextEncoder().encode(text), v = V.findIndex((r, i) => i && r[1] * r[2] + r[3] * (r[2] + 1) >= bytes.length + (i < 10 ? 2 : 3)), [ec, a, k, b] = V[v], N = 17 + v * 4;
    // the bits: what it is, how long, the bytes, and a filling
    const bits = [], put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }, all = a * k + b * (k + 1);
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16);
    for (const x of bytes) put(x, 8);
    put(0, Math.min(4, all * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    const d = [];
    for (let i = 0; i < bits.length; i += 8) d.push(bits.slice(i, i + 8).reduce((s, x) => s << 1 | x, 0));
    for (let i = 0; d.length < all; i++) d.push(i % 2 ? 17 : 236);
    // the blocks go one through another
    const bl = [], out = [];
    for (let i = 0, o = 0; i < a + b; i++) { const n = k + (i < a ? 0 : 1); bl.push(d.slice(o, o + n)); o += n; }
    const cs = bl.map(x => fix(x, ec));
    for (let i = 0; i <= k; i++) for (const x of bl) if (i < x.length) out.push(x[i]);
    for (let i = 0; i < ec; i++) for (const x of cs) out.push(x[i]);
    // the picture: the corners, the lines between them, the small marks
    const m = Array.from({ length: N }, () => new Int8Array(N).fill(-1)), set = (y, x, c) => { if (y >= 0 && x >= 0 && y < N && x < N) m[y][x] = c; };
    for (const [y, x] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const r = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(y + i, x + j, r === 2 || r === 4 ? 0 : 1); }
    const at = [];
    if (v > 1) { const n = (v / 7 | 0) + 2, s = n === 2 ? 0 : Math.ceil((v * 4 + 4) / (n - 1) / 2) * 2; for (let i = 0, p = N - 7; i < n - 1; i++, p -= s) at.unshift(p); at.unshift(6); }
    for (const y of at) for (const x of at) if (m[y][x] < 0) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(y + i, x + j, Math.max(Math.abs(i), Math.abs(j)) === 1 ? 0 : 1);
    for (let i = 8; i < N - 8; i++) { if (m[6][i] < 0) m[6][i] = 1 - i % 2; if (m[i][6] < 0) m[i][6] = 1 - i % 2; }
    if (v > 6) { const x = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const y = i / 3 | 0, z = N - 11 + i % 3; m[y][z] = m[z][y] = x >> i & 1; } }
    const form = (g, mask) => {
      // M is written as 00
      const x = bch(mask, 0x537, 10) ^ 0x5412, q = i => x >> i & 1;
      for (let i = 0; i < 6; i++) g[i][8] = q(i);
      g[7][8] = q(6); g[8][8] = q(7); g[8][7] = q(8);
      for (let i = 9; i < 15; i++) g[8][14 - i] = q(i);
      for (let i = 0; i < 8; i++) g[8][N - 1 - i] = q(i);
      for (let i = 8; i < 15; i++) g[N - 15 + i][8] = q(i);
      g[N - 8][8] = 1;
    };
    form(m, 0);
    const free = m.map(r => r.map(c => c < 0 ? 1 : 0));
    // the data goes up and down in columns of two
    let i = 0;
    for (let x = N - 1; x > 0; x -= 2) { if (x === 6) x = 5; for (let s = 0; s < N; s++) for (let j = 0; j < 2; j++) { const up = (x + 1 & 2) === 0, y = up ? N - 1 - s : s, c = x - j; if (free[y][c]) { m[y][c] = i < out.length * 8 ? out[i >> 3] >> 7 - (i & 7) & 1 : 0; i++; } } }
    // of the eight patterns the one that is easiest for a camera
    const cost = g => {
      let s = 0, on = 0;
      const line = f => { let run = 0, c = -1, h = 0; for (let k = 0; k < N; k++) { const x = f(k); if (x === c) { if (++run === 5) s += 3; else if (run > 5) s++; } else { run = 1; c = x; } h = (h << 1 | x) & 2047; if (k > 9 && (h === 1488 || h === 93)) s += 40; } };
      for (let y = 0; y < N; y++) { line(k => g[y][k]); line(k => g[k][y]); for (let x = 0; x < N; x++) { on += g[y][x]; if (y && x && g[y][x] === g[y - 1][x] && g[y][x] === g[y][x - 1] && g[y][x] === g[y - 1][x - 1]) s += 3; } }
      return s + Math.floor(Math.abs(on * 20 / (N * N) - 10)) * 10;
    };
    let best = null, low = Infinity;
    MASK.forEach((f, n) => { const g = m.map((r, y) => r.map((c, x) => free[y][x] && !f(y, x) ? 1 - c : c)); form(g, n); const c = cost(g); if (c < low) { low = c; best = g; } });
    return best;
  }
  // drawn with soft corners: neighbours grow together, a lonely one is round; the three marks are whole shapes
  return {
    make,
    svg(text) {
      const g = make(text), N = g.length, on = (y, x) => y >= 0 && x >= 0 && y < N && x < N && !!g[y][x], eye = (y, x) => (y < 7 && (x < 7 || x > N - 8)) || (y > N - 8 && x < 7), r = 0.46;
      let d = '';
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (on(y, x) && !eye(y, x)) {
        const u = on(y - 1, x), l = on(y, x - 1), b = on(y + 1, x), e = on(y, x + 1), a = !u && !l ? r : 0, c = !u && !e ? r : 0, f = !b && !e ? r : 0, h = !b && !l ? r : 0, k = (q, i, j) => q ? `a${q} ${q} 0 0 1 ${i * q} ${j * q}` : '';
        d += `M${(x + a).toFixed(2)} ${y}h${(1 - a - c).toFixed(2)}${k(c, 1, 1)}v${(1 - c - f).toFixed(2)}${k(f, -1, 1)}h${(f + h - 1).toFixed(2)}${k(h, -1, -1)}v${(h + a - 1).toFixed(2)}${k(a, 1, -1)}z`;
      }
      const eyes = [[0, 0], [N - 7, 0], [0, N - 7]].map(([x, y]) => `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1.7" fill="none" stroke="currentColor"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx=".9"/>`).join('');
      return `<svg class="sf-qr" viewBox="-3 -3 ${N + 6} ${N + 6}" fill="currentColor" role="img" aria-label="QR-код для приложения с кодами"><path d="${d}"/>${eyes}</svg>`;
    }
  };
})();

// ---------- the section ----------
const WAY_NAME = { google: 'Google', apple: 'Apple' };
// the lock of this device: a face, a finger or a code, as the device itself calls it
const KEY_WORD = KEY_AS[0] === 'ключу' ? 'Вход без\u00a0пароля' : `Вход по\u00a0${KEY_AS[0]}`;
const HAPPENED = {
  made: () => 'Аккаунт создан', in: x => ['Вход', x], out: x => x === 'others' ? 'Остальные сеансы завершены' : ['Сеанс завершён', x], pw: () => 'Пароль изменён', 'pw-off': () => 'Пароль убран', totp: () => 'Приложение с\u00a0кодами подключено', 'totp-off': () => 'Приложение с\u00a0кодами отключено',
  ask: () => 'Код из\u00a0письма: при\u00a0каждом входе', 'ask-off': () => 'Код из\u00a0письма: на\u00a0новом устройстве',
  spare: () => 'Вход по запасному коду', 'spare-new': () => 'Созданы новые запасные коды', key: x => [`${KEY_WORD} включён`, x], 'key-off': x => [`${KEY_WORD} отключён`, x], mail: x => ['Почта изменена', x], link: x => `Добавлен вход через ${WAY_NAME[x] || x}`, 'link-off': x => `Вход через ${WAY_NAME[x] || x} отключён`
};
const hourOf = at => new Date(at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
const Safe = {
  m: null,
  row: (id, name, about, act) => `<li><button class="sf-b" data-act="sf" data-v="${id}"><b>${name}</b><span>${about}</span><u>${act}</u></button></li>`,
  // a thing that can only be taken away: another device, a key
  thing: (kind, id, name, about, x) => `<li class="sf-i"><b>${esc(name)}</b><span>${about}</span>${x ? `<button class="ib" data-act="${kind}" data-v="${esc(id)}" aria-label="${x}: ${esc(name)}">${IC.x}</button>` : ''}</li>`,
  html() {
    const a = Acc.me;
    if (!a) return '';
    const rest = a.dev.filter(d => !d.me), more = a.keys.length || a.totp;
    return `<ul class="sf">${this.row('mail', 'Почта', a.mail ? esc(a.mail) : 'Не указана', a.mail ? 'Изменить' : 'Добавить')}
      ${this.row('pass', 'Пароль', a.pw ? 'Задан' : 'Не задан', a.pw ? 'Изменить' : 'Задать')}
      ${a.totp || !a.pw || !a.mail ? '' : this.row('ask', 'Код из\u00a0письма', a.ask === 'always' ? 'При каждом входе' : 'Только на\u00a0новом устройстве', 'Изменить')}
      ${a.ids.map(k => this.row('un-' + k, WAY_NAME[k] || k, 'Вход подключён', 'Отключить')).join('')}</ul>
      <h3 class="sf-h">Устройства</h3>
      <ul class="sf">${a.dev.map(d => this.thing('sf-dev', d.id, d.dev, d.me ? 'Это устройство' : [Date.now() - d.seen < 900000 ? 'Сейчас' : whenOf(d.seen), esc(d.place)].filter(Boolean).join(', '), d.me ? '' : 'Завершить сеанс')).join('')}</ul>
      ${rest.length > 1 ? '<div class="sf-a"><button class="me-a" data-act="sf-others">Выйти на\u00a0остальных устройствах</button></div>' : ''}
      <h3 class="sf-h">Данные</h3>
      <ul class="sf">${this.row('all', 'Все данные', 'Уроки, словарь и\u00a0память преподавателя', 'Скачать')}${this.row('wipe', 'Аккаунт', 'Удаляется сразу и\u00a0навсегда', 'Удалить')}</ul>
      <div class="sf-a"><button class="me-a" data-act="sf-more" aria-expanded="false" aria-controls="sf-more">Дополнительно</button></div>
      <div><div class="pr-o" id="sf-more" data-shut="1" inert><div>
        <ul class="sf sf-x">${canKey() ? this.row('key', KEY_WORD, more && a.keys.length ? 'Включён' : 'Без пароля и\u00a0кодов', 'Включить') : ''}
        ${a.keys.map(k => this.thing('sf-key', k.id, k.name, k.seen > k.at + 60000 ? `Последний вход: ${whenOf(k.seen).toLowerCase()}` : `Включено: ${whenOf(k.at).toLowerCase()}`, 'Отключить')).join('')}
        ${this.row('totp', 'Приложение с\u00a0кодами', a.totp ? `Подключено. ${a.spare ? `${a.spare} ${nWord(a.spare, 'запасной код', 'запасных кода', 'запасных кодов')}` : 'Запасных кодов не осталось'}` : 'Код из\u00a0приложения вместо письма', a.totp ? 'Настроить' : 'Подключить')}</ul>
        ${a.log.length ? `<h3 class="sf-h">Последние события</h3><ol class="sf-l">${a.log.slice(0, 8).map(e => { const w = (HAPPENED[e.what] || (() => ''))(e.x), [x, y] = Array.isArray(w) ? w : [w, '']; return x ? `<li><b>${esc(x)}</b><span>${whenOf(e.at)}, ${hourOf(e.at)}</span>${y ? `<small>${esc(y)}</small>` : ''}</li>` : ''; }).join('')}</ol>` : ''}
      </div></div></div>`;
  },
  // what the server knows now, and whether it will want a proof
  async news() { const m = await Acc.call('may'); this.m = m.ok ? { ok: true, till: Date.now() + m.left * 1000 } : m.err === 'confirm' ? m : null; },
  // the section is shown anew without a jump: only what has changed is drawn
  draw() {
    const r = $('#me-safe');
    if (!r || r.querySelector('.un')) return;
    const h = this.html(), open = !!r.querySelector('#sf-more[data-shut="0"]');
    if (r._h === h) return;
    r._h = h;
    r.innerHTML = h;
    if (open) this.more(r.querySelector('[data-act=sf-more]'), true);
    Me.names();
  },
  more(b, now) { const p = $('#sf-more'), on = p.dataset.shut === '1'; if (now) p.style.transition = 'none'; p.parentElement.classList.toggle('open', on); p.dataset.shut = on ? '0' : '1'; p.inert = !on; b.setAttribute('aria-expanded', String(on)); if (now) { p.getBoundingClientRect(); p.style.transition = ''; } else if (on) setTimeout(() => { if (p.isConnected) p.scrollIntoView({ block: 'nearest', behavior: calmMotion() ? 'instant' : 'smooth' }); }, 420); },

  // ---------- a change ----------
  // f: the questions of this change; it says 'done' when something has changed
  begin(f) { Enter.open(async run => { const r = await f(); if (Enter.run !== run) return; if (r === 'done') await this.done(); else if (r !== 'stay' && Enter.back) Enter.back(); }, () => this.home()); },
  home() { const h = history.state; if (h && h.s === 'guard' && !PREVIEW) { this.wayBack = setTimeout(() => { if (S.screen === 'guard') Cab.open('me', 'safe'); }, 400); history.back(); } else Cab.open('me', 'safe'); },
  // it is done: the light is green for a moment, then the section with the new state
  async done() {
    const run = Enter.run, ring = Enter.otp ? Enter.otp.good() : null;
    if (Enter.orb) Enter.orb.flash();
    if (ring) await ring;
    await new Promise(ok => setTimeout(ok, ring ? 260 : 640));
    if (Enter.run === run && Enter.back) Enter.back();
  },
  // a mistake that is not about what was typed
  async stop(r) { await Enter.ask({ cap: 'Вход и\u00a0защита', h: 'Не получилось', sub: r.err === 'way' ? 'Выйди и\u00a0войди снова: так мы убедимся, что это ты.' : r.err === 'confirm' ? 'Прошло много времени. Начни изменение ещё раз.' : wrongText(r), b: 'Назад' }); return ''; },
  // the proof: a passkey, a code of the application, a code of a letter or the password, whichever this account has
  async may() {
    let m = this.m;
    if (!m || (m.ok && m.till < Date.now() + 60000)) { Enter.busyLook(''); m = await Acc.call('may'); if (m.ok) m = { ok: true, till: Date.now() + m.left * 1000 }; Enter.calm(); }
    if (m.ok) return true;
    if (m.err !== 'confirm') return this.stop(m);
    const NAME = { passkey: KEY_AS[0] === 'ключу' ? 'Подтвердить без\u00a0пароля' : `Подтвердить по\u00a0${KEY_AS[0]}`, totp: 'Код из\u00a0приложения', mail: 'Код из\u00a0письма', pass: 'Пароль' }, at = w => ['pass', 'passkey', 'totp', 'mail'].indexOf(w), ways = m.ways.filter(w => w !== 'passkey' || canKey()).sort((a, b) => at(a) - at(b)), cap = 'Подтверждение';
    for (let i = 0; ;) {
      const w = ways[i], low = ways.filter(x => x !== w).map(x => [NAME[x], x]);
      let a;
      if (w === 'passkey') { const q = await Enter.keyAsk(); if (q.err) return this.stop(q); a = await Enter.ask({ cap, h: 'Это точно\u00a0ты?', sub: 'Перед изменением защиты нужно подтвердить вход.', html: this.glyph(), b: NAME.passkey, low, check: async () => { try { return await Acc.call('sure', { t: q.t, cred: await Enter.keyGet(q) }); } catch { return { err: 'nosign' }; } } }); }
      else if (w === 'pass') a = await Enter.ask({ f: 'pass', cap, h: 'Введи пароль', b: 'Подтвердить', low, who: Acc.me.mail, check: v => Acc.call('sure', { pass: v }) });
      else if (w === 'totp') a = await Enter.ask({ f: 'app', cap, h: 'Код из\u00a0приложения', sub: 'Подойдёт и\u00a0запасной код.', low: [['Запасной код', 'spare'], ...low], check: v => Acc.call('sure', { code: v }) });
      else if (w === 'spare') a = await Enter.ask({ f: 'spare', cap, h: 'Запасной код', b: 'Подтвердить', low, check: v => Acc.call('sure', { code: v }) });
      else { a = await Enter.slots({ cap: `Подтверждение, ${m.mail}`, low, first: () => Acc.call('sure/letter'), check: v => Acc.call('sure', { code: v }) }); if (a.err) return this.stop(a); }
      if (a.go) { const k = ways.indexOf(a.go); if (k < 0) { ways.push(a.go); i = ways.length - 1; } else i = k; continue; }
      this.m = { ok: true, till: Date.now() + 540000 };
      return true;
    }
  },
  glyph: () => `<span class="sf-g">${WAY_IC[KEY_AS[1]]}</span>`,
  // ---------- each of the changes ----------
  async mail() {
    if (!(await this.may())) return '';
    for (;;) {
      const a = await Enter.ask({ f: 'mail', cap: Acc.me.mail ? `Сейчас ${Acc.me.mail}` : 'Вход и\u00a0защита', h: 'Новая почта', sub: 'Пришлём на\u00a0неё код.', b: 'Получить код', check: v => Acc.call('mail/start', { mail: v }) });
      const b = await Enter.slots({ cap: a.v, got: a.r, low: [['Другая почта', 'mail']], first: () => Acc.call('mail/start', { mail: a.v }), check: v => Acc.call('mail/set', { mail: a.v, code: v }) });
      if (b.err) return this.stop(b);
      if (b.go) continue;
      return 'done';
    }
  },
  async pass() {
    if (!(await this.may())) return '';
    const pw = Acc.me.pw;
    await Enter.ask({ f: 'fresh', cap: 'Вход и\u00a0защита', h: pw ? 'Новый пароль' : 'Придумай пароль', sub: `От\u00a08 знаков.${pw ? ' На\u00a0других устройствах нужно будет войти снова.' : ''}`, b: 'Сохранить', who: Acc.me.mail, check: v => [...v].length < 8 ? { err: 'weak', why: 'short' } : Acc.call('pass/set', { pass: v }) });
    return 'done';
  },
  // when a letter is asked for besides the password
  async ask() {
    if (!(await this.may())) return '';
    const all = Acc.me.ask === 'always', a = await Enter.ask({ cap: 'Вход и\u00a0защита', h: 'Код из\u00a0письма', sub: all ? 'Сейчас нужен при\u00a0каждом входе.' : 'Сейчас нужен только на\u00a0новом устройстве.', b: all ? 'Только на\u00a0новом устройстве' : 'Спрашивать каждый раз', low: [['Оставить как есть', 'no']], check: () => Acc.call('pass/ask', { always: !all }) });
    return a.go ? '' : 'done';
  },
  async key() {
    if (!(await this.may())) return '';
    const q = await Acc.call('key/ask');
    if (q.err) return this.stop(q);
    const on = KEY_AS[0], many = q.have.map(id => ({ type: 'public-key', id: unb64url(id) }));
    await Enter.ask({
      cap: 'Вход без\u00a0пароля', h: on === 'ключу' ? 'Быстрый вход' : on === 'отпечатку' ? 'Вход по\u00a0отпечатку' : on, sub: onApple ? 'Лицо остаётся на\u00a0твоём устройстве, к\u00a0нам приходит только подтверждение.' : 'Всё остаётся на\u00a0твоём устройстве, к\u00a0нам приходит только подтверждение.', html: this.glyph(), b: 'Включить',
      check: async () => {
        try {
          const c = await navigator.credentials.create({ publicKey: { challenge: unb64url(q.c), rp: { id: q.rp, name: BRAND }, user: { id: unb64url(q.user), name: q.name, displayName: q.show }, pubKeyCredParams: q.algs.map(alg => ({ type: 'public-key', alg })), excludeCredentials: many, authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, attestation: 'none', timeout: 120000 } });
          return await Acc.call('key/add', { t: q.t, cred: { clientData: b64url(c.response.clientDataJSON), attestation: b64url(c.response.attestationObject) } });
        } catch (e) { return { err: e && e.name === 'InvalidStateError' ? 'have' : 'nokey' }; }
      }
    });
    return 'done';
  },
  async totp() {
    if (!(await this.may())) return '';
    if (Acc.me.totp) {
      const n = Acc.me.spare, a = await Enter.ask({ cap: 'Приложение с\u00a0кодами', h: 'Подключено', sub: n ? `Запасных кодов осталось: ${n}. Новые заменят старые.` : 'Запасных кодов не осталось. Создай новые.', b: 'Новые запасные коды', low: [['Отключить приложение', 'off']] });
      if (a.go) { const b = await Enter.ask({ cap: 'Приложение с\u00a0кодами', h: 'Отключить?', sub: 'Вместо него на\u00a0новом устройстве придёт код в\u00a0письме.', b: 'Отключить', red: true, low: [['Оставить', 'no']], check: () => Acc.call('totp/off') }); return b.go ? '' : 'done'; }
      const r = await Acc.call('totp/spare');
      return r.err ? this.stop(r) : this.spare(r.spare, 'Запасные коды обновлены');
    }
    const r = await Acc.call('totp/start');
    if (r.err) return this.stop(r);
    const near = !mouse(), key = r.key.match(/.{1,4}/g).map(x => `<i>${x}</i>`).join(' ');
    for (let word = near; ;) {
      const a = await Enter.ask({ cap: 'Подключение', h: near ? 'Приложение с\u00a0кодами' : word ? 'Ключ для\u00a0приложения' : 'Наведи камеру', sub: near ? 'Подойдут «Пароли» на\u00a0iPhone, Google Authenticator и\u00a0другие.' : word ? 'Добавь его в\u00a0приложение с\u00a0кодами вручную.' : 'Открой на\u00a0телефоне «Пароли», Google Authenticator или\u00a0другое приложение с\u00a0кодами.', html: word ? `<button class="sf-k" type="button" data-act="sf-copy" data-v="${r.key}" aria-label="Скопировать ключ"><b>${key}</b></button>` : `<span class="sf-q">${QR.svg(r.url)}</span>`, b: near ? 'Добавить в\u00a0приложение' : 'Дальше', link: near ? r.url : '', low: near ? [['Скопировать ключ', 'copy']] : [[word ? 'Показать QR-код' : 'Ввести ключ вручную', 'word']] });
      if (a.go === 'word') { word = !word; continue; }
      if (a.go === 'copy') { const ok = await copyText(r.key); Enter.say(ok ? 'Ключ скопирован. Вставь его в\u00a0приложение.' : 'Выдели ключ и\u00a0скопируй его.'); await new Promise(t => setTimeout(t, 1400)); }
      const b = await Enter.ask({ f: 'app', cap: 'Подключение', h: 'Код из\u00a0приложения', sub: 'Studella уже в\u00a0списке приложения. Введи шесть цифр.', low: [['Назад к\u00a0ключу', 'back']], check: v => Acc.call('totp/on', { code: v }) });
      if (b.go) continue;
      return this.spare(b.r.spare, 'Приложение подключено');
    }
  },
  // eight codes for the day when the phone is not here; they are shown once
  async spare(list, cap) {
    if (Enter.orb) Enter.orb.flash();
    const text = `Запасные коды ${BRAND}. Каждый срабатывает один раз.\n\n${list.join('\n')}\n`;
    let sub = 'Помогут войти без\u00a0телефона. Каждый срабатывает один раз.', b = 'Скопировать', saved = false;
    for (;;) {
      const a = await Enter.ask({ cap, h: 'Запасные коды', sub, html: `<ol class="sf-s">${list.map(x => `<li>${x}</li>`).join('')}</ol>`, still: saved, b, low: saved ? [] : [['Скачать файлом', 'file']] });
      if (saved) return '';
      if (a.go) saveFile('studella-codes.txt', text, 'text/plain'); else if (!(await copyText(list.join('\n')))) saveFile('studella-codes.txt', text, 'text/plain');
      sub = a.go ? 'Файл сохранён. Держи его в\u00a0надёжном месте.' : 'Скопировано. Сохрани их в\u00a0надёжном месте.'; b = 'Готово'; saved = true;
    }
  },
  async wipe() {
    if (!(await this.may())) return '';
    const n = S.history.length, w = S.dict.length, what = [n && `${n} ${nUrok(n)}`, w && `${w} ${nWord(w, 'слово', 'слова', 'слов')}`].filter(Boolean).join(' и\u00a0');
    const a = await Enter.ask({ cap: Acc.me.mail || 'Вход и\u00a0защита', h: 'Удалить аккаунт?', sub: `${what ? `Исчезнут ${what}, план и\u00a0память преподавателя.` : 'Исчезнут план и\u00a0память преподавателя.'} Вернуть их будет нельзя.`, b: 'Удалить навсегда', red: true, low: [['Оставить', 'no']], check: () => Acc.call('wipe') });
    if (a.go) return '';
    if (Enter.orb) Enter.orb.flash();
    Enter.say('Аккаунт удалён');
    setTimeout(() => Acc.gone(true, true), 1100);
    return 'stay';
  },
  // these need no question of their own: only the proof, when the last one is too old
  async quick(name, body, then) {
    const go = async () => { const r = await Acc.call(name, body); if (!r.err && then) then(r); return r; };
    if (this.m && this.m.ok && this.m.till > Date.now() + 5000) { const r = await go(); if (!r.err) return this.draw(); if (r.err !== 'confirm') return this.sorry(r); }
    this.begin(async () => { if (!(await this.may())) return ''; const r = await go(); return r.err ? this.stop(r) : 'done'; });
  },
  sorry(r) { openVeil(sheet('alertdialog', 'Не получилось', wrongText(r), '<button class="btn wide" data-act="sheet-close">Понятно</button>')); },
  file(r) { saveFile(`studella-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(r.file, null, 1), 'application/json'); }
};
async function copyText(x) { try { await navigator.clipboard.writeText(x); return true; } catch { return false; } }
function saveFile(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }

// the card of the account has changed: here, or on another device
document.addEventListener('acc', () => Safe.draw());

Object.assign(ACT, {
  sf(b, v) {
    if (PREVIEW) return;
    if (v === 'all') return void Safe.quick('all', {}, r => Safe.file(r));
    if (v.startsWith('un-')) return void Safe.quick('unlink', { kind: v.slice(3) });
    Safe.begin(() => Safe[v]());
  },
  'sf-key'(b, v) { const li = b.closest('li'), k = Acc.me.keys.find(x => x.id === v); if (Safe.m && Safe.m.ok && Safe.m.till > Date.now() + 9000) undoRow(li, `Отключено: <b>${esc(k ? k.name : '')}</b>`, () => Safe.quick('key/drop', { id: v })); else Safe.quick('key/drop', { id: v }); },
  // another device goes out at once: whoever is there only has to come in again
  async 'sf-dev'(b, v) { const li = b.closest('li'); undoRow(li, 'Сеанс завершён', async () => { const r = await Acc.call('leave', { which: v }); if (r.err) Safe.sorry(r); else Safe.draw(); }); },
  async 'sf-others'(b) { b.disabled = true; const r = await Acc.call('leave', { which: 'others' }); if (r.err) { b.disabled = false; Safe.sorry(r); } else Safe.draw(); },
  'sf-more'(b) { Safe.more(b); },
  async 'sf-copy'(b, v) { Enter.say(await copyText(v) ? 'Ключ скопирован' : 'Выдели ключ и\u00a0скопируй его.'); }
});
