'use strict';
// The placement test. The app alone works out the level: the teacher only asks the questions and hears the answers.
// Every answer moves the estimate, right ones up and wrong ones down, and no single one decides it: a slip or a word
// that was heard wrong costs a little, not two levels.

// Six questions a level, so a second test is not the same one, and two sentences to translate. The right option never
// sounds like a wrong one: "had" and "have" are the same word to a microphone.
const TEST_BANK = [
  { id: 'A1-1', lv: 'A1', p: 'I ___ very tired today.', o: ['am', 'is', 'are'], a: 'am' },
  { id: 'A1-2', lv: 'A1', p: 'My sister ___ a doctor.', o: ['am', 'is', 'are'], a: 'is' },
  { id: 'A1-3', lv: 'A1', p: '___ you like coffee?', o: ['Do', 'Are', 'Is'], a: 'Do' },
  { id: 'A1-4', lv: 'A1', p: 'There ___ three cups on the table.', o: ['am', 'is', 'are'], a: 'are' },
  { id: 'A1-5', lv: 'A1', p: 'This is my sister. ___ name is Anna.', o: ['She', 'Her', 'He'], a: 'Her' },
  { id: 'A1-6', lv: 'A1', p: 'Переведи: «Мы друзья».', a: 'We are friends.' },
  { id: 'A1-7', lv: 'A1', p: 'Переведи: «У меня есть собака».', a: 'I have a dog.' },
  { id: 'A2-1', lv: 'A2', p: 'Yesterday I ___ to the cinema.', o: ['go', 'went', 'will go'], a: 'went' },
  { id: 'A2-2', lv: 'A2', p: '___ you see him last night?', o: ['Do', 'Did', 'Were'], a: 'Did' },
  { id: 'A2-3', lv: 'A2', p: 'This film is ___ than the book.', o: ['good', 'better', 'the best'], a: 'better' },
  { id: 'A2-4', lv: 'A2', p: 'Be quiet! The baby ___.', o: ['sleeps', 'is sleeping', 'slept'], a: 'is sleeping' },
  { id: 'A2-5', lv: 'A2', p: "We haven't got ___ milk.", o: ['some', 'any', 'a'], a: 'any' },
  { id: 'A2-6', lv: 'A2', p: 'Переведи: «Я не работал вчера».', a: "I didn't work yesterday." },
  { id: 'A2-7', lv: 'A2', p: 'Переведи: «Я позвоню тебе завтра».', a: 'I will call you tomorrow.' },
  { id: 'B1-1', lv: 'B1', p: 'I ___ here since 2020.', o: ['live', 'am living', 'have lived'], a: 'have lived' },
  { id: 'B1-2', lv: 'B1', p: 'If it rains tomorrow, we ___ at home.', o: ['stay', 'will stay', 'would stay'], a: 'will stay' },
  { id: 'B1-3', lv: 'B1', p: '___ you ever been to London?', o: ['Did', 'Have', 'Were'], a: 'Have' },
  { id: 'B1-4', lv: 'B1', p: 'When she called, I ___ dinner.', o: ['cook', 'was cooking', 'have cooked'], a: 'was cooking' },
  { id: 'B1-5', lv: 'B1', p: "You ___ smoke here. It's forbidden.", o: ["mustn't", "don't have to", 'can'], a: "mustn't" },
  { id: 'B1-6', lv: 'B1', p: 'This house ___ in 1950.', o: ['built', 'was built', 'is building'], a: 'was built' },
  { id: 'B1-7', lv: 'B1', p: 'Переведи: «Я живу здесь уже пять лет».', a: 'I have lived here for five years.' },
  { id: 'B2-1', lv: 'B2', p: 'I wish I ___ how to drive.', o: ['know', 'knew', 'will know'], a: 'knew' },
  { id: 'B2-2', lv: 'B2', p: 'By next June I ___ here for ten years.', o: ['am working', 'will work', 'will have worked'], a: 'will have worked' },
  { id: 'B2-3', lv: 'B2', p: 'She asked me where ___.', o: ['did I live', 'I lived', 'do I live'], a: 'I lived' },
  { id: 'B2-4', lv: 'B2', p: 'He suggested ___ a taxi.', o: ['to take', 'taking', 'took'], a: 'taking' },
  { id: 'B2-5', lv: 'B2', p: 'My car ___ right now, so I came by bus.', o: ['repairs', 'is repairing', 'is being repaired'], a: 'is being repaired' },
  { id: 'B2-6', lv: 'B2', p: "I'm not used to ___ so early.", o: ['get up', 'getting up', 'got up'], a: 'getting up' },
  { id: 'B2-7', lv: 'B2', p: 'Переведи: «Если бы я знал об этом вчера, я бы пришёл».', a: 'If I had known about it yesterday, I would have come.' },
  { id: 'C1-1', lv: 'C1', p: 'Not only ___ late, but he also forgot the documents.', o: ['he was', 'was he', 'had he'], a: 'was he' },
  { id: 'C1-2', lv: 'C1', p: '___ you need any help, just let me know.', o: ['Unless', 'Should', 'Would'], a: 'Should' },
  { id: 'C1-3', lv: 'C1', p: 'Hardly ___ the door when the phone rang.', o: ['I opened', 'did I open', 'had I opened'], a: 'had I opened' },
  { id: 'C1-4', lv: 'C1', p: "I'd rather you ___ anyone about this.", o: ["don't tell", "didn't tell", "won't tell"], a: "didn't tell" },
  { id: 'C1-5', lv: 'C1', p: 'Little ___ that the meeting had been cancelled.', o: ['he knew', 'he did know', 'did he know'], a: 'did he know' },
  { id: 'C1-6', lv: 'C1', p: "It's high time we ___ home.", o: ['go', 'went', 'will go'], a: 'went' },
  { id: 'C1-7', lv: 'C1', p: 'Переведи: «Как бы трудно это ни было, мы справимся».', a: 'However hard it is, we will manage.' }
];
// the last question is a talk: two or three sentences show more than any choice of words
const TALK_BANK = {
  A1: 'Расскажи по-английски о себе: два-три предложения.',
  A2: 'What did you do last weekend?',
  B1: 'Tell me about a trip you will always remember.',
  B2: 'If you could change one thing about your work or studies, what would it be, and why?',
  C1: 'How do you think your field will change in the next ten years?'
};
const TEST_LEN = 8;

