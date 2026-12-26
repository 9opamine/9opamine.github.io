// where the light lies on the first page after the interview: node finp.cjs WxH[t] light|dark
const { open, sleep } = require('./mock.cjs');
const [, , size, th] = process.argv, mm = /^(\d+)x(\d+)(t?)$/.exec(size), [w, h, touch] = [+mm[1], +mm[2], !!mm[3]];
(async () => {
  const { b, p, errs } = await open({ w, h, touch, dark: th === 'dark', guest: false, store: { theme: th, met: false, name: 'Назар', age: 25, goal: 't', aim: 'talk', likes: ['film'], teacher: 'mia', trial: true, level: 'A2', acc: { mail: 'a@b.cc', name: 'Назар' } } });
  await p.goto('https://9opamine.github.io/#today'); await sleep(700);
  await p.evaluate(async () => { await loadEnter(); Enter.open(() => { S.met = false; return Enter.meet(); }); });
  await p.waitForFunction(() => document.querySelector('.ent') && document.querySelector('.ent').dataset.f, null, { timeout: 9000 }); for (let i = 0; i < 12; i++) { if (await p.evaluate(() => document.querySelector('.ent').dataset.f) === 'who') break; await p.evaluate(() => document.querySelector('#ent-go').click()); await sleep(700); }
  await sleep(1200);
  if (!(await p.evaluate(() => document.querySelector('#ent-f [aria-pressed=true]')))) await p.evaluate(() => document.querySelector('#ent-f [data-v=mia]').click());
  await sleep(500); await p.evaluate(() => document.querySelector('#ent-go').click());
  await p.waitForFunction(() => document.querySelector('.ent[data-full=end] #ent-go'), null, { timeout: 16000 }); await sleep(1500);
  await p.evaluate(() => document.querySelector('#ent-go').click());
  const look = () => p.evaluate(() => { const r = e => { const x = document.querySelector(e); if (!x) return null; const q = x.getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(v => Math.round(v)); }, g = Cab.glow; return JSON.stringify({ y: scrollY, top: Cab.top, canvas: r('#cb-light'), css: document.querySelector('#cb-light') && document.querySelector('#cb-light').style.cssText, card: r('#cb-p .en-p'), H: document.documentElement.scrollHeight, to: g && g.to && { x: Math.round(g.to.x), y: Math.round(g.to.y), h: Math.round(g.to.h) }, app: getComputedStyle(document.querySelector('#app')).transform, box: g && [g.w, g.h, g.W, g.H], cv: [document.querySelector('#cb-light').width, document.querySelector('#cb-light').height] }); });
  for (const t of [900, 1200, 1500, 2500]) { await sleep(t === 900 ? 900 : 700); console.log(t, await look()); }
  console.log(await p.evaluate(() => { const c = document.querySelector('.cab'), o = []; o.push(c.className, JSON.stringify(c.dataset), c.style.cssText); let y = document.querySelector('#cb-p'); while (y && y !== document.documentElement) { const g = getComputedStyle(y), r = y.getBoundingClientRect(); o.push(`${y.tagName}.${y.className}#${y.id} top ${Math.round(r.top)} pt ${g.paddingTop} mt ${g.marginTop} pos ${g.position} disp ${g.display}`); y = y.parentElement; } for (const k of c.children) { const r = k.getBoundingClientRect(); o.push(`- ${k.className}#${k.id} ${Math.round(r.top)} ${Math.round(r.height)} ${getComputedStyle(k).position}`); } return o.join('\n'); }));
  await p.screenshot({ path: 'v/finp.png' });
  console.log('errors', errs.length, errs.slice(0, 3)); await b.close();
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
