// The real page, a made-up Google and a made-up microphone: the lesson can be played step by step, the same way every time.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const REPO = process.env.SITE || path.join(__dirname, '../..'), SP = path.join(__dirname, 'speech');
// the page is served under its own https address on this machine: a key only for this folder is made at the first start
if (!fs.existsSync(path.join(__dirname, 'key.pem'))) require('child_process').execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', path.join(__dirname, 'key.pem'), '-out', path.join(__dirname, 'cert.pem'), '-days', '30', '-subj', '/CN=9opamine.github.io'], { stdio: 'ignore' });
fs.writeFileSync(path.join(__dirname, 'spki.txt'), require('crypto').createHash('sha256').update(new (require('crypto').X509Certificate)(fs.readFileSync(path.join(__dirname, 'cert.pem'))).publicKey.export({ type: 'spki', format: 'der' })).digest('base64'));
fs.mkdirSync('v', { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.bin': 'application/octet-stream', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.ico': 'image/x-icon', '.webmanifest': 'application/json', '.json': 'application/json' };
// the site itself is served by a small local server under its real address, so scripts, worklets and rules of the page work as on the real one
const https = require('https');
let port = 0;
const serve = () => new Promise(res => {
  if (port) return res(port);
  const srv = https.createServer({ key: fs.readFileSync(path.join(__dirname, 'key.pem')), cert: fs.readFileSync(path.join(__dirname, 'cert.pem')) }, (q, r) => {
    let f = decodeURIComponent(new URL(q.url, 'https://x').pathname);
    if (f === '/') f = '/index.html';
    const file = path.join(REPO, f);
    if (!file.startsWith(REPO) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { r.writeHead(404); return r.end(); }
    const size = fs.statSync(file).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), type = TYPES[path.extname(file)] || 'text/plain';
    if (m) { const a = +m[1], b = m[2] ? +m[2] : size - 1; r.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 }); return fs.createReadStream(file, { start: a, end: b }).pipe(r); }
    r.writeHead(200, { 'content-type': type, 'content-length': size, 'accept-ranges': 'bytes' });
    fs.createReadStream(file).pipe(r);
  });
  srv.listen(0, '127.0.0.1', () => { port = srv.address().port; srv.unref(); res(port); });
});
async function launch(args = []) {
  const at = await serve();
  return watched(await chromium.launch({
    proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: '9opamine.github.io' } : undefined,
    args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--host-resolver-rules=MAP 9opamine.github.io 127.0.0.1:${at}`, `--ignore-certificate-errors-spki-list=${fs.readFileSync(path.join(__dirname, 'spki.txt'), 'utf8').trim()}`, ...args] }));
}
// AUD=1: every picture a bench takes is looked over first (audit.js), and what is wrong on it is written down
function watched(b) {
  if (!process.env.AUD) return b;
  const code = require('./audit.js'), nc = b.newContext.bind(b), np0 = b.newPage.bind(b);
  const page = p => { const ss = p.screenshot.bind(p); p.screenshot = async (o = {}) => { const r = await p.evaluate(code).catch(e => ['AUDIT ' + e.message.slice(0, 120)]); if (r.length) console.log('AUD ' + (o.path || '').replace(/^v\//, '') + '\n    ' + r.slice(0, 24).join('\n    ')); return ss(o); }; return p; };
  b.newContext = async o => { const c = await nc(o), np = c.newPage.bind(c); c.newPage = async () => page(await np()); return c; };
  b.newPage = async o => page(await np0(o));
  return b;
}
async function open(o = {}) {
  const b = o.browser || await launch(o.args);
  const ctx = await b.newContext({ viewport: { width: o.w || 1440, height: o.h || 900 }, colorScheme: o.dark ? 'dark' : 'light', deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, isMobile: !!o.touch, reducedMotion: o.calm ? 'reduce' : 'no-preference', locale: 'ru-RU', recordVideo: o.video ? { dir: o.video, size: { width: o.w || 1440, height: o.h || 900 } } : undefined });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', e => { errs.push(e.message); if (errs.length < 6) console.log('PAGE ERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join(' | ')); });
  p.on('console', m => { if (/error|warning/.test(m.type()) && !/GPU stall|GL Driver|WebGL|swiftshader/i.test(m.text())) console.log('CONSOLE', m.type(), m.text().slice(0, 300)); });
  // our own account server is not here unless a test brings one
  await p.route('https://studella-api.nazarpodvusochkui.workers.dev/**', r => o.api ? o.api(r) : r.abort());
  if (!o.real) {
    await p.route('https://ai-tutor.nazarpodvusochkui.workers.dev/**', async r => {
      const u = r.request().url();
      if (o.api && /\/api\//.test(u)) return o.api(r);
      if (/\/v1beta\/models$/.test(u)) return r.fulfill({ json: { models: [{ name: 'models/gemini-4-live', supportedGenerationMethods: ['bidiGenerateContent'] }, { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] }] } });
      if (/\/translate$/.test(u)) return r.fulfill({ status: 501, json: { error: { status: 'NO_KEY' } } });
      if (/generateContent/.test(u)) { const q = r.request().postData() || ''; const say = async x => { if (o.slow) await new Promise(k => setTimeout(k, o.slow)); return r.fulfill({ json: { candidates: [{ content: { parts: [{ text: typeof x === 'string' ? x : JSON.stringify(x) }] } }] } }); };
        if (/You write the homework for one/.test(q)) return o.work === null ? r.fulfill({ status: 500, json: {} }) : say(o.work || require('./work.json'));
        if (/student of English \(level/.test(q)) return say('Прошлое лето уже закончилось. Вспомни, какую форму глагол получает в прошедшем времени: например, see превращается в saw.');
        if (/You check a short homework text/.test(q)) return say(o.check || { good: 'Ты связно рассказал о выходных и уместно вставил picnic.', fixes: [{ was: 'We go to the lake', now: 'We went to the lake', why: 'Это уже случилось, глагол нужен в прошедшем времени.' }, { was: 'it was very fun', now: 'it was a lot of fun', why: 'Fun здесь существительное, very с ним не сочетается.' }], better: 'We ended up staying there until sunset.' });
        if (/Decide whether their version is correct/.test(q)) return say(o.mine || { right: true, why: '' });
        if (/You keep the notes of a running English lesson/.test(q)) return say(o.sum || { sum: 'They talked about the weekend; the student has a cat called Barsik.', facts: ['есть кот Барсик'], name: '' });
        if (/one entry for the dictionary/.test(q)) return say({ en: 'window', ru: 'окно', ex: 'Open the window, please.' });
 if (o.pack && /-minute English lesson/.test(q)) { if (o.packLate) await new Promise(k => setTimeout(k, o.packLate)); o.packAsked = (o.packAsked || 0) + 1; return r.fulfill({ json: { candidates: [{ content: { parts: [{ text: JSON.stringify(o.pack) }] } }] } }); } return r.fulfill({ json: { candidates: [{ content: { parts: [{ text: /JSON/.test(q) ? '{"en":"brother","ru":"брат"}' : 'Перевод фразы на русский язык.' }] } }] } }); }
      return r.fulfill({ json: {} });
    });
  }
  const clips = {};
  for (const n of (o.clips || ['t_t1', 't_t2', 't_t3', 'm_is', 'm_hi', 'm_driver', 'm_went', 'm_ok', 'm_about', 'm_wrong', 'm_why', 'm_level', 'm_yes', 'm_sister'])) { const f = path.join(SP, n + '.pcm'); if (fs.existsSync(f)) clips[n] = fs.readFileSync(f).toString('base64'); }
  if (o.init) await p.addInitScript(o.init);
  await p.addInitScript(({ clips, real, store, seed, voices, once }) => {
    // once: the storage is filled for the first page only, so a test sees what a reload really leaves
    if (!once || !sessionStorage.getItem('__seed')) for (const [k, v] of Object.entries(store || {})) localStorage.setItem('live.' + k, JSON.stringify(v));
    if (once) sessionStorage.setItem('__seed', '1');
    // ---- a microphone fed from clips, with an optional echo of the speakers
    const dec = s => { const x = atob(s), n = x.length >> 1, f = new Float32Array(n); for (let i = 0; i < n; i++) { let v = x.charCodeAt(2 * i) | (x.charCodeAt(2 * i + 1) << 8); if (v > 32767) v -= 65536; f[i] = v / 32768; } return f; };
    const mic = window.__mic = { echo: 0, noise: 0.0008, ctx: null, dst: null };
    const AC = window.AudioContext;
    window.AudioContext = class extends AC { constructor(o) { super(o); mic.ctx = this; } };
    navigator.mediaDevices.getUserMedia = async () => {
      const c = mic.ctx; mic.dst = c.createMediaStreamDestination();
      const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * mic.noise;
      const ns = c.createBufferSource(); ns.buffer = nb; ns.loop = true; ns.connect(mic.dst); ns.start();
      if (mic.echo) { const g = c.createGain(), dl = c.createDelay(1); g.gain.value = mic.echo; dl.delayTime.value = 0.06; Snd.out.connect(dl); dl.connect(g); g.connect(mic.dst); }
      return mic.dst.stream;
    };
    window.__say = (name, vol = 1) => { const c = mic.ctx, f = dec(clips[name]), bf = c.createBuffer(1, f.length, 24000); bf.getChannelData(0).set(f); const s = c.createBufferSource(), g = c.createGain(); g.gain.value = vol; s.buffer = bf; s.connect(g); g.connect(mic.dst); s.start(); return f.length / 24000; };
    if (voices) { const V = [{ name: 'Samantha', lang: 'en-US', voiceURI: 'x' }]; let t = 0; Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speaking: false, pending: false, getVoices: () => V, speak(u) { window.__spoken = (window.__spoken || []).concat(u.text); this.speaking = true; setTimeout(() => u.onstart && u.onstart({}), 60); t = setTimeout(() => { this.speaking = false; u.onend && u.onend({}); }, 60 + u.text.length * 60 / u.rate); }, cancel() { clearTimeout(t); this.speaking = false; }, addEventListener() {} } }); window.SpeechSynthesisUtterance = class { constructor(x) { this.text = x; } }; }
    if (real) return;
    // ---- a server that does what the test tells it
    window.__sent = []; window.__on = null; window.__lines = [];
    // a lesson goes over several short lines: the teacher speaks on the one in use
    Object.defineProperty(window, '__ws', { get: () => (window.Live && window.Live.ws) || window.__lines[window.__lines.length - 1] || null });
    const pcmOut = (dur, k) => { const src = atob(clips['t_t' + (1 + k % 3)]), n = Math.round(dur * 24000) * 2; let s = ''; while (s.length < n) s += src.slice(0, n - s.length); return btoa(s.slice(0, n)); };
    window.WebSocket = class {
      constructor(u) { this.url = u; this.readyState = 0; this.bufferedAmount = 0; window.__lines.push(this); this.no = window.__lines.length; setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); }, 80); }
      send(s) { const m = JSON.parse(s); m.line = this.no; if (!(m.realtimeInput && m.realtimeInput.audio)) window.__sent.push(m); if (m.setup) setTimeout(() => this.push({ setupComplete: {} }), 90); if (window.__on) window.__on(m); }
      push(o) { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: JSON.stringify(o) }); }
      close(code) { this.readyState = 3; setTimeout(() => this.onclose && this.onclose({ code: code || 1005, reason: '' }), 20); }
    };
    let k = 0;
    // the teacher says a text; the sound comes faster than it is played, the words come with the sound
    window.__teach = async (text, o = {}) => {
      const ws = window.__ws, ws_ = text.split(/(?<=\s)/), per = 3, id = ++k; window.__cur = id;
      for (let i = 0; i < ws_.length; i += per) {
        if (window.__cur !== id) return false;
        const part = ws_.slice(i, i + per).join(''), dur = Math.max(0.3, part.length / 14);
        ws.push({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcmOut(dur, id) } }] }, outputTranscription: { text: part } } });
        await new Promise(r => setTimeout(r, o.gap || 70));
      }
      if (o.more) return true;
      ws.push({ serverContent: { generationComplete: true } });
      setTimeout(() => ws.push({ serverContent: { turnComplete: true } }), 300);
      return true;
    };
    window.__tool = (name, args = {}) => { const id = 'c' + (++k); window.__ws.push({ toolCall: { functionCalls: [{ id, name, args }] } }); const r = window.__sent.filter(m => m.toolResponse).pop(); return r && r.toolResponse.functionResponses[0].response.result; };
    window.__heard = text => window.__ws.push({ serverContent: { inputTranscription: { text } } });
  }, { clips, real: !!o.real, store: o.guest ? o.store : inside(o.store), voices: o.voices !== false, once: !!o.once });
  // the bare address is the main page for everybody; the pages of a student begin at #today. at: any other address
  const st = o.guest ? o.store : inside(o.store);
  await p.goto('https://9opamine.github.io/' + (o.at !== undefined ? o.at : st && st.acc ? '#today' : ''));
  await p.waitForFunction(() => typeof Late === 'undefined' || Late.here, null, { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => { window.S = S; window.Snd = Snd; window.Live = Live; if (typeof Caps !== 'undefined') window.Caps = Caps; });
  return { b, ctx, p, errs };
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function inside(st) { return st && st.trial && st.acc === undefined && !st.join ? { met: true, acc: { name: st.name || '', mail: 'sasha@example.com', at: Date.now() - 9e8, trial: true, pw: true, ask: 'new', totp: false, spare: 0, ids: [], keys: [], dev: [], log: [] }, ...st } : st; }
module.exports = { inside, open, launch, sleep, REPO };
