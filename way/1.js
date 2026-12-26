// «Практика», section 1. How it is read stands in play.js
Play.put(1, `
@
~ Mia is new in the English class. She writes a {message|сообщение} to Leo. = Мия недавно в группе английского. Она пишет Лео.
Mia: Hi! Are you Leo from the English class? = Привет! Ты Лео из группы английского?
Leo? Yes, I am. | Yes, I do. | Yes, I have. # Вопрос начинается с Are you, поэтому в ответе I am. = Да, это я.
Mia: I'm Mia. I'm {new|новый} here. = Я Мия. Я здесь недавно.
Leo: Nice to meet you, Mia! Where are you from? = Приятно познакомиться, Мия! Откуда ты?
Mia? I'm from Spain. | I'm fine, thanks. | I'm a student. # Where are you from? спрашивает о стране или городе. = Я из Испании.
Leo: Spain! I love Spanish {food|еда}. = Из Испании! Обожаю испанскую еду.
Mia: Me too! What is the {homework|домашнее задание} for Monday? = Я тоже! Что задали на понедельник?
^Leo: Page twelve, exercise three. = Страница двенадцать, упражнение три.
? Что задали на понедельник? | Страница 12, упражнение 3 | Страница 20, упражнение 3 | Страница 12, упражнение 13
Mia: Thank you! You are very {kind|добрый}. = Спасибо! Ты очень помогаешь.
Leo: No problem. The class today is at six. Don't be {late|опоздавший}! = Не за что. Сегодня занятие в шесть. Не опаздывай!
Mia: At six? It is six now! = В шесть? Сейчас уже шесть!
? Почему Мия удивилась? | Занятие начинается прямо сейчас | Сегодня нет занятия | Она не знает Лео
~ Mia takes her {bag|сумка} and runs. = Мия берёт сумку и бежит.
pairs
g My name [is|are|am] Mia.=Меня зовут Мия. # My name – это одно имя, значит is.
b Where are you from?=Откуда ты?
b I am new here.=Я здесь недавно.
h Nice to meet you!|Nice to see you!|Nice to hear you!
@
w name=имя; country=страна; city=город; job=работа; friend=друг; family=семья; sister=сестра; brother=брат; married=в браке; student=студент; language=язык; age=возраст
pairs 0
l country
g What's your [name|age|job]? – Leo.=Как тебя зовут? – Лео. # Leo – это имя.
g France is a [country|city|language].=Франция – это страна.
hw city|sister|kitty
l friend
pairs 1
g Spanish is a beautiful [language|country|city].=Испанский – красивый язык. # Spain – страна, Spanish – язык.
g My mother's son is my [brother|sister|friend].=Сын моей мамы – мой брат. # Son – сын, значит, речь о брате.
l sister
hw language|sandwich|message
t I have a big [family]. We are six people.=У меня большая семья. Нас шестеро. # Шесть человек вместе: мама, папа, братья, сёстры.
@
a Anna: Hello, this is Anna Brown. I'm a teacher at your school. Your lesson is on Tuesday at five o'clock, in room seven. Please bring a pen and a notebook. See you! = Здравствуйте, это Анна Браун. Я преподаватель в вашей школе. Ваш урок во вторник в пять часов, в кабинете семь. Возьмите, пожалуйста, ручку и тетрадь. До встречи!
? Кто звонит? | Преподаватель | Врач | Соседка
? Когда урок? | Во вторник в пять | В четверг в пять | Во вторник в девять
? В каком кабинете? | 7 | 11 | 17
? Что взять с собой? | Ручку и тетрадь | Телефон и книгу | Ручку и паспорт
h Can you spell your name?|Can you say your name?|Can you write your name?
h See you on Tuesday.|See you on Thursday.|See you on Sunday.
d I'm a teacher.=Я преподаватель.
d What's your phone number?=Какой у тебя номер телефона?
b Can you say it again, please?=Повторите, пожалуйста.
@
r am, is, are | I am, you are, he is | По-русски мы говорим «я студент», без глагола. По-английски он нужен всегда: am, is или are. | I am a student.=Я студент.; She is my sister.=Она моя сестра.; They are at home.=Они дома.
g I [am|is|are] Leo.=Я Лео.
g She [is|are|am] my teacher.=Она моя преподавательница.
g We [are|is|am] friends.=Мы друзья.
f My parents [is>are|am|be] doctors.=Мои родители врачи. # Родителей двое, поэтому are.
b He is not my brother.=Он мне не брат.
g [Are|Is|Do] you married?=Ты в браке? # В вопросе are встаёт перед you.
b Is she from France?=Она из Франции?
f Anna and I [am>are|is|be] in one class.=Мы с Анной в одной группе. # Anna and I – это «мы», значит are.
t Tom and Mia [are] new here.=Том и Мия здесь недавно. # Их двое. Какое слово идёт с they?
g It [isn't|aren't|not] my phone.=Это не мой телефон.
@
~ It is Monday evening. Mia opens the {door|дверь} of room seven. = Вечер понедельника. Мия открывает дверь кабинета семь.
Mia: Sorry I'm late! Is this the English class? = Извините за опоздание! Это группа английского?
Man? Yes, it is. Come in! | Yes, he is. Come in! | Yes, I am. Come in! # Спрашивают is this, отвечают it is. = Да. Проходи!
~ Six people look at Mia. A woman has a guitar. A man has a {drum|барабан}. = Шесть человек смотрят на Мию. У женщины гитара. У мужчины барабан.
Mia: You have a guitar… for English? = Гитара… на английском?
Woman: We sing in English. It is fun! = Мы поём по-английски. Это весело!
^Woman: What is your {favourite|любимый} song? = Какая у тебя любимая песня?
? О чём спросили Мию? | О любимой песне | О любимом фильме | О любимом цвете
Mia? It's “Yellow”. | It's Mia. | It's seven o'clock. # Спросили о песне, нужно название. = «Yellow».
~ They all sing. Mia is very {happy|счастливый}. Then her phone {rings|звонить}. = Все поют. Мия очень рада. Потом звонит её телефон.
Leo: Mia, where are you? The class is in room {eleven|одиннадцать}. = Мия, ты где? Занятие в одиннадцатом кабинете.
? Где была Мия? | В другой группе | Дома | У Лео
Mia: Oh! I'm in the wrong room. = Ой! Я не в том кабинете.
Woman: It's OK. Come and sing with us on Friday! = Ничего страшного. Приходи петь с нами в пятницу!
? Куда её позвали? | Петь в пятницу | Учить английский в пятницу | На концерт в понедельник
pairs
b Is this the English class?=Это группа английского?
g Sorry, [I'm|I|I have] late.=Извините за опоздание. # Late – это «опоздавший», перед ним нужен глагол am.
b We sing in English.=Мы поём по-английски.
t Where [are] you? – I'm in room seven.=Ты где? – В кабинете семь. # Какое слово идёт с you?
`);
