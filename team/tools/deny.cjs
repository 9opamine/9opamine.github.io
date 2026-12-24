// the microphone is refused, missing, busy, and then allowed: node deny.cjs w390x844t light|dark
const { open, sleep } = require('./mock.cjs');
const mm = /^w(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'light';
(async () => {
  const { b, p, errs } = await open({ w: +mm[1], h: +mm[2], touch: !!mm[3], store: { theme: th } });
  await p.click('.cta [data-act=start]'); await sleep(1500);
  await p.evaluate(() => { window.__gum = navigator.mediaDevices.getUserMedia; });
  for (const [i, n] of ['NotAllowedError', 'NotFoundError', 'NotReadableError', 'NotAllowedError:Permission dismissed', 'NotAllowedError:Permission denied by system', 'TypeError'].entries()) {
    await p.evaluate(n => { navigator.mediaDevices.getUserMedia = () => new Promise((_, no) => setTimeout(() => no(new DOMException(n.split(':')[1] || 'x', n.split(':')[0])), n === 'NotAllowedError' ? 900 : 50)); }, n);
    await p.click('[data-act=gate-mic]'); if (!i) { await sleep(700); await p.screenshot({ path: `D-${process.argv[2]}-${th}-0.png` }); }
    await sleep(1500); await p.screenshot({ path: `D-${process.argv[2]}-${th}-${i + 1}.png` });
    console.log(n, '→', await p.evaluate(() => [Gate.step, document.querySelector('.g-sub').textContent, document.querySelector('[data-act=gate-mic] span').textContent].join(' | ')));
  }
  await p.evaluate(() => { window.__w = window.AudioWorkletNode; delete window.AudioWorkletNode; }); await p.click('[data-act=gate-mic]'); await sleep(500); console.log('old browser →', await p.evaluate(() => document.querySelector('.g-sub').textContent)); await p.evaluate(() => { window.AudioWorkletNode = __w; });
  await p.evaluate(() => { navigator.mediaDevices.getUserMedia = __gum; });
  await p.click('[data-act=gate-mic]'); await p.waitForFunction(() => Gate.step === 'hear', null, { timeout: 9000 }).catch(() => {});
  console.log('allowed →', await p.evaluate(() => Gate.step + ' | ' + document.querySelector('#g-mid h1').textContent)); await sleep(700); await p.screenshot({ path: `D-${process.argv[2]}-${th}-4.png` });
  await p.click('.gate [data-act=home]'); await sleep(900); console.log('home →', await p.evaluate(() => [S.screen, !!Snd.mic, document.querySelectorAll('.g-sun').length].join(' ')), 'errors', errs.length);
  await b.close();
})();
