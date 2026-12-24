// strips of the way from one page to another: node flowstrip.cjs <out> WxH[t] light|dark "today>plan,plan>work,…" [t1,t2,…]
const { launch, sleep, inside } = require('./mock.cjs'), fs = require('fs'), { execFileSync } = require('child_process');
const src = fs.readFileSync('cabn.cjs', 'utf8'), at = Date.now() - 864e5, ST = new Function('at', src.slice(src.indexOf('const ST = '), src.indexOf('const cab = ')) + '; return { FREE, WITH, SHIFT };')(at);
const J = fs.readFileSync('../cf/pv/journal.js', 'utf8').replace("'use strict';", '');
const [, , out, size, th, ways, times = '0,90,180,270,380,520,760'] = process.argv, mm = /^(\d+)x(\d+)(t?)$/.exec(size), [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], T = times.split(',').map(Number);
(async () => {
  const b = await launch(), errs = [], sheets = [];
  const one = async (way, k) => {
    const [from, to] = way.split('>'), ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, colorScheme: th, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(way + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(way + ' ' + m.text().slice(0, 200)); });
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, ...ST[process.env.ST || 'WITH'] }));
    await p.goto('https://9opamine.github.io/'); await p.waitForSelector('.cab.gl', { timeout: 15000 });
    if (!process.env.PLAIN) await p.evaluate(`${J}; { const j = journal(Date.now(), topicOf); S.past = j.past; S.days = j.days; if (j.dict) S.dict = j.dict; save(); }`);
    const go = s => { if (s[0] === '!') return `document.querySelector(${JSON.stringify(s.slice(1))}).click()`; const [a, c = ''] = s.split('/'); return `Cab.open('${a}', '${c}')`; };
    await p.evaluate('typeof Stats === "undefined" ? loadStats() : 1').catch(() => {});
    if (from !== 'today') await p.evaluate(go(from)); await sleep(1700);
    if (process.env.DOWN) { await p.evaluate(y => (Cab.wide ? document.querySelector('#cb-m') : window).scrollTo(0, y), +process.env.DOWN); await sleep(700); }
    const c = await ctx.newCDPSession(p), F = [];
    c.on('Page.screencastFrame', f => { F.push({ t: f.metadata.timestamp * 1000, d: f.data }); c.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
    await c.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
    await sleep(260);
    const t0 = Date.now(); await p.evaluate(go(to)); await sleep(T[T.length - 1] + 300 - (Date.now() - t0));
    await c.send('Page.stopScreencast');
    const files = T.map((t, i) => { const f = F.reduce((a, x) => Math.abs(x.t - t0 - t) < Math.abs(a.t - t0 - t) ? x : a, F[0]), n = `v/fs-${out}-${k}-${i}.jpg`; fs.writeFileSync(n, Buffer.from(f.d, 'base64')); return n; });
    sheets[k] = files; console.log(way, 'frames', F.length); await ctx.close();
  };
  const L = ways.split(',');
  for (let i = 0; i < L.length; i += 2) await Promise.all(L.slice(i, i + 2).map((x, j) => one(x, i + j)));
  await b.close();
  execFileSync('python3', ['-I', '-c', `
from PIL import Image
import sys
o=sys.argv[1]; n=int(sys.argv[2]); H=int(sys.argv[3]); fs=sys.argv[4:]
ims=[Image.open(f) for f in fs]; ims=[i.resize((round(i.width*H/i.height),H)) for i in ims]
a=ims[0].width; r=len(ims)//n
S=Image.new('RGB',(n*(a+8)+8,r*(H+8)+8),(120,120,130))
for i,im in enumerate(ims): S.paste(im,(8+(i%n)*(a+8),8+(i//n)*(H+8)))
S.save(o)
`, `v/fs-${out}.png`, String(T.length), process.env.H || (touch ? '420' : '230'), ...sheets.flat()]);
  console.log(out, 'errors', errs.length, errs.slice(0, 4));
})();
