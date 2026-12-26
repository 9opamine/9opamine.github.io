// the pages of a student in the new frame: node cabn.cjs WxH[t] light|dark [step,step,...]   pictures v/cn-<w><l|d>-<step>.png
const { launch, sleep, inside } = require('./mock.cjs');
const mm = /^(\d+)x(\d+)(t?)$/.exec(process.argv[2]), th = process.argv[3] || 'light', [w, h, touch] = [+mm[1], +mm[2], !!mm[3]], O = `v/cn-${w}${th[0]}-`;
const at = Date.now() - 864e5;
const at0 = Date.now(), NOTES = [
  { id: 1, k: 'rule', lesson: 'A2.q-order', lt: 'x', at: at0 - 9e7, d: { title: 'Past Simple **вопросы**', lines: ['Did you go → Ты ходил?', 'Did she call → Она звонила?'], example: 'Did you see that film?', hook: 'После did глагол стоит в первой форме: did уже показывает прошлое.' } },
  { id: 2, k: 'table', lesson: 'A2.q-order', lt: 'x', at: at0 - 9e7 + 6e5, d: { title: 'Вопросительные слова', cols: ['Слово', 'Перевод'], rows: [['where', 'где, куда'], ['when', 'когда'], ['why', 'почему'], ['how', 'как']] } },
  { id: 3, k: 'words', lesson: 'A2.q-order', lt: 'x', at: at0 - 9e7 + 12e5, d: { words: [{ en: 'suitcase', ru: 'чемодан' }, { en: 'boarding pass', ru: 'посадочный талон' }, { en: 'delay', ru: 'задержка' }] } },
  { id: 4, k: 'rule', lesson: 'A2.pres', lt: 'x', at: at0 - 3e8, d: { title: 'Present Simple и **Continuous**', lines: ['I work → я работаю (обычно)', 'I am working → я работаю (сейчас)'], example: '', hook: '' } }];
const ST = { trial: true, level: 'A2', name: 'Саша', goal: 'w', aim: 'talk', age: 29, likes: ['film', 'tech', 'trip'], know: { 'A2.pres': { v: 0.9, n: 1, at: at - 9e7 }, 'A2.q-order': { v: 0.48, n: 1, at }, 'A1.some': { v: 0.2, n: 0, at: at - 2e8 } }, history: [{ at, key: 'A2.q-order', title: 'Расспроси о прошлом', level: 'A2', min: 48, len: 50, v: 0.48, homework: 'x', mistakes: [], words: [], notes: [], log: [] }], mem: { facts: [{ x: 'Работает дизайнером интерфейсов', at }, { x: 'Летом едет в Лиссабон', at }, { x: 'Есть собака по кличке Бади', at }], open: '' }, verbs: { sing: { box: 3, seen: at }, begin: { box: 1, seen: at - 864e5 }, drink: { box: 4, seen: at } }, notes: [{ lesson: 'A2.q-order', lt: 'Расспроси о прошлом', at, k: 'rule', d: { k: 'rule', title: 'Past Simple: вопросы', lines: ['Did you go → Ты ходил?', 'Did she call → Она звонила?'], ex: [] } }], dict: [
    ['suitcase', 'чемодан', 'I’ve packed my suitcase.', 0, 0], ['to miss a flight', 'опоздать на рейс', 'We missed our flight because of the traffic.', 0, 0], ['deadline', 'крайний срок', 'The deadline is on Friday.', 1, 1], ['to look forward to', 'ждать с нетерпением', 'I’m looking forward to the weekend.', 3, 1],
    ['boarding pass', 'посадочный талон', 'Can I see your boarding pass?', 5, 2], ['colleague', 'коллега', 'My colleague helped me yesterday.', 2, 6], ['to postpone', 'отложить', 'They postponed the meeting.', 0, 0], ['rude', 'грубый', 'He was rude to the waiter.', 5, 3]
  ].map(([en, ru, ex, box, ago], i) => ({ en, ru, ex, at: at - (i > 4 ? 6 : 0) * 864e5, box, seen: ago ? Date.now() - ago * 864e5 : 0, ...(i < 5 ? { lt: 'Расспроси о прошлом', lat: at } : {}) })) };

