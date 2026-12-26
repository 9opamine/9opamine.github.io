'use strict';
// The main page. The lesson is explained by the lesson itself: inside the phone runs the real page of the call (preview.js),
// only without a sound. A student who has had the first lesson sees the next one here.
// the parts of the page in their order. A phone has no part about the teacher, and the bar of a computer has no room for all of them
const SECS = [['how', 'Как проходит урок'], ['who', 'Преподаватель'], ['road', 'Уровни'], ['vs', 'Сравнение'], ['price', 'Стоимость'], ['faq', 'Вопросы']];
const secs = ({ wide }, bar) => SECS.filter(([id]) => wide ? !bar || id !== 'vs' : id !== 'who');
// what the phone shows while the page is scrolled: a part of the show (preview.js), a line about it, what it means, and the same
// in a few words for a phone
const TOUR = [
  ['talk', 'Живой разговор.', 'Преподаватель отвечает сразу, поддерживает тему и\u00a0даёт время подумать.', 'Преподаватель отвечает сразу'],
  ['theory', 'Теория оживает.', 'Глагол меняется прямо на\u00a0экране, пока преподаватель объясняет, и\u00a0сразу звучит в\u00a0разговоре.', 'Глагол меняется, пока его объясняют'],
  ['task', 'Разбор ошибок.', 'Преподаватель поправляет, объясняет почему и\u00a0тут же даёт задание: ответ сам встаёт на\u00a0место.', 'Поправит, объяснит и\u00a0проверит'],
  ['scene', 'Сцены из\u00a0жизни.', 'Отель, врач, собеседование. Ты говоришь за\u00a0себя, преподаватель играет всех остальных.', 'Отель, врач, собеседование: по\u00a0ролям'],
  ['notes', 'Конспект сам собой.', 'Правила, новые слова и\u00a0твои ошибки записываются, пока идёт разговор. Записывать ничего не\u00a0нужно.', 'Правила, слова и\u00a0ошибки уже записаны'],
  ['home', 'Задание после урока.', 'Собрано из\u00a0твоих ошибок и\u00a0каждый раз новое. Ответ проверяется сразу, с\u00a0объяснением.', 'Из\u00a0твоих ошибок, каждый раз новое']
];
// how the hand holds the phone at each of them (the poses of hand.js)
const HOLD = { theory: 'rule', scene: 'talk', notes: 'rule', home: 'talk' };
const FIRST = [
  ['Знакомство', 'Расскажи, зачем тебе английский и что тебе интересно: на\u00a0этом построится твой план.'],
  ['Маленькая тема', 'Правило с\u00a0примерами и\u00a0несколько заданий вслух.'],
  ['Сцена по ролям', 'Короткий разговор из\u00a0жизни: одна роль твоя, другая у\u00a0преподавателя.'],
  ['Итог', 'Разбор ошибок и\u00a0план под твою цель. Точный уровень покажет отдельный бесплатный тест.']
];
// who we are, in one breath, and three figures about it
const WE = `${BRAND} даёт каждому личного ИИ-преподавателя английского. Звони ему, когда удобно, и говори вслух: он услышит ошибку, объяснит её по-русски и построит следующий урок на том, что пока не получается.`;
const THREE = [['50', 'минут разговора один\u00a0на\u00a0один'], ['24/7', 'без записи и\u00a0переносов'], ['9,29\u00a0€', 'за\u00a0урок с\u00a0домашним заданием']];
const WE_S = `${BRAND} даёт личного ИИ-преподавателя английского каждому. Звони, когда удобно: он услышит ошибку, объяснит её по-русски и\u00a0построит на\u00a0ней следующий урок.`;
// the programme: what each level is about
const ROAD = { A1: 'О себе, семье и\u00a0своём дне', A2: 'О\u00a0прошлом, планах и\u00a0поездках', B1: 'О\u00a0работе, новостях и\u00a0своём мнении', B2: 'Споры, переговоры и\u00a0юмор', C1: 'Тонкости, стиль и\u00a0беглая речь' };
// between the lessons: a page of the student, its name here, what it is for. The bright ones come first, the calm sheet is the last
const REST = [
  ['today', 'Сегодня', 'Урок, задания и\u00a0слова дня на\u00a0одной странице: остаётся начать.'],
  ['plan', 'План', 'Весь путь по урокам: что пройдено, что дальше и\u00a0где остались пробелы.'],
  ['stats', 'Статистика', 'Время, навыки и\u00a0карта уроков: видно, что уже получается.'],
  ['words', 'Словарь', 'Слова с\u00a0уроков попадают сюда сами и\u00a0возвращаются, когда пора их\u00a0повторить.'],
  ['tasks', 'Задания', 'Домашнее задание из\u00a0твоих ошибок, каждый раз другое, с\u00a0разбором.']
];
// The comparison. What is said about the others is what they say about themselves, see the links under it (December 2026).
// A star: here they are as good as we are, or better
const RIVALS = [['tutor', 'Репетитор'], ['app', 'Duolingo'], ['group', 'Группа']];
const DUEL = [
  ['Кто ведёт урок', 'ИИ-преподаватель', '*Живой человек', 'Приложение с\u00a0заданиями', 'Один преподаватель на\u00a0всю\u00a0группу'],
  ['Разговорная практика', '50\u00a0минут один\u00a0на\u00a0один', '*50\u00a0минут один\u00a0на\u00a0один', 'Звонки до\u00a03\u00a0минут, по\u00a0подписке', 'Делится на\u00a03–10\u00a0человек'],
  ['Начало урока', 'В\u00a0любой момент, без\u00a0записи', 'По\u00a0расписанию репетитора', '*В\u00a0любой момент', 'По\u00a0расписанию группы'],
  ['Разбор ошибок', 'Сразу на\u00a0уроке и\u00a0в\u00a0итогах', 'На\u00a0уроке', 'Подсказка к\u00a0ответу', 'Общий на\u00a0группу'],
  ['План обучения', 'Обновляется с\u00a0каждым уроком', 'Зависит от\u00a0репетитора', 'Общий для\u00a0курса', 'Общий для\u00a0группы'],
  ['Домашнее задание', 'Индивидуальное, с\u00a0проверкой', 'По\u00a0запросу', 'Общие упражнения', 'Общее для\u00a0группы'],
  ['Стоимость', '9,29\u00a0€ за\u00a050\u00a0минут', '19–31\u00a0€ за\u00a050\u00a0минут, опытные до\u00a075\u00a0€', 'Бесплатно 2–3\u00a0урока в\u00a0день, без\u00a0звонков', 'От\u00a010\u00a0€ за\u00a0место']
];
const PROOF = [['Preply', 'https://preply.com/en/online/english-tutors'], ['TutorDNA', 'https://tutordna.com/preply-tutor-rates/english'], ['Preply Guide', 'https://preply.guide/pricing.html'], ['Duolingo', 'https://blog.duolingo.com/video-call/'], ['Duoplanet', 'https://duoplanet.com/duolingo-energy-system/'], ['Lingoda', 'https://www.lingoda.com/en/sprint/prices/'], ['British Council', 'https://englishonline.britishcouncil.org/']];
// a phone shows the first five, the rest on request
const FAQ = [
  ['Как проходит урок?', 'Ты звонишь преподавателю, и 50 минут вы разговариваете: разминка, повторение, новая тема, практика и свободная беседа. Правила, таблицы и задания появляются на экране, когда о них заходит речь, а конспект складывается сам.'],
  ['С какого уровня можно начать?', 'С любого. Свой уровень покажет бесплатный тест: грамматика, чтение, слух, письмо и речь, около 20 минут. Тем, кто начинает с нуля, преподаватель объясняет всё по-русски и вводит английский постепенно, слово за словом. С уровня B1 урок идёт в основном на английском. Правила всегда объясняются на русском, если не попросить иначе.'],
  ['Чем это отличается от обычного ИИ-чата?', 'Чат отвечает на вопросы, а вести занятие приходится самому. Здесь урок ведёт преподаватель: держит план, проверяет каждый ответ, возвращается к ошибкам и помнит прошлые занятия.'],
  ['Сколько стоит обучение?', 'Первый урок и\u00a0первый тест уровня бесплатные. Дальше 9,29\u00a0€ за урок на 50 минут, домашнее задание входит. Оплата появится позже.'],
  ['Нужна ли регистрация?', 'Да, это почта с паролем или вход через Google. Преподаватель сразу знает твоё имя и цель, а уровень, план и словарь открываются на любом устройстве.'],
  ['Как план подстраивается под меня?', 'Уровень разбит на модули: в каждом правила и темы из жизни, где эти правила нужны. Темы, полезные для твоей цели, идут раньше. В конце короткая проверка: она открывает следующий модуль, и сдать её можно сразу, без уроков, если тема знакома. Понятное проходим быстрее, к сложному возвращаемся.'],
  ['Можно ли заниматься без микрофона?', 'Да. Отвечай письменно, а преподаватель продолжит говорить вслух. Письмо и рисунок тоже есть: в уроке бывают задания, где нужно написать сообщение или нарисовать услышанное.'],
  ['Как быстро я заговорю?', 'Говорить ты начнёшь на первом же уроке. Обещать уровень к определённой дате было бы нечестно: у каждого свой темп. После каждого занятия видно, что уже получается и что осталось закрепить.'],
  ['Какие будут домашние задания?', 'Собранные из твоего урока: слова, предложения, диктант, перевод, работа над ошибками, письмо и рассказ. Преподаватель видит результат и начинает с него следующее занятие.'],
  ['Может ли преподаватель ошибиться?', 'Да, как и любой собеседник. Переспроси, нажми «Непонятно» или исправь фразу, которую он расслышал неверно: такая ошибка не засчитается.'],
  ['Что понадобится для занятий?', 'Телефон или компьютер, интернет и, если есть, наушники: так преподаватель слышит только тебя. Подойдёт Safari на iPhone или Chrome на компьютере и Android.'],
  ['Что происходит с моими данными?', 'Голос во время урока обрабатывает модель Google, у нас запись не сохраняется. В аккаунте лежат имя, почта, план, словарь и заметки преподавателя: всё это можно посмотреть, скачать и удалить в профиле. <a class="more" href="#privacy">Что мы храним</a>'],
  ['Можно ли настроить преподавателя?', 'Да. В профиле выбираешь голос, темп речи, долю английского на уроке, когда поправлять ошибки и насколько строго. Всё это меняется в любой момент, и следующий урок пройдёт уже так.']
];

