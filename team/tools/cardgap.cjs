// how far the light's card stands from the bar at the bottom, on the plan of a phone
const { open, launch, sleep } = require('./mock.cjs');
(async () => {
  const [w, h] = (process.argv[2] || '393x695').split('x').map(Number), br = await launch();
  const { p, errs } = await open({ browser: br, w, h, touch: true, dpr: 1, store: { level: 'A2', trial: 'done', name: 'Саша', age: 29, goal: 'w', aim: ['talk'], met: true, theme: 'dark' } });
  await p.evaluate(() => { Cab.open('plan'); }); await sleep(1500);
  const look = async n => console.log(n, JSON.stringify(await p.evaluate(() => { const li = document.querySelector('#ro .on'), r = li.getBoundingClientRect(), n = document.querySelector('#cb-nav').getBoundingClientRect(), e = document.querySelector('#cb-p>.en-p').getBoundingClientRect(); return { key: PlanPage.key, card: [r.top | 0, r.bottom | 0], light: [e.top | 0, e.bottom | 0], nav: n.top | 0, gap: Math.round(n.top - r.bottom), y: scrollY | 0, max: document.documentElement.scrollHeight - innerHeight }; })));
  await look('open');
  const mods = await p.evaluate(() => PlanPage.groups.map(m => m.key));
  for (const m of [mods[3], mods[6], mods[9]]) { await p.evaluate(m => document.querySelector(`#ro .pn[data-m="${m}"] .pn-b`).click(), m); await sleep(1800); await look(m); await p.screenshot({ path: `v/au/gap-${m.replace('#', '')}.png` }); }
  for (const k of ['A2!', 'own']) { const ok = await p.evaluate(k => { const b = document.querySelector(`#ro .ro-r[data-k="${k}"] .ro-b`); if (b) b.click(); return !!b; }, k); await sleep(1800); if (ok) await look(k); else console.log('no', k); }
  console.log('errors', errs.length, errs.slice(0, 2));
  await br.close();
})();
