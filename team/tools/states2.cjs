module.exports = ({ test, toDemo, task, sleep, w, h, all }) => {
  const three = async p => { await toDemo(p); await task(p, 3); await p.evaluate(() => talk([['t', 'А здесь правильных ответов несколько. Какие подходят?']])); await sleep(700); };
  const tap = (p, ...x) => p.evaluate(async x => { for (const i of x) document.querySelectorAll('#b-view .slide:last-child .opt')[i].click(); }, x);
  // a cat under a table, drawn with the mouse
  const strokes = async (p, sel = '.pd-s') => {
    const b = await (await p.$(sel)).boundingBox(), X = b.x + b.width / 2, Y = b.y + b.height / 2 - 14, u = Math.min(b.width, b.height * 1.2) / 300;
    const go = async pts => { await p.mouse.move(X + pts[0][0] * u, Y + pts[0][1] * u); await p.mouse.down(); for (const [x, y] of pts.slice(1)) await p.mouse.move(X + x * u, Y + y * u); await p.mouse.up(); };
    const arc = (cx, cy, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
    await go([[-120, -42], [-60, -45], [0, -43], [60, -46], [122, -42]]);
    await go([[-104, -42], [-106, 20], [-104, 84]]);
    await go([[106, -42], [105, 20], [108, 84]]);
    await p.click('.pen:nth-child(2)');
    await go(arc(-6, 52, 44, 26, 0.3, 6.5, 22));
    await go(arc(-52, 34, 19, 17, 0, 6.4, 16));
    await go([[-68, 24], [-70, 8], [-56, 17]]);
    await go([[-46, 17], [-36, 8], [-35, 25]]);
    await go([[38, 50], [58, 40], [62, 22], [52, 14]]);
    await p.click('.pen:nth-child(4)');
    await go([[-90, 86], [-20, 88], [90, 85]]);
    await p.click('.pen:nth-child(1)');
    await go([[-58, 32], [-54, 35], [-50, 32]]);
  };
  const demoDraw = p => p.evaluate(() => { const L = S.L; L.tasks[3] = { k: 'draw', p: 'A cat is sleeping under the table.', o: [], a: 'a table and a cat lying under it', h: '' }; __tool('show_task', { number: 4 }); run(); talk([['t', 'А теперь нарисуй. A cat is sleeping under the table.']]); });
  const demoWrite = p => p.evaluate(() => { const L = S.L; L.tasks[3] = { k: 'write', p: 'Напиши новому коллеге два предложения о себе.', o: [], a: 'Hi! I am Sasha, and I am a designer.', h: 'Начни с приветствия, потом I am…' }; __tool('show_task', { number: 4 }); run(); talk([['t', 'Напиши новому коллеге пару слов о себе.']]); });
  return {
    draw: async p => { await toDemo(p); await demoDraw(p); },
    drawn: async p => { await toDemo(p); await demoDraw(p); await sleep(900); await strokes(p); return 500; },
    drawok: async p => { await toDemo(p); await demoDraw(p); await sleep(900); await strokes(p); await p.click('[data-act=ink-send]'); await sleep(300); await p.evaluate(() => { __tool('check', { correct: true }); run(); talk([['s', 'Мой рисунок'], ['t', 'I see a cat under a table. It is sleeping! What colour is the cat?']]); }); return 900; },
    sheet: async p => { await toDemo(p); await task(p); await sleep(500); await p.evaluate(() => CALL.ink(S.L)); await sleep(700); await strokes(p); return 500; },
    write: async p => { await toDemo(p); await demoWrite(p); return 1500; },
    wrote: async p => { await toDemo(p); await demoWrite(p); await sleep(900); await p.evaluate(() => { document.querySelector('#c-text').value = 'Hello! I am Sasha and I am designer. I like coffee and long walks.'; sendType(); }); return 1200; },
    pick: three,
    pickon: async p => { await three(p); await tap(p, 0, 1); },
    pickbad: async p => { await three(p); await tap(p, 0, 1); await sleep(200); await p.click('.opts-ok'); },
    pickok: async p => { await three(p); await tap(p, 0, 2); await sleep(200); await p.click('.opts-ok'); },
    pickmiss: async p => { await three(p); await tap(p, 0, 1); await sleep(100); await p.click('.opts-ok'); await sleep(200); await p.click('.opts-ok'); },
    ty: async p => { await toDemo(p); await task(p); await p.evaluate(() => { talk([['t', 'Отлично! Теперь первое задание. Какое слово подходит?']]); openType('', 'say', { quiet: true }); }); },
    tytext: async p => { await toDemo(p); await p.evaluate(() => { talk([['t', 'Why do you want to learn English?']]); openType(''); }); await sleep(500); await p.keyboard.type('I want to travel and talk to people', { delay: 12 }); return 60; },
    tylong: async p => { await toDemo(p); await p.evaluate(() => { talk([['t', 'Расскажи о своём обычном дне. Two or three sentences, please.']]); openType(''); }); await sleep(500); await p.keyboard.type('I get up at seven o’clock and make coffee. Then I go to work by bus, it takes about forty minutes. In the evening I cook dinner with my sister and we watch a film.', { delay: 3 }); return 700; },
    tybusy: async p => { await toDemo(p); await p.evaluate(() => { talk([['t', 'Why do you want to learn English?'], ['s', 'I want to travel and talk to people.']]); openType('', 'say', { quiet: true }); S.L.waitSince = Date.now(); }); return 1500; },
    tyfix: async p => { await toDemo(p); await p.evaluate(() => { talk([['t', 'Why do you want to learn English?'], ['s', 'I want to travel a lot.']]); CALL.fix(S.L); }); },
    tym1: async p => { await toDemo(p); await task(p); await sleep(700); await p.evaluate(() => { openType('', 'say', { quiet: true }); }); return 90; },
    tym2: async p => { await toDemo(p); await task(p); await sleep(700); await p.evaluate(() => { openType('', 'say', { quiet: true }); }); return 200; },
    tym3: async p => { await toDemo(p); await task(p); await sleep(700); await p.evaluate(() => { openType('', 'say', { quiet: true }); }); await sleep(900); await p.evaluate(() => closeType()); return 150; },
    qon: async p => { await test(p); await tap(p, 1); await p.evaluate(() => talk([['t', 'Первый вопрос. She ___ from Spain. Какое слово пропущено?']])); return 700; }
  };
};
