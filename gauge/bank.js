'use strict';
// The test of the level: what is asked in it, and how the level comes out of the answers. The page and the server have this one file
// (server: build.py), so the level that the page shows is the one that the server writes down.
// Five parts: grammar and words, reading, listening, writing, speech. The first three are counted here, the other two are heard and read by the
// model, which gives a level for them.

// Grammar (g) and words (v). The first option is the right one, and it is the only one also for somebody who does not read Russian. The key after
// it: the lesson that teaches it. Twenty-four on a level, so a second test is another one
const G_USE = {
  A1: `g|My parents ___ at home now.|are|is|am|be|A1.be
g|___ your brother speak English?|Does|Do|Is|Has|A1.ps-q
g|She ___ to work by bus every day.|goes|go|going|is go|A1.ps-s
g|There ___ a big park near our house.|is|are|has|have|A1.there
g|Look! It ___ again.|is raining|rains|rain|raining|A1.pc
g|Whose bag is this? – It’s ___.|Anna’s|Anna|of Anna|Annas|A1.poss
g|I ___ at home yesterday evening.|was|am|were|be|A1.was
v|I usually have ___ at eight in the morning.|breakfast|dinner|lunch|evening|A1.time
v|It’s very cold today. Put on your ___.|coat|sandals|sunglasses|swimsuit|A1.clothes
v|My mother’s sister is my ___.|aunt|uncle|cousin|daughter|A1.family
v|I’m thirsty. Can I have some ___, please?|water|bread|cheese|soap|A1.cafe
v|The shop is closed now. It ___ at nine tomorrow.|opens|arrives|begins|wakes|A1.time
g|My brother ___ coffee. He only drinks tea.|doesn’t drink|don’t drink|isn’t drink|not drinks|A1.ps-not
g|___ do you live? – In a small flat near the park.|Where|When|Who|Why|A1.ps-q
g|I can ___ very well, but I can’t dance.|sing|to sing|singing|sings|A1.can
g|These are my friends. Do you know ___?|them|they|their|theirs|A1.obj
g|We ___ to the cinema last Saturday.|went|go|goed|gone|A1.irr
g|Is there ___ milk in the fridge?|any|many|a|few|A1.some
g|A train is ___ than a bike.|faster|fast|fastest|more fast|A1.comp
v|Saturday and Sunday are the ___.|weekend|holiday|week|month|A1.week
v|My ___ is big: I have three brothers and two sisters.|family|flat|table|class|A1.family
v|Can you open the ___, please? It’s hot in here.|window|floor|wall|chair|A1.imper
v|It’s late and I’m tired. I want to go to ___.|bed|table|shower|sofa|A1.want
v|He works in a restaurant. He’s a ___.|cook|doctor|teacher|pilot|A1.job`,
  A2: `g|We ___ a great film last night.|saw|see|have seen|seen|A2.past
g|My new flat is ___ than the old one.|bigger|big|biggest|more big|A1.comp
g|I ___ TV when you called.|was watching|watch|am watching|have watched|A2.past-both
g|You ___ wear a uniform here. It’s your choice.|don’t have to|mustn’t|can’t|haven’t|A2.must
g|Look at those dark clouds! It ___ rain.|is going to|will be|goes to|is|A2.pred
g|She has lived in Rome ___ three years.|for|since|during|from|A2.since
g|How ___ does it cost to fly to Madrid?|much|many|long|few|A1.much
v|Excuse me, how can I ___ to the station?|get|arrive|reach|visit|A1.way
v|I forgot my keys, so I had to ___ for my husband.|wait|expect|attend|stay|A2.story
v|I like these shoes. Can I ___ them on? I’m not sure about the size.|try|take|wear|test|A2.return
v|The bus was late, so I ___ the beginning of the film.|missed|lost|passed|failed|A2.film
v|Don’t forget to ___ the lights when you leave.|turn off|put off|get off|take off|A2.phrasal
g|Have you ever ___ sushi?|eaten|ate|eat|eating|A2.perf
g|This is the ___ restaurant in the whole city.|best|better|good|most good|A2.super
g|It’s cold in here. – Wait, I ___ the window for you.|will close|close|closed|closing|A2.will
g|If it ___ tomorrow, we’ll stay at home.|rains|will rain|rained|is rain|A2.cond1
g|The soup is ___ hot to eat. Let’s wait a bit.|too|enough|very|so|A2.enough
g|She speaks English very ___.|well|good|nice|fluent|A2.adv
g|I enjoy ___ in the sea.|swimming|swim|to swim|swam|A2.doing
v|I can’t find my keys. Can you help me ___ for them?|look|see|find|watch|A2.report
v|Our plane was late, so we sat at the ___ for three hours.|airport|station|hotel|museum|A2.airport
v|I’d like to ___ a table for two for tonight, please.|book|buy|keep|rent|A2.meet
v|I have a terrible toothache. I must see a ___.|dentist|lawyer|waiter|driver|A2.clinic
v|My sister and I ___ on very well. We never argue.|get|go|take|make|A2.met`,
  B1: `g|I ___ him since we were at school.|have known|know|knew|am knowing|A2.since
g|If I ___ more time, I would learn to play the piano.|had|have|would have|will have|B1.cond2
g|The letter ___ yesterday.|was sent|sent|is sent|has sent|B1.passive
g|She asked me where I ___.|lived|did live|do live|living|B1.rep-q
g|I’m really looking forward to ___ you.|seeing|see|saw|be seeing|B1.ger-inf
g|That’s the man ___ car was stolen.|whose|who|which|who’s|B1.rel
g|I ___ smoke, but I stopped last year.|used to|use to|was used to|am used to|B1.habit
v|The film was so ___ that I fell asleep.|boring|bored|exciting|interested|B1.ed-ing
v|Can you ___ me a favour?|do|make|give|help|B1.colloc
v|We’ve ___ out of milk. Could you buy some?|run|gone|come|got|B1.phrasal
v|I can’t ___ to buy a new car this year. It’s too expensive.|afford|spend|pay|cost|B1.money
v|She ___ down a good job offer because she didn’t want to move.|turned|put|let|broke|B1.phrasal
g|When I got to the station, the train ___, so I took the next one.|had left|has left|leaves|is leaving|B1.past-perf
g|I ___ for this company since 2019.|have been working|am working|work|was working|B1.perf-cont
g|He isn’t answering the phone. He ___ be asleep.|must|can|has|ought|B1.deduct
g|It was ___ a good book that I read it in one night.|such|so|very|too|B1.so-such
g|You like jazz, ___ you?|don’t|aren’t|isn’t|haven’t|B1.tags
g|I wish I ___ how to cook. I eat out every day.|knew|know|will know|have known|B1.wish
g|The doctor told me ___ more water.|to drink|drink|drinking|that drink|B1.rep-to
v|He’s very ___: he always says what he really thinks.|honest|shy|lazy|generous|B1.people
v|The traffic was very ___, so we arrived an hour late.|heavy|strong|large|thick|B1.colloc
v|If the coat doesn’t fit, take it back to the shop and get a ___.|refund|salary|fine|loan|B1.complain
v|I’m trying to ___ up smoking, but it isn’t easy.|give|stop|leave|finish|B1.habits
v|She has a lot of ___: she has worked in five countries.|experience|experiment|exercise|expression|B1.interview`,
  B2: `g|If you ___ me earlier, I would have helped you.|had told|told|would have told|have told|B2.cond3
g|By the time we arrived, the film ___.|had already started|has already started|already starts|will already start|B2.narr
g|I’d rather ___ at home tonight.|stay|to stay|staying|stayed|B2.rather
g|He denied ___ the window.|breaking|to break|break|to breaking|B2.rep-verbs
g|You ___ have seen Anna here yesterday. She’s been abroad since May.|can’t|needn’t|didn’t|daren’t|B2.must-have
g|I wish I ___ so much at lunch. I feel sick now.|hadn’t eaten|didn’t eat|haven’t eaten|wouldn’t eat|B2.wish
g|___ the rain, we enjoyed the walk.|Despite|Although|However|Even though|B2.contrast
v|The meeting has been ___ until next Monday.|put off|put out|taken off|called up|B2.phrasal
v|The new law will come into ___ in January.|force|power|act|work|B2.justice
v|I’m afraid I can’t ___ up with this noise any longer.|put|get|hold|make|B2.phrasal
v|Sales have risen ___ this year: they’ve almost doubled.|sharply|hardly|slightly|deeply|B2.data
v|He ___ the impression of being very confident.|gives|does|takes|brings|B2.impress
g|By this time next year I ___ my degree.|will have finished|have finished|had finished|am finishing|B2.fut-perf
g|He ___ to be one of the richest people in the country.|is said|says|is saying|said|B2.said-to
g|I need to ___ before the wedding.|have my hair cut|have my hair cutting|get cut my hair|have my hair to cut|B2.have-done
g|If she had studied medicine, she ___ a doctor now.|would be|would have been|will be|had been|B2.mixed
g|I’m not used to ___ up so early.|getting|get|got|be getting|B2.get-used
g|___ I like most about this city is its parks.|What|That|Which|It|B2.what-i
g|She suggested ___ a taxi.|taking|to take|take|us to take|B2.rep-verbs
v|When you plan the trip, take the weather into ___.|account|mind|view|thought|B2.risk
v|The company made a huge ___ last year and gave everyone a bonus.|profit|benefit|advantage|salary|B2.startup
v|I’m sorry I broke your cup. I did it by ___.|accident|purpose|fault|reason|B2.argue
v|The new manager is easy to talk to. She’s very ___.|approachable|stubborn|distant|demanding|B2.impress
v|Scientists have ___ out several experiments to check the theory.|carried|brought|held|given|B2.science`,
  C1: `g|Not until I got home ___ that I had lost my keys.|did I realise|I realised|I did realise|had I realised|C1.inversion
g|___ I known about the delay, I would have taken a later train.|Had|If|Should|Were|C1.no-if
g|It’s essential that every visitor ___ a badge.|wear|wearing|wore|to wear|C1.subj
g|___ the report, she sent it to her manager.|Having finished|Finished|Being finished|Have finished|C1.participle
g|What ___ me most was his honesty.|struck|it struck|struck to|was struck|C1.cleft
g|He talks as though he ___ the owner, but he’s only a guest.|were|be|being|would|C1.unreal
g|She’s bound ___ the truth sooner or later.|to find out|finding out|find out|that she finds out|C1.modals
v|His argument doesn’t ___ water: the facts prove him wrong.|hold|keep|take|bear|C1.idioms
v|The evidence is far from ___: more research is needed.|conclusive|concluded|conclusion|exclusive|C1.research
v|She has a ___ for remembering names: she never forgets one.|knack|trick|habit|hold|C1.colloc
v|The company is trying to ___ the damage caused by the scandal.|mitigate|migrate|litigate|imitate|C1.crisis
v|I’d take his promises with a ___ of salt.|pinch|glass|spoon|piece|C1.idioms
g|Rarely ___ such a moving speech.|have I heard|I have heard|I heard|heard I|C1.inversion
g|___ it not been for your help, we would have failed.|Had|If|Was|Should|C1.no-if
g|The manager insisted that he ___ the room at once.|leave|leaving|to leave|be leave|C1.subj
g|I don’t mind ___ what to do, as long as it’s done politely.|being told|to be told|be told|having told|C1.having
g|It was only when she spoke ___ I recognised her.|that|what|which|and|C1.cleft
g|There’s nothing to do here today, so you ___ as well take the day off.|might|should|would|must|C1.modals
g|The new stadium is ___ to be finished by May.|set|put|made|held|C1.future
v|The politician tried to ___ the question by talking about something else.|dodge|dig|dump|drag|C1.debate
v|Her excuse was so ___ that nobody believed it.|flimsy|sturdy|sound|genuine|C1.critic
v|The two studies ___ each other: one calls coffee harmful, the other says the opposite.|contradict|confirm|complement|compile|C1.research
v|The book was so good that I ___ track of time.|lost|missed|dropped|left|C1.idioms
v|He’s not lazy. On the ___, he works harder than anyone.|contrary|opposite|reverse|other|C1.linkers`
};

