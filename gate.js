'use strict';
// The way into the first lesson: a page of its own. A sun of dots stands on the lower edge in the colours of the teacher
// and rises with the student's voice, so it is seen at once that the microphone works. Then it flies to the place where
// the teacher's light stands in the call and becomes that light.

// ---------- the sun of dots ----------
// After "Dither" of Magic UI (MIT, see LICENSES.md), its picture "horizon": the light is drawn small and soft, then each
// dot of a coarse grid is on or off by an 8 by 8 Bayer matrix.
class Dither {
  static VERT = '#version 300 es\nvoid main(){vec2 c=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(c,0.,1.);}';
  // S: size in CSS pixels; C: middle of the sun; Q: its half width and height; Y: the height the dots may reach, so that
  // they never stand behind the words; LV: the voice; BL: 1 when the sun has become a ball
  static FIELD = `#version 300 es
precision highp float;uniform vec2 V,S,C,Q;uniform float T,LV,BL,Y;out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){s+=a*noise(p);p=m*p*2.+11.7;a*=.5;}return s;}
void main(){
 vec2 uv=gl_FragCoord.xy/V,p=uv*S,d=(p-C)/Q;
 float w=fbm(vec2(atan(d.y,d.x)*1.8,T*.04))-.5,rim=length(d)*(1.+.14*w*(1.-BL));
 float sun=exp(-3.4*max(rim-.42-.10*LV,0.))*(.78+.10*LV);
 float h=max(p.y-(C.y+.15*Q.y),0.)/Q.y,dr=(fbm(vec2(p.x/320.,T*.03))-.5)*2.4;
 float band=.5+.5*sin(log(1.+7.*h)*8.-T*.45-LV*1.6+dr),haze=smoothstep(.25,.95,band)*exp(-1.9*h)*(.5+.35*LV)*(1.-BL);
 float ground=exp(-p.y/22.)*.32*(1.-BL),side=mix(smoothstep(0.,.14,uv.x)*smoothstep(1.,.86,uv.x)*smoothstep(Y,Y*.62,p.y),1.,BL);
 float ball=smoothstep(1.02,.96,length(d))*(.55+.45*smoothstep(-1.,1.,d.y-.4*d.x+w));
 o=vec4(clamp(mix((sun*(1.+haze)+haze*.35+ground)*side*(1.+.04*sin(T*.4)),ball,BL),0.,1.),0.,0.,1.);
}`;
  static DOTS = `#version 300 es
precision highp float;uniform sampler2D F;uniform vec2 V;uniform vec4 P[4];uniform float I;out vec4 o;
float bayer(vec2 c){float s=0.,w=16.;c=floor(c);for(int i=0;i<3;i++){vec2 b=mod(c,2.);s+=w*mod(2.*b.x+3.*b.y,4.);c=floor(c*.5);w*=.25;}return (s+.5)/64.;}
void main(){
 vec2 uv=gl_FragCoord.xy/V;
 float v=texture(F,uv).r+.55*(textureLod(F,uv,1.).r*.45+textureLod(F,uv,2.2).r*.35+textureLod(F,uv,3.4).r*.2);
 float x=max(v-.85,0.);v=min(v,.85)+x/(1.+4.*x);v=clamp(v*I,0.,1.);v=max(v-.02,0.)/.98;
 float a=v*3.;int i=int(min(floor(a),2.));
 o=mix(P[i],P[i+1],a-float(i))*step(bayer(gl_FragCoord.xy),v);
}`;
  constructor(canvas, colors, o = {}) {
    this.c = canvas;
    this.dot = o.dot || 2;
    this.level = 0;
    this.lv = 0;
    this.t = 10;
    this.at = { ...o.at };
    this.to = null;
    if (!this.setup()) return;
    this.ok = true;
    this.paint(colors, true);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; });
    this.vis = () => { if (!document.hidden) this.start(); };
    document.addEventListener('visibilitychange', this.vis);
    this.start();
  }
  setup() {
    const gl = this.gl = this.c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
    if (!gl) return false;
    this.c.style.visibility = 'hidden';
    this.sh = new Shaders(gl, [[Dither.VERT, Dither.FIELD, ['V', 'S', 'C', 'Q', 'T', 'LV', 'BL', 'Y']], [Dither.VERT, Dither.DOTS, ['F', 'V', 'P', 'I']]]);
    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fb = gl.createFramebuffer();
    return true;
  }
  // true when the card is ready to draw
  prepare() {
    const made = this.sh.get();
    if (made === false) { this.end(); const g = $('.gate'); if (g) g.classList.add('flat'); }
    if (!made) return false;
    [this.field, this.dots] = made;
    this.sh = null;
    return this.ready = true;
  }
  // four colours with their strength, from the faintest dots to the brightest
  paint(list, now) {
    this.want = list.map(([h, a]) => [...hexRgb(h).map(x => x / 255 * a), a]);
    if (now || !this.pal) this.pal = this.want.map(x => x.slice());
  }
  // where the sun goes: middle, half width and height, 1 when it becomes a ball
  fly(to, ms) { this.from = { ...this.at }; this.to = to; this.go = 0; this.ms = ms; }
  start() {
    if (!this.ok || this.on) return;
    this.on = true;
    this.last = 0;
    const step = now => {
      if (!this.on) return;
      requestAnimationFrame(step);
      if (document.hidden) { this.on = false; return; }
      // the dots read as a still picture, so thirty frames a second are enough; the flight takes them all
      if (!this.to && this.last && now - this.last < 30) return;
      this.frame(now);
    };
    requestAnimationFrame(step);
  }
  frame(now) {
    if (this.veil || (!this.ready && !this.prepare())) return;
    const { gl, c } = this, cw = c.clientWidth, ch = c.clientHeight, dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0.033;
    this.last = now;
    if (!cw || !ch || !this.ok) return;
    const w = Math.max(8, Math.round(cw / this.dot)), h = Math.max(8, Math.round(ch / this.dot)), fw = Math.max(4, Math.round(cw * 0.5)), fh = Math.max(4, Math.round(ch * 0.5));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    if (this.fw !== fw || this.fh !== fh) {
      Object.assign(this, { fw, fh });
      gl.bindTexture(gl.TEXTURE_2D, this.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
    }
    this.t += dt * (calmMotion() ? 0.2 : 1);
    this.lv += (this.level - this.lv) * (1 - Math.exp(-dt * (this.level > this.lv ? 14 : 4)));
    const k = 1 - Math.exp(-dt * 5);
    this.pal = this.pal.map((p, i) => p.map((x, j) => x + (this.want[i][j] - x) * k));
    if (this.to) {
      const q = Math.min(1, this.go += dt * 1000 / this.ms), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      for (const n in this.to) this.at[n] = this.from[n] + (this.to[n] - this.from[n]) * e;
      this.at.ball = this.from.ball + (this.to.ball - this.from.ball) * Math.max(0, Math.min(1, (q - 0.35) / 0.65));
      if (q === 1) this.to = null;
    }
    const a = this.at, f = this.field, d = this.dots;
    gl.useProgram(f.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.viewport(0, 0, fw, fh);
    gl.uniform2f(f.u.V, fw, fh);
    gl.uniform2f(f.u.S, cw, ch);
    gl.uniform2f(f.u.C, a.x, ch - a.y);
    gl.uniform2f(f.u.Q, a.w, a.h * (1 + 0.16 * this.lv * (1 - a.ball)));
    gl.uniform1f(f.u.T, this.t);
    gl.uniform1f(f.u.LV, this.lv);
    gl.uniform1f(f.u.BL, a.ball);
    gl.uniform1f(f.u.Y, a.top);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.useProgram(d.p);
    gl.viewport(0, 0, w, h);
    gl.uniform2f(d.u.V, w, h);
    gl.uniform4fv(d.u.P, this.pal.flat());
    gl.uniform1f(d.u.I, 0.8);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (this.c.style.visibility) { this.veil = true; unveil(gl, this.c, () => { this.veil = false; this.last = 0; }); }
  }
  end() { this.on = false; if (!this.ok) return; this.ok = false; document.removeEventListener('visibilitychange', this.vis); const x = this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
}

// ---------- the page ----------
const Gate = {
  sun: null, step: '', ear: null, early: null,
  // on a dark page the dots go from the second colour of the teacher to its brightest, on a light one to its deepest
  colours: t => Theme.now === 'dark' ? [[t.o[3], 0.42], [t.o[2], 0.85], [t.o[1], 1], [t.o[0], 1]] : [[t.o[3], 0.5], [t.o[1], 0.8], [t.o[2], 1], [t.o[2], 1]],
  // the sun takes the room that the words leave
  place() {
    const W = window.innerWidth, H = window.innerHeight;
    // held sideways a phone has only a strip for it
    if (lying()) return { x: W / 2, y: H + 8, w: W * 0.42, h: Math.max(46, H * 0.17), top: Math.max(46, H * 0.2), ball: 0 };
    const m = $('#g-mid'), last = m && m.lastElementChild, top = Math.max(90, H - (last ? last.offsetTop + last.offsetHeight + m.offsetTop : H * 0.6) - 18), r = Math.min(W * 0.62, H * 0.42, top * 1.02);
    return { x: W / 2, y: H + r * 0.15, w: Math.max(r * 1.2, W * 0.4), h: r, top, ball: 0 };
  },
  open() {
    screenIn('gate');
    Wire.seen('gate');
    document.title = 'Первый урок · ' + BRAND;
    const t = teacher();
    app.innerHTML = `<div class="gate" style="${tv(t)}">
      <canvas class="g-sun" aria-hidden="true"></canvas>
      <header class="g-top">${LOGO}<div class="c-acts">${themeBtn()}<button class="ib" data-act="home" aria-label="На главную">${IC.x}</button></div></header>
      <main class="g-mid" id="g-mid"></main>
    </div>`;
    this.show('ask');
    try { this.sun = new Dither($('.g-sun'), this.colours(t), { at: this.place(), dot: window.innerWidth < 760 ? 2 : 3 }); } catch (e) { console.warn(e); this.sun = null; }
    $('.gate').classList.toggle('flat', !(this.sun && this.sun.ok));
    Theme.put();
    // what the lesson needs is fetched while the student reads
    this.early = { at: Date.now(), models: loadModels(), vad: loadVad() };
  },
  text(step, note) {
    const t = teacher();
    if (step === 'wait') return ['Проверяем микрофон', 'Разреши микрофон', 'Браузер спрашивает об этом в своём окне.'];
    if (step === 'hear') return ['Проверяем микрофон', 'Скажи «Hello»', 'Как только тебя станет слышно, урок начнётся.'];
    if (step === 'go') return ['Проверяем микрофон', 'Слышу тебя', ''];
    return ['Первый урок, 10 минут', `Твой преподаватель — ${t.ru}`, note || 'Познакомимся, определим уровень и пройдём первую тему. Отвечай вслух, по-русски или по-английски.'];
  },
  show(step, note) {
    const mid = $('#g-mid'), t = teacher(), fresh = this.step !== step;
    if (!mid) return;
    this.step = step;
    const [k, h, p] = this.text(step, note);
    const who = step === 'ask' ? `<div class="g-who" role="radiogroup" aria-label="Преподаватель">${TEACHERS.map(x => `<button role="radio" data-act="gate-who" data-v="${x.id}" aria-checked="${x.id === t.id}" aria-label="${x.ru}: ${x.tag.toLowerCase()}">${orbHTML(x)}<span>${x.ru}</span></button>`).join('')}</div>` : '';
    const foot = step === 'ask' ? `<div class="g-go"><button class="btn big" data-act="gate-mic">${IC.mic}<span>${note ? 'Попробовать ещё раз' : 'Включить микрофон'}</span></button><button class="link" data-act="gate-text">Сейчас не могу говорить</button></div>`
      : step === 'hear' ? '<button class="link" data-act="gate-go">Начать без проверки</button>' : '';
    mid.innerHTML = `<p class="g-kick">${k}</p><h1>${h}</h1>${p ? `<p class="g-sub${note ? ' bad' : ''}">${esc(p)}</p>` : ''}${who}${foot}`;
    tidy(mid);
    if (fresh) [...mid.children].forEach((n, i) => move(n, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 720, delay: 50 * i, fill: 'backwards' }));
    if (this.sun && this.sun.ok) this.sun.fly(this.place(), 900);
  },
  who(id) {
    S.teacher = id;
    save();
    const t = teacher(), h = $('#g-mid h1');
    $('.gate').style.cssText = tv(t);
    for (const b of document.querySelectorAll('.g-who button')) b.setAttribute('aria-checked', String(b.dataset.v === id));
    h.textContent = this.text('ask')[1];
    move(h, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420 });
    this.paint();
  },
  paint() { if (this.sun && this.sun.ok) this.sun.paint(this.colours(teacher())); },
  // the microphone is opened by the tap, so the browser lets the teacher's voice sound as well
  async mic() {
    if (!canTalk()) return this.show('ask', NO_VOICE);
    Snd.init(newAudio());
    // when the microphone is allowed already, there is nothing to ask
    const late = setTimeout(() => { if (S.screen === 'gate' && this.step === 'ask') this.show('wait'); }, 450);
    try {
      await Snd.startMic(f => { if (this.ear) { this.ear.push(f); if (this.sun) this.sun.level = Math.min(1, this.ear.level * 9); } });
      clearTimeout(late);
      if (S.screen !== 'gate') return S.L ? null : Snd.stop();
      let net = null;
      try { const buf = await this.early.vad; net = buf ? new Hear.Vad(buf.slice(0)) : null; } catch {}
      const no = () => {};
      this.ear = new Hear.Ear(net, { maybe: no, start: no, audio: no, far: no, end: () => this.heard() });
      this.ear.pause = () => 320;
      this.ear.auto = true;
      this.show('hear');
    } catch (err) { clearTimeout(late); if (S.screen === 'gate') { Snd.stop(); this.show('ask', micError(err)); } }
  },
  heard() { if (this.step !== 'hear') return; this.show('go'); setTimeout(() => { if (S.screen === 'gate' && this.step === 'go') this.leave(); }, 650); },
  // into the lesson: the words go, the sun flies to the place of the teacher's light and gives way to it
  // text: without a microphone, the student answers in writing
  leave(text = false) {
    const cv = $('.g-sun'), sun = this.sun;
    this.ear = null;
    this.step = '';
    this.sun = null;
    if (cv && sun && sun.ok && !calmMotion()) { cv.className = 'g-sun fly'; document.body.append(cv); } else { if (sun) sun.end(); if (cv) cv.remove(); }
    startLesson(this.early && Date.now() - this.early.at < 120000 ? this.early : null, text);
    if (!cv || !cv.isConnected) return;
    const at = S.L && S.L.orb && S.L.orb.to, c = $('.c-light');
    if (!at) { sun.end(); return cv.remove(); }
    if (c) move(c, [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 1500, easing: 'linear' });
    sun.level = 0;
    sun.fly({ x: at.x, y: at.y, w: at.r, h: at.r, top: window.innerHeight * 2, ball: 1 }, 950);
    const a = move(cv, [{ opacity: 1 }, { opacity: 1, offset: 0.62 }, { opacity: 0 }], { duration: 1500, easing: 'linear', fill: 'forwards' }), done = () => { see.disconnect(); sun.end(); cv.remove(); };
    // a message that opens meanwhile is not covered by it
    const see = new MutationObserver(() => { const o = getComputedStyle(cv).opacity; a.cancel(); move(cv, [{ opacity: o }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = done; });
    if (a && $('#veil')) see.observe($('#veil'), { attributeFilter: ['hidden'] });
    if (a) a.onfinish = done; else done();
  },
  // another screen, or the page went to the background
  close() {
    if (this.sun) this.sun.end();
    Object.assign(this, { sun: null, ear: null, step: '' });
    if (!S.L) Snd.stop();
  }
};
document.addEventListener('theme', () => Gate.paint());
document.addEventListener('visibilitychange', () => { if (document.hidden && S.screen === 'gate' && Gate.step !== 'ask' && Gate.step !== 'wait') { Gate.ear = null; Snd.stop(); Gate.show('ask'); } });
window.addEventListener('resize', () => { if (Gate.sun && Gate.sun.ok) { Gate.sun.to = null; Gate.sun.at = Gate.place(); } });
