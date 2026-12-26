'use strict';
// «Практика»: a road of short things to do. It opens only at #way until the owner says that it is for everybody (wayOn in cab.js).
// The road is one small picture that repeats: lit for what is behind, dark for what is ahead. Nothing here is drawn by the graphics card,
// and what moves is only moved, so an old phone has little to do; with Eco (core.js) the fog is a plain gradient.
const Way = (() => {
  const N = '\u00a0', TYPE = { s: 'История', w: 'Слова', h: 'На\u00a0слух', g: 'Грамматика', t: 'Свой текст' };
  // name | what kind it is | how many minutes | the thing that stands there: every stop has one of its own
  const ROAD = [
    ['Знакомство', 'Первое сообщение|s|4|chat;12 слов о себе|w|3|word;Голос по телефону|h|4|talk;Кто есть кто|g|4|mind;Новая группа|s|5|cap'],
    ['Дома', 'Ключи от квартиры|s|5|keys;Вещи в комнате|w|3|plant;Что на ужин|h|4|food;Каждое утро|g|4|book;Свободный вечер|s|5|games'],
    ['В дороге', 'Такси до вокзала|s|4|auto;12 слов о поездках|w|3|fly;Потерянный чемодан|s|5|t;Объявления|h|4|hear;Открытка другу|t|6|write'],
    ['На работе', 'Первый день|s|5|work;Слова для офиса|w|3|tech;Встреча в среду|h|4|note;Сколько это стоит|g|4|biz;Точно по плану|g|4|gram'],
    ['Свободное время', 'Билеты в кино|s|5|film;Любимая песня|h|4|music;В спортзале|w|3|sport;Что на картине|t|6|art;Новые очки|s|5|style']
  ].map(([t, x], n) => ({ t, n: n + 1, list: x.split(';').map(y => { const [t, k, m, pic] = y.split('|'); return { t, k, m: Number(m), pic }; }) }));
  const ALL = ROAD.flatMap(r => r.list.map((x, i) => ({ ...x, r, i }))), NUM = ALL.length;
  // the piece of the road as team/tools/road.py draws it: how high it is, where its two stops are and how large, all in parts of its width; w: the way
  // from one stop to the next, in parts of what lies between them
  const PIECE = {
    pc: { k: 713 / 1500, x: [0.19079, 0.80921], y: [0.19342, 0.69316], r: 0.08684, low: 0.0173 },
    ph: { k: 875 / 1000, x: [0.21628, 0.78372], y: [0.19543, 0.69567], r: 0.13023, low: 0.0305 }
  };
  const BEND = [[0, 0], [0.01, 0.2], [0.06, 0.32], [0.15, 0.41], [0.28, 0.49], [0.42, 0.555], [0.58, 0.615], [0.74, 0.685], [0.86, 0.765], [0.96, 0.89], [1, 1]];
  const box = () => $('.wy'), quote = t => `«${t}»`, typeOf = x => `${TYPE[x.k]}, ${x.m}${N}${nWord(x.m, 'минута', 'минуты', 'минут')}`;
  // there is nothing behind the stops yet: the road is shown from its middle, and the button only goes along it
  const me = { at: 12, on: 12, ...store.get('way', {}) };
  let wide = false, P = PIECE.ph, W = 0, H = 0, T = 0, busy = false, ro = null, sect = null, scroll = null, was = '';
  const pic = (d, lit) => `img/way/${Lit.now}/${wide ? 'pc' : 'ph'}-${d}-${lit}.webp?v=${VERSION}`, ring = d => `img/way/${Lit.now}/now-${d}.webp?v=${VERSION}`;
  const xOf = i => P.x[i % 2] * W, yOf = i => T + ((i >> 1) + P.y[i % 2]) * H;
  const stateOf = i => i < me.at ? 'ok' : i === me.at ? 'now' : 'no';
  const topOf = () => wide ? $('#wy-m').scrollTop : window.scrollY, viewH = () => wide ? $('#wy-m').clientHeight : innerHeight;
  const goTo = (y, soft) => { const o = { top: Math.max(0, y), behavior: soft && !calmMotion() ? 'smooth' : 'instant' }; if (wide) $('#wy-m').scrollTo(o); else window.scrollTo(o); };

  const stopHTML = (x, i) => `<li class="wy-i ${stateOf(i)}${i % 2 ? ' r' : ''}" data-i="${i}"><button type="button" data-act="way-at" data-v="${i}"><span class="wy-t"><img class="th" src="${Thing.src(x.pic, i !== me.at && devicePixelRatio < 2.5)}" data-k="${x.pic}"${i !== me.at && devicePixelRatio < 2.5 ? ' data-s' : ''} alt="" draggable="false" decoding="async"${Math.abs(i - me.at) > 3 ? ' loading="lazy"' : ''}></span><span class="wy-x"><b>${quote(hang(x.t))}</b><small>${i < me.at ? IC.check || '' : ''}<span>${typeOf(x)}</span></small></span></button></li>`;
  const html = () => `<div class="screen wy" style="${tv(teacher())}"${wide ? ' data-w' : ''}>
    <main class="wy-m" id="wy-m"><div class="wy-r" id="wy-r"><div class="wy-l" id="wy-l"></div><div class="wy-s" id="wy-s"></div><i class="wy-g" id="wy-g"></i><div class="wy-o" id="wy-o"><i></i><i></i><img alt="" draggable="false"></div><ol>${ALL.map(stopHTML).join('')}</ol></div></main>
    ${['t', 'b', 'l', 'r'].map(k => `<div class="wy-f ${k}" aria-hidden="true"><b></b><i><u></u></i></div>`).join('')}
    <header class="wy-h wy-p">${wide ? '' : `<button class="wy-z" type="button" data-act="cab" data-v="today" aria-label="${BRAND}, сегодня">${LOGO}</button>`}<div><h1 id="wy-n"></h1><p id="wy-a"></p></div></header>
    ${wide ? `<section class="wy-d wy-p"><p><span>Сегодня</span><span id="wy-v"></span></p><i><b id="wy-k"></b></i></section>` : ''}
    <section class="wy-b wy-p"><button class="btn" type="button" data-act="way-go"><span id="wy-y"></span></button></section>
    ${wide ? Dock.html() : `<nav class="cb-n" id="cb-nav" aria-label="Разделы"><i class="cb-l" aria-hidden="true"></i>${barOf().map(([id, x, ic]) => `<button type="button" data-act="cab" data-v="${id}"${id === 'way' ? ' aria-current="page"' : ''}>${ic}<span>${x}</span></button>`).join('')}</nav>`}
    <div class="veil fix" id="veil" hidden></div></div>`;

  // ---------- where everything stands ----------
  function size() {
    const b = box(), m = $('#wy-m');
    if (!b) return;
    const all = m.clientWidth, w = wide ? Math.min(all * 0.76, 1030 * unit()) : Math.min(all, 470);
    P = wide ? PIECE.pc : PIECE.ph;
    // whole pixels: the pieces meet without a line between them
    H = Math.round(w * P.k); W = H / P.k;
    T = Math.round(wide ? viewH() * 0.2 : 128);
    const r = $('#wy-r').style;
    r.width = W + 'px';
    r.height = Math.round(yOf(NUM - 1) + viewH() * (wide ? 0.36 : 0.4)) + 'px';
    b.style.setProperty('--w', W + 'px');
    for (const li of document.querySelectorAll('.wy-i')) { const i = Number(li.dataset.i); li.style.transform = `translate3d(${xOf(i).toFixed(1)}px,${yOf(i).toFixed(1)}px,0)`; }
    $('#wy-o').style.transform = `translate3d(${xOf(me.at).toFixed(1)}px,${(yOf(me.at) + P.low * W).toFixed(1)}px,0)`;
    $('#wy-l').style.height = yOf(me.at) + 'px';
    for (const e of [$('#wy-r'), $('#wy-l'), $('#wy-s')]) { e.style.backgroundSize = `${W}px ${H}px`; if (e.id !== 'wy-s') e.style.backgroundPosition = `0 ${T}px`; }
  }
  const unit = () => Math.max(0.9, Math.min(innerWidth / 1440, innerHeight / 860, 1.9));
  function dress() { const d = Theme.now; if (!box()) return; $('#wy-r').style.backgroundImage = `url("${pic(d, 0)}")`; $('#wy-l').style.backgroundImage = $('#wy-s').style.backgroundImage = `url("${pic(d, 1)}")`; $('#wy-o img').src = ring(d); }
  // the stop that is worked on stands a little over the middle, over the window with the button
  const place = (i, soft) => goTo(yOf(i) - viewH() * (wide ? 0.5 : 0.45), soft);

  // ---------- what is said about it, away from the road itself ----------
  function said(still) {
    const y = topOf() + viewH() * 0.45, near = Math.max(0, Math.min(NUM - 1, Math.round((y - yOf(0)) / (H / 2)))), r = ALL[near].r, done = r.list.filter((_, k) => ALL.findIndex(x => x.r === r) + k < me.at).length;
    if (sect !== r || still) { sect = r; swapText($('#wy-n'), r.t, still); }
    swapText($('#wy-a'), `Раздел ${r.n}, ${wide ? 'пройдено ' : ''}${done} из ${r.list.length}`, still);
    swapText($('#wy-y'), me.on === me.at ? me.at ? 'Продолжить' : 'Начать' : me.on < me.at ? 'Повторить' : 'Начать отсюда', still);
    if (wide) {
      const d = S.days[dayKey()] || [0, 0, 0], m = Math.floor((d[0] + d[1] + d[2]) / 60), of = Number(tuneOf('day')[0]);
      swapText($('#wy-v'), `${m} из ${of} минут`, still);
      $('#wy-k').style.transform = `scaleX(${Math.min(1, m / of)})`;
    }
  }
  const mark = () => { for (const li of document.querySelectorAll('.wy-i')) li.classList.toggle('on', Number(li.dataset.i) === me.on); };

  // ---------- movement ----------
  const SPR = 'cubic-bezier(.3,1.5,.5,1)', wait = ms => new Promise(ok => setTimeout(ok, ms));
  const HOP = [{ transform: 'none' }, { transform: 'translate3d(0,-26px,0) scale(1.05)' }, { transform: 'none' }], thing = i => $(`.wy-i[data-i="${i}"] .wy-t img`);
  // the light runs along the road from stop i to the next one, a spark goes before it
  function run(i, ms = 900) {
    const s = $('#wy-s'), g = $('#wy-g'), y0 = Math.round(yOf(i)), y1 = yOf(i + 1), x0 = xOf(i), x1 = xOf(i + 1), right = x1 > x0, R = P.r * W;
    s.style.cssText += `;top:${y0}px;height:${Math.ceil(y1 - y0)}px;background-position:0 ${T - y0}px;visibility:visible`;
    s.getAnimations().forEach(a => a.cancel());
    if (calmMotion()) return Promise.resolve();
    const cut = x => right ? `inset(0 ${(W - x).toFixed(1)}px 0 0)` : `inset(0 0 0 ${x.toFixed(1)}px)`, at = BEND.map(([a, b]) => [x0 + (x1 - x0) * a, y0 + (y1 - y0) * b]), o = { duration: ms, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'both' };
    const list = at.map(([x], k) => ({ clipPath: cut(k === BEND.length - 1 ? right ? W : 0 : x + (right ? 1 : -1) * R * (1 - k / 10)) }));
    g.animate(at.map(([x, y], k) => ({ transform: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`, opacity: k === 0 || k === 10 ? 0 : 1 })), o);
    return s.animate(list, o).finished.catch(() => {});
  }
  function arrive(i) {
    const o = $('#wy-o'), t = `translate3d(${xOf(i).toFixed(1)}px,${(yOf(i) + P.low * W).toFixed(1)}px,0)`;
    o.style.transform = t;
    o.style.opacity = '';
    move(o, [{ transform: t + ' scale(.55)', opacity: 0 }, { transform: t + ' scale(1)', opacity: 1 }], { duration: 620, easing: SPR });
    move(thing(i), [{ transform: 'translate3d(0,-46px,0) scale(.8)' }, { transform: 'translate3d(0,0,0) scale(1.04,.95)', offset: 0.62 }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.4,0,.3,1)' });
  }
  const keep = () => store.set('way', { at: me.at, on: me.on });
  async function pass() {
    const i = me.at, li = $(`.wy-i[data-i="${i}"]`), next = $(`.wy-i[data-i="${i + 1}"]`);
    if (busy || !li) return;
    // the last stop: the road is shown from its beginning again
    if (!next) { me.at = me.on = 0; keep(); return open(); }
    busy = true;
    move(thing(i), HOP, { duration: 520 });
    li.classList.add('hit');
    await wait(calmMotion() ? 0 : 260);
    const o = $('#wy-o');
    if (!o) return void (busy = false);
    move(o, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 });
    o.style.opacity = 0;
    li.classList.replace('now', 'ok');
    li.querySelector('small').insertAdjacentHTML('afterbegin', IC.check || '');
    place(i + 1, true);
    const ran = run(i);
    await wait(calmMotion() ? 0 : 640);
    if (!box()) return void (busy = false);
    me.at = me.on = i + 1;
    const im = thing(me.at);
    // the thing is near now: its large picture takes the place of the small one
    if (im.hasAttribute('data-s')) { im.removeAttribute('data-s'); Thing.dye(); }
    next.classList.replace('no', 'now');
    arrive(me.at); mark(); said(); keep();
    await ran;
    busy = false;
    if (!box()) return;
    li.classList.remove('hit');
    $('#wy-l').style.height = yOf(me.at) + 'px';
    $('#wy-s').style.visibility = 'hidden';
  }
  // the page comes: the stops one after another, then the light arrives at the one of today
  function come() {
    if (calmMotion()) return;
    const y = topOf(), h = viewH();
    let k = 0;
    for (const li of document.querySelectorAll('.wy-i')) { const v = yOf(Number(li.dataset.i)) - y; if (v < -80 || v > h + 80) continue; const d = 80 + k++ * 70; move(li.querySelector('.wy-t'), [{ opacity: 0, translate: '0 -34px' }, { opacity: 1, translate: '0 0' }], { duration: 640, delay: d, easing: SPR, fill: 'backwards' }); move(li.querySelector('.wy-x'), [{ opacity: 0, translate: `${Number(li.dataset.i) % 2 ? -14 : 14}px 0` }, { opacity: 1, translate: '0 0' }], { duration: 560, delay: d + 120, fill: 'backwards' }); }
    for (const [s, dy] of [['.wy-h', -20], ['.wy-d', -20], ['.wy-b', 34]]) move($(s), [{ opacity: 0, translate: `0 ${dy}px` }, { opacity: 1, translate: '0 0' }], { duration: 640, delay: 160, fill: 'backwards' });
    if (me.at > 0) { const l = $('#wy-l'), i = me.at, o = $('#wy-o'); busy = true; l.style.height = yOf(i - 1) + 'px'; run(i - 1, 1100).then(() => { busy = false; if (!box()) return; l.style.height = yOf(me.at) + 'px'; $('#wy-s').style.visibility = 'hidden'; }); o.style.opacity = 0; setTimeout(() => { if (box() && me.at === i) arrive(i); }, 820); }
  }

  // ---------- the page ----------
  function lay(first) {
    wide = broad() || lying();
    app.innerHTML = html();
    Theme.tone = ['#ffffff', '#000000'];
    Theme.put();
    dress(); size(); mark();
    place(me.at);
    said(true);
    if (wide) { Dock.put(); Dock.sync('way', true); } else $('.cb-l').style.setProperty('--i', barOf().findIndex(x => x[0] === 'way'));
    was = innerWidth + (wide ? 'w' : '');
    if (ro) ro.disconnect();
    ro = new ResizeObserver(() => {
      if (!box()) return;
      if ((broad() || lying()) !== wide) return busy ? 0 : lay();
      // the bars of a phone come and go: that changes nothing on the road
      if (was === innerWidth + (wide ? 'w' : '') && !wide) return;
      was = innerWidth + (wide ? 'w' : '');
      if (!busy) { size(); place(me.on); }
    });
    ro.observe($('#wy-m'));
    if (scroll) scroll.from.removeEventListener('scroll', scroll.f);
    let id = 0;
    scroll = { from: wide ? $('#wy-m') : window, f: () => { if (!id) id = requestAnimationFrame(() => { id = 0; if (box()) said(); }); } };
    scroll.from.addEventListener('scroll', scroll.f, { passive: true });
    if (first) come();
  }
  async function open() {
    if (S.screen === 'way') stop();
    wide = broad() || lying();
    const load = src => { const p = new Image(); p.src = src; return p.decode ? p.decode().catch(() => {}) : null; }, d = Theme.now;
    // the road is there before the page is; a slow line does not hold the page
    await Promise.race([Promise.all([load(pic(d, 0)), load(pic(d, 1)), load(ring(d))]), wait(1500)]);
    screenIn('way');
    document.title = 'Практика · ' + BRAND;
    app.classList.remove('in');
    lay(true);
  }
  function stop() { busy = false; if (ro) ro.disconnect(); if (scroll) scroll.from.removeEventListener('scroll', scroll.f); ro = scroll = null; Dock.close(); }
  document.addEventListener('theme', dress);
  Object.assign(ACT, {
    'way-at'(b, v) { const i = Number(v); if (busy) return; me.on = i; mark(); said(); keep(); place(i, true); move(thing(i), [{ transform: 'none' }, { transform: 'translate3d(0,-16px,0)' }, { transform: 'none' }], { duration: 480 }); },
    'way-go'() { if (busy) return; if (me.on > me.at) { me.at = me.on; keep(); return void open(); } if (me.on < me.at) return void move(thing(me.on), HOP, { duration: 520 }); pass(); }
  });
  return { open, stop };
})();
