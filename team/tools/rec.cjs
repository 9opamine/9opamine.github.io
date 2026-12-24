// the results of a lesson, scene by scene: node rec.cjs out steps "WxH[t],theme[,variant]" …
// steps: rec up fix0 rub fix1 fix2 fixn new pic use use1 end hub hfix hnew hsay    variants: trial lost short plain long up pics w1..w12 calm nogl
const { open, sleep } = require('./mock.cjs');
const REP = now => ({ at: now, key: 'A2.3', title: 'Неправильные глаголы', trial: false, level: '', strengths: '', focus: [], teacher: process.env.WHO || 'emma', min: 48, len: 50, summary: 'Ты рассказал о поездке и ==ни разу не сбился== на настоящее время. Осталось запомнить форму четырёх глаголов: ==went, bought, thought и caught==.', homework: 'Напиши три предложения о прошлых выходных. Используй went, saw и had.', next: 'Вопросы в прошедшем времени', right: 7, total: 9, how: 'finished', parked: ['разница made и did'], facts: ['Летом был в Турции'], added: [], notes: [], pics: [], talk: [], astray: 0,
  mistakes: [{ said: 'I go to Turkey last summer', correct: 'I went to Turkey last summer.', note: 'Прошлое лето уже закончилось, поэтому нужен Past Simple' }, { said: 'She don’t like coffee', correct: 'She doesn’t like coffee.', note: 'После he, she, it в отрицании нужно doesn’t' }, { said: 'I am agree with you', correct: 'I agree with you.', note: 'Agree уже глагол, am не нужен' }, { said: 'We went school together', correct: 'We went to school together.', note: 'Движение куда-то: go to' }],
  words: [{ en: 'deadline', ru: 'крайний срок' }, { en: 'to look forward to', ru: 'с нетерпением ждать' }, { en: 'trip', ru: 'поездка' }],
  log: [{ r: 't', x: 'Привет, Саша! Tell me about your trip. How was it?', tr: 'Расскажи о своей поездке. Как всё прошло?' }, { r: 's', x: 'I go to Turkey last summer' }, { r: 't', x: 'I went to Turkey. We have a deadline on Friday. Повтори.' }, { r: 's', x: 'We have a deadline on Friday' }, { r: 't', x: 'Отлично! I look forward to our next lesson.', tr: 'Жду нашего следующего урока' }] });
