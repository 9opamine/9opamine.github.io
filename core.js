'use strict';
// What every screen uses: storage, the lesson server, translations and the student's dictionary.
// ---------- storage ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('live.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('live.' + k, JSON.stringify(v)); } catch {} }
};
const KEEP = ['model', 'models', 'tmodel', 'tmodels', 'pmodels', 'packs', 'teacher', 'level', 'trial', 'pick', 'answer', 'name', 'done', 'history', 'parked', 'trSeen', 'notes', 'nid', 'dict', 'mem', 'plan', 'wgeo', 'winSeen'];
const arrOf = v => Array.isArray(v) ? v : [];
const S = { model: store.get('model', DEFAULT_MODEL), models: store.get('models', []), tmodel: store.get('tmodel', ''), tmodels: arrOf(store.get('tmodels', [])), pmodels: arrOf(store.get('pmodels', [])), packs: store.get('packs', null) || {}, answer: store.get('answer', 'auto'), teacher: store.get('teacher', 'emma'), level: store.get('level', '?'), pick: store.get('pick', null), trial: store.get('trial', store.get('level', '?') !== '?'), name: store.get('name', ''), done: store.get('done', {}), history: store.get('history', []), parked: store.get('parked', []), trSeen: store.get('trSeen', false), winSeen: store.get('winSeen', false), wgeo: store.get('wgeo', null), notes: arrOf(store.get('notes', [])), nid: Number(store.get('nid', 0)) || 0, dict: arrOf(store.get('dict', [])), mem: store.get('mem', null) || { facts: [] }, plan: store.get('plan', null) || {}, screen: '', L: null, report: null };
if (!Array.isArray(S.mem.facts)) S.mem.facts = [];
S.notes = S.notes.filter(n => n && n.d && (n.k !== 'table' || (Array.isArray(n.d.rows) && n.d.rows.some(r => Array.isArray(r) && r.some(Boolean)))));
// an older version kept a Google key and reward counters on this device: neither is used now
try { ['key', 'xp', 'days', 'pals'].forEach(k => localStorage.removeItem('live.' + k)); } catch {}
const save = () => { for (const k of KEEP) store.set(k, S[k]); };

const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
// movement: everything on the page moves with the same two curves, by transforms and opacity only
const calmMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const EASE = 'cubic-bezier(.22,1,.36,1)';
const SPRING = window.CSS && CSS.supports && CSS.supports('transition-timing-function', 'linear(0,1)') ? 'linear(0,.0105,.0399 2.2%,.1501,.3021 7.6%,.6413 14.9%,.7717 18.5%,.8743 22.3%,.9477 26.3%,.9955 30.6%,1.0213 35.3%,1.0294 41.3%,1.0246 48.6%,1.0052 69.3%,1)' : EASE;
const move = (el, frames, o) => { if (!el || !el.animate || calmMotion()) return null; try { return el.animate(frames, { easing: EASE, duration: 420, ...o }); } catch { return null; } };
function screenIn(name) { if (name !== 'home') landStop(); app.classList.toggle('in', S.screen !== name && !calmMotion()); S.screen = name; }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const teacher = () => TEACHERS.find(t => t.id === S.teacher) || TEACHERS[0];
// a teacher's colours for the styles: as they are, as numbers for see-through light, and one for text on a light or dark page
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const tv = t => `${t.o.map((c, i) => `--o${i + 1}:${c};--c${i + 1}:${hexRgb(c).join(' ')}`).join(';')};--acc-l:rgb(${hexRgb(t.o[2]).map(x => Math.round(x * 0.76)).join(' ')});--acc-d:${t.o[1]}`;
const orbHTML = (t, cls = '', attrs = '') => `<span class="orb ${cls}" style="${tv(t)}" ${attrs} aria-hidden="true"><span class="sph"><i></i></span><span class="halo"></span></span>`;
const courseLevel = () => S.level === '?' ? null : S.level === 'A0' ? 'A1' : S.level;
// the course of a level: the written plan, plus the lessons the teacher added for this student
function planFor(lv) {
  const own = S.plan && S.plan[lv], base = Array.isArray(own) && own.length ? own : COURSE[lv];
  return base.map((x, i) => ({ ...x, level: lv, n: i + 1 }));
}
function nextLesson() {
  if (!S.trial) return TRIAL;
  const list = planFor(courseLevel() || 'A1');
  return list.find(l => l.key === S.pick) || list.find(l => !S.done[l.key]) || list[list.length - 1];
}
const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const fmtDate = ts => new Date(ts).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

