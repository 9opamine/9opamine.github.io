'use strict';
// The pages of a student after signing in: today, the plan, the homework, the words, the profile. One frame for all of them. On every page the
// living light says one thing and has one button, and beside it, or under it on a phone, stands one plain list of rows. From page
// to page the light goes to its new place, the words change one after another, the rows come from behind their lines.

// how long a title is, so how large it can be: 1 is the largest
const longOf = x => { const n = x.replace(/[|\u00ad]/g, ' ').trim().length; return n < 15 ? 1 : n < 27 ? 2 : n < 45 ? 3 : 4; };

// words go and come one after another ("Per Word Crossfade" of SmoothUI, MIT, see LICENSES.md)
// z: how long the new title is, its size goes by that; the old words go in the size they had
function swapText(el, x, still = false, z = null) {
  x = String(x);
  if (!el || el._x === x) return;
  // «|» ends a line, and what stands after it is strong
  const words = (x, calm) => { const s = document.createElement('span'); let n = 0; s.className = 'sx' + (calm ? ' still' : ''); s.innerHTML = hang(x).split('|').map((l, k) => l && l.split(' ').filter(Boolean).map(w => `<i${k ? ' class="b"' : ''} style="--w:${n++}">${esc(w)}</i>`).join(' ')).filter(Boolean).join(' <br>'); return s; };
  // the words that have come with the page go in the same way
  if (el.firstChild && !el.querySelector('.sx')) { el._x = el.textContent; if (el._x === x) return; el.replaceChildren(words(el._x, true)); }
  const was = el.querySelector('.sx:not(.go)'), calm = still || el._x == null || calmMotion(), s = words(x, calm);
  el._x = x;
  for (const o of el.querySelectorAll('.sx.go')) o.remove();
  const at = was && !calm ? [...was.children].map(i => [i, i.textContent, i.getBoundingClientRect()]) : [];
  const wide = was && !calm ? Math.ceil(was.getBoundingClientRect().width) + 1 : 0, c = wide && z != null ? getComputedStyle(el) : null, size = c ? `;font-size:${c.fontSize};line-height:${c.lineHeight};letter-spacing:${c.letterSpacing}` : '';
  if (z != null) el.dataset.z = z;
  if (wide) { was.classList.add('go'); was.classList.remove('still'); was.setAttribute('aria-hidden', 'true'); setTimeout(() => was.remove(), 300); } else if (was) was.remove();
  el.append(s);
  // the old words keep their lines and their place, however large the new ones are
  if (wide && at.length) {
    was.style.cssText = `left:0;right:auto;top:0;width:${wide}px${size}`;
    const a = at[0][2], b = was.firstElementChild.getBoundingClientRect();
    was.style.left = a.left - b.left + 'px';
    was.style.top = a.top - b.top + 'px';
  }
  // the same word at the same place does not move at all
  for (const i of at.length ? s.children : []) {
    const r = i.getBoundingClientRect(), o = at.find(([, t, b]) => t === i.textContent && Math.abs(b.left - r.left) < 1.5 && Math.abs(b.top - r.top) < 1.5);
    if (o) { i.style.animation = 'none'; o[0].style.visibility = 'hidden'; }
  }
}

// the marks of the first talk (Lucide, ISC, see LICENSES.md): the goals, what to work on, what the student likes
const SIGNS = Object.fromEntries(Object.entries({
  c: '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/>',
  w: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  t: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2"/>',
  m: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  s: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  talk: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  hear: '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
  gram: '<path d="m20 15-5.5 5.5L12 18"/><path d="m4 16 6-12 5.115 10.23"/><path d="M6 12h8"/>',
  word: '<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  write: '<path d="M13 21h8"/><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  level: '<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',
  time: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
  film: '<path d="m12.296 3.464 3.02 3.956"/><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m6.18 5.276 3.1 3.899"/>',
  music: '<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/>',
  sport: '<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z"/><path d="m2.5 21.5 1.4-1.4"/><path d="m20.1 3.9 1.4-1.4"/><path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z"/><path d="m9.6 14.4 4.8-4.8"/>',
  tech: '<path d="M12 20v2"/><path d="M12 2v2"/><path d="M17 20v2"/><path d="M17 2v2"/><path d="M2 12h2"/><path d="M2 17h2"/><path d="M2 7h2"/><path d="M20 12h2"/><path d="M20 17h2"/><path d="M20 7h2"/><path d="M7 20v2"/><path d="M7 2v2"/><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1"/>',
  games: '<line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5"/>',
  books: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
  food: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7"/>',
  trip: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
  biz: '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  science: '<path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2"/><path d="M6.453 15h11.094"/><path d="M8.5 2h7"/>',
  art: '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
  mind: '<path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294"/><path d="M17.996 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.465"/><path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/>',
  nature: '<path d="M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"/><path d="M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"/>',
  auto: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  style: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/>',
  history: '<path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>',
  find: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.9-3.9"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  trash: '<path d="M10 11v6M14 11v6M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
}).map(([k, v]) => [k, sv(v, 'stroke-width="1.7"')]));
const SECT = [
  ['today', 'Сегодня', sv('<path d="M4 10.5v3M8 7v10M12 4v16M16 7.5v9M20 10.5v3"/>')],
  ['plan', 'План', sv('<path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20"/><path d="M4.6 6.5h.01M4.6 12h.01M4.6 17.5h.01" stroke-width="3"/>')],
  ['work', 'Задания', IC.tasks],
  ['words', 'Словарь', IC.book],
  ['stat', 'Статистика', sv('<path d="M4 20.5h16"/><path d="M6.5 16.5v-5M12 16.5v-13M17.5 16.5V8" stroke-width="2.6"/>')],
  ['me', 'Профиль', SIGNS.user]
];
// «Практика» (way.js) is not for everybody yet: its place in the menu comes only to a browser in which #way has been opened. On a phone
// there are five places: the statistics give theirs away
const wayOn = () => { if (!SECT.some(x => x[0] === 'way')) SECT.splice(2, 0, ['way', 'Практика', sv('<circle cx="6" cy="19" r="2.6"/><circle cx="18" cy="5" r="2.6"/><path d="M8.6 19h7.2a3.5 3.5 0 0 0 0-7H8.2a3.5 3.5 0 0 1 0-7h7.2"/>')]); }, barOf = () => SECT.filter(x => x[0] !== 'me' && (x[0] !== 'stat' || SECT.length < 7));
if (store.get('wayon', false)) wayOn();
const whenOf = at => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5); return d <= 0 ? 'Сегодня' : d === 1 ? 'Вчера' : fmtDate(at); };
const minOf = n => `${n} ${nWord(n, 'минута', 'минуты', 'минут')}`;
// the parts of a homework, as every screen calls them
const HWK = { gap: 'Верное слово', pairs: 'Пары', words: 'Слова', tf: 'Верно или нет', ear: 'Диктант', story: 'История', form: 'Нужная форма', spot: 'Найди ошибку', fix: 'Свои ошибки', build: 'Порядок слов', trans: 'Перевод', heard: 'Что звучит', mean: 'Смысл фразы', miss: 'Пропавшее слово', text: 'Свой текст', talk: 'Рассказ вслух' };

// ---------- the picture of a student ----------
// Their own photo, or one of ours: a sign on a colour, c1…c99, nine colours with eleven signs each. The first sign is the first letter of the
// name. On the page of the profile the light takes these colours, and the sign floats in it, made of glass
const TINTS = [
  ['Синий', '#b4e4ff', '#55a4ff', '#2a5df0', '#6fcbff'], ['Лазурный', '#a8f5e6', '#3fd0d8', '#1c9fe6', '#2f74ff'], ['Зелёный', '#d0f7ac', '#5edb8c', '#16b57a', '#0c9aa6'],
  ['Янтарный', '#ffeda6', '#ffc64f', '#ff9a3c', '#ff6d62'], ['Коралловый', '#ffd9b3', '#ff9a68', '#ff5f5c', '#f7448f'], ['Розовый', '#ffd1e8', '#ff8dbd', '#f0559f', '#a95cff'],
  ['Фиолетовый', '#e2cfff', '#a983ff', '#7a53f2', '#4a5cff'], ['Вишнёвый', '#ffbfae', '#f7626f', '#c92a63', '#7a2ba8'], ['Графитовый', '#d4d9e4', '#8d97ab', '#555e74', '#323a4e']
];
// [name, what is filled, how thick its edge is, what is a line, how thick the line is]
const HEADS = [
  ['Буква', 'M12 4.6a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 1 0 0-7.4ZM5 19c0-3.4 3-5.2 7-5.2s7 1.8 7 5.2Z', 1.2],
  ['Звезда', 'M12 4.7 14.41 9.38 19.61 10.23 15.9 13.97 16.7 19.17 12 16.8 7.3 19.17 8.1 13.97 4.39 10.23 9.59 9.38Z', 2.6],
  ['Сердце', 'M12 18.9C7.4 15.6 4.9 12.7 4.9 9.7c0-2.2 1.6-3.8 3.6-3.8 1.5 0 2.8.9 3.5 2.5.7-1.6 2-2.5 3.5-2.5 2 0 3.6 1.6 3.6 3.8 0 3-2.5 5.9-7.1 9.2Z', 1.8],
  ['Луна', 'M19.3 14.6A8 8 0 1 1 9.9 4.5a6.6 6.6 0 0 0 9.4 10.1Z', 1.6],
  ['Солнце', 'M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 1 0 0-9.2Z', 0, Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, at = r => `${(12 + Math.cos(a) * r).toFixed(2)} ${(12 + Math.sin(a) * r).toFixed(2)}`; return `M${at(7.6)}L${at(9.5)}`; }).join(''), 2.3],
  ['Цветок', Array.from({ length: 5 }, (_, i) => { const a = i * 72, r = a * Math.PI / 180, at = d => `${(12 + Math.sin(r) * d).toFixed(2)} ${(12 - Math.cos(r) * d).toFixed(2)}`; return `M${at(1.7)}A2.95 3.95 ${a} 1 1 ${at(9.6)}A2.95 3.95 ${a} 1 1 ${at(1.7)}Z`; }).join(''), 0],
  ['Молния', 'M13 4 6.4 13.2h4.9L10.6 20l6.9-9.6h-5z', 1.9],
  ['Лист', 'M5 19C3.4 9.9 9.3 4.7 19.3 5 19.6 14.6 14.4 20.4 5 19ZM7.2 17.7l8-8-.9-.9-8 8z', 1],
  ['Волна', '', 0, 'M4 7.9c1.9-2.5 3.8-2.5 5.4-.9s3.4 1.6 5.2 0 3.6-1.5 5.4.6M4 12.9c1.9-2.5 3.8-2.5 5.4-.9s3.4 1.6 5.2 0 3.6-1.5 5.4.6M4 17.9c1.9-2.5 3.8-2.5 5.4-.9s3.4 1.6 5.2 0 3.6-1.5 5.4.6', 2.4],
  ['Нота', 'M7 14.6a3.1 2.6 0 1 0 0 5.2 3.1 2.6 0 1 0 0-5.2ZM16 12.7a3.1 2.6 0 1 0 0 5.2 3.1 2.6 0 1 0 0-5.2Z', 0, 'M9.3 17V6.6l9-1.9v10.4', 2.2],
  ['Кот', 'M5.3 5.2 9 7.6a11 11 0 0 1 6 0l3.7-2.4v8.3c0 3.5-2.9 5.8-6.7 5.8s-6.7-2.3-6.7-5.8ZM8.1 12.6a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0ZM13.4 12.6a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0Z', 1.2],
  // somebody without a face: the shoulders go down under the edge of the circle
  ['Силуэт', 'M12 5a4.1 4.1 0 1 0 0 8.2A4.1 4.1 0 1 0 12 5ZM12 15c-4.9 0-8.6 2.9-9.2 7.2-.2 1.6.2 2.8 1.2 2.8h16c1 0 1.4-1.2 1.2-2.8C20.6 17.9 16.9 15 12 15Z', 0]
];
const Ava = {
  // the silhouette came later than the others: its numbers stand after theirs, c100 to c108
  MAN: 11,
  // what is chosen: { pic } or { c, s } the colour and the sign
  of(v = S.ava) { if (/^data:image\/(?:webp|jpeg|png);base64,[\w+/=]+$/.test(v)) return { pic: v }; const m = /^c([1-9]\d?|10[0-8])$/.exec(v), n = m ? m[1] - 1 : 0; return n > 98 ? { c: n - 99, s: this.MAN } : { c: Math.floor(n / this.MAN), s: n % this.MAN }; },
  id: (c, s) => 'c' + (s === Ava.MAN ? 100 + c : c * Ava.MAN + s + 1),
  // a letter and a silhouette stay flat, the other signs are made of glass on the card
  plain: a => !a.s || a.s === Ava.MAN,
  letter: () => S.name ? [...S.name][0].toUpperCase() : '',
  tint: c => TINTS[c].slice(1).map((x, i) => `--${'abcd'[i]}:${x}`).join(';'),
  sign(s) { if (!s && !S.name) s = this.MAN; const [, f, w, l, z] = HEADS[s]; return !s ? `<b>${esc(this.letter())}</b>` : `<svg${s === this.MAN ? ' class="av-m"' : ''} viewBox="0 0 24 24" aria-hidden="true">${f ? `<path fill-rule="evenodd" stroke-width="${w}" d="${f}"/>` : ''}${l ? `<path class="l" stroke-width="${z}" d="${l}"/>` : ''}</svg>`; },
  html(v) { const a = this.of(v); return a.pic ? `<i class="av"><img src="${a.pic}" alt="" draggable="false"></i>` : `<i class="av" style="${this.tint(a.c)}">${this.sign(a.s)}</i>`; },
  // the same sign for the light: its name, and what draws it round the middle
  glass(a) {
    const { s } = a, [, f, w, l, z] = HEADS[s];
    return ['c' + s, c => {
      c.scale(7, 7); c.translate(-12, -12); c.lineJoin = c.lineCap = 'round';
      if (f) { const p = new Path2D(f); c.fill(p, 'evenodd'); if (w) { c.lineWidth = w; c.stroke(p); } }
      if (l) { c.lineWidth = z; c.stroke(new Path2D(l)); }
    }, ''];
  }
};

