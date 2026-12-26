'use strict';
// What the student has answered: which of the options it was, whether a sentence says the same as the right one, and
// when the student means that they were heard wrong.

// words compared as said: contractions open up, punctuation goes
// British and American spelling are one word here too (SPELL, right.js): the recognizer writes «traveling» where the task has «travelling»
const spelt = x => typeof SPELL === 'undefined' ? x : SPELL.reduce((s, [a, b]) => s.replace(a, b), x);
const cmpNorm = x => spelt(norm(String(x || '').replace(/[’`]/g, "'").replace(/\b(can)'t\b/gi, '$1 not').replace(/\bwon't\b/gi, 'will not').replace(/n't\b/gi, ' not').replace(/'m\b/gi, ' am').replace(/'re\b/gi, ' are').replace(/'ve\b/gi, ' have').replace(/'ll\b/gi, ' will').replace(/'d\b/gi, ' would').replace(/'s\b/gi, ' is')));
function sameAnswer(said, right) {
  const a = cmpNorm(said).split(' ').filter(Boolean), b = cmpNorm(right).split(' ').filter(Boolean);
  if (!a.length || !b.length) return false;
  const pool = a.slice();
  let hit = 0;
  for (const w of b) { const i = pool.indexOf(w); if (i >= 0) { hit++; pool.splice(i, 1); } }
  return hit / b.length >= 0.85 && hit / a.length >= 0.7;
}
// Only this very answer, with nothing but «я думаю» around it. In an exercise one word is the whole point: «this laptop is belonging to» has most
// of the words of the right sentence, and it is wrong. What is not exactly right the teacher judges
const PADDING = /^(?:i|think|it|is|its|the|answer|option|right|correct|maybe|probably|word|so|well|ok|okay|yes|um|uh|hmm|here|should|be|must|sentence|и|ну|это|наверное|может|быть|думаю|я|что|ответ|вариант|правильно|правильный|будет|так|да|слово|тут|здесь|нужно|надо|по|моему)$/;
const exactly = (it, x) => rightWays(it).some(y => exactlyThis(it, x, y)) || it.kind === 'translate' && rightWays(it).some(y => evenOut(y) === evenOut(x));
// all the right answers of a task: the one that is shown and those that are right as well
const rightWays = it => [it.answer, ...(it.also || [])].filter(Boolean);
// A translation has more than one shape: «это» is it and this, «сейчас» stands first or last, a word of both languages is written down in Russian letters.
// In a lesson about this and that the first two are the whole point
const LOAN = { 'университет': 'university', 'кафе': 'cafe', 'такси': 'taxi', 'музей': 'museum', 'отель': 'hotel', 'доктор': 'doctor', 'студент': 'student', 'интернет': 'internet', 'теннис': 'tennis', 'паспорт': 'passport', 'банк': 'bank', 'парк': 'park', 'фото': 'photo', 'радио': 'radio', 'меню': 'menu', 'спорт': 'sport', 'пицца': 'pizza', 'проблема': 'problem' };
function evenOut(x) {
  let s = cmpNorm(x).replace(/[а-яё]+/g, w => LOAN[w] || w);
  if (!(S.L && S.L.lesson && /\.this$/.test(S.L.lesson.key || ''))) s = s.replace(/^(?:this|that) is /, 'it is ');
  const w = s.split(' ').filter(Boolean), t = w.filter(y => y === 'now' || y === 'today');
  return [...w.filter(y => !t.includes(y)), ...t].join(' ');
}
// «я уже говорил», «перевёл», «я так и сказал»: the student has answered and says so
const SAID_IT = /(?:^|[\s,.!?])я\s+(?:же|так\s+и|уже|это)\s*(?:это|и|уже|так)?\s*(?:сказал|говорил|ответил|перев[её]л)|^\s*это\s+я\s+(?:и\s+)?сказал|(?:^|\s)уже\s+(?:сказал|говорил|ответил|перев[её]л)|^\s*перев[её]л/i;
// The two mistakes of a Russian speaker that a program sees for certain: a, an, the left out or put in for nothing, and am, is, are left out.
// What to say about them is ready, the teacher does not look for a reason
function plainSlip(it, x) {
  const said = evenOut(x), one = (s, re) => s.split(' ').filter(w => !re.test(w)).join(' '), ART = /^(?:a|an|the)$/, BE = /^(?:am|is|are)$/, n = (s, re) => s.split(' ').filter(w => re.test(w)).length;
  if (!said || it.options && it.options.length || !/^(?:translate|fix|turn)$/.test(it.kind || '')) return '';
  for (const y of rightWays(it)) {
    const right = evenOut(y);
    if (said === right) return '';
    if (one(said, ART) === one(right, ART)) {
      if (n(said, ART) < n(right, ART)) return `Слова верные, не хватает только артикля: ${y}`;
      if (n(said, ART) > n(right, ART)) return `Почти всё верно, но артикль здесь лишний: ${y}`;
      if (/(?:^| )a(?: |$)/.test(said) && /(?:^| )an /.test(right)) return `Перед гласным звуком a превращается в an: ${y}`;
      return '';
    }
    if (one(said, BE) === one(right, BE) && n(said, BE) < n(right, BE)) return `По-русски мы говорим без связки, а по-английски без неё нельзя: ${y}`;
    const both = s => one(one(s, ART), BE);
    if (both(said) === both(right) && said.split(' ').length < right.split(' ').length) return `Не хватает двух коротких слов: ${y}`;
  }
  return '';
}
function exactlyThis(it, x, y) {
  const a = ` ${cmpNorm(x)} `, b = cmpNorm(y), gap = /_{2,}/.test(it.prompt || '');
  if (!b) return false;
  if (gap && a.includes(` ${cmpNorm(it.prompt.replace(/\s*\([^)]*\)\s*$/, '').replace(/_{2,}/, ` ${y} `))} `)) return true;
  const i = a.lastIndexOf(` ${b} `);
  return i >= 0 && `${a.slice(0, i)} ${a.slice(i + b.length + 1)}`.split(' ').filter(Boolean).every(w => PADDING.test(w));
}
// «undermining, because it goes on»: the reason after the answer does not belong to it; what comes after «but» may change it
const REASON = /\s*(?:[,;.–-]\s*)?(?:\b(because|cause|since|as (?:it|we|he|she|they|this|that|the)|but|although|though)\b|(?:^|\s)(потому|так как|ведь|но|хотя)(?=\s)).*$/is;
// the same answer whole and without its reason, none longer than a sentence
function answerParts(it, x) {
  const m = REASON.exec(x), short = y => y && y.split(/\s+/).length <= 16, out = [x];
  if (m && m.index > 0 && !(/^(?:but|although|though|но|хотя)$/i.test(m[1] || m[2]) && it.options.length && saidOptions(it, m[0]).length)) out.push(x.slice(0, m.index).trim());
  return out.filter(short);
}
// A wrong answer that is nearly right: a sentence of their own with a mistake in it, a part of the right options, one thing wrong in a
// sentence, a short word one sound off. A wrong option is simply wrong
function nearly(it) {
  if (it.open) return true;
  if (it.answers) return it.sel.some(i => isGood(it, it.options[i]));
  const a = cmpNorm(it.said).split(' ').filter(Boolean), b = cmpNorm(it.answer).split(' ').filter(Boolean);
  if (it.picked != null && it.picked >= 0 || !a.length || !b.length || cmpNorm(it.said) === cmpNorm(it.prompt)) return false;
  if (b.length < 3) return soundGap(soundOf(a.join(' ')), soundOf(b.join(' '))) < 0.34;
  // how many words stand in the right order
  let row = Array(b.length + 1).fill(0);
  for (const w of a) { const next = [0]; b.forEach((x, j) => next.push(w === x ? row[j] + 1 : Math.max(row[j + 1], next[j]))); row = next; }
  return row[b.length] / Math.max(a.length, b.length) >= 0.6;
}
// the options the student has named: the longest first, so "will have" is not also "have"
function saidOptions(it, x) {
  let s = ` ${cmpNorm(x)} `;
  const hit = [];
  for (const o of it.options.slice().sort((p, q) => q.length - p.length)) {
    const w = ` ${cmpNorm(o)} `;
    if (w.trim() && s.includes(w)) { hit.push(it.options.indexOf(o)); s = s.split(w).join(' # '); }
  }
  return (hit.length ? hit : nthOptions(it, x)).sort((a, b) => a - b);
}
// «the first and the third», «второй вариант»: options named by their place
const PLACES = [/^(?:first|1st|one|перв\S*|1)$/, /^(?:second|2nd|two|втор\S*|2)$/, /^(?:third|3rd|three|трет\S*|3)$/, /^(?:fourth|4th|four|четв[её]рт\S*|4)$/, /^(?:fifth|5th|five|пят\S*|5)$/, /^(?:sixth|6th|шест\S*|6)$/];
function nthOptions(it, x) {
  const ws = norm(x).split(' ').filter(Boolean), n = it.options.length, out = [];
  if (n < 2 || ws.length > 16) return out;
  // «the first two»
  ws.forEach((w, i) => { const k = { two: 2, three: 3, два: 2, две: 2, три: 3 }[ws[i + 1]]; if (k && k < n) { if (/^(?:first|перв\S*)$/.test(w)) for (let j = 0; j < k; j++) out.push(j); else if (/^(?:last|последн\S*)$/.test(w)) for (let j = n - k; j < n; j++) out.push(j); } });
  if (out.length) return out;
  ws.forEach((w, i) => {
    let k = /^(?:last|последн\S*)$/.test(w) ? n - 1 : PLACES.findIndex(re => re.test(w));
    if (k < 0 || k >= n) return;
    // a bare number is a place only after «option», and «first» alone may just begin a thought
    const near = [ws[i - 1], ws[i + 1], ws[i + 2]].join(' '), num = /^(?:one|two|three|four|five|\d)$/.test(w);
    if (num ? /(?:option|answer|number|variant|вариант|ответ|номер)/.test(ws[i - 1] || '') : it.answers || ws.length < 3 || ws[i - 1] === 'the' || /option|answer|one|variant|sentence|word|вариант|ответ|предложени|слово/.test(near)) out.push(k);
  });
  return [...new Set(out)];
}
const saidOption = (it, x) => { const h = saidOptions(it, x); return h.length === 1 ? it.options[h[0]] : null; };

// ---------- a short word written down one sound off, or in Russian letters: «вент» is "went" ----------
const RU_LAT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'o', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: '%', ш: '%', щ: '%', ы: 'i', э: 'e', ю: 'u', я: 'a' };
// how the most common short words really sound
const SAID = { am: 'em', is: 'iz', are: 'ar', was: 'voz', were: 'ver', have: 'hev', has: 'hez', had: 'hed', do: 'du', does: 'daz', did: 'did', go: 'gou', gone: 'gon', know: 'nou', knew: 'niu', new: 'niu', no: 'nou', to: 'tu', too: 'tu', two: 'tu', the: 'ze', their: 'zer', there: 'zer', they: 'zei', her: 'her', your: 'ior', you: 'iu', our: 'aur', hour: 'aur', would: 'vud', wood: 'vud', should: '%ud', could: 'kud', will: 'vil', live: 'liv', lived: 'livd', been: 'bin', being: 'biin', any: 'eni', some: 'sam', a: 'e', an: 'en', one: 'van', won: 'van', eight: 'eit', ate: 'eit', by: 'bai', buy: 'bai', my: 'mai', taking: 'teikin', take: 'teik', took: 'tuk', make: 'meik', made: 'meid', of: 'ov' };
function soundOf(x) {
  return cmpNorm(x).split(' ').filter(Boolean).map(w => {
    if (SAID[w]) return SAID[w];
    if (/[а-яё]/.test(w)) return w.replace(/[а-яё]/g, c => RU_LAT[c] || '');
    return w.replace(/ight/g, 'ait').replace(/tch|ch|sh/g, '%').replace(/th/g, 't').replace(/ph/g, 'f').replace(/ck|c|q/g, 'k').replace(/kn/g, 'n').replace(/wh|w/g, 'v').replace(/ing\b/g, 'in').replace(/ee|ea/g, 'i').replace(/oo/g, 'u').replace(/x/g, 'ks').replace(/y/g, 'i').replace(/([bdfgklmnprstvz])e\b/g, '$1').replace(/(.)\1/g, '$1');
  }).join(' ');
}
const NEAR = ['bp', 'dt', 'gk', 'vf', 'sz', 'mn', '%j', '%s'], VOW = 'aeiou';
const swapCost = (a, b) => a === b ? 0 : VOW.includes(a) && VOW.includes(b) ? 0.45 : NEAR.some(p => p.includes(a) && p.includes(b)) ? 0.45 : 1.2;
// 0: the same sounds, 1 and more: nothing in common
function soundGap(a, b) {
  const n = b.length;
  let row = Array.from({ length: n + 1 }, (x, j) => j * 0.8);
  for (let i = 1; i <= a.length; i++) {
    const next = [i * 0.8];
    for (let j = 1; j <= n; j++) next[j] = Math.min(row[j - 1] + swapCost(a[i - 1], b[j - 1]), row[j] + (a[i - 1] === ' ' ? 0.1 : 0.8), next[j - 1] + (b[j - 1] === ' ' ? 0.1 : 0.8));
    row = next;
  }
  return row[n] / Math.max(a.length, n, 1);
}
// the option a short phrase sounds like, when one is clearly the nearest
function nearOption(it, x) {
  const ws = cmpNorm(x).split(' ').filter(Boolean);
  if (!ws.length || ws.length > 5 || !it.options.length) return null;
  const all = it.options.map(o => {
    const k = cmpNorm(o).split(' ').length, so = soundOf(o);
    let d = 9, r = 9;
    for (let n = Math.max(1, k - 1); n <= Math.min(ws.length, k + 1); n++) for (let i = 0; i + n <= ws.length; i++) { const g = soundGap(soundOf(ws.slice(i, i + n).join(' ')), so), w = g + (ws.length - n) * 0.12; if (w < r) { r = w; d = g; } }
    return { o, d, r };
  }).sort((p, q) => p.r - q.r);
  return all[0].d <= 0.3 && (all.length < 2 || all[1].r - all[0].r >= 0.14) ? all[0].o : null;
}

// the option the student meant: first the words that were written down, then the words the teacher heard, then the sound
const optionOf = (it, x, said) => it.options.length ? saidOption(it, x) || saidOption(it, said) || nearOption(it, x) || nearOption(it, said) : null;

// ---------- «я не так сказал» ----------
// the student says that they were heard wrong, or takes their answer back
const CLAIM = new RegExp([
  'не\\s+(?:так|то|это|этого|такого)\\s+(?:же\\s+)?(?:сказал|говорил|ответил|произн[её]с|имел)', '(?:этого|такого|так)\\s+не\\s+(?:говорил|сказал|отвечал)',
  '(?:не\\s*правильно|не\\s*верно|не\\s+так|не\\s+то|плохо)\\s+(?:ты\\s+)?(?:меня\\s+)?(?:услышал|расслышал|понял|записал|распознал|засчитал|отметил)', 'не\\s*(?:до)?расслышал', 'ослыш', 'я\\s+не\\s+(?:говорил|сказал)а?\\s+[a-z]', 'перепутал[аи]?\\s+(?:мой\\s+)?ответ',
  '(?:исправь|поправь|измени|поменяй|переделай|отмени|верни)(?:те)?\\s+(?:пожалуйста\\s+)?(?:мой\\s+|прошл\\S+\\s+|предыдущ\\S+\\s+)?(?:ответ|вопрос|задани)', '(?:я\\s+)?(?:передумал|оговорил|ошиб(?:ся|лась))', 'не\\s+туда\\s+наж',
  "i\\s+(?:didn'?t|did\\s+not|haven'?t|never)\\s+(?:say|said|mean)\\s+(?:that|this|it|so)", "(?:that|this|it)(?:'s|\\s+is|\\s+was)?\\s*(?:not|n't)\\s+what\\s+i\\s+(?:said|meant)", 'you\\s+(?:misheard|heard\\s+(?:me\\s+)?(?:wrong|incorrectly|badly)|got\\s+(?:me|it)\\s+wrong|misunderstood)', '(?:change|correct|fix|redo)\\s+(?:my|the\\s+last)\\s+answer', 'i\\s+said\\s+(?:something\\s+else|another)', 'i\\s+changed\\s+my\\s+mind'
].map(x => `(?:${x})[\\p{L}]*`).join('|'), 'iu');
const I_SAID = /(?:я\s+(?:же\s+|ведь\s+)?(?:сказал|говорил|ответил)а?|я\s+имел[аи]?\s+в\s+виду|мой\s+ответ|i\s+(?:just\s+)?(?:said|meant|answered)|my\s+answer\s+(?:is|was))(?![\p{L}])[\s,:–—"«“-]*/iu;
// → null, or { sure, rest }: sure: a plain complaint; rest: what they say their answer was
function misheard(x) {
  const s = String(x || '').replace(/[’`]/g, "'"), claim = CLAIM.exec(s), said = I_SAID.exec(s);
  if (!claim && !(said && said.index < 14 && s.split(/\s+/).length <= 14)) return null;
  // what follows «я сказал», without the part they deny: "went, а не go"
  const not = y => y.replace(/(?:^|[\s,.])(?:а\s+|и\s+)?(?:не|not)\s+[a-z'][a-z' ]*/giu, ' ');
  const cut = said ? s.slice(said.index + said[0].length) : claim ? s.slice(claim.index + claim[0].length) : '';
  return { sure: !!claim, rest: not(cut).replace(/^[\s,.:;!?–—"«“-]+|[\s,.:;!?–—"»”-]+$/g, '').trim() };
}

