'use strict';
// What the lessons are made of: teachers, levels, the course, ready material
// and the material Google's text model writes for each lesson.
// ---------- setup ----------
const VERSION = '31'; // changes with every release, so browsers take the new files
const DEFAULT_MODEL = 'gemini-4-live';
// the lesson server keeps the Google key, so the page never asks for one
const SERVER = 'https://ai-tutor.nazarpodvusochkui.workers.dev';
const WS_URL = 'wss://ai-tutor.nazarpodvusochkui.workers.dev/live';

const sv = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
const IC = {
  mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
  micOff: sv('<path d="M9 9V6a3 3 0 0 1 5.9-.8M15 11.5V11M5.5 11a6.5 6.5 0 0 0 10.4 5.2M18.4 12.6c.07-.5.1-1 .1-1.6M12 17.5V21M3.5 3.5l17 17"/>'),
  help: sv('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.35-1.2 1-1.2 1.8v.3"/><path d="M12 17.2h.01" stroke-width="2.6"/>'),
  bulb: sv('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.45 1.1 1.2 1.1 2V16h5v-.2c0-.8.5-1.55 1.1-2A6 6 0 0 0 12 3z"/>'),
  end: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 8.6c-2.6 0-5 .55-7.1 1.55-.95.45-1.5 1.45-1.4 2.5l.18 1.55c.1.95 1.02 1.6 1.95 1.4l2.75-.62c.75-.17 1.3-.83 1.3-1.6v-1.6a11.4 11.4 0 0 1 4.64 0v1.6c0 .77.55 1.43 1.3 1.6l2.75.62c.93.2 1.85-.45 1.95-1.4l.18-1.55c.1-1.05-.45-2.05-1.4-2.5A16.6 16.6 0 0 0 12 8.6z"/></svg>',
  vol: sv('<path d="M4 9.6v4.8h3.3L12 18.5v-13L7.3 9.6z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.7a7.5 7.5 0 0 1 0 10.6"/>'),
  kb: sv('<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7.5 14h9"/>'),
  send: sv('<path d="M12 19V5M6 11l6-6 6 6"/>', 'stroke-width="2.4"'),
  x: sv('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="2.4"'),
  chevL: sv('<path d="M15 5l-7 7 7 7"/>', 'stroke-width="2.4"'),
  chevR: sv('<path d="M9 5l7 7-7 7"/>', 'stroke-width="2.4"'),
  chevD: sv('<path d="M6 9.5l6 6 6-6"/>', 'stroke-width="2.4"'),
  upDown: sv('<path d="M8 9.5l4-4 4 4M8 14.5l4 4 4-4"/>', 'stroke-width="2.2"'),
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.8"'),
  eye: sv('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  board: sv('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20l4-4 4 4M7 8h6M7 11h9"/>'),
  play: sv('<path d="M8.4 5.7v12.6c0 .6.7 1 1.2.7l9.9-6.3c.5-.3.5-1 0-1.4L9.6 5c-.5-.3-1.2.1-1.2.7z" fill="currentColor"/>', 'stroke-width="1.4"'),
  up: sv('<path d="M7.2 11v8.6H4.4V11z"/><path d="M7.2 11l3.9-7c1.5 0 2.5 1.1 2.3 2.6l-.5 3h4.9c1.4 0 2.4 1.2 2.1 2.6l-1.2 5.6c-.2 1.1-1.1 1.8-2.2 1.8H7.2"/>'),
  dn: sv('<g transform="rotate(180 12 12)"><path d="M7.2 11v8.6H4.4V11z"/><path d="M7.2 11l3.9-7c1.5 0 2.5 1.1 2.3 2.6l-.5 3h4.9c1.4 0 2.4 1.2 2.1 2.6l-1.2 5.6c-.2 1.1-1.1 1.8-2.2 1.8H7.2"/></g>'),
  stop: sv('<rect x="7.2" y="7.2" width="9.6" height="9.6" rx="2.4" fill="currentColor"/>', 'stroke-width="1.4"'),
  pause: sv('<path d="M9 5.5v13M15 5.5v13"/>', 'stroke-width="2.8"'),
  tr: sv('<path d="M3.5 5.5h9M8 3.5v2M11 5.5c-.8 3.6-3.1 6.4-6 8M5.8 8.6c1 2 2.7 3.6 4.7 4.6"/><path d="M12.5 20.5l4-9.5 4 9.5M14 17h5"/>'),
  down: sv('<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>'),
  replay: sv('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4.5V9h4.5"/>'),
  arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>', 'stroke-width="2.2"'),
  tune: sv('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  draw: sv('<path d="M3.5 16.5c2.2-6.6 5-10.8 7-9.9 2.3 1-2.6 8.4-.4 9.4 2 .9 3.6-4.9 5.5-4.2 1.7.7-.9 4.3.6 5.2 1.1.7 2.6-.3 4.3-1.7"/>'),
  rub: sv('<path d="M9 19.5l-4.9-4.9a2 2 0 0 1 0-2.8l7.7-7.7a2 2 0 0 1 2.8 0l5.3 5.3a2 2 0 0 1 0 2.8L12.6 19.5z"/><path d="M9 19.5h11M8 8l8 8"/>'),
  undo: sv('<path d="M8.5 14.5L4 10l4.5-4.5"/><path d="M4 10h10.2a5 5 0 0 1 0 10H11"/>'),
  pen: sv('<path d="M4 20h4L19 9l-4-4L4 16v4z"/>'),
  plus: sv('<path d="M12 5.5v13M5.5 12h13"/>', 'stroke-width="2.4"'),
  notes: sv('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>'),
  chat: sv('<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4.5 19.5l1.4-4.3A7.5 7.5 0 1 1 20 11.5z"/><path d="M9 10h7M9 13.2h4.5"/>'),
  book: sv('<path d="M5 19V6a2.5 2.5 0 0 1 2.5-2.5H19v13H7.5A2.5 2.5 0 0 0 5 19a2.5 2.5 0 0 0 2.5 2.5H19"/><path d="M9 8h6"/>'),
  clock: sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  pin: sv('<path d="M12 16.5V21"/><path d="M8.5 3.5h7M9.5 3.5v5.2L6.5 13v1.5h11V13l-3-4.3V3.5"/>'),
  pinOff: sv('<path d="M12 16.5V21M9.6 4.2V3.5h5.9M14.5 3.5v5.2L17.5 13v1.5h-1M13 14.5H6.5V13l2.6-3.7M4 4l16 16"/>'),
  float: sv('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><rect x="11.5" y="11" width="6.5" height="5.5" rx="1.2"/>'),
  dock: sv('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M14.5 4.5v15"/>'),
  minus: sv('<path d="M6 12h12"/>', 'stroke-width="2.4"'),
  cards: sv('<rect x="3.5" y="6" width="11" height="13.5" rx="2.5"/><path d="M8 3.5h8.5A3.5 3.5 0 0 1 20 7v9"/>'),
  sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M5.5 18.5l1.3-1.3M17.2 6.8l1.3-1.3"/>').replace('<svg', '<svg class="sun"'),
  moon: sv('<path d="M20 14.3A8.4 8.4 0 0 1 9.7 4a8.4 8.4 0 1 0 10.3 10.3z"/>').replace('<svg', '<svg class="moon"'),
  menu: sv('<path d="M4 8.5h16"/><path d="M4 15.5h16"/>'),
  paw: sv('<circle cx="7.5" cy="9.5" r="1.5"/><circle cx="10.5" cy="6" r="1.5"/><circle cx="13.5" cy="6" r="1.5"/><circle cx="16.5" cy="9.5" r="1.5"/><path d="M12 11.5c-2.5 0-4.5 2.3-4.5 4.5 0 1.5 1.1 2.5 2.4 2.5.9 0 1.4-.4 2.1-.4s1.2.4 2.1.4c1.3 0 2.4-1 2.4-2.5 0-2.2-2-4.5-4.5-4.5z"/>'),
  more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>',
  heart: sv('<path d="M12 19.5s-7.5-4.3-7.5-10A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 7.5 2.5c0 5.7-7.5 10-7.5 10z"/>'),
  people: sv('<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="16.8" cy="9.8" r="2.4"/><path d="M15.6 14.6a4.6 4.6 0 0 1 5 4.9"/>')
};

// social networks at the bottom of the main page. url: the address of the account, at: its name as people write it. Until
// there is an address, the page says that the account is coming. Another network: add a line, d is its icon, 24 by 24
const SOCIAL = [
  { name: 'X', url: '', at: '', d: 'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z' },
  { name: 'Bluesky', url: '', at: '', d: 'M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026' },
  { name: 'Threads', url: '', at: '', d: 'M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z' }
];

// each teacher = a character, a Gemini voice and a colour; the face is an abstract orb
const TEACHERS = [
  { id: 'emma', f: true, ins: 'Эммой', name: 'Emma', ru: 'Эмма', voice: 'Aoede', tag: 'Спокойный темп', about: 'Ясно объясняет, идёт шаг за шагом и поддерживает. Лучший выбор для старта с нуля и для тех, кто стесняется говорить.', style: 'Patient and calm. Slow, clear structure, plenty of examples and encouragement; celebrate small wins.', o: ['#ffd9b8', '#ff7d6b', '#f2497e', '#b89cff'] },
  { id: 'jake', ins: 'Джейком', name: 'Jake', ru: 'Джейк', voice: 'Puck', tag: 'Живой разговор', about: 'Минимум теории, максимум живой речи. Держит темп и разговорит даже самых сдержанных.', style: 'Energetic and friendly. Keep the conversation flowing with follow-up questions, natural everyday English and light humour; theory only when needed.', o: ['#c4f1ff', '#45a8ff', '#2a5df0', '#a58bff'] },
  { id: 'mia', f: true, ins: 'Мией', name: 'Mia', ru: 'Мия', voice: 'Kore', tag: 'Английский для работы', about: 'Деловая лексика, созвоны и собеседования. Следит за точностью и не пропускает важных ошибок.', style: 'Precise and demanding but kind. Focus on accuracy and professional English (meetings, interviews, emails). Ask the student to repeat a corrected sentence.', o: ['#d9fbe9', '#3ccf9b', '#0e8a73', '#7cc8ff'] },
  { id: 'sam', ins: 'Сэмом', name: 'Sam', ru: 'Сэм', voice: 'Fenrir', tag: 'Язык из жизни', about: 'Сериалы, музыка, путешествия, сленг. Научит звучать естественно, как в жизни.', style: 'Playful and relaxed. Use pop culture, travel and daily-life topics, teach natural phrases and idioms that suit the level, keep it fun.', o: ['#fff0a3', '#ffb23c', '#f7672a', '#ff7aa8'] }
];
const LEVELS = [{ id: '?', chip: 'Не знаю' }, { id: 'A0', chip: 'С нуля' }, { id: 'A1', chip: 'A1' }, { id: 'A2', chip: 'A2' }, { id: 'B1', chip: 'B1' }, { id: 'B2', chip: 'B2' }, { id: 'C1', chip: 'C1' }];
const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const LV_NAME = { A0: 'С нуля', A1: 'Начальный', A2: 'Элементарный', B1: 'Средний', B2: 'Выше среднего', C1: 'Продвинутый' };
const COURSE_RAW = {
  A1: ['Знакомство|to be: am, is, are|greetings, names, introducing yourself', 'Откуда ты и кем работаешь|to be: questions and negatives|countries, nationalities, jobs', 'Моя семья|have got; my, your, his, her|family members', 'Мой день|Present Simple: I work, she works|daily routine, time', 'Что ты любишь делать|Present Simple: do / does questions|hobbies, free time', 'Числа, время и цены|numbers, telling the time, How much…?|shopping basics', 'Мой дом и мой город|there is / there are, prepositions of place|rooms, places in town', 'Что я умею|can / can’t|abilities, sports', 'Что происходит сейчас|Present Continuous|actions now, clothes', 'Еда и магазины|countable and uncountable, some / any|food, ordering in a café', 'Где ты был вчера|was / were|yesterday, places', 'Мои выходные|Past Simple: regular verbs|weekend activities'],
  A2: ['Путешествия в прошлом|Past Simple: irregular verbs|travel, holidays', 'Расспроси о прошлом|Past Simple: questions and negatives|life events', 'Сравниваем|comparatives and superlatives|cities, products, people', 'Планы на будущее|be going to|plans, intentions', 'Обещания и прогнозы|will / won’t|predictions, offers, promises', 'Мой опыт|Present Perfect: ever / never|experiences', 'Правила и советы|must, have to, should|rules, health advice', 'Что ты делал, когда…|Past Continuous|stories, interruptions', 'Как пройти|imperatives, directions|getting around a city', 'Какой он человек|adjectives for appearance and character|describing people', 'Звонки и сообщения|phrases for calls and messages|making arrangements', 'Повторение A2|review of A2 tenses|free conversation'],
  B1: ['Жизненный опыт|Present Perfect vs Past Simple|life experience, achievements', 'Как долго…|Present Perfect Continuous, for / since|work, studies, habits', 'Если…, то…|first conditional, when / unless|plans, consequences', 'Если бы я…|second conditional|dreams, imaginary situations', 'Наверное, может быть|might, must, can’t for probability|guessing, deductions', 'Как это сделано|passive voice: present and past|processes, products, news', 'Он сказал, что…|reported speech: statements|retelling conversations', 'Люблю делать, хочу сделать|gerund vs infinitive|likes, plans, decisions', 'Человек, который…|relative clauses: who, which, that, where|describing things and people', 'Раньше я…|used to, would|childhood, changes', 'Фразовые глаголы на каждый день|common phrasal verbs|daily life', 'Своё мнение|agreeing and disagreeing|discussion'],
  B2: ['Рассказываем истории|narrative tenses, Past Perfect|storytelling', 'Сожаления|third and mixed conditionals|regrets, alternatives', 'Мне это сделали|passive in all tenses, have something done|services, processes', 'Он спросил…|reported questions and commands|interviews, instructions', 'К этому времени|future continuous, future perfect|plans, deadlines', 'Если бы только|wish, if only|wishes, complaints', 'Хотя и несмотря на|although, despite, however, whereas|arguments, contrasts', 'Должно быть, он…|modals of deduction in the past|mysteries, explanations', 'Как сказать естественно|collocations, word formation|natural phrasing', 'Работа и отношения|phrasal verbs for work and relationships|career, colleagues', 'Встречи и презентации|signposting language|presenting ideas', 'Спорим с аргументами|debate structures|discussing a topic'],
  C1: ['Акцент через инверсию|inversion: Never have I…, Not only…|emphasis in speech', 'Главное — это…|cleft sentences: What I need is…, It was… that|emphasis, clarity', 'Условия без if|Should you…, provided that, otherwise|formal conditions', 'Мягко и осторожно|hedging: It would appear that…, tend to|diplomatic language', 'Сжатые конструкции|participle clauses|concise sentences', 'Тонкости модальных|needn’t have, would rather, be supposed to|nuance', 'Идиомы и устойчивые выражения|idioms, fixed expressions|natural speech', 'Формально и неформально|register|emails, meetings, small talk', 'Связная речь|discourse markers, advanced linking|long answers', 'Убеждаем и договариваемся|persuasion and negotiation language|negotiation role-play', 'Тренды и данные|describing trends and figures|charts, reports', 'Спонтанная речь|fluency strategies, paraphrasing|debate, free speaking']
};
// the grammar as the student reads it under a topic; the line above is for the teacher and for the writer of the material
const GRAM_RU = {
  A1: ['Глагол to be: am, is, are', 'Вопросы и отрицания с to be', 'Have got и чей это: my, your, his, her', 'Present Simple: что бывает обычно', 'Вопросы с do и does', 'Числа, часы и How much…?', 'There is, there are и предлоги места', 'Can и can’t', 'Present Continuous: что происходит сейчас', 'Some, any и что можно посчитать', 'Was и were', 'Past Simple: правильные глаголы'],
  A2: ['Past Simple: неправильные глаголы', 'Past Simple: вопросы и отрицания', 'Bigger, the best: степени сравнения', 'Be going to: что уже решено', 'Will и won’t', 'Present Perfect: ever и never', 'Must, have to, should', 'Past Continuous: что происходило', 'Просьбы, указания и направления', 'Прилагательные о внешности и характере', 'Фразы для звонков и сообщений', 'Все времена уровня A2 вместе'],
  B1: ['Present Perfect или Past Simple', 'Present Perfect Continuous, for и since', 'Условия о будущем: if, when, unless', 'Условия о воображаемом: if I were…', 'Might, must, can’t: догадки', 'Страдательный залог сейчас и в прошлом', 'Косвенная речь: утверждения', 'Doing или to do после глагола', 'Who, which, that, where', 'Used to и would', 'Частые фразовые глаголы', 'Согласиться и возразить'],
  B2: ['Времена для рассказа и Past Perfect', 'Третий и смешанный типы условий', 'Страдательный залог и have something done', 'Косвенная речь: вопросы и просьбы', 'Future Continuous и Future Perfect', 'Wish и if only', 'Although, despite, however, whereas', 'Must have, can’t have: догадки о прошлом', 'Устойчивые сочетания и словообразование', 'Фразовые глаголы о работе и людях', 'Фразы, которые ведут слушателя', 'Как строить спор'],
  C1: ['Never have I…, Not only…', 'What I need is…, It was… that', 'Should you…, provided that, otherwise', 'It would appear that…, tend to', 'Причастные обороты', 'Needn’t have, would rather, be supposed to', 'Идиомы и готовые выражения', 'Официальный и разговорный стиль', 'Связки для длинного ответа', 'Язык убеждения и переговоров', 'Как описать рост, спад и цифры', 'Перефразировать и не терять темп']
};
// a phrase the student can say after the lesson, with the grammar of the topic in it
const PHRASES = {
  A1: ['Hi! I’m Alex. Nice to meet you.|Привет! Я Алекс. Приятно познакомиться.', 'Where are you from? Are you a designer?|Откуда ты? Ты дизайнер?', 'I’ve got two sisters and a brother.|У меня две сестры и брат.', 'I get up at seven and walk to work.|Я встаю в семь и иду на работу пешком.', 'What do you like doing at the weekend?|Что ты любишь делать в выходные?', 'How much is this? What time do you close?|Сколько это стоит? Во сколько вы закрываетесь?', 'There’s a great café near my house.|Рядом с моим домом есть отличное кафе.', 'I can swim, but I can’t dance.|Я умею плавать, но не умею танцевать.', 'I’m waiting for the bus. What are you doing?|Я жду автобус. А ты что делаешь?', 'Have you got any fresh bread?|У вас есть свежий хлеб?', 'Where were you last night? We were at a concert.|Где вы были вчера вечером? Мы были на концерте.', 'We cooked dinner and watched a film.|Мы приготовили ужин и посмотрели фильм.'],
  A2: ['We went to Rome and ate pizza every day.|Мы ездили в Рим и каждый день ели пиццу.', 'Did you have a good time? Where did you stay?|Вы хорошо провели время? Где вы жили?', 'This one is cheaper, but that one is better.|Этот дешевле, но тот лучше.', 'I’m going to change jobs this summer.|Этим летом я собираюсь сменить работу.', 'Don’t worry, I’ll call you tomorrow.|Не волнуйся, я позвоню тебе завтра.', 'Have you ever been to London?|Тебе доводилось бывать в Лондоне?', 'You don’t have to wear a suit, but you should be on time.|Костюм не обязателен, но приходить лучше вовремя.', 'We were having dinner when you called.|Мы ужинали, когда раздался твой звонок.', 'Go straight on and turn left at the lights.|Иди прямо, а на светофоре поверни налево.', 'He’s quiet at first, but he’s really funny.|Поначалу он тихий, но на самом деле очень весёлый.', 'Could you ask her to call me back?|Попросите её перезвонить мне, пожалуйста.', 'I’ve just moved here, and I’m going to stay.|Я здесь недавно и собираюсь остаться.'],
  B1: ['I’ve worked abroad. I spent two years in Berlin.|У меня есть опыт работы за границей: два года в Берлине.', 'I’ve been learning English for six months.|Я учу английский уже полгода.', 'If you finish early, we’ll go out for dinner.|Если закончишь пораньше, сходим поужинать.', 'If we lived closer, we’d meet every week.|Если бы мы жили ближе, мы бы виделись каждую неделю.', 'She must be at work. She might call later.|Наверняка она на работе. Может быть, позвонит позже.', 'These shoes are made in Italy.|Эти туфли сделаны в Италии.', 'He said he was busy, but he’d call me back.|Он сказал, что занят, но перезвонит.', 'I enjoy cooking, but I’d like to eat out tonight.|Я люблю готовить, но сегодня хочу поужинать не дома.', 'That’s the woman who helped me yesterday.|Вот женщина, которая помогла мне вчера.', 'We used to live by the sea.|Раньше мы жили у моря.', 'We’re running out of time. Let’s put it off.|Времени почти не осталось. Давайте отложим.', 'I see your point, but I think it’s too risky.|Понимаю твою мысль, но, по-моему, это слишком рискованно.'],
  B2: ['By the time we got there, everyone had left.|Когда мы добрались, все уже ушли.', 'If we’d left earlier, we wouldn’t have missed the train.|Выйди мы раньше, не опоздали бы на поезд.', 'I’m having my car fixed, so I took a taxi.|Моя машина в ремонте, поэтому я на такси.', 'He asked me if I was free on Friday.|Он спросил, есть ли у меня время в пятницу.', 'By Friday we’ll have finished the project.|К пятнице мы уже закончим проект.', 'I wish I had more free time.|Жаль, что у меня так мало свободного времени.', 'Despite the rain, we had a great day.|Несмотря на дождь, день прошёл отлично.', 'He must have forgotten about the meeting.|Должно быть, он забыл о встрече.', 'Let’s take a break and make a decision later.|Давай сделаем перерыв, а решение примем позже.', 'We get on well, but he let me down last week.|Мы хорошо ладим, но на прошлой неделе он меня подвёл.', 'I’d like to start with the main results.|Начну с главных результатов.', 'That may be true, but the numbers say otherwise.|Возможно, но цифры говорят об обратном.'],
  C1: ['Not only did we win, we broke the record.|Мы не просто победили, мы побили рекорд.', 'What I need is a good night’s sleep.|Что мне нужно, так это как следует выспаться.', 'Should you need anything, just let me know.|Если что-нибудь понадобится, просто дай знать.', 'It would appear that we’ve misunderstood each other.|Похоже, мы не так поняли друг друга.', 'Having read the report, I have a few questions.|Отчёт прочитан, и у меня есть несколько вопросов.', 'You needn’t have bought anything. I’d rather just talk.|Не стоило ничего покупать. Лучше просто поговорим.', 'It’s not rocket science. You’ll get the hang of it.|Это не высшая математика. Быстро разберёшься.', 'I’m writing to enquire about the position.|Пишу, чтобы узнать подробнее о вакансии.', 'Having said that, there’s one thing we’ve missed.|И всё же одну вещь мы упустили.', 'What if we meet in the middle?|А что, если пойти навстречу друг другу?', 'Sales rose sharply, then levelled off.|Продажи резко выросли, а потом выровнялись.', 'What I’m trying to say is, we need more time.|Я к тому, что нам нужно больше времени.']
};
const COURSE = Object.fromEntries(LV.map(l => [l, COURSE_RAW[l].map((s, i) => { const [t, g, v] = s.split('|'); return { key: l + '.' + (i + 1), level: l, n: i + 1, t, g, gr: GRAM_RU[l][i], v, say: PHRASES[l][i].split('|') }; })]));
// the free trial: 10 minutes in five steps
const TRIAL = { key: 'TRIAL', level: '?', n: 0, t: 'Пробный урок', g: 'знакомство, тест и мини-урок', v: '' };
const STAGES = {
  trial: [['hello', 'Знакомство'], ['test', 'Тест'], ['level', 'Уровень'], ['demo', 'Урок'], ['questions', 'Вопросы']],
  lesson: [['warmup', 'Разминка'], ['review', 'Повторение'], ['new', 'Новая тема'], ['practice', 'Практика'], ['speaking', 'Разговор'], ['wrapup', 'Итоги']],
  // the first regular lesson: there is nothing to review yet, so it begins with getting to know each other
  first: [['warmup', 'Знакомство'], ['new', 'Новая тема'], ['practice', 'Практика'], ['speaking', 'Разговор'], ['wrapup', 'Итоги']],
  // only a talk: no new rule, and the mistakes are looked at after it
  talk: [['warmup', 'Разминка'], ['speaking', 'Разговор'], ['mend', 'Разбор'], ['wrapup', 'Итоги']]
};
// minutes for each step, by the length of the lesson the student has chosen; a short one has no time for a review
const STEP_LEN = {
  lesson: { 50: { warmup: 4, review: 8, new: 12, practice: 12, speaking: 9, wrapup: 5 }, 35: { warmup: 3, review: 5, new: 9, practice: 9, speaking: 6, wrapup: 3 }, 20: { warmup: 2, new: 6, practice: 6, speaking: 4, wrapup: 2 } },
  first: { 50: { warmup: 7, new: 14, practice: 13, speaking: 11, wrapup: 5 }, 35: { warmup: 5, new: 10, practice: 10, speaking: 7, wrapup: 3 }, 20: { warmup: 3, new: 6, practice: 6, speaking: 3, wrapup: 2 } },
  talk: { 50: { warmup: 5, speaking: 33, mend: 7, wrapup: 5 }, 35: { warmup: 4, speaking: 22, mend: 6, wrapup: 3 }, 20: { warmup: 2, speaking: 12, mend: 4, wrapup: 2 } }
};
const lessonKind = L => L.trial ? 'trial' : L.lesson.talk ? 'talk' : L.first ? 'first' : 'lesson';
const stepMin = (L, id) => ((STEP_LEN[lessonKind(L)] || {})[L.len] || {})[id] || 0;
const stageList = L => L.trial ? STAGES.trial : STAGES[lessonKind(L)].filter(([id]) => stepMin(L, id));

// ---------- lesson material ----------
// a ready mini-lesson for the trial at each level, in the same shape as the material the app prepares for a course lesson
const mkPack = (goal, rule, table, words, tasks, role, scene) => ({ goal, rule, table, words: words.map(([en, ru]) => ({ en, ru })), tasks: tasks.map(([k, p, o, a, h]) => ({ k, p, o, a, h })), role, scene });
const DEMO = {
  A1: mkPack('Сможешь сказать, кто ты, откуда и чем занимаешься',
    { title: 'to be: am, is, are', lines: ['I → am', 'he, she, it → is', 'you, we, they → are', 'Без глагола нельзя: «Я врач» → I am a doctor'], example: "I'm Alex. I'm from Kazan. My sister is a nurse.", hook: 'I — am, he/she/it — is, we/you/they — are. Без них не скажешь даже «Я голоден»: I am hungry.' },
    { title: 'to be', cols: ['', 'да', 'нет'], rows: [['I', 'I am', "I'm not"], ['he, she, it', 'she is', "she isn't"], ['you, we, they', 'we are', "we aren't"]] },
    [['job', 'работа'], ['from', 'из (откуда)'], ['married', 'женат, замужем'], ['friend', 'друг, подруга'], ['city', 'город']],
    [['choose', 'I ___ a manager.', ['am', 'is', 'are'], 'am', 'I → am'],
      ['choose', 'My brother ___ a driver.', ['am', 'is', 'are'], 'is', 'brother — это he → is'],
      ['pick', 'С какими словами нужно is?', ['she', 'they', 'my brother', 'we'], 'she | my brother', 'is — это он, она или оно'],
      ['translate', 'Она врач.', [], 'She is a doctor.', 'she → is, и не забудь a перед профессией'],
      ['answer', 'Where are you from? What is your job?', [], "I'm from … . I'm a … .", 'Начни с I am / I\'m']],
    { scene: 'Вечеринка: ты знакомишься с новым человеком', start: "Hi! I'm {name}. I'm from London. And you?", phrases: ["I'm …", "I'm from …", "I'm a …", 'Nice to meet you!'] },
    { title: 'Знакомьтесь: Брауны', lines: ['Mia: Hi! I **am** Mia. I **am** eight.', 'Anna: I **am** Anna. Tom **is** my husband.', 'Tom: Hello! I **am** hungry. Where **is** my sandwich?', '(Max eats the sandwich)', 'Mia: Max **is** a bad dog. We **are** sorry, Dad!'] }),
  A2: mkPack('Сможешь рассказать, как прошли твои выходные',
    { title: 'Past Simple: went, saw, bought', lines: ['Прошлое: вчера, на выходных, год назад', 'Обычные глаголы: + ed (work → worked)', 'Неправильные учим: go → went, see → saw, buy → bought', 'Вопрос и «нет» — через did: Did you go? I didn\'t go.'], example: 'Last weekend I went to the cinema and saw a new film.', hook: 'Вчера → вторая форма: go → went, see → saw, bake → baked. После did и didn\'t — снова обычная: I didn\'t eat.' },
    { title: 'Частые неправильные глаголы', cols: ['сейчас', 'в прошлом', 'перевод'], rows: [['go', 'went', 'идти, ехать'], ['see', 'saw', 'видеть'], ['buy', 'bought', 'покупать'], ['meet', 'met', 'встречать'], ['eat', 'ate', 'есть']] },
    [['last weekend', 'в прошлые выходные'], ['yesterday', 'вчера'], ['ago', 'назад (two days ago)'], ['trip', 'поездка']],
    [['choose', 'Last Sunday I ___ to the park.', ['go', 'went', 'gone'], 'went', 'Прошлое время: go → went'],
      ['pick', 'Где здесь прошедшее время?', ['went', 'buy', 'saw', 'meet'], 'went | saw', 'go → went, see → saw'],
      ['choose', '___ you buy anything yesterday?', ['Do', 'Did', 'Were'], 'Did', 'Вопрос в прошлом — с did'],
      ['fix', "I didn't went to work.", [], "I didn't go to work.", "После didn't глагол в начальной форме"],
      ['translate', 'В субботу я встретил старого друга.', [], 'On Saturday I met an old friend.', 'meet → met']],
    { scene: 'Понедельник: коллега спрашивает про твои выходные', start: 'Hi! How was your weekend? What did you do?', phrases: ['I went to …', 'I saw …', 'It was great / boring', 'What about you?'] },
    { title: 'Куда делся торт?', lines: ['Anna: I **baked** a cake yesterday. Where is it?', "Tom: I **didn't eat** it! I **was** at work all day.", 'Mia: Grandpa **saw** Max in the kitchen.', 'Grandpa Joe: Yes, I **saw** him. He **looked** very happy.', '(Max licks the cream off his nose)'] }),
  B1: mkPack('Сможешь рассказать о своём опыте и уточнить, когда это было',
    { title: 'Present Perfect или Past Simple', lines: ['Present Perfect — опыт или результат, когда — не важно: I have been to Spain.', 'Past Simple — известно, когда: I went there in 2019.', 'ever, never, already, just, yet → обычно Present Perfect', 'yesterday, last year, ago, in 2019 → Past Simple'], example: 'Have you ever been to Italy? — Yes, I went there two years ago.', hook: 'Важен опыт, а не время — have + V3. Есть «когда» (in 1975, yesterday) — Past Simple.' },
    { title: 'Как выбрать', cols: ['', 'Present Perfect', 'Past Simple'], rows: [['форма', 'have / has + V3', 'V2: went, saw'], ['когда', 'опыт, результат', 'точное время'], ['слова', 'ever, never, just', 'yesterday, ago']] },
    [['ever', 'когда-нибудь'], ['never', 'никогда'], ['already', 'уже'], ['yet', 'ещё (не)'], ['achievement', 'достижение']],
    [['choose', 'I ___ to Japan twice.', ['have been', 'was', 'went'], 'have been', 'Опыт без точного времени'],
      ['choose', 'She ___ her job last year.', ['has changed', 'changed', 'changes'], 'changed', 'last year — точное время'],
      ['pick', 'Какие слова просят Present Perfect?', ['ever', 'yesterday', 'already', 'in 2019'], 'ever | already', 'Точное время — это Past Simple'],
      ['fix', 'I have seen this film yesterday.', [], 'I saw this film yesterday.', 'yesterday — это точное время'],
      ['answer', 'What is something interesting you have done? When did you do it?', [], "I've … . I did it … ago.", 'Сначала опыт, потом — когда']],
    { scene: 'Собеседование: тебя спрашивают об опыте работы', start: 'So, tell me about your experience. What have you worked on?', phrases: ["I've worked as …", "I've been … for … years", 'In 2021 I …', "I've never …, but I …"] },
    { title: 'Дедушка и Италия', lines: ['Mia: Grandpa, **have** you ever **been** to Italy?', 'Grandpa Joe: Yes, I **have**. I **went** there in 1975.', 'Mia: **Have** you ever **eaten** real Italian pizza?', 'Grandpa Joe: Of course! I **ate** pizza every day that summer.', 'Tom: I **have** never **been** to Italy. But I **have eaten** a lot of pizza!'] }),
  B2: mkPack('Сможешь говорить о том, что было бы, если бы всё сложилось иначе',
    { title: 'Third conditional: если бы тогда…', lines: ['Нереальное прошлое: что было бы, если бы…', 'If + had + V3, … would have + V3', 'После if — без would', "В речи сокращаем: I'd have, wouldn't have"], example: "If I'd known about the party, I would have come.", hook: 'Сожалеем о прошлом: If + had + V3, … would have + V3. После if — никакого would.' },
    { title: 'Третий тип', cols: ['часть', 'форма', 'пример'], rows: [['if', 'had + V3', 'If I had studied'], ['итог', 'would have + V3', 'I would have passed'], ['отрицание', "hadn't / wouldn't have", "If she hadn't called"]] },
    [['regret', 'сожалеть'], ['opportunity', 'возможность'], ['turn down', 'отказаться от'], ['make it', 'успеть']],
    [['choose', 'If I ___ about the party, I would have come.', ['knew', 'had known', 'would know'], 'had known', 'После if — had + V3'],
      ['choose', 'She would have passed the exam if she ___ harder.', ['studied', 'had studied', 'would study'], 'had studied', 'Прошлое, которого не было'],
      ['pick', 'Чем закончить: If I had known, …?', ['I would have come', 'I will come', "I'd have told you", 'I had told you'], "I would have come | I'd have told you", 'Итог: would have + V3'],
      ['fix', 'If I would have known, I would have helped you.', [], 'If I had known, I would have helped you.', 'После if would не ставим'],
      ['answer', 'Think of a decision in your life. What would have happened if you had chosen differently?', [], 'If I had …, I would have … .', 'If I had …, I would have …']],
    { scene: 'Разговор с другом о том, что могло сложиться иначе', start: "Sometimes I think about my first job. If I hadn't taken it, my life would have been so different. What about you?", phrases: ['If I had …, I would have …', "I wouldn't have … if …", 'Looking back, I …', 'I regret …'] },
    { title: 'Если бы дедушка не опоздал', lines: ['Mia: Grandpa, how did you meet Grandma?', "Grandpa Joe: I missed my bus. If I **hadn't missed** it, I **wouldn't have met** her.", 'Mia: Why?', 'Grandpa Joe: She was at the bus stop too. If the bus **had come**, we **would never have talked**.', "Tom: So if Grandpa **had been** on time, I **wouldn't have been** born!"] }),
  C1: mkPack('Сможешь звучать убедительнее: выделять главное инверсией',
    { title: 'Инверсия для акцента', lines: ['Отрицательное слово в начале → порядок как в вопросе', 'Never have I seen… / Rarely do we…', 'Not only did she…, but she also…', 'Hardly had I… when… / No sooner had I… than…'], example: 'Never have I seen such a beautiful view.', hook: 'Never, Rarely, Not only в начале — дальше порядок как в вопросе: Never have I…, Rarely does he…' },
    { title: 'Частые начала', cols: ['начало', 'после него', 'пример'], rows: [['Never', 'have I', 'Never have I felt so tired.'], ['Rarely', 'do we', 'Rarely do we get such a chance.'], ['Not only', 'did he', 'Not only did he lie, …'], ['Hardly', 'had I', 'Hardly had I arrived when…']] },
    [['rarely', 'редко'], ['seldom', 'редко (книжн.)'], ['no sooner … than', 'едва … как'], ['under no circumstances', 'ни в коем случае']],
    [['choose', 'Never ___ such a beautiful view.', ['I have seen', 'have I seen', 'I saw'], 'have I seen', 'После Never — как в вопросе'],
      ['choose', 'Rarely ___ a chance like this.', ['we get', 'do we get', 'we got'], 'do we get', 'Нужен вспомогательный глагол do'],
      ['pick', 'После каких слов порядок как в вопросе?', ['Never', 'Usually', 'Rarely', 'Maybe'], 'Never | Rarely', 'Это слова с отрицанием'],
      ['fix', 'Not only she speaks French, but she also speaks Chinese.', [], 'Not only does she speak French, but she also speaks Chinese.', 'После Not only — does she'],
      ['answer', 'Make a sentence about your work that starts with "Not only".', [], 'Not only do I …, but I also … .', 'Not only do I …, but I also …']],
    { scene: 'Встреча: ты убеждаешь команду принять твою идею', start: 'Thanks for joining. So, why should we change our process now? Convince me.', phrases: ['Not only would it …, but it would also …', 'Never have we had …', 'Under no circumstances should we …', 'What we need is …'] },
    { title: 'Анна наводит порядок', lines: ['Anna: **Never have I seen** such a mess in this kitchen!', "Tom: It wasn't me. **Not only did Max** open the fridge, but he also ate the cheese.", 'Mia: **Rarely does Max** look so happy.', 'Anna: **Under no circumstances will** that dog sleep on our bed tonight!', '(Max is already asleep on the bed)'] })
};
const demoFor = lv => DEMO[lv === 'A0' || !DEMO[lv] ? 'A1' : lv];
// the card a trial shows by itself: how the course will go
const planCard = () => ({ k: 'rule', title: 'Как пройдут занятия', lines: ['Уроки до 50 минут голосом, с телефона или компьютера', 'План под твою цель: понятное быстрее, сложное с повторением', 'После урока — конспект, разбор ошибок, слова и домашнее задание', 'Пакет из 5 уроков — $20'], example: '', own: true });

// ---------- the material of a course lesson: written by Google's text model before the lesson ----------
const PACK_SYS = `You write the material for one 50-minute English lesson for a Russian-speaking adult. The lesson is a voice call with a tutor; the app shows this material on the screen and the tutor teaches from it. Write like an experienced teacher: clear, correct, natural, never boring.
- Explanations, the goal and the hints in simple Russian; examples, tasks and answers in English that suits the level.
- goal: one sentence in Russian starting with «Сможешь»: what the student will be able to do after this lesson in real life (talk about…, ask…, tell…).
- scene: a short funny scene with the Browns, a family the student meets in every lesson, that shows today's grammar in action so the rule is easy to remember. title: a few words in Russian. lines: 4 or 5 lines, each "Name: English line". The family: Tom, the dad, always hungry and always late; Anna, the mum, who plans everything; Mia, their daughter, 8, who always asks why; Grandpa Joe, who loves stories about the past; Max, their dog, who steals food and things and never speaks: what he does is a line in brackets, e.g. "(Max steals the sandwich)". Other people may come in when the topic needs them (a waiter, a doctor, Tom's boss). Use today's grammar in most lines and put each use between ** and **, e.g. "I **went** home". English at the student's level, and a funny twist at the end.
- Keep the scene and the memory trick kind and clean, fit for a child: gentle everyday humour, no rude, toilet, adult or mean jokes.
- rule: title (the grammar point in English, short), 3 or 4 short lines in Russian that explain the rule simply, with English forms inside; example: one natural English sentence with today's grammar; hook: one short memory trick in Russian, at most 100 characters, best of all tied to the scene, e.g. "Решил заранее — going to, решил прямо сейчас — will: как Том с пиццей".
- table: the forms or patterns: 3 columns, 3 to 5 rows; every row is one string with exactly 3 cells separated by " | ".
- words: 7 useful words or phrases for today's topic, with Russian translations.
- tasks: 10 tasks, in this order: 2 "choose" (an English sentence with ___ and exactly 3 options, one correct); 1 "pick" (a short question in Russian about today's grammar, 4 or 5 short options in English, two or three of them right; answer: the right options with " | " between them, e.g. "Где прошедшее время?", options went, buy, saw, meet, answer "went | saw"); 2 "fill" (an English sentence with ___ and the verb in brackets at the end, e.g. "She ___ to work every day. (go)"; answer: the missing words only); 1 "translate" (prompt: a Russian sentence; answer: a natural English translation); 1 "fix" (an English sentence with one typical mistake of Russian speakers; answer: the corrected sentence); 1 "draw" (a picture dictation: one or two short English sentences with today's grammar that describe something anyone can draw in half a minute, e.g. "A cat is sleeping under the table."; answer: what must be seen in the drawing, in English); 1 "answer" (an open wh-question to the student about their own life that needs today's grammar, never a yes/no question; answer: a short model answer); 1 "write" (prompt in Russian: a short text from real life to type, two or three sentences, that needs today's grammar: a message, a note, a post; answer: a model text in English). Each task has a short hint in Russian that helps without giving the answer away. Every sentence must be complete and make sense with the answer in place. Use what you know about the student, but vary the situations.
- role: a role-play for the end of the lesson where the student needs today's grammar: scene (one sentence in Russian: where we are and who is who), first_line (the tutor's first line in English, a question), phrases (4 useful phrases in English with today's grammar, with … where the student adds their own words).`;
const KINDS = ['choose', 'pick', 'fill', 'translate', 'fix', 'answer', 'write', 'draw'], FREE = ['answer', 'write', 'draw'];
const PACK_SCHEMA = { type: 'OBJECT', properties: {
  goal: { type: 'STRING' },
  scene: { type: 'OBJECT', properties: { title: { type: 'STRING' }, lines: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['title', 'lines'], propertyOrdering: ['title', 'lines'] },
  rule: { type: 'OBJECT', properties: { title: { type: 'STRING' }, lines: { type: 'ARRAY', items: { type: 'STRING' } }, example: { type: 'STRING' }, hook: { type: 'STRING' } }, required: ['title', 'lines', 'example', 'hook'], propertyOrdering: ['title', 'lines', 'example', 'hook'] },
  table: { type: 'OBJECT', properties: { title: { type: 'STRING' }, columns: { type: 'ARRAY', items: { type: 'STRING' } }, rows: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['title', 'columns', 'rows'] },
  words: { type: 'ARRAY', items: { type: 'OBJECT', properties: { en: { type: 'STRING' }, ru: { type: 'STRING' } }, required: ['en', 'ru'] } },
  tasks: { type: 'ARRAY', items: { type: 'OBJECT', properties: { kind: { type: 'STRING', enum: KINDS }, prompt: { type: 'STRING' }, options: { type: 'ARRAY', items: { type: 'STRING' } }, answer: { type: 'STRING' }, hint: { type: 'STRING' } }, required: ['kind', 'prompt', 'answer', 'hint'] } },
  role: { type: 'OBJECT', properties: { scene: { type: 'STRING' }, first_line: { type: 'STRING' }, phrases: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['scene', 'first_line', 'phrases'] }
}, required: ['goal', 'scene', 'rule', 'table', 'words', 'tasks', 'role'], propertyOrdering: ['goal', 'scene', 'rule', 'table', 'words', 'tasks', 'role'] };
// what the text model wrote, checked: a task that cannot work is left out; too few tasks and there is no material
function cleanPack(j) {
  if (!j || typeof j !== 'object') return null;
  const s = (v, n = 200) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n), a = (v, n) => Array.isArray(v) ? v.slice(0, n) : [];
  const r = j.rule && typeof j.rule === 'object' ? j.rule : {};
  const rule = { title: s(r.title, 80), lines: a(r.lines, 5).map(x => s(x, 220)).filter(Boolean), example: s(r.example, 220), hook: s(r.hook, 160) };
  const sc = j.scene && typeof j.scene === 'object' ? { title: s(j.scene.title, 80), lines: a(j.scene.lines, 7).map(x => s(x, 220)).filter(Boolean) } : null;
  const t = j.table && typeof j.table === 'object' ? { title: s(j.table.title, 80), cols: tableCols(j.table.columns), rows: tableRows(j.table.rows) } : null;
  const tasks = a(j.tasks, 12).map(x => {
    if (!x || typeof x !== 'object') return null;
    const k = KINDS.includes(x.kind) ? x.kind : 'answer', p = s(x.prompt, 220), ans = s(x.answer, 220);
    const o = k === 'choose' || k === 'pick' ? a(x.options, 6).map(y => s(y, 60)).filter(Boolean) : [];
    if (!p || (!FREE.includes(k) && !ans)) return null;
    if (k === 'choose' && (o.length < 2 || o.filter(y => norm(y) === norm(ans)).length !== 1)) return null;
    if (k === 'pick') { const all = manyOf(ans); if (o.length < 3 || all.length < 2 || all.length >= o.length || !all.every(y => o.some(z => norm(z) === norm(y)))) return null; }
    if ((k === 'choose' || k === 'fill') && !/_{2,}/.test(p)) return null;
    return { k, p, o, a: ans, h: s(x.hint, 160) };
  }).filter(Boolean);
  if (!rule.title || !rule.lines.length || tasks.length < 5) return null;
  const ro = j.role && typeof j.role === 'object' ? { scene: s(j.role.scene, 200), start: s(j.role.first_line, 220), phrases: a(j.role.phrases, 6).map(x => s(x, 100)).filter(Boolean) } : null;
  return { goal: s(j.goal, 200), rule, table: t && t.cols.length >= 2 && t.rows.length >= 2 ? t : null, words: a(j.words, 10).map(wordOf).filter(w => w.en && w.ru), tasks, role: ro && ro.scene && ro.start ? ro : null, scene: sc && sc.lines.length >= 2 ? sc : null };
}
const packing = {};
// a talk has no new rule: the same cards carry phrases and questions
const TALK_PACK = ' This is a conversation lesson without new grammar. rule: title «Фразы для разговора», 4 lines, each a useful English phrase of the level with its meaning in Russian; hook: one tip in Russian how to keep a conversation going. table: ways to agree, to disagree and to ask back. scene: the Browns talk about this topic. Instead of the list of tasks above write 10 tasks in this order: 8 "answer" (open questions on the topic, from easy and personal to deeper ones), 1 "translate", 1 "write".';
async function makePack(ls) {
  const facts = S.mem.facts.slice(-10).map(f => f.x).join('; '), k = ls.k || {}, aim = goalOf(S.goal), first = aimOf(S.aim), who = whoText(), was = S.history.find(h => h.key === ls.key), hard = ((was && was.mistakes) || []).slice(0, 4).map(m => `${m.said} → ${m.correct}`).join('; ');
  const done = Object.entries(S.know).filter(([key, x]) => x.n && x.v >= FIRM && key !== ls.key && topicOf(key)).sort((a, b) => b[1].at - a[1].at).slice(0, 5).map(([key]) => topicOf(key).g).join('; ');
  const topic = ls.ask ? `The student has asked for this lesson in their own words: «${ls.ask}». Build everything around it; for the rule take the grammar of level ${ls.level} that it needs most. If it is not fit for a lesson, take the everyday topic closest to it.` : ls.talk && !ls.g ? 'A free talk about everyday life.' : `Topic: "${ls.t}". Grammar: ${ls.g}. Vocabulary: ${ls.v || 'everyday topics that suit the grammar'}.`;
  const text = `Level ${ls.level}${S.level === 'A0' ? ' (a real beginner: keep everything very simple)' : ''}. ${topic}${ls.talk ? TALK_PACK : ''}${ls.kind === 'again' ? ` The student has had this topic already and it did not settle: explain it from another side, with a new scene and other examples.${hard ? ` Their mistakes: ${hard}.` : ''}` : ls.kind === 'new' && k.at && k.v >= FIRM ? ' The student knows part of it already: make the tasks harder than usual.' : ''}${aim ? ` The student needs English for ${aim.en}: take situations from there.` : ''}${first ? ` First of all they work on ${first.en}.${ls.talk ? '' : ' ' + first.pack}` : ''}${who ? ' ' + who : ''}${done ? ` They know already: ${done}.` : ''}${facts ? ` About the student: ${facts}.` : ''}`.slice(0, 3900);
  // the best model first; if it is slow or busy, the next one starts too, and the first good material wins
  const models = [...new Set([...(S.pmodels || []).slice(0, 2), S.tmodel].filter(Boolean))];
  const one = m => gen(PACK_SYS, text, { json: true, schema: PACK_SCHEMA, max: 4000, model: m, only: true, think: 'low', temp: 0.5, wait: 45000 })
    .then(t => { const pk = cleanPack(JSON.parse(t)); if (!pk) throw new Error('no material'); return pk; });
  return new Promise((resolve, reject) => {
    let i = 0, left = models.length, done = false, err = null;
    const next = () => {
      if (done || i >= models.length) return;
      const m = models[i++], slow = setTimeout(next, 8000);
      one(m).then(pk => { if (!done) { done = true; resolve(pk); } }, e => { err = e; clearTimeout(slow); next(); })
        .finally(() => { if (--left === 0 && !done) reject(err || new Error('no material')); });
    };
    if (!models.length) reject(new Error('no model')); else next();
  });
}
// the next lesson's material is written ahead, while the student is on the home screen or reads the report;
// material written before the scenes came in is written again, and if that fails the old one still works
const PACK_V = 3;
function prepPack(ls) {
  if (!ls || ls === TRIAL || !ls.key) return Promise.resolve(null);
  const key = packKey(ls), old = S.packs[key], taste = tasteOf();
  if (old && (old.v || 1) >= PACK_V && (old.for || '') === taste) return Promise.resolve(old);
  if (!packing[key]) packing[key] = makePack(ls).then(pk => {
    S.packs[key] = { ...pk, v: PACK_V, at: Date.now(), ...(taste ? { for: taste } : {}) };
    // a topic of the student's own learns its grammar from the material
    if (ls.ask && !ls.talk) for (const x of [ls, S.wish && S.wish.own, ...S.own]) if (x && x.key === ls.key) x.g = pk.rule.title;
    const keys = Object.keys(S.packs).sort((x, y) => (S.packs[y].at || 0) - (S.packs[x].at || 0));
    for (const k of keys.slice(6)) delete S.packs[k];
    save();
    return S.packs[key];
  }).catch(() => old || null).finally(() => { delete packing[key]; });
  return packing[key];
}
// what was hard in the homework and the mistakes of the last lessons come back as tasks in the review step
function reviewTasks() {
  const seen = new Set(), out = [];
  const last = S.history.find(h => !h.trial), w = last && last.hwk;
  // the last lesson's mistakes that were written right at once at home are learnt
  if (w && w.st && Array.isArray(w.st.fix)) (w.fix || []).forEach((x, i) => { if (w.st.fix[i] === 1) seen.add(norm(x.en)); });
  for (const x of (w && w.hard || []).slice().reverse()) {
    const k = norm(x.en);
    if (!x.ru || x.ru.length > 90 || x.en.length > 90 || seen.has(k)) continue;
    seen.add(k);
    out.push({ k: 'translate', p: x.ru, o: [], a: x.en, h: '', review: 'home' });
    if (out.length >= 2) break;
  }
  for (const h of S.history.filter(h => !h.trial).slice(0, 3)) for (const m of h.mistakes || []) {
    const said = String(m.said || '').trim(), right = String(m.correct || '').trim(), k = norm(right);
    if (!said || !right || said.length > 90 || right.length > 90 || norm(said) === k || seen.has(k)) continue;
    seen.add(k);
    out.push({ k: 'fix', p: said, o: [], a: right, h: String(m.note || '').slice(0, 160), review: true });
    if (out.length >= 3) return out;
  }
  return out;
}
// the material as the teacher reads it
const kindEn = { choose: 'choose', pick: 'choose all that fit', write: 'write', draw: 'draw what you describe', fill: 'fill in', translate: 'translate into English', fix: 'fix the mistake', answer: 'answer' };
const taskLine = (t, n) => `${n}. [${kindEn[t.k] || t.k}] ${dots(t.p)}${t.o && t.o.length ? ` (${t.o.join(' / ')})` : ''} → ${t.a || 'any good answer'}${t.h ? `. Hint: ${t.h}` : ''}${t.review === 'home' ? ' (was hard in the homework)' : t.review ? ' (a mistake from an earlier lesson)' : ''}`;
function packText(pk, L) {
  const out = [];
  if (pk.goal) out.push(`Goal: ${pk.goal}`);
  if (pk.scene) out.push(`Scene with the Browns, «${pk.scene.title}»: ${pk.scene.lines.map(x => x.replace(/\*\*/g, '')).join(' / ')}`);
  out.push(`Rule: ${pk.rule.title}. ${pk.rule.lines.join(' ')}${pk.rule.example ? ` Example: ${pk.rule.example}` : ''}${pk.rule.hook ? ` Memory trick: ${pk.rule.hook}` : ''}`);
  if (pk.table) out.push(`Table "${pk.table.title}": ${[pk.table.cols, ...pk.table.rows].map(r => r.join(' | ')).join('; ')}`);
  if (pk.words.length) out.push(`Words: ${pk.words.map(w => `${w.en} (${w.ru})`).join(', ')}`);
  out.push('Tasks:', ...L.tasks.map((t, i) => taskLine(t, i + 1)));
  if (pk.role) out.push(`Role-play: ${pk.role.scene} Your first line: "${roleStart(pk.role, L)}" Phrases the student can use: ${pk.role.phrases.join('; ')}`);
  return out.join('\n');
}
const roleStart = (r, L) => String(r.start || '').replace(/\{name\}/g, L.t.name);
