const { open, sleep } = require('./mock.cjs');
(async () => {
  const hist = { at: Date.now() - 864e5, key: 'A1.hello', title: 'Знакомство', trial: false, level: 'A1', min: 47, len: 50, summary: 'x', homework: '', next: '', mistakes: [], words: [], notes: [], log: [], facts: [], added: [], parked: [], focus: [] };
  const { b, p, errs } = await open({ store: { trial: true, level: 'A1', name: 'Саша', history: [hist] } });
  await sleep(1500);
  await p.evaluate(() => { const ls = topicOf('A1.be'); nextLesson = () => ls; startLesson(); });
  await sleep(4500);
  console.log(await p.evaluate(() => JSON.stringify({ ready: Live.ready, lines: Live.lines, stage: S.L && S.L.stage, tasks: S.L && S.L.tasks.length, first: (__sent.find(m => m.realtimeInput && m.realtimeInput.text) || {}).realtimeInput, setup: (__sent.find(m => m.setup) || { setup: { systemInstruction: { parts: [{ text: '' }] } } }).setup.systemInstruction.parts[0].text.length })), 'errors', errs.length);
  await b.close();
})();
