'use strict';
// What makes one lesson unlike the other. Three things live here:
//   GAMES   short turns of play between the tasks of the practice, and
//           scenes for the talk, next to the parts of talk.js
//   Forms   the lessons that have a shape of their own: writing, reading, listening, sounds, a review and the last talk of a level. Their
//           material is in forms/<level>.js, made of team/course/*.txt by team/course/forms-js.cjs
//   mix     tasks made of our own checked sentences: put together, listen, write down
// All of it goes the way of the talk: a card on the screen, and for every answer of the student one line that says what the teacher does next.

// ---------- games and scenes ----------
// at: p in the practice, s in the talk; lv: the first and the last level; t, x: the card; en: how one can begin; say: the first line opens it, the
// others follow the answers. {topic} is today's rule or topic, {mend} the end of a talk. A line may be made by a function, when it needs the lesson.
// need: what has to be there. hush: what the teacher says is not written on the screen until it is over: it is to be heard
const MEND = 'say what was good, then put right the one or two mistakes that matter most (mark_mistake) and let the student say it right';
const JUST = 'put it right if it needs that, in one short sentence';
const wordsIn = (L, n) => mixed(L.pack.words.map(w => w.en)).slice(0, n);
const GAMES = {
  // ----- between the tasks -----
  snow: { at: 'p', lv: ['A1', 'C1'], t: 'Снежный ком', x: 'Рэй начинает фразу, ты повторяешь её и добавляешь пару слов. Потом снова Рэй. Фраза растёт, пока её можно запомнить.', en: [], say: [
    'a memory game: you say a short sentence {topic}, the student repeats it and adds a word or two, then you do the same. Explain it in one sentence, say your short sentence, and wait.',
    'repeat the whole sentence and add one small piece. Then it is their turn.', 'repeat all of it and add one more piece. Then it is their turn.', `say how long the sentence has become, and ${JUST}.`] },
  judge: { at: 'p', lv: ['A1', 'C1'], hush: true, need: L => falseOnes(L).length > 2, t: 'Верно или нет?', x: 'Рэй говорит фразу. Если всё верно, скажи right. Если есть ошибка, скажи wrong и поправь.', en: ['Right!', 'Wrong! It’s…'], say: L => {
    const q = falseOnes(L), ask = x => `say this sentence, just as it stands and without a hint in your voice: «${x.say}»`, was = x => x.ok ? 'it was right' : `it was wrong, the right one is «${x.right}»`;
    return [`a game for the ear: you say sentences, some of them have a mistake. Explain it in one sentence, then ${ask(q[0])} Wait.`, ...q.slice(1).map((x, i) => `tell them in a few words (${was(q[i])}). Then ${ask(x)} Wait.`), `tell them: ${was(q[q.length - 1])}. Say how many they have caught.`];
  } },
  flip: { at: 'p', lv: ['A1', 'B1'], t: 'Наоборот', x: 'Рэй говорит фразу, ты говоришь противоположное. Чем быстрее, тем веселее.', en: ['I love… – I hate…', 'She is… – She isn’t…'], say: [
    'a quick game: you say a short sentence {topic}, the student says the opposite of it. Give one example, then your first sentence, and wait.',
    ...Array(3).fill('one word of praise or the right version, then at once another short sentence to be turned round.'), 'react to the last one and say which was the funniest.'] },
  minute: { at: 'p', lv: ['A1', 'C1'], t: 'Кто больше?', x: 'Рэй называет тему. Назови как можно больше английских слов, можно вразнобой. Рэй считает.', en: [], say: [
    'a word game: give one narrow topic that suits today\'s lesson (things in a kitchen, words about weather, verbs of a working day) and ask for as many English words as they can say in one go. You count. Wait.',
    'say how many good words there were, add two they have not named, with their meaning. Now they give you a topic: ask for it.', 'name five words of their topic, one of them clearly does not belong there. Ask which one it is, and wait.', 'say whether it is right and go on.'] },
  odd: { at: 'p', lv: ['A1', 'C1'], t: 'Лишнее слово', x: 'Четыре слова, одно не подходит. Какое и почему? Верных ответов может быть несколько, если их можно объяснить.', en: ['… is the odd one, because…'], say: [
    'name four English words that suit the level, three of them clearly belong together. Ask which is the odd one out and why. Any answer with a good reason counts. Wait.',
    'say what you had in mind, accept a good reason of theirs. Then four more words, a little harder. Wait.', 'react to it. Now the student gives you four words: ask for them.', `find the odd one with a funny reason, and ${JUST}.`] },
  finish: { at: 'p', lv: ['A1', 'C1'], t: 'Закончи фразу', x: 'Рэй начинает, ты заканчиваешь. Можно правду, можно выдумку.', en: [], say: [
    'you begin a sentence {topic} and break it off in the middle; the student ends it as they like, truth or fancy. Say so in one sentence and give the first beginning. Wait.',
    ...Array(3).fill(`react to their ending like a friend, ${JUST}, and give another beginning, about another part of life.`), 'say which ending you liked best and why.'] },
  mood: { at: 'p', lv: ['A1', 'C1'], t: 'Одна фраза, три настроения', x: 'Скажи одну и ту же фразу радостно, удивлённо и сердито. Рэй угадает настроение.', en: [], say: L => [
    `a game with the voice: the sentence is «${ownPhrase(L)}». Say it once in a neutral way. The student says it in a mood of their own choice, happy, surprised or angry, without naming the mood. Wait.`,
    'guess the mood you have heard and say what in the voice told you so. Ask for the same sentence in another mood.', 'guess again. Then you say it in one strong mood, and the student guesses.', 'say whether it was right and praise one thing in how they speak.'] },
  dog: { at: 'p', lv: ['A2', 'C1'], t: 'О чём думает Макс', x: 'Макс – пёс, который крадёт еду. Рэй рассказывает, что происходит, ты говоришь мысли Макса.', en: ['I think…', 'I want…', 'Why does he…?'], say: [
    'you tell in one sentence what goes on in the kitchen of the Browns, the student is Max the dog and says aloud what he thinks, {topic} where it fits. Say so, tell the first scene, and wait.',
    'laugh or wonder at it, and tell what happens next, one sentence. Wait for the thought of Max.', 'react and make it worse for Max: Anna comes in. Wait for his thought.', `end the scene in one sentence, and ${JUST}.`] },
  mirror: { at: 'p', lv: ['A2', 'C1'], hush: true, t: 'Найди отличия', x: 'Рэй опишет комнату два раза. Во второй раз кое-что изменится. Что?', en: ['The first time it was…', 'Now there is…'], say: [
    'a game for the ear: describe a room in four short sentences with clear details (what is where, colours, how many). Say that you will describe it twice and that three things change. Then describe it again with three things changed. Ask what has changed, and wait.',
    'say which of the three they have found. If something is missing, say the sentence with it once more, both ways, and let them name it.', 'confirm it. Now the student describes a table or a room in three sentences: ask for it.', 'say it back with one thing changed and let them catch you.', `say that they are right or tell them what it was, and ${JUST}.`] },
  yesno: { at: 'p', lv: ['A1', 'C1'], t: 'Да или нет', x: 'Рэй загадал предмет. Задавай вопросы, на которые можно ответить «да» или «нет», и угадай.', en: ['Is it…?', 'Can you…?', 'Do you … it?'], say: [
    'a guessing game: you think of an everyday thing whose English word the student knows. They ask questions with yes or no for an answer. Say so and ask for the first question. Wait.',
    ...Array(4).fill('if the question was built wrong, say it right in passing. Answer with yes or no and one small hint, and ask for the next question. If they have guessed it, say so and let them think of a thing: then you ask.'), 'tell them what it was if it is still a secret, and name their best question.'] },
  three: { at: 'p', lv: ['A2', 'C1'], need: L => L.pack && L.pack.words.length > 4, t: 'История из трёх слов', x: 'Три слова урока и одна маленькая история. Чем страннее, тем лучше.', en: ['One day…', 'Suddenly…'], say: L => [
    `give the student three words of today: ${wordsIn(L, 3).join(', ')}. They make a tiny story of two or three sentences with all of them. Say so and wait.`, 'react to the story, ask what happened next, and wait.', `end it with a sentence of your own, and ${JUST}.`] },
  catchme: { at: 'p', lv: ['A2', 'C1'], hush: true, t: 'Поймай нелепость', x: 'Рэй рассказывает о своём дне. Где-то спрятана нелепость. Найди её и скажи, как на самом деле.', en: ['That can’t be right!', 'You can’t… , because…'], say: [
    'tell in four short sentences about a day of Tom Brown, with one thing that cannot be true (he swam to work in a taxi). Say before that they should catch it. Ask what was wrong, and wait.',
    'say whether they have caught it. Tell another one, and hide it better. Wait.', 'confirm it. Now the student tells you two or three sentences with something impossible: ask for them.', `catch it, and ${JUST}.`] },
  answerq: { at: 'p', lv: ['A1', 'C1'], t: 'Ответ есть, вопроса нет', x: 'Рэй даёт ответ, ты придумываешь к нему вопрос.', en: ['What…?', 'Where…?', 'How often…?'], say: [
    'you give an answer, the student finds a question that fits it. Example: «At seven.» – «When do you get up?» Say so, give the first answer {topic}, and wait.',
    ...Array(3).fill('if the question is built wrong, say it right and let it be said once more. If it is fine, answer it with a wink and give another answer, of another kind (a place, a reason, a number, a person).'), 'name their best question.'] },
  quickru: { at: 'p', lv: ['A1', 'C1'], need: L => lines(L).length > 4, t: 'Молния', x: 'Пять коротких фраз по-русски. Говори по-английски сразу, не раздумывая: мелкие ошибки не в счёт.', en: [], say: L => {
    const q = lines(L).slice(0, 5);
    return [`five quick translations by ear. Say so in one sentence, then say in Russian: «${q[0].ru}» Wait.`, ...q.slice(1).map((x, i) => `two words only: right, or the right version «${q[i].en}». At once the next one in Russian: «${x.ru}» Wait.`), `two words: right, or «${q[4].en}». Say how many went at once.`];
  } },
  grow: { at: 'p', lv: ['A1', 'C1'], t: 'Повтори в ритме', x: 'Фраза растёт с конца: повторяй за Рэем, с тем же ритмом и мелодией.', en: [], say: L => [
    `a game for the tongue: the sentence is «${ownPhrase(L)}». You build it from its end: first only the last word or two, the student repeats with the same rhythm. Say so and begin.`,
    'praise or show the sound that was not clear, then a longer end of the sentence. Wait.', 'the whole sentence at the speed of a native speaker. Wait.', 'say what sounds natural already. Then let them say it once more, about themselves, with one word changed.', 'react in a few words.'] },
  sorts: { at: 'p', lv: ['A1', 'B1'], t: 'Туда или сюда', x: 'Рэй называет слова, ты раскладываешь их по двум группам. Быстро!', en: [], say: [
    'a sorting game: choose two groups that fit today\'s lesson and that leave no doubt (a or an, one or many, was or were, he or they, before or after). Name the two groups, then the first two words, and wait.',
    'say whether it is right, then three more words at once. Wait.', 'say whether it is right, then ask for two words of their own for each group.', `react, and ${JUST}.`] },
  family: { at: 'p', lv: ['B1', 'C1'], t: 'Слово и его родня', x: 'Рэй говорит слово, ты – его родственников: decide, decision, decisive.', en: [], say: [
    'a game with families of words: decide – decision – decisive. Give a useful word that suits today\'s topic and ask for one or two words of its family. Wait.',
    ...Array(2).fill('say whether they exist, add one they may not know, and ask for a sentence with it.'), 'react, then give the last word, a harder one. Wait.', 'say its family and which of them is used most.'] },
  another: { at: 'p', lv: ['B1', 'C1'], t: 'Скажи иначе', x: 'Мысль та же, слова другие. Рэй говорит фразу и слово, которое должно в ней появиться.', en: [], say: [
    'you say a sentence and one word; the student says the same thing in another way with this word (It\'s too expensive for me. – afford – I can\'t afford it.). Give this example, then the first real one {topic}. Wait.',
    ...Array(2).fill('say whether the meaning is the same and give the most natural version. Then one more sentence with its word. Wait.'), 'give the most natural version and say why people prefer it.'] },
  tone: { at: 'p', lv: ['B1', 'C1'], t: 'Другу и начальнику', x: 'Одна просьба, два тона. Сначала как другу, потом как человеку, которого почти не знаешь.', en: ['Can you…?', 'I was wondering if…'], say: [
    'the student asks for the same thing twice, first a friend, then someone they hardly know. Give the situation (borrow an umbrella, change the time of a meeting) and wait for the friend\'s version.',
    'answer as the friend in a few words. Now the same to somebody they hardly know. Wait.', 'say which words made it polite and give one phrase people really use. Then they refuse a request of yours, politely: ask for something odd.', 'react to the refusal and say how polite it was.'] },
  what: { at: 'p', lv: ['A1', 'B2'], t: 'Что ты скажешь?', x: 'Рэй описывает ситуацию, ты говоришь одну подходящую фразу.', en: ['Sorry, …', 'Excuse me, …', 'Congratulations!'], say: [
    'you describe a moment of everyday life in one sentence (somebody steps on your foot, a friend has got a job, the soup is cold); the student says one phrase that people say then. Give the first one and wait.',
    ...Array(3).fill('say how natural it is, give the phrase most people use, and then the next moment, quite another one. Wait.'), 'name the phrase that is worth remembering.'] },
  relay: { at: 'p', lv: ['A2', 'C1'], hush: true, t: 'Испорченный телефон', x: 'Рэй передаёт сообщение от Анны. Послушай и перескажи его Тому, ничего не потеряв.', en: ['Anna says that…', 'She wants you to…'], say: [
    'you are on the phone: say a message from Anna for Tom in three short sentences with one time, one place and one thing to buy. Say it once at a normal speed. The student passes it on to Tom, in their own words. Wait.',
    'as Tom, ask about the detail that was lost or mixed up, or thank them if all was there. Wait.', 'as Tom, give an answer for Anna in two sentences, with an excuse. The student passes it on. Wait.', `step out of the role, say whether everything has arrived, and ${JUST}.`] },
  rank: { at: 'p', lv: ['A2', 'C1'], t: 'Что важнее?', x: 'Рэй называет четыре вещи. Поставь их по порядку и объясни первую и последнюю.', en: ['The most important is…', 'I don’t need… because…'], say: [
    'name four things for a funny situation (a night in the forest, a week without a phone, the first day at work). The student puts them in order and explains the first and the last. Wait.',
    'disagree with one of the places, with a reason, and ask them to convince you.', `give in or not, with a smile, and ${JUST}.`] },

  // ----- the talk -----
  interp: { at: 's', lv: ['A1', 'C1'], t: 'Ты переводчик', x: 'Том говорит только по-английски, бабушка Нина – только по-русски. Они разговаривают через тебя.', en: ['She says…', 'He wants to know…'], say: [
    'the student is an interpreter. You play Tom Brown, who speaks only English, and Nina, a grandmother from Russia, who speaks only Russian. Say so in one sentence, then as Tom say one or two short sentences to Nina {topic}, and wait for the Russian.',
    'as Nina answer in Russian in one or two short sentences and ask Tom something back. Wait for the English.', 'as Tom answer in English and ask a question. Wait for the Russian.', 'as Nina answer in Russian, with some humour. Wait for the English.', 'as Tom thank the interpreter, step out of the roles. {mend}.'] },
  alibi: { at: 's', lv: ['A2', 'C1'], t: 'Кто съел пиццу?', x: 'Со стола Браунов исчезла пицца. Рэй ведёт допрос, а ты – подозреваемый. Стой на своём.', en: ['I was…', 'It wasn’t me!', 'I saw…'], say: [
    'you are a detective, very serious about a stolen pizza; the student is a suspect. Say so in one sentence and ask where they were yesterday at eight in the evening. Wait.',
    'write that down aloud and ask for a detail: who was with them, what they did, what they ate. Wait.', 'tell of something odd that a neighbour has seen, and ask them to explain it. Wait.', 'find something in their words that does not fit together, and ask about it. Wait.', 'give your verdict with a twist (it was Max the dog), step out of the role. {mend}.'] },
  sell: { at: 's', lv: ['A2', 'C1'], t: 'Продай мне это', x: 'Выбери вещь рядом с собой и продай её Рэю. Рэй – очень трудный покупатель.', en: ['You need this, because…', 'It’s the best…', 'Only today…'], say: [
    'the student takes a thing near them and sells it to you; you are a difficult customer. Say so and ask what they have for you. Wait.', 'doubt it: why would anybody need that? Wait.', 'say that you have seen a better one next door. Wait.', 'bargain about the price. Wait.', 'buy it or not, in one funny sentence, and step out of the role. {mend}.'] },
  back: { at: 's', lv: ['A2', 'C1'], t: 'Верните деньги', x: 'Вещь сломалась на второй день. Ты в магазине, за прилавком – Рэй, и чек Рэю не нравится.', en: ['I bought this…', 'It doesn’t…', 'I’d like my money back.'], say: [
    'you are a shop assistant who does not like to give money back; the student brings a thing that has broken. Say so in one sentence and greet the customer. Wait.', 'ask what exactly is wrong and when it began. Wait.', 'suspect that they dropped it. Wait.', 'offer something that is not what they want. Wait.', 'agree at last, step out of the role. {mend}.'] },
  luck: { at: 's', lv: ['A2', 'C1'], t: 'К счастью, к несчастью', x: 'Рассказываем историю по очереди: одна фраза начинается с Fortunately, следующая – с Unfortunately.', en: ['Fortunately, …', 'Unfortunately, …'], say: [
    'a story told in turns: every sentence begins with Fortunately or Unfortunately, by turns. Begin: somebody won a holiday on an island. Give the first Unfortunately and wait for their Fortunately.', ...Array(3).fill('go on with the next Unfortunately, one sentence that makes it worse in a funny way. Wait.'), 'end the story happily in one sentence. {mend}.'] },
  chain: { at: 's', lv: ['A1', 'C1'], t: 'История по очереди', x: 'Одна фраза твоя, одна Рэя. Что получится, не знает никто.', en: ['One morning…', 'Then…', 'Suddenly…'], say: [
    'you make up a story in turns, one sentence each. Let the student choose who it is about, a person or an animal. Wait.', 'begin the story with one sentence that promises something, {topic} where it fits. Wait for theirs.', ...Array(3).fill('one sentence that turns the story in a way nobody expects. Wait for theirs.'), 'say that they have the last sentence. Wait.', 'give the story a title. {mend}.'] },
  retell: { at: 's', lv: ['A1', 'C1'], hush: true, t: 'Послушай и перескажи', x: 'Рэй расскажет короткую историю один раз. Перескажи её своими словами.', en: ['It’s about…', 'First…', 'In the end…'], say: [
    'tell a short story with a twist in five simple sentences that suit the level, {topic} where it fits. It is only heard, not seen. Then ask the student to tell it in their own words. Wait.', 'ask about the detail that was left out. Wait.', 'ask how it could have ended otherwise. Wait.', '{mend}.'] },
  famous: { at: 's', lv: ['A2', 'C1'], t: 'Интервью со звездой', x: 'Ты – знаменитость. Кто именно, решаешь ты. Рэй ведёт передачу и задаёт неудобные вопросы.', en: ['I’ve always…', 'My fans…', 'No comment!'], say: [
    'you host a show, the student is a star: of the stage, of sport, of anything. Welcome them and ask who they are and what they are famous for. Wait.', 'ask how it all began. Wait.', 'ask about a rumour, a harmless and silly one. Wait.', 'ask what an ordinary Monday of a star is like. Wait.', 'thank the star, step out of the role. {mend}.'] },
  expert: { at: 's', lv: ['B1', 'C1'], t: 'Эксперт по ерунде', x: 'Ты – лучший в мире специалист по пропавшим носкам. Отвечай журналисту так, будто всё это очень серьёзно.', en: ['Studies show that…', 'In my experience…', 'Most people don’t realise that…'], say: [
    'a serious radio interview: the student is the leading expert on lost socks, or on another silly thing they like better. Introduce them and ask the first question. Wait.', 'ask for the most surprising result of their work. Wait.', 'quote a rival who says that it is all nonsense. Wait.', 'ask what listeners should do tonight. Wait.', 'thank the expert, step out of the role. {mend}.'] },
  island: { at: 's', lv: ['A2', 'C1'], t: 'Необитаемый остров', x: 'Лодка тонет. Можно взять только три вещи, и надо договориться с Рэем, какие.', en: ['We need…', 'If we take…', 'What about…?'], say: [
    'you are both in a sinking boat near an empty island; you may take three things and have to agree. Say so, name one useless thing you want to take, and ask what they would take. Wait.', 'defend your useless thing with a reason. Wait.', 'accept one of theirs, ask how it helps on the first night. Wait.', 'one place is left: suggest something, and let them decide. Wait.', 'say how you both live there after a month, in one sentence. {mend}.'] },
  peace: { at: 's', lv: ['B1', 'C1'], t: 'Помири их', x: 'Том снова опоздал к ужину, Анна сердится. Они не разговаривают друг с другом, только с тобой.', en: ['She feels…', 'He didn’t mean to…', 'Why don’t you…?'], say: [
    'you play Tom and Anna Brown in turn, who do not speak to each other; the student makes peace. Say so, begin as Anna: what has happened and why she is angry. Wait.', 'as Tom: a weak excuse, and what hurts him. Wait.', 'as Anna: ask what exactly Tom has said. Wait.', 'as Tom: ask for advice. Wait.', 'both make peace in one funny sentence, step out of the roles. {mend}.'] },
  guide: { at: 's', lv: ['A1', 'C1'], t: 'Экскурсия', x: 'Рэй впервые в твоём городе. Проведи экскурсию на три остановки.', en: ['This is…', 'On the left you can see…', 'You should try…'], say: [
    'you are a tourist in the student\'s own town, the student is your guide. Say so and ask where the tour begins. Wait.', 'wonder at it and ask a tourist\'s question about this place. Wait.', 'say that you are hungry, and ask where people of the town eat. Wait.', 'ask for the last stop, a place that is in no guidebook. Wait.', 'thank the guide and say what you will tell at home, step out of the role. {mend}.'] },
  future: { at: 's', lv: ['A2', 'C1'], t: 'Десять лет спустя', x: 'Вы с Рэем встретились через десять лет. Расскажи, как всё сложилось.', en: ['I live in…', 'I’ve become…', 'I still…'], say: [
    'you two meet by chance ten years from now. Be glad to see them and ask where they live and what they do. Wait.', 'react like an old friend and ask what has changed most. Wait.', 'tell in one sentence something absurd that has become of you. Ask what they gave up and what they kept. Wait.', 'ask what they would say to themselves of today. Wait.', '{mend}.'] },
  excuse: { at: 's', lv: ['A2', 'C1'], t: 'Лучшее оправдание', x: 'Ты опаздываешь на два часа, и Рэй не верит ни одному слову. Чем невероятнее, тем лучше.', en: ['You won’t believe it, but…', 'It wasn’t my fault!'], say: [
    'you wait for the student, they are two hours late. Ask, a little hurt, what has happened this time. Wait.', 'do not believe it: find a hole in the story. Wait.', 'ask for a witness. Wait.', 'now you have to explain why you forgot the tickets: do it badly and let them question you. Wait.', 'give in, make peace. {mend}.'] },
  doctor: { at: 's', lv: ['A2', 'C1'], t: 'Странный доктор', x: 'У тебя болит палец, а доктор Рэй спрашивает совсем о другом. Объясни, что случилось, и получи совет.', en: ['It hurts when…', 'I’ve had it since…', 'Do I really have to…?'], say: [
    'you are a kind, very odd doctor; the student has a small harmless complaint of their choice. Ask what is wrong. Wait.', 'ask two questions, one sensible and one absurd (do you speak with plants?). Wait.', 'give a silly prescription, nothing about real medicines, and let them protest. Wait.', 'change it into a sensible everyday advice such as sleep or a walk. Wait.', 'say goodbye as the doctor, step out of the role. {mend}.'] },
  house: { at: 's', lv: ['A1', 'B2'], t: 'Квартира мечты', x: 'Рэй сдаёт квартиру и хвалит её изо всех сил. Расспроси, что с ней не так.', en: ['Is there…?', 'How much…?', 'What’s wrong with…?'], say: [
    'you rent out a flat and praise it too much; the student calls and asks questions. Say so in one sentence, praise it, and ask what they would like to know. Wait.', 'answer honestly in a way that sounds like praise (the kitchen is very cosy: you can touch all its walls). Wait.', 'the same with the next question. Wait.', 'ask whether they take it. Wait.', 'react, step out of the role. {mend}.'] },
  news: { at: 's', lv: ['B1', 'C1'], t: 'Горячие новости', x: 'Ты в прямом эфире. Рэй прочитает заголовок, а что случилось, расскажешь ты.', en: ['Good evening.', 'It all began when…', 'Witnesses say…'], say: [
    'you are in the studio, the student is a reporter on the spot. Read a harmless, funny headline (Cow stops traffic for five hours) and ask what is going on. Wait.', 'ask what witnesses say. Wait.', 'ask what the police or the mayor will do. Wait.', 'the connection is bad: ask for all of it again in two sentences. Wait.', 'thank the reporter, step out of the role. {mend}.'] },
  rules: { at: 's', lv: ['A2', 'C1'], t: 'Своя страна', x: 'У тебя есть собственная страна. Придумай ей название и три закона, а Рэй захочет туда переехать.', en: ['Everybody must…', 'You can’t…', 'We have…'], say: [
    'the student rules a country of their own. Ask for its name and its first law. Wait.', 'say that you would like to move there, and ask what is forbidden. Wait.', 'break a law by accident and ask what happens to you now. Wait.', 'ask for the national holiday and how it is kept. Wait.', 'decide whether you stay. {mend}.'] },
  swapday: { at: 's', lv: ['B1', 'C1'], t: 'Если бы на день…', x: 'На один день можно поменяться местами с кем угодно. С кем и что будет?', en: ['I’d swap with…', 'First I would…', 'It would be strange to…'], say: [
    'ask with whom the student would change places for one day, a person, living or not, or an animal. Wait.', 'ask what they would do in the first hour. Wait.', 'ask what the other one would think of the student\'s own day. Wait.', 'say with whom you would swap, in one sentence, and ask what they would warn you about. Wait.', '{mend}.'] },
  photo: { at: 's', lv: ['A1', 'C1'], t: 'Фото из телефона', x: 'Найди в телефоне фото, которое тебе нравится, и опиши его так, чтобы Рэй его увидел.', en: ['In this photo…', 'On the left…', 'It was…'], say: [
    'you cannot see the photo: the student chooses one and describes it, who, where and what is going on. Give them a moment and wait.', 'say how you picture it, with one detail that is only your guess, and ask whether it is so. Wait.', 'ask what happened just before or right after it. Wait.', 'ask why they have kept it. Wait.', '{mend}.'] },
  order: { at: 's', lv: ['A1', 'B2'], t: 'Ужин с Томом', x: 'Рэй – официант, Том хочет заказать всё сразу, а денег у вас двадцать евро. Закажи ужин на двоих.', en: ['Could we have…?', 'How much is…?', 'Without…, please.'], say: [
    'you are a waiter; the student orders dinner for themselves and for Tom, who wants everything, and they have twenty euros. Greet them, name three dishes with prices, and wait.', 'as the waiter say that one of the dishes is over, and recommend an expensive one. Wait.', 'as Tom ask for two desserts. Wait.', 'bring the bill, with a mistake in it. Wait.', 'put it right, step out of the role. {mend}.'] },
  half: { at: 's', lv: ['B1', 'C1'], t: 'Минута за, минута против', x: 'Сначала защищай мысль, а по сигналу Рэя начни спорить с самим собой.', en: ['On the one hand…', 'Then again…', 'What I said before…'], say: [
    'give a light everyday statement {topic}. The student speaks for it; when you say Switch, they speak against it. Say so and let them begin. Wait.', 'say only: Switch! Wait.', 'say which side was stronger and ask what they really think. Wait.', 'add one argument that nobody has named, and ask for an answer to it. Wait.', '{mend}.'] },
  lost: { at: 's', lv: ['A1', 'B1'], t: 'Бюро находок', x: 'Твоя вещь осталась в автобусе. Опиши её, а Рэй поищет на полке.', en: ['It’s…', 'It has…', 'It’s made of…'], say: [
    'you work at a lost property office, the student has lost a thing on a bus. Ask what it is. Wait.', 'say that you have three of them, and ask what theirs looks like. Wait.', 'show the wrong one, describe it, and ask whether it is theirs. Wait.', 'ask what is inside it or on it, to be sure. Wait.', 'give it back with a surprise, step out of the role. {mend}.'] },
  plan: { at: 's', lv: ['A2', 'C1'], t: 'Идеальный день за 20 евро', x: 'Спланируйте с Рэем целый день вдвоём. Денег мало, идей много, а Рэй боится высоты и не любит музеи.', en: ['Let’s…', 'We could…', 'How about…?'], say: [
    'you two plan a day in the student\'s town for twenty euros. You are afraid of heights and do not like museums. Say so and ask how the day begins. Wait.', 'like it, but find a small problem. Wait.', 'offer an idea that is far too expensive, and let them talk you out of it. Wait.', 'ask how the day ends. Wait.', 'say the whole plan in two sentences. {mend}.'] }
};
// a phrase of the lesson that can be said in many ways
const ownPhrase = L => { const x = lines(L).find(y => y.en.split(' ').length > 3 && y.en.split(' ').length < 10); return x ? x.en : (L.lesson.say || [])[0] || 'I will see you tomorrow.'; };
// Our own checked sentences of this lesson, in an order that stays the same as long as the lesson lasts
function lines(L) {
  if (L.own && L.own.key === L.lesson.key && L.own.list.length) return L.own.list;
  const b = typeof bankOf === 'function' && topicOf(L.lesson.key) && BANK[L.lesson.level] ? bankOf(L.lesson.key).list : [];
  L.own = { key: L.lesson.key, list: mixed(b.filter(x => !/^[–-]/.test(x.a) && !x.o[0].includes('–') && saidWith(x).split(' ').length > 2).map(x => ({ x, en: saidWith(x), ru: x.ru }))) };
  return L.own.list;
}
// four sentences, two or three of them with a mistake that can be heard
function falseOnes(L) {
  if (L.falses) return L.falses;
  const all = lines(L), bad = all.filter(y => slipsOf(y.x).length).slice(0, 2), good = all.filter(y => !bad.includes(y)).slice(0, 2);
  return bad.length && good.length ? (L.falses = mixed([...bad.map(y => ({ say: saidWith(y.x, slipsOf(y.x)[0]), right: y.en })), ...good.map(y => ({ say: y.en, ok: true }))])) : [];
}

