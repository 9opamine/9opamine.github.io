'use strict';
// Ученик для примера: два месяца занятий для «Статистики». Числа одинаковые при каждом открытии; на сайт не попадает
const journal = (now, topicOf) => {
  let s = 11;
  const R = (a, b) => { s = s * 16807 % 2147483647; return a + (b - a) * (s / 2147483647); }, I = (a, b) => Math.round(R(a, b)), DAY = 864e5, day = t => { const d = new Date(t); return String(d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate()); };
  const ago = [56, 52, 48, 45, 41, 37, 34, 30, 27, 23, 20, 16, 12, 9, 3, 1 / 12], keys = ['trial', 'A2.pres', 'A2.q-order', 'A2.past', 'A1.irr', 'A2.past-did', 'A2.look', 'A2.met', 'A2.past-cont', 'A2.past-both', 'A1.much', 'A2.link', 'A2.past-both', 'A2.story', 'A1.was', 'A2.report'], past = [], days = {}, know = {};
  const add = (t, i, x) => { const k = day(t); (days[k] = days[k] || [0, 0, 0, 0, 0, 0, 0])[i] += x; };
  // пробел с первого урока, который ещё впереди, и сданная проверка первого модуля; несколько тренировок
  know['A1.comp'] = { v: 0.2, n: 0, at: now - 56 * DAY }; know['A2#1'] = { v: 0.93, n: 1, at: now - 28 * DAY };
  for (const [a, r, n, sec] of [[28, 13, 14, 460], [33, 9, 12, 250], [24, 8, 12, 270], [18, 10, 12, 240], [10, 10, 12, 230], [5, 11, 12, 210], [1, 11, 12, 220]]) { add(now - a * DAY, 5, r); add(now - a * DAY, 6, n); add(now - a * DAY, 2, sec); }
  const SL = ['verb', 'art', 'prep', 'order', 'form', 'word'];
  ago.forEach((a, i) => {
    const at = Math.round(now - a * DAY), trial = !i, g = i / 15, half = (n, k) => [Math.min(n, Math.round(n * Math.min(1, Math.max(0.2, k + R(-0.13, 0.13))))), n], t = trial ? null : topicOf(keys[i]), sec = trial ? 610 : I(2560, 3000);
    const e = Math.round((trial ? 60 : 235 + 350 * g) + R(-34, 34)), u = Math.round((trial ? 45 : 285 - 165 * g) + R(-26, 26)), b = Math.max(3, Math.round(15 - 8 * g + R(-2, 2))), m = {};
    for (let j = 0; j < b; j++) { const q = R(0, 1), k = SL[q < 0.34 ? 0 : q < 0.56 ? 1 : q < 0.73 ? 2 : q < 0.84 ? 3 : q < 0.93 ? 4 : 5]; m[k] = (m[k] || 0) + 1; }
    const k = trial ? { choose: half(4, 0.6), fill: half(3, 0.5) } : { choose: half(I(4, 6), 0.72 + 0.2 * g), fill: half(I(4, 5), 0.6 + 0.24 * g), translate: half(I(2, 4), 0.44 + 0.3 * g), fix: half(I(2, 3), 0.56 + 0.26 * g), answer: half(2, 0.7) };
    const r = Object.values(k).reduce((x, y) => x + y[0], 0), n = Object.values(k).reduce((x, y) => x + y[1], 0), p = { at, key: keys[i], t: trial ? 'Пробный урок' : t.t, lv: 'A2', tr: i < 5 ? 'mia' : 'emma', sec, r, n, e, u, w: trial ? 420 : I(980, 1180), s: Math.round(e / 6.4), b, m, d: trial ? 3 : I(5, 9), k };
    if (trial) p.trial = 1; else { p.v = Math.round((r / n) * 100) / 100; const q = know[keys[i]]; know[keys[i]] = { v: keys[i] === 'A2.past-both' && !q ? 0.41 : Math.max(0.64, Math.min(0.96, r / n + 0.1)), n: (q ? q.n : 0) + 1, at, ...(keys[i].startsWith('A1') ? { g: 'A2' } : {}) }; }
    add(at, 0, sec);
    if (!trial && i < 15) {
      const full = i % 4 !== 2, till = full ? 8 : 5, part = (id, n, q, j) => j < till ? [id, 1, ...half(n, q + 0.2 * g)] : [id, 0, 0, 0], h = p.h = { l: [part('words', I(6, 8), 0.76, 0), part('build', I(4, 5), 0.72, 1), part('story', 6, 0.64, 2), part('ear', I(4, 5), 0.42, 3), part('fix', I(3, 5), 0.66, 4), part('trans', I(4, 5), 0.5, 5), [ 'text', +(till > 6), 0, till > 6 ? 1 : 0], ['talk', +(till > 7), 0, till > 7 ? 1 : 0]], s: Math.round((full ? 1500 : 860) - 260 * g + R(-160, 160)) };
      if (full) h.end = at + DAY;
      add(at + DAY * 0.9, 1, h.s);
    }
    past.unshift(p);
  });
  for (let a = 55; a >= 0; a--) if (R(0, 1) < 0.5 + (55 - a) / 110) { const n = I(6, 12); add(now - a * DAY, 2, I(130, 430)); add(now - a * DAY, 4, n); add(now - a * DAY, 3, Math.round(n * Math.min(1, 0.66 + (55 - a) / 240 + R(-0.1, 0.1)))); }
  const W = 'airport:аэропорт|arrive:прибывать|borrow:брать взаймы|bridge:мост|cheap:дешёвый|cheerful:весёлый|choose:выбирать|coast:побережье|comfortable:удобный|crowded:многолюдный|customer:клиент|cut down on:сократить|delay:задержка|delicious:очень вкусный|department:отдел|dessert:десерт|disappointed:разочарованный|dream:мечта|earn:зарабатывать|east:восток|entrance:вход|environment:окружающая среда|exhausted:измотанный|expensive:дорогой|fill in:заполнить|find out:выяснить|fluently:бегло|foreign:иностранный|forget:забывать|fridge:холодильник|get on with:ладить с|give up:бросить|grateful:благодарный|guest:гость|healthy:здоровый|hire:нанимать|housework:работа по дому|improve:улучшать|in advance:заранее|invite:приглашать|journey:путешествие|keep in touch:быть на связи|knowledge:знание|laundry:стирка|lend:одалживать|local:местный|luggage:багаж|meeting:встреча|messy:неопрятный|narrow:узкий|neighbour:сосед|noisy:шумный|opportunity:возможность|order:заказывать|patient:терпеливый|platform:платформа|polite:вежливый|postpone:отложить|promise:обещать|quiet:тихий|quit:уволиться|receipt:чек|recommend:советовать|relative:родственник|reliable:надёжный|rent:аренда|salary:зарплата|save up:копить|seat:место|share:делиться|skill:навык|spicy:острый|surprised:удивлённый|take off:взлетать|tasty:вкусный|tidy:аккуратный|traffic jam:пробка|turn down:отклонить|umbrella:зонт|useful:полезный|weather forecast:прогноз погоды|whole:целый|wide:широкий|worried:обеспокоенный'.split('|').map(x => x.split(':'));
  const HARD = { borrow: 6, lend: 5, 'turn down': 4, exhausted: 3, 'look forward to': 3, receipt: 2, narrow: 1, whole: 1 }, INT = [0, 1, 3, 7, 14, 30], real = past.filter(p => !p.trial);
  const dict = W.map(([en, ru], i) => { const from = real[real.length - 1 - Math.floor(i / W.length * (real.length - 1))], old = (now - from.at) / DAY, box = Math.min(old > 34 ? I(3, 5) : old > 18 ? I(2, 4) : old > 6 ? I(1, 3) : I(0, 1), 5) - (HARD[en] > 3 ? 1 : 0), b = Math.max(0, box); return { en, ru, at: from.at, lt: from.t, lat: from.at, box: b, seen: b ? Math.round(now - Math.min(old, R(0.1, 1.06) * INT[b]) * DAY) : 0, ...(HARD[en] ? { no: HARD[en] } : {}) }; }).reverse();
  return { past, days, know, dict };
};
