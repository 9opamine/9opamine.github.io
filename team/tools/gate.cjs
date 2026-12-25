// the page before the first lesson: node gate.cjs w390x844t dark|light [who]
const { open, sleep } = require('./mock.cjs');
const mm = /^w(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'dark', who = process.argv[4] || 'emma';
(async () => {
  const { b, p, errs } = await open({ w: +mm[1], h: +mm[2], touch: !!mm[3], dpr: +(process.env.DPR || 1), store: { theme: th, teacher: who } });
  const n = `G-${process.argv[2]}-${th}-${who}`;
  await p.click('.cta [data-act=start]');
  await sleep(1900);
  await p.screenshot({ path: n + '-1.png' });
  await p.click('[data-act=gate-mic]');
  await p.waitForFunction(() => Gate.step === 'hear', null, { timeout: 9000 });
  await sleep(900);
  await p.evaluate(() => { window.__t = []; const o = Gate.heard.bind(Gate); Gate.heard = () => { __t.push('heard'); o(); }; __say('m_yes'); });
  await sleep(420);
  await p.screenshot({ path: n + '-2.png' });
  await p.waitForFunction(() => S.L, null, { timeout: 9000 }).catch(() => console.log('no lesson', n));
  for (const [i, ms] of [[3, 150], [4, 250], [5, 300], [6, 300], [7, 1500]]) { await sleep(ms); await p.screenshot({ path: `${n}-${i}.png` }); }
  console.log(n, await p.evaluate(() => ({ t: __t, screen: S.screen, warm: Snd.warm, sun: document.querySelectorAll('.g-sun').length, ready: Live.ready, ear: !!(S.L && S.L.ear) })), errs.slice(0, 4));
  await b.close();
})();