// ---------- parts ----------
// Every page is made of the same rows: the name on the left, how it stands on the right, both on one line down the whole page.
// A row opens in its place, or holds a field, or leads on
const rowHTML = (k, name, val, body, cls = '') => `<li class="ro-r ${cls}" data-k="${k}"><button class="ro-b" type="button" data-act="row" aria-expanded="false"><b>${name}</b><span>${val}</span></button><div class="pr-o" data-shut="1" inert><div><div class="ro-o">${body}</div></div></div></li>`;
const leadHTML = (k, name, val, act, v = '') => `<li class="ro-r" data-k="${k}"><button class="ro-b" type="button" data-act="${act}"${v ? ` data-v="${v}"` : ''}><b>${name}</b><span>${val}</span></button></li>`;
// a choice is a line of words: what is chosen is dark, the rest is pale
const pickHTML = (act, name, items, on) => `<div class="pk" role="group" aria-label="${name}">${items.map(([v, x]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${[].concat(on || '').includes(v)}">${x}</button>`).join('')}</div>`;
const pickSet = (el, on) => { if (el) for (const b of el.children) b.setAttribute('aria-pressed', String([].concat(on || '').includes(b.dataset.v))); };
// A ring of as many parts as there are tasks, the done ones are dark: so many from the beginning, or those that are named. twin: one
// half of them goes down the left side and the other one down the right, as the rows beside the ring do
const partsHTML = (n, done, twin) => {
  const hf = Math.ceil(n / 2), at = d => { const r = (d - 90) * Math.PI / 180; return `${(94 * Math.cos(r)).toFixed(2)} ${(94 * Math.sin(r)).toFixed(2)}`; };
  return `<svg class="td-o" viewBox="-100 -100 200 200" aria-hidden="true">${Array.from({ length: n }, (_, i) => {
    const two = twin && n > 1, a = two ? 180 / (i < hf ? hf : n - hf) : 360 / n, from = !two ? i * a : i < hf ? 360 - (i + 1) * a : (i - hf) * a, g = n > 1 ? Math.min(two ? 9 : 12, a * 0.3) : 0;
    return `<path d="M${at(from + g / 2)}A94 94 0 ${a - g > 180 ? 1 : 0} 1 ${at(from + a - g / 2 - (n > 1 ? 0 : 0.01))}" style="--n:${i}"${(Array.isArray(done) ? done[i] : i < done) ? ' class="on"' : ''}/>`;
  }).join('')}</svg>`;
};

// words that stand do not come once more when their place in the page changes
const holdWords = el => { for (const x of el.querySelectorAll('.sx:not(.go)')) x.classList.add('still'); return el; };

// ---------- the homework ----------
// The tasks of the last lesson are a list as the plan is one, and the light lies on the one that comes next: another one is touched, and
// it begins from there. When all of them are done, the mistakes stand over them. The homeworks of earlier lessons are such a list too
// a record without its list of parts (cut off on the way) is as good as none
const workSum = r => r && r.hwk && r.hwk.sum && r.hwk.sum.list ? r.hwk.sum : null;
// of one task: [id, done, answers given, answers in all, right at once, minutes]; an older one knows only the first two
const workRow = ([id, done, n = 0, all = 0, ok = 0, min = 0]) => ({ id, name: HWK[id] || '', done: !!done, n, all, ok, one: id === 'text' || id === 'talk', min });
const percent = (a, b) => `${Math.round(b ? a / b * 100 : 0)}\u00a0%`;
// what the lines of a task are called
const HWN = { pairs: ['пара', 'пары', 'пар'], words: ['слово', 'слова', 'слов'], ear: ['запись', 'записи', 'записей'], heard: ['запись', 'записи', 'записей'], story: ['пропуск', 'пропуска', 'пропусков'], tf: ['утверждение', 'утверждения', 'утверждений'] };
const linesOf = (id, n) => `${n}\u00a0${nWord(n, ...(HWN[id] || ['фраза', 'фразы', 'фраз']))}`;
const Tasks = {
  s: 'now', key: '',
  get list() { return S.history.filter(h => !h.trial && (h.homework || h.hwk || h.min >= 5)); },
  // is there one to be done
  get due() { const r = lastWork(), s = workSum(r); return !!r && !(s && s.done === s.parts); },
  subs() { return this.list.length > 1 ? [['now', 'Сейчас'], ['past', 'Прошлые']] : []; },
  get at() { return this.s; },
  start(sub) { this.s = sub === 'past' && this.list.length > 1 ? 'past' : 'now'; const L = this.rows(); this.key = (L.find(x => !x.ok) || L[0] || {}).key || ''; },
  // the rows of the open part: { key, mark, t, val, ok, h: what the light says, a, go: what the button says, act, v }
  rows() {
    if (this.s === 'past') return this.list.slice(1).map(r => this.old(r));
    const r = lastWork(), s = workSum(r);
    if (!r) return [];
    // it is put together when it is opened for the first time
    if (!s) return [{ key: 'all', t: esc(nameOf(r)), val: '', h: 'Домашнее|задание', a: 'Соберём его по\u00a0твоему уроку', go: 'Начать', act: 'hw', v: '' }];
    const L = s.list.map(workRow).map((x, i) => ({
      key: x.id, mark: x.done ? IC.check : i + 1, t: x.name, ok: x.done, val: x.done ? x.one || !x.all ? 'готово' : `${x.ok} из\u00a0${x.all}` : x.n ? `осталось ${x.all - x.n}` : x.min ? minOf(x.min) : '',
      h: x.id === 'text' ? 'Напиши|о\u00a0себе' : x.id === 'talk' ? 'Расскажи|вслух' : x.done ? x.all ? `|${x.ok}\u00a0из\u00a0${x.all}` : '|Готово' : x.n ? `Осталось|${linesOf(x.id, x.all - x.n)}` : `|${x.all ? linesOf(x.id, x.all) : x.name}`,
      a: x.done ? x.one || !x.all ? 'Задание выполнено' : 'Верно с\u00a0первого раза' : `К\u00a0уроку «${esc(nameOf(r))}»`,
      go: x.done ? 'Посмотреть' : x.n ? 'Продолжить' : 'Начать', soft: x.done, act: 'hw', v: x.id
    }));
    if (s.done === s.parts) L.unshift({ key: 'end', mark: SIGNS.level, t: 'Итог', val: s.all ? percent(s.ok, s.all) : '', h: s.all ? `|${s.ok}\u00a0из\u00a0${s.all}` : '|Всё готово', a: 'Верно с\u00a0первого раза', go: 'К\u00a0разбору', act: 'hw', v: 'end', mood: 'done' });
    return L;
  },
  old(r) {
    const s = workSum(r), end = s && s.done === s.parts, val = end ? s.all ? percent(s.ok, s.all) : 'готово' : s && s.begun ? `${s.done} из\u00a0${s.parts}` : 'не\u00a0начато';
    return { key: 'h' + r.at, t: esc(nameOf(r)), val, ok: true, h: end && s.all ? `|${s.ok}\u00a0из\u00a0${s.all}` : end ? '|Всё готово' : s && s.begun ? `Осталось|${s.parts - s.done}\u00a0${nWord(s.parts - s.done, 'задание', 'задания', 'заданий')}` : 'Ещё|не\u00a0начато', a: end && s.all ? 'Верно с\u00a0первого раза' : whenOf(r.at), go: end ? 'К\u00a0разбору' : s && s.begun ? 'Продолжить' : 'Начать', act: 'work', v: String(r.at), mood: end ? 'done' : '' };
  },
  light() {
    const x = this.rows().find(x => x.key === this.key);
    if (!x) return { h: 'Задания|после урока', a: 'Преподаватель соберёт их по\u00a0твоим ошибкам и\u00a0новым словам', show: 'glass', mood: 'work', full: true, b: [{ x: 'Начать урок', act: 'start' }] };
    return { h: x.h, a: x.a, show: Cab.wide ? 'glass' : 'none', mood: x.mood || 'work', b: [{ x: x.go, act: x.act, v: x.v, soft: !!x.soft }] };
  },
  html() {
    const L = this.rows();
    return L.length ? `<ol class="ro ro-p" id="ro" style="--nr:${Math.max(11, Math.min(15, L.length))}">${Cab.wide ? '<i class="ro-h" aria-hidden="true"></i><i class="ro-l" aria-hidden="true"></i>' : ''}${L.map(x => this.row(x)).join('')}</ol>` : '';
  },
  row(x) { const on = x.key === this.key; return `<li class="ro-r${x.ok && x.mark ? ' ok' : ''}${on ? ' on' : ''}" data-k="${x.key}"><button class="ro-b" type="button" data-act="tk-at"${on ? ' aria-current="true"' : ''}>${x.mark ? `<i>${x.mark}</i>` : ''}<b>${x.t}</b><span>${x.val}</span></button></li>`; },
  // the rows answer as those of the plan do; the chosen one begins when it is touched once more
  laid() { this.back = false; PlanPage.laid.call(this); },
  pick(key) { if (key === this.key) return Cab.wide ? void $('#cb-go').click() : undefined; PlanPage.pick.call(this, key); }
};

// ---------- the frame ----------
// The light is one and the same on all pages, but every page has its own place, form and size for it: all of the page today; in the plan
// and among the tasks a tall panel whose tongue lies over the chosen row, on a phone the row itself; a low strip over
// the dictionary; one tile among the figures; a small round one with the letter of the student. From place to place it flows, it
// never blinks. Where it stands is said in cab.css, the light only fills its .en-p
const lying = () => window.matchMedia('(min-width:560px) and (max-height:519px)').matches;
const Cab = {
  s: '', wide: false, full: false, glow: null, lit: null, show: '', fit: 1, mood: '', top: 0, far: 0, late: false, k: 0,
  // each page is a screen of its own for the history of the browser
  as: { today: 'today', plan: 'plan', work: 'tasks', words: 'words', stat: 'stats', me: 'me', rep: 'report', test: 'score', pay: 'pay', paid: 'paid' },
  html() {
    const wide = this.wide = broad() || lying();
    this.flat = lying();
    return `<div class="screen cab" style="${tv(teacher())}"${wide ? ' data-w' : ''}><canvas class="cb-i" id="cb-light" aria-hidden="true"></canvas>
      ${wide ? '' : `<header class="cb-t"><button class="cb-z ${Lit.on}" type="button" data-act="cab" data-v="today" aria-label="${BRAND}, сегодня">${LOGO}</button><button class="cb-me" id="cb-me" type="button" data-act="cab" data-v="me" aria-label="Профиль">${Ava.html()}</button></header>`}
      <section class="cb-p ${Lit.on}" id="cb-p"><i class="en-p"></i><div class="cb-o" id="cb-o"><svg class="en-m" viewBox="32 28 128.5 114" aria-hidden="true"><path d="${MARK}"/></svg></div><div class="cb-q" id="cb-q"><h1 class="en-h" id="cb-h"></h1><p class="en-a" id="cb-a"></p></div><div class="cb-b" id="cb-b"></div></section>
      <main class="cb-m" id="cb-m"><div class="cb-w" id="cb-w"></div><div id="cb-main"></div></main>
      ${wide ? Dock.html() : `<nav class="cb-n" id="cb-nav" aria-label="Разделы"><i class="cb-l" aria-hidden="true"></i>${barOf().map(([id, x, ic]) => `<button type="button" data-act="cab" data-v="${id}">${ic}<span>${x}</span></button>`).join('')}</nav>`}
      <div class="veil fix" id="veil" hidden></div></div>`;
  },
  // live: the page comes with movement although nothing was here before it
  open(s = 'today', sub = '', live = false) {
    if (s === 'way') return void openWay();
    // the statistics and the profile are files of their own: they are asked for ahead, and if one is not here yet, the open page waits for it
    if (s === 'stat' ? typeof Stats === 'undefined' : s === 'me' && typeof Me === 'undefined') { const go = () => this.open(s, sub, live), get = s === 'me' ? loadMe : loadStats; return void ($('.cab') ? get().then(go, () => { noNet(); if (!this.wide) this.here(pageOf(this.s).of || this.s); }) : openPart(get, go, s === 'me' ? 'me' : 'stats', s === 'me' ? 'Открываю профиль' : 'Собираю статистику')); }
    const first = !$('.cab'), lit = this.lit;
    if (S.wish && S.wish.trial) S.wish = null;
    if (first) { this.close(); Land.close(); screenIn(this.as[s]); this.put(); }
    this.soft = !!lit; this.late = !!(lit && lit.at);
    if (this.late) lit.orb.soft(1900);
    else if (live && lit) { lit.orb.soft(1300); if (lit.live === 'new') lit.orb.at = lit.orb.to = null; }
    this.go(s, first && !live, sub);
    this.soft = false;
    if (lit) this.arrive(lit.at, live);
    if (lit && lit.live === 'new') softly(lit.c);
    Theme.put();
  },
  // Out of the sign-in: the light is here already, everything else comes to it. at: where the title, the line under it and the button
  // stood, and what they said: then these are the same ones, the title comes down to its place and the button stays under the hand
  arrive(at, live) {
    const T = at ? 760 : 220, up = (x, d, y, z = 0) => x && move(x, [{ opacity: 0, transform: `translate3d(${z}px,${y}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 760, delay: d, fill: 'backwards' });
    app.classList.remove('in');
    up($('#cb-nav'), T + 200, 40);
    up($('#dk'), T + 200, 0, -60);
    up($('.cb-t'), T + 100, -20);
    // the tiles of the first page come up round the light
    if ($('#ds') && !live) { $('#cb-main').style.setProperty('--in', T + 60 + 'ms'); $('#ds').classList.add('rise'); }
    if (live) return;
    if (!at) { up($('#cb-q'), T, 46); up($('#cb-b'), T + 100, 40); return; }
    const h = $('#cb-h').getBoundingClientRect(), g = $('#cb-go'), b = g.getBoundingClientRect(), soft = { duration: 1300, delay: 260, easing: 'cubic-bezier(.55,0,.1,1)', fill: 'backwards' }, mid = r => r.left + r.width / 2;
    move($('.cab'), [{ backgroundColor: at.gd }, { backgroundColor: getComputedStyle($('.cab')).backgroundColor }], soft);
    // the words were larger there: they come down and grow smaller on the way
    const q = $('#cb-q'), r = q.getBoundingClientRect(), k = at.fs / parseFloat(getComputedStyle($('#cb-h')).fontSize) || 1;
    q.style.transformOrigin = `${mid(h) - r.left}px ${h.top - r.top}px`;
    move(q, [{ transform: `translate3d(${mid(at.h) - mid(h)}px,${at.h.top - h.top}px,0) scale(${Math.abs(k - 1) < 0.02 ? 1 : k})` }, { transform: 'none' }], soft);
    move(g, [{ width: at.go.width + 'px', transform: `translate3d(${mid(at.go) - mid(b)}px,${at.go.top - b.top}px,0)` }, { width: b.width + 'px', transform: 'none' }], soft);
    for (const [e, was, ms] of [[$('#cb-a'), at.a, 760], [g.firstElementChild, at.x, 980]]) { const x = e._x; e.replaceChildren(); e._x = null; swapText(e, was, true); setTimeout(() => { if (e.isConnected && e._x === was) swapText(e, x); }, ms); }
    // the ball grows where the panel has fallen to dust
    this.late = true;
    setTimeout(() => { this.late = false; this.size(); }, 940);
  },
  // the frame is laid. The light is a file of its own, or it has come along from the page before
  put() {
    const lit = this.lit;
    app.innerHTML = this.html();
    Theme.tone = ['#ffffff', '#000000'];
    this.lit = null;
    this.top = 0;
    const c = $('#cb-light'), m = $('#cb-m');
    if (lit) { lit.c.id = 'cb-light'; lit.c.className = 'cb-i'; lit.c.style.cssText = ''; c.replaceWith(lit.c); $('.cab').classList.add('gl'); this.glow = lit.orb; }
    else loadScript('glow.js').then(() => { if (this.glow || !window.Glow || !c.isConnected) return; this.glow = new Glow(c); this.dress(); this.size(true); }, () => { const b = $('.cab'); if (b) b.classList.add('nogl'); });
    this.eye = new IntersectionObserver(es => { if (this.glow) this.glow.rest(!es[es.length - 1].isIntersecting); });
    this.eye.observe($('#cb-p'));
    // the head of a list stays over what goes under it
    // 0: the page is known to stand at its beginning, there is nothing to measure
    (this.wide ? m : window).addEventListener('scroll', this.sc = y => { const b = $('.cab'); if (!b) return; b.classList.toggle('sc', this.wide ? m.scrollTop > 3 : y !== 0 && window.scrollY > 3 && $('#cb-w').getBoundingClientRect().top < this.edge() + 1); b.classList.toggle('cb-mr', this.wide && m.scrollHeight - m.clientHeight - m.scrollTop > 4); this.press(); }, { passive: true });
    if (this.wide) Dock.put();
    soonStats();
    // a soft place goes from row to row under the hand
    if (mouse()) {
      m.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') this.under(e.target.closest('.ro .ro-b:not(div)')); });
      m.addEventListener('pointerleave', () => this.under(null));
    }
    this.ro = new ResizeObserver(() => { if ((broad() || lying()) !== this.wide || lying() !== this.flat) this.turn(); else if (!this.held) { this.size(); this.lens(true); } });
    for (const x of ['.cab', '#cb-p', '#cb-o']) this.ro.observe($(x));
  },
  // the window has become wide or narrow: the frame is laid for it anew
  turn() { const s = this.s, at = s && pageOf(s).at; if (!s || !$('#veil').hidden) return; this.close(); this.put(); this.go(s, true, at); Theme.put(); },
  scrolled() { return this.wide ? $('#cb-m').scrollTop : window.scrollY; },
  // The names of the pages and of their parts answer the finger in the very next frame; the page, which takes longer to lay, comes right after that
  tap(b, s, sub) {
    const w = b && b.closest && b.closest('#cb-nav,#cb-me,#cb-w');
    if (!w || b.hasAttribute('aria-current')) return this.open(s, sub);
    if (w.id !== 'cb-w') this.here(s); else for (const x of w.children) if (x === b) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
    const go = this.next = () => { if (this.next === go && $('.cab,.wy')) this.open(s, sub); };
    requestAnimationFrame(() => setTimeout(go));
  },
  // which place of the bar is the open one
  here(s, now) {
    for (const b of document.querySelectorAll('#cb-nav button,#cb-me')) if (b.dataset.v === s) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    this.mark(now);
  },
  // up to the beginning of the list, or of the page
  up(smooth) { const o = { top: 0, behavior: smooth && !calmMotion() ? 'smooth' : 'instant' }; if (this.wide) $('#cb-m').scrollTo(o); else window.scrollTo(o); },
  go(s, now, sub = '') {
    const was = this.s, box = $('.cab'), p = pageOf(s);
    if (!now && s === was && !this.leafing) { if (sub && p.subs && sub !== p.at) this.to(sub); else this.up(true); return; }
    if (!now && was && !this.wide && !calmMotion()) { const y = window.scrollY, cut = box.hasAttribute('data-cut'); return this.leaf([...this.pieces(), ...this.whole(), $('#cb-w'), cut || y > 60 ? $('.cb-z') : null], () => this.go(s, 'leaf', sub), () => [$('#cb-w'), ...this.whole(), cut !== box.hasAttribute('data-cut') || cut || y > 60 ? $('.cb-z') : null]); }
    const calm = now || calmMotion(), g = $('#cb-go'), from = !calm && g && g.getBoundingClientRect(), main = $('#cb-main'), r0 = !calm && this.panel().getBoundingClientRect(), alone = !!was && this.full, lag = this.soft && this.wide ? 420 : this.wide ? s === 'today' ? 300 : 170 : alone ? 50 : 0;
    // where the page and the light stand is asked now, while nothing has been changed: every look at it later would lay the page anew
    const y0 = this.scrolled(), c0 = y0 && this.glow ? $('#cb-light').getBoundingClientRect().top : null;
    if (was && pageOf(was).close) pageOf(was).close();
    if (p.start) p.start(sub);
    const l = p.light(), full = this.full = !!l.full;
    // What stays behind of the old page is a still picture
    if (!calm) {
      const inner = main.contains($('#cb-p'));
      if (inner) this.back();
      if (was) this.still([inner ? null : $('#cb-p'), $('#cb-w')], alone ? null : main, l.b && l.b.length > 0);
      if (!inner) this.back();
      this.far = this.soft ? 240 : this.wide ? 90 : 0;
      this.blank();
    } else { this.far = 0; this.back(); }
    if (now !== true) { screenIn(this.as[s]); if (sub) this.note(sub); }
    app.classList.remove('in');
    this.s = s;
    if (s === 'today') Wire.soon();
    this.top0(0, y0, c0);
    box.dataset.s = s;
    box.dataset.a = p.at || '';
    box.toggleAttribute('data-f', full);
    this.next = null;
    if (!this.wide) this.here(p.of || s, now === true);
    document.title = (s === 'today' ? '' : (p.name || SECT.find(x => x[0] === s)[1]) + ' · ') + BRAND;
    main.style.setProperty('--in', lag + 'ms'); this.head(now, lag); main.innerHTML = full ? '' : p.html(); this.laid(now, s === 'plan' || s === 'work' ? null : 0);
    this.paint(now, l, true);
    if (p.open) p.open();
    this.size(now);
    if (from) this.glide(from);
    if (r0) this.along(r0);
    if (this.wide) Dock.sync(p.of || s, now);
  },
  // another part of the same page
  to(sub, past, now) {
    const phone = !this.wide && !calmMotion();
    if (phone && !now) { const p = pageOf(this.s), deep = p.deep && p.deep(sub), all = $('#cb-main').contains($('#cb-p')) || !!deep && window.scrollY > 0, l = () => [deep ? $('#cb-w') : null, ...(all ? this.whole() : [])]; return this.leaf([...this.pieces(), ...l()], () => this.to(sub, past, 'leaf'), l); }
    const p = pageOf(this.s), main = $('#cb-main'), calm = !!now || calmMotion(), w = $('#cb-w'), deep = p.deep ? p.deep(sub) : 0, y1 = deep ? p.hold(deep, this.scrolled()) : null;
    this.far = 0;
    this.next = null;
    if (p.close) p.close();
    const y = !this.wide && Math.min(window.scrollY, Math.ceil($('#cb-m').offsetTop - this.edge())), P = $('#cb-p'), inner = main.contains(P), goes = !calm && inner, b = goes && $('#cb-go'), from = b && b.getBoundingClientRect(), r0 = goes && this.panel().getBoundingClientRect();
    if (inner) this.back();
    if (!calm) { this.still([goes && !inner ? P : null, deep ? w : null], main, !!from); if (goes) this.blank(); }
    main.style.removeProperty('--in');
    p.start(sub);
    $('.cab').dataset.a = p.at || '';
    if (!past) this.note(sub, deep > 0);
    this.head(now);
    main.innerHTML = p.html();
    this.laid(now);
    // the strip over the dictionary stays as low as it is
    if (this.wide) this.top0(y1 != null ? y1 : this.s === 'words' ? Math.min($('#cb-m').scrollTop, this.low()) : 0); else if (y1 != null) window.scrollTo({ top: y1, behavior: 'instant' }); else if (!this.wide) window.scrollTo({ left: 0, top: y, behavior: 'instant' });
    this.paint(now && ($('#cb-p').parentElement !== $('.cab') || deep) ? now : false);
    if (p.open) p.open();
    if (from) this.glide(from);
    if (r0) this.along(r0);
    if (this.wide) Dock.sync(p.of || this.s);
  },
  // On a phone the open page goes first, all of it together, and only then the next one is laid: nothing of two pages is ever seen at once,
  // nothing grows or flies over the words, and the work of laying falls into the moment when nothing moves.
  // list: what goes; lay: the change; then: what comes besides the pieces of the list
  leaf(list, lay, then) {
    const go = this.leafing = () => { if (this.leafing !== go) return; this.leafing = null; if (!$('.cab')) return; lay(); this.come(then()); };
    for (const x of list) this.dim(x);
    clearTimeout(this.lt);
    this.lt = setTimeout(go, 125);
  },
  // While the pieces are on their way, their places on the screen are not their places on the page: the light is measured when they stand
  hold(ms) { clearTimeout(this.held); this.held = setTimeout(() => { this.held = 0; if ($('.cab')) { this.size(); this.lens(true); } }, ms); },
  // the movements are kept with the piece itself: asking the browser for them makes it lay the whole page anew, once for every piece
  dim(x, ms = 115) { if (x && x.isConnected) (x._leaf = x._leaf || []).push(x.animate([{ opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' })); },
  free(x) { for (const a of x._leaf || []) a.cancel(); x._leaf = null; },
  // it stands where it is and comes from there: y a little from below
  rise(x, y, delay, duration = 340) {
    if (!x || !x.isConnected) return;
    this.free(x);
    x._leaf = [x.animate([{ opacity: 0, transform: `translate3d(0,${y}px,0)` }, { opacity: 1, transform: 'none' }], { duration, delay, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })];
  },
  // the light and what is written on it: one thing. In the plan it is the row they lie in, for the panel is measured by the row
  whole() { const p = $('#cb-p'); return [$('#cb-light'), p.closest('.ro-r') || p]; },
  // what is seen of the page, from above: the tiles and the rows. What holds smaller pieces is taken by them, the light is not among them
  pieces() {
    const H = innerHeight, P = $('#cb-p'), out = [], look = (e, deep) => {
      let far = 0;
      for (const x of e.children) {
        const r = x === P ? null : x.getBoundingClientRect();
        if (!r || !r.height || r.bottom < 0 || (!x.matches('.zn') && getComputedStyle(x).position === 'absolute')) continue;
        if (r.top > H) { if (++far > 8) break; continue; }
        if (x.contains(P)) { if (!x.matches('.ro-r')) look(x, deep - 1); }
        else if (deep && x.children.length && (r.height > H * 0.72 || x.matches('ol,.ds,.ss,.mt,.mt-2,.ws,.ws-g,.ws-n,.rise'))) look(x, deep - 1);
        else out.push(x);
      }
    };
    look($('#cb-main'), 5);
    return out;
  },
  // the next page comes: from above to below, one line right after another
  come(more) {
    const [c, card] = this.whole(), top = new Map([...this.pieces(), ...more].filter(Boolean).map(x => [x, x.getBoundingClientRect().top]));
    if (top.has(card)) { top.set(c, top.get(card)); this.free($('#cb-p')); }
    this.hold(620);
    let n = -1, last = -99;
    for (const [x, y] of [...top].sort((a, b) => a[1] - b[1])) {
      if (y - last > 8) { n++; last = y; }
      const d = Math.min(n, 8) * 17;
      this.rise(x, x.matches('.cb-z') ? 0 : 14, d);
      // what is written on the light comes a little after it
      if (x === card) { this.rise($('#cb-q'), 12, d + 50, 380); this.rise($('#cb-b'), 12, d + 85, 380); }
    }
  },
  // where the names of the parts stop when the page is scrolled, and how much of the screen is under them then
  edge() { return this.wide ? 0 : parseFloat(getComputedStyle($('#cb-w')).top) || 0; },
  brow() { return $('#cb-w').offsetHeight + this.edge(); },
  // how far the list has gone when the strip over it is at its lowest
  low() { const c = getComputedStyle($('#cb-w')); return Math.max(0, parseFloat(c.marginTop) - parseFloat(c.top)) || 0; },
  // the address remembers the part that is open; deep: the way back leads to the part before
  note(sub, deep) { const h = Nav.paths[S.screen], p = deep ? 1 : (history.state || {}).p, to = h + (sub === 'topics' ? '' : '/' + sub); if (PREVIEW || !h || location.hash === to) return; try { history[deep ? 'pushState' : 'replaceState']({ s: S.screen, sub, deep: !!deep, p }, '', location.pathname + location.search + to); } catch {} },
  // the names of the parts, over the list
  head(now, lag = 0) {
    const w = $('#cb-w'), p = pageOf(this.s), list = p.subs ? p.subs() : [], tool = p.tool ? p.tool() : '', k = this.s + list.map(x => x[0]).join() + (tool ? '+' : '');
    if (w._k !== k) { w._k = k; w.innerHTML = list.map(([v, x]) => `<button type="button" data-act="cab" data-v="${this.s}" data-sub="${v}">${x}</button>`).join('') + tool; if (!now) [...w.children].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 90 + lag + i * 36, fill: 'backwards' })); }
    for (const b of w.children) if (b.dataset.sub === String(p.at)) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  },
  // where the light stands in the list itself, it goes back to its place before the list is changed, and a copy stays
  back() { const p = holdWords($('#cb-p')), box = $('.cab'); if (p.parentElement === box) return; if ($('#cb-main').contains(p)) { const k = p.cloneNode(true); for (const x of [k, ...k.querySelectorAll('[id]')]) x.removeAttribute('id'); p.replaceWith(k); } box.insertBefore(p, $('#cb-m')); },
  // the piece of the page the light fills
  panel: () => $('#cb-p > .en-p'),
  // the page is scrolled at once, the light stays where it is seen, or a little over the edge
  // was, at: how far the page is scrolled and where the canvas stands on the screen, when that is known already
  top0(y = 0, was = this.scrolled(), at = null) {
    const m = $('#cb-m'), g = this.glow, c = $('#cb-light');
    if (was !== y) {
      // to the very beginning, with both sides named, the browser goes without laying the page first
      if (this.wide) m.scrollTop = y; else window.scrollTo({ left: 0, top: y, behavior: 'instant' });
      const d = (y ? this.scrolled() : 0) - was;
      if (d && g && g.at && (!this.wide || c.parentElement === m)) { const low = g.at.y + g.at.h / 2 + (at === null ? c.getBoundingClientRect().top + d : at); g.shift(low < -50 ? d - low - 50 : d); }
    }
    if (this.wide) this.press(true);
  },
  // what follows the scroll of the list: the strip over the dictionary gets lower, the tongue goes along with its row
  press(soft) {
    const g = this.glow, m = $('#cb-m'), P = $('#cb-p');
    if (!this.wide || !P) return;
    const k = this.s === 'words' && !this.full ? Math.round(m.scrollTop) : 0;
    if (k !== this.k) { this.k = k; P.style.setProperty('--bk', k + 'px'); if (!soft) this.size(!!g && g.still); }
    if (!soft && (this.s === 'plan' || this.s === 'work') && g && g.to) { const t = this.tongue(); if (t.tl && g.to.tl) g.slide(t.ta - g.to.ta); else if (!t.tl !== !g.to.tl) this.size(); }
  },
  // on a computer the light reaches out over the chosen row of the plan
  tongue() {
    const ul = this.wide && (this.s === 'plan' || this.s === 'work') && !this.full && $('#ro'), li = ul && ul.querySelector('.on'), r = li && ul.getBoundingClientRect(), b = r && { left: r.left + li.offsetLeft, top: r.top + li.offsetTop, bottom: r.top + li.offsetTop + li.firstElementChild.offsetHeight, height: li.firstElementChild.offsetHeight }, y = $('#cb-light').getBoundingClientRect().top;
    return b && b.top > $('#cb-w').getBoundingClientRect().bottom - b.height / 2 && b.top < innerHeight - b.height / 2 ? { tl: this.panel().getBoundingClientRect().left - b.left, ta: b.top - y, tb: b.bottom - y } : { tl: 0 };
  },
  // the words of the light begin anew, the next ones come from below
  blank() {
    for (const x of ['#cb-h', '#cb-a']) { const e = $(x); e.replaceChildren(); e._x = ''; }
    for (const x of $('#cb-o').querySelectorAll('.en-u')) x.remove();
    const q = $('#cb-q');
    q.style.setProperty('--dl', 150 + this.far + 'ms');
    clearTimeout(this.dl);
    this.dl = setTimeout(() => q.style.removeProperty('--dl'), 1700);
  },
  // What goes is a still picture in a frame of its own beside this one: nothing the coming page says about itself touches it, it fades
  // where it stood. The list is moved into it as it is, the light is a copy; but: without the button, it goes along
  still(parts, main, but) {
    const box = $('.cab'), g = document.createElement('div'), low = $('#cb-w').getBoundingClientRect().bottom;
    g.className = [...box.classList].filter(x => x !== 'screen').join(' ') + ' cb-old';
    g.style.cssText = box.style.cssText;
    g.dataset.s = box.dataset.s;
    g.dataset.a = box.dataset.a || '';
    g.toggleAttribute('data-f', box.hasAttribute('data-f'));
    if (this.wide) g.dataset.w = '';
    g.inert = true;
    // on a phone the end of a long list lies under the edge of the screen: nobody sees it go, so it does not go along
    const under = [], look = (e, deep) => { for (let i = e.children.length; i--;) { const c = e.children[i], r = c.getBoundingClientRect(); if (r.top > innerHeight && r.height) under.push(c); else return void (deep && look(c, deep - 1)); } };
    if (main && !this.wide) look(main, 2);
    for (const x of under) x.remove();
    for (const x of [...parts, main]) {
      const r = x && x.getBoundingClientRect();
      if (!r || !r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
      const k = x.cloneNode(x !== main), c = getComputedStyle(x), how = `display:${c.display};align-content:${c.alignContent};padding:${c.padding}`, h = document.createElement('div'), y = x === main ? Math.max(0, low) : 0;
      if (x === main) k.append(...x.childNodes);
      k.style.cssText += `;${how};position:absolute;inset:auto;left:${r.left}px;top:${r.top - y}px;width:${r.width}px;height:${r.height}px;margin:0`;
      if (but) for (const b of k.querySelectorAll('.cb-b .en-go')) b.style.visibility = 'hidden';
      h.className = 'cb-cut';
      h.style.top = y + 'px';
      // out of its row it still looks the way it did in the list
      if (x !== main && x.closest('.ro-r')) { const w = document.createElement('div'), u = document.createElement('div'); w.className = 'ro-r on'; u.className = x.closest('.ro').className; u.style.position = w.style.position = 'static'; w.style.margin = '0'; if (x.closest('.ro-r').querySelector('.ro-b>i')) w.innerHTML = '<div class="ro-b" style="display:none"><i></i></div>'; w.append(k); u.append(w); h.append(u); } else h.append(k);
      g.append(h);
    }
    for (const x of g.querySelectorAll('.go,.cb-old')) x.remove();
    for (const x of g.querySelectorAll('[id]')) x.removeAttribute('id');
    box.after(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'ease-out', fill: 'forwards' }).onfinish = () => g.remove();
  },
  // the rows are laid: they come one after another from behind their lines
  // First everything is written, then it is measured. y: 0 when the page is known to stand at its beginning
  laid(now, y = null) {
    const ul = $('#ro'), p = pageOf(this.s);
    if (ul) tidy(ul);
    if (ul && !now && !calmMotion()) { [...ul.querySelectorAll('.ro-r,.pn')].slice(0, 20).forEach((r, i) => { r.style.setProperty('--n', i); if (r.matches('.on')) ul.style.setProperty('--on-n', i); }); ul.classList.add('ro-n'); setTimeout(() => ul.classList.remove('ro-n'), 1500); }
    if (p.laid && !this.full) p.laid(now);
    if (!ul) return;
    this.lens(true);
    this.sc(y);
  },
  // the dark place under the chosen row, and the soft one under the hand
  lens(now) { const ul = $('#ro'), l = ul && ul.querySelector('.ro-l'), li = l && ul.querySelector('.ro-r.on'); if (!l) return; l.style.opacity = li ? 1 : 0; if (li) this.lay(l, li, now); },
  under(b) { const ul = b && b.closest('.ro'), li = ul && b.closest('.ro-r'), l = $('#ro .ro-h'); if (!l) return; const on = li && ul === l.parentElement && !li.matches('.on,.open'); if (on) this.lay(l, li, l.style.opacity !== '1'); l.style.opacity = on ? 1 : 0; const p = pageOf(this.s); if (p && p.under) p.under(on ? li : null); },
  lay(l, li, now) { if (now) l.style.transition = 'none'; l.style.transform = `translate3d(0,${li.offsetTop}px,0)`; l.style.height = li.firstElementChild.offsetHeight + 'px'; if (now) { l.getBoundingClientRect(); l.style.transition = ''; } },
  // what the page says about itself: the words in the light, what stands over them, the buttons
  // more: the light is given its size later, by the one who has more to change
  paint(now, l = pageOf(this.s).light(), more = false) {
    const h = $('#cb-h');
    if (l.en) h.lang = 'en'; else h.removeAttribute('lang');
    swapText(h, l.h, now, longOf(l.h));
    swapText($('#cb-a'), l.a || '', now);
    this.hero(l, now);
    this.btns(l.b || [], now);
    this.mood = l.mood || '';
    this.glass = l.glass || null;
    this.dress();
    if (!more) this.size(now);
  },
  // the colours of the light and the sign in it. A letter waits for its font
  dress() {
    const g = this.glow, x = this.glass;
    if (!g) return;
    g.mood(this.mood);
    if (!x) return g.sign();
    const f = `640 40px Studella`, put = () => { if (this.glow === g && this.glass === x) g.sign(x[0], x[1]); };
    if (x[2] && document.fonts && !document.fonts.check(f, x[2])) document.fonts.load(f, x[2]).then(put, put); else put();
  },
  hero(l, now) {
    const w = $('#cb-o'), old = w.querySelector('.en-u:not(.go)'), k = l.hero || '';
    this.show = $('.cab').dataset.m = l.show || 'none';
    this.fit = l.fit || 1;
    if (old && old.dataset.k === k) return void l.set(old, now);
    if (old && now) old.remove();
    else if (old) { old.classList.add('go'); const a = move(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 220, fill: 'forwards' }); if (a) a.onfinish = () => old.remove(); else old.remove(); }
    if (!k) return;
    const d = document.createElement('div');
    d.className = 'en-u';
    d.dataset.k = k;
    d.innerHTML = l.html;
    w.append(d);
    l.set(d, true);
    if (!now) move(d, [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 130 + this.far, fill: 'backwards' });
  },
  // the large button is the same one on every page; beside it there may be a second one of glass
  btns(list, now) {
    const box = $('#cb-b'), up = { duration: 560, delay: 90, fill: 'backwards' }, from = [{ opacity: 0, transform: 'translate3d(0,22px,0)' }, { opacity: 1, transform: 'none' }];
    ['cb-go', 'cb-two', 'cb-tri'].forEach((id, i) => {
      const o = list[i];
      let x = $('#' + id);
      if (!o) { if (x) x.remove(); return; }
      if (!x) {
        box.insertAdjacentHTML(i ? 'beforeend' : 'afterbegin', i ? `<button class="en-v" id="${id}" type="button"><span></span></button>` : `<button class="en-go" id="${id}" type="button"><span></span><i>${IC.arrow}</i></button>`);
        x = $('#' + id);
        if (!now) move(x, from, i ? { ...up, delay: 90 + i * 60 + this.far } : up);
      }
      swapText(x.firstElementChild, o.x, now || x.firstElementChild._x == null);
      x.dataset.act = o.act; x.dataset.v = o.v || ''; x.dataset.sub = o.sub || '';
      x.classList.toggle('soft', !!o.soft);
      x.disabled = !!o.off;
    });
  },
  // the words that leave go a little way with the light
  along(r) {
    const g = [...document.querySelectorAll('.cb-old')].pop(), k = g && g.querySelector('.cb-p'), p = this.panel().getBoundingClientRect(), x = p.left + p.width / 2 - r.left - r.width / 2, low = p.bottom - r.bottom, mid = (p.top + p.bottom - r.top - r.bottom) / 2;
    for (const e of k ? [...k.children].flatMap(e => e.matches('.cb-o') ? [...e.children] : e) : []) { const y = e.parentElement !== k ? mid : low; if (Math.abs(x) + Math.abs(y) > 2) e.animate([{ transform: 'none' }, { transform: `translate3d(${x * 0.42}px,${y * 0.42}px,0)` }], { duration: 150, easing: 'cubic-bezier(.45,0,.8,.7)', fill: 'forwards' }); }
  },
  // the button goes along to its new place
  glide(b) {
    const g = $('#cb-go'), z = g && g.getBoundingClientRect();
    if (!g || !b.height || calmMotion() || Math.abs(b.left - z.left) + Math.abs(b.top - z.top) + Math.abs(b.width - z.width) < 1) return;
    if (Math.abs(b.top - z.top) > innerHeight) return;
    for (const a of g.getAnimations()) a.cancel();
    // it may be held by its middle: the way is counted from where it stands with its old width. A round one has no room for its words
    const dot = b.width < b.height * 1.2, free = dot ? { minWidth: '0px', overflow: 'clip' } : {};
    Object.assign(g.style, { width: b.width + 'px' }, free);
    const y = g.getBoundingClientRect();
    g.style.width = g.style.minWidth = g.style.overflow = '';
    g.animate([{ width: b.width + 'px', ...free, transform: `translate3d(${b.left - y.left}px,${b.top - y.top}px,0)` }, { width: z.width + 'px', ...free, transform: 'none' }], { duration: 640, easing: EASE });
    if (dot) move(g.firstElementChild, [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], { duration: 640 });
  },
  // the light fills its panel, the ball or the glass stands in the free place over the words
  size(now) {
    const g = this.glow, box = $('.cab'), c = $('#cb-light'), m = $('#cb-m');
    if (!box || !c) return;
    // on a phone the card on top makes room for the picture of the student in its corner. Not one that stands in the list
    const cut = !this.wide && this.s !== 'pay' && $('#cb-p').parentElement === box;
    box.toggleAttribute('data-cut', cut);
    // the sign over that card is white, on the bare page it is black
    if (!this.wide) Lit.over($('.cb-z'), cut);
    if (!g || !g.ok) return;
    const card = this.panel(), p = card.getBoundingClientRect(), o = $('#cb-o'), ball = this.show === 'ball', big = p.height > 560 && this.wide, still = now && !this.soft;
    if (!p.width) return;
    // on a phone the canvas is as high as the screen: it goes along to the card
    if (!this.wide) {
      const H = c.offsetHeight, y = window.scrollY, top = $('#cb-p').parentElement === box ? 0 : Math.round(Math.max(0, p.bottom + y - H + 40, Math.min(y, p.top + y - 40, document.documentElement.scrollHeight - H)));
      if (top !== this.top) { c.style.top = top + 'px'; g.shift(this.top - top); this.top = top; }
    } else {
      // on a computer the list scrolls inside of the frame: a card that stands in it takes the canvas along
      const inner = m.contains(card), y = m.scrollTop;
      if (inner !== (c.parentElement === m)) { (inner ? m : box).prepend(c); g.shift(inner ? y : -y); }
      c.style.height = inner ? Math.max(m.clientHeight, Math.ceil(p.bottom + y + 30)) + 'px' : '';
    }
    const r = c.getBoundingClientRect(), q = o.getBoundingClientRect(), free = o.offsetHeight, R = getComputedStyle(card).borderTopLeftRadius;
    // half the height of the ball and of the glass in their own units
    const k = this.wide && this.s === 'today' ? Math.min(free / (lying() ? 134 : 172), p.width * 0.34 / 126, 3.4) : Math.min((free - (big ? 0 : 24)) / (big ? 236 : ball ? 118 : 110), p.width * (big ? 0.36 : 0.44) / 126, big ? 4.6 : 1.9);
    g.place({ x: p.left - r.left + p.width / 2, y: p.top - r.top + p.height / 2, w: p.width, h: p.height, r: Math.min(p.width / 2, p.height / 2, /%/.test(R) ? p.width * parseFloat(R) / 100 : parseFloat(R) || 0), lx: free ? q.left + q.width / 2 - p.left - p.width / 2 : 0, ly: free ? p.top + p.height / 2 - q.top - free / 2 : 0, k: this.show === 'none' || this.late || k < 0.22 ? 0 : k * (ball ? 1.12 : 1) * this.fit, mo: this.show === 'none' ? g.to ? g.to.mo : 0 : ball ? 1 : 0, ...this.tongue(), ...(cut ? { n: 1, c: { r: $('#cb-me').offsetWidth / 2, gap: 7, turn: 20 } } : {}) }, still);
    // nobody sees the light while the pages change: the next sign and the next colours are there at once
    if (now && !this.soft) { if (g.next && g.at) g.at.k = 0; g.col = g.want; g.lean = g.want.lean || 0; g.ball = g.ballTo; }
    // it stands on the one who needs it: on the frame it would make every element of the page be counted anew
    const b = `${(k * 1.12 * 104).toFixed(1)}px`;
    if (o._b !== b) { o._b = b; o.style.setProperty('--ball', b); }
  },
  // the lens of the bar stands under the page that is open
  mark(now) {
    const b = $('#cb-nav [aria-current]'), l = $('.cb-l'), off = l && l.style.opacity === '0';
    if (!l) return;
    // the profile has its place on top: there is nothing to lie under
    l.style.opacity = b ? '' : '0';
    if (!b) return;
    // the places are all of one width: which of them it is, is enough
    if (now || off) { l.style.transition = 'opacity .3s'; requestAnimationFrame(() => requestAnimationFrame(() => l.style.transition = '')); }
    l.style.setProperty('--i', [...b.parentElement.querySelectorAll('button')].indexOf(b));
  },
  // the ball and the small marks have the colours of the light
  dye() { const t = teacher(), c = $('.cab'); if (c) c.style.cssText = tv(t); if (this.glow) this.glow.dye(t.o); },
  // The lesson begins in the same place: the light draws together into the ball of the teacher, the button becomes the microphone
  leave(b) {
    const g = this.glow, box = $('.cab'), c = $('#cb-light');
    if (!g || !g.ok || !g.ready || calmMotion()) return null;
    const a = c.getBoundingClientRect(), from = b.getBoundingClientRect(), old = box.cloneNode(true), bg = document.createElement('div'), ms = $('#cb-m').scrollTop;
    old.querySelector('canvas').remove();
    holdWords(old);
    old.classList.add('cb-out');
    old.setAttribute('aria-hidden', 'true');
    for (const x of old.querySelectorAll('[id]')) x.removeAttribute('id');
    if (window.scrollY) old.style.cssText += `;top:${-window.scrollY}px;bottom:auto`;
    bg.className = 'cb-gd';
    c.removeAttribute('id');
    c.className = 'cb-fly';
    c.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(bg, c, old);
    old.querySelector('.cb-m').scrollTop = ms;
    this.glow = null;
    // the words of the button go out on the way, the microphone comes in their place
    const said = b.firstElementChild && b.firstElementChild.textContent, font = getComputedStyle(b.firstElementChild || b);
    return () => {
      const fade = (x, ms, end) => { x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-out', fill: 'forwards' }).onfinish = end || (() => x.remove()); };
      fade(old, 240);
      fade(bg, 460);
      const L = S.L, o = L && L.orb && L.orb.to, n = $('#c-light'), call = $('.call'), end = () => { g.end(); c.remove(); };
      if (!o || !n || !(o.b > 0.5)) fade(c, 320, end);
      else {
        const z = call.getBoundingClientRect();
        n.classList.add('kept');
        n.style.opacity = '0';
        g.mood(teacher().o);
        g.dye(teacher().o);
        g.place({ x: z.left + o.x - a.left, y: z.top + o.y - a.top, w: o.r * 2, h: o.r * 2, r: o.r, lx: 0, ly: 0, k: o.r / 51, mo: 1 });
        // the ball of the lesson takes over as soon as it is drawn
        const by = Date.now() + 4500, show = () => { const o = S.L && S.L.orb; if (o && o.ok && !o.ready && Date.now() < by) return void setTimeout(show, 50); n.style.opacity = ''; n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360 }); setTimeout(() => fade(c, 380, end), 200); };
        setTimeout(show, 640);
      }
      const m = $('#mic > i'), to = m && m.getBoundingClientRect();
      if (!to || !to.width || call.dataset.type === 'true') return;
      const d = document.createElement('div');
      d.className = 'cb-mic';
      const ic = m.querySelector('svg');
      if (ic) { const z = ic.cloneNode(true); z.style.width = z.style.height = ic.getBoundingClientRect().width + 'px'; d.append(z); z.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: 150, easing: EASE, fill: 'both' }); }
      if (said) { const w = document.createElement('span'); w.textContent = said; w.style.cssText = `font:${font.font};letter-spacing:${font.letterSpacing}`; d.append(w); w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 190, easing: 'ease-out', fill: 'forwards' }); }
      document.body.append(d);
      m.style.opacity = '0';
      const at = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      d.animate([at(from), at(to)], { duration: 640, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' }).onfinish = () => { m.style.opacity = ''; setTimeout(() => d.remove(), 60); };
    };
  },
  // The lesson is over: its words go out, the ball of the teacher stays where it is until the light of the next page has taken its
  // place. Answers when that page may be laid
  async after(L) {
    const box = $('.call'), q = L.orb, o = q && q.ok && q.ready && q.at;
    if (!box || calmMotion()) return;
    const r = box.getBoundingClientRect(), ball = o && o.b > 0.5, c = document.createElement('canvas'), by = Date.now() + 2600, out = (x, ms) => x.animate({ opacity: 0 }, { duration: ms, easing: 'ease-out', fill: 'forwards' });
    box.classList.add('cb-out');
    box.inert = true;
    box.setAttribute('aria-hidden', 'true');
    c.className = 'cb-i';
    box.prepend(c);
    document.body.append(box);
    for (const x of box.children) if (x !== c && !(o && x === q.c)) out(x, 260);
    // the next page is here before the ball goes, so that there is no empty moment between them
    const next = loadReport().catch(() => {});
    try { await loadScript('glow.js'); } catch {}
    const g = window.Glow ? new Glow(c) : null;
    if (g && g.ok) {
      g.dye(L.t.o); g.mood(L.t.o);
      g.col = g.want; g.ball = g.ballTo;
      g.place(ball ? { x: r.left + o.x, y: r.top + o.y, w: o.r * 2, h: o.r * 2, r: o.r, lx: 0, ly: 0, k: o.r / 51, mo: 1 } : { x: -9, y: -9, w: 2, h: 2, r: 1, lx: 0, ly: 0, k: 0, mo: 1 }, true);
      while (g.ok && !g.ready && Date.now() < by) await new Promise(ok => setTimeout(ok, 30));
    }
    await Promise.race([next, new Promise(ok => setTimeout(ok, Math.max(0, by - Date.now())))]);
    if (g && g.ok && g.ready && c.isConnected) { for (const a of c.getAnimations()) a.finish(); this.lit = { c, orb: g, live: ball ? 'ball' : 'new' }; } else if (g) g.end();
    out(box, 340).onfinish = () => box.remove();
  },
  close() {
    if (!this.s) return;
    if (pageOf(this.s).close) pageOf(this.s).close();
    for (const t of [this.late, this.dl, this.tm, this.lt, this.held]) clearTimeout(t);
    this.leafing = null; this.held = 0;
    if (this.ro) this.ro.disconnect();
    if (this.eye) this.eye.disconnect();
    window.removeEventListener('scroll', this.sc);
    Dock.close();
    if (this.glow) this.glow.end();
    this.ro = this.eye = this.glow = null;
    this.s = '';
    Theme.tone = null;
  }
};

