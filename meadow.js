'use strict';
// A greeting that grows: a meadow before the light, and in it the name of the student in flowers. After "Meadow Type" of
// SmoothUI (MIT, see LICENSES.md): blades with their roots in the ground bend with the wind and under the finger. Here the
// field goes to a horizon where the teacher's light stands, and the words come into flower from the first letter to the last.
(() => {
  const FIELD = `
precision highp float;precision highp int;
uniform vec2 size;uniform float time,top,grown,night;uniform vec3 glow;uniform vec4 wake[8];
float hash(float n){uint s=uint(n)*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return float((w>>22u)^w)/4294967296.;}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+73.*i.y;return mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+73.),hash(n+74.),f.x),f.y);}
float hill(float x){return top+.010*sin(x*6.+.6)+.004*sin(x*21.+2.);}
// how near: 0 on the horizon, 1 at the feet
float near(vec2 p){return clamp((p.y-hill(p.x))/(1.-top),0.,1.3);}
// the grass at a place: darker in the hollows, and far away it takes the colour of the light
vec3 turf(vec2 p,float d,float r){
 float c=noise(vec2(p.x*size.x/size.y*3.2,p.y*4.6)+3.);
 vec3 g=mix(vec3(.050,.300,.140),vec3(.300,.560,.150),clamp(c*.75+r*.45-.12,0.,1.));
 g=mix(g,vec3(.62,.74,.24),smoothstep(.72,1.05,c*.5+r*.62)*.6);
 g=mix(g,mix(glow,vec3(1.,.96,.86),.35),pow(1.-min(d,1.),3.2)*.62);
 return g*mix(1.,.46+.5*pow(1.-min(d,1.),3.),night);
}
vec2 bend(vec2 at,float r){
 vec2 s=vec2(sin(at.x*17.-at.y*13.-time*2.1)*.13+sin(at.x*7.+at.y*6.-time*1.3)*.17+(r-.5)*.62,-1.);
 for(int j=0;j<8;j++){vec4 w=wake[j];vec2 d=(at-w.xy)*vec2(size.x/size.y,1.);float l=length(d),q=.09+w.w*.05;s+=vec2(normalize(d+vec2(.0001)).x*1.05,.42+d.y*.4)*exp(-l*l/(q*q))*w.z;}
 return s;
}`;
  // the blades
  const VERT = `#version 300 es
${FIELD}
uniform int count;uniform bool ground;uniform sampler2D word;
out vec3 ink;out vec2 blade;
void main(){
 if(ground){blade=vec2((gl_VertexID<<1)&2,gl_VertexID&2);ink=vec3(0.);gl_Position=vec4(blade.x*2.-1.,1.-blade.y*2.,0.,1.);return;}
 float id=float(gl_InstanceID),r=hash(id+11.),q=hash(id+31.),k=(id+q)/float(count);
 // the rows are closer together far away, and their blades are smaller
 float x=hash(id+1.)*1.08-.04,h0=hill(x),d=pow(k,1.55)*1.16;
 vec2 at=vec2(x,h0+(1.-top)*d);
 float s=mix(.13,1.25,pow(d,.92)),by=texture(word,at).a;
 float far=length((at-vec2(.5,.7))*vec2(size.x/max(size.x,size.y),1.)),up=clamp((grown*1.9-far*1.25-.16*r)/.5,0.,1.);
 up=1.-pow(1.-up,3.);
 float h=s*(24.+58.*pow(r,1.3))*mix(1.,.5,by)*up/size.y;
 vec2 v=bend(at,hash(id+6.));
 float along=float(gl_VertexID/2)/4.,side=float(gl_VertexID%2)*2.-1.,w=max(.55,s*mix(1.5,3.1,hash(id+100.)))*(1.-along*along)/size.x*min(1.,up*2.);
 vec2 p=at+vec2(v.x*h*size.y/size.x*pow(along,1.7)+side*w,min(-.25,v.y)*h*along);
 // the root is in the shade, the tip in the light; around the flowers the grass is darker
 ink=turf(at,d,r)*mix(mix(.42,.8,1.-min(1.,d)),1.16,along)*mix(1.,.58,by);
 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);blade=vec2(side,along);
}`;
  const FRAG = `#version 300 es
${FIELD}
uniform bool ground;in vec3 ink;in vec2 blade;out vec4 px;
void main(){
 if(ground){float y=hill(blade.x),d=near(blade),far=length((blade-vec2(.5,.7))*vec2(size.x/max(size.x,size.y),1.)),a=smoothstep(y,y+.006,blade.y)*clamp((grown*1.9-far*1.25)/.3,0.,1.);px=vec4(turf(blade,d,.3)*mix(.8,.42,min(1.,d)),1.)*a;return;}
 px=vec4(ink,1.)*(1.-smoothstep(.45,1.,abs(blade.x)));
}`;
  // the flowers: x, y, a number of their own, and when they open
  const BUD = `#version 300 es
${FIELD}
in vec4 bud;in vec3 tint;uniform float dpr;
out float seed;out vec3 col;out float lit;
void main(){
 float open=clamp((grown*3.4-1.15-bud.w)/.42,0.,1.),b=open*open*(3.-2.*open);
 b*=1.+.35*sin(open*3.14159);
 vec2 v=bend(bud.xy,.5);
 vec2 p=bud.xy+vec2(v.x*.010*size.y/size.x,(v.y+1.)*.012);
 gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);
 gl_PointSize=max(0.,fract(bud.z)*40.*b)*dpr;
 seed=floor(bud.z);col=tint;lit=mix(1.,.94,night);
}`;
  const PETAL = `#version 300 es
${FIELD}
in float seed;in vec3 col;in float lit;out vec4 px;
void main(){
 vec2 p=(gl_PointCoord*2.-1.)*vec2(1.,1.12);
 float a=atan(p.y,p.x)+seed*1.7,l=length(p),n=5.+floor(hash(seed)*2.),c=cos(a*n);
 float e=.74+.22*c,k=1.-smoothstep(e-.14,e,l),mid=1.-smoothstep(.15,.25,l);
 if(k<.01)discard;
 vec3 x=mix(col*(.86+.06*c),col,smoothstep(.12,.6,l))*(.93+.09*hash(seed+3.));
 x=mix(x,vec3(1.,.77,.20),mid);
 px=vec4(x*lit,1.)*k;
}`;
  const rgb = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(x => x / 255); };
  const NAMES = ['size', 'time', 'top', 'grown', 'night', 'glow', 'wake[0]'];

  class Meadow {
    // words: one under another on a narrow screen, in one line on a wide one; colors: the four of the teacher
    static grow(canvas, words, colors) { const m = new Meadow(canvas, words, colors); return m.gl ? m : null; }
    // where the field ends, as a part of the height: the light stands there
    static top = 0.36;
    constructor(canvas, words, colors) {
      const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
      if (!gl) return;
      Object.assign(this, { c: canvas, gl, words, col: colors.map(rgb), wakes: new Float32Array(32), stamps: new Float64Array(8).fill(-1e4), n: 0, last: [-1, -1], end_: new AbortController() });
      this.sh = new Shaders(gl, [[VERT, FRAG, [...NAMES, 'count', 'ground', 'word']], [BUD, PETAL, [...NAMES, 'dpr'], ['bud', 'tint']]]);
      const s = { signal: this.end_.signal };
      for (const e of ['pointermove', 'pointerdown']) canvas.addEventListener(e, x => this.stir(x), s);
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.stop(); }, s);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) this.go(); }, s);
      this.ro = new ResizeObserver(() => { this.sized = false; this.go(); });
      this.ro.observe(canvas);
      this.go();
    }
    go() { if (!this.id && this.gl && !document.hidden) this.id = requestAnimationFrame(t => this.frame(t)); }
    stop() { cancelAnimationFrame(this.id); this.id = 0; }
    end() { this.stop(); this.end_.abort(); this.ro.disconnect(); const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); this.gl = null; }
    size() {
      const { gl, c } = this, W = this.W = c.clientWidth, H = this.H = c.clientHeight, k = this.k = Math.min(window.devicePixelRatio || 1, Math.sqrt(4.4e6 / Math.max(1, W * H)), 2);
      c.width = Math.round(W * k); c.height = Math.round(H * k);
      gl.viewport(0, 0, c.width, c.height);
      // the words are drawn once: the flowers stand where the letters are, the grass around them is lower and darker
      const m = document.createElement('canvas'), g = m.getContext('2d', { willReadFrequently: true }), narrow = W / H < 0.95, lines = narrow ? this.words : [this.words.join(' ')], top = Meadow.top;
      m.width = W; m.height = H;
      const font = n => `700 ${n}px Studella, system-ui, sans-serif`;
      g.font = font(100);
      const wide = Math.max(...lines.map(x => g.measureText(x).width)), f = Math.min(W * (narrow ? 0.88 : 0.74) / wide * 100, H * (narrow ? 0.19 : 0.27));
      g.font = font(f); g.textAlign = 'center'; g.textBaseline = 'middle';
      const mid = H * (top + (1 - top) * (narrow ? 0.38 : 0.4)), put = () => lines.forEach((x, i) => g.fillText(x, W / 2, mid + (i - (lines.length - 1) / 2) * f * 1.04));
      put();
      const px = g.getImageData(0, 0, W, H).data, d = Math.max(4.4, f * 0.088), step = d * 0.56, buds = [], left = W / 2 - wide * f / 200, span = wide * f / 100, rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      let n = 0;
      for (let y = 0; y < H; y += step) for (let x = (y / step | 0) % 2 * step / 2; x < W; x += step) {
        n++;
        const a = x + (rnd(n) - 0.5) * step * 0.5, b = y + (rnd(n + 0.5) - 0.5) * step * 0.5;
        if (a < 0 || b < 0 || a >= W || b >= H || px[((b | 0) * W + (a | 0)) * 4 + 3] < 150) continue;
        const line = lines.length > 1 && b > mid ? 1 : 0;
        buds.push([a / W, b / H, (n % 997) + d * (0.86 + 0.34 * rnd(n + 0.2)) / 40, line * 0.75 + (a - left) / span * 0.95 + rnd(n + 0.7) * 0.22, 1, 1, 1]);
      }
      // a few wild ones in the colours of the teacher
      for (let i = 0; i < 90; i++) {
        const y = rnd(i + 0.31) ** 0.8, a = rnd(i + 0.11) * W, b = H * (top + 0.02 + (0.98 - top) * y), v = this.col[i % 3];
        let free = true;
        for (const [q, w] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const at = (Math.min(H - 1, Math.max(0, (b + w * d * 1.7) | 0)) * W + Math.min(W - 1, Math.max(0, (a + q * d * 1.7) | 0))) * 4 + 3; if (px[at]) free = false; }
        if (free) buds.push([a / W, b / H, 1000 + i + Math.min(0.95, d * (0.34 + 0.85 * y) / 40), 0.2 + rnd(i + 0.9) * 1.6, ...v.map(x => 0.25 + x * 0.75)]);
      }
      this.buds = buds.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(buds.flat()), gl.STATIC_DRAW);
      // the soft shape of the words for the grass
      g.clearRect(0, 0, W, H);
      g.shadowColor = '#000'; g.shadowBlur = d * 1.5; g.shadowOffsetX = W * 3;
      g.translate(-W * 3, 0); put(); put(); g.setTransform(1, 0, 0, 1, 0, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
      this.count = Math.round(Math.min(narrow ? 30000 : 46000, Math.max(16000, W * H * (1 - top) * 0.16)));
      this.sized = true;
    }
    frame(now) {
      this.id = 0;
      const { gl } = this;
      if (!gl || !this.c.isConnected) return gl && this.end();
      if (!this.u) {
        const made = this.sh.get();
        if (made === false) return;
        if (!made) return this.go();
        this.u = made;
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        this.buf = gl.createBuffer();
        this.bare = gl.createVertexArray();
        this.full = gl.createVertexArray();
        gl.bindVertexArray(this.full);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
        gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
        this.t0 = now;
      }
      if (!this.sized) this.size();
      const t = (now - this.t0) / 1000, still = calmMotion(), g = still ? 1 : Math.min(1, t / 2.6);
      for (let i = 0; i < 8; i++) { const s = Math.max(0, 1 - Math.max(0, now - this.stamps[i]) / 900); this.wakes[i * 4 + 2] = s * s * (1 + this.wakes[i * 4 + 3]); }
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const set = ({ p, u }) => {
        gl.useProgram(p);
        gl.uniform2f(u.size, this.W, this.H);
        gl.uniform1f(u.top, Meadow.top);
        gl.uniform1f(u.time, still ? 0 : t);
        gl.uniform1f(u.grown, g);
        gl.uniform1f(u.night, Theme.now === 'dark' ? 1 : 0);
        gl.uniform3fv(u.glow, this.col[1]);
        gl.uniform4fv(u['wake[0]'], this.wakes);
        return u;
      };
      let u = set(this.u[0]);
      gl.bindVertexArray(this.bare);
      gl.uniform1i(u.count, this.count);
      gl.uniform1i(u.ground, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.uniform1i(u.ground, 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 10, this.count);
      u = set(this.u[1]);
      gl.uniform1f(u.dpr, this.k);
      gl.bindVertexArray(this.full);
      gl.drawArrays(gl.POINTS, 0, this.buds);
      if (!still) this.go();
    }
    // the wake of a finger
    stir(e) {
      if (calmMotion() || !this.sized) return;
      const b = this.c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, d = Math.hypot((x - this.last[0]) * b.width, (y - this.last[1]) * b.height);
      if (e.type === 'pointermove' && d < 5) return;
      this.wakes.set([x, y, 0, e.type === 'pointerdown' ? 1.2 : Math.min(0.72, d / 44)], this.n * 4);
      this.stamps[this.n] = performance.now();
      this.n = (this.n + 1) % 8;
      this.last = [x, y];
    }
  }
  window.Meadow = Meadow;
})();
