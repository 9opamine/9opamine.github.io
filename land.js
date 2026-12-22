'use strict';
// The main page. The lesson is explained by the lesson itself: inside the phone and the computer runs the real page of the
// call (preview.js), only without a sound. A student who has had the first lesson sees the next one here.
const SECS = [['how', 'Как это работает'], ['course', 'Программа'], ['price', 'Стоимость'], ['faq', 'Вопросы']];
// what the phone shows while the page is scrolled: a part of the lesson, a line about it, what it means, and the same in a
// few words for a phone. A part without them is only for wide screens
const TOUR = [
  ['talk', 'Живой диалог.', 'Преподаватель отвечает мгновенно, поддерживает тему и даёт время подумать.', 'Преподаватель отвечает мгновенно'],
  ['rule', 'Теория в\u00a0нужный момент.', 'Правило появляется на экране ровно тогда, когда о\u00a0нём идёт речь.', 'Правило всегда перед глазами'],
  ['task', 'Практика в\u00a0полный голос.', 'Произнеси ответ, и слово само встанет на\u00a0своё место.', 'Твой ответ сразу на\u00a0экране'],
  ['fix', 'Последнее слово за\u00a0тобой.', 'Фраза распознана неверно? Исправь её одним касанием, ошибка не\u00a0засчитается.', ''],
  ['notes', 'Конспект пишется сам.', 'Правила, слова и разбор ошибок сохраняются по\u00a0ходу урока.', 'Правила, слова и разбор ошибок']
];
const walk = wide => wide ? TOUR : TOUR.filter(x => x[3]);
const FIRST = [
  ['Знакомство', 'Преподаватель узнает, зачем тебе английский и какие темы интересны.'],
  ['Диагностика', 'Адаптивный тест голосом: каждый вопрос подстраивается под предыдущий ответ.'],
  ['Мини-урок', 'Одна тема твоего уровня: правило, таблица и практика вслух.'],
  ['Результат', 'Уровень, разбор ошибок и программа, которая начинается с нужного места.']
];
// a phone shows the first five
const FAQ = [
  ['Нужна ли регистрация?', 'Нет, урок начинается сразу. Прогресс, словарь и память преподавателя хранятся в этом браузере: на другом устройстве или после очистки данных обучение начнётся заново.'],
  ['Что понадобится для урока?', 'Микрофон и стабильный интернет. Лучше в наушниках: так преподаватель слышит только тебя. Подойдёт Safari на iPhone или Chrome на компьютере и Android.'],
  ['Кто ведёт урок?', '<span class="nb">ИИ-преподаватель</span>. Он понимает речь и сразу отвечает голосом. Иногда ИИ ошибается: тогда переспроси, нажми «Непонятно» или исправь распознанную фразу.'],
  ['С какого уровня можно начать?', 'С любого: от нуля до C1. Первый урок определит уровень, изменить его можно в настройках.'],
  [`Чем ${BRAND} отличается от приложений?`, 'Приложения тренируют выбор ответа на карточках. Здесь весь урок — разговор: преподаватель поправляет, объясняет по-русски и перестраивает программу под тебя.'],
  ['А от занятий с репетитором?', `Репетитор — отличный выбор, когда позволяют время и бюджет. ${BRAND} даёт разговорную практику каждый день, в удобный момент и по $4 за урок.`],
  ['Подойдёт ли курс детям?', 'Программа рассчитана на взрослых, хотя сценки с семьёй Браун добрые и понятные. С ребёнком лучше заниматься вместе.'],
  ['Что запоминает преподаватель?', 'Короткие заметки: имя, уровень, частые ошибки и интересы. Они видны в настройках, любую можно удалить.'],
  ['Сколько это стоит?', 'Первый урок бесплатный. Дальше пакет из 5 уроков по 50 минут за $20, затем уроки можно докупать. Оплата появится позже.']
];

// The first view of the phone as a picture, for a computer and for a phone: where the screen is in it, its corners from the
// upper left one round, in parts of the picture. The live model takes its place, see hand.js
const STILL = { a: [0.23605, 0.04064, 0.5008, 0.04309, 0.58035, 0.60396, 0.31367, 0.61977], s: [0.23955, 0.039, 0.52172, 0.04047, 0.57292, 0.60837, 0.2882, 0.6208] };
// a narrow screen is close to the eye: the phone turns less there
const CALM = 0.74;
// recorded voices of the teachers, voice/<id>.mp3. The string is how loud the voice is, twenty times a second: a character
// from '0' (silence) to 'z' (loudest). A teacher without a line here has no button to listen
const VOICE = {};

