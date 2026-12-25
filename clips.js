'use strict';
// The free first lesson costs little because its fixed parts are recorded once: the plan, the scene, the rule, the tasks. It is the voice of the
// same teacher (Gemini Live said them), and they go over the same sound as the live words: the student can break in at any moment, the captions
// and the cards run along. What the student says is always answered live: a recording never praises, never corrects and never says a name.
//   CLIPS       what is said, word for word; q: the question it ends with
//   Clip        loads the recordings and says whether this lesson has them
//   clipNext    which part comes now
//   clipArm     what the live teacher is told: react, and stop there
//   clipCut     the student broke in: an answer first, then on from the phrase that was cut
//   clipTick    nobody speaks: the next part begins
// Without the recordings (an old browser, a weak line, another level) the teacher says everything itself, as before.
const CLIPS = {
  plan: { x: 'Сегодня у нас с тобой десять минут. Сначала немного поговорим, потом разберём одну маленькую тему и сделаем несколько заданий, а в конце можно будет спросить меня обо всём. Расскажи, где тебе больше всего пригодится английский?', q: 'Расскажи, где тебе больше всего пригодится английский?', show: 0.8 },
  scene: { x: 'Начнём с маленькой истории. Послушай. Hi! I am Mia. I am eight. I am Anna. Tom is my husband. Hello! I am hungry. Where is my sandwich? Max is a bad dog. We are sorry, Dad! Пока Том ждал обед, пёс Макс съел его сэндвич. Как думаешь, кто в этой истории голодный?', q: 'Как думаешь, кто в этой истории голодный?', show: 1.2 },
  rule: { x: 'Смотри, что тут интересного. По-русски мы говорим просто: «я врач». А в английском между этими словами всегда стоит маленький глагол. I am. He is, she is. You are, we are, they are. Без него фраза разваливается. Попробуй: скажи по-английски, как тебя зовут. Начни так: I am.', q: 'Скажи по-английски, как тебя зовут. Начни так: I am.', show: 1 },
  t1: { x: 'Давай потренируемся. Первое задание. I … a manager. Что сюда подходит: am, is или are?', q: 'Что сюда подходит: am, is или are?', show: 1.5 },
  t2: { x: 'Смотри следующее. My brother … a driver. Am, is или are?', q: 'My brother … a driver. Am, is или are?', show: 0.6 },
  t3: { x: 'Теперь немного по-другому. С какими словами нужно is? She, they, my brother, we. Тут подходит не одно слово.', q: 'С какими словами нужно is? Тут подходит не одно слово.', show: 0.8 },
  t4: { x: 'А теперь переведи на английский: «Она врач».', q: 'Переведи на английский: «Она врач».', show: 0.6 },
  t5: { x: 'И последнее, уже о тебе. Where are you from? What is your job? Ответь двумя короткими фразами.', q: 'Where are you from? What is your job? Ответь двумя короткими фразами.', show: 0.8 },
  role: { x: 'А теперь сыграем сценку. Представь: мы на вечеринке и видим друг друга в первый раз. Я начну, а ты отвечай. Hi! I\'m Ray. I\'m from London. And you?', q: 'Hi! I\'m Ray. I\'m from London. And you?', show: 0.8 },
  quest: { x: 'Вот так и проходят наши уроки, только обычный длится пятьдесят минут: вспоминаем прошлое, берём новую тему, тренируемся и разговариваем. А после урока тебя ждут разбор ошибок и домашнее задание. О чём хочется меня спросить?', q: 'О чём хочется меня спросить?', show: 0.4 }
};
const CLIP_LV = ['A0', 'A1'];
const Clip = {
  got: {},
  // The recordings of one voice: clips/<voice>.json says when each word comes, clips/<voice>-<id>.flac is the sound, nothing lost. They are
  // fetched while the student still looks at the microphone, so that the first one is here when its turn comes
  fetch() {
    if (S.trial || S.gauge && !CLIP_LV.includes(S.gauge.lv)) return null;
    const v = teacher().f ? 'f' : 'm';
    if (this.got[v]) return this.got[v];
    const get = f => fetch(fileAt(f)).then(r => { if (!r.ok) throw new Error(f); return r; }), marks = get(`clips/${v}.json`).then(r => r.json());
    return this.got[v] = Object.fromEntries(Object.keys(CLIPS).map(id => [id, (async () => {
      const m = (await marks)[id], buf = await this.sound(await (await get(`clips/${v}-${id}.flac`)).arrayBuffer());
      if (!m || buf.duration < 1) throw new Error(id);
      return { buf, x: m.x, marks: m.m, from: m.s };
    })().catch(() => { delete this.got[v]; return null; })]));
  },
  // What is not here in time the teacher says itself
  load(L) {
    const all = L.trial && !L.text ? this.fetch() : null;
    for (const id in all) all[id].then(c => { if (c && S.L === L && !L.ended) (L.clips = L.clips || {})[id] = c; });
  },
  // Kept at 24 kHz, the way the live voice comes: brought to the rate of the device here, it would sound duller than the words before it
  sound(data) {
    let c;
    try { c = new OfflineAudioContext(1, 1, 24000); } catch { c = new OfflineAudioContext(1, 1, 44100); }
    return c.decodeAudioData(data);
  },
  full: L => !!L.clips && Object.keys(CLIPS).every(id => L.clips[id]) && !L.text && !L.enOnly && (!L.level || CLIP_LV.includes(L.level)),
  on: L => !!L.clips && !L.text && !L.enOnly && (!L.level || CLIP_LV.includes(L.level)) && !L.finishing && !L.ending && !L.timeUp
};
// A task that stays open, a second try, a sentence of the student's own: there the live teacher leads
function clipNext(L) {
  if (L.cutAt && L.questDue && L.cutAt.id !== 'quest') L.cutAt = null;
  if (L.cutAt) return L.cutAt.id;
  const id = clipDue(L);
  return L.clips[id] ? id : '';
}
function clipDue(L) {
  if (L.stage === 'questions') return '';
  if (L.questDue || L.roleDone) return 'quest';
  if (L.stage === 'hello') return !L.planAt ? 'plan' : L.gotGoal || nth(L, L.planAt) > 1 || S.gauge ? 'scene' : '';
  const up = nextUp(L), id = up.card || (up.n && !up.again ? 't' + up.n : '');
  return CLIPS[id] && !(L.clipped || []).includes(id) ? id : '';
}
const clipArm = (L, how) => { L.arm = Date.now(); return `${how} Then stop: no question, no new task, nothing about what comes. The app goes on at once in your voice.`; };
// what goes with the coming answer
function clipBeat(L) {
  const id = clipNext(L);
  if (!id) return null;
  return { say: clipArm(L, `${id === 'quest' ? 'Finish this point in one or two short sentences: say what was good' : 'React to it in one or two short sentences, answer a question if there was one'}${L.stage === 'hello' ? '' : ', and if there was a mistake, say the right version yourself'}.`) };
}
// An open task: what is clearly right the screen marks by itself, and nothing more is needed than a word of praise
function clipOpen(L) {
  const it = L.on, n = nth(L, it.at);
  if (n > STUCK || !it.answer) return '';
  if (it.open) return clipArm(L, 'The student answers the open question on the screen; the app marks it, so do not call check. React to what they tell in one short sentence, and if there was a mistake, say the right version.');
  return clipArm(L, `The student is about to answer the task on the screen. Right is «${it.answers ? it.answers.join(' + ') : it.answer}». If they say exactly that, the screen marks it by itself, so do not call check: two or three words of praise.`)
    + ' If they say anything else, call check first and do what it tells you. If it is a question and no answer, answer it briefly and come back to the task.';
}
// The student broke in. Before the question at the end of the part: a live answer, and the part goes on with the phrase that was cut, twice at most.
// In the question itself, and in a task: the live teacher asks it
function clipCut(L, t) {
  const c = CLIPS[t.clip], x = (t.log && t.log.x || '').replace(/…$/, ''), got = x.length > t.text.length * 0.92;
  if (got) return '';
  L.arm = 0;
  const from = L.clips && L.clips[t.clip].from || [], p = x.length + t.from, k = from.findIndex(([i]) => i > p), i = k < 0 ? -1 : k ? from[k - 1][0] : from[0][0];
  if (i >= 0 && !/^t\d$/.test(t.clip) && (L.cuts = (L.cuts || 0) + 1) < 5) {
    L.cutAt = { id: t.clip, i };
    return `They broke in while you spoke. React to what they said in one or two short sentences: a question, about English, about you or about the lessons, is answered from what you know, and if you do not know, say so; what they did not understand you say in simpler words. ${clipArm(L, '')}`;
  }
  return `They broke in while you spoke, so listen to what they want. A question, about English, about you or about the lessons: answer it in one or two sentences from what you know; if you do not know, say so. If they did not understand, say it once more in simpler words. Then come back with one short sentence and ask: «${c.q}» If they have answered that already, react to it and do not ask again.`;
}
// the recording from this second on
function clipTail(buf, sec) {
  const n = Math.max(0, Math.round((sec - 0.06) * buf.sampleRate)), b = Snd.ctx.createBuffer(1, buf.length - n, buf.sampleRate);
  b.copyToChannel(buf.getChannelData(0).subarray(n), 0);
  return b;
}
// begins the part, with its card
function clipPlay(L, id) {
  const c = L.clips[id], at = L.cutAt && L.cutAt.id === id && c.from.find(q => q[0] === L.cutAt.i), [from, sec] = at || [0, 0];
  L.arm = 0;
  L.cutAt = null;
  if (!(L.clipped = L.clipped || []).includes(id)) L.clipped.push(id);
  if (id === 'quest') { L.questDue = false; L.roleDone = L.roleDone || (L.roleAt ? Date.now() : 0); setStage(L, 'questions'); }
  L.fresh = true;
  L.mute = false;
  const t = turnNow(L);
  Object.assign(t, { clip: id, over: true, held: false, from });
  t.raw = c.x.slice(from);
  t.marks = [{ i: 0, t: 0 }, ...c.marks.filter(([i, s]) => i > from && s > sec).map(([i, s]) => ({ i: i - from, t: s - sec }))];
  Snd.put1(t, sec ? clipTail(c.buf, sec) : c.buf);
  if (/^t\d$/.test(id)) t.expect(L.tasks[id[1] - 1].p);
  t.read();
  const off = CLIPS[id].show;
  if (from) t.expect('');
  else if (id === 'plan') showPlan(L, off);
  else if (/^t\d$/.test(id)) showTask(L, Number(id[1]), off);
  else if (id === 'quest') stageCards(L, 'questions', off);
  else { demoOn(L); const it = materialCard(L, id); if (it) show(L, it, off); }
  t.undo = [];
  paintCaps();
  paintStatus();
}
// Nobody speaks and nothing waits for an answer: on with the lesson. A question of the live teacher waits for its answer first
function clipTick(L, now) {
  if (!L.arm || !L.live || !L.clips || L.paused || L.failed || !Live.ready || L.soft.length || !calm(L) || L.ear && L.ear.state !== 'idle' || typingNow(L)) return;
  if (now - L.lastEnd < 260 || L.lastEnd < L.arm || L.utt && !L.utt.done && L.utt.over && !L.utt.text && now - L.utt.endAt < 2500) return;
  if (isTask(L.on) && !answered(L.on)) return;
  if (/\?\s*$/.test(L.lastSaid || '')) { L.arm = 0; return; }
  if (!Clip.on(L)) { L.arm = 0; return void say(L, () => `[Go on: ${nextTask(L)}]`); }
  const id = clipNext(L);
  if (id === 'scene' && !L.level) {
    const lv = guessLevel(L);
    // the recordings are for beginners: with anyone else the teacher speaks itself
    if (!CLIP_LV.includes(lv)) { L.arm = 0; return void say(L, () => MSG.trialDemo(L)); }
    Object.assign(L, { level: lv, pack: demoFor(lv) });
    L.tasks = L.pack.tasks;
  }
  if (id && (L.cutAt || !(L.clipped || []).includes(id))) return clipPlay(L, id);
  L.arm = 0;
  say(L, () => `[Go on: ${nextTask(L)}]`);
}
