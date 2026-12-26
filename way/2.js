// «Практика», section 2
Play.put(2, `
@
~ Tom comes home after work. He is {tired|уставший}. = Том приходит домой после работы. Он устал.
~ He looks in his bag. There are no {keys|ключи}! = Он смотрит в сумку. Ключей нет!
Tom: Oh no. Where are my keys? = О нет. Где мои ключи?
~ He calls his {neighbour|сосед}, Mrs Green. = Он звонит соседке, миссис Грин.
Tom: Good evening! It's Tom from {flat|квартира} nine. I can't open my door. = Добрый вечер! Это Том из девятой квартиры. Не могу открыть дверь.
Mrs Green? Are your keys in your bag? | Is your keys in your bag? | Do your keys in your bag? # Keys – много, поэтому are. = Ключи в сумке?
Tom: No, they aren't. My bag is {empty|пустой}. = Нет. Сумка пустая.
^Mrs Green: Look under the {mat|коврик}. = Посмотрите под ковриком.
? Где советуют посмотреть? | Под ковриком | За дверью | На столе
~ Tom looks under the mat. There is only an old letter. = Том смотрит под коврик. Там только старое письмо.
Mrs Green: Come to me, I have tea and a cake. = Заходите ко мне, у меня чай и торт.
Tom? Thank you, that's very kind. | Thank you, I'm a cake. | Thank you, it's under the mat. = Спасибо, вы очень добры.
~ In her kitchen Tom sees a key on the {wall|стена}. = На её кухне Том видит на стене ключ.
Tom: Is that my key? = Это мой ключ?
Mrs Green: Yes! You gave it to me in summer. For your {plants|растения}! = Да! Вы дали мне его летом. Чтобы поливать цветы!
? Почему ключ был у соседки? | Она поливала цветы Тома | Том забыл его вчера | Она нашла его под ковриком
pairs
b Where are my keys?=Где мои ключи?
g There [is|are|have] a key on the wall.=На стене ключ. # Ключ один, значит there is.
h Look under the mat.|Look under the bed.|Look on the mat.
b I can't open my door.=Не могу открыть дверь.
@
w lamp=лампа; chair=стул; window=окно; shelf=полка; mirror=зеркало; carpet=ковёр; bed=кровать; sofa=диван; wardrobe=шкаф для одежды; pillow=подушка; clock=часы на стене; curtain=штора
pairs 0
l mirror
g It's dark. Turn on the [lamp|chair|carpet].=Темно. Включи лампу.
g I sleep in my [bed|wardrobe|window].=Я сплю в своей кровати.
hw chair|hair|share
l window
pairs 1
g What time is it? Look at the [clock|pillow|shelf].=Который час? Посмотри на часы.
g The books are on the [shelf|mirror|curtain].=Книги на полке.
hw shelf|self|shell
l curtain
t I hang my clothes in the [wardrobe].=Я вешаю одежду в шкаф. # Большой шкаф, в котором висит одежда.
@
a Anna: Hi, Tom. I'm at the supermarket. For dinner we have chicken and rice, but we don't have any tomatoes. I can buy fish too, it's cheap today. Do we need bread? Call me! = Привет, Том. Я в супермаркете. На ужин есть курица и рис, но нет помидоров. Могу купить и рыбу, сегодня она дешёвая. Хлеб нужен? Позвони мне!
? Где сейчас Анна? | В супермаркете | Дома на кухне | В ресторане
? Чего нет дома? | Помидоров | Риса | Курицы
? Что сегодня дёшево? | Рыба | Хлеб | Курица
? О чём она спрашивает? | Нужен ли хлеб | Когда ужин | Сколько стоит рыба
h I'd like some rice.|I'd like some ice.|I like rice.
h There isn't any milk.|There is some milk.|There isn't any meat.
d We need some bread.=Нам нужен хлеб.
g We don't have [any|some|a] tomatoes.=У нас нет помидоров. # Когда чего-то нет, говорят any.
b What do we have for dinner?=Что у нас на ужин?
@
r Каждый день | I work, she works | О том, что бывает обычно, говорят простым настоящим временем. После he, she, it у глагола появляется -s. | I get up at seven.=Я встаю в семь.; He gets up at nine.=Он встаёт в девять.; We don't work on Sunday.=В воскресенье мы не работаем.
g She [drinks|drink|drinking] coffee in the morning.=Утром она пьёт кофе. # После she нужна -s.
g I [get up|gets up|getting up] at seven.=Я встаю в семь.
f My brother [work>works|working|to work] in a bank.=Мой брат работает в банке. # Мой брат – это he, нужна -s.
b I don't eat breakfast.=Я не завтракаю.
g He [doesn't|don't|isn't] like tea.=Он не любит чай. # С he отрицание doesn't.
g [Do|Does|Are] you walk to work?=Ты ходишь на работу пешком?
b Does she live near here?=Она живёт рядом?
f Tom doesn't [has>have|having|had] a car.=У Тома нет машины. # После doesn't глагол без -s: have.
t My sister [goes] to bed at ten. (go)=Моя сестра ложится спать в десять. # После she к go добавляют -es.
b What time do you get up?=Во сколько ты встаёшь?
@
~ It is Saturday evening. Mia and Leo are {bored|скучающий}. = Субботний вечер. Мие и Лео скучно.
Leo: Let's play a {game|игра}! = Давай во что-нибудь поиграем!
Mia: OK. I think of a thing in this room. You ask me questions. = Хорошо. Я загадываю вещь в этой комнате. А ты задаёшь вопросы.
Leo? Is it big? | It is big? | Does it big? # В вопросе is стоит первым. = Она большая?
Mia: No, it's {small|маленький}. = Нет, маленькая.
Leo: Can I eat it? = Её можно съесть?
Mia: No! But you can {hear|слышать} it. = Нет! Но её можно услышать.
^Mia: It is on the table now. = Сейчас она на столе.
? Где лежит вещь? | На столе | Под столом | У стола
Leo: Is it a phone? = Это телефон?
Mia? Yes, it is! | Yes, you are! | Yes, it does! # Is it…? – Yes, it is. = Да!
~ Then the phone rings. It is a {pizza|пицца} man. = Тут звонит телефон. Это доставка пиццы.
Leo: Pizza? But we didn't {order|заказывать} pizza! = Пицца? Но мы не заказывали пиццу!
Mia: I did. It's a {surprise|сюрприз}! = Я заказала. Это сюрприз!
? Кто заказал пиццу? | Мия | Лео | Соседи
pairs
b Let's play a game!=Давай поиграем!
g Can I [eat|eats|to eat] it?=Её можно съесть? # После can глагол без to и без -s.
h It is on the table.|It is under the table.|It is on the tablet.
t I can't [hear] you. The music is too loud.=Я тебя не слышу. Музыка слишком громкая. # Это делают ушами.
`);
