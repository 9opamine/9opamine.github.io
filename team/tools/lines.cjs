// The short lines of a lesson: when a fresh one comes, what it knows, and what happens when it does not come.  node lines.cjs [part]
const { open, sleep } = require('./mock.cjs');
const only = process.argv[2] || '';
let pass = 0, fail = 0;
const T = (n, ok, info) => { ok ? pass++ : fail++; console.log(ok ? '  ok  ' : ' FAIL ', n, ok && !process.env.V ? '' : '→ ' + (typeof info === 'string' ? info : JSON.stringify(info) || '').slice(0, 1500)); };
const hist = { at: Date.now() - 864e5, key: 'A1.hello', title: 'Знакомство', trial: false, level: 'A1', min: 47, len: 50, v: 0.7, summary: 'x', homework: '', next: '', mistakes: [{ said: 'She have a dog', correct: 'She has a dog', why: '' }], words: [], notes: [], log: [], facts: [], added: [], parked: [], focus: [] };
const run = async (name, f, o = {}) => {
  if (only && only !== name) return;
  const x = await open({ pack: require('./packs.json'), store: { trial: true, level: 'A1', name: 'Саша', history: [hist] }, ...o }), { p, b, errs } = x;
  const until = async (fn, ms = 9000, a) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const v = await p.evaluate(fn, a); if (v) return v; await sleep(50); } return null; };
  const tool = (n, a) => p.evaluate(([n, a]) => __tool(n, a), [n, a || {}]), heard = () => until(() => S.L && S.L.turn && S.L.turn.done, 20000);
  const says = async (x, ms = 200) => { await p.evaluate(x => { __teach(x); }, x); await heard(); await sleep(ms); };
  const answer = async (clip, text) => { const n = await p.evaluate(() => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length); await p.evaluate(c => __say(c), clip); await until(n => __sent.filter(m => m.realtimeInput && m.realtimeInput.activityEnd).length > n, 7000, n); await p.evaluate(x => __heard(x), text); await sleep(150); };
  const min = m => p.evaluate(m => { S.L.t0 = Date.now() - m * 60000; S.L.elapsed = m * 60000; }, m);
  const line = () => p.evaluate(() => ({ no: Live.ws && Live.ws.no, all: __lines.length, open: __lines.filter(x => x.readyState === 1).length, spare: Live.spare ? (Live.spare.ok ? 'ok' : 'wait') : '', sec: Math.round(Live.sec), ready: Live.ready }));
  const of = n => p.evaluate(n => __sent.filter(m => m.line === n).map(m => m.setup ? { setup: m.setup.systemInstruction.parts[0].text, tools: m.setup.tools[0].functionDeclarations.map(f => f.name) } : m.clientContent ? { tell: m.clientContent.turns.map(t => t.role[0] + ': ' + t.parts[0].text), end: m.clientContent.turnComplete } : m.realtimeInput ? { rt: Object.keys(m.realtimeInput)[0], text: m.realtimeInput.text } : Object.keys(m)[0]), n);
  await sleep(500);
  await p.evaluate(() => { const ls = topicOf('A1.be'); nextLesson = () => ls; startLesson(); });
  if (!await until(() => S.L && Live.ready, 20000)) return T(name + ': урок начался', false);
  try { await f({ ...x, until, tool, says, answer, min, line, of, heard }); } catch (e) { T(name + ': без сбоев', false, String(e.stack || e)); }
  T(name + ': ошибок страницы нет', !errs.length, errs);
  await b.close();
};
(async () => {
  await Promise.all([
    run('long', async ({ p, says, answer, line, of, until }) => {
      await says('Hi, Саша! Как прошёл день?');
      await answer('m_went', 'I went to the lake.');
      let l = await line(); T('long: короткий разговор остаётся на одной линии', l.no === 1 && l.all === 1, l);
      await p.evaluate(() => { Live.sec = 90; });
      await p.evaluate(() => { __teach('Здорово! А как зовут твою сестру и где она живёт сейчас?'); });
      await until(() => !!Live.spare, 3000); l = await line(); T('long: запасная линия открывается, пока преподаватель говорит', l.all === 2 && l.no === 1, l);
      await until(() => Live.ws && Live.ws.no === 2, 9000); l = await line();
      T('long: в тишине разговор переходит на неё, старая закрыта', l.no === 2 && l.open === 1 && l.sec < 3, l);
      const s = await of(2); T('long: первой идёт запись урока, без ответа вслух', s[0].setup && s[1] && s[1].tell && s[1].end === false && s.length === 2, s.slice(1));
      const t = s[1].tell; T('long: реплики слово в слово и по ролям', /^m: Hi, Саша!/.test(t[1]) && /^u: I went to the lake/.test(t[2]) && /^m: Здорово!/.test(t[3]), t);
      T('long: новая линия не здоровается', /in the middle of it: no greeting/.test(t[0]) && !/Greet the student/.test(s[0].setup), [t[0], s[0].setup.slice(0, 900)]);
      await answer('m_sister', 'Her name is Lena.'); const n = await of(2);
      T('long: ответ ученика идёт уже по новой линии', n.some(x => x.rt === 'activityStart') && n.some(x => x.rt === 'activityEnd'), n.slice(2));
      await says('Очень приятно!'); const log = await p.evaluate(() => S.L.log.map(e => e.r + ':' + e.x)); T('long: в разговоре ничего не потеряно', log.length === 5, log);
    }),
    run('step', async ({ p, says, tool, min, line, of, until }) => {
      await says('Hi! How are you?');
      let a = (await of(1))[0]; T('step: у первой линии только инструменты разминки', !a.tools.includes('next_step') && !a.tools.includes('show_task') && a.tools.includes('finish_lesson'), a.tools);
      let r = await tool('next_step'); T('step: раньше времени шаг не меняется и причины вслух нет', /Say nothing about steps or time/.test(r), r);
      await says('Расскажи о себе.', 100);
      await min(3.4); await until(() => Live.ws.no === 2, 6000); a = (await of(2))[0]; T('step: когда пора, новая линия знает, как идти дальше', a && a.tools.includes('next_step') && a.tools.includes('show_task'), a && a.tools);
      r = await tool('next_step'); T('step: шаг меняется, задание уже на экране', /The step "review" begins/.test(r) && /show_task|Read it aloud/.test(r) && await p.evaluate(() => S.L.stage === 'review' && S.L.on && S.L.on.k === 'task'), r);
      await says('Теперь повторим. She have a dog. Что здесь не так?');
      await until(() => Live.ws.no === 3, 9000); const l = await line(), s = await of(l.no); T('step: у шага своя линия и свои указания', l.no >= 3 && /review/.test(s[0].setup) && /The right answer, for you alone/.test(s[1].tell[0]), [l, s[1]]);
      T('step: незакрытое задание передано', /not answered yet/.test(s[1].tell[0]) && /then call check first/.test(s[1].tell[0]), s[1].tell[0]);
    }),
    run('sum', async ({ p, says, until, of }) => {
      await says('Hi! How are you?');
      await p.evaluate(() => { const L = S.L; for (let i = 0; i < 24; i++) { const e = addLog(i % 2 ? 't' : 's', (i % 2 ? 'Teacher line ' : 'Student line ') + i); e.done = true; } Live.sec = 90; });
      await says('И последний вопрос на сегодня: что ты любишь?');
      await until(() => S.L.sum, 5000); await until(() => Live.ws.no === 2, 9000);
      const st = await p.evaluate(() => ({ sum: S.L.sum, facts: S.mem.facts.map(x => x.x), lf: S.L.facts, marked: S.L.log.filter(e => e.sum).length, log: S.L.log.length })); T('sum: старые реплики сжаты в несколько предложений', /Barsik/.test(st.sum) && st.marked >= 8, st);
      T('sum: факт об ученике запомнен один раз', st.facts.filter(x => /Барсик/.test(x)).length === 1 && st.lf.length === 1, st);
      await p.evaluate(() => { Live.sec = 90; }); await says('Good.'); await until(() => Live.ws.no === 3, 9000); const s = await of(3), t = s[1].tell;
      T('sum: в новой линии конспект и последние реплики', /The talk so far: They talked/.test(t[0]) && t.length >= 12 && t.length < 20, [t.length, t[0]]);
    }),
    run('fail', async ({ p, says, answer, line, until }) => {
      await says('Hi! How are you?');
      await p.evaluate(() => { const W = window.WebSocket; window.WebSocket = class extends W { send(x) { if (/"setup"/.test(x) && !window.__fine) { setTimeout(() => this.close(4429), 30); return; } super.send(x); } }; Live.sec = 90; });
      await says('Расскажи о своём дне подробнее, пожалуйста.'); await sleep(900);
      let l = await line(); T('fail: запасная не открылась, урок идёт по старой линии', l.no === 1 && l.ready && !l.spare && await p.evaluate(() => !S.L.failed), l);
      await answer('m_went', 'I went to work.'); await says('Молодец!'); T('fail: разговор не прервался', (await p.evaluate(() => S.L.log.map(e => e.r).join(''))) === 'tst', await p.evaluate(() => S.L.log.map(e => e.x)));
      await p.evaluate(() => { window.__fine = true; Live.spareAt = 0; }); await until(() => Live.ws.no > 1 && Live.ready, 5000); l = await line(); T('fail: позже новая попытка удаётся', l.no > 1 && l.open === 1, l);
    }),
    run('busy', async ({ p, says, answer, line, until }) => {
      await says('Hi! How are you?');
      await p.evaluate(() => { Live.sec = 90; __teach('Расскажи, пожалуйста, как прошли твои выходные и что тебе понравилось больше всего.'); });
      await until(() => Live.spare && Live.spare.ok, 4000);
      const at = await p.evaluate(() => new Promise(ok => { __say('m_about'); const e = setTimeout(() => ok({ no: Live.ws.no, speaking: false, state: S.L.ear.state }), 6000), t = setInterval(() => { if (S.L.ear.speaking) { clearInterval(t); clearTimeout(e); setTimeout(() => ok({ no: Live.ws.no, speaking: S.L.ear.speaking }), 300); } }, 20); }));
      T('busy: пока ученик говорит, линия не меняется', at.no === 1 && at.speaking, at);
      await until(() => S.L.utt && S.L.utt.over, 6000); await p.evaluate(() => __heard('I went to the lake.')); await sleep(500); T('busy: и пока ждём ответа, тоже', (await line()).no === 1, await line());
      await says('Отлично!'); await until(() => Live.ws.no === 2, 6000); const l = await line(); T('busy: меняется после ответа', l.no === 2 && l.open === 1, l);
      T('busy: перебитая реплика и ответ на месте', (await p.evaluate(() => S.L.log.map(e => e.r).join(''))) === 'tst', await p.evaluate(() => S.L.log.map(e => e.r + ':' + e.x)));
    })
  ]);
  console.log('lines', pass, 'ok,', fail, 'fail');
})().catch(e => { console.error(e); process.exit(1); });