const Place = {
  scale: ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'],
  // how likely a student of level s is to answer a question of level k: they know what is below their level, are fairly
  // sure at it, and guess above it. One of three options is right by chance; a translation is not
  right(s, k, choice) {
    const g = choice ? 0.3 : 0.04;
    return g + (1 - g - 0.04) / (1 + Math.exp(-2.2 * (s - k + 0.45)));
  },
  // what is known before the first answer: the student's own guess about their level, and it weighs little
  start(own) {
    const c = this.scale.indexOf(own), p = this.scale.map((x, s) => c < 0 ? 1 : 0.35 + Math.exp(-((s - c) ** 2) / 4.5));
    return this.norm(p);
  },
  norm(p) { const sum = p.reduce((a, b) => a + b, 0); return p.map(x => x / sum); },
  // done: [{ lv, ok, choice }] or [{ talk: 'B1' }]; the chances of each level after these answers
  chances(own, done) {
    let p = this.start(own);
    for (const r of done) {
      if (r.talk) { const c = this.scale.indexOf(r.talk); if (c >= 0) p = p.map((x, s) => x * (0.22 + 0.78 * Math.exp(-((s - c) ** 2) / 2.6))); continue; }
      const k = this.scale.indexOf(r.lv);
      p = p.map((x, s) => { const q = this.right(s, k, r.choice); return x * (r.ok ? q : 1 - q); });
    }
    return this.norm(p);
  },
  best(p) { return p.indexOf(Math.max(...p)); },
  level(own, done) { return this.scale[this.best(this.chances(own, done))]; },
  // the level whose question tells the most now
  next(own, done) {
    const p = this.chances(own, done), h = q => -q.reduce((a, x) => a + (x > 0 ? x * Math.log(x) : 0), 0);
    let top = 1, gain = -1;
    for (let k = 1; k <= 5; k++) {
      const y = p.map((x, s) => x * this.right(s, k, true)), n = p.map((x, s) => x * (1 - this.right(s, k, true))), py = y.reduce((a, b) => a + b, 0), g = h(p) - py * h(this.norm(y)) - (1 - py) * h(this.norm(n));
      if (g > gain + 1e-9) { gain = g; top = k; }
    }
    // the first question is an easy one for the student's own guess; no jumps over a level after that
    const last = done.filter(r => r.lv).pop();
    if (!last) return this.scale[Math.max(1, Math.min(4, own ? this.scale.indexOf(own) : 2))];
    const at = this.scale.indexOf(last.lv);
    return this.scale[Math.max(1, Math.min(5, Math.max(at - 1, Math.min(at + 1, top))))];
  },
  // sure enough to stop before the last question
  sure(own, done) { return done.length >= 3 && Math.max(...this.chances(own, done)) > (done.length >= 6 ? 0.9 : 0.955); }
};
