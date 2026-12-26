'use strict';
// The first page needs a fifth of the site, so it does not wait for the rest. What is marked "late" in index.html comes right after
// it has been drawn, in the order in which it stands there. Who comes to a page with an address of its own needs all of it: then nothing is drawn before it is here.
const Late = {
  p: null, here: false, took: 0,
  all: new Promise(ok => { document.addEventListener('late', ok, { once: true }); }),
  // Everything is asked for at once and runs one after another, each in a moment of its own, so the page keeps moving meanwhile.
  // What a bad connection has lost is asked for again, and nothing runs before the ones it stands on
  async load() { return this.p || (this.p = this.bring().catch(e => { this.p = null; throw e; })); },
  async bring() {
    const l = [...document.querySelectorAll('script[type=late]')], again = async (what, x) => { for (let i = 0; ; i++) try { return await what(x); } catch (e) { if (i > 5) throw e; await new Promise(r => setTimeout(r, 500 * 2 ** i)); } };
    const css = [...document.querySelectorAll('link[rel=late]')].map(x => again(this.dress, x.href).then(() => x.remove()));
    for (const x of l) { const p = document.createElement('link'); p.rel = 'preload'; p.as = 'script'; p.href = x.src; document.head.append(p); }
    await Promise.all(css);
    for (const x of l) { await again(this.run, x.src); x.remove(); }
    this.here = true; this.took = performance.now();
    document.dispatchEvent(new Event('late'));
  },
  dress: href => new Promise((ok, no) => { const s = document.createElement('link'); s.rel = 'stylesheet'; s.href = href; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(href)); }; app.before(s); }),
  run: src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.append(s); })
};
(() => {
  Fresh.begin();
  // the sign that a slow line shows goes with the first page that is drawn
  const sign = $('#boot');
  if (sign) new MutationObserver((l, o) => { if (app.firstChild) { o.disconnect(); sign.remove(); } }).observe(app, { childList: true });
  let note = '';
  try { note = sessionStorage.getItem('note'); } catch {}
  const plain = !PREVIEW && (!note || inside()) && (/^(?:#about)?$/.test(location.hash) || SECS.some(([id]) => '#' + id === location.hash)), go = () => Late.load().catch(() => setTimeout(go, 3000));
  if (!plain) return void go();
  // Until the rest is here a press is answered by what the first page can do itself; what it cannot do waits for the rest
  document.addEventListener('click', e => {
    if (typeof ACT !== 'undefined') return;
    const b = e.target.closest && e.target.closest('[data-act]');
    if (!b || b.disabled) return;
    if (b.tagName === 'A') e.preventDefault();
    const { act, v } = b.dataset;
    if (act === 'theme') Theme.flip(b); else if (LAND[act] && act !== 'shift') LAND[act](b, v, e); else { b.classList.add('wait'); Late.load().then(() => { b.classList.remove('wait'); if (b.isConnected) b.click(); }, () => b.classList.remove('wait')); }
  });
  // who comes back to the page, comes back to the place, so all of it has to be here at once
  if (location.hash === '#about') Nav.put('home');
  renderHome(true, !location.hash && Fresh.way !== 'back_forward');
  // the pictures of the first screen go through the same thin pipe, so they are let through before the rest
  const pics = [...document.querySelectorAll('.dv-phone img')].map(x => x.decode().catch(() => {}));
  Promise.race([Promise.all(pics), new Promise(ok => setTimeout(ok, 1500))]).then(go);
})();