// Reading: two texts on a level, four questions about each. h: what kind of text it is; the first answer is the right one
const G_READ = [
  { id: 'A1a', lv: 'A1', h: 'Hi Leo!', x: ['I’m in my new flat now. It’s small, but I like it. There are two rooms and a kitchen. The kitchen is yellow! My favourite place is the balcony. I can see the park from there.', 'I work at home on Mondays and Fridays. Can you come for tea on Friday at six? My street is Green Street, number 12.', 'Kate'],
    q: [['What is Kate’s flat like?', 'It’s small.', 'It’s very big.', 'It has no kitchen.'], ['What can Kate see from the balcony?', 'A park', 'A river', 'A school'], ['When does Kate work at home?', 'On Mondays and Fridays', 'Every day', 'At the weekend'], ['Why does she write to Leo?', 'To invite him for tea', 'To ask for his address', 'To say goodbye']] },
  { id: 'A1b', lv: 'A1', h: 'Tom’s day', x: ['My name is Tom and I’m a bus driver. I get up at five o’clock, because my first bus is at six. I don’t eat at home: I have breakfast at work with the other drivers.', 'I finish at two and go home. In the afternoon I sleep for an hour, and then I cook dinner for my wife. She is a nurse and comes home at seven.', 'We don’t have a car. I drive all week, so on Sundays we walk!'],
    q: [['What is Tom’s job?', 'He drives a bus.', 'He is a nurse.', 'He is a cook.'], ['Where does Tom have breakfast?', 'At work', 'At home', 'In a café'], ['Who cooks dinner?', 'Tom', 'Tom’s wife', 'The other drivers'], ['What do Tom and his wife do on Sundays?', 'They walk.', 'They drive.', 'They work.']] },
  { id: 'A2a', lv: 'A2', h: 'A holiday that went wrong', x: ['Last summer my sister and I wanted to spend a week by the sea. We booked a hotel, packed our bags and got to the airport early. Everything was fine until we looked at our tickets. The flight was at seven in the evening, not at seven in the morning! We had twelve hours to wait.', 'First we were angry, but then we left our bags at the airport and went to a small town near it. We had lunch in a family restaurant, and the owner showed us his garden and told us stories about the town. We nearly missed our evening flight!', 'I don’t remember much about the beach now, but I remember that town very well.'],
    q: [['What was the problem?', 'They came at the wrong time.', 'They forgot their tickets.', 'The hotel was full.'], ['What did they do with their bags?', 'They left them at the airport.', 'They lost them.', 'They took them to the restaurant.'], ['Who told them about the town?', 'The owner of a restaurant', 'A driver', 'A woman at the airport'], ['What does the writer remember best?', 'The town near the airport', 'The beach', 'The hotel']] },
  { id: 'A2b', lv: 'A2', h: 'Riverside Sports Centre', x: ['From Monday 3 March the swimming pool will be closed for two weeks, because we are putting in new heating. The gym and the tennis courts will stay open as usual.', 'If you have paid for swimming lessons in March, you don’t have to do anything: we will add two weeks to the end of your course. If you would like your money back, please speak to reception before Friday.', 'Children’s lessons will move to the pool at Park School. The school is only five minutes away, and the times will be the same.'],
    q: [['Why is the pool closing?', 'They are changing the heating.', 'Not enough people use it.', 'They are building a bigger one.'], ['What can visitors do at the centre during these two weeks?', 'Play tennis', 'Swim in the evening', 'Bring children to lessons'], ['You have paid for March and you do nothing. What happens?', 'Your course ends two weeks later.', 'You get your money back.', 'You lose two lessons.'], ['What will change for the children?', 'The place', 'The time', 'The price']] },
  { id: 'B1a', lv: 'B1', h: 'My other office', x: ['When my company closed its office, most of my colleagues were delighted. No more traffic, no more noise. I was less sure. My flat is small, and after a month at the kitchen table I noticed that I had almost stopped talking to people. So I tried something different: every morning I walked to a café at the end of my street and worked there until lunch.', 'At first I felt guilty for taking up a table, so I kept ordering coffee I didn’t want. Then the owner, Marta, suggested a deal. If I watered her plants and helped her with emails in English, I could stay as long as I liked. That was two years ago.', 'I still drink one coffee a day, and I know the names of most of the regular customers. Strangely enough, I get more done there than I ever did in the office, although it is hardly a quiet place. I think what I needed wasn’t silence. It was the feeling that other people were around.'],
    q: [['How did the writer feel when the office closed?', 'Not as happy as the others', 'Happier than the others', 'Angry with the company'], ['Why did the writer order so much coffee at first?', 'To feel better about using the table', 'Because it was cheap there', 'To stay awake'], ['What does the writer do for Marta?', 'Helps her with English emails', 'Serves the customers', 'Pays for the table'], ['What is the main idea of the text?', 'Some people work better with others around them.', 'Cafés are quieter than offices.', 'Working from home saves time.']] },
  { id: 'B1b', lv: 'B1', h: 'The night train is back', x: ['Ten years ago it looked as if night trains in Europe were finished. Cheap flights took you across the continent in two hours, and many railway companies had sold their old sleeping cars. Today the picture is different. New night routes open every year, and on the popular ones you have to book weeks ahead.', 'One reason is the climate: more and more travellers want to fly less. But passengers also mention something simpler. You get on in the evening, have dinner, go to bed and wake up in the centre of another city, so you don’t lose a day and you don’t need a hotel for that night.', 'It isn’t perfect, of course. A private cabin can cost more than a flight, the cheapest seats are hard to sleep in, and trains are sometimes late. “I’ve never slept well on one,” says Julia, a teacher who takes a night train every summer. “But I’ve never forgotten a single journey either.”'],
    q: [['What had many railway companies done before?', 'They had got rid of their sleeping cars.', 'They had opened new routes.', 'They had made tickets cheaper.'], ['Which advantage do passengers mention?', 'You don’t have to pay for a hotel.', 'You always arrive on time.', 'It is cheaper than flying.'], ['What is true about private cabins?', 'They may be more expensive than a flight.', 'They are hard to sleep in.', 'They are sold only in summer.'], ['How does Julia feel about night trains?', 'She sleeps badly but enjoys the journeys.', 'She would rather fly.', 'She finds them easy to forget.']] },
  { id: 'B2a', lv: 'B2', h: 'The trouble with being busy', x: ['Ask people how they are, and sooner or later someone will answer “busy” with a sigh that sounds suspiciously like pride. Being busy has become a way of saying that we matter: if everyone wants a piece of our time, we must be worth something. Yet researchers who study how people actually spend their days keep running into the same puzzle. In diaries filled in hour by hour, most of us turn out to have considerably more free time than we claim.', 'Part of the explanation is that our free time has been broken into pieces. Twenty minutes here, ten minutes there, usually spent looking at a screen, hardly feel like rest, and so we don’t count them. Another part is that we tend to remember our most exhausting weeks and treat them as typical.', 'None of this means that people are lying. Feeling rushed is real, whatever the diary says. But it does suggest that the usual advice, to work faster and plan better, may miss the point. What seems to help is not squeezing more into the day but protecting a few longer stretches of it: an evening without a phone, say, or a lunch that is only a lunch.'],
    q: [['Why, according to the writer, do people like to say they are busy?', 'It makes them feel important.', 'It helps them avoid extra work.', 'They want others to help them.'], ['What puzzle have researchers found?', 'People have more free time than they say.', 'People who plan their day have less free time.', 'Keeping a diary makes people work harder.'], ['Why don’t short breaks feel like rest?', 'They are too scattered to be noticed.', 'People spend them working.', 'They come at the wrong time of day.'], ['What does the writer recommend?', 'Keeping longer periods of time free', 'Planning each day hour by hour', 'Doing everyday tasks faster']] },
  { id: 'B2b', lv: 'B2', h: 'Bring it in', x: ['When Daniel Reeve opened a repair shop opposite a shopping centre, his friends gave it six months. Who would pay to have a toaster mended when a new one costs less than the work? For the first few weeks it seemed they had a point. People came in, asked about the price, laughed and left.', 'What changed things was a sign. Instead of listing prices, Reeve wrote in the window: “Bring it in, and we’ll open it together.” Customers could sit at the bench and watch, or pick up a screwdriver themselves. Some came out of curiosity, others because they were fond of a particular lamp or radio. Few of them, Reeve admits, saved any money. “They pay for not having to throw it away,” he says.', 'Six years on, the shop has three employees and a waiting list, and Reeve is regularly invited to advise manufacturers, who, he suspects, listen politely and change very little. He has no illusions about saving the planet one toaster at a time. What he does believe is that a person who has once seen the inside of a machine is harder to fool.'],
    q: [['What did Reeve’s friends expect?', 'That the shop would soon close', 'That he would earn a lot of money', 'That he would move to the shopping centre'], ['What made people start using the shop?', 'They could take part in the repair.', 'The prices were lowered.', 'Manufacturers advertised it.'], ['Why do most customers pay for a repair?', 'They don’t want to part with the thing.', 'It is cheaper than buying a new one.', 'New things are hard to find.'], ['What does Reeve think about manufacturers?', 'They are unlikely to follow his advice.', 'They are grateful for his help.', 'They want to buy his shop.']] },
  { id: 'C1a', lv: 'C1', h: 'What the map leaves out', x: ['Every map is an act of leaving out. This is not a confession of weakness; it is what makes a map useful in the first place. A chart that showed every tree, kerb and puddle would be as large, and as bewildering, as the land itself. The cartographer’s skill lies less in recording the world than in deciding what the reader can safely be allowed not to know.', 'We readily accept this of old maps, with their sea monsters and their confidently misplaced islands. We are slower to notice it on the screens in our pockets. Nothing about a navigation app looks like an opinion: the road is blue, the dot moves, the voice is calm. Yet someone has settled what counts as a landmark, and whether the quickest route matters more than the quietest one. A street that is never suggested is not forbidden, but it might as well be.', 'It would be easy to conclude that such maps deceive us. That seems to me both too harsh and too comfortable, since it lets us off the hook. A map can only mislead a reader who has stopped reading it, who has, in other words, mistaken a useful summary for the place. The remedy is not to throw the phone into the river. It is to take, now and then, the turning it did not offer.'],
    q: [['Why, according to the writer, do maps leave things out?', 'They would be useless otherwise.', 'Mapmakers lack information.', 'Readers ask for simple maps.'], ['What point is made about navigation apps?', 'They contain choices we tend not to notice.', 'They are less accurate than old maps.', 'They forbid drivers to use certain streets.'], ['Blaming maps “lets us off the hook”. This means that it…', 'frees us from responsibility.', 'makes us feel guilty.', 'leaves us without help.'], ['What does the writer advise?', 'Sometimes choosing a way the app doesn’t suggest', 'Giving up navigation apps', 'Comparing several maps before a journey']] },
  { id: 'C1b', lv: 'C1', h: 'In defence of the U-turn', x: ['Few accusations damage a politician as reliably as that of having changed their mind. We call it a U-turn, as though the only respectable way to travel were in a straight line. And yet in almost any other field the refusal to revise an opinion would strike us as alarming. Nobody would be reassured by a doctor who announced that, whatever the scan might show, she intended to stand by her original diagnosis.', 'The inconsistency is not hard to explain. We can seldom judge whether a policy is right, but anyone can check whether it is the same as last year’s. Consistency thus becomes a substitute for competence: a poor one, admittedly, but cheap to measure. Those in office learn the lesson quickly. They defend positions they have privately abandoned, or retreat from them under cover of some new phrase, and the rest of us, having punished honesty, complain that there is so little of it.', 'None of this is to say that every reversal deserves applause. A mind that changes with the last visitor to leave the room is no improvement on one that never changes at all. The question worth asking is not whether somebody has moved, but what moved them.'],
    q: [['Why does the writer mention a doctor?', 'To show that refusing to change an opinion can be a fault', 'To show that doctors rarely make mistakes', 'To prove that politicians need better training'], ['Why do people value consistency in politicians?', 'It is easy to check.', 'It proves that a policy works.', 'It is rarer than competence.'], ['What happens as a result?', 'Politicians hide that their views have changed.', 'Politicians change their views more often.', 'Voters lose interest in politics.'], ['How should a change of mind be judged, in the writer’s view?', 'By the reasons behind it', 'By how quickly it happens', 'By the number of people who agree']] }
];

