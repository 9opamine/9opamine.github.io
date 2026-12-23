'use strict';
// The dictionary of a student: the words, irregular verbs by the way they change, and the notes of the lessons. Repeating is done
// with the trainer of the homework, one word at a time.

// ---------- when a word comes back ----------
// box: how firmly it sits, 0 to 5. After a right answer the pause grows, after a mistake it begins again
const BOXES = [1, 1, 3, 7, 16, 35], DAY = 864e5;
const day0 = t => new Date(t).setHours(0, 0, 0, 0);
const dueAt = d => d.seen ? day0(d.seen) + BOXES[Math.min(5, d.box || 0)] * DAY : 0;
const isDue = d => dueAt(d) <= Date.now();
const ONCE = 20, byDue = (a, b) => dueAt(a) - dueAt(b) || (a.box || 0) - (b.box || 0);
const stepBox = (d, clean) => { if (!d.seen || Date.now() - d.seen > 6 * 3600000) d.box = clean ? Math.min(5, (d.box || 0) + 1) : 0; d.seen = Date.now(); };
const dayWord = at => { const n = Math.round((day0(at) - day0(Date.now())) / DAY); return n <= 0 ? 'сегодня' : n === 1 ? 'завтра' : n < 7 ? `через ${n} ${nWord(n, 'день', 'дня', 'дней')}` : fmtDate(at); };

// ---------- irregular verbs, by the way they change ----------
const VERBS = [
  ['Все формы одинаковы', 'cut cut cut резать|put put put класть|let let let позволять|set set set устанавливать|cost cost cost стоить|hit hit hit ударять|hurt hurt hurt причинять боль|shut shut shut закрывать|read read read читать|quit quit quit бросать, уходить|bet bet bet спорить на что-то|split split split делить|spread spread spread распространять'],
  ['Формы на -ought и -aught', 'buy bought bought покупать|bring brought brought приносить|think thought thought думать|fight fought fought бороться|catch caught caught ловить|teach taught taught учить кого-то|seek sought sought искать'],
  ['Формы на -t', 'send sent sent отправлять|spend spent spent тратить, проводить|build built built строить|lend lent lent давать в долг|keep kept kept хранить|sleep slept slept спать|feel felt felt чувствовать|leave left left уходить, оставлять|meet met met встречать|lose lost lost терять|mean meant meant значить|get got got получать|sit sat sat сидеть|shoot shot shot стрелять|light lit lit зажигать|bend bent bent гнуть|deal dealt dealt иметь дело'],
  ['Формы на -d', 'tell told told рассказывать|sell sold sold продавать|say said said говорить|pay paid paid платить|make made made делать, создавать|have had had иметь|hear heard heard слышать|find found found находить|hold held held держать|stand stood stood стоять|understand understood understood понимать|lead led led вести|feed fed fed кормить|slide slid slid скользить|lay laid laid укладывать'],
  ['Меняется только гласная', 'win won won выигрывать|hang hung hung вешать|stick stuck stuck приклеивать|dig dug dug копать|shine shone shone сиять|strike struck struck бить|spin spun spun вращаться'],
  ['Чередование i – a – u', 'sing sang sung петь|begin began begun начинать|drink drank drunk пить|swim swam swum плавать|ring rang rung звонить|sink sank sunk тонуть|shrink shrank shrunk сжиматься'],
  ['Вторая с o, третья на -en', 'speak spoke spoken говорить|break broke broken ломать|choose chose chosen выбирать|steal stole stolen красть|wake woke woken просыпаться|freeze froze frozen замерзать|forget forgot forgotten забывать'],
  ['Третья снова с i', 'write wrote written писать|drive drove driven водить|ride rode ridden ездить верхом|rise rose risen подниматься|bite bit bitten кусать|hide hid hidden прятать'],
  ['Вторая на -ew', 'know knew known знать|grow grew grown расти|throw threw thrown бросать|blow blew blown дуть|fly flew flown летать|draw drew drawn рисовать'],
  ['Третья на -n', 'take took taken брать|shake shook shaken трясти|give gave given давать|forgive forgave forgiven прощать|eat ate eaten есть|fall fell fallen падать|wear wore worn носить|tear tore torn рвать|see saw seen видеть|show showed shown показывать|beat beat beaten побеждать'],
  ['Первая и третья одинаковы', 'come came come приходить|become became become становиться|run ran run бегать|overcome overcame overcome преодолевать'],
  ['Особые глаголы', 'be was/were been быть|do did done делать|go went gone идти, ехать|lie lay lain лежать']
].map(([t, s]) => ({ t: t.replace(/ -(?=[a-z])/g, ' -\u2060'), list: s.split('|').map(x => { const [a, b, c, ...ru] = x.split(' '); return { a, b, c, ru: ru.join(' ') }; }) }));
const verbState = v => S.verbs[v.a] || { box: 0, seen: 0 };