const sum = { list: [['words', 1, 8, 8, 7, 4], ['build', 1, 4, 4, 4, 2], ['story', 1, 6, 6, 4, 3], ['ear', 0, 2, 5, 1, 2], ['fix', 0, 0, 3, 0, 2], ['trans', 0, 0, 5, 0, 3], ['text', 0, 0, 1, 0, 5], ['talk', 0, 0, 1, 0, 2]], parts: 8, done: 3, min: 23, left: 14, ok: 16, all: 31, begun: true }, OLD = [['Планы на будущее', 8, 27, 31], ['Еда и магазины', 5, 14, 30], ['Мой обычный день', 8, 24, 29], ['Знакомство с соседями', 0, 0, 30]];
const H = ST.history[0], WITH = { ...ST, history: [{ ...H, hwk: { v: 1, at, sum } }] }, DONE = { v: 1, at, sum: { ...sum, list: sum.list.map(([i, , , a, , m]) => [i, 1, a, a, Math.max(0, a - 1), m]), done: 8, ok: 27 } }, PAST = OLD.map(([title, done, ok, all], i) => ({ ...H, title, key: 'A2.' + ['will', 'some', 'past', 'met'][i], at: at - (i + 1) * 3 * 864e5, hwk: i === 3 ? undefined : { v: 1, at, sum: { ...sum, done, ok, all, begun: done > 0 } } })), FREE = { ...ST, history: [{ ...H, hwk: DONE }] }, SHIFT = { ...ST, history: [0, 1, 2].map(i => ({ ...H, hwk: DONE, at: at - i * 1728e5, v: 0.95, key: 'A2.' + ['pres', 'q-order', 'past'][i], title: ['Расспроси о прошлом', 'Планы на будущее', 'Еда и магазины'][i] })) };
const firm = (v, ...l) => Object.fromEntries(l.map(k => [k, { v, n: 1, at }])), HALF = { ...FREE, know: { ...firm(0.86, 'A2.pres', 'A2.q-order', 'A2.past', 'A2.past-did', 'A2.look', 'A2.met'), ...firm(0.9, 'A2#1') , ...firm(0.8, 'A2.past-cont') } }, WHOLE = { ...FREE, know: firm(0.9, ...Array.from({ length: 10 }, (_, i) => 'A2#' + (i + 1))) };
const cab = (s, sub) => `Cab.open('${s}'${sub ? `, '${sub}'` : ''})`, q = s => `document.querySelector(${JSON.stringify(s)})`, late = (js, t) => `setTimeout(() => ${js}, ${t})`, row = k => q(`#ro .ro-r[data-k="${k}"] .ro-b`) + '.click()';
// [name, store, what is done before the picture, how long to wait]
const STEPS = {
  hw: [WITH, cab('work'), 1700], hw0: [ST, cab('work'), 1700], hwp: [{ ...WITH, history: [...WITH.history, ...PAST] }, cab('work', 'past'), 1700], hwe: [WITH, cab('work', 'past'), 1700], hwd: [{ ...FREE, history: [...FREE.history, ...PAST] }, cab('work'), 1700], hwn: [{ ...FREE, history: [] }, cab('work'), 1700], dayw: [WITH, '', 1100],
  day: [FREE, '', 1100], day2: [FREE, `S.teacher = 'mia'; Cab.who(); Cab.paint()`, 2600], first: [{ ...FREE, history: [], know: {} }, '', 1100], long: [{ ...FREE, level: 'B1', wish: { key: 'B1.perf-two' } }, '', 1100],
  own: [{ ...FREE, wish: { own: { key: 'A2~x', level: 'A2', t: 'Собеседование в компанию', ask: 'Собеседование в компанию', own: true, g: '', v: '' } } }, '', 1100],
  plan: [FREE, cab('plan'), 1700], plan2: [FREE, `${cab('plan')}; ${late(`document.querySelectorAll('#ro .ro-r')[5].firstElementChild.click()`, 900)}`, 2300], plan3: [FREE, `${cab('plan')}; ${late('window.scrollTo(0, 1e6)', 900)}`, 1700],
  planx: [FREE, `${cab('plan')}; ${late(`{ const x = ${q('#pl-x')}; x.focus(); x.value = 'собеседование в компанию'; x.dispatchEvent(new Event('input', { bubbles: true })); }`, 900)}`, 2600], pland: [SHIFT, cab('plan', 'done'), 1700], planb: [FREE, cab('plan', 'B1'), 1700],
  planm: [FREE, `${cab('plan')}; ${late(`${q('.pn[data-m="A2#4"] .pn-b')}.click()`, 900)}`, 2400], planc: [FREE, `${cab('plan')}; ${late(row('A2#1'), 900)}`, 2300], plane: [FREE, `${cab('plan')}; ${late(row('A2!'), 900)}`, 2300], plano: [FREE, `${cab('plan')}; ${late(row('+'), 900)}`, 2300],
  planh: [HALF, cab('plan'), 1700], plang: [FREE, `${cab('plan')}; ${late(`${q('.pn[data-m="gaps"] .pn-b')}.click()`, 900)}`, 2300], plana: [FREE, cab('plan', 'A1'), 1700], planw: [WHOLE, cab('plan'), 1700],
  shift: [SHIFT, `${cab('plan')}; ${late(row('^'), 900)}`, 2300],
  me: [FREE, cab('me'), 1700], like: [FREE, `${cab('me')}; ${late(row('like'), 700)}`, 2100], mem: [FREE, `${cab('me')}; ${late(row('mem'), 700)}`, 2100], study: [FREE, cab('me', 'study'), 1700], lev: [FREE, `${cab('me', 'study')}; ${late(row('level'), 700)}`, 2100], who: [FREE, `${cab('me', 'study')}; ${late(row('who'), 700)}`, 2100], ans: [FREE, `${cab('me', 'study')}; ${late(row('ans'), 700)}`, 2100],
  acc: [FREE, cab('me', 'acc'), 1700], look: [FREE, `${cab('me', 'acc')}; ${late(row('look'), 700)}`, 2100],
  words: [FREE, cab('words', 'words'), 1700], word: [FREE, `${cab('words', 'words')}; setTimeout(() => document.querySelectorAll('.wdr .ro-b')[1].click(), 900)`, 2100], wdel: [FREE, `${cab('words', 'words')}; setTimeout(() => document.querySelectorAll('.wdr .ro-b')[1].click(), 700); setTimeout(() => document.querySelector('.wdr.open [data-act=wdel]').click(), 1500)`, 2300],
  topics: [FREE, `loadSets().then(() => ${cab('words')})`, 2300], topicsd: [FREE, `loadSets().then(() => ${cab('words')}); setTimeout(() => { const m = document.querySelector('.cab').hasAttribute('data-w') ? document.querySelector('#cb-m') : window; m.scrollTo(0, 900); }, 1700)`, 2700], topicsall: [FREE, `loadSets().then(() => ${cab('words')}); setTimeout(() => { const b = document.querySelectorAll('.ws-h button')[2]; b.scrollIntoView({ block: 'center' }); b.click(); }, 1900)`, 3400],
  topicsn: [{ ...FREE, dict: [] }, `loadSets().then(() => ${cab('words')})`, 2300],
  set: [FREE, `loadSets().then(() => ${cab('words', 'fruit')})`, 2300], setx: [FREE, `loadSets().then(() => ${cab('words', 'idioms-animals')})`, 2300], setk: [{ ...FREE, dict: ['apple','banana','orange','lemon','grapes','pear','peach'].map((en, i) => ({ en, ru: 'x', ex: '', at, box: i % 5, seen: Date.now(), set: 'fruit' })) }, `loadSets().then(() => ${cab('words', 'fruit')})`, 2300],
  setp: [FREE, `loadSets().then(() => ${cab('words', 'proverbs')})`, 2300], setf: [FREE, `loadSets().then(() => ${cab('words', 'phrases-cafe')})`, 2300], setw: [FREE, `loadSets().then(() => ${cab('words', 'word-building')})`, 2300],
  vset: [FREE, `loadSets().then(() => ${cab('words', 'v5')})`, 2300],
  find: [FREE, `loadSets().then(() => ${cab('words')}); setTimeout(() => { const x = document.querySelector('#wq'); x.focus(); x.value = 'яблок'; x.dispatchEvent(new Event('input', { bubbles: true })); }, 1200)`, 2600],
  find2: [FREE, `loadSets().then(() => ${cab('words')}); setTimeout(() => { const x = document.querySelector('#wq'); x.focus(); x.value = 'еда'; x.dispatchEvent(new Event('input', { bubbles: true })); }, 1200)`, 2600],
  find3: [FREE, `loadSets().then(() => ${cab('words')}); setTimeout(() => { const x = document.querySelector('#wq'); x.focus(); x.value = 'went'; x.dispatchEvent(new Event('input', { bubbles: true })); }, 1200)`, 2600],
  wadd: [FREE, `loadSets().then(() => ${cab('words')}); setTimeout(() => { const x = document.querySelector('#wq'); x.focus(); x.value = 'flabbergasted'; x.dispatchEvent(new Event('input', { bubbles: true })); }, 1200)`, 2600],
  verbs: [FREE, cab('words', 'verbs'), 1900], 
  notes: [{ ...FREE, notes: NOTES }, cab('words', 'notes'), 1900],
  wdone: [{ ...FREE, dict: FREE.dict.map(d => ({ ...d, seen: Date.now(), box: 2 })) }, cab('words'), 1700], wnone: [{ ...FREE, dict: [] }, cab('words'), 1700], wfin: [FREE, `WordsPage.done = 12; ${cab('words')}`, 1700]
};
(async () => {
  const b = await launch(), errs = [], list = (process.argv[4] || 'hw,day,plan,me,words').split(',');
  const one = async n => {
    const [store, js, wait] = STEPS[n], ctx = await b.newContext({ viewport: { width: w, height: h }, ignoreHTTPSErrors: true, hasTouch: touch, isMobile: touch, colorScheme: th, deviceScaleFactor: +process.env.DPR || 1 }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push(n + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|GPU/.test(m.text())) errs.push(n + ': ' + m.text().slice(0, 300)); });
    await p.addInitScript(o => { for (const k in o) localStorage.setItem('live.' + k, JSON.stringify(o[k])); }, inside({ theme: th, ...store }));
    await p.goto('https://9opamine.github.io/#today');
    await p.waitForSelector('.cab.gl', { timeout: 15000 }).catch(() => errs.push(n + ': no light'));
    await sleep(js ? 300 : wait);
    if (js) { await p.evaluate(js); await sleep(wait); }
    await p.screenshot({ path: O + n + '.png' });
    // nothing may stick out of the window or lie on something else
    const bad = await p.evaluate(() => { const W = innerWidth, out = []; if (document.documentElement.scrollWidth > W) out.push('wide ' + document.documentElement.scrollWidth); for (const e of document.querySelectorAll('.cab button,.cab h1,.cab h2,.cab p,.cab small,.cab b,.cab input')) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && (r.left < -1 || r.right > W + 1) && getComputedStyle(e).visibility !== 'hidden') out.push(`${e.tagName}.${e.className} ${Math.round(r.left)}..${Math.round(r.right)} ${(e.textContent || '').trim().slice(0, 24)}`); if (e.scrollWidth > e.clientWidth + 1 && /^(?:B|SMALL|SPAN|H1)$/.test(e.tagName) && r.width) out.push(`cut ${(e.textContent || '').trim().slice(0, 40)}`); } return [...new Set(out)].slice(0, 8); });
    if (bad.length) console.log(n, bad.join(' | '));
    await ctx.close();
  };
  for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(one));
  console.log(process.argv[2], th, 'errors', errs.length, errs.slice(0, 8)); await b.close();
})();
