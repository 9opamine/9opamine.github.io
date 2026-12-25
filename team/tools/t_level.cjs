// thousands of made-up students take the placement test: is the level they get the level they have?
const vm = require('vm'), fs = require('fs');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('/home/user/9opamine.github.io/level.js', 'utf8') + ';this.Place=Place;this.TEST_LEN=TEST_LEN;this.TEST_BANK=TEST_BANK;', ctx);
const { Place, TEST_LEN, TEST_BANK } = ctx, S = Place.scale;
const old = t => { const LV = S.slice(1), by = {}; for (const r of t) { const b = by[r.lv] = by[r.lv] || [0, 0]; b[r.ok ? 0 : 1]++; } const f = LV.find(l => by[l] && by[l][1] >= by[l][0]), ps = (f ? LV.slice(0, LV.indexOf(f)) : LV).filter(l => by[l] && by[l][0] > by[l][1]); return ps.length ? ps[ps.length - 1] : f ? LV.indexOf(f) ? LV[LV.indexOf(f) - 1] : 'A0' : 'A1'; };
// the old way: one level up after a right answer, the same or one down after a wrong one, six questions
const oldRun = (own, ans) => { const t = [], LV = S.slice(1); let i = Math.max(0, LV.indexOf(own)); for (let n = 0; n < 6; n++) { const ok = ans(i + 1, true); t.push({ lv: LV[i], ok }); const p = t[t.length - 2]; if (ok) i++; else if (p && !p.ok && p.lv === LV[i]) i--; if (i < 0) break; i = Math.min(4, i); } return old(t); };
const run = (own, ans, talk) => { const done = [], used = {}; for (let n = 0; n < TEST_LEN - 1; n++) { if (Place.sure(own, done)) break; const lv = Place.next(own, done), k = S.indexOf(lv); used[lv] = (used[lv] || 0) + 1; const choice = used[lv] !== 2; done.push({ lv, choice, ok: ans(k, choice) }); } const l0 = Place.level(own, done); if (talk && l0 !== 'A0') done.push({ talk: talk(S.indexOf(l0)) }); return { lv: Place.level(own, done), n: done.length, seq: done.map(d => d.talk ? 'talk ' + d.talk : d.lv + (d.ok ? '+' : '-')).join(' ') }; };
console.log('always right:', ['', 'A1', 'A2', 'B1', 'B2'].map(o => (o || 'unsure') + ' → ' + JSON.stringify(run(o, () => true))).join('\n              '));
console.log('always wrong:', ['', 'A1', 'A2', 'B1', 'B2'].map(o => (o || 'unsure') + ' → ' + JSON.stringify(run(o, () => false))).join('\n              '));
// knows everything up to their level and nothing above it
for (let s = 0; s <= 5; s++) console.log('knows up to', S[s], '→', ['', 'A1', 'B1'].map(o => { const r = run(o, k => k <= s); return r.lv + ' (' + r.seq + ')'; }).join(' | '), ' old way:', oldRun('A1', k => k <= s));
const rnd = () => Math.random();
for (const [name, slip, mishear] of [['calm room', 0.05, 0], ['one answer in ten heard wrong', 0.05, 0.1], ['one in five heard wrong', 0.05, 0.2]]) {
  const N = 4000; let hit = 0, near = 0, all = 0, oh = 0, on = 0, len = 0; const rows = [];
  for (let s = 0; s <= 5; s++) {
    const cnt = {}; let h = 0;
    for (let i = 0; i < N; i++) {
      const own = s === 0 || rnd() < 0.3 ? 'A1' : S[Math.max(1, Math.min(5, s + (rnd() < 0.5 ? 0 : rnd() < 0.7 ? -1 : 1)))];
      const ans = (k, choice) => { let ok = k <= s ? rnd() > slip + (k === s ? 0.12 : 0) : rnd() < (choice ? (k === s + 1 ? 0.42 : 0.33) : (k === s + 1 ? 0.2 : 0.03)); if (rnd() < mishear) ok = choice ? rnd() < 0.33 : false; return ok; };
      const r = run(own, ans, () => S[Math.max(0, Math.min(5, s + (rnd() < 0.55 ? 0 : rnd() < 0.7 ? -1 : 1)))]), o = oldRun(own, ans);
      cnt[r.lv] = (cnt[r.lv] || 0) + 1; all++; len += r.n;
      if (r.lv === S[s]) { hit++; h++; } if (Math.abs(S.indexOf(r.lv) - s) <= 1) near++;
      if (o === S[s]) oh++; if (Math.abs(S.indexOf(o) - s) <= 1) on++;
    }
    rows.push(S[s] + ': ' + S.map(l => l + ' ' + Math.round(100 * (cnt[l] || 0) / N) + '%').join('  '));
  }
  console.log(`\n${name}: exact ${Math.round(100 * hit / all)}% (was ${Math.round(100 * oh / all)}%), within one level ${(100 * near / all).toFixed(1)}% (was ${(100 * on / all).toFixed(1)}%), questions ${(len / all).toFixed(1)}`);
  console.log(rows.join('\n'));
}
// the bank itself
for (const q of TEST_BANK) { if (q.o && !q.o.includes(q.a)) console.log('BAD KEY', q.id); if (q.o && new Set(q.o).size !== q.o.length) console.log('DOUBLE', q.id); }
console.log('\nbank', TEST_BANK.length, 'questions');
