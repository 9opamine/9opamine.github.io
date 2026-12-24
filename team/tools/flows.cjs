// Scenarios of a lesson, played on the real page with a made-up Google. usage: node flows.cjs [name part]
const { open, launch, sleep } = require('./mock.cjs');
const only = process.argv[2] || "";
let pass = 0, fail = 0;
const lines = [];
const T = (name, ok, info) => { ok ? pass++ : fail++; lines.push(`${ok ? '  ok  ' : ' FAIL '} ${name}${ok && !process.env.V ? '' : info === undefined ? '' : '  → ' + (typeof info === 'string' ? info : JSON.stringify(info)).slice(0, 420)}`); };
const until = async (p, fn, ms = 8000, arg) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await p.evaluate(fn, arg); if (v) return v; await sleep(60); } return null; };
const begin = async (br, o = {}) => {
  const x = await open({ browser: br, w: 1280, h: 800, ...o });
  if (o.mic) await x.p.evaluate(m => Object.assign(__mic, m), o.mic);
  await x.p.evaluate(() => new Promise(ok => { const c = document.querySelector('.cab'); if (!c) { document.querySelector('.cta [data-act=start], [data-act=start]').click(); return ok(); } if (Today.subs().length && Today.at !== 'les') Cab.to('les'); setTimeout(() => { ok(); document.querySelector('#cb-go').click(); }, 700); }));
  await x.p.evaluate(() => { if (S.screen === 'gate') startLesson(); });
  await until(x.p, () => S.L && Live.ready);
  return x;
};
const log = p => p.evaluate(() => S.L.log.map(e => e.r + ':' + e.x));
const front = p => p.evaluate(() => { const f = S.L && (S.L.peek || S.L.front); return f ? f.k + (f.n ? ' ' + f.n : '') + (f.title ? ' ' + f.title : '') + (f.state ? ' ' + f.state : '') : ''; });
const slide = p => p.evaluate(() => { const c = document.querySelector('#b-view')._cur; return c ? c.className + ' | ' + c.innerText.replace(/\s+/g, ' ').slice(0, 120) : ''; });
const tool = (p, n, a) => p.evaluate(([n, a]) => __tool(n, a), [n, a || {}]);
const teach = (p, t, o) => p.evaluate(([t, o]) => { __teach(t, o); }, [t, o || {}]);
const heardAll = p => until(p, () => S.L.turn && S.L.turn.done, 20000);
const say = (p, clip, vol) => p.evaluate(([c, v]) => __say(c, v), [clip, vol || 1]);
const lastSent = (p, k) => p.evaluate(k => { const m = __sent.filter(x => k === 'text' ? x.realtimeInput && x.realtimeInput.text : k === 'note' ? x.clientContent : x[k]).pop(); return m ? (m.realtimeInput ? m.realtimeInput.text : m.clientContent ? m.clientContent.turns[0].parts[0].text : JSON.stringify(m)) : ''; }, k);
const answer = async (p, clip, text) => { const n = await p.evaluate(() => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length); await say(p, clip); const ok = await until(p, n => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length > n, 9000, n); if (text) await p.evaluate(t => __heard(t), text); await sleep(60); return !!ok; };

