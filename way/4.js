// «Практика», section 4
Play.put(4, `
@
~ It is Leo's first day at work. He is {nervous|взволнованный}. = У Лео первый рабочий день. Он волнуется.
Sara: Good morning! You must be Leo. I'm Sara. = Доброе утро! А ты, наверное, Лео. Я Сара.
Leo? Nice to meet you, Sara. | Nice to meeting you, Sara. | Nice meet you, Sara. = Приятно познакомиться, Сара.
Sara: This is your {desk|рабочий стол}. The {kitchen|кухня} is next to the lift. = Это твой стол. Кухня рядом с лифтом.
^Sara: We have a meeting at half past ten. = В половине одиннадцатого у нас встреча.
? Во сколько встреча? | В 10:30 | В 11:30 | В 10:00
Leo: Where is the meeting? = А где встреча?
Sara: In the big room on the second {floor|этаж}. Bring your {laptop|ноутбук}. = В большой комнате на втором этаже. Возьми ноутбук.
~ Leo makes coffee in the kitchen. An old man comes in. = Лео делает на кухне кофе. Входит пожилой мужчина.
Man: Is there any coffee {left|оставшийся}? = Кофе ещё остался?
Leo? Yes, there is. Milk? | Yes, there are. Milk? | Yes, it has. Milk? # Is there…? – there is. = Да. С молоком?
Man: Yes, please. How is your first day? = Да, пожалуйста. Как первый день?
Leo: Fine! But I don't know the {boss|начальник}. Is he nice? = Хорошо! Но я не знаю начальника. Он хороший?
Man: Some people say so. = Некоторые говорят, что да.
~ At half past ten Leo comes into the big room. The old man is there. = В половине одиннадцатого Лео входит в большую комнату. Там тот самый мужчина.
Sara: Leo, this is Mr Hill, our boss. = Лео, это мистер Хилл, наш начальник.
? Кому Лео налил кофе? | Начальнику | Соседу | Клиенту
Man: We know each other. He makes very good {coffee|кофе}. = Мы знакомы. Он делает отличный кофе.
pairs
b This is your desk.=Это твой стол.
g The kitchen is next [to|for|at] the lift.=Кухня рядом с лифтом. # Рядом с – next to.
b Where is the meeting?=Где встреча?
g There [isn't|aren't|don't] any coffee.=Кофе нет. # Coffee не считают, поэтому isn't.
@
w meeting=встреча; email=электронное письмо; report=отчёт; screen=экран; printer=принтер; folder=папка; deadline=крайний срок; colleague=коллега; salary=зарплата; office=офис; password=пароль; contract=договор
pairs 0
l meeting
g I can't log in. I forgot my [password|printer|office].=Не могу войти. Я не помню пароль.
g The [printer|salary|deadline] has no paper.=В принтере нет бумаги.
hw folder|older|colder
l colleague
pairs 1
g The [deadline|folder|screen] is Friday, so we must finish today or tomorrow.=Срок – пятница, поэтому закончить надо сегодня или завтра.
g Please read the [contract|colleague|office] before you sign it.=Прочитайте договор, прежде чем подписать.
hw report|airport|reply
l salary
t She works in the same office. She is my [colleague].=Она работает в том же офисе. Она моя коллега. # Человек, с которым вместе работают. Начинается на c.
@
a Sara: Hi Leo, it's Sara. The meeting on Wednesday is not at nine, it's at eleven. Mr Hill is in Berlin in the morning, so he joins us online. Can you send me the report today? And please don't forget the photos. Thanks! = Привет, Лео, это Сара. Встреча в среду не в девять, а в одиннадцать. Утром мистер Хилл в Берлине, поэтому он подключится онлайн. Можешь прислать мне отчёт сегодня? И не забудь, пожалуйста, фотографии. Спасибо!
? Во сколько встреча? | В одиннадцать | В девять | В семь
? Почему мистер Хилл будет онлайн? | Он в Берлине | Он болеет | Он в отпуске
? Что прислать сегодня? | Отчёт | Договор | Расписание
? О чём просит не забыть? | О фотографиях | О кофе | О пароле
h Can you send it today?|Can you spend it today?|Can you send it to Dave?
h We can't meet on Wednesday.|We can meet on Wednesday.|We can't eat on Wednesday.
d The meeting is at eleven.=Встреча в одиннадцать.
d Please send me the report.=Пришлите мне отчёт, пожалуйста.
b Can we meet on Thursday?=Можем встретиться в четверг?
@
r How much, how many | Сколько? | How many говорят о том, что можно посчитать: books, people. How much – о том, что не считают штуками: money, time, water. Цену спрашивают How much is it? | How much is this bag?=Сколько стоит эта сумка?; How many days do we have?=Сколько у нас дней?; How much time do we have?=Сколько у нас времени?
g How [much|many|long] is this printer?=Сколько стоит этот принтер? # Цена – всегда how much.
g How [many|much|long] people work here?=Сколько людей здесь работает? # Людей можно посчитать.
g How [much|many|old] money do you need?=Сколько денег тебе нужно? # Money в английском не считают.
b How much are these chairs?=Сколько стоят эти стулья?
f How [much>many|long|old] emails do you get every day?=Сколько писем ты получаешь каждый день? # Письма можно посчитать.
g We don't have [much|many|a] time.=У нас мало времени.
g It's too [expensive|cheap|free]. Do you have something cheaper?=Это слишком дорого. Есть что-нибудь подешевле?
b How many days do we have?=Сколько у нас дней?
h It's fifteen euros.|It's fifty euros.|It's five euros.
t How [much] is it? – Ten euros.=Сколько это стоит? – Десять евро. # Вопрос о цене: how…
@
r Планы | I'm meeting Sara at six. | О том, что уже решено и записано, говорят настоящим длительным: am, is, are и глагол с -ing. О намерениях говорят going to. | I'm meeting Sara at six.=В шесть я встречаюсь с Сарой.; We are flying to Rome on Monday.=В понедельник мы летим в Рим.; He is going to learn Spanish.=Он собирается учить испанский.
g We [are meeting|meets|meeting] the client tomorrow.=Завтра мы встречаемся с клиентом.
g I'm [going to|going|go to] call her tonight.=Вечером я собираюсь ей позвонить. # Намерение: going to и глагол.
b She is flying to Berlin on Friday.=В пятницу она летит в Берлин.
f What [do>are|is|does] you doing on Saturday?=Что ты делаешь в субботу? # С doing нужен are.
g He [isn't|doesn't|don't] coming to the meeting.=Он не придёт на встречу. # Перед coming нужен is.
b Are you working tomorrow?=Ты завтра работаешь?
g They're going to [buy|buying|bought] a new office.=Они собираются купить новый офис. # После going to глагол без окончаний.
f I'm [meet>meeting|met|meets] Tom at five.=В пять я встречаюсь с Томом. # После I'm глагол с -ing.
t We are [leaving] at nine tomorrow. (leave)=Завтра мы выезжаем в девять. # У leave перед -ing исчезает e.
b I am not going to wait.=Я не собираюсь ждать.
`);
