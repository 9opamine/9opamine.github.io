'use strict';
// What the page asks of our own server besides the account: the lessons, the tests and the texts of the model. There the teacher is
// told what to do, the minutes are counted and the marks are given. The page carries the voice, shows, and says how it went.
// Until the server says that it does all this (on), everything goes the old way, straight to the lesson server. That way is open
// from the old address of the site only: everywhere else there is no other server than ours.
const Wire = {
  on: !PREVIEW && (!OLD_HOME || store.get('wire', false) === true), known: PREVIEW, n: 0, t: 0, w: 0, out: null, mem: [],

  // The way of a visitor, for the numbers of the school: has seen the page, has come to the way in. One word goes out, each of them
  // once from a page; who it is nobody asks. What comes after it the server counts itself
  told: new Set(),
  // The owner's own browser (openOwner marks it) and one that a program drives, such as our checks of the site, are no visitors
  seen(what) { if (PREVIEW || navigator.webdriver || store.get('mine', false) || this.told.has(what)) return; this.told.add(what); Acc.ask('seen', { what }); },

  // ---------- which way ----------
  // Every answer of the server may say it (see send in acc.js). A lesson that is on stays on its way
  heard(live, now) {
    this.known = true;
    if (!OLD_HOME || live === this.on || (!now && S.L && (S.L.wire || Live.everReady))) return;
    store.set('wire', this.on = live);
    // the material of a lesson has one author: what the other one has written is unknown there
    S.packs = {};
    save();
  },
  // asked before the first line, when nothing has told it yet; a server that does not answer soon leaves everything as it was
  async ready() {
    const said = this.known ? null : Acc.ask('hello');
    if (said && OLD_HOME) await Promise.race([said, new Promise(r => setTimeout(r, 4000))]);
    return this.on;
  },
  // the counting lies in a small file of its own: only whoever asks for something needs it
  count(text, bits, signal) { return loadScript('toil.js').then(() => Toil.find(text, bits, signal)); },
  tz: () => -new Date().getTimezoneOffset(),
  // the server knows the student differently from this page: everything comes from there anew
  fresh() { Acc.rev = 0; S.know = {}; return Acc.sync(); },

  // ---------- the texts of the model ----------
  // one of them by its name (see ask.js): only what it is about goes out, what the model has to do is written there
  async text(name, x) {
    if (name === 'work') await this.flush();
    const b = name === 'pack' ? { key: x.key, talk: !!x.talk, ask: x.ask, tz: this.tz() } : name === 'work' ? { at: x.at } : { x };
    let r = await Acc.call('text/' + name, b);
    if (r.err === 'closed') { await Acc.sync(); r = await Acc.call('text/' + name, b); }
    if (r.err === 'off' && OLD_HOME) { this.heard(false, true); return askText(name, x); }
    if (!r.text) throw new Error(r.err || 'failed');
    return r.text;
  },

  // ---------- the line of a lesson ----------
  lesson: {
    start: o => Acc.call('lesson/start', o),
    again: (id, o) => Acc.call('lesson/again', { ...o, id }),
    done: (id, o) => Wire.put('lesson/done', { ...o, id })
  },
  // Every line needs a pass that lives a minute. Live.connect asks for it here and goes on when there is a line to go on with
  async dial() {
    const L = S.L, n = ++this.n, ls = L.lesson, o = { text: L.text, tz: this.tz(), line: lineState(L) };
    Live.ws = null;
    const r = await (L.wire ? this.lesson.again(L.wire, { ...o, key: ls.key, talk: !!ls.talk, ask: ls.ask }) : this.first(L, o));
    // a later call has its own answer
    if (S.L !== L || L.ended || n !== this.n) return;
    if (r.id) this.begun(L, r);
    if (L.paused || L.failed) return;
    if (!r.t) return this.no(L, r);
    let ws;
    try { ws = new WebSocket(`${API.replace(/^http/, 'ws')}/live?t=${r.t}&z=${Live.light ? 1 : 2}`); } catch { return this.no(L, r); }
    // before the first word the server says which beginning Google has taken, and whether the talk of before is remembered
    ws.addEventListener('message', ev => {
      const m = typeof ev.data === 'string' && ev.data.startsWith('{"studella":') ? JSON.parse(ev.data).studella : null;
      if (!m || ws !== Live.ws) return;
      // the next line to Google is open there, or could not be opened: see prepare and swap in voice.js
      if ('next' in m) Live.far(m.next);
      // a teacher that answers only after the app has looked at the words of the student
      else if (m.said) { let x = ''; try { x = S.L === L ? wordsMark(L) : ''; } catch (e) { console.error(e); } Live.send({ studella: { said: m.said, mark: x } }); }
      // it thinks ahead: what will the app say of these words?
      else if (m.guess) { let x = null; try { x = S.L === L ? foresee(L, String(m.x || '')) : null; } catch (e) { console.error(e); } Live.send({ studella: { guess: m.guess, mark: x } }); }
      else { Live.compat = m.compat; Live.slim = !!m.slim; Live.mind = !!m.mind; }
    });
    Live.connect(ws);
    if (L.packOut) Live.tag = '';
  },
  async first(L, o) {
    const ls = L.lesson, ask = { ...o, key: ls.key, talk: !!ls.talk };
    // what the student has chosen a moment ago has to be there before the lesson
    if (!Acc.even()) await Promise.race([(async () => { while (Acc.busy) await Acc.busy; await Acc.sync(); })(), new Promise(r => setTimeout(r, 8000))]);
    const r = await this.lesson.start(ask);
    if (r.err !== 'closed') return r;
    await this.fresh();
    return this.lesson.start(ask);
  },
  begun(L, r) {
    // the teacher and the screen have one material, and it is the server's
    const of = p => JSON.stringify([p.rule, p.tasks]), old = store.get('wl', null);
    if (r.pack && (!L.pack || of(L.pack) !== of(r.pack))) { S.packs[packKey(L.lesson)] = r.pack; setPack(L, r.pack); if (!L.on) stageCards(L, L.stage); }
    // written here and unknown there: it goes along with the next line (lineState in lesson.js)
    L.packOut = !!L.pack && !r.has;
    // how long the server keeps the lesson from now on, with all its pauses
    if (r.rest > 0) L.till = Date.now() + r.rest;
    if (L.wire) return;
    L.wire = r.id;
    // a lesson that was cut off here before this one
    if (old && Date.now() - old.t > 45000) this.put('lesson/done', old.x);
    clearInterval(this.t);
    this.t = setInterval(() => this.beat(L), 20000);
  },
  // somebody is here, even when nobody says a word: without this sign the server hangs up, and nobody pays for an empty room
  beat(L) {
    if (S.L !== L || L.ended) return clearInterval(this.t);
    // the marks of the tasks go along: the page may be gone before it can say how the lesson went
    if (Live.ready) Live.send({ studella: { n: this.marks(L) } });
    this.keep(L);
  },
  // the lesson so far: when the browser is closed in the middle, it is not lost
  keep(L) {
    const k = snapOf(L);
    if (Acc.s && L.wire && !L.ended) store.set('wl', { t: Date.now(), x: this.how(L, { at: Date.now(), log: L.log.filter(e => e.x).slice(-120).map(e => ({ r: e.r, x: e.x })), mistakes: L.mistakes, words: L.words, notes: L.notes, facts: L.facts, added: L.added, parked: L.parked, strengths: L.strengths, focus: L.focus, how: 'left' }), k: k && { ...k, id: L.wire } });
  },
  // the lesson of before has gone on in this page: the signs go on, too
  goesOn(L) { clearInterval(this.t); this.t = setInterval(() => this.beat(L), 20000); },
  // Is the lesson of the storage going on in another tab? Whoever holds it answers
  room: typeof BroadcastChannel === 'function' ? new BroadcastChannel('studella') : null,
  held(id) { return !this.room ? Promise.resolve(false) : new Promise(r => { const on = e => { if (e.data && e.data.here === id) { this.room.removeEventListener('message', on); r(true); } }; this.room.addEventListener('message', on); this.room.postMessage({ who: id }); setTimeout(() => { this.room.removeEventListener('message', on); r(false); }, 500); }); },
  // why there is no line, in the words the page has for it already: a refusal looks like a line that was shut with this reason
  no(L, r) {
    if (r.err === 'off' && OLD_HOME) { this.heard(false, true); return void loadModels().then(() => { if (S.L === L && !L.ended && !L.paused) Live.connect(); }); }
    if (r.err === 'over') return endLesson('ended');
    if (r.err === 'closed') return this.sheet('Этот урок сейчас закрыт', 'План изменился. Выбери в\u00a0нём урок ещё раз.', 'wire-plan', 'К плану');
    if (r.err === 'pay') { Acc.sync(); return this.sheet('Оплаченные уроки закончились', 'Выбери следующие, и\u00a0можно начинать.', 'pay-out', 'Выбрать уроки'); }
    // the first lesson costs nothing, so there is one for a person: the server counts accounts on a device and from an address. The test of
    // the level is free as well, and it is not for every day
    if (r.err === 'free') return r.why === 'level' ? this.sheet('Уровень определяли недавно', 'Через месяц проверку можно пройти снова. Уровень растёт и\u00a0без неё: после модулей и\u00a0экзаменов.', 'wire-plan', 'К\u00a0плану') : r.why === 'ip' ? this.sheet('Попробуй завтра', 'Сегодня из\u00a0этой сети начали много первых уроков. Через мобильный интернет урок начнётся сразу.', 'wire-plan', 'К\u00a0плану') : this.sheet('Бесплатный урок уже был', 'На\u00a0этом устройстве его прошли с\u00a0других аккаунтов. Войди в\u00a0тот, где он был, и\u00a0продолжай с\u00a0него.', 'wire-plan', 'К\u00a0плану');
    const [code, reason] = { day: [4430, `LIMIT_DAY ${r.left || 0}`], all: [4431, ''], often: [4429, ''], off: [4503, ''] }[r.err] || [1006, ''], ws = Live.ws = {};
    Live.onClose({ code, reason }, ws);
  },

  // the same button once more would not help here: there is another way out
  sheet(title, text, act, label) { fatal(text, title); openVeil(sheet('alertdialog', title, text, `<button class="btn wide" data-act="${act}">${label}</button><button class="btn glass wide" data-act="quit">Выйти</button>`)); },
  // the time of the lesson is over on the server: it ends as it would by the clock of the page
  shut(code) { if (code !== 4410) return false; endLesson('time'); return true; },

  // ---------- how it went ----------
  // rep: the report of the page. The words of the teacher, the minutes and the marks are known to the server itself
  // the tasks: right at once, all
  marks(L) { const list = L.taskLog.filter(it => it.k === 'task' && !it.open && !it.review && !it.mix && answered(it)); return [list.filter(it => it.state === 'ok' && !it.tries).length, list.length]; },
  how(L, rep) {
    const ls = L.lesson;
    return { id: L.wire, rep, tested: L.tested.filter(x => !x.talk).map(({ id, ok }) => ({ id, ok })), tasks: this.marks(L), key: ls.key, talk: !!ls.talk, ask: ls.ask };
  },
  done(L, rep) {
    clearInterval(this.t);
    store.set('wl', null);
    if (!L.wire) return;
    // a device with a wrong clock
    if (Math.abs(Acc.off) > 20000) rep.at += Acc.off;
    const { id, ...o } = this.how(L, rep);
    this.lesson.done(id, o);
  },
  // What has to arrive waits in the storage: a lesson is not lost with the connection. Another tab may have put something there, too
  get due() { const l = PREVIEW ? [] : store.get('due', null); return Array.isArray(l) ? l : this.mem; },
  set due(l) { this.mem = l; store.set('due', l); },
  put(name, body) { this.due = [...this.due, { name, body }].slice(-8); return this.flush(); },
  flush() { return Acc.s && this.due.length ? this.out || (this.out = this.send().finally(() => { this.out = null; })) : Promise.resolve(); },
  async send() {
    clearTimeout(this.w);
    let news = false;
    for (let x; (x = this.due[0]);) {
      const r = await Acc.call(x.name, x.body), same = y => y.name === x.name && y.body.id === x.body.id;
      if (/^(?:net|often|pass)$/.test(r.err) || (r.err === 'server' && (x.n = (x.n || 0) + 1) < 20)) { this.due = this.due.map(y => same(y) ? x : y); this.w = setTimeout(() => this.flush(), 20000); return; }
      this.due = this.due.filter(y => !same(y));
      // the server has written the lesson down under another minute
      const h = r.at && x.body.rep ? S.history.find(h => h.at === x.body.rep.at) : null;
      if (h) h.at = r.at;
      news = true;
      if (r.err) { Acc.rev = 0; S.know = {}; }
    }
    if (news) Acc.sync();
  },
  // the student has come to the page of today: a lesson that was broken off is offered there
  soon() { if (!this.asked && this.lt) { clearTimeout(this.lt); this.lt = setTimeout(() => this.lost(), 1200); } },
  // the lesson of a page that is gone: another tab may still be in it
  async lost() {
    const x = store.get('wl', null), wait = x ? 90000 - (Date.now() - x.t) : 0;
    if (!x || !Acc.s || S.L) return;
    // it can go on: the student decides. Without an answer it waits as long as the server does
    if (canGoOn(x.k)) {
      if (!this.asked && S.screen === 'today' && $('#veil') && $('#veil').hidden && !await this.held(x.k.id) && !S.L) { this.asked = true; this.offer(x.k); }
      clearTimeout(this.lt);
      return void (this.lt = setTimeout(() => this.lost(), 60000));
    }
    if (wait > 0) return void setTimeout(() => this.lost(), wait + 1000);
    store.set('wl', null);
    this.put('lesson/done', x.x);
  },

  offer(k) {
    const m = Math.max(1, Math.round((k.len * 60000 - k.elapsed) / 60000));
    openVeil(sheet('alertdialog', 'Урок прервался', `«${esc(k.lesson.t)}»: осталось ${m} ${plural(m, 'минута', 'минуты', 'минут')}. Преподаватель продолжит с\u00a0того\u00a0же места, второй раз урок не\u00a0спишется.${holdLine(k)}`, '<button class="btn wide" type="button" data-act="wire-on">Продолжить урок</button><button class="btn glass wide" type="button" data-act="wire-off">Завершить урок</button>'));
  },

  // ---------- tests ----------
  quiz: {
    start: (key, qs) => Acc.call('quiz/start', { key, voice: !!window.speechSynthesis && !Say.no && !!Say.voice(), qs }),
    done: (id, list) => Wire.put('quiz/done', { id, list })
  },
  // The questions of a check or an exam come from the server and lie where a test that was left lies: quiz.js goes on with them as with
  // its own. A practice chooses for itself and says what
  test(v, keys, lvs) {
    const train = v[0] === '=', half = train ? null : halfTest(v), mine = store.get('qid', null);
    openPart(async () => {
      await loadQuiz(lvs);
      if (train || (half && mine && mine.key === v && mine.at === half.at && Date.now() - mine.from < 82800000)) return;
      await Acc.sync();
      let r = await this.quiz.start(v);
      if (r.err === 'closed') { await this.fresh(); r = await this.quiz.start(v); }
      if (r.err && r.err !== 'closed') throw new Error(r.err);
      store.set('quiz', r.qs ? { key: v, at: Date.now(), qs: r.qs, list: [] } : null);
      store.set('qid', { key: v, id: r.id, from: Date.now() });
    }, () => {
      this.follow();
      Quiz.open(v, keys);
      const at = Quiz.at;
      if (Quiz.key !== v) return;
      if (train) Acc.sync().then(() => this.quiz.start(v, Quiz.qs)).then(r => { if (Quiz.at === at) store.set('qid', { key: v, id: r.id, at }); });
      else store.set('qid', { ...store.get('qid', null), at });
    }, 'test', 'Готовлю задания');
  },
  // the end of a test is heard from here, so quiz.js knows nothing of the server
  follow() {
    if (Quiz.wired) return;
    const end = Quiz.end;
    Quiz.wired = true;
    Quiz.end = function () {
      const q = store.get('qid', null), list = this.qs.map(([key], i) => ({ key, ok: this.list[i][0], said: this.list[i][1] }));
      if (q && q.id && q.key === this.key && q.at === this.at) Wire.quiz.done(q.id, list);
      store.set('qid', null);
      return end.call(this);
    };
  }
};
// when every file of the page is here (first.js)
if (!PREVIEW) document.addEventListener('DOMContentLoaded', () => (typeof Late === 'undefined' ? Promise.resolve() : Late.all).then(() => {
  // whoever has only passed by is not a visitor
  setTimeout(() => { if (!inside()) Wire.seen('visit'); }, 1500);
  setTimeout(() => { Wire.flush(); Wire.lost(); }, 1200);
  window.addEventListener('online', () => Wire.flush());
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.L) Wire.keep(S.L); });
  window.addEventListener('pagehide', () => { if (S.L) Wire.keep(S.L); });
  if (Wire.room) Wire.room.addEventListener('message', e => { if (S.L && S.L.wire && e.data && e.data.who === S.L.wire) Wire.room.postMessage({ here: S.L.wire }); });
  Object.assign(ACT, {
    'wire-on'() {
      const x = store.get('wl', null);
      hideVeil();
      if (!x || !canGoOn(x.k)) return void Wire.lost();
      closePop();
      startLesson(null, S.answer === 'type', x.k);
    },
    'wire-off'() { const x = store.get('wl', null); hideVeil(); store.set('wl', null); if (x) { Wire.put('lesson/done', x.x); afterCall('Урок завершён', 'Итоги, ошибки и\u00a0домашнее задание уже сохранены в\u00a0истории уроков.'); } },
    'wire-plan'() { endLesson('quit'); ACT.cab(null, 'plan'); }
  });
}));
