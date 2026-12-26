// «Практика», section 3
Play.put(3, `
@
~ It is half past seven in the morning. Mia {stops|останавливать} a taxi. = Половина восьмого утра. Мия останавливает такси.
Mia: Good morning! To the {station|вокзал}, please. = Доброе утро! На вокзал, пожалуйста.
Driver? What time is your train? | What time does your train? | What time your train is? # После вопросительных слов сразу is. = Во сколько ваш поезд?
Mia: At eight. Are we {far|далеко}? = В восемь. Это далеко?
Driver: No, but there is a lot of {traffic|машины на дороге} today. = Нет, но сегодня много машин.
^Driver: It takes twenty-five minutes. = Ехать двадцать пять минут.
? Сколько ехать? | 25 минут | 35 минут | 20 минут
? Мия успевает на поезд? | Да, но времени совсем мало | Нет, поезд уже ушёл | Да, у неё целый час
Mia: Can you drive {faster|быстрее}? = Можете ехать быстрее?
Driver: I can {turn|поворачивать} left here. It's a small street, but it's quick. = Могу повернуть здесь налево. Улица маленькая, зато быстро.
~ They turn left. Three cows stand in the street. = Они поворачивают налево. На улице стоят три коровы.
Mia? Cows? In the city? | Cars? In the city? | Clocks? In the city? = Коровы? В городе?
Driver: They are {actors|актёры}! People make a film here. = Это актёры! Здесь снимают кино.
? Почему на улице коровы? | Здесь снимают кино | Рядом ферма | Они убежали из зоопарка
~ Mia is at the station at 7:59. Her train is {late|опаздывающий} too. = В 7:59 Мия на вокзале. Её поезд тоже опаздывает.
pairs
b To the station, please.=На вокзал, пожалуйста.
g Turn [left|late|let] at the lights.=На светофоре поверните налево.
b How much is it?=Сколько с меня?
t It [takes] ten minutes by taxi. (take)=На такси десять минут. # После it глагол получает -s.
@
w ticket=билет; passport=паспорт; luggage=багаж; flight=рейс; seat=место; gate=выход на посадку; map=карта; delay=задержка; journey=поездка; border=граница; platform=платформа; queue=очередь
pairs 0
l ticket
g Show me your [passport|platform|journey], please.=Покажите паспорт, пожалуйста.
g Our train leaves from [platform|passport|luggage] two.=Наш поезд отправляется со второй платформы.
hw seat|sit|set
l luggage
pairs 1
g The [flight|queue|map] to Rome takes three hours.=Рейс до Рима длится три часа.
g We are lost. Let's look at the [map|seat|gate].=Мы заблудились. Давай посмотрим на карту.
hw gate|date|get
l journey
t There are fifty people in the [queue].=В очереди пятьдесят человек. # Люди стоят друг за другом и ждут. Начинается на q.
@
~ Anna is at the airport in Rome. Her {suitcase|чемодан} isn't there. = Анна в аэропорту Рима. Её чемодана нет.
Anna: Excuse me, I can't find my suitcase. = Извините, я не могу найти свой чемодан.
Man: What does it look like? = Как он выглядит?
Anna? It's black and very big. | It likes black. | It looks at me. # What does it look like? – вопрос о внешнем виде. = Он чёрный и очень большой.
Man: What {colour|цвет} is the handle? = А какого цвета ручка?
^Anna: It's blue. My name is on it. = Синяя. На ней моё имя.
? Что написано на ручке? | Имя Анны | Номер рейса | Адрес отеля
Man: What did you {pack|упаковать}? = Что внутри?
Anna: Some clothes, a camera and a big {cheese|сыр} for my friends. = Одежда, камера и большой сыр для друзей.
Man: Ah, the cheese. Come with me, please. = А, сыр. Пройдёмте со мной.
~ They go into a small room. A dog {sits|сидеть} next to the suitcase. = Они заходят в маленькую комнату. Рядом с чемоданом сидит собака.
Man: Meet Rocky. He works here. He {found|нашёл} your suitcase first. = Знакомьтесь, это Рокки. Он здесь работает. Он первым нашёл ваш чемодан.
? Кто нашёл чемодан? | Собака | Друг Анны | Водитель такси
Anna? Good boy! Do you like cheese? | Good boy! Are you like cheese? | Good boy! Does you like cheese? # С you и глаголом like нужен do. = Молодец! Ты любишь сыр?
~ Rocky says {nothing|ничего}. But the cheese is not in the suitcase now. = Рокки молчит. Но сыра в чемодане больше нет.
? Что стало с сыром? | Похоже, его съел Рокки | Его забрали друзья | Он остался дома
pairs
b I can't find my suitcase.=Я не могу найти свой чемодан.
g What does it [look|looks|looking] like?=Как он выглядит? # После does глагол без -s.
h It's black and very big.|It's back and very big.|It's black and very bad.
b What colour is your bag?=Какого цвета твоя сумка?
@
a Speaker: Good afternoon. The train to Oxford leaves at two fifteen from platform nine, not platform five. Please have your tickets ready. The café on platform nine is closed today. We are sorry. = Добрый день. Поезд до Оксфорда отправляется в четырнадцать пятнадцать с платформы девять, а не с пятой. Приготовьте, пожалуйста, билеты. Кафе на платформе девять сегодня закрыто. Приносим извинения.
? Куда идёт поезд? | В Оксфорд | В Лондон | В Рим
? Во сколько он отправляется? | В 14:15 | В 14:50 | В 12:15
? С какой платформы? | 9 | 5 | 19
? Что сегодня закрыто? | Кафе | Касса | Платформа 5
h The flight is an hour late.|The flight is in an hour.|The light is on.
h Gate thirteen is closed.|Gate thirty is closed.|Gate thirteen is close.
d The train leaves at ten.=Поезд отправляется в десять.
d Where is platform two?=Где вторая платформа?
b Please have your passport ready.=Приготовьте, пожалуйста, паспорт.
@
g Hi Leo! I [am|is|be] in Rome.=Привет, Лео! Я в Риме.
g The weather [is|are|has] great.=Погода отличная. # Weather – слово в единственном числе.
b We are having a great time.=Мы отлично проводим время.
g Yesterday we [visited|visit|visits] a museum.=Вчера мы ходили в музей. # Yesterday – вчера, значит прошедшее время.
f Tomorrow we [is going to>are going to|going to|goes to] swim.=Завтра мы собираемся поплавать. # План на будущее: are going to.
b I miss you!=Я по тебе скучаю!
g See you [soon|late|ago]!=До скорого!
x Открытка другу | Напиши открытку из поездки, пять-семь коротких фраз. | 25 | Поздоровайся с другом: ^\\s*(hi|hello|dear|hey)\\b; Скажи, где ты: \\b(i'?m|i am|we'?re|we are)\\s+(\\w+\\s+)?(in|at|on)\\b; Напиши о погоде или еде: \\b(weather|sun|sunny|hot|warm|cold|rain|rainy|snow|food|pizza|pasta|coffee|fish|soup|cake|eat|ate)\\b; Расскажи, что было вчера: \\b(yesterday|last|visited|went|saw|walked|ate|swam|bought|was|were|had)\\b; Попрощайся: \\b(see you|love|bye|miss you|best|yours)\\b | Hi Leo! I'm in Rome with my sister. The weather is great and the food is even better. Yesterday we visited a museum and walked in the old city. Tomorrow we are going to swim in the sea. I miss you! See you soon, Mia.
`);