// ---------- the lesson server ----------
function explain(msg, status) {
  const m = String(msg || '').trim();
  if (/NO_KEY/.test(m)) return 'Урок пока недоступен: сервер урока ещё не настроен. Попробуй чуть позже.';
  if (/FORBIDDEN_ORIGIN/.test(m)) return 'Урок работает только на сайте 9opamine.github.io.';
  if (/api[ _-]?key|API_KEY/i.test(m)) return 'У сервера урока проблема с ключом Google. Попробуй чуть позже.';
  if (/location|region|country/i.test(m)) return 'Google не пускает к живому голосу из этого региона, поэтому урок здесь пока не работает.';
  if (status === 429 || /quota|exhausted|rate.?limit/i.test(m)) return 'Сейчас идёт слишком много уроков сразу. Подожди минуту и попробуй снова.';
  if (/model/i.test(m) && /not (be )?found|not supported|unsupported/i.test(m)) return 'Голос учителя сейчас недоступен. Попробуй чуть позже.';
  return 'Сервер урока ответил ошибкой' + (m ? ': ' + m.slice(0, 160) : '.');
}
// the lesson server counts minutes of talk for each person and for everyone, a day at a time
function limitText(code, why) {
  const L = S.L, left = Number((/LIMIT_DAY (\d+)/.exec(why) || [])[1]) || 0;
  const d = new Date();
  d.setUTCHours(24, 0, 0, 0);
  const at = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  if (code === 4430) return left > 0 && L ? `Сегодня осталось ${left} мин. разговора с учителем, а этот урок идёт ${L.len} мин. Новые минуты появятся в ${at}.` : `Минуты разговора с учителем на сегодня закончились. Новые появятся в ${at}.`;
  if (code === 4431) return `Сегодня у сервера урока закончились минуты для всех учеников. Попробуй после ${at}.`;
  if (code === 4432) return 'Урок уже идёт в другой вкладке или на другом устройстве. Закрой его и начни заново.';
  if (code === 4429) return 'Слишком много подключений подряд. Подожди минуту и попробуй снова.';
  if (code === 4503 || /NO_KEY/.test(why)) return explain('NO_KEY');
  return explain(why);
}
// which voice and text models the server can use: asked at the start of each lesson
async function loadModels() {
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
  try { const r = await fetch(`${SERVER}/health`, { cache: 'no-store', referrerPolicy: 'no-referrer' }); h = await r.json(); } catch {}
  fatal(h && h.key === false ? explain('NO_KEY') : h ? 'Учитель не ответил. Попробуй ещё раз через минуту.' : 'Нет связи с сервером урока. Проверь интернет и попробуй ещё раз.');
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
const gTranslate = text => gen('You translate lines from an English lesson for a Russian-speaking student. Translate the text into natural, simple Russian; keep Russian words as they are. Reply with the translation only.', text);
// DeepL translates sentences most precisely; without its key on the server, Google's text model translates
let deeplOff = false;
async function dlTranslate(text, context, src) {
  if (deeplOff) throw new Error('off');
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
function addWord(en, ru, ex) {
  en = String(en || '').trim().slice(0, 80);
  ru = String(ru || '').trim().slice(0, 120);
  if (!en || inDict(en)) return false;
  S.dict.unshift({ en, ru, ex: String(ex || '').trim().slice(0, 200), at: Date.now(), box: 0, seen: 0 });
  if (S.dict.length > 800) S.dict.length = 800;
  save();
  return true;
}
function dropWord(en) { S.dict = S.dict.filter(d => d.en.toLowerCase() !== String(en || '').toLowerCase()); save(); }
const waddHTML = (en, ru) => { const on = inDict(en); return `<button class="wadd" data-act="wadd" data-en="${esc(en)}" data-ru="${esc(ru)}" aria-pressed="${on}" aria-label="${on ? 'Убрать из словаря' : 'Добавить в словарь'}: ${esc(en)}">${on ? IC.check : IC.plus}</button>`; };
function syncWadd() {
  for (const b of document.querySelectorAll('.wadd')) {
    const on = inDict(b.dataset.en);
    if (b.getAttribute('aria-pressed') === String(on)) continue;
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${on ? 'Убрать из словаря' : 'Добавить в словарь'}: ${b.dataset.en}`);
    b.innerHTML = on ? IC.check : IC.plus;
  }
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
  const ru = p.ru ? esc(p.ru) : p.err ? 'Не получилось перевести. Нажми ещё раз.' : 'Перевожу…';
  const add = canAdd ? `<button class="btn gray" data-act="wp-add" aria-pressed="${on}" ${p.ru ? '' : 'disabled'}>${on ? IC.check : IC.plus}<span>${on ? 'В словаре' : 'В словарь'}</span></button>` : '';
  const line = p.phrase || (p.entry && p.entry.tr && !p.entry.trHide) ? '' : `<button class="btn gray" data-act="wp-line">${IC.tr}<span>Вся фраза</span></button>`;
  return `<div class="wp-h">${head}<button class="wp-x" data-act="wp-close" aria-label="Закрыть">${IC.x}</button></div><p class="wp-ru${p.ru ? '' : ' wait'}">${ru}</p>${p.line ? `<p class="wp-line">${esc(p.line)}</p>` : ''}${add || line ? `<div class="wp-acts">${add}${line}</div>` : ''}`;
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
  const raw = await gen('You help a Russian-speaking student of English. For the English word, give its dictionary form as used in the context and its Russian translation for this context, one to four words. Reply with JSON only: {"en": "dictionary form", "ru": "перевод"}', `Word: ${word}\nContext: ${ctx}`, { json: true, max: 160 });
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
  const p = { word: w.word, ctx: blk.textContent.replace(/\s+/g, ' ').trim().slice(0, 400), entry, en: '', ru: '' };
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
