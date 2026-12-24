'use strict';
// What the student has answered: which of the options it was, whether a sentence says the same as the right one, and
// when the student means that they were heard wrong.

// words compared as said: contractions open up, punctuation goes
const cmpNorm = x => norm(String(x || '').replace(/[’`]/g, "'").replace(/\b(can)'t\b/gi, '$1 not').replace(/\bwon't\b/gi, 'will not').replace(/n't\b/gi, ' not').replace(/'m\b/gi, ' am').replace(/'re\b/gi, ' are').replace(/'ve\b/gi, ' have').replace(/'ll\b/gi, ' will').replace(/'d\b/gi, ' would').replace(/'s\b/gi, ' is'));
function sameAnswer(said, right) {
  const a = cmpNorm(said).split(' ').filter(Boolean), b = cmpNorm(right).split(' ').filter(Boolean);
  if (!a.length || !b.length) return false;
  const pool = a.slice();
  let hit = 0;
  for (const w of b) { const i = pool.indexOf(w); if (i >= 0) { hit++; pool.splice(i, 1); } }
  return hit / b.length >= 0.85 && hit / a.length >= 0.7;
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
  return hit.sort((a, b) => a - b);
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
