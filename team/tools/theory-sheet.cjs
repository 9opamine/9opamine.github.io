// node team/tools/theory-sheet.cjs a1 light|dark phone|pc out.png [keys] [ms]   every part as the student sees it; ms: a moment of the motion
// Playwright is needed. Prints the parts that are too high or too wide for the card.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../');
const [lv, th = 'light', dev = 'phone', out = 'theory.png', keys = '', ms = ''] = process.argv.slice(2), phone = dev === 'phone';
(async () => {
  const b = await chromium.launch(), W = phone ? 345 : 560, H = phone ? 338 : 380, n = phone ? 5 : 3, p = await b.newPage({ viewport: { width: (W + 26) * n + 26, height: 900 }, deviceScaleFactor: phone ? 1.3 : 1 }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const css = ['app.css', 'figure.css'].map(f => fs.readFileSync(R + f, 'utf8').replace(/url\((["']?)(?!data)/g, `url($1file://${R}`)).join('\n'), page = path.resolve(`_sheet${process.pid}.html`);
  fs.writeFileSync(page, `<!doctype html><html data-theme="${th}"><head><meta charset="utf-8"><style>${css}
    body{background:${th === 'dark' ? '#2a2a2e' : '#d8d8dc'};margin:0;padding:26px;display:grid;grid-template-columns:repeat(${n},${W}px);gap:26px;height:auto;overflow:auto;--acc:${th === 'dark' ? '#ff8a72' : '#d8323f'}}
    .bx{background:var(--bg);height:${H}px;container-type:size;position:relative;overflow:hidden;${phone ? '--ji:start;--al:left' : '--ji:center;--al:center'}} .slide{position:absolute;inset:0;overflow:hidden;padding:0 ${phone ? 0 : 8}px}
  </style></head><body></body></html>`);
  await p.goto('file://' + page); fs.unlinkSync(page);
  const src = f => fs.readFileSync(R + f, 'utf8').replace("'use strict';", '');
  await p.addScriptTag({ content: `var esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), txt = x => esc(x).replace(/ (–|-) /g, '\\u00a0– ').replace(/(^|\\s)([а-яё]{1,2}) /gi, '$1$2\\u00a0'), marked = x => txt(x).replace(/\\*\\*(.+?)\\*\\*/g, '<mark>$1</mark>').replace(/\\*/g, ''), EASE = 'cubic-bezier(.22,1,.36,1)', SPRING = 'cubic-bezier(.3,1.4,.5,1)', calmMotion = () => false, topicOf = () => null, $ = (q, n = document) => n.querySelector(q);\n${src('theory.js')}\n${src('figure.js')}\n${src(`theory/${lv.toLowerCase()}.js`)}\nwindow.sheet = (want, ms) => { const bad = []; for (const L in THEORY) for (const k in THEORY[L]) { const id = k.split('.')[1]; if (want && !want.includes(id)) continue; THEORY[L][k].parts.forEach((q, i) => { const d = document.createElement('div'); d.className = 'bx'; d.innerHTML = '<div class="slide k-theory"><div class="bd"><h3>' + marked(q.t) + '</h3>' + theoryHTML(q) + '</div></div>'; document.body.append(d); const bd = d.querySelector('.bd'), f = d.querySelector('.fg'); if (bd.scrollHeight > d.clientHeight + 1) bad.push(id + ' ' + (i + 1) + ': выше карточки на ' + (bd.scrollHeight - d.clientHeight)); if (f && f.scrollWidth > d.clientWidth + 1) bad.push(id + ' ' + (i + 1) + ': шире карточки'); }); } if (ms) for (const f of document.querySelectorAll('.fg-v')) { Fig.play(f); for (const a of f._fg || []) { a.pause(); a.currentTime = +ms; } } return bad; };` });
  const bad = await p.evaluate(([k, ms]) => window.sheet(k ? k.split(',') : null, ms), [keys, ms]);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: out, fullPage: true });
  console.log(out, bad.length ? bad.join('\n') : 'всё помещается', errs.length ? 'ошибки: ' + errs.slice(0, 3).join(' | ') : ''); await b.close();
})();
