'use strict';
// The account on this device. What is known here is a copy: the server decides who this is and what is theirs.
// The page holds a key that cannot be taken out of the browser. With it the page asks for a pass that lives ten minutes and
// is never written down, so a copy of the storage of this browser opens nothing.
// studella.net is the page and the server in one, and so is a preview. Only the old address of the site has its server elsewhere.
const OLD_HOME = location.hostname === '9opamine.github.io', API = OLD_HOME ? 'https://studella-api.nazarpodvusochkui.workers.dev' : location.origin;

// a small safe of the browser for the key; without one (some private windows) the key lives as long as the page
const Vault = {
  mem: {},
  db() {
    return this.p || (this.p = new Promise((ok, no) => {
      const r = indexedDB.open('studella', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('k');
      r.onsuccess = () => { r.result.onclose = () => { this.p = null; }; ok(r.result); };
      r.onerror = r.onblocked = () => no(r.error);
      // one that does not answer at all is shut, too
      setTimeout(() => no(Object.assign(new Error('late'), { late: true })), 3000);
    }));
  },
  async run(mode, f) { const db = await this.db(); return new Promise((ok, no) => { const t = db.transaction('k', mode), r = f(t.objectStore('k')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); },
  // Safari loses its safe now and then while the page sleeps: it is opened once more. A safe that stays shut is an error, not an
  // empty safe
  async get(k) { if (this.mem[k]) return this.mem[k]; for (let i = 0; ; i++) try { return await this.run('readonly', s => s.get(k)); } catch (e) { this.p = null; if (i || (e && e.late)) throw e; } },
  async put(k, v) { this.mem[k] = v; for (let i = 0; i < 2; i++) try { return void await this.run('readwrite', s => s.put(v, k)); } catch (e) { this.p = null; if (e && e.late) return; } },
  async drop(k) { delete this.mem[k]; try { await this.run('readwrite', s => s.delete(k)); } catch {} }
};
const b64url = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const EC = { name: 'ECDSA', namedCurve: 'P-256' };

const Acc = {
  // how: the things of this student are still on their way, 1 from a new one to the server, 2 from the server to here
  me: PREVIEW ? null : store.get('acc', null), s: store.get('sess', ''), a: '', until: 0, off: 0, shut: 0, kept: false, how: store.get('join', 0), rev: store.get('rev', 0), sums: store.get('sums', null) || {}, last: 0,
  // the public half of this device's key; the other half never leaves the browser
  async key() {
    let k = null;
    try { k = await Vault.get('key'); } catch {}
    if (!k) { k = await crypto.subtle.generateKey(EC, false, ['sign', 'verify']); await Vault.put('key', k); }
    const j = await crypto.subtle.exportKey('jwk', k.publicKey);
    return { kty: j.kty, crv: j.crv, x: j.x, y: j.y };
  },
  async send(name, body, pass, last) {
    // a server that is silent is no server: the page does not wait for ever
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), /^(?:sync|adopt|all|lesson\/done|text\/\w+)$/.test(name) ? 60000 : 25000);
    try {
      const r = await fetch(`${API}/api/${name}`, { method: 'POST', headers: { 'content-type': 'application/json', ...(pass ? { authorization: 'Bearer ' + pass } : {}) }, body: JSON.stringify(body), referrerPolicy: 'no-referrer', cache: 'no-store', credentials: 'omit', keepalive: !!last, signal: stop.signal }), x = await r.text();
      try { const j = JSON.parse(x); if (typeof j.live === 'boolean') Wire.heard(j.live); return j; } catch { return { err: 'server' }; }
    } finally { clearTimeout(t); }
  },
  // a request of anybody
  async ask(name, body = {}) { try { return await this.send(name, body); } catch { return { err: 'net' }; } },
  // a request that costs the sender a little work first: about whom it is, and what is asked
  async toil(name, mail, body) {
    for (let i = 0; i < 2; i++) {
      const h = await this.ask('hello');
      if (h.err) return h;
      const r = await this.ask(name, { mail, work: { c: h.work.c, n: await Wire.count(`${h.work.c}:${mail}:`, h.work.bits) }, ...body });
      if (r.err !== 'work') return r;
    }
    return { err: 'server' };
  },
  // a request of this student
  async call(name, body = {}, last = false) {
    if (!this.s) return { err: 'out' };
    try {
      let p = await this.pass();
      if (p.err) return p;
      let r = await this.send(name, body, p.a, last);
      if (r.err === 'pass') { this.a = ''; p = await this.pass(); r = p.err ? p : await this.send(name, body, p.a, last); }
      if (r.err === 'out') this.gone();
      if (r.acc) this.card(r.acc);
      return r;
    } catch { return { err: 'net' }; }
  },
  pass() {
    if (this.a && Date.now() < this.until - 20000) return Promise.resolve({ a: this.a });
    return this.wait || (this.wait = this.renew().finally(() => { this.wait = null; }));
  },
  async renew() {
    // a safe that cannot be opened now puts nobody out; when it stays so, there is no other way than to come in anew
    let k;
    try { k = await Vault.get('key'); this.shut = 0; } catch { if (++this.shut < 5) return { err: 'net' }; }
    if (!k) { this.gone(); return { err: 'out' }; }
    for (let i = 0; i < 3; i++) {
      const at = Date.now() + this.off, g = b64url(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k.privateKey, new TextEncoder().encode(`renew.${this.s}.${at}`))), r = await this.send('renew', { t: this.s, at, g });
      if (r.a) { this.a = r.a; this.until = Date.now() + 600000; return r; }
      // the clock of this device is wrong, or another window has asked at the same moment
      if (r.err === 'clock') { this.off = r.now - Date.now() + i; continue; }
      if (r.err === 'out') this.gone();
      return r;
    }
    return { err: 'net' };
  },
  card(acc) { const was = JSON.stringify(this.me); this.me = acc; store.set('acc', acc); if (acc.trial) S.trial = true; if (was !== JSON.stringify(acc)) document.dispatchEvent(new Event('acc')); },

  // ---------- in and out ----------
  async took(r) {
    this.s = r.s; this.a = r.a; this.until = Date.now() + 600000; this.rev = 0; this.sums = {};
    store.set('sess', r.s);
    this.kept = store.get('sess', '') === r.s;
    this.card(r.acc);
    if (r.name && !S.name) S.name = r.name;
    store.set('join', this.how = r.fresh ? 1 : 2);
    return r;
  },
  // what is here already becomes part of a new account. Until the server has taken it nothing else is sent, so it never writes over an older one
  join() { return this.how ? this.due || (this.due = this.meld().catch(() => false).finally(() => { this.due = null; })) : Promise.resolve(true); },
  async meld() {
    const all = () => { const l = this.things(true); return [l, new Map(l.map(([k, id, v]) => [k + '|' + id, this.sum(v)]))]; }, [list, was] = all(), j = await this.call('adopt', { list });
    if (!j.items) return false;
    // what a new student has said here while the answer was on its way is newer than the answer
    const now = all()[1], newer = new Set(this.how === 1 ? [...now.keys()].filter(n => now.get(n) !== was.get(n)) : []);
    if (this.how === 2) this.empty();
    this.apply(j.items.filter(([k, id]) => !newer.has(k + '|' + id)));
    this.rev = j.rev;
    if (j.trial) S.trial = true;
    store.set('join', this.how = 0);
    this.mark();
    for (const n of newer) delete this.sums[n];
    document.dispatchEvent(new Event('news'));
    return true;
  },
  // the account is closed or taken back from another device: nothing of the student stays here. The key of the device does stay
  // when the student has only gone out: by it the server knows this device again and asks for no letter
  gone(quiet, all) {
    if (!this.me && !this.s) return;
    const own = store.get('sess', '') === this.s;
    this.me = null; this.s = this.a = '';
    clearTimeout(this.t);
    // somebody else is in here by now: what lies in the storage is theirs
    if (own) try { for (const k of Object.keys(localStorage)) if (k.startsWith('live.') && !['live.theme', 'live.mine', 'live.model', 'live.models', 'live.tmodel', 'live.tmodels', 'live.pmodels'].includes(k)) localStorage.removeItem(k); } catch {}
    (all ? Vault.drop('key') : Promise.resolve()).then(() => {
      if (!quiet) try { sessionStorage.setItem('note', 'Сеанс завершён. Войди снова: твои уроки и\u00a0слова сохранены.'); } catch {}
      location.replace(location.pathname);
    });
  },
  // Another tab may have come in or gone out. This one follows; true: the page begins anew
  look() {
    const s = store.get('sess', ''), who = t => { try { return JSON.parse(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).u; } catch { return ''; } };
    // a lesson is not broken off: it goes on to its end, only nothing of it is written down in the storage of the other one
    if (PREVIEW || S.L || (!s && this.s && !this.kept)) return false;
    // the same student has come in once more over there: the new session is good for this tab as well
    if (this.s && s && s !== this.s && who(s) === who(this.s)) { this.s = s; this.a = ''; return false; }
    if (s === this.s) return false;
    // on the main page it stays the main page, from everywhere else the way leads to the lessons of whoever is in now
    if (s && S.screen !== 'home') try { history.replaceState({ s: 'today' }, '', location.pathname + Nav.paths.today); location.reload(); return true; } catch {}
    location.replace(location.pathname);
    return true;
  },
  async leave() { await Promise.race([Wire.flush().then(() => this.sync()), new Promise(r => setTimeout(r, 2500))]); try { if (this.s) await Promise.race([this.call('leave', {}), new Promise(r => setTimeout(r, 2500))]); } catch {} this.gone(true); },

  // ---------- the same things on every device ----------
  // each thing by its name: [kind, name, value]; whole: with the reports and marks, which only the server gives later on
  things(whole) {
    const out = [], at = new Set();
    for (const k of ['answer', 'name', 'goal', 'aim', 'likes', 'met', 'mix', 'wish', 'parked', 'ava', 'set']) if (S[k] !== undefined) out.push(['pref', k, S[k]]);
    if (S.level !== '?') out.push(['pref', 'level', S.level]);
    for (const d of S.dict) out.push(['dict', d.en.toLowerCase(), d]);
    for (const [a, v] of Object.entries(S.verbs)) out.push(['verb', a, v]);
    for (const [g, v] of Object.entries(S.play)) out.push(['play', g, v]);
    for (const n of S.notes) out.push(['note', String(n.id), n]);
    for (const o of S.own) out.push(['own', o.key, o]);
    for (const f of S.mem.facts) { while (at.has(f.at)) f.at++; at.add(f.at); out.push(['fact', String(f.at), f]); }
    for (const p of S.past) out.push(['past', String(p.at), p]);
    for (const [k, v] of Object.entries(S.days)) out.push(['day', k, v]);
    for (const h of S.history) out.push(['less', String(h.at), whole ? h : { hwk: h.hwk, hw: h.hw, pulse: h.pulse }]);
    if (whole) for (const [k, v] of Object.entries(S.know)) out.push(['know', k, v]);
    return out;
  },
  empty() { Object.assign(S, { trial: false, level: '?', goal: '', name: '', aim: '', likes: [], met: false, know: {}, own: [], wish: null, mix: 0, history: [], parked: [], notes: [], nid: 0, dict: [], verbs: {}, mem: { facts: [] }, past: [], days: {}, play: {}, gauge: null, ava: '', set: {}, packs: {}, answer: 'auto', teacher: '' }); },
  sum(v) { const s = JSON.stringify(v === undefined ? null : v); let a = 0x811c9dc5, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b, 33) ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); },
  // the server knows everything of this page already
  even() { return !this.how && this.things().every(([k, id, v]) => this.sums[k + '|' + id] === this.sum(v)); },
  mark() { this.sums = Object.fromEntries(this.things().map(([k, id, v]) => [k + '|' + id, this.sum(v)])); this.keep(); },
  keep() { store.set('sums', this.sums); store.set('rev', this.rev); for (const k of KEEP) store.set(k, S[k]); },
  // what the server says goes into the state of the page
  apply(items) {
    const into = (list, same, v, front) => { const i = list.findIndex(same); if (v === null) { if (i >= 0) list.splice(i, 1); } else if (i >= 0) Object.assign(list[i], v); else if (front) list.unshift(v); else list.push(v); };
    for (const [kind, id, v] of items) {
      if (kind === 'pref') { if (id === 'level') S.level = v || '?'; else if (KEEP.includes(id)) S[id] = v === null ? { wish: null, parked: [], likes: [], met: false, set: {} }[id] ?? '' : v; }
      else if (kind === 'know') { if (v === null) delete S.know[id]; else S.know[id] = v; }
      else if (kind === 'verb') { if (v === null) delete S.verbs[id]; else S.verbs[id] = v; }
      else if (kind === 'play') { if (v === null) delete S.play[id]; else if (id === 'road' && S.play.road) { const a = S.play.road; S.play.road = { ...(v.at >= a.at ? v : a), by: { ...a.by, ...v.by } }; } else S.play[id] = v; }
      else if (kind === 'dict') into(S.dict, d => d.en.toLowerCase() === id, v, true);
      else if (kind === 'note') into(S.notes, n => String(n.id) === id, v);
      else if (kind === 'own') into(S.own, o => o.key === id, v);
      else if (kind === 'fact') into(S.mem.facts, f => String(f.at) === id, v);
      else if (kind === 'past') into(S.past, p => String(p.at) === id, v, true);
      // two devices on one day: both have counted from what they knew, the larger number is the later one
      else if (kind === 'day') { if (v === null) delete S.days[id]; else S.days[id] = v.map((x, i) => Math.max(x, (S.days[id] || [])[i] || 0)); }
      else if (kind === 'gauge') S.gauge = v;
      else if (kind === 'less') into(S.history, h => String(h.at) === id, v, true);
    }
    S.dict.sort((a, b) => b.at - a.at);
    S.notes.sort((a, b) => a.id - b.id);
    S.mem.facts.sort((a, b) => a.at - b.at);
    S.history.sort((a, b) => b.at - a.at);
    S.past.sort((a, b) => b.at - a.at);
    S.history = S.history.slice(0, 20);
    S.nid = Math.max(S.nid || 0, 0, ...S.notes.map(n => n.id));
    renewKeys(S.know);
    // a level found by the test does not mean that the first lesson has been had
    if (S.history.length || (S.level !== '?' && !S.gauge)) S.trial = true;
  },
  // what is kept in the browser always comes from one tab as a whole: the things and what the server knows of them
  touch() { if (!this.s || PREVIEW) return; store.set('sums', this.sums); store.set('rev', this.rev); clearTimeout(this.t); this.t = setTimeout(() => this.sync(), 1200); },
  sync(last = false) {
    if (!this.s || PREVIEW) return Promise.resolve();
    clearTimeout(this.t);
    if (this.busy) { this.more = true; return this.busy; }
    return this.busy = this.turn(last).catch(() => {}).finally(() => { this.busy = null; if (this.more) { this.more = false; this.touch(); } });
  },
  async turn(last) {
    await Wire.flush();
    if (!(await this.join())) { if (this.s) { clearTimeout(this.t); this.t = setTimeout(() => this.sync(), 20000); } return; }
    const now = this.things(), sums = {}, put = [];
    for (const [k, id, v] of now) { const n = k + '|' + id, h = sums[n] = this.sum(v); if (this.sums[n] !== h) put.push([k, id, v === undefined ? null : v]); }
    for (const n of Object.keys(this.sums)) if (!(n in sums) && !/^(?:less|past|day|play)\|/.test(n)) { const i = n.indexOf('|'); put.push([n.slice(0, i), n.slice(i + 1), null]); }
    const part = put.slice(0, 300), r = await this.call('sync', { since: this.rev, put: part }, last && JSON.stringify(part).length < 50000);
    if (r.err) { if (r.err !== 'out') { clearTimeout(this.t); this.t = setTimeout(() => this.sync(), 20000); } return; }
    this.last = Date.now();
    for (const [k, id, v] of part) { const n = k + '|' + id; if (v === null && !(n in sums)) delete this.sums[n]; else this.sums[n] = sums[n]; }
    // a report the server does not know yet: what belongs to it is told once more later
    for (const [k, id] of r.bad || []) if (k === 'less' && Date.now() - id < 864e5) delete this.sums[k + '|' + id];
    const news = (r.items || []).filter(([k, id, v]) => this.sums[k + '|' + id] !== this.sum(v));
    if (r.all) this.sums = {};
    if (news.length) {
      this.apply(news);
      const at = new Map(this.things().map(([k, id, v]) => [k + '|' + id, v]));
      for (const [k, id] of news) { const n = k + '|' + id; if (at.has(n)) this.sums[n] = this.sum(at.get(n)); else delete this.sums[n]; }
    }
    this.rev = r.rev;
    this.keep();
    if (put.length > part.length) this.more = true;
    if (news.some(([k]) => k !== 'pref') || news.some(([k, id]) => k === 'pref' && !part.some(p => p[1] === id))) document.dispatchEvent(new Event('news'));
  }
};
if (!PREVIEW) {
  Acc.kept = !!Acc.s;
  // The storage belongs to whoever is in now. A tab that was left open by a visitor or by another student writes nothing into it:
  // the next visit would take these things for theirs, and what is missing among them would be deleted from their account
  const put = store.set;
  store.set = (k, v) => { if (k === 'sess' || store.get('sess', '') === Acc.s) put(k, v); };
  window.addEventListener('storage', e => { if (e.key === 'live.sess' || e.key === null) Acc.look(); });
  window.addEventListener('pageshow', e => { if (e.persisted) Acc.look(); });
  // when every file of the page is here
  if (Acc.s) document.addEventListener('DOMContentLoaded', () => setTimeout(() => Acc.sync(), 300));
  document.addEventListener('visibilitychange', () => { if (document.hidden) Acc.sync(true); else if (!Acc.look() && Date.now() - Acc.last > 45000) Acc.sync(); });
  window.addEventListener('online', () => Acc.sync());
}
// whose pages these are: without an account there is only the main page and the first lesson
const inside = () => !!Acc.me && !PREVIEW;
