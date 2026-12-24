'use strict';
// Small parts that the sheets (hw.js) and the pages of the student share: the voice of the device, the marks of the felt pen, the first letters
// of an answer, and the short rules that explain a mistake.

// ---------- the voice for words and sentences: the best one this device has ----------
const Say = {
  // no: this browser is known to have no voice; was: it has spoken already; fail: how many times it has kept silent
  u: null, no: false, was: false, fail: 0,
  // voices that only make jokes
  odd: /albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|kathy|eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i,
  voice() {
    const she = /female|samantha|ava\b|serena|karen|moira|tessa|martha|nicky|allison|susan|kate|stephanie|aria|jenny|sonia|libby|zira|hazel/i, f = !!teacher().f;
    const score = v => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 60 : 0) + (/google|online/i.test(v.name) ? 30 : 0) + (/^en[-_](?:gb|us)/i.test(v.lang) ? 20 : 0) + (she.test(v.name) === f ? 9 : 0) - (this.odd.test(v.name) ? 200 : 0) - (/compact|eloquence/i.test(v.voiceURI || '') ? 25 : 0);
    return speechSynthesis.getVoices().filter(v => /^en\b/i.test(v.lang.replace('_', '-'))).sort((a, b) => score(b) - score(a))[0] || null;
  },
  // true when the voice has begun; false when this browser has none
  say(x, rate = 1, end) {
    this.stop();
    return new Promise(done => {
      if (this.no || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return done(false);
      const u = this.u = new SpeechSynthesisUtterance(String(x).replace(/\s*\([^)]*\)/g, '').replace(/…/g, ' ')), v = this.voice();
      let on = false;
      // an iPhone keeps silent too when the voice has not been asked for by a tap: only what it keeps after a tap, and twice, means that it has none
      const tap = !navigator.userActivation || navigator.userActivation.isActive;
      const over = ok => { clearTimeout(t); if (!on) done(ok); on = true; }, t = setTimeout(() => { if (speechSynthesis.speaking) return over(true); if (tap && !this.was && ++this.fail > 1) this.no = true; this.stop(); over(false); }, 1600);
      if (v) u.voice = v;
      u.lang = v ? v.lang.replace('_', '-') : 'en-GB';
      // as fast as the student wants to be spoken to
      u.rate = rate * ({ slow: 0.86, fast: 1.1 }[wayOf('pace')] || 1);
      u.onstart = () => { this.was = true; over(true); };
      u.onend = () => { over(true); if (this.u === u) this.u = null; if (end) end(); };
      u.onerror = e => { over(/interrupted|canceled/.test(e.error)); if (end) end(); };
      try { speechSynthesis.speak(u); } catch { over(false); }
    });
  },
  stop() { this.u = null; try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch {} }
};
if (window.speechSynthesis) try { speechSynthesis.getVoices(); } catch {}
const sayBtn = (x, cls = '') => `<button class="ib spk ${cls}" type="button" data-act="say" data-v="${esc(x)}" aria-label="Прослушать: ${esc(x)}">${IC.vol}</button>`;
// the loudspeaker never stands alone on a line: it goes with the last word
const sayLine = (x, more = '') => { const h = esc(x), i = h.lastIndexOf(' ') + 1; return `${h.slice(0, i)}<span class="nb">${h.slice(i)}${sayBtn(x)}${more}</span>`; };

// two more marks of the felt pen: a word or a letter is missing here
Object.assign(Pen.kinds, {
  ins: (b, r) => [[`M${(b.x - 6 + r()).toFixed(1)} ${(b.y + b.h * 1.08).toFixed(1)}L${b.x.toFixed(1)} ${(b.y + b.h * 0.86).toFixed(1)}L${(b.x + 6 + r()).toFixed(1)} ${(b.y + b.h * 1.1).toFixed(1)}`, 2.4]],
  gap: (b, r) => Pen.kinds.ins({ ...b, x: b.x + b.w / 2 }, r),
  end: (b, r) => Pen.kinds.ins({ ...b, x: b.x + 3 }, r)
});

