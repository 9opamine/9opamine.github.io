'use strict';
// What every screen uses: storage, the lesson server, translations and the student's dictionary.
// the page opened in a frame on the main page, inside the pictures of a phone and a computer: the lesson plays by itself
const PREVIEW = (/[?&]preview=(phone|mac)\b/.exec(location.search) || [])[1] || '';
// ---------- storage ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('live.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { if (PREVIEW) return; try { localStorage.setItem('live.' + k, JSON.stringify(v)); } catch {} }
};
const KEEP = ['model', 'models', 'tmodel', 'tmodels', 'pmodels', 'packs', 'teacher', 'level', 'trial', 'answer', 'name', 'goal', 'aim', 'likes', 'met', 'know', 'own', 'wish', 'mix', 'history', 'parked', 'trSeen', 'notes', 'nid', 'dict', 'verbs', 'mem', 'past', 'days', 'ava', 'set', 'play', 'wgeo', 'winSeen', 'theme', 'gauge'];
const arrOf = v => Array.isArray(v) ? v : [];
// how the student wants the teacher and the app to be, and how they are as long as nothing is said
const WAYS = { pace: 'norm', fix: 'now', firm: 'even', cap: 1, tr: 0, size: 'norm', calm: 0, day: 20, lit: 'blue', flat: 0, voice: 'm' };
// S.teacher: there were four teachers once, a student of that time keeps the voice
const wayOf = k => S.set && S.set[k] != null ? S.set[k] : k === 'voice' && /^(?:emma|mia)$/.test(S.teacher) ? 'f' : WAYS[k];
const S = { model: store.get('model', DEFAULT_MODEL), models: store.get('models', []), tmodel: store.get('tmodel', ''), tmodels: arrOf(store.get('tmodels', [])), pmodels: arrOf(store.get('pmodels', [])), packs: store.get('packs', null) || {}, answer: store.get('answer', 'auto'), teacher: store.get('teacher', ''), level: store.get('level', '?'), goal: store.get('goal', ''), aim: store.get('aim', ''), likes: arrOf(store.get('likes', [])), met: store.get('met', false), know: store.get('know', null) || {}, own: arrOf(store.get('own', [])), wish: store.get('wish', null), mix: Number(store.get('mix', 0)) || 0, trial: store.get('trial', store.get('level', '?') !== '?'), name: store.get('name', ''), history: store.get('history', []), parked: store.get('parked', []), trSeen: store.get('trSeen', false), ava: store.get('ava', '') || '', set: store.get('set', null) || {}, play: store.get('play', null) || {}, winSeen: store.get('winSeen', false), wgeo: store.get('wgeo', null), theme: store.get('theme', ''), notes: arrOf(store.get('notes', [])), nid: Number(store.get('nid', 0)) || 0, dict: arrOf(store.get('dict', [])), verbs: store.get('verbs', null) || {}, mem: store.get('mem', null) || { facts: [] }, past: arrOf(store.get('past', [])), days: store.get('days', null) || {}, gauge: store.get('gauge', null), screen: '', L: null, report: null };
if (!Array.isArray(S.mem.facts)) S.mem.facts = [];
// the former teacher counts only for somebody who has had lessons
if (!S.met && !S.trial) S.teacher = '';
S.notes = S.notes.filter(n => n && n.d && (n.k !== 'table' || (Array.isArray(n.d.cols) && Array.isArray(n.d.rows) && n.d.rows.some(r => Array.isArray(r) && r.some(Boolean)))));
// an older version kept a Google key and reward counters on this device: neither is used now. One of the counters had the name that the journal of days has today
try { ['key', 'xp', 'pals'].forEach(k => localStorage.removeItem('live.' + k)); } catch {}
S.days = Object.fromEntries(Object.entries(S.days || {}).filter(([k, v]) => /^\d{8}$/.test(k) && Array.isArray(v)));
// marks that live only while a page is open are not taken from the last time
for (const h of S.history) delete h._make;
const save = () => { for (const k of KEEP) store.set(k, S[k]); if (typeof Acc !== 'undefined') Acc.touch(); };

