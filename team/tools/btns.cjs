// are the words of every button in their place? node btns.cjs WxH[t] [group,group…]   groups: land enter meet cab work quiz rep
// prints only what is off: L the free place left of the words, R to the edge or to the icon after them, V how far the middle of the letters lies under the middle of the button
const { launch, sleep, inside } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2] || '393x695t'), [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], th = process.env.TH || 'light';
const at = Date.now() - 864e5, firm = (v, ...l) => Object.fromEntries(l.map(k => [k, { v, n: 1, at }])), R = ['A2.pres', 'A2.q-order', 'A2.past', 'A2.past-did', 'A2.look', 'A2.met'];
const { make } = require('./rec.cjs');
const REP = (() => { try { return make('one'); } catch { return null; } })();
const ME = { trial: true, level: 'A2', name: 'Саша', goal: 'w', aim: 'talk', age: 29, likes: ['film', 'tech'], met: true, know: firm(0.86, ...R), history: REP ? [REP] : [], dict: [['suitcase', 'чемодан'], ['deadline', 'крайний срок'], ['rude', 'грубый']].map(([en, ru]) => ({ en, ru, ex: '', at, box: 0, seen: 0 })) };
const AUDIT = where => {
  const out = [], cx = document.createElement('canvas').getContext('2d'), seen = new Set();
  for (const b of document.querySelectorAll('button,a,label,.btn,[role=button],[role=tab]')) {
    const r = b.getBoundingClientRect(), s = getComputedStyle(b);
    if (r.width < 24 || r.height < 24 || s.visibility === 'hidden' || +s.opacity === 0 || b.closest('[hidden],[inert]')) continue;
    // only what looks like a button: it has a ground, an edge or a round form
    const solid = c => c && !/rgba\([^)]*, 0\)|transparent/.test(c), ground = solid(s.backgroundColor) || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || solid(getComputedStyle(b, '::before').backgroundColor);
    if (!ground || parseFloat(s.borderTopLeftRadius) < 6) continue;
    const texts = [], walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) { if (!n.data.trim()) continue; const p = n.parentElement, ps = getComputedStyle(p); if (ps.visibility === "hidden" || +ps.opacity < 0.05 || p.closest(".vh") || p.offsetWidth === 0) continue; const g = document.createRange(); g.selectNodeContents(n); const q = g.getBoundingClientRect(); if (q.width) texts.push([q, p, n.data.trim()]); }
    if (!texts.length) continue;
    const L0 = Math.min(...texts.map(t => t[0].left)), R0 = Math.max(...texts.map(t => t[0].right)), icons = [...b.querySelectorAll('svg,i,u,em,img')].map(e => [e, e.getBoundingClientRect()]).filter(([e, q]) => q.width > 6 && q.height > 6 && q.width < r.width * 0.6 && +getComputedStyle(e).opacity > 0.05 && getComputedStyle(e).visibility !== 'hidden' && !e.textContent.trim() && getComputedStyle(e).display !== 'none');
    const right = icons.filter(([, q]) => q.left >= R0 - 2).map(([, q]) => q.left), left = icons.filter(([, q]) => q.right <= L0 + 2).map(([, q]) => q.right);
    const L = L0 - (left.length ? Math.max(...left) : r.left), Rg = (right.length ? Math.min(...right) : r.right) - R0, axis = (L0 + R0) / 2 - (r.left + r.width / 2), GL = Math.min(L0, ...icons.filter(([, q]) => q.right <= L0 + 2).map(([, q]) => q.left)) - r.left, GR = r.right - Math.max(R0, ...icons.filter(([, q]) => q.left >= R0 - 2).map(([, q]) => q.right));
    const [q, p, t] = texts[0], ps = getComputedStyle(p); cx.font = `${ps.fontWeight} ${ps.fontSize} ${ps.fontFamily}`;
    const m = cx.measureText('Нн'), base = q.top + m.fontBoundingBoxAscent * (q.height / Math.max(1, q.height)), cap = cx.measureText('Н').actualBoundingBoxAscent, low = cx.measureText('н').actualBoundingBoxAscent, V = texts.length > 1 || q.height > parseFloat(ps.fontSize) * 1.9 ? 0 : base - (cap + low) / 4 - (r.top + r.height / 2);
    const start = /left|start/.test(s.textAlign) || s.justifyContent === 'flex-start' || s.justifyItems === 'start', wide = r.width > (R0 - L0) * 2.2;
    // in the middle of the button, or words and icon together in the middle, or a list row that begins at the left
    const mid = Math.abs(axis) <= 1.6, both = Math.abs(GL - GR) <= Math.max(3, r.height * 0.13), even = right.length && Math.abs(L - Rg) <= 5, room = right.length ? Rg >= Math.min(L * 0.42, 24) : true, over = L < 5 || Rg < 5 || r.right - R0 < 5;
    const bad = over ? 'OVER' : !(mid || both || even) && !(start || wide && L < r.height) ? 'side' : mid && !room ? 'near' : Math.abs(V) > Math.max(1.6, r.height * 0.035) ? 'V' : '';
    const id = (b.id ? '#' + b.id : '.' + String(b.className.baseVal ?? b.className).split(' ').slice(0, 2).join('.')) + ' «' + texts.map(t => t[2]).join(' ').slice(0, 34) + '»';
    if (bad && !seen.has(id)) { seen.add(id); out.push(`${bad} ${id} ${Math.round(r.width)}x${Math.round(r.height)} L${L.toFixed(1)} R${Rg.toFixed(1)}${right.length ? 'i' : ''} V${V.toFixed(1)} a${axis.toFixed(1)}`); }
  }
  return [where, document.querySelectorAll('button').length, out];
};
const STEPS = {
  land: [null, [['', 900], [`scrollTo(0, document.body.scrollHeight * 0.45)`, 1900], [`scrollTo(0, document.body.scrollHeight)`, 1200]]],
  enter: [null, [[`openEnter({ mode: 'in' })`, 1900], [`Enter.in('new')`, 1500]]],
  meet: ['meet', []],
  cab: ['me', [[`0`, 1200], [`Cab.open('plan')`, 1500], [`Cab.open('words')`, 1500], [`Cab.open('words', 'verbs')`, 1500], [`Cab.open('me')`, 1500], [`Cab.open('me', 'study')`, 1500], [`Cab.open('me', 'acc')`, 1500], [`Cab.open('stat')`, 1800], [`Cab.open('stat', 'word')`, 1500]]],
  work: ['me', [[`Cab.open('work')`, 1500], [`Cab.open('work', 'past')`, 1500], [`openHomework(S.history[0])`, 2600]]],
  rep: ['me', [[`openReport(S.history[0])`, 2600], [`Cab.to('bad')`, 1200], [`Cab.to('new')`, 1200]]],
  quiz: ['me', [[`openQuiz('A2#1')`, 2400], [`Quiz.list = Quiz.qs.map((q, i) => [i > 6, 'x']); Quiz.end()`, 2600], [`openQuiz('A2#1')`, 1500], [`Quiz.list = Quiz.qs.map(() => [true, 'x']); Quiz.end()`, 2600], [`openQuiz('=A2.past')`, 1500], [`Quiz.list = Quiz.qs.map(() => [true, 'x']); Quiz.end()`, 2600]]]
};
(async () => {
  const b = await launch(), errs = [];
  const one = async g => {
    const [who, steps] = STEPS[g], ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(g + ': ' + e.message)); if (!who) await p.route(/(hand|hills|preview)\.js/, r => r.abort());
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, who ? inside({ theme: th, ...ME, ...(who === 'meet' ? { met: false, name: '', goal: '', aim: '', likes: [], age: 0, history: [], dict: [] } : {}) }) : { theme: th });
    await p.goto('https://9opamine.github.io/#today'); await sleep(1300);
    for (const [js, ms] of steps) { if (js) await p.evaluate(`(() => { ${js} })()`).catch(e => errs.push(g + ' ' + js.slice(0, 40) + ': ' + e.message.slice(0, 120))); await sleep(ms); const [, n, out] = await p.evaluate(AUDIT, g); if (out.length) console.log(`${g} ${js.slice(0, 46)}\n   ${out.join('\n   ')}`); }
    await ctx.close();
  };
  const list = (process.argv[3] || 'land,enter,cab,work,rep,quiz').split(',');
  for (let i = 0; i < list.length; i += 4) await Promise.all(list.slice(i, i + 4).map(one));
  console.log(process.argv[2], 'errors', errs.length, errs.slice(0, 6)); await b.close();
})();