// ---------- which of them, and when ----------
const Acts = {
  // the parts of talk.js and the scenes of here are one pool for the talk; the games go between the tasks
  of: id => id.startsWith('f:') ? null : TALKS[id] || GAMES[id] || null,
  fits(L, id) {
    const x = this.of(id), lv = LADDER.indexOf(S.level === 'A0' ? 'A0' : L.lesson.level), from = LADDER.indexOf(x.lv[0]), to = LADDER.indexOf(x.lv[1]);
    // a beginner from zero takes what is meant for A1 only when talk.js says so
    return lv >= from && lv <= to && (!x.if || x.if(L)) && (!x.need || x.need(L));
  },
  // The order goes round from lesson to lesson: what was played yesterday comes back when all the others have been there
  deck(L, at) {
    const k = 'deck' + at, all = [...(at === 's' ? Object.keys(TALKS) : []), ...Object.keys(GAMES).filter(id => GAMES[id].at === at)];
    if (L[k]) return L[k];
    // a mixed order that is the same for everybody, begun at another place each time
    const list = all.map((id, i) => [id, (i * 7919 + 13) % 101]).sort((a, b) => a[1] - b[1]).map(x => x[0]), n = S.history.filter(h => !h.trial).length * 3 % list.length;
    const r = [...list.slice(n), ...list.slice(0, n)], last = id => TALKS[id] && TALKS[id].last;
    return L[k] = [...r.filter(id => !last(id)), ...r.filter(last)];
  },
  pick(L, at) {
    const list = this.deck(L, at).filter(id => this.fits(L, id));
    return list.find(id => !L.bits.includes(id)) || (at === 's' ? list.find(id => this.of(id).more && L.bits.filter(x => x === id).length < 2) : '') || '';
  },
  // what the teacher does after so many answers. r: the part comes for the second time
  steps(L, id, r) {
    if (L.says && L.says.id === id && L.says.r === r) return L.says.list;
    const f = id.startsWith('f:') ? Form.act(L, id.slice(2)) : null, x = f || this.of(id), topic = L.lesson.rule ? 'with today\'s rule' : `close to today's topic, «${L.lesson.t}»`;
    if (!x) return [];
    const list = (typeof x.say === 'function' ? x.say(L, r) : x.say).map(y => y.replaceAll('{topic}', topic).replaceAll('{mend}', MEND));
    L.says = { id, r, list };
    return list;
  },
  card(L, id, r) {
    const f = id.startsWith('f:') ? Form.act(L, id.slice(2)) : null, x = f || this.of(id), m = r ? x.more : null, en = typeof x.en === 'function' ? x.en(L) : x.en || [];
    return { k: 'talk', id, title: m ? m[0] : x.t, x: m ? m[1] : x.x, en, hush: !!x.hush, game: x.at === 'p', ...(f ? { text: f.text, own: false, form: true } : {}) };
  },
  // Between the tasks: a game after every four of them, as long as there is time to play it to its end
  due(L) {
    if (L.trial || L.stage !== 'practice' || L.lesson.form || !L.pack) return false;
    const at = L.bit && L.bit.stage === 'practice' ? L.bit.at : L.stepAt, n = L.taskLog.filter(it => it.k === 'task' && it.at > at && (answered(it) || it.left)).length;
    return n >= 4 && stepEnd(L) - L.elapsed / 60000 > 2.6 && !!this.pick(L, 'p');
  },
  // the part that is open: what comes after the coming answer. Nothing when it is over
  beat(L) {
    const p = L.bit;
    if (!p || p.stage !== L.stage || L.stage === 'speaking' && !L.lesson.form) return null;
    const last = L.boards.filter(x => x.k !== 'fix' && x.k !== 'map').pop();
    if (last !== p.it) return null;
    const step = talkStep(L, nth(L, p.at));
    return step ? { say: `This is «${p.it.title}»: ${step}`, short: step } : null;
  },
  // ---------- tasks of our own sentences ----------
  // The practice is no longer the same row of tasks every time: some are put together, heard or written down, and two of a kind do not follow each other
  mix(L) {
    if (L.trial || L.mixed || L.lesson.form || !L.pack) return;
    L.mixed = true;
    const had = new Set(L.tasks.map(t => norm(/_{2,}/.test(t.p) ? t.p.replace(/_{2,}/, t.a).replace(/ \([^)]*\)$/, '') : t.a || ''))), pool = lines(L).filter(y => !had.has(norm(y.en))), can = pool.map(y => [y, kindsOf(y.x, true)]), used = new Set();
    const take = (n, kind, f) => { const out = []; for (const [y, k] of can) { if (out.length === n) break; if (used.has(y) || kind && !k.includes(kind)) continue; const t = f(y); if (t) { used.add(y); out.push(t); } } return out; };
    const more = [
      ...take(2, 'build', y => { const w = y.en.replace(/[.!?]$/, '').split(' ').map((x, i) => i ? x : /^I\b/.test(x) || NAMES_UP.test(x) ? x : lowFirst(x)); let m = mixed(w); if (m.join() === w.join()) m = [...w].reverse(); return { k: 'order', p: m.join(' / '), o: [], a: y.en, h: '' , ru: '' }; }),
      ...take(1, 'ear', y => ({ k: 'dictate', p: 'Послушай и напиши, что слышишь.', o: [], a: y.en, say: y.en, h: '' })),
      ...take(2, '', y => { const no = mixed(pool.filter(z => z !== y && z.ru !== y.ru)).slice(0, 2); return no.length < 2 ? null : { k: 'heard', p: 'Послушай. Что это значит?', o: mixed([y, ...no]).map(z => z.ru), a: y.ru, say: y.en, h: '' }; })];
    // what has not been on the screen yet is laid anew; a task keeps its number once it has been seen
    const free = L.tasks.map((t, i) => i).filter(i => !L.taskCards[i + 1] && !L.tasks[i].review && !L.tasks[i].th), bag = [...free.map(i => L.tasks[i]), ...more], out = [];
    const open = t => /answer|write/.test(t.k);
    let left = [...bag.filter(t => !open(t)), ...bag.filter(open)];
    // the easy ones first, the open ones at the end, and never two of a kind
    left = left.filter(t => t.nw).concat(woven(left.filter(t => !t.nw && !open(t)), more), left.filter(t => !t.nw && open(t)));
    while (left.length) { const i = Math.max(0, left.findIndex(t => !out.length || t.k !== out[out.length - 1].k)); out.push(...left.splice(i, 1)); }
    const list = L.tasks.slice();
    free.forEach((i, n) => { list[i] = out[n]; });
    L.tasks = [...list, ...out.slice(free.length)];
  },
  // Is a line of the teacher only for the ear: the phrase of a task that is still open, or a story that has not been told to its end
  mute(L, e, t) {
    if (!L || e.r === 's') return false;
    const it = L.on, now = !e.at || !!t && !t.done;
    if (isTask(it) && it.say && !answered(it)) return now || e.at >= it.at;
    if (L.quietAt) return now || e.at >= L.quietAt;
    const p = L.bit;
    return !!(p && p.it.hush && L.on === p.it && talkStep(L, nth(L, p.at) + 1) && (now || e.at >= p.at));
  }
};
const NAMES_UP = /^(?:Tom|Anna|Mia|Max|Joe|Nina|Mr|Mrs|Ms|London|Moscow|Russia|English|Russian|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/;
// the new ones stand among the old ones, not in a heap
function woven(list, more) {
  const a = list.filter(t => !more.includes(t)), b = list.filter(t => more.includes(t)), out = [], gap = Math.max(1, Math.round(a.length / (b.length + 1)));
  a.forEach((t, i) => { out.push(t); if ((i + 1) % gap === 0 && b.length) out.push(b.shift()); });
  return [...out, ...b];
}
