'use strict';
// The theory of the lessons: how the files theory/<level>.js are read and what the teacher hears about each part.
// No page in here: the drawings are made in figure.js.
//
//   @be                         a lesson of course.js
//   ~ …? | …?                   questions that lead to the topic before it is named
//   # …                         a part: one thought, said as a whole sentence
//   order … / time … / turn …   its drawing, the first word says which one: see figure.js
//   = …                         the translation of the drawing
//   …                           one or two sentences under it, **English** in bold
//   > …                         what the student says aloud
//   ! …                         only for the teacher
//   ? I [am|is|are] here.=…     a question with options, the right one first; with one option it is filled in
//   x He like it.=He likes it.  find the mistake
//   t Она врач.=She is a doctor.
//   q Задай вопрос: She is here.=Is she here?
//     after = there may be several answers that are right, with | between them: the first one is shown
//   ^ …                         why it is so, for the task over it, when the words under the drawing do not say it
//   & …? | …?                   questions for the talk at the end
const THEORY = {}, FIGS = ['order', 'turn', 'time', 'scale', 'place', 'nest', 'count', 'one', 'vs', 'parts', 'talk', 'not'];
const bare = x => String(x || '').replace(/[*[\]{}~]/g, '').replace(/\s+/g, ' ').trim();
function theory(lv, text) {
  const all = THEORY[lv] = {}, list = x => x.split('|').map(y => y.trim()).filter(Boolean), ways = x => { const [a, ...also] = list(x); return also.length ? { a, also } : { a }; };
  let T = null, p = null;
  for (const raw of text.split('\n')) {
    const l = raw.trim(), c = l[0], x = l.slice(1).trim(), eq = x.lastIndexOf('='), a = x.slice(0, eq).trim(), b = x.slice(eq + 1).trim(), w = l.split(' ', 1)[0];
    if (!l) continue;
    if (c === '@') { T = all[`${lv}.${x}`] = { key: `${lv}.${x}`, ask: [], parts: [], talk: [] }; p = null; }
    else if (c === '~') T.ask.push(...list(x));
    else if (c === '&') T.talk.push(...list(x));
    else if (c === '#') T.parts.push(p = { t: x, x: [], f: null, ru: '', say: '', note: '', c: [] });
    else if (c === '=') p.ru = x;
    else if (c === '>') p.say = x;
    else if (c === '!') p.note = x;
    else if (c === '^') p.c[p.c.length - 1].tip = x;
    else if (c === '?') { const m = /^(.*?)\[([^\]]*)\](.*)$/.exec(a), o = m[2].split('|'); p.c.push({ k: o.length > 1 ? 'choose' : 'fill', p: `${m[1]}___${m[3]}`, o: o.length > 1 ? o : [], a: o[0], ru: b }); }
    else if (w === 'x') p.c.push({ k: 'fix', p: a, o: [], ...ways(b) });
    else if (w === 't') p.c.push({ k: 'translate', p: a, o: [], ...ways(b) });
    else if (w === 'q') { const m = /^([^:]+):\s*(.+)$/.exec(a); p.c.push({ k: 'turn', kick: m[1], p: m[2], o: [], ...ways(b) }); }
    else if (FIGS.includes(w)) p.f = { k: w, s: l.slice(w.length).trim() };
    else p.x.push(l);
  }
}
// The lessons whose theory is written, level by level; '*': all of them. The page offers a theory only where there is one
const WRITTEN = { A1: 'known hello be class abc be-not be-q wh itis jobs-a a-an this my poss adj family lost ps ps-s ps-not ps-q verbs job time dates freq joins week some much would cafe price taste there place imper flat way town can like-ing obj have want hobby invite pc pc-q ps-pc photo weather clothes call was past irr past-q irr2 weekend ago bio ticket askhelp going comp super gift body trip book party need-help smalltalk1', A2: 'pres q-order look looks met past past-did past-cont past-both link story plans will pred shall cond1 meet airport report move the-geo hotel city art quant enough other return cook some-one comp super adv wild perf yet been-gone dream film chores perf-past since clinic keep-touch must should could might house-rules study to-do doing phrasal give-me so-do job talk who-which mine passive explain tour trade used school ed-ing because healthy cond2 said know-wh phone email bank luck problem event', B1: 'state perf-cont perf-two perf-past diet pace past-perf narr habit tale news sport by-until future when fut-cont likely career world was-going cond1 cond2 cond12 wish money choice oblige able deduct manners health complain better passive passive-mod the process cinema green reported rep-q rep-to retell interview phone make-let ger-inf adj-to prep phrasal learn habits phr-work rel ed-ing so-such more-the place people tags indirect echo both opinion network fillers cond3 should-have must-have fail crime sorry words link colloc letter present debate as-like little selves still w-order noun-noun in-at-on uncount1 rent papers neighbours kids first-year firstday update customer feedback car trouble locals long-talk project-b1', B2: 'questions do-did perf impress mystery hard-q narr had-been get-used adverbs journey twist fut-perf fut-long about-to climate risk goals cond cond3 mixed wish survive regret whether must-have neednt rather senses argue body allowed photo-talk passive said-to have-done justice fake repair rep-verbs reported ger-inf deal music sleep that-cl contrast rel part what-i ads startup the-moment uncount quant articles prefix city science agree-sv adj-order phrasal confused register fashion review colloc2 markers time-win partly meeting data society qa idioms rephrase linked art culture essay it-is whatever seem substitute noun-prep get-make even-though2 seminar present2 exam-b2 network2 conflict hire money-talk remote family2 foodculture money2 tech2 health2 travel2 luck2 impromptu panel project-b2', C1: 'have habits perfect self turn generations adv-place inversion cleft front speech critic expert unreal no-if mixed ethics wealth what-if suppose hedge distance modals research refuse odds v-obj having participle get medicine screen complement linkers comment ellipsis nominal academic report cohesion nouns articles relative intens wild taste np-expand compare2 phrasal idioms colloc family humour language metaphor linked stress accents podcast slang subtitles impersonal future subj lead crisis pitch argument summary law progress debate identity fallacy traps style stories talk exam life prep-high it-obj rep-noun except past-fut as-though tense-mix conf poster nego2 media-int facil mentor teach badnews mind archi justice2 future-hum mediate master final' }, hasTheory = x => !!topicOf(x.key) && !!WRITTEN[x.level] && (WRITTEN[x.level] === '*' || WRITTEN[x.level].split(' ').includes(x.key.slice(3)));
const theoryOf = key => (THEORY[String(key || '').split('.')[0]] || {})[key] || null;
// the small tasks of the parts, in the shape of the tasks of the material; the right option does not always stand first
const mixed = o => o.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const theoryTasks = T => T ? T.parts.flatMap((p, i) => p.c.map(c => ({ ...c, o: mixed(c.o), h: bare(p.t), th: i + 1 }))) : [];
// everything on one card: the thoughts of the parts one under the other
const theoryRule = (T, title, n = T.parts.length) => ({ title, lines: T.parts.slice(0, n).map(p => p.t), example: '', hook: '' });