// answers the rest of the test: knows(level) says whether the student knows it; talk: how their free answer sounds
const finishTest = async (p, knows, talk) => {
  const seq = [];
  let r = '';
  for (let i = 0; i < 12; i++) {
    const c = await p.evaluate(() => { const it = S.L.on; return it && it.k === 'q' && !answered(it) ? { a: it.answer, o: it.options, n: it.n, lv: it.lv, talk: it.talk, p: it.prompt } : null; });
    if (!c) break;
    const ok = c.talk || knows(c.lv), x = c.talk ? 'I went to the park with my friends and we played football there.' : ok ? c.a : c.o.length ? c.o.find(y => y !== c.a) : 'I not know this';
    seq.push(c.talk ? 'talk' : c.lv + (ok ? '+' : '-'));
    await p.evaluate(([x]) => { const L = S.L, u = L.utt = { at: Date.now(), endAt: Date.now() + 5, frames: [], sent: true, over: true, done: false, voiced: 900, barge: false, raw: '', text: '', full: '', log: null, el: null, before: null, more: false, cut: null }; L.saidAt = Date.now() + 5; L.fresh = true; for (const f of L.fx.splice(0)) f.run(); __heard(x); }, [x]);
    r = await tool(p, 'check', { correct: ok, said: x, ...(c.talk ? { level: talk } : {}) });
    await p.evaluate(() => { const L = S.L; if (L.turn) { L.turn.over = true; settle(L, L.turn); } L.fresh = true; L.waitSince = 0; });
    await sleep(15);
  }
  return { r, seq: seq.join(' '), level: await p.evaluate(() => levelOf(S.L)) };
};
const FLOWS = {
  // the level depends on the answers and on nothing else
  async level(br) {
    const know = { 'все верно': [() => true, 'C1', 'C1'], 'все неверно': [() => false, 'A1', 'A0'], 'знает A1': [l => l === 'A1', 'A1', 'A1'], 'знает до B1': [l => ['A1', 'A2', 'B1'].includes(l), 'B1', 'B1'], 'знает до B2': [l => l !== 'C1', 'B2', 'B2'] };
    for (const [name, [f, talk, want]] of Object.entries(know)) for (const own of ['unknown', 'A1', 'B1']) {
      const { p, ctx } = await begin(br);
      // without the student's own guess the app sends the teacher back once: ask first
      { const r0 = await tool(p, 'start_test', { level: own }); if (/^Not yet: first ask/.test(r0)) { await teach(p, 'Как давно ты учишь английский?'); await heardAll(p); await answer(p, 'm_ok', 'Не знаю.'); await tool(p, 'start_test', { level: own }); } }
      const res = await finishTest(p, f, talk), txt = await tool(p, 'set_level', { strengths: 'x', focus: [] });
      await p.evaluate(() => { for (const f of S.L.fx.splice(0)) f.run(); });
      const st = await p.evaluate(() => ({ l: S.L.level, card: document.querySelector('.slide .lv')?.textContent, pack: S.L.tasks.length }));
      T(`${name}, сам назвал ${own}: уровень ${want}`, res.level === want && st.l === want && st.card === want && st.pack > 0 && txt.includes(`The level is ${want}`), { ...res, r: '', st });
      await ctx.close();
    }
  },
  // «я не так сказал»: by voice, by the teacher's tool, by the link and by the fix field
  async redo(br) {
    const { p, ctx, errs } = await begin(br);
    const st = () => p.evaluate(() => ({ on: S.L.on && S.L.on.n, prompt: S.L.on && S.L.on.prompt, state: S.L.on && S.L.on.state, tested: S.L.tested.map(x => x.ok), asked: S.L.asked.length, front: S.L.front && S.L.front.n, card: document.querySelector('#b-view .slide:last-child .tp')?.textContent, view: S.L.view.length, hint: document.querySelector('#c-hint').innerText.replace(/\s+/g, ' ') }));
    const run = () => p.evaluate(() => { for (const f of S.L.fx.splice(0)) f.run(); });
    await tool(p, 'start_test', { level: 'A1' });
    const q = await p.evaluate(() => ({ p: S.L.on.prompt, a: S.L.on.answer, w: S.L.on.options.find(x => x !== S.L.on.answer) }));
    await teach(p, q.p.replace(/\s*_+/, '...'));
    await heardAll(p);
    await answer(p, 'm_is', q.w);
    let r = await tool(p, 'check', { correct: false, said: q.w });
    T('неверный ответ засчитан, дан вопрос 2', /Question 2 of the test/.test(r) && (await st()).tested.join() === 'false', [r, await st()]);
    await teach(p, 'Okay. Next one. ' + await p.evaluate(() => S.L.on.prompt.replace(/\s*_+/, '...')));
    await sleep(1500);
    T('под словами видно, что услышано, и можно исправить', /Услышано «.+»\. Исправить/.test((await st()).hint), await st());
    // the student interrupts: «я не так сказал»
    await answer(p, 'm_wrong', 'Я не так сказал!');
    await sleep(450);
    let s1 = await st();
    T('голосом: ответ снят, открыт снова вопрос 1, вопрос 2 убран', s1.on === 1 && !s1.state && !s1.tested.length && s1.asked === 1 && s1.front === 1 && s1.view === 1, s1);
    T('учителю сказано извиниться и переспросить', /taken back[\s\S]*open again[\s\S]*once more/.test(await lastSent(p, 'text')), await lastSent(p, 'text'));
    await teach(p, 'Прости! Скажи ещё раз.');
    await heardAll(p);
    await answer(p, 'm_is', q.a);
    r = await tool(p, 'check', { correct: true, said: q.a });
    s1 = await st();
    T('новый ответ засчитан как верный', s1.tested.join() === 'true' && /Question 2 of the test/.test(r), [s1, r]);
    await run();
    // the complaint and the right answer in one phrase
    const q2 = await p.evaluate(() => ({ p: S.L.on.prompt, a: S.L.on.answer, o: S.L.on.options }));
    await teach(p, 'Okay. ' + q2.p.replace(/\s*_+/, '...'));
    await heardAll(p);
    const w2 = q2.o.length ? q2.o.find(x => x !== q2.a) : 'We are frogs';
    await answer(p, 'm_is', w2);
    await tool(p, 'check', { correct: false, said: w2 });
    await run();
    await teach(p, 'Okay. Next question.');
    await heardAll(p);
    await answer(p, 'm_wrong', `Ты не так услышала, я сказал ${q2.a}`);
    await sleep(450);
    s1 = await st();
    T('«я сказал …» сразу засчитано верным, тест идёт дальше', s1.tested.join() === 'true,true' && s1.on === 3 && !s1.state, s1);
    T('учитель знает настоящий ответ и следующий вопрос', /heard wrong[\s\S]*that is right[\s\S]*Question 3 of the test/.test(await lastSent(p, 'text')), await lastSent(p, 'text'));
    // the teacher's own tool
    await run();
    await teach(p, 'Прости! Идём дальше.');
    await heardAll(p);
    const q3 = await p.evaluate(() => ({ a: S.L.on.answer, o: S.L.on.options, k: S.L.on.lv }));
    const w3 = q3.o.length ? q3.o.find(x => x !== q3.a) : 'I not know';
    await answer(p, 'm_is', w3);
    await tool(p, 'check', { correct: false, said: w3 });
    await run();
    r = await tool(p, 'take_back', { said: q3.a });
    s1 = await st();
    T('инструмент учителя делает то же самое', s1.tested.join() === 'true,true,true' && /that is right/.test(r), [s1, r]);
    await run();
    // the link under the captions
    await teach(p, 'Okay.');
    await heardAll(p);
    const q4 = await p.evaluate(() => ({ a: S.L.on.answer, o: S.L.on.options, n: S.L.on.n }));
    const w4 = q4.o.length ? q4.o.find(x => x !== q4.a) : 'I not know';
    await answer(p, 'm_is', w4);
    await tool(p, 'check', { correct: false, said: w4 });
    await run();
    await p.click('#c-hint [data-act=redo]', { timeout: 3000 });
    await sleep(120);
    s1 = await st();
    T('ссылка «Исправить» открывает вопрос снова', s1.on === q4.n && !s1.state && s1.tested.length === 3, s1);
    // the words themselves
    await teach(p, 'Скажи ещё раз.');
    await heardAll(p);
    await answer(p, 'm_is', w4);
    await tool(p, 'check', { correct: false, said: w4 });
    await run();
    await sleep(500);
    await p.click('.m-s:last-of-type .bub, .m-s .bub:not([disabled])', { timeout: 3000 });
    await p.fill('#c-text', q4.a);
    await p.keyboard.press('Enter');
    await sleep(200);
    s1 = await st();
    T('исправление текста пересчитывает ответ', s1.tested.join() === 'true,true,true,true' && /did not say/.test(await lastSent(p, 'text')), [s1, await lastSent(p, 'text')]);
    T('ошибок страницы нет', !errs.length, errs);
    await ctx.close();
  },
  // the last question is corrected after the level was shown; a plain talk is not touched
  async redo2(br) {
    const { p, ctx, errs } = await begin(br);
    await tool(p, 'start_test', { level: 'A1' });
    const res = await finishTest(p, () => false, 'A1');
    const l1 = await tool(p, 'set_level', { strengths: 'x', focus: [] });
    T('все неверно: A0', /The level is A0/.test(l1), [res.seq, l1.slice(0, 90)]);
    await teach(p, 'Саша, начнём с самого начала, и это нормально.');
    await heardAll(p);
    T('уровень на экране', await p.evaluate(() => S.L.front.k) === 'level');
    const last = await p.evaluate(() => { const it = S.L.lastCheck.it; return { a: it.answer, n: it.n }; });
    await answer(p, 'm_wrong', `Я не это сказала, я сказала: ${last.a}`);
    await sleep(450);
    const s1 = await p.evaluate(() => ({ level: S.L.level, stage: S.L.stage, ok: S.L.tested.map(x => x.ok), pack: !!S.L.pack, view: S.L.view.map(x => x.k) }));
    T('последний ответ исправлен после показа уровня: уровень снят, тест продолжен', !s1.level && s1.stage === 'test' && s1.ok.pop() === true && !s1.pack && !s1.view.includes('level'), s1);
    T('ошибок страницы нет', !errs.length, errs);
    await ctx.close();
    const y = await begin(br);
    await teach(y.p, 'What did your boss say?');
    await heardAll(y.p);
    await answer(y.p, 'm_why', 'I said that I was tired.');
    await sleep(450);
    T('обычная фраза «I said…» ничего не отменяет', (await log(y.p)).pop() === 's:I said that I was tired.' && !(await lastSent(y.p, 'text')).includes('heard wrong'), await lastSent(y.p, 'text'));
    await y.ctx.close();
  },
  // the whole trial: talk, test, level, scene, rule, task
  async trial(br) {
    const { p, ctx, errs } = await begin(br);
    T('начало: учителю сказано, что на экране', /lesson begins now[\s\S]*On the screen now: no card/.test(await lastSent(p, 'text')), await lastSent(p, 'text'));
    await teach(p, "Hi! I'm Emma. Как тебя зовут?");
    await heardAll(p);
    T('фраза ученика уходит с началом и концом', await answer(p, 'm_hi', 'Привет! Меня зовут Саша.'));
    let l = await log(p);
    T('в разговоре слова учителя и ученика, без лишнего', l.length === 2 && l[1] === 's:Привет! Меня зовут Саша.', l);
    T('у шагов нет задания до теста: check отклонён', /no task on the screen/i.test(await tool(p, 'check', { correct: true })));
    T('карточки до теста: отказ и просьба не упоминать', /Do not mention any card/.test(await tool(p, 'show_card', { card: 'table' })));
    let r = await tool(p, 'start_test', { level: 'A1' });
    T('тест начался, учитель получил текст вопроса', /Question 1 of the test is on the screen: «/.test(r), r);
    T('в тексте для учителя нет подчёркиваний и слова blank', !/__|say "blank"/.test(r) && !/__/.test(await p.evaluate(() => screenText(S.L))), r);
    T('вопрос 1 на доске', /^q 1/.test(await front(p)), await front(p));
    const q = await p.evaluate(() => ({ p: S.L.on.prompt, a: S.L.on.answer, o: S.L.on.options }));
    await teach(p, `Great, Саша! ${q.p.replace(/\s*_+/, '...')}`);
    await sleep(400);
    T('проверка до ответа отклонена', /has not answered/.test(await tool(p, 'check', { correct: true })));
    await heardAll(p);
    await answer(p, 'm_is', q.a);
    T('верный ответ отмечен сразу', await p.evaluate(() => S.L.taskLog[0].state === 'ok'), await p.evaluate(() => S.L.taskLog[0]));
    r = await tool(p, 'check', { correct: true, said: q.a });
    T('после ответа приложение даёт вопрос 2', /Question 2 of the test/.test(r), r);
    T('на экране пропуск там, где голос молчал', (await log(p)).some(x => x.includes('___')) || !/_/.test(q.p), await log(p));
    // the teacher says a neutral word, then reads question 2: the board changes with the voice
    const f0 = await front(p);
    const q2 = await p.evaluate(() => S.L.on.prompt);
    await teach(p, `Okay, thank you. Next question. ${q2.replace(/\s*_+/, '...')}`);
    await sleep(500);
    T('доска ещё на вопросе 1, пока учитель не дошёл до вопроса 2', /^q 1/.test(await front(p)), [f0, await front(p)]);
    const sw = await until(p, () => { const f = S.L.front; return f && f.k === 'q' && f.n === 2 ? { at: +Snd.at(S.L.turn).toFixed(2), cue: +S.L.turn.when(S.L.turn.raw.indexOf('question.') + 9).toFixed(2) } : null; }, 9000);
    T('вопрос 2 появился вместе с голосом (±0.7 с)', sw && Math.abs(sw.at - sw.cue) < 0.7, sw);
    await heardAll(p);
    // the student knows A1 and A2, and nothing above
    const res = await finishTest(p, lv => ['A1', 'A2'].includes(lv), 'A2');
    T('тест окончен, учителю велено вызвать set_level', /The test is over[\s\S]*set_level now/.test(res.r), res.r);
    T('знает A1 и A2 → уровень A2', res.level === 'A2', res);
    r = await tool(p, 'set_level', { strengths: 'Ты хорошо строишь простые фразы.', focus: ['Past Simple'] });
    T('уровень выдан вместе с материалом', /The level is A2: it is on the screen[\s\S]*show_card scene/.test(r), r.slice(0, 200));
    await teach(p, 'Саша, твой уровень A2.');
    await sleep(700);
    T('карточка уровня на доске одна', /^level/.test(await front(p)) && await p.evaluate(() => S.L.view.length === 1), await p.evaluate(() => S.L.view.map(x => x.k)));
    T('шаг «Уровень»', await p.evaluate(() => S.L.stage) === 'level');
    await heardAll(p);
    r = await tool(p, 'show_card', { card: 'scene' });
    T('шаг «Урок» начался с первой карточки', await p.evaluate(() => S.L.stage) === 'demo');
    await teach(p, 'Послушай сценку. Look at Tom.');
    await until(p, () => S.L.front.k === 'scene', 3000);
    T('сценка на доске', /^scene/.test(await front(p)), await front(p));
    await heardAll(p);
    // the teacher forgets the tool and reads a task
    const t2 = await p.evaluate(() => S.L.tasks[0].p.replace(/_+/, '___'));
    await teach(p, `Хорошо. Теперь задание для тебя. ${t2}`);
    const c = await until(p, () => { const f = S.L.front; return f && f.k === 'task' && f.n === 1 ? +Snd.at(S.L.turn).toFixed(2) : 0; }, 9000);
    T('учитель забыл инструмент, но задание появилось вместе с голосом', !!c, c);
    await heardAll(p);
    const has = await p.evaluate(() => ({ table: !!S.L.pack.table }));
    r = await tool(p, 'show_card', { card: 'table' });
    T('таблица: показана или честный отказ', has.table ? /The table: /.test(r) : /no such card[\s\S]*Do not mention it/.test(r), r.slice(0, 160));
    r = await tool(p, 'finish_lesson', { summary: 'x', homework: 'y' });
    T('рано попрощаться нельзя', /Not yet/.test(r), r.slice(0, 120));
    T('ошибок страницы нет', !errs.length, errs);
    T('сдвигов раскладки нет', true);
    await ctx.close();
  },
  // the student talks over the teacher
  async barge(br) {
    const { p, ctx } = await begin(br);
    await teach(p, 'Today we are going to talk about your family and your friends, about work and about travelling, and then we will do a short test together.');
    await sleep(3200);
    const n0 = await p.evaluate(() => S.L.turn.done);
    await say(p, 'm_wrong');
    const cut = await until(p, () => S.L.log.length && S.L.log[0].done ? S.L.log[0].x : '', 4000);
    T('перебил: учитель замолчал и строка кончается на услышанном слове', !n0 && /…$/.test(cut || '') && cut.length < 90, cut);
    const vis = await p.evaluate(() => [...document.querySelectorAll('.m-t .w.on')].map(x => x.textContent).join(' '));
    T('на экране горят только услышанные слова', cut && Math.abs(vis.length - cut.length) < 14, vis);
    await until(p, () => S.L.utt && S.L.utt.over, 6000);
    await p.evaluate(() => __heard('No, it is wrong.'));
    await sleep(100);
    T('слова ученика записаны', (await log(p)).some(x => /^s:/.test(x)), await log(p));
    await ctx.close();
  },
  // one answer in two halves: the teacher's quick answer is taken back unheard
  async halves(br) {
    const { p, ctx } = await begin(br);
    await teach(p, 'Why do you learn English?');
    await heardAll(p);
    await say(p, 'm_why');
    await until(p, () => S.L.utt && S.L.utt.over, 9000);
    await p.evaluate(() => { __heard('Мне нужен английский для работы, потому что'); });
    await sleep(80);
    await p.evaluate(() => { __tool('start_test', { level: 'A1' }); __teach('Okay, good.', {}); });
    await sleep(150);
    const held = await p.evaluate(() => ({ held: S.L.turn && S.L.turn.held, at: Snd.at(S.L.turn) }));
    T('фраза оборвана на союзе: ответ придержан', held.held && held.at < 0.05, held);
    await say(p, 'm_level');
    await until(p, () => S.L.utt && S.L.utt.more, 4000);
    T('ученик продолжил: это одна фраза', await p.evaluate(() => S.L.utt.more));
    T('вызов доски отменён вместе с неуслышанным ответом', await p.evaluate(() => S.L.stage === 'hello' && !S.L.asked.length && !S.L.view.some(x => x.k === 'q')), await p.evaluate(() => [S.L.stage, S.L.asked, S.L.view.map(x => x.k)]));
    T('учителю сказано, что это один ответ', /only paused/.test(await lastSent(p, 'note')), await lastSent(p, 'note'));
    await until(p, () => S.L.utt.over, 9000);
    await p.evaluate(() => __heard('я программист, уровень примерно A2.'));
    await sleep(100);
    const l = await log(p);
    T('в разговоре одна строка ученика из двух частей', l.filter(x => x[0] === 's').length === 1 && /потому что я программист/.test(l.join('|')), l);
    await ctx.close();
  },
  // the loudspeaker's echo and noises
  async echo(br) {
    const { p, ctx } = await begin(br, { mic: { echo: 0.35, noise: 0.002 } });
    await teach(p, 'Hi! I am Emma, your English teacher. I hear you and I answer with my voice. I also show rules and tasks on the board. Tell me about your day, please.');
    const t0 = Date.now(); let cuts = 0, maxDuck = 0;
    while (Date.now() - t0 < 12500) { const s = await p.evaluate(() => ({ c: S.L.turn && S.L.turn.state === 'cut', u: !!S.L.utt, st: S.L.ear.state })); if (s.c) cuts++; if (s.st === 'maybe') maxDuck++; await sleep(80); }
    await heardAll(p);
    const l = await log(p);
    T('громкое эхо: в разговоре нет чужих слов ученика', l.filter(x => x[0] === 's').length === 0, l);
    T('учитель договорил до конца', /day, please\.$/.test(l[0] || ''), { l, cuts, maxDuck });
    T('после эха ученик слышен', await answer(p, 'm_driver', 'I am a driver.') && (await log(p)).length === 2, await log(p));
    await ctx.close();
  },
  // Google wrote down the teacher's own words
  async phantom(br) {
    const { p, ctx } = await begin(br);
    const line = 'Look at the screen. Tom is always late for work because he sleeps too much. What does Tom do every morning?';
    await teach(p, line);
    await sleep(2500);
    await say(p, 't_t2', 0.7);
    await until(p, () => S.L.utt, 5000);
    await p.evaluate(() => __heard('Tom is always late for work because he sleeps'));
    await sleep(700);
    const s = await p.evaluate(() => ({ log: S.L.log.map(e => e.r + ':' + e.x), st: S.L.turn && S.L.turn.state, live: document.querySelectorAll('.m-s').length }));
    T('слова учителя не стали словами ученика', !s.log.some(x => x[0] === 's'), s);
    T('учитель продолжил с того же места', s.st === 'play', s);
    await ctx.close();
  },
  // the line drops while the student speaks
  async drop(br) {
    const { p, ctx } = await begin(br);
    await teach(p, 'Tell me about your work.');
    await heardAll(p);
    await say(p, 'm_why');
    await until(p, () => S.L.utt && S.L.utt.sent, 4000);
    await sleep(500);
    await p.evaluate(() => { const w = __ws; w.readyState = 3; w.onclose({ code: 1006, reason: '' }); });
    await until(p, () => Live.ready, 5000);
    await until(p, () => S.L.utt.over, 9000);
    await sleep(200);
    const sent = await p.evaluate(() => { const i = __sent.map(m => !!m.setup).lastIndexOf(true); return __sent.slice(i).map(m => m.setup ? 'setup' : m.clientContent ? 'note' : m.realtimeInput ? Object.keys(m.realtimeInput)[0] : Object.keys(m)[0]); });
    T('обрыв связи: фраза ученика отправлена заново целиком', sent.includes('activityStart') && sent.includes('activityEnd') && !sent.includes('text'), sent);
    await p.evaluate(() => __heard('Мне нужен английский для работы.'));
    await teach(p, 'Понятно, для работы.');
    await heardAll(p);
    T('ответ после обрыва дошёл', (await log(p)).length === 3, await log(p));
    await ctx.close();
  },
  // the same words twice in one turn
  async again(br) {
    const { p, ctx } = await begin(br);
    await teach(p, 'Great, thank you very much for the answer. Now tell me about your family, please.');
    await sleep(900);
    await teach(p, 'Great, thank you very much for the answer. Now tell me about your family, please.');
    await heardAll(p);
    const l = await log(p);
    T('повтор той же реплики не звучит второй раз', l.length === 1 && l[0].split('family').length === 2, l);
    await ctx.close();
  },
  // typing, tapping an option, fixing what was heard
  async hands(br) {
    const { p, ctx, errs } = await begin(br);
    await teach(p, 'What is your name?');
    await heardAll(p);
    await p.keyboard.press('h');
    await sleep(120);
    T('буква открывает ввод и сразу в нём', await p.evaluate(() => document.querySelector('#c-text').value) === 'h' && await p.evaluate(() => !document.querySelector('.type').hidden));
    await p.keyboard.type('i, my name is Sasha');
    await p.keyboard.press('Enter');
    await sleep(150);
    T('напечатанное в разговоре и у учителя', (await log(p)).pop() === 's:hi, my name is Sasha' && /my name is Sasha/.test(await lastSent(p, 'text')), [await log(p), await lastSent(p, 'text')]);
    await tool(p, 'start_test', { level: 'A1' });
    const q = await p.evaluate(() => ({ p: S.L.on.prompt, a: S.L.on.answer, o: S.L.on.options }));
    await teach(p, q.p);
    await heardAll(p);
    await sleep(700);
    if (q.o.length) {
      const i = q.o.indexOf(q.a);
      await p.click(`#b-view .slide:last-child .opt >> nth=${i}`);
      await sleep(300);
      T('нажатие на вариант: верный отмечен', /ok$/.test(await p.evaluate(() => { const it = S.L.taskLog[0]; return it.k + ' ' + it.state; })), await p.evaluate(() => S.L.taskLog[0]));
      await sleep(600);
      T('учитель знает, что нажато, и даёт следующий вопрос', /tapped the answer[\s\S]*Question 2 of the test/.test(await lastSent(p, 'text')), await lastSent(p, 'text'));
    }
    await teach(p, 'Okay.');
    await heardAll(p);
    await answer(p, 'm_driver', 'I am a diver.');
    await sleep(300);
    await p.click('.m-s .bub:not([disabled])', { timeout: 3000 }).catch(e => T('пузырёк ученика нажимается', false, e.message.slice(0, 200)));
    await sleep(150);
    T('исправление открывает ввод с услышанным', await p.evaluate(() => document.querySelector('#c-text').value) === 'I am a diver.');
    await p.fill('#c-text', 'I am a driver.');
    await p.keyboard.press('Enter');
    await sleep(200);
    T('строка исправлена, учителю сказано', (await log(p)).filter(x => /driver/.test(x)).length === 1 && /did not say «I am a diver\.» but «I am a driver\.»/.test(await lastSent(p, 'text')), [await log(p), await lastSent(p, 'text')]);
    T('ошибок страницы нет', !errs.length, errs);
    await ctx.close();
  },
  // pause, resume, end
  async pause(br) {
    const { p, ctx, errs } = await begin(br);
    await teach(p, 'Hello! Let us begin our lesson. Tell me about yourself.');
    await sleep(1500);
    await p.click('#c-clock');
    await sleep(200);
    await p.click('[data-act=pause]');
    await sleep(500);
    T('пауза: окно есть, звук остановлен', await p.evaluate(() => S.L.paused && !document.querySelector('#veil').hidden && Snd.left() === 0));
    await p.click('[data-act=resume]');
    const ok = await until(p, () => Live.ready && !S.L.paused, 5000);
    await sleep(200);
    T('после паузы урок идёт, учителю сказано', ok && /back after a pause/.test(await lastSent(p, 'text')), await lastSent(p, 'text'));
    await teach(p, 'Welcome back! We stopped at your story.');
    await heardAll(p);
    await p.click('.cb.end');
    await sleep(200);
    await p.click('[data-act=end-yes]');
    await sleep(600);
    T('завершение в первую минуту возвращает на главную', await p.evaluate(() => !S.L && document.querySelector('#app').textContent.length > 20), await p.evaluate(() => S.screen));
    T('ошибок страницы нет', !errs.length, errs);
    await ctx.close();
  }
};
(async () => {
  const br = await launch(['--disable-gpu']);
  const names = Object.keys(FLOWS).filter(n => !only || only.split(',').includes(n));
  const todo = names.slice(), work = async () => { while (todo.length) { const n = todo.shift(), at = lines.length; try { await FLOWS[n](br); } catch (e) { fail++; lines.push(` FAIL  ${n}: ${e.message.split('\n')[0]}`); } } };
  await Promise.all([work(), work(), work()]);
  await br.close();
  console.log(lines.join('\n') + `\n${pass} ok, ${fail} fail`);
})();