// ---------- small parts ----------
const mixUp = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// first letters of a sentence: "I w___ t_ t__ p___"
const bones = x => String(x).replace(/[\p{L}\p{N}'’]+/gu, w => w.length < 2 ? w : w[0] + '_'.repeat(w.length - 1));
// a sentence with its word under the marker, or with a gap in its place
function withWord(x, en, gap) {
  const m = wordPlace(x, en), a = m && m.index + m[1].length;
  return m ? `${esc(x.slice(0, a))}${gap ? '<i class="hq-gap"></i>' : `<span class="mrk" data-m="hl">${esc(m[2])}</span>`}${esc(x.slice(m.index + m[0].length))}` : gap ? '' : esc(x);
}
// The rhythm of a phrase as a wave. It is made of the letters, so the same phrase always looks the same
const waveOf = (x, n = 34) => Array.from({ length: n }, (_, i) => { const c = String(x).charCodeAt(Math.floor(i / n * String(x).length)) || 97, k = Math.abs(Math.sin(c * 12.9898 + i * 4.137)), e = Math.sin((i + 0.5) / n * Math.PI); return (0.16 + 0.84 * k * (0.35 + 0.65 * e)) * (/\s/.test(String.fromCharCode(c)) ? 0.3 : 1); });

// ---------- why it is so ----------
// what the sentence is built with, said without its words
const IRREG = 'went|gone|did|done|was|were|been|had|made|took|taken|came|saw|seen|got|gave|given|told|said|thought|bought|brought|caught|left|lost|met|paid|put|ran|sent|slept|spoke|spoken|spent|stood|swam|won|wrote|written|ate|eaten|drank|drove|driven|flew|flown|forgot|forgotten|knew|known|began|begun|broke|broken|chose|chosen|fell|fallen|felt|found|heard|held|kept|read|sat|sold|taught|understood|wore|worn|built|cut|cost|hit|let|grew|grown|threw|thrown|woke|woken';
const TIPS = [
  [/^(?:\w+ )?did(?:n't| not)?\b[^.!]*\?/i, 'Вопрос о прошлом: did, потом тот, кто делал, и глагол в первой форме.'],
  [/\bdid(?:n't| not)\b/i, 'Отрицание в прошлом: didn’t и глагол в первой форме.'],
  [/\b(?:have|has|'ve|'s) (?:\w+ )?(?:been )\w+ing\b/i, 'Действие началось раньше и ещё идёт: have или has, been и глагол с -ing.'],
  [new RegExp(`\\b(?:have|has|haven't|hasn't|'ve)\\b (?:\\w+ )?(?:\\w+ed|${IRREG})\\b`, 'i'), 'Важен результат к этому моменту: have или has и третья форма глагола.'],
  [/\b(?:was|were)\b (?:\w+ )?\w+ing\b/i, 'Действие шло в тот момент: was или were и глагол с -ing.'],
  [/\bgoing to\b/i, 'Планы: am, is или are, потом going to и глагол.'],
  [/\b(?:am|is|are|'m|'re|'s|isn't|aren't)\b (?:\w+ )?(?!(?:thing|morning|evening|interesting|boring|amazing)\b)\w+ing\b/i, 'Действие идёт сейчас: am, is или are и глагол с -ing.'],
  [/\bif\b.*\bwould\b|\bwould\b.*\bif\b/i, 'Условие не о реальном: после if прошедшее время, в другой части would и глагол.'],
  [/\bif\b.*\b(?:will|'ll)\b|\b(?:will|'ll)\b.*\bif\b/i, 'После if нужно настоящее время, will остаётся в другой части.'],
  [/\b(?:will|won't|'ll)\b/i, 'О будущем: will и сразу глагол, без to.'],
  [/\b(?:can|can't|could|should|must|may|might)\b/i, 'После такого слова глагол стоит в первой форме, без to.'],
  [/\bthere (?:is|are|was|were)\b/i, 'Начни с there: так говорят, что где-то есть.'],
  [/\b(?:more|less|\w+er) (?:\w+ )?than\b/i, 'Сравнение: короткое слово с -er, длинное с more, потом than.'],
  [/^(?:\w+ )?does(?:n't| not)?\b[^.!]*\?/i, 'Вопрос о привычке: does, потом he, she или it и глагол без -s.'],
  [/\bdoes(?:n't| not)\b/i, 'После he, she, it отрицание с doesn’t, глагол без -s.'],
  [/^(?:\w+ )?do\b[^.!]*\?/i, 'Вопрос о привычке: do, потом тот, кто делает, и глагол.'],
  [/\bdo(?:n't| not)\b/i, 'Отрицание о привычке: don’t и глагол.'],
  [/\b(?:was|were)\b/i, 'О прошлом: was для одного, were для you, we, they.'],
  [new RegExp(`\\b(?:\\w{2,}ed|${IRREG})\\b`, 'i'), 'Действие уже закончилось: глагол нужен в прошедшем времени.'],
  [/^(?:he|she|it|[A-Z][a-z]+) (?:\w+ly )?(?!is\b|was\b|has\b)\w+s\b/, 'После he, she, it глагол получает -s.'],
  [/\b(?:am|is|are|'m|'re)\b/i, 'Не потеряй am, is или are: по-русски этого слова не видно.']
];
const tipFor = en => (TIPS.find(([re]) => re.test(en)) || [0, 'Порядок слов: кто, что делает, кого или что, где, когда.'])[1];
