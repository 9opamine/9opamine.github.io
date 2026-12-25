'use strict';
// The bottom of the main page: blue porcelain hills that slowly move, with the name of the school over them in letters of
// gel. After "Porcelain Hills" and "Gel Type" of smoothui (MIT, see LICENSES.md). Here both live on one canvas, so the
// letters bend the light of the real hills behind them. A letter can be pulled with a finger or a mouse.
const Hills = (() => {
  // ---------- the pictures ----------
  const FULL = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
  // raking light across an unglazed relief; N: 0 by day, 1 by night. The hills live in the lower part of the picture (zone),
  // over them the haze slowly turns into the page above; mist: the colour of the haze and of the very bottom. The last
  // number says how much of the picture is there and not the page: the grain needs it
  const LAND = `#version 300 es
precision highp float;uniform vec2 size,pointer;uniform float time,N,zone;uniform vec3 paper,mist;out vec4 o;
void main(){
 vec2 uv=gl_FragCoord.xy/size;uv.y/=zone;
 float up=clamp((uv.y-.46)/(1./zone-.46),0.,1.),there=1.-up*up*up*(up*(up*6.-15.)+10.);
 vec3 sky=mix(paper,mist,there),c=vec3(0.),left=vec3(1.);
 float wide=clamp(size.x/size.y/zone,.68,2.1),t=time*.21,x=(uv.x-.5)*wide;
 // from the nearest hill to the farthest: what stands behind a hill is not counted at all. left: how much of what is behind is still seen
 for(int i=5;i>=0;i--){
  float k=float(i),phase=k*1.74+t*(.62+k*.13),u=x+pointer.x*(.022+k*.055),a=u*3.4+phase,b=u*5.7-phase*1.35;
  float crest=.775-k*.135+.68*(.165*sin(a)+.05*cos(b))+.04*u+.012*sin(t*1.9+k*2.1)+pointer.y*k*.045;
  float d=crest-uv.y,over=smoothstep(-.0012,.0012,d);
  if(over>0.){
   float slope=.68*(.561*cos(a)-.285*sin(b))+.04;
   float rib=114.*(u*.59+uv.y*.46+.079*sin(phase+u*3.1)+d*.31),fine=114.*(abs(.59+.2449*cos(phase+u*3.1)+.31*slope)*wide/size.x+.15/(size.y*zone));
   float tooth=pow(.5+.5*cos(rib*3.14),3.)*(1.-smoothstep(.24,1.4,fine));
   float sun=smoothstep(-.52,.62,slope+.23*cos(phase+u*3.));
   float q=.35+.55*exp(-max(d,0.)*6.),far=smoothstep(0.,.26,d);
   vec3 cool=mix(mix(vec3(.18,.33,.62),vec3(.56,.71,.88),q),mix(vec3(.010,.022,.085),vec3(.045,.085,.25),q),N);
   vec3 lit=mix(mix(vec3(1.,.97,.885),vec3(.8,.87,.96),far),mix(vec3(.42,.54,.92),vec3(.13,.21,.52),far),N);
   vec3 face=mix(cool,lit,.18+.82*sun);
   face+=.1*(tooth-.28)*(.45+.55*sun)*mix(1.,.5,N);
   face+=mix(vec3(.26,.205,.135),vec3(.10,.15,.30),N)*exp(-max(0.,d)*48.);
   face=mix(face,mix(vec3(.97,.963,.944),vec3(.085,.13,.31),N),.4*(1.-k*.19));
   // what is far stands in the haze, and the higher it rises the less of it is seen
   face=mix(face,sky,max(0.,.42-k*.17)+(1.-there)*.8);
   c+=left*face*over;
   if(over>=1.){left=vec3(0.);break;}
  }
  left*=(1.-over)*(1.-min(1.,.28+k*.3)*mix(vec3(.33,.25,.12),vec3(.5,.45,.35),N)*exp(-max(0.,-d)*24.));
 }
 c+=left*sky;
 // the picture ends in one colour, the same that lies below the page
 float low=smoothstep(0.,.26,uv.y);
 c=mix(mist,c,low);
 o=vec4(c,there*(.25+.75*low));
}`;
  // the land on the screen, with a little grain; where the page begins there is none
  const SHOW = `#version 300 es
precision highp float;uniform sampler2D land;uniform vec2 size;out vec4 o;
float hash(vec2 p){vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
void main(){vec4 l=texture(land,gl_FragCoord.xy/size);o=vec4(clamp(l.rgb+(hash(gl_FragCoord.xy)-.5)*(.006+.044*l.a),0.,1.),1.);}`;
  // how far each point is from the middle line of a letter: one picture for a letter
  const WIDE = 24, LAYERS = 10, MARKS = 2, BEADS = 4, STEPS = 58, R = 9.8, TOP = 56, TALL = 172 + TOP;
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
uniform vec3 ink[${LAYERS}],beads[${LAYERS * BEADS}];uniform vec4 area[${LAYERS}],warp[${MARKS}];uniform int count;uniform float clear;out vec4 o;
const float T=${R};const vec2 key=vec2(-.61,-.792);
// a letter is drawn anew when it is pulled, the sign is one picture that is bent here
float at(vec2 p,int i){if(i>=${LAYERS - MARKS}){vec4 w=warp[i-${LAYERS - MARKS}];vec2 v=p-w.zw;p-=w.xy*exp(-dot(v,v)/1500.);}vec2 u=p/world;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return -${WIDE}.;return (texture(fields,vec3(u.x,1.-u.y,float(i))).r-.5)*${WIDE * 2}.;}
// nothing of a letter outside of its place: most of the picture needs one or two of them, not all
bool away(vec2 p,int i,float m){return any(lessThan(p,area[i].xy-m))||any(greaterThan(p,area[i].zw+m));}
vec2 slopeAt(vec2 p,int i){const float s=1.05;vec2 v=vec2(at(p-vec2(s,0.),i)-at(p+vec2(s,0.),i),at(p-vec2(0.,s),i)-at(p+vec2(0.,s),i));return v/max(length(v),1.55);}
vec3 hill(vec2 p){return texture(land,(box.xy+vec2(p.x/world.x,1.-p.y/world.y)*box.zw)/size).rgb;}
vec4 ground(vec2 p){
 vec3 base=hill(p),shade=base;float a=0.,dark=1.-smoothstep(.18,.65,dot(base,vec3(.2126,.7152,.0722)));vec2 off=vec2(4.,8.)-fill*3.;
 for(int i=0;i<count;i++){
  if(away(p,i,26.))continue;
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
vec3 below(vec2 p,int top,float aa){vec3 c=ground(p).rgb;for(int i=0;i<top;i++){if(away(p,i,2.))continue;float d=at(p,i);if(d<-aa)continue;c=mix(c,through(c,p,d,slopeAt(p,i),i),smoothstep(-aa,aa,d));}return c;}
void main(){
 vec2 k=(gl_FragCoord.xy-box.xy)/box.zw,p=vec2(k.x,1.-k.y)*world;
 vec4 g=ground(p);vec3 c=g.rgb;float a=g.a,aa=max(.32,world.x/box.z*.72);
 for(int i=0;i<count;i++){
  if(away(p,i,2.))continue;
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
  const PLACE = WORD.map(([d, w], i) => { const g = { d, x: W, y: TOP + 33 + LIFT[i % 4], a: TILT[i % 4], c: w / 2 }; W += w - 8; return g; });
  W += 34;
  // over the word stands the sign of the school, the cap and the star. SIGN: how large it is and where its left upper corner is
  const SIGN = { k: 0.66, x: W / 2 - 96.2 * 0.66 + 1, y: 10 - 29 * 0.66 }, PARTS = MARK.split(/(?=M)/);
  // the word as a drawing: it is what is seen without WebGL, and the letters are measured on it
  const tintOf = (list, i) => list[i % list.length];
  const svg = tints => `<svg viewBox="0 0 ${W} ${TALL}" role="img" aria-label="${BRAND}">${PLACE.map((g, i) => `<path d="${g.d}" transform="translate(${g.x} ${g.y}) rotate(${g.a} ${g.c} 50)" fill="none" stroke="${tintOf(tints, i)}" stroke-width="${2 * R}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}${PARTS.map((d, i) => `<path d="${d}" transform="translate(${SIGN.x} ${SIGN.y}) scale(${SIGN.k})" fill="${tintOf(tints, i)}" style="pointer-events:fill"/>`).join('')}</svg>`;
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
  // the sign has an outline, not a middle line: how far each point is from its edge is counted once ("TinySDF" of Mapbox, BSD)
  const line = new Float64Array(1024), knot = new Float64Array(1025), low = new Uint16Array(1024);
  function sweep1(a, from, step, n) {
    low[0] = 0; knot[0] = -1e20; knot[1] = 1e20; line[0] = a[from];
    for (let q = 1, k = 0, s = 0; q < n; q++) {
      line[q] = a[from + q * step];
      do { const r = low[k]; s = (line[q] - line[r] + q * q - r * r) / (q - r) / 2; } while (s <= knot[k] && --k > -1);
      low[++k] = q; knot[k] = s; knot[k + 1] = 1e20;
    }
    for (let q = 0, k = 0; q < n; q++) { while (knot[k + 1] < q) k++; const r = low[k]; a[from + q * step] = line[r] + (q - r) * (q - r); }
  }
  // k: points of the picture in a unit of the word
  function edgeOf(d, k) {
    const P = SIGN.k, box = PART_BOX[PARTS.indexOf(d)], x0 = SIGN.x + box[0] * P - WIDE, y0 = SIGN.y + box[1] * P - WIDE, w = Math.ceil(((box[2] - box[0]) * P + 2 * WIDE) * k), h = Math.ceil(((box[3] - box[1]) * P + 2 * WIDE) * k), c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(P * k, 0, 0, P * k, (SIGN.x - x0) * k, (SIGN.y - y0) * k);
    x.fill(new Path2D(d));
    const px = x.getImageData(0, 0, w, h).data, out = new Float64Array(w * h), ins = new Float64Array(w * h), far = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { const a = px[i * 4 + 3] / 255; out[i] = a === 1 ? 0 : a === 0 ? 1e20 : Math.max(0, 0.5 - a) ** 2; ins[i] = a === 0 ? 0 : a === 1 ? 1e20 : Math.max(0, a - 0.5) ** 2; }
    for (const a of [out, ins]) { for (let i = 0; i < w; i++) sweep1(a, i, w, h); for (let j = 0; j < h; j++) sweep1(a, j * w, 1, w); }
    // a little thinner than the drawing, so that the two parts do not touch
    for (let i = 0; i < w * h; i++) far[i] = (Math.sqrt(ins[i]) - Math.sqrt(out[i])) / k - 0.5;
    return { x0, y0, w, h, k, far };
  }
  // left, top, right, bottom of the two parts of the sign in its own numbers, and where bubbles stand in them
  const PART_BOX = [[32.4, 29.1, 160, 101.4], [58.8, 68.9, 133.6, 141]], SPOTS = [[[52, 62, 1], [86, 47, 0.8], [118, 71, 1.15], [138, 60, 0.75]], [[96, 86, 0.75], [88, 104, 1], [104, 101, 0.7], [97, 121, 0.85]]];
  const signOf = (d, i) => ({ mark: true, d, i, pull: ZERO, target: ZERO, anchor: ZERO, v: ZERO, rev: 0, map: null, box: [SIGN.x + PART_BOX[i][0] * SIGN.k, SIGN.y + PART_BOX[i][1] * SIGN.k, SIGN.x + PART_BOX[i][2] * SIGN.k, SIGN.y + PART_BOX[i][3] * SIGN.k] });
  function swing(b, time, held) {
    const n = Math.max(1, Math.ceil(time * 240)), dt = time / n, K = held ? 820 : 330, D = held ? 36 : 12.5;
    let { x, y } = b.pull, vx = b.v.x, vy = b.v.y;
    for (let i = 0; i < n; i++) { vx += ((b.target.x - x) * K - vx * D) * dt; vy += ((b.target.y - y) * K - vy * D) * dt; x += vx * dt; y += vy * dt; }
    b.pull = { x, y }; b.v = { x: vx, y: vy };
    const still = Math.abs(vx) + Math.abs(vy) < 0.4 && (held || Math.hypot(x, y) < 0.04);
    if (still && !held) rest(b);
    return !still;
  }
  const rest = b => { b.target = b.pull = ZERO; if (b.mark) { b.v = ZERO; return; } b.pose.set(b.seg); b.speed.fill(0); b.rev++; };
  function poke(b, v) { if (b.mark) { b.v = { x: b.v.x + v.x * 0.7, y: b.v.y + v.y * 0.7 }; return; } for (let i = 0; i < b.count * 4; i += 2) { const x = b.pose[i] - b.anchor.x, y = b.pose[i + 1] - b.anchor.y, k = 0.14 + 0.86 * Math.exp(-(x * x + y * y) / 910); b.speed[i] += v.x * k; b.speed[i + 1] += v.y * k; } }
  function advance(b, time, held) {
    if (b.mark) return swing(b, time, held);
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
    if (b.mark) { const m = b.map, i = m ? Math.round((x - b.pull.x - m.x0) * m.k) : -1, j = m ? Math.round((y - b.pull.y - m.y0) * m.k) : -1; return m && i >= 0 && j >= 0 && i < m.w && j < m.h ? R - m.far[j * m.w + i] : 1e9; }
    let best = 1e9;
    for (let i = 0; i < b.count * 4; i += 4) { const ax = b.pose[i], ay = b.pose[i + 1], dx = b.pose[i + 2] - ax, dy = b.pose[i + 3] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / Math.max(0.001, dx * dx + dy * dy))); best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy)); }
    return best;
  }

  // ---------- everything on one canvas ----------
  const rgbOf = h => hexRgb(h).map(x => x / 255);
  class Scene {
    // host holds the canvas and, over it, the box of the word; day, night: the colours of the letters; mist: the colour of
    // the haze and of the page below, by day and by night
    // still(run): when the first picture may be drawn. It takes the card long, so the page should stand still
    constructor(host, canvas, box, day, night, mist, still = run => run()) {
      Object.assign(this, { host, c: canvas, box, day: day.map(rgbOf), night: night.map(rgbOf), mist: mist.map(rgbOf), lean: false, t: 0, at: { ...ZERO }, to: { ...ZERO }, lamp: LAMP, lampTo: LAMP, active: new Set(), grab: null, hover: null, seen: false, id: 0, last: 0, met: false, off: [] });
      box.innerHTML = svg(Theme.now === 'dark' ? night : day);
      this.list = PLACE.map(bodyOf);
      this.pairs = pairsOf(this.list);
      this.list.push(...PARTS.map(signOf));
      const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
      if (!gl) return;
      this.ok = true;
      // again(): the page makes the hills anew when the card has come back
      keepCard(canvas, () => { if (!this.ok) return false; this.end(); }, () => { if (this.again) this.again(); });
      const sh = new Shaders(gl, [[FULL, LAND, ['size', 'pointer', 'time', 'N', 'zone', 'paper', 'mist']], [FULL, SHOW, ['land', 'size']], [FIELD_V, FIELD_F, ['world']], [FULL, GEL, ['fields', 'land', 'size', 'world', 'fill', 'box', 'ink[0]', 'beads[0]', 'area[0]', 'warp[0]', 'count', 'clear']]]);
      canvas.style.visibility = 'hidden';
      const poll = () => { if (!this.ok) return; const made = sh.get(); if (made == null) this.poll = setTimeout(poll, 50); else if (made) still(() => { if (this.ok) this.begin(made); }); else this.end(); };
      poll();
    }
    // the card is ready
    begin(made) {
      const { host, box, c: canvas } = this;
      this.setup(made);
      box.classList.add('live');
      const on = (o, e, f, x) => { o.addEventListener(e, f, x); this.off.push(() => o.removeEventListener(e, f, x)); };
      on(host, 'pointermove', e => { if (e.pointerType === 'touch' || calmMotion()) return; const b = host.getBoundingClientRect(); this.to = { x: (e.clientX - b.left) / b.width - 0.5, y: 0.5 - (e.clientY - b.top) / b.height }; });
      on(host, 'pointerleave', () => { this.to = { ...ZERO }; });
      on(box, 'pointerdown', e => this.down(e));
      on(box, 'pointermove', e => this.move(e));
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) on(box, n, e => { if (this.grab && this.grab.id === e.pointerId) this.free(n === 'pointerup', e.timeStamp); });
      on(box, 'pointerleave', () => { this.hover = null; box.classList.remove('hot'); this.lampTo = LAMP; });
      for (const n of ['visibilitychange', 'cover']) on(document, n, () => this.go());
      on(document, 'theme', () => { if (this.ok && this.seen) this.draw(); });
      this.io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; this.go(); }, { rootMargin: '60px' });
      this.ro = new ResizeObserver(() => { this.size(); if (this.seen) this.draw(); });
      // the letters greet the student once, when they come into sight
      this.hi = new IntersectionObserver(([e]) => { if (e.isIntersecting && !this.met) { this.met = true; this.wave(); } }, { threshold: 0.7 });
      this.size();
      this.io.observe(host); this.ro.observe(host); this.hi.observe(box);
      // the first picture in two halves: the ground, then the word on it
      this.veil = true;
      this.draw(true);
      whenDrawn(this.gl, () => { if (!this.ok) return; this.draw(); unveil(this.gl, canvas, () => { this.veil = false; if (this.ok) this.go(); }); });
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
      this.area = new Float32Array(LAYERS * 4);
      this.warp = new Float32Array(MARKS * 4);
      this.geo = new Float32Array(STEPS * 6);
    }
    // the page may ask for a lighter picture before the card is ready: begin() comes here again
    size() {
      if (!this.revs) return;
      const gl = this.gl, w = Math.max(1, this.host.clientWidth), h = Math.max(1, this.host.clientHeight), small = window.innerWidth < 900;
      // letters need sharp edges, hills do not: the land is a smaller picture. It moves all the time, so it must be light
      const k = Math.min(small ? 1.6 : 2, window.devicePixelRatio || 1, Math.sqrt((small ? 1e6 : 1.7e6) / (w * h))) * (this.lean ? 0.7 : 1), cw = Math.round(w * k), ch = Math.round(h * k), lk = Math.min(1, Math.sqrt((small ? 0.36e6 : 0.72e6) * (this.lean ? 0.6 : 1) / (cw * ch)));
      this.zone = 1 - (parseFloat(getComputedStyle(this.host).paddingTop) || 0) / h;
      if (!this.lw || this.c.width !== cw || this.c.height !== ch) {
        this.c.width = cw; this.c.height = ch;
        this.lw = Math.round(cw * lk); this.lh = Math.round(ch * lk);
        gl.bindTexture(gl.TEXTURE_2D, this.tl);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.lw, this.lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fl);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tl, 0);
      }
      // where the word stands on the canvas, in its pixels, from below
      const b = this.box, a = this.host.getBoundingClientRect(), r = b.getBoundingClientRect(), x = r.left - a.left, y = r.top - a.top, bw = b.offsetWidth, bh = b.offsetHeight;
      this.rect = [Math.round(x * k), Math.round((h - y - bh) * k), Math.max(1, Math.round(bw * k)), Math.max(1, Math.round(bh * k))];
      const fw = Math.round(Math.min(780, Math.max(W * 1.18, bw * k))), fh = Math.round(fw * TALL / W);
      if (fw !== this.fw) {
        this.fw = fw; this.fh = fh;
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tf);
        gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, fw, fh, LAYERS, 0, gl.RED, gl.UNSIGNED_BYTE, null);
        this.revs.fill(-1);
      }
    }
    // the sign goes to the card once: its own picture for each of the two parts
    sign(b, i) {
      const gl = this.gl, m = b.map = edgeOf(b.d, this.fw / W), X = Math.round(m.x0 * m.k), Y = Math.round(m.y0 * m.k), full = new Uint8Array(this.fw * this.fh);
      for (let j = 0; j < m.h; j++) for (let q = 0; q < m.w; q++) { const c = X + q, r = this.fh - 1 - (Y + j); if (c >= 0 && r >= 0 && c < this.fw && r < this.fh) full[r * this.fw + c] = Math.max(0, Math.min(255, Math.round((0.5 + m.far[j * m.w + q] / (WIDE * 2)) * 255))); }
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tf);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, this.fw, this.fh, 1, gl.RED, gl.UNSIGNED_BYTE, full);
      SPOTS[b.i].forEach(([x, y, r], j) => this.dots.set([SIGN.x + x * SIGN.k, SIGN.y + y * SIGN.k, r], (i * BEADS + j) * 3));
    }
    draw(half = false) {
      const { gl, c, list } = this;
      if (!this.ok || gl.isContextLost()) return;
      const night = Theme.now === 'dark' ? 1 : 0, paper = night ? [0, 0, 0] : [251 / 255, 251 / 255, 253 / 255], tints = night ? this.night : this.day, first = LAYERS - MARKS;
      // the hills
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fl);
      gl.viewport(0, 0, this.lw, this.lh);
      gl.useProgram(this.land.p);
      gl.uniform2f(this.land.u.size, this.lw, this.lh);
      gl.uniform1f(this.land.u.zone, this.zone);
      gl.uniform3fv(this.land.u.mist, this.mist[night]);
      gl.uniform2f(this.land.u.pointer, this.at.x, this.at.y);
      gl.uniform1f(this.land.u.time, this.t);
      gl.uniform1f(this.land.u.N, night);
      gl.uniform3fv(this.land.u.paper, paper);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (half) return;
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
        this.inks.set(tintOf(tints, b.mark ? b.i : i), i * 3);
        if (b.mark) {
          if (this.revs[i] !== b.rev) { this.sign(b, i); this.revs[i] = b.rev; }
          const far = Math.hypot(b.pull.x, b.pull.y), m = b.box;
          this.area.set([m[0] - far, m[1] - far, m[2] + far, m[3] + far], i * 4);
          this.warp.set([b.pull.x, b.pull.y, b.anchor.x, b.anchor.y], (i - first) * 4);
          return;
        }
        if (this.revs[i] === b.rev) return;
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, this.tf, 0, i);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        // a letter that is pulled gets thinner where it stretches
        const far = Math.hypot(b.pull.x, b.pull.y), m = [1e9, 1e9, -1e9, -1e9];
        for (let k = 0; k < b.count * 4; k += 2) { m[0] = Math.min(m[0], b.pose[k] - R); m[1] = Math.min(m[1], b.pose[k + 1] - R); m[2] = Math.max(m[2], b.pose[k] + R); m[3] = Math.max(m[3], b.pose[k + 1] + R); }
        this.area.set(m, i * 4);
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
      gl.uniform4fv(u['area[0]'], this.area);
      gl.uniform4fv(u['warp[0]'], this.warp);
      gl.uniform1i(u.count, list.length);
      gl.uniform1f(u.clear, 0.42);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.activeTexture(gl.TEXTURE0);
    }
    go() {
      cancelAnimationFrame(this.id);
      this.id = 0;
      this.last = 0;
      if (!this.ok || this.veil) return;
      if (!this.seen || Cover.rests()) {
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
    wave() { if (!calmMotion()) this.list.forEach((b, i) => setTimeout(() => { if (!this.ok) return; if (b.mark) { b.anchor = { x: (b.box[0] + b.box[2]) / 2, y: (b.box[1] + b.box[3]) / 2 }; this.kick(b, { x: 0, y: b.i ? 150 : -150 }); return; } const k = Math.floor(b.count * 0.43) * 4; b.anchor = { x: b.seg[k], y: b.seg[k + 1] }; this.kick(b, { x: i % 2 ? 60 : -60, y: i % 2 ? -210 : 210 }); }, i * 55)); }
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