// ---------- letters ----------
// a heading whose letters come from both ends to the middle ("Stagger From Edges" of smoothui, MIT, see LICENSES.md).
// parts: [text, is it the quiet part of the line]
function edges(tag, parts, cls = '', attrs = '') {
  parts = parts.map(([x, soft]) => [hang(x), soft]);
  const all = parts.map(p => p[0]).join(' '), n = [...all].length;
  let i = 0;
  const word = w => `<span class="sw">${[...w].map(c => { const k = Math.min(i, n - 1 - i); i++; return `<i style="--k:${k}">${esc(c)}</i>`; }).join('')}</span>`;
  // words with a hard space between them stay on one line
  const some = w => /\u00a0/.test(w) ? `<span class="nb">${w.split('\u00a0').map((y, j) => (j ? (i++, '\u00a0') : '') + word(y)).join('')}</span>` : word(w);
  const html = parts.map(([x, soft]) => { const h = x.split(' ').map((w, j) => (j ? (i++, ' ') : '') + some(w)).join(''); i++; return `<span class="${soft ? 'soft' : 'lit'}">${h}</span>`; }).join(' ');
  return `<${tag} class="st ${cls}" ${attrs} aria-label="${esc(all.replace(/\u00a0/g, ' '))}"><span aria-hidden="true">${html}</span></${tag}>`;
}
// letters that stand apart lose their kerning: it is measured on the whole word and given back
function kern(root) {
  const r = document.createRange(), set = [...root.querySelectorAll('.sw')].filter(w => w.children.length > 1).map(w => { const p = document.createElement('span'); p.className = 'sw plain'; p.textContent = w.textContent; w.after(p); return [w, p]; });
  const all = set.map(([w, p]) => {
    const f = parseFloat(getComputedStyle(p).fontSize), t = p.firstChild, a = [...w.children];
    let o = 0;
    const left = a.map(c => { r.setStart(t, o); r.setEnd(t, o += c.textContent.length); return r.getBoundingClientRect().left; }), wide = a.map(c => c.getBoundingClientRect().width);
    return a.map((c, i) => [c, i ? (left[i] - left[i - 1] - wide[i - 1]) / f : 0]);
  });
  for (const w of all) for (const [c, d] of w) if (Math.abs(d) > 0.002) c.style.marginLeft = d.toFixed(4) + 'em';
  for (const [, p] of set) p.remove();
}
// a link that a spectrum runs through ("Spectrum Link" of smoothui, MIT)
const spx = x => `<span class="spx" aria-hidden="true">${[...x].map(c => `<span><i></i>${esc(c)}</span>`).join('')}</span><span class="vh">${esc(x)}</span>`;
function sweep(a) {
  if (calmMotion()) return;
  const step = f => f.map(x => ({ ...x, easing: 'steps(1,end)' }));
  a.querySelectorAll('.spx>span').forEach((g, i) => {
    const o = { delay: i * 12, duration: 190 }, hue = i * 11, tint = d => `oklch(from var(--blue) calc(l + .1) c ${209 + d})`, b = g.firstElementChild;
    for (const n of [g, b]) for (const x of n.getAnimations()) x.cancel();
    try {
      g.animate(step([{ color: 'transparent' }, { color: tint(hue), offset: 0.4 }, { color: tint(hue + 60), offset: 0.7 }, { color: tint(hue + 60) }]), o);
      b.animate(step([{ opacity: 0 }, { background: tint(hue), offset: 0.01, opacity: 1, transform: 'none' }, { background: tint(hue + 40), offset: 0.15, opacity: 1, transform: 'translateX(28%) scaleX(.5)' }, { background: tint(hue - 40), offset: 0.29, opacity: 1, transform: 'translateX(-12%) scaleY(.3)' }, { offset: 0.42, opacity: 0 }, { opacity: 0 }]), o);
    } catch {}
  });
}
document.addEventListener('pointerover', e => { const a = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.sp'); if (a && !a.contains(e.relatedTarget)) sweep(a); });
document.addEventListener('focusin', e => { const a = e.target.closest && e.target.closest('.sp'); if (a && a.matches(':focus-visible')) sweep(a); });

// ---------- liquid glass ----------
// the edge of thick glass bends what is behind it. Only Chromium can bend what lies behind an element of a page, the
// others show the usual frosted glass from the styles
const Glass = {
  can: !!(navigator.userAgentData && window.CSS && CSS.supports('backdrop-filter', 'url(#a)')),
  n: 0,
  // where each point of the glass takes its picture from: red is the shift to the side, green is up and down
  map(w, h, r, d) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d'), im = x.createImageData(w, h), a = im.data;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const u = i + 0.5 - w / 2, v = j + 0.5 - h / 2, px = Math.abs(u) - (w / 2 - r), py = Math.abs(v) - (h / 2 - r), ax = Math.max(px, 0), ay = Math.max(py, 0), out = Math.hypot(ax, ay);
      const t = Math.max(0, Math.min(1, 1 - (r - out - Math.min(Math.max(px, py), 0)) / d)), m = 1 - Math.sqrt(1 - t * t), k = (j * w + i) * 4;
      const nx = out > 0 ? ax / out : px > py ? 1 : 0, ny = out > 0 ? ay / out : px > py ? 0 : 1;
      a[k] = 128 - Math.sign(u) * nx * m * 127; a[k + 1] = 128 - Math.sign(v) * ny * m * 127; a[k + 2] = 128; a[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return c.toDataURL();
  },
  // o: how deep the edge is, how strong it bends, how much is blurred behind it
  on(el, o) {
    if (!el || !this.can) return;
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight), was = el._lens;
    if (!w || !h || (was && was.w === w && was.h === h)) return;
    const id = was ? was.id : 'lens' + ++this.n, r = Math.min(o.r || h / 2, w / 2, h / 2);
    let s = document.getElementById('lenses');
    if (!s) { document.body.insertAdjacentHTML('beforeend', '<svg id="lenses" class="vh" aria-hidden="true"></svg>'); s = document.getElementById('lenses'); }
    const f = s.querySelector('#' + id);
    if (f) f.remove();
    s.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${this.map(w, h, r, o.d)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="${o.b || 0}" result="b"/><feDisplacementMap in="b" in2="m" scale="${o.s}" xChannelSelector="R" yChannelSelector="G"/></filter>`);
    el.style.backdropFilter = `url(#${id}) saturate(1.5)`;
    el._lens = { id, w, h };
  }
};

// ---------- the devices ----------
// the living lesson inside a device: the real page of the call that plays itself, see preview.js. Until it is there (and on
// a phone also while the device turns) its place is taken by a picture of the lesson, so the screen is never empty
class Screen {
  constructor(el, o) { Object.assign(this, { el, f: el.querySelector('iframe'), shot: el.querySelector('.dv-i'), at: -1, ready: false, part: '', on: false, dead: false }, o); this.look(); }
  look() { this.shot.src = `img/look-${this.kind}-${Theme.now}.webp?v=${VERSION}`; }
  api() { try { return this.ready && this.f.contentWindow.Preview; } catch { return null; } }
  open() { if (this.f.isConnected && !this.f.src) this.f.src = `${location.pathname}?preview=${this.kind}`; }
  loaded() { this.ready = true; this.el.classList.add('live'); const a = this.api(); if (a) { a.theme(); if (this.lean) a.lean(); if (this.part) a.go(this.part); a.run(this.on); } }
  play(part, on) { this.part = part; const a = this.api(); if (on !== this.on) { this.on = on; if (a) a.run(on); } if (on && a && a.part !== part) a.go(part); }
  theme() { this.look(); const a = this.api(); if (a) a.theme(); }
  end() { this.dead = true; this.play(this.part, false); }
}
// the phone in a hand: a live model (hand.js) with a hole where the screen is, and the page lies under the hole. Before the
// model has come, and where there is none, its first view stands there as a picture. w, h: the size of the page inside
class Device extends Screen {
  constructor(el, o) {
    super(el, { ...o, c: el.querySelector('canvas'), view: null, own: false, args: null, q: STILL[o.lite ? 's' : 'a'] });
    const h = el.querySelector('.dv-h'), has = () => el.classList.add('has');
    h.decode().then(has, has);
    // a browser may take the memory of the model away, for example in the background
    this.c.addEventListener('webglcontextlost', () => this.mine(false));
    this.c.addEventListener('webglcontextrestored', () => this.load());
    this.size();
  }
  mine(on) { this.own = on; this.el.classList.toggle('own', on); if (!on) { this.q = STILL[this.lite ? 's' : 'a']; this.pin(); } }
  size() {
    const el = this.el, W = el.clientWidth, H = el.clientHeight, s = el.parentElement, part = x => Math.max(0, Math.min(1, x));
    if (!W || !H) return;
    // only what can be seen is drawn: on a phone more than half of the picture is outside
    const x0 = part(-el.offsetLeft / W), x1 = part((s.clientWidth - el.offsetLeft) / W), y0 = part(-el.offsetTop / H), y1 = part((s.clientHeight - el.offsetTop) / H), w = (x1 - x0) * W, h = (y1 - y0) * H;
    const k = Math.min(2, window.devicePixelRatio || 1, Math.sqrt((this.lean ? 6e5 : this.lite ? 1.2e6 : 2.6e6) / Math.max(1, w * h))), key = [W, H, x0, x1, y0, y1, k].join();
    if (key === this.key) return;
    Object.assign(this, { key, W, H, frame: [x0 * W * k, y0 * H * k, W * k, H * k].map(Math.round) });
    this.c.style.cssText = `left:${x0 * 100}%;top:${y0 * 100}%;width:${(x1 - x0) * 100}%;height:${(y1 - y0) * 100}%`;
    this.c.width = Math.round(w * k); this.c.height = Math.round(h * k);
    this.pin();
    if (this.args) this.draw(...this.args);
  }
  async load() {
    try {
      await loadScript('hand.js');
      if (this.dead) return;
      const v = new HandView(this.c, { names: this.names, src: n => `img/light-${n}${this.lite ? '-s' : ''}.webp?v=${VERSION}`, ball: n => `img/ball-${n}.webp?v=${VERSION}` });
      if (!v.good) return;
      this.view = v;
      await v.load(0, () => this.wake());
    } catch (e) { console.warn('hand:', e); }
  }
  // t: the place between the views; o: how much it is turned besides, in degrees
  draw(t, o) {
    this.args = [t, o];
    const v = this.view;
    if (!v || !v.ok || v.pose(t, o).draw(1, this.frame) < 1) return;
    this.q = v.quad();
    this.pin();
    if (!this.own) this.mine(true);
  }
  // the page inside is laid on the screen of the phone
  pin() {
    const [x0, y0, x1, y1, x2, y2, x3, y3] = this.q.map((v, j) => v * (j % 2 ? this.H : this.W));
    const ax = x1 - x2, bx = x3 - x2, cx = x0 - x1 + x2 - x3, ay = y1 - y2, by = y3 - y2, cy = y0 - y1 + y2 - y3, D = ax * by - bx * ay, g = (cx * by - bx * cy) / D, h = (ax * cy - cx * ay) / D, w = this.w, l = this.h;
    const a = (x1 - x0 + g * x1) / w, b = (y1 - y0 + g * y1) / w, c = (x3 - x0 + h * x3) / l, d = (y3 - y0 + h * y3) / l;
    // the whole matrix times one number is the same turn. With this number its scale never changes, and Safari does not draw
    // the page anew in every frame
    const k = Math.max(1, this.W * 0.303 / w) / Math.max(Math.hypot(a, b), Math.hypot(c, d));
    this.shot.style.transform = this.f.style.transform = `matrix3d(${[a * k, b * k, 0, g / w * k, c * k, d * k, 0, h / l * k, 0, 0, 1, 0, x0 * k, y0 * k, 0, k].map(v => +v.toFixed(8)).join()})`;
  }
  end() { super.end(); if (this.view) this.view.end(); }
}
// the computer: its lower half is a few pictures in the light of the lid at different angles, and the lid is real: flat
// sheets in the same space, seen by the same camera as in the pictures. So it opens without steps, and its screen is sharp
const LID = {
  // the camera (height in degrees, distance, how wide the picture is, its shape, where it looks), the hinge and the lid, in metres
  el: 8.5, far: 1.35, wide: 0.392, asp: 1.44, aim: [0.02, 0.0865], hinge: [0.1, 0.0122], w: 0.3126, h: 0.2116, top: 0.2106, px: 1360 / 0.3,
  // the lid at rest and open, and the angles of the pictures
  from: 12, to: 107, pics: [12, 35, 60, 85, 107],
  // what is laid on what: how far from the hinge plane, and how much smaller than the lid
  sheets: [[-0.0035, 0.0015], [-0.0031, 0.0006], [-0.0022, 0], [-0.0011, 0], [0.0008, 0]]
};
class Laptop extends Screen {
  constructor(el, o) {
    super(el, { ...o, pics: [...el.querySelectorAll('.mb img')], sheets: [...el.querySelectorAll('.ml')], shine: el.querySelector('.mr') });
    if (this.lite) this.f.remove();
    this.size();
  }
  size() { const t = Math.max(0, this.at); this.W = this.el.clientWidth; this.H = this.W / LID.asp; this.at = -1; this.draw(t); }
  load() { for (const x of this.pics) { x.srcset = x.dataset.set; x.src = x.dataset.set.split(' ')[0]; } this.pics[0].decode().catch(() => {}).then(() => this.el.classList.add('has')); }
  // the place of a sheet on the picture: a plane that turns around the hinge, seen by the camera
  plane(a, z, inset) {
    const C = LID, e = C.el * Math.PI / 180, ce = Math.cos(e), se = Math.sin(e), c = Math.cos(a), s = Math.sin(a), F = C.far / C.wide * this.W, m = C.px;
    // from the camera to the hinge line, then along the lid; [away from the camera, up]
    const y = C.hinge[0] - z * s - C.aim[0], h = C.hinge[1] - z * c - C.aim[1], far = C.far + y * ce - h * se, up = y * se + h * ce, df = -c * ce - s * se, du = -c * se + s * ce, t = C.top - inset;
    const Z = far + df * t, Y = up + du * t, x = this.W / 2, v = this.H / 2, k = 1 / Z;
    return `matrix3d(${[F / m * k, 0, 0, 0, -x * df / m * k, (-v * df + F * du) / m * k, 0, -df / m * k, 0, 0, 1, 0, (x * Z - F * (C.w / 2 - inset)) * k, (v * Z - F * Y) * k, 0, 1].map(q => +q.toFixed(9)).join()})`;
  }
  // t: how far the lid is open
  draw(t) {
    if (Math.abs(t - this.at) < 0.0002) return false;
    this.at = t;
    const C = LID, deg = C.from + (C.to - C.from) * t, a = deg * Math.PI / 180;
    this.sheets.forEach((x, i) => { x.style.transform = this.plane(a, ...C.sheets[i]); });
    C.pics.forEach((p, i) => { if (i) this.pics[i].style.opacity = Math.max(0, Math.min(1, (deg - C.pics[i - 1]) / (p - C.pics[i - 1]))).toFixed(3); });
    // the screen wakes up while the lid rises, and its light falls on the keys
    const on = Math.max(0, Math.min(1, (deg - 34) / 30));
    this.el.style.setProperty('--on', on.toFixed(3));
    this.shine.style.backgroundPosition = `${(120 - 150 * t).toFixed(1)}% 0`;
    this.shine.style.opacity = (Math.sin(Math.PI * Math.min(1, t * 1.02)) * 0.9).toFixed(3);
    return false;
  }
}

// ---------- the parts of the page ----------
// words beside the device and not over it: a computer, a tablet or a phone on its side. The same line is in land.css
const roomy = () => window.innerWidth >= 900 || (window.innerWidth >= 560 && window.innerHeight <= 500);
const homeNow = () => { const L = nextLesson(), trial = L === TRIAL; return { L, trial, lv: trial ? null : L.level || courseLevel() || 'A1', wide: roomy() }; };
function navHTML({ trial, wide }) {
  const links = SECS.filter(([id]) => trial || id === 'course' || id === 'faq'), words = S.dict.length || S.notes.length;
  return `<header class="ln-nav"><div class="ln-w ln-bar"><i class="ln-glass" aria-hidden="true"></i>
    <button class="ln-logo" data-act="top" aria-label="${BRAND}, наверх">${LOGO}</button>
    <nav class="ln-links" aria-label="Разделы">${links.map(([id, x]) => `<a class="sp" href="#${id}" data-act="go" data-v="${id}">${spx(x)}</a>`).join('')}</nav>
    <div class="ln-acts">${words ? `<button class="ib ln-wide" data-act="words" aria-label="Мои записи" title="Мои записи">${IC.book}</button>` : ''}${trial ? '' : `<button class="ib ln-wide" data-act="settings" aria-label="Настройки" title="Настройки">${IC.tune}</button>`}${wide && window.innerHeight > 500 ? themeBtn() : ''}<button class="ib ln-more" data-act="menu" aria-label="Меню" aria-expanded="false" aria-controls="ln-menu">${IC.menu}</button><button class="btn ln-go" data-act="start">Начать</button></div>
    <div class="menu glass" id="ln-menu" hidden>${links.map(([id, x]) => `<button data-act="go" data-v="${id}">${x}</button>`).join('')}${words ? `<button data-act="words">Мои записи${IC.book}</button>` : ''}<button data-act="settings">Настройки${IC.tune}</button>${wide && window.innerHeight > 500 ? '' : `<button data-act="theme"><span class="on-l">Тёмная тема</span><span class="on-d">Светлая тема</span><span class="thb">${IC.sun}${IC.moon}</span></button>`}</div>
  </div></header>`;
}
// the size of the lesson in the phone: narrower than a real one, so that everything on it is large enough to be seen
const PH = [330, 717];
// a phone and a narrow window: lighter pictures, and no living page where it would be too heavy
const small = () => window.innerWidth < 900 || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600);
const deviceHTML = (kind, w, h) => `<div class="dv dv-${kind}" aria-hidden="true"><div class="dv-s"><img class="dv-i" alt="" style="width:${w}px;height:${h}px"><iframe title="" tabindex="-1" inert scrolling="no" style="width:${w}px;height:${h}px"></iframe></div><canvas></canvas><img class="dv-h" alt="" src="img/hand-${small() ? 's' : 'a'}.webp?v=${VERSION}"></div>`;
function heroHTML({ L, trial, lv, wide }) {
  if (trial && !wide) return `<div class="tx hero on" data-i="0">
      ${edges('h1', [['Заговори по-английски.']], 'kin')}
      <p class="rv">Живые уроки <span class="nb">с ИИ-преподавателем</span></p>
      <div class="cta rv"><button class="btn big" data-act="start"><span>Начать бесплатно</span></button></div></div>`;
  if (trial) return `<div class="tx hero on" data-i="0">
      ${edges('h1', [['Заговори по-английски.'], ['Уверенно.', true]], 'kin')}
      <p class="rv">Персональные уроки с <span class="nb">ИИ-преподавателем</span>: живой диалог голосом, правила на экране и разбор ошибок в ту же секунду.</p>
      <div class="cta rv"><button class="btn big" data-act="start"><span>Начать бесплатно</span>${IC.arrow}</button><small>Первый урок: 10 минут, без регистрации и карты</small></div></div>`;
  const list = planFor(lv), done = list.filter(x => S.done[x.key]).length, t = teacher(), hw = lastWork(), hs = hw && hw.hwk && hw.hwk.sum;
  return `<div class="tx hero own on" data-i="0">
      <p class="ovr rv">${lv}, урок ${L.n} из ${list.length}</p>
      ${edges('h1', [[L.t]], L.t.length > 22 ? 'long' : '')}
      <p class="rv">${esc(L.added && L.why ? L.why : L.g)}</p>
      <div class="cta rv"><button class="btn big" data-act="start"><span>Начать урок</span>${IC.arrow}</button><small>50 минут голосом</small></div>
      <div class="own-l rv">${hw ? `<button class="row" data-act="hw"><span class="rl"><b>Домашнее задание</b><small>${!hs ? 'Новое' : hs.done === hs.parts ? 'Выполнено' : hs.begun ? `Готово ${hs.done} из ${hs.parts}` : `${hs.min} ${nWord(hs.min, 'минута', 'минуты', 'минут')}`}</small></span>${IC.chevR}</button>` : ''}<button class="row" data-act="lessons" aria-haspopup="dialog"><span class="rl"><b>Все уроки ${lv}</b><small>Пройдено ${done} из ${list.length}</small></span>${IC.chevR}</button><button class="row" data-act="teachers" aria-haspopup="dialog"><span class="rl"><b>Преподаватель</b><small id="own-t">${t.ru}</small></span>${IC.chevR}</button></div></div>`;
}
const tourHTML = h => `<section class="ln-tour${h.trial ? '' : ' one'}" id="how" style="--n:${h.trial ? walk(h.wide).length : 0}"><div class="ln-stage">
    <div class="ln-w ln-tx">${heroHTML(h)}${h.trial ? walk(h.wide).map(([, a, b, c], i) => `<div class="tx" data-i="${i + 1}"><h2>${a}</h2><p>${h.wide ? b : c}</p></div>`).join('') : ''}
      ${h.trial ? `<div class="ln-prog" data-act="tour">${progHTML('ln-p', 'Знакомство с уроком')}</div>` : ''}</div>
    ${deviceHTML('phone', ...PH)}<i class="ln-fade"></i></div></section>`;
// the first lesson in four layers ("Step Layers" of smoothui, MIT)
function firstHTML({ wide }) {
  const t = teacher(), d = DEMO.A2;
  const inside = [
    `<b>Hi! I’m ${t.name}.</b><span>And what’s your name?</span>`,
    `<b>She <u></u> in Paris.</b><span class="o"><i>live</i><i class="on">lives</i><i>living</i></span>`,
    `<b>${d.rule.title.split(':')[0]}</b><span class="g">${d.table.rows.slice(0, 3).map(r => `<i>${r[0]}</i><i>${r[1]}</i>`).join('')}</span>`,
    `<b class="xl">A2</b><span>Твой уровень</span>`
  ];
  return `<section class="ln-sec ln-first"><div class="ln-w">
    <header class="sh">${edges('h2', wide ? [['Уровень и\u00a0личный план.'], ['За\u00a0первые десять минут.', true]] : [['Твой уровень'], ['за\u00a0десять минут.', true]])}</header>
    <figure class="lay rv" aria-hidden="true"><div>${FIRST.map((x, i) => `<div class="ly" data-act="layer" data-v="${i}" style="--i:${i};z-index:${4 - i}"><div class="ly3"><i></i><i></i><div class="ly-t">${inside[i]}</div></div></div>`).join('')}</div></figure>
    <ol class="ly-l rv">${FIRST.map(([a, b], i) => `<li><button data-act="layer" data-v="${i}"><b>${a}</b><span>${b}</span></button></li>`).join('')}</ol></div></section>`;
}
const macHTML = () => `<section class="ln-sec ln-mac"><div class="ln-w"><header class="sh mid">${edges('h2', [['На\u00a0большом экране'], ['правило рядом с\u00a0заданием.', true]])}</header></div>
    <div class="dv-mac" aria-hidden="true"><div class="mb">${[...LID.pics.keys(), 'g'].map(i => `<img alt="" class="${i === 'g' ? 'mg' : ''}" data-set="${i === 'g' ? '' : `img/mac-${i}s.webp?v=${VERSION} 1200w, `}img/mac-${i}.webp?v=${VERSION} ${i === 'g' ? 1200 : 2400}w" sizes="(min-width:1240px) 1240px, 100vw" decoding="async">`).join('')}</div>${LID.sheets.map(([, n], i) => { const f = i === LID.sheets.length - 1, k = v => Math.round(v * LID.px * 10) / 10, size = `width:${k(LID.w - 2 * n)}px;height:${k(LID.h - 2 * n)}px;border-radius:${k(0.0118 - n)}px`; return f ? `<div class="ml mf" style="${size}"><img class="dv-i" alt=""><iframe title="" tabindex="-1" inert scrolling="no"></iframe><i class="mr"></i></div>` : `<i class="ml" style="${size}"></i>`; }).join('')}</div></section>`;
// teachers: a row opens under the pointer ("Hover Expand" of Unlumen UI, MIT), and the light of the teacher rises in it
const whoHTML = ({ wide }) => `<section class="ln-sec ln-who" id="who"><div class="ln-w"><header class="sh">${edges('h2', wide ? [['Четыре преподавателя.'], ['Четыре характера.', true]] : [['Выбери'], ['преподавателя.']])}${wide ? '<p class="rv">Преподаватель помнит твой уровень, ошибки и интересы: каждый урок продолжает предыдущий.</p>' : ''}</header>
    <ul class="hx rv">${TEACHERS.map(t => `<li class="hx-r" data-t="${t.id}" style="${tv(t)}"><button class="hx-h" data-act="hx" data-v="${t.id}" aria-expanded="false"><b>${t.ru}</b>${wide ? `<span>${t.tag}</span>` : ''}</button><canvas aria-hidden="true"></canvas><div class="hx-p" inert><p>${wide ? esc(t.about) : t.tag}</p><div class="hx-b"><button class="btn hx-c" data-act="mine" data-v="${t.id}"></button>${VOICE[t.id] ? `<button class="btn glass" data-act="hear" data-v="${t.id}">${IC.vol}<span>Послушать</span></button>` : ''}</div></div></li>`).join('')}</ul></div></section>`;
function topicsHTML(lv) {
  const list = planFor(lv), next = homeNow();
  return list.map((x, i) => `<li style="--d:${i}" class="${S.done[x.key] ? 'done' : !next.trial && next.L.key === x.key ? 'cur' : ''}"><i>${S.done[x.key] ? IC.check : x.n}</i><b>${esc(x.t)}</b><span>${esc(x.g)}</span></li>`).join('');
}
function courseHTML({ lv, wide }) {
  const at = Math.max(0, LV.indexOf(lv || 'A1')), total = LV.reduce((n, l) => n + planFor(l).length, 0);
  return `<section class="ln-sec ln-course" id="course"><div class="ln-w"><header class="sh">${edges('h2', [[`${total} ${nUrok(total)}`], ['от\u00a0A1 до\u00a0C1.', true]])}${wide ? '<p class="rv">Каждый урок — 50 минут практики на одну тему. Программа подстраивается: если тема требует повторения, преподаватель добавит отдельное занятие.</p>' : ''}</header>
    <div class="lvs rv" role="tablist" aria-label="Уровень" style="--i:${at}"><i class="lvs-t" aria-hidden="true"></i>${LV.map((l, i) => `<button role="tab" id="lv-${l}" aria-controls="tp" aria-selected="${i === at}" data-act="lv" data-v="${l}"><b>${l}</b><span>${LV_NAME[l]}</span></button>`).join('')}</div>
    <ol class="tps rv" id="tp" role="tabpanel" aria-labelledby="lv-${LV[at]}">${topicsHTML(LV[at])}</ol>${wide ? '' : `<button class="tps-m" data-act="all"><span>Показать все</span>${IC.chevD}</button>`}</div></section>`;
}
const priceHTML = ({ wide }) => wide ? `<section class="ln-sec ln-price" id="price"><div class="ln-w"><header class="sh">${edges('h2', [['Первый урок бесплатно.'], ['Дальше $4 за\u00a0урок.', true]])}</header>
    <dl class="pr2 rv"><div><dt>Первый урок</dt><dd><b>$0</b><p>10 минут: знакомство, диагностика голосом и <span class="nb">мини-урок</span> твоего уровня.</p></dd></div><div><dt>Урок курса</dt><dd><b>$4</b><p>50 минут с преподавателем. Пакет из пяти уроков за $20, затем уроки можно докупать. Оплата появится позже.</p></dd></div></dl></div></section>` : `<section class="ln-sec ln-price" id="price"><div class="ln-w"><header class="sh">${edges('h2', [['Первый урок'], ['бесплатно.']])}</header>
    <dl class="pr2 rv"><div><dt>Первый урок</dt><dd><b>$0</b><p>10 минут</p></dd></div><div><dt>Дальше</dt><dd><b>$4</b><p>50 минут</p></dd></div></dl><p class="pr-n rv">Пакет из пяти уроков за $20. Оплата появится позже.</p></div></section>`;
const faqHTML = ({ wide }) => `<section class="ln-sec ln-faq" id="faq"><div class="ln-w"><header class="sh">${edges('h2', wide ? [['Вопросы'], ['и ответы.', true]] : [['Вопросы.']])}</header><div class="rv">${accHTML(FAQ.slice(0, wide ? 99 : 5).map(([q, a]) => [q, `<p>${a}</p>`]))}</div></div></section>`;
const lastHTML = ({ L, trial, wide }) => `<section class="ln-sec ln-last"><div class="ln-w">${edges('h2', [['Let’s talk.']], 'xl', 'lang="en"')}<div class="cta rv"><button class="btn big" data-act="start"><span>${trial ? 'Начать первый урок' : 'Начать урок'}</span>${IC.arrow}</button><small>${!trial ? esc(L.t) : wide ? '10 минут, чтобы узнать свой уровень' : '10 минут, без регистрации и\u00a0карты'}</small></div></div></section>`;
// the very bottom: hills, the name in gel and the social networks ("Social Selector" of smoothui, MIT)
function socHTML(i) {
  const s = SOCIAL[i];
  return s.url ? `Новости в <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(s.name)}</b></a><br><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.at || s.name)}</a>` : `Новости в <b>${esc(s.name)}</b><br><span>Скоро</span>`;
}
// the colour of the haze over the hills and of what lies below the page, by day and by night (--foot in the styles)
const MIST = ['#a9c3ee', '#0b1536'];
const footHTML = () => `<footer class="ln-foot" id="foot"><canvas aria-hidden="true"></canvas><div class="ln-land"><div class="gel" role="img" aria-label="${BRAND}"></div>
    <div class="soc" style="--i:0"><div><i class="soc-r" aria-hidden="true"></i>${SOCIAL.map((s, i) => `<button data-act="soc" data-v="${i}" aria-label="${esc(s.name)}" aria-pressed="${!i}"><svg viewBox="0 0 24 24"><path d="${s.d}"/></svg></button>`).join('')}</div><p id="soc-t" aria-live="polite"><span>${socHTML(0)}</span></p></div></div></footer>`;

// the way from one step to the next: slow at both ends
const between = f => f * 0.25 + f * f * (3 - 2 * f) * 0.75;

// ---------- the page lives ----------
const Land = {
  up: false,
  open(h) {
    this.up = true;
    Object.assign(this, { trial: h.trial, wide: h.wide, slim: !h.wide || window.innerHeight <= 500, steps: walk(h.wide), ny: 0, id: 0, last: 0, cur: null, step: 0, turn: -1, hx: '', near: false, bar: -1, todo: new Set(), restT: 0, look: [0, 0], aim: [0, 0], orbs: {}, layer: -1, layT: 0, held: false, hills: null, voice: null, low: null, q: -1, slow: 0, lean: false, off: [] });
    const lite = this.lite = small();
    const on = (o, e, f, x) => { o.addEventListener(e, f, x); this.off.push(() => o.removeEventListener(e, f, x)); }, wake = () => this.wake();
    this.tour = $('.ln-tour'); this.stage = $('.ln-stage'); this.mac = $('.ln-mac');
    this.phone = new Device($('.dv-phone'), { kind: 'phone', w: PH[0], h: PH[1], lite, names: ['hero', ...(h.trial ? this.steps.map(x => x[0]) : [])], wake });
    this.lap = this.mac && new Laptop($('.dv-mac'), { kind: 'mac', lite });
    this.prog = $('#ln-p'); this.hero = $('.tx.hero');
    this.phone.part = 'talk';
    // on a computer the phone turns a little after the pointer
    if (!lite && matchMedia('(hover:hover) and (pointer:fine)').matches) on(window, 'pointermove', e => { this.aim = [(e.clientX / window.innerWidth - 0.5) * 7, (e.clientY / window.innerHeight - 0.5) * 4]; if (window.scrollY < this.y0 + this.len + this.vh) wake(); }, { passive: true });
    on(window, 'scroll', () => { this.rest(); this.wake(); }, { passive: true });
    // a phone is turned, a window gets narrow: the page is made anew for the other shape and stays at the same place
    on(window, 'resize', () => { if (roomy() === this.wide && (!roomy() || window.innerHeight <= 500) === this.slim) return this.size(); const e = document.documentElement, k = window.scrollY / Math.max(1, e.scrollHeight - window.innerHeight); renderHome(); window.scrollTo({ top: k * (e.scrollHeight - window.innerHeight), behavior: 'instant' }); });
    on(document, 'visibilitychange', () => { this.rest(); this.wake(); });
    on(document, 'theme', () => { for (const d of [this.phone, this.lap]) if (d) d.theme(); this.under(this.low, true); });
    on(window, 'message', e => { if (e.origin !== location.origin || !e.data) return; const d = e.data.preview === 'phone' ? this.phone : e.data.preview === 'mac' ? this.lap : null; if (d && e.source === d.f.contentWindow) { d.loaded(); this.wake(); } });
    const hx = $('.hx');
    if (hx) on(hx, 'pointerover', e => { const r = e.pointerType === 'mouse' && e.target.closest('.hx-r'); if (r && !r.classList.contains('open')) { clearTimeout(this.hxT); this.hxT = setTimeout(() => this.who(r.dataset.t), 70); } });
    // what comes into sight appears once; what is far away is not even loaded
    this.see = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); this.see.unobserve(e.target); if (e.target.classList.contains('lay')) this.layers(); } }, { rootMargin: '0px 0px -12% 0px' });
    for (const x of document.querySelectorAll('.land .st,.land .rv')) this.see.observe(x);
    // what is heavy is made while the page stands still. Only if the student scrolls without a stop, just before it is seen
    const watch = (gap, run) => new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) run(e.target); }, { rootMargin: `${gap}px 0px` });
    this.far = watch(3200, el => { this.far.unobserve(el); this.todo.add(el); this.rest(); });
    this.soon = watch(500, el => this.make(el));
    for (const el of [this.mac, $('#who'), $('#foot')]) if (el) { this.far.observe(el); this.soon.observe(el); }
    this.size();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (this.up) { kern(app); this.size(); } });
    // the lesson in the phone and the hand come to life after the page itself is drawn
    setTimeout(() => { if (this.up) { this.phone.open(); this.phone.load(); } }, 350);
  },
  size() {
    const top = el => el ? el.getBoundingClientRect().top + window.scrollY : 0;
    this.vh = window.innerHeight;
    this.y0 = top(this.tour);
    this.len = Math.max(1, this.tour.offsetHeight - this.stage.offsetHeight);
    for (const d of [this.phone, this.lap]) if (d) d.size();
    // on a phone the device waits under the words of the first screen
    if (!this.wide) { const h = $('.tx.hero'), d = this.phone.el; this.stage.style.setProperty('--drop', Math.max(30, Math.round(h.offsetTop + h.offsetHeight + 34 - d.offsetTop - d.offsetHeight * 0.036)) + 'px'); }
    if (this.lap) { const b = this.lap.el.getBoundingClientRect(); this.m0 = b.top + window.scrollY; this.mh = b.height; }
    if (!this.lean) {
      Glass.on($('.ln-glass'), { d: 18, s: 54, b: 8 });
      Glass.on($('.lvs-t'), { d: 14, s: window.innerWidth < 760 ? 22 : 40, b: 0, r: 24 });
      Glass.on($('.soc-r'), { d: 13, s: 46, b: 0 });
    }
    this.nav(window.scrollY);
    this.wake();
  },
  // below the page, where a phone lets it be pulled, there is the colour in which the hills end
  under(low, anew) { if (low === this.low && !anew) return; this.low = low; document.body.style.background = low ? 'var(--foot)' : ''; const m = $('meta[name=theme-color]'), k = Theme.now === 'dark' ? 1 : 0; if (m) m.content = low ? MIST[k] : ['#fbfbfd', '#000000'][k]; },
  // the bar turns into glass when the page moves under it; its button comes when the first one is out of sight. On a phone
  // the bar goes away while the page moves down, and through the whole walk: nothing is over the lesson then
  nav(y) {
    const k = (y > 12 ? 1 : 0) + (y > this.vh * 0.6 + (this.trial ? this.y0 : 0) ? 2 : 0), c = $('.ln-nav').classList;
    if (this.slim) {
      const end = document.documentElement.scrollHeight - this.vh - 4, d = y - this.ny;
      if (Math.abs(d) > 7 && y < end) { this.ny = y; this.hid = d > 0; }
      const hide = y > 12 && (this.hid || (this.trial && y < this.y0 + this.len + this.vh * 0.5));
      if (hide !== c.contains('away')) { c.toggle('away', hide); if (hide) LAND.menu(null, null, null, false); }
    }
    if (k === this.bar) return;
    this.bar = k;
    c.toggle('on', !!(k & 1)); c.toggle('past', k > 1);
  },
  // the page goes in jerks: it gives up what is not needed to understand it
  weigh(late) { this.slow += ((late ? 1 : 0) - this.slow) * 0.04; if (this.slow < 0.5 || this.lean) return; this.lean = true; $('.land').classList.add('lean'); for (const el of document.querySelectorAll('.ln-glass,.lvs-t,.soc-r')) el.style.backdropFilter = ''; for (const d of [this.phone, this.lap]) if (d) { d.lean = true; d.size(); const a = d.api(); if (a) a.lean(); } if (this.hills && this.hills.ok) { this.hills.lean = true; this.hills.size(); } },
  // ---------- heavy parts: the computer, the light of a teacher, the hills ----------
  rest() { clearTimeout(this.restT); if (this.up && this.todo.size) this.restT = setTimeout(() => { if (!this.up || document.hidden) return; const [el] = this.todo; if (el) { this.make(el); this.rest(); } }, 280); },
  make(el) {
    this.todo.delete(el);
    this.far.unobserve(el); this.soon.unobserve(el);
    if (el === this.mac) { this.lap.load(); this.lap.part = 'pin'; this.lap.open(); } else if (el.id === 'who') { this.near = true; this.glow(); } else this.bottom(el);
  },
  wake() { if (this.up && !this.id) { this.last = 0; this.id = requestAnimationFrame(n => this.tick(n)); } },
  tick(now) {
    this.id = 0;
    if (!this.up) return;
    const real = this.last ? (now - this.last) / 1000 : 0, dt = real ? Math.min(0.05, real) : 1 / 60, y = window.scrollY, calm = calmMotion(), N = this.steps.length;
    if (real && real < 0.4) this.weigh(real > 0.034);
    this.last = now;
    this.nav(y);
    this.under(y + this.vh * 1.12 > document.documentElement.scrollHeight);
    // the phone turns to the student, then the parts of the lesson follow each other
    const p = this.trial ? Math.max(0, Math.min(N, (y - this.y0) / this.len * N)) : 0;
    let busy = false;
    const goal = [p, this.lap ? Math.max(0, Math.min(1, (y + this.vh * 0.98 - this.m0) / (this.vh * 0.72))) : 0];
    if (!this.cur || calm) this.cur = goal.slice();
    this.cur = this.cur.map((v, i) => { const d = goal[i] - v; if (Math.abs(d) < 0.0006) return goal[i]; busy = true; return v + d * (1 - Math.exp(-dt * 9)); });
    const seen = !document.hidden && y < this.y0 + this.len + this.vh, ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    if (seen) {
      const turn = this.trial ? ease((this.cur[0] - 0.06) / 0.86) : 0, q = this.cur[0] / N;
      if (turn !== this.turn) { this.turn = turn; for (const x of [this.phone.el, this.hero]) x.style.setProperty('--turn', turn.toFixed(4)); }
      for (const i of [0, 1]) { const d = calm ? 0 : this.aim[i] - this.look[i]; if (Math.abs(d) > 0.02) { this.look[i] += d * (1 - Math.exp(-dt * 6)); busy = true; } }
      // the phone waits at every step and turns while the words change
      const at = calm && this.trial ? 1 : this.cur[0] < 1 ? turn : Math.floor(this.cur[0]) + between(this.cur[0] % 1);
      this.phone.draw(at, { yaw: this.look[0], pitch: this.look[1], calm: this.lite ? CALM : 1 });
      if (this.prog && Math.abs(q - this.q) > 0.0008) this.prog.style.setProperty('--p', (this.q = q).toFixed(4));
      const s = Math.round(p);
      if (s !== this.step) this.show(s);
    }
    this.phone.play(this.step ? this.steps[this.step - 1][0] : 'talk', seen);
    if (this.lap) {
      const b = !document.hidden && y + this.vh > this.m0 && y < this.m0 + this.mh;
      if (b) this.lap.draw(ease(this.cur[1]));
      this.lap.play('pin', b);
    }
    if (this.voice) { busy = true; this.listen(); }
    if (busy) this.id = requestAnimationFrame(n => this.tick(n)); else this.last = 0;
  },
  // another line about the lesson takes the place of the last one
  show(s) {
    const was = this.step;
    this.step = s;
    for (const x of document.querySelectorAll('.tx')) { const i = Number(x.dataset.i); x.classList.toggle('on', i === s); x.classList.toggle('up', i < s); x.inert = i !== s; }
    if (this.prog) { this.prog.setAttribute('aria-valuenow', Math.round(s / this.steps.length * 100)); if (s) this.prog.setAttribute('aria-valuetext', hang(this.steps[s - 1][1])); }
    this.stage.classList.toggle('go', s > 0);
    if (!was && s && this.phone.f.src === '') this.phone.open();
  },
  // the layers change by themselves until the student touches them
  layers(i, hand) {
    const n = FIRST.length;
    clearTimeout(this.layT);
    if (hand) this.held = true;
    this.layer = i == null ? (this.layer + 1) % n : i;
    document.querySelectorAll('.ly').forEach((x, k) => x.classList.toggle('on', k === this.layer));
    document.querySelectorAll('.ly-l li').forEach((x, k) => { x.classList.toggle('on', k === this.layer); x.firstElementChild.setAttribute('aria-pressed', String(k === this.layer)); });
    if (!this.held && !calmMotion()) this.layT = setTimeout(() => { if (this.up) this.layers(); }, 3200);
  },
  // ---------- teachers ----------
  who(id) {
    if (id === this.hx) return;
    this.hx = id;
    if (this.voice) this.quiet();
    for (const r of document.querySelectorAll('.hx-r')) {
      const t = r.dataset.t, on = t === id, o = this.orbs[t];
      r.classList.toggle('open', on);
      r.querySelector('.hx-h').setAttribute('aria-expanded', String(on));
      r.querySelector('.hx-p').inert = !on;
      if (!on && o && o.ok) { o.set('idle', 0); setTimeout(() => { if (this.hx !== t && o.ok) o.stop(); }, 600); }
    }
    this.glow();
  },
  // the light in the open row; it is made when the student comes near
  glow() {
    if (!this.near || !this.hx || !window.Orb) return;
    const id = this.hx, o = this.orbs[id];
    if (o) { if (o.ok) { o.start(); this.light(o); } return; }
    const b = this.orbs[id] = new Orb($(`.hx-r[data-t=${id}] canvas`), TEACHERS.find(x => x.id === id).o, { mode: 'idle', max: this.lite ? 2.2e5 : 4.5e5 });
    if (b.ok) this.light(b, true);
  },
  light(o, now) { const w = o.c.clientWidth, h = o.c.clientHeight, r = (roomy() ? 190 : 142) * h / 330; o.place({ x: w / 2, y: h + r * 0.32, r, g: r * 0.62, b: 1, h: 0 }, now); },
  mine() { for (const b of document.querySelectorAll('.hx-c')) { const me = b.dataset.v === S.teacher; b.disabled = me; b.textContent = me ? 'Твой преподаватель' : 'Выбрать'; } },
  // the student has chosen: the lesson on the screens goes on with this teacher
  choose(id) {
    this.mine();
    for (const d of [this.phone, this.lap]) { const a = d && d.api(); if (a) a.who(id); }
    const n = $('#own-t');
    if (n) n.textContent = teacher().ru;
  },
  // a few words in the voice of the teacher; the light moves with them
  hear(id) {
    if (this.voice && this.voice.id === id) return this.quiet();
    this.quiet();
    const v = VOICE[id], a = new Audio(`voice/${id}.mp3?v=${VERSION}`), b = $(`.hx-b [data-act=hear][data-v=${id}]`);
    this.voice = { id, a, v, b };
    b.classList.add('on');
    a.onended = a.onerror = () => this.quiet();
    a.play().catch(() => this.quiet());
    this.wake();
  },
  listen() { const { id, a, v } = this.voice, o = this.orbs[id], k = v.charCodeAt(Math.floor(a.currentTime * 20)); if (o && o.ok) o.set(a.paused || !k ? 'idle' : 'talk', a.paused || !k ? 0 : (k - 48) / 74); },
  quiet() { const v = this.voice; if (!v) return; this.voice = null; v.a.pause(); v.a.onended = v.a.onerror = null; v.b.classList.remove('on'); const o = this.orbs[v.id]; if (o && o.ok) o.set('idle', 0); },
  // ---------- the bottom ----------
  async bottom(el) {
    try { await loadScript('hills.js'); } catch { return; }
    if (!this.up) return;
    this.hills = new Hills.Scene(el, el.querySelector('canvas'), el.querySelector('.gel'), ['#2f5bff', '#6d9cff', '#2450f0', '#9bbcff'], ['#2f5bff', '#8db4ff', '#3f74ff', '#dfe9ff'], MIST);
  },
  close() {
    if (!this.up) return;
    this.up = false;
    this.under(false);
    cancelAnimationFrame(this.id);
    clearTimeout(this.layT); clearTimeout(this.hxT); clearTimeout(this.restT);
    this.quiet();
    for (const f of this.off) f();
    this.see.disconnect(); this.far.disconnect(); this.soon.disconnect();
    for (const d of [this.phone, this.lap]) if (d) d.end();
    for (const o of Object.values(this.orbs)) o.end();
    if (this.hills && this.hills.ok) this.hills.end();
    const s = document.getElementById('lenses');
    if (s) s.remove();
  }
};
const landStop = () => Land.close();
function renderHome() {
  Land.close();
  screenIn('home');
  document.title = `${BRAND} — персональные уроки английского голосом`;
  const h = homeNow();
  app.innerHTML = `<div class="screen land" style="${tv(teacher())}">${navHTML(h)}<main>${tourHTML(h)}${h.trial ? firstHTML(h) + (h.wide ? macHTML() : '') : ''}${whoHTML(h)}${courseHTML(h)}${h.trial ? priceHTML(h) : ''}${faqHTML(h)}${lastHTML(h)}</main>${footHTML()}<div class="veil fix" id="veil" hidden></div></div>`;
  tidy(app);
  Theme.put();
  Land.open(h);
  Land.mine();
  Land.who(S.teacher);
  prepPack(h.L);
}
// what a click on the page does
const LAND = {
  top() { toTop(true); },
  go(b, v) {
    const el = document.getElementById(v), m = $('#ln-menu');
    if (m) LAND.menu(null, null, null, false);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (v === 'how' ? Land.len / Land.steps.length : -6), behavior: calmMotion() ? 'auto' : 'smooth' });
  },
  tour(b, v, e) { const r = b.getBoundingClientRect(), n = Land.steps.length, k = Math.max(1, Math.min(n, Math.ceil((e.clientX - r.left) / r.width * n))); window.scrollTo({ top: Land.y0 + Land.len * k / n, behavior: calmMotion() ? 'auto' : 'smooth' }); },
  menu(b, v, e, on = $('#ln-menu').hidden) {
    const m = $('#ln-menu'), x = $('.ln-more');
    if (!m || m.hidden === !on) return;
    x.setAttribute('aria-expanded', String(on));
    if (on) { m.hidden = false; move(m, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: SPRING }); return; }
    const a = move(m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.95)' }], { duration: 160 });
    if (a) a.onfinish = () => { m.hidden = true; }; else m.hidden = true;
  },
  layer(b, v) { Land.layers(Number(v), true); },
  hx(b, v) { Land.who(v); },
  mine(b, v) { S.teacher = v; save(); Land.choose(v); },
  hear(b, v) { Land.hear(v); },
  all(b) { const p = $('#tp'), on = p.classList.toggle('all'); b.firstElementChild.textContent = on ? 'Свернуть' : 'Показать все'; b.classList.toggle('on', on); if (on) [...p.children].slice(5).forEach((x, k) => move(x, [{ opacity: 0, transform: 'translate3d(0,-10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 24, fill: 'backwards' })); Land.size(); },
  lv(b, v) {
    const s = b.parentElement, i = LV.indexOf(v), p = $('#tp');
    if (s.style.getPropertyValue('--i') === String(i)) return;
    s.style.setProperty('--i', i);
    for (const x of s.querySelectorAll('button')) x.setAttribute('aria-selected', String(x === b));
    p.setAttribute('aria-labelledby', 'lv-' + v);
    p.innerHTML = topicsHTML(v);
    tidy(p);
    [...p.children].forEach((x, k) => move(x, [{ opacity: 0, transform: 'translate3d(0,12px,0)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: k * 22, fill: 'backwards' }));
  },
  soc(b, v) {
    const s = b.closest('.soc'), t = $('#soc-t');
    if (s.style.getPropertyValue('--i') === v) return;
    s.style.setProperty('--i', v);
    for (const x of s.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
    t.innerHTML = `<span>${socHTML(Number(v))}</span>`;
    move(t.firstElementChild, [{ opacity: 0, filter: 'blur(5px)', transform: 'translate3d(0,10px,0)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 300 });
  }
};
// a tap outside the small menu closes it
document.addEventListener('pointerdown', e => { const m = $('#ln-menu'); if (m && !m.hidden && !e.target.closest('#ln-menu,.ln-more')) LAND.menu(null, null, null, false); });