// ---------- what the teacher hears ----------
const FIG_SAY = {
  order: 'one sentence turns into the next one in its place, the word in colour flows into its new form, the former sentence stays small over it', turn: 'each word flows into its other form beside it', time: 'a time line with a mark «сейчас» (now)', scale: 'bars, the longer the more',
  place: 'a ball and a box', nest: 'boxes one inside the other, the inner one is the more exact', count: 'on the left what can be counted, on the right what cannot', one: 'a row of dots: first any one of them, then exactly that one',
  vs: 'columns side by side', parts: 'the sentence taken apart, under each part its name', talk: 'a short dialogue', not: 'the wrong sentence is crossed out and stays small, under it the right one'
};
const partHolds = (T, n) => { const p = T.parts[n - 1]; return `Part ${n} of ${T.parts.length}: «${bare(p.t)}».${p.f ? ` The drawing, ${FIG_SAY[p.f.k]}: ${p.f.k === 'place' ? p.f.s : bare(p.f.s)}.${p.ru ? ` In Russian: ${p.ru}` : ''}` : ''}${p.x.length ? ` The text under it: ${p.x.map(bare).join(' ')}` : ''}${p.note ? ` For you: ${p.note}` : ''}`; };
function partText(T, n) {
  return `${partHolds(T, n)} Explain it in your own words, two or three short sentences; do not read the text out, point to the drawing. Then one short question that can be answered from the drawing, not «понятно?», and wait.`;
}
// the step in which it is taught, as the teacher reads it
function theoryStep(L) {
  const T = L.th, pk = L.pack, n = T.parts.length;
  return `Teach today's ${L.lesson.rule ? 'rule' : 'topic'} in ${n} parts. The app holds the text, the drawing and the tasks of each part and brings them one after the other. ${pk && pk.scene ? 'Begin with the scene: read it aloud, ask one simple question about it, then ask what the highlighted words have in common and let the student guess. ' : ''}Then part after part: explain the thought in two or three short sentences of your own; the student says something with it; its tasks one by one; only then the next part. Ask on the way: what they notice, why it is so, how they would say it about themselves. A question of the student comes first. When a part is hard, stay on it: the simplest example, another way, an easier task of your own; when it is easy, go faster. ${pk && pk.words.length ? 'After the last part the words: a sentence of the student\'s own with three of them. ' : ''}At the end three sentences of the student's own with the whole ${L.lesson.rule ? 'rule' : 'topic'}, each corrected. The parts: ${T.parts.map((p, i) => `${i + 1}) ${bare(p.t)}`).join('; ')}.`;
}
const leadText = T => T && T.ask.length ? ` Then lead in to the topic without naming it: ask two or three of these questions one at a time, listen to how the student says it, and do not correct yet: ${T.ask.join(' ')}` : '';
const talkText = T => T && T.talk.length ? ` Questions for the talk: ${T.talk.join(' ')}` : '';
