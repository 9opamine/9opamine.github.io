// runs in the page: everything on the screen that a person would call broken. Returns a list of short lines
module.exports = `(() => {
  const out = [], W = innerWidth, H = innerHeight, touch = matchMedia('(pointer:coarse)').matches;
  // a bar that stays while the page moves under it: what lies under it can be scrolled out
  const bar = e => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) if (/(fixed|sticky)/.test(getComputedStyle(n).position)) return n; return null; };
  const moves = e => { for (let n = e.parentElement; n; n = n.parentElement) { const s = getComputedStyle(n); if ((/(auto|scroll)/.test(s.overflowY) || n === document.documentElement || n === document.body) && n.scrollHeight > n.clientHeight + 2) return true; if (/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth + 2) return true; } return false; };
  const name = e => { const c = (typeof e.className === 'string' ? e.className : e.getAttribute('class') || '').trim().split(/\\s+/).slice(0, 3).join('.'); return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (c ? '.' + c : ''); };
  const words = e => (e.getAttribute('aria-label') || e.innerText || e.value || '').replace(/\\s+/g, ' ').trim().slice(0, 40);
  const seen = e => { for (let n = e; n && n !== document; n = n.parentNode) { if (n.nodeType !== 1) continue; const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.08 || n.hidden) return false; if (n.classList.contains('vh')) return false; } return true; };
  const alpha = c => { const m = /rgba?\\(([^)]+)\\)/.exec(c); if (m) { const p = m[1].split(/[ ,/]+/); return p.length > 3 ? +p[3] : 1; } const k = /color\\(srgb ([^)]+)\\)/.exec(c); if (k) { const p = k[1].split(/[ /]+/); return p.length > 3 ? +p[3] : 1; } return c === 'transparent' ? 0 : 1; };
  const rgb = c => { let m = /rgba?\\(([^)]+)\\)/.exec(c); if (m) { const p = m[1].split(/[ ,/]+/).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; } m = /color\\(srgb ([^)]+)\\)/.exec(c); if (m) { const p = m[1].split(/[ /]+/).map(Number); return [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]; } return null; };
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  if (document.documentElement.scrollWidth > W + 1) out.push('PAGE wider than the window: ' + document.documentElement.scrollWidth + ' > ' + W);
  // a layer over the page: what lies under it need not be reached
  const lay = [...document.querySelectorAll('#dim,.dim,#veil,.veil,#drawer,[role=dialog],[aria-modal=true]')].filter(e => !e.hidden && seen(e) && e.getBoundingClientRect().width > 1), over = lay.length > 0, inLay = e => lay.some(l => l.contains(e));
  // ---- what can be pressed
  const acts = [...document.querySelectorAll('button,a[href],input:not([type=hidden]),textarea,select,[role=button],[role=tab]')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && seen(e) && !e.closest('[inert]'); });
  for (const e of acts) {
    const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) continue;
    // an element with a scroller round it may lie outside of the part that is seen
    let clip = false; for (let n = e.parentElement; n; n = n.parentElement) { const s = getComputedStyle(n); if (/(auto|scroll|hidden|clip)/.test(s.overflowX + s.overflowY)) { const q = n.getBoundingClientRect(); if (cx < q.left - 1 || cx > q.right + 1 || cy < q.top - 1 || cy > q.bottom + 1) { clip = true; break; } } }
    if (clip || cx < 0 || cx > W || cy < 0 || cy > H) continue;
    const t = document.elementFromPoint(cx, cy);
    if (t && t !== e && !e.contains(t) && !t.contains(e) && !(over && !inLay(e) && lay.some(l => l === t || l.contains(t))) && !(bar(t) && bar(t) !== bar(e) && moves(e)) && !(e.labels && [...e.labels].some(l => l.contains(t)))) out.push('COVERED ' + name(e) + ' «' + words(e) + '» by ' + name(t));
    if (!words(e) && !e.getAttribute('aria-labelledby') && !e.getAttribute('title') && !(e.labels && e.labels.length) && !e.placeholder) out.push('NAMELESS ' + name(e));
    if (touch && Math.min(r.width, r.height) < 30 && !/^(input|a)$/i.test(e.tagName)) { const b = getComputedStyle(e, '::before'), a = getComputedStyle(e, '::after'); const ext = [b, a].some(x => x.content !== 'none' && x.position === 'absolute' && parseFloat(x.width) > 36 && parseFloat(x.height) > 36); if (!ext) out.push('SMALL ' + name(e) + ' «' + words(e) + '» ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
  }
  // ---- texts
  const T = [], tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (tw.nextNode()) { const n = tw.currentNode, e = n.parentElement; if (!n.data.trim() || !e || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TITLE)$/.test(e.tagName) || !seen(e)) continue; const g = document.createRange(); g.selectNodeContents(n); const rs = [...g.getClientRects()].filter(r => r.width > 1 && r.height > 1); if (rs.length) T.push({ n, e, rs, x: n.data.replace(/\\s+/g, ' ').trim() }); }
  for (const t of T) {
    const { e, rs, x } = t, s = getComputedStyle(e), fs = parseFloat(s.fontSize);
    if (/\\*\\*|undefined|\\bnull\\b|\\bNaN\\b|\\[object|\\$\\{|&nbsp;|&amp;|\\s{2,}\\S|\\.\\.(?!\\.)[^.]|,,|\\bfunction\\b/.test(t.n.data.replace(/\\n\\s*/g, ' ')) && !e.closest('svg')) out.push('RAW «' + x.slice(0, 60) + '» in ' + name(e));
    if (fs < 10.5 && !e.closest('svg,[aria-hidden=true]')) out.push('TINY ' + fs.toFixed(1) + 'px «' + x.slice(0, 30) + '» ' + name(e));
    // cut by its own box or by one round it
    for (let n = e, k = 0; n && k < 6; n = n.parentElement, k++) {
      const c = getComputedStyle(n), hid = /(hidden|clip)/.test(c.overflowX) || /(hidden|clip)/.test(c.overflowY);
      if (!hid) continue;
      if ((c.maskImage || c.webkitMaskImage || 'none') !== 'none') break;
      const q = n.getBoundingClientRect(); if (q.width < 2 || q.height < 2) break;
      const bad = rs.filter(r => r.top < H && r.bottom > 0 && ((/(hidden|clip)/.test(c.overflowX) && (r.right > q.right + 2 || r.left < q.left - 2)) || (/(hidden|clip)/.test(c.overflowY) && (r.bottom > q.bottom + r.height * 0.3 || r.top < q.top - r.height * 0.3))));
      if (bad.length) { out.push('CUT «' + x.slice(0, 40) + '» ' + name(e) + ' by ' + name(n) + (c.textOverflow === 'ellipsis' ? ' (…)' : '')); break; }
      break;
    }
    const wide = rs.find(r => r.top < H && r.bottom > 0 && (r.right > W + 1 || r.left < -1));
    if (wide) { let sc = false; for (let n = e; n; n = n.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(n).overflowX) && n !== document.body && n !== document.documentElement) { sc = true; break; } if (!sc) out.push('OUTSIDE «' + x.slice(0, 40) + '» ' + name(e)); }
    // contrast on a plain ground
    const col = rgb(s.color); let bg = null, skip = false;
    for (let n = e; n && !bg; n = n.parentElement) { const c = getComputedStyle(n); if (c.backgroundImage !== 'none' || c.backdropFilter !== 'none' && c.backdropFilter || c.mixBlendMode !== 'normal') { skip = true; break; } const b = rgb(c.backgroundColor); if (b && b[3] > 0.96) bg = b; else if (b && b[3] > 0.02) { skip = true; break; } if (n.querySelector && n !== e && [...n.children].some(k => k.tagName === 'CANVAS')) { skip = true; break; } }
    if (!skip && bg && col && !e.closest('[aria-disabled=true],:disabled,[aria-hidden=true],svg')) { let op = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) op *= +getComputedStyle(n).opacity; const a = col[3] * op, m = [0, 1, 2].map(i => col[i] * a + bg[i] * (1 - a)), L1 = lum(m), L2 = lum(bg), k = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05), big = fs >= 24 || fs >= 18.6 && +s.fontWeight >= 600; if (k < (big ? 2.6 : 3.4)) out.push('PALE ' + k.toFixed(1) + ' «' + x.slice(0, 30) + '» ' + name(e) + ' ' + fs.toFixed(0) + 'px'); }
  }
  // ---- texts over each other, in the part that is seen, both on top
  const st = document.createElement('style'); st.textContent = '*{pointer-events:auto!important}'; document.head.append(st);
  const V = T.filter(t => t.rs.some(r => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W) && !t.e.closest('[aria-hidden=true] svg'));
  const top = (t, r) => { const x = Math.min(W - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(H - 1, Math.max(0, r.top + r.height / 2)); for (const q of document.elementsFromPoint(x, y)) { if (q === t.e || t.e.contains(q) || q.contains(t.e)) return true; if (alpha(getComputedStyle(q).backgroundColor) > 0.85 || q.tagName === 'CANVAS' && getComputedStyle(q).position !== 'static') return false; } return false; };
  let n = 0;
  // the ink of a line: the figures and letters without the air over and under them
  for (const t of V) { const f = parseFloat(getComputedStyle(t.e).fontSize); t.rs = t.rs.map(r => { const m = (r.top + r.bottom) / 2, h = Math.min(r.height, f * 0.78); return { left: r.left, right: r.right, top: m - h / 2, bottom: m + h / 2, width: r.width, height: h }; }); }
  for (let i = 0; i < V.length && n < 12; i++) for (let j = i + 1; j < V.length && n < 12; j++) {
    const a = V[i], b = V[j]; if (a.e === b.e) continue; if (over && inLay(a.e) !== inLay(b.e)) continue; const A = bar(a.e), B = bar(b.e); if (A !== B && moves(A && !B ? b.e : a.e)) continue;
    for (const p of a.rs) { let hit = null; for (const q of b.rs) { const dx = Math.min(p.right, q.right) - Math.max(p.left, q.left), dy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (dx > 3 && dy > Math.min(p.height, q.height) * 0.35) { hit = q; break; } } if (hit) { if (top(a, p) && top(b, hit)) { n++; out.push('OVER «' + a.x.slice(0, 26) + '» ' + name(a.e) + ' / «' + b.x.slice(0, 26) + '» ' + name(b.e)); } break; } }
  }
  for (const i of document.images) if (i.complete && !i.naturalWidth && seen(i)) out.push('NO PICTURE ' + (i.getAttribute('src') || '').slice(0, 60));
  st.remove();
  return [...new Set(out)];
})()`;
