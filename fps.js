'use strict';
// #fps: how smoothly the main page goes on this very device. The page scrolls by itself, then it stands at each part and its pieces are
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
    ['#price', 'цена', [['свет', '.pc-a canvas{display:none!important}', sun], ['слои', '.lay{display:none!important}'], glass]],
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
    // the usual time of a frame on this screen, while nothing moves
    { const L = []; let last = 0; await new Promise(ok => { const f = n => { if (last) L.push(n - last); last = n; if (L.length < 40) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); L.sort((a, b) => a - b); base = Math.max(6, L[20]); }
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
    const all = document.createElement('div');
    all.style.cssText = 'position:fixed;inset:0;z-index:99;overflow:auto;padding:calc(16px + env(safe-area-inset-top)) 16px 40px;background:#fff;color:#0b0b0d;font:12px/1.35 system-ui;columns:2 300px;column-gap:28px';
    all.innerHTML = `<p style="font-size:15px"><b>Скорость: сделай снимок этого экрана</b></p><p>${esc(name)}</p><p>${esc((navigator.userAgent.match(/(?:Edg|OPR|CriOS|Chrome|Version|Firefox)\/[\d.]+/g) || ['']).join(' '))}</p><p>${window.innerWidth}×${window.innerHeight}, точек ${window.devicePixelRatio}, кадр ${base.toFixed(1)} мс, ядер ${navigator.hardwareConcurrency || '?'}, тема ${Theme.now}, версия ${VERSION}</p><p>свет пропадал: ${lost}, облегчённый вид: ${soon || lean ? 'да' : 'нет'}</p><p><b>вся страница</b>: ${say(whole)}</p>${rows.join('')}`;
    for (const p of all.children) p.style.margin = '0 0 4px';
    document.body.append(all);
  }
  start();
})();
