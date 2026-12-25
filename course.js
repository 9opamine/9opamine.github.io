'use strict';
// The programme from A1 to C1. It is built like the courses of good language schools and the textbooks they use: a level is a row of modules, a
// module begins with its rules, goes on with topics from life in which these rules are needed, and ends with a check.
// One line, one lesson: key | title | rule (its name on the page; empty: a topic) | grammar and language as the teacher and the writer
// of the material read it | sets of words | a phrase = its translation | what the student will be able to do | for which aims a topic
// is of special use (c talk, w work, t travel, m living abroad, s study)
const PLAN_RAW = {
A1: `
# Первые слова | first
known|Слова, которые ты уже знаешь||international words the student already recognises (taxi, hotel, coffee, internet, music, doctor), their English sound and stress; It's a…|international words|It’s a hotel. It’s a taxi.=Это отель. Это такси.|узнать на слух знакомые слова и сказать первые фразы|
hello|Первая встреча||greetings and goodbyes, introducing yourself and a friend, How are you?, Nice to meet you, polite words; first name and surname, Mr and Ms|greetings|Nice to meet you, Tom.=Приятно познакомиться, Том.|поздороваться, представить друга и попрощаться|cwt
be|Кто ты и откуда|I am, you are, he is|verb be in positive sentences with all persons, short forms I'm, you're, he's, we're, they're|countries|I’m Nina. I’m from Georgia.=Я Нина. Я из Грузии.|представиться и сказать, откуда ты|
class|Если я не понимаю||classroom and rescue phrases: Sorry, I don't understand; Can you repeat that, please?; Slowly, please; What does … mean?; How do you say … in English?|survival phrases|Can you say that again, please?=Повторите, пожалуйста.|остановить собеседника и попросить повторить|
abc|Имя по буквам||spelling names aloud, the alphabet, email addresses (at, dot), phone numbers, numbers 0-20|numbers, personal details|How do you spell your surname?=Как пишется твоя фамилия?|продиктовать имя, почту и телефон|wmts
# Кто есть кто | people
be-not|Всё наоборот|I’m not, isn’t, aren’t|verb be in negative sentences: I'm not, he isn't, they aren't; correcting wrong information|feelings|We’re not tired. We’re hungry.=Мы не устали. Мы голодные.|сказать «нет» и поправить неверное|
be-q|Угадай, кто я|Are you? Is he?|yes/no questions with be and short answers (Yes, I am. No, she isn't.); the verb goes first|nationalities, jobs|Are you Italian? – Yes, I am.=Ты из Италии? – Да.|спросить о человеке и коротко ответить|
wh|Анкета|What, who, where, how|wh-questions with be: What's your name? Where are you from? How old is she? Who is this?|personal details, numbers, question words|How old is your brother?=Сколько лет твоему брату?|задать главные вопросы новому знакомому|
itis|Мой город|It is, it isn’t|it's / it isn't for places and things, dropping it is impossible in English: It's cold, It's big; Is it…?; simple adjectives|common adjectives, countries|It’s a small town. It isn’t far.=Это маленький город. Он недалеко.|коротко описать свой город|
jobs-a|Кто ты по профессии||jobs with a / an after be (I'm an engineer), workplaces in one word, He's a student, They're doctors|jobs|I’m a designer and she’s an engineer.=Я дизайнер, а она инженер.|назвать профессию свою и близких|cw
# Мои вещи и мои люди | mine
a-an|Что в сумке|A, an и много|indefinite article a / an, regular plurals -s, -es, -ies, common irregular plurals (men, women, children, people)|things in a bag|It’s an umbrella. These are keys.=Это зонт. Это ключи.|назвать вещи вокруг себя|
this|Что это?|This, that, these, those|demonstratives this, that, these, those with be; near and far; What's this in English?|things in a bag|How much are those cups?=Сколько стоят вон те чашки?|показать на предмет и спросить о нём|
my|Мои люди|My, your, his, her|possessive adjectives my, your, his, her, its, our, their|family|Her name is Lena.=Её зовут Лена.|рассказать о близких|
poss|Чей это телефон?|Anna’s, whose|possessive 's and s', Whose is this?, It's Anna's|family, things in a bag|Whose phone is this?=Чей это телефон?|сказать, чья это вещь|
adj|Большая красная машина|Прилагательные|adjectives before nouns and after be, no plural form; very, really, quite|colours, adjectives|It’s a very old house.=Это очень старый дом.|описать вещь или место|
family|Семья на фото||talking about a family photo: who is who, names, ages, jobs; numbers 20-100|family, numbers|This is my sister. She’s 27.=Это моя сестра. Ей 27.|рассказать о семье по фотографии|c
lost|Потерянная вещь||describing a lost object: what it is, colour, size, whose it is; asking for help at a lost property office|things in a bag, colours|My bag is small and black.=Моя сумка маленькая и чёрная.|описать пропажу и попросить помощи|tm
# Мой обычный день | routine
ps|Мой обычный день|I work, they work|Present Simple with I, you, we, they: habits and facts|daily routine|I get up at seven.=Я встаю в семь.|рассказать, что ты делаешь каждый день|
ps-s|День другого человека|He works, she goes|Present Simple with he, she, it: endings -s, -es, -ies, has; the three sounds of -s|jobs, daily routine|My wife works from home.=Моя жена работает из дома.|рассказать о дне другого человека|
ps-not|Чего мы не делаем|Don’t, doesn’t|Present Simple negatives: don't, doesn't + base verb|free time|He doesn’t eat meat.=Он не ест мясо.|сказать, чего ты и другие не делаете|
ps-q|Вопросы о жизни|Do you? Does he?|Present Simple questions with do and does, short answers, What time / Where / When do you…?|daily routine, workplaces|Where do you work?=Где ты работаешь?|расспросить человека о его жизни|
verbs|Двадцать главных глаголов||the most useful verbs with their partners: have breakfast, go home, take a bus, do homework, make coffee, listen to music, watch TV, go to work, get home|main verbs, daily routine|I listen to music on the way home.=По дороге домой я слушаю музыку.|говорить о делах готовыми сочетаниями|c
job|Моя работа||saying what you do, where and when you work, what you like about it: What do you do?|jobs, workplaces|I work for a small company.=Я работаю в небольшой компании.|рассказать о своей работе|w
# Время и неделя | week
time|Который час|At, on, in: время|telling the time; prepositions of time at, on, in; from … to; half past, quarter to; twenty past seven|time, days of the week|The meeting is on Monday at ten.=Встреча в понедельник в десять.|назвать время и день|
dates|Когда день рождения|In May, on the 5th|months, ordinal numbers, dates and years aloud; in + month and year, on + day and date; When is your birthday?|months and seasons, ordinal numbers|My birthday is on the third of May.=Мой день рождения третьего мая.|назвать дату и спросить о ней|
freq|Как часто|Always, often, never|adverbs of frequency and their place in the sentence; every day, once a week, How often…?|free time, sport, how often|I never drink coffee at night.=Я никогда не пью кофе на ночь.|сказать, как часто ты что-то делаешь|
joins|И, но, потому что|And, but, or, because|joining words in simple sentences: and, but, or, because, so; no comma habit from Russian, one clear idea per sentence|little words|I’m tired, but I’m happy.=Я устаю, но мне хорошо.|соединять короткие фразы в одну|
week|Моя неделя||describing a typical week in order: first, then, after work, before, on Saturdays|daily routine, days of the week|On Saturdays I see my parents.=По субботам я вижусь с родителями.|рассказать о своей неделе по порядку|c
# Еда и покупки | food
some|Что в холодильнике|A, some, any|countable and uncountable nouns, a / an, some, any in positive sentences, negatives and questions|food, drinks|We don’t have any milk.=У нас нет молока.|сказать, что есть и чего нет дома|
much|Список покупок|How much, how many|how much / how many, a lot of, not much, not many; containers: a bottle of, a packet of|fruit, vegetables, containers|How many eggs do we need?=Сколько яиц нам нужно?|спросить о количестве|
would|Вежливый заказ|I’d like, can I have|polite requests: I'd like, Can I have, Could I have; would like against like|drinks, eating out|I’d like a green tea, please.=Мне, пожалуйста, зелёный чай.|вежливо попросить то, что нужно|
cafe|В кафе||ordering in a café, asking about dishes, asking for the bill, small problems with an order|eating out, food|Can we have the bill, please?=Можно счёт, пожалуйста?|сделать заказ и расплатиться|ct
price|Цены и размеры||prices, money, sizes and colours in a clothes shop: How much is it?, Can I try it on?|clothes, shopping|Do you have this in a medium?=Есть такое в размере M?|купить одежду и спросить цену|tm
taste|Любимая еда||talking about meals and tastes: breakfast, lunch, dinner; I love, I don't like, my favourite|meals, food|For breakfast I usually have eggs.=На завтрак я обычно ем яйца.|рассказать, что ты любишь есть|c
# Дом и город | city
there|Моя квартира|There is, there are|there is / there are in positive sentences, negatives and questions with a, some, any; there is for something new against it is for something known|rooms, furniture|There are two rooms in my flat.=В моей квартире две комнаты.|описать комнату и спросить, что в ней есть|
place|Где ключи?|In, on, under, next to|prepositions of place: in, on, under, next to, behind, in front of, between, opposite|furniture, position|Your keys are under the sofa.=Твои ключи под диваном.|сказать, где что лежит|
imper|Поверни налево|Команды и просьбы|imperatives: Turn left, Don't wait, Let's go; making them polite with please|directions|Don’t open the window, please.=Не открывай окно, пожалуйста.|дать простую инструкцию|
flat|Квартира на неделю||renting a flat for a week: rooms, what there is, rules, price, address|rooms, furniture|Is there a washing machine?=Там есть стиральная машина?|расспросить хозяина о квартире|tm
way|Как пройти||asking for and giving directions: go straight on, turn, on the right, next to; How far is it?|places in town, directions|Go straight on and turn right.=Иди прямо и поверни направо.|спросить дорогу и понять ответ|t
town|Мой район||describing your neighbourhood: what there is and isn't, where things are, why you like it|places in town, opposites|There’s a nice park near my house.=Рядом с моим домом хороший парк.|рассказать о своём районе|cm
# Умею, люблю, хочу | can
can|Что ты умеешь|Can, can’t|can / can't for ability, permission and requests; the sound of can and can't|actions|I can swim, but I can’t ski.=Я умею плавать, но не умею кататься на лыжах.|рассказать, что ты умеешь|
like-ing|Что тебе нравится|Like doing|like, love, hate, enjoy, don't mind + verb-ing|free time|I love cooking for friends.=Я люблю готовить для друзей.|рассказать о любимых занятиях|
obj|Я их знаю|Me, him, her, them|object pronouns after verbs and prepositions|actions, family|Can you help me? I can’t find them.=Поможешь мне? Я не могу их найти.|говорить о людях и вещах без повторов|
have|Что у тебя есть|Have, have got|have and have got for possession, family and appearance: positive sentences, negatives, questions; have a shower, have lunch|animals, things in a bag|Have you got a car?=У тебя есть машина?|сказать, что у тебя есть|
want|Дела на вечер|Want to, need to|want to, need to, would like to + infinitive; want something against want to do something|errands|I need to buy some bread.=Мне нужно купить хлеба.|сказать, чего ты хочешь и что нужно сделать|
hobby|Свободное время||talking about hobbies: how often, where, who with, why you like it; go / play / do + activity|sport, free time, music|I play the guitar twice a week.=Я играю на гитаре два раза в неделю.|рассказать о своём хобби|c
invite|Пойдём в кино?||inviting, accepting, refusing politely, fixing a time and a place: Do you want to…?, Let's…, Sorry, I can't|free time, time|Are you free on Friday evening?=Ты свободен в пятницу вечером?|пригласить и договориться о встрече|c
# Прямо сейчас | now
pc|Что происходит|I’m working, she’s working|be + verb-ing for actions happening now, spelling of -ing|actions|I’m waiting for the bus.=Я жду автобус.|сказать, что происходит сейчас|
pc-q|Ты занят?|Are you working?|Present Continuous negatives, questions and short answers; What are you doing?|actions, phone calls|What are you doing? Are you busy?=Что ты делаешь? Ты занят?|узнать, кто чем занят|
ps-pc|Обычно и сейчас|Simple или Continuous|Present Simple for habits against Present Continuous for now and these days; state verbs like, know, want, need|daily routine, actions|I usually drive, but today I’m walking.=Обычно я езжу, но сегодня иду пешком.|не путать «обычно» и «сейчас»|
photo|Что на фото||describing a photo in order: who, where, what they are doing, what they are wearing, how they feel; on the left, in the background|clothes, position, actions|On the left a man is reading a map.=Слева мужчина читает карту.|описать фотографию пятью-шестью фразами|cs
weather|Погода и даты||weather, seasons, months, dates with ordinal numbers; What's the weather like?|weather, months and seasons|It’s cold and it’s snowing.=Холодно, и идёт снег.|поговорить о погоде и назвать дату|t
clothes|Кто во что одет||clothes and describing people in a photo or in the street: He's wearing…, She's got long hair|clothes, appearance|She’s wearing a red coat.=На ней красное пальто.|описать, как человек выглядит|c
call|Разговор по телефону||phone calls: Can I speak to…?, This is…, leaving a message, calling back|phone calls|Can I speak to Emma, please?=Можно Эмму, пожалуйста?|позвонить и оставить сообщение|wm
# Вчера | yesterday
was|Где ты был вчера|Was, were|was / were: positive sentences, negatives, questions; was born; there was|places in town, past time|We were at home last night.=Вчера вечером мы были дома.|сказать, где ты был и как всё прошло|
past|Вчерашний день|Worked, stopped|Past Simple of regular verbs: -ed, its spelling and three sounds; yesterday, last week, two days ago|daily routine, past time|She called two hours ago.=Она звонила два часа назад.|рассказать, что было вчера|
irr|Выходные|Went, had, saw|Past Simple of the 20 most common irregular verbs: go, have, see, get, buy, eat, meet, take, make, come, give, say, tell, think|irregular verbs, free time|We went to the sea and had lunch there.=Мы ездили на море и там пообедали.|рассказать о выходных|
past-q|Как всё прошло?|Did you? Didn’t|Past Simple questions and negatives with did, didn't; wh-questions about the past|irregular verbs, free time|Did you like the film?=Тебе понравился фильм?|расспросить о прошлом|
irr2|Ещё двадцать глаголов|Found, left, knew|the next 20 irregular verbs in small groups by sound: know – knew, find – found, leave – left, lose – lost, buy – bought, write – wrote, read – read|irregular verbs, past time|I lost my key, but I found it later.=Ключ потерялся, но потом нашёлся.|рассказывать о прошлом более точно|
weekend|Рассказ по порядку||telling about a weekend or a day in order: first, then, after that, in the evening; reacting: Really?, That sounds great|free time, past time|First we had breakfast, then we went out.=Сначала мы позавтракали, потом пошли гулять.|рассказать историю по порядку|c
# Люди и дороги | roads
ago|Когда это было|Ago, last, in 2015|past time expressions: ago, last week, yesterday morning, in 2015, when I was ten, for two years; their place in the sentence|past time, life events|We met three years ago.=Мы познакомились три года назад.|точно сказать, когда это было|
bio|Моя история||a short biography in the past: was born, grew up, studied, moved, started work, got married|life events|My parents grew up in a small town.=Мои родители выросли в маленьком городе.|рассказать о своей жизни|cws
ticket|Транспорт и билеты||buying a ticket, asking about times, platforms and how long it takes; by bus, on foot|transport|How long does it take?=Сколько времени это занимает?|купить билет и уточнить время|tm
askhelp|Просьба о помощи||asking a stranger and a friend for a favour: Can you help me?, Could you hold this?, No problem, Of course, Sorry, I can't; thanking|survival phrases, actions|Could you help me with my bag?=Поможете мне с сумкой?|вежливо попросить и ответить на просьбу|cmt
# Планы и сравнения | plans
going|Планы на лето|Be going to|be going to for plans: positive sentences, negatives, questions; tomorrow, next week, this summer|holidays|We’re going to visit Rome.=Мы собираемся посетить Рим.|рассказать о планах|
comp|Что лучше?|Cheaper, more expensive|comparative adjectives: -er, more, better, worse, than|opposites|This phone is cheaper than that one.=Этот телефон дешевле того.|сравнить две вещи и выбрать|
super|Самое-самое|The cheapest, the best|superlative adjectives: the -est, the most, the best, the worst; in the world|opposites, places in town|It’s the best café in the city.=Это лучшее кафе в городе.|сказать, что лучшее и почему|
gift|Подарок||choosing a present for someone: what they like, how much, bigger or smaller, It's perfect for him; paying and wrapping|shopping, party, opposites|She likes music, so this is perfect for her.=Она любит музыку, так что это ей подойдёт.|выбрать подарок и объяснить выбор|ct
body|Как ты себя чувствуешь||parts of the body, simple health problems and advice: I have a headache, Take…, Drink…, Stay in bed|body, health|I have a headache.=У меня болит голова.|сказать, что болит, и понять совет|m
trip|Планируем поездку||planning a short trip together: where, when, how, what to take; recycle going to and comparatives|holidays, transport|Let’s take the train, it’s faster.=Давай поедем на поезде, так быстрее.|спланировать поездку вдвоём|t
book|Забронировать номер||booking a room or a table by phone or online: for two nights, for four people, a single or a double, breakfast included, my name is|booking words, holidays, ordinal numbers|A double room for two nights, please.=Двухместный номер на две ночи, пожалуйста.|забронировать номер или столик|t
party|В гостях||at a party: offering and accepting food and drinks, compliments, gifts, thanking and saying goodbye|food, greetings, sweets|Would you like some more cake?=Хочешь ещё торта?|угощать, благодарить и делать комплименты|c
# Самостоятельный английский | solo
need-help|Экстренный случай||emergency phrases: Call a doctor, I need the police, I'm lost, My phone is dead, I'm allergic to…; giving an address clearly|survival phrases, health, places in town|I need a doctor. I’m allergic to nuts.=Мне нужен врач. У меня аллергия на орехи.|позвать на помощь и объяснить, где ты|tm
smalltalk1|Пять минут без остановки||keeping a simple conversation going: And you?, Really?, That's nice, What about…?; asking a question after every answer|free time, weather, food|I love it! And you?=Обожаю! А ты?|поддержать простой разговор пять минут|cwt`,
A2: `
# Present и Past Simple
pres|Жизнь сейчас|Present Simple, Continuous|Present Simple and Present Continuous: habits, facts, now and these days; state verbs (like, know, believe, belong) that stay simple|daily routine, free time|I’m learning to drive these days.=Сейчас я учусь водить.|рассказать, чем ты живёшь сейчас
q-order|Вопросы новому знакомому|Порядок слов в вопросе|word order in questions in all tenses known so far; prepositions at the end: Who do you live with?|personal details, music|What kind of music do you listen to?=Какую музыку ты слушаешь?|расспросить человека о чём угодно
past|Лучшая поездка|Past Simple|Past Simple of regular verbs and about 40 irregular ones, time words, was / were against other verbs|holidays, irregular verbs|We stayed by the sea and swam every day.=Мы жили у моря и купались каждый день.|рассказать о поездке
past-did|Расспроси о прошлом|Did, didn’t|Past Simple questions and negatives; Who called? against Who did you call?|irregular verbs, holidays|Why didn’t you tell me?=Почему ты мне не сказал?|задавать вопросы о прошлом
look|Внешность и характер||What does he look like? against What is he like?; appearance and personality|appearance, personality|She’s quiet, but very funny.=Она тихая, но очень смешная.|описать человека так, чтобы его узнали|c
met|Как вы познакомились||friends and relationships: how you met, what you have in common, why you are close|relationships|We met at university in 2019.=Мы познакомились в университете в 2019 году.|рассказать о друге|c
# Past Continuous
past-cont|Вчера в десять вечера|Was doing, were doing|was / were + verb-ing for an action in progress at a moment in the past; at ten o'clock, all evening|actions, past time|They were sleeping at ten o’clock.=В десять часов они спали.|описать, что происходило в тот момент
past-both|Неожиданный вечер|Did или was doing|Past Simple and Past Continuous together with when and while: a long action and a short one that interrupts it|actions, storytelling|While we were walking, it started to rain.=Пока мы гуляли, начался дождь.|рассказать, что прервало действие
link|Связный рассказ|Because, so, although|connectors because, so, but, although and time sequencers first, then, after that, suddenly, finally|storytelling|Although it was late, we went out.=Хотя было поздно, мы вышли погулять.|соединять предложения в рассказ
story|Случай из жизни||telling an anecdote: when and where, what was happening, what happened, how you felt; reacting to a story|storytelling, feelings|You won’t believe what happened!=Ты не поверишь, что случилось!|рассказать случай, который хочется дослушать|c
film|О чём этот фильм||talking about films and series: genre, plot in the present tense, opinion, recommendation|films|It’s about a man who lives alone on Mars.=Он о человеке, который живёт один на Марсе.|рассказать о фильме и посоветовать его|c
report|Пропал чемодан||reporting a loss or a problem to the airline, the hotel or the police: what, where, when, description|airport, things in a bag|I left my bag on the train.=Моя сумка осталась в поезде.|сообщить о пропаже|tm
# Will и going to
plans|Планы и встречи|Going to или Continuous|be going to for plans against Present Continuous for fixed arrangements with a time or a place|time, errands|I’m meeting Tom at six.=В шесть я встречаюсь с Томом.|рассказать о планах и договорённостях
will|Решаю прямо сейчас|Will|will for decisions made now, offers, promises and requests: I'll help you, I won't tell, Shall I…?|errands, housework|Don’t worry, I’ll do it.=Не волнуйся, я это сделаю.|предложить помощь и пообещать
pred|Что нас ждёт|Will или going to|predictions with will (opinion) and going to (we can see it coming); I think, probably, I'm sure|weather, technology|Look at the sky. It’s going to rain.=Посмотри на небо. Сейчас пойдёт дождь.|делать прогнозы
cond1|Если пойдёт дождь|First Conditional|if + Present Simple, will; when, as soon as with the present; can and may in the result|weather, holidays|If it rains, we’ll stay at home.=Если пойдёт дождь, мы останемся дома.|говорить о том, что будет при условии
meet|Договориться о встрече||arranging a meeting: Are you free…?, How about…?, That doesn't suit me; changing and cancelling plans|time, office|Does Thursday suit you?=Тебе подходит четверг?|назначить, перенести и отменить встречу|cw
airport|В аэропорту||at the airport: check-in, security, passport control, boarding, delays|airport|Our flight is delayed by two hours.=Наш рейс задерживается на два часа.|пройти весь путь от стойки до самолёта|t
# Артикли и количество
art|Первый раз и второй|A, an, the|articles: a / an for something new, the for something known or the only one, no article for things in general|things in a bag, clothes|She bought a jacket. The jacket is blue.=Она купила куртку. Куртка синяя.|ставить артикль со смыслом
quant|Немного времени|A few, a little, a lot|quantifiers a lot of, much, many, a few, a little, none with countable and uncountable nouns|food, time|I have a few friends here.=У меня здесь есть несколько друзей.|говорить о количестве без цифр
enough|Слишком и достаточно|Too, enough|too + adjective, too much / too many, (not) enough + noun, adjective + enough|clothes, opposites|These shoes are too small.=Эти туфли слишком маленькие.|сказать, что не подходит
some-one|Кто-нибудь дома?|Something, anyone, nowhere|indefinite pronouns with some-, any-, no-, every-; only one negative in a sentence|places in town, things in a bag|There’s nothing in the fridge.=В холодильнике ничего нет.|говорить о ком-то и о чём-то
return|Вернуть покупку||shopping: trying on, paying, online orders, returning something and asking for a refund|shopping, clothes|I’d like to return this jacket.=Я хочу вернуть эту куртку.|купить, обменять и вернуть|mt
cook|Рецепт||explaining a recipe step by step: ingredients, kitchen verbs, first, then, until it's ready|cooking, food|Cut the onion and fry it for five minutes.=Нарежь лук и обжаривай пять минут.|объяснить рецепт|c
# Сравнения и наречия
comp|Город или деревня|As big as, less|comparative adjectives and adverbs, a bit / much / far + comparative, as … as, not as … as, less … than|city, opposites|It’s not as expensive as London.=Здесь не так дорого, как в Лондоне.|сравнивать точно
super|Рекорды|The oldest, one of the best|superlatives with in and of, one of the best, the second largest, the least; irregular forms|nature, opposites|It’s one of the oldest cities in Europe.=Это один из старейших городов Европы.|рассказать о самом-самом
adv|Как ты это делаешь|Quickly, well, hard|adverbs of manner: -ly, good and well, hard, fast, late; their place; adjective or adverb|actions, jobs|She speaks slowly and clearly.=Она говорит медленно и чётко.|сказать, как что-то делают
city|Расскажи о городе||presenting a city to a visitor: where it is, what it's famous for, what to see, how to get around|city, transport|It’s famous for its old bridges.=Он известен старыми мостами.|показать свой город гостю|t
hotel|Отель||checking in and out, asking for things, solving a problem with the room|hotel|The shower doesn’t work.=Душ не работает.|заселиться и решить проблему с номером|t
wild|Природа и животные||nature, animals, landscapes, a walk outdoors; comparing places|animals, nature|There are bears near the river.=У реки водятся медведи.|рассказать о природе и о прогулке|c
# Present Perfect
perf|Ты когда-нибудь…?|Have done, have been|have / has + past participle for experience; ever, never; been and gone|experiences, irregular verbs|Have you ever ridden a horse?=Тебе доводилось ездить верхом?|рассказать о своём опыте
yet|Сделано или нет|Just, already, yet|Present Perfect with just, already, yet for recent actions and results|housework, errands|We’ve already washed the dishes.=Мы уже помыли посуду.|сказать, что готово, а что ещё нет
perf-past|Когда это было?|Have done или did|Present Perfect against Past Simple: experience and result against a finished time; Have you ever…? When did you…?|holidays, experiences|We’ve been to Rome. We went in May.=Мы были в Риме. Мы ездили в мае.|не путать опыт и случай
since|Сколько лет вместе|For, since|Present Perfect with for and since for situations that still continue; How long have you…?|relationships, work|I’ve lived here since 2020.=Я живу здесь с 2020 года.|сказать, как давно это длится
dream|Список желаний||experiences and dreams: what you have done, what you have never done and would like to do|experiences, holidays|She’s always wanted to see whales.=Она всегда хотела увидеть китов.|рассказать о мечтах и приключениях|ct
chores|Домашние дела||housework, make and do, sharing the jobs at home, asking someone politely to do something|housework|It’s your turn to do the washing-up.=Твоя очередь мыть посуду.|договориться о делах по дому|cm
# Must, should, could
must|Правила на работе|Have to, must, mustn’t|have to, don't have to, must, mustn't: rules, necessity and no necessity|work, signs and rules|You don’t have to wear a tie.=Галстук надевать необязательно.|объяснить правила
should|Добрый совет|Should, shouldn’t|should / shouldn't for advice; I think you should…, Maybe you should…; should against must|health, work|You should talk to your boss.=Тебе стоит поговорить с начальником.|дать и попросить совет
could|Не могли бы вы…?|Can, could, may|could for ability in the past, can / could / may for requests and permission|office, actions|Could you say that again, please?=Не могли бы вы повторить?|вежливо просить и спрашивать разрешения
might|Может быть|Might, may|might / may for possibility, might not; maybe, perhaps, I'm not sure|holidays, weather|We might go to the mountains.=Может быть, поедем в горы.|говорить о том, что возможно
clinic|У врача||at the doctor's and the pharmacy: symptoms, how long, advice, medicine|body, health|I’ve had a cough for three days.=У меня уже три дня кашель.|объяснить, что болит, и купить лекарство|m
house-rules|Соседи и правила||living in a rented flat: rules, neighbours, noise, bills; asking what is allowed|home, signs and rules|Are pets allowed here?=Здесь можно с животными?|узнать правила и договориться с соседями|m
study|Как учить язык||study habits and advice: what works for you, goals, time; should and have to|study|You should practise every day.=Стоит заниматься каждый день.|рассказать, как ты учишься|s
# To do или doing
to-do|Решение принято|Want to, decide to|verbs followed by to + infinitive (want, decide, hope, plan, need, forget, promise, try), infinitive of purpose (to buy milk), question word + to (how to)|errands, work|We’ve decided to move.=Мы решили переехать.|говорить о решениях и целях
doing|Не против подождать|Enjoy doing, finish doing|verbs followed by -ing (enjoy, finish, mind, stop, keep, can't stand), -ing after prepositions and as the subject|free time, housework|She finished working at nine.=Она закончила работать в девять.|говорить о занятиях
phrasal|Встать, найти, выключить|Get up, turn off|common phrasal verbs (get up, look for, turn on / off, put on, take off, find out, give back), where the object goes: turn it off|phrasal verbs|Can you turn it down, please?=Сделай, пожалуйста, потише.|понимать и говорить живее
so-do|У нас много общего|So do I, neither do I|agreeing and finding things in common: So do I, Neither can I, Me too, Me neither; I don't|free time, food|I love jazz. – So do I.=Я люблю джаз. – Я тоже.|находить общее
job|Рассказ о работе||describing a job in detail: responsibilities, team, hours, what you enjoy and what you don't|work, office|She’s responsible for customers in Spain.=Она отвечает за клиентов в Испании.|рассказать, чем ты занимаешься|w
talk|Лёгкая беседа||small talk with a stranger or a colleague: safe topics, follow-up questions, showing interest, ending politely|weather, holidays|How was your journey? – Not bad, thanks.=Как добрались? – Неплохо, спасибо.|поддержать разговор ни о чём|cwt
# Who, which и Passive
who-which|Человек, который…|Who, which, where|defining relative clauses with who, which, that, where|jobs, places in town|That’s the café where we met.=Вот кафе, где мы познакомились.|уточнять, о ком и о чём речь
mine|Это моё|Mine, yours, myself|possessive pronouns mine, yours, hers, ours; reflexive pronouns myself, yourself; by myself|things in a bag, office|Is this pen yours or mine?=Эта ручка твоя или моя?|говорить, что чьё и кто сам
move|Маршрут|Through, across, into|prepositions of movement: into, out of, through, across, along, past, over, up, down|directions, sport|We walked along the river.=Мы шли вдоль реки.|описать путь
passive|Кто это придумал|Is made, was built|Present Simple and Past Simple passive: is made, was built, by|materials, history|This bridge was built in 1890.=Этот мост построили в 1890 году.|рассказать, как и когда это появилось
explain|Объяснить без слова||explaining a word you don't know: It's a thing for…, It's a person who…, It's like…, It's the opposite of…|materials, jobs|It’s a thing you use to open bottles.=Это штука, которой открывают бутылки.|выкрутиться, когда забыл слово|ctm
tour|Экскурсия||showing visitors around: history of a place, when it was built, what happened there, what to see next|history, city|The castle was destroyed in a fire.=Замок был разрушен пожаром.|провести экскурсию|t
# Used to и would
used|Как было раньше|Used to|used to / didn't use to for past habits and states that are over; Did you use to…?|childhood|We used to live by the sea.=Раньше мы жили у моря.|сравнить прошлое и настоящее
cond2|Если бы да кабы|Second Conditional|if + Past Simple, would: unreal and unlikely situations; If I were you|money, holidays|If I had more time, I’d travel.=Будь у меня больше времени, я бы путешествовал.|мечтать и давать советы
said|Он сказал, что…|Said, told me|reported statements with say and tell, one step back: is → was, do → did, will → would|work, phone calls|She said she was tired.=Она сказала, что устала.|передать чужие слова
school|Школьные годы||memories of school: subjects, teachers, rules, what you used to do|school, childhood|Our teacher was strict but fair.=Наш учитель был строгим, но справедливым.|рассказать о школе|sc
phone|Телефон и интернет||phones, apps, simple technical problems and instructions|technology|My phone keeps switching off.=Мой телефон постоянно выключается.|объяснить, что сломалось, и дать инструкцию|w
email|Письмо другу||writing an informal email: opening, news, questions, closing; linking sentences|storytelling, relationships|It was great to hear from you!=Как здорово было получить твоё письмо!|написать живое письмо|csm`,
B1: `
# Perfect и Continuous
state|Думаю или обдумываю|Глаголы состояния|action and non-action verbs in the present: think, have, see, taste, look, feel with two meanings; need, seem, belong never continuous|feelings, food|We’re thinking of moving to the coast.=Мы подумываем переехать к морю.|точно говорить о мыслях и чувствах
perf-cont|Чем ты занят последнее время|Have been doing|Present Perfect Continuous for unfinished and recent repeated actions: for, since, all day, lately, recently; How long have you been…?|work, free time|I’ve been working here for six years.=Я работаю здесь уже шесть лет.|рассказать о том, что длится до сих пор
perf-two|Результат или процесс|Have done или been doing|Present Perfect Simple (result, how many, state verbs) against Present Perfect Continuous (the activity itself, how long)|work, office|She’s written five emails. She’s been writing all day.=Она написала пять писем. Она пишет весь день.|различать результат и процесс
perf-past|Расскажи подробнее|Have done или did|Present Perfect to open a topic and Past Simple for details; news, experience, unfinished and finished time (today, this week, in May)|news, experiences|Have you heard? They’ve sold the house.=Слышали? Они продали дом.|начать тему и рассказать детали
diet|Еда и привычки||food and eating habits: cooking at home, eating out, diets; expressing preferences and reasons|cooking, healthy eating|He’s cut down on sugar.=Он стал есть меньше сахара.|обсудить, как и что ты ешь|c
pace|Жизнь в ритме||busy life: time, priorities, rest; what you have been doing lately|time expressions, work|I hardly ever have time for myself.=У меня почти нет времени на себя.|рассказать о своём ритме жизни|cw
# Past Perfect
past-perf|Поезд уже ушёл|Had done, had been|Past Perfect for an earlier past: had done, already, just, by the time, before, after; against Past Simple|airport, storytelling|When we arrived, the train had left.=Когда мы приехали, поезд уже ушёл.|показать, что было раньше
narr|История целиком|Времена рассказа|Past Simple, Past Continuous and Past Perfect together in one story|storytelling, weather|It was raining and she’d forgotten her umbrella.=Шёл дождь, а она забыла зонт.|рассказать историю без путаницы во времени
habit|Детство|Used to, would|used to for past states and habits, would for repeated actions; usually for present habits|childhood|My grandad would tell us stories.=Дедушка рассказывал нам истории.|вспомнить, как было раньше
tale|Захватывающая история||telling a story that people want to hear: setting the scene, luckily, suddenly, in the end; reacting: No way!, What happened next?|storytelling, feelings|Suddenly, all the lights went out.=Вдруг погас весь свет.|удержать внимание слушателя|c
news|Что в новостях||talking about the news: what has happened, where you read it, how reliable it is, what you think|news|Have you seen the news about the storm?=Видели новости про шторм?|обсудить новость|cs
sport|Спорт и характер||sport: playing and watching, winning and losing, superstitions, team spirit|sport, feelings|We were losing, but we didn’t give up.=Мы проигрывали, но не сдались.|рассказать о матче и о спорте в своей жизни|c
# Все формы будущего
future|Расписание, план, решение|Четыре будущих|Present Simple for timetables, Present Continuous for arrangements, going to for plans, will for decisions and opinions|transport, errands|The train leaves at six, so I’ll take a taxi.=Поезд уходит в шесть, так что я возьму такси.|выбирать нужное будущее
when|Как только приеду|When, until, as soon as|future time clauses: when, until, before, after, as soon as + present, not will|airport, errands|I’ll call you as soon as I land.=Позвоню, как только приземлюсь.|сказать, что будет после чего
fut-cont|Завтра в это время|Will be doing|Future Continuous for an action in progress at a future moment and for polite questions about plans|holidays, work|This time tomorrow we’ll be flying home.=Завтра в это время мы будем лететь домой.|описать момент в будущем
likely|Насколько это вероятно|Probably, likely, might|degrees of probability: will definitely, will probably, is likely to, may, might, I doubt it|weather, work|She’s likely to be late.=Она, скорее всего, опоздает.|оценить вероятность
career|Куда я расту||career plans and ambitions: applying, promotion, skills, five years from now|career|I’m hoping to get promoted next year.=Надеюсь получить повышение в следующем году.|рассказать о карьерных планах|ws
world|Мир через двадцать лет||predictions about technology, cities, work and nature; agreeing and disagreeing|technology, environment|People will be working less.=Люди будут работать меньше.|обсудить, каким будет мир|cs
# If и I wish
cond1|Если нажать кнопку|If, unless, in case|Zero and First Conditional; unless, in case, as long as; imperatives and modals in the result|technology, weather|Take a coat in case it gets cold.=Возьми пальто на случай, если похолодает.|говорить о реальных условиях
cond2|Что бы ты сделал?|Second Conditional|if + past, would / could / might; If I were you; unreal present and future|money, work|What would you do if you lost your job?=Что бы ты сделал, если бы потерял работу?|рассуждать о нереальном
cond12|Реально или нет|First или Second|choosing between First and Second Conditional: how real the speaker thinks it is|holidays, money|If I were rich, I’d live on an island.=Будь я богат, я бы жил на острове.|показать, насколько это реально
wish|Жаль, что это не так|I wish, if only|I wish / if only + past for the present, wish + could|feelings, home|I wish I had more free time.=Жаль, что у меня мало свободного времени.|сказать, чего тебе не хватает
money|Деньги||money: earning, saving, spending, borrowing and lending, being broke; financial habits|money|Can you lend me twenty euros till Friday?=Одолжишь мне двадцать евро до пятницы?|поговорить о деньгах|cm
choice|Сложный выбор||dilemmas and advice: explaining options, pros and cons, If I were you…, helping a friend decide|opinions, feelings|It depends on what matters to you.=Всё зависит от того, что для тебя важно.|помочь выбрать и объяснить почему|c
# Модальные глаголы
oblige|Правила и здравый смысл|Must, have to, supposed to|obligation and advice in present, past and future: must, have to, had to, will have to, should, ought to; be allowed to, not supposed to|signs and rules, work|You’re not supposed to park here.=Здесь не положено парковаться.|объяснить, что можно и чего нельзя
able|Получилось!|Be able to, manage to|ability in all tenses: can, could, be able to, managed to; could against was able to for one success|actions, experiences|We managed to get the last tickets.=Нам удалось купить последние билеты.|рассказать, что получилось
deduct|Кто это на фото?|Must be, can’t be|deduction about the present: must be, might be, can't be + noun, adjective, -ing|appearance, jobs|He can’t be at work. It’s Sunday.=Он не может быть на работе. Сегодня воскресенье.|строить догадки
manners|Хорошие манеры||customs and good manners in different countries: greeting, tipping, phones, being a guest|manners|It’s rude to arrive late.=Опаздывать невежливо.|рассказать о правилах вежливости|tm
health|Здоровье и врач||explaining symptoms in detail, how it started, treatment, insurance, follow-up questions|health, body|It hurts when I bend my knee.=Больно, когда я сгибаю колено.|объяснить врачу, что не так|mt
complain|Жалоба без ссоры||complaining politely and solving the problem: I'm afraid…, There seems to be…, I'd like a refund|services, shopping|I’m afraid there’s a mistake in the bill.=Боюсь, в счёте ошибка.|добиться своего вежливо|mt
# Passive и артикль the
passive|Дорогу ремонтируют|Passive|passive in Present and Past Simple, Continuous and Perfect and in the future: is made, is being built, has been sold, will be sent; by|materials, city|The road is being repaired.=Дорогу ремонтируют.|говорить о действии, а не о том, кто его сделал
passive-mod|Это нужно починить|Must be done, get paid|passive with modals and infinitives: must be done, can't be changed, needs to be fixed; get + participle (get paid, get lost)|home, work|This has to be finished today.=Это нужно закончить сегодня.|сказать, что должно быть сделано
the|Море, больница, любовь|The или без артикля|articles with geographical names, institutions (in hospital, at school), meals, general and specific nouns|nature, places in town|I love music, but the music here is too loud.=Я люблю музыку, но здесь она слишком громкая.|ставить артикль уверенно
process|Как это делают||describing a process or how something works: first, next, once it has been…, finally|materials, cooking|First, the beans are dried in the sun.=Сначала зёрна сушат на солнце.|объяснить процесс по шагам|ws
cinema|Кино и книги||talking about a film or a book: it's set in, it's based on, directed by, the main character, would you recommend it?|films, books|It’s based on a true story.=Он основан на реальной истории.|рассказать о фильме и книге|c
green|Что мы можем сделать||environment: waste, recycling, energy, transport; what is being done and what should be done|environment|Plastic should be recycled.=Пластик нужно перерабатывать.|обсудить экологию|s
# Косвенная речь
reported|Он сказал, что занят|Reported Speech|reported statements: tense shift, changes of pronouns, time and place; say and tell|phone calls, work|He said he’d call me back.=Он сказал, что перезвонит.|передать чужие слова
rep-q|Она спросила, где я живу|Reported Questions|reported questions: if / whether, question words, normal word order|personal details, work|She asked me where I lived.=Она спросила, где я живу.|пересказать вопросы
rep-to|Попросил, велел, посоветовал|Asked me to, told me not to|reported requests, orders, advice and promises: ask / tell / advise / remind / warn somebody (not) to do; offer, promise, refuse to do|health, office|The doctor told me not to drive.=Врач сказал мне не водить.|передать просьбу или совет
retell|Пересказ разговора||retelling a conversation or a message to a third person, checking details, giving your opinion of it|relationships, phone calls|She wants to know if you’re coming.=Она хочет знать, придёшь ли ты.|передать разговор другому|cw
interview|Собеседование||a job interview: experience, strengths and weaknesses, questions about salary and conditions|career, work|I’m good at working under pressure.=Я хорошо работаю в напряжённых условиях.|пройти собеседование|w
phone|Рабочий звонок||business phone calls and voice messages: connecting, bad line, clarifying, confirming details|phone calls, office|Could you put me through to the sales team?=Соедините меня, пожалуйста, с отделом продаж.|провести деловой звонок|w
# Doing, to do и предлоги
ger-inf|Начать, забыть, перестать|Doing или to do|verb + -ing, verb + to, both with a change of meaning (remember, forget, stop, try), make / let + bare infinitive|errands, habits|We stopped to buy some water.=Мы остановились купить воды.|выбирать форму после глагола
adj-to|Трудно поверить|It’s easy to, too… to|adjective + to, it's + adjective + for somebody + to, too … to, … enough to|opposites, feelings|It’s hard for me to say no.=Мне трудно сказать «нет».|оценивать действия
prep|От чего это зависит|Depend on, good at|verbs and adjectives with prepositions: depend on, wait for, belong to, interested in, afraid of, good at; preposition + -ing|words with prepositions|It depends on the weather.=Это зависит от погоды.|не ошибаться в предлогах
phrasal|Бросить и продолжить|Give up, run out of|phrasal verbs in context, separable and inseparable, three-part ones: look forward to, get on with, run out of|phrasal verbs|We’ve run out of milk.=У нас кончилось молоко.|говорить живее
learn|Как я учусь||education and learning: courses, exams, teachers, what helps and what gets in the way|study, school|I learn best by doing.=Лучше всего я учусь на практике.|рассказать, что помогает тебе учиться|s
habits|Новая привычка||changing habits: motivation, willpower, small steps, giving advice from experience|habits, health|I’m trying to cut down on screen time.=Я стараюсь меньше сидеть в телефоне.|рассказать, как менять привычки|c
# Who, which, so, such
rel|Город, в котором…|Who, whose, which|defining and non-defining relative clauses with who, which, that, whose, where, when; commas; leaving out that|personality, city|My brother, who lives in Riga, is a chef.=Мой брат, который живёт в Риге, повар.|соединять две мысли в одну
ed-ing|Скучно или скучный|Bored, boring|adjectives in -ed and -ing; strong adjectives (exhausted, freezing, amazed) with absolutely, normal ones with very|feelings, strong adjectives|The film was boring, so we were bored.=Фильм был скучный, и нам было скучно.|точно говорить о чувствах
so-such|Такой вид!|So, such|so + adjective, such (a) + noun, so / such … that for results|nature, strong adjectives|It was such a good book that I read it twice.=Книга такая хорошая, что её хочется перечитать.|усиливать описание
more-the|Чем больше, тем лучше|The more, the better|the … the …, more and more, far / slightly + comparative, the same as, different from, twice as … as|study, opposites|The more I read, the better I write.=Чем больше я читаю, тем лучше пишу.|сравнивать тонко
place|Место, которое я люблю||describing a place vividly for a travel review: location, atmosphere, details, advice for visitors|city, nature|It’s worth getting up early for the view.=Ради этого вида стоит встать рано.|написать отзыв о месте|t
people|Люди рядом||personality and relationships: getting on, having things in common, falling out and making up|personality, relationships|We get on well, but we’re very different.=Мы ладим, но мы очень разные.|рассказать об отношениях|c
# Вопросы в разговоре
tags|Правда ведь?|Isn’t it? Don’t you?|question tags with be, auxiliaries and modals; rising and falling intonation|weather, food|It’s a lovely day, isn’t it?=Прекрасный день, правда?|приглашать собеседника к ответу
indirect|Вежливый вопрос|Could you tell me where…?|indirect questions: Could you tell me…?, Do you know if…?, I was wondering…; word order of a statement|places in town, services|Do you know what time it opens?=Вы не знаете, во сколько он открывается?|спрашивать вежливо
echo|Живая реакция|Did you? So have I|auxiliaries in answers: Did you?, So have I, Neither would I, I do like it (emphasis), I think so, I hope not|experiences, food|I’ve never seen it. – Haven’t you?=Я этого никогда не видел. – Правда?|реагировать как носитель
both|Оба или ни один|Both, either, neither|both, either, neither, all, most, none, each, every with nouns, pronouns and of|family, work|Neither of them speaks French.=Ни один из них не говорит по-французски.|говорить о двоих и о многих
opinion|Спор без ссоры||giving opinions, agreeing, disagreeing politely, asking for reasons, interrupting, changing your mind|opinions|I see your point, but I don’t agree.=Я понимаю твою мысль, но не могу согласиться.|отстоять мнение|ws
network|Новые контакты||meeting people at an event: opening, follow-up questions, exchanging contacts, ending the conversation|work, career|What brings you here?=Что вас сюда привело?|познакомиться по делу|w
# Third Conditional
cond3|Если бы знать|If I had known|if + had done, would have done: unreal past|life events, work|If we’d known, we would have called.=Если бы мы знали, мы бы позвонили.|говорить о том, что могло быть иначе
should-have|Надо было раньше|Should have, could have|regret and criticism: should have, shouldn't have, could have + past participle|work, relationships|You should have told me earlier.=Надо было сказать мне раньше.|сожалеть и оценивать поступки
must-have|Что здесь случилось?|Must have, can’t have|deduction about the past: must have, might have, can't have + past participle|crime, home|She must have missed the bus.=Она, наверное, опоздала на автобус.|восстановить события
fail|Мой лучший провал||talking about a mistake and what you learned from it; responding with sympathy|career, feelings|Looking back, I’m glad it happened.=Сейчас я рад, что так вышло.|рассказать о неудаче и выводах|cw
crime|Детектив||solving a mystery: crime, witnesses, evidence, suspects, speculation|crime|The door was locked from the inside.=Дверь была заперта изнутри.|распутать загадочное дело|c
sorry|Извинения||apologising and accepting apologies, explaining what went wrong, offering to make up for it|relationships, feelings|I’m so sorry, it completely slipped my mind.=Прости, это совсем вылетело у меня из головы.|извиниться и всё исправить|cw
# Словообразование и связки
words|Слова из слов|Kindness, useful, unfair|word building: nouns in -tion, -ment, -ness, -ity, adjectives in -ful, -less, -able, negative prefixes un-, in-, im-, dis-|word building|Thanks for your kindness and patience.=Спасибо за доброту и терпение.|догадываться о новых словах
link|Связный текст|However, despite, so that|linkers of contrast, reason, purpose and result: however, despite, because of, so that, in order to, as a result|linking words|We went out despite the rain.=Мы пошли гулять, несмотря на дождь.|писать связно
colloc|Делать по-английски|Make, do, have, take|collocations with make, do, have, take, get, go|collocations|Let’s take a break and make some tea.=Давай сделаем перерыв и заварим чай.|выбирать слово, которое звучит естественно
letter|Деловое письмо||formal and semi-formal emails: request, reply, attachment, polite closing|emails, office|I’m writing to ask about your courses.=Пишу, чтобы узнать о ваших курсах.|написать деловое письмо|ws
present|Короткая презентация||a three-minute presentation: opening, structure, examples, conclusion, questions|presentations|Let me start with a quick question.=Начну с короткого вопроса.|выступить с презентацией|ws
debate|За и против||discussing pros and cons: on the one hand, on the other hand, I'd say that; a short for-and-against text|opinions, linking words|On the other hand, it saves time.=С другой стороны, это экономит время.|взвесить доводы|sw`,
B2: `
# Вопросы и усиление
questions|Вопросы, на которые отвечают|Вопросы всех видов|question formation: subject and object questions, negative questions, prepositions at the end, indirect questions, What … for?, How come…?|personal details, work|Who told you that, and what for?=Кто тебе это сказал и зачем?|спрашивать о чём угодно
do-did|Правда звонили|Do, did: усиление|auxiliary verbs for emphasis, contrast and avoiding repetition; tags after imperatives and let's|relationships, phone calls|We did call you, honestly.=Мы правда тебе звонили.|подчёркивать главное
perf|Последние новости|Have done, have been doing|Present Perfect Simple and Continuous in detail: result, duration, repetition, temporary situations, how long and how many|news, work|I’ve been meaning to call you.=Я давно собираюсь тебе позвонить.|рассказывать о том, что длится
impress|Первое впечатление||first impressions and personality: compound adjectives (easy-going, open-minded), judging people, changing your mind|character|He comes across as confident.=Он производит впечатление уверенного человека.|описать человека тонко|cw
mystery|Необъяснимое||strange stories and coincidences: telling, doubting, explaining, speculating|mysteries|There’s something odd about this story.=Что-то в этой истории не так.|рассказать о странном случае|c
hard-q|Сложные вопросы||difficult interview questions: telling about a conflict, a failure, a decision with the STAR structure|career|Could you tell me about a conflict at work?=Расскажите о конфликте на работе.|уверенно ответить на неудобный вопрос|w
# Времена рассказа
narr|История с поворотом|Narrative tenses|Past Simple, Continuous, Perfect and Perfect Continuous in one story: background, sequence, flashback|storytelling, travel|We’d been driving for hours when it happened.=Мы ехали уже несколько часов, когда это случилось.|вести рассказ свободно
had-been|Он ждал уже час|Had been doing|Past Perfect Continuous for a longer action before a past moment and its visible result; against Past Perfect|feelings, work|Her eyes were red. She’d been crying.=Глаза у неё были красные. Она плакала.|объяснить, что к этому привело
get-used|Дело привычки|Be used to, get used to|used to do, be used to doing, get used to doing|living abroad, habits|I’m not used to getting up early.=Мне непривычно рано вставать.|говорить о привычном и новом
adverbs|Наречие меняет смысл|Место наречий|position of adverbs and adverbial phrases; comment adverbs: actually, apparently, obviously, hopefully; hard / hardly, late / lately|linking words|Apparently, the flight was cancelled.=Судя по всему, рейс отменили.|расставлять акценты
journey|Приключения в дороге||travel stories: delays, missed connections, strange places, kind strangers; so … that, such … that|travel|We ended up sleeping at the airport.=В итоге мы ночевали в аэропорту.|рассказать дорожную историю|t
twist|Неожиданный финал||telling a short story with a twist: building suspense, dialogue, the ending; discussing it|storytelling|And that’s when she realised who he was.=И тут она поняла, кто он такой.|рассказать историю с развязкой|c
# Future Perfect
fut-perf|К концу года|Will have done|Future Perfect: by, by the time, by then|career, life events|By June we’ll have finished the course.=К июню мы закончим курс.|говорить о результате к сроку
fut-long|К вечеру|Will have been doing|Future Continuous and Future Perfect Continuous: in progress at a moment, duration up to a moment|travel, work|By six we’ll have been driving for ten hours.=К шести мы проведём за рулём десять часов.|описать процесс в будущем
about-to|Вот-вот|About to, due to, bound to|other ways of talking about the future: be about to, be due to, be likely to, be bound to|work, news|The meeting is about to start.=Встреча вот-вот начнётся.|говорить о близком и неизбежном
climate|Климат и погода||climate, extreme weather, energy; causes, effects, solutions|climate|Floods are becoming more frequent.=Наводнения случаются всё чаще.|обсудить климат|s
risk|Риск||risk and decisions: take a chance, play it safe, worth it; expressions with take|risk and decisions|It’s a risk worth taking.=Ради этого стоит рискнуть.|взвесить риск вслух|cw
goals|Цели на пять лет||setting and defending goals at work: priorities, deadlines, measures of success|business, career|We need to set realistic deadlines.=Нам нужны реалистичные сроки.|поставить цель и защитить её|w
# Conditionals и wish
cond|Все условия|Conditionals 0, 1, 2|zero, first and second conditionals with other tenses and modals; unless, as long as, provided, in case, otherwise|risk and decisions, money|You can borrow it as long as you return it.=Можешь взять, если вернёшь.|строить любые условия
cond3|Если бы тогда|Third Conditional|third conditional with would, could, might have; contractions in speech|sport, life events|We might have won if he’d played.=Мы могли бы выиграть, если бы он играл.|рассуждать о прошлом
mixed|Тогда и сейчас|Mixed Conditionals|mixed conditionals: past condition with present result and the other way round|career, life events|If she’d studied law, she’d be richer now.=Выучись она на юриста, сейчас была бы богаче.|связать прошлое с настоящим
wish|Жаль, что всё так|Wish, if only|wish / if only for the present, for past regrets and for annoying habits (would)|relationships, feelings|I wish you’d stop interrupting me.=Перестал бы ты меня перебивать.|выражать сожаление и раздражение
survive|Выжить||survival and strong feelings: what you would do, what you might have done; describing emotions exactly|emotions, nature|Most people would have panicked.=Большинство бы запаниковало.|говорить о сильных чувствах|c
regret|О чём жалеют люди||life decisions and regrets, giving comfort and perspective|emotions, life events|There’s no point in blaming yourself.=Нет смысла себя винить.|поддержать и посочувствовать|c
# Must have, would rather
must-have|Что там произошло|Must have, might have|speculation about the past: must have, may / might / could have, can't have been doing|crime and justice, mysteries|He can’t have been telling the truth.=Он не мог говорить правду.|взвешивать версии
neednt|Зря волновались|Should have, needn’t have|should have, needn't have against didn't need to, could have; criticism and relief|work, travel|You needn’t have worried.=Не стоило волноваться.|оценивать поступки
rather|Лучше не надо|Would rather, had better|would rather (do / somebody did), would prefer, had better|manners, relationships|I’d rather you didn’t smoke here.=Пожалуйста, лучше не курите здесь.|говорить о предпочтениях твёрдо и вежливо
senses|На что это похоже|Look, look like, as if|verbs of the senses: look / sound / smell / taste / feel + adjective, like + noun, as if + clause|senses|You look as if you’ve seen a ghost.=У тебя такой вид, будто ты увидел привидение.|описывать ощущения
argue|Ссора и примирение||arguments between people: explaining your side, staying calm, finding a compromise|relationships, emotions|Let’s not argue about it.=Давай не будем об этом спорить.|спорить и мириться|c
body|Язык тела||body language and gestures: what they say, misunderstandings, giving a good impression|body language|He folded his arms and said nothing.=Он скрестил руки и ничего не сказал.|понимать и описывать жесты|cw
# Passive Voice
passive|Когда неважно, кто|Is being done, has been done|passive in all tenses, with modals, -ing and infinitives: being told, to be chosen, might have been stolen|crime and justice, work|I hate being told what to do.=Терпеть не могу, когда мной командуют.|строить страдательный залог в любой форме
said-to|Говорят, что…|It is said, he is said to|It is said that…, He is believed to be…, She is thought to have left|media, news|The painting is thought to be a copy.=Считается, что картина – копия.|передавать слухи и мнения
have-done|Чужими руками|Have something done|have / get something done, get somebody to do, needs doing|home repairs, services|We’re having our kitchen painted.=Нам красят кухню.|говорить об услугах
justice|Преступление и наказание||crime, courts and fair punishment; discussing cases|crime and justice|He was found guilty of fraud.=Его признали виновным в мошенничестве.|обсудить преступление и приговор|s
fake|Новости и фейки||media, sources, bias, checking facts; how news spreads|media|You can’t believe everything you read.=Нельзя верить всему, что читаешь.|проверять и обсуждать новости|cs
repair|Ремонт и услуги||arranging repairs and services: explaining the problem, estimates, deadlines, dissatisfaction|home repairs, services|How much would it cost to have it fixed?=Сколько будет стоить это починить?|договориться с мастером|m
# Глаголы косвенной речи
rep-verbs|Предложил, отрицал, обвинил|Suggest, deny, accuse|reporting verbs and their patterns: suggest doing, deny doing, refuse to do, accuse somebody of doing, insist on|reporting verbs|He denied taking the money.=Он отрицал, что взял деньги.|передавать речь одним точным глаголом
reported|Чужие слова без ошибок|Reported Speech|reported speech without shift, with modals, time and place changes, reported questions and thoughts|reporting verbs, work|She wondered whether to accept the offer.=Она раздумывала, принять ли предложение.|точно пересказывать
ger-inf|Помню, как закрывал|Doing или to do: оттенки|gerund and infinitive with a change of meaning: remember, forget, regret, try, stop, go on, mean, need|habits, errands|I don’t regret leaving my job.=Я не жалею, что ушёл с работы.|чувствовать разницу
deal|Переговоры||negotiating: opening position, conditions, concessions, closing the deal|negotiation|We could lower the price if you ordered more.=Мы могли бы снизить цену при большем заказе.|вести переговоры|w
music|Музыка и эмоции||music and how it affects us: memories, moods, concerts, taste|music, emotions|This song takes me back to my childhood.=Эта песня возвращает меня в детство.|рассказать, что музыка делает с тобой|c
sleep|Сон и энергия||sleep, energy and productivity: habits, research, advice|sleep and energy|I can’t function without eight hours’ sleep.=Без восьми часов сна я не человек.|обсудить сон и продуктивность|c
# Сложные предложения
contrast|Несмотря ни на что|Although, despite, whereas|clauses of contrast and purpose: although, even though, in spite of, despite, whereas, so that, so as not to|linking words, work|He took the job despite the low pay.=Он согласился на работу, несмотря на низкую зарплату.|противопоставлять и объяснять цель
rel|Человек, с которым…|Which, whom, whose|relative clauses with prepositions, whom, which for a whole sentence, reduced clauses: the people living next door|personality, relationships|He didn’t reply, which surprised me.=Он не ответил, и это меня удивило.|строить длинные предложения легко
part|Не зная, что сказать|Walking, having done|participle clauses: time, reason, result; having + participle|storytelling|Not knowing what to say, she smiled.=Не зная, что сказать, она улыбнулась.|говорить компактно
what-i|Главное вот что|What I like is…|emphasis with What … is, The thing is, It was … that, All I want is|opinions, feelings|What I need is a holiday.=Что мне нужно, так это отпуск.|выделять главное
ads|Реклама||advertising: how it persuades, claims and tricks, describing an advert|advertising|It claims to work in ten minutes.=Уверяют, что это действует за десять минут.|разобрать рекламу|cw
startup|Своё дело||starting a business: the idea, customers, money, risks; a short pitch|business|We’re aimed at people who hate cooking.=Мы работаем для тех, кто терпеть не может готовить.|представить идею бизнеса|w
# Существительные
uncount|Советов не бывает|Advice, news, furniture|uncountable and plural nouns: advice, news, luggage, research, a piece of, police are, trousers|uncountable nouns|She gave us some useful advice.=Она дала нам полезный совет.|не ошибаться в числе
quant|Все, каждый, никто|All, every, none|quantifiers and determiners: all, every, each, whole, both, no, none, any (it doesn't matter which), most of|society, work|None of the answers is correct.=Ни один из ответов не верен.|точно говорить о количестве
articles|Артикли до конца|The rich, the tiger|articles in detail: general and specific, the + adjective, inventions and species, jobs, institutions, fixed phrases|society, animals|The rich should pay more tax.=Богатые должны платить больше налогов.|закрыть вопрос с артиклями
prefix|Недооценить и переплатить|Mis-, over-, -ship|word building: prefixes mis-, over-, under-, re-, out-, suffixes -hood, -ship, -age, -ise|word building|We completely misunderstood each other.=Мы совершенно не поняли друг друга.|строить новые слова
city|Город, в котором удобно||problems and solutions of big cities: housing, transport, public space, inequality|urban life|Housing has become unaffordable.=Жильё стало недоступным.|обсудить жизнь большого города|sm
science|Наука простыми словами||explaining an experiment or a discovery simply, asking about evidence|science|The results were surprising, to say the least.=Результаты удивили, мягко говоря.|объяснить сложное просто|s
# Точные слова и стиль
adj-order|Длинный синий шарф|Порядок прилагательных|order of adjectives, compound adjectives (a five-minute walk), adjectives as nouns, participles as adjectives|fashion, materials|She wore a long blue woollen scarf.=На ней был длинный синий шерстяной шарф.|описывать подробно и естественно
phrasal|Up, out, off|Частицы фразовых глаголов|phrasal verbs by particle: what up, out, off, on, down, over usually add; register|phrasal verbs|It turned out to be a great idea.=Это оказалось отличной идеей.|угадывать смысл новых глаголов
confused|Слова-ловушки|Raise или rise|words that are often confused: raise / rise, lay / lie, remind / remember, affect / effect, sensible / sensitive, actually, eventually|confusing words|Prices have risen again.=Цены снова выросли.|не попадаться в ловушки
register|Официально и по-дружески|Get или receive|formal and informal language: Latin and phrasal verbs, contractions, polite distance in emails and speech|emails, formal words|I’d be grateful if you could reply soon.=Буду благодарен за скорый ответ.|менять тон под ситуацию
fashion|Стиль||clothes, trends and what they say about people; buying less, second-hand|fashion|That colour really suits you.=Этот цвет тебе очень идёт.|поговорить о стиле|c
review|Отзыв и рекомендация||writing and giving a balanced review of a product, a place or a service|services, opinions|I’d recommend it to anyone on a budget.=Советую всем, кто считает деньги.|написать взвешенный отзыв|wct
# Фразы-связки в разговоре
markers|Кстати, в общем, короче|Anyway, by the way|discourse markers in conversation: anyway, by the way, as I was saying, in any case, to be honest, on the whole|conversation phrases|Anyway, as I was saying, it didn’t work.=В общем, как я уже говорю, ничего не вышло.|вести разговор
time-win|Выиграть время|Well, let me think|buying time and repairing: well, let me think, what I mean is, sort of, how shall I put it|conversation phrases|That’s a good question. Let me think.=Хороший вопрос. Дайте подумать.|говорить без неловких пауз
partly|Согласиться частично|I see your point, but|conceding and countering: I see what you mean, but; that may be true, however; up to a point|opinions|That may be true, but it’s not the point.=Может, и так, но дело не в этом.|спорить убедительно
meeting|Совещание||running a meeting: agenda, turns, keeping to the point, summarising decisions|meetings|Let’s move on to the next point.=Перейдём к следующему пункту.|провести встречу|w
data|Презентация с цифрами||describing trends and charts: rise, fall, level off, by, from … to, roughly|trends and figures|Sales went up by twelve per cent.=Продажи выросли на двенадцать процентов.|рассказать о цифрах|ws
society|Разговор о важном||discussing social questions: education, health, equality; supporting an opinion with reasons and examples|society|It affects young people most of all.=Больше всего это касается молодых.|обсудить общественный вопрос|s
# Идиомы и беглая речь
idioms|Идиомы на каждый день|Under the weather|common idioms about feelings, work, time and money; when they fit|idioms|I’m feeling a bit under the weather.=Мне сегодня нездоровится.|понимать идиомы и говорить уместно
rephrase|Скажи иначе|Перефразировать|saying the same in another way: It's the first time…, too … to, so that, had better, not worth; exam transformations|formal words, opinions|It’s not worth waiting any longer.=Нет смысла ждать дальше.|говорить то же самое по-разному
linked|Беглая речь на слух|Gonna, wanna, gotta|connected speech: weak forms, linking, gonna, wanna, gotta; understanding fast speech|conversation phrases|What are you going to do about it?=Что ты будешь с этим делать?|понимать быструю речь
art|Искусство||talking about art and design: what you see, what you feel, style, is it worth the money|art|I’m not keen on modern art.=Я не поклонник современного искусства.|говорить об искусстве|c
culture|Культурный шок||living in another culture: surprises, stereotypes, misunderstandings, adapting|living abroad, manners|It took me a while to get used to it.=Мне понадобилось время, чтобы привыкнуть.|рассказать о жизни в другой культуре|mt
essay|Эссе: моё мнение||writing an opinion essay: introduction, arguments, example, conclusion; formal linkers|opinions, linking words|There is no doubt that habits matter.=Нет сомнений, что привычки важны.|написать эссе|s`,
C1: `
# Времена: тонкости
have|Все роли have|Have|have as a main verb and an auxiliary, have something done, have somebody do, have got to, I won't have it|home repairs, relationships|I won’t have you talking to me like that.=Я не позволю так со мной разговаривать.|владеть глаголом во всех ролях
habits|Привычка и случай|Would, used to, kept|habitual events and single incidents in the past: would, used to, kept doing, was always doing|childhood, character|He was forever losing his keys.=Он вечно терял ключи.|рассказывать о прошлом объёмно
perfect|Впервые за годы|Perfect: тонкости|perfect aspect across tenses: It's the first time I've…, by the time, had hoped to, no sooner had|life events, living abroad|It’s the first time I’ve felt at home here.=Впервые я чувствую себя здесь как дома.|точно расставлять события
self|Кто я сейчас||describing yourself and others with nuance: traits, contradictions, what has shaped you|character|I’ve never been one to hold grudges.=Я никогда не держу зла.|рассказать о себе глубоко|c
turn|Поворот в карьере||work and vocation: changing direction, satisfaction, burnout, recognition|career change|She jumped at the chance.=Она ухватилась за эту возможность.|рассказать о переменах в работе|w
generations|Поколения||family and generations: values, expectations, misunderstandings|generations|We don’t always see eye to eye.=Мы не всегда сходимся во взглядах.|обсудить разницу поколений|c
# Инверсия и усиление
inversion|Никогда ещё…|Инверсия|inversion after negative adverbials: never, rarely, not only, no sooner, under no circumstances, only then|strong adjectives|Never have I seen such a view.=Никогда ещё я не видел такого вида.|говорить выразительно
cleft|Что меня удивляет|Cleft sentences|cleft sentences: What … is, It was … who, The reason why…, All I did was|opinions|What surprises me is how calm he was.=Что меня удивляет, так это его спокойствие.|управлять вниманием
front|На столе лежало письмо|Fronting|fronting and inversion after place and direction, so / such at the beginning, participles first|storytelling|On the table lay an unopened letter.=На столе лежало нераспечатанное письмо.|менять порядок слов ради эффекта
speech|Убедительная речь||public speaking: opening, rhythm, repetition, the rule of three, a call to action|public speaking|I’m asking you to do just one thing.=Я прошу вас только об одном.|произнести речь|ws
critic|Рецензия||reviewing books and films in depth: plot, style, performance, criticism and praise|criticism|It’s beautifully shot but poorly written.=Снято красиво, а написано слабо.|написать рецензию|c
expert|Разговор с экспертом||interviewing an expert: probing questions, clarifying, challenging politely|conversation phrases|Could you elaborate on that?=Не могли бы вы рассказать подробнее?|взять интервью|ws
# Условные без if
unreal|Давно пора|It’s time, I’d rather|unreal uses of past tenses: it's (high) time, I'd rather you did, as if, suppose|errands, feelings|It’s high time we left.=Нам давно пора уходить.|говорить о желаемом
no-if|Без слова if|Had I known, should you|conditionals without if: Had I known, Were it not for, Should you need; provided, supposing, but for, otherwise|formal words|Should you need help, call me.=Если понадобится помощь, звоните.|звучать формально и точно
mixed|Сложные условия|With more time, if so|mixed and unusual conditionals, implied conditions: With more time, I'd…; if … will, if … should|risk and decisions|With a bit more luck we’d be famous by now.=Чуть больше везения – и мы были бы знамениты.|рассуждать свободно
ethics|Этика технологий||technology, privacy, artificial intelligence: where the line is, who is responsible|ethics and technology|Who is to blame when a machine is wrong?=Кто виноват, когда ошибается машина?|обсудить этический вопрос|s
wealth|Деньги и справедливость||money and society: income, inequality, spending, idioms about money|wealth|They can barely make ends meet.=Они едва сводят концы с концами.|говорить об экономике|ws
what-if|История, которой не было||alternative history and hypotheses: causes, consequences, turning points|history|Had it not been for him, we’d have lost.=Если бы не он, мы бы проиграли.|строить гипотезы|c
# Осторожные утверждения
hedge|Осторожные выводы|Seem, tend, appear|hedging: seem, appear, tend to, be likely to, somewhat, to some extent, it could be argued|research|This seems to suggest a link.=Это, похоже, указывает на связь.|не утверждать лишнего
distance|По имеющимся данным|It would appear that|distancing: it would appear, there is said to be, according to, apparently, he is thought to have|media|There are thought to be ten survivors.=Считается, что выжили десять человек.|сообщать, не ручаясь
modals|С тем же успехом|Bound to, might as well|nuances of modals: be bound to, be supposed to, may well, might as well, needn't have, would have thought|risk and decisions|We might as well wait inside.=С тем же успехом можно подождать внутри.|передавать тонкий смысл
research|О чём говорит исследование||interpreting research: evidence, samples, limits, careful conclusions|research|The findings should be treated with caution.=К этим выводам стоит относиться осторожно.|оценить исследование|s
refuse|Дипломатичный отказ||saying no, giving bad news and criticism diplomatically|diplomacy|I’m afraid that won’t be possible.=Боюсь, это невозможно.|отказать и сохранить отношения|w
odds|Прогнозы и шансы||forecasts and chances: economy, elections, sport; expressing degrees of certainty|trends and figures|The odds are against us.=Шансы не на нашей стороне.|оценить шансы|ws
# Глагольные конструкции
v-obj|Заставить, убедить, не дать|Make me wait, stop me from|verb + object + infinitive or gerund: persuade somebody to, make somebody do, prevent somebody from doing, would like somebody to|reporting verbs|The noise kept me from sleeping.=Шум не давал мне спать.|строить сложные глагольные фразы
having|Утверждает, что видел|Having done, to have done|perfect and passive gerunds and infinitives: having said, to have been told, being asked|crime and justice|She claims to have met him twice.=Она утверждает, что встречала его дважды.|говорить о прошлом внутри фразы
participle|Сверху город крошечный|Participle clauses|participle clauses for time, reason, condition, result; dangling participles to avoid|storytelling, travel|Seen from above, the city looks tiny.=Если смотреть сверху, город крошечный.|сжимать мысль
get|Двадцать значений get|Get|get as become, obtain, understand, persuade, passive; phrasal verbs and idioms with get|phrases with get|I’m getting the hang of it.=У меня начинает получаться.|говорить живо
medicine|Медицина и мифы||health, medicine and evidence; alternative treatments, trust, similes|medicine|Prevention is better than cure.=Лучше предупредить, чем лечить.|обсудить медицину|sm
screen|Зависимость от экрана||phones and attention: addiction, limits, what we have lost and gained|ethics and technology, habits|He’s glued to his phone.=Он не отлипает от телефона.|говорить о технологиях и внимании|c
# Связность текста
linkers|Причина и следствие|Thus, owing to|formal linkers of reason, result, purpose and contrast: owing to, thus, hence, so as to, nonetheless, whereas, albeit|formal linkers|Owing to bad weather, the match was cancelled.=Из-за плохой погоды матч отменили.|писать стройно
comment|Честно говоря|Admittedly, basically|comment adverbs and expressions: admittedly, basically, as far as I'm concerned, to be fair, in hindsight|conversation phrases|Admittedly, it wasn’t our best idea.=Надо признать, это была не лучшая наша идея.|показывать отношение к словам
ellipsis|Без повторов|Ellipsis|ellipsis and substitution: I'd love to, if so, if not, the former, the latter, one, do so|conversation phrases|We haven’t told him, but we’re going to.=Мы ему не сказали, но собираемся.|говорить коротко
nominal|Язык отчётов|Nominalisation|nominalisation: turning verbs into nouns for formal style; when it helps and when it harms|formal words, business|The closure of the plant led to protests.=Закрытие завода привело к протестам.|писать официально
academic|Академическое эссе||writing an academic essay: thesis, evidence, counterargument, conclusion; referring to sources|formal linkers, research|This raises the question of cost.=Это поднимает вопрос о цене.|написать эссе с тезисом|s
report|Отчёт и рекомендации||writing and presenting a report: findings, recommendations, neutral tone|formal words, business|We recommend extending the deadline.=Рекомендуем продлить срок.|написать отчёт|w
# Артикли и усилители
nouns|Друг моего друга|A friend of mine|compound nouns and possessive forms: a three-day trip, a friend of mine, the top of the page, children's, tin opener|materials, relationships|She’s a friend of my sister’s.=Она подруга моей сестры.|точно связывать существительные
articles|Не тот Лондон|The London I remember|articles that change meaning: a Mr Brown, the Paris I know, in hospital, go to sea; abstract nouns with a|urban life|This isn’t the London I remember.=Это не тот Лондон, который я помню.|чувствовать артикль
relative|Что бы ни случилось|Whatever, some of whom|advanced relative clauses: some of whom, by which time, whereby, whatever, whoever, what|formal words|Whatever happens, don’t look back.=Что бы ни случилось, не оглядывайся.|строить сложные связи
intens|Совершенно невозможно|Utterly, highly, deeply|gradable and ungradable adjectives, intensifiers that go together: deeply sorry, highly unlikely, utterly useless; compound adjectives|intensifiers|We’re deeply grateful to you.=Мы глубоко вам благодарны.|усиливать как носитель
wild|Человек и природа||people and the natural world: wildlife, farming, responsibility|wildlife|We’re running out of time to act.=У нас заканчивается время, чтобы действовать.|обсудить отношения с природой|s
taste|Гастрономия||food culture: flavours, textures, cooking techniques, describing a meal like a critic|gastronomy|It melts in your mouth.=Это тает во рту.|описать вкус|ct
# Идиомы и сочетания слов
phrasal|Сойдёт с рук|Put up with, get away with|phrasal verbs with abstract meanings: put up with, get away with, come up with, fall through, talk into|phrasal verbs of thought|He always gets away with it.=Ему всё сходит с рук.|говорить образно и точно
idioms|Между строк|Идиомы и метафоры|idioms and metaphors: light, weather, journeys, games; origins and limits|metaphors|We’ll cross that bridge when we come to it.=Будем решать проблемы по мере поступления.|понимать образный язык
colloc|Какое слово просится|Strong tea, heavy rain|collocations of a high level: verb + noun, adverb + adjective, strong / heavy / bitter|strong collocations|It has a profound effect on children.=Это глубоко влияет на детей.|выбирать слова как носитель
family|От sense до sensible|Семьи слов|word formation: families of one root, abstract nouns, negative forms, shifting stress|word families|There’s no sense in arguing.=Нет смысла спорить.|разворачивать слово в семью
humour|Юмор и ирония||humour: irony, understatement, puns, what is funny in different cultures|humour|Well, that went well, didn’t it?=Ну что, отлично вышло, да?|понимать шутки и шутить|c
language|О самом языке||language, accents and change: what is correct, what is rude, how words travel|language|Languages are constantly evolving.=Языки постоянно меняются.|говорить о языке|cs
# Беглая речь и акценты
linked|Слышать каждое слово|Слабые формы|connected speech at natural speed: weak forms, elision, linking, assimilation|conversation phrases|We should’ve told you about it.=Надо было тебе об этом рассказать.|разбирать быструю речь
stress|Одно ударение меняет всё|Фразовое ударение|sentence stress and intonation: contrast, irony, doubt, politeness|opinions|I didn’t say HE took it.=Я не говорю, что взял ОН.|управлять смыслом голосом
accents|Британцы и американцы|Варианты английского|varieties of English: pronunciation, vocabulary and grammar differences; understanding accents|British and American|Is it a lift or an elevator?=Это lift или elevator?|понимать разные акценты
podcast|Подкаст||recording a podcast discussion: introducing a guest, keeping the thread, humour, closing|media|Welcome back to the show.=С возвращением в наше шоу.|провести беседу в эфире|cw
slang|Неформальная речь||informal and colloquial language, slang, texting; when it's risky|slang|No worries, I’ve got you covered.=Не волнуйся, я всё возьму на себя.|понимать разговорный язык|c
subtitles|Кино без субтитров||understanding film dialogue: implied meaning, sarcasm, cultural references|films, slang|You’ve got to be kidding me.=Ты, должно быть, шутишь.|понимать подтекст|c
# Деловой английский
impersonal|Было решено|It has been suggested|passive and impersonal structures in formal contexts, get-passive, passive with two objects|formal words, meetings|It has been agreed that we wait.=Было решено подождать.|писать официально
future|Оттенки будущего|Be to, be set to|be to, be set to, be on the verge of, be due to; future in the past: was going to, was to become|news, business|The company is set to expand.=Компания готовится к расширению.|говорить о будущем как в новостях
subj|Настаиваю, чтобы|Subjunctive|subjunctive after suggest, insist, demand, it's essential that; be it, come what may|formal words|I suggest that he be told.=Предлагаю ему сказать.|звучать официально
lead|Руководить людьми||leadership: giving feedback, motivating, delegating, difficult conversations|leadership|I’d like you to take the lead on this.=Хочу, чтобы вы это возглавили.|дать обратную связь|w
crisis|Кризис||handling a crisis: explaining what happened, taking responsibility, next steps|crisis|We take full responsibility for the error.=Мы полностью берём на себя ответственность за ошибку.|действовать в кризисе|w
pitch|Питч для инвестора||pitching an idea: problem, solution, market, numbers, answering tough questions|business, public speaking|We’re solving a problem everyone has.=Мы решаем проблему, которая есть у каждого.|продать идею|w
# Аргументы и пересказ
argument|Построить аргумент|Claim, reason, evidence|building an argument: claim, reason, evidence, concession, refuting a counterargument|formal linkers, opinions|While that may be so, it misses the point.=Пусть так, но дело не в этом.|убеждать логикой
summary|Сказать короче|Summary, paraphrase|summarising and paraphrasing: synonyms, changing structure, combining sources, reporting verbs|research|In short, the plan was too expensive.=Короче говоря, план был слишком дорогим.|пересказать сложный текст
law|Право и свобода||law, rights and freedom: rules of society, difficult cases, legal words|law|The law is open to interpretation.=Закон можно толковать по-разному.|обсудить права и законы|s
progress|Научный прогресс||scientific developments: what they change, hopes and fears, funding|science|It could change the way we live.=Это может изменить нашу жизнь.|говорить об открытиях|s
debate|Дебаты||a structured debate: opening statement, rebuttal, questions, closing|society, public speaking|Let me respond to that point.=Позвольте ответить на это.|выиграть дебаты|sw
identity|Культура и идентичность||culture, identity, belonging, moving between languages and countries|living abroad, generations|I feel at home in both cultures.=Обе культуры для меня родные.|говорить о своей культуре|cm
# Стиль и частые ошибки
traps|Ошибки, которые выдают|Последние ловушки|the last typical mistakes of advanced Russian speakers: articles, prepositions, tense in reported clauses, false friends, word order|confusing words|I’ve been here for two years.=Я здесь уже два года.|убрать последние ошибки
style|Сменить тон на ходу|Регистр|moving between formal, neutral and informal language in one conversation and one text|formal words, slang|Would you mind if I joined you?=Вы не против, если я присоединюсь?|говорить уместно в любой ситуации
stories|Истории, которые слушают||storytelling at a high level: pace, detail, dialogue, a point at the end|storytelling|To cut a long story short, they got married.=Короче говоря, они поженились.|рассказывать мастерски|c
talk|Выступление на пять минут||a five-minute talk without notes on a topic you care about, and questions after it|public speaking|I’d like to leave you with one thought.=Хочу оставить вас с одной мыслью.|выступить без бумажки|sw
exam|Как на экзамене||the speaking part of international exams: long turn, comparing pictures, discussion, typical mistakes|formal linkers|Both pictures show people at work.=На обеих картинках люди за работой.|сдать устную часть экзамена|s
life|Английский в жизни||using English every day after the course: reading, films, people, work; your own plan|habits, study|I catch myself thinking in English.=Ловлю себя на том, что думаю по-английски.|жить с английским дальше|cw`
};
// MODS: the modules of a level, COURSE: all its lessons in their order. The key of a module is what a passed check is kept under, so it never changes: a
// name after a line, «# Первые слова | first» is A1#first, or its number where the modules still stand as they always have
const MODS = {}, COURSE = {};
for (const l of LV) {
  MODS[l] = PLAN_RAW[l].trim().split(/^# /m).slice(1).map((part, i) => {
    const [head, ...rows] = part.trim().split('\n'), [name, id] = head.split(' | '), key = `${l}#${id || i + 1}`;
    return { key, lv: l, n: i + 1, t: name, list: rows.map((row, j) => {
      const [id, t, rule, g, v, say, can, use = ''] = row.split('|');
      return { key: `${l}.${id}`, level: l, mod: i + 1, n: j + 1, no: `${i + 1}.${j + 1}`, t, rule, g, v, say: say.split('='), can, use };
    }) };
  });
  COURSE[l] = MODS[l].flatMap(m => m.list);
}