// ---------- mistakes in free speech ----------
// The teacher lets a mistake pass now and then, and praises it. The plain ones the app knows itself: whatever the teacher has not put right goes
// to them with the next answer, and into the report and the homework. Only what is wrong in any sentence stands here
const PAST = { go: 'went', see: 'saw', buy: 'bought', eat: 'ate', do: 'did', have: 'had', come: 'came', write: 'wrote', speak: 'spoke', take: 'took', meet: 'met', make: 'made', get: 'got', give: 'gave', find: 'found', think: 'thought', tell: 'told', say: 'said', know: 'knew', drink: 'drank', drive: 'drove', sleep: 'slept', feel: 'felt', leave: 'left', begin: 'began', send: 'sent', spend: 'spent', forget: 'forgot', lose: 'lost', visit: 'visited', watch: 'watched', work: 'worked', play: 'played', cook: 'cooked', walk: 'walked', call: 'called', talk: 'talked', stay: 'stayed', want: 'wanted', like: 'liked', finish: 'finished', start: 'started', clean: 'cleaned', study: 'studied', try: 'tried', wake: 'woke' };
const THIRD = { went: 'gone', saw: 'seen', ate: 'eaten', did: 'done', came: 'come', wrote: 'written', spoke: 'spoken', took: 'taken', drank: 'drunk', began: 'begun', gave: 'given', knew: 'known', broke: 'broken', forgot: 'forgotten', drove: 'driven', flew: 'flown', wore: 'worn', chose: 'chosen' };
const BASE = 'go|see|buy|eat|do|have|come|write|speak|take|meet|make|get|give|find|think|tell|say|know|drink|drive|sleep|feel|leave|begin|send|spend|forget|lose|visit|watch|work|play|cook|walk|call|talk|stay|want|like|finish|start|clean|study|try|wake|live|need|love|help|look|read|listen|learn|teach|run|use|ask|hate|prefer|believe|understand|smoke|travel|wait|happen|open|move|change';
const sOf = v => v === 'have' ? 'has' : /(?:o|s|x|ch|sh)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
const back1 = v => Object.keys(PAST).find(k => PAST[k] === v) || v;
const AUXES = /(?:^|\s)(?:do|does|did|don't|doesn't|didn't|can|can't|could|couldn't|will|won't|would|wouldn't|shall|should|shouldn't|must|mustn't|may|might|let|lets|make|makes|made|help|helps|helped|see|saw|hear|heard|watch|watched|to|and|that|if|suggest|suggested|when|than|not|or)$/i;
const KIN = 'mother|mom|mum|father|dad|sister|brother|son|daughter|wife|husband|friend|boss|manager|teacher|colleague|boyfriend|girlfriend|neighbour|neighbor|grandmother|grandfather|cat|dog';
const SING = 'day|week|month|year|hour|minute|book|friend|photo|question|problem|colleague|task|meeting|lesson|word|film|movie|project|email|message|cat|dog|car|room|country|language|idea';
const STOPS = "(?=[.,!?;]|$|\\s(?:ago|and|but|because|every|with|for|in|on|at|when|that|which|before|after|about)\\b)";
const AGO = /\b(?:yesterday|last (?:week|month|year|night|summer|winter|weekend)|ago)\b/i;
// [what is wrong, how it is right, why]. The function gets the groups and what stands before; nothing back: no mistake here
const FEEL_W = 'ready|sure|tired|busy|happy|sad|sorry|hungry|glad|late|afraid|bored|sick|angry';
const OPEN_W = /^(?:(?:[Yy]es|[Nn]o|[Oo]h|[Hh]ey|[Oo][Kk]|[Oo]kay|[Ss]o|[Bb]ut|[Aa]nd|[Ww]ell|[Ss]orry|[Pp]lease|[Tt]eacher|[Tt]hank you|[Ee]xcuse me|[A-Z][a-z]+(?=,)),? ?)*$/;
const stemOf = w => BASE.split('|').find(v => v + 'ing' === w || v.replace(/e$/, '') + 'ing' === w || v + v.slice(-1) + 'ing' === w);
const beFor = w => /^I$/i.test(w) ? 'am' : /^(?:you|we|they)$/i.test(w) ? 'are' : 'is';
const doFor = w => /^(?:he|she|it)$/i.test(w) ? 'does' : 'do';
const WHY_W = 'why|how|(?:at )?what time|where|when';
const SLIP_RULES = [
  // questions: q is true when the phrase ends with a question mark. «I know why you are late» is right, so only a question that begins with its word counts
  [/\bwhat means ([a-z' -]+?)(?= in\b|$)/i, (m, was) => OPEN_W.test(was) ? `what does ${m[1].trim()} mean` : '', 'вопрос о значении: What does … mean?'],
  [/\b([Ww]hy|[Ww]hat|[Ww]here|[Hh]ow) (I|you|he|she|it|we|they|(?!Spring|Beijing)[A-Z][a-z]+) (not )?(?!bring|sing|ring|thing|king|string|spring|morning|evening|during|nothing)([a-z]{2,}ing)\b/, m => `${m[1]} ${beFor(m[2])} ${m[2]} ${m[3] || ''}${m[4]}`, 'в вопросе am, is, are стоит перед тем, о ком спрашиваем'],
  [new RegExp(`\\b(${WHY_W}) (I|you|he|she|it|we|they) (always |never |often |usually |not )?(can|can['’]t|cannot|should|will|must|could|would|are|is|am|have to)\\b(?: (always|usually|often)\\b)?( [a-z]+ing\\b)?`, 'i'), (m, was, t, q) => !q || !OPEN_W.test(was) || /^have to$/i.test(m[4]) || /\b(?:is|are|was|can|do|does|will)\b/i.test(t.slice(was.length + m[0].length + 1)) ? '' : `${m[1]} ${/^cannot$/i.test(m[4]) ? 'can\'t' : m[4]} ${m[2]}${m[3] ? ' ' + m[3].trim() : ''}${m[5] ? ' ' + m[5] : ''}${!m[6] ? '' : /^(?:is|are|am)$/i.test(m[4]) ? m[6] : ' ' + (stemOf(m[6].trim()) || m[6].trim())}`, 'в вопросе такой глагол стоит перед тем, о ком спрашиваем'],
  [new RegExp(`\\b(why|how|where|what|what time|when) (are|is) (you|he|she|it|we|they) (?!like\\b|clean\\b)(${BASE})\\b(?!['’])`, 'i'), (m, was) => OPEN_W.test(was) ? `${m[1]} ${doFor(m[3])} ${m[3]} ${m[4]}` : '', 'с таким глаголом в вопросе do или does'],
  [/\b(why|where|how) ((?:the |my |your |our |this )?(?:teacher|people|man|woman|boy|girl|child|children|students?|developers?|company|dog|cat|team))( always| usually| often)? ([a-z]{2,}ing)\b/i, (m, was) => OPEN_W.test(was) && !/thing$/i.test(m[4]) ? `${m[1]} ${/(?:people|children|students|developers)$/i.test(m[2]) ? 'are' : 'is'} ${m[2]}${m[3] || ''} ${m[4]}` : '', 'в таком вопросе нужен am, is или are'],
  [/\bwhich (options|words|answers|sentences|verbs|forms|variants) is\b/i, m => `which ${m[1]} are`, 'несколько предметов: are'],
  [/^(?:(?:oh|ah|so|ok|okay|and)[ ,]+)*is it is\b/i, m => m[0].replace(/is it is$/i, 'is it'), 'is нужен один раз'],
  [new RegExp(`\\b(what (?:colou?r|kind of [a-z]+|language|food|music|film|films|books?|sport)) (you|he|she|we|they) (${BASE})\\b`, 'i'), (m, was, t, q) => q && OPEN_W.test(was) ? `${m[1]} ${doFor(m[2])} ${m[2]} ${m[3]}` : '', 'в вопросе нужен do или does'],
  [new RegExp(`\\b(${WHY_W}|what) (you|he|she|we|they) (always |often |usually )?(?:not )?(${BASE})(s?)\\b`, 'i'), (m, was, t, q) => !q || !OPEN_W.test(was) || /\b(?:is|are|was|can|do|does|did|will|should)\b/i.test(t.slice(was.length + m[0].length + 1)) || AGO.test(t) || /\bnot\b/i.test(m[0]) ? '' : `${m[1]} ${doFor(m[2])} ${m[2]} ${m[3] || ''}${m[4]}${/^want$/i.test(m[4]) && new RegExp(`^ (?:${BASE}|be)\\b`, 'i').test(t.slice(m.index + m[0].length)) ? ' to' : ''}`, 'в вопросе нужен do или does'],
  [new RegExp(`\\b(I|we|they|he|she|it) (?:(very|so) )?(${FEEL_W})\\b`, 'i'), (m, was) => was && !/(?:\b(?:yes|no|ok|okay|because|but|now|today|so)|,)$/i.test(was) ? '' : `${m[1]} ${beFor(m[1])} ${m[2] ? m[2] + ' ' : ''}${m[3]}`, 'здесь нужен am, is или are'],
  [/\b(it|he|she) very (?!much\b|often\b|rarely\b|well\b|quickly\b)([a-z]{3,})(?<!ly)\b/i, (m, was) => was && !/(?:\b(?:yes|no|because|but|now|so)|,)$/i.test(was) ? '' : `${m[1]} is very ${m[2]}`, 'здесь нужен is'],
  [new RegExp(`\\b(it) (?!like\\b|call\\b|visit\\b)(${BASE})\\b(?!['’])`, 'i'), (m, was) => was && !/\b(?:yes|no|because|but|so|think|when)$/i.test(was) ? '' : `${m[1]} ${sOf(m[2].toLowerCase())}`, 'he, she, it: к глаголу добавляем -s'],
  [new RegExp(`\\b(wants?|wanted) (?!(?:help|work|drink|love|walk|call|play|start|finish|study|use|like|try|run|look|talk|need)\\b)(${BASE}|be|relax)\\b(?!['’])`, 'i'), m => `${m[1]} to ${m[2]}`, 'после want нужно to'],
  [new RegExp(`\\b(he|she|my (?:${KIN})) (${BASE})\\b(?!['’])`, 'i'), (m, was) => AUXES.test(was) || /^like$/i.test(m[2]) && /\b(?:is|was|what['’]s|whether)$/i.test(was) || /^love$/i.test(m[2]) && /^my/i.test(m[1]) ? '' : `${m[1]} ${sOf(m[2].toLowerCase())}`, 'he, she, it: к глаголу добавляем -s'],
  [new RegExp(`\\b(he|she|it|my (?:${KIN})) don['’]t\\b`, 'i'), m => `${m[1]} doesn't`, 'he, she, it: doesn\'t'],
  [new RegExp(`\\b(he|she|it) doesn['’]t (${BASE})(e?s)\\b`, 'i'), m => `${m[1]} doesn't ${m[2]}`, 'после doesn\'t глагол без -s'],
  [/\b(I|you|we|they)(?: am|['’]m| are|['’]re) (not )?(agree|want|know|think|need|understand|hope|believe|have)\b/i, (m, was, t) => `${m[1]} ${m[2] ? AGO.test(t) ? 'didn\'t ' : 'don\'t ' : ''}${m[3]}`, 'перед таким глаголом am и are не нужны'],
  [/\b(I am|I['’]m|you are|you['’]re|we are|we['’]re|they are|they['’]re) (not )?(go|work|live|speak|study|play|read|wait|cook|learn|do)\b/i, (m, was, t) => { const I = m[1].split(/ |['’]/)[0], v = m[3].toLowerCase(); return AGO.test(t) ? m[2] ? `${I} didn't ${v}` : PAST[v] ? `${I} ${PAST[v]}` : '' : /\b(?:every|usually|always|often|sometimes|never|(?:once|twice|times|days|hours) (?:a|per) (?:day|week|month|year))\b/i.test(t) || m[2] && !/\b(?:now|today|tonight|at the moment|these days|this (?:week|month|morning|evening))\b/i.test(t) ? `${I} ${m[2] ? 'don\'t ' : ''}${v}` : `${m[1]} ${m[2] || ''}${v}ing`; }, 'после am и are нужна форма на -ing, а для привычки am и are не нужны'],
  [/\bI(?: am|['’]m) not like (to|[a-z]+ing)\b/i, m => `I don't like ${m[1]}`, 'с like отрицание don\'t'],
  [/\b(?:more|most) (better|worse|easier|harder|faster|cheaper|bigger|older|smaller|happier|younger|longer|shorter|busier|nicer)\b/i, m => m[1], 'сравнение уже есть в самом слове, more лишнее'],
  [new RegExp(`\\b(have|has|had|I['’]ve|we['’]ve|they['’]ve|you['’]ve) (never |already |just |not |ever )?(${Object.keys(THIRD).join('|')})\\b`, 'i'), (m, was, t) => AGO.test(t) && !/^had$/i.test(m[1]) ? `${/['’]/.test(m[1]) ? m[1].split(/['’]/)[0] + ' ' : ''}${m[2] && !/not|ever/i.test(m[2]) ? m[2] : ''}${m[3].toLowerCase()}` : `${m[1]} ${m[2] || ''}${THIRD[m[3].toLowerCase()]}`, (m, t) => AGO.test(t) && !/^had$/i.test(m[1]) ? 'названо время в прошлом: have не нужно' : 'после have и has третья форма глагола'],
  [new RegExp(`\\b((?:yesterday|last (?:week|month|year|night|summer|winter|weekend)),? )(I|we|they|he|she|you) (${Object.keys(PAST).join('|')})\\b`, 'i'), m => `${m[1]}${m[2]} ${PAST[m[3].toLowerCase()]}`, 'это было в прошлом: нужна прошедшая форма'],
  [new RegExp(`\\b(I|we|they) (${Object.keys(PAST).join('|')})\\b(?!(?<=have) (?:not |just |already |never )?(?:[a-z]+ed|been|${Object.values(THIRD).join('|')})\\b)((?: [a-z']+){0,5} (?:yesterday|last (?:week|month|year|night|summer|weekend)|(?:a|two|three|four|five|\\d+) (?:day|week|month|year)s? ago))\\b`, 'i'), (m, was) => AUXES.test(was) ? '' : `${m[1]} ${PAST[m[2].toLowerCase()]}${m[3]}`, 'это было в прошлом: нужна прошедшая форма'],
  [new RegExp(`\\b(must|can|can['’]t|should|could|may|might|will) to (${BASE}|be)\\b`, 'i'), m => `${m[1]} ${m[2]}`, 'после такого глагола to не нужно'],
  [new RegExp(`\\b(didn['’]t|did not|did (?:I|you|he|she|we|they)) (${Object.values(PAST).join('|')})\\b`, 'i'), m => back1(m[2].toLowerCase()) === m[2].toLowerCase() ? '' : `${m[1]} ${back1(m[2].toLowerCase())}`, 'после did глагол в первой форме'],
  [/\b(I|we|you|they) (?:now |just )?((?!(?:bring|sing|ring|swing|cling|fling|string|spring|sling|something|anything|nothing|everything|morning|evening)\b)[a-z]{2,}ing)\b/, (m, was, t) => /(?:am|is|are|was|were|be|been|see|saw|hear|heard|like|love|hate|enjoy|stop|keep|mind|won['’]t have|(?:have|has|had) kept)$/i.test(was) ? '' : `${m[1]} ${AGO.test(t) ? m[1] === 'I' ? 'was' : 'were' : m[1] === 'I' ? 'am' : 'are'} ${m[2]}`, 'с формой на -ing нужно am, is или are'],
  [/\b(he|she) ((?!(?:bring|sing|ring)\b)[a-z]{2,}ing)\b/i, (m, was) => /(?:is|was|be|been|see|saw|hear|heard|like|love)$/i.test(was) ? '' : `${m[1]} is ${m[2]}`, 'с формой на -ing нужно am, is или are'],
  [/\b(information|advice|furniture|equipment|homework|money|knowledge|luggage|childre?n|people)(e?s)\b(?!['’])/i, m => /^money$/i.test(m[1]) ? 'money' : m[1], 'у этого слова нет такой формы множественного числа'],
  [/\b(?:an? )(information|advice|furniture|equipment|homework|money|knowledge|work to do)\b(?! \w+(?:er|or|ing|ment|desk|check)\b)/i, m => m[1], 'это слово не считают, a не нужно'],
  [/\bmany (information|advice|money|homework|work|furniture|water)\b/i, m => `a lot of ${m[1]}`, 'это слово не считают: a lot of или much'],
  [new RegExp(`\\b(two|three|four|five|six|seven|ten|many|several|few|some of my|a lot of) (${SING})${STOPS}`, 'i'), m => `${m[1]} ${/y$/.test(m[2]) && !/[aeiou]y$/.test(m[2]) ? m[2].slice(0, -1) + 'ies' : m[2] + 's'}`, 'предметов несколько: нужно -s'],
  [/\bfor (speak|eat|read|buy|see|go|do|have|write|meet|make|get|give|take|learn|understand|improve|become|pay|talk(?= (?:to|with)\b)|be)\b(?!['’-])/i, (m, was) => /\b(?:wait|ask|word|verb|stand|short|go|look)(?:s|ed|ing)?$/i.test(was) ? '' : `to ${m[1]}`, 'о цели говорят to и глагол, без for'],
  [/\b(depends?) (?:from|of)\b/i, m => `${m[1]} on`, 'depend всегда с on'],
  [/\b(listen(?:s|ed|ing)?) (music|songs|radio|podcasts|audiobooks|him|her|them|me)\b/i, m => `${m[1]} to ${m[2]}`, 'после listen нужно to'],
  [/\b(go|goes|went|going|come|came) to home\b/i, m => `${m[1]} home`, 'с home предлог to не нужен'],
  [/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/i, m => `on ${capital(m[1])}`, 'с днями недели предлог on'],
  [/\bin (?:the )?weekends?\b/i, () => 'at the weekend', 'с weekend говорят at или on'],
  [/\b(explain|describe) (me|us|them)\b((?: (?!how|what|why|where|when|to|if|that|again|please)[a-z]+){1,4})?/i, m => m[3] ? `${m[1]}${m[3]} to ${m[2]}` : `${m[1]} to ${m[2]}`, 'explain to me: нужно to'],
  [/\b(discuss(?:ed|es|ing)?) about\b/i, m => m[1], 'после discuss предлог не нужен'],
  [/\b(I|you|we|they) feel (?:myself|yourself|ourselves|themselves) (good|bad|well|great|fine|tired|better)\b/i, m => `${m[1]} feel ${m[2]}`, 'feel здесь без myself'],
  [/\bI have (\d+|twenty|thirty|forty|fifty)([- ]\w+)? years(?: old)?\b/i, m => `I am ${m[1]}${m[2] || ''} years old`, 'возраст говорят с am, is, are'],
  [/\b(?:say|said) me\b/i, () => 'tell me', 'после tell идёт человек, после say нет'],
  [/\b(I|we|they) very (like|love|want)\b/i, m => `${m[1]} really ${m[2]}`, 'с глаголом говорят really, а не very'],
  [/\binteresting in\b/i, () => 'interested in', 'о своём интересе: interested in'],
  [/\bpeople (is|was|has)\b/i, m => `people ${{ is: 'are', was: 'were', has: 'have' }[m[1].toLowerCase()]}`, 'people – это много людей: are, were, have'],
  [/\b(I|he|she|it) were\b(?! you\b)(?= \w)/, (m, was) => /\b(?:if|wish(?:es|ed)?|as though|as if)\b[^.]*$/i.test(was) ? '' : `${m[1]} was`, 'с I, he, she, it нужно was'],
  [/\b(you|we|they) was\b/i, m => `${m[1]} were`, 'с you, we, they нужно were'],
  [/\b(you|we|they|I) is\b/i, (m, was) => /\b(?:and|who|what|how|all|thing|than|like)$/i.test(was) ? '' : `${m[1]} ${m[1] === 'I' ? 'am' : 'are'}`, 'I am, you are, we are, they are']
];
// the plain mistakes of a phrase, at most two: { said, correct, note }, each with a few words around it
function slipsIn(x) {
  const out = [];
  for (const y of String(x || '').matchAll(/([^.!?]+)([.!?]*)/g)) {
    const s = y[1], q = y[2].includes('?');
    const t = s.replace(/\s+/g, ' ').trim();
    if (!/[a-z]/i.test(t)) continue;
    for (const [re, fix, note] of SLIP_RULES) {
      const m = re.exec(t);
      if (!m) continue;
      const was = t.slice(0, m.index).trim(), now = fix(m, was, t, q);
      if (!now || now.toLowerCase() === m[0].toLowerCase()) continue;
      // the whole sentence; of a long one the part between two commas
      const end = m.index + m[0].length, long = t.split(' ').length > 16, cut = long ? Math.max(...[', ', '; ', ' but ', ' because ', ' and '].map(c => { const p = t.lastIndexOf(c, m.index - 1); return p < 0 ? 0 : p + c.length; })) : 0, stop = long ? Math.min(...[',', ';', ' but ', ' because ', ' and '].map(c => { const p = t.indexOf(c, end); return p < 0 ? t.length : p; })) : t.length, a = t.slice(cut, m.index), z = t.slice(end, stop);
      // «I go to the shop and buy…»: the second verb of the same sentence is in the past, too
      const past = /прошл/.test(typeof note === 'function' ? note(m, t) : note) ? x => x.replace(new RegExp(`\\b(and|then) ((?:I|we|they|he|she) )?(${Object.keys(PAST).join('|')})\\b`, 'gi'), (q, c, who, v) => `${c} ${who || ''}${PAST[v.toLowerCase()]}`) : x => x;
      // one mistake is told once, by the first rule that has found it
      if (out.some(y => y.at === t && y.i < m.index + m[0].length && m.index < y.i + y.bad.length)) continue;
      // the same thing once more in this sentence: «he go… and he eat»
      let right = `${a}${now.trim()}`, rest = past(z);
      for (let n = 0, y; n < 3 && (y = re.exec(rest)); n++) { const w = fix(y, `${right}${rest.slice(0, y.index)}`.trim().replace(/,? (?:and|but|or)$/i, ''), t, q); right += rest.slice(0, y.index) + (w || y[0]); rest = rest.slice(y.index + y[0].length); }
      out.push({ at: t, i: m.index, bad: m[0].trim(), good: now.trim(), said: capital(`${a}${m[0].trim()}${z}`.trim()), correct: capital(`${right}${rest}`.trim()), note: typeof note === 'function' ? note(m, t) : note });
      if (out.length > 1) return out;
    }
  }
  return out;
}