// The first view of the phone as a picture, for a computer and for a phone: where the screen is in it, its corners from the
// upper left one round, in parts of the picture. The live model takes its place, see hand.js
const STILL = { a: [0.23605, 0.04064, 0.5008, 0.04309, 0.58035, 0.60396, 0.31367, 0.61977], s: [0.23955, 0.039, 0.52172, 0.04047, 0.57292, 0.60837, 0.2882, 0.6208] };
// a narrow screen is close to the eye: the phone turns less there
const CALM = 0.74;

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
  const html = parts.map(([x, soft]) => { const h = x.split(' ').map((w, j) => (j ? (i++, ' ') : '') + some(w)).join(''); i++; return `<span class="${soft ? 'soft' : 'loud'}">${h}</span>`; }).join(' ');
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
// the phone in a hand: a live model (hand.js) with a hole where the screen is, and under the hole lies the living lesson: the real
// page of the call that plays itself, see preview.js. Until the lesson is there its place is taken by a picture of it, so the
// screen is never empty; before the model has come, and where there is none, its first view stands there as a picture too.
// w, h: the size of the page inside
class Device {
  constructor(el, o) {
    Object.assign(this, { el, f: el.querySelector('iframe'), shot: el.querySelector('.dv-i'), c: el.querySelector('canvas'), ready: false, seen: false, part: 'talk', on: false, dead: false, view: null, own: false, since: 0, args: null, q: STILL[o.lite ? 's' : 'a'] }, o);
    this.look();
    // the hand and what is on its screen come together, when both are ready to be drawn
    const [a, b] = [el.querySelector('.dv-h'), this.shot].map(x => x.decode().catch(() => {}));
    this.here = Promise.race([Promise.all([a, b]), a.then(() => new Promise(ok => setTimeout(ok, 1200)))]).then(() => { el.classList.add('has'); });
    // a browser may take the memory of the model away, for example in the background
    this.c.addEventListener('webglcontextlost', () => this.mine(false));
    this.c.addEventListener('webglcontextrestored', () => this.load());
    this.size();
  }
  look() { this.shot.src = `img/look-phone-${Theme.now}.webp?v=${VERSION}`; }
  api() { try { return this.ready && this.f.contentWindow.Preview; } catch { return null; } }
  open() { if (this.f.isConnected && !this.f.src) this.f.src = `${location.pathname}?preview=phone`; }
  // the lesson first, the live hand after it: both are heavy, and neither may be noticed
  begin() { this.open(); setTimeout(() => this.next(), 3000); }
  next() { if (this.dead || this.asked) return; this.asked = true; this.load(); }
  // The living page lies under its picture and shows the very same. The picture melts away, and only then something moves
  loaded() {
    this.ready = true;
    const a = this.api();
    if (a) { a.theme(); if (this.lean || Eco.on) a.lean(); if (this.part) a.go(this.part); }
    this.el.classList.add('live');
    setTimeout(() => { const a = this.api(); if (a && !this.dead) { this.seen = true; a.run(this.on); } }, this.part === 'talk' ? 420 : 0);
    setTimeout(() => this.next(), 900);
  }
  // another scene begins when the page stands still for a moment: to lay it takes longer than a frame, and in the middle of a scroll
  // that is a jerk. Whoever scrolls past several steps at once does not wait for the scenes between them
  play(part, on) {
    this.part = part;
    const a = this.api();
    if (on !== this.on) { this.on = on; if (a && this.seen) a.run(on); }
    if (!on || !a || a.part === part || this.to === part) return;
    this.to = part;
    const by = performance.now() + 420, go = () => { if (this.dead || this.to !== part) return; if (performance.now() < Math.min(by, Land.moved + 90)) return void setTimeout(go, 40); this.to = ''; if (this.on && this.part === part) a.go(part); };
    go();
  }
  theme() { this.look(); const a = this.api(); if (a) a.theme(); }
  mine(on) { this.own = on; this.since = performance.now(); this.el.classList.toggle('own', on); if (on) this.wake(); if (!on) { this.q = STILL[this.lite ? 's' : 'a']; this.pin(); } }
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
    // where the internet or the device is weak, its picture stays: the lesson inside is the same
    if (thin() || Eco.on) return;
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
    if (!this.own) {
      // the still picture waits for the card, not the page
      if (!this.due) { this.due = true; whenDrawn(v.g, () => { this.due = false; if (this.dead || !v.ok) return; this.q = v.quad(); this.mine(true); this.pin(); }); }
      return;
    }
    this.q = v.quad();
    this.pin();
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
  end() { this.dead = true; this.play(this.part, false); if (this.view) this.view.end(); }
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
class Laptop {
  constructor(el) {
    Object.assign(this, { el, at: -1, near: false, pics: [...el.querySelectorAll('.mb img')], sheets: [...el.querySelectorAll('.ml')], screen: null, shine: el.querySelector('.mr') });
    this.size();
  }
  // the pages of the student on its screen, by day and by night (rooms.js)
  theme() { if (this.screen) this.screen.dress(); }
  room(n) { this.want = n; if (this.screen) this.screen.go(n); }
  size() { const t = Math.max(0, this.at); this.W = this.el.clientWidth; this.H = this.W / LID.asp; this.at = -1; this.draw(t); if (this.screen) this.screen.size(); }
  load() { this.near = true; Late.load().then(() => loadScript('rooms.js')).then(() => { const c = this.el.querySelector('.mf canvas'); if (!c.isConnected || this.screen) return; this.screen = new Rooms(c); if (this.want) this.screen.cur = this.want; }).catch(() => {}); for (const x of this.pics) { x.srcset = x.dataset.set; x.src = x.dataset.set.split(' ')[0]; } this.pics[0].decode().catch(() => {}).then(() => this.el.classList.add('has')); }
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
const homeNow = () => { const acc = inside(); return { acc, wide: roomy(), go: acc ? ['cab', 'today', 'Перейти к\u00a0урокам', 'К\u00a0урокам'] : ['start', '', 'Начать бесплатно', 'Начать'] }; };
const goBtn = ({ go }, cls, x, arrow, act = go) => `<button class="btn ${cls}" data-act="${act[0]}"${act[1] ? ` data-v="${act[1]}"` : ''}><span>${x || go[2]}</span>${arrow ? IC.arrow : ''}</button>`;
function navHTML(h) {
  const links = secs(h, true), { wide } = h, door = h.acc ? '' : 'Войти';
  return `<header class="ln-nav"><div class="ln-w ln-bar"><i class="ln-glass" aria-hidden="true"></i>
    <button class="ln-logo" data-act="top" aria-label="${BRAND}, наверх">${LOGO}</button>
    <nav class="ln-links" aria-label="Разделы">${links.map(([id, x]) => `<a class="sp" href="#${id}" data-act="go" data-v="${id}">${spx(x)}</a>`).join('')}</nav>
    <div class="ln-acts">${wide && window.innerHeight > 500 ? themeBtn() : ''}<button class="ib ln-more" data-act="menu" aria-label="Меню" aria-expanded="false" aria-controls="ln-menu">${IC.menu}</button>${door && wide && window.innerHeight > 500 ? `<button class="ln-in" data-act="enter" data-v="in">${door}</button>` : ''}${goBtn(h, 'ln-go', h.go[3])}</div>
    <div class="ln-mn glass" id="ln-menu" hidden><nav aria-label="Разделы">${links.map(([id, x]) => `<button data-act="go" data-v="${id}"><span>${x}</span>${IC.chevR}</button>`).join('')}</nav>
      <div class="ln-mb">${door ? `<button class="btn big" data-act="enter" data-v="in">${door}</button>` : goBtn(h, 'big')}</div></div>
  </div></header>`;
}
// the size of the lesson in the phone: narrower than a real one, so that everything on it is large enough to be seen
const PH = [330, 717];
// a phone and a narrow window: lighter pictures, and no living page where it would be too heavy
const small = () => window.innerWidth < 900 || (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600);
const deviceHTML = (w, h) => `<div class="dv dv-phone" aria-hidden="true"><div class="dv-s"><iframe title="" tabindex="-1" inert scrolling="no" style="width:${w}px;height:${h}px"></iframe><img class="dv-i" alt="" style="width:${w}px;height:${h}px"></div><canvas></canvas><img class="dv-h" alt="" src="img/hand-${small() ? 's' : 'a'}.webp?v=${VERSION}"></div>`;
// The first button does not ask to sign up at once: it leads down to the first lesson and its price, and the door is there
function heroHTML(h) {
  const { wide } = h, to = h.acc ? h.go : ['down', 'price'];
  if (!wide) return `<div class="tx hero on" data-i="0">
      ${edges('h1', [['Заговори по-английски.']], 'kin')}
      <p class="rv"><span class="nb">ИИ-преподаватель</span>, которому можно позвонить в\u00a0любой момент</p>
      <div class="cta rv">${goBtn(h, 'big', '', false, to)}${h.acc ? '' : '<small>Первый урок 10\u00a0минут</small>'}</div></div>`;
  return `<div class="tx hero on" data-i="0">
      ${edges('h1', [['Заговори по-английски.'], ['Уверенно.', true]], 'kin')}
      <p class="rv"><span class="nb">ИИ-преподаватель</span>, которому можно позвонить в\u00a0любой момент.<span class="h-2"> 50\u00a0минут живого разговора, объяснения по-русски и\u00a0план под\u00a0тебя.</span></p>
      <div class="cta rv">${goBtn(h, 'big', '', true, to)}${h.acc ? '' : '<small>Первый урок 10\u00a0минут</small>'}</div></div>`;
}
const tourHTML = h => `<section class="ln-tour" id="how"><div class="ln-stage">
    <div class="ln-w ln-tx">${heroHTML(h)}${TOUR.map(([, a, b, c], i) => `<div class="tx" data-i="${i + 1}"><h2>${a}</h2><p>${h.wide ? b : c}</p></div>`).join('')}
      <div class="ln-prog" data-act="tour">${progHTML('ln-p', 'Знакомство с уроком')}</div></div>
    ${deviceHTML(...PH)}<i class="ln-fade"></i></div></section>`;
// who we are: the words light up one after another while the page moves. Not right after the walk through the lesson, which
// moves with the page as well: between them stands a part that keeps still ("Scroll Reveal Paragraph" of smoothui, MIT)
const weHTML = ({ wide }) => { const we = wide ? WE : WE_S; return `<section class="ln-us" id="us"><div class="us-s"><div class="us-p lp ${Lit.on}"><i class="en-p"></i>
    <p class="us-t"><span class="vh">${esc(we)}</span><span aria-hidden="true">${hang(we).split(' ').map(w => `<i>${esc(w)}</i>`).join(' ')}</span></p>
    <ul class="us-f">${THREE.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div></div></section>`; };
// the programme as a voice: a lesson is a bar, a module is a word, and on the way from A1 to C1 the voice grows stronger.
// How many lessons every module has: the first page does not wait for the course itself (course.js), and a release is not made
// when these numbers are not the same as there
const ROADS = { A1: '5576566776482', A2: '56666564676572', B1: '67767677676775432', B2: '66678677777673573', C1: '76767787667762643' };
const roadOf = l => [...ROADS[l]].map(Number), sumOf = l => roadOf(l).reduce((a, x) => a + x, 0), few = (n, a, b, c) => { const x = n % 100 > 10 && n % 100 < 20 ? 0 : n % 10; return `${n}\u00a0${x === 1 ? a : x > 1 && x < 5 ? b : c}`; };
function wave(l, n0, m0) {
  const all = LV.reduce((n, x) => n + sumOf(x), 0), hue = k => { const S3 = [[134, 208, 255], [47, 128, 255], [18, 76, 206]], t = k * 2, i = Math.min(1, Math.floor(t)), f = t - i; return `rgb(${S3[i].map((v, j) => Math.round(v + (S3[i + 1][j] - v) * f)).join()})`; };
  let x = 0;
  return `<svg viewBox="0 0 ${sumOf(l)} 100" preserveAspectRatio="none" aria-hidden="true">${roadOf(l).map((n, i) => {
    const d = Array.from({ length: n }, (_, j) => {
      const g = n0 + x, loud = 0.14 + 0.86 * Math.pow(g / all, 1.05), word = Math.pow(Math.sin(Math.PI * (j + 0.62) / (n + 0.24)), 0.9), noise = 0.5 + 0.5 * Math.abs(Math.sin(g * 2.399 + 0.7)), a = Math.max(1.6, 49 * loud * (0.12 + 0.88 * word * noise));
      x++;
      return `M${x - 0.5} ${(50 - a).toFixed(1)}V${(50 + a).toFixed(1)}`;
    }).join('');
    return `<path d="${d}" style="--k:${m0 + i};stroke:${hue((n0 + x) / all)}"/>`;
  }).join('')}</svg>`;
}
const roadHTML = ({ wide }) => {
  let n = 0, m = 0;
  const of = LV.map(l => { const w = wave(l, n, m), a = ROADS[l].length, b = sumOf(l); n += b; m += a; return `<li style="--n:${b}">${w}<b>${l}</b><span>${ROAD[l]}</span><small>${few(a, 'модуль', 'модуля', 'модулей')}, ${few(b, 'урок', 'урока', 'уроков')}</small></li>`; }).join('');
  return `<section class="ln-sec ln-road" id="road"><div class="ln-w"><header class="sh">${edges('h2', [[few(n, 'урок', 'урока', 'уроков') + '.'], ['От\u00a0нуля до\u00a0C1.', true]])}<p class="rv">${wide ? `${few(m, 'модуль', 'модуля', 'модулей')}: правила, темы из\u00a0жизни и\u00a0проверка в\u00a0конце. Знакомую тему можно сдать сразу и\u00a0идти дальше.` : 'Правила, темы из\u00a0жизни и\u00a0проверка в\u00a0конце'}</p></header><ol class="rd rv">${of}</ol></div></section>`;
};
// the price: what the first lesson gives, in four sheets of glass ("Step Layers" of smoothui, MIT). The stack keeps still and every sheet
// wears the name of its part. The lit one is white and has a moment of the lesson on it; the sheets over it are clear
const voice = () => `<svg class="ly-v" viewBox="0 0 100 30"><path d="${Array.from({ length: 32 }, (_, i) => { const x = i / 31, a = 1 + 14 * Math.abs(Math.sin(x * 9.6 + 1) * (0.45 + 0.55 * Math.sin(x * 26 + 1))) * Math.sin(x * Math.PI) ** 0.7; return `M${(1 + x * 98).toFixed(1)} ${(15 - a).toFixed(1)}V${(15 + a).toFixed(1)}`; }).join('')}"/></svg>`;
const lights = (x, f = 0) => x.split(' ').map((w, i) => `<b style="--n:${f + i}">${w}</b>`).join(' ');
// every sheet is a picture of its own: a voice, one big word, two lines of a talk, the way that lies ahead
const ON_IT = [
  () => `${voice()}<p lang="en">${lights('Nice to')}<br>${lights('meet you.', 2)}</p>`,
  () => `<div class="ly-w" lang="en"><s>go</s><em>went</em></div>`,
  () => `<div class="ly-t" lang="en"><q>For two?</q><q>Yes, please.</q></div>`,
  () => `<svg class="ly-r" viewBox="0 0 82 44"><path pathLength="1" d="M7 9H61a11 11 0 0 1 0 22H7"/><path pathLength="1" d="M7 9H61a11 11 0 0 1 0 22H7"/><circle cx="7" cy="9" r="6"/><circle cx="40" cy="9" r="4.6"/><circle cx="72" cy="20" r="4.6"/><circle cx="40" cy="31" r="4.6"/><circle cx="7" cy="31" r="4.6"/><path pathLength="1" d="M4.2 9.2l2 2 3.8-4.2"/></svg><p>${lights('План готов')}</p>`
];
const layers = () => `<figure class="lay rv" aria-hidden="true"><div>${ON_IT.map((f, i) => `<div class="ly" data-act="layer" data-v="${i}" style="--i:${i};z-index:${4 - i}"><div class="ly3"><i></i><i></i><i></i><div class="ly-c">${f()}</div><span><small>${i + 1}</small>${FIRST[i][0]}</span></div></div>`).join('')}</div></figure>
    <ol class="vh">${FIRST.map(([a, b]) => `<li>${a}. ${b}</li>`).join('')}</ol>`;
const macHTML = () => `<section class="ln-sec ln-mac" id="rest"><div class="ln-w"><div class="dv-mac" aria-hidden="true"><div class="mb">${[...LID.pics.keys(), 'g'].map(i => `<img alt="" class="${i === 'g' ? 'mg' : ''}" data-set="${i === 'g' ? '' : `img/mac-${i}s.webp?v=${VERSION} 1200w, `}img/mac-${i}.webp?v=${VERSION} ${i === 'g' ? 1200 : 2400}w" sizes="70vw" decoding="async">`).join('')}</div>${LID.sheets.map(([, n], i) => { const f = i === LID.sheets.length - 1, k = v => Math.round(v * LID.px * 10) / 10, size = `width:${k(LID.w - 2 * n)}px;height:${k(LID.h - 2 * n)}px;border-radius:${k(0.0118 - n)}px`; return f ? `<div class="ml mf" style="${size}"><canvas class="dv-i"></canvas><i class="mr"></i></div>` : `<i class="ml" style="${size}"></i>`; }).join('')}</div>
    <div class="rs"><header class="sh">${edges('h2', [['Между уроками'], ['всё уже собрано.', true]])}</header><ol class="rs-l rv">${REST.map(([, a, b], i) => `<li${i ? '' : ' class="on"'}><button data-act="rest" data-v="${i}" aria-pressed="${!i}"><b>${a}</b><span><span><i>${b}</i></span></span></button></li>`).join('')}</ol></div></div></section>`;
// The teacher: only he himself, and nothing to choose. What he is like is heard in what he says, one thing after another, and his light
// moves with the voice. [what he says, the same in Russian]; <b> is the right form, <s> the wrong one
const HE_SAYS = [
  ['Hi! I’m Ray. Like a ray of light.', 'Привет! Я\u00a0Рэй. Ray по-английски – луч света.'],
  ['Almost! It’s <b>went</b>, not <s>goed</s>. So, was the film good?', 'Почти! Правильно went, а\u00a0не\u00a0goed. Ну и\u00a0как фильм?'],
  ['Take your time. I’m not in a hurry.', 'Не\u00a0торопись. Я\u00a0никуда не\u00a0спешу.'],
  ['How did the move go?<br>Last time you had twenty boxes left.', 'Как прошёл переезд? В\u00a0прошлый раз оставалось двадцать коробок.']
];
const saidHTML = ([en, ru]) => `<div class="ray-w"><p lang="en">${en.split('<br>').map(x => x.split(' ').map(w => `<i>${w}</i>`).join(' ')).join('<br>')}</p><p>${ru}</p></div>`;
const whoHTML = () => { const t = teacher(); return `<section class="ln-sec ln-who" id="who"><div class="ln-w"><header class="sh mid">${edges('h2', [[`Это ${t.ru}.`], ['С\u00a0ним не\u00a0страшно ошибаться.', true]])}<p class="vh">Говорит в твоём темпе, поправляет без оценок и помнит, о чём вы говорили в прошлый раз.</p></header></div>
    <div class="ray" aria-hidden="true"><i class="ray-h"></i>${saidHTML(HE_SAYS[0])}</div></section>`; };
const whole = x => x.replace(/[а-яё]+-[а-яё]+|\$?\d+–\d+/gi, m => `<span class="nb">${m}</span>`);
const vsHTML = h => { const { wide } = h; const cell = x => x[0] === '*' ? [x.slice(1), ' ok'] : [x, '']; return `<section class="ln-sec ln-vs" id="vs"><div class="ln-w"><header class="sh${wide ? '' : ' mid'}">${edges('h2', [['Честное сравнение.'], wide ? ['С\u00a0репетитором, Duolingo и\u00a0группой.', true] : ['']].filter(x => x[0]))}</header>
    ${wide ? '' : `<div class="en-s vs-s rv" style="--n:${RIVALS.length}" role="group" aria-label="С чем сравнить"><b aria-hidden="true"></b>${RIVALS.map(([, x], i) => `<button data-act="vs" data-v="${i}" aria-pressed="${!i}">${x}</button>`).join('')}</div>`}
    <div class="vs rv" id="vs-t" role="table" aria-label="Сравнение" data-on="0"><div class="vs-p lp ${Lit.on}"><i class="en-p"></i></div>
      <div class="vs-r vs-h" role="row"><span role="columnheader"></span><b role="columnheader" aria-label="${BRAND}">${LOGO}</b>${RIVALS.map(([, x], i) => `<span role="columnheader" data-i="${i}">${x}</span>`).join('')}</div>
      ${DUEL.map(([k, we, ...o], j) => `<div class="vs-r" role="row" style="--j:${j}"><span class="vs-k" role="rowheader">${k}</span><b role="cell">${whole(we)}</b>${o.map((x, i) => { const [t, ok] = cell(x); return `<span class="vs-o${ok}" role="cell" data-i="${i}">${whole(t)}</span>`; }).join('')}</div>`).join('')}</div>
    <p class="vs-n rv">Условия и\u00a0цены сервисов на\u00a0декабрь 2026, цены репетиторов пересчитаны на\u00a050\u00a0минут, лимит Duolingo\u00a0– в\u00a0приложении на\u00a0телефоне: ${PROOF.map(([x, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${x}</a>`).join(', ')}</p>${wide ? '' : `<div class="cta rv vs-go">${goBtn(h, 'big')}</div>`}</div></section>`; };
const priceHTML = h => { const { wide } = h; return `<section class="ln-sec ln-price" id="price"><div class="ln-w"><header class="sh">${edges('h2', wide ? [['Первый урок бесплатно.'], ['Дальше 9,29\u00a0€ за\u00a0урок.', true]] : [['Первый урок'], ['бесплатно.']])}</header>
    <div class="pc rv"><div class="pc-a lp ${Lit.on}"><i class="en-p"></i><div class="pc-n"><small>Первый урок</small><b>0\u00a0€</b><p>10\u00a0минут</p></div>${layers()}${goBtn(h, 'big', '', true)}</div>
      <div class="pc-b"><div class="pc-n"><small>Урок курса</small><b>9,29\u00a0€</b><p>50\u00a0минут один\u00a0на\u00a0один</p></div>${wide ? `<ul>${['Конспект и\u00a0новые слова', 'Домашнее задание с\u00a0проверкой', 'План под\u00a0тебя'].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}<small>Оплата появится позже</small></div></div></div></section>`; };
// rows that open: questions on the main page, details of a lesson. After the accordion of Unlumen UI (MIT, see LICENSES.md):
// the open one grows a little, its plus turns into a minus
const accHTML = (items, cls = '') => `<div class="acc ${cls}">${items.map(([q, a], i) => a ? `<section class="ac"><h3><button data-act="acc" aria-expanded="false"><span>${q}</span><i class="ac-i"></i></button></h3><div class="ac-p" inert><div><div class="ac-b">${a}</div></div></div></section>` : '').join('')}</div>`;
const faqHTML = ({ wide }) => `<section class="ln-sec ln-faq" id="faq"><div class="ln-w"><header class="sh">${edges('h2', wide ? [['Вопросы'], ['и ответы.', true]] : [['Вопросы.']])}</header><div class="rv" id="faq-l">${accHTML(FAQ.map(([q, a]) => [q, `<p>${a}</p>`]))}<button class="tps-m" data-act="all" data-v="faq-l"><span>Все вопросы</span>${IC.chevD}</button></div></div></section>`;
const lastHTML = h => `<section class="ln-sec ln-last"><div class="ln-w">${edges('h2', [['Let’s talk.']], 'xl', 'lang="en"')}<div class="cta rv">${goBtn(h, 'big', h.acc ? '' : 'Начать первый урок', true)}${h.acc ? '' : `<small>10\u00a0минут</small>`}</div></div></section>`;
// the very bottom: hills, the name in gel and the social networks ("Social Selector" of smoothui, MIT)
function socHTML(i) {
  const s = SOCIAL[i];
  return s.url ? `Новости в <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(s.name)}</b></a><br><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.at || s.name)}</a>` : `Новости в <b>${esc(s.name)}</b><br><span>Скоро</span>`;
}
// below the hills, on the colour in which they end: where to go on this page, how to reach us, the papers
const linksHTML = h => {
  const list = [
    ['Обучение', secs(h).filter(x => x[0] !== 'faq').map(([id, x]) => [x, '#' + id, 'go', id])],
    ['Поддержка', [['Вопросы и\u00a0ответы', '#faq', 'go', 'faq'], ['Написать нам', '#contact'], h.acc ? ['Мои уроки', '#today', 'cab', 'today'] : ['Войти', '#login', 'enter', 'in']]],
    ['Документы', [['Условия', '#terms'], ['Что мы храним', '#privacy']]]
  ];
  return `<div class="ln-end"><div class="ln-w"><div class="le-a"><button class="ln-logo" data-act="top" aria-label="${BRAND}, наверх">${LOGO}</button><p>Личный ИИ-преподаватель английского для\u00a0каждого. Живой разговор, свой план и\u00a0разбор каждой ошибки.</p></div>
    ${list.map(([t, l]) => `<nav aria-label="${t}"><b>${t}</b><ul>${l.map(([x, u, a, v]) => `<li><a href="${u}"${a ? ` data-act="${a}" data-v="${v}"` : ''}>${x}</a></li>`).join('')}</ul></nav>`).join('')}
    <p class="le-z"><span>© 2026 ${BRAND}</span></p></div></div>`;
};
// the colour of the haze over the hills and of what lies below the page, by day and by night (--foot in the styles)
const MIST = ['#a9c3ee', '#0b1536'];
const footHTML = h => `<footer class="ln-foot" id="foot"><canvas aria-hidden="true"></canvas><div class="ln-land"><div class="gel" role="img" aria-label="${BRAND}"></div>
    <div class="soc" style="--i:0"><div><i class="soc-r" aria-hidden="true"></i>${SOCIAL.map((s, i) => `<button data-act="soc" data-v="${i}" aria-label="${esc(s.name)}" aria-pressed="${!i}"><svg viewBox="0 0 24 24"><path d="${s.d}"/></svg></button>`).join('')}</div><p id="soc-t" aria-live="polite"><span>${socHTML(0)}</span></p></div></div></footer>${linksHTML(h)}`;

// the way from one step to the next: slow at both ends
const between = f => f * 0.25 + f * f * (3 - 2 * f) * 0.75;

// ---------- the page lives ----------
const Land = {
  up: false,
  open(h) {
    this.up = true;
    Object.assign(this, { wide: h.wide, slim: !h.wide || window.innerHeight <= 500, steps: TOUR, ny: 0, id: 0, last: 0, moved: 0, cur: null, step: 0, turn: -1, near: false, bar: -1, said: -1, todo: new Set(), restT: 0, due: null, look: [0, 0], aim: [0, 0], ball: null, heard: false, layer: -1, layT: 0, held: false, roomAt: 0, runs: false, hills: null, sun: null, low: null, us: $('#us'), read: -1, q: -1, slow: 0, lean: false, off: [] });
    const lite = this.lite = small();
    const on = (o, e, f, x) => { o.addEventListener(e, f, x); this.off.push(() => o.removeEventListener(e, f, x)); }, wake = () => this.wake();
    this.tour = $('.ln-tour'); this.stage = $('.ln-stage'); this.mac = $('.ln-mac');
    this.phone = this.tour && new Device($('.dv-phone'), { w: PH[0], h: PH[1], lite, names: ['hero', ...this.steps.map(x => HOLD[x[0]] || x[0])], wake });
    this.lap = this.mac && new Laptop($('.dv-mac'));
    this.prog = $('#ln-p'); this.hero = $('.tx.hero');
    this.words = [...document.querySelectorAll('.us-t i'), $('.us-f')];
    // on a computer the phone turns a little after the pointer
    if (this.phone && !lite && mouse()) on(window, 'pointermove', e => { this.aim = [(e.clientX / window.innerWidth - 0.5) * 7, (e.clientY / window.innerHeight - 0.5) * 4]; if (window.scrollY < this.y0 + this.len + this.vh) wake(); }, { passive: true });
    on(window, 'scroll', () => { this.moved = performance.now(); this.rest(); this.wake(); }, { passive: true });
    // a phone is turned, a window gets narrow: the page is made anew for the other shape and stays at the same place
    on(window, 'resize', () => { if (roomy() === this.wide && (!roomy() || window.innerHeight <= 500) === this.slim) return this.size(); const e = document.documentElement, k = window.scrollY / Math.max(1, e.scrollHeight - window.innerHeight); renderHome(true); window.scrollTo({ top: k * (e.scrollHeight - window.innerHeight), behavior: 'instant' }); });
    for (const n of ['visibilitychange', 'cover']) on(document, n, () => { this.rest(); this.wake(); });
    on(document, 'theme', () => { for (const d of [this.phone, this.lap]) if (d) d.theme(); this.under(this.low, true); for (const p of this.lps) if (p.pic) { p.pic.remove(); p.pic = null; } });
    on(window, 'message', e => { if (e.origin !== location.origin || !e.data) return; const d = this.phone; if (e.data.preview && d && e.source === d.f.contentWindow) { d.loaded(); this.wake(); } });
    if (this.lap) on($('.rs-l'), 'animationend', e => { if (e.animationName === 'rsRun') this.room(this.roomAt + 1); });
    // he speaks only while he is seen
    const ray = $('.ray');
    if (ray) { const io = new IntersectionObserver(es => { const yes = es[es.length - 1].isIntersecting; if (yes === this.heard) return; this.heard = yes; if (yes) this.say(); else this.hush(); }, { threshold: 0.45 }); io.observe(ray); this.off.push(() => io.disconnect()); }
    // what comes into sight appears once; what is far away is not even loaded
    this.see = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const x = e.target; x.classList.add('in'); setTimeout(() => x.classList.add('fin'), 2600); this.see.unobserve(x); if (x.classList.contains('lay')) this.layers(); } }, { rootMargin: '0px 0px -12% 0px' });
    for (const x of document.querySelectorAll('.land .st,.land .rv')) this.see.observe(x);
    // what is heavy is made while the page stands still. Only if the student scrolls without a stop, just before it is seen
    const watch = (gap, run) => new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) run(e.target); }, { rootMargin: `${gap}px 0px` });
    this.far = watch(3200, el => { this.far.unobserve(el); this.todo.add(el); this.rest(); });
    this.soon = watch(500, el => this.make(el));
    this.lps = [...document.querySelectorAll('.lp')].map(el => ({ el, a: 0, b: 0, pic: null }));
    for (const el of [this.mac, $('#who'), $('#foot'), ...this.lps.map(p => p.el)]) if (el) { this.far.observe(el); this.soon.observe(el); }
    this.size();
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (this.up) { kern(app); this.size(); } });
    // The lesson in the phone and the hand come to life when the rest of the site is here (the page in the phone is made of the same
    // files) and the phone has come in and stands: what is heavy would make that movement stumble
    Late.all.then(() => { this.rest(); const d = this.phone; if (d) d.here.then(() => setTimeout(() => { if (this.up) d.begin(); }, 1150)); });
  },
  size() {
    const top = el => el ? el.getBoundingClientRect().top + window.scrollY : 0;
    this.vh = window.innerHeight;
    this.y0 = top(this.tour);
    this.len = this.tour ? Math.max(1, this.tour.offsetHeight - this.stage.offsetHeight) : 0;
    for (const d of [this.phone, this.lap]) if (d) d.size();
    // on a phone the device waits under the words of the first screen
    if (this.phone && !this.wide) { const h = $('.tx.hero'), d = this.phone.el; this.stage.style.setProperty('--drop', Math.max(30, Math.round(h.offsetTop + h.offsetHeight + 34 - d.offsetTop - d.offsetHeight * 0.036)) + 'px'); }
    if (this.lap) { const b = this.lap.el.getBoundingClientRect(); this.m0 = b.top + window.scrollY; this.mh = b.height; }
    this.u0 = top(this.us); this.ul = Math.max(1, this.us.offsetHeight - this.us.firstElementChild.offsetHeight);
    // where the panels of light can be seen from: the one that stands still while the page moves is seen as long as its part is there
    for (const p of this.lps) { const x = p.el.closest('.ln-us') || p.el; p.a = top(x); p.b = p.a + x.offsetHeight; }
    this.lay();
    this.light();
    if (!this.lean) {
      Glass.on($('.ln-glass'), { d: 18, s: 54, b: 8 });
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
    const k = (y > 12 ? 1 : 0) + (y > this.vh * 0.6 + this.y0 ? 2 : 0), c = $('.ln-nav').classList;
    if (this.slim) {
      const end = document.documentElement.scrollHeight - this.vh - 4, d = y - this.ny;
      if (Math.abs(d) > 7 && y < end) { this.ny = y; this.hid = d > 0; }
      const hide = y > 12 && (this.hid || y < this.y0 + this.len + this.vh * 0.5);
      if (hide !== c.contains('away')) { c.toggle('away', hide); if (hide) LAND.menu(null, null, null, false); }
    }
    if (k === this.bar) return;
    this.bar = k;
    c.toggle('on', !!(k & 1)); c.toggle('past', k > 1);
  },
  // the page goes in jerks: it gives up what is not needed to understand it
  weigh(late) { this.slow += ((late ? 1 : 0) - this.slow) * 0.04; if (this.slow < 0.35 || this.lean) return; this.lean = true; $('.land').classList.add('lean'); for (const el of document.querySelectorAll('.ln-glass,.soc-r')) el.style.backdropFilter = ''; const d = this.phone; if (d) { d.lean = true; d.size(); const a = d.api(); if (a) a.lean(); } if (this.hills && this.hills.ok) { this.hills.lean = true; this.hills.size(); } },
  // ---------- heavy parts: the computer, the ball of the teacher, the hills ----------
  rest() { clearTimeout(this.restT); if (this.up && Late.here && (this.todo.size || this.due)) this.restT = setTimeout(() => { if (!this.up || Cover.rests()) return; const [el] = this.todo; if (this.due) this.now(); else if (el) this.make(el); this.rest(); }, 280); },
  // the first picture of the hills: when the page stands still, or when they are about to be seen
  now() { const run = this.due; this.due = null; if (run) run(); },
  make(el) {
    this.todo.delete(el);
    this.far.unobserve(el); this.soon.unobserve(el);
    if (el === this.mac) this.lap.load(); else if (el.id === 'who') { this.near = true; this.glow(); } else if (el.classList.contains('lp')) this.rise(); else this.bottom(el);
  },
  wake() { if (this.up && !this.id) { this.last = 0; this.id = requestAnimationFrame(n => this.tick(n)); } },
  tick(now) {
    this.id = 0;
    if (!this.up) return;
    const real = this.last ? (now - this.last) / 1000 : 0, dt = real ? Math.min(0.05, real) : 1 / 60, y = window.scrollY, calm = calmMotion(), N = this.steps.length;
    if (real && real < 0.4) this.weigh(real > 0.024);
    this.last = now;
    this.nav(y);
    this.under(y + this.vh * 1.12 > document.documentElement.scrollHeight);
    // the phone turns to the student, then the parts of the lesson follow each other
    const p = Math.max(0, Math.min(N, (y - this.y0) / this.len * N));
    let busy = false;
    const goal = [p, this.lap ? Math.max(0, Math.min(1, (y + this.vh * 0.98 - this.m0) / (this.vh * 0.72))) : 0];
    if (!this.cur || calm) this.cur = goal.slice();
    const near = !!this.phone && y < this.y0 + this.len + this.vh, seen = near && !Cover.rests();
    // One strong push may move the page past two or three topics. The page goes where it is pushed, nothing holds it, but the topics still
    // come one after another, each long enough to be noticed. Who has gone on, does not wait for them
    if (!near) this.cur[0] = p;
    this.cur = this.cur.map((v, i) => {
      const d = goal[i] - v, gap = Math.abs(d);
      if (gap < 0.0006) return goal[i];
      busy = true;
      const most = i ? 9 : y > this.y0 + this.len + this.vh * 0.2 ? 9 : v < 1 ? 2.4 : 1.15 + Math.max(0, gap - 1.5) * 1.2;
      return v + Math.sign(d) * Math.min(gap * (1 - Math.exp(-dt * 9)), most * dt);
    });
    const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    if (seen) {
      const turn = ease((this.cur[0] - 0.06) / 0.86), q = this.cur[0] / N;
      if (turn !== this.turn) { this.turn = turn; for (const x of [this.phone.el, this.hero]) x.style.setProperty('--turn', turn.toFixed(4)); }
      // the live hand begins exactly where its picture stands, and only then it follows the pointer and the page
      const free = !this.phone.own ? 0 : calm ? 1 : ease((now - this.phone.since - 400) / 1400);
      if (this.phone.own && free < 1) busy = true;
      for (const i of [0, 1]) { const d = calm ? 0 : this.aim[i] - this.look[i]; if (free && Math.abs(d) > 0.02) { this.look[i] += d * (1 - Math.exp(-dt * 6 * free)); busy = true; } }
      // the phone waits at every step and turns while the words change
      const at = calm ? (this.cur[0] < 0.5 ? 0 : 1) : this.cur[0] < 1 ? turn : Math.floor(this.cur[0]) + between(this.cur[0] % 1);
      this.phone.draw(at * free, { yaw: this.look[0], pitch: this.look[1], calm: this.lite ? CALM : 1 });
      if (this.prog && Math.abs(q - this.q) > 0.0008) this.prog.style.setProperty('--p', (this.q = q).toFixed(4));
      const s = Math.round(this.cur[0]);
      if (s !== this.step) this.show(s);
    }
    if (this.phone) this.phone.play(this.step ? this.steps[this.step - 1][0] : 'talk', seen);
    this.tell(y, calm);
    this.shine(y);
    if (this.lap && !Cover.rests() && y + this.vh > this.m0 && y < this.m0 + this.mh) this.lap.draw(ease(this.cur[1]));
    if (this.lap) { const run = !calm && !Cover.rests() && this.cur[1] > 0.97 && y + this.vh > this.m0 + this.mh * 0.6 && y < this.m0 + this.mh * 0.7; if (run !== this.runs) { this.runs = run; $('.rs-l').classList.toggle('run', run); } }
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
  // ---------- who we are ----------
  // the panel comes nearer, then its words light up one after another, and the figures at the end
  tell(y, calm) {
    const from = this.u0 - this.vh * 0.42, k = calm ? 1 : Math.max(0, Math.min(1, (y - from) / (this.ul + this.vh * 0.3))), all = this.words.length, n = Math.round(k * all), near = Math.max(0, Math.min(1, (y - this.u0) / this.vh + 1));
    if (n !== this.read) { this.words.forEach((x, i) => { if ((i < n) !== (i < this.read)) x.classList.toggle('on', i < n); }); this.read = n; }
    if (near !== this.near2) { this.near2 = near; const s = this.us.firstElementChild.firstElementChild.style, k = calm || near === 0 || near === 1; s.willChange = k ? '' : 'transform'; s.transform = calm || near === 1 ? '' : `scale(${(0.9 + 0.1 * near * (2 - near)).toFixed(4)})`; }
  },
  // ---------- the living light of the panels: one for all of them ----------
  // It is made while the page stands still and goes to the panel of which most is seen. Where it leaves, its last picture stays, and where
  // it has not been yet there is a picture of it too (kit.css): a panel is never without its colours
  async rise() {
    if (this.sun) return;
    const s = this.sun = { g: null, at: null };
    try { await loadScript('glow.js'); } catch { this.sun = null; return; }
    if (!this.up || !window.Glow) return;
    const c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    s.at = this.best(window.scrollY) || this.lps[0];
    s.at.el.firstElementChild.after(c);
    s.g = new Glow(c);
    s.g.most = this.lite ? 2.2e5 : 8e5;
    s.g.zoom = 1.7;
    this.lay();
    // the first picture is drawn also when nobody sees it yet
    setTimeout(() => { s.on = true; if (this.up) this.shine(window.scrollY); }, 1600);
  },
  // how much of a panel is seen, or will be in a moment, and the panel of which most is seen; the one that has the light keeps it a little longer
  part(p, y, more = 0) { return Math.min(y + this.vh, p.b) - Math.max(y, p.a) + more; },
  best(y) { let p = null, most = 0; for (const x of this.lps) { const v = this.part(x, y, 160) * (this.sun && this.sun.at === x ? 1.25 : 1); if (v > most) { most = v; p = x; } } return p; },
  // From a panel that is still in sight the light goes away only while the page stands still: to leave its picture there takes the card a moment
  shine(y) {
    const s = this.sun;
    if (!s || !s.g || !s.g.ok) return;
    const p = this.best(y);
    clearTimeout(s.t);
    if (p && p !== s.at) {
      const here = this.part(s.at, y) > 0, wait = 170 - (performance.now() - this.moved);
      if (here && wait > 0) s.t = setTimeout(() => { if (this.up) this.shine(window.scrollY); }, wait);
      else {
        const c = s.g.c;
        if (here) this.keep(s.at);
        s.at.el.classList.remove('gl');
        s.at = p;
        (p.pic || p.el.firstElementChild).after(c);
        this.lay();
        if (s.g.ready) { softly(c); p.el.classList.add('gl'); }
      }
    }
    if ((s.on || p) && s.off !== !p) s.g.rest(s.off = !p);
  },
  // the last picture of the light
  keep(p) {
    const { g } = this.sun;
    if (!g.ready || g.gone || !g.at) return;
    const c = p.pic || document.createElement('canvas');
    c.width = g.c.width; c.height = g.c.height;
    try { g.draw(); c.getContext('2d').drawImage(g.c, 0, 0); } catch { return; }
    c.setAttribute('aria-hidden', 'true');
    if (!p.pic) { p.el.firstElementChild.after(c); p.pic = c; }
  },
  lay() { const s = this.sun; if (!s || !s.g || !s.at) return; const w = s.at.el.clientWidth, h = s.at.el.clientHeight; if (w && h) s.g.place({ x: w / 2, y: h / 2, w, h, r: 0, lx: 0, ly: 0, k: 0, mo: 0 }, true); },
  // another page of the student on the screen of the laptop. They follow one another by themselves while it is looked at: the line under
  // the open one runs (land.css), and its end calls the next. The pointer over the list makes it wait, a press stops it for good
  room(i, hand) { this.roomAt = i % REST.length; i = this.roomAt; if (hand) $('.rs-l').classList.add('held'); document.querySelectorAll('.rs-l button').forEach((x, k) => x.setAttribute('aria-pressed', String(k === i))); document.querySelectorAll('.rs-l li').forEach((x, k) => x.classList.toggle('on', k === i)); if (this.lap) this.lap.room(REST[i][0]); },
  // the layers change by themselves until the student touches them
  layers(i, hand) {
    const n = FIRST.length;
    clearTimeout(this.layT);
    if (hand) this.held = true;
    this.layer = i == null ? (this.layer + 1) % n : i;
    document.querySelectorAll('.ly').forEach((x, k) => { x.classList.toggle('on', k === this.layer); x.classList.toggle('over', k < this.layer); });
    if (!this.held && !calmMotion()) this.layT = setTimeout(() => { if (this.up) this.layers(); }, 4000);
  },
  // ---------- the teacher ----------
  // his light is made when the student comes near: a horizon, and over it the words
  glow() {
    const box = $('.ray');
    if (!this.near || this.ball || !box || !window.Orb) return;
    const c = document.createElement('canvas');
    box.prepend(c);
    this.ball = new Orb(c, teacher().o, { mode: 'idle', max: this.lite ? 2.2e5 : 1e6 });
    this.light();
  },
  // both ends of the horizon come down by the same part of the height on every screen
  light() { const o = this.ball; if (!o || !o.ok) return; const w = o.c.clientWidth, h = o.c.clientHeight, d = h * 0.25, r = (w * w / 4 + d * d) / d / 2; o.place({ x: w / 2, y: h * 0.66 + r, r, g: h * 0.2, b: 0, h: 1 }, true); },
  hush() { cancelAnimationFrame(this.sayId); clearTimeout(this.sayT); if (this.ball && this.ball.ok) this.ball.set('idle', 0); },
  // The next thing he says. Every word has its own small wave of the voice, after a sentence he takes a breath
  say() {
    this.hush();
    const box = $('.ray'), was = box && box.querySelector('.ray-w:not(.go)'), calm = calmMotion();
    if (!was || !this.heard) return;
    if (calm) { was.classList.add('on', 'ru'); for (const x of was.querySelectorAll('i')) x.classList.add('on'); return; }
    let w = was;
    this.said = (this.said + 1) % HE_SAYS.length;
    if (was.classList.contains('on')) {
      box.insertAdjacentHTML('beforeend', saidHTML(HE_SAYS[this.said]));
      w = box.lastElementChild;
      was.classList.add('go');
      setTimeout(() => was.remove(), 700);
    }
    let s = 0.35;
    const beats = [...w.querySelectorAll('i')].map((x, j) => { const y = x.textContent, a = s, d = 0.075 + 0.034 * y.length; s += d + (/[.?!]$/.test(y) ? 0.26 : /,$/.test(y) ? 0.12 : 0.02); return [x, a, d, 0.62 + 0.38 * Math.abs(Math.sin(j * 2.4 + y.length))]; });
    const begin = performance.now(), step = now => {
      const a = (now - begin) / 1000, o = this.ball, b = beats.find(b => a >= b[1] && a < b[1] + b[2]);
      if (a > 0.2) w.classList.add('on');
      for (const x of beats) if (a >= x[1] && !x[0].classList.contains('on')) { x[0].classList.add('on'); if (o && o.ok && x[0].firstElementChild && x[0].firstElementChild.localName === 'b') o.flash('near'); }
      if (o && o.ok) o.set(a > 0.2 && a < s ? 'talk' : 'idle', b ? b[3] * (0.4 + 0.6 * Math.sin((a - b[1]) / b[2] * Math.PI)) : 0);
      // what it means comes when he has said it, and stays as long as it takes to read
      if (a < s) this.sayId = requestAnimationFrame(step); else { w.classList.add('ru'); this.sayT = setTimeout(() => this.say(), 1500 + 34 * w.lastElementChild.textContent.length); }
    };
    this.sayId = requestAnimationFrame(step);
  },
  // ---------- the bottom ----------
  async bottom(el) {
    try { await loadScript('hills.js'); } catch { return; }
    if (!this.up) return;
    const hills = this.hills = new Hills.Scene(el, el.querySelector('canvas'), el.querySelector('.gel'), ['#2f5bff', '#6d9cff', '#2450f0', '#9bbcff'], ['#2f5bff', '#8db4ff', '#3f74ff', '#dfe9ff'], MIST, run => { const b = el.getBoundingClientRect(); this.due = run; if (b.top < this.vh * 1.4) this.now(); else this.rest(); });
    hills.again = () => { if (this.up && this.hills === hills) this.bottom(el); };
    new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); this.now(); } }, { rootMargin: '300px 0px' }).observe(el);
  },
  close() {
    if (!this.up) return;
    this.up = false;
    this.under(false);
    cancelAnimationFrame(this.id);
    clearTimeout(this.layT); clearTimeout(this.restT);
    this.hush();
    for (const f of this.off) f();
    this.see.disconnect(); this.far.disconnect(); this.soon.disconnect();
    if (this.sun && this.sun.g) this.sun.g.end();
    if (this.phone) this.phone.end();
    if (this.ball && this.ball.ok) this.ball.end();
    if (this.hills && this.hills.ok) this.hills.end();
    const s = document.getElementById('lenses');
    if (s) s.remove();
  }
};
const landStop = () => { Land.close(); if (typeof Cab !== 'undefined') Cab.close(); };
// about: the main page itself; without it a student who is in goes to the page of today. first: the first screen is drawn at once, the rest of the page a frame later
function renderHome(about = false, first = false) {
  if (inside() && about !== true) return Cab.open();
  landStop();
  screenIn('home');
  document.title = `${BRAND} — персональные уроки английского голосом`;
  // From the thing itself to its price: a lesson, who gives it, who we are, where it leads, what is between the lessons, and only
  // then we beside the others. Two parts that move with the page never follow each other
  const h = homeNow(), more = () => (h.wide ? whoHTML(h) + weHTML(h) + roadHTML(h) + macHTML() : roadHTML(h) + weHTML(h)) + vsHTML(h) + priceHTML(h) + faqHTML(h) + lastHTML(h);
  app.innerHTML = `<div class="screen land" style="${tv(teacher())}">${navHTML(h)}<main>${tourHTML(h)}${first ? '' : more()}</main>${first ? '' : footHTML(h)}<div class="veil fix" id="veil" hidden></div></div>`;
  const live = () => {
    Land.open(h);
  };
  tidy(app);
  Theme.put();
  if (!first) return live();
  const m = $('.land main'), b = document.createElement('div'), f = document.createElement('div');
  requestAnimationFrame(() => setTimeout(() => { if (!m.isConnected) return; b.innerHTML = more(); f.innerHTML = footHTML(h); tidy(b); tidy(f); m.append(...b.childNodes); m.after(...f.childNodes); live(); }));
}
// what a click on the page does
const LAND = {
  top() { window.scrollTo({ top: 0, behavior: calmMotion() ? 'auto' : 'smooth' }); },
  go(b, v) {
    const el = document.getElementById(v), m = $('#ln-menu');
    if (m) LAND.menu(null, null, null, false);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (v === 'how' ? Land.len / Land.steps.length : -6), behavior: calmMotion() ? 'auto' : 'smooth' });
  },
  // Far down in one movement: the first screen leaves upwards and the place itself comes up from below. The page between them is not
  // run through, and nothing on it is woken for a moment
  down(b, v, e) {
    const el = document.getElementById(v), r = document.documentElement, calm = calmMotion();
    if (!el || r.dataset.vt) return;
    // all of it in the middle of the screen, or the card with its button from the top down: the button is always seen
    // all of it in the middle of the screen, or the card with its button from the top down: the button is always seen. Places without the
    // movement with which the parts appear
    const card = el.querySelector('.pc') || el, btn = card.querySelector('.btn') || card, at = x => { let t = 0; for (; x; x = x.offsetParent) t += x.offsetTop; return t; }, go = how => {
      const up = at(el) + parseFloat(getComputedStyle(el).paddingTop), c = at(card), low = Land.slim ? btn : card, all = at(low) + low.offsetHeight - up, H = window.innerHeight, gap = Land.slim ? 20 : 84;
      window.scrollTo({ top: Math.round(all + gap + 10 < H ? up - Math.max(gap, (H - all) / 2) : c - (Land.slim ? 12 : 84)), behavior: how });
    };
    const end = () => { delete r.dataset.vt; if (e && !e.detail) { const x = el.querySelector('.btn'); if (x) x.focus({ preventScroll: true }); } };
    if (calm || !document.startViewTransition) { go(calm ? 'instant' : 'smooth'); return end(); }
    r.dataset.vt = 'down';
    try { document.startViewTransition(() => go('instant')).finished.then(end, end); } catch { go('smooth'); end(); }
  },
  tour(b, v, e) { const r = b.getBoundingClientRect(), n = Land.steps.length, k = Math.max(1, Math.min(n, Math.ceil((e.clientX - r.left) / r.width * n))); window.scrollTo({ top: Land.y0 + Land.len * k / n, behavior: calmMotion() ? 'auto' : 'smooth' }); },
  menu(b, v, e, on = $('#ln-menu').hidden) {
    const m = $('#ln-menu'), x = $('.ln-more');
    if (!m || m.hidden === !on) return;
    x.setAttribute('aria-expanded', String(on));
    $('.ln-nav').classList.toggle('open', on);
    if (on) {
      m.hidden = false;
      move(m, [{ opacity: 0, transform: 'translate3d(0,-10px,0) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: SPRING });
      [...m.firstElementChild.children, m.lastElementChild].forEach((el, i) => move(el, [{ opacity: 0, transform: 'translate3d(0,-12px,0)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 30 + i * 34, fill: 'backwards' }));
      return;
    }
    const a = move(m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.95)' }], { duration: 160 });
    if (a) a.onfinish = () => { m.hidden = true; }; else m.hidden = true;
  },
  layer(b, v) { Land.layers(Number(v), true); },
  rest(b, v) { Land.room(Number(v), true); },
  // another one stands beside us
  vs(b, v) {
    const t = $('#vs-t'), s = b.parentElement;
    s.style.setProperty('--i', v); t.dataset.on = v;
    for (const x of s.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
  },
  all(b, v) { const p = document.getElementById(v), on = p.classList.toggle('all'), l = p.firstElementChild; b._x = b._x || b.firstElementChild.textContent; b.firstElementChild.textContent = on ? 'Свернуть' : b._x; b.classList.toggle('on', on); if (on) [...l.children].slice(5).forEach((x, k) => move(x, [{ opacity: 0, transform: 'translate3d(0,-10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: k * 24, fill: 'backwards' })); Land.size(); },
  shift(b, v) { S.level = v; S.wish = null; save(); renderHome(); toTop(); },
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