// ---------- the name and the logo ----------
// the logo lives here for every page of the site; the files logo.svg, favicon.svg and the icons hold the same curves
const BRAND = 'Studella';
const MARK = 'M96.16 29.13C93.11 29.13 90.27 30.08 87.6 31.46L38.27 58.17C30.78 62.63 31.23 66.36 38.44 70.71L50.12 77.08L50.18 94.51C50.35 98.82 52.44 101.29 56.94 100.88C57.61 99.7 58.23 99.17 59.5 98.73C72.34 95.41 83.2 89.58 89.61 77.38C91.02 74.68 91.98 71.83 92.99 68.97C93.68 67.71 94.62 66.75 96.16 66.75C97.71 66.75 98.64 67.71 99.33 68.97C100.35 71.83 101.31 74.68 102.72 77.38C109.12 89.58 119.99 95.41 132.83 98.73C134.1 99.17 134.72 99.7 135.39 100.88C139.89 101.29 141.98 98.82 142.15 94.51L142.21 77.08L153.89 70.71C161.1 66.36 161.55 62.63 154.06 58.17L104.73 31.46C102.06 30.08 99.22 29.13 96.16 29.13ZM96.2 68.9C95.49 68.9 95.36 69.36 95 69.81C88.97 88.11 77.93 96.13 59.79 100.85C58.61 101.89 58.61 102.16 59.74 103.24C79.44 109.05 89.45 120.27 94.94 139.87C95.26 140.4 95.43 140.97 96.2 140.97C96.97 140.97 97.13 140.4 97.46 139.87C102.95 120.27 112.96 109.05 132.65 103.24C133.79 102.16 133.79 101.89 132.61 100.85C114.47 96.13 103.43 88.11 97.4 69.81C97.04 69.36 96.91 68.9 96.2 68.9Z';
const LOGO = `<span class="logo" role="img" aria-label="${BRAND}"><svg viewBox="32 28 128.5 114" aria-hidden="true"><path d="${MARK}"/></svg><svg class="wm" viewBox="187 28 287 114" aria-hidden="true"><path d="M209.77 115.77Q204.63 115.77 200.54 114.55Q196.46 113.34 193.29 111.03Q190.12 108.72 187.62 105.48L195.24 96.88Q198.9 101.79 202.62 103.51Q206.34 105.22 210.32 105.22Q212.32 105.22 213.93 104.7Q215.54 104.17 216.44 103.17Q217.35 102.18 217.35 100.73Q217.35 99.62 216.8 98.73Q216.25 97.85 215.27 97.17Q214.28 96.48 212.97 95.95Q211.66 95.41 210.18 95.02Q208.71 94.62 207.14 94.31Q202.9 93.37 199.74 91.96Q196.57 90.54 194.45 88.51Q192.34 86.48 191.31 83.87Q190.29 81.26 190.29 78Q190.29 74.52 191.87 71.61Q193.44 68.7 196.14 66.6Q198.83 64.5 202.35 63.36Q205.87 62.23 209.76 62.23Q214.8 62.23 218.46 63.28Q222.12 64.34 224.75 66.35Q227.37 68.35 229.19 71.13L221.47 78.62Q219.91 76.69 218.11 75.41Q216.31 74.13 214.28 73.5Q212.26 72.86 210.13 72.86Q207.93 72.86 206.35 73.38Q204.76 73.91 203.86 74.9Q202.96 75.9 202.96 77.36Q202.96 78.57 203.7 79.48Q204.44 80.39 205.69 81.07Q206.95 81.74 208.57 82.22Q210.2 82.7 211.93 83.04Q215.99 83.84 219.29 85.16Q222.58 86.48 224.99 88.39Q227.39 90.3 228.66 92.94Q229.93 95.59 229.93 99.01Q229.93 104.37 227.33 108.12Q224.72 111.86 220.18 113.81Q215.64 115.77 209.77 115.77ZM239.14 115.03V65.95H250.98V115.03ZM232.2 86.22V75.88H258.53V86.22ZM276.39 115.81Q272.05 115.81 268.97 113.93Q265.88 112.06 264.25 108.53Q262.61 105 262.61 100.03V75.88H274.44V98.43Q274.44 100.81 275.21 102.5Q275.99 104.18 277.44 105.09Q278.9 105.99 280.97 105.99Q282.52 105.99 283.8 105.5Q285.08 105.02 286.02 104.1Q286.95 103.19 287.47 101.94Q288 100.7 288 99.27V75.88H299.83V115.03H288.72L288.21 107L290.39 106.11Q289.54 108.89 287.48 111.08Q285.42 113.27 282.55 114.54Q279.67 115.81 276.39 115.81ZM323.04 115.81Q317.99 115.81 314.03 113.19Q310.08 110.57 307.79 105.99Q305.5 101.41 305.5 95.46Q305.5 89.55 307.79 84.95Q310.09 80.35 314.07 77.71Q318.05 75.07 323.16 75.07Q325.83 75.07 328.29 75.86Q330.75 76.66 332.72 78.07Q334.69 79.49 335.95 81.29Q337.21 83.08 337.46 85.04L334.61 85.7V60.44H346.49V115.03H335.5L334.82 106.1L337.19 106.49Q336.98 108.34 335.75 110.01Q334.53 111.68 332.62 112.99Q330.71 114.29 328.22 115.05Q325.74 115.81 323.04 115.81ZM326.07 106.02Q328.77 106.02 330.77 104.7Q332.77 103.37 333.86 101.01Q334.95 98.65 334.95 95.46Q334.95 92.27 333.86 89.89Q332.77 87.5 330.77 86.2Q328.77 84.89 326.07 84.89Q323.36 84.89 321.39 86.2Q319.41 87.5 318.32 89.89Q317.23 92.27 317.23 95.46Q317.23 98.65 318.32 101.01Q319.41 103.37 321.39 104.7Q323.36 106.02 326.07 106.02ZM372.9 115.77Q366.42 115.77 361.62 113.16Q356.81 110.55 354.17 106.02Q351.53 101.49 351.53 95.61Q351.53 91.12 353.01 87.35Q354.49 83.59 357.15 80.83Q359.81 78.06 363.46 76.55Q367.11 75.04 371.43 75.04Q375.53 75.04 378.97 76.52Q382.4 78 384.91 80.65Q387.41 83.31 388.74 86.93Q390.08 90.55 389.96 94.82L389.89 97.98H358.67L356.97 91.38H380.27L379 92.76V91.25Q378.9 89.4 377.9 87.97Q376.9 86.54 375.27 85.73Q373.64 84.92 371.6 84.92Q368.68 84.92 366.67 86.08Q364.66 87.23 363.62 89.4Q362.57 91.57 362.57 94.71Q362.57 97.96 363.95 100.38Q365.33 102.79 367.94 104.12Q370.55 105.44 374.19 105.44Q376.68 105.44 378.65 104.72Q380.61 103.99 382.85 102.2L388.42 110.05Q386.1 112.03 383.52 113.27Q380.93 114.51 378.26 115.14Q375.59 115.77 372.9 115.77ZM395.35 115.03V60.44H407.18V115.03ZM415.56 115.03V60.44H427.39V115.03ZM449.44 115.72Q444.56 115.72 440.68 113.09Q436.79 110.46 434.52 105.86Q432.24 101.27 432.24 95.39Q432.24 89.43 434.51 84.85Q436.78 80.27 440.75 77.67Q444.72 75.07 449.81 75.07Q452.62 75.07 454.96 75.87Q457.3 76.67 459.07 78.11Q460.85 79.54 462.09 81.42Q463.32 83.29 463.96 85.44L461.5 85.15V75.88H473.19V115.03H461.29V105.55L463.95 105.5Q463.34 107.58 462.01 109.44Q460.69 111.3 458.78 112.69Q456.87 114.08 454.51 114.9Q452.16 115.72 449.44 115.72ZM452.74 105.75Q455.45 105.75 457.45 104.48Q459.45 103.21 460.54 100.87Q461.62 98.54 461.62 95.39Q461.62 92.26 460.54 89.92Q459.45 87.59 457.45 86.31Q455.45 85.04 452.74 85.04Q450.07 85.04 448.11 86.31Q446.15 87.59 445.06 89.92Q443.97 92.26 443.97 95.39Q443.97 98.54 445.06 100.87Q446.15 103.21 448.11 104.48Q450.07 105.75 452.74 105.75Z"/></svg></span>`;

