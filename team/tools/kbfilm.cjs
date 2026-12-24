// what a student sees when the keyboard opens: node kbfilm.cjs out WxH theme mode "selector" [ms,ms,…] [KH]   mode: in new lost code, page:<hash>, js:<code>
const { open, sleep, inside } = require('./mock.cjs'), kb = require('./kbd.js'), { execFileSync } = require('child_process');
(async () => {
  const [out, size, theme = 'dark', mode = 'new', sel = '#ent-p', times = '0,80,160,260,340,420,560,800,1300', KH = '300'] = process.argv.slice(2), [, w, h] = /(\d+)x(\d+)/.exec(size).map(Number), T = times.split(',').map(Number);
  const guest = !/^(page|js):/.test(mode), srv = mode === 'name' ? await require('./accsrv.cjs')({ PREVIEW: '1' }) : null;
  const api = r => { const u = r.request().url(), name = u.split('/api/')[1].split('?')[0]; const a = { hello: { ways: { mail: 1, google: 1 }, work: { c: 'c', bits: 6 } }, password: { err: 'pass' }, code: { ok: 1, wait: 45, letter: { code: '418206' } } }[name] || { err: 'server' }; return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(a) }); };
  const { b, p, errs, ctx } = await open({ w, h, touch: true, dpr: 1, store: { theme }, once: true, guest, api: srv ? srv.api : guest ? api : undefined, init: kb(+KH) });
  if (srv) {
    await p.evaluate(() => ACT.enter(null, 'new')); await p.waitForSelector('#ent-p'); await sleep(400);
    await p.fill('#ent-x', 'sasha@example.com'); await p.fill('#ent-p', 'первый пароль 1'); await p.keyboard.press('Enter'); await p.waitForSelector('.ent-n'); await sleep(900);
    const c = await p.$eval('.ent-n', x => x.dataset.v); await p.evaluate(() => document.querySelector('.otp-x').focus()); await p.keyboard.type(c, { delay: 20 });
    await p.waitForFunction(() => document.querySelector('.ent').dataset.f === 'name', null, { timeout: 15000 }); await sleep(1500); await p.evaluate(() => document.activeElement.blur()); await sleep(900);
  } else if (guest) { await sleep(300); await p.evaluate(m => ACT.enter(null, m === 'code' ? 'new' : m), mode); await p.waitForSelector('#ent-h', { timeout: 9000 }); await sleep(2000); if (mode === 'code') { await p.fill('#ent-x', 'sasha@example.com'); await p.fill('#ent-p', 'синий вечер 7'); await p.click('#ent-go'); await p.waitForSelector('.otp', { timeout: 9000 }); await sleep(2200); await p.evaluate(() => { document.activeElement.blur(); const n = document.querySelector('.ent-n'); if (n) n.remove(); }); await sleep(700); } }
  else if (mode.startsWith('page:')) { await p.evaluate(x => { location.hash = x; }, mode.slice(5)); await sleep(2500); }
  else { await p.evaluate(mode.slice(3)); await sleep(2500); }
  const shots = [], cdp = await ctx.newCDPSession(p), frames = []; let t0 = 0;
  cdp.on('Page.screencastFrame', async f => { frames.push([Date.now(), f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  const log = await p.evaluate(() => { const L = window.__view = []; const f = () => { L.push([Date.now(), visualViewport.offsetTop, visualViewport.height]); requestAnimationFrame(f); }; f(); });
  await p.evaluate(() => { if (typeof Keyb !== 'undefined') Keyb.ios = true; });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 1 });
  await sleep(300); t0 = Date.now(); await p.tap(sel); await sleep(Math.max(...T) + 400);
  await cdp.send('Page.stopScreencast');
  const view = await p.evaluate(() => window.__view), at = ms => view.reduce((a, x) => x[0] <= ms ? x : a, view[0]);
  const fs = require('fs'), dir = `v/kb-${out}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const meta = []; T.forEach((t, i) => { let f = frames[0]; for (const x of frames) if (x[0] <= t0 + t) f = x; const v = at(t0 + t); fs.writeFileSync(`${dir}/${i}.jpg`, Buffer.from(f[1], 'base64')); meta.push([i, t, v[1], v[2]]); });
  fs.writeFileSync(`${dir}/m.json`, JSON.stringify({ w, h, meta }));
  execFileSync('../logo/env/bin/python', ['-I', '-c', `
import json,sys
from PIL import Image,ImageDraw
d=sys.argv[1]; m=json.load(open(d+'/m.json')); w,h=m['w'],m['h']; S=Image.new('RGB',((w+10)*len(m['meta'])+10,h+34),(120,120,130)); D=ImageDraw.Draw(S)
for i,t,top,vh in m['meta']:
    im=Image.open(f'{d}/{i}.jpg').convert('RGB'); im=im.resize((w,int(im.size[1]*w/im.size[0])))
    x=10+i*(w+10); c=im.crop((0,int(top),w,int(top+vh))); S.paste((60,60,64),(x,26,x+w,26+h)); S.paste(c,(x,26)); D.text((x+4,6),f'{t} ms  top {top:.0f} seen {vh:.0f}',fill=(255,255,255))
S.save(d+'.png')`, dir]);
  const st = await p.evaluate(s => { const x = document.querySelector(s), r = x && x.getBoundingClientRect(), v = visualViewport; return { log: window.__kb.log, field: r && [Math.round(r.top - v.offsetTop), Math.round(r.bottom - v.offsetTop)], seen: v.height, low: (document.querySelector('.ent') || { dataset: {} }).dataset.low }; }, sel);
  console.log(out, JSON.stringify(st), 'frames', frames.length, 'errors', errs.length, errs.slice(0, 2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
