// what the light of the teacher does during a lesson (orb-show.js): node show.cjs [WxH[t]]
const { open, sleep } = require('./mock.cjs');
const [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(process.argv[2] || '1440x900');
let ok = 0, bad = 0; const T = (n, v, x = '') => { v ? ok++ : bad++; console.log(v ? '  ok  ' : '  FAIL', n, v ? '' : JSON.stringify(x)); };
(async () => {
  const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, store: { met: true, name: 'Саша', level: 'A2', trial: { at: Date.now() - 864e5, lv: 'A2' }, theme: 'light' } });
  await p.evaluate(() => loadScript('orb-show.js')); await sleep(900);
  T('the words', await p.evaluate(() => { const f = (x, i) => Show.thing(x.split(' ').map(x => ({ x })), i); return f('by plane.', 1) === 'plane' && f('to book a', 1) === '' && f('a book.', 1) === 'book' && f('который час', 0) === '' && f('Самолёт летит', 0) === 'plane' && f('на дерево', 1) === 'tree' && f('в деревне', 1) === '' && f('я дома', 1) === '' && f('большой дом,', 1) === 'house' && f('the present simple', 1) === 'gift'; }));
  await p.evaluate(() => { const c = document.querySelector('.cab'); document.querySelector('#cb-go').click(); }); await sleep(1500); await p.evaluate(() => { if (S.screen === 'gate') startLesson(); });
  await p.waitForFunction(() => S.L && Live.ready, null, { timeout: 15000 }); await p.waitForFunction(() => S.L.orb && S.L.orb.ready && !S.L.orb.plain(), null, { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => { const o = S.L.orb, f = o.mood.bind(o); window.M = []; o.mood = (n, s, on) => { M.push([Date.now(), n || '-']); return f(n, s, on); }; Object.defineProperty(document.querySelector('.call').dataset, '_', { value: 1 }); });
  const clear = () => p.evaluate(() => { const L = S.L; L.view = []; L.front = L.peek = L.on = null; paintBoard(); }), M = () => p.evaluate(() => M.splice(0).map(x => x[1])), say = async (x, ms) => { await clear(); await p.evaluate(x => { __teach(x); }, x); await sleep(ms); }, card = () => p.evaluate(() => document.querySelector('.call').dataset.card);
  T('the bodies of a strong device', await p.evaluate(() => !S.L.orb.plain()), await p.evaluate(() => [Eco.on, S.L.orb.solid]));
  await say('Hello! Today we talk about your last holiday together.', 5200); let m = await M(); T('it greets once', new Set(m.filter(x => x !== '-')).size === 1 && m[0] === 'joy', [m, await card()]);
  await say('So you went there by plane, and it was a long way.', 2300); m = await M(); T('the word «plane» is seen', m.includes('plane'), m); await p.screenshot({ path: `v/show-plane-${w}.png` });
  await sleep(3500); T('and then it is a ball again', await p.evaluate(() => !S.L.orb.feel), await p.evaluate(() => S.L.orb.feel)); await M();
  await sleep(2600); await say('The plane again, and the plane once more, and one more plane.', 4500); m = await M(); T('the same thing does not come again soon', !m.includes('plane'), m);
  await sleep(8500); m = await M(); T('the student thinks: it looks about', m.includes('curious'), m);
  await say('Wow! That is a story I will remember for a long time.', 3500); m = await M(); T('wonder at a story', m.includes('wow'), m);
  await p.evaluate(() => { S.L.show.was = {}; S.L.show.thing = -1e9; }); await say('Look, there is a cat on the tree and the moon over it.', 2300); await p.evaluate(() => { S.L.ptt = true; }); await sleep(500); m = await M(); const f = await p.evaluate(() => S.L.orb.feel); await p.evaluate(() => { S.L.ptt = false; }); T('the student speaks: a ball at once', m.length > 0 && !f, [m, f]);
  await sleep(5000); await M(); await p.evaluate(() => cheer('ok')); await sleep(400); m = await M(); T('glad of a right answer', m.length === 1, m);
  await sleep(3000); await p.evaluate(() => { S.L.show.was = {}; S.L.show.thing = S.L.show.tone = -1e9; __teach('Oh, that was hard, I am so sorry.'); S.L.turn.tone = 'sympathetic'; }); await sleep(1500); await p.evaluate(() => { if (S.L.turn) S.L.turn.tone = 'sympathetic'; }); await sleep(900); m = await M(); T('the tone the teacher has chosen', m.includes('sad'), m);
  await sleep(4000); await p.evaluate(() => __tool('show_card', { card: 'words' })); await sleep(900); if (await card() !== 'true') await p.evaluate(() => { show(S.L, { k: 'words', words: [{ en: 'house', ru: 'дом' }] }); }); await sleep(900); await M(); const under = await card(); await p.evaluate(() => { S.L.show.was = {}; S.L.show.thing = -1e9; __teach('The house and the cat are here.'); }); await sleep(3500); m = await M(); T('under a card it stays as it is', under === 'true' && !m.some(x => x !== '-'), [under, m]);
  console.log(w, 'errors', errs.length, errs.slice(0, 3), 'ok', ok, 'bad', bad); await b.close();
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
