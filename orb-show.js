'use strict';
// What the light of the teacher does during a lesson: nearly always it is the ball it has always been. It changes for a moment when something
// has happened, and then it is a ball again; nothing here goes round by itself. Only the private version of the page asks for this file.
// Three reasons, in this order: a thing the teacher has just named, a mark or the beginning and the end of the lesson, the tone the teacher
// has chosen. While the student speaks it is always a ball, and so it is under an open card, where only the edge of it is seen
const Show = (() => {
  // what the word is called in English; "!" means it may be another word as well ("book a room"), so it needs "a", "the", "my" before it
  const EN = {
    plane: 'plane planes airplane airport', house: 'house houses', cat: 'cat cats kitten', fish: '!fish', butterfly: 'butterfly butterflies', rocket: 'rocket', ghost: 'ghost ghosts', whale: 'whale whales',
    planet: 'planet planets', sun: 'sun', moon: 'moon', star: '!star stars', cloud: 'cloud clouds', bolt: 'lightning', umbrella: 'umbrella rain', snow: 'snow winter', tree: 'tree trees', gift: '!gift gifts !present presents birthday',
    crown: 'crown', gem: 'diamond diamonds', ring: '!ring rings', cup: 'cup cups coffee tea', note: 'music !song songs', bulb: 'bulb', book: '!book books', glass: '!glass glasses', apple: 'apple apples', mushroom: 'mushroom mushrooms',
    flower: 'flower flowers', paw: 'dog dogs puppy', donut: 'donut donuts', heart: 'heart'
  };
  const RU = [
    ['plane', /^(самол[её]т|аэропорт)/], ['house', /^дом(ик\S*)?$/], ['cat', /^(кот(а|у|ом|ы|ов)?|кошк\S*|кот[её]н\S*)$/], ['fish', /^рыб(а|у|ы|ой|к\S*)$/], ['butterfly', /^бабоч/], ['rocket', /^ракет(а|у|ы|ой)$/], ['ghost', /^привидени/],
    ['whale', /^кит(а|у|ы|ов)?$/], ['planet', /^планет/], ['sun', /^солнц/], ['moon', /^лун(а|ы|у|ой)$/], ['star', /^зв[её]зд/], ['cloud', /^облак/], ['bolt', /^молни/], ['umbrella', /^(зонт|дожд)/], ['snow', /^(снег|зим(а|ы|у|ой)$)/],
    ['tree', /^дерев(о|а|у|ом|ья|ьев)$/], ['gift', /^подар(ок|к)/], ['crown', /^корон(а|у|ы|ой)$/], ['gem', /^(бриллиант|алмаз)/], ['ring', /^кольц/], ['cup', /^(чашк\S*|кофе|чай|чая|чаю)$/], ['note', /^(музык(а|у|ой|и)|песн\S*)$/], ['bulb', /^лампочк/],
    ['book', /^книг/], ['apple', /^яблок/], ['mushroom', /^гриб/], ['flower', /^цвет(ок|к\S+|ы)$/], ['paw', /^(собак|щен)/], ['donut', /^пончик/], ['heart', /^сердц/]
  ];
  const OF = new Map(), OWN = new Set('a an the my your his her our their this that one some any new old big little small nice good beautiful favourite favorite'.split(' '));
  for (const [k, l] of Object.entries(EN)) for (const w of l.split(' ')) OF.set(w.replace('!', ''), [k, w[0] === '!']);
  const bare = x => String(x || '').toLowerCase().replace(/’/g, "'").replace(/[^a-zа-яё'-]/g, '').replace(/'s$/, '');
  function thing(ws, i) {
    const w = bare(ws[i].x), e = OF.get(w);
    if (e) return e[1] && !(i && OWN.has(bare(ws[i - 1].x))) ? '' : e[0];
    if (!/^[а-яё]/.test(w)) return '';
    const r = RU.find(x => x[1].test(w));
    return r ? r[0] : '';
  }
  // the tone the teacher has put before the sentence (the server sends it), or the first words that say it plainly
  const TONE = { happy: ['joy', 2.4], playful: ['sly', 2.6], curious: ['curious', 3], surprised: ['wow', 2.2], excited: ['dance', 3], sympathetic: ['sad', 2.6] };
  const AWE = /^(?:wow|no way|oh wow|really|seriously|ого|ничего себе|вот это да|да ладно)(?=[\s,.!?…]|$)/i;
  const GLAD = [['joy', 2.4], ['proud', 2.6], ['yes', 0], ['laugh', 2.2], ['jump', 0]];
  // seconds: a thing stays, the same thing does not come again, between two things, between two tones
  const STAY = 2.6, AGAIN = 90, APART = 7, RARE = 18;
  const st = L => L.show || (L.show = { t: null, n: 0, was: {}, thing: -1e9, tone: -1e9, till: 0, idle: 0, waits: 0, glad: 0, awe: 0, soft: false, k: -1, hello: false, bye: false });
  const free = (L, mode) => mode !== 'hear' && mode !== 'off' && !L.ended && L.orb && L.orb.ok && !L.orb.plain() && !calmMotion() && (document.querySelector('.call') || { dataset: { card: 'true' } }).dataset.card !== 'true';
  const play = (L, name, sec, now) => { const s = st(L); s.till = now + (sec || 2) * 1000; L.orb.mood(name, sec); };
  return {
    thing,
    // an answer has been marked
    mark(L, k) { if (k === 'ok') st(L).glad = Date.now() + 6000; },
    // at: the second of the turn that is heard now; mode: whose turn it is
    tick(L, t, at, mode, now) {
      const s = st(L), can = free(L, mode);
      if (!can) { if (now < s.till && L.orb && L.orb.ok) { s.till = 0; L.orb.mood(''); } if (mode !== 'idle') s.idle = 0; if (mode === 'hear') s.waits = 0; if (t !== s.t) { s.t = t; s.n = 0; } return; }
      if (mode === 'talk' && t && t.words) {
        if (t !== s.t) { s.t = t; s.n = 0; s.waits = 0; s.toned = ''; }
        s.idle = 0;
        // it has looked about long enough: the teacher speaks
        if (s.soft) { s.soft = false; if (now < s.till) { s.till = 0; L.orb.mood(''); } }
        // the body is made ready while the word is still on its way
        for (let i = s.n; i < t.words.length && i < s.n + 12; i++) { const w = t.words[i]; if (w.show === undefined && i < t.words.length - 1) { w.show = thing(t.words, i); if (w.show && now - (s.was[w.show] || -1e9) > AGAIN * 1000 && typeof OrbForms !== 'undefined') L.orb.prog(w.show); } }
        while (s.n < t.words.length && t.words[s.n].t <= at + 0.28) {
          const i = s.n++, w = t.words[i], k = w.show === undefined ? w.show = thing(t.words, i) : w.show;
          if ((!i || /[.!?…]$/.test(t.words[i - 1].x)) && AWE.test(t.words.slice(i, i + 3).map(w => w.x).join(' '))) s.awe = now + 1500;
          if (k && now - (s.was[k] || -1e9) > AGAIN * 1000 && now - s.thing > APART * 1000) { s.was[k] = s.thing = now; play(L, k, STAY, now); }
        }
        if (now < s.till) return;
        if (!s.hello && at > 0.15) { s.hello = true; return play(L, 'joy', 2.4, now); }
        if (L.finishing && !s.bye && at > 0.4) { s.bye = true; return play(L, 'heart', 3.2, now); }
        if (s.glad > now) { s.glad = 0; let k = Math.floor(Math.random() * (GLAD.length - 1)); if (k >= s.k) k++; s.k = k; return play(L, ...GLAD[k], now); }
        const own = t.tone && t.tone !== s.toned, m = own ? TONE[t.tone] : s.awe > now ? TONE.surprised : null;
        if (own || m) { s.toned = t.tone || ''; s.awe = 0; if (m && now - s.tone > RARE * 1000) { s.tone = now; play(L, ...m, now); } }
        return;
      }
      if (now < s.till) return;
      if (s.glad > now) { s.glad = 0; return play(L, 'joy', 2.2, now); }
      // the student thinks: it looks about once, after a long while it winks, and then it simply waits
      if (mode !== 'idle') return void (s.idle = 0);
      if (!s.idle) s.idle = now;
      const wait = now - s.idle;
      if (s.waits === 0 && wait > 7000) { s.waits = 1; s.soft = true; play(L, 'curious', 4.4, now); } else if (s.waits === 1 && wait > 20000) { s.waits = 2; play(L, 'wink', 0, now); }
    }
  };
})();
