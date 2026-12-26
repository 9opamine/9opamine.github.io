'use strict';
// #fps: how smoothly the main page goes on this very device, or, for whoever is signed in, the app itself. The page scrolls by itself, then it stands at each part and its pieces are
// switched off one after another; what comes out is one table, made for a picture of the screen. Nothing is stored and nothing is sent
(() => {
  const wait = ms => new Promise(r => setTimeout(r, ms)), glass = ['стекло меню', '.ln-glass{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}'];
  const sun = on => { const s = Land.sun; if (s && s.g && s.g.ok) s.g.rest(!on); };
  // the parts: [where, how it is called, its pieces: [name, styles that hide it, what stops it and starts it again]]
  const LIST = [
    ['#how', 'первый экран', [['рука', '.dv-phone>canvas{display:none!important}'], ['урок в телефоне', '.dv-phone iframe{display:none!important}'], glass]],
    ['#who', 'преподаватели', [['свет', '.hx canvas{display:none!important}', on => Object.values(Land.orbs).forEach(o => { if (o.ok) o[on ? 'start' : 'stop'](); })], glass]],
    ['#us', 'о нас', [['свет', '.us-p canvas{display:none!important}', sun], glass]],
    ['#rest', 'ноутбук', [['ноутбук', '.dv-mac{display:none!important}'], glass]],
    ['#vs', 'сравнение', [['свет', '.vs-p canvas{display:none!important}', sun], glass]],
    ['#price', 'цена', [['свет', '.pc-a canvas{display:none!important}', sun], ['предметы', '.lay{display:none!important}'], glass]],
    ['#foot', 'холмы', [['холмы', '.ln-foot canvas{display:none!important}', on => { const h = Land.hills; if (h && h.ok) { h.seen = on; h.go(); } }], glass]]
  ];
  let lost = 0, base = 16.7;
  window.addEventListener('webglcontextlost', () => lost++, true);
  // frames of one stretch: how many a second, and how many of a hundred came late. move: where the page stands at a moment
  const run = (ms, move) => new Promise(ok => { const L = [], t0 = performance.now(); let last = t0; const f = n => { L.push(n - last); last = n; move(n - t0); if (n - t0 < ms) requestAnimationFrame(f); else { L.shift(); const all = L.reduce((a, b) => a + b, 0) || 1; ok({ fps: Math.round(L.length / all * 1000), late: Math.round(L.filter(x => x > base * 1.6).length / Math.max(1, L.length) * 100), most: Math.round(Math.max(...L, 0)) }); } }; requestAnimationFrame(f); });
  const say = x => `<b>${x.fps}</b> к/с, рывков ${x.late}%, самый долгий ${x.most} мс`;
  const card = () => { try { const c = document.createElement('canvas').getContext('webgl2'), x = c.getExtension('WEBGL_debug_renderer_info'), n = String(c.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : c.RENDERER)); const l = c.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return n; } catch { return 'нет'; } };
  async function start() {
    await Late.all; await wait(2500);
    if (!Land.up) return;
    const css = document.createElement('style'), note = document.createElement('div'), name = card(), rows = [];
    note.style.cssText = 'position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99;padding:12px 18px;border-radius:22px;background:#0b0b0d;color:#fff;font:500 14px/1.3 system-ui;box-shadow:0 0 0 1px #fff3;text-align:center;white-space:nowrap';
    document.head.append(css); document.body.append(note);
    const tell = x => { note.textContent = x; }, go = y => window.scrollTo({ top: y, behavior: 'instant' });
    tell('Меряю скорость, не трогай экран: около минуты');
    await usual();
    const lean = Land.lean, H = document.documentElement.scrollHeight - window.innerHeight, whole = await run(9000, t => go(H * Math.min(1, t / 9000)));
    const soon = Land.lean && !lean;
    for (const [at, title, parts] of LIST) {
      const el = document.querySelector(at);
      if (!el) continue;
      const r = el.getBoundingClientRect(), y = at === '#how' ? 60 : Math.min(H - 90, Math.max(0, r.top + window.scrollY + (r.height - window.innerHeight) / 2)), sway = t => go(y + 70 * Math.sin(t / 240));
      go(y); await wait(1500);
      rows.push(`<p><b>${title}</b>: ${say(await run(1500, sway))}</p>`);
      for (const [what, hide, stop] of parts) { css.textContent = hide; if (stop) stop(false); await wait(200); rows.push(`<p style="opacity:.62;padding-left:14px">без «${what}»: ${say(await run(900, sway))}</p>`); css.textContent = ''; if (stop) stop(true); await wait(100); }
    }
    note.remove(); css.remove(); go(0);
    show(name, `облегчённый вид: ${soon || lean ? 'да' : 'нет'}`, `<p><b>вся страница</b>: ${say(whole)}</p>${rows.join('')}`);
  }
  // the table, made for one picture
  const show = (name, more, html) => {
    const all = document.createElement('div');
    all.style.cssText = 'position:fixed;inset:0;z-index:99;overflow:auto;padding:calc(16px + env(safe-area-inset-top)) 16px 40px;background:#fff;color:#0b0b0d;font:12px/1.35 system-ui;columns:2 300px;column-gap:28px';
    all.innerHTML = `<p style="font-size:15px"><b>Скорость: сделай снимок этого экрана</b></p><p>${esc(name)}</p><p>${esc((navigator.userAgent.match(/(?:Edg|OPR|CriOS|Chrome|Version|Firefox)\/[\d.]+/g) || ['']).join(' '))}</p><p>${window.innerWidth}×${window.innerHeight}, точек ${window.devicePixelRatio}, кадр ${base.toFixed(1)} мс, ядер ${navigator.hardwareConcurrency || '?'}, тема ${Theme.now}, версия ${VERSION}</p><p>свет пропадал: ${lost}, ${more}</p>${html}`;
    for (const p of all.children) p.style.margin = '0 0 4px';
    document.body.append(all);
  };
  const noteHTML = 'position:fixed;left:50%;top:calc(18px + env(safe-area-inset-top));transform:translateX(-50%);z-index:99;padding:12px 18px;border-radius:22px;background:#0b0b0d;color:#fff;font:500 14px/1.3 system-ui;box-shadow:0 0 0 1px #fff3;text-align:center;white-space:nowrap';
  // the usual time of a frame on this screen, while nothing moves
  const usual = async () => { const L = []; let last = 0; await new Promise(ok => { const f = n => { if (last) L.push(n - last); last = n; if (L.length < 40) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); L.sort((a, b) => a - b); base = Math.max(6, L[20]); };
  // The app itself, for whoever is signed in: every page is opened and scrolled, then the lesson is shown on the whole screen, as the main
  // page shows it: with the words of an example, without a microphone and without the network
  async function app2() {
    await Late.all;
    for (const get of [loadStats, loadMe]) await get().catch(() => {});
    Cab.open('today');
    const note = document.createElement('div'), css = document.createElement('style'), name = card(), rows = [], none = () => {};
    note.style.cssText = noteHTML;
    note.textContent = 'Меряю скорость, не трогай экран: около минуты';
    document.head.append(css); document.body.append(note);
    await wait(2200); await usual();
    const list = [['plan', 'План'], ['work', 'Задания'], ['words', 'Словарь'], ['stat', 'Статистика'], ['me', 'Профиль'], ['today', 'Сегодня']], roll = async ms => { const box = Cab.wide ? $('#cb-m') : document.scrollingElement, H = Math.min(1600, box.scrollHeight - box.clientHeight); const x = H > 40 ? await run(ms, t => { box.scrollTop = H * (0.5 - 0.5 * Math.cos(t / ms * 2 * Math.PI)); }) : null; box.scrollTop = 0; return x; };
    for (const [id, title] of list) {
      const come = run(900, none);
      Cab.open(id);
      const a = await come;
      await wait(900);
      const b = await roll(1800);
      rows.push(`<p><b>${title}</b>: открывается ${say(a)}</p>${b ? `<p style="padding-left:14px">листается ${say(b)}</p>` : ''}`);
    }
    for (const [what, hide, stop] of [['свет', '#cb-light{display:none!important}', on => { if (Cab.glow) Cab.glow.rest(!on); }], ['стекло меню', '.cb-n,.dk{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}', none]]) { css.textContent = hide; stop(false); await wait(200); rows.push(`<p style="opacity:.62;padding-left:14px">без «${what}»: ${say(await roll(1500))}</p>`); css.textContent = ''; stop(true); }
    const f = document.createElement('iframe'), here = new Promise(ok => window.addEventListener('message', e => { if (e.source === f.contentWindow && e.data && e.data.preview) ok(true); }));
    f.style.cssText = 'position:fixed;inset:0;z-index:98;width:100%;height:100%;border:0;background:#fff';
    f.src = `${location.pathname}?preview=phone`;
    document.body.append(f);
    if (await Promise.race([here, wait(9000)])) {
      const V = f.contentWindow.Preview;
      V.run(true);
      for (const [part, title] of [['talk', 'разговор'], ['theory', 'правило'], ['task', 'задание'], ['scene', 'сцена']]) { const come = run(1200, none); V.go(part); const a = await come; rows.push(`<p><b>Урок, ${title}</b>: появляется ${say(a)}</p><p style="padding-left:14px">идёт ${say(await run(2600, none))}</p>`); }
    }
    f.remove(); note.remove(); css.remove();
    show(name, 'приложение', rows.join(''));
  }
  if (inside()) app2(); else start();
})();