// ---------- the plan ----------
// A level is a short list of modules, one of them is open: its rules, its topics, its check. One row is chosen: the light shows what can be said
// after the lesson and begins it. What is closed can be looked at, and it says when it opens. The same with the lessons that are over
const PlanPage = {
  lv: '', mod: '', key: '', own: '', st: null, want: '', un: new Set(),
  subs: () => [...LV.map(l => [l, l]), ...(S.history.some(h => !h.trial) ? [['done', 'Итоги']] : [])],
  get at() { return this.lv; },
  start(sub) {
    // back from the theory of a lesson, or from its results: to its row
    const want = this.want, back = topicOf(want);
    this.want = '';
    this.back = !!want;
    this.un = new Set();
    this.lv = this.subs().some(x => x[0] === sub) ? sub : back ? back.level : courseLevel() || 'A1';
    this.own = '';
    this.stand();
    const x = this.st && this.lv === (courseLevel() || 'A1') ? upNext() : {}, k = this.lv === 'done' ? want : back && back.level === this.lv ? back.key : x.lesson ? x.lesson.key : x.check ? x.check.key : x.exam ? x.exam + '!' : '';
    this.show((this.groups.find(m => m.key === k || m.list.some(x => x.key === k)) || this.groups.find(m => !m.ok) || this.groups[0] || {}).key || '', k);
  },
  // the level as it stands, by its modules; what is missing from earlier levels stands before them
  stand() {
    const s = this.st = this.lv === 'done' ? null : standOf(this.lv, S);
    if (!s) return void (this.groups = []);
    const gaps = s.gaps.length ? [{ key: 'gaps', t: 'Пробелы', list: s.gaps, ok: s.gaps.every(x => x.ok), pass: s.gaps.filter(x => x.ok).length, lock: '' }] : [];
    this.groups = [...gaps, ...s.mods];
    // the lessons the teacher has added stand where the student is now
    if (s.now && s.more.length) { const i = this.groups.indexOf(s.now), m = this.groups[i] = { ...s.now, list: [...s.now.list, ...s.more] }; m.pass = m.list.filter(x => x.ok).length; }
  },
  // the module that is open, and the row that is chosen in it
  show(mod, key = '') {
    this.mod = mod;
    this.list = this.items();
    const rows = this.rows(this.groups.find(m => m.key === mod));
    this.key = (this.list.find(x => x.key === key) || rows.find(x => !x.ok && !x.lock) || rows.find(x => !x.ok) || rows[0] || this.list[0] || {}).key;
  },
  rows(m) { return m ? [...m.list, ...(m.key === 'gaps' ? [] : [{ key: m.key, t: 'Проверка', check: m, ok: m.ok, lock: m.lock }])] : []; },
  items() {
    if (!this.st) return S.history.filter(h => !h.trial).map(h => ({ key: 'h' + h.at, t: nameOf(h), h }));
    const s = this.st, d = s.at ? 0 : shiftOf(), to = d < 0 ? LV[LV.indexOf(this.lv) - 1] : '';
    return [...(to ? [{ key: '^', t: `Уровень\u00a0${to}`, to }] : d > 0 && !s.exam.ok && !s.exam.lock ? [{ key: '^', t: `Экзамен\u00a0${this.lv} досрочно`, up: true }] : []), ...this.rows(this.groups.find(m => m.key === this.mod)), { key: s.exam.key, t: `Экзамен\u00a0${this.lv}`, exam: this.lv, ok: s.exam.ok, lock: s.exam.lock, end: true }, { key: '+', t: 'Своя тема', lock: s.own ? '' : 'all', end: true }, ...s.asked.filter(x => x.k.n).map(x => ({ ...x, end: true }))];
  },
  get one() { return this.list.find(x => x.key === this.key) || this.list[0]; },
  // The line of a module: its number, its name, how it stands. The open one is the head of its block
  head(m) {
    const on = m.key === this.mod, n = m.list.length, how = m.lock ? IC.lock + '<em class="vh">Закрыто</em>' : m.ok ? IC.check + '<em class="vh">Пройдено</em>' : !m.pass && this.st.at < 0 ? '' : `${on && Cab.wide ? `<i class="prog" aria-hidden="true" style="--p:${(m.pass / n).toFixed(3)}"><i></i></i>` : ''}${on || m.pass ? `${m.pass} из\u00a0${n}` : ''}`;
    return `<li class="pn${on ? ' in' : ''}${m.lock ? ' shut' : ''}${m.ok ? ' past' : ''}" data-m="${m.key}"><button class="pn-b" type="button" data-act="pl-mod" aria-expanded="${on}"><i>${m.n || IC.replay}</i><b>${esc(m.t)}</b><span>${how}</span></button></li>`;
  },
  // A row: its number in the module, its name, and at the end how it stands. last: the last one of the block
  row(x, last) {
    const on = x.key === this.key, t = x.check ? x.check.k : x.exam ? this.st.exam.k : null;
    const mark = x.h ? '' : x.to || x.up ? IC.arrow : x.key === '+' ? IC.plus : t ? SIGNS.level : x.end ? SIGNS.talk : x.no || IC.plus;
    const cls = `${on ? ' on' : ''}${last == null ? x.h ? '' : ' lo' : last ? ' zr zl' : ' zr'}${x.lock ? ' shut' : ''}`;
    if (x.key === '+' && !x.lock) return `<li class="ro-r ro-x${cls}" data-k="+"><label class="ro-b"><i>${mark}</i><input id="pl-x" maxlength="160" placeholder="Своя тема" autocomplete="off" enterkeyhint="go" aria-label="Своя тема"></label></li>`;
    const val = x.h ? whenOf(x.h.at) : t && t.n ? percent(t.v, 1) : x.check && !x.lock && !x.check.pass ? 'можно сразу' : x.kind === 'again' && !x.ok ? 'закрепить' : x.gap && !x.ok ? x.level : '', sign = x.lock ? IC.lock + '<em class="vh">Закрыто</em>' : x.ok ? IC.check + '<em class="vh">Пройдено</em>' : '';
    return `<li class="ro-r${cls}" data-k="${esc(x.key)}"><button class="ro-b" type="button" data-act="pl-at"${on ? ' aria-current="true"' : ''}>${x.h ? '' : `<i>${mark}</i>`}<b>${esc(x.h ? x.t : nameOf(x))}</b>${val || sign ? `<span>${val}${sign}</span>` : ''}</button></li>`;
  },
  // On a phone what is over stands in one line, so that the next lesson is seen at once; a tap opens it.
  // How many of the first ones go into it: they are passed, and the one that is open or chosen comes after them
  over(list, at, id) { if (Cab.wide || this.un.has(id)) return 0; const n = list.findIndex((x, i) => !x.ok || i >= at); return n > 1 ? n : 0; },
  fold: (id, cls, n, w) => `<li class="${cls} fo" data-u="${id}"><button class="${cls.startsWith('pn') ? 'pn-b' : 'ro-b'}" type="button" data-act="pl-un" data-v="${id}" aria-expanded="false"><i>${IC.check}</i><b>${nWord(n, ...w[0])} ${n}\u00a0${nWord(n, ...w[1])}</b><span>${IC.chevD}</span></button></li>`,
  // The level: its modules one under another, the lessons of the open one stand with it on a ground of their own (the ground lies under
  // the light, that is why it is one piece and not a part of the rows)
  html() {
    const m = this.groups.find(m => m.key === this.mod), rows = this.rows(m), to = this.list.find(x => x.key === '^'), end = this.list.filter(x => x.end), i = this.groups.indexOf(m), f = this.st ? this.over(this.groups, i, 'mods') : 0, k = m ? this.over(rows, rows.findIndex(x => x.key === this.key), m.key) : 0, at = i + (to ? 2 : 1) - (f && f - 1), mods = f && this.groups.slice(0, f).filter(x => x.key !== 'gaps').length;
    const nr = this.st ? (this.groups.length - 1 + end.length + (to ? 1 : 0)) * 0.72 + rows.length + 1.75 : Math.max(11, Math.min(15, this.list.length));
    return `<ol class="ro ro-p${this.st ? ' plv' : ''}" id="ro" style="--nr:${nr.toFixed(2)}">${m ? `<i class="zn" aria-hidden="true" style="grid-row:${at}/${at + 1 + rows.length - (k && k - 1)}"></i>` : ''}${Cab.wide ? '<i class="ro-h" aria-hidden="true"></i><i class="ro-l" aria-hidden="true"></i>' : ''}${this.st ? (to ? this.row(to) : '') + (f ? this.fold('mods', 'pn past', mods, [['Пройден', 'Пройдено', 'Пройдено'], ['модуль', 'модуля', 'модулей']]) : '') + this.groups.slice(f).map(m => this.head(m) + (m.key === this.mod ? (k ? this.fold(m.key, 'ro-r zr', k, [['Пройден', 'Пройдено', 'Пройдено'], ['урок', 'урока', 'уроков']]) : '') + rows.slice(k).map((x, i, l) => this.row(x, i === l.length - 1)).join('') : '')).join('') + end.map(x => this.row(x)).join('') : this.list.map(x => this.row(x)).join('')}</ol>`;
  },
  // the ground goes from where it was to where it is now
  ground(was) {
    const z = $('#ro .zn'), r = z && z.getBoundingClientRect();
    if (!was || !z) return r;
    const c = getComputedStyle(z), a = parseFloat(c.top), b = parseFloat(c.bottom), y = was.top - r.top, d = r.bottom - was.bottom;
    if (Math.abs(y) > 0.5 || Math.abs(d) > 0.5) move(z, [{ top: a + y + 'px', bottom: b + d + 'px' }, { top: a + 'px', bottom: b + 'px' }], { duration: 560 });
  },
  light() {
    // before the first lesson there is no level: every row can be looked at, and all of them lead to that lesson
    const x = this.one || {}, was = x.key && S.history.find(h => h.key === x.key), sum = was ? [{ x: 'Итоги урока', act: 'open', v: String(was.at) }] : [], go = S.trial ? { x: Pay.word(x.ok ? was && Cab.wide ? 'Ещё раз' : 'Пройти ещё раз' : 'Начать урок'), act: 'pl-go', soft: !!x.ok } : { x: 'Первый урок', act: 'start' }, ball = Cab.wide ? 'ball' : 'none', next = { x: 'К\u00a0ближайшему уроку', act: 'pl-next', soft: true };
    if (x.h) { const k = arrOf(x.h.added).length; if (!Cab.wide) return { h: `|${minOf(x.h.min)}`, a: k ? `${k} ${nWord(k, 'новое слово', 'новых слова', 'новых слов')}` : '', show: 'none', b: [{ x: 'Открыть итоги', act: 'open', v: String(x.h.at) }] }; }
    if (x.h) return { h: `|${x.t}`, a: `${whenOf(x.h.at)}, ${minOf(x.h.min)}`, show: Cab.wide ? 'glass' : 'none', b: [{ x: 'Открыть итоги', act: 'open', v: String(x.h.at) }] };
    if (x.to) return { h: 'Последние уроки|дались тяжело', show: ball, b: [{ x: `Перейти на\u00a0${x.to}`, act: 'pl-shift', v: x.to }] };
    if (x.up) return { h: 'Уровень даётся|легко', a: `Три урока подряд почти без ошибок. Сдай экзамен, и\u00a0откроется ${LV[LV.indexOf(this.lv) + 1]}`, show: ball, b: [{ x: 'Начать экзамен', act: 'test', v: this.lv + '!' }] };
    if (x.check) {
      const m = x.check, k = m.k, half = halfTest(m.key), n = testLen(m.key);
      return { h: `${Cab.wide ? 'Проверка' : ''}|${m.t}`, a: x.lock ? this.when(x) : half ? this.left(half) : x.ok ? k.n ? `Сдано на\u00a0${percent(k.v, 1)}` : 'Зачтено экзаменом' : `${n}\u00a0${nWord(n, 'задание', 'задания', 'заданий')}, ${testTime(m.key)}. ${m.list.some(x => !x.ok) ? 'Если тема знакома, сдай сразу, без уроков' : 'Дальше откроется следующий модуль'}`, show: Cab.wide ? 'glass' : 'none', b: [x.lock ? next : { x: half ? 'Продолжить проверку' : x.ok ? 'Сдать ещё раз' : 'Начать проверку', act: 'test', v: m.key, soft: x.ok && !half }] };
    }
    if (x.exam) { const up = LV[LV.indexOf(x.exam) + 1], half = halfTest(x.key); return { h: Cab.wide ? `Экзамен|уровня ${x.exam}` : `|${EXAM_LEN}\u00a0заданий по\u00a0всему уровню`, a: x.lock ? this.when(x) : half ? this.left(half) : x.ok ? `Сдано на\u00a0${percent(this.st.exam.k.v, 1)}` : `${capital(Cab.wide ? `${EXAM_LEN}\u00a0заданий, ${testTime(x.key)}` : testTime(x.key))}. ${up ? `Дальше откроется ${up}` : 'Это последний уровень'}`, show: Cab.wide ? 'glass' : 'none', b: [x.lock ? next : { x: half ? 'Продолжить экзамен' : x.ok ? 'Сдать ещё раз' : 'Начать экзамен', act: 'test', v: x.key, soft: x.ok && !half }] }; }
    if (x.lock) return { h: x.say ? `|${x.say[0]}` : `${Cab.wide ? 'Урок' : ''}|${Cab.wide ? 'на' : 'Урок на'}\u00a0твою тему`, en: !!x.say, a: this.when(x), show: ball, b: [next] };
    if (x.key === '+') return { h: this.own ? `|${capital(this.own)}` : 'О\u00a0чём|поговорим?', a: 'Правило, слова и\u00a0задания подберём под\u00a0твою тему', show: ball, b: [{ ...go, off: this.own.length < 3 }] };
    return { h: x.say ? `|${x.say[0]}` : `|${x.t}`, en: !!x.say, a: x.say ? x.say[1] : x.why || 'Правило, слова и\u00a0задания подберём под\u00a0эту тему', show: ball, b: [...(x.ok && was ? [...sum, { ...go, soft: false }] : [go, ...sum, ...(hasTheory(x) ? [{ x: 'Теория', act: 'theory', v: x.key }] : [])]), ...(x.k && x.k.n && topicOf(x.key) ? [{ x: 'Практика', act: 'test', v: '=' + x.key }] : [])] };
  },
  // a check that has been left
  left(h) { const n = h.qs.length - halfDone(h); return `Осталось ${n}\u00a0${nWord(n, 'задание', 'задания', 'заданий')} из\u00a0${h.qs.length}`; },
  // when what is closed opens
  when(x) {
    const s = this.st, m = this.groups.find(m => m.key === this.mod);
    if (x.lock === 'level') return `Откроется после уровня\u00a0${LV[LV.indexOf(this.lv) - 1]}`;
    if (x.lock === 'mod') return `Откроется после модуля\u00a0${m.n - 1}`;
    if (x.lock === 'base') return `Откроется после правил модуля: осталось ${x.wait} ${nWord(x.wait, 'урок', 'урока', 'уроков')}`;
    const n = s.mods.filter(m => !m.ok).length;
    return `Откроется, когда уровень пройден: осталось ${n} ${nWord(n, 'модуль', 'модуля', 'модулей')}`;
  },
  // to what comes next, on whatever level the page is open
  next() {
    const lv = courseLevel() || 'A1', x = upNext(), k = x.lesson ? x.lesson.key : x.check ? x.check.key : x.exam + '!';
    if (this.lv !== lv) return Cab.to(lv);
    const m = this.groups.find(m => m.key === k || m.list.some(x => x.key === k));
    if (m && m.key !== this.mod) this.turn(m.key, k); else this.pick(k);
    const li = $('#ro .on');
    if (li && Cab.wide) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  },
  // on a phone the light lies in the chosen row. The row is to be seen at once, however long the list over it is
  laid() {
    const li = $('#ro .on');
    if (!li) return;
    if (!Cab.wide) li.append(holdWords($('#cb-p')));
    // on a computer the list fades at the bottom, the row stands over that
    const low = (Cab.wide ? innerHeight - parseFloat(getComputedStyle($('.cab'), '::after').height) : $('#cb-nav').getBoundingClientRect().top - 14) - li.getBoundingClientRect().bottom - (Cab.wide ? 0 : li.offsetHeight < 200 ? 210 : 0);
    // a page begins with its beginning. Only the way back, from the results of a lesson or from its theory, leads to the row it began at
    if (low >= 0 || (!Cab.wide && !this.back)) return;
    Cab.top0(Cab.scrolled() - low);
    // the line over the open module is seen whole or not at all
    const z = $('#ro .zn'), l = $('#ro .pn'), d = z && l ? z.getBoundingClientRect().top - $('#cb-w').getBoundingClientRect().bottom - 8 : 0;
    if (d > 0 && d < l.offsetHeight) Cab.top0(Cab.scrolled() + d);
  },
  open() {
    const x = $('#pl-x');
    if (!x) return;
    x.addEventListener('focus', () => this.pick('+'));
    x.addEventListener('input', () => { this.own = x.value.replace(/\s+/g, ' ').trim(); clearTimeout(this.t); this.t = setTimeout(() => { if (x.isConnected && this.key === '+') Cab.paint(); }, 240); const g = $('#cb-go'); if (g && this.key === '+') g.disabled = this.own.length < 3; });
    x.addEventListener('keydown', e => { if (e.key === 'Enter' && this.own.length > 2) { e.preventDefault(); x.blur(); this.go($('#cb-go')); } });
  },
  close() { clearTimeout(this.t); },
  // another row: on a computer the dark place goes to it, on a phone the light itself
  pick(key) {
    if (key === this.key) return;
    const li = $(`#ro .ro-r[data-k="${CSS.escape(key)}"]`), old = $('#ro .on'), set = () => {
      this.key = key;
      for (const [x, on] of [[old, false], [li, true]]) if (x) { x.classList.toggle('on', on); const b = x.querySelector('button.ro-b'); if (b) if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }
    };
    if (!li) return;
    if (Cab.wide) { set(); Cab.under(null); Cab.lens(); Cab.paint(); return; }
    Cab.flow(li, () => { set(); li.append(holdWords($('#cb-p'))); });
  },
  // the lines anew, on a phone: those that stay are the same ones, so that they can go to their places
  relay() {
    const ul = $('#ro'), P = $('#cb-p'), t = document.createElement('template'), id = x => x.dataset.u ? 'u' + x.dataset.u : x.dataset.m ? 'm' + x.dataset.m : x.dataset.k ? 'k' + x.dataset.k : '';
    $('.cab').append(P);
    t.innerHTML = this.html();
    tidy(t.content);
    const fresh = t.content.firstElementChild, old = new Map([...ul.children].filter(id).map(x => [id(x), x])), z = fresh.querySelector('.zn');
    ul.style.cssText = fresh.style.cssText;
    if (z) ul.querySelector('.zn').style.gridRow = z.style.gridRow;
    for (const x of [...fresh.children]) {
      const k = id(x), y = old.get(k);
      if (!k) continue;
      old.delete(k);
      // a field with what has been written in it stays as it is
      if (y) { y.className = x.className; if (!y.matches('.ro-x') && y.innerHTML !== x.innerHTML) y.innerHTML = x.innerHTML; }
      ul.append(y || x);
    }
    for (const x of old.values()) x.remove();
    const on = ul.querySelector('.on');
    if (on) on.append(holdWords(P));
  },
  // what is over is shown line by line
  unfold(id) { const li = $(`#ro [data-u="${CSS.escape(id)}"]`); if (li) Cab.flow(li, () => { this.un.add(id); this.relay(); }, true); },
  // Another module opens: its line stays under the hand, the rows of the old one go, the new ones come from behind it
  turn(mod, key = '') {
    const ul = $('#ro'), li = ul && ul.querySelector(`.pn[data-m="${CSS.escape(mod)}"]`), wide = Cab.wide, m = $('#cb-m'), calm = calmMotion();
    if (!li || mod === this.mod) return;
    if (!wide) return Cab.flow(li, () => { this.show(mod, key); this.relay(); });
    const change = () => {
      this.show(mod, key);
      const t = document.createElement('template');
      t.innerHTML = this.html();
      const fresh = t.content.firstElementChild;
      ul.style.cssText = fresh.style.cssText;
      for (const x of [...ul.querySelectorAll('.ro-r')]) x.remove();
      // the lines of the modules stay the same ones, so that they can go to their places
      const lines = new Map([...ul.querySelectorAll('.pn')].map(x => [x.dataset.m, x]));
      let at = null;
      for (const x of [...fresh.children]) {
        if (x.matches('.zn')) { ul.querySelector('.zn').style.gridRow = x.style.gridRow; continue; }
        if (x.matches('.ro-h,.ro-l')) continue;
        const y = x.matches('.pn') ? lines.get(x.dataset.m) : x;
        if (y !== x) { y.className = x.className; y.firstElementChild.setAttribute('aria-expanded', x.firstElementChild.getAttribute('aria-expanded')); }
        if (at) at.after(y); else ul.append(y);
        at = y;
      }
      tidy(ul);
      if (!calm) [...ul.querySelectorAll('.ro-r')].forEach((x, i) => move(x, [{ opacity: 0, transform: 'translate3d(0,-14px,0)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 60 + i * 26, fill: 'backwards' }));
    };
    const was = new Map([...ul.querySelectorAll('.pn,.lo')].map(x => [x, x.getBoundingClientRect().top])), top = li.getBoundingClientRect().top, z = this.ground();
    Cab.under(null);
    change();
    m.scrollTop += li.getBoundingClientRect().top - top;
    if (!calm) for (const [x, y] of was) { if (!x.isConnected) continue; const d = y - x.getBoundingClientRect().top; if (Math.abs(d) > 0.5) x.animate([{ transform: `translate3d(0,${d}px,0)` }, { transform: 'none' }], { duration: 560, easing: EASE }); }
    if (!calm) this.ground(z);
    this.open();
    Cab.lens(true);
    Cab.sc();
    Cab.paint();
  },
  go(b) {
    const x = this.one, own = x.key === '+' ? ownLesson(courseLevel() || 'A1', this.own) : S.own.find(o => o.key === x.key);
    if (x.lock) return this.next();
    if (x.key === '+' && this.own.length < 3) return void $('#pl-x').focus();
    wishTo(own ? { own, key: '', talk: false } : { key: x.key, own: null, talk: false });
    ACT.start(b);
  }
};
// On a phone the light goes to the row that was touched: it goes out where it was, the lines step aside, and it comes in its new place. The row
// stays under the finger, unless its card would not be seen whole: then all of the page goes along in the same move.
// keep: the light stays in its row, only the lines change
Cab.flow = function (li, change, keep) {
  const calm = calmMotion(), gone = keep ? [] : [$('#cb-light'), $('#cb-p'), ...(li.matches('.pn') ? $('#ro').querySelectorAll('.ro-r:not(.lo)') : [])], turn = () => {
    const ul = $('#ro'), light = $('#cb-light');
    if (!ul || !li.isConnected) return;
    const top = x => x.getBoundingClientRect().top, was = new Map([...ul.children, $('.cb-t'), $('#cb-w')].filter(x => !x.matches('.zn')).map(x => [x, top(x)])), z = PlanPage.ground(), at = top(li), p0 = top($('#cb-p'));
    change();
    this.paint(true, undefined, true);
    const on = $('#ro .on'), r = on && on.getBoundingClientRect(), low = $('#cb-nav').getBoundingClientRect().top - 12;
    let d = li.isConnected ? top(li) - at : 0;
    if (r && !keep) d = Math.min(Math.max(d, r.bottom - low), Math.max(d, r.top - this.brow() - 6));
    window.scrollBy({ top: d, behavior: 'instant' });
    this.size(true);
    this.sc();
    if (calm) return;
    const o = { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)' }, slide = (x, y) => { if (Math.abs(y) > 0.5) x.animate([{ transform: `translate3d(0,${y}px,0)` }, { transform: 'none' }], o); };
    // all the new places first: a piece that is on its way already would be measured where it still is
    const to = new Map([...ul.children, $('.cb-t'), $('#cb-w')].filter(x => !x.matches('.zn')).map(x => [x, top(x)])), p1 = top($('#cb-p')), z1 = PlanPage.ground();
    let n = 0;
    for (const [x, y] of to) {
      if (was.has(x)) slide(x, was.get(x) - y);
      else if (y < innerHeight) x.animate([{ opacity: 0, transform: 'translate3d(0,-10px,0)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 50 + n++ * 18, easing: 'ease-out', fill: 'backwards' });
    }
    // the ground goes with the lines, not a frame behind them: it is moved and stretched, not laid anew
    if (z && z1 && z1.height) $('#ro .zn').animate([{ transform: `translate3d(0,${z.top - z1.top}px,0) scaleY(${z.height / z1.height})` }, { transform: 'none' }], o);
    this.hold(420);
    if (keep) return slide(light, p0 - p1);
    // the row may still be on its way: the light goes along with it
    if (on && was.has(on)) slide(light, was.get(on) - to.get(on));
    for (const x of [light, $('#cb-p')]) { this.free(x); x._leaf = [x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 130, easing: 'ease-out', fill: 'backwards' })]; }
  };
  if (this.leafing && !this.leafing.row) return;
  if (calm || keep) return turn();
  for (const x of gone) this.dim(x);
  const go = this.leafing = () => { if (this.leafing !== go) return; this.leafing = null; turn(); };
  go.row = true;
  clearTimeout(this.lt);
  this.lt = setTimeout(go, 120);
};

// ---------- the settings ----------
// Each one is a row: its name, what can be chosen, and one line about what the choice does. The first two parts are heard by the teacher in
// the very next lesson (tutor.js), the third one is about the app
const TUNES = {
  // the teacher speaks of themselves with it as well: «рад» or «рада»
  voice: ['Голос', [['m', 'Мужской голос'], ['f', 'Женский голос']]],
  pace: ['Темп речи', [['slow', 'Медленнее', 'Преподаватель говорит медленнее, с\u00a0паузами между фразами.'], ['norm', 'Обычный', 'Темп подстраивается под твой уровень.'], ['fast', 'Быстрее', 'Живая речь, как с\u00a0приятелем за\u00a0границей.']]],
  fix: ['Исправления', [['now', 'Сразу', 'Преподаватель поправит на\u00a0месте и\u00a0попросит повторить.'], ['after', 'После мысли', 'Преподаватель дослушает до\u00a0конца, а\u00a0потом разберёт главные ошибки.']]],
  firm: ['Требовательность', [['soft', 'Мягкая', 'Преподаватель поправит только то, что мешает тебя понять.'], ['even', 'Обычная', 'Преподаватель поправит важное, а\u00a0мелочи пропустит.'], ['firm', 'Высокая', 'Преподаватель поправит каждую неточность и\u00a0будет ждать полных предложений.']]],
  cap: ['Субтитры', [[1, 'Сразу', 'Слова появляются вместе с\u00a0голосом.'], [2, 'После фразы', 'Сначала слушаешь, потом читаешь и\u00a0проверяешь себя.'], [0, 'Скрыты', 'Только на\u00a0слух. Нажми на\u00a0фразу, чтобы прочитать её.']]],
  tr: ['Перевод', [[0, 'По\u00a0нажатию', 'Нажми на\u00a0слово или фразу, чтобы увидеть перевод.'], [1, 'Всегда', 'Перевод виден сразу: под фразами преподавателя и\u00a0в\u00a0заданиях.']]],
  size: ['Размер', [['norm', 'Обычный', 'Текст и\u00a0кнопки обычного размера.'], ['big', 'Крупный', 'Весь текст и\u00a0кнопки крупнее.']]],
  calm: ['Движение', [[0, 'Обычное', 'Свет переливается, страницы плавно сменяют друг друга.'], [1, 'Меньше', 'Свет стоит на\u00a0месте, страницы открываются сразу.']]],
  // the light on the panels, every one has a sample in img/lits.webp
  lit: ['Свет', [['blue', 'Синий'], ['steel', 'Стальной'], ['green', 'Зелёный'], ['amber', 'Янтарный'], ['aura', 'Спектр']]],
  flat: ['Вид света', [[0, 'Переливы'], [1, 'Ровный цвет']]],
  day: ['Минут в\u00a0день', [10, 15, 20, 30, 45, 60].map(n => [n, String(n), `Кольцо на\u00a0странице «Сегодня» закроется за\u00a0${n} минут.`])]
};
const tuneOf = k => TUNES[k][1].find(x => String(x[0]) === String(wayOf(k))) || TUNES[k][1][0];

// a row that opens is seen whole: the page goes along with it as it grows, until a hand takes the page
function inView(li) {
  const from = performance.now(), box = Cab.wide ? $('#cb-m') : window, stop = new AbortController(), end = () => stop.abort();
  let was = from;
  for (const e of ['wheel', 'touchstart', 'keydown']) window.addEventListener(e, end, { passive: true, signal: stop.signal });
  const step = now => {
    if (stop.signal.aborted) return;
    if (!li.isConnected || !li.classList.contains('open')) return end();
    // the pace is that of the clock: a slow device takes larger steps and comes to the same place
    const last = now - from > 1100, pace = 1 - Math.exp(-Math.max(0, now - was) * 0.0165);
    was = now;
    const r = li.getBoundingClientRect(), low = Cab.wide ? innerHeight * 0.93 : $('#cb-nav').getBoundingClientRect().top - 14, up = Cab.brow() + 8, p = li.previousElementSibling, q = p && p.getBoundingClientRect();
    let d = Math.min(r.bottom - low, r.top - up);
    // the line over it does not stay cut in half under the headings
    if (d <= 0.5 && q && q.top < up - 10 && q.bottom > up + 2) d = r.top - up;
    if (last) { if (d > 0.5) box.scrollBy({ top: d, behavior: calmMotion() ? 'instant' : 'smooth' }); return end(); }
    if (d > 0.5) box.scrollBy({ top: calmMotion() ? d : Math.min(d, Math.max(1, d * pace)), behavior: 'instant' });
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
// a row opens in its place, the one that was open closes
function openRow(li, box = li.closest('.ro')) {
  const on = !li.classList.contains('open');
  for (const x of box.querySelectorAll('.ro-r.open')) if (x !== li && !x.contains(li)) x.classList.remove('open');
  li.classList.toggle('open', on);
  for (const x of box.querySelectorAll('.pr-o')) { const r = x.parentElement, me = r.classList.contains('open'); x.inert = !me; x.dataset.shut = me ? '0' : '1'; r.firstElementChild.setAttribute('aria-expanded', String(me)); }
  Cab.under(null);
  if (on) inView(li);
}
// the results of a lesson and of a test are in files of their own (report.js, quiz.js)
const pageOf = s => Pay.closed(s) ? Pay.page(s) : s === 'pay' ? Till : s === 'paid' ? Won : s === 'rep' ? Recap : s === 'stat' ? Stats : s === 'me' ? Me : s === 'test' ? Score : ({ today: Today, plan: PlanPage, work: Tasks, words: WordsPage })[s];
document.addEventListener('theme', () => Cab.dye());
// what has come from another device goes into the open page quietly, when nobody writes or opens anything on it
function renewPage() {
  clearTimeout(Cab.late);
  if (!Cab.s || !$('.cab') || S.L) return;
  const x = document.activeElement;
  if ((x && /^(?:INPUT|TEXTAREA)$/.test(x.tagName)) || $('.un') || !$('#veil').hidden || $('#cb-main .open')) return void (Cab.late = setTimeout(renewPage, 3000));
  const p = pageOf(Cab.s), at = p.at, key = PlanPage.key, m = $('#cb-m'), y = Cab.wide ? m.scrollTop : window.scrollY;
  Cab.dye();
  if (p.close) p.close();
  if (p.start) p.start(at);
  if (Cab.s === 'plan' && PlanPage.list.some(x => x.key === key)) PlanPage.key = key;
  Cab.full = !!p.light().full;
  $('.cab').toggleAttribute('data-f', Cab.full);
  if (!Cab.full) { Cab.back(); Cab.head(true); $('#cb-main').innerHTML = p.html(); Cab.laid(true); }
  Cab.paint();
  if (p.open) p.open();
  if (Cab.wide) { m.scrollTop = y; Dock.sync(p.of || Cab.s); } else window.scrollTo(0, y);
}
document.addEventListener('news', renewPage);
Object.assign(LAND, {
  cab(b, v) { if (S.screen === 'home' && Nav.meet()) return; const sub = b && b.dataset ? b.dataset.sub || '' : ''; if (Cab.s === v && pageOf(v).deep && pageOf(v).deep(sub) < 0 && history.state && history.state.deep && !PREVIEW) return void history.back(); Cab.tap(b, v, sub); },
  row(b) { openRow(b.closest('.ro-r')); },
  'tk-at'(b) { Tasks.pick(b.closest('.ro-r').dataset.k); },
  'pl-at'(b) { PlanPage.pick(b.closest('.ro-r').dataset.k); },
  'pl-mod'(b) { PlanPage.turn(b.closest('.pn').dataset.m); },
  'pl-un'(b, v) { PlanPage.unfold(v); },
  'pl-go'(b) { PlanPage.go(b); },
  'pl-next'() { PlanPage.next(); },
  'pl-shift'(b, v) { S.level = v; S.wish = null; save(); prepSoon(); Cab.to(v); }
});

// ---------- a ruler: a value between two ends ----------
// The marks near the hand rise and follow it, and when it is let go it comes to rest at the nearest of the n places
const rulerHTML = (id, name, n, at, a, b) => `<div class="rul" id="${id}" data-n="${n}" role="slider" tabindex="0" aria-label="${name}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${at + 1}"><div class="rul-m" aria-hidden="true">${'<i></i>'.repeat((n - 1) * (n > 3 ? 8 : 14) + 1)}<b></b></div><p aria-hidden="true"><span>${a}</span><span>${b}</span></p></div>`;
class Ruler {
  constructor(el, said, put) {
    Object.assign(this, { el, said, put, n: Number(el.dataset.n), at: Number(el.getAttribute('aria-valuenow')) - 1, v: 0, marks: [...el.querySelectorAll('i')], hand: el.querySelector('b') });
    this.x = this.to = this.at;
    const m = el.firstElementChild, of = e => { const r = m.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (this.n - 1); };
    let held = false;
    el.addEventListener('pointerdown', e => { if (e.button) return; held = true; try { el.setPointerCapture(e.pointerId); } catch {} this.go(of(e)); });
    el.addEventListener('pointermove', e => { if (held) this.go(of(e)); });
    el.addEventListener('pointerup', e => { if (held) { held = false; this.set(Math.round(of(e))); } });
    el.addEventListener('pointercancel', () => { held = false; this.go(this.at); });
    el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -99, End: 99 }[e.key]; if (d) { e.preventDefault(); this.set(Math.max(0, Math.min(this.n - 1, this.at + d))); } });
    el.setAttribute('aria-valuetext', said(this.at));
    this.draw();
  }
  set(v) {
    this.go(v);
    if (v === this.at) return;
    const was = this.at;
    this.at = v;
    this.el.setAttribute('aria-valuenow', v + 1);
    this.put(v, was);
    this.el.setAttribute('aria-valuetext', this.said(v));
  }
  go(to) {
    this.to = to;
    if (calmMotion()) { this.x = to; return this.draw(); }
    if (this.id) return;
    let last = 0;
    const step = t => {
      const d = last ? Math.min(0.032, (t - last) / 1000) : 0.016;
      last = t;
      for (let i = 0; i < 2; i++) { this.v += ((this.to - this.x) * 380 - this.v * 27) * d / 2; this.x += this.v * d / 2; }
      const rest = Math.abs(this.to - this.x) < 0.002 && Math.abs(this.v) < 0.02;
      if (rest) this.x = this.to;
      this.draw();
      this.id = rest || !this.el.isConnected ? 0 : requestAnimationFrame(step);
    };
    this.id = requestAnimationFrame(step);
  }
  draw() {
    const per = (this.marks.length - 1) / (this.n - 1), p = this.x * per;
    this.marks.forEach((m, i) => { const g = Math.exp(-((i - p) ** 2) / 11); m.style.transform = `scaleY(${((i % per ? 0.3 : 0.52) + g * (i % per ? 0.42 : 0.3)).toFixed(3)})`; m.style.opacity = (0.2 + g * 0.5).toFixed(3); });
    this.hand.style.transform = `translate3d(${(this.x / (this.n - 1) * 100).toFixed(3)}%,0,0)`;
  }
}
// how much English the teacher speaks: by the level, and as the student wishes
const mixAt = () => Math.max(0, Math.min(4, (S.mix || 0) + 2));
const mixAbout = () => `Примерно ${englishShare(S.level === 'A0' ? 'A0' : courseLevel() || 'A1')}% английского`;
