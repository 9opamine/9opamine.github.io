'use strict';
// One small thing for every day: kind | level | English | Russian | a line about it.
// Kinds: w a word with a sentence, i an idiom, x a false friend, t a tongue twister, f the story of a word
const DAILY_KIND = { w: 'Слово дня', i: 'Идиома дня', x: 'Ловушка дня', t: 'Скороговорка дня', f: 'История слова' };
const DAILY = `
f|1|goodbye|до свидания|Выросло из фразы God be with ye, «Бог с тобой»
f|1|OK|хорошо, ладно|В 1839 году бостонская газета в шутку написала all correct как oll korrect
f|1|window|окно|Слово викингов. Буквально – «глаз ветра»
f|1|breakfast|завтрак|Буквально «прервать пост»: break the fast
f|1|holiday|праздник, отпуск|Выросло из holy day, «святой день»
f|1|the|артикль|Самое частое слово английского языка
f|1|I|я|Единственное местоимение, которое всегда пишется с большой буквы
f|1|sandwich|бутерброд|По преданию, назван в честь графа Сэндвича, который ел за игрой в карты
f|1|robot|робот|Пришло из чешской пьесы 1920 года: robota значит «тяжёлый труд»
f|1|hello|привет|Стало обычным приветствием вместе с телефоном. Изобретатель Белл предлагал говорить ahoy
f|1|emoji|эмодзи|Слово японское: e – «картинка», moji – «знак». С emotion оно не связано
f|1|tea|чай|Английское tea и русское «чай» – одно китайское слово, которое пришло разными дорогами
f|1|bus|автобус|Кусочек латинского omnibus, «для всех»
f|1|jeans|джинсы|Ткань назвали по городу Генуя
f|1|orange|апельсин, оранжевый|Сначала был фрукт. Цвет до него называли «жёлто-красным»
f|1|alphabet|алфавит|Составлено из имён первых греческих букв: альфа и бета
f|1|level|уровень|Читается одинаково в обе стороны
f|1|ketchup|кетчуп|Когда-то так называли азиатский рыбный соус, без помидоров
f|1|karaoke|караоке|По-японски «пустой оркестр»
f|1|tsunami|цунами|По-японски «волна в гавани»
f|1|pineapple|ананас|Сначала так называли сосновую шишку: pine – «сосна»
f|1|sky|небо|Слово викингов. Сначала оно значило «облако»
f|1|guy|парень|От имени Гая Фокса, который в 1605 году хотел взорвать парламент
f|2|Wednesday|среда|День бога Одина. Поэтому внутри стоит d, которое не произносят
f|2|Saturday|суббота|Единственный день недели, который назвали в честь римского бога, Сатурна
f|2|daisy|ромашка|Сжатое day’s eye, «глаз дня»: на ночь цветок закрывается
f|2|island|остров|Буква s никогда не звучала. Её вставили, чтобы слово было похоже на латинское
f|2|queue|очередь|Произносится как название буквы Q. Остальные четыре буквы молчат
f|2|run|бежать|В большом Оксфордском словаре у него больше 600 значений
f|2|almost|почти|Все буквы стоят по алфавиту. Проверь
f|2|news|новости|Когда-то это было множественное число от new. Но говорят the news is
f|2|pyjamas|пижама|Из персидского и хинди: «одежда для ног»
f|2|shampoo|шампунь|Из хинди. Сначала слово значило «массировать»
f|2|selfie|селфи|Слово 2013 года по версии Оксфордского словаря
f|2|jumbo|огромный|Так звали слона из Лондонского зоопарка
f|2|nightmare|ночной кошмар|Лошадь ни при чём: в старом английском mare – злой дух
f|2|alarm|тревога, будильник|Из итальянского all’arme, «к оружию!»
f|2|mammoth|мамонт, гигантский|Редкий гость из русского языка
f|3|ghost|призрак|Букву h добавили первые печатники: они учились ремеслу во Фландрии
f|3|debt|долг|Букву b вставили учёные, чтобы напомнить о латинском debitum
f|3|muscle|мышца|По-латыни musculus – «мышка»
f|3|salary|зарплата|Дальний родственник слова salt, «соль»
f|3|clue|подсказка|Раньше clew значило «клубок ниток». Как у Тесея в лабиринте
f|3|dandelion|одуванчик|Из французского «зуб льва». Посмотри на его листья
f|3|disaster|катастрофа|Буквально «плохая звезда»
f|3|vaccine|вакцина|От латинского vacca, «корова»: первая прививка была от коровьей оспы
f|3|quarantine|карантин|Сорок дней: столько корабли ждали у берегов Венеции
f|3|boycott|бойкот|Фамилия капитана, с которым перестали разговаривать соседи
f|3|algorithm|алгоритм|Имя учёного аль-Хорезми, записанное латинскими буквами
f|3|unfriend|удалить из друзей|Слово 2009 года по версии Оксфордского словаря
f|3|bookkeeper|бухгалтер|Три двойные буквы подряд: oo, kk, ee
f|3|dashboard|приборная панель|Так называли доску на карете, которая защищала от грязи
f|4|goblin mode|лениться и не стесняться этого|Слово 2022 года. Его выбрали голосованием
f|4|rizz|обаяние|Слово 2023 года. Середина слова charisma
f|4|brain rot|«каша в голове» от бесконечной ленты|Слово 2024 года
f|4|candidate|кандидат|По-латыни «одетый в белое»: так римляне ходили на выборы
f|4|denim|джинсовая ткань|Из французского: «саржа из Нима»
f|4|dreamt|видел во сне|Одно из очень немногих английских слов, которые кончаются на mt
f|4|uncopyrightable|не защищённый авторским правом|Пятнадцать букв, и ни одна не повторяется
f|4|serendipity|счастливая случайность|Слово придумал писатель Хорас Уолпол в 1754 году
f|2|The quick brown fox jumps over the lazy dog|Быстрая бурая лиса прыгает через ленивую собаку|Здесь есть все буквы английского алфавита
f|2|though, through, tough, cough|хотя, через, жёсткий, кашель|Четыре слова на -ough, и все читаются по-разному

x|1|family|семья|Фамилия – это surname
x|1|magazine|журнал|Магазин – это shop
x|1|camera|фотоаппарат|Камера в тюрьме – это cell
x|1|chef|повар|Шеф на работе – это boss
x|1|list|список|Лист бумаги – это sheet
x|1|biscuit|печенье|Бисквит – это sponge cake
x|2|artist|художник|Артист – это actor
x|2|fabric|ткань|Фабрика – это factory
x|2|stool|табурет|Стул – это chair
x|2|cartoon|мультфильм|Картон – это cardboard
x|2|clay|глина|Клей – это glue
x|2|data|данные|Дата – это date
x|2|novel|роман|Новелла – это short story
x|2|receipt|чек|Рецепт блюда – recipe, рецепт врача – prescription
x|3|accurate|точный|Аккуратный – это neat
x|3|sympathetic|сочувствующий|Симпатичный – это nice
x|3|decade|десятилетие|Десять дней – это ten days
x|3|actual|фактический|Актуальный – это relevant
x|3|intelligent|умный|Интеллигентный – это cultured
x|3|translate|переводить|Транслировать – это broadcast
x|3|pretend|притворяться|Претендовать – это claim
x|3|insult|оскорбление|Инсульт – это stroke
x|3|velvet|бархат|Вельвет – это corduroy
x|3|eventually|в конце концов|Возможно – это possibly
x|3|technique|приём, способ|Техника – это equipment
x|3|physician|врач|Физик – это physicist
x|4|prospect|перспектива|Проспект – это avenue
x|4|obligation|обязательство|Облигация – это bond
x|4|replica|точная копия|Реплика – это line
x|4|cabinet|шкафчик|Кабинет – это office
x|4|complexion|цвет лица|Комплекция – это build
x|4|expertise|знания и опыт|Экспертиза – это examination
x|4|pathetic|жалкий|Патетический – это passionate
x|4|gymnasium|спортивный зал|Гимназия – это grammar school
x|5|lunatic|безумец|Лунатик – это sleepwalker
x|5|rapport|взаимопонимание|Рапорт – это report
x|5|genial|добродушный|Гениальный – это brilliant
x|5|resin|смола|Резина – это rubber

i|1|a piece of cake|проще простого|Буквально «кусок торта»
i|1|all ears|весь внимание|I’m all ears! – «Слушаю тебя!»
i|1|raining cats and dogs|льёт как из ведра|Буквально «дождь из кошек и собак»
i|1|when pigs fly|когда рак на горе свистнет|У нас рак на горе, у них летающие свиньи
i|2|break a leg|ни пуха ни пера|Буквально «сломай ногу». Так желают удачи артистам
i|2|on cloud nine|на седьмом небе|У нас седьмое небо, у них девятое облако
i|2|once in a blue moon|раз в сто лет|Голубой луной называют второе полнолуние за месяц
i|2|under the weather|неважно себя чувствовать|I’m a bit under the weather today.
i|2|kill two birds with one stone|убить двух зайцев|У нас зайцы, у них птицы и один камень
i|2|spill the beans|проболтаться|Буквально «рассыпать бобы»
i|2|the last straw|последняя капля|У нас капля в чаше, у них соломинка на спине верблюда
i|2|break the ice|растопить лёд|A joke is a good way to break the ice.
i|2|hit the road|отправиться в путь|Let’s hit the road before it gets dark.
i|2|call it a day|закончить на сегодня|I’m tired. Let’s call it a day.
i|3|cost an arm and a leg|стоить целое состояние|Буквально «стоить руку и ногу»
i|3|let the cat out of the bag|выдать секрет|Буквально «выпустить кошку из мешка»
i|3|a storm in a teacup|буря в стакане воды|У британцев буря, конечно, в чашке чая
i|3|get cold feet|струсить в последний момент|He got cold feet before the wedding.
i|3|the ball is in your court|теперь твой ход|Выражение пришло из тенниса
i|3|play it by ear|действовать по обстоятельствам|Буквально «играть на слух»
i|3|the elephant in the room|проблема, о которой все молчат|Слона видят все, но делают вид, что его нет
i|3|hit the nail on the head|попасть в точку|Буквально «попасть гвоздю по шляпке»
i|3|butterflies in my stomach|бабочки в животе|По-английски они бывают не только от любви, но и перед экзаменом
i|3|see eye to eye|сходиться во взглядах|We don’t always see eye to eye.
i|3|pull someone’s leg|разыгрывать кого-то|Relax, I’m just pulling your leg.
i|3|back to square one|всё начать сначала|The plan failed, so we’re back to square one.
i|3|in hot water|в неприятностях|He’s in hot water with his boss.
i|4|bite the bullet|стиснуть зубы и сделать|I bit the bullet and called the dentist.
i|4|go the extra mile|сделать больше, чем просили|She always goes the extra mile.
i|4|beat around the bush|ходить вокруг да около|Stop beating around the bush. What happened?
i|4|a blessing in disguise|нет худа без добра|Losing that job was a blessing in disguise.
i|4|sit on the fence|не занимать ничью сторону|Буквально «сидеть на заборе»
i|4|burn the midnight oil|засиживаться за работой|Буквально «жечь масло в полночь»
i|4|bark up the wrong tree|искать не там|Так лает собака, когда белка уже на другом дереве
i|4|cut corners|экономить на качестве|Буквально «срезать углы»
i|4|with a grain of salt|с долей сомнения|Take his stories with a grain of salt.
i|5|steal someone’s thunder|украсть чужую славу|Театр взял машину для грома, которую придумал драматург Джон Деннис. Он так и сказал
i|5|jump on the bandwagon|примкнуть к модному|Bandwagon – повозка с оркестром на параде
i|5|the writing on the wall|дурной знак|The writing was on the wall for the company.
i|5|throw in the towel|сдаться|Из бокса: тренер бросает на ринг полотенце

t|1|Red lorry, yellow lorry|Красный грузовик, жёлтый грузовик|Скажи пять раз подряд
t|1|Good blood, bad blood|Хорошая кровь, плохая кровь|Короткая, но коварная
t|1|Three free throws|Три свободных броска|Сравни th и f
t|1|Toy boat, toy boat, toy boat|Игрушечная лодка|Быстро это почти невозможно
t|2|She sells seashells by the seashore|Она продаёт ракушки на морском берегу|Чередуй s и sh
t|2|Which witch is which?|Какая ведьма какая?|which и witch звучат одинаково
t|2|A proper copper coffee pot|Настоящий медный кофейник|Губы работают, челюсть отдыхает
t|2|Fresh fried fish|Свежая жареная рыба|Скажи пять раз подряд
t|2|Eleven benevolent elephants|Одиннадцать добрых слонов|Не потеряй ни одной l
t|2|I scream, you scream, we all scream for ice cream|Я кричу, ты кричишь, мы все требуем мороженого|I scream и ice cream звучат почти одинаково
t|3|Peter Piper picked a peck of pickled peppers|Питер Пайпер собрал меру маринованных перцев|p произноси с лёгким выдохом
t|3|If a dog chews shoes, whose shoes does he choose?|Если пёс грызёт обувь, чью он выберет?|Следи за ch и sh
t|3|How can a clam cram in a clean cream can?|Как моллюску влезть в чистую банку из-под сливок?|Чередуй l и r
t|3|Betty bought a bit of better butter|Бетти купила масла получше|Американцы скажут здесь почти «бедер бадер»
t|3|We surely shall see the sun shine soon|Мы скоро обязательно увидим солнце|Чередуй s и sh
t|3|Can you can a can as a canner can can a can?|Можешь закрыть банку так, как закрывает её мастер?|can – «мочь», «банка» и «консервировать»
t|4|The thirty-three thieves thought that they thrilled the throne|Тридцать три вора думали, что удивили трон|th: кончик языка между зубами
t|4|Lesser leather never weathered wetter weather better|Кожа похуже никогда не переносила сырость лучше|w: губы трубочкой
t|4|Truly rural|По-настоящему деревенский|Два слова, которые боятся даже британцы
t|4|Six thick thistle sticks|Шесть толстых палок чертополоха|Чередуй s и th

w|1|together|вместе|Let’s learn together.
w|1|maybe|может быть|Maybe tomorrow.
w|1|favourite|любимый|Blue is my favourite colour.
w|1|enough|достаточно|That’s enough, thank you.
w|1|tired|уставший|I’m a little tired today.
w|1|quiet|тихий|It’s very quiet here.
w|1|useful|полезный|This word is useful.
w|1|delicious|очень вкусный|This soup is delicious!
w|1|neighbour|сосед|My neighbour has a dog.
w|1|early|рано|I get up early.
w|1|dream|мечта, сон|It’s my dream.
w|1|important|важный|This is important.
w|1|different|разный, другой|We are very different.
w|1|remember|помнить|I remember you!
w|1|smile|улыбаться|You smile a lot.
w|1|weather|погода|What’s the weather like?
w|1|almost|почти|I’m almost ready.
w|1|again|снова|Can you say it again?
w|1|both|оба|I like both.
w|1|ready|готовый|Are you ready?
w|2|improve|улучшать|I want to improve my English.
w|2|suggest|предлагать|What do you suggest?
w|2|confident|уверенный в себе|She sounds confident.
w|2|abroad|за границей|I’ve never lived abroad.
w|2|borrow|брать взаймы|Can I borrow your pen?
w|2|noisy|шумный|The street is noisy at night.
w|2|journey|дорога, поездка|How was your journey?
w|2|decide|решать|I can’t decide.
w|2|polite|вежливый|He’s always polite.
w|2|messy|неубранный|My room is messy.
w|2|cosy|уютный|What a cosy café!
w|2|save|экономить, спасать|I’m saving money for a trip.
w|2|probably|наверное|I’ll probably be late.
w|2|lucky|везучий|You’re so lucky!
w|2|share|делиться|Let’s share a pizza.
w|2|miss|скучать, пропускать|I miss you.
w|2|instead|вместо этого|Let’s walk instead.
w|2|ordinary|обычный|It was an ordinary day.
w|3|reliable|надёжный|She’s the most reliable person I know.
w|3|manage|справиться|Don’t worry, I’ll manage.
w|3|avoid|избегать|I try to avoid traffic jams.
w|3|deserve|заслуживать|You deserve a break.
w|3|awkward|неловкий|There was an awkward silence.
w|3|curious|любопытный|I’m curious: how did you do it?
w|3|afford|позволить себе|I can’t afford a new car.
w|3|attitude|отношение|I like your attitude.
w|3|stubborn|упрямый|My brother is as stubborn as a mule.
w|3|recognise|узнавать|I didn’t recognise you!
w|3|purpose|цель|I didn’t do it on purpose.
w|3|embarrassed|смущённый|I was so embarrassed!
w|3|convince|убеждать|You’ve convinced me.
w|3|grateful|благодарный|I’m really grateful for your help.
w|3|exhausted|совершенно без сил|I’m exhausted after the gym.
w|3|spoil|испортить, избаловать|Don’t spoil the ending!
w|4|overwhelmed|перегруженный, растерянный|I feel a bit overwhelmed today.
w|4|subtle|едва заметный|There’s a subtle difference. (b не читается)
w|4|thorough|тщательный|She did a thorough check.
w|4|reluctant|делающий неохотно|He was reluctant to answer.
w|4|tackle|взяться за трудное|Let’s tackle the hard part first.
w|4|procrastinate|откладывать на потом|I procrastinate when I’m nervous.
w|4|inevitable|неизбежный|Mistakes are inevitable.
w|4|struggle|с трудом справляться|I still struggle with articles.
w|4|glimpse|мимолётный взгляд|I caught a glimpse of the sea.
w|4|genuine|искренний, настоящий|It was a genuine smile.
w|4|cope|справляться|How do you cope with stress?
w|4|trigger|вызывать, запускать|The smell triggered a memory.
w|4|vague|расплывчатый|His answer was rather vague.
w|4|hesitate|колебаться|Don’t hesitate to ask.
w|5|ubiquitous|вездесущий|Phones have become ubiquitous.
w|5|tangible|ощутимый|We need tangible results.
w|5|meticulous|скрупулёзный|He keeps meticulous notes.
w|5|mitigate|смягчать|Trees mitigate the heat in cities.
w|5|compelling|захватывающий, убедительный|She told a compelling story.
w|5|plausible|правдоподобный|It’s a plausible excuse.
w|5|undermine|подрывать|Don’t undermine her confidence.
w|5|elusive|неуловимый|Sleep was elusive that night.
w|5|resilient|стойкий|Children are surprisingly resilient.
w|5|mundane|будничный|Even mundane tasks can be fun.
w|5|poignant|трогающий до глубины души|The film ends with a poignant scene.
w|5|candid|откровенный|Thank you for being so candid.
w|5|daunting|пугающий своей трудностью|It looks daunting, but it isn’t.
w|5|leverage|использовать с выгодой|Leverage your experience.
`.trim().split('\n').filter(Boolean).map(x => { const [k, lv, en, ru, line] = x.split('|'); return { k, lv: +lv, en, ru, line }; });
// The thing for a day: of the student's level or a little easier, another kind than the day before
function dailyOf(lv, day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5)) {
  const n = Math.max(1, LV.indexOf(lv) + 1), mix = x => { let h = 2166136261; for (const c of x.en) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const kinds = 'wfixwit', k = kinds[day % kinds.length], of = DAILY.filter(x => x.k === k && x.lv <= n && x.lv >= n - (k === 'w' ? 1 : 3)).sort((a, b) => mix(a) - mix(b));
  return of[Math.floor(day / kinds.length) * [...kinds].filter(x => x === k).length % of.length + ([...kinds.slice(0, day % kinds.length)].filter(x => x === k).length)] || of[day % of.length];
}
