'use strict';
// The lesson as it looks, for the phone and the computer on the main page. It is this same page with this same code,
// opened in a frame with ?preview=phone or ?preview=mac: no microphone, no network, and nothing is saved. The words and
// the tasks are those of the trial lesson. The main page says which part of the lesson to show.
(() => {
  const PACK = DEMO.A2, MAC = PREVIEW === 'mac';
  let clock = 0, last = 0, on = false, run = 0, timers = [], turn = null, mouth = null, name = '';

  // ---------- time: it stands still while nobody looks ----------
  const wait = sec => { const me = run; return new Promise(ok => timers.push({ at: clock + sec, ok, me })); };
  // the call draws itself in its own loop: here a step of it is made only while the device is in sight
  const play = loop;
  function frame(now) {
    if (!on) return;
    requestAnimationFrame(frame);
    clock += Math.min(0.1, (now - last) / 1000);
    last = now;
    for (const t of timers.filter(t => t.me !== run || t.at <= clock)) { timers.splice(timers.indexOf(t), 1); if (t.me === run) t.ok(); }
    play(true);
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
  const ear = { get speaking() { return !!mouth; }, get level() { return mouth ? 0.02 + speech(clock - mouth.from, 0.13) : 0.002; }, drop() {}, push() {}, stop() {}, end() {} };

  // ---------- the lesson ----------
  function begin() {
    const L = S.L = {
      t: teacher(), lesson: TRIAL, len: 10, trial: true, first: false, review: [], level: null, strengths: '', focus: [], summary: '', homework: '', next: '',
      desk: [], on: null, view: [], front: null, peek: null, fx: [], told: '', boards: [], wins: [],
      pack: PACK, packIn: true, prep: false, tasks: [], taskCards: {}, taskLog: [], asked: [], qCards: {}, tested: [], own: '', skipTest: false, q: 0, right: 0, wrong: 0, lastCheck: null, lastFix: null, redoT: 0,
      mistakes: [], words: [], parked: [], notes: [], facts: [], added: [],
      turn: null, fresh: false, utt: null, log: [], seq: 0, holdUntil: 0, mute: false, dropping: 0, notesTo: [], soft: [], softAt: 0, lastSaid: '', saidAt: 0, heardAt: 0,
      stage: 'demo', stageAt: 0, nudged: [], live: true, elapsed: 0, t0: 0, tick: null, warned: true, timeUp: false, ending: 0, finishing: 0, confused: 0,
      lastOut: 0, lastEnd: 0, lastIn: 0, actAt: 0, toolAt: 0, waitSince: 0, kicks: 0, kickAt: 0, pokes: 0, pokeAt: 0, watchAt: Infinity,
      mic: true, hold: false, ear, ended: false, paused: false, failed: false, typing: '', fixing: null, lv: 0
    };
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

  // ---------- a finger on the phone, a pointer on the computer ----------
  // on the phone only the button itself answers to the finger: a mark on the screen would be one more thing to look at
  let hand = null;
  const press = el => { if (el.animate) el.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.86)', opacity: 0.55, offset: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'ease-out' }); };
  async function tap(sel, hold = 0.12) {
    const el = $(sel);
    if (!el) return;
    if (MAC) {
      if (!hand || !hand.isConnected) { hand = document.createElement('i'); hand.className = 'pv-cursor'; hand.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5.2 3.1 19 13.3l-6.3.7 3.5 6.6-2.7 1.4-3.4-6.6-4.5 4.4z"/></svg>'; document.body.append(hand); }
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, put = (a, b, k = 1) => `translate(${a}px,${b}px) scale(${k})`, a = hand._at || { x: window.innerWidth * 0.62, y: window.innerHeight * 0.86 };
      hand._at = { x, y };
      move(hand, [{ transform: put(a.x, a.y), opacity: hand._on ? 1 : 0 }, { opacity: 1, offset: 0.25 }, { transform: put(x, y), opacity: 1 }], { duration: 900, fill: 'forwards', easing: 'cubic-bezier(.5,0,.15,1)' });
      hand._on = true;
      await wait(0.98);
      move(hand, [{ transform: put(x, y) }, { transform: put(x, y, 0.84) }, { transform: put(x, y) }], { duration: 260, fill: 'forwards' });
      await wait(hold);
    } else { await wait(0.3); const b = $(sel); if (b) press(b); await wait(hold + 0.08); }
    const b = $(sel);
    if (b) b.click();
  }
  // nothing of it stays when another part of the lesson begins
  const away = () => { if (hand && hand._on) { hand._on = false; const h = hand, o = getComputedStyle(h).opacity, a = move(h, [{ opacity: o }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); hand = null; if (a) a.onfinish = () => h.remove(); else h.remove(); } };

  // ---------- the parts of the lesson ----------
  const L0 = () => S.L;
  // from any place to the beginning of a part, without a jump: cards leave, the light comes back
  function clean(keep) {
    const L = S.L;
    mouth = null;
    if (L.turn && !L.turn.done) { if (Snd.at(L.turn) > 1) stopTurn(L, L.turn); else dropTurn(L, L.turn); }
    L.fx = [];
    turn = null;
    L.waitSince = 0;
    if (L.utt) L.utt.done = true;
    if (keep !== 'notes' && drawerTab()) closeDrawer();
    L.peek = null;
    if (!keep) { L.view = []; L.desk = []; L.front = L.on = null; L.wins = []; }
    away();
    paintBoard(); paintCaps(); paintTasks();
  }
  // a rule short enough for the phone in the hand
  const table = tableCard(PACK.table), rule = MAC ? ruleCard(PACK.rule) : ruleCard({ title: 'Past Simple: о прошлом', lines: ['Обычные глаголы: work → worked', 'Неправильные: go → went, see → saw'], example: 'Last weekend I went to the cinema and saw a new film.', hook: '' });
  const newLesson = () => { const L = S.L; L.taskLog = []; L.right = L.wrong = 0; L.lastCheck = null; };
  const PARTS = {
    // only a talk: the light of the teacher and the captions
    async talk() {
      clean();
      setStage(L0(), 'hello');
      paintStages();
      const first = !L0().log.length;
      if (first) { await wait(0.5); await says(`Hi! I'm ${L0().t.name}. How was your weekend?`); } else await says('So, how was your weekend?');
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
    // the rule and the table come with the words about them
    async rule() {
      clean();
      setStage(L0(), 'demo');
      paintStages();
      for (;;) {
        await says('Правило: о прошлом говорим went, saw, bought.', { 'правило': () => card(rule, 0) });
        await wait(0.5);
        await says('А вот таблица. Go, went. See, saw.', { 'таблица': s => card(table, s) });
        await wait(0.35); await answers('I went, I saw.');
        await says('Perfect! And what is buy in the past?');
        await wait(0.45); await answers('Bought.');
        await says('Yes! I bought, you bought, she bought. Очень хорошо.');
        await wait(2);
      }
    },
    // an answer said aloud goes into the gap by itself
    async task() {
      clean();
      setStage(L0(), 'demo');
      for (;;) {
        newLesson();
        await says('Last Sunday I ___ to the park.', { last: () => task(0, 0) });
        await wait(0.3); await answers('Went.');
        await says('Exactly! Last Sunday, so it is went.');
        await wait(0.4);
        await says('We ___ a great film last night.', { we: s => task(1, s) });
        await wait(0.3); await answers('We saw a great film.');
        await says('Yes, saw! You are doing really well.');
        await wait(2.4);
      }
    },
    // heard wrong: one tap, and the answer is said again
    async fix() {
      clean();
      setStage(L0(), 'demo');
      for (;;) {
        newLesson();
        const L = L0();
        await says('We ___ a great film last night.', { we: () => task(1, 0) });
        await wait(0.3); await answers('Saw.', 'See.');
        const it = L.front;
        it.picked = it.options.indexOf('see');
        verdict(L, it, false, 'app');
        paintCaps();
        await wait(1.3);
        await tap('#c-hint [data-act=redo]', 0.16);
        L.utt.done = true;
        await wait(0.35);
        await says('Sorry! Say it once more, please.');
        await wait(0.35); await answers('Saw.');
        await says('Saw, of course! Теперь слышу правильно.');
        await wait(2.8);
      }
    },
    // the notebook is open, and the lesson writes in it: a rule, the words, a mistake that was put right
    async notes() {
      clean('notes');
      const L = L0();
      setStage(L, 'demo');
      paintStages();
      const words = wordsCard(PACK.words), wrong = { k: 'fixes', title: KIND.fixes, list: [{ said: 'I goed to the park', correct: 'I went to the park.', note: 'Неправильный глагол: go → went' }, { said: 'We see a film yesterday', correct: 'We saw a film yesterday.', note: 'Вчера уже прошло: see → saw' }] };
      const add = async (it, sec) => { note(it); await wait(sec); };
      for (;;) {
        L.notes = []; S.notes = []; L.nopen = undefined;
        note({ ...table });
        paintBoard(); paintNotes();
        if (drawerTab() !== 'notes') openDrawer('notes');
        await wait(1.1);
        await add({ ...rule }, 2.6);
        await add({ ...words }, 2.6);
        await add({ ...wrong }, 3.4);
        await tap('#drawer .nc:nth-child(3) h3 button');
        await wait(3.2);
        closeDrawer();
        await wait(0.7);
      }
    },
    // the computer: a rule is pinned at the side and stays there while the student answers
    async pin() {
      clean();
      setStage(L0(), 'demo');
      paintStages();
      await wait(0.3);
      for (;;) {
        const L = L0();
        newLesson();
        L.wins = []; L.view = []; L.desk = []; L.front = L.on = null;
        paintBoard();
        await says('Посмотри на таблицу. Go, went. See, saw. Эти глаголы просто запоминаем.', { 'таблицу': s => card(table, s) });
        await tap('#b-pin');
        await wait(0.8);
        away();
        await says('Last Sunday I ___ to the park. Which word is right?', { last: s => task(0, s) });
        await wait(0.5); await answers('Went.');
        await says('Exactly! Last Sunday, so it is went.');
        await says('We ___ a great film last night. What do you think?', { we: s => task(1, s) });
        await wait(0.5); await answers('We saw a great film.');
        await says('Yes, saw! You are doing really well.');
        await wait(2.6);
      }
    }
  };

  // ---------- what the main page calls ----------
  window.Preview = {
    get part() { return name; },
    go(part) {
      if (!PARTS[part] || part === name) return;
      name = part;
      run++;
      PARTS[part]().catch(e => console.error(e));
    },
    // the time of the lesson goes on only while the device is in sight
    run(yes) {
      if (on === yes) return;
      on = yes;
      if (on) { last = performance.now(); requestAnimationFrame(frame); if (S.L.orb) S.L.orb.start(); } else if (S.L.orb) S.L.orb.stop();
    },
    theme() { Theme.put(); },
    // the page around it cannot keep up: a smaller light, every second frame
    lean() { const o = S.L.orb; if (o) { o.max = Math.min(o.max, 2e5); o.skip = true; } },
    who(id) { S.teacher = id; const L = S.L; L.t = teacher(); $('.call').style.cssText = tv(L.t); if (L.orb) L.orb.colors(L.t.o); }
  };

  document.documentElement.classList.add('pv', MAC ? 'pv-mac' : 'pv-phone');
  if (!MAC) document.body.insertAdjacentHTML('beforeend', '<div class="pv-bar" aria-hidden="true"><b>9:41</b><span><svg viewBox="0 0 18 12"><path d="M1 8h2.4v3H1zM5.4 5.700h2.400V11H5.400zM9.8 3.300h2.400V11H9.800zM14.2.8h2.400V11h-2.400z"/></svg><svg viewBox="0 0 17 12"><path d="M1.3 4.500a10.2 10.2 0 0 1 14.4 0M3.9 7.200a6.5 6.5 0 0 1 9.2 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="8.5" cy="9.9" r="1.3"/></svg><svg viewBox="0 0 26 13"><rect x=".5" y=".5" width="22" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="9" rx="2.5"/><path d="M24 4.300v4.400c.9-.4 1.5-1.2 1.5-2.200s-.6-1.8-1.5-2.200z" opacity=".5"/></svg></span></div><i class="pv-home"></i>');
  begin();
  Theme.put();
  if (window.parent !== window) window.parent.postMessage({ preview: PREVIEW }, location.origin);
  else { window.Preview.run(true); window.Preview.go(MAC ? 'pin' : 'talk'); }
})();
