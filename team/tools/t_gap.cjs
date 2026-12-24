// a gap that is silence in the voice comes back in the captions
const vm = require('vm'), fs = require('fs'), D = '/home/user/9opamine.github.io/';
const ctx = { console, Math, S: {}, window: {}, document: {} }; vm.createContext(ctx);
vm.runInContext("const norm = x => String(x || '').toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim();" + fs.readFileSync(D + 'voice.js', 'utf8') + fs.readFileSync(D + 'level.js', 'utf8') + ';Object.assign(this,{Turn,TEST_BANK});', ctx);
const { Turn, TEST_BANK } = ctx;
let bad = 0, n = 0;
const run = (p, pieces, want, pre = []) => {
  const t = new Turn();
  for (const x of pre) { t.len += 0.4; t.say(x); }
  t.expect(p);
  for (const x of pieces) { t.len += 0.4; t.say(x); }
  t.over = true; t.read(); n++;
  if (t.text !== want) { bad++; console.log('  FAIL', JSON.stringify(t.text), 'want', JSON.stringify(want)); }
  const ts = t.words.map(w => w.t); if (ts.some((x, i) => i && x < ts[i - 1] - 1e-9)) { bad++; console.log('  TIMES', ts.join(' ')); }
};
run('I ___ very tired today.', ['Okay. ', 'I... ', 'very tired ', 'today. Am, is ', 'or are?'], 'Okay. I ___ very tired today. Am, is or are?');
run('I ___ very tired today.', ['Okay, I see. I', ' … very tired today. Am, is or are?'], 'Okay, I see. I ___ very tired today. Am, is or are?');
run('I ___ very tired today.', ['I blank very tired today.'], 'I ___ very tired today.');
run('I ___ very tired today.', ['I very tired today.'], 'I ___ very tired today.');
run('I ___ very tired today.', ['I ___ very tired today.'], 'I ___ very tired today.');
run('___ you like coffee?', ['Thank you. ', '... you like ', 'coffee? Do, are or is?'], 'Thank you. ___ you like coffee? Do, are or is?');
run('___ you like coffee?', ['Thank you. You like coffee? Do, are or is?'], 'Thank you. ___ You like coffee? Do, are or is?');
run('Be quiet! The baby ___.', ['Be quiet! The baby... Sleeps, is sleeping, slept?'], 'Be quiet! The baby ___. Sleeps, is sleeping, slept?');
run('Be quiet! The baby ___.', ['Be quiet! The baby. Sleeps, is sleeping or slept?'], 'Be quiet! The baby ___. Sleeps, is sleeping or slept?');
run('This is my sister. ___ name is Anna.', ['This is my sister. ... name is Anna. She, her or he?'], 'This is my sister. ___ name is Anna. She, her or he?');
run('She asked me where ___.', ['She asked me where… Did I live, I lived, or do I live?'], 'She asked me where ___. Did I live, I lived, or do I live?');
run("We haven't got ___ milk.", ["We haven't got — milk. Some, any or a?"], "We haven't got ___ milk. Some, any or a?");
run('Little ___ that the meeting had been cancelled.', ['Little, mm, that the meeting had been cancelled.'], 'Little, ___ that the meeting had been cancelled.');
// what is not the reading of the task stays as it is
run('I ___ very tired today.', ['Nice to meet you! I am Emma.'], 'Nice to meet you! I am Emma.');
run('___ you like coffee?', ['So, tell me, are you ready?'], 'So, tell me, are you ready?');
run('I ___ very tired today.', ['go on.'], 'I am very tired today. go on.', ['I am very tired today. ']);
// every question of the bank, read with silence at the gap and in one piece or word by word
for (const q of TEST_BANK) if (/_{2,}/.test(q.p)) {
  const quiet = q.p.replace(/\s*_{2,}/g, '...').replace(/^\.\.\./, '... '), want = q.p + ' Go on.';
  for (const parts of [[quiet + ' Go on.'], (quiet + ' Go on.').match(/\S+\s*/g)]) { const t = new Turn(); t.expect(q.p); for (const x of parts) { t.len += 0.3; t.say(x); } n++; if (t.text !== want) { bad++; console.log('  FAIL', q.id, JSON.stringify(t.text), 'want', JSON.stringify(want)); } }
}
console.log(`${n - bad} of ${n} right`);
