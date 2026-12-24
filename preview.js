'use strict';
// The lesson as it looks, for the phone on the main page. It is this same page with this same code, opened in a frame with
// ?preview=phone: no microphone, no network, and nothing is saved. The words and
// the tasks are those of the trial lesson. The main page says which part of the lesson to show.
(() => {
  const PACK = DEMO.A2;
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
  // no line is opened ahead here and nothing is asked of a model: otherwise every visitor of the main page would do it
  freshen = () => {};
  const ear = { get speaking() { return !!mouth; }, get level() { return mouth ? 0.02 + speech(clock - mouth.from, 0.13) : 0.002; }, drop() {}, push() {}, stop() {}, end() {} };

  // ---------- the lesson ----------
  function begin() {
    const L = S.L = {
      t: teacher(), lesson: TRIAL, len: 10, trial: true, first: false, review: [], level: null, strengths: '', focus: [], summary: '', homework: '', next: '',
      desk: [], on: null, view: [], front: null, peek: null, fx: [], told: '', boards: [], wins: [],
      pack: PACK, near: false, row: 0, tasks: [], taskCards: {}, taskLog: [], asked: [], qCards: {}, tested: [], own: '', skipTest: false, q: 0, right: 0, wrong: 0, lastCheck: null, lastFix: null, redoT: 0,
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

  // ---------- the words ----------
  // the words of one topic; [the word, its translation, how its letters lie when it is taken apart]
  const WORDS = [['beach', 'пляж', [3, 1, 4, 0, 2]], ['plane', 'самолёт', [2, 4, 0, 3, 1]], ['hotel', 'гостиница', [4, 2, 0, 1, 3]], ['ocean', 'океан', [1, 3, 4, 0, 2]]];
  const pw = document.createElement('div');
  pw.className = 'pw';
  pw.innerHTML = `<div class="pw-l"><i class="en-p"></i><div class="pw-t"><b>Путешествия</b><span></span></div><div class="pw-w"><div class="pw-v">${'<i></i>'.repeat(5)}</div><b lang="en"></b><p></p></div><div class="pw-k">${'<i></i>'.repeat(7)}</div></div><div class="pw-b" lang="en"></div><div class="pw-g">Дальше</div>`;
  const words = () => { if (!pw.isConnected) document.body.append(pw); over(pw); return pw; };
  async function word(w, i) {
    const [en, ru, mix] = WORDS[i], q = s => w.querySelector(s), b = q('.pw-w b'), k = q('.pw-b'), n = en.length, dots = q('.pw-k').children;
    q('.pw-t span').textContent = `${i + 1}\u00a0из\u00a07`;
    q('.pw-g').classList.remove('on');
    b.innerHTML = [...en].map(c => `<i><u>${c}</u></i>`).join('');
    q('.pw-w p').textContent = ru;
    k.style.setProperty('--n', n);
    k.innerHTML = mix.map(j => `<i class="no"><u>${en[j]}</u></i>`).join('');
    // it falls into its place and is said aloud
    [...b.children].forEach((x, j) => move(x, [{ opacity: 0, transform: `translate3d(0,-78px,0) rotate(${(j % 2 ? 1 : -1) * 16}deg)` }, { opacity: 1, offset: 0.24 }, { opacity: 1, transform: 'none' }], { duration: 820, delay: j * 55, easing: SPRING, fill: 'backwards' }));
    move(q('.pw-w p'), [{ opacity: 0, transform: 'translate3d(0,9px,0)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 420, fill: 'backwards' });
    await wait(0.55);
    [...q('.pw-v').children].forEach((x, j) => move(x, [0.2, 0.9, 0.35, 1, 0.45, 0.8, 0.2].map((v, m) => ({ transform: `scaleY(${Math.max(0.2, v * (0.6 + 0.4 * Math.sin(j * 1.7 + m)))})` })), { duration: 900, easing: 'ease-in-out' }));
    await wait(1.35);
    // from its place to that of the same letter: b above, k below
    const fly = (from, to, ms, up) => {
      const a = from.getBoundingClientRect(), z = to.getBoundingClientRect(), u = to.firstElementChild, s = parseFloat(getComputedStyle(from).fontSize) / parseFloat(getComputedStyle(to).fontSize);
      from.classList.add('no'); to.classList.remove('no');
      move(u, [{ transform: `translate3d(${a.left + a.width / 2 - z.left - z.width / 2}px,${a.top + a.height / 2 - z.top - z.height / 2}px,0) scale(${s})` }, { transform: 'none' }], { duration: ms, easing: up ? SPRING : EASE });
    };
    mix.forEach((j, m) => setTimeout(() => { if (name === 'words') fly(b.children[j], k.children[m], 620); }, m * 50));
    await wait(1.15);
    for (let j = 0; j < n; j++) {
      const t = k.children[mix.indexOf(j)];
      press(t);
      await wait(0.1);
      fly(t, b.children[j], 520, true);
      await wait(0.2);
    }
    await wait(0.3);
    dots[i].classList.add('on');
    q('.pw-g').classList.add('on');
    await wait(0.75);
    press(q('.pw-g'));
    await wait(0.3);
  }

  // ---------- the homework ----------
  // a real sheet (hw.js) that lies over the call; the same finger answers on it
  const HOME = [
    { k: 'gap', q: [{ a: 'We ', z: ' to the park last\u00a0Sunday.', o: ['go', 'went', 'goed'], r: 1, ru: 'В\u00a0прошлое воскресенье мы ходили в\u00a0парк.' }, { a: '', z: ' they go home?', o: ['Did', 'Are', 'Went'], r: 0, ru: 'Они ушли домой?' }] },
    { k: 'build', ask: 'Собери фразу', q: [{ en: 'We saw a great film.', ru: 'Мы посмотрели отличный фильм.', w: ['film', 'saw', 'a', 'We', 'great'] }] },
    { k: 'trans', q: [0] }, { k: 'words', q: [0] }, { k: 'ear', q: [0] }
  ], ph = document.createElement('div');
  ph.className = 'ph';
  let sheet = null, tools = null;
  const loadSheet = () => tools || (tools = Promise.all([loadStyle('hw.css'), ['pen.js', 'right.js', 'train.js', 'hw.js'].reduce((p, x) => p.then(() => loadScript(x)), Promise.resolve())]));
  // the layers over the call: one of them is seen, or none
  const over = el => { for (const x of [pw, ph]) x.classList.toggle('on', x === el); };

  // ---------- the parts of the lesson ----------
  const L0 = () => S.L;
  // from any place to the beginning of a part, without a jump: cards leave, the light comes back
  function clean(keep) {
    const L = S.L;
    over(null);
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
    ['Past Simple – это вчера', 'time', '.-2.4 We *went* to the park; .-1 We *saw* a film', ''],
    ['Вопрос начинается с\u00a0did', 'order', 'They *went* home. > [Did] they *go* home?', 'Они ушли домой?'],
    ['Неправильные глаголы меняются целиком', 'turn', 'go > *went*; see > *saw*; buy > *bought*', '']
  ], drawn = Promise.all([loadStyle('figure.css'), loadScript('figure.js')]);
  const part = (i, off) => { const [title, k, f, ru] = TH[i]; show(S.L, { k: 'theory', part: i + 1, of: TH.length, title, f: { k, s: f }, ru, x: [] }, off); };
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
    // the theory: a drawing comes with the words about it
    async theory() {
      clean();
      setStage(L0(), 'demo');
      paintStages();
      await drawn;
      for (;;) {
        await says('Всё это было вчера. We went, we saw.', { 'всё': s => part(0, s) });
        await wait(0.6); await answers('We went to the park.');
        await says('Отлично! А\u00a0в вопросе вперёд выходит did.', { 'а': s => part(1, s) });
        await wait(0.8); await answers('Did they go home?');
        await says('Yes, they did! И\u00a0ещё три глагола: go, see, buy.', { 'и': s => part(2, s) });
        await wait(0.6); await answers('Went, saw, bought.');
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
    // the homework: its answers are given, checked, and the next sheet comes
    async home() {
      if (mouth) mouth = null;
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
        await tap('.hq[data-i="0"] .hq-x[data-i="1"]');
        await wait(0.7);
        await tap('.hq[data-i="1"] .hq-x[data-i="0"]');
        await wait(0.6);
        await tap('.hw-f .en-go');
        await wait(1.7);
        await tap('.hw-f .en-go');
        await wait(1);
        // what is to be said comes when the student asks for it
        await tap('.hq-l .trb');
        await wait(1.1);
        for (const i of [3, 1, 2, 4, 0]) { await tap(`.hq-k .hq-x[data-i="${i}"]`); await wait(0.12); }
        await wait(0.4);
        await tap('.hw-f .en-go');
        await wait(2.4);
      }
    },
    // new words: a word comes, falls apart into letters, and the student puts it together again
    async words() {
      if (mouth) mouth = null;
      const w = words();
      for (;;) {
        for (const x of w.querySelectorAll('.on')) x.classList.remove('on');
        for (let i = 0; i < WORDS.length; i++) await word(w, i);
        await wait(1.6);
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

  document.documentElement.classList.add('pv', 'pv-phone');
  document.body.insertAdjacentHTML('beforeend', '<div class="pv-bar" aria-hidden="true"><b>9:41</b><span><svg viewBox="0 0 18 12"><path d="M1 8h2.4v3H1zM5.4 5.700h2.400V11H5.400zM9.8 3.300h2.400V11H9.800zM14.2.8h2.400V11h-2.400z"/></svg><svg viewBox="0 0 17 12"><path d="M1.3 4.500a10.2 10.2 0 0 1 14.4 0M3.9 7.200a6.5 6.5 0 0 1 9.2 0" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="8.5" cy="9.9" r="1.3"/></svg><svg viewBox="0 0 26 13"><rect x=".5" y=".5" width="22" height="12" rx="3.8" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="9" rx="2.5"/><path d="M24 4.300v4.400c.9-.4 1.5-1.2 1.5-2.200s-.6-1.8-1.5-2.200z" opacity=".5"/></svg></span></div><i class="pv-home"></i>');
  begin();
  Theme.put();
  loadStyle('preview.css').then(() => { if (window.parent !== window) window.parent.postMessage({ preview: PREVIEW }, location.origin); else { window.Preview.run(true); window.Preview.go('talk'); } });
})();
