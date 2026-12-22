'use strict';
// The light of the teacher as a slow flow of colour over the whole screen: the homework stands on it. The lesson is black or
// white with one arc of light; here the light is everywhere, and the more is done, the more of it there is.
// It is soft, so a small picture stretched over the screen is enough, and the graphics card has almost nothing to do.
// Without WebGL a still gradient from the styles stays.
const FLOW_V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FLOW_F = `precision highp float;
uniform vec2 R;uniform float T,K,DK,LV;uniform vec3 P;uniform vec4 W;uniform vec3 A,B,C,D;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float gn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1)),f-vec3(1)),u.x),u.y),u.z);}
float bl(vec2 q,vec2 c,float r){vec2 d=q-c;return exp(-dot(d,d)/(r*r));}
void main(){
 // the longer side of the screen is 1
 float M=max(R.x,R.y);vec2 sz=R/M,q=gl_FragCoord.xy/M;
 // a right answer: a ring of light runs over the screen and bends the flow a little
 vec2 wd=q-W.xy;float wl=length(wd),dw=(wl-W.z)/.10,wv=exp(-dw*dw)*W.w;
 // the letters that are being written lie in light
 float tp=bl(q,P.xy,.13)*P.z;
 q-=wd/max(wl,.02)*wv*.035;
 // silk: the plane is folded twice before the colours are laid on it
 vec2 w=vec2(gn(vec3(q*1.7,T*.55)),gn(vec3(q*1.7+vec2(4.7,1.9),T*.6))),v=q+w*.30;
 float n=gn(vec3(v*2.1+vec2(1.7,9.2),T*.5));
 v+=vec2(n,-n)*.13;
 // four lamps go round slowly, so every colour of the teacher is always somewhere on the screen
 vec2 m=sz*.5,o=sz*vec2(.42,.30);
 vec2 p1=m+o*vec2(-.62+.42*cos(T*.9),-.95+.30*sin(T*.7)),p2=m+o*vec2(.70+.36*sin(T*.8+1.),-.62+.42*cos(T*.63+2.)),
      p3=m+o*vec2(.66+.44*cos(T*.57+4.),.92+.40*sin(T*.75+1.3)),p4=m+o*vec2(-.72+.44*sin(T*.66+2.4),.62+.46*cos(T*.52));
 float up=.62+.38*K;
 float l1=bl(v,p1,.40*up+.06),l2=bl(v,p2,.36*up+.05),l3=bl(v,p3,.34),l4=bl(v,p4,.30*up+.02);
 // the folds catch the light
 float fd=pow(.5+.5*cos(6.283*((v.x*1.15+v.y*.75+w.x*.9)*1.25-T*.22)),5.)*smoothstep(-.35,.45,n+.1);
 vec3 col;
 if(DK>.5){
  float e=mix(.66,1.,K)+.55*LV;
  // yellow and orange turn brown in the dark, so they are led to the deeper colour
  vec3 b=mix(B,C,.42);
  col=C*.045+D*.02+C*.56*l2*e+b*.46*l1*e+D*.30*l3*(.6+.4*e)+mix(A,b,.72)*.10*l4*e;
  col+=(b*.6+A*.12+D*.2)*fd*.16*(l1+l2+.6*l3+.3)*e;
  // deep shade between the lamps, clear colour in them, and never so bright that white words are lost
  float y=dot(col,vec3(.299,.587,.114));
  col=max(vec3(0.),mix(vec3(y),col,1.22))*mix(.62,1.,smoothstep(.02,.24,y))*(1.-smoothstep(.22,.60,y)*.40);
  col+=(b*.7+A*.16)*(wv*.34+tp*.15);
 }else{
  float e=mix(.66,1.,K)+.45*LV;vec3 one=vec3(1.);
  col=mix(one,A,.24);
  col=mix(col,mix(one,B,.60),clamp(l1*1.05*e,0.,1.));
  col=mix(col,mix(one,C,.40),clamp(l2*.92*e,0.,1.));
  col=mix(col,mix(one,D,.62),clamp(l3*1.02*(.5+.5*e),0.,1.));
  col=mix(col,mix(one,A,.66),clamp(l4*.9*e,0.,1.));
  col+=(1.-col)*clamp(fd*.46+wv*.72+tp*.42,0.,1.);
 }
 // no bands in the soft light
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
class Flow {
  constructor(canvas, colors) {
    this.c = canvas;
    this.rgb = h => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    this.col = colors.slice(0, 4).map(this.rgb);
    // about the colour of the light at the edges of the screen, light and dark
    const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), hex = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0')).join(''), [A, B, , D] = this.col, one = [1, 1, 1];
    this.edge = [hex(mix(mix(one, A, 0.34), mix(one, D, 0.5), 0.42)), hex(mix([0.03, 0.02, 0.035], mix(B, D, 0.6), 0.16))];
    this.t = Math.random() * 60;
    this.speed = this.pace = 1;
    this.k = this.kTo = 0;
    this.lv = this.lvTo = 0;
    this.p = { x: 0.5, y: 0.5, a: 0, to: 0 };
    this.w = { x: 0.5, y: 0.5, r: 9, a: 0 };
    this.on = false;
    try { this.gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch {}
    if (!this.gl) return;
    this.sh = new Shaders(this.gl, [[FLOW_V, FLOW_F, ['R', 'T', 'K', 'DK', 'LV', 'P', 'W', 'A', 'B', 'C', 'D']]]);
    this.ok = true;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.fail(); });
    this.vis = () => { if (!document.hidden) this.start(); };
    document.addEventListener('visibilitychange', this.vis);
    this.lit = () => { if (this.ready && this.ok) this.draw(); };
    document.addEventListener('theme', this.lit);
    this.start();
  }
  // true when the card is ready to draw
  prepare() {
    const gl = this.gl, made = this.sh.get();
    if (!made) { if (made === false) this.fail(); return false; }
    this.u = made[0].u;
    this.sh = null;
    gl.useProgram(made[0].p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(made[0].p, 'p');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    this.ready = true;
    this.c.classList.add('on');
    softly(this.c);
    return true;
  }
  fail() { this.stop(); this.ok = false; this.c.classList.remove('on'); }
  // think: the flow runs faster; hear and talk: it breathes with the voice
  set(mode, level = 0) { this.pace = mode === 'think' ? 3.4 : 1; this.lvTo = level; this.start(); }
  // how much is done, from 0 to 1
  fill(k, now) { this.kTo = k; if (now) this.k = k; this.start(); }
  // a place on the screen in pixels of the page → the units of the picture
  at(x, y) { const r = this.c.getBoundingClientRect(), m = Math.max(r.width, r.height) || 1; return [(x - r.left) / m, (r.bottom - y) / m]; }
  // light under the letters that are being written
  touch(x, y) { const [a, b] = this.at(x, y), p = this.p; if (p.a < 0.05) { p.x = a; p.y = b; } p.tx = a; p.ty = b; p.to = 1; this.start(); }
  // a right answer
  wave(x, y) { const [a, b] = this.at(x, y); Object.assign(this.w, { x: a, y: b, r: 0, a: 1 }); this.p.to = 0; this.start(); }
  start() {
    if (!this.ok || this.on || document.hidden) return;
    this.on = true;
    this.last = 0;
    const step = now => { if (!this.on) return; this.id = requestAnimationFrame(step); this.frame(now); };
    this.id = requestAnimationFrame(step);
  }
  stop() { this.on = false; cancelAnimationFrame(this.id); }
  end() { this.stop(); this.ok = false; document.removeEventListener('visibilitychange', this.vis); document.removeEventListener('theme', this.lit); const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  frame(now) {
    if (!this.c.isConnected) return this.end();
    if (!this.ready) { if (!this.prepare()) return; this.draw(); }
    if (document.hidden) return this.stop();
    const { p, w } = this, still = calmMotion(), busy = w.a > 0.01 || Math.abs(this.lv - this.lvTo) > 0.01 || p.a > 0.02;
    // a slow flow needs thirty pictures a second, a wave and the voice need them all
    if (this.last && now - this.last < (busy ? 7 : 30)) return;
    const d = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0.016, to = (a, b, s) => a + (b - a) * (1 - Math.exp(-d * s));
    this.last = now;
    this.speed = to(this.speed, this.pace, 2);
    this.t += d * 0.11 * this.speed * (still ? 0 : 1);
    this.k = to(this.k, this.kTo, 1.3);
    this.lv = to(this.lv, this.lvTo, this.lvTo > this.lv ? 14 : 5);
    if (p.tx != null) { p.x = to(p.x, p.tx, 12); p.y = to(p.y, p.ty, 12); }
    p.a = to(p.a, p.to, p.to > p.a ? 9 : 1.6);
    p.to = Math.max(0, p.to - d * 1.2);
    if (w.a > 0) { w.r += d * 0.95 * (still ? 0 : 1); w.a = Math.max(0, w.a - d * 0.85); }
    this.draw();
    // nothing moves for those who asked for less movement
    if (still && !busy && Math.abs(this.k - this.kTo) < 0.002) this.stop();
  }
  draw() {
    const { gl, u, c, p, w } = this, W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    const s = Math.min(1 / 3, 420 / Math.max(W, H) + 0.08), a = Math.max(2, Math.round(W * s)), b = Math.max(2, Math.round(H * s));
    if (c.width !== a || c.height !== b) { c.width = a; c.height = b; gl.viewport(0, 0, a, b); }
    gl.uniform2f(u.R, a, b);
    gl.uniform1f(u.T, this.t);
    gl.uniform1f(u.K, this.k);
    gl.uniform1f(u.DK, Theme.now === 'dark' ? 1 : 0);
    gl.uniform1f(u.LV, this.lv);
    gl.uniform3f(u.P, p.x, p.y, p.a);
    gl.uniform4f(u.W, w.x, w.y, w.r, w.a);
    ['A', 'B', 'C', 'D'].forEach((n, i) => gl.uniform3fv(u[n], this.col[i]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
