// the keyboard of an iPhone inside a page of Chromium: the page keeps its height, only the part that is seen gets smaller,
// and Safari pushes the page up when the field that was touched would be hidden. window.__kb = { open, h, top }
module.exports = (KH) => `(() => {
  const vv = window.visualViewport; let h = 0, top = 0; const S = window.__kb = { log: [], get h() { return h; }, get top() { return top; }, ios: true };
  const def = (k, f) => Object.defineProperty(vv, k, { configurable: true, get: f });
  def('height', () => window.innerHeight - h); def('offsetTop', () => top); def('pageTop', () => window.scrollY + top);
  const say = n => vv.dispatchEvent(new Event(n));
  Object.defineProperty(screen, 'height', { configurable: true, get: () => innerWidth < innerHeight ? 852 : 393 }); Object.defineProperty(screen, 'width', { configurable: true, get: () => innerWidth < innerHeight ? 393 : 852 });
  const typed = x => x && (x.tagName === 'TEXTAREA' || x.isContentEditable || (x.tagName === 'INPUT' && !/button|checkbox|radio|range|file|submit/.test(x.type)));
  let t = 0, t2 = 0;
  document.addEventListener('focusin', e => {
    if (!typed(e.target)) return;
    clearTimeout(t); clearTimeout(t2);
    const x = e.target, r = x.getBoundingClientRect(), H = window.innerHeight, fix = (() => { for (let n = x; n && n.nodeType === 1; n = n.parentNode) if (getComputedStyle(n).position === 'fixed') return true; return false; })(), low = H - ${KH}, over = r.bottom + 16 - (top + low);
    S.log.push(['focus', Math.round(performance.now()), Math.round(r.top), Math.round(r.bottom), 'pushed ' + Math.max(0, Math.round(over))]);
    t = setTimeout(() => { if (over > 0) { const to = Math.min(${KH}, top + over), from = top, t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 220); top = from + (to - from) * k; say('scroll'); if (k < 1) requestAnimationFrame(f); }; f(); } }, 60);
    if (!h) t2 = setTimeout(() => { h = ${KH}; S.log.push(['resize', Math.round(performance.now())]); say('resize'); say('scroll'); }, 300);
  }, true);
  document.addEventListener('focusout', () => { clearTimeout(t); t = setTimeout(() => { if (typed(document.activeElement)) return; clearTimeout(t2); h = 0; top = 0; S.log.push(['closed', Math.round(performance.now())]); say('resize'); say('scroll'); }, 90); }, true);
  // Safari goes back to the top when the page asks for it
  const go = window.scrollTo.bind(window); window.scrollTo = (...a) => { go(...a); if (top) { top = 0; say('scroll'); } };
})();`;
