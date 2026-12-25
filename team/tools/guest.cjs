// the way of a guest: results of the first lesson -> registration -> the talk is broken off, goes on, is left with ✕: node guest.cjs WxH[t] light|dark
const { open, sleep } = require('./mock.cjs'), up = require('./accsrv.cjs');
const [size = '390x695t', theme = 'light'] = process.argv.slice(2), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size);
let ok = 0, bad = 0, n = 0; const T = (m, v, x = '') => { v ? ok++ : bad++; console.log(v ? '  ok  ' : '  FAIL', m, v ? '' : typeof x === 'string' ? x : JSON.stringify(x)); };
const rep = { at: Date.now(), key: 'trial', title: 'Пробный урок', trial: true, level: 'A2', strengths: 'Ты свободно рассказываешь о себе и ==не боишься говорить==.', focus: ['Прошедшее время', 'Артикли'], teacher: 'emma', min: 10, len: 10, summary: '', homework: '', next: '', notes: [], facts: ['Работает дизайнером'], added: [], talk: 60, astray: 0, parked: [], pics: [], right: 6, total: 8, v: 3, up: null,
  mistakes: [{ said: 'I go to Turkey last summer', correct: 'I went to Turkey last summer.', note: 'Прошлое лето уже закончилось' }], words: [{ en: 'trip', ru: 'поездка' }], how: {}, log: [{ r: 't', x: 'Hi! What is your name?' }, { r: 's', x: 'My name is Sasha' }] };
(async () => {
  const srv = await up({ PREVIEW: '1' });
  const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: 1, once: true, guest: true, api: srv.api, store: { theme, trial: true, level: 'A2', teacher: 'emma', name: 'Саша', history: [rep] } });
  p.setDefaultTimeout(9000);
  const tap = s => t ? p.tap(s) : p.click(s), ev = (f, a) => p.evaluate(f, a), shot = m => p.screenshot({ path: `v/gu-${size}${theme[0]}-${++n}-${m}.png` });
  await ev(() => { openReport(S.history[0], true); }); await p.waitForSelector('.cab[data-s=rep]'); await sleep(2600); await shot('report');
  T('results of the first lesson have one step', await ev(() => !!document.querySelector('#cb-go') && !document.querySelector('#cb-two') && !document.querySelector('#cb-nav') && !document.querySelector('.dock')), await ev(() => document.querySelector('#cb-b').textContent));
  await tap('#cb-go'); await p.waitForSelector('#ent-p'); await sleep(1500); await shot('sign');
  T('it opens the registration', await ev(() => /создать|регистр|аккаунт|сохран/i.test(document.querySelector('.ent').textContent)));
  await tap('.en-x'); await sleep(1500); T('✕ returns to the results', await ev(() => S.screen === 'report' && !!document.querySelector('.cab[data-s=rep]')), await ev(() => S.screen)); await shot('back');
  await ev(() => ACT.enter(null, 'new')); await p.waitForSelector('#ent-p'); await sleep(600);
  await p.fill('#ent-x', 'sasha@example.com'); await p.fill('#ent-p', 'первый пароль 1'); await p.keyboard.press('Enter'); await p.waitForSelector('.ent-n'); await sleep(900);
  const c = await p.$eval('.ent-n', x => x.dataset.v); await ev(() => document.querySelector('.otp-x').focus()); await p.keyboard.type(c, { delay: 20 });
  await p.waitForFunction(() => document.querySelector('.ent').dataset.f === 'hi', null, { timeout: 12000 }); await sleep(2600); await tap('#ent-go');
  await p.waitForFunction(() => Meet.list[Meet.i] === 'age' && document.querySelector('.ent').dataset.f === 'age' && !document.querySelector('.en-old')); await sleep(900); await tap('#ent-go');
  await p.waitForFunction(() => Meet.list[Meet.i] === 'goal' && document.querySelector('.ent').dataset.f === 'list' && !document.querySelector('.en-old')); await sleep(900);
  await tap('[data-act=qa-pick][data-v=w]'); await sleep(500); await tap('#ent-go');
  await p.waitForFunction(() => Meet.list[Meet.i] === 'aim'); await sleep(1500); await shot('aim');
  await p.reload(); await p.waitForFunction(() => document.querySelector('.ent') || document.querySelector('.cab'), null, { timeout: 12000 }); await sleep(2500); await shot('reload');
  T('after a reload the talk goes on', await ev(() => !!document.querySelector('.ent') && typeof Meet !== 'undefined' && Meet.on), await ev(() => [S.screen, location.hash, S.met, S.goal]));
  T('what is answered is not asked again', await ev(() => !Meet.list.includes('goal') && Meet.list.includes('aim')), await ev(() => typeof Meet === 'undefined' ? '' : Meet.list));
  if (await ev(() => document.querySelector('.ent').dataset.f === 'hi')) { await sleep(1500); await tap('#ent-go'); await sleep(2200); }
  await shot('goes-on');
  await tap('.en-x'); await p.waitForFunction(() => document.querySelector('.cab')); await sleep(2200); await shot('home');
  T('✕ leaves the talk for the first page', await ev(() => S.met === true && S.goal === 'w' && !document.querySelector('.ent')), await ev(() => [S.met, S.goal, !!document.querySelector('.ent')]));
  T('the first lesson is kept', await ev(() => S.history.length === 1 && S.history[0].trial && S.level === 'A2'), await ev(() => [S.history.length, S.level]));
  await sleep(1500);
  const got = await ev(async () => { const r = await Acc.call('sync', { since: 0, put: [] }); return (r.items || r.got || []).map(x => [x[0], x[1], x[0] === 'pref' ? x[2] : '']); });
  T('level and answers are on the server', got.some(x => x[1] === 'goal' && x[2] === 'w') && got.some(x => x[1] === 'met' && x[2] === true), got.slice(0, 20));
  console.log('  on the server:', [...new Set(got.map(x => x[0]))].join(' '), '| level', JSON.stringify((got.find(x => x[1] === 'level') || [])[2]));
  await p.reload(); await p.waitForFunction(() => document.querySelector('.cab'), null, { timeout: 12000 }); await sleep(1500);
  T('the next visit opens the first page', await ev(() => S.screen === 'home' && !document.querySelector('.ent')));
  console.log(size, theme, 'page errors', errs.length, errs.slice(0, 3), '| ok', ok, 'bad', bad);
  await b.close(); await srv.mf.dispose();
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