const MORE = ['airport|аэропорт', 'boarding pass|посадочный талон', 'luggage|багаж', 'to check in|регистрироваться на рейс', 'delay|задержка', 'gate|выход на посадку', 'window seat|место у окна', 'customs|таможня', 'connecting flight|рейс с пересадкой', 'to take off|взлетать', 'landing|посадка', 'jet lag|смена часовых поясов'].map(x => { const [en, ru] = x.split('|'); return { en, ru }; });
const LONG = { title: 'Фразовые глаголы на каждый день', summary: 'Сегодня ты уверенно рассказал о своём утре и сам заметил две ошибки в порядке слов, это большой шаг вперёд. Фразовые глаголы ==get up, wake up, turn off и put on== уже звучат естественно, а вот ==give up и run out of== пока путаются по смыслу: в быстрой речи ты заменял их русскими словами. На следующем уроке мы вернёмся к ним в разговоре о работе, а потом разберём, где частица стоит после дополнения: turn it off, а не turn off it. Обрати внимание и на ударение: в таких глаголах оно падает на частицу. И последнее: ты начал говорить длинными предложениями, так держать, это слышно в каждом ответе.' };
function make(v) {
  const r = REP(Date.now() - (/hub/.test(v) ? 864e5 : 0));
  if (/trial|lost/.test(v)) Object.assign(r, { trial: true, title: 'Знакомство', key: '', min: 10, len: 10, level: /lost/.test(v) ? '' : 'B1', summary: 'Познакомились', homework: '', strengths: 'Ты свободно говоришь о себе и уверенно строишь вопросы.', focus: ['Прошедшее время неправильных глаголов', 'Предлоги времени и места', 'Порядок слов в вопросах'], mistakes: r.mistakes.slice(0, 2), right: 6, total: 10 });
  if (/lost/.test(v)) Object.assign(r, { min: 4, strengths: '', focus: [], how: 'quit', right: 1, total: 2 });
  if (/short/.test(v)) Object.assign(r, { min: 9, how: 'quit', summary: '', homework: '', right: 1, total: 2, mistakes: r.mistakes.slice(0, 1), words: [] });
  if (/bare/.test(v)) Object.assign(r, { min: 3, how: 'quit', summary: '', homework: '', right: 0, total: 0, mistakes: [], words: [] });
  if (/plain/.test(v)) Object.assign(r, { right: 0, total: 0 });
  if (/long/.test(v)) Object.assign(r, LONG);
  if (/up/.test(v)) r.up = 'B1';
  if (/one/.test(v)) r.mistakes = r.mistakes.slice(0, 1);
  if (/tall/.test(v)) r.mistakes = [{ said: 'Yesterday I have went to the shop because we was needing milk and bread for the breakfast', correct: 'Yesterday I went to the shop because we needed milk and bread for breakfast.', note: 'Yesterday говорит, что время закончилось: нужен Past Simple, без have. С needs не используют длительное время.' }];
  const m = /w(\d+)/.exec(v); if (m) r.words = [...r.words, ...MORE].slice(0, +m[1]);
  if (/pics/.test(v)) r.pics = ['Нарисуй the sun', 'Напиши went'].map((q, i) => ({ q, img: 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><path d="${i ? 'M60 150l30 60 30-60 30 60 30-60M220 180q30-40 60 0t60 0' : 'M200 90a60 60 0 1 0 .1 0M200 40v26M200 234v26M90 150h26M284 150h26'}" fill="none" stroke="#1b42ff" stroke-width="9" stroke-linecap="round"/></svg>`).toString('base64') }));
  return r;
}
module.exports = { make };
if (require.main === module) (async () => {
  const [out, what, ...list] = process.argv.slice(2), want = what.split('+');
  await Promise.all(list.map(async (spec, n) => {
    const [size, theme = 'light', v = ''] = spec.split(','), [, w, h, t] = /(\d+)x(\d+)(t?)/.exec(size), rep = make(v), trial = /trial|lost/.test(v), guest = trial || /guest/.test(v);
    const { b, p, errs } = await open({ w: +w, h: +h, touch: !!t, dpr: +(process.env.DPR || (t ? 2 : 1)), calm: /calm/.test(v), once: true, guest, store: { theme, name: guest ? '' : 'Саша', level: 'A2', trial: true, history: [rep], ...(guest ? {} : { met: true }) } });
    if (/nogl/.test(v)) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; }), await p.reload();
    await sleep(300);
    await p.evaluate(f => openReport(S.history[0], f), !/hub/.test(v));
    const shot = async (m, ms = 1500) => { if (!want.includes(m)) return; await sleep(ms); await p.screenshot({ path: `v/rc-${out}${n + 1}-${m}.png` });
      const over = await p.evaluate(() => { const q = s => document.querySelector(s), E = q('.ent').getBoundingClientRect(), bad = [], K = q('#ent-k').getBoundingClientRect(), P = q('#ent-pn').getBoundingClientRect(), T = q('.en-t').getBoundingClientRect(), Q = q('#ent-q').getBoundingClientRect(), R = x => [x.left, x.top, x.right, x.bottom].map(Math.round).join(',');
        if (K.left < P.left - .5 || K.right > P.right + .5 || K.top < P.top - .5 || K.bottom > P.bottom + .5) bad.push('panel outside the light ' + R(K) + ' / ' + R(P));
        if (Q.top < T.bottom - 1) bad.push('title over the head ' + Math.round(Q.top) + ' ' + Math.round(T.bottom));
        if (q('.ent').dataset.full === 'low' && K.top < Q.bottom - 1) bad.push('panel over the title ' + Math.round(K.top) + ' ' + Math.round(Q.bottom));
        const o = Enter.room(); if (q('.ent').dataset.full === 'low') bad.push(`light ${Math.round(o.h)}px`.concat(o.h < 90 ? ' LOW' : ''));
        for (const x of document.querySelectorAll('.ent:not(.en-old) :is(button,.rc-t,.sl-x,.sl-w,.rc-w b,.rc-w small,h1)')) { const r = x.getBoundingClientRect(); if (!r.width || x.closest('.sl-g')) continue; if (r.left < E.left - .5 || r.right > E.right + .5 || r.top < E.top - .5 || r.bottom > E.bottom + .5) bad.push('out ' + (x.id || x.className || x.textContent.slice(0, 20)) + ' ' + R(r)); if (x.scrollWidth > x.clientWidth + 1 && getComputedStyle(x).display !== 'inline') bad.push('cut «' + x.textContent.slice(0, 26) + '» ' + x.scrollWidth + '>' + x.clientWidth); }
        const c = q('.rc-t'); if (c && c.scrollHeight > c.clientHeight + 1) bad.push(`text scrolls ${c.scrollHeight}/${c.clientHeight}`);
        return bad; });
      console.log(n + 1, spec, m, over.join(' | ')); };
    const f = async k => { await p.waitForFunction(k => { const e = document.querySelector('.ent:not(.en-old)'); return e && e.dataset.f === k; }, k, { timeout: 12000 }); await sleep(350); };
    const go = () => p.evaluate(() => document.querySelector('#ent-go').click()), press = q => p.evaluate(q => document.querySelector(q).click(), q);
    const left = () => want.filter(x => !done.has(x)).length, done = new Set(), S_ = async (m, ms) => { done.add(m); await shot(m, ms); };
    try {
      await f('rec');
      if (/hub/.test(v)) { await S_('hub', 2200); if (want.includes('hsay')) { await press('[data-v=say]'); await f('talk'); await S_('hsay'); await press('.en-t .en-b'); await f('rec'); } if (want.includes('hfix')) { await press('.rc-g [data-v=fix]'); await f('fix'); await S_('hfix'); await press('#ent-w button, .en-t .en-b'); await f('rec'); } if (want.includes('hnew')) { await press('.rc-g [data-v=new]'); await f('new'); await S_('hnew', 2000); } }
      else {
        await S_('rec', 2600); if (left()) await go();
        if (/lost/.test(v)) { await S_('end'); }
        else {
          if (rep.up) { await sleep(900); await S_('up', 2000); if (left()) await go(); }
          if (left() && rep.mistakes.length) {
            await f('fix'); await sleep(900); await S_('fix0', 900);
            for (let i = 0; i < rep.mistakes.length && left(); i++) {
              await go(); if (!i && want.includes('rub')) { done.add('rub'); await sleep(620); await p.screenshot({ path: `v/rc-${out}${n + 1}-rub.png` }); }
              await p.waitForFunction(() => Recap.silt.fixed, null, { timeout: 9000 });
              if (i === 0) await S_('fix1', 1700); if (i === 1) await S_('fix2', 1700); if (i === rep.mistakes.length - 1) await S_('fixn', 1700);
              await sleep(300); await go(); await sleep(900);
            }
          }
          if (left() && rep.words.length) { await f('new'); await S_('new', 2200); await go(); }
          if (left() && rep.pics.length) { await f('pic'); await S_('pic', 1500); await go(); }
          if (left()) { await f('use'); await S_('use', 1600); await press('[data-v=up]'); await S_('use1', 1900); if (left()) { await go(); await sleep(2600); await p.screenshot({ path: `v/rc-${out}${n + 1}-end.png` }); } }
        }
      }
    } catch (e) { console.log(n + 1, spec, 'STOPPED', String(e).slice(0, 300)); await p.screenshot({ path: `v/rc-${out}${n + 1}-stop.png` }); }
    console.log(n + 1, spec, 'errors', errs.length, errs.slice(0, 3));
    await b.close();
  }));
})().catch(e => { console.error(String(e).slice(0, 700)); process.exit(1); });
