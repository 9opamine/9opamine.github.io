const vm = require('vm'), fs = require('fs'), D = '/home/user/9opamine.github.io/';
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext("const norm = x => String(x || '').toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim();" + fs.readFileSync(D + 'answers.js', 'utf8') + fs.readFileSync(D + 'level.js', 'utf8') + ';Object.assign(this,{saidOption,nearOption,sameAnswer,misheard,soundOf,soundGap,TEST_BANK});', ctx);
const { saidOption, nearOption, sameAnswer, misheard, TEST_BANK } = ctx;
let bad = 0, n = 0;
const eq = (name, got, want) => { n++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('  FAIL', name, '→', JSON.stringify(got), 'want', JSON.stringify(want)); } };
const o = a => ({ options: a });
// one word off or in Russian letters
for (const [opts, said, want] of [
  [['go', 'went', 'will go'], 'Want.', 'went'], [['go', 'went', 'will go'], 'вент', 'went'], [['go', 'went', 'will go'], 'гоу', 'go'], [['am', 'is', 'are'], 'из', 'is'], [['am', 'is', 'are'], 'эм', 'am'], [['am', 'is', 'are'], 'ар', 'are'], [['am', 'is', 'are'], 'Ah.', null], [['Do', 'Did', 'Were'], 'дид', 'Did'], [['Do', 'Did', 'Were'], 'Deed', 'Did'], [['know', 'knew', 'will know'], 'new', 'knew'], [['know', 'knew', 'will know'], 'no', 'know'],
  [['good', 'better', 'the best'], 'Бетер.', 'better'], [['good', 'better', 'the best'], 'Butter', 'better'], [['to take', 'taking', 'took'], 'тейкинг', 'taking'], [['She', 'Her', 'He'], 'хёр', 'Her'], [['Did', 'Have', 'Were'], 'Хэв', 'Have'], [['Did', 'Have', 'Were'], 'How', 'Have'], [['built', 'was built', 'is building'], 'was build', 'was built'], [['live', 'am living', 'have lived'], 'have leaved', 'have lived'], [['go', 'went', 'will go'], 'I do not know', null], [['Unless', 'Should', 'Would'], 'Shut', 'Should'], [['go', 'went', 'will go'], 'the weather is nice today and I like it', null]
]) eq(`near ${opts.join('/')} ← ${said}`, saidOption(o(opts), said) || nearOption(o(opts), said), want);
// every right and wrong option of the bank is told apart when said plainly, in Russian letters or in the sentence
for (const q of TEST_BANK) if (q.o) for (const x of q.o) { eq(q.id + ' plain ' + x, saidOption(o(q.o), x + '.'), x); eq(q.id + ' in the sentence ' + x, saidOption(o(q.o), q.p.replace('___', x)), x); }
// the complaint
for (const [x, sure, rest] of [
  ['Я не так сказал', true, ''], ['Я не так сказала.', true, ''], ['Нет, я не это сказал!', true, ''], ['Ты меня неправильно услышал, я сказал went', true, 'went'], ['Ты не так услышала, я сказала is', true, 'is'], ['Я сказал went, а не go', false, 'went'], ['Нет, я сказал have lived', false, 'have lived'], ['I said went, not go', false, 'went'], ["I didn't say that", true, ''], ['You misheard me. I said were.', true, 'were'], ["No, that's not what I said", true, ''], ['Я такого не говорил', true, ''], ['Исправь мой ответ, пожалуйста', true, 'пожалуйста'], ['Ты ослышалась, я сказал am', true, 'am'], ['Я передумал, went', true, 'went'], ['Я ошибся, надо is', true, 'надо is'], ['Верни предыдущий вопрос', true, null], ['Я не говорил go, я сказал went', false, 'went'], ['неправильно расслышал', true, '']
]) { const r = misheard(x); n++; if (!r || (sure && !r.sure) || (rest !== null && r.rest !== rest)) { bad++; console.log('  FAIL complaint', x, JSON.stringify(r)); } }
for (const x of ['I am a student', 'Меня зовут Саша', 'Yesterday I went to the cinema', 'Я не знаю', 'Не понимаю', 'I do not know', 'He said that he was tired', 'Да, давай', 'Я так думаю', 'Неправильно', 'I never went there', 'Я работаю в банке, и мне нужен английский, потому что начальник сказал учить', 'My mother said I was late', 'Не так быстро, пожалуйста', 'Это правильно?', 'повтори, я не расслышал'.replace('расслышал', 'понял')]) { n++; const r = misheard(x); if (r) { bad++; console.log('  FALSE complaint', x, JSON.stringify(r)); } }
console.log(`${n - bad} of ${n} right`);