// Listening: two recordings on a level (gauge/<id>.mp3), three questions about each. s: how many seconds it lasts, x: what is said there, for whoever wants to
// read it when the test is over
const G_HEAR = [
  { id: 'A1a', lv: 'A1', h: 'В кафе', x: ['– Good morning! What would you like?', '– Hello. A cup of tea and a cheese sandwich, please.', '– Would you like milk in your tea?', '– No, thank you. But can I have some lemon?', '– Of course. That’s six pounds fifty.', '– Here you are.'],
    q: [['What does the woman eat?', 'A cheese sandwich', 'Soup', 'A cake'], ['What does she want in her tea?', 'Lemon', 'Milk', 'Sugar'], ['How much does she pay?', '£6.50', '£5.60', '£16.50']] },
  { id: 'A1b', lv: 'A1', h: 'Знакомство', x: ['– Hi, Nina! Is this your brother?', '– No, this is my friend Sam. He’s from Canada.', '– Nice to meet you, Sam. Are you a student?', '– No, I’m a photographer. I’m here for two weeks.', '– Do you like our city?', '– Yes, very much! But it’s very cold.'],
    q: [['Who is Sam?', 'Nina’s friend', 'Nina’s brother', 'Nina’s teacher'], ['What is Sam’s job?', 'He’s a photographer.', 'He’s a student.', 'He’s a driver.'], ['What does Sam say about the city?', 'It’s cold.', 'It’s small.', 'It’s expensive.']] },
  { id: 'A2a', lv: 'A2', h: 'Разговор по телефону', x: ['– Hi, Ben, it’s Laura. I’m still at the station. My train is forty minutes late.', '– Oh no. The film starts at seven.', '– I know. I won’t be there before half past seven. Go without me.', '– No, let’s do something else. There’s a new Italian place next to the cinema. We can have dinner and see the film tomorrow.', '– That sounds great. Can you book a table for eight? I don’t want to hurry.', '– Sure. See you at eight, then.'],
    q: [['Why is Laura late?', 'Her train is late.', 'She missed her train.', 'She had to work.'], ['What are they going to do tonight?', 'Have dinner', 'See a film', 'Stay at home'], ['What time will they meet?', 'At eight', 'At seven', 'At half past seven']] },
  { id: 'A2b', lv: 'A2', h: 'Сообщение на автоответчике', x: ['Hello, this is Mr Clark from the language school. I’m calling about your lesson on Wednesday. I’m afraid your teacher is ill, so there’s no lesson that day.', 'You can come on Thursday at the same time, or join the group on Saturday morning. The group is a bit bigger, eight people, but they’re at your level. Please call me back before tomorrow evening.', 'And don’t forget: we’ve moved to the second floor, so take the stairs on the left. Thank you, bye!'],
    q: [['Why is there no lesson on Wednesday?', 'The teacher is ill.', 'The school is closed.', 'The group is too small.'], ['What is different about the Saturday lesson?', 'There are more students.', 'It is in the evening.', 'It is harder.'], ['What has changed at the school?', 'It is on another floor now.', 'It has a new name.', 'It has a new teacher.']] },
  { id: 'B1a', lv: 'B1', h: 'Новая работа', x: ['– So, how’s the new job?', '– Better than I expected, actually. The people are friendly, and I’ve already learnt a lot. The only thing I can’t get used to is the start. We begin at half past seven.', '– Half past seven! You never used to get up before nine.', '– Exactly. I’ve started going to bed at ten, like my grandfather. The good side is that I’m free by four, so I’ve gone back to playing football twice a week.', '– And the money?', '– A bit less than before, to be honest. But I was ill so often in the last place, because of the stress. I haven’t taken a single day off since I started.', '– Then it was worth it.'],
    q: [['What does the man find difficult?', 'Starting early', 'Working with new people', 'Learning new things'], ['What has he started doing again?', 'Playing football', 'Getting up late', 'Visiting his grandfather'], ['How is the new job different from the old one?', 'He earns less but feels better.', 'He earns more but is tired.', 'He works longer hours.']] },
  { id: 'B1b', lv: 'B1', h: 'Новости по радио', x: ['And now a story from the north of the country. Last Sunday a family from Leeds lost their dog, a three-year-old called Biscuit, during a walk in the hills. They searched until dark and then had to drive home without him.', 'On Tuesday evening a bus driver noticed a dog sitting at a stop nine miles away. He got on as if he had a ticket, the driver told us. The passengers shared their sandwiches with him, and one of them recognised him from a photo online.', 'Biscuit was back home before midnight, tired but perfectly well. The family say they’ve bought him a new collar, with a phone number on it this time.'],
    q: [['Where was Biscuit found?', 'At a bus stop', 'In the hills', 'Near his home'], ['How did people know whose dog it was?', 'A passenger had seen his photo.', 'There was a phone number on his collar.', 'The driver knew the family.'], ['What has the family done since then?', 'Bought a better collar', 'Stopped walking in the hills', 'Sent the driver a present']] },
  { id: 'B2a', lv: 'B2', h: 'Интервью с архитектором', x: ['– You’re known for turning old factories into homes. Why not simply build something new?', '– People assume it’s about saving money. It isn’t. Converting a factory often costs more, because you never know what you’ll find behind a wall. What you get, though, is space nobody would pay for today: ceilings five metres high, enormous windows.', '– And the neighbours? I imagine they’re pleased to get rid of an empty building.', '– You’d think so. In fact, that’s usually the hardest part. They’re worried about parking, about rents going up, and frankly, they’re often right to be. These days we talk to them before we’ve drawn a single line. It slows us down by months, but I wouldn’t go back to the old way.'],
    q: [['Why does the woman choose old factories?', 'They offer space that new buildings don’t.', 'They are cheaper to work with.', 'They are easier to sell.'], ['What does she say about the neighbours?', 'Their worries are often justified.', 'They are usually glad about the changes.', 'They ask for cheaper flats.'], ['What has changed in the way she works?', 'She speaks to local people first.', 'She draws her plans faster.', 'She avoids buildings with neighbours.']] },
  { id: 'B2b', lv: 'B2', h: 'Лекция о памяти', x: ['If you’ve ever walked into a room and forgotten why, you may blame your memory. There’s a kinder explanation. It seems that the brain treats a doorway as the end of a scene. As soon as you go through it, it tidies away what belonged to the old room to make space for the new one.', 'In one set of experiments, people forgot more after walking through a door than after walking the same distance across a large hall.', 'So what can you do about it? Going back often helps, because the old room brings the thought back. Saying your plan aloud helps even more. And one thing that doesn’t help at all is worrying about it. It happens to people in their twenties, too.'],
    q: [['According to the speaker, why do we forget things in doorways?', 'The brain gets ready for a new place.', 'We walk too fast.', 'Our memory gets worse with age.'], ['What did the experiments compare?', 'Going through a door and crossing a hall', 'Young people and old people', 'Small rooms and large rooms'], ['What works best against it?', 'Saying aloud what you want to do', 'Going back to the first room', 'Walking more slowly']] },
  { id: 'C1a', lv: 'C1', h: 'Разговор о четырёхдневной неделе', x: ['– So the trial is over, and you’ve kept the four-day week. I take it productivity went up?', '– That’s what the headlines said. The honest answer is that it didn’t go down, which is a rather different claim. What did change was what people stopped doing. Half our meetings turned out to exist purely because they’d always existed.', '– There must have been some resistance.', '– Oh, plenty, and not where I’d expected it. Managers came round within weeks. It was the most committed people who struggled, the ones who’d been quietly using Fridays to catch up. Take the Friday away, and you find out how much the company had been living on their goodwill.', '– Would you recommend it to others, then?', '– With a warning. If you simply squeeze five days into four, you’ll have exhausted people and a nice press release. You have to decide what not to do, and most companies would sooner discuss anything else.'],
    q: [['What does the woman say about productivity?', 'It stayed at the same level.', 'It rose sharply.', 'It fell at first.'], ['Who found the change hardest?', 'The most dedicated people', 'The managers', 'The people who disliked meetings'], ['What is her warning?', 'Fewer days must mean less work.', 'The change is too expensive for most companies.', 'Journalists will criticise the company.']] },
  { id: 'C1b', lv: 'C1', h: 'Переводчик о своей работе', x: ['People often ask which words can’t be translated, and they expect some lovely melancholy noun from Portuguese. To my mind that’s the easy part: you can always explain a noun. What keeps me awake is tone.', 'Take a character who says “That’s interesting” when she means precisely the opposite. Keep the words, and half your readers will miss the insult. Spell it out, and you’ve turned a cold woman into a rude one. So you cheat: you let her glance at her watch. Purists will tell you that’s a betrayal. I’d say the betrayal is a page that’s faithful in every word and dead as a whole.', 'Mind you, I’ve gone too far more than once, and a good editor has hauled me back. I’m grateful now. I wasn’t at the time.'],
    q: [['What does the speaker find hardest to translate?', 'The way something is said', 'Rare nouns', 'Long descriptions'], ['Why does she let the character glance at her watch?', 'To make the hidden meaning clear', 'To make the scene shorter', 'To make the character ruder'], ['What does she admit about herself?', 'She has sometimes changed too much.', 'She has never needed an editor.', 'She prefers word-for-word translation.']] }
];

