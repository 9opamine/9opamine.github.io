'use strict';
// The bottom of the main page: blue porcelain hills that slowly move, with the name of the school over them in letters of
// gel. After "Porcelain Hills" and "Gel Type" of smoothui (MIT, see LICENSES.md). Here both live on one canvas, so the
// letters bend the light of the real hills behind them. A letter can be pulled with a finger or a mouse.
const Hills = (() => {
  // ---------- the pictures ----------
  const FULL = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
  // raking light across an unglazed relief; N: 0 by day, 1 by night; the sky melts into the page above
  const LAND = `#version 300 es
precision highp float;uniform vec2 size,pointer;uniform float time,N;uniform vec3 paper;out vec4 o;
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec3 c=mix(mix(vec3(.97,.955,.92),vec3(.59,.725,.91),uv.y),mix(vec3(.13,.19,.40),vec3(.035,.055,.14),uv.y),N);
 c=mix(c,paper,smoothstep(.72,1.,uv.y));
 float t=time*.21,x=(uv.x-.5)*clamp(size.x/size.y,.68,2.1);
 for(int i=0;i<6;i++){
  float k=float(i),phase=k*1.74+t*(.24+k*.16),u=x+pointer.x*k*.058;
  float crest=.795-k*.135+.68*(.17*sin(u*3.4+phase)+.053*cos(u*5.7-phase*1.7))+.04*u+pointer.y*k*.045;
  float d=crest-uv.y,slope=.68*(.578*cos(u*3.4+phase)-.302*sin(u*5.7-phase*1.7))+.04;
  float rib=114.*(u*.59+uv.y*.46+.079*sin(phase+u*3.1)+d*.31);
  float tooth=pow(.5+.5*cos(rib*3.14),3.)*(1.-smoothstep(.24,1.4,fwidth(rib)));
  float sun=smoothstep(-.52,.62,slope+.23*cos(phase+u*3.));
  c*=1.-mix(vec3(.33,.25,.12),vec3(.5,.45,.35),N)*exp(-max(0.,-d)*24.);
  float q=.35+.55*exp(-max(d,0.)*6.),far=smoothstep(0.,.26,d);
  vec3 cool=mix(mix(vec3(.18,.33,.62),vec3(.56,.71,.88),q),mix(vec3(.010,.022,.085),vec3(.045,.085,.25),q),N);
  vec3 lit=mix(mix(vec3(1.,.97,.885),vec3(.8,.87,.96),far),mix(vec3(.42,.54,.92),vec3(.13,.21,.52),far),N);
  vec3 face=mix(cool,lit,.18+.82*sun);
  face+=.1*(tooth-.28)*(.45+.55*sun)*mix(1.,.5,N);
  face+=mix(vec3(.26,.205,.135),vec3(.10,.15,.30),N)*exp(-max(0.,d)*48.);
  face=mix(face,mix(vec3(.97,.963,.944),vec3(.085,.13,.31),N),.4*(1.-k*.19));
  c=mix(c,face,smoothstep(-.001,.001,d));
 }
 o=vec4(c,1.);
}`;
  // the land on the screen, with a little grain
  const SHOW = `#version 300 es
precision highp float;uniform sampler2D land;uniform vec2 size;out vec4 o;
float hash(vec2 p){vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
void main(){o=vec4(clamp(texture(land,gl_FragCoord.xy/size).rgb+(hash(gl_FragCoord.xy)-.5)*.05,0.,1.),1.);}`;
  // how far each point is from the middle line of a letter: one picture for a letter
  const WIDE = 24, LAYERS = 8, BEADS = 4, STEPS = 58, R = 9.8, TALL = 172;
  const FIELD_V = `#version 300 es
layout(location=0) in vec3 a;layout(location=1) in vec3 b;uniform vec2 world;out vec2 q;flat out vec2 g,r;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1);float s=max(a.z,b.z)+${WIDE}.;vec2 p=mix(min(a.xy,b.xy)-s,max(a.xy,b.xy)+s,k);
q=p-a.xy;g=b.xy-a.xy;r=vec2(a.z,b.z);gl_Position=vec4((p/world*2.-1.)*vec2(1.,-1.),0.,1.);}`;
  const FIELD_F = `#version 300 es
precision highp float;in vec2 q;flat in vec2 g,r;out vec4 o;
void main(){float k=clamp(dot(q,g)/max(dot(g,g),.001),0.,1.);o=vec4(.5+(mix(r.x,r.y,k)-length(q-g*k))/${WIDE * 2}.);}`;
  const GEL = `#version 300 es
precision highp float;precision highp sampler2DArray;
uniform sampler2DArray fields;uniform sampler2D land;uniform vec2 size,world,fill;uniform vec4 box;
uniform vec3 ink[${LAYERS}],beads[${LAYERS * BEADS}];uniform int count;uniform float clear;out vec4 o;
const float T=${R};const vec2 key=vec2(-.61,-.792);
float at(vec2 p,int i){vec2 u=p/world;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return -${WIDE}.;return (texture(fields,vec3(u.x,1.-u.y,float(i))).r-.5)*${WIDE * 2}.;}
vec2 slopeAt(vec2 p,int i){const float s=1.05;vec2 v=vec2(at(p-vec2(s,0.),i)-at(p+vec2(s,0.),i),at(p-vec2(0.,s),i)-at(p+vec2(0.,s),i));return v/max(length(v),1.55);}
vec3 hill(vec2 p){return texture(land,(box.xy+vec2(p.x/world.x,1.-p.y/world.y)*box.zw)/size).rgb;}
vec4 ground(vec2 p){
 vec3 base=hill(p),shade=base;float a=0.,dark=1.-smoothstep(.18,.65,dot(base,vec3(.2126,.7152,.0722)));vec2 off=vec2(4.,8.)-fill*3.;
 for(int i=0;i<count;i++){
  float s=smoothstep(-16.,6.,at(p-off,i)),f=smoothstep(-4.,5.,at(p-1.9*off,i)),near=smoothstep(-13.,-2.,at(p,i)),spill=max(s*.36,f*near*.29);
  shade=mix(shade,mix(base*(.35+ink[i]*.64),ink[i]*.58,dark),spill);a+=(1.-a)*spill;
 }
 return vec4(shade,a);
}
vec3 bubbles(vec3 body,vec2 p,int i){
 for(int j=0;j<${BEADS};j++){vec3 b=beads[${BEADS}*i+j];vec2 q=(p-b.xy)/b.z;float r=length(q);
  body*=1.-(1.-smoothstep(.88,1.12,r))*smoothstep(.25,.78,r)*.47;
  body=mix(body,vec3(1.),(1.-smoothstep(.13,.41,length(q-key*.43)))*.77+(1.-smoothstep(.10,.43,length(q-fill*.44)))*.14);}
 return body;
}
vec3 through(vec3 under,vec2 p,float d,vec2 s,int i){
 vec3 dye=ink[i];float u=1.-clamp(d/T,0.,1.),crown=sqrt(max(1.-u*u,0.));vec3 n=normalize(vec3(s*u,crown+.001));
 vec3 thin=under*exp(log(max(dye,vec3(.035)))*(.22+1.15*crown+.98*u*u*u));
 vec3 body=mix(thin,dye*(.69+.29*crown),mix(.94,.49,clear)*smoothstep(.04,.91,crown));
 float spec=(1.-smoothstep(.33,1.14,abs(d-T*.19)))*smoothstep(.66,.93,dot(s,key)),soft=.14*pow(max(dot(n,normalize(vec3(key*.45,.88))),0.),13.);
 body+=(1.-body)*min(vec3(.94),vec3(.92*spec+soft));
 float w=(d-.42*T)/(.22*T);
 body+=(1.-body)*mix(dye,vec3(1.),.14)*.27*pow(max(dot(s,fill),0.),2.)*exp(-w*w);
 return bubbles(body,p,i);
}
vec3 below(vec2 p,int top,float aa){vec3 c=ground(p).rgb;for(int i=0;i<top;i++){float d=at(p,i);if(d<-aa)continue;c=mix(c,through(c,p,d,slopeAt(p,i),i),smoothstep(-aa,aa,d));}return c;}
void main(){
 vec2 k=(gl_FragCoord.xy-box.xy)/box.zw,p=vec2(k.x,1.-k.y)*world;
 vec4 g=ground(p);vec3 c=g.rgb;float a=g.a,aa=max(.32,world.x/box.z*.72);
 for(int i=0;i<count;i++){
  float d=at(p,i);if(d<=-aa)continue;
  vec2 s=slopeAt(p,i);float cover=smoothstep(-aa,aa,d);
  c=mix(c,through(below(p-s*(1.-clamp(d/T,0.,1.))*T*.64,i,aa),p,d,s,i),cover);a+=cover*(1.-a);
 }
 if(a<.001)discard;
 o=vec4(max(c-hill(p)*(1.-a),vec3(0.)),a);
}`;

  // ---------- the letters: a line with a thickness, every point of it on a spring ----------
  // «Studella»: a capital and small letters, as in the logo. Each is one line and its width
  const O = 'M56 61.5C56 24.8 10 24.8 10 61.5S56 98.2 56 61.5', L = ['M11 13V69Q11 89 30 88', 40];
  const WORD = [['M61 26C50 1 11 7 10 31C8 58 65 46 63 72C62 96 24 99 10 76', 72], ['M26 15V68Q26 89 46 88M9 34H47', 56], ['M10 34V63C10 97 56 97 56 63V34M56 34V89', 66], [O + 'M56 13V89', 66], ['M12 62H57C57 24 10 24 10 61.5C10 98 42 96 55 81', 67], L, L, [O + 'M56 34V89', 66]];
  const LIFT = [-9, 8, -3, 5], TILT = [-9, 5, 9, -5], ZERO = { x: 0, y: 0 }, LAMP = { x: 0.53, y: 0.85 };
  let W = 26;
  const PLACE = WORD.map(([d, w], i) => { const g = { d, x: W, y: 33 + LIFT[i % 4], a: TILT[i % 4], c: w / 2 }; W += w - 8; return g; });
  W += 34;
  // the word as a drawing: it is what is seen without WebGL, and the letters are measured on it
  const tintOf = (list, i) => list[i % list.length];
  const svg = tints => `<svg viewBox="0 0 ${W} ${TALL}" role="img" aria-label="${BRAND}">${PLACE.map((g, i) => `<path d="${g.d}" transform="translate(${g.x} ${g.y}) rotate(${g.a} ${g.c} 50)" fill="none" stroke="${tintOf(tints, i)}" stroke-width="${2 * R}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
  // points at equal steps along a line. The browser has getPointAtLength for it, but that takes a hundred times longer
  function trace(d, steps) {
    const list = [];
    let x = 0, y = 0, cx = 0, cy = 0, far = 0;
    const to = (a, b) => { far += Math.hypot(a - x, b - y); x = a; y = b; list.push([a, b, far]); };
    const curve = (x1, y1, x2, y2, x3, y3) => { const x0 = x, y0 = y; for (let i = 1; i <= 64; i++) { const t = i / 64, s = 1 - t, a = s * s * s, b = 3 * s * s * t, c = 3 * s * t * t, e = t * t * t; to(a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3); } cx = x2; cy = y2; };
    for (const [, k, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
      const v = (rest.match(/-?[\d.]+/g) || []).map(Number);
      if (k === 'M') { [x, y] = v; list.push([x, y, far]); }
      if (k === 'H') to(v[0], y);
      if (k === 'V') to(x, v[0]);
      if (k === 'Q') curve(x + (v[0] - x) * 2 / 3, y + (v[1] - y) * 2 / 3, v[2] + (v[0] - v[2]) * 2 / 3, v[3] + (v[1] - v[3]) * 2 / 3, v[2], v[3]);
      if (k === 'C') for (let i = 0; i < v.length; i += 6) curve(...v.slice(i, i + 6));
      if (k === 'S') for (let i = 0; i < v.length; i += 4) curve(2 * x - cx, 2 * y - cy, ...v.slice(i, i + 4));
    }
    const out = [];
    for (let i = 0, j = 1; i <= steps; i++) { const s = far * i / steps; while (j < list.length - 1 && list[j][2] < s) j++; const a = list[j - 1], b = list[j], k = b[2] > a[2] ? Math.min(1, (s - a[2]) / (b[2] - a[2])) : 1; out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
    return { n: far, out };
  }
  function bodyOf(g) {
    const { n, out } = trace(g.d, STEPS), a = g.a * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), seg = new Float32Array(STEPS * 4);
    const put = p => { const x = p[0] - g.c, y = p[1] - 50; return [g.x + g.c + x * c - y * s, g.y + 50 + x * s + y * c]; };
    let count = 0;
    for (let i = 1; i <= STEPS; i++) if (Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]) < n / STEPS * 1.15) seg.set([...put(out[i - 1]), ...put(out[i])], 4 * count++);
    // the ends of neighbouring pieces hold each other
    const links = new Int16Array(count * 4).fill(-1), same = (i, j) => seg[i] === seg[j] && seg[i + 1] === seg[j + 1];
    for (let i = 0; i < count * 4; i += 4) {
      links[i + 1] = i + 2; links[i + 2] = i;
      if (i > 0 && same(i, i - 2)) links[i] = i - 4;
      if (i + 4 < count * 4 && same(i + 2, i + 4)) links[i + 3] = i + 6;
    }
    return { seg, count, links, pose: seg.slice(), speed: new Float32Array(seg.length), anchor: ZERO, target: ZERO, pull: ZERO, rev: 0 };
  }
  const rest = b => { b.target = b.pull = ZERO; b.pose.set(b.seg); b.speed.fill(0); b.rev++; };
  function poke(b, v) { for (let i = 0; i < b.count * 4; i += 2) { const x = b.pose[i] - b.anchor.x, y = b.pose[i + 1] - b.anchor.y, k = 0.14 + 0.86 * Math.exp(-(x * x + y * y) / 910); b.speed[i] += v.x * k; b.speed[i + 1] += v.y * k; } }
  function advance(b, time, held) {
    const E = 0.67, steps = Math.max(1, Math.ceil(time * 280)), dt = time / steps, damp = held ? 20 : 19 - 8 * E, n = b.count * 4, { pose, seg, speed, links } = b, rate = new Float32Array(n / 2), grip = new Float32Array(n / 2);
    for (let i = 0; i < n; i += 2) { const x = seg[i] - b.anchor.x, y = seg[i + 1] - b.anchor.y, g = Math.exp(-(x * x + y * y) / 880); rate[i / 2] = (held ? 760 : 220 + E * 100) * (0.54 + 0.46 * g); grip[i / 2] = 0.19 + 0.81 * g; }
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < n; i++) {
        const ax = i % 2, v = i - ax, off = pose[i] - seg[i], p = links[v], q = links[v + 1];
        let pull = 0;
        if (p >= 0) pull += pose[p + ax] - seg[p + ax] - off;
        if (q >= 0) pull += pose[q + ax] - seg[q + ax] - off;
        speed[i] += ((seg[i] + grip[v / 2] * (ax ? b.target.y : b.target.x) - pose[i]) * rate[v / 2] + pull * 3800 - damp * speed[i]) * dt;
      }
      for (let i = 0; i < n; i++) pose[i] += speed[i] * dt;
    }
    let fast = 0, px = 0, py = 0;
    for (let i = 0; i < n; i += 2) { const x = pose[i] - seg[i], y = pose[i + 1] - seg[i + 1]; fast = Math.max(fast, Math.abs(speed[i]) + Math.abs(speed[i + 1])); if (x * x + y * y > px * px + py * py) { px = x; py = y; } }
    b.rev++;
    b.pull = { x: px, y: py };
    const still = fast < 0.25 && (held || Math.hypot(px, py) < 0.035);
    if (still && !held) rest(b);
    return !still;
  }
  // a letter that is pushed into its neighbour pushes it
  function pairsOf(list) {
    const out = [], D = 2 * R;
    list.forEach((a, i) => list.slice(i + 1).forEach(b => {
      const hits = [];
      for (let p = 0; p < a.count * 4; p += 8) for (let q = 0; q < b.count * 4; q += 8) { const gap = Math.hypot(a.seg[p] - b.seg[q], a.seg[p + 1] - b.seg[q + 1]), min = Math.min(D, gap - 1.8); if (min > D * 0.42 && gap < D + 42) hits.push([p, q, min]); }
      if (hits.length) out.push([a, b, hits]);
    }));
    return out;
  }
  function press(pairs, active, held, dt) {
    for (const [a, b, hits] of pairs) {
      if (!active.has(a) && !active.has(b)) continue;
      let best = null, deep = 1;
      for (const h of hits) { const gap = Math.hypot(b.pose[h[1]] - a.pose[h[0]], b.pose[h[1] + 1] - a.pose[h[0] + 1]); if (gap > 0.1 && h[2] - gap > deep) { deep = h[2] - gap; best = h; } }
      if (!best) continue;
      const [p, q, min] = best, gap = min - deep, nx = (b.pose[q] - a.pose[p]) / gap, ny = (b.pose[q + 1] - a.pose[p + 1]) / gap;
      const f = Math.max(0, Math.min(42, (deep * 250 + ((a.speed[p] - b.speed[q]) * nx + (a.speed[p + 1] - b.speed[q + 1]) * ny) * 4) * dt));
      if (f < 0.25) continue;
      for (const [o, at, dir] of [[a, p, -1], [b, q, 1]]) {
        for (let i = Math.max(0, at - 2); i <= Math.min(o.count * 4 - 2, at + 2); i += 2) { const w = f * dir * (o.pose[i] === o.pose[at] && o.pose[i + 1] === o.pose[at + 1] ? 1 : 0.24) * (o === held ? 0.36 : 1); o.speed[i] += nx * w; o.speed[i + 1] += ny * w; }
        active.add(o);
      }
    }
  }
  function near(x, y, b) {
    let best = 1e9;
    for (let i = 0; i < b.count * 4; i += 4) { const ax = b.pose[i], ay = b.pose[i + 1], dx = b.pose[i + 2] - ax, dy = b.pose[i + 3] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / Math.max(0.001, dx * dx + dy * dy))); best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy)); }
    return best;
  }

  // ---------- everything on one canvas ----------
  const rgbOf = h => hexRgb(h).map(x => x / 255);
  class Scene {
    // host holds the canvas and, over it, the box of the word; day, night: the colours of the letters
    constructor(host, canvas, box, day, night) {
      Object.assign(this, { host, c: canvas, box, day: day.map(rgbOf), night: night.map(rgbOf), t: 0, at: { ...ZERO }, to: { ...ZERO }, lamp: LAMP, lampTo: LAMP, active: new Set(), grab: null, hover: null, seen: false, id: 0, last: 0, met: false, off: [] });
      box.innerHTML = svg(Theme.now === 'dark' ? night : day);
      this.list = PLACE.map(bodyOf);
      this.pairs = pairsOf(this.list);
      const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      if (!gl) return;
      this.ok = true;
      const sh = new Shaders(gl, [[FULL, LAND, ['size', 'pointer', 'time', 'N', 'paper']], [FULL, SHOW, ['land', 'size']], [FIELD_V, FIELD_F, ['world']], [FULL, GEL, ['fields', 'land', 'size', 'world', 'fill', 'box', 'ink[0]', 'beads[0]', 'count', 'clear']]]);
      canvas.style.opacity = 0;
      const poll = () => { if (!this.ok) return; const made = sh.get(); if (made == null) this.poll = setTimeout(poll, 50); else if (made) this.begin(made); else this.end(); };
      poll();
    }
    // the card is ready
    begin(made) {
      const { host, box, c: canvas } = this;
      this.setup(made);
      box.classList.add('live');
      canvas.style.opacity = '';
      const on = (o, e, f, x) => { o.addEventListener(e, f, x); this.off.push(() => o.removeEventListener(e, f, x)); };
      on(host, 'pointermove', e => { if (e.pointerType === 'touch' || calmMotion()) return; const b = host.getBoundingClientRect(); this.to = { x: (e.clientX - b.left) / b.width - 0.5, y: 0.5 - (e.clientY - b.top) / b.height }; });
      on(host, 'pointerleave', () => { this.to = { ...ZERO }; });
      on(box, 'pointerdown', e => this.down(e));
      on(box, 'pointermove', e => this.move(e));
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) on(box, n, e => { if (this.grab && this.grab.id === e.pointerId) this.free(n === 'pointerup', e.timeStamp); });
      on(box, 'pointerleave', () => { this.hover = null; box.classList.remove('hot'); this.lampTo = LAMP; });
      on(document, 'visibilitychange', () => this.go());
      on(document, 'theme', () => { if (this.ok && this.seen) this.draw(); });
      on(canvas, 'webglcontextlost', e => { e.preventDefault(); this.end(); });
      this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.go(); }, { rootMargin: '60px' });
      this.ro = new ResizeObserver(() => { this.size(); if (this.seen) this.draw(); });
      // the letters greet the student once, when they come into sight
      this.hi = new IntersectionObserver(([e]) => { if (e.isIntersecting && !this.met) { this.met = true; this.wave(); } }, { threshold: 0.7 });
      this.size();
      this.io.observe(host); this.ro.observe(host); this.hi.observe(box);
      this.draw();
      softly(canvas);
    }
    setup(made) {
      const gl = this.gl;
      [this.land, this.show, this.field, this.gel] = made;
      const tex = (kind, filter) => { const t = gl.createTexture(); gl.bindTexture(kind, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(kind, k, v); return t; };
      this.tl = tex(gl.TEXTURE_2D, gl.LINEAR);
      this.tf = tex(gl.TEXTURE_2D_ARRAY, gl.LINEAR);
      this.fl = gl.createFramebuffer();
      this.ff = gl.createFramebuffer();
      this.vao = gl.createVertexArray();
      this.buf = gl.createBuffer();
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); gl.vertexAttribDivisor(i, 1); }
      gl.bindVertexArray(null);
      gl.disable(gl.DITHER);
      this.revs = new Int32Array(LAYERS).fill(-1);
      this.inks = new Float32Array(LAYERS * 3);
      this.dots = new Float32Array(LAYERS * BEADS * 3);
      this.geo = new Float32Array(STEPS * 6);
    }
    size() {
      const gl = this.gl, w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight), k = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(1.9e6 / (w * h)));
      const cw = Math.round(w * k), ch = Math.round(h * k), b = this.box;
      if (this.c.width !== cw || this.c.height !== ch) {
        this.c.width = cw; this.c.height = ch;
        gl.bindTexture(gl.TEXTURE_2D, this.tl);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cw, ch, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fl);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tl, 0);
      }
      // where the word stands on the canvas, in its pixels, from below
      const x = b.offsetLeft, y = b.offsetTop, bw = b.offsetWidth, bh = b.offsetHeight;
      this.rect = [Math.round(x * k), Math.round((h - y - bh) * k), Math.max(1, Math.round(bw * k)), Math.max(1, Math.round(bh * k))];
      const fw = Math.round(Math.min(780, Math.max(W * 1.18, bw * k))), fh = Math.round(fw * TALL / W);
      if (fw !== this.fw) {
        this.fw = fw; this.fh = fh;
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tf);
        gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, fw, fh, LAYERS, 0, gl.RED, gl.UNSIGNED_BYTE, null);
        this.revs.fill(-1);
      }
    }
    draw() {
      const { gl, c, list } = this;
      if (!this.ok || gl.isContextLost()) return;
      const night = Theme.now === 'dark' ? 1 : 0, paper = night ? [0, 0, 0] : [251 / 255, 251 / 255, 253 / 255], tints = night ? this.night : this.day;
      // the hills
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fl);
      gl.viewport(0, 0, c.width, c.height);
      gl.useProgram(this.land.p);
      gl.uniform2f(this.land.u.size, c.width, c.height);
      gl.uniform2f(this.land.u.pointer, this.at.x, this.at.y);
      gl.uniform1f(this.land.u.time, this.t);
      gl.uniform1f(this.land.u.N, night);
      gl.uniform3fv(this.land.u.paper, paper);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // the letters that have moved
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.MAX);
      gl.useProgram(this.field.p);
      gl.uniform2f(this.field.u.world, W, TALL);
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.ff);
      gl.viewport(0, 0, this.fw, this.fh);
      list.forEach((b, i) => {
        this.inks.set(tintOf(tints, i), i * 3);
        if (this.revs[i] === b.rev) return;
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.tf, 0, i);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        // a letter that is pulled gets thinner where it stretches
        const far = Math.hypot(b.pull.x, b.pull.y);
        for (let k = 0; k < b.count * 2; k++) {
          const ox = b.seg[k * 2] - b.anchor.x, oy = b.seg[k * 2 + 1] - b.anchor.y, along = far > 0.05 ? (ox * b.pull.x + oy * b.pull.y) / far : 0;
          this.geo.set([b.pose[k * 2], b.pose[k * 2 + 1], R * (1 + Math.max(-0.27, Math.min(0.19, far * Math.exp(-(ox * ox + oy * oy) / 720) * (along * 0.00092 - 0.0028))))], k * 3);
        }
        gl.bufferData(gl.ARRAY_BUFFER, this.geo, gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b.count);
        this.revs[i] = b.rev;
        for (let j = 0; j < BEADS; j++) { const k = Math.floor((j + 0.63) / 4.65 * b.count) * 4; this.dots.set([b.pose[k] + (j % 2 ? 2.3 : -2.05), b.pose[k + 1] + (j % 2 ? -0.6 : 1.65), 0.73 + j % 3 * 0.28], (i * BEADS + j) * 3); }
      });
      gl.bindVertexArray(null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, c.width, c.height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tl);
      gl.useProgram(this.show.p);
      gl.uniform1i(this.show.u.land, 0);
      gl.uniform2f(this.show.u.size, c.width, c.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // the gel
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.viewport(...this.rect);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tf);
      const u = this.gel.u;
      gl.useProgram(this.gel.p);
      gl.uniform1i(u.land, 0);
      gl.uniform1i(u.fields, 1);
      gl.uniform2f(u.size, c.width, c.height);
      gl.uniform2f(u.world, W, TALL);
      gl.uniform2f(u.fill, this.lamp.x, this.lamp.y);
      gl.uniform4f(u.box, ...this.rect);
      gl.uniform3fv(u['ink[0]'], this.inks);
      gl.uniform3fv(u['beads[0]'], this.dots);
      gl.uniform1i(u.count, list.length);
      gl.uniform1f(u.clear, 0.42);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
    }
    go() {
      cancelAnimationFrame(this.id);
      this.id = 0;
      this.last = 0;
      if (!this.ok) return;
      if (!this.seen || document.hidden) {
        if (this.grab) this.free();
        for (const b of this.active) rest(b);
        this.active.clear();
        return;
      }
      this.draw();
      if (!calmMotion()) this.id = requestAnimationFrame(n => this.step(n));
    }
    step(now) {
      this.id = requestAnimationFrame(n => this.step(n));
      if (!this.last) { this.last = now; return; }
      const dt = (now - this.last) / 1000, busy = this.active.size || Math.hypot(this.lampTo.x - this.lamp.x, this.lampTo.y - this.lamp.y) > 0.003 || Math.hypot(this.to.x - this.at.x, this.to.y - this.at.y) > 0.002;
      // the hills alone are slow: every second picture is enough for them
      if (!busy && dt < 0.03) return;
      this.last = now;
      const d = Math.min(0.05, dt), f = 1 - Math.exp(-d * 6.5), k = 1 - Math.exp(-14 * d);
      this.t += d;
      this.at = { x: this.at.x + (this.to.x - this.at.x) * f, y: this.at.y + (this.to.y - this.at.y) * f };
      this.lamp = { x: this.lamp.x + (this.lampTo.x - this.lamp.x) * k, y: this.lamp.y + (this.lampTo.y - this.lamp.y) * k };
      if (this.active.size) {
        press(this.pairs, this.active, this.grab && this.grab.b, Math.min(d, 1 / 60));
        for (const b of this.active) if (!advance(b, d, !!this.grab && this.grab.b === b)) this.active.delete(b);
      }
      this.draw();
    }
    // ---------- a hand on the letters ----------
    point(e) { const b = this.box.getBoundingClientRect(); return { x: W * (e.clientX - b.left) / b.width, y: TALL * (e.clientY - b.top) / b.height }; }
    hit(p, more = 3) { for (let i = this.list.length - 1; i >= 0; i--) if (near(p.x, p.y, this.list[i]) <= R + more) return this.list[i]; return null; }
    kick(b, v) { poke(b, v); this.active.add(b); }
    wave() { if (!calmMotion()) this.list.forEach((b, i) => setTimeout(() => { if (!this.ok) return; const k = Math.floor(b.count * 0.43) * 4; b.anchor = { x: b.seg[k], y: b.seg[k + 1] }; this.kick(b, { x: i % 2 ? 60 : -60, y: i % 2 ? -210 : 210 }); }, i * 55)); }
    down(e) {
      if (this.grab || e.button !== 0 || calmMotion()) return;
      const p = this.point(e), b = this.hit(p, e.pointerType === 'touch' ? 10 : 3);
      if (!b) return;
      b.anchor = p;
      b.target = ZERO;
      this.grab = { id: e.pointerId, b, from: p, was: p, v: ZERO, t: e.timeStamp, moved: false };
      this.box.setPointerCapture(e.pointerId);
      this.box.classList.add('held');
      this.active.add(b);
    }
    move(e) {
      if (calmMotion()) return;
      const p = this.point(e), g = this.grab;
      if (!g || g.id === e.pointerId) this.lampTo = { x: LAMP.x - 0.74 * Math.tanh((p.x - W * 0.51) / (W * 0.52)), y: LAMP.y - 0.54 * Math.tanh((p.y - TALL * 0.48) / (TALL * 0.58)) };
      if (g && g.id === e.pointerId) {
        const x = p.x - g.from.x, y = p.y - g.from.y, far = Math.hypot(x, y), cap = 40, k = far ? cap * Math.tanh(far / cap) / far : 0, ms = Math.max(1, e.timeStamp - g.t), q = 1 - Math.exp(-ms / 31);
        g.v = { x: g.v.x + ((p.x - g.was.x) * 1000 / ms - g.v.x) * q, y: g.v.y + ((p.y - g.was.y) * 1000 / ms - g.v.y) * q };
        g.was = p; g.t = e.timeStamp;
        if (far > 3) g.moved = true;
        g.b.target = { x: x * k, y: y * k };
        this.active.add(g.b);
      } else if (!g && e.pointerType === 'mouse') {
        const b = this.hit(p);
        this.box.classList.toggle('hot', !!b);
        if (b && b !== this.hover && !this.active.has(b)) { b.anchor = p; const s = x => Math.max(-62, Math.min(62, x * 5)); this.kick(b, { x: s(e.movementX), y: s(e.movementY) }); }
        this.hover = b;
      }
    }
    free(fling, time = 0) {
      const g = this.grab;
      this.grab = null;
      g.b.target = ZERO;
      const k = fling ? Math.exp(-Math.max(0, time - g.t) / 51) * 0.27 : 0, cap = Math.min(1, 215 / Math.max(1, Math.hypot(g.v.x, g.v.y) * k));
      this.kick(g.b, { x: g.v.x * k * cap, y: g.v.y * k * cap });
      this.lampTo = LAMP;
      this.box.classList.remove('held');
      if (this.box.hasPointerCapture(g.id)) this.box.releasePointerCapture(g.id);
      if (fling && !g.moved) this.wave();
    }
    end() {
      this.ok = false;
      clearTimeout(this.poll);
      cancelAnimationFrame(this.id);
      for (const f of this.off) f();
      for (const o of [this.io, this.ro, this.hi]) if (o) o.disconnect();
      this.box.classList.remove('live');
      const x = this.gl && this.gl.getExtension('WEBGL_lose_context');
      if (x) x.loseContext();
    }
  }
  return { Scene, svg, width: W, TALL };
})();