// ---------- parts ----------
// a word of the dictionary: "to" and the article may be left out, "job / work" are two answers (a comma inside a phrase is only a
// comma), notes in brackets are not said
function wordForms(en) {
  const out = [];
  const all = String(en || '').replace(/\([^)]*\)/g, ' '), one = /,/.test(all) && all.split(',').some(x => /\S\s+\S/.test(x.trim().replace(/^(?:to|an?|the)\s+/i, '')));
  for (const x of all.split(one ? /\s*[\/;|]\s*/ : /\s*[\/;,|]\s*/)) { const s = x.replace(/…|\.{3}/g, ' ').replace(/\s+/g, ' ').trim(); if (!s) continue; out.push(s); const cut = s.replace(/^(?:to|an?|the)\s+/i, ''); if (cut !== s && cut.length > 1) out.push(cut); }
  return out.length ? out : [String(en || '')];
}
// where a sentence has its word
const wordPlace = (x, en) => new RegExp(`(^|[^A-Za-z'’-])(${wordForms(en)[0].replace(/^(?:to|an?|the)\s+/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:s|es|d|ed|ing)?)(?![A-Za-z'’-])`, 'i').exec(x);
const exHTML = (x, en) => { const m = wordPlace(x, en), a = m && m.index + m[1].length; return m ? `${esc(x.slice(0, a))}<b>${esc(m[2])}</b>${esc(x.slice(m.index + m[0].length))}` : esc(x); };
// A row that has been deleted can come back for a few seconds ("Undo Row" of SmoothUI, MIT, see LICENSES.md): a strip opens
// over it out of the button that was pressed
function undoRow(li, label, gone) {
  if (li._und) return;
  const u = document.createElement('div'), calm = calmMotion(), byKeys = !!li.querySelector(':focus-visible'), shut = 'inset(8px 0px 8px calc(100% - 44px) round 12px)', open = 'inset(0px 0px 0px 0% round 0px)';
  u.className = 'und';
  u.innerHTML = `<span>${label}</span><button type="button">Вернуть</button><i aria-hidden="true"></i>`;
  li.classList.add('un');
  for (const x of li.children) x.inert = true;
  li.append(u);
  const o = { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' };
  if (!calm) u.animate([{ clipPath: shut, opacity: 0.9 }, { clipPath: open, opacity: 1 }], o);
  const back = () => { clearTimeout(li._und.t); li._und = null; li.classList.remove('un'); for (const x of li.children) if (x !== u) x.inert = x.dataset.shut === '1'; const a = calm ? null : u.animate([{ clipPath: open, opacity: 1 }, { clipPath: shut, opacity: 0 }], { ...o, fill: 'forwards' }); if (a) a.onfinish = () => u.remove(); else u.remove(); };
  const end = () => { li._und = null; const h = li.offsetHeight, a = calm ? null : li.animate([{ height: h + 'px', opacity: 1, overflow: 'hidden' }, { height: '0px', opacity: 0, overflow: 'hidden' }], { duration: 380, easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'forwards' }); if (a) a.onfinish = () => li.remove(); else li.remove(); gone(); };
  li._und = { t: setTimeout(end, 3800), end };
  u.querySelector('button').addEventListener('click', back);
  if (byKeys) u.querySelector('button').focus({ preventScroll: true });
}
// what waits for the end of its seconds is done at once when the page is left
const undoAll = () => { for (const li of document.querySelectorAll('.un')) if (li._und) { clearTimeout(li._und.t); li._und.end(); } };

// ---------- the words by topics ----------
// sets.js: shelves and on them the sets. got: the word came right at least once, firm: it sits
const loadSets = () => loadScript('sets.js'), setsHere = () => typeof SETS !== 'undefined';
const dictBy = () => new Map(S.dict.map(d => [d.en.toLowerCase(), d]));
// the patterns of the irregular verbs are sets too: three forms instead of one word
const VSETS = VERBS.map((g, i) => ({ id: 'v' + i, t: g.t, verbs: true, words: g.list.map(v => ({ ...v, en: [v.a, v.b.replace('/', ', '), v.c].join(' – '), v })) }));
const setBy = id => VSETS.find(s => s.id === id) || (setsHere() ? [...SETS.values()].find(s => s.id === id) : null) || null;
const setsOf = x => setsHere() ? String((x && x.v) || '').split(',').map(n => SETS.get(n.trim())).filter(Boolean) : [];
const boxOf = (s, w, m) => { const d = s.verbs ? S.verbs[w.a] : m.get(w.en.toLowerCase()); return d ? d.box || (d.seen ? 0 : -1) : -2; };
function setSum(s, m = dictBy()) { let got = 0, firm = 0; for (const w of s.words) { const k = boxOf(s, w, m); if (k > 0) got++; if (k > 2) firm++; } return { n: s.words.length, got, firm }; }
// What to learn now: what has been begun, then the words of the coming lessons, then what lies nearest to the level
function setsNow(n = 4, m = dictBy()) {
  if (!setsHere()) return [];
  const out = [], put = (s, note) => { if (s && out.length < n && !out.some(x => x.s === s) && setSum(s, m).got < s.words.length) out.push({ s, note }); }, last = new Map();
  for (const d of S.dict) if (d.set && d.seen) last.set(d.set, Math.max(last.get(d.set) || 0, d.seen));
  for (const [id] of [...last].sort((a, b) => b[1] - a[1]).slice(0, 2)) put(setBy(id), 'начато');
  const lv = courseLevel() || 'A1', next = nextLesson(), ahead = [next, ...route(lv), ...MODS[lv].flatMap(x => x.list)].filter(x => x && x !== TRIAL && !(S.know[x.key] && S.know[x.key].n && x !== next));
  for (const x of ahead) { if (out.length >= n) break; for (const s of setsOf(x)) put(s, x.no ? `урок\u00a0${x.no}` : ''); }
  // every lesson of the level is behind: what is left on the shelves, the nearest level first
  const far = s => Math.abs(LV.indexOf(s.lv) - LV.indexOf(lv));
  if (out.length < n) for (const s of [...SETS.values()].sort((a, b) => far(a) - far(b))) { if (out.length >= n) break; put(s, ''); }
  return out;
}
// what a set is counted in, and are its entries too long for two columns of a phone
const nameSet = (s, n) => { const half = f => s.words.filter(f).length * 2 > s.words.length; return s.verbs ? nWord(n, 'глагол', 'глагола', 'глаголов') : half(w => w.en.includes(' – ')) ? nWord(n, 'пара', 'пары', 'пар') : half(w => /\S \S/.test(w.en.replace(/^(?:to|an?|the) /i, ''))) ? nWord(n, 'выражение', 'выражения', 'выражений') : nWord(n, 'слово', 'слова', 'слов'); };
const longSet = l => l.some(w => /[^\s-]{15}/.test(w.ru) || /[^\s-]{14}/.test(w.en) || w.en.length > 27 || w.ru.length > 32) || l.filter(w => w.en.length > 15).length * 2 > l.length;
// the word that stands for a set: a short one of its first. A pattern of verbs shows its three forms, on a phone the one that tells it
const faceOf = s => s.verbs ? (([a, b, c]) => Cab.wide ? [a, b, c].join(' ') : /[ou], |i – a|снова|Третья на/.test(s.t) ? c : b)([s.words[0].a, s.words[0].b, s.words[0].c].map(x => x.split('/')[0])) : s.face || (s.face = (s.words.find(w => /^[\w'’-]{4,10}$/.test(w.en)) || s.words.slice().sort((a, b) => a.en.length - b.en.length)[0]).en);
const tileHTML = (s, m, note = '', hue = setsHere() ? SHELVES.indexOf(s.shelf) : 0) => { const k = setSum(s, m), f = faceOf(s); return `<button class="ws-t" type="button" data-act="cab" data-v="words" data-sub="${s.id}" data-c="${Math.max(0, hue) % 6}"><b>${hang(esc(s.t))}</b><span lang="en" style="--l:${s.verbs && Cab.wide ? 18 : Math.max(7, f.length)}">${esc(f)}</span><i class="ws-k" aria-hidden="true" style="--n:${k.n};--g:${k.got};--f:${k.firm}"></i><small>${note || s.lv || ''}</small><span class="vh">${k.got} из ${k.n} выучено</span></button>`; };
const plainOf = x => String(x || '').toLowerCase().replace(/\u2060/g, '').replace(/ё/g, 'е').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
// everything that can be found: the words of all sets, the verbs, and what the student has added
let wordIndex = null;
function findWords(q, most = 40) {
  if (!wordIndex || wordIndex.full !== setsHere()) {
    wordIndex = [];
    if (setsHere()) for (const s of SETS.values()) for (const w of s.words) wordIndex.push({ w, s, e: plainOf(w.en), r: plainOf(w.ru) });
    for (const s of VSETS) for (const w of s.words) wordIndex.push({ w, s, e: plainOf(w.en), r: plainOf(w.ru) });
    wordIndex.full = setsHere();
  }
  const seen = new Set(), at = (x, k) => { const i = x.indexOf(k); return i < 0 ? 9 : x === k || x.split(/, | – |; /).includes(k) ? 0 : i === 0 ? 1 : /[^a-zа-я0-9]/.test(x[i - 1]) ? 2 : k.length > 2 ? 4 : 9; };
  const all = [...S.dict.map(d => ({ w: d, s: d.set ? setBy(d.set) : null, e: plainOf(d.en), r: plainOf(d.ru) })), ...wordIndex], hit = [];
  for (const x of all) { const n = Math.min(at(x.e, q), at(x.r, q)); if (n < 9) hit.push([n, x.e.length, x]); }
  return hit.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).filter(x => !seen.has(x.e) && seen.add(x.e)).slice(0, most);
}
const findSets = q => setsHere() ? [...SETS.values(), ...VSETS].map(s => [s, plainOf(s.t), plainOf(s.name), s.shelf ? plainOf(s.shelf.t) : '']).filter(x => x[1].includes(q) || x[2].includes(q) || (q.length > 2 && x[3].startsWith(q))).sort((a, b) => (b[1].startsWith(q) || b[2].startsWith(q)) - (a[1].startsWith(q) || a[2].startsWith(q))).map(x => x[0]).slice(0, 8) : [];
// learnt: a pale tick, it sits: a full one
const markOf = k => k > 0 ? `<i class="wl-k${k > 2 ? ' f' : ''}" role="img" aria-label="Выучено">${IC.check}</i>` : '';
// A word of a set: a tap says it, the plus takes it into the dictionary, and what has been learnt has a tick
function wordRow(w, s, m, more = '', top = false) {
  const k = s && s.verbs ? boxOf(s, w, m) : m.has(w.en.toLowerCase()) ? Math.max(-1, boxOf({}, w, m)) : -2, x = markOf(k) || (s && s.verbs ? '' : waddHTML(w.en, w.ru, w.ex, s ? s.id : w.set && w.set.id));
  return `<li class="wl-r${top ? ' t' : ''}"><button class="wl-b" type="button" data-act="wsay" data-v="${esc(w.en)}"><i aria-hidden="true">${IC.vol}</i><b lang="en">${esc(w.en)}</b><span>${txt(w.ru)}</span>${w.ex ? `<small lang="en">${exHTML(w.ex, w.en)}</small>` : ''}</button>${more}${x}</li>`;
}

// ---------- the page ----------
// The light says one number and has one button: the words of this day, or a new topic. Under it the topics, the words of the student,
// the irregular verbs and the notes; one field finds a word or a topic everywhere
const WordsPage = {
  tab: 'topics', set: null, want: '', q: '', done: 0, did: '', y: 0, out: false, all: new Set(),
  subs() { return this.set ? [[this.set.verbs ? 'verbs' : 'topics', `${IC.chevL}${this.set.verbs ? 'Глаголы' : 'Темы'}`]] : [['topics', 'Темы'], ['words', 'Мои слова'], ['verbs', 'Глаголы'], ['notes', 'Конспект']]; },
  get at() { return this.set ? this.set.id : this.tab; },
  start(sub) {
    const s = sub && !/^(?:topics|words|verbs|notes)$/.test(sub) ? setBy(sub) : null;
    this.want = sub && !s && !setsHere() && !/^(?:topics|words|verbs|notes)$/.test(sub) ? sub : '';
    this.out = !s && (!!this.set || this.tab === 'notes');
    this.set = s;
    this.tab = s ? s.verbs ? 'verbs' : 'topics' : /^(?:words|verbs|notes)$/.test(sub) ? sub : 'topics';
    this.q = '';
  },
  get due() { return Math.min(ONCE, S.dict.filter(isDue).length); },
  get verb() { return VERBS.flatMap(g => g.list).filter(x => S.verbs[x.a] && isDue(verbState(x))).length; },
  light() {
    const n = this.due, v = this.verb, W = k => nWord(k, 'слово', 'слова', 'слов'), G = k => nWord(k, 'глагол', 'глагола', 'глаголов'), go = (x, v, soft) => ({ x, act: 'wd-go', v, soft });
    if (this.set) return this.lightSet(this.set, go);
    if (this.tab === 'verbs') { const all = VERBS.reduce((k, g) => k + g.list.length, 0); return v ? this.num(v, `${G(v)}|на\u00a0сегодня`, '', go('Повторить', 'verbs')) : this.num(all, `${G(all)}|по\u00a0образцам`, ''); }
    if (this.tab === 'notes') { const k = S.notes.length; return k ? this.num(k, `${nWord(k, 'запись', 'записи', 'записей')}|с\u00a0уроков`, '') : { h: 'Конспект|пока пуст', a: 'Правила и\u00a0таблицы с\u00a0доски сохраняются сюда сами', show: 'glass' }; }
    if (this.done) return { ...this.num(this.done, `${W(this.done)}|повторено`, n ? `Осталось ${n}` : this.next(), n ? go('Продолжить', 'words') : null), mood: 'done' };
    if (n) return this.num(n, `${W(n)}|на\u00a0сегодня`, '', go('Повторить', 'words'));
    // nothing waits: the next topic
    const x = setsNow(1)[0];
    if (x) { const k = Math.min(ONCE_NEW, x.s.words.length - setSum(x.s).got), w = nameSet(x.s, k); return this.num(k, `${/^(?:слово|выражение)$/.test(w) ? 'новое' : w === 'пара' ? 'новая' : 'новых'} ${w}|${x.s.t}`, x.note && x.note !== 'начато' ? `К\u00a0уроку ${x.note.replace(/^урок\s*/, '')}` : '', go('Учить', 's:' + x.s.id)); }
    return S.dict.length ? this.num(S.dict.length, `${W(S.dict.length)}|в\u00a0словаре`, this.next(), go('Повторить ещё', 'more')) : { h: 'Словарь|по темам', a: '', show: 'glass' };
  },
  lightSet(s, go) {
    const k = setSum(s), left = k.n - k.got, T = n => nameSet(s, n);
    if (s.verbs) return this.num(k.n, `${T(k.n)}|${s.t}`, k.got ? `${k.got} из ${k.n} выучено` : '', go(k.got ? 'Повторить' : 'Учить', 'g' + s.id.slice(1)));
    if (this.done) return { ...this.num(this.done, `${this.did}|${s.t}`, left ? `Осталось ${left}` : 'Тема пройдена', left ? go('Дальше', 's:' + s.id) : go('Повторить', 'r:' + s.id)), mood: 'done' };
    return left ? this.num(k.n, `${T(k.n)}|${s.t}`, k.got ? `${k.got} из ${k.n} выучено` : '', go('Учить', 's:' + s.id)) : { ...this.num(k.n, `${T(k.n)}|${s.t}`, 'Тема пройдена', go('Повторить', 'r:' + s.id)), mood: 'done' };
  },
  num: (n, h, a, b) => ({ h, a, b: b ? [b] : [], hero: 'num', html: '<output class="qa-age set" aria-hidden="true"></output>', set: (el, now) => { const o = el.firstElementChild; o.dataset.n = String(n).length; swapText(o, String(n), now); } }),
  // when the next words come back
  next() { const t = S.dict.map(dueAt).filter(t => t > Date.now()).sort((a, b) => a - b)[0]; return t ? `Следующие слова ${dayWord(t)}` : ''; },
  // into a set (1) and out of it (-1): the list of the topics waits where it was
  deep(sub) { const s = !!sub && !/^(?:topics|words|verbs|notes)$/.test(sub); return s && !this.set ? 1 : !s && this.set ? -1 : 0; },
  hold(d, y) { if (d > 0) { this.y = this.q ? 0 : y; return Cab.wide ? Math.min(y, Cab.low()) : 0; } return this.y; },
  // the field stands beside the names of the parts, on a phone under them
  tool() { return Cab.wide ? this.finder() : ''; },
  finder: cls => `<label class="wq${cls || ''}">${SIGNS.find}<input id="wq" type="search" maxlength="60" placeholder="Слово или тема" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Найти слово или тему"><button type="button" data-act="wq-x" aria-label="Очистить" hidden>${IC.x}</button></label>`,
  html() { return `${Cab.wide || this.set || this.tab === 'notes' ? '' : this.finder(this.out ? ' in' : '')}<div class="rise" id="wd">${this.body()}</div>`; },
  body() {
    if (this.q) return this.found();
    if (this.set) return this.setHTML(this.set);
    return this[{ topics: 'topics', words: 'mine', verbs: 'verbs', notes: 'notes' }[this.tab]]();
  },
  open() {
    this.field();
    loadStudy().catch(() => {});
    if (!setsHere()) loadSets().then(() => { if (Cab.s !== 'words' || !$('#wd')) return; if (this.want) return Cab.to(this.want); Cab.paint(); if (this.tab === 'topics' || this.q) this.put(); }, noNet);
    this.onDict = () => { if (this.tab === 'words' && !this.set && !this.q && !$('.un')) { Cab.paint(); this.put(true); } };
    document.addEventListener('dict', this.onDict);
  },
  close() { undoAll(); document.removeEventListener('dict', this.onDict); this.done = 0; document.body.classList.remove('seek'); },
  // the content anew; still: without movement
  put(still) {
    const x = $('#wd');
    if (!x) return;
    x.innerHTML = this.body();
    tidy(x);
    if (!still) x.classList.add('rise'); else x.classList.remove('rise');
    Cab.sc();
  },
  get row1() { return !Cab.wide && innerWidth > 599 ? 3 : 4; },
  topics() {
    if (!setsHere()) return `<section class="ws"><div class="ws-h"><h2>\u00a0</h2></div><div class="ws-g wait">${'<i class="ws-t"></i>'.repeat(Cab.wide ? 8 : 6)}</div></section>`;
    const m = dictBy(), lv = LV.indexOf(courseLevel() || 'A1'), n = this.row1, now = setsNow(n, m), far = s => { const d = LV.indexOf(s.lv) - lv, k = setSum(s, m); return (k.got === k.n ? 20 : 0) + Math.abs(d) * 2 + (d > 0 ? 1 : 0); };
    return `${now.length ? `<section class="ws"><div class="ws-h"><h2>Сейчас</h2></div><div class="ws-g">${now.map(x => tileHTML(x.s, m, x.note)).join('')}</div></section>` : ''}${SHELVES.map((h, i) => { const l = h.list.map((s, j) => [far(s), j, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]), all = this.all.has(i); return `<section class="ws" data-i="${i}"><div class="ws-h"><h2>${h.t}</h2>${l.length > n ? `<button type="button" data-act="ws-all" aria-expanded="${all}">${all ? 'Свернуть' : `Все\u00a0${l.length}`}</button>` : ''}</div><div class="ws-g">${(all ? l : l.slice(0, n)).map(s => tileHTML(s, m)).join('')}</div></section>`; }).join('')}`;
  },
  verbs() { return `<section class="ws"><div class="ws-g">${VSETS.map((s, i) => tileHTML(s, null, `${s.words.length}`, i)).join('')}</div></section>`; },
  setHTML(s) { const m = dictBy(), n = Math.ceil(s.words.length / 2); return `<ol class="wl${longSet(s.words) ? ' x' : ''}" style="--r:${n}">${s.words.map((w, i) => wordRow(w, s, m, '', !i || (Cab.wide && i === n))).join('')}</ol>`; },
  // what the field has found: topics first, then words, and what is not there can be added
  found() {
    const q = plainOf(this.q), sets = findSets(q), words = findWords(q), m = dictBy(), whole = words.some(x => x.e === q || x.r.split(', ').includes(q) || x.e.split(' – ').includes(q));
    return `${sets.length ? `<section class="ws"><div class="ws-h"><h2>Темы</h2></div><div class="ws-g">${sets.map(s => tileHTML(s, m)).join('')}</div></section>` : ''}${words.length ? `<section class="ws"><div class="ws-h"><h2>Слова</h2></div><ol class="wl s${longSet(words.map(x => x.w)) ? ' x' : ''}" style="--r:${Math.ceil(words.length / 2)}">${words.map((x, i) => wordRow(x.w, x.s, m, x.s ? `<button class="wl-s" type="button" data-act="cab" data-v="words" data-sub="${x.s.id}">${esc(x.s.t)}${IC.chevR}</button>` : '', !i || (Cab.wide && i === Math.ceil(words.length / 2)))).join('')}</ol></section>` : ''}${whole || q.length < 2 ? '' : `<button class="wl-n" type="button" data-act="wd-add"><span>${sets.length || words.length ? '' : '<small>Такого слова здесь ещё нет</small>'}Добавить «${esc(this.q)}»</span><i>${IC.plus}</i></button>`}`;
  },
  // the words the student has: the newest first, a row opens on its sentence
  mine() {
    const l = S.dict.map(d => this.row(d)), n = Math.ceil(l.length / 2);
    return l.length ? Cab.wide ? `<div class="wd-2">${[l.slice(0, n), l.slice(n)].map(x => `<ol class="ro wd">${x.join('')}</ol>`).join('')}</div>` : `<ol class="ro wd" id="ro">${l.join('')}</ol>` : '<p class="ws-e">Здесь собираются твои слова: из тем, с\u00a0уроков и\u00a0те, что ты добавишь через поиск.</p>';
  },
  row: d => `<li class="ro-r wdr" data-v="${esc(d.en)}"><button class="ro-b" type="button" data-act="wd-open" aria-expanded="false"><b lang="en">${esc(d.en)}</b><span>${txt(d.ru)}</span>${markOf(d.box)}</button><div class="pr-o" data-shut="1" inert><div><div class="ro-o"></div></div></div></li>`,
  // what a word shows when it is opened
  more: d => `<p class="wd-e"${d.ex ? ' lang="en"' : ''}>${d.ex ? exHTML(d.ex, d.en) : `Повторим ${isDue(d) ? 'сегодня' : dayWord(dueAt(d))}`}</p><div class="wd-a"><button class="k-s" type="button" data-act="say" data-v="${esc(d.en)}" aria-label="Прослушать">${IC.vol}</button><button class="k-s" type="button" data-act="wdel" aria-label="Удалить">${SIGNS.trash}</button></div>`,
  field() {
    const x = $('#wq');
    if (!x) return;
    x.value = this.q;
    x.nextElementSibling.hidden = !this.q;
    if (x._on) return;
    x._on = true;
    x.addEventListener('input', () => this.look(x.value));
    x.addEventListener('keydown', e => { if (e.key === 'Escape') { x.value = ''; this.look(''); } if (e.key === 'Enter') { e.preventDefault(); if (!mouse()) x.blur(); } });
    // on a phone the field goes to the top edge, and what is found has all the place over the keyboard
    if (!Cab.wide) x.addEventListener('focus', () => { document.body.classList.add('seek'); requestAnimationFrame(() => window.scrollTo({ top: Math.max(0, x.closest('.wq').offsetTop + $('#cb-m').offsetTop - 12), behavior: calmMotion() ? 'instant' : 'smooth' })); });
  },
  look(v) {
    const was = this.q;
    this.q = v.trim();
    const b = $('#wq').nextElementSibling;
    b.hidden = !v;
    if (this.q === was) return;
    if (!this.q && !Cab.wide) document.body.classList.remove('seek');
    this.put(!!was && !!this.q);
    if (Cab.wide) { const m = $('#cb-m'); m.scrollTop = Math.min(m.scrollTop, Cab.low()); }
  },
  // what the board has shown, by lessons
  notes() {
    const groups = [];
    for (const n of S.notes.slice().reverse()) {
      let g = groups.find(x => x.lesson === n.lesson && Math.abs(x.at - n.at) < 6 * 3600000);
      if (!g) groups.push(g = { lesson: n.lesson, lt: n.lt, at: n.at, items: [] });
      g.items.push(n);
    }
    return groups.sort((a, b) => b.at - a.at).map(g => `<section class="ws"><div class="ws-h"><h2>${hang(esc(nameOf({ key: g.lesson || '', t: g.lt })))}</h2><small>${whenOf(g.at)}</small></div><div class="ws-n">${g.items.map(n => `<div class="nt" data-tr>${noteBox(n)}</div>`).join('')}</div></section>`).join('');
  }
};
// an entry for a word in either language: the word itself, its translation and a sentence with it
async function wordEntry(x) {
  const r = JSON.parse(await askText('word', x));
  if (!r || !r.en || !r.ru || /[а-яё]/i.test(r.en)) throw new Error('empty');
  return { en: String(r.en).slice(0, 80), ru: String(r.ru).slice(0, 120), ex: String(r.ex || '').slice(0, 200) };
}

// ---------- repeating ----------
let Again = null;
function againStop() { if (!Again) return; const a = Again; Again = null; if (a.tr) a.tr.stop(); Say.stop(); a.sc.end(); document.body.classList.remove('doing'); }
const wordsToday = () => S.dict.filter(isDue).sort(byDue).slice(0, ONCE);
const hardWords = () => S.dict.filter(d => d.no).sort((a, b) => b.no - a.no || byDue(a, b));
// how a word is asked for: it is written; a phrase is put together; of a pair the second word is written
const askWord = d => { const p = d.en.split(' – '); return p.length > 1 ? { k: 'gaps', title: d.ru, ask: 'Впиши вторую половину пары.', lines: [`${p[0]} – {${p[1]}}`], d } : d.en.split(/\s+/).length > 3 ? { k: 'build', en: d.en, ru: d.ru, d } : { k: 'type', word: true, en: d.en, ru: d.ru, ex: d.ex, d }; };
// three wrong answers from the same set
function wrongsOf(w, s, k) { const own = plainOf(w[k]), out = []; for (const x of mixUp(s.words)) if (x !== w && plainOf(x[k]) !== own && !out.includes(x[k])) { out.push(x[k]); if (out.length === 3) break; } return out; }
// New words: a few at a time are looked at and listened to, then recognised, and in the end all of them are written. A word the student
// knows already goes away with its questions, the next one takes its place
const ONCE_NEW = 7;
function learnList(s, words, wait, known) {
  const card = w => ({ k: 'card', en: w.en, ru: w.ru, ex: w.ex, w, known: t => { const n = wait.shift(), was = t.q; known(w); t.list = [was, ...(n ? [card(n)] : []), ...t.list.slice(1).flatMap(q => q.k === 'pairs' ? [{ ...q, list: q.list.flatMap(x => x === w ? n ? [n] : [] : [x]) }] : q.w !== w ? [q] : n ? [q.k === 'pick' ? pick(n, q.way) : type(n)] : [])].filter(q => q.k !== 'pairs' || q.list.length > 2); t.all = t.n + t.list.filter(q => t.counts(q)).length - 1; t.go(); } });
  const pick = (w, way) => way ? { k: 'pick', way, once: true, label: 'Как это по-английски', show: w.ru, en2: true, right: w.en, wrong: wrongsOf(w, s, 'en'), en: w.en, ru: w.ru, w } : { k: 'pick', way, once: true, label: 'Что это значит', show: w.en, right: w.ru, wrong: wrongsOf(w, s, 'ru'), en: w.en, ru: w.ru, w };
  const type = w => ({ ...askWord(w), w }), out = [], l = words.slice();
  let i = 0;
  while (l.length) { const g = l.splice(0, l.length === 4 || l.length === 2 ? 2 : 3); out.push(...g.map(card), ...mixUp(g).map(w => pick(w, i++ % 2))); }
  if (words.length > 3 && words.every(w => w.en.length < 18 && w.ru.length < 24)) out.push({ k: 'pairs', label: 'Закрепим', list: mixUp(words).slice(0, 5) });
  return [...out, ...mixUp(words).map(type)];
}
// what has been learnt lies in the dictionary under its set and comes back tomorrow
function keepWord(w, box, set) {
  addWord(w.en, w.ru, w.ex, null, set);
  const d = S.dict.find(x => x.en.toLowerCase() === w.en.toLowerCase());
  if (!d) return;
  if (!d.set) d.set = set;
  d.box = Math.max(d.box || 0, box);
  d.seen = Date.now();
}
// words: those of this day; more: a few before their day; hard: where there were mistakes; verbs and g3: the irregular verbs;
// s:fruit new words of a set, r:fruit its words once more
function openAgain(kind) {
  const [, way, id] = /^([sr]):(.+)$/.exec(kind) || [];
  if (way && !setsHere()) return void loadSets().then(() => openAgain(kind), noNet);
  const g = /^g(\d+)$/.exec(kind), verbs = !!g || kind === 'verbs', set = way ? setBy(id) : g ? VSETS[g[1]] : null, m = dictBy(), fresh = way === 's' ? set.words.filter(w => boxOf(set, w, m) < 1) : [];
  const list = way ? way === 's' ? fresh.splice(0, ONCE_NEW) : set.words.map(w => m.get(w.en.toLowerCase())).filter(Boolean).sort(byDue).slice(0, ONCE)
    : verbs ? (g ? VERBS[g[1]].list : VERBS.flatMap(x => x.list).filter(v => S.verbs[v.a] && isDue(verbState(v)))).slice().sort((a, b) => byDue(verbState(a), verbState(b))).slice(0, ONCE) : kind === 'more' ? S.dict.slice().sort(byDue).slice(0, 12) : kind === 'hard' ? hardWords().slice(0, 12) : wordsToday();
  if (!list.length) return;
  const home = set ? set.id : verbs ? 'verbs' : '', name = set && !verbs ? set.t : verbs ? 'Глаголы' : 'Слова';
  return openStudy(() => {
    againStop();
    screenIn('again');
    document.title = (way === 's' ? 'Новые слова · ' : 'Повторение · ') + BRAND;
    document.body.classList.add('doing');
    const sc = new Stage('hk', teacher()), me = Again = { sc, tr: null, n: 0 };
    sc.part(verbs ? 'build' : 'words');
    sc.head(`<button class="ib" data-act="cab" data-v="words"${home ? ` data-sub="${home}"` : ''} aria-label="К словарю">${IC.chevL}</button><h1 class="hs-n">${esc(name)}</h1>`, '<p class="hk-c"></p>');
    const qs = verbs ? mixUp(list).map(v => ({ k: 'gaps', title: v.ru, ask: 'Впиши вторую и третью форму.', lines: [`${v.a}, {${v.b}}, {${v.c}}`], v })) : way === 's' ? learnList(set, list, fresh, w => { keepWord(w, 4, set.id); me.n++; save(); }) : list.map(askWord);
    me.tr = new Trainer(sc, qs, {
      last: 'Готово', whole: way === 's',
      count: (n, m, again, q) => { $('.hk-c').textContent = again ? 'Ещё раз' : way !== 's' ? `${Math.min(n + 1, m)} из ${m}` : q.k === 'type' || q.k === 'gaps' || q.k === 'build' ? 'По памяти' : 'Новые слова'; sc.steps(again ? m : n, m); },
      step: (q, how) => {
        if (q.again || q.k === 'card' || q.k === 'pairs' || q.k === 'pick') return;
        if (q.v) { const s = S.verbs[q.v.a] || (S.verbs[q.v.a] = { box: 0, seen: 0 }); stepBox(s, how === 1); } else if (q.w) keepWord(q.w, how === 1 ? 1 : 0, set.id); else { const d = S.dict.find(x => x.en === q.d.en); if (d) { stepBox(d, how === 1); if (how !== 1) d.no = (d.no || 0) + 1; } }
        Diary.word(how === 1);
        me.n++;
        save();
      },
      end: () => { WordsPage.done = verbs ? 0 : me.n; WordsPage.did = way === 's' ? 'выучено' : 'повторено'; Cab.open('words', home); }
    });
  }, 'again', way === 's' ? 'Открываю новые слова' : 'Открываю повторение');
}
Object.assign(LAND, {
  'wd-go'(b, v) { openAgain(v); },
  // the rest of a shelf comes out from under its first row
  'ws-all'(b) {
    const x = b.closest('.ws'), i = Number(x.dataset.i), g = $('.ws-g', x), on = !WordsPage.all.has(i), was = g.offsetHeight, n = WordsPage.row1;
    WordsPage.all[on ? 'add' : 'delete'](i);
    const t = document.createElement('div');
    t.innerHTML = WordsPage.topics();
    const to = $(`.ws[data-i="${i}"]`, t);
    b.textContent = $('.ws-h button', to).textContent;
    b.setAttribute('aria-expanded', on);
    const fresh = [...$('.ws-g', to).children];
    if (on) { g.append(...fresh.slice(n)); [...g.children].slice(n).forEach((e, k) => move(e, [{ opacity: 0, transform: 'translate3d(0,-26px,0) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 40 + k * 26, fill: 'backwards' })); move(g, [{ height: was + 'px', overflow: 'clip', overflowClipMargin: '4px' }, { height: g.offsetHeight + 'px', overflow: 'clip', overflowClipMargin: '4px' }], { duration: 520 }); } else {
      const old = [...g.children].slice(n), end = () => old.forEach(e => e.remove());
      old.forEach(e => { e.style.position = 'relative'; });
      g.style.height = 'auto';
      const h = old.length ? old[0].offsetTop - g.offsetTop - parseFloat(getComputedStyle(g).rowGap || 0) : was, a = move(g, [{ height: was + 'px', overflow: 'clip' }, { height: h + 'px', overflow: 'clip' }], { duration: 460 });
      if (a) a.finished.then(end, end); else end();
    }
  },
  wsay(b, v) { if (typeof Say === 'undefined') return void loadStudy().then(() => Say.say(v, 0.94), () => {}); Say.say(v, 0.94); move(b.firstElementChild, [{ transform: 'scale(.7)' }, { transform: 'none' }], { duration: 460, easing: SPRING }); },
  'wq-x'() { const x = $('#wq'); x.value = ''; WordsPage.look(''); if (Cab.wide) x.focus(); },
  // a word that is in no set: the teacher's model writes its entry
  async 'wd-add'(b) {
    const v = WordsPage.q, t = b.firstElementChild;
    if (b.disabled || !v) return;
    b.disabled = true;
    b.classList.add('busy');
    let r = null;
    try { r = await wordEntry(v); } catch {}
    if (r) addWord(r.en, r.ru, r.ex);
    if (!b.isConnected) return;
    b.disabled = false;
    b.classList.remove('busy');
    if (!r) return void (t.innerHTML = 'Не\u00a0получилось добавить, попробуй ещё раз');
    WordsPage.q = r.en;
    $('#wq').value = r.en;
    WordsPage.put();
  },
  'wd-open'(b) { const li = b.closest('li'), d = S.dict.find(x => x.en === li.dataset.v); if (!d) return; if (!li.classList.contains('open')) { $('.ro-o', li).innerHTML = WordsPage.more(d); tidy(li); } openRow(li, $('#wd')); },
  wdel(b) { const li = b.closest('li'), en = li.dataset.v; openRow(li, $('#wd')); undoRow(li, `Удалено: <b lang="en">${esc(en)}</b>`, () => { dropWord(en); if (Cab.s === 'words') Cab.paint(); }); }
});
