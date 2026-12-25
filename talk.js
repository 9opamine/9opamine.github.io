'use strict';
// The parts of a talk. A conversation without a shape dies after five minutes, and the teacher begins to ask the same things over and over. So the
// app leads it from one small thing to the next, and each of them has a card: the student sees what it is about and how one can begin.
// lv: the first and the last level it suits. t, x: the card. en: the first words, by level. say: what the teacher does; the first line opens the
// part, each of the others follows an answer of the student. more: the same part once more, about something else: when a lesson is long and the
// student is quick, all the parts have been there before the time is over; r is then 1.
const TALKS = (() => {
  const topic = L => L.lesson.rule ? 'with today\'s rule' : `close to today's topic, «${L.lesson.t}»`;
  const mend = 'put right the one or two mistakes that matter most (mark_mistake) and let the student say it right';
  const easy = L => /^A[01]$/.test(L.lesson.level), own = L => (L.lesson.say || []).slice(0, 1).filter(Boolean);
  return {
    me: { lv: ['A0', 'A1'], t: 'Расскажи о себе', x: 'Пять коротких предложений. Преподаватель слушает, а потом спросит подробнее.', en: own, say: L => [
      `ask the student to say five short sentences about themselves, ${topic(L)}. Help with the first one, then listen and do not interrupt.`,
      'react to what they have told like someone who has listened, then ask one easy question about it.',
      'react to it and ask one more easy question.',
      `say what was good, then ${mend}.`] },
    story: { lv: ['A2', 'C1'], t: 'Расскажи историю', x: 'Из своей жизни, пять-шесть предложений. Преподаватель слушает и не перебивает.', en: () => ['One day…', 'Then…', 'In the end…'], more: ['Ещё одна история', 'Теперь о\u00a0дороге: что-то забыто, потеряно или перепутано. Снова пять-шесть предложений.'], say: (L, r) => [
      r ? 'ask for one more story, about a journey or a day when something was forgotten, lost or mixed up. Listen and do not interrupt.' : `ask the student for a short story from their own life, five or six sentences, ${topic(L)}. Say that you will listen and not interrupt, and wait.`,
      'react to the story like someone who has listened, then ask one question about it.',
      'react to it and ask one more question, about a detail of the story.',
      `say what was good in the story, then ${mend}.`] },
    ask: { lv: ['A1', 'C1'], if: L => L.lesson.mod > 1 || L.lesson.n > 2 || !easy(L), t: 'Теперь спрашиваешь ты', x: 'Том всегда голоден и вечно опаздывает. Задай ему пять вопросов, отвечать за него будет преподаватель.', en: L => easy(L) ? ['Are you…?', 'What is your…?', 'Where…?'] : L.lesson.level === 'A2' ? ['Did you…?', 'Why…?', 'How often…?'] : ['Have you ever…?', 'What would you…?', 'How long have you…?'], more: ['Спроси Анну', 'Анна всё планирует, и\u00a0свободного времени у\u00a0неё почти нет. Задай ей пять вопросов, отвечать за\u00a0неё будет преподаватель.'], say: (L, r) => [
      `now the student asks and you answer for ${r ? 'Anna Brown, who plans everything and has almost no free time' : 'Tom Brown, who is always hungry and always late'}. Say so in one sentence, ask for the first question, ${topic(L)}, and wait.`,
      ...Array(4).fill(`if the question was built wrong, say it right and let the student ask it once more; otherwise answer as ${r ? 'Anna' : 'Tom'}, in one or two short funny sentences, and ask for the next question.`),
      `answer as ${r ? 'Anna' : 'Tom'}, step out of the role and say which of the questions was the best and why.`] },
    guess: { lv: ['A0', 'C1'], if: L => L.pack && L.pack.words.length > 3, t: 'Угадай слово', x: 'Преподаватель описывает одно из сегодняшних слов, ты угадываешь. Потом наоборот.', en: L => easy(L) ? ['Is it…?'] : ['Is it…?', 'It is something that…', 'You need it when…'], more: ['Угадай ещё', 'Теперь начинаешь\u00a0ты: опиши одно из\u00a0сегодняшних слов, преподаватель угадает. Потом наоборот.'], say: (L, r) => r ? [
      `once more with today's words (${L.pack.words.map(w => w.en).join(', ')}), those that have not been there yet: ask the student to describe one of them without naming it, and wait.`,
      'guess it, put right what was wrong in the description, and ask for one more word.',
      'guess it. Now you describe a word of today in two or three simple sentences: ask what it is, and wait.',
      'say whether it is right and what was good in the descriptions.'] : [
      `a guessing game with today's words (${L.pack.words.map(w => w.en).join(', ')}): describe one of them in two or three simple English sentences without naming it, ask what it is, and wait.`,
      'say whether it is right, then describe one more word the same way and wait.',
      'say whether it is right. Now the student describes a word of today and you guess: ask them for two or three sentences.',
      'guess the word. Put right what was wrong in the description, then let them describe one more.',
      'guess it and say what was good in the description.'] },
    quick: { lv: ['A0', 'C1'], t: 'Пять быстрых вопросов', x: 'Отвечай сразу, одной фразой, не раздумывая.', en: () => [], more: ['Ещё пять быстрых вопросов', 'Теперь о\u00a0планах и\u00a0мечтах. Снова сразу и\u00a0одной фразой.'], say: (L, r) => [
      r ? 'five more quick questions, now about the student\'s plans and dreams, one at a time: say so and ask the first one.' : `five quick questions about the student, one at a time, ${topic(L)}: say so and ask the first one.`,
      ...Array(4).fill('react in two or three words and ask the next quick question.'),
      `react to it, then ${mend}.`] },
    lie: { lv: ['A2', 'C1'], t: 'Две правды и одна выдумка', x: 'Дедушка Джо расскажет о себе три вещи, одна из них выдумка. Угадай какая. Потом твоя очередь.', en: () => ['I think it is the first one because…', 'Once I…', 'I have never…'], more: ['Почему Том опоздал', 'Том назовёт три причины, правда из\u00a0них только одна. Угадай какая. Потом придумай три своих.'], say: (L, r) => r ? [
      'a game: you play Tom Brown, who is late again. Give three funny reasons in three short sentences; only one of them is true. Ask which one, and wait.',
      'say which one it was. Now the student is late: ask for three reasons, one of them true, and wait.',
      'guess which reason is the true one, say why you think so, and ask whether you are right.',
      `react to it, then ${mend}.`] : [
      `a game: you play Grandpa Joe, who loves stories about the past. Say three short sentences about your life, ${topic(L)}; one of them is not true. Ask which one, and wait.`,
      'say which one it was. Now it is the student\'s turn: ask for three sentences about themselves, one of them not true, and wait.',
      'ask one sly question about one of the three sentences.',
      'guess which sentence is not true, say why you think so, and ask whether you are right.',
      `react to it, then ${mend}.`] },
    sides: { lv: ['A2', 'C1'], t: 'За или против', x: 'Преподаватель скажет спорную мысль. Скажи, что ты об этом думаешь, и объясни почему.', en: () => ['I think…', 'I don’t agree because…', 'It depends on…'], more: ['Чужая сторона', 'Новая мысль, и\u00a0теперь защищай её, даже если думаешь иначе.'], say: (L, r) => [
      r ? 'say one funny sentence about everyday life that hardly anybody would agree with; the student has to defend it. Ask for two reasons, and wait.' : `say one sentence about everyday life that people argue about, ${topic(L)}, and ask what the student thinks and why.`,
      'take the other side, kindly, with one reason, and ask what they say to that.',
      'react to it and ask for an example from their own life.',
      `say what was convincing, then ${mend}.`] },
    fix: { lv: ['A2', 'C1'], t: 'Что-то пошло не так', x: 'Короткая история с неприятностью. Найди выход и объясни его по-английски.', en: () => ['First I will…', 'Excuse me, could you…?', 'I would…'], more: ['Новая неприятность', 'Другая история, и\u00a0снова всё идёт не\u00a0по\u00a0плану. Что теперь?'], say: (L, r) => [
      `tell in two sentences about ${r ? 'another small trouble, on a journey or at a party' : `a small everyday trouble, ${topic(L)}`}; the student is in the middle of it. Ask what they do.`,
      'make it a little harder: something goes wrong with their plan. Ask what they do now.',
      'play the other person of this situation in one or two sentences and let the student answer.',
      `say in one sentence how it all ended, then ${mend}.`] },
    why: { lv: ['A1', 'C1'], t: 'Почемучка Мия', x: 'Мие восемь лет, и она на всё спрашивает «почему?». За неё говорит преподаватель. Отвечай, пока ей не станет понятно.', en: () => ['Because…'], say: L => [
      `you play Mia, 8, who always asks "why?". Say so in one sentence, ask as Mia one simple question about the student's day, ${topic(L)}, and wait.`,
      ...Array(3).fill('ask as Mia, in a few childlike words, why it is so. Never the same words twice.'),
      `let Mia be content in one funny sentence and step out of the role. Then ${mend}.`] },
    meet: { lv: ['A2', 'C1'], t: 'Договорись о встрече', x: 'Анна всё планирует, и свободного времени у неё почти нет. Найдите день и час. За Анну говорит преподаватель.', en: () => ['Are you free on…?', 'How about…?', 'What time…?'], say: L => [
      'you play Anna Brown, who plans everything and has almost no free time. Say so in one sentence, begin as Anna on the phone and let the student suggest a day.',
      ...Array(3).fill('as Anna you are busy at that time, for a reason that makes one smile; ask for another time. One or two short sentences.'),
      'as Anna agree at last and repeat the day and the hour; ask the student to say in one sentence what has been agreed.',
      `step out of the role, then ${mend}.`] },
    place: { lv: ['A0', 'C1'], t: 'Опиши место', x: 'Место, где тебе хорошо. Пять предложений: что там есть, какое оно, что ты там делаешь.', en: L => easy(L) ? ['It is…', 'There is…'] : ['There is…', 'It looks like…', 'I go there when…'], more: ['Место, куда хочется', 'Город, остров или край света. Пять предложений: что там есть и\u00a0что ты там сделаешь.'], say: (L, r) => [
      `ask the student to describe ${r ? 'a place where they have never been and would love to go: what is there and what they will do there' : 'a place where they feel good: what is there, what it is like, what they do there'}, in five sentences. Listen and do not interrupt.`,
      'say in one sentence how you picture this place and ask one question about it.',
      'react to it and ask one more question about the place.',
      `say what was good in the description, then ${mend}.`] },
    swap: { lv: ['A1', 'C1'], if: L => L.roleAt && L.pack && L.pack.role, last: true, t: 'Меняемся ролями', x: 'Тот же разговор, но теперь ты на месте преподавателя, а преподаватель на твоём.', en: L => [roleStart(L.pack.role, L)], say: L => [
      `the same role-play the other way round («${bare(L.pack.role.scene)}»): the student plays your part, you play theirs. Say so in one sentence and let the student begin.`,
      ...Array(5).fill('you are in the role-play, in the part the student had: answer in one or two short sentences and keep it going. Correct nothing now.'),
      `finish the role-play in one sentence, step out of it, say what was good, then ${mend}.`] }
  };
})();
// the parts that suit this lesson, in an order of its own
function talkDeck(L) {
  const lv = LADDER.indexOf(S.level === 'A0' ? 'A0' : L.lesson.level), all = Object.keys(TALKS).filter(id => { const x = TALKS[id]; return lv >= LADDER.indexOf(x.lv[0]) && lv <= LADDER.indexOf(x.lv[1]); });
  return L.deck || (L.deck = mixed(all.filter(id => !TALKS[id].last)).concat(all.filter(id => TALKS[id].last)));
}
const hadTalk = (L, id) => L.bits.filter(x => x === id).length;
// first every part once, then those that have something new to offer
const nextTalk = L => { const list = talkDeck(L).filter(id => !TALKS[id].if || TALKS[id].if(L)); return list.find(id => !hadTalk(L, id)) || list.find(id => TALKS[id].more && hadTalk(L, id) < 2) || ''; };
const talkCard = (L, id) => { const x = TALKS[id], m = hadTalk(L, id) ? x.more : null; return { k: 'talk', id, title: m ? m[0] : x.t, x: m ? m[1] : x.x, en: x.en(L) }; };
// what the teacher does after so many answers; nothing when the part is over
const talkStep = (L, n) => L.bit ? TALKS[L.bit.id].say(L, L.bit.r)[n] || '' : '';
// the next part begins: its card comes to the screen
function openTalk(L, off) {
  const id = nextTalk(L), was = { bit: L.bit, bits: L.bits };
  if (!id) return null;
  const it = talkCard(L, id), r = hadTalk(L, id);
  show(L, it, off);
  L.bit = { id, at: it.at, it, r };
  L.bits = [...L.bits, id];
  undoable(L, () => Object.assign(L, was));
  return it;
}
