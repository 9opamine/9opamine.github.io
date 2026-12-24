// a restless visitor: presses everything that can be pressed, goes back, turns the phone, writes nonsense, and looks whether the page is still whole
// node monkey.cjs <seed> <WxH[t]> light|dark [seconds] [guest|student|lesson] [start hash]     env V=1 every step
const { open, launch, sleep } = require('./mock.cjs'), fs = require('fs');
const [seed0, size, th = 'light', secs = '50', who = 'student', hash = ''] = process.argv.slice(2), mm = /^(\d+)x(\d+)(t?)$/.exec(size), [w, h, touch] = [+mm[1], +mm[2], !!mm[3]];
let s = (+seed0 * 7919 + 13) % 2147483647; const R = () => (s = s * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(R() * a.length)];
const J = fs.readFileSync('../cf/pv/journal.js', 'utf8').replace("'use strict';", ''), AUDIT = require('./audit.js');
const ST = { trial: true, level: 'A2', name: 'Саша', goal: 'w', aim: 'talk', age: 29, likes: ['film'], teacher: 'emma', dict: [], history: [], met: true, theme: th };
const KEYS = ['words', 'build', 'story', 'ear', 'fix', 'trans', 'text', 'talk'];
const PACK = fs.existsSync('./pack.json') ? require('./pack.json') : undefined;
(async () => {
  const b = await launch(), o = { browser: b, w, h, touch, store: who === 'guest' ? { theme: th } : ST, guest: who === 'guest', once: true, pack: PACK, work: require('./work.json') };
  const { p, errs, ctx } = await open(o), log = [], bad = [], tag = `m${seed0}-${w}${th[0]}-${who}`, seenBad = new Set();
  p.on('dialog', d => d.dismiss()); p.on('requestfailed', () => {});
  await sleep(900);
  if (who !== 'guest') await p.evaluate(`${J}; { const j = journal(Date.now(), topicOf); Object.assign(S, j); S.history = [{ at: Date.now() - 864e5, key: 'A2.past', title: 'Past Simple', level: 'A2', min: 50, sec: 3000, homework: 'x', teacher: 'emma', words: [{ en: 'suitcase', ru: 'чемодан' }, { en: 'to pack', ru: 'собирать вещи' }], mistakes: [{ said: 'I goed home', correct: 'I went home', why: 'Go – неправильный глагол.' }], right: 9, total: 11, summary: 'Ты рассказал о поездке.', strengths: 'Хорошо строишь вопросы.' }]; save(); Cab.go('today', true); }`);
  if (hash) await p.evaluate(x => { location.hash = x; Nav.route(); }, hash);
  await sleep(1200);
  const note = async (why, more) => { const k = why.replace(/\d+/g, '#').slice(0, 110); if (seenBad.has(k)) return; seenBad.add(k); const f = `v/au/${tag}-${bad.length}.png`; await p.screenshot({ path: f }).catch(() => {}); bad.push(`${why}\n      after: ${log.slice(-6).join(' → ')}\n      ${f}`); };
  let nerr = 0, turned = false; const t0 = Date.now();
  for (let i = 0; Date.now() - t0 < +secs * 1000; i++) {
    const r = R(); let did = '';
    try {
      if (r < 0.74) {
        const list = await p.evaluate(() => { window.__E = [...document.querySelectorAll('button,a[href],input:not([type=hidden]),textarea,[role=button],[data-act]')].filter(e => { if (e.closest('[inert]') || e.disabled) return false; const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) return false; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 1 || y < 1 || x > innerWidth - 1 || y > innerHeight - 1) return false; const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)); }); return window.__E.map(e => (e.getAttribute('aria-label') || e.innerText || e.value || e.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 26) + '|' + (e.dataset.act || e.tagName)); });
        if (!list.length) did = 'nothing to press'; else {
          // the way out of the site and what only makes noise is pressed less often
          let k = Math.floor(R() * list.length); for (let q = 0; q < 3 && /\|(theme|soc|top|sf-out|wipe)/.test(list[k]); q++) k = Math.floor(R() * list.length);
          const at = await p.evaluate(k => { const r = window.__E[k].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, k); did = 'press ' + list[k];
          if (touch) await p.touchscreen.tap(at[0], at[1]); else await p.mouse.click(at[0], at[1]);
        }
      } else if (r < 0.83) { const d = (R() - 0.35) * h * 1.6; did = 'scroll ' + Math.round(d); await p.mouse.move(w / 2, h / 2); await p.mouse.wheel(0, d); }
      else if (r < 0.89) { did = 'back'; await p.evaluate(() => history.back()); }
      else if (r < 0.905) { did = 'forward'; await p.evaluate(() => history.forward()); }
      else if (r < 0.935) { did = 'Escape'; await p.keyboard.press('Escape'); }
      else if (r < 0.98) { const x = pick(['went', 'I have been there', 'яблоко', 'a', '123', 'привет, как дела? '.repeat(6)]); did = 'type ' + x.slice(0, 12); const f = await p.evaluate(() => { const e = document.activeElement; return !!e && /INPUT|TEXTAREA/.test(e.tagName); }); if (f) { await p.keyboard.type(x); if (R() < 0.6) await p.keyboard.press('Enter'); } else did += ' (no field)'; }
      else if (r < 0.99) { did = 'turn'; turned = !turned; await p.setViewportSize(turned ? { width: touch ? Math.round(h * 1.22) : Math.round(w * 0.6), height: touch ? 283 : h } : { width: w, height: h }); }
      else { did = 'reload'; await p.reload(); await sleep(900); }
      if (who === 'lesson' || await p.evaluate(() => !!(S.L && !S.L.ended))) { if (R() < 0.5) { const y = pick([`__teach('So, tell me about your last weekend. What did you do?')`, `__tool('next_step')`, `__tool('show_card', { card: 'rule' })`, `__tool('show_task', {})`, `__tool('show_theory', {})`, `__say('m_ok')`, `__tool('show_words', { words: [{ en: 'suitcase', ru: 'чемодан' }] })`, `__tool('check', { correct: true, said: 'yes' })`]); did += ' + ' + y.slice(0, 24); await p.evaluate(`try { ${y} } catch (e) { if (!/push|null/.test(e.message)) throw e; }`); } }
    } catch (e) { did += ' !' + e.message.split('\n')[0].slice(0, 90); }
    log.push(did); if (process.env.V) console.log(((Date.now() - t0) / 1000).toFixed(1), did);
    await sleep(R() < 0.3 ? 30 + R() * 90 : 200 + R() * 500);
    if (errs.length > nerr) { await note('PAGE ERROR ' + errs[errs.length - 1].slice(0, 200)); nerr = errs.length; }
    if (i % 4 === 3) {
      await sleep(1500);
      const v = await p.evaluate(() => {
        const out = [], vis = e => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.1) return false; } return true; };
        const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n = 0; while (tw.nextNode() && n < 6) { const x = tw.currentNode; if (!x.data.trim() || !x.parentElement || /SCRIPT|STYLE/.test(x.parentElement.tagName)) continue; const g = document.createRange(); g.selectNodeContents(x); const r = g.getBoundingClientRect(); if (r.width > 2 && r.bottom > 0 && r.top < innerHeight && vis(x.parentElement)) n++; }
        if (n < (S.screen === 'call' ? 1 : 3)) out.push('EMPTY SCREEN ' + S.screen + ' ' + location.hash);
        if (document.querySelectorAll('.cab').length > 1) out.push('TWO FRAMES');
        for (const c of ['cb-old', 'cb-out', 'cb-fly']) if (document.querySelector('.' + c) && document.querySelector('.' + c)._t0 && Date.now() - document.querySelector('.' + c)._t0 > 3000) out.push('LEFT OVER ' + c); else if (document.querySelector('.' + c)) document.querySelector('.' + c)._t0 = Date.now();
        const h = location.hash, P = Nav.paths[S.screen]; if (P !== undefined && !(P ? h.startsWith(P) : /^(#today|#?)$/.test(h) || !h)) out.push('ADDRESS ' + S.screen + ' ' + h);
        const veil = [...document.querySelectorAll('#veil,.veil,dialog[open],[role=dialog]')].some(e => !e.hidden && vis(e)), app = document.querySelector('#app');
        if (!veil && app && app.inert) out.push('DEAD PAGE (inert) ' + S.screen);
        if (!veil && !(S.L && !S.L.ended) && /hidden|clip/.test(getComputedStyle(document.body).overflowY) && document.body.scrollHeight > innerHeight + 40 && !document.querySelector('.cab[data-w]')) out.push('LOCKED SCROLL ' + S.screen);
        return out;
      }).catch(e => ['CHECK ' + e.message.slice(0, 120)]);
      for (const x of v) await note(x);
      if (!process.env.NOAUD) for (const x of await p.evaluate(AUDIT).catch(() => [])) if (/^(COVERED|PAGE|RAW|OVER|OUTSIDE|NAMELESS|NO PICTURE)/.test(x)) await note(x + '  @' + await p.evaluate(() => S.screen + ' ' + location.hash).catch(() => ''));
      if (await p.evaluate(() => !location.host.includes('9opamine')).catch(() => true)) { await p.goto('https://9opamine.github.io/'); await sleep(900); log.push('came back'); }
    }
  }
  console.log(`${tag}: ${log.length} steps, page errors ${errs.length}, found ${bad.length}`); bad.forEach((x, i) => console.log(`  ${i}. ${x}`));
  await b.close();
})();
