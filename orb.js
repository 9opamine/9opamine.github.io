'use strict';
// The teacher's face is a light. It fills while the teacher speaks, leaves only a thin ring while it listens, and the
// ring brightens with the student's voice. While the teacher thinks, the light runs round the ring.
// Without WebGL the plain ball underneath (CSS) stays, so nothing here is needed for the lesson itself.
(() => {
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;
uniform vec2 R;uniform float T,W,LV,RG,HR,TH,DK,SC,FL;uniform vec3 A,B,C;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float gn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1)),f-vec3(1)),u.x),u.y),u.z);}
void main(){
 vec2 p=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);
 float r=length(p),rad=.70*SC*(1.+.035*LV+.02*HR),d=r/rad,aa=2.4/(min(R.x,R.y)*rad);
 float in_=1.-smoothstep(1.-aa,1.+aa,d),up=p.y/max(r,1e-4)*.5+.5;
 // the light that runs round while the teacher thinks
 float run=mix(1.,.10+1.35*pow(.5+.5*cos(atan(p.y,p.x)-T*2.4),2.5),TH);
 vec3 a_=mix(A,vec3(.86,1.,.91),FL),b_=mix(B,vec3(.25,.92,.55),FL),c_=mix(C,vec3(.04,.52,.28),FL);
 // the glow around
 float o=max(0.,r-rad),br=mix(.62+.75*LV,.30+.85*HR,RG)*(.5+.5*up)+.5*FL;
 float g=(exp(-o*11.)*.36+exp(-o*4.)*.15)*br*mix(1.,run,RG)*(1.-smoothstep(.62,1.,r));
 g*=DK>.5?1.:.55;
 vec3 col=mix(b_,c_,.3)*g;float al=g;
 if(in_>0.){
  float z=sqrt(max(0.,1.-min(d,1.)*min(d,1.)));vec3 n=vec3(p/rad,z);
  vec3 s=vec3(n.xy*mix(1.05,.62,z),W*.24),f=vec3(gn(s*1.1+vec3(0.,W*.21,2.)),gn(s*1.1+vec3(4.1,W*.17,8.)),0.);
  float q=gn(s*.95+f*1.25+vec3(W*.10,1.7,0.)),k=gn(s*1.05+f*1.1-vec3(3.3,W*.12,1.));
  // filled: one colour from its light to its depth, lit from above
  float l=n.y*.60+n.x*-.18+z*.44+q*.55+k*.25;
  vec3 x=mix(c_*(DK>.5?.10:.62),c_,smoothstep(-.72,.22,l));
  x=mix(x,b_,smoothstep(-.05,.62,l));
  x=mix(x,a_,smoothstep(.45,1.12,l+LV*.16)*.92);
  x+=pow(1.-z,3.2)*mix(b_,a_,.6)*(.08+.55*smoothstep(.35,1.,up));
  // listening: the inside is dark, the edge is lit
  float e=pow(1.-z,2.3);
  vec3 y=(DK>.5?c_*.045:mix(vec3(1.),b_,.10))+e*mix(b_,a_,.35+.35*up)*(.50+1.0*HR)*run;
  if(DK<.5)y=mix(mix(vec3(1.),b_,.08),mix(b_,c_,.25),clamp(e*(.7+.9*HR)*run,0.,1.));
  x=mix(x,y,RG);
  col=mix(col,clamp(x,0.,1.),in_);al=mix(al,1.,in_);
 }
 // no bands in the soft light
 float dn=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
 col+=dn/255.*step(.002,al);
 gl_FragColor=vec4(col,al);
}`;
  const rgb = h => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // what each state looks like: speed of the light inside, ring instead of a full ball, light running round, lit edge
  const MOOD = { idle: [0.34, 1, 0, 0.22], wait: [0.4, 1, 1, 0.3], think: [0.5, 1, 1, 0.5], talk: [0.62, 0, 0, 0], hear: [0.42, 1, 0, 0.3], off: [0.08, 1, 0, 0], ball: [0.34, 0, 0, 0] };

  class Orb {
    constructor(canvas, colors, o = {}) {
      this.c = canvas;
      this.mode = o.mode || 'idle';
      this.level = 0;
      this.v = { speed: 0.34, rg: (MOOD[this.mode] || MOOD.idle)[1], th: 0, hr: 0, lv: 0, fl: 0, sc: o.still ? 1 : 0.9 };
      this.dark = o.dark == null ? null : o.dark;
      this.glad = 0;
      this.t = Math.random() * 40;
      this.w = Math.random() * 40;
      this.scale = Math.min(2, window.devicePixelRatio || 1);
      this.slow = 0;
      this.n = 0;
      this.col = colors.slice(0, 3).map(rgb);
      this.want = this.col;
      this.on = false;
      this.seen = true;
      if (!this.setup()) return;
      this.ok = true;
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.stop(); this.ok = false; canvas.parentElement && canvas.parentElement.classList.remove('gl'); });
      if (window.IntersectionObserver) { this.io = new IntersectionObserver(es => { this.seen = es[es.length - 1].isIntersecting; if (this.seen) this.start(); }); this.io.observe(canvas); }
      this.vis = () => { if (!document.hidden) this.start(); };
      document.addEventListener('visibilitychange', this.vis);
      canvas.parentElement && canvas.parentElement.classList.add('gl');
      this.start();
    }
    setup() {
      let gl;
      try { gl = this.c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch {}
      if (!gl) return false;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
      const v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG);
      if (!v || !f) return false;
      const p = gl.createProgram();
      gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return false;
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(p, 'p');
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.disable(gl.BLEND);
      this.gl = gl;
      this.u = Object.fromEntries(['R', 'T', 'W', 'LV', 'RG', 'HR', 'TH', 'DK', 'SC', 'FL', 'A', 'B', 'C'].map(k => [k, gl.getUniformLocation(p, k)]));
      return true;
    }
    set(mode, level = 0) { this.mode = mode; this.level = level; if (!this.on) this.start(); }
    // a right answer: the light turns green for a moment
    flash() { this.glad = 1; this.start(); }
    // another teacher: the colours flow over
    colors(list) { this.want = list.slice(0, 3).map(rgb); this.start(); }
    start() {
      if (!this.ok || this.on || !this.seen || document.hidden) return;
      this.on = true;
      this.last = 0;
      const step = now => { if (!this.on) return; this.id = requestAnimationFrame(step); this.frame(now); };
      this.id = requestAnimationFrame(step);
    }
    stop() { this.on = false; cancelAnimationFrame(this.id); }
    end() { this.stop(); this.ok = false; if (this.io) this.io.disconnect(); document.removeEventListener('visibilitychange', this.vis); const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    frame(now) {
      if (!this.c.isConnected) return this.end();
      if (!this.seen || document.hidden) return this.stop();
      const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0.016;
      // a weak graphics card: fewer pixels first, then every second frame
      if (this.last && dt < 0.09) {
        this.slow += ((now - this.last > 24 ? 1 : 0) - this.slow) * 0.05;
        if (this.slow > 0.6 && ++this.n > 40) { this.n = 0; this.slow = 0; if (this.scale > 0.6) this.scale *= 0.72; else this.skip = true; }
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
      v.sc += (1 - v.sc) * (1 - Math.exp(-d * 4));
      this.col = this.col.map((c, i) => c.map((x, j) => x + (this.want[i][j] - x) * k));
      const slowly = calm() ? 0.25 : 1;
      this.t += d * slowly;
      this.w += d * (v.speed + v.lv * 0.9) * slowly;
      this.draw();
    }
    draw() {
      const { gl, u, v, c } = this, w = Math.max(2, Math.round(c.clientWidth * this.scale)), h = Math.max(2, Math.round(c.clientHeight * this.scale));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(u.R, w, h);
      gl.uniform1f(u.T, this.t);
      gl.uniform1f(u.W, this.w);
      gl.uniform1f(u.LV, v.lv);
      gl.uniform1f(u.RG, v.rg);
      gl.uniform1f(u.FL, v.fl);
      gl.uniform1f(u.HR, v.hr);
      gl.uniform1f(u.TH, v.th);
      gl.uniform1f(u.SC, v.sc);
      gl.uniform1f(u.DK, (this.dark == null ? dark() : this.dark) ? 1 : 0);
      ['A', 'B', 'C'].forEach((x, i) => gl.uniform3fv(u[x], this.col[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  window.Orb = Orb;
})();
