'use strict';
// The lesson as it looks, for the phone on the main page. It is this same page with this same code, opened in a frame with
// ?preview=phone: no microphone, no network, and nothing is saved. The words and
// the tasks are those of the trial lesson. The main page says which part of the lesson to show.
(() => {
  const PACK = DEMO.A2;
  let clock = 0, last = 0, on = false, run = 0, timers = [], turn = null, mouth = null, name = '';

  // ---------- the line of the lesson ----------
  // Each part has its own stretch of it: another part, and the line glides there; inside a part it goes on with the talk, slower and slower
  const WAY = { talk: [0.04, 0.16], theory: [0.2, 0.36], task: [0.4, 0.56], scene: [0.6, 0.78], notes: [0.82, 0.95], home: [1, 1] };
  let since = 0, told = -1;
  paintStages = () => {
    const el = $('#c-prog'), [a, b] = WAY[name] || WAY.talk, k = a + (b - a) * (1 - Math.exp((since - clock) / 16));
    if (el && Math.abs(k - told) > 0.002) { told = k; setProg(el, k); }
  };

  // ---------- time: it stands still while nobody looks ----------
  const wait = sec => { const me = run; return new Promise(ok => timers.push({ at: clock + sec, ok, me })); };
  // the call draws itself in its own loop: here a step of it is made only while the device is in sight
  const play = loop;
  // a weak device: ten steps a second are enough for the words and the line, and between them the browser rests
  const next = () => Eco.on ? setTimeout(() => on && frame(performance.now()), 100) : requestAnimationFrame(frame);
  function frame(now) {
    if (!on) return;
    next();
    clock += Math.min(Eco.on ? 0.25 : 0.1, (now - last) / 1000);
    last = now;
    for (const t of timers.filter(t => t.me !== run || t.at <= clock)) { timers.splice(timers.indexOf(t), 1); if (t.me === run) t.ok(); }
    if (Eco.on && S.L.orb && !S.L.orb.rare) rare(S.L.orb);
    play(true);
    paintStages();
  }

  // ---------- the voices: no sound, only its loudness, so that the light moves as it does in a lesson ----------
  const speech = (x, k) => k * (0.34 + 0.66 * Math.abs(Math.sin(x * 14.3))) * (0.72 + 0.28 * Math.sin(x * 5.1 + 1)) * (0.8 + 0.2 * Math.sin(x * 2.3));
  const secOf = w => /^_/.test(w) ? 0.75 : 0.13 + w.replace(/[^\p{L}\p{N}]/gu, '').length * 0.052;
  Snd.at = t => t.from == null ? 0 : Math.min(t.len, clock - t.from);
  Snd.left = () => turn && !turn.done && turn.state === 'play' ? Math.max(0, turn.len - (clock - turn.from)) : 0;
  Snd.level = () => {
    const x = turn && Snd.left() > 0 ? clock - turn.from : -1;
    return x >= 0 && turn.say.some(([a, b]) => x >= a && x < b) ? speech(x, 0.2) : 0;
  };
  Snd.cut = t => { if (t.state === 'play') { t.state = 'cut'; t.stopAt = Snd.at(t); } };
  Snd.stop = Snd.duck = Snd.release = () => {};
  Object.assign(Live, { ready: true, everReady: true, sendText: () => true, audio() {}, begin() {}, end() {}, close() {}, connect() {} });
  // no line is opened ahead here and nothing is asked of a model: otherwise every visitor of the main page would do it
  freshen = () => {};
  const ear = { get speaking() { return !!mouth; }, get level() { return mouth ? 0.02 + speech(clock - mouth.from, 0.13) : 0.002; }, drop() {}, push() {}, stop() {}, end() {} };

  // ---------- the lesson ----------
  function begin() {
    // the demo of the first lesson: no test before it, nothing is sent and nobody is waited for
    S.L = Object.assign(blankLesson(TRIAL, true, false), { pack: PACK, stage: 'demo', live: true, warned: true, fresh: false, watchAt: Infinity, ear, mic: true, hold: false, actAt: 0, stepAt: 0 });
    S.notes = [];
    S.trSeen = true;
    document.body.classList.add('in-call');
    renderCall();
    paintTimer(6.4 * 60000);
  }

  // the teacher says a line; what is shown with it comes at the word it belongs to: { word: run(second) }
  async function says(x, at = {}) {
    const L = S.L, t = new Turn();
    let s = 0.12;
    t.say = [];
    for (const w of x.split(' ')) {
      const d = secOf(w);
      t.marks.push({ i: t.raw.length, t: s });
      t.raw += w + ' ';
      if (!/^_/.test(w)) t.say.push([s, s + d]);
      s += d + (/[.!?…]$/.test(w) ? 0.36 : /[,;:—]$/.test(w) ? 0.16 : 0.02);
    }
    Object.assign(t, { len: s, over: true, state: 'play', from: clock });
    t.read();
    if (L.utt) L.utt.done = true;
    L.waitSince = 0;
    turn = L.turn = t;
    for (const [w, fn] of Object.entries(at)) { const k = t.words.find(q => q.x.toLowerCase().startsWith(w)); fn(k ? k.t : 0.1); }
    paintCaps();
    await wait(s + 0.1);
  }
  // the student answers aloud: the words come when the phrase is over, and the app checks the answer as in a lesson
  async function answers(x, heard = x) {
    const L = S.L, u = L.utt = { at: Date.now(), endAt: 0, frames: [], sent: false, over: false, done: false, voiced: 0, raw: x, text: '', full: '', log: null, el: null, before: null, more: false, cut: null };
    mouth = { from: clock };
    paintCaps();
    await wait(x.split(' ').reduce((s, w) => s + secOf(w) + 0.05, 0.25));
    mouth = null;
    Object.assign(u, { over: true, endAt: Date.now() });
    L.waitSince = Date.now();
    await wait(0.22);
    studentSaid(L, u, heard);
    await wait(0.62);
  }
  const card = (it, off) => { show(S.L, it, off); later(S.L, () => pinNote(S.L, it), off); };
  const TASKS = [PACK.tasks[0], { k: 'choose', p: 'We ___ a great film last night.', o: ['see', 'saw', 'seen'], a: 'saw', h: 'see → saw' }];
  const task = (i, off) => { const L = S.L, t = TASKS[i], it = taskCard(t, i + 1, 3); L.taskLog = L.taskLog.filter(x => x.prompt !== it.prompt).concat(it); show(L, it, off); return it; };
  // a note as the lesson keeps it
  const note = it => pinNote(S.L, it);

  // ---------- a finger on the phone ----------
  // only the button itself answers to the finger: a mark on the screen would be one more thing to look at
  const press = el => { if (el.animate) el.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.86)', opacity: 0.55, offset: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' }); };
  async function tap(sel) {
    if (!$(sel)) return;
    await wait(0.3);
    if ($(sel)) press($(sel));
    await wait(0.2);
    const b = $(sel);
    if (b) b.click();
  }

  // ---------- the homework ----------
  // a real sheet (hw.js) that lies over the call; the same finger answers on it
  const HOME = [
    { k: 'gap', q: [{ a: 'We ', z: ' to the park last\u00a0Sunday.', o: ['go', 'went', 'goed'], r: 1, ru: 'В\u00a0прошлое воскресенье мы ходили в\u00a0парк.' }, { a: '', z: ' they go home?', o: ['Did', 'Are', 'Went'], r: 0, ru: 'Они ушли домой?' }, { a: 'She ', z: ' me last week.', o: ['calls', 'call', 'called'], r: 2, ru: 'Она позвонила мне на\u00a0прошлой неделе.' }, { a: 'I ', z: ' tired yesterday.', o: ['am', 'was', 'were'], r: 1, ru: 'Вчера у\u00a0меня не\u00a0было сил.' }] },
    { k: 'build', ask: 'Собери фразу', q: [{ en: 'We saw a great film.', ru: 'Мы посмотрели отличный фильм.', w: ['film', 'saw', 'a', 'We', 'great'] }] },
    { k: 'trans', q: [0] }, { k: 'words', q: [0] }, { k: 'ear', q: [0] }
  ], ph = document.createElement('div');
  ph.className = 'ph';
  let sheet = null, tools = null;
  const loadSheet = () => tools || (tools = Promise.all([loadStyle('hw.css'), ['pen.js', 'right.js', 'train.js', 'hw.js'].reduce((p, x) => p.then(() => loadScript(x)), Promise.resolve())]));
  // it lies over the call, or it does not
  const over = el => ph.classList.toggle('on', el === ph);
  // under a sheet that covers it the light of the teacher rests
  let under = false;
  const rest = yes => { under = yes; const o = S.L.orb, me = run; if (!o) return; if (!yes) { if (on) o.start(); } else wait(0.7).then(() => { if (under && me === run) o.stop(); }); };

  // ---------- the parts of the lesson ----------
  const L0 = () => S.L;
  // from any place to the beginning of a part, without a jump: cards leave, the light comes back
  function clean(keep) {
    const L = S.L;
    over(null);
    rest(false);
    mouth = null;
    if (L.turn && !L.turn.done) { if (Snd.at(L.turn) > 1) stopTurn(L, L.turn); else dropTurn(L, L.turn); }
    L.fx = [];
    turn = null;
    L.waitSince = 0;
    if (L.utt) L.utt.done = true;
    if (keep !== 'notes' && drawerTab()) closeDrawer();
    L.peek = null;
    if (!keep) { L.view = []; L.desk = []; L.front = L.on = null; L.wins = []; }
    paintBoard(); paintCaps(); paintTasks();
  }
  // the parts of a theory: their drawings are made before the eyes of the student, see figure.js
  const TH = [
    ['В\u00a0прошлом глагол меняется', 'order', 'We *go* to\u00a0the\u00a0park ~every\u00a0day~. > We *went* to\u00a0the\u00a0park ~yesterday~.', 960],
    ['Так меняются многие глаголы', 'turn', 'see > *saw*; buy > *bought*; have > *had*'],
    ['Вопрос начинается с\u00a0did', 'order', 'They *went* home. > [Did] they *go* home?', 500]
  ], drawn = Promise.all([loadStyle('figure.css'), loadScript('figure.js')]);
  const part = (i, off) => { const [title, k, s, hold] = TH[i]; show(S.L, { k: 'theory', part: i + 1, of: TH.length, title, f: { k, s, hold }, ru: '', x: [] }, off); };
  const newLesson = () => { const L = S.L; L.taskLog = []; L.right = L.wrong = 0; L.lastCheck = null; };
  const PARTS = {
    // only a talk: the light of the teacher and the captions
    async talk() {
      clean();
      setStage(L0(), 'hello');
      paintStages();
      const fresh = !L0().log.length;
      if (fresh) await says(`Hi! I'm ${L0().t.name}. How was your weekend?`); else await says('So, how was your weekend?');
      for (;;) {
        await wait(0.35); await answers('It was great! I met my friends.');
        await says('Oh, nice! What did you do together?');
        await wait(0.35); await answers('We cooked pasta and watched a film.');
        await says('Sounds like a perfect evening! Was the film good?');
        await wait(0.35); await answers('Yes, it was very funny.');
        await says('Ha, I love comedies! And what about Sunday?');
        await wait(0.35); await answers('On Sunday I stayed at home.');
        await says('Good, everybody needs a quiet day. Do you often cook at home?');
        await wait(0.35); await answers('Yes, almost every day.');
        await says('Lovely! So, how was your weekend? Tell me one more thing.');
      }
    },
    // the theory: a drawing comes with the words about it
    async theory() {
      clean();
      setStage(L0(), 'demo');
      paintStages();
      await drawn;
      for (;;) {
        await says('Каждый день we go. А\u00a0вчера уже не\u00a0go, а\u00a0went.', { 'каждый': s => part(0, s) });
        await wait(0.9); await answers('Yesterday we went to the park.');
        await says('Отлично! Смотри, ещё три: saw, bought, had.', { 'смотри': s => part(1, s) });
        await wait(0.9); await answers('We saw a film.');
        await says('Yes! А\u00a0в вопросе вперёд выходит did.', { 'а': s => part(2, s) });
        await wait(1); await answers('Did they go home?');
        await says('Perfect!');
        await wait(1.6);
      }
    },
    // a mistake is put right at once, and a task on it follows: the answer said aloud goes into the gap by itself
    async task() {
      clean();
      // the sheet of the next step is brought meanwhile
      loadSheet().catch(() => { tools = null; });
      setStage(L0(), 'demo');
      for (;;) {
        newLesson();
        await says('And on Sunday?');
        await answers('I goed to the park.');
        await wait(0.35);
        await says('Почти! Go, went: так меняется этот глагол.', { 'почти': s => show(L0(), { k: 'fix', said: 'I goed to the park.', correct: 'I went to the park.', note: 'Неправильный глагол: go → went' }, s) });
        await wait(1);
        await says('Проверим. Last Sunday I ___ to the park.', { last: s => task(0, s) });
        await wait(0.4); await answers('I went to the park.');
        await says('Exactly! Went.');
        await wait(0.5);
        await says('We ___ a great film last night.', { we: s => task(1, s) });
        await wait(0.3); await answers('We saw a great film.');
        await says('Yes, saw! You are doing really well.');
        await wait(2.2);
        clean();
      }
    },
    // a scene of everyday life: the teacher plays the other side
    async scene() {
      clean();
      loadSheet().catch(() => { tools = null; });
      setStage(L0(), 'demo');
      for (;;) {
        await says('Теперь по ролям: ты в отеле, а я за стойкой.', { 'теперь': s => show(L0(), { k: 'role', scene: 'Отель. Ты заселяешься поздно вечером', start: 'Good evening! Do you have a reservation?', phrases: ['I booked a room for …', 'Is breakfast included?', 'What time is check-out?'] }, s) });
        await wait(0.4);
        await says('Good evening! Do you have a reservation?');
        await wait(0.35); await answers('Yes, I booked a room for two nights.');
        await says('Great! May I see your passport, please?');
        await wait(0.35); await answers('Sure, here you are.');
        await says('Thank you. Your room is on the third floor.');
        await wait(0.4); await answers('Is breakfast included?');
        await says('Yes, it is! From seven to ten.');
        await wait(0.4); await answers('Great, thank you!');
        await says('Отлично, ты справишься в любом отеле.');
        await wait(1.4);
      }
    },
    // the notebook: what was on the screen is already there, and the newest thing comes while he speaks
    async notes() {
      clean('notes');
      setStage(L0(), 'demo');
      rest(true);
      const L = L0();
      Object.assign(L, { lesson: { ...L.lesson, t: 'Отель' }, elapsed: 3.6 * 60000 });
      const open = i => { const b = document.querySelectorAll('#drawer .nc > h3 > button')[i]; if (b && b.getAttribute('aria-expanded') !== 'true') { press(b.parentElement.parentElement); b.click(); } };
      for (;;) {
        L.notes = []; S.notes = []; L.nopen = undefined;
        pinNote(L, { k: 'table', title: 'Глаголы в прошлом', cols: PACK.table.cols, rows: PACK.table.rows.slice(0, 4) });
        if (!drawerTab()) openDrawer('notes'); else paintDrawer(true);
        await wait(1.7);
        L.nopen = undefined;
        pinNote(L, { k: 'words', words: [['reservation', 'бронь'], ['breakfast', 'завтрак'], ['third floor', 'третий этаж'], ['check-out', 'выезд']].map(([en, ru]) => ({ en, ru })) });
        paintDrawer();
        await wait(2.2);
        L.nopen = undefined;
        pinNote(L, { k: 'fixes', title: 'Исправления', list: [{ said: 'I goed to the park.', correct: 'I went to the park.', note: 'go → went' }] });
        paintDrawer();
        await wait(2.6);
        open(1); await wait(2.4); open(2); await wait(3);
      }
    },
    // the homework: its answers are given, checked, and the next sheet comes
    async home() {
      if (mouth) mouth = null;
      if (drawerTab()) setTimeout(closeDrawer, 420);
      rest(true);
      const me = run;
      await loadSheet();
      if (me !== run) return;
      if (!ph.isConnected) document.body.append(ph);
      for (;;) {
        if (sheet) sheet.stop();
        const how = new Map();
        sheet = new Paper({ into: ph, title: 'Домашнее задание', sub: '', t: S.L.t, how: T => how.get(T) || [], draft: () => null, keep() {}, step: (T, i, k) => { const h = how.get(T) || []; h[i] = k; how.set(T, h); }, close() {}, end() {} });
        sheet.fill(HOME);
        sheet.open(0, true);
        void ph.offsetWidth;
        over(ph);
        await wait(1.1);
        for (const [i, q] of HOME[0].q.entries()) { await tap(`.hq[data-i="${i}"] .hq-x[data-i="${q.r}"]`); await wait(0.85); }
        await tap('.hw-f .en-go');
        await wait(1.7);
        await tap('.hw-f .en-go');
        await wait(1);
        for (const i of [3, 1, 2, 4, 0]) { await tap(`.hq-k .hq-x[data-i="${i}"]`); await wait(0.12); }
        await wait(0.4);
        await tap('.hw-f .en-go');
        await wait(1.3);
        // what it means can be looked at when it is put together
        await tap('.hq-l .trb');
        await wait(2.2);
      }
    }
  };

  // The first moment stands still: the main page shows a picture of the very same (tools/looks.cjs takes it), so nobody sees when
  // the living page takes its place. The ball is full, as it is while the teacher speaks
  const pose = () => { const o = S.L.orb; paintStages(); if (!o || !o.ready) return; o.stop(); Object.assign(o.v, { rg: 0, th: 0, hr: 0, lv: 0 }); Object.assign(o, { mode: 'ball', w: 11, t: 3 }); if (o.to) { o.at = { ...o.to }; o.from = null; } o.draw(); };
  function first(done) {
    const till = performance.now() + 4000, go = () => {
      const o = S.L.orb;
      if (o && o.ok && (!o.ready || o.veil) && performance.now() < till) return void setTimeout(go, 30);
      pose();
      if (o && o.ready) whenDrawn(o.gl, done); else done();
    };
    go();
  }

  // A weak device: the light is drawn while it finds its place, and then it stands. The voice only makes its picture a little larger,
  // that costs nothing: before it the light alone took half of the time of the page
  function rare(o) {
    const start = o.start;
    let id = 0;
    Object.assign(o, {
      rare: true,
      start() { clearTimeout(id); id = setTimeout(() => o.stop(), 2600); start.call(o); },
      set(mode, level = 0) {
        const at = o.at, k = mode === 'talk' && at && !at.h ? 1 + 0.07 * Math.min(1, level) : 1;
        if (at) Object.assign(o.c.style, { transformOrigin: `${at.x}px ${at.y}px`, scale: k.toFixed(3), transition: 'scale .22s linear' });
      }
    });
    o.mode = 'ball';
    o.start();
  }

  // ---------- what the main page calls ----------
  window.Preview = {
    get part() { return name; },
    go(part) {
      if (!PARTS[part] || part === name) return;
      name = part;
      since = clock;
      run++;
      PARTS[part]().catch(e => console.error(e));
    },
    // the time of the lesson goes on only while the device is in sight
    run(yes) {
      if (on === yes) return;
      on = yes;
      if (on) { last = performance.now(); next(); if (S.L.orb && !under) S.L.orb.start(); } else if (S.L.orb) S.L.orb.stop();
    },
    theme() { Theme.put(); if (!on) pose(); else if (S.L.orb && S.L.orb.rare) S.L.orb.start(); },
    pose,
    // the page around it cannot keep up: a smaller light, every second frame
    lean() { const o = S.L.orb; if (o) { o.max = Math.min(o.max, 2e5); o.skip = true; } }
  };

  document.documentElement.classList.add('pv', 'pv-phone');
  document.body.insertAdjacentHTML('beforeend', '<div class="pv-bar" aria-hidden="true"><b>9:41</b><span><svg viewBox="0 0 18 12"><path d="M1 8h2.4v3H1zM5.4 5.700h2.400V11H5.400zM9.8 3.300h2.400V11H9.800zM14.2.8h2.400V11h-2.400z"/></svg><svg viewBox="0 0 17 12"><path d="M1.3 4.500a10.2 10.2 0 0 1 14.4 0M3.9 7.200a6.5 6.5 0 0 1 9.2 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="8.5" cy="9.9" r="1.3"/></svg><svg viewBox="0 0 26 13"><rect x=".5" y=".5" width="22" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="9" rx="2.5"/><path d="M24 4.300v4.400c.9-.4 1.5-1.2 1.5-2.200s-.6-1.8-1.5-2.200z" opacity=".5"/></svg></span></div><i class="pv-home"></i>');
  begin();
  Theme.put();
  loadStyle('preview.css').then(() => { if (window.parent !== window) first(() => window.parent.postMessage({ preview: PREVIEW }, location.origin)); else { window.Preview.run(true); window.Preview.go('talk'); } });
})();