// Writing: what about, and how many words make it worth reading
const G_WRITE = {
  A1: [15, 'Напиши о себе: как тебя зовут, где живёшь, что любишь делать.', 'Опиши своё жильё: что там есть и что тебе нравится больше всего.'],
  A2: [30, 'Напиши другу о прошлых выходных: что было, с кем и что понравилось.', 'Напиши другу сообщение: предложи встретиться в субботу, назови место и время, объясни, как туда добраться.'],
  B1: [60, 'Write about a place you would like to go back to. What happened there, and why do you want to return?', 'A friend wants to learn a new language. Write to them: what would you advise, and why?'],
  B2: [80, 'Some people say that working from home makes us lonely. Do you agree? Give reasons and examples.', 'Write about a decision that turned out better or worse than you expected. What did you learn from it?'],
  C1: [100, 'Should companies be allowed to check what their employees write on social media? Give your view and answer one argument against it.', '“We learn more from people who disagree with us.” Discuss.']
};
// Speech: three questions, from an easy one to a harder one (gauge/<level><n>.mp3). The number: how many seconds of an answer are enough
const G_TALK = {
  A1: ['What’s your name, and where are you from?', 'What do you do every day?', 'Tell me about your family or your friends.'],
  A2: ['What do you like doing in your free time?', 'What did you do last weekend?', 'What are your plans for next summer?'],
  B1: ['Tell me about your work or your studies.', 'Tell me about a trip you will always remember.', 'Would you rather live in a big city or in a small town, and why?'],
  B2: ['What has changed in your life over the last few years?', 'Describe a problem you had to solve. What did you do?', 'Do you think people spend too much time on their phones? Why, or why not?'],
  C1: ['What would you change about the way your work or your studies are organised, and why?', 'Tell me about something you used to believe but don’t any more.', 'Is it better to be an expert in one thing or to know a little about many things?']
};

