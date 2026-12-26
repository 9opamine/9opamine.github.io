'use strict';
// «Практика»: a road of short things to do. It opens only at #way until the owner says that it is for everybody (wayOn in cab.js).
// The road is one small picture that repeats: lit for what is behind, dark for what is ahead. Nothing here is drawn by the graphics card,
// and what moves is only moved, so an old phone has little to do; the edges are plain gradients, and with Eco (core.js) the things do not turn.
const Way = (() => {
  const N = '\u00a0', TYPE = { s: 'История', w: 'Слова', h: 'На\u00a0слух', g: 'Грамматика', t: 'Свой текст' };
  // name | what kind it is | how many minutes | the thing that stands there: every stop has one of its own
  const ROAD = [
    ['Знакомство', 'Первое сообщение|s|4|chat;12 слов о себе|w|3|word;Голос по телефону|h|4|talk;Кто есть кто|g|4|mind;Новая группа|s|5|cap'],
    ['Дома', 'Ключи от квартиры|s|5|keys;Вещи в комнате|w|3|plant;Что на ужин|h|4|food;Каждое утро|g|4|book;Свободный вечер|s|5|games'],
    ['В дороге', 'Такси до вокзала|s|4|auto;12 слов о поездках|w|3|fly;Потерянный чемодан|s|5|t;Объявления|h|4|hear;Открытка другу|t|6|write'],
    ['На работе', 'Первый день|s|5|work;Слова для офиса|w|3|tech;Встреча в среду|h|4|note;Сколько это стоит|g|4|biz;Точно по плану|g|4|gram'],
    ['Свободное время', 'Билеты в кино|s|5|film;Любимая песня|h|4|music;В спортзале|w|3|sport;Что на картине|t|6|art;Новые очки|s|5|style']
  ].map(([t, x], n) => ({ t, n: n + 1, list: x.split(';').map(y => { const [t, k, m, pic] = y.split('|'); return { t, k, m: Number(m), pic, film: Thing.of[pic] || pic }; }) }));
  const ALL = ROAD.flatMap(r => r.list.map((x, i) => ({ ...x, r, i }))), NUM = ALL.length;
  // the piece of the road as team/tools/road.py draws it: how high it is, where its two stops are and how large, all in parts of its width; w: the way
  // from one stop to the next, in parts of what lies between them
  const PIECE = {
    pc: { k: 713 / 1500, x: [0.19079, 0.80921], y: [0.19342, 0.69316], r: 0.08684, low: 0.0173 },
    ph: { k: 875 / 1000, x: [0.21628, 0.78372], y: [0.19543, 0.69567], r: 0.13023, low: 0.0305 }
  };
  // the middle line of the road between two stops, t from 0 to 1: the same curve the picture is drawn by
  const bend = t => { const e = t * t * (3 - 2 * t); return [e, e + 1.84 * t * (1 - t) * (1 - 2 * t)]; };
  const TURN = { art: [0.0, 0.0, 1.0, 0.9739, 1.1716], auto: [0.0, 0.0, 1.0, 0.9932, 0.8908], biz: [0.0, 0.0, 1.0, 0.8938, 1.0308], book: [0.0, 0.0, 0.9877, 1.0, 1.3872], cap: [0.0, 0.0, 0.8658, 0.9524, 1.419], chat: [0.0, 0.0181, 0.9587, 0.9058, 0.7899], film: [0.0, 0.0, 1.0, 0.8978, 0.7044], fly: [0.0121, 0.0, 0.9667, 1.0, 1.4103], food: [0.0, 0.0, 1.0, 1.0, 1.4467], games: [0.0, 0.0717, 1.0, 0.7468, 1.2743], gram: [0.0, 0.0341, 1.0, 0.8268, 0.8399], hear: [0.0, 0.0, 1.0, 0.9429, 0.854], keys: [0.0, 0.0343, 1.0, 0.9657, 0.7983], mind: [0.0, 0.0033, 1.0, 0.9967, 0.7833], music: [0.0, 0.0569, 1.0, 0.8861, 1.1495], note: [0.0, 0.0229, 1.0, 0.9143, 0.6514], plant: [0.0145, 0.0245, 0.9127, 0.9725, 0.841], sport: [0.0, 0.0147, 1.0, 0.9231, 1.1136], style: [0.0, 0.0541, 0.9152, 0.9459, 2.018], talk: [0.0, 0.0, 1.0, 1.0, 0.4689], tech: [0.0308, 0.0211, 0.9692, 0.9662, 1.2321], trip: [0.0, 0.0059, 1.0, 0.9765, 0.4897], word: [0.0354, 0.023, 0.8968, 0.977, 1.1151], work: [0.0, 0.0063, 1.0, 0.9094, 0.9688], write: [0.0, 0.0, 0.9878, 0.9845, 1.268] };
  const box = () => $('.wy'), quote = t => `«${t}»`, minOf = x => `${x.m}${N}${nWord(x.m, 'минута', 'минуты', 'минут')}`, typeOf = x => `${TYPE[x.k]}, ${minOf(x)}`;
  // at: how many stops are behind; on: the one that is chosen; new: the way the light has still to go after a stop is done, [from, to]
  const me = { at: 0, on: 0, ...S.play.road }, cur = () => Math.min(me.at, NUM - 1);
  let fresh = null;
  let wide = false, u = 1, P = PIECE.ph, W = 0, H = 0, T = 0, busy = false, ro = null, sect = null, scroll = null, was = '', lit = null, stops = [], near = -1, quiet = 0;
  const pic = (d, lit) => `img/way/${Lit.now}/${wide ? 'pc' : 'ph'}-${d}-${lit}.webp?v=${VERSION}`, ring = d => `img/way/${Lit.now}/now-${d}.webp?v=${VERSION}`;
  const xOf = i => P.x[i % 2] * W, yOf = i => T + ((i >> 1) + P.y[i % 2]) * H;
  const stateOf = i => i < me.at ? 'ok' : i === me.at ? 'now' : 'no';
  const topOf = () => wide ? $('#wy-m').scrollTop : window.scrollY, viewH = () => wide ? $('#wy-m').clientHeight : innerHeight;
  const goTo = y => { const o = { top: Math.max(0, y), behavior: 'instant' }; if (wide) $('#wy-m').scrollTo(o); else window.scrollTo(o); };
  // where a picture of the film lies in the box of the thing, so that its last one is exactly the picture that stands there
  const spot = x => {
    const [l, t, w, h, A] = TURN[x.film], a = w * A / h, W = Math.min(1, a * 1.035), H = Math.min(1, 1 / (a * 1.035)), p = v => (v * 100).toFixed(2) + '%';
    return `width:${p(W / w)};height:${p(H / h)};left:${p((1 - W) / 2 - l * W / w)};top:${p(1 - H - t * H / h)}`;
  };
  const awayOf = x => `img/way/turn/${Lit.now}/s/${x.film}.webp?v=${VERSION}`;
  // the line of the screen at which a thing is nearest
  const eye = () => viewH() * (wide ? 0.49 : 0.42), placeOf = i => Math.max(0, yOf(i) - eye());

// what is ahead stands turned away and turns to the student when the light comes to it
  const stopHTML = (x, i) => { const off = i > me.at && TURN[x.film] && rich(); return `<li class="wy-i ${stateOf(i)}${i % 2 ? ' r' : ''}" data-i="${i}"><button type="button" data-act="way-at" data-v="${i}"><span class="wy-t"><img class="th${off ? ' hid' : ''}" src="${Thing.src(x.pic, i !== cur() && devicePixelRatio < 2.5)}" data-k="${x.pic}"${i !== cur() && devicePixelRatio < 2.5 ? ' data-s' : ''} alt="" draggable="false" decoding="async"${Math.abs(i - cur()) > 3 ? ' loading="lazy"' : ''}>${off ? `<img class="wy-c" src="${awayOf(x)}" style="${spot(x)}" alt="" draggable="false" decoding="async"${i > me.at + 3 ? ' loading="lazy"' : ''}>` : ''}</span><span class="wy-x"><b>${quote(hang(x.t))}</b><small>${i < me.at ? IC.check || '' : ''}<span>${typeOf(x)}</span></small></span></button></li>`; };
  const html = () => `<div class="screen wy" style="${tv(teacher())}"${wide ? ' data-w' : ''}>
    <main class="wy-m" id="wy-m"><div class="wy-r" id="wy-r"><div class="wy-l" id="wy-l"></div><canvas class="wy-s" id="wy-s"></canvas><div class="wy-o" id="wy-o"><img alt="" draggable="false"></div><ol>${ALL.map(stopHTML).join('')}</ol></div></main>
    ${['l', 'r', 't', 'b'].map(k => `<div class="wy-f ${k}" aria-hidden="true"></div>`).join('')}
    ${wide ? '' : `<button class="wy-z wy-p" type="button" data-act="cab" data-v="today" aria-label="${BRAND}, сегодня">${LOGO}</button>`}
    <button class="wy-h wy-p" type="button" data-act="way-list" aria-haspopup="dialog"><span class="wy-n" id="wy-n" role="heading" aria-level="1"></span><span class="wy-a"><span id="wy-a"></span>${IC.chevD}</span></button>
    ${wide ? `<section class="wy-d wy-p"><p><span>Сегодня</span><span id="wy-v"></span></p><i><b id="wy-k"></b></i></section>` : ''}
    <section class="wy-b wy-p"><p><b id="wy-c"></b><small id="wy-e"></small></p><button class="btn" type="button" data-act="way-go"><span id="wy-y"></span></button></section>
    ${wide ? Dock.html() : `<nav class="cb-n" id="cb-nav" aria-label="Разделы"><i class="cb-l" aria-hidden="true"></i>${barOf().map(([id, x, ic]) => `<button type="button" data-act="cab" data-v="${id}"${id === 'way' ? ' aria-current="page"' : ''}>${ic}<span>${x}</span></button>`).join('')}</nav>`}
    <div class="veil fix" id="veil" hidden></div></div>`;

  // ---------- where everything stands ----------
  function size() {
    const b = box(), m = $('#wy-m');
    if (!b) return;
    const all = m.clientWidth, w = wide ? Math.min(all * 0.76, 1030 * (u = unit())) : Math.min(all, 470);
    P = wide ? PIECE.pc : PIECE.ph;
    // whole pixels: the pieces meet without a line between them
    H = Math.round(w * P.k); W = H / P.k;
    T = Math.round(wide ? viewH() * 0.2 : 128);
    const r = $('#wy-r').style;
    r.width = W + 'px';
    r.height = Math.round(yOf(NUM - 1) + viewH() * (wide ? 0.4 : 0.56)) + 'px';
    b.style.setProperty('--w', W + 'px');
    for (const li of document.querySelectorAll('.wy-i')) { const i = Number(li.dataset.i); li.style.left = xOf(i).toFixed(1) + 'px'; li.style.top = yOf(i).toFixed(1) + 'px'; }
    stops = [...document.querySelectorAll('.wy-i')].map(e => ({ t: e.querySelector('.wy-t'), x: e.querySelector('.wy-x'), r: e.classList.contains('r') }));
    $('#wy-o').style.transform = `translate3d(${xOf(cur()).toFixed(1)}px,${(yOf(cur()) + P.low * W).toFixed(1)}px,0)`;
    $('#wy-l').style.height = yOf(cur()) + 'px';
    for (const e of [$('#wy-r'), $('#wy-l')]) { e.style.backgroundSize = `${W}px ${H}px`; e.style.backgroundPosition = `0 ${T}px`; }
  }
  const unit = () => Math.max(0.9, Math.min(innerWidth / 1440, innerHeight / 860, 1.9));
  function dress() { const d = Theme.now; if (!box()) return; $('#wy-r').style.backgroundImage = `url("${pic(d, 0)}")`; $('#wy-l').style.backgroundImage = `url("${pic(d, 1)}")`; $('#wy-o img').src = ring(d); for (const e of document.querySelectorAll('img.wy-c')) { const src = awayOf(ALL[e.closest('.wy-i').dataset.i]); if (e.getAttribute('src') !== src) e.src = src; } }

  // ---------- what is said about it, away from the road itself ----------
  const doneIn = r => r.list.filter((_, k) => (r.n - 1) * 5 + k < me.at).length;
  const nearest = () => Math.max(0, Math.min(NUM - 1, Math.round((topOf() + eye() - yOf(0)) / (H / 2))));
  function said(still) {
    const r = ALL[nearest()].r, x = ALL[me.on];
    if (sect !== r || still) { sect = r; swapText($('#wy-n'), r.t, still); }
    swapText($('#wy-a'), `Раздел ${r.n}, ${wide ? 'пройдено ' : ''}${doneIn(r)} из ${r.list.length}`, still);
    swapText($('#wy-c'), quote(x.t), still);
    swapText($('#wy-e'), wide ? typeOf(x) : minOf(x), still);
    swapText($('#wy-y'), me.on === me.at ? me.at || (store.get('stop', null) || {}).i === me.on ? 'Продолжить' : 'Начать' : me.on < me.at ? 'Повторить' : 'Начать отсюда', still);
    if (wide) {
      const d = S.days[dayKey()] || [0, 0, 0], m = Math.floor((d[0] + d[1] + d[2]) / 60), of = Number(tuneOf('day')[0]);
      swapText($('#wy-v'), `${m} из ${of} минут`, still);
      $('#wy-k').style.transform = `scaleX(${Math.min(1, m / of)})`;
    }
  }
  const mark = () => { for (const li of document.querySelectorAll('.wy-i')) li.classList.toggle('on', Number(li.dataset.i) === me.on); };

  // ---------- movement: one clock for all of it, and nothing jumps ----------
  const wait = ms => new Promise(ok => setTimeout(ok, ms)), li = i => $(`.wy-i[data-i="${i}"]`), thing = i => $(`.wy-i[data-i="${i}"] .wy-t img`);
  // the same as GLIDE, near enough
  const ease = p => { const q = p * p * (3 - 2 * p); return q + (1 - (1 - p) ** 3 - q) * p * 0.6; };
  function clock(ms, f) {
    if (calmMotion()) { f(1); return Promise.resolve(true); }
    return new Promise(ok => { let t0 = 0; const step = t => { t0 = t0 || t; if (!box()) return ok(false); const p = Math.min(1, (t - t0) / ms); if (f(p) === false) return ok(false); if (p < 1) requestAnimationFrame(step); else ok(true); }; requestAnimationFrame(step); });
  }
  // The page goes to stop i. It is there at once, and the road is brought to it by the graphics card alone: nothing is counted while it moves,
  // so a slow phone moves it as evenly as a quick one, and a hand can take it at any moment
  const GLIDE = 'cubic-bezier(.62,0,.24,1)';
  async function glide(i, ms = 1100) {
    const a = topOf(), far = Math.abs(placeOf(i) - a) > viewH() * 2, r = $('#wy-r');
    if (Math.abs(placeOf(i) - a) < 2) return look();
    if (calmMotion()) { goTo(placeOf(i)); return look(); }
    const side = placeOf(i) > a ? 1 : -1;
    // a long way: the road goes out on the way and comes in at its end
    if (far) { quiet = performance.now() + 260; await move(r, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate3d(0,${-90 * side}px,0)` }], { duration: 220, easing: 'ease-in', fill: 'forwards' })?.finished.catch(() => {}); if (!box()) return; ms = 1000; }
    quiet = performance.now() + ms + 40;
    goTo(placeOf(i));
    const d = far ? viewH() * 0.7 * side : topOf() - a;
    for (const x of r.getAnimations()) x.cancel();
    look(far ? 0 : ms); told();
    const m = move(r, [{ opacity: far ? 0 : 1, transform: `translate3d(0,${d}px,0)` }, { opacity: 1, offset: 0.5 }, { opacity: 1, transform: 'none' }], { duration: ms, easing: far ? 'cubic-bezier(.16,.8,.24,1)' : GLIDE });
    if (m) await m.finished.catch(() => {});
    quiet = 0;
    if (box()) look();
  }
  // What is near the line of the eye is large, what goes away from it grows smaller. Only the size and the place change, so no text is laid anew
  const poses = (f, o) => { const s = o.r ? -1 : 1, g = W * ((wide ? 0.089 : 0.132) + 0.02 * f) + (wide ? 14 : 10); return [`scale(${(0.62 + 0.38 * f).toFixed(4)})`, `translate(${(g * s).toFixed(1)}px,50%) scale(${(0.8 + 0.2 * f).toFixed(4)})`]; };
  function look(ms) {
    const y = topOf() + eye(), step = H / 2;
    stops.forEach((o, i) => {
      const d = Math.abs(yOf(i) - y) / step, f = d >= 1 ? 0 : Math.round((1 - d) ** 2 * (1 + 2 * d) * 500) / 500;
      if (o.f === f && o.w === W) return;
      const a = poses(o.f || 0, o), b = poses(f, o);
      o.t.style.transform = b[0]; o.x.style.transform = b[1];
      if (ms && o.f != null) { move(o.t, [{ transform: a[0] }, { transform: b[0] }], { duration: ms, easing: GLIDE }); move(o.x, [{ transform: a[1] }, { transform: b[1] }], { duration: ms, easing: GLIDE }); }
      o.f = f; o.w = W;
    });
  }
  // the name of the section, only when another stop has come near
  const told = () => { const n = nearest(); if (n !== near) { near = n; said(); } };
  // The light goes along the road from stop a to stop b (one or two pieces of the way). It is cut out of the picture of the lit road by a
  // line that grows, and its end is soft
  function run(a, b, ms) {
    const s = $('#wy-s'), k = Math.min(2, devicePixelRatio || 1), y0 = Math.round(yOf(a)), h = Math.ceil(yOf(b) - y0), c = s.getContext('2d'), src = document.createElement('canvas'), im = lit;
    if (calmMotion() || !im || !im.width) return Promise.resolve();
    s.style.cssText = `top:${y0}px;width:${W}px;height:${h}px;visibility:visible`;
    s.width = src.width = Math.round(W * k); s.height = src.height = Math.round(h * k);
    const q = src.getContext('2d');
    for (let y = T; y < y0 + h; y += H) if (y + H > y0) q.drawImage(im, 0, (y - y0) * k, W * k, H * k);
    // the way, in points; the last one is where the road goes under the next stop
    const L = [], R = P.r * W;
    for (let i = a; i < b; i++) for (let t = 0; t <= 40; t++) { const [x, y] = bend(t / 40), px = xOf(i) + (xOf(i + 1) - xOf(i)) * x, py = yOf(i) + (yOf(i + 1) - yOf(i)) * y - y0; if (i === b - 1 && ((px - xOf(b)) / R) ** 2 + ((py - h - P.low * W) / R / 0.77) ** 2 < 1) break; L.push([px * k, py * k]); }
    const N = L.length - 1, w = W * (wide ? 0.115 : 0.17) * k;
    c.lineWidth = w; c.lineJoin = 'round';
    let last = L[0];
    return clock(ms, p => {
      const at = ease(p) * N, n = Math.floor(at), f = at - n, z = n < N ? [L[n][0] + (L[n + 1][0] - L[n][0]) * f, L[n][1] + (L[n + 1][1] - L[n][1]) * f] : L[N];
      // only the place of its end is drawn anew, the rest stays as it is
      const g0 = w * 1.4, x1 = Math.max(0, Math.floor(Math.min(z[0], last[0]) - g0)), y1 = Math.max(0, Math.floor(Math.min(z[1], last[1]) - g0)), x2 = Math.min(s.width, Math.ceil(Math.max(z[0], last[0]) + g0)), y2 = Math.min(s.height, Math.ceil(Math.max(z[1], last[1]) + g0));
      last = z;
      if (x2 <= x1 || y2 <= y1) return;
      c.save(); c.beginPath(); c.rect(x1, y1, x2 - x1, y2 - y1); c.clip();
      c.globalCompositeOperation = 'source-over';
      c.clearRect(x1, y1, x2 - x1, y2 - y1);
      c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i <= n; i++) c.lineTo(...L[i]); c.lineTo(...z); c.stroke();
      if (p < 1) { const g = c.createRadialGradient(...z, 0, ...z, w * 1.15); g.addColorStop(0.3, '#000'); g.addColorStop(1, '#0000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(z[0] - w * 1.2, z[1] - w * 1.2, w * 2.4, w * 2.4); }
      // the lower half of the stop it starts from, with its side
      const x0 = xOf(a) * k, rx = R * 1.02 * k, ry = R * 0.79 * k, dn = P.low * W * 1.5 * k;
      c.globalCompositeOperation = 'source-over';
      c.beginPath(); c.ellipse(x0, dn, rx, ry, 0, 0, Math.PI); c.lineTo(x0 - rx, 0); c.lineTo(x0 + rx, 0); c.closePath(); c.fillStyle = '#000'; c.fill();
      c.globalCompositeOperation = 'source-in';
      c.drawImage(src, x1, y1, x2 - x1, y2 - y1, x1, y1, x2 - x1, y2 - y1);
      c.restore();
    });
  }
  const dark = () => { const s = $('#wy-s'); if (s) { s.style.visibility = 'hidden'; s.width = s.height = 1; } };

  // ---------- a thing turns into its place: 40 pictures of it in one file, all of them the same angle apart, taken by team/tools/turn.py ----------
  const bits = src => window.createImageBitmap && window.fetch ? fetch(src).then(x => x.ok ? x.blob() : null).then(x => x && createImageBitmap(x)).catch(() => null) : new Promise(ok => { const p = new Image(); p.onload = () => ok(p); p.onerror = () => ok(null); p.src = src; }), films = new Map(), rich = () => !calmMotion() && !Eco.on && !thin();
  function film(i) {
    const x = ALL[i];
    if (!x || !TURN[x.film] || !rich()) return Promise.resolve(null);
    const src = `img/way/turn/${Lit.now}/${x.film}.webp?v=${VERSION}`;
    if (!films.has(src)) films.set(src, bits(src));
    // four of them are kept, the others go out of the memory
    for (const k of films.keys()) { if (films.size < 4) break; if (k !== src) { films.get(k).then(q => q && q.close && setTimeout(() => q.close(), 4000)); films.delete(k); } }
    return films.get(src);
  }
  async function turn(i, ms = 1300) {
    const e = li(i), m = TURN[ALL[i].film], t = e && e.querySelector('.wy-t');
    if (!m || !t || e._turn) return;
    e._turn = true;
    const im = t.querySelector('.th'), away = t.querySelector('.wy-c'), p = await Promise.race([film(i), wait(away ? 500 : 260).then(() => null)]);
    if (p && p.width && e.isConnected) {
      const c = document.createElement('canvas'), fw = p.width / 8, fh = p.height / 5, q = c.getContext('2d');
      c.width = fw; c.height = fh; c.className = 'wy-c'; c.style.cssText = spot(ALL[i]);
      let was = -1;
      const put = n => { if (n === was) return; was = n; q.clearRect(0, 0, fw, fh); q.drawImage(p, n % 8 * fw, (n / 8 | 0) * fh, fw, fh, 0, 0, fw, fh); };
      put(away ? 0 : 39);
      t.append(c); im.classList.add('hid'); if (away) away.remove();
      // from its side to its face; what looks here already turns away a little and comes back
      await clock(away ? ms : 1500, away ? v => put(Math.round(39 * ease(v))) : v => put(39 - Math.round(24 * Math.sin(Math.PI * ease(v)) ** 2)));
      im.classList.remove('hid'); c.remove();
    } else if (away && e.isConnected) {
      im.classList.remove('hid');
      move(im, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      const go = move(away, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
      if (go) await go.finished.catch(() => {});
      away.remove();
    }
    e._turn = false;
  }

  // it lies in the account, so the road is the same on every device
  const keep = () => { S.play.road = { ...S.play.road, at: me.at, on: me.on }; save(); };
  // stop i becomes the one of today: its ring lights up, its thing comes out of the dark
  function reach(i, was) {
    const o = $('#wy-o'), e = li(i), im = thing(i);
    if (was != null) { li(was).classList.replace('now', 'ok'); }
    for (const x of document.querySelectorAll('.wy-i')) { const n = Number(x.dataset.i), st = stateOf(n), small = x.querySelector('small'); if (!x.classList.contains(st)) { x.classList.remove('ok', 'now', 'no'); x.classList.add(st); } const v = small.querySelector('svg'); if (st === 'ok' && !v) small.insertAdjacentHTML('afterbegin', IC.check || ''); else if (st !== 'ok' && v) v.remove(); }
    // the thing is near now: its large picture takes the place of the small one
    if (im.hasAttribute('data-s')) { im.removeAttribute('data-s'); Thing.dye(); }
    e.classList.add('now');
    o.style.transform = `translate3d(${xOf(i).toFixed(1)}px,${(yOf(i) + P.low * W).toFixed(1)}px,0)`;
    o.style.opacity = '';
    move(o, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
  }
  const ringOff = () => { const o = $('#wy-o'); move(o, [{ opacity: getComputedStyle(o).opacity }, { opacity: 0 }], { duration: 420, easing: 'ease-in' }); o.style.opacity = 0; };
  const next = () => { if (rich()) setTimeout(() => { if (box()) film(cur() + 1); }, 600); };
  // the light goes from stop a on to stop b, and what stands there turns to the student as it comes
  async function go(a, b, first) {
    if (busy) return;
    busy = true;
    // a longer way than two stops is over the edge of the screen: it is simply lit
    const from = Math.max(a, b - 2), ms = first ? 1000 : b - from > 1 ? 1400 : 1150;
    $('#wy-l').style.height = yOf(from) + 'px';
    if (!first) ringOff();
    const ran = run(from, b, ms), went = first ? null : glide(b, ms + 100);
    await wait(calmMotion() ? 0 : ms * 0.42);
    if (box()) turn(b);
    await wait(calmMotion() ? 0 : ms * 0.36);
    if (!box()) return void (busy = false);
    me.at = me.on = b;
    reach(b); mark(); said(first); keep();
    await ran; await went;
    if (box()) { $('#wy-l').style.height = yOf(cur()) + 'px'; dark(); }
    busy = false;
    next();
  }
  // the page comes out of the dark, then the light arrives at the stop of today
  function come() {
    if (calmMotion()) { fresh = null; return; }
    move($('#wy-m'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    [['.wy-h', -10], ['.wy-d', -10], ['.wy-b', 14]].forEach(([s, y], n) => move($(s), [{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }], { duration: 700, delay: 80 + n * 60, fill: 'backwards' }));
const n = fresh;
    fresh = null;
    if (n && n[1] < NUM) return void setTimeout(() => { if (box()) go(...n); }, 420);
    if (me.on === me.at && me.at > 0) { $('#wy-o').style.opacity = 0; go(me.at - 1, me.at, true); } else { turn(me.on); next(); }
  }

  // ---------- the sections, as the modules of the plan ----------
  const list = () => openVeil(`<div class="sheet wy-w" role="dialog" aria-modal="true" aria-labelledby="wy-wh"><header class="chg-t"><h3 id="wy-wh">Разделы</h3><button class="ib" type="button" data-act="sheet-close" aria-label="Закрыть">${IC.x}</button></header><ul>${ROAD.map(r => { const k = doneIn(r), n = r.list.length, now = ALL[cur()].r === r; return `<li><button type="button" data-act="way-part" data-v="${r.n}"${now ? ' aria-current="true"' : ''}><img class="th" src="${Thing.src(r.list[0].pic, true)}" data-k="${r.list[0].pic}" data-s alt=""><span><b>${r.t}</b><small>Раздел ${r.n}</small></span><em>${k === n ? IC.check : `${k} из ${n}`}</em></button></li>`; }).join('')}</ul></div>`);

  // ---------- the page ----------
  function lay(first) {
    wide = broad() || lying();
    app.innerHTML = html();
    Theme.tone = ['#ffffff', '#000000'];
    Theme.put();
    dress(); size(); mark();
    goTo(placeOf(me.on));
    look(); near = nearest();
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
      if (!busy) { size(); goTo(placeOf(me.on)); look(); }
    });
    ro.observe($('#wy-m'));
    if (scroll) scroll.from.removeEventListener('scroll', scroll.f);
    let id = 0;
    scroll = { from: wide ? $('#wy-m') : window, f: () => { if (!id) id = requestAnimationFrame(() => { id = 0; if (box() && performance.now() > quiet) { look(); told(); } }); } };
    scroll.from.addEventListener('scroll', scroll.f, { passive: true });
    if (first) come();
    // what stands behind the stops is brought while the road is looked at
    if (first && !thin()) setTimeout(() => { if (box()) loadStop(me.on).catch(() => {}); }, 1800);
  }
  async function open() {
    if (S.screen === 'way') stop();
    if (!fresh && S.play.road) Object.assign(me, { at: S.play.road.at || 0, on: S.play.road.on || 0 });
    wide = broad() || lying();
    const load = src => { const p = new Image(); p.src = src; return p.decode ? p.decode().then(() => p, () => p) : p; }, d = Theme.now;
    // the road is there before the page is; a slow line does not hold the page
    await Promise.race([Promise.all([load(pic(d, 0)), load(pic(d, 1)), bits(pic(d, 1)).then(p => { lit = p; }), load(ring(d)), film(cur())]), wait(1500)]);
    screenIn('way');
    document.title = 'Практика · ' + BRAND;
    app.classList.remove('in');
    lay(true);
  }
  function stop() { busy = false; if (ro) ro.disconnect(); if (scroll) scroll.from.removeEventListener('scroll', scroll.f); ro = scroll = null; Dock.close(); }
  document.addEventListener('theme', () => { if (!box()) return; dress(); bits(pic(Theme.now, 1)).then(p => { lit = p; }); });
  Object.assign(ACT, {
    'way-at'(b, v) { const i = Number(v); if (busy) return; me.on = i; mark(); said(); keep(); glide(i, 800); turn(i); },
    'way-list': list,
    'way-part'(b, v) { const r = ROAD[v - 1], a = (r.n - 1) * 5, i = me.at >= a && me.at < a + 5 ? me.at : a; hideVeil(); if (busy) return; me.on = i; mark(); said(); keep(); glide(i, 1000); },
    'way-go'() { if (!busy) openStop(me.on); }
  });
  return {
    open, stop, of: i => ALL[i],
    // a stop is done: that is kept at once, the light goes there when the road is seen again
    done(i, ok, all) {
      const old = S.play.road || {}, by = { ...old.by, [i]: [ok, all] }, to = Math.max(me.at, i + 1);
      if (to > me.at && !calmMotion()) { fresh = [me.at, to]; me.on = me.at; } else { me.at = to; me.on = i < to - 1 ? i : Math.min(to, NUM - 1); }
      S.play.road = { ...old, at: to, on: Math.min(to, NUM - 1), by }; save();
      if (to >= NUM) { me.at = NUM; me.on = NUM - 1; fresh = null; }
    },
    // the thing of a stop, large, and it turns to the student
    async face(i, e) {
      const x = ALL[i], p = TURN[x.film] && await Promise.race([film(i), wait(700).then(() => null)]);
      e.innerHTML = `<img class="th" src="${Thing.src(x.pic)}" data-k="${x.pic}" alt="" draggable="false">`;
      if (!p || !p.width || !e.isConnected) return;
      const im = e.firstChild, c = document.createElement('canvas'), fw = p.width / 8, fh = p.height / 5, q = c.getContext('2d');
      c.width = fw; c.height = fh; c.className = 'wy-c'; c.style.cssText = spot(x); im.classList.add('hid'); e.append(c);
      let was = -1, t0 = 0;
      const step = t => { t0 = t0 || t; const v = Math.min(1, (t - t0) / 1500), n = Math.round(39 * ease(v)); if (n !== was) { was = n; q.clearRect(0, 0, fw, fh); q.drawImage(p, n % 8 * fw, (n / 8 | 0) * fh, fw, fh, 0, 0, fw, fh); } if (!e.isConnected) return; if (v < 1) requestAnimationFrame(step); else { im.classList.remove('hid'); c.remove(); } };
      requestAnimationFrame(step);
    }
  };
})();
