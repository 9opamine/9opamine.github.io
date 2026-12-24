// what the page of statistics does under the hand: node sttest.cjs [WxH[t]]
const { launch, sleep, inside } = require('./mock.cjs'), fs = require('fs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2] || '393x695t'), [w, h, touch] = [+mm[1], +mm[2], !!mm[3]];
const J = fs.readFileSync('../cf/pv/journal.js', 'utf8').replace("'use strict';", '');
let ok = 0, bad = 0; const is = (c, t, x = '') => { if (c) ok++; else { bad++; console.log('  FAIL', t, x); } };
(async () => {
  const b = await launch(), errs = [], ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch }), p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await p.addInitScript(o => { if (!localStorage.getItem('live.trial')) for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: 'light', trial: true, level: 'A2', name: 'Саша', aim: 'talk', teacher: 'emma', history: [], dict: [] }));
  await p.goto('https://9opamine.github.io/'); await p.waitForSelector('.cab.gl', { timeout: 15000 });
  await p.evaluate(`${J}; Object.assign(S, journal(Date.now(), topicOf)); S.history = S.past.slice(0, 5).map(x => ({ at: x.at, key: x.key, title: x.t, level: x.lv, min: 48, homework: 'x', teacher: 'emma', words: [], notes: [], log: [], mistakes: [{ said: 'He is teacher', correct: 'He is a teacher.' }] })); save();`);
  const hit = s => touch ? p.tap(s) : p.click(s), n = s => p.evaluate(s => document.querySelectorAll(s).length, s), text = s => p.evaluate(s => (document.querySelector(s) || {}).textContent || '', s);
  // by the menu
  await hit(touch ? '#cb-nav [data-v=stat]' : '#dk [data-v=stat]'); await sleep(1800);
  is(await n('.ss-t') === 5, 'five tiles', await n('.ss-t')); is(await p.evaluate(() => location.hash) === '#stats', 'address', await p.evaluate(() => location.hash));
  is(await p.evaluate(() => document.title.startsWith('Статистика')), 'title');
  is(await n('[data-c=time] .ss-i') === 7, 'week');
  await hit('[data-v="time.m"]'); await sleep(500); is(await n('[data-c=time] .ss-i') === 30, 'month', await n('[data-c=time] .ss-i'));
  await hit('[data-v="time.y"]'); await sleep(900); is(await n('[data-c=time] .ss-i') === 12, 'year'); is(await n('[data-c=time] .ss-c.in') === 1, 'grown again');
  is(/двенадцать/.test(await text('[data-c=time] .ss-v')), 'note of the year', await text('[data-c=time] .ss-v'));
  // the calendar under a finger or a mouse
  await p.evaluate(() => document.querySelector('.ss-d').scrollIntoView({ block: 'center' })); await sleep(1500);
  const cell = await p.evaluate(() => { const c = [...document.querySelectorAll('.ss-d .q4')].pop().getBoundingClientRect(); return [c.left + c.width / 2, c.top + c.height / 2]; });
  if (touch) await p.touchscreen.tap(...cell); else await p.mouse.move(...cell);
  await sleep(500);
  const tip = await p.evaluate(() => { const q = document.querySelector('.ss-q'), r = q.getBoundingClientRect(); return { on: q.hasAttribute('data-on'), t: q.textContent, o: getComputedStyle(q).opacity, l: r.left, r: innerWidth - r.right, top: r.top }; });
  is(tip.on && tip.o === '1' && /мин/.test(tip.t) && tip.l > 0 && tip.r > 0 && tip.top > 0, 'says what the day was', JSON.stringify(tip));
  await p.evaluate(() => (Cab.wide ? document.querySelector('#cb-m') : window).scrollBy(0, 60)); await sleep(400); is(!(await p.evaluate(() => document.querySelector('.ss-q').hasAttribute('data-on'))), 'goes away when the page is moved');
  // keys
  await p.focus('[data-c=map] .ss-c'); await p.keyboard.press('ArrowRight'); await sleep(200); const t1 = await text('.ss-q'); await p.keyboard.press('ArrowDown'); await sleep(200); const t2 = await text('.ss-q');
  is(/A1/.test(t1) && /A2/.test(t2), 'the map by keys', t1 + ' | ' + t2); await p.keyboard.press('Escape'); await sleep(200); is(!(await p.evaluate(() => document.querySelector('.ss-q').hasAttribute('data-on'))), 'Escape');
  // other parts
  await p.evaluate(() => Cab.up()); await sleep(300); await hit('#cb-w [data-sub=skill]'); await sleep(1500);
  is(await n('.ss-t') === 6, 'six tiles of the skills', await n('.ss-t')); is(await p.evaluate(() => location.hash) === '#stats/skill', 'address of the part');
  await p.evaluate(() => document.querySelector('[data-act="ss-m"][data-v=art]').scrollIntoView({ block: 'center' })); await sleep(900); await hit('[data-act="ss-m"][data-v=art]'); await sleep(700);
  is(/He is a teacher/.test(await text('.ss-s .open')), 'examples of a mistake', await text('.ss-s .open'));
  const aim = await text('#cb-go'); await p.evaluate(() => Cab.up()); await sleep(300); await hit('#cb-go'); await sleep(900); is(/упор/i.test(aim) && await p.evaluate(() => S.aim) === 'hear', 'the button changes the aim', aim + ' ' + await p.evaluate(() => S.aim)); is(/Начать урок/.test(await text('#cb-go')), 'and then begins the lesson', await text('#cb-go'));
  await hit('#cb-w [data-sub=task]'); await sleep(1300); is(await n('.ss-t') === 4, 'four tiles of the homework'); await p.evaluate(() => document.querySelector('[data-v="part.l"]').scrollIntoView({ block: 'center' })); await sleep(400); const was = await text('[data-c=part] .ss-s'); await hit('[data-v="part.l"]'); await sleep(500); is(was !== await text('[data-c=part] .ss-s') && /Пропуск/.test(await text('[data-c=part] .ss-s')), 'at home or in the lesson');
  await p.evaluate(() => Cab.up()); await sleep(300); await hit('#cb-w [data-sub=word]'); await sleep(1500); is(await n('.ss-t') === 6, 'six tiles of the words');
  await p.evaluate(() => document.querySelector('.ss-j').scrollIntoView({ block: 'center' })); await sleep(300); await hit('.ss-j'); await sleep(500); is(await n('.ss-y') === 5 && await n('.ss-g') === 0, 'as tables', await n('.ss-y')); await hit('.ss-j'); await sleep(500); is(await n('.ss-g') > 2, 'and back');
  // back and again
  await p.goBack(); await sleep(1500); is(await p.evaluate(() => Cab.s) === 'today', 'back to the first page', await p.evaluate(() => Cab.s + location.hash)); await p.goForward(); await sleep(1500); is(await p.evaluate(() => Cab.s + Stats.tab) === 'statword', 'and forward', await p.evaluate(() => Cab.s + Stats.tab));
  await p.reload(); await p.waitForSelector('.ss-t', { timeout: 12000 }).catch(() => {}); await sleep(900); is(await p.evaluate(() => typeof Stats !== 'undefined' && Stats.tab) === 'word' && await n('.ss-t') === 6, 'after a reload', await p.evaluate(() => S.screen + location.hash));
  // hard words
  await p.evaluate(() => document.querySelector('[data-v=hard]').scrollIntoView({ block: 'center' })); await sleep(500); await hit('[data-v=hard]'); await sleep(2500); is(await p.evaluate(() => S.screen) === 'again', 'the hard words are repeated', await p.evaluate(() => S.screen));
  // the way in from the address without the file being here
  console.log(process.argv[2] || '393x695t', `ok ${ok} FAIL ${bad} errors ${errs.length}`, errs.slice(0, 5)); await b.close();
})();
