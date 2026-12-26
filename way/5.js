// «Практика», section 5
Play.put(5, `
@
~ Mia and Tom want to see a film. They are at the {cinema|кинотеатр}. = Мия и Том хотят посмотреть фильм. Они в кинотеатре.
Tom: Two {tickets|билеты} for “The Last Ship”, please. = Два билета на «Последний корабль», пожалуйста.
Woman: For seven or for half past nine? = На семь или на половину десятого?
Tom? For seven, please. | At film, please. | In two, please. = На семь, пожалуйста.
^Woman: That's eighteen euros. = С вас восемнадцать евро.
? Сколько стоят билеты? | 18 евро | 80 евро | 8 евро
Tom: Eighteen? Last week it {was|быть (прошедшее)} fourteen! = Восемнадцать? На прошлой неделе было четырнадцать!
Woman: Last week it was {Tuesday|вторник}. On Tuesdays films are cheaper. = Тогда был вторник. По вторникам дешевле.
? Когда билеты дешевле? | По вторникам | Утром | В выходные
~ They sit down. The film {starts|начинаться}. It is in Italian. = Они садятся. Начинается фильм. Он на итальянском.
Mia: Do you {understand|понимать} Italian? = Ты понимаешь по-итальянски?
Tom? Not a word. Do you? | Not a word. Are you? | Not a word. Have you? # Вопрос был с do, в ответном тоже do. = Ни слова. А ты?
Mia: Yes! My {grandmother|бабушка} is from Rome. = Да! Моя бабушка из Рима.
~ For two hours Mia {explains|объяснять} the film to Tom. = Два часа Мия объясняет Тому фильм.
~ And to the people behind them. And {in front of|перед} them. = И людям позади. И впереди.
? Кому Мия объясняла фильм? | Тому и всем вокруг | Только Тому | Своей бабушке
pairs
b Two tickets for seven, please.=Два билета на семь, пожалуйста.
g Last week it [was|is|were] cheaper.=На прошлой неделе было дешевле. # Last week – прошлое, it was.
b Do you understand Italian?=Ты понимаешь по-итальянски?
t The film [starts] at nine. (start)=Фильм начинается в девять. # Фильм – это it, нужна -s.
@
a Mia: I love this song because it is very simple. A man walks home at night. It rains, and he has no umbrella, but he is happy because he sees a light in his window. Somebody is waiting for him. I listen to it when I am sad. = Я люблю эту песню, потому что она очень простая. Мужчина идёт ночью домой. Идёт дождь, зонта у него нет, но он счастлив, потому что видит свет в своём окне. Кто-то его ждёт. Я слушаю её, когда мне грустно.
? Какая погода в песне? | Идёт дождь | Идёт снег | Солнечно
? Чего нет у мужчины? | Зонта | Ключей | Дома
? Почему он счастлив? | Дома его ждут | Он нашёл зонт | Он идёт на концерт
? Когда Мия слушает эту песню? | Когда ей грустно | Когда идёт дождь | По дороге домой
h Turn the music down, please.|Turn the music on, please.|Turn the music round, please.
h I can't stop singing.|I can stop singing.|I can't stop thinking.
d I love this song.=Я люблю эту песню.
g Listen [to|at|for] this song!=Послушай эту песню! # Слушать что-то: listen to.
b What kind of music do you like?=Какую музыку ты любишь?
@
w match=матч; team=команда; ball=мяч; win=выигрывать; lose=проигрывать; run=бегать; swim=плавать; jump=прыгать; strong=сильный; healthy=здоровый; coach=тренер; score=счёт
pairs 0
l healthy
g Our team has eleven players and one [coach|ball|match].=В нашей команде одиннадцать игроков и один тренер.
g She can lift fifty kilos. She is very [strong|tired|late].=Она поднимает пятьдесят килограммов. Она очень сильная.
hw run|ran|rain
l coach
pairs 1
g We always [win|lose|swim]. Nobody is better than us!=Мы всегда выигрываем. Лучше нас никого нет!
g I [swim|score|win] in the pool on Mondays.=По понедельникам я плаваю в бассейне.
hw ball|bowl|bell
l match
t The [score] is two to one.=Счёт два – один. # Сколько у каждой команды. Начинается на s.
@
g There [is|are|have] a woman in the picture.=На картине женщина.
g She is [wearing|wears|wear] a red dress.=На ней красное платье. # Перед wearing стоит is.
b There are two boats on the sea.=На море две лодки.
g The dog is [behind|because|between] the chair.=Собака за стулом.
f The people in the picture [is>are|be|am] sitting.=Люди на картине сидят. # People – много людей, поэтому are.
b I think they are friends.=Мне кажется, они друзья.
g It looks [like|as|for] a hotel.=Это похоже на отель. # Быть похожим на: look like.
x Что на картине | Опиши картину или фото, которое тебе нравится. Можно взять любое фото из телефона. | 30 | Скажи, что на ней есть: \\bthere(('?s)|(\\s+(is|are)))\\b; Опиши, что делают люди или животные: \\b(is|are|'s|'re)\\s+(\\w+\\s+)?\\w+ing\\b; Назови цвет: \\b(red|blue|green|yellow|black|white|brown|orange|grey|gray|pink|purple|dark|light)\\b; Скажи, где что стоит: \\b(in front of|behind|next to|near|between|under|on the|in the)\\b; Добавь своё мнение: \\b(i think|i like|i love|because|looks? like|maybe)\\b | There is a small house in the picture. An old man is sitting in front of it. He is wearing a blue hat. A black cat is sleeping next to him. There are green mountains behind the house. I think it is evening. I like this picture because it is very quiet.
@
~ Anna has new glasses. She doesn't like them. = У Анны новые очки. Они ей не нравятся.
Anna: I look like a {teacher|преподаватель}. = Я похожа на преподавательницу.
Tom: Anna, you ARE a teacher. = Анна, ты и есть преподавательница.
Anna? I know, but I don't want to look like one! | I know, but I don't want look like one! | I know, but I not want to look like one! # Want to и глагол, отрицание с don't. = Знаю, но не хочу так выглядеть!
~ She goes to the {shop|магазин} again. = Она снова идёт в магазин.
Man: Good morning! Can I help you? = Доброе утро! Вам помочь?
Anna: Yes. These glasses are too big. Do you have {smaller|поменьше} ones? = Да. Эти очки слишком большие. Есть поменьше?
^Man: Try these. They are lighter and cheaper. = Примерьте эти. Они легче и дешевле.
? Какие очки ей предложили? | Легче и дешевле | Легче и дороже | Больше и дешевле
Anna: Oh, I love them! How do I look? = Ой, мне нравится! Как я выгляжу?
Man? You look great. | You look at great. | You are look great. # Look и сразу прилагательное. = Вы отлично выглядите.
~ At home Tom is {reading|читать} a newspaper. = Дома Том читает газету.
Anna: Tom, do you see {anything|что-нибудь} new? = Том, ты видишь что-нибудь новое?
Tom: Of course! You have a new {haircut|стрижка}. = Конечно! У тебя новая стрижка.
? Что заметил Том? | Стрижку, а не очки | Новые очки | Новое платье
Anna: Tom, I think you need glasses. = Том, мне кажется, очки нужны тебе.
pairs
b These glasses are too big.=Эти очки слишком большие.
g They are [cheaper|cheap|more cheap] than the old ones.=Они дешевле старых. # Короткое слово: cheap – cheaper.
b Can I help you?=Вам помочь?
t These shoes are [smaller] than mine. (small)=Эти туфли меньше моих. # Сравнение: к короткому слову прибавляют -er.
`);
