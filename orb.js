'use strict';
// The teacher is a light. While you only talk, it is a ball in the middle: full while the teacher speaks, a thin ring
// while it listens, and the ring moves with the student's voice. When a card needs the place, the same ball grows and sinks
// until only its upper edge is seen: a soft arc between the card and the words. One picture on the whole screen, so nothing
// is cut or jumps.
// Without WebGL the plain ball underneath (CSS) stays, so nothing here is needed for the lesson itself.
(() => {
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 R;uniform vec4 K;uniform vec2 G;uniform float T,W,LV,RG,HR,TH,DK,FL,U;uniform vec3 A,B,C,D;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float gn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1)),f-vec3(1)),u.x),u.y),u.z);}
void main(){
 // K: the middle, the radius and how much of the ball itself is seen; G: how far the light reaches, and 1 when it is a horizon
 vec2 f=gl_FragCoord.xy,p=f-K.xy;
 float r=length(p),rad=K.z,d=r/rad,aa=1.3/rad,up=p.y/max(r,1.)*.5+.5,hx=(f.x-K.x)/R.x;
 // the ball shines only outwards. The horizon also a little inwards, it moves with the voice and goes out at the sides
 float y=(r-rad)/G.x;
 if(G.y>.001)y+=G.y*(.05+.20*HR+.14*LV)*gn(vec3(hx*3.4,T*.7,3.));
 float o=max(0.,y)+G.y*max(0.,-y)*3.4,sd=mix(1.,1.-.72*smoothstep(.12,.56,abs(hx)),G.y);
 // the way round the ball, or along the horizon: a direction and not an angle, so there is no seam while one becomes the other
 vec2 dv=mix(p/max(r,1.),vec2(sin(hx*4.4),cos(hx*4.4)),G.y);
 float run=mix(1.,.14+1.25*pow(max(0.,.5+.5*dot(dv,vec2(sin(T*2.5),cos(T*2.5)))),2.2),TH);
 vec3 a_=mix(A,vec3(.86,1.,.91),FL),b_=mix(B,vec3(.27,.93,.57),FL),c_=mix(C,vec3(.05,.62,.34),FL),e_=mix(D,vec3(.30,.85,.75),FL);
 vec3 col=vec3(0.);float al=0.;
 if(o<6.){
  vec2 q=f/U;
  float n=gn(vec3(q*.60,W*.13)),m=gn(vec3(q*.42+vec2(7.,2.),W*.10));
  // the border of the light is not a circle: it breathes
  float w=o*(1.+(.9+.5*G.y)*n*smoothstep(0.,.9,o)),e1=exp(-w*7.),e2=exp(-w*2.1),e3=exp(-w*.80);
  float br=mix(.62+.62*LV,.30+.75*HR,RG)*mix(.55+.45*up,1.,G.y)+.40*FL;
  float g=mix(e1*.36+e2*.30+e3*.16,e1*.44+e2*.30+e3*.13,G.y)*br*mix(1.,run,.35+.65*RG)*sd;
  // the line itself: as thin as a hair, so the eye sees where the card ends
  if(G.y>.001){float ln=y*G.x/(U*.0062);g+=G.y*exp(-ln*ln)*(.34+.30*LV+.34*HR+.3*FL)*sd*mix(1.,run,.6*RG);}
  // from the edge outwards: the light of the teacher, then its depth, and the second colour drifts through it
  vec3 h=mix(c_,b_,clamp(e2*1.25,0.,1.));
  h=mix(h,e_,clamp(smoothstep(-.16,.30,m+.16*dot(dv,vec2(cos(W*.12),sin(W*.12))))*smoothstep(.05,1.2,w)*.9,0.,1.));
  h=mix(h,a_,e1*.36);
  // on a light page the horizon has deeper colours: it is thin, and white swallows it
  if(G.y>.001&&DK<.5)h=mix(h,h*h*1.05,.55*G.y);
  col=h*g*(DK>.5?1.:mix(.6,.92,G.y));al=max(col.r,max(col.g,col.b));
 }
 float in_=(1.-smoothstep(1.-aa,1.+aa,d))*K.w;
 if(in_>.001){
  float z=sqrt(max(0.,1.-min(d,1.)*min(d,1.))),t=W*.20;vec2 s=p/rad,v=s*mix(1.05,.72,z);
  float n1=gn(vec3(v*.80,t+3.1)),n2=gn(vec3(v*.86+vec2(5.2,1.3),-t*1.3));
  float m=gn(vec3(v*.95+vec2(n1,n2)*1.05,t*.9+7.));
  // liquid light: a soft fall from the brightest side to the depth, folded slowly by the flow
  float l=dot(s,vec2(-.26,.56))+m*1.05+.10+LV*.12;
  vec3 x=mix(c_*(DK>.5?.46:.8),c_,smoothstep(-.78,-.22,l));
  x=mix(x,b_,smoothstep(-.34,.26,l));
  x=mix(x,e_,smoothstep(.02,.95,dot(s,vec2(.52,-.50))+n2*1.0+.12)*.86);
  x=mix(x,a_,smoothstep(.16,.92,l+n1*.35)*.94);
  float rim=pow(1.-z,3.);
  x*=mix(.86,1.,smoothstep(0.,.5,z));
  x+=rim*mix(b_,a_,.75)*(.10+.46*smoothstep(.3,1.,up));
  // listening: the light goes to the edge and moves there with the voice
  float wob=gn(vec3(s*2.2,T*.9))*HR*.9,e=pow(clamp(1.-z+wob*.35*(1.-z),0.,1.),2.2);
  vec3 y=(DK>.5?x*.06:mix(vec3(1.),b_,.10))+e*mix(mix(b_,e_,smoothstep(-.25,.35,n2+s.x*.35)),a_,.22+.34*up)*(.58+1.05*HR)*run;
  // on a light page the same ring is a pearl: white inside, the colours of the teacher along the edge
  if(DK<.5){vec3 k=mix(mix(b_,c_,.18),e_,smoothstep(-.42,.46,n2*1.2+s.x*.55-s.y*.30));y=mix(mix(vec3(1.),mix(a_,e_,.35+.4*s.x),.10+.10*n1),k,clamp(e*(.95+1.1*HR)*run,0.,1.));y+=(1.-y)*.55*smoothstep(.62,.0,length(s-vec2(-.34,.44)))*(1.-e);}
  x=mix(x,y,RG);
  col=mix(col,clamp(x,0.,1.),in_);al=mix(al,1.,in_);
 }
 // no bands in the soft light
 float dn=fract(sin(dot(f,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(f,vec2(39.346,11.135)))*24634.6345)-1.;
 col+=dn/255.*step(.002,al);
 gl_FragColor=vec4(max(col,0.),clamp(al,0.,1.));
}`;
  const rgb = h => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const dark = () => document.documentElement.dataset.theme !== 'light';
  const calm = calmMotion, GLASS = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
  // what each state looks like: speed of the light inside, ring instead of a full ball, light running round, lit edge
  const MOOD = { idle: [0.34, 1, 0, 0.22], wait: [0.4, 1, 1, 0.3], think: [0.5, 1, 1, 0.5], talk: [0.62, 0, 0, 0], hear: [0.42, 1, 0, 0.3], off: [0.08, 1, 0, 0], ball: [0.34, 0, 0, 0] };

  class Orb {
    constructor(canvas, colors, o = {}) {
      this.c = canvas;
      this.mode = o.mode || 'idle';
      this.level = 0;
      this.v = { speed: 0.34, rg: (MOOD[this.mode] || MOOD.idle)[1], th: 0, hr: 0, lv: 0, fl: 0 };
      this.dark = o.dark == null ? null : o.dark;
      this.glad = 0;
      this.t = Math.random() * 40;
      this.w = Math.random() * 40;
      // the light is soft, so it needs fewer pixels than the text over it: max is their number, half is every second frame
      this.scale = Math.min(o.max || window.innerWidth >= 900 ? 2 : 1.6, window.devicePixelRatio || 1);
      this.max = o.max || 1.9e6;
      this.skip = !!o.half;
      this.slow = 0;
      this.n = 0;
      this.col = colors.slice(0, 4).map(rgb);
      this.want = this.col;
      this.on = false;
      this.seen = true;
      if (!this.setup()) return;
      this.ok = true;
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.fail(); });
      if (window.IntersectionObserver) { this.io = new IntersectionObserver(es => { this.seen = es[es.length - 1].isIntersecting; if (this.seen) this.start(); }); this.io.observe(canvas); }
      this.vis = () => { if (!Cover.rests(this.c)) this.start(); };
      for (const n of ['visibilitychange', 'cover']) document.addEventListener(n, this.vis);
      this.lit = () => { if (this.ready && this.ok && this.on) this.draw(); };
      document.addEventListener('theme', this.lit);
      window.addEventListener('resize', this.fresh = () => { this.cw = 0; }, { passive: true });
      this.touch = !mouse();
      canvas.parentElement && canvas.parentElement.classList.add('gl');
      this.start();
    }
    setup() {
      let gl;
      try { gl = this.c.getContext('webgl2', GLASS) || this.c.getContext('webgl', GLASS); } catch {}
      if (!gl) return false;
      this.gl = gl;
      this.c.style.visibility = 'hidden';
      this.sh = new Shaders(gl, [[VERT, FRAG, ['R', 'K', 'G', 'U', 'T', 'W', 'LV', 'RG', 'HR', 'TH', 'DK', 'FL', 'A', 'B', 'C', 'D']]]);
      return true;
    }
    // true when the card is ready to draw
    prepare() {
      const gl = this.gl, made = this.sh.get();
      if (!made) { if (made === false) this.fail(); return false; }
      const { p, u } = made[0];
      this.u = u;
      this.sh = null;
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(p, 'p');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.disable(gl.BLEND);
      return this.ready = true;
    }
    // without the card the light is a drawing made by the styles
    fail() { this.stop(); this.ok = false; if (this.c.parentElement) this.c.parentElement.classList.remove('gl'); }
    set(mode, level = 0) { if (mode !== this.mode) this.quiet = false; this.mode = mode; this.level = level; if (!this.on) this.start(); }
    // a right answer: the light turns green for a moment
    flash() { this.glad = 1; this.start(); }
    // another teacher: the colours flow over
    colors(list) { this.want = list.slice(0, 4).map(rgb); this.start(); }
    // where the light is, in CSS pixels of the canvas: the middle, the radius, how far it reaches, how much of the ball
    // is seen, and 1 when it is a horizon. The first place is taken at once, the next ones smoothly.
    place(o, now) {
      this.cw = 0;
      const to = { x: o.x, y: o.y, r: o.r, g: o.g || o.r * 0.55, b: o.b == null ? 1 : o.b, h: o.h || 0 };
      const same = this.to && Object.keys(to).every(k => Math.abs(to[k] - this.to[k]) < 0.5 && to.b === this.to.b && to.h === this.to.h);
      if (same) return;
      if (!this.to || now || calm()) { this.at = to; this.from = null; } else { this.from = { ...this.at }; this.go = 0; this.dur = this.to.h !== to.h ? 1.15 : 0.5; }
      this.to = to;
      this.start();
    }
    start() {
      this.quiet = false;
      if (!this.ok || this.on || !this.seen || Cover.rests(this.c)) return;
      this.on = true;
      this.last = 0;
      const step = now => { if (!this.on) return; this.id = requestAnimationFrame(step); if (!this.early(now)) this.frame(now); };
      this.id = requestAnimationFrame(step);
    }
    stop() { this.on = false; cancelAnimationFrame(this.id); }
    // sixty pictures a second are enough on any screen, and on a phone half of that while nobody speaks: it stays cool
    early(now) { const d = now - this.last; return !!this.last && d >= 0 && d < (this.quiet ? 29 : 10); }
    end() { this.stop(); this.ok = false; window.removeEventListener('resize', this.fresh); if (this.io) this.io.disconnect(); for (const n of ['visibilitychange', 'cover']) document.removeEventListener(n, this.vis); document.removeEventListener('theme', this.lit); const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    frame(now) {
      if (!this.c.isConnected) return this.end();
      // the first picture is the slow one, so it is drawn even before the light comes into sight
      if (!this.ready) { if (!this.prepare()) return; this.draw(); this.veil = true; unveil(this.gl, this.c, () => { this.veil = false; this.last = 0; if (this.ok) this.draw(); }); }
      if (!this.seen || Cover.rests(this.c)) return this.stop();
      if (this.veil) return;
      const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0.016;
      // a weak graphics card: fewer pixels first, then every second frame
      if (this.last && dt < 0.09) {
        this.slow += ((now - this.last > (this.quiet ? 48 : 24) ? 1 : 0) - this.slow) * 0.05;
        if (this.slow > 0.6 && ++this.n > 40) { this.n = 0; this.slow = 0; if (this.max > 2e5) this.max *= 0.55; else this.skip = true; }
      }
      this.last = now;
      if (this.skip && (this.odd = !this.odd)) return void (this.late = (this.late || 0) + dt);
      const d = dt + (this.late || 0), m = MOOD[this.mode] || MOOD.idle, v = this.v, k = 1 - Math.exp(-d * 5), kl = 1 - Math.exp(-d * (this.level > v.lv ? 16 : 6));
      this.late = 0;
      v.speed += (m[0] - v.speed) * k;
      v.rg += (m[1] - v.rg) * (1 - Math.exp(-d * 7));
      v.th += (m[2] - v.th) * k;
      v.hr += (m[3] + (this.mode === 'hear' ? 0.7 * Math.min(1, this.level * 1.5) : 0) - v.hr) * (1 - Math.exp(-d * 11));
      this.glad = Math.max(0, this.glad - d / 1.5);
      v.fl += (Math.min(1, this.glad * 1.7) - v.fl) * (1 - Math.exp(-d * 9));
      v.lv += ((this.mode === 'talk' ? Math.min(1, this.level) : 0) - v.lv) * kl;
      if (this.from) {
        const a = this.from, b = this.to, q = Math.min(1, this.go += d / this.dur), e = 1 - Math.pow(1 - Math.pow(q, b.h > a.h ? 1.4 : 1), 3.3), at = this.at;
        // the edge of the ball goes straight to its new place while the ball grows around it
        const ed = (a.y - a.r) + ((b.y - b.r) - (a.y - a.r)) * e;
        at.r = a.r * Math.pow(b.r / a.r, e);
        at.y = ed + at.r;
        for (const n of ['x', 'g']) at[n] = a[n] + (b[n] - a[n]) * e;
        // the ball empties to its edge first, and this edge opens into the horizon; on the way back it fills last
        at.h = a.h + (b.h - a.h) * (b.h > a.h ? Math.min(1, q * 5) : e);
        at.b = a.b + (b.b - a.b) * (b.b < a.b ? Math.min(1, q * 6.5) : Math.max(0, Math.min(1, (q - 0.35) * 2)));
        if (q === 1) { this.from = null; this.at = { ...b }; }
      }
      this.col = this.col.map((c, i) => c.map((x, j) => x + (this.want[i][j] - x) * k));
      const slowly = calm() ? 0.25 : 1;
      this.t += d * slowly;
      this.w += d * (v.speed + v.lv * 0.9) * slowly;
      this.draw();
      this.quiet = this.touch && !this.from && !/^(?:talk|hear)$/.test(this.mode) && v.lv + v.fl + this.glad < 0.01 && Math.abs(m[1] - v.rg) + Math.abs(m[2] - v.th) + Math.abs(m[3] - v.hr) < 0.02;
    }
    draw() {
      const { gl, u, v, c } = this;
      // asked when it could have changed, and once in a second to be sure: to ask on every frame would make the browser lay the page each time
      if (!this.cw || !(this.k = (this.k || 0) + 1 & 63)) { this.cw = c.clientWidth; this.ch = c.clientHeight; }
      const { cw, ch } = this, k = Math.min(this.scale, Math.sqrt(this.max / Math.max(1, cw * ch))), w = Math.max(2, Math.round(cw * k)), h = Math.max(2, Math.round(ch * k));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
      const m = Math.min(cw, ch) / 2, at = this.at || { x: cw / 2, y: ch / 2, r: m * 0.7, g: m * 0.3, b: 1, h: 0 }, q = w / Math.max(1, cw);
      gl.uniform2f(u.R, w, h);
      gl.uniform4f(u.K, at.x * q, h - at.y * q, at.r * (1 + (0.035 * v.lv + 0.02 * v.hr) * (1 - at.h)) * q, at.b);
      gl.uniform2f(u.G, at.g * (1 + 0.22 * v.lv) * q, at.h);
      gl.uniform1f(u.U, (this.at ? 210 : m * 1.4) * q);
      gl.uniform1f(u.T, this.t);
      gl.uniform1f(u.W, this.w);
      gl.uniform1f(u.LV, v.lv);
      gl.uniform1f(u.RG, v.rg);
      gl.uniform1f(u.FL, v.fl);
      gl.uniform1f(u.HR, v.hr);
      gl.uniform1f(u.TH, v.th);
      gl.uniform1f(u.DK, (this.dark == null ? dark() : this.dark) ? 1 : 0);
      ['A', 'B', 'C', 'D'].forEach((x, i) => gl.uniform3fv(u[x], this.col[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  window.Orb = Orb;
})();
