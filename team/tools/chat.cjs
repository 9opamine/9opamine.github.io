// writing and drawing in the lesson. usage: node chat.cjs <case>  (text task draw mic gate deny sheet)
const { open, launch, sleep } = require('./mock.cjs');
let pass = 0, fail = 0;
const T = (n, ok, info) => { ok ? pass++ : fail++; console.log(`${ok ? '  ok  ' : ' FAIL '} ${n}${ok || info === undefined ? '' : '  → ' + JSON.stringify(info).slice(0, 460)}`); };
const until = async (p, fn, ms = 8000, a) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await p.evaluate(fn, a); if (v) return v; await sleep(60); } return null; };
const sent = p => p.evaluate(() => __sent.filter(m => m.realtimeInput && m.realtimeInput.text).map(m => m.realtimeInput.text));
const begin = async (br, o = {}) => { const x = await open({ browser: br, w: 390, h: 844, touch: true, ...o }); await x.p.evaluate(() => startLesson()); await until(x.p, () => S.L && Live.ready); return x; };
const demo = (p, t) => p.evaluate(t => {
  __tool('start_test', { level: 'A2' });
  for (let i = 0; i < 12; i++) { const it = S.L.on; if (!it || it.k !== 'q' || answered(it)) break; S.L.saidAt = Date.now() + 5; S.L.utt = { over: true, done: false, text: 'x', full: 'x', endAt: Date.now() + 5 }; __tool('check', { correct: true, said: it.answer || 'I like my city', level: 'A2' }); for (const f of S.L.fx.splice(0)) f.run(); }
  __tool('set_level', { strengths: 'Хорошо.', focus: ['Past Simple'] });
  for (const f of S.L.fx.splice(0)) f.run();
  S.L.utt = null; S.L.lastCheck = null; S.L.tasks[3] = t; __sent.length = 0;
  __tool('show_task', { number: 4 }); for (const f of S.L.fx.splice(0)) f.run();
}, t);
const cases = {
  async text(br) {
    const { p, errs } = await begin(br, { store: { answer: 'type' } });
    const s = await p.evaluate(() => ({ text: S.L.text, ear: !!S.L.ear, on: typeOn(), stream: !!Snd.stream, setup: JSON.stringify(__sent.find(m => m.setup)), kick: (__sent.find(m => m.realtimeInput && m.realtimeInput.text) || { realtimeInput: {} }).realtimeInput.text }));
    T('без микрофона: поле открыто, микрофон не запрошен', s.text && s.on && !s.ear && !s.stream, s);
    T('учитель знает, что ученик пишет', /cannot speak: they hear you and answer in writing/.test(s.setup) && /answers in writing today/.test(s.kick), s.kick);
    await p.evaluate(() => __teach('Привет! Я Эмма. Как тебя зовут?')); await until(p, () => S.L.turn && S.L.turn.done, 12000);
    await p.click('#c-text'); await p.keyboard.type('Меня зовут Саша'); await p.keyboard.press('Shift+Enter'); await p.keyboard.type('I like music');
    const h = await p.evaluate(() => document.querySelector('#c-text').value.split('\n').length);
    await p.keyboard.press('Enter'); await sleep(200);
    T('Shift+Enter – новая строка, Enter – отправить', h === 2 && (await sent(p)).pop().includes('Меня зовут Саша\nI like music'), [h, (await sent(p)).pop()]);
    T('поле осталось открытым и пустым', await p.evaluate(() => typeOn() && !document.querySelector('#c-text').value));
    await p.click('[data-act=type-close]'); await until(p, () => S.L.ear, 6000); await sleep(500);
    T('кнопка микрофона включает голос', await p.evaluate(() => !S.L.text && !!S.L.ear && S.L.mic && !typeOn()));
    T('ошибок страницы нет', !errs.length, errs);
  },
  async task(br) {
    const { p, errs } = await begin(br);
    await demo(p, { k: 'write', p: 'Напиши коллеге два предложения о себе.', o: [], a: 'Hi! I am Sasha, and I am a designer.', h: 'Начни с приветствия' });
    await sleep(500);
    T('задание на письмо само открывает поле, без клавиатуры', await p.evaluate(() => typeOn() && document.activeElement.id !== 'c-text'));
    const r = await p.evaluate(() => { const m = __sent.filter(x => x.toolResponse).pop(); return JSON.stringify(m); });
    T('учителю сказано ждать молча', /they type it on the screen/.test(r), r);
    await p.click('#c-text'); await p.keyboard.type('Hello! I am Sasha and I am designer.');
    T('пока человек пишет, микрофон не слушает', await p.evaluate(() => !S.L.ear.open && typingNow(S.L)));
    await p.click('.type .go'); await sleep(700);
    const x = (await sent(p)).pop();
    T('текст ушёл как письменный ответ', /has written this for the task/.test(x) && /I am designer/.test(x) && /Call check first/.test(x), x);
    T('поле закрылось, текст на карточке', await p.evaluate(() => !typeOn() && document.querySelector('.wrote').textContent.includes('designer')));
    T('микрофон снова слушает', await p.evaluate(() => S.L.ear.open));
    await p.evaluate(() => { __tool('check', { correct: true, said: 'something else' }); for (const f of S.L.fx.splice(0)) f.run(); }); await sleep(200);
    T('засчитано, текст ученика не подменён', await p.evaluate(() => S.L.on.state === 'ok' && S.L.on.said.includes('designer') && !!document.querySelector('.wrote.ok')), await p.evaluate(() => [S.L.on.state, S.L.on.said]));
    T('ошибок страницы нет', !errs.length, errs);
  },
  async draw(br) {
    const { p, errs } = await begin(br);
    await demo(p, { k: 'draw', p: 'A cat is sleeping under the table.', o: [], a: 'a table and a cat under it', h: '' });
    await sleep(1000);
    const b = await (await p.$('.pd-s')).boundingBox();
    const line = async (x0, y0, x1, y1) => { await p.mouse.move(b.x + x0, b.y + y0); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(b.x + x0 + (x1 - x0) * i / 8, b.y + y0 + (y1 - y0) * i / 8); await p.mouse.up(); };
    T('пустой лист не отправить', await p.evaluate(() => document.querySelector('[data-act=ink-send]').disabled));
    await line(40, 60, 240, 62); await line(60, 60, 60, 160); await line(200, 90, 120, 180);
    T('три линии на листе', await p.evaluate(() => padNow().lines.length === 3 && padNow().lines[0].p.length > 12), await p.evaluate(() => padNow().lines.map(l => l.p.length)));
    T('пока рисует, учитель ждёт', await p.evaluate(() => inkNow(S.L)));
    await p.click('[data-act=ink-undo]');
    T('отмена убирает последнюю', await p.evaluate(() => padNow().lines.length === 2));
    await p.click('.rub'); await line(50, 110, 70, 112);
    T('ластик убирает линию целиком', await p.evaluate(() => padNow().lines.length === 1));
    await p.click('[data-act=ink-undo]');
    T('и это можно отменить', await p.evaluate(() => padNow().lines.length === 2));
    await p.evaluate(() => { __sent.length = 0; }); await p.click('[data-act=ink-send]'); await sleep(900);
    const m = await p.evaluate(() => __sent.map(x => x.realtimeInput ? Object.keys(x.realtimeInput)[0] : Object.keys(x)[0]).join()), v = await p.evaluate(() => __sent.find(x => x.realtimeInput && x.realtimeInput.video).realtimeInput.video);
    T('рисунок ушёл одной репликой: начало, картинка, слова, конец', m === 'activityStart,video,text,activityEnd' && v.mimeType === 'image/jpeg' && v.data.startsWith('/9j/'), [m, v.mimeType, v.data.length]);
    require('fs').writeFileSync('v/sent.jpg', Buffer.from(v.data, 'base64'));
    T('учитель знает, что должно быть на рисунке', /has to show: a table and a cat/.test((await sent(p)).pop()), (await sent(p)).pop());
    await p.evaluate(() => { __tool('check', { correct: true }); for (const f of S.L.fx.splice(0)) f.run(); }); await sleep(200);
    T('засчитано', await p.evaluate(() => S.L.on.state === 'ok' && document.querySelector('.pad').classList.contains('ok')), await p.evaluate(() => S.L.on.state));
    await p.evaluate(() => openDrawer('tasks')); await sleep(400);
    T('рисунок виден в заданиях', await p.evaluate(() => !!document.querySelector('.tk .ink')), await p.evaluate(() => S.L.on.img.length));
    await p.evaluate(() => openDrawer('talk')); await sleep(300);
    T('и в разговоре', await p.evaluate(() => !!document.querySelector('.d-talk .ink')));
    T('ошибок страницы нет', !errs.length, errs);
  },
  async sheet(br) {
    const { p, errs } = await begin(br);
    await demo(p, { k: 'choose', p: 'She ___ a doctor.', o: ['am', 'is', 'are'], a: 'is', h: '' });
    await p.evaluate(() => { document.querySelector('#c-clock').click(); }); await sleep(400); await p.click('[data-act=ink]'); await sleep(900);
    T('свой лист поверх задания', await p.evaluate(() => S.L.peek && S.L.peek.k === 'ink' && !!padNow() && S.L.on.kind === 'choose'));
    const b = await (await p.$('.pd-s')).boundingBox();
    await p.mouse.move(b.x + 60, b.y + 60); await p.mouse.down(); await p.mouse.move(b.x + 160, b.y + 100); await p.mouse.move(b.x + 200, b.y + 160); await p.mouse.up();
    await p.evaluate(() => { __tool('show_card', { card: 'rule' }); for (const f of S.L.fx.splice(0)) f.run(); }); await sleep(300);
    T('новая карточка не выбивает лист из-под руки', await p.evaluate(() => S.L.peek && S.L.peek.k === 'ink'));
    await p.click('[data-act=ink-send]'); await sleep(200);
    const x = (await sent(p)).pop();
    T('учителю сказано: рисунок ученика, не задание', /has drawn something for you/.test(x) && /Do not call check/.test(x), x);
    await p.click('.pd-x'); await sleep(500);
    T('лист убран, вернулась карточка', await p.evaluate(() => !S.L.peek && !document.querySelector('.slide:last-child .pad')));
    T('ошибок страницы нет', !errs.length, errs);
  },
  async gate(br) {
    const x = await open({ browser: br, w: 390, h: 844, touch: true }), { p, errs } = x;
    await p.evaluate(() => new Promise(ok => { const c = document.querySelector('.cab'); if (!c) { document.querySelector('.cta [data-act=start], [data-act=start]').click(); return ok(); } if (Today.subs().length && Today.at !== 'les') Cab.to('les'); setTimeout(() => { ok(); document.querySelector('#cb-go').click(); }, 700); })); await sleep(900);
    T('экран перед уроком', await p.evaluate(() => S.screen === 'gate' && !!document.querySelector('[data-act=gate-text]')));
    await p.click('[data-act=gate-text]'); await until(p, () => S.L && Live.ready);
    T('«Сейчас не могу говорить»: урок письменно', await p.evaluate(() => S.L.text && typeOn() && !Snd.stream && S.answer !== 'type'));
    T('ошибок страницы нет', !errs.length, errs);
  },
  async deny(br) {
    const x = await open({ browser: br, w: 390, h: 844, touch: true }), { p, errs } = x;
    await p.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' }); }; startLesson(); });
    await until(p, () => !document.querySelector('#veil').hidden); await sleep(200);
    T('нет микрофона: предложено писать', await p.evaluate(() => !!document.querySelector('#veil [data-act=by-text]') && /Микрофон\sне\sвключился/.test(document.querySelector('#veil').textContent)), await p.evaluate(() => document.querySelector('#veil').textContent));
    await p.click('[data-act=by-text]'); await until(p, () => S.L && Live.ready);
    T('урок идёт без микрофона', await p.evaluate(() => S.L.text && typeOn() && document.querySelector('#veil').hidden && !S.L.failed));
    await p.evaluate(() => CALL['type-close'](S.L)); await sleep(500);
    T('микрофон так и не дали: понятная причина, урок не прерван', await p.evaluate(() => !document.querySelector('#veil').hidden && S.L.text && !S.L.failed));
    T('ошибок страницы нет', !errs.length, errs);
  }
};
(async () => { const br = await launch(), n = process.argv[2]; const k = setTimeout(() => { console.log('TIME'); process.exit(1); }, 52000); try { await cases[n](br); } catch (e) { T(n, false, String(e).slice(0, 300)); } clearTimeout(k); await br.close(); console.log(`${n}: ${pass} ok, ${fail} fail`); })();