// ---------- how the level comes out ----------
// A point on the line from 0 to 6: from 1 to 2 it is A1, from 2 to 3 it is A2, and so on; under 1 a beginner. Every answer moves the whole curve of
// what is likely, so one slip or one lucky guess decides nothing
const Rate = {
  lv: ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'],
  parts: ['use', 'read', 'hear', 'write', 'talk'],
  // how much each part weighs in the level: speech and understanding more than a test of rules
  w: { use: 0.24, read: 0.18, hear: 0.2, write: 0.16, talk: 0.22 },
  grid: Array.from({ length: 59 }, (_, i) => 0.1 + i / 10),
  // k: the level of the question, 1 is A1; g: the chance to guess it
  right: (t, k, g) => g + (0.98 - g) / (1 + Math.exp(-2.1 * (t - k - 0.15))),
  // before the first answer nearly everything is possible. at: where the other parts stand, sd: how much that says about this one
  start(at = 2.4, sd = 1.7) { return this.norm(this.grid.map(t => Math.exp(-((t - at) ** 2) / (2 * sd * sd)))); },
  norm(p) { const s = p.reduce((a, b) => a + b, 0) || 1; return p.map(x => x / s); },
  // list: [[level of the question, right or not, chance to guess]…]
  after(p, list) { for (const [k, ok, g] of list) p = p.map((x, i) => { const q = this.right(this.grid[i], k, g); return x * (ok ? q : 1 - q); }); return this.norm(p); },
  mean(p) { return p.reduce((a, x, i) => a + x * this.grid[i], 0); },
  sd(p) { const m = this.mean(p); return Math.sqrt(p.reduce((a, x, i) => a + x * (this.grid[i] - m) ** 2, 0)); },
  name(t) { return this.lv[Math.max(0, Math.min(5, Math.floor(t)))]; },
  num(lv) { return Math.max(0, this.lv.indexOf(lv)); },
  // the questions of the first part, by their names: A1.0 to C1.23
  item(id) { const [lv, n] = String(id).split('.'), l = Object.hasOwn(G_USE, lv) && /^\d+$/.test(n) ? G_USE[lv].split('\n')[n] : '', x = l ? l.split('|') : null; return x ? { id, lv, v: x[0] === 'v', p: x[1], o: x.slice(2, 6), key: x[6] } : null; },
  // where somebody stands who has had the test before: the next one begins there. One that has found nothing yet says nothing
  was: r => r && r.by && r.by.use >= 1 ? { use: r.by.use, read: r.by.read, hear: r.by.hear } : null,
  // done: [[name, number of the option as it stands in the file, -1: not known]…]; had: the questions of the tests before; was: what they have
  // found. A question that was seen before may be answered from memory, so it counts neither for nor against
  use(done, had = [], was = null) { return this.after(was ? this.start(was.use, 1.2) : this.start(), done.filter(x => !had.includes(x[0])).map(([id, a]) => [this.num(id.slice(0, 2)), a === 0, a < 0 ? 0.05 : 0.25])); },
  // the next one: of the level that tells the most now, never more than one level away from the last, rules and words by turns. null: enough is known
  next(done, had = [], was = null, rnd = Math.random) {
    const p = this.use(done, had, was), n = done.length, t = this.mean(p);
    if (n >= 16 || (n >= 11 && this.sd(p) < 0.34) || (n >= 6 && t < 0.75)) return null;
    let k = Math.max(1, Math.min(5, Math.round(t - 0.25)));
    if (n) { const was = this.num(done[n - 1][0].slice(0, 2)); k = Math.max(was - 1, Math.min(was + 1, k)); }
    const asked = new Set(done.map(x => x[0])), pool = lv => G_USE[lv].split('\n').map((_, i) => this.item(`${lv}.${i}`)).filter(x => x && !asked.has(x.id)), want = n % 5 === 2 || n % 5 === 4;
    // a new one of a near level tells more than one that was seen before
    const near = [k, k - 1, k + 1, k - 2, k + 2].filter(i => i > 0 && i < 6).map(i => pool(this.lv[i])), all = near.map(l => l.filter(x => !had.includes(x.id))).find(l => l.length) || near.find(l => l.length) || [], kind = all.filter(x => x.v === want), L = kind.length ? kind : all;
    return L.length ? L[Math.floor(rnd() * L.length)] : null;
  },
  // reading and listening. done: [[id, [numbers of the options]]…]; from: the level of the first part
  sheets: what => what === 'read' ? G_READ : G_HEAR,
  part(what, done, from, had = [], was = null) { return this.after(this.start(was && was[what] != null ? (from + was[what]) / 2 : from, 1.1), done.filter(x => !had.includes(x[0])).flatMap(([id, a]) => { const x = this.sheets(what).find(s => s.id === id); return x ? x.q.map((_, i) => [this.num(x.lv), a[i] === 0, a[i] == null || a[i] < 0 ? 0.05 : 0.33]) : []; })); },
  // two sheets, and a third one when they say different things
  sheet(what, done, from, had = [], was = null, rnd = Math.random) {
    const p = this.part(what, done, from, had, was), t = this.mean(p), last = done.length && this.sheets(what).find(s => s.id === done[done.length - 1][0]);
    if (done.length >= 3 || (done.length === 2 && (this.sd(p) < 0.6 || what === 'read'))) return null;
    let k = Math.max(1, Math.min(5, Math.floor(done.length ? t + 0.1 : from)));
    // never the same level twice in a row when there is another one that tells more
    if (last && this.num(last.lv) === k) { const a = done[done.length - 1][1], ok = last.q.filter((_, i) => a[i] === 0).length; k = Math.max(1, Math.min(5, k + (ok > last.q.length / 2 ? 1 : -1))); }
    const used = done.map(x => x[0]), at = d => this.sheets(what).filter(s => this.num(s.lv) === d && !used.includes(s.id)), near = [at(k), [...at(k - 1), ...at(k + 1)]], M = near.map(l => l.filter(s => !had.includes(s.id))).find(l => l.length) || near.find(l => l.length) || [];
    return M.length ? M[Math.floor(rnd() * M.length)] : null;
  },
  // what the model says about a text or a speech: the level and where in it, low, middle or high
  heard: r => r && Rate.lv.includes(r.level) ? Math.min(5.9, Rate.num(r.level) + ({ low: 0.2, mid: 0.5, high: 0.8 }[r.place] || 0.5)) : null,
  // r: { use, read, hear: what was answered, write, talk: what the model says }. A part that was left out does not count
  all(r, had = [], was = null) {
    const by = {}, use = this.mean(this.use(r.use || [], had, was)), of = c => had.filter(x => x[0] === c).map(x => x.slice(1));
    if ((r.use || []).length) by.use = use;
    for (const k of ['read', 'hear']) if ((r[k] || []).length) by[k] = this.mean(this.part(k, r[k], use, of(k === 'read' ? 'r' : 'h'), was));
    for (const k of ['write', 'talk']) { const t = this.heard(r[k]); if (t != null) by[k] = t; }
    const ks = Object.keys(by), sum = ks.reduce((a, k) => a + this.w[k], 0), t = sum ? ks.reduce((a, k) => a + by[k] * this.w[k], 0) / sum : 0;
    return { t: Math.round(t * 100) / 100, lv: this.name(t), by: Object.fromEntries(ks.map(k => [k, Math.round(by[k] * 100) / 100])) };
  },
  // the lessons behind the mistakes of the first part, the nearest to one's own level first; and the ones that are known
  keys(done, t) { const no = [], yes = []; for (const [id, a] of done) { const x = this.item(id); if (x) (a === 0 ? yes : no).push([x.key, Math.abs(this.num(x.lv) - t)]); } return { no: [...new Set(no.sort((a, b) => a[1] - b[1]).map(x => x[0]))], yes: [...new Set(yes.map(x => x[0]))].filter(k => !no.some(x => x[0] === k)) }; }
};
