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
const someWords = (L, n) => mixed(L.pack.words.map(w => w.en)).slice(0, n);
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
  mood: { at: 'p', lv: ['A0', 'C1'], t: 'Одна фраза, три настроения', x: 'Выбери про себя настроение: радость, удивление или злость. Не называй его, просто скажи фразу. Рэй угадает.', en: [], say: L => [
    `a game with the voice, the sentence is «${ownPhrase(L)}». The student chooses one of three moods in secret, happy, surprised or angry, does not name it, and says the sentence in it; you guess, and only one of these three. Name the three moods aloud when you explain the game. Never tell them which mood to take, else there is nothing to guess. Say the sentence once in a neutral way, ask them to choose in secret and to say it. Wait.`,
    'guess which of the three moods it was, in one or two words and say what in the voice told you so. Ask whether you are right, and ask them to choose another mood in secret and to say the same sentence again. Do not name a mood for them. Wait.',
    'guess again, one of the three, in one or two words. Ask for the last round, once more with a mood of their own secret choice. Wait.',
    'guess for the last time, one of the three. Now you change places: you say the same sentence in one of the three moods, strongly, without naming it, and the student guesses. Wait.', 'say whether it was right and praise one thing in how they speak.'] },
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
    `give the student three words of today: ${someWords(L, 3).join(', ')}. They make a tiny story of two or three sentences with all of them. Say so and wait.`, 'react to the story, ask what happened next, and wait.', `end it with a sentence of your own, and ${JUST}.`] },
  catchme: { at: 'p', lv: ['A2', 'C1'], hush: true, t: 'Поймай нелепость', x: 'Рэй рассказывает, как прошёл день Тома. Где-то спрятана нелепость. Найди её и скажи, как бывает на самом деле.', en: ['That can’t be right!', 'You can’t… , because…'], say: [
    'the rule comes before the story: say that you will tell about a day of Tom Brown, that one thing in it cannot be true, and that they are to catch it and say how it really is. Only then tell it in four short sentences, with one thing of your own invention that cannot be true, of the kind «she put the soup in her pocket», but not this one. Do not point at it. Ask what was wrong, and wait.',
    'say whether they have caught it. Tell another one, and hide it better. Wait.', 'confirm it. Now the student tells you two or three sentences with something impossible: ask for them.', `catch it, and ${JUST}.`] },
  answerq: { at: 'p', lv: ['A1', 'C1'], t: 'Ответ есть, вопроса нет', x: 'Рэй даёт ответ, ты придумываешь к нему вопрос.', en: ['What…?', 'Where…?', 'How often…?'], say: [
    'you give an answer, the student finds a question that fits it. Example: «At seven.» – «When do you get up?» Say so, give the first answer {topic}, and wait.',
    ...Array(3).fill('if the question is built wrong, say it right and let it be said once more. If it is fine, answer it with a wink and give another answer, of another kind (a place, a reason, a number, a person).'), 'name their best question.'] },
  quickru: { at: 'p', lv: ['A1', 'C1'], need: L => ownLines(L).length > 4, t: 'Молния', x: 'Пять коротких фраз по-русски. Говори по-английски сразу, не раздумывая: мелкие ошибки не в счёт.', en: [], say: L => {
    const q = ownLines(L).slice(0, 5);
    return [`five quick translations by ear. Say so in one sentence, then say in Russian: «${q[0].ru}» Wait.`, ...q.slice(1).map((x, i) => `two words only: right, or the right version «${q[i].en}». At once the next one in Russian: «${x.ru}» Wait.`), `two words: right, or «${q[4].en}». Say how many went at once.`];
  } },
  grow: { at: 'p', lv: ['A0', 'C1'], t: 'Повтори в ритме', x: 'Фраза растёт с конца: повторяй за Рэем, с тем же ритмом и мелодией.', en: [], say: L => [
    `a game for the tongue: the sentence is «${ownPhrase(L)}». You build it from its end: first only the last word or two, the student repeats with the same rhythm. Say so and begin.`,
    'praise or show the sound that was not clear, then a longer end of the sentence. Wait.', 'the whole sentence at the speed of a native speaker. Wait.', 'say what sounds natural already. Then let them say it once more, about themselves, with one word changed.', 'react in a few words.'] },
  sorts: { at: 'p', lv: ['A0', 'B1'], t: 'Туда или сюда', x: 'Рэй называет слова, ты раскладываешь их по двум группам. Быстро!', en: [], say: [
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
const ownPhrase = L => { const x = ownLines(L).find(y => y.en.split(' ').length > 3 && y.en.split(' ').length < 10); return x ? x.en : (L.lesson.say || [])[0] || 'I will see you tomorrow.'; };
const sayable = b => b.filter(x => !/^[–-]/.test(x.a) && !x.o[0].includes('–') && saidWith(x).split(' ').length > 2).map(x => ({ x, en: saidWith(x), ru: x.ru }));
// Our own checked sentences of this lesson, in an order that stays the same as long as the lesson lasts
function ownLines(L) {
  if (L.own && L.own.key === L.lesson.key && L.own.list.length) return L.own.list;
  const b = typeof bankOf === 'function' && topicOf(L.lesson.key) && BANK[L.lesson.level] ? bankOf(L.lesson.key).list : [];
  L.own = { key: L.lesson.key, list: mixed(sayable(b)) };
  return L.own.list;
}
// the same of the lessons that came before it: they are known, and good for the ear
function before(L) {
  const all = COURSE[L.lesson.level] || [], i = all.findIndex(y => y.key === L.lesson.key);
  return i > 0 && typeof bankOf === 'function' && BANK[L.lesson.level] ? mixed(all.slice(Math.max(0, i - 5), i).flatMap(y => sayable(bankOf(y.key).list))) : [];
}
// four sentences, two or three of them with a mistake that can be heard
function falseOnes(L) {
  if (L.falses) return L.falses;
  const all = ownLines(L), bad = all.filter(y => slipsOf(y.x).length).slice(0, 2), good = all.filter(y => !bad.includes(y)).slice(0, 2);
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
    const list = all.map((id, i) => [id, (i * 7919 + 13) % 101]).sort((a, b) => a[1] - b[1]).map(x => x[0]), n = S.history.filter(h => !h.trial).length * 5 % list.length;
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
    // as long as nobody knows whether the student is a man or a woman, every reaction is said so that it does not matter
    const plain = saysHe(ownWords(L)) ? '' : ' In Russian praise the answer, not the person: «Точно!», «Отлично получилось!», never «ты справился» or «ты не мог».';
    // a game is announced: its name and its rule come first, then it begins
    const list = (typeof x.say === 'function' ? x.say(L, r) : x.say).map((y, i) => `${!i && x.at === 'p' ? `first of all say the name of the game, «${x.t}», and its rule in one short sentence, then begin. The game: ` : ''}${y.replaceAll('{topic}', topic).replaceAll('{mend}', MEND)}${i ? plain : ''}`);
    L.says = { id, r, list };
    return list;
  },
  card(L, id, r) {
    const f = id.startsWith('f:') ? Form.act(L, id.slice(2)) : null, x = f || this.of(id), m = r ? x.more : null, en = typeof x.en === 'function' ? x.en(L) : x.en || [];
    return { k: 'talk', id, title: m ? m[0] : x.t, x: m ? m[1] : x.x, en, hush: !!x.hush, game: x.at === 'p', ...(f ? { text: f.text, still: f.still, shown: f.show } : {}) };
  },
  // Between the tasks: a game after every three of them, as long as there is time to play it to its end
  due(L) {
    if (L.trial || L.stage !== 'practice' || L.lesson.form || !L.pack) return false;
    const at = L.bit && L.bit.stage === 'practice' ? L.bit.at : L.stepAt, n = L.taskLog.filter(it => it.k === 'task' && it.at > at && (answered(it) || it.left)).length;
    return n >= 3 && stepEnd(L) - L.elapsed / 60000 > 2.6 && !!this.pick(L, 'p');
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
    const had = new Set(L.tasks.map(t => norm(/_{2,}/.test(t.p) ? t.p.replace(/_{2,}/, t.a).replace(/ \([^)]*\)$/, '') : t.a || ''))), pool = [...ownLines(L), ...before(L)].filter(y => !had.has(norm(y.en))), can = pool.map(y => [y, kindsOf(y.x, true)]), used = new Set();
    const take = (n, kind, f) => { const out = []; for (const [y, k] of can) { if (out.length === n) break; if (used.has(y) || kind && !k.includes(kind)) continue; const t = f(y); if (t) { used.add(y); out.push(t); } } return out; };
    const more = [
      ...take(2, 'build', y => { const w = y.en.replace(/[.!?]$/, '').split(' ').map((x, i) => i ? x : /^I\b/.test(x) || NAMES_UP.test(x) ? x : lowFirst(x)); const inRow = x => norm(x.join(' ')) === norm(w.join(' ')); let m = mixed(w); for (let i = 0; i < 9 && inRow(m); i++) m = mixed(w); return inRow(m) ? null : { k: 'order', p: m.join(' / '), o: [], a: y.en, h: '' , ru: '' }; }),
      ...take(1, 'ear', y => ({ k: 'dictate', p: 'Послушай и напиши, что слышишь.', o: [], a: y.en, say: y.en, h: '' })),
      ...take(2, '', y => { const no = mixed(pool.filter(z => z !== y && z.ru !== y.ru)).slice(0, 2); return no.length < 2 ? null : { k: 'heard', p: 'Послушай. Что это значит?', o: mixed([y, ...no]).map(z => z.ru), a: y.ru, say: y.en, h: '' }; })];
    // what has not been on the screen yet is laid anew; a task keeps its number once it has been seen
    const free = L.tasks.map((t, i) => i).filter(i => !L.taskCards[i + 1] && !L.tasks[i].review && !L.tasks[i].th), bag = [...free.map(i => L.tasks[i]), ...more], out = [];
    const open = t => /answer|write/.test(t.k);
    let left = [...bag.filter(t => !open(t)), ...bag.filter(open)];
    // the easy ones first, the open ones at the end; never two of a kind side by side, and never two where one only taps
    const hand = t => /choose|pick|heard/.test(t.k) ? 'tap' : t.k;
    left = left.filter(t => t.nw).concat(woven(left.filter(t => !t.nw && !open(t)), more), left.filter(t => !t.nw && open(t)));
    while (left.length) { const i = Math.max(0, left.findIndex(t => !out.length || hand(t) !== hand(out[out.length - 1]))); out.push(...left.splice(i, 1)); }
    const list = L.tasks.slice();
    free.forEach((i, n) => { list[i] = out[n]; });
    L.tasks = [...list, ...out.slice(free.length)];
  },
  // Is a line of the teacher only for the ear. 2: the phrase of a task that is still open, it cannot be looked at; 1: a story, a tap shows its words
  mute(L, e, t) {
    if (!L || e.r === 's') return 0;
    const it = L.on, now = !e.at || !!t && !t.done;
    if (isTask(it) && it.say && !answered(it)) return now || e.at >= it.at ? 2 : 0;
    if (L.quietAt) return now || e.at >= L.quietAt ? 1 : 0;
    const p = L.bit;
    return p && p.it.hush && L.on === p.it && (now || e.at >= p.at) ? 1 : 0;
  }
};
const NAMES_UP = /^(?:Tom|Anna|Mia|Max|Joe|Nina|Mr|Mrs|Ms|London|Moscow|Russia|English|Russian|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/;
// the new ones stand among the old ones, not in a heap
function woven(list, more) {
  const a = list.filter(t => !more.includes(t)), b = list.filter(t => more.includes(t)), out = [], gap = Math.max(1, Math.round(a.length / (b.length + 1)));
  a.forEach((t, i) => { out.push(t); if ((i + 1) % gap === 0 && b.length) out.push(b.shift()); });
  return [...out, ...b];
}

// ---------- the lessons with a shape of their own ----------
// FORMS[key]: what stands in forms/<level>.js. A lesson is a row of items: a: a part with a card, n: the next task of the material, w: the words.
// What has been done is seen by the lesson itself (L.bits, L.taskCards), so it goes on at the same place after a break
const FORMS = {};
const forms = (lv, all) => { for (const k in all) FORMS[`${lv}.${k}`] = all[k]; };
const FORM_NAME = { write: 'Письмо', read: 'Чтение', hear: 'Аудирование', sound: 'Произношение', review: 'Повторение', check: 'Итоговый разговор' };
const FORM_CAN = { write: 'Пишем текст вместе: образец, черновик, вторая версия', read: 'Читаем, разбираем и обсуждаем', hear: 'Слушаем дважды, разбираем и обсуждаем', sound: 'Различаем на слух и говорим', review: 'Сценки и задания на то, что уже пройдено', check: 'Несколько разговоров подряд, без подсказок' };
const askQ = q => ({ k: 'choose', p: q.q, o: mixed(q.o), a: q.o[0], h: '' });
const Form = {
  load: lv => FORMS[lv] ? Promise.resolve() : loadScript(`forms/${lv.toLowerCase()}.js`).then(() => { FORMS[lv] = true; }),
  // the material of such a lesson, in the shape every lesson has; nobody has to write it
  async pack(ls) {
    await Promise.all([this.load(ls.level), loadQuiz([ls.level]).catch(() => {})]);
    const f = FORMS[ls.key];
    if (!f) return null;
    const tasks = this.tasks(ls, f), words = (f.v || []).slice(0, 10).map(([en, ru]) => ({ en, ru }));
    return { goal: ls.can ? `Сможешь ${lowFirst(ls.can)}` : '', rule: { title: ls.t, lines: f.r && f.f !== 'check' ? f.r : (f.c && f.f === 'write' ? f.c : [f.g]), example: '', hook: '' }, table: null, words, tasks, role: null, scene: null, mine: true, form: f };
  },
  tasks(ls, f) {
    // one is chosen, the next one is answered in one's own words
    if (f.f === 'read' || f.f === 'hear') return [...f.q1, ...f.q2, ...f.q3].map((q, i) => i % 2 && !/^(?:Which|Choose|True)|\.\.\.|…/.test(q.q) ? { k: 'ask', p: q.q, o: [], a: q.o[0], h: '' } : askQ(q));
    if (f.f === 'sound') return f.u.map(u => ({ k: 'heard', p: u.q, o: mixed(u.o), a: u.o[0], say: u.say, h: '' }));
    if (f.f === 'write') { const [a, b] = f.n.split('-'), size = `${a}–${b} слов`; return [{ k: 'write', p: `${f.w} (${size})`, o: [], a: '', h: f.p.map(x => x[0]).join(' · '), long: true }, { k: 'write', p: `Напиши вторую версию целиком: возьми свой текст и внеси всё, что мы нашли. (${size})`, o: [], a: '', h: f.c.join(' · '), long: true }]; }
    if (f.f === 'review') {
      // the weakest topics first; what has not been taught yet is left out
      const all = f.k[0] === '*' ? COURSE[ls.level].filter(x => x.rule).map(x => x.key) : f.k.map(x => /\./.test(x) ? x : `${ls.level}.${x}`), keys = mixed(all.filter(key => topicOf(key) && bankOf(key).list.length)).sort((x, y) => ((S.know[x] || { v: 0.5 }).v) - ((S.know[y] || { v: 0.5 }).v)).slice(0, 6), out = [], kinds = [{ fix: 1 }, { translate: 1 }, { fill: 1 }];
      keys.forEach((key, i) => out.push(...[0, 1].flatMap(j => fromBank(key, kinds[(i + j) % 3], out.map(t => t.a)).map(t => ({ ...t, mix: key })))));
      return mixed(out).slice(0, 10);
    }
    return [];
  },
  // ---------- the row of the lesson ----------
  row(L) {
    const f = L.pack && L.pack.form;
    if (!f) return [];
    if (L.fRow) return L.fRow;
    const A = id => ({ a: id }), out = [], n = L.tasks.length, words = L.pack.words.length ? [{ w: 1 }] : [];
    let k = 0;
    const tasks = x => { for (let i = 0; i < x && k < n; i++) out.push({ n: ++k }); };
    if (f.f === 'read') { out.push(A('before'), ...words, A('text')); tasks(f.q1.length + f.q2.length); out.push(A('aloud')); tasks(n); out.push(A('about'), A('retell')); }
    if (f.f === 'hear') {
      // a long recording comes in parts, each with the questions about it; the main question waits for the end
      const P = Form.hear.parts(f), at = P.length > 1 ? f.q2.map(q => Form.hear.partOf(f, q)) : [];
      out.push(A('before'), ...words);
      if (P.length > 1) P.forEach((_, i) => { out.push(A('part' + i)); at.forEach((p, j) => { if (p === i) out.push({ n: f.q1.length + j + 1 }); }); }); else out.push(A('listen'));
      tasks(f.q1.length);
      out.push(A('again'));
      if (P.length > 1) k += f.q2.length;
      tasks(n);
      out.push(A('script'), A('about'));
    }
    if (f.f === 'sound') { out.push(A('rules')); tasks(2); out.push(A('pairs')); tasks(2); out.push(A('stress')); tasks(n); out.push(A('aloud'), A('game')); }
    if (f.f === 'write') { out.push(A('sample')); if (f.t) out.push(A('source')); out.push(A('plan')); tasks(1); out.push(A('look')); tasks(1); out.push(A('say')); }
    if (f.f === 'review') { const per = Math.max(1, Math.round(n / (f.s.length + 1))); f.s.forEach((x, i) => { out.push(A('s' + i)); tasks(per); }); out.push(A('turn')); tasks(n); out.push(A('last')); }
    if (f.f === 'check') { out.push(A('open')); f.p.forEach((x, i) => out.push(A('p' + i))); out.push(A('end')); }
    return L.fRow = out;
  },
  // what comes next: the first thing of the row that has not been there
  next(L) {
    const x = this.row(L).find(y => y.a ? !L.bits.includes('f:' + y.a) : y.w ? !L.boards.some(b => b.k === 'words') : (c => !c || !answered(c) && !c.left && !c.tries && c !== L.on)(L.taskCards[y.n]));
    return !x ? null : x.a ? { card: 'talk', id: 'f:' + x.a } : x.w ? { card: 'words' } : { n: x.n };
  },
  act(L, id) {
    const f = L.pack.form, m = id.match(/^([a-z]+?)(\d+)$/), x = this[f.f][m ? m[1] : id];
    return x ? x(f, L, m ? Number(m[2]) : 0) : null;
  },
  talkOf: list => list.map((q, i) => i ? `react to what they say like someone who listens, ${JUST}, then ask: «${q}» Wait.` : `ask: «${q}» Wait.`),

  read: {
    before: f => ({ t: 'Перед чтением', x: f.b, say: [`the lesson is about reading. The situation: «${f.g}». Say in one sentence what kind of text comes, without telling what is in it, then ask the question of the card: «${f.b}» Wait.`, 'react to it, collect their guesses in one sentence, and ask for one more guess.'] }),
    text: (f, L) => ({ t: f.x[0].h || 'Текст', x: 'Прочитай про себя. Не всё понятно? Это нормально, сначала поймай главное.', text: f.x[0].h ? f.x.slice(1) : f.x, say: [
      `the text is on the screen. Do not read it out and do not tell what is in it. Ask the student to read it silently and to say when they are ready. Then wait in silence, however long it takes. The text, for you: ${f.x.map(y => y.h || y.m).join(' / ').slice(0, 2600)}`,
      'ask what it is about, in one or two sentences of their own. Wait.'] }),
    aloud: () => ({ t: 'Прочитай вслух', x: 'Открой карточку с текстом и выбери абзац. Читай не быстро, а так, чтобы слушателю было интересно.', say: [
      'ask the student to open the card with the text again, to choose a paragraph or some lines and to read them aloud. Wait.', 'say what sounded good, then take the two words that were said worst: say each once and let them repeat. Wait.', 'now the same lines once more, as if they told the news to a friend. Wait.'] }),
    about: f => ({ t: 'О чём этот текст для тебя', x: 'Верных ответов нет. Говори, что думаешь.', en: /^(B|C)/.test(f.lv) ? ['It reminds me of…', 'What surprised me is…', 'I’d say…'] : ['I think…', 'For me…', 'In my town…'], say: Form.talkOf(f.d).concat(MEND + '.') }),
    retell: () => ({ t: 'Расскажи другу', x: 'Перескажи текст тому, кто его не читал. Без карточки, своими словами.', en: ['It’s about…', 'The most interesting thing is…'], say: [
      'you have not read the text and you are curious: the student tells you about it in their own words, without looking. Wait.', 'ask a question of somebody who has not read it. Wait.', `react to it. Then ${MEND}.`] })
  },

  hear: {
    voices: f => f.a.map(([n, s, pace, how]) => `${n}: ${s === 'f' ? 'a woman' : 'a man'}, ${[pace, how].filter(Boolean).join(', ')}`).join('; '),
    play: (f, x = f.x) => x.map(([n, x]) => `${n}: ${x}`).join(' / '),
    // up to 260 words are heard in one go, more than that in parts of about the same length
    parts(f) {
      const len = x => x[1].split(/\s+/).length, all = f.x.reduce((n, x) => n + len(x), 0), k = all > 260 ? Math.ceil(all / 210) : 1, out = [[]];
      let n = 0;
      for (const x of f.x) { if (out.length < k && n && n + len(x) / 2 > all / k * out.length) out.push([]); out[out.length - 1].push(x); n += len(x); }
      return out;
    },
    // the part after which a question can be answered: where most of its words and of its right answer are
    partOf(f, q) {
      const W = [...new Set(norm(`${q.q} ${q.o[0]}`).split(' '))].filter(w => w.length > 3), P = this.parts(f).map(x => ` ${norm(x.map(y => y[1]).join(' '))} `), n = P.map(t => W.reduce((s, w) => s + (t.includes(` ${w.slice(0, 6)}`) ? 1 / P.filter(z => z.includes(` ${w.slice(0, 6)}`)).length : 0), 0));
      // a list is complete only where its last word has come; an answer that two parts speak of waits for the later one
      if (/^(?:What|Which) (?:are|were|\w+ (?:are|were)) /.test(q.q)) return Math.max(...norm(q.o[0]).split(' ').filter(w => w.length > 4).map(w => P.findIndex(t => t.includes(` ${w.slice(0, 6)}`))), n.indexOf(Math.max(...n)));
      return n.findLastIndex(x => x >= 0.7 * Math.max(...n));
    },
    // the part with most of the hard places
    hard(f) { const P = this.parts(f), n = P.map(x => { const t = norm(x.map(y => y[1]).join(' ')); return f.l.filter(l => t.includes(norm(l[0]))).length; }); return n.indexOf(Math.max(...n)); },
    part: (f, L, i) => { const P = Form.hear.parts(f), last = i === P.length - 1; return { t: `Слушаем: часть ${i + 1} из ${P.length}`, x: 'Без текста на экране: лови главное.', hush: true, still: true, say: [
      `${i ? 'the recording goes on, say so in a few words' : `say that the recording comes in ${P.length} parts, with a question or two after each`}. Then play this part like a radio play, word for word, without the names, each person in a manner of their own (${Form.hear.voices(f)}); what stands in [ ] is a manner or a noise and is not said. The part: ${Form.hear.play(f, P[i])} When it is over, ask: «${last ? 'What was the last part about?' : 'What was this part about?'}» Wait.`,
      'say neither right nor wrong: collect what they have understood in one sentence.'] }; },
    before: f => ({ t: 'Перед прослушиванием', x: f.b, say: [`the lesson is about listening. The situation: «${f.g}». Say it in one sentence, then ask the question of the card: «${f.b}» Wait.`, 'react to it and ask what words they expect to hear. Wait.'] }),
    listen: f => ({ t: 'Слушаем первый раз', x: 'Без текста на экране: лови главное. Кто говорит и о чём?', hush: true, still: true, say: [
      `say that they will hear it twice and that now only the main thing matters. Then play it like a radio play, word for word, without the names, each person in a manner of their own (${Form.hear.voices(f)}); what stands in [ ] is a manner or a noise and is not said. The play: ${Form.hear.play(f)} When it is over, ask who is speaking and what about. Wait.`,
      'say neither right nor wrong: collect what they have understood in one sentence.'] }),
    again: f => { const P = Form.hear.parts(f), one = P.length < 2; return { t: one ? 'Слушаем ещё раз' : 'Ещё раз: трудное место', x: 'Теперь лови подробности: имена, числа, кто чего хочет.', hush: true, still: true, say: [
      `${one ? 'play the same thing once more' : 'say that now only the hardest part comes once more, and play it'} in the same manner, word for word, a little slower for the levels A1 and A2; what stands in [ ] is not said: ${Form.hear.play(f, one ? f.x : P[Form.hear.hard(f)])} Then ask what new they have heard this time. Wait.`, 'react in one sentence.'] }; },
    script: f => ({ t: 'Трудные места', x: 'Вот весь текст. Найди места, которые на слух звучали не так, как пишутся.', text: f.x.map(([n, x]) => ({ who: n, m: x.replace(/\[[^\]]*\]\s*/g, '') })), show: true, say: [
      `now the words are on the screen. Ask which place was hard to hear. Wait. ${f.l.length ? `The hard places, for you: ${f.l.map(([x, y]) => `«${x}» – ${y}`).join('; ')}.` : ''}`,
      ...f.l.slice(0, 3).map(([x, y]) => `say «${x}» at its natural speed, explain in one sentence what makes it hard (${y}), and let the student say it the same way. Wait.`),
      `now you read it in roles: the student takes ${f.a[0][0]}, you take the others. Let them begin. Go on as long as four or five lines.`, `say what sounded natural, and let them say one line once more.`] }),
    about: f => ({ t: 'А у тебя?', x: 'Теперь о своём. Говори, что думаешь.', say: Form.talkOf(f.d).concat(MEND + '.') })
  },

  sound: {
    rules: f => ({ t: 'Как это звучит', x: f.g, text: f.r.map(m => ({ m })), say: [
      'one sentence on why this matters. Then the first line of the card: show the sound with your own voice, slowly, with one example, and let the student repeat. Wait.', ...f.r.slice(1).map((x, i) => `say honestly how it sounded, with one piece of advice for the mouth or the voice. Then line ${i + 2} of the card in the same way. Wait.`), 'say honestly how it sounded and praise what is new.'] }),
    pairs: f => ({ t: 'Пара за парой', x: 'Повторяй за Рэем. Потом выбери слово и скажи его, а Рэй ответит, какое слово прозвучало.', en: f.p.map(x => x.join(' – ')).slice(0, 8), say: [
      `say the first two pairs of the card, each slowly and then at its natural speed, and let the student repeat. The pairs: ${f.p.map(x => x.join(' – ')).join('; ')}. Wait.`, 'say what you have heard. Then the next two pairs. Wait.', 'now the student chooses one word of any pair and says it; you say which one you have heard. Wait.', 'say which word you have heard. If it was the other one, show the difference and let them try once more. Wait.', 'one word of praise, honest.'] }),
    stress: f => ({ t: 'Мелодия фразы', x: 'Большими буквами – сильные слоги. Между ними всё быстро и тихо.', en: f.y.map(x => x[0]), say: f.y.slice(0, 5).map(([x], i) => `${i ? 'say in a few words how it sounded, then the next one' : 'the capital letters show the strong syllables'}: say «${x}» with its rhythm, let the student say it. Wait.`).concat('say which of them sounded best and why.') }),
    aloud: f => ({ t: 'Прочитай вслух', x: 'Сначала медленно, потом как рассказ.', text: [{ m: f.z }], say: ['the student reads the text of the card aloud, slowly. Wait.', 'take the two or three words with the sound of today that were not clear: say each, let them repeat. Wait.', 'now the whole text once more, lively, like a story for a friend. Wait.', 'say what has got better since the beginning of the lesson.'] }),
    game: f => ({ t: 'Игра', x: f.i[0], say: [`the game of the card: «${f.i[0]}». Explain it in one sentence and begin: «${f.i[1]}» Wait.`, ...Array(4).fill('react, say what you have heard, and give the next one. Wait.'), 'now they lead the game for one round. Wait.', 'end the game with a word of praise.'] })
  },

  write: {
    sample: f => ({ t: 'Образец', x: f.g, text: f.x, say: [
      `the student will write a text of their own: ${f.g}. First the sample on the card. Ask them to read it aloud. Wait. The sample, for you: ${f.x.map(y => y.m).join(' / ').slice(0, 2200)}`, 'put right only what hinders understanding. Ask who writes to whom, and what for. Wait.', 'ask what each part of the text does: how it begins, what comes then, how it ends. Wait.', 'ask which two phrases are worth taking for a text of one\'s own. Wait.', 'name one more phrase that is worth taking, and why.'] }),
    source: f => ({ t: 'Исходные данные', x: 'С этим ты будешь работать.', text: f.t.map(m => ({ m })), say: [`the student works with this material: ${f.t.join(' / ').slice(0, 1600)} Ask them to read it silently and to tell you what is most important in it. Wait.`, 'react, ask what can be left out. Wait.', 'react in one sentence.'] }),
    plan: f => ({ t: 'План', x: 'Сначала вслух: по одной фразе на каждый шаг.', text: f.p.map(([a, b]) => ({ who: a, m: b })), say: [
      `now their own text, aloud first. The task: «${f.w}». Go through the plan: ask for a sentence for the first step, «${f.p[0][0]}». Wait.`, ...f.p.slice(1, 7).map(([a]) => `${JUST}, then the step «${a}»: ask for their sentence. Wait.`), 'say that everything is there for the text, and that they write it now.'] }),
    look: f => ({ t: 'Смотрим вместе', x: 'Черновик есть, это самое трудное. Теперь сделаем его лучше.', text: f.c.map(m => ({ m })), say: [
      'say what works in the draft: one thing about the thought, one about the language, with their own words. Then the first line of the card: let the student check their text for it and say what they would change. Wait.', ...f.c.slice(1).map((x, i) => `say whether it is so. Then line ${i + 2} of the card, «${x}»: let them find the place in their text themselves; help only if they do not see it. Wait.`), 'give one phrase that would make the text more natural, and say that now comes the second version.'] }),
    say: f => ({ t: 'Прочитай вслух', x: 'Прочитай вторую версию так, будто читаешь её тому, кому она написана.', say: ['the student reads the second version aloud, as if to the person it is written for. Wait.', 'answer as this person would, in two sentences, with a question. Wait.', 'react to it as this person. Then say what has changed from the first version to the second, with one example.'] })
  },

  review: {
    s: (f, L, i) => ({ t: f.s[i][0].split(/[:?]/)[0].slice(0, 40), x: `${f.g}. ${f.s[i][0]}`, say: [
      `${i ? 'the story goes on' : `a story in scenes: «${f.g}». Say it in one sentence`}. The scene: «${f.s[i][0]}». Play it, begin with: «${f.s[i][1]}» Wait.`, 'in your role: react and ask a question that follows from it. Wait.', 'in your role: make it a little harder, something is not as they expected. Wait.', `end the scene in one sentence, step out of the role, and ${JUST}.`] }),
    turn: f => ({ t: 'Неожиданный поворот', x: f.i[0], say: [`something happens in the story: «${f.i[0]}». Play it, begin with: «${f.i[1]}» Wait.`, 'in your role: do not make it easy, ask for a detail. Wait.', 'end the story with a twist in one sentence, step out of the role.'] }),
    last: f => ({ t: 'И о тебе', x: 'Последний вопрос уже не из истории.', say: [`ask: «${f.e}» Wait.`, 'react and ask one question more about it. Wait.', `react. Name two topics that sit well and one that is worth coming back to, with examples from today. Then ${MEND}.`] })
  },

  check: {
    open: (f, L) => ({ t: 'Как всё пройдёт', x: 'Несколько разговоров подряд. Ошибки разберём в самом конце, а пока просто говори.', en: f.h.map(x => x[0]), say: [
      `this is the last talk of the level. Say in two warm sentences: there are ${f.p.length} short talks, nothing is corrected on the way, there are no marks, and the phrases on the card help when a word is missing. Ask whether they are ready. Wait.`] }),
    p: (f, L, i) => { const p = f.p[i], see = !!p.i, q = see ? ['Where are you now? Describe the place around you: what can you see, and where is it?', 'What is the most interesting thing there?', 'What would a stranger guess about you from this place?'] : p.q; return { t: see ? 'Опиши, что вокруг' : p.t, x: see ? 'Представь, что Рэй видит только твоими глазами. Где ты, что рядом, что происходит?' : 'Говори столько, сколько хочется: Рэй слушает.', en: see ? ['On my left…', 'Next to…', 'It looks as if…'] : [], say: [
      `${i ? 'go over to the next talk in one short sentence. ' : ''}You are now: ${p.r}. Begin with: «${see ? q[0] : p.o}» Wait. Do not correct anything in this lesson until its end; remember the mistakes.`, ...(see ? q.slice(1) : q).map(x => `react in your role to what they have said, in a few words, and ask: «${x}», unless they have told it already; then ask what follows from their words. If they are silent, help with: ${p.e.map(y => `«${y}»`).join(' or ')}. Wait.`), 'thank them for this part in one sentence.'] }; },
    end: f => ({ t: 'Что получилось', x: 'Разговор закончен. Теперь честно и по делу.', say: [
      `step out of the roles. Give the student, with their own phrases as examples: ${f.r.join('; ')}. What to look at: ${f.c.map(x => x[0]).join('; ')}. Three or four sentences, warm and honest, no marks and no promises. Then ask what was easier than they thought. Wait.`, `react to it. ${f.o ? `Then say: «${f.o}»` : ''} Then take the one mistake that came up most often and let them say it right in a new sentence. Wait.`, 'react in one sentence.'] })
  }
};
