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
  const TURN = { art: [0.0708, 0.0098, 0.9292, 0.9251], auto: [0.0658, 0.0, 0.9342, 0.9906], biz: [0.0491, 0.0, 0.9509, 0.8879], book: [0.0, 0.0, 0.986, 0.9808], cap: [0.0, 0.0, 0.7395, 0.9478], chat: [0.0, 0.0132, 0.659, 0.901], film: [0.0447, 0.0, 0.9553, 0.8965], fly: [0.0545, 0.0, 0.8614, 1.0], food: [0.0, 0.0, 1.0, 1.0], games: [0.003, 0.0758, 0.997, 0.7311], gram: [0.0643, 0.0356, 0.9357, 0.8147], hear: [0.0329, 0.0029, 0.9638, 0.936], keys: [0.0, 0.037, 0.7329, 0.9111], mind: [0.0192, 0.0, 0.9808, 1.0], music: [0.0303, 0.0583, 0.9697, 0.8803], note: [0.0462, 0.021, 0.9538, 0.9186], plant: [0.0133, 0.0275, 0.9133, 0.9533], sport: [0.0761, 0.0101, 0.9022, 0.9324], style: [0.0, 0.0579, 0.7057, 0.9421], talk: [0.0, 0.0, 1.0, 1.0], tech: [0.0751, 0.0233, 0.9249, 0.969], trip: [0.0161, 0.0054, 0.9839, 0.9784], word: [0.0356, 0.0241, 0.8422, 0.9759], work: [0.0425, 0.0057, 0.9575, 0.9083], write: [0.1067, 0.0, 0.8833, 0.9858] };
  const box = () => $('.wy'), quote = t => `«${t}»`, minOf = x => `${x.m}${N}${nWord(x.m, 'минута', 'минуты', 'минут')}`, typeOf = x => `${TYPE[x.k]}, ${minOf(x)}`;
  // there is nothing behind the stops yet: the road is shown from its middle, and the button only goes along it
  const me = { at: 12, on: 12, ...store.get('way', {}) };
  let wide = false, u = 1, P = PIECE.ph, W = 0, H = 0, T = 0, busy = false, ro = null, sect = null, scroll = null, was = '', lit = null;
  const pic = (d, lit) => `img/way/${Lit.now}/${wide ? 'pc' : 'ph'}-${d}-${lit}.webp?v=${VERSION}`, ring = d => `img/way/${Lit.now}/now-${d}.webp?v=${VERSION}`;
  const xOf = i => P.x[i % 2] * W, yOf = i => T + ((i >> 1) + P.y[i % 2]) * H;
  const stateOf = i => i < me.at ? 'ok' : i === me.at ? 'now' : 'no';
  const topOf = () => wide ? $('#wy-m').scrollTop : window.scrollY, viewH = () => wide ? $('#wy-m').clientHeight : innerHeight;
  const goTo = y => { const o = { top: Math.max(0, y), behavior: 'instant' }; if (wide) $('#wy-m').scrollTo(o); else window.scrollTo(o); };
  // the line of the screen at which a thing is nearest
  const eye = () => viewH() * (wide ? 0.49 : 0.42), placeOf = i => Math.max(0, yOf(i) - eye());

  const stopHTML = (x, i) => `<li class="wy-i ${stateOf(i)}${i % 2 ? ' r' : ''}" data-i="${i}"><button type="button" data-act="way-at" data-v="${i}"><span class="wy-t"><img class="th" src="${Thing.src(x.pic, i !== me.at && devicePixelRatio < 2.5)}" data-k="${x.pic}"${i !== me.at && devicePixelRatio < 2.5 ? ' data-s' : ''} alt="" draggable="false" decoding="async"${Math.abs(i - me.at) > 3 ? ' loading="lazy"' : ''}></span><span class="wy-x"><b>${quote(hang(x.t))}</b><small>${i < me.at ? IC.check || '' : ''}<span>${typeOf(x)}</span></small></span></button></li>`;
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
    for (const li of document.querySelectorAll('.wy-i')) { const i = Number(li.dataset.i); li.style.transform = `translate3d(${xOf(i).toFixed(1)}px,${yOf(i).toFixed(1)}px,0)`; }
    $('#wy-o').style.transform = `translate3d(${xOf(me.at).toFixed(1)}px,${(yOf(me.at) + P.low * W).toFixed(1)}px,0)`;
    $('#wy-l').style.height = yOf(me.at) + 'px';
    for (const e of [$('#wy-r'), $('#wy-l')]) { e.style.backgroundSize = `${W}px ${H}px`; e.style.backgroundPosition = `0 ${T}px`; }
  }
  const unit = () => Math.max(0.9, Math.min(innerWidth / 1440, innerHeight / 860, 1.9));
  function dress() { const d = Theme.now; if (!box()) return; $('#wy-r').style.backgroundImage = `url("${pic(d, 0)}")`; $('#wy-l').style.backgroundImage = `url("${pic(d, 1)}")`; $('#wy-o img').src = ring(d); }

  // ---------- what is said about it, away from the road itself ----------
  const doneIn = r => r.list.filter((_, k) => (r.n - 1) * 5 + k < me.at).length;
  const nearest = () => Math.max(0, Math.min(NUM - 1, Math.round((topOf() + eye() - yOf(0)) / (H / 2))));
  function said(still) {
    const r = ALL[nearest()].r, x = ALL[me.on];
    if (sect !== r || still) { sect = r; swapText($('#wy-n'), r.t, still); }
    swapText($('#wy-a'), `Раздел ${r.n}, ${wide ? 'пройдено ' : ''}${doneIn(r)} из ${r.list.length}`, still);
    swapText($('#wy-c'), quote(x.t), still);
    swapText($('#wy-e'), wide ? typeOf(x) : minOf(x), still);
    swapText($('#wy-y'), me.on === me.at ? me.at ? 'Продолжить' : 'Начать' : me.on < me.at ? 'Повторить' : 'Начать отсюда', still);
    if (wide) {
      const d = S.days[dayKey()] || [0, 0, 0], m = Math.floor((d[0] + d[1] + d[2]) / 60), of = Number(tuneOf('day')[0]);
      swapText($('#wy-v'), `${m} из ${of} минут`, still);
      $('#wy-k').style.transform = `scaleX(${Math.min(1, m / of)})`;
    }
  }
  const mark = () => { for (const li of document.querySelectorAll('.wy-i')) li.classList.toggle('on', Number(li.dataset.i) === me.on); };

  // ---------- movement: one clock for all of it, and nothing jumps ----------
  const wait = ms => new Promise(ok => setTimeout(ok, ms)), li = i => $(`.wy-i[data-i="${i}"]`), thing = i => $(`.wy-i[data-i="${i}"] .wy-t img`);
  const soft = p => p < 0.5 ? 4 * p * p * p : 1 - (2 - 2 * p) ** 3 / 2;
  function clock(ms, f) {
    if (calmMotion()) { f(1); return Promise.resolve(true); }
    return new Promise(ok => { let t0 = 0; const step = t => { t0 = t0 || t; if (!box()) return ok(false); const p = Math.min(1, (t - t0) / ms); if (f(p) === false) return ok(false); if (p < 1) requestAnimationFrame(step); else ok(true); }; requestAnimationFrame(step); });
  }
  // the page glides to stop i; a hand on it is stronger
  let glideNo = 0;
  function glide(i, ms = 1100) {
    const a = topOf(), b = placeOf(i), no = ++glideNo;
    if (Math.abs(b - a) < 2) return Promise.resolve(true);
    return clock(ms, p => { if (no !== glideNo) return false; goTo(a + (b - a) * soft(p)); });
  }
  // What is near the line of the eye is large, what goes away from it grows smaller: it follows the page, and so it is as smooth as the page
  function look() {
    const y = topOf() + eye(), step = H / 2;
    for (const e of document.querySelectorAll('.wy-i')) {
      const i = Number(e.dataset.i), d = Math.abs(yOf(i) - y) / step;
      if (d > 3.5) continue;
      const f = d >= 1 ? 0 : (1 - d) ** 2 * (1 + 2 * d);
      if (e._f === f) continue;
      e._f = f;
      e.firstElementChild.style.setProperty('--f', f.toFixed(3));
    }
  }
  // The light goes along the road from stop a to stop b (one or two pieces of the way). It is cut out of the picture of the lit road by a
  // line that grows, and its end is soft
  function run(a, b, ms) {
    const s = $('#wy-s'), k = Math.min(2, devicePixelRatio || 1), y0 = Math.round(yOf(a)), h = Math.ceil(yOf(b) - y0), c = s.getContext('2d'), src = document.createElement('canvas'), im = lit;
    if (calmMotion() || !im || !im.naturalWidth) return Promise.resolve();
    s.style.cssText = `top:${y0}px;width:${W}px;height:${h}px;visibility:visible`;
    s.width = src.width = Math.round(W * k); s.height = src.height = Math.round(h * k);
    const q = src.getContext('2d');
    for (let y = T; y < y0 + h; y += H) if (y + H > y0) q.drawImage(im, 0, (y - y0) * k, W * k, H * k);
    // the way, in points; the last one is where the road goes under the next stop
    const L = [], R = P.r * W;
    for (let i = a; i < b; i++) for (let t = 0; t <= 40; t++) { const [x, y] = bend(t / 40), px = xOf(i) + (xOf(i + 1) - xOf(i)) * x, py = yOf(i) + (yOf(i + 1) - yOf(i)) * y - y0; if (i === b - 1 && ((px - xOf(b)) / R) ** 2 + ((py - h - P.low * W) / R / 0.77) ** 2 < 1) break; L.push([px * k, py * k]); }
    const N = L.length - 1, w = W * (wide ? 0.115 : 0.17) * k;
    c.lineWidth = w; c.lineJoin = 'round';
    return clock(ms, p => {
      const at = soft(p) * N, n = Math.floor(at), f = at - n, z = n < N ? [L[n][0] + (L[n + 1][0] - L[n][0]) * f, L[n][1] + (L[n + 1][1] - L[n][1]) * f] : L[N];
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, s.width, s.height);
      c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i <= n; i++) c.lineTo(...L[i]); c.lineTo(...z); c.stroke();
      if (p < 1) { const g = c.createRadialGradient(...z, 0, ...z, w * 1.15); g.addColorStop(0.3, '#000'); g.addColorStop(1, '#0000'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(z[0] - w * 1.2, z[1] - w * 1.2, w * 2.4, w * 2.4); }
      // the lower half of the stop it starts from, with its side
      const x0 = xOf(a) * k, rx = R * 1.02 * k, ry = R * 0.79 * k, dn = P.low * W * 1.5 * k;
      c.globalCompositeOperation = 'source-over';
      c.beginPath(); c.ellipse(x0, dn, rx, ry, 0, 0, Math.PI); c.lineTo(x0 - rx, 0); c.lineTo(x0 + rx, 0); c.closePath(); c.fillStyle = '#000'; c.fill();
      c.globalCompositeOperation = 'source-in';
      c.drawImage(src, 0, 0);
    });
  }
  const dark = () => { const s = $('#wy-s'); if (s) { s.style.visibility = 'hidden'; s.width = s.height = 1; } };

  // ---------- a thing turns into its place: 28 pictures of it in one file, taken by team/tools/turn.py ----------
  const films = new Map(), rich = () => !calmMotion() && !Eco.on && !thin();
  function film(i) {
    const x = ALL[i];
    if (!x || !TURN[x.film] || !rich()) return Promise.resolve(null);
    const src = `img/way/turn/${Lit.now}/${x.film}.webp?v=${VERSION}`;
    if (!films.has(src)) films.set(src, new Promise(ok => { const p = new Image(); p.onload = () => (window.createImageBitmap ? createImageBitmap(p) : p.decode ? p.decode().then(() => p) : Promise.resolve(p)).then(ok, () => ok(null)); p.onerror = () => ok(null); p.src = src; }));
    // four of them are kept, the others go out of the memory
    for (const k of films.keys()) { if (films.size < 5) break; if (k !== src) { films.get(k).then(q => q && q.close && setTimeout(() => q.close(), 4000)); films.delete(k); } }
    return films.get(src);
  }
  async function turn(i, ms = 1500) {
    const e = li(i), m = TURN[ALL[i].film], p = m && await Promise.race([film(i), wait(260).then(() => null)]);
    if (!p || !p.width || !e || !e.isConnected || e._turn) return;
    e._turn = true;
    const t = e.querySelector('.wy-t'), im = t.querySelector('img'), c = document.createElement('canvas'), fw = p.width / 7, fh = p.height / 4, q = c.getContext('2d');
    c.width = fw; c.height = fh; c.className = 'wy-c';
    // m: where the picture that stands there lies in a picture of the film
    const bw = t.offsetWidth, bh = t.offsetHeight, k = Math.min(bw / im.naturalWidth, bh / im.naturalHeight), w = im.naturalWidth * k, hh = im.naturalHeight * k;
    c.style.cssText = `width:${w / m[2]}px;height:${hh / m[3]}px;left:${(bw - w) / 2 - m[0] * w / m[2]}px;top:${bh - hh - m[1] * hh / m[3]}px`;
    let was = -1;
    const put = n => { if (n === was) return; was = n; q.clearRect(0, 0, fw, fh); q.drawImage(p, n % 7 * fw, (n / 7 | 0) * fh, fw, fh, 0, 0, fw, fh); };
    put(0);
    t.append(c); im.style.opacity = 0;
    await clock(ms, v => put(Math.min(27, Math.floor(v * 28))));
    im.style.opacity = ''; c.remove(); e._turn = false;
  }

  const keep = () => store.set('way', { at: me.at, on: me.on });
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
  const next = () => { if (rich()) setTimeout(() => { if (box()) film(me.at + 1); }, 600); };
  // the light goes from stop a on to stop b, and what stands there turns to the student as it comes
  async function go(a, b, first) {
    if (busy) return;
    busy = true;
    // a longer way than two stops is over the edge of the screen: it is simply lit
    const from = Math.max(a, b - 2), ms = first ? 1100 : b - from > 1 ? 1500 : 1200;
    $('#wy-l').style.height = yOf(from) + 'px';
    if (!first) ringOff();
    const ran = run(from, b, ms), went = first ? null : glide(b, ms + 150);
    await wait(calmMotion() ? 0 : ms * 0.5);
    if (box()) turn(b);
    await wait(calmMotion() ? 0 : ms * 0.3);
    if (!box()) return void (busy = false);
    me.at = me.on = b;
    reach(b); mark(); said(first); keep();
    await ran; await went;
    if (box()) { $('#wy-l').style.height = yOf(me.at) + 'px'; dark(); }
    busy = false;
    next();
  }
  // the page comes out of the dark, then the light arrives at the stop of today
  function come() {
    if (calmMotion()) return;
    move($('#wy-m'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    [['.wy-h', -10], ['.wy-d', -10], ['.wy-b', 14]].forEach(([s, y], n) => move($(s), [{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }], { duration: 700, delay: 80 + n * 60, fill: 'backwards' }));
    if (me.at > 0) { $('#wy-o').style.opacity = 0; go(me.at - 1, me.at, true); } else { turn(0); next(); }
  }

  // ---------- the sections, as the modules of the plan ----------
  const list = () => openVeil(`<div class="sheet wy-w" role="dialog" aria-modal="true" aria-labelledby="wy-wh"><header class="chg-t"><h3 id="wy-wh">Разделы</h3><button class="ib" type="button" data-act="sheet-close" aria-label="Закрыть">${IC.x}</button></header><ul>${ROAD.map(r => { const k = doneIn(r), n = r.list.length, now = ALL[me.at].r === r; return `<li><button type="button" data-act="way-part" data-v="${r.n}"${now ? ' aria-current="true"' : ''}><img class="th" src="${Thing.src(r.list[0].pic, true)}" data-k="${r.list[0].pic}" data-s alt=""><span><b>${r.t}</b><small>Раздел ${r.n}</small></span><em>${k === n ? IC.check : `${k} из ${n}`}</em></button></li>`; }).join('')}</ul></div>`);

  // ---------- the page ----------
  function lay(first) {
    wide = broad() || lying();
    app.innerHTML = html();
    Theme.tone = ['#ffffff', '#000000'];
    Theme.put();
    dress(); size(); mark();
    goTo(placeOf(me.at));
    look();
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
    scroll = { from: wide ? $('#wy-m') : window, f: () => { if (!id) id = requestAnimationFrame(() => { id = 0; if (box()) { look(); said(); } }); } };
    scroll.from.addEventListener('scroll', scroll.f, { passive: true });
    for (const x of ['wheel', 'touchstart']) $('#wy-m').addEventListener(x, () => { if (!busy) glideNo++; }, { passive: true });
    if (first) come();
  }
  async function open() {
    if (S.screen === 'way') stop();
    wide = broad() || lying();
    const load = src => { const p = new Image(); p.src = src; return p.decode ? p.decode().then(() => p, () => p) : p; }, d = Theme.now;
    // the road is there before the page is; a slow line does not hold the page
    await Promise.race([Promise.all([load(pic(d, 0)), load(pic(d, 1)).then(p => { lit = p; }), load(ring(d)), film(me.at)]), wait(1500)]);
    screenIn('way');
    document.title = 'Практика · ' + BRAND;
    app.classList.remove('in');
    lay(true);
  }
  function stop() { busy = false; if (ro) ro.disconnect(); if (scroll) scroll.from.removeEventListener('scroll', scroll.f); ro = scroll = null; Dock.close(); }
  document.addEventListener('theme', () => { if (!box()) return; dress(); lit = new Image(); lit.src = pic(Theme.now, 1); });
  Object.assign(ACT, {
    'way-at'(b, v) { const i = Number(v); if (busy) return; me.on = i; mark(); said(); keep(); glide(i, 800); turn(i); },
    'way-list': list,
    'way-part'(b, v) { const r = ROAD[v - 1], a = (r.n - 1) * 5, i = me.at >= a && me.at < a + 5 ? me.at : a; hideVeil(); if (busy) return; me.on = i; mark(); said(); keep(); glide(i, Math.min(1600, 700 + Math.abs(topOf() - placeOf(i)) * 0.35)); },
    // there is nothing behind the stops yet: the button goes along the road
    'way-go'() {
      if (busy) return;
      if (me.on < me.at) return void turn(me.on);
      if (me.on > me.at) return void go(me.at, me.on);
      if (me.at < NUM - 1) return void go(me.at, me.at + 1);
      me.at = me.on = 0; keep(); open();
    }
  });
  return { open, stop };
})();