const $ = (s, r = document) => r.querySelector(s);
// a thin line: the browser says so, or the page has seen how long its own files were on the way. What only decorates is not brought then
const thin = () => { const c = navigator.connection || {}; return !!c.saveData || /2g|3g/.test(c.effectiveType || '') || Late.took > 7000; };
// a part of the site that only some screens need
const loaded = {};
// every file has a number of its own, so after a release only what has changed is taken anew (the list is written by release.py)
const fileAt = f => `${f}?v=${(window.FILES || {})[f] || VERSION}`;
const loadScript = f => loaded[f] || (loaded[f] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = fileAt(f); s.onload = ok; s.onerror = () => { delete loaded[f]; s.remove(); no(new Error(f)); }; document.head.append(s); }));
// a style comes after those that are here already, and they stand right before the page itself (index.html)
const loadStyle = f => loaded[f] || (loaded[f] = new Promise((ok, no) => { const s = document.createElement('link'); s.rel = 'stylesheet'; s.href = fileAt(f); s.onload = ok; s.onerror = () => { delete loaded[f]; s.remove(); no(new Error(f)); }; app.before(s); }));
// what is done between the lessons: the homework, the repetition of words. The files come together and run one after another
const study = { on: false };
const loadStudy = () => { const f = ['pen.js', 'right.js', 'train.js', 'hw.js', 'homework.js']; if (!study.on) for (const x of f) if (!loaded[x] && !study[x]) { const l = study[x] = document.createElement('link'); Object.assign(l, { rel: 'preload', as: 'script', href: fileAt(x) }); document.head.append(l); } return Promise.all([loadStyle('hw.css'), f.reduce((p, x) => p.then(() => loadScript(x)), Promise.resolve())]).then(() => { study.on = true; }); };
// An iPhone lets a voice begin only in the tap itself. An empty phrase in the tap that opens a page opens the way for the phrases that begin by themselves there
let voiceWoken = false;
const wakeVoice = () => { if (voiceWoken || !window.speechSynthesis || !/iP(?:hone|ad|od)/.test(navigator.userAgent) && !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) return; voiceWoken = true; try { speechSynthesis.speak(new SpeechSynthesisUtterance('')); } catch {} };
const mouse = () => matchMedia('(hover:hover) and (pointer:fine)').matches;
const app = $('#app');
// movement: everything on the page moves with the same two curves, by transforms and opacity only
const calmAsk = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
// less of it: as the device asks, or as the student has said in the settings
let calmNow = false;
// ---------- a device that cannot keep up ----------
// No browser says how strong a phone is, an iPhone least of all: so the page looks at itself, how much time is lost in late frames while something
// moves. After three bad moments of the last five it goes on without what is there for the eye alone: the light stands, the pages change at once,
// nothing is blurred. Slow but even frames (a phone that saves its battery) are not bad. It is remembered on this device for a month; whoever
// switches the movement on again in the profile keeps it
const Eco = {
  on: false, no: false, due: false, busy: false, list: [],
  init() { const x = store.get('eco', null), n = navigator; this.no = !!(x && x.no); this.on = !this.no && (!!x && Date.now() - x.at < 2592e6 || 'deviceMemory' in n && (n.deviceMemory <= 2 || n.hardwareConcurrency <= 2)); },
  look(ms = 1300) {
    if (this.on || this.no || this.due || this.busy || PREVIEW || calmNow || S.L || document.hidden || !Late.here || performance.now() < 5000) return;
    const L = [], f = n => { if (document.hidden) { this.busy = false; return; } if (last) L.push(n - last); else t0 = n; last = n; if (n - t0 < ms) requestAnimationFrame(f); else { this.busy = false; this.weigh(L, n - t0); } };
    let last = 0, t0 = 0;
    this.busy = true;
    requestAnimationFrame(f);
  },
  weigh(L, all) {
    const mid = L.slice().sort((a, b) => a - b)[L.length >> 1] || 99, base = Math.min(34, mid), lost = L.reduce((s, x) => s + (x > 30 && x > base * 1.6 ? x - base : 0), 0) / all;
    this.list = [...this.list.slice(-4), mid > 45 || lost > 0.35];
    if (this.list.filter(Boolean).length < 3) return;
    store.set('eco', { at: Date.now() });
    // the main page is built for one of the two, and a page that is read must not leap: there it comes with the next page
    this.due = true;
    if (document.querySelector('.cab')) this.take();
  },
  take() { if (!this.due) return; this.due = false; this.on = true; Calm.put(); },
  off() { this.on = this.due = false; this.no = true; store.set('eco', { no: 1 }); }
};
Eco.init();
addEventListener('scroll', () => Eco.look(), { passive: true, capture: true });
const Calm = { put() { calmNow = calmAsk.matches || wayOf('calm') === 1 || Eco.on; document.documentElement.toggleAttribute('data-calm', calmNow); document.documentElement.toggleAttribute('data-eco', Eco.on); document.dispatchEvent(new Event('cover')); } };
Calm.put();
if (calmAsk.addEventListener) calmAsk.addEventListener('change', () => Calm.put());
const calmMotion = () => calmNow;
// The living light (glow.js): which one the student has chosen. The silk is dark also by day, so the words on it are white: its panels
// (.lit) take the colours of the night. on: the class for a new panel; put: for those that are on the page
const Lit = {
  all: ['blue', 'steel', 'green', 'amber', 'aura'],
  get now() { const x = wayOf('lit'); return this.all.includes(x) ? x : 'blue'; },
  // one even colour in place of the living light
  get flat() { return wayOf('flat') === 1; },
  get deep() { return Theme.now !== 'dark' && !['aura', 'steel'].includes(this.now); },
  get on() { return this.deep ? 'lit dark' : 'lit'; },
  // the ball of the teacher and the small marks of the pages wear its colours
  balls: { blue: ['#c4f1ff', '#45a8ff', '#2a5df0', '#5fd0ff'], steel: ['#eef3fa', '#a9bad2', '#566a8c', '#cfdbea'], green: ['#d9fbe9', '#3ccf9b', '#0e8a73', '#7fe0c8'], amber: ['#fff0c8', '#ffb648', '#e8741a', '#ffd592'], aura: ['#e4dcff', '#9d86ff', '#5546ee', '#86b4ff'] },
  // whether this element lies over the light now
  over(e, on) { e.classList.toggle('lit', on); e.classList.toggle('dark', on && this.deep); },
  put() {
    const r = document.documentElement, x = this.now, turned = r.dataset.lit !== x || r.hasAttribute('data-flat') !== this.flat;
    r.dataset.lit = x; r.toggleAttribute('data-flat', this.flat); r.toggleAttribute('data-deep', this.deep);
    for (const e of document.querySelectorAll('.lit')) e.classList.toggle('dark', this.deep);
    // what is drawn on canvases asks for its colours anew
    if (turned) document.dispatchEvent(new Event('theme'));
  },
  // Another one is chosen. From silk to silk the colours flow over; a light of another kind opens as a circle from the button, as a theme does
  to(v, btn, also) {
    const go = () => { S.set = { ...S.set, lit: v }; save(); this.put(); if (also) also(); }, kind = x => x === 'aura' ? 0 : x === 'steel' && Theme.now !== 'dark' ? 2 : 1;
    if (v !== this.now) kind(v) === kind(this.now) ? go() : Theme.wipe(btn, go);
  },
  even(v, btn, also) { Theme.wipe(btn, () => { S.set = { ...S.set, flat: v }; save(); this.put(); if (also) also(); }); }
};
document.addEventListener('theme', () => Lit.put());
// Things: a picture for everything that can be chosen, img/things, one set for each light. The key is the answer itself, a few have
// a picture of another name. small: for the lists
const Thing = {
  of: { c: 'chat', w: 'work', t: 'trip', m: 'keys', s: 'cap', trip: 'fly', books: 'book', science: 'sci', nature: 'plant', history: 'past' },
  src(k, small) { return `img/things/${Lit.now}/${small ? 's/' : ''}${this.of[k] || k}.webp?v=${VERSION}`; },
  html(k, small) { return `<img class="th" src="${this.src(k, small)}" data-k="${k}"${small ? ' data-s' : ''} alt="" draggable="false" decoding="async">`; },
  // another light is chosen: they put on its colour as soon as the picture is there
  dye() { for (const x of document.querySelectorAll('img.th')) { const src = this.src(x.dataset.k, x.hasAttribute('data-s')); if (x.getAttribute('src') !== src) { const p = new Image(); p.onload = () => { if (this.src(x.dataset.k, x.hasAttribute('data-s')) === src) x.src = src; }; p.src = src; } } }
};
document.addEventListener('theme', () => Thing.dye());
// everything larger, on a phone and a tablet: viewSize in index.html does it, before the first picture. A phone of 320 has no room for it
const Sizer = { can: !PREVIEW && !mouse() && navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) > 340, put() { if (this.can) viewSize(S.set || {}); } };
if (Sizer.can) matchMedia('(orientation:landscape)').addEventListener('change', () => Sizer.put());
// the settings may have come from another device
document.addEventListener('news', () => { Calm.put(); Sizer.put(); Lit.put(); });
// A layer as large as the screen lies over the page: what draws under it rests until the layer is gone. rests(c): is it so for this canvas
const Cover = { on: false, set(v) { if (v !== this.on) { this.on = v; document.dispatchEvent(new Event('cover')); } }, rests: c => document.hidden || (Cover.on && !(c && c.closest('.lg'))) };
const EASE = 'cubic-bezier(.22,1,.36,1)';
const SPRING = window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0,1)') ? 'linear(0,.0105,.0399 2.2%,.1501,.3021 7.6%,.6413 14.9%,.7717 18.5%,.8743 22.3%,.9477 26.3%,.9955 30.6%,1.0213 35.3%,1.0294 41.3%,1.0246 48.6%,1.0052 69.3%,1)' : EASE;
const move = (el, frames, o) => { if (!el || !el.animate || calmMotion()) return null; try { return el.animate(frames, { easing: EASE, duration: 420, ...o }); } catch { return null; } };
// Programs of the graphics card. The driver builds them beside the page; whoever asks for the result too early stops the
// whole page until it is there, so it is asked for only when the driver says that it is done.
class Shaders {
  // list: [vertex, fragment, names of the settings, names of what every point has, in their order]
  constructor(gl, list) {
    this.gl = gl;
    this.par = gl.getExtension('KHR_parallel_shader_compile');
    this.n = 0;
    this.list = list.map(([v, f, names, points = []]) => {
      const p = gl.createProgram(), parts = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([type, x]) => { const s = gl.createShader(type); gl.shaderSource(s, x); gl.compileShader(s); gl.attachShader(p, s); return s; });
      points.forEach((x, i) => gl.bindAttribLocation(p, i, x));
      gl.linkProgram(p);
      return { p, parts, names };
    });
  }
  // null: not ready yet; false: the card cannot do it; otherwise [{ p, u: { name: place } }]
  get() {
    const { gl, par, list } = this;
    if (gl.isContextLost()) return false;
    if (par ? list.some(x => !gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR)) : ++this.n < 3) return null;
    for (const x of list) {
      if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(x.p), x.parts.map(s => gl.getShaderInfoLog(s)).join(' ')); return false; }
      x.parts.forEach(s => gl.deleteShader(s));
    }
    return list.map(({ p, names }) => ({ p, u: Object.fromEntries(names.map(n => [n, gl.getUniformLocation(p, n)])) }));
  }
}
// what a card has drawn for the first time comes softly, unless something else moves it already
const softly = c => { if (!c.getAnimations || !c.getAnimations().length) move(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'ease-out' }); };
// The first picture of a program takes the card long, and a canvas that is seen makes the whole page wait for it. So a canvas stays
// hidden until the card has done its work. whenDrawn: calls back then; unveil: shows a canvas that was hidden for this reason
const whenDrawn = (gl, done) => {
  const f = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null, t = performance.now(), look = () => {
    if (f && !gl.isContextLost() && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED && performance.now() - t < 5000) return void setTimeout(look, 20);
    if (f) gl.deleteSync(f);
    done();
  };
  gl.flush();
  setTimeout(look, 20);
};
const unveil = (gl, c, done) => whenDrawn(gl, () => { c.style.visibility = ''; softly(c); if (done) done(); });
// A phone takes the graphics card away from a page that was out of sight. It gives it back, or it does not: then a clean canvas takes the
// place of the old one. gone() puts what the styles draw in its place, false: nobody needs the canvas any more; back(canvas) begins anew
const keepCard = (c, gone, back) => {
  if (c._kept) return;
  c._kept = (c._kept0 || 0) + 1;
  let t = 0;
  const look = () => { t = setTimeout(() => { if (!c.isConnected || c._kept > 4) return; if (document.hidden) return look(); const n = c.cloneNode(false); n._kept0 = c._kept; c.replaceWith(n); back(n); }, 1500); };
  c.addEventListener('webglcontextlost', e => { e.preventDefault(); if (gone() === false) return; c.style.visibility = 'hidden'; look(); });
  c.addEventListener('webglcontextrestored', () => { clearTimeout(t); back(c); });
};
// every screen has its place in the history of the browser, so its "back" goes to the screen before. A lesson gives its place to its
// results: "back" never returns into a lesson that is over, but it does return to what came out of it
const Nav = {
  // the results have an address of their own for every lesson
  paths: { home: '', today: '#today', gate: '#start', call: '#lesson', get report() { const r = typeof Recap !== 'undefined' && Recap.rep; return '#report' + (r ? '/' + r.at.toString(36) : ''); }, homework: '#homework', plan: '#plan', tasks: '#tasks', words: '#words', again: '#again', test: '#test', theory: '#theory', gauge: '#level', play: '#stop', score: '#score', stats: '#stats', me: '#profile', enter: '#login', guard: '#guard', owner: '#owner', way: '#way' },
  at(name) {
    const h = this.paths[name], from = S.screen;
    if (PREVIEW || h == null || !from || location.hash === h || (h === '' && !location.hash) || (h && location.hash.startsWith(h + '/'))) return;
    // p: the entry before this one is a page of ours as well
    const over = from === name || /^(?:gate|call|test|theory|score)$/.test(from) || (from === 'gauge' && !Gauge.fin);
    try { history[over ? 'replaceState' : 'pushState']({ s: name, p: over ? (history.state || {}).p : 1 }, '', location.pathname + location.search + h); } catch {}
  },
  // What lay over a page is closed: the page it was opened on comes back, whichever it was; other() when there is none. The way
  // through the history may be slow: then the page is opened from here
  back(other) {
    const h = history.state, k = this.way = {}, from = S.screen;
    if (PREVIEW || !h || !h.p || h.s !== from) return other();
    setTimeout(() => { if (this.way === k && S.screen === from) other(); }, 500);
    history.back();
  },
  // the address is corrected without a new place in the history
  put(name) { const h = this.paths[name]; if (!PREVIEW && location.hash !== h) try { history.replaceState({ s: name, p: (history.state || {}).p }, '', location.pathname + location.search + h); } catch {} },
  // the talk after the registration was broken off: it goes on from the same question
  meet() { return inside() && !S.met && !S.history.some(h => !h.trial) && (loadEnter().then(() => Enter.open(() => Enter.meet()), () => Cab.open('today')), true); },
  // the first page of the student, at whatever address it was asked for
  today() { this.put('today'); if (!this.meet()) Cab.open('today'); },
  // The bare address and the names of its parts are the main page, for everybody. A student has pages of their own behind "#"
  route() {
    const h = location.hash;
    if (h === '#about') this.put('home');
    if (!h || h === '#about' || SECS.some(([id]) => '#' + id === h)) return renderHome(true);
    if (h === '#start') return inside() ? nextLesson() === TRIAL ? Gate.open() : this.today() : void openEnter({ mode: 'new' });
    if (h === '#homework') return openHomework();
    const r = S.history.length && /^#report(?:\/(\w+)(?:\/(\w+))?)?$/.exec(h);
    if (r) { const rep = r[1] ? S.history.find(x => x.at.toString(36) === r[1]) : S.history[0]; return void (rep ? openReport(rep, false, r[2]) : Cab.open('plan', 'done')); }
    // back from Google or Apple: what they have sent stays neither in the address nor in the history
    if (h.startsWith('#in=')) { try { history.replaceState({ s: 'enter' }, '', location.pathname + location.search + '#login'); } catch {} return void openEnter({ hand: h.slice(4) }); }
    if (h === '#login' && !inside()) return void openEnter();
    if (h === '#guard' && inside()) return Cab.open('me', 'safe');
    if (h === '#owner' && inside()) return void openOwner();
    if (h === '#way' && inside()) return void openWay();
    // the tasks of a stop of the road go on where they were left
    if (h === '#stop' && inside()) { const p = store.get('stop', null); if (!p) return void openWay(); return void loadStyle('way.css').then(() => loadScript('way.js')).then(() => openStop(p.i), openWay); }
    if (h === '#level') return void openGauge(!!S.gauge && !store.get('gz', null));
    if (/^#(?:privacy|terms|contact)$/.test(h)) return void openLegal(h.slice(1));
    // a check that has been left goes on; a practice, and what came out of a test, stay in the past
    if (h === '#test' && inside() && halfTest((store.get('quiz', null) || {}).key)) return openQuiz(store.get('quiz', null).key);
    if (/^#(?:test|score|theory)$/.test(h) && inside()) return Cab.open('plan');
    // how fast the main page is on this device, for a picture of the screen (fps.js)
    if (h === '#fps') { if (!inside()) renderHome(true); return void loadScript('fps.js').catch(() => {}); }
    const m = inside() && /^#(plan|tasks|words|again|stats|profile|settings)(?:\/([\w-]+))?$/.exec(h);
    if (m) Cab.open({ plan: 'plan', tasks: 'work', words: 'words', again: 'words', stats: 'stat' }[m[1]] || 'me', m[2] || (m[1] === 'words' && Cab.s === 'words' ? 'topics' : ''));
    else if (inside()) this.today();
    // a page of a student, and nobody is in
    else { this.put('home'); renderHome(); }
  }
};
window.addEventListener('popstate', () => {
  Nav.way = null;
  // in a lesson "back" asks first
  if (S.L && !S.L.ended) { try { history.pushState({ s: 'call' }, '', location.pathname + location.search + '#lesson'); } catch {} return void askEnd(); }
  // the text about data lies over a page, and that page is still there
  if (typeof Legal !== 'undefined' && Legal.back()) return;
  Nav.route();
});
// the pages of a student have one frame; "home" is the main page
const CABS = ['today', 'plan', 'tasks', 'words', 'stats', 'me', 'report', 'score'];
function screenIn(name) { Eco.take(); if (name !== 'call') Eco.look(); Voices.stop(); Nav.at(name); if (typeof Enter !== 'undefined' && ['enter', 'guard'].includes(S.screen) && name !== S.screen) Enter.stop(); if (S.screen === 'gate' && name !== 'gate') Gate.close(); for (const c of document.querySelectorAll('.conf')) c.remove(); if (!CABS.includes(name)) landStop(); if (S.screen === 'homework' && name !== 'homework') workStop(); if (S.screen === 'again' && name !== 'again') againStop(); if (S.screen === 'test' && name !== 'test') quizStop(); if (S.screen === 'theory' && name !== 'theory') Primer.stop(); if (S.screen === 'gauge' && name !== 'gauge') Gauge.stop(); if (S.screen === 'play' && name !== 'play' && typeof Play !== 'undefined') Play.stop(); if (S.screen === 'way' && name !== 'way' && typeof Way !== 'undefined') Way.stop(); app.classList.toggle('in', S.screen !== name && !calmMotion()); S.screen = name; Theme.put(); placeBy(name !== 'home'); }
// a page of the site knows itself where it opens (the plan at the coming lesson); only the main page comes back where it was left
function placeBy(own) { try { history.scrollRestoration = own || Fresh.on ? 'manual' : 'auto'; } catch {} }
// The page was loaded anew by the button of the browser: it begins at its beginning, not where it was left
const Fresh = {
  on: false,
  // reload, back_forward or navigate
  way: ((performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {}).type,
  begin() {
    if (PREVIEW || this.way !== 'reload') return;
    this.on = true;
    placeBy(true);
    if (SECS.some(([id]) => '#' + id === location.hash)) try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
    // some browsers put the page back when everything has arrived: once more to the top, if nobody has moved it by hand
    let hand = false;
    const mine = () => { hand = true; }, on = ['wheel', 'touchstart', 'keydown', 'pointerdown'], top = () => { if (!hand && window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' }); };
    for (const x of on) window.addEventListener(x, mine, { passive: true, capture: true });
    const done = () => { top(); setTimeout(() => { top(); this.on = false; for (const x of on) window.removeEventListener(x, mine, { capture: true }); if (S.screen === 'home') placeBy(false); }, 700); };
    if (document.readyState === 'complete') done(); else window.addEventListener('load', done, { once: true });
  }
};

// ---------- light and dark ----------
// until the student chooses, everything follows the device: the lesson looks as it does in the phone on the first page
const deviceDark = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
const Theme = {
  busy: false,
  // a screen with a colour of its own: [light, dark] for the page behind it and for the bars of the browser
  tone: null,
  get now() { return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'; },
  get want() { if (PREVIEW && parent !== window) try { return parent.document.documentElement.dataset.theme; } catch {} return S.theme || (deviceDark.matches ? 'dark' : 'light'); },
  put(v = this.want) {
    const r = document.documentElement, turned = r.dataset.theme !== v, m = $('meta[name=theme-color]'), x = v === 'dark' ? 'Светлая тема' : 'Тёмная тема', tone = this.tone && this.tone[v === 'dark' ? 1 : 0] || '', bar = tone || (v === 'dark' ? '#000000' : '#fbfbfd');
    // every page asks for it: what is already so is left alone, or the browser would count the whole page anew
    if (turned) r.dataset.theme = v;
    if (m && m.content !== bar) m.content = bar;
    document.body.style.background = tone;
    for (const b of document.querySelectorAll('.thb')) if (b.title !== x) { b.title = x; b.setAttribute('aria-label', x); }
    // what is drawn on canvases takes the new colours in the same frame
    if (turned || this.last !== tone) document.dispatchEvent(new Event('theme'));
    this.last = tone;
  },
  // the new colours open as a circle from the button (after the animated theme toggler of Magic UI, MIT)
  flip(btn) { this.to(this.now === 'dark' ? 'light' : 'dark', btn); },
  // v: what has been chosen, '' for «as the device has it». also: what changes on the page together with it
  to(v, btn, also) {
    const done = () => { S.theme = v; save(); this.put(); if (also) also(); };
    if (this.busy) return;
    if ((v || (deviceDark.matches ? 'dark' : 'light')) === this.now) return done();
    this.wipe(btn, done);
  },
  // the page changes at once, and the new one opens as a circle from the button
  wipe(btn, done) {
    const r = document.documentElement, W = window.innerWidth, H = window.innerHeight;
    if (this.busy) return;
    if (calmMotion() || !document.startViewTransition || !W || !H) return done();
    const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    // in percents: Chrome puts pixels in the wrong place here on screens with a fractional scale
    const at = `${x / W * 100}% ${y / H * 100}%`, clip = [`circle(0% at ${at})`, `circle(${R / Math.hypot(W, H) * Math.SQRT2 * 100}% at ${at})`];
    const end = () => { this.busy = false; delete r.dataset.vt; r.style.removeProperty('--vt0'); };
    this.busy = true;
    r.dataset.vt = 'theme';
    r.style.setProperty('--vt0', clip[0]);
    let t;
    try { t = document.startViewTransition(done); } catch { end(); return done(); }
    t.ready.then(() => r.animate({ clipPath: clip }, { duration: 640, easing: 'cubic-bezier(.45,0,.15,1)', fill: 'forwards', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    t.finished.then(end, end);
  }
};
if (deviceDark.addEventListener) deviceDark.addEventListener('change', () => Theme.put());
const themeBtn = (cls = 'ib') => `<button class="${cls} thb" type="button" data-act="theme">${IC.sun}${IC.moon}</button>`;
// a thin line that fills with a lit end: how far the lesson has gone, how much of a page has been read.
// After "Scroll Progress" of SmoothUI (MIT, see LICENSES.md)
// where a text will come: soft lines of its size, the last one shorter
const skelHTML = (n = 2, cls = '') => `<span class="skel ${cls}" role="img" aria-label="Загрузка">${Array.from({ length: n }, (_, i) => `<i style="width:${n === 1 ? 62 : i === n - 1 ? 46 : 94 - i % 3 * 9}%"></i>`).join('')}</span>`;
// somebody thinks: nine points light up along the diagonal (after "AI Loader" of SmoothUI)
const thinkHTML = (label = '') => `<span class="thk" role="status"><span class="thk-g" aria-hidden="true">${'<i></i>'.repeat(9)}</span><span${label ? '' : ' class="vh"'}>${label || 'Загрузка'}</span></span>`;
const progHTML = (id, label) => `<div class="prog" id="${id}" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>`;
function setProg(el, k, name = '') {
  if (!el) return;
  const v = Math.round(Math.max(0, Math.min(1, k)) * 1000) / 1000, pct = Math.round(v * 100), x = name ? `${name}, ${pct} %` : pct + ' %';
  if (el._v !== v) { el._v = v; el.style.setProperty('--p', String(v)); el.setAttribute('aria-valuenow', String(pct)); }
  if (el._x !== x) { el._x = x; el.setAttribute('aria-valuetext', x); }
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// a short word never stays alone at the end of a line, a dash never begins one, an arrow stays between its words, and a
// word like «по-английски» is not cut at its hyphen: txt is esc for sentences
const hang = x => { const f = y => y.replace(/(^|[ \u00a0(«])([а-яёa-z]{1,2}) (?=\S)/gi, '$1$2\u00a0'); return f(f(String(x ?? ''))).replace(/ (?=[—–] )/g, '\u00a0').replace(/[ \u00a0]→ /g, '\u00a0→\u00a0').replace(/\S+(?:\u00a0\S+)+/g, loosen).replace(/[а-яё]+(?:-[а-яё]+)+/gi, w => w.length < 15 ? w.replace(/-/g, '-\u2060') : w).replace(/(^|[^\p{L}\d-])-(?=[a-z])/giu, '$1-\u2060'); };
// but not a whole phrase in one piece: it would not fit into a narrow column
const loosen = c => c.length < 15 ? c : c.split('\u00a0').reduceRight((out, w) => { const n = out[0].split('\u00a0'); if (/^[—–]$/.test(n[0]) || out[0].length + w.length < 14) out[0] = w + '\u00a0' + out[0]; else out.unshift(w); return out; }, ['']).join(' ').replace(/\u00a0$/, '');
const txt = x => esc(hang(x));
// the same for everything written on a page
function tidy(root) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, x = hang(n.data); if (x !== n.data) n.data = x; } }
// f: the teacher speaks of herself as a woman. o: four colours
const teacher = () => { const v = wayOf('voice'); return { ...TEACHER, voice: SPEAKS[v], f: v === 'f', get o() { return Lit.balls[Lit.now]; } }; };
// a teacher's colours for the styles: as they are, as numbers for see-through light, and one for text on a light or dark page
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tv = t => `${t.o.map((c, i) => `--o${i + 1}:${c};--c${i + 1}:${hexRgb(c).join(' ')}`).join(';')};--acc-l:rgb(${hexRgb(t.o[2]).map(x => Math.round(x * 0.76)).join(' ')});--acc-d:${t.o[1]}`;
const orbHTML = (t, cls = '', attrs = '') => `<span class="orb ${cls}" style="${tv(t)}" ${attrs} aria-hidden="true"><span class="sph"><i></i></span><span class="halo"></span></span>`;
const courseLevel = () => S.level === '?' ? null : S.level === 'A0' ? 'A1' : S.level;
// the lesson for which there is homework now, if any
const lastWork = () => S.history.find(h => !h.trial && (h.homework || h.hwk || h.min >= 5));
// there is room for two columns: the same words as in the styles
const broad = () => window.matchMedia('(min-width:900px) and (min-height:520px)').matches;
// innerWidth makes the browser finish the whole layout first, a query does not
const roomier = () => window.matchMedia('(min-width:600px)').matches;
// every large figure has some air on its left: without it the figure stands exactly under the first letter of the line above
const AIR = { 1: 78, 2: 47, 3: 16, 8: 47, A: 16, B: 78, C: 47, f: 24 }, airOf = x => `margin-left:-${((AIR[String(x)[0]] ?? 31) / 1000).toFixed(3)}em`;
const lowFirst = x => /^[А-ЯЁ][а-яё]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x;
// a few words in the voice of a teacher, one voice at a time. see(0…1): how loud it is now; done: it is over or was stopped
const Voices = {
  id: '',
  play(id, see, done) {
    this.stop();
    const v = VOICE[id], a = v && new Audio(`voice/${id}.mp3?v=${VERSION}`);
    if (!v) return false;
    const end = () => { if (this.a !== a) return; this.a = null; this.id = ''; cancelAnimationFrame(this.on); a.pause(); if (done) done(); }, step = () => { this.on = requestAnimationFrame(step); const k = v.charCodeAt(Math.floor(a.currentTime * 20)); see(a.paused || !k ? 0 : (k - 48) / 74); };
    this.a = a; this.id = id; this.end = end;
    a.onended = a.onerror = end;
    a.play().then(() => { if (this.a === a) step(); }, end);
    return true;
  },
  stop() { if (this.a) this.end(); }
};
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
// written here: the browser makes a new formatter for every date it is asked to write, and a list of dates holds the page up
const MONTHS = 'января,февраля,марта,апреля,мая,июня,июля,августа,сентября,октября,ноября,декабря'.split(','), WEEKDAYS = 'воскресенье,понедельник,вторник,среда,четверг,пятница,суббота'.split(',');
const fmtDate = ts => { const d = new Date(ts); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };

// ---------- the lesson server ----------
function explain(msg, status) {
  const m = String(msg || '').trim();
  // the student gets a plain line, the owner of the site finds the exact reason in the console
  if (m) console.warn('Сервер урока:', m);
  if (status === 402 || /credits|prepay|billing/i.test(m)) return 'Уроки сейчас приостановлены. Попробуй чуть позже.';
  if (/NO_KEY/.test(m)) return 'Урок пока недоступен: сервер урока ещё не настроен. Попробуй чуть позже.';
  if (/FORBIDDEN_ORIGIN/.test(m)) return 'Урок работает только на сайте studella.net.';
  if (/api[ _-]?key|API_KEY/i.test(m)) return 'У сервера урока проблема с ключом Google. Попробуй чуть позже.';
  if (/location|region|country/i.test(m)) return 'Google не пускает к живому голосу из этого региона, поэтому урок здесь пока не работает.';
  if (status === 429 || /quota|exhausted|rate.?limit/i.test(m)) return 'Сейчас идёт слишком много уроков сразу. Подожди минуту и попробуй снова.';
  if (/model/i.test(m) && /not (be )?found|not supported|unsupported/i.test(m)) return 'Голос преподавателя сейчас недоступен. Попробуй чуть позже.';
  return 'Сервер урока ответил ошибкой' + (m ? ': ' + m.slice(0, 160) : '.');
}
// the lesson server counts minutes of talk for each person and for everyone, a day at a time
function limitText(code, why) {
  const L = S.L, left = Number((/LIMIT_DAY (\d+)/.exec(why) || [])[1]) || 0;
  const d = new Date();
  d.setUTCHours(24, 0, 0, 0);
  const at = [d.getHours(), d.getMinutes()].map(x => String(x).padStart(2, '0')).join(':');
  if (code === 4430) return left > 0 && L ? `Сегодня осталось ${left} мин. разговора с преподавателем, а этот урок идёт ${L.len} мин. Новые минуты появятся в ${at}.` : `Минуты разговора с преподавателем на сегодня закончились. Новые появятся в ${at}.`;
  if (code === 4431) return `Сегодня у сервера урока закончились минуты для всех учеников. Попробуй после ${at}.`;
  if (code === 4432) return 'Урок уже идёт в другой вкладке или на другом устройстве. Закрой его и начни заново.';
  if (code === 4429) return 'Слишком много подключений подряд. Подожди минуту и попробуй снова.';
  if (code === 4503 || /NO_KEY/.test(why)) return explain('NO_KEY');
  return explain(why);
}
// which voice and text models the server can use: asked at the start of each lesson
async function loadModels() {
  // wire.js: our own server knows the models by itself
  if (await Wire.ready()) return { ok: true };
  let r;
  try { r = await fetch(`${SERVER}/v1beta/models`, { cache: 'no-store', referrerPolicy: 'no-referrer' }); }
  catch { return { ok: false, net: true }; }
  let j = {};
  try { j = await r.json(); } catch {}
  if (!r.ok) { const er = (j && j.error) || {}; return { ok: false, why: explain(`${er.status || ''} ${er.message || ''}`, r.status) }; }
  const all = Array.isArray(j.models) ? j.models : [];
  const live = all.filter(m => (m.supportedGenerationMethods || []).includes('bidiGenerateContent')).map(m => String(m.name || '').replace(/^models\//, '')).filter(Boolean);
  if (live.length) { S.models = live; S.model = pickModel(live); }
  const tl = textModels(all);
  if (tl.length) { S.tmodels = tl; S.tmodel = tl[0]; }
  const pl = packModels(all);
  if (pl.length) S.pmodels = pl;
  save();
  return { ok: true };
}
// the server closed the call without a word: ask it whether it is set up
async function serverDown() {
  let h = null;
  try { const r = Wire.on ? null : await fetch(`${SERVER}/health`, { cache: 'no-store', referrerPolicy: 'no-referrer' }); h = r ? await r.json() : await Acc.ask('hello'); } catch {}
  if (h && h.err === 'net') h = null;
  fatal(h && (h.key === false || h.live === false) ? explain('NO_KEY') : h ? 'Преподаватель не ответил. Попробуй ещё раз через минуту.' : 'Нет связи с сервером урока. Проверь интернет и попробуй ещё раз.');
}
function pickModel(list) {
  if (!list.length) return S.model || DEFAULT_MODEL;
  if (list.includes(DEFAULT_MODEL)) return DEFAULT_MODEL;
  if (list.includes(S.model)) return S.model;
  return list.find(n => /live/i.test(n) && /audio/i.test(n)) || list.find(n => /live/i.test(n)) || list[0];
}

// small text models translate words and lines, best first: a stable "flash-lite", the newest version
function textModels(models) {
  const names = models.filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => String(m.name || '').replace(/^models\//, ''))
    .filter(n => /flash/i.test(n) && !/live|tts|audio|image|embed|thinking|exp|robot|computer|veo|imagen|lyria|native/i.test(n));
  const score = n => (/lite/i.test(n) ? 100 : 0) - (/preview/i.test(n) ? 20 : 0) + (parseFloat((/(\d+(?:\.\d+)?)/.exec(n) || [])[1]) || 0);
  return names.sort((a, b) => score(b) - score(a)).slice(0, 6);
}
// the models that write a lesson's material: the newest full flash models
function packModels(models) {
  return models.filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => String(m.name || '').replace(/^models\//, ''))
    .filter(n => /^gemini-\d+(?:\.\d+)?-flash$/i.test(n)).sort((a, b) => parseFloat(b.slice(7)) - parseFloat(a.slice(7))).slice(0, 3);
}

// ---------- words and rows as the teacher and the text model write them ----------
// A sentence with its gaps filled. A task of two gaps has its answer in two pieces, «as ... as»
const gapWords = (p, a) => { const n = (String(p).match(/_{2,}/g) || []).length, x = n > 1 ? String(a || '').split(/\s*(?:\.{2,}|…|\/|\||[,;])\s*/).filter(Boolean) : []; return n > 1 && x.length === n ? x : n > 1 && x.length === 1 ? Array(n).fill(x[0]) : [String(a || '')]; };
const fillIn = (p, a) => { const x = gapWords(p, a); let i = 0; return String(p).replace(/_{2,}/g, m => i < x.length ? x[i++] : m); };
const norm = x => String(x || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// the teacher writes a new word in different ways: {en, ru}, {word, translation}, "word | перевод"
function wordOf(x) {
  const s = (v, n = 80) => String(v == null ? '' : v).trim().slice(0, n);
  if (x && typeof x === 'object') return { en: s(x.en || x.word || x.english || x.term), ru: s(x.ru || x.translation || x.russian || x.meaning) };
  const [en, ru] = String(x == null ? '' : x).split(/\s*(?:\||—|–|=|:|\s-\s)\s*/);
  return { en: s(en), ru: s(ru) };
}
// the teacher writes table rows in different ways: lists of cells, "a | b" strings, objects
const cellsOf = r => (Array.isArray(r) ? r : r && typeof r === 'object' ? Object.values(r) : String(r == null ? '' : r).split(/\s*(?:\||\t|\s[—–-]\s)\s*/)).slice(0, 6).map(x => String(x == null ? '' : x).trim().slice(0, 80));
const tableCols = c => (Array.isArray(c) ? c : typeof c === 'string' ? c.split(/\s*[|,]\s*/) : []).slice(0, 6).map(x => String(x == null ? '' : x).trim().slice(0, 60)).filter(Boolean);
const tableRows = r => (Array.isArray(r) ? r : typeof r === 'string' ? r.split(/\n|;\s*/) : []).slice(0, 12).map(cellsOf).filter(x => x.some(Boolean));

// ---------- translations ----------
// one short request to a small text model through the lesson server
// a short translation needs no thinking: each model generation takes its own setting
const thinkCfg = (m, lv) => /^gemini-[3-9]/.test(m) ? { thinkingLevel: lv || 'minimal' } : /^gemini-2/.test(m) && !lv ? { thinkingBudget: 0 } : null;
async function gen(system, text, o = {}) {
  const cfg = { temperature: o.temp == null ? 0.2 : o.temp, maxOutputTokens: o.max || 600 };
  if (o.json) cfg.responseMimeType = 'application/json';
  if (o.schema) cfg.responseSchema = o.schema;
  const body = { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text }] }], generationConfig: cfg };
  const call = async (model, b) => {
    const ac = window.AbortController ? new AbortController() : null, to = ac ? setTimeout(() => ac.abort(), o.wait || 30000) : 0;
    try {
      const r = await fetch(`${SERVER}/v1beta/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), referrerPolicy: 'no-referrer', cache: 'no-store', signal: ac ? ac.signal : undefined });
      let j = {};
      try { j = await r.json(); } catch {}
      return { ok: r.ok, status: r.status, j };
    } catch { return { ok: false, status: 0, j: {} }; }
    finally { clearTimeout(to); }
  };
  const ask = async model => {
    const th = thinkCfg(model, o.think);
    let res = await call(model, th ? { ...body, generationConfig: { ...cfg, thinkingConfig: th } } : body);
    // a model that refuses the thinking setting gets the plain request
    if (!res.ok && res.status === 400 && th) res = await call(model, body);
    return res;
  };
  let res = { ok: false, status: 0, j: {} };
  if (o.model) res = await ask(o.model);
  for (let tries = 0; !o.only && !res.ok && tries < 3; tries++) {
    const model = S.tmodel || 'gemini-3.5-flash-lite';
    res = await ask(model);
    if (res.ok || res.status !== 404) break;
    // Google retired this model: the next one on the list takes over
    S.tmodels = S.tmodels.filter(n => n !== model);
    S.tmodel = S.tmodels[0] || '';
    save();
    if (!S.tmodel) break;
  }
  if (!res.ok) throw new Error((res.j.error && res.j.error.message) || 'failed');
  const cand = (res.j.candidates || [])[0] || {}, parts = (cand.content || {}).parts || [];
  const out = parts.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join('').trim();
  if (!out) throw new Error('empty');
  if (o.json && cand.finishReason === 'MAX_TOKENS') throw new Error('cut');
  return out;
}
// one request by its name (ask.js); with the own server the page sends only the data, the words for the model stay there
const wired = () => typeof Wire !== 'undefined' && Wire.on;
async function askText(name, x, o) {
  if (wired()) return Wire.text(name, x);
  const a = TELL[name](x);
  return gen(a.sys, a.text, { ...a, ...(a.pro ? { model: (S.pmodels || [])[0] || '' } : {}), ...o });
}
const gTranslate = text => askText('lines', text);
// DeepL translates sentences most precisely; without its key on the server, Google's text model translates
let deeplOff = false;
async function dlTranslate(text, context, src) {
  if (deeplOff || wired()) throw new Error('off');
  const r = await fetch(`${SERVER}/translate`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text, context: context || '', src: src || '' }), referrerPolicy: 'no-referrer', cache: 'no-store' });
  let j = {};
  try { j = await r.json(); } catch {}
  if (r.status === 501 || r.status === 404) deeplOff = true;
  if (!r.ok || !j.text) throw new Error((j.error && j.error.status) || 'failed');
  return String(j.text).trim();
}
// English words alone are English for DeepL; a line with Russian in it is left to DeepL to tell
const srcOf = x => /[а-яё]/i.test(x) ? '' : 'EN';
async function trText(text, context) {
  try { return await dlTranslate(text, context, srcOf(text)); } catch {}
  return gTranslate(text);
}

// ---------- tap a word: its translation, and the dictionary ----------
const inDict = en => S.dict.some(d => d.en.toLowerCase() === String(en || '').toLowerCase());
// rep: the lesson the word is taken from, when that is over already
function addWord(en, ru, ex, rep, set) {
  en = String(en || '').trim().slice(0, 80);
  ru = String(ru || '').trim().slice(0, 120);
  if (!en || inDict(en)) return false;
  const L = S.L;
  // a word that is taken in a lesson lies in the dictionary under this lesson
  S.dict.unshift({ en, ru, ex: String(ex || '').trim().slice(0, 200), at: Date.now(), box: 0, seen: 0, ...(set ? { set } : {}), ...(rep ? { lt: rep.title, lat: day0(rep.at) } : L && !PREVIEW ? { lt: L.lesson.t, lat: day0(Date.now()) } : {}) });
  if (S.dict.length > 2000) S.dict.length = 2000;
  save();
  return true;
}
function dropWord(en) { S.dict = S.dict.filter(d => d.en.toLowerCase() !== String(en || '').toLowerCase()); save(); }
const waddHTML = (en, ru, ex = '', set = '') => { const on = inDict(en); return `<button class="wadd" data-act="wadd" data-en="${esc(en)}" data-ru="${esc(ru)}"${ex ? ` data-ex="${esc(ex)}"` : ''}${set ? ` data-set="${set}"` : ''} aria-pressed="${on}" aria-label="${on ? 'Убрать из словаря' : 'Добавить в словарь'}: ${esc(en)}">${on ? IC.check : IC.plus}</button>`; };
function syncWadd() {
  for (const b of document.querySelectorAll('.wadd')) {
    const on = inDict(b.dataset.en);
    if (b.getAttribute('aria-pressed') === String(on)) continue;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${on ? 'Убрать из словаря' : 'Добавить в словарь'}: ${b.dataset.en}`);
    b.innerHTML = on ? IC.check : IC.plus;
  }
  document.dispatchEvent(new Event('dict'));
}
// the English word under the finger
function wordAt(x, y) {
  let node = null, off = 0;
  if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); if (c) { node = c.offsetNode; off = c.offset; } }
  else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
  if (!node || node.nodeType !== 3) return null;
  const s = node.data, W = /[A-Za-z'’-]/;
  let a = off, b = off;
  while (a > 0 && W.test(s[a - 1])) a--;
  while (b < s.length && W.test(s[b])) b++;
  while (a < b && /['’-]/.test(s[a])) a++;
  while (b > a && /['’-]/.test(s[b - 1])) b--;
  const word = s.slice(a, b);
  if (!/[A-Za-z]/.test(word)) return null;
  const range = document.createRange();
  range.setStart(node, a);
  range.setEnd(node, b);
  const rect = range.getBoundingClientRect();
  if (x < rect.left - 8 || x > rect.right + 8 || y < rect.top - 8 || y > rect.bottom + 8) return null;
  return { word, range, rect };
}
let pop = null;
function closePop() {
  if (pop) { pop.el.remove(); pop = null; }
  if (S.L && Caps.open && !Caps.over) setTimeout(() => { if (!pop && !Caps.over) Caps.hide(); }, 400);
  try { if (window.CSS && CSS.highlights) CSS.highlights.delete('tapword'); } catch {}
}
function popHTML(p) {
  const on = !!p.en && inDict(p.en), canAdd = !!p.en && (!p.phrase || p.en.split(/\s+/).length <= 4);
  const head = p.phrase ? `<p class="src">${esc(p.word)}</p>` : `<b>${esc(p.word)}${p.en && p.en.toLowerCase() !== p.word.toLowerCase() ? ` <span class="soft">→ ${esc(p.en)}</span>` : ''}</b>`;
  const ru = p.ru ? esc(p.ru) : p.err ? 'Не получилось перевести. Нажми ещё раз.' : skelHTML(1);
  const add = canAdd ? `<button class="btn gray" data-act="wp-add" aria-pressed="${on}" ${p.ru ? '' : 'disabled'}>${on ? IC.check : IC.plus}<span>${on ? 'В словаре' : 'В словарь'}</span></button>` : '';
  const line = p.phrase || (p.entry && p.entry.tr && !p.entry.trHide) ? '' : `<button class="btn gray" data-act="wp-line">${IC.tr}<span>Вся фраза</span></button>`;
  return `<div class="wp-h">${head}<button class="wp-x" data-act="wp-close" aria-label="Закрыть">${IC.x}</button></div><p class="wp-ru${p.ru ? '' : ' wait'}">${ru}</p>${p.line === true ? `<p class="wp-line">${skelHTML(2)}</p>` : p.line ? `<p class="wp-line">${esc(p.line)}</p>` : ''}${add || line ? `<div class="wp-acts">${add}${line}</div>` : ''}`;
}
function placePop(el, r) {
  const w = el.offsetWidth, h = el.offsetHeight, foot = S.L && !matchMedia('(min-width:1000px)').matches ? $('.c-foot') : null;
  const b = foot ? foot.getBoundingClientRect() : null;
  // on a phone the card never covers the buttons of the lesson
  const floor = b && b.top > r.bottom ? b.top - 8 : window.innerHeight - 12;
  let top = r.bottom + 10;
  if (top + h > floor) top = Math.max(12, r.top - 10 - h);
  el.style.left = Math.round(Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12)) + 'px';
  el.style.top = Math.round(top) + 'px';
}
function showPop(p, rect) {
  closePop();
  const el = document.createElement('div');
  el.className = 'wpop';
  el.id = 'wpop';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Перевод');
  p.el = el;
  p.rect = rect;
  el.innerHTML = popHTML(p);
  document.body.appendChild(el);
  placePop(el, rect);
  pop = p;
}
function repaintPop(p) { if (pop !== p) return; p.el.innerHTML = popHTML(p); placePop(p.el, p.rect); }
const trCache = new Map();
async function wordTr(word, ctx) {
  const k = word.toLowerCase() + '|' + ctx.slice(0, 80).toLowerCase();
  if (trCache.has(k)) return trCache.get(k);
  try { return await wordTrG(word, ctx, k); }
  catch (er) {
    const ru = await dlTranslate(word, ctx, 'EN').catch(() => { throw er; });
    const r = { en: word, ru: ru.slice(0, 120) };
    trCache.set(k, r);
    return r;
  }
}
async function wordTrG(word, ctx, k) {
  const raw = await askText('forms', { word, ctx });
  let r;
  try { const j = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, '')); r = { en: String(j.en || word).trim().slice(0, 80), ru: String(j.ru || '').trim().slice(0, 120) }; }
  catch { r = { en: word, ru: raw.trim().slice(0, 120) }; }
  if (!r.ru) throw new Error('empty');
  trCache.set(k, r);
  return r;
}
async function openWord(w, zone) {
  const el = w.range.startContainer.parentElement || zone;
  const blk = el.closest('.t-line,li,p,td,th,h3,.w2,.opt,.mk') || zone;
  const line = blk.closest('.t-line');
  const entry = line && S.L ? S.L.log.find(x => x.id === line.dataset.id) || null : null;
  const p = { word: w.word, ctx: blk.textContent.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim().slice(0, 400), entry, en: '', ru: '' };
  showPop(p, w.rect);
  try { if (window.CSS && CSS.highlights && window.Highlight) CSS.highlights.set('tapword', new window.Highlight(w.range)); } catch {}
  if (!S.trSeen) { S.trSeen = true; save(); if (S.L) paintCaps(); }
  try { const r = await wordTr(w.word, p.ctx); p.en = r.en || w.word; p.ru = r.ru; } catch { p.err = true; }
  repaintPop(p);
}
async function openPhrase(txt, rect) {
  const p = { word: txt.slice(0, 600), phrase: true, ctx: txt, en: txt.split(/\s+/).length <= 4 ? txt.replace(/[.,!?;:…]+$/, '') : '', ru: '' };
  showPop(p, rect);
  try { p.ru = await trText(txt.slice(0, 1200)); } catch { p.err = true; }
  repaintPop(p);
}
// a tap on a word in the subtitles, on the board or in the summary
function tapWord(e) {
  // a line that is only heard shows its words first
  const mute = e.target.closest && e.target.closest('.hush');
  if (mute) return unhush(mute);
  const zone = e.target.closest && e.target.closest('[data-tr]');
  if (!zone || e.target.closest('button,a,input,select,[role=button]')) return;
  const sel = window.getSelection && window.getSelection();
  if (sel && !sel.isCollapsed) return;
  const w = wordAt(e.clientX, e.clientY);
  if (!w) return;
  if (S.L) seen(S.L);
  openWord(w, zone);
}
// selected text gets a "Перевести" button under it
let selT = 0;
function paintSelBar() {
  const old = $('#selbar'), sel = window.getSelection && window.getSelection();
  const txt = sel && !sel.isCollapsed ? sel.toString().replace(/\s+/g, ' ').trim() : '';
  const n = sel && sel.anchorNode, el = n && (n.nodeType === 1 ? n : n.parentElement);
  const zone = el && el.closest('[data-tr]');
  if (!txt || txt.length < 2 || txt.length > 600 || !zone || !/[A-Za-z]/.test(txt) || !sel.rangeCount) { if (old) old.remove(); return; }
  const r = sel.getRangeAt(0).getBoundingClientRect();
  const bar = old || document.createElement('button');
  if (!old) { bar.id = 'selbar'; bar.className = 'selbar'; bar.type = 'button'; bar.dataset.act = 'sel-tr'; bar.innerHTML = `${IC.tr}<span>Перевести</span>`; document.body.appendChild(bar); }
  bar._t = txt;
  bar._r = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
  const w = bar.offsetWidth, h = bar.offsetHeight;
  let top = r.bottom + 12;
  if (top + h > window.innerHeight - 12) top = Math.max(12, r.top - 12 - h);
  bar.style.left = Math.round(Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12)) + 'px';
  bar.style.top = Math.round(top) + 'px';
}
