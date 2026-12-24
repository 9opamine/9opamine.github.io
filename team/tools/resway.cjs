// films of the ways round the results: node resway.cjs <out> lesson|guest|reg WxH[t] light|dark t1,t2,…
// lesson: the end of a lesson -> results; guest: the end of the first lesson -> results; reg: results of the first lesson -> registration
const { open, launch, sleep } = require('./mock.cjs'), { make } = require('./rec.cjs'), fs = require('fs'), { execFileSync } = require('child_process');
const [, , out, kind, size, th, times] = process.argv, [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size).map((x, i) => i && i < 3 ? +x : x), T = times.split(',').map(Number);
const until = async (p, fn, ms = 12000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await p.evaluate(fn); if (v) return v; await sleep(60); } return null; };
(async () => {
  const br = await launch(), guest = kind !== 'lesson', rep = make(guest ? 'trial' : '');
  const { p, errs } = await open({ browser: br, w, h, touch: !!t, dpr: 1, once: true, guest, calm: !!process.env.CALM, store: { theme: th, name: guest ? '' : 'Саша', level: 'A2', trial: !guest, met: !guest, history: kind === 'reg' ? [rep] : [] } });
  await sleep(500);
  if (kind === 'reg') { await p.evaluate(() => openReport(S.history[0], true)); await p.waitForSelector('.cab[data-s=rep]'); await sleep(4200); if (process.env.TAB) { await p.evaluate(x => document.querySelector(`#cb-w [data-sub=${x}]`).click(), process.env.TAB); await sleep(900); } if (process.env.Y) { await p.evaluate(y => scrollTo(0, y), +process.env.Y); await sleep(300); } }
  else {
    await p.evaluate(() => { S.wish = null; startLesson(); });
    await until(p, () => S.L && Live.ready);
    await p.evaluate(() => { __teach('Отлично, на сегодня всё!', {}); });
    await until(p, () => S.L.live); await sleep(3200);
    if (process.env.CARD) { await p.evaluate(() => __tool('show_rule', { title: 'Past Simple', lines: ['I **went** to Turkey last summer.', 'She **didn’t** like coffee.'], example: 'We went there in May.' })); await sleep(2600); }
    await p.evaluate(r => { const L = S.L; L.t0 = Date.now() - r.min * 60000; Object.assign(L, { elapsed: r.min * 60000, summary: r.summary, strengths: r.strengths, focus: r.focus, level: r.level || L.level, homework: r.homework, right: r.right, wrong: r.total - r.right, mistakes: r.mistakes, words: r.words, log: r.log }); }, rep);
  }
  const c = await p.context().newCDPSession(p), F = [];
  c.on('Page.screencastFrame', f => { F.push({ t: f.metadata.timestamp * 1000, d: f.data }); c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await c.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
  await sleep(250);
  const t0 = Date.now();
  await p.evaluate(k => { if (k === 'reg') document.querySelector('#cb-go').click(); else endLesson('time'); }, kind);
  await sleep(T[T.length - 1] + 300);
  await c.send('Page.stopScreencast');
  const files = T.map((t, i) => { const f = F.reduce((a, x) => Math.abs(x.t - t0 - t) < Math.abs(a.t - t0 - t) ? x : a, F[0]), n = `v/rw-${out}-${i}.jpg`; fs.writeFileSync(n, Buffer.from(f.d, 'base64')); return n; });
  console.log(out, kind, size, th, 'frames', F.length, 'errors', errs.length, errs.slice(0, 3), await p.evaluate(() => [S.screen, location.hash, document.querySelectorAll('canvas').length, !!document.querySelector('.cb-out')].join(' ')));
  await br.close();
  execFileSync('python3', ['-I', 'gridsheet.py', `v/rw-${out}.png`, process.env.H || (w > h ? '330' : '560'), ...files]);
})().catch(e => { console.error('FAIL', String(e).slice(0, 700)); process.exit(1); });
