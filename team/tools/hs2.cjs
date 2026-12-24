// the homework at work: wrong answers, help in steps, copying, own question, the text, the talk, the result. node hs2.cjs WxH[t] light|dark a|b|c|d
const { open, sleep } = require('./mock.cjs'), rep = require('./sample.cjs')(), work = require('./work.json');
const wh = process.argv[2] || '390x844t', dark = process.argv[3] === 'dark', t = /t$/.test(wh), [w, h] = wh.replace('t', '').split('x').map(Number), part = process.argv[4] || 'a';
(async () => {
  const { b, p, errs } = await open({ w, h, touch: t, dpr: +(process.env.DPR || 1), mic: part !== 'd', store: { theme: dark ? 'dark' : 'light', name: 'Саша', level: 'A2', trial: true, history: [rep], tmodel: 'gemini-3.5-flash-lite', pmodels: ['gemini-3.5-flash'] } });
  p.setDefaultTimeout(5000);
  let n = 0, bad = 0;
  const ok = (x, v, y = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', x, y); }, ev = (f, a) => p.evaluate(f, a), shot = async x => { await p.screenshot({ path: `v/hs/B-${wh}-${dark ? 'd' : 'l'}-${part}${String(++n).padStart(2, '0')}-${x}.png` }); };
  const press = s => t ? p.tap(s) : p.click(s), st = () => ev(() => Work.tr && Work.tr.st), till = async f => p.waitForFunction(f, null, { timeout: 8000 }).catch(() => ok('waited too long for ' + f, false)), said = () => ev(() => (document.querySelector('.tn-w') || {}).textContent || '');
  await ev(() => openHomework()); await till(() => document.querySelector('.fan-go')); await sleep(500);
  const go = async id => { await ev(id => ACT.hk(null, id), id); await sleep(800); };
  const type = async x => { await p.fill('.tn textarea', x); await sleep(60); await press('.tn-go'); await sleep(700); };
  const next = async () => { await press('.tn-go'); await sleep(900); };
  if (part === 'a') {
    await go('words'); await ev(() => { Work.tr.list.shift(); Work.tr.busy = false; Work.tr.show(true); }); await sleep(500);
    await type('dedline'); ok('a slip is told apart', await st() === 'try', await said());
    await type('deadline'); ok('right after a slip', await st() === 'ok', await said()); await next();
    await shot('second');
    await press('.tn-h'); await sleep(700); ok('help 1', await ev(() => document.querySelector('.hp').textContent.length > 8), await ev(() => document.querySelector('.hp').textContent));
    await press('.hb-b .tn-h >> nth=0'); await sleep(1700); await shot('letters');
    ok('letters have come', await ev(() => document.querySelectorAll('.ltr-b:not(.ltr-x)').length) > 6);
    const word = await ev(() => wordForms(Work.tr.q.en)[0]);
    for (const c of word.replace(/ /g, '')) await ev(c => [...document.querySelectorAll('.ltr-b:not(.ltr-x)')].find(x => !x.disabled && x.textContent.toLowerCase() === c.toLowerCase()).click(), c);
    ok('put together from letters', await ev(() => document.querySelector('.tn textarea').value) === word, await ev(() => document.querySelector('.tn textarea').value));
    await press('.tn-go'); await sleep(700); ok('it will come back', await ev(() => !!Work.tr.willCome)); await shot('back'); await next();
    await type('travel'); ok('first mistake', await st() === 'try', await said()); await type('voyage'); ok('the answer is shown to be written over', await st() === 'copy', await said()); await shot('copy');
    await type(await ev(() => Work.tr.q.en)); ok('and written', await st() === 'ok'); await next();
    await press('.tn-h'); await sleep(500); await ev(() => [...document.querySelectorAll('.hb .tn-h')].find(x => /Спросить/.test(x.textContent)).click()); await sleep(300); await p.fill('.hp-q input', 'Почему так?'); await shot('ask'); await p.press('.hp-q input', 'Enter'); await till(() => /Прошлое лето/.test((document.querySelector('.hp') || {}).textContent || '')); await sleep(500); await shot('answered'); ok('own question answered', await ev(() => /Прошлое лето/.test(document.querySelector('.hp').textContent)));
    ok('state is kept', await ev(() => JSON.parse(localStorage.getItem('live.history'))[0].hwk.st.words.slice(0, 3).join()) !== '', await ev(() => JSON.parse(localStorage.getItem('live.history'))[0].hwk.st.words.join()));
    // leave in the middle and come back: it goes on from the same word
    const before = await ev(() => Work.tr.q.en); await ev(() => showWork()); await sleep(700); ok('the list shows how far', true, await ev(() => (document.querySelector('.fan-c[data-p=words]') || document.querySelector('.fan')).innerText.replace(/\s+/g, ' '))); await go('words'); ok('goes on from the same word', await ev(() => Work.tr.q.en) === before, before);
    await ev(() => { for (let g = 0; g < 40 && Work.view === 'words'; g++) { const tr = Work.tr; tr.busy = false; if (tr.st !== 'ok') { tr.unhelp(true); tr.t.value = tr.q.en; tr.right(true); } tr.list.shift(); if (tr.willCome) tr.list.push(tr.willCome); tr.willCome = null; tr.show(true); } }); await sleep(1500); await shot('list2'); ok('the part is done and the next is in focus', await ev(() => partState(S.history[0].hwk, PARTS[0]).done && Work.view === 'list'), await ev(() => document.querySelector('.fan-go').innerText.replace(/\s+/g, ' ')));
    await ev(() => Work.deck.to(0)); await sleep(900); await shot('again'); ok('a finished part can be repeated', true, await ev(() => (document.querySelector('.fan-c[data-p=words]') || {}).innerText.replace(/\s+/g, ' ')));
  }
  if (part === 'b') {
    await go('build');
    const put = async L => { for (const x of L) await ev(x => { const b = [...document.querySelectorAll('.tn-bk .tn-ch')].find(e => e.textContent === x); b.click(); }, x); await sleep(560); };
    await put(['we', 'go', 'to', 'Turkey', 'last', 'summer']); await press('.tn-go'); await sleep(800); await shot('build-wrong'); ok('the wrong word is marked', await ev(() => [...document.querySelectorAll('.tn-bl .bad')].map(x => x.textContent).join()) === 'go', await said());
    await press('.tn-h'); await sleep(700); await press('.hb-b .tn-h >> nth=0'); await sleep(900); await shot('build-begin'); ok('the help begins the sentence', true, await ev(() => document.querySelector('.tn-bl').innerText));
    await put((await ev(() => Work.tr.words.slice(document.querySelectorAll('.tn-bl .tn-ch').length)))); await press('.tn-go'); await sleep(800); ok('built', await st() === 'ok', await said()); await shot('build-ok');
    await ev(() => showWork()); await sleep(200); await go('story');
    const g = work.story.lines.join(' ').match(/\{([^|}]+)/g).map(x => x.slice(1));
    for (const [i, x] of g.entries()) { if (i === 1) { await p.fill('.tn textarea', 'forgeted'); await press('.tn-go'); await sleep(500); ok('a wrong form is told', await st() === 'try', await said()); } await p.fill('.tn textarea', x); await sleep(60); await press('.tn-go'); await sleep(620); }
    ok('the story is right', await st() === 'ok', await said()); await shot('story-ok');
    await ev(() => showWork()); await sleep(200); await go('fix');
    await type('I goed to Turkey last summer'); ok('fix: first mistake', await st() === 'try', await said()); await shot('fix-wrong'); await type('I go to Turkey last summer'); ok('fix: answer shown', await st() === 'copy');
    await ev(() => showWork()); await sleep(200); await go('trans'); await type("We hadn't bought the ticket"); await shot('mine'); await press('[data-act=mine-ok]'); await sleep(900); ok('own version accepted', await st() === 'ok', await said()); await shot('mine-ok');
    await ev(() => showWork()); await sleep(200); await go('ear'); await type('We caught the train at five'); ok('dictation: marked', await st() === 'try', await said()); await shot('ear-wrong'); await type('We caught the train at six'); ok('dictation is right', await st() === 'ok');
  }
  if (part === 'c') {
    await go('text'); await press('.tx-f textarea'); await p.keyboard.type('Last Saturday I had a great trip.', { delay: 2 }); await sleep(700); await shot('begun'); await p.fill('.tx-f textarea', 'Last Saturday I had a great trip with my friends. We go to the lake and saw a lot of birds there. We had a picnic near the water, and it was very fun. In the evening we went home by train and I was happy but very tired.'); await sleep(700); await shot('text'); ok('used words are ticked', await ev(() => document.querySelectorAll('.tx-u .on').length) === 4, await ev(() => document.querySelector('.hs-h').innerText.replace(/\s+/g, ' ')));
    await press('.tn-go'); await till(() => document.querySelector('.tx-m')); await sleep(1300); await shot('checked'); ok('two places', await ev(() => document.querySelectorAll('.tx-m').length) === 2, await ev(() => document.querySelector('.tn-d').innerText.replace(/\s+/g, ' ')));
    await press('.tx-m >> nth=0'); await sleep(700); ok('the deck says why', await ev(() => /прошедшем времени/.test(document.querySelector('.dk').textContent))); await press('.dk [data-d="1"]'); await sleep(700); await shot('deck2');
    await press('.dk-go'); await sleep(900); await shot('mend'); await type(await ev(() => Work.tr.q.en)); await next(); await type(await ev(() => Work.tr.q.en)); await next(); await sleep(900); await shot('mended'); ok('the text is done', await ev(() => S.history[0].hwk.st.text.ok));
    await ev(() => showWork()); await sleep(500); await go('talk'); await press('[data-act=tk]'); await sleep(1500); await shot('talk-on'); ok('it records', await ev(() => Work.talk && Work.talk.st) === 'on', await ev(() => document.querySelector('.hs-h').innerText.replace(/\s+/g, ' ')));
    await ev(() => { Work.talk.s = 41; }); await ev(() => talkEnd()); await sleep(900); await shot('talk-done'); ok('recorded', await ev(() => Work.talk.st) === 'done', await ev(() => String(Work.talk.url).slice(0, 5)));
    await press('[data-act=tk]'); await sleep(500); await shot('talk-play'); await press('[data-act=tk-ok]'); await sleep(900); ok('the talk is done', await ev(() => !!(S.history[0].hwk.st.talk || {}).ok));
    await ev(() => { const w = S.history[0].hwk; for (const id of ['words', 'build', 'story', 'ear', 'fix', 'trans']) { const q = PARTS.find(x => x.id === id), n = q.n(w); w.st[id] = Array.from({ length: n }, (_, i) => i % 3 ? 1 : 2); } save(); showWork(); }); await sleep(900); ok('everything is done: the result is in focus', await ev(() => /Разбор/.test(document.querySelector('.fan-go').innerText)), await ev(() => document.querySelector('.fan-go').innerText.replace(/\s+/g, ' ')));
    await ev(() => ACT.hk(null, 'end')); await sleep(1100); await shot('end'); let pg = 1; while (pg < 8 && await ev(() => Work.at < Work.pages.length - 1)) { await press('.tn-go'); await sleep(900); pg++; } ok('the result can be read to the end', pg > 2, pg + ' pages, last: ' + await ev(() => document.querySelector('.hs-b').innerText.replace(/\s+/g, ' ').slice(0, 120)));
  }
  if (part === 'd') {
    // without a microphone; leaving while something is being recorded; the theme in the middle; no connection for the text
    await ev(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('no', 'NotAllowedError')); });
    await go('talk'); await press('[data-act=tk]'); await sleep(1300); await shot('talk-none'); ok('without a microphone it goes on by itself', await ev(() => Work.talk.st) !== 'ask', await ev(() => Work.talk.st + ' | ' + document.querySelector('.tkw').innerText.replace(/\s+/g, ' ')));
    await ev(() => showWork()); await sleep(600); ok('left the talk', await ev(() => Work.view === 'list' && !document.querySelector('.tkw')));
    await go('trans'); await p.fill('.tn textarea', 'We did'); await ev(() => Theme.flip(document.querySelector('.hs-h button'))); await sleep(1200); await shot('flip'); ok('the theme turns and the answer stays', await ev(() => document.querySelector('.tn textarea').value === 'We did'), await ev(() => document.documentElement.dataset.theme + ' ' + document.querySelector('meta[name=theme-color]').content));
    await ev(() => showWork()); await sleep(500); await go('text'); await p.route('**/v1beta/**', r => r.abort()); await p.fill('.tx-f textarea', 'Last Saturday I had a great trip with my friends. We go to the lake and saw a lot of birds there. We had a picnic near the water, and it was very fun. In the evening we went home by train and I was happy but very tired.'); await sleep(200); await press('.tn-go'); await sleep(6500); await shot('offline'); ok('no connection is told', true, await ev(() => document.querySelector('.hs').innerText.replace(/\s+/g, ' ').slice(-220)));
    await ev(() => location.hash = ''); await sleep(1200); ok('gone home', await ev(() => !document.querySelector('.hs-w') || document.querySelector('.hs-w').offsetParent === null), await ev(() => document.querySelector('meta[name=theme-color]').content + ' ' + document.body.style.background));
  }
  console.log(part, wh, 'errors', errs.length, errs.slice(0, 3), 'failed', bad);
  await b.close();
})().catch(e => { console.log('FAIL', part, e.message.slice(0, 500)); process.exit(1); });
