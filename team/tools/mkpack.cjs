const pack = {
  goal: 'Сможешь рассказать, где ты был и что там делал.',
  scene: { title: 'Том и потерянный чемодан', lines: ['Anna: Tom, we **went** to Rome yesterday. Where is your bag?', 'Tom: I **left** it... on the kitchen table.', 'Mia: Dad, why **did** you **take** two pizzas and no bag?', '(Max sleeps in the bag at home)', 'Grandpa Joe: In my day we **took** only one shoe!'] },
  rule: { title: 'Past Simple: irregular verbs', lines: ['Эти глаголы не берут -ed: go → went, take → took', 'После did глагол снова в первой форме: did you go', 'Форма одна для всех: I went, she went'], example: 'We went to Rome and took a lot of photos.', hook: 'Том went без чемодана: где did, там снова go' },
  table: { title: 'Глаголы в дорогу', columns: ['сейчас', 'в прошлом', 'перевод'], rows: ['go | went | ехать, идти', 'take | took | брать', 'leave | left | оставлять, уезжать', 'see | saw | видеть'] },
  words: [{ en: 'a suitcase', ru: 'чемодан' }, { en: 'to miss a train', ru: 'опоздать на поезд' }, { en: 'a ticket', ru: 'билет' }, { en: 'to pack', ru: 'собирать вещи' }, { en: 'abroad', ru: 'за границей' }, { en: 'a flight', ru: 'рейс' }, { en: 'to get lost', ru: 'заблудиться' }],
  tasks: [
    { kind: 'choose', prompt: 'Last summer we ___ to Rome.', options: ['go', 'went', 'goed'], answer: 'went', hint: 'Это было прошлым летом' },
    { kind: 'choose', prompt: 'She ___ her bag at home.', options: ['left', 'leaved', 'leave'], answer: 'left', hint: 'Глагол leave в прошлом' },
    { kind: 'choose', prompt: 'We ___ the Colosseum.', options: ['seen', 'saw', 'see'], answer: 'saw', hint: 'Глагол see в прошлом' },
    { kind: 'fill', prompt: 'I ___ two pizzas with me. (take)', answer: 'took', hint: 'Глагол take в прошлом' },
    { kind: 'fill', prompt: 'They ___ the train. (miss)', answer: 'missed', hint: 'Обычный глагол' },
    { kind: 'translate', prompt: 'Мы ездили в Рим в мае.', answer: 'We went to Rome in May.', hint: 'Начни с We' },
    { kind: 'translate', prompt: 'Он забыл билет дома.', answer: 'He left his ticket at home.', hint: 'Глагол leave' },
    { kind: 'fix', prompt: 'Did you went to Italy?', answer: 'Did you go to Italy?', hint: 'Посмотри на глагол после did' },
    { kind: 'answer', prompt: 'Where did you go last summer?', answer: 'I went to the sea.', hint: 'Начни с I went' },
    { kind: 'answer', prompt: 'What did you see there?', answer: 'I saw an old castle.', hint: 'Начни с I saw' }
  ],
  role: { scene: 'Стойка регистрации: ты потерял чемодан, а Эмма работает в аэропорту', first_line: 'Hello! What happened to your suitcase?', phrases: ['I left it …', 'I saw it …', 'We went to …', 'I took …'] }
};
require('fs').writeFileSync('packs.json', JSON.stringify(pack));
