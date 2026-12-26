'use strict';
// The teacher is a light. While you only talk, it is a ball in the middle: full while the teacher speaks, a thin ring
// while it listens, and the ring moves with the student's voice. When a card needs the place, the same ball grows and sinks
// until only its upper edge is seen: a soft arc between the card and the words. One picture on the whole screen, so nothing
// is cut or jumps.
// Without WebGL the plain ball underneath (CSS) stays, so nothing here is needed for the lesson itself.
(() => {
  const VERT = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
  // What flows in the light is soft, so it is counted on a small picture of three squares, and the large one only looks it up: the card has
  // a tenth of the work. 1: over the whole canvas, how the border breathes, how the second colour drifts and how the horizon moves;
  // 2: the flow inside the ball; 3: how its lit edge moves with a voice
  const SIDE = 128;
  const FLOW = `#version 300 es
precision highp float;
uniform vec2 R;uniform float X,U,T,W;out vec4 o;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float gn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1)),f-vec3(1)),u.x),u.y),u.z);}
void main(){
 vec2 c=gl_FragCoord.xy;float i=floor(c.x/${SIDE}.);vec2 k=(vec2(c.x-i*${SIDE}.,c.y)-.5)/${SIDE - 1}.;vec3 v=vec3(0.);
 if(i<1.){vec2 q=k*R/U;v=vec3(gn(vec3(q*.60,W*.13)),gn(vec3(q*.42+vec2(7.,2.),W*.10)),gn(vec3((k.x-X)*3.4,T*.7,3.)));}
 else if(i<2.){vec2 s=(k*2.-1.)*1.1;float t=W*.20,n=gn(vec3(s*.80,t+3.1)),m=gn(vec3(s*.86+vec2(5.2,1.3),-t*1.3));v=vec3(n,m,gn(vec3(s*.95+vec2(n,m)*1.05,t*.9+7.)));}
 else v.x=gn(vec3((k*2.-1.)*2.2,T*.9));
 o=vec4(v*.5+.5,1.);
}`;
  // ---------- what the light can turn into ----------
  // The bodies are in orb-forms.js, real solids. The card walks along each ray until it meets the body, and writes down on a picture of its own where
  // the surface looks, how deep the body is there, what shines on it, and beside it how near it came: from this the light below is made. Every
  // body grows out of the ball and goes back into it, so each one flows into each other one
  const SPAN = 4, GRID = 256, FLAT = 3.4, TAU = Math.PI * 2, FAR = 6.5, DROPS = 5;
  // up to seven letters in a line and two lines. A longer one is never cut short: half a word is another word, so the ball stays a ball
  const linesOf = x => { const w = x.trim().split(/\s+/), l = w.length > 1 && [...x.trim()].length > 5 ? [w[0], ''] : [w.join(' ')]; if (l.length > 1) for (const y of w.slice(1)) { if (!l[1] && [...l[0] + y].length < 5) l[0] += ' ' + y; else l[1] += (l[1] ? ' ' : '') + y; } return l.every(y => [...y].length < 8) ? l : null; };
  const word = x => g => {
    const l = linesOf(x) || [], n = Math.max(...l.map(y => [...y].length));
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 100px "Golos Text", Inter, Arial, sans-serif';
    const m = l.map(y => g.measureText(y)), up = m[0].actualBoundingBoxAscent, low = m[m.length - 1].actualBoundingBoxDescent, step = 98, h = up + low + step * (l.length - 1);
    const k = Math.min(3 / Math.max(...m.map(y => y.width)), (l.length > 1 ? 2.1 : n > 1 ? 1.7 : 2.1) / h);
    g.scale(k, k); l.forEach((y, i) => g.fillText(y, (m[i].actualBoundingBoxLeft - m[i].actualBoundingBoxRight) / 2, up - h / 2 + step * i));
  };
  function far1(f, at, step, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 0; q < n; q++) d[q] = f[at + q * step];
    for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (d[q] - d[p] + q * q - p * p) / (q - p) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; const p = v[j]; f[at + q * step] = d[p] + (q - p) * (q - p); }
  }
  // letters are drawn, and from the drawing comes the distance to their edge
  const drawn = new Map();
  function shapeOf(name) {
    if (drawn.has(name)) return drawn.get(name);
    const c = document.createElement('canvas'), n = GRID, N = n; c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.translate(N / 2, N / 2); g.scale(N / FLAT, N / FLAT);
    word(name)(g);
    const a = g.getImageData(0, 0, N, N).data, out = new Float64Array(N * N), inn = new Float64Array(N * N), d = new Float64Array(N), z = new Float64Array(N + 1), v = new Uint16Array(N), res = new Float32Array(n * n);
    for (let i = 0; i < N * N; i++) { const p = a[i * 4 + 3] / 255, e = 0.5 - p; out[i] = p >= 1 ? 0 : p <= 0 ? 1e20 : e > 0 ? e * e : 0; inn[i] = p <= 0 ? 0 : p >= 1 ? 1e20 : e < 0 ? e * e : 0; }
    for (const f of [out, inn]) { for (let x = 0; x < N; x++) far1(f, x, N, N, d, v, z); for (let y = 0; y < N; y++) far1(f, y * N, 1, N, d, v, z); }
    for (let i = 0; i < n * n; i++) res[i] = (Math.sqrt(out[i]) - Math.sqrt(inn[i])) * FLAT / N;
    // the steps of the drawing are rubbed out
    for (let k = 0; k < 3; k++) for (const st of [1, n]) { const o = res.slice(); for (let i = st; i < n * n - st; i++) res[i] = (o[i - st] + 2 * o[i] + o[i + st]) / 4; }
    if (drawn.size > 40) drawn.delete(drawn.keys().next().value);
    drawn.set(name, res);
    return res;
  }
  // P: from the page into the body, turned and pressed; SW: how the body is wrung while it grows; WB: how it trembles with a voice; DR: drops that flew off
  const BODY = body => `#version 300 es
precision highp float;precision highp int;
uniform mat3 P;uniform float t,g,u,SW,WB,LS,ONE,GS;uniform vec2 VP;uniform vec4 E,L,X,DR[${DROPS}];uniform int ND,LOW;uniform vec3 LT;uniform highp sampler2D TX,L0,L1;
layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
${OrbForms.LIB}
float form(vec3 p){${body}}
float map(vec3 p){
 float b=length(p)-1.,d=b;
 if(g>.002){vec3 q=p;if(abs(SW)>.001)q.xz*=rt(SW*(1.+.8*p.y));
  d=form(q/GS)*GS;if(g<1.)d=mix(b,d,smoothstep(0.,1.,clamp(g*1.5-.5*(.5-.42*p.y),0.,1.)));}
 if(WB>.001)d+=WB*(sin(p.x*4.1+t*7.)*sin(p.y*3.7-t*5.3)+.6*sin(p.z*5.+p.y*3.+t*8.1))*.5;
 for(int i=0;i<ND;i++)d=smin(d,sph(p-DR[i].xyz,DR[i].w),.15);
 return d;
}
void main(){
 vec2 s=(gl_FragCoord.xy/VP-.5)*${SPAN.toFixed(1)};vec3 w=normalize(vec3(s,-${FAR.toFixed(1)})),o=P*vec3(0,0,${FAR.toFixed(1)}),v=P*w;
 float k=${(FAR - 2).toFixed(1)},m=1e3,at=k,d=0.;bool hit=false;ink=0.;
 // First a sketch of a sixteenth of the points (LOW). Then the fine picture, and only where the sketch has met the body or its edge: there the ray
 // starts just before it. Everything else, which is most of it, is taken from the sketch
 if(LOW<1){
  ivec2 c=ivec2(gl_FragCoord.xy)/4,z=ivec2(VP)/4-1;float a=1e3,b=1e3;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ivec2 q=clamp(c+ivec2(x,y),ivec2(0),z);a=min(a,texelFetch(L0,q,0).r);b=min(b,texelFetch(L1,q,0).r);}
  if(a>.09){vec2 uv=gl_FragCoord.xy/4./vec2(textureSize(L0,0));o0=texture(L0,uv);o1=vec4(0);return;}
  k=max(k,b-.22);at=k;
 }
 int N=LOW<1?34:44;
 for(int i=0;i<N;i++){d=map(o+v*k)*LS;if(d<.0025){hit=true;m=d;at=k;break;}if(d<m){m=d;at=k;}k+=d*.92;if(k>${(FAR + 2.6).toFixed(1)})break;}
 // it passed by: where was it nearest
 if(!hit&&m<1.1){float h=.55*m+.06;for(int i=0;i<(LOW<1?2:4);i++){float a=map(o+v*(at-h))*LS,b=map(o+v*(at+h))*LS;if(a<m){m=a;at-=h;}else if(b<m){m=b;at+=h;}h*=.5;}}
 vec3 p=o+v*at,n=vec3(0,0,1);float th=0.,ao=1.,sss=0.,shine=0.;
 if(m<1.1){
  float e=hit?.007:.02;vec3 a=vec3(0);for(int i=0;i<4;i++){vec3 c=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);a+=c*map(p+c*e);}
  // not every body tells the whole distance: what it told is divided by how steeply it falls
  if(!hit)m=mix(m/clamp(length(a)*.4330127/e,.45,1.),m,smoothstep(.4,1.1,m));n=normalize(a*P);
 }
 if(LOW>0){o0=vec4(m,n);o1=vec4(at,0,0,0);return;}
 if(hit){
  map(p);shine=clamp(ink,0.,1.)*smoothstep(.55,.95,g);
  // how deep the body is under this point: so the edge is smooth, and thick places hold more light
  float q=k+.03;for(int i=0;i<6;i++){float c=map(o+v*q)*LS;m=min(m,c);if(c>.004)break;q+=max(-c*1.15,.05);}th=q-k;
  vec3 nl=normalize(P*n);ao=clamp(.5+.5*map(p+nl*.16)/.16,0.,1.)*clamp(.45+.55*map(p+nl*.42)/.42,0.,1.);
  vec3 l=normalize(P*LT);sss=smoothstep(.10,-.26,map(p+l*.30-nl*.10));
 }
 o0=vec4(m,n);o1=vec4(shine,th,ao,sss);
}`;
  // ---------- how it moves ----------
  const NONE = { q: 0, x: 0, y: 0, a: 0, k: 1, ry: 0, rx: 0 }, EYES = [0.12, 0.13, 0, 0, 0, 0.1, 0.29, 0], wave = (t, f, p = 0) => Math.sin(t * f * TAU + p);
  const REST = t => ({ q: 0.012 * wave(t, 0.16), k: 1 + 0.008 * wave(t, 0.16, 1) }), LISTEN = t => ({ k: 1.05, q: 0.02 + 0.01 * wave(t, 0.22), y: 0.03 });
  // the file of the bodies comes when the first of them is wanted
  const forms = () => typeof OrbForms !== 'undefined' ? Promise.resolve() : loadScript('orb-forms.js');
  // A weak device keeps the plain ball: neither the file nor a single body is loaded there. Who is weak: the light mode of the site (Eco), and a
  // card that could not keep up with the bodies even when they were drawn small. That is remembered for a month
  const Weak = { on: (x => !!x && Date.now() - x.at < 2592e6)(store.get('orbw', null)), set() { this.on = true; store.set('orbw', { at: Date.now() }); } };
  const FRAG = `#version 300 es
precision highp float;
#define LIM ${(SPAN / 2 - 0.02).toFixed(3)}
#define SPAN ${SPAN.toFixed(3)}
uniform vec2 R;uniform vec4 K,V,M;uniform vec2 G;uniform float T,W,LV,RG,HR,TH,DK,U;uniform vec3 A,B,C,D,F,Q[4];uniform highp sampler2D N,S,I;uniform vec2 SZ;out vec4 o_;
vec3 flow(vec2 k,float i){k=clamp(k,0.,1.)*${SIDE - 1}.+.5;return texture(N,vec2(k.x+i*${SIDE}.,k.y)/vec2(${SIDE * 3}.,${SIDE}.)).rgb*2.-1.;}
float top(vec3 c){return max(c.r,max(c.g,c.b));}
// on a light page the horizon has deeper colours: it is thin, and white swallows it
vec3 hue(vec3 a,vec3 b,vec3 c,vec3 e,vec3 m){vec3 h=mix(mix(mix(c,b,m.x),e,m.y),a,m.z);return DK<.5?mix(h,h*h*1.05,.55*G.y):h;}
void main(){
 // K: the middle, the radius and how much of the ball itself is seen; G: how far the light reaches, and 1 when it is a horizon
 vec2 f=gl_FragCoord.xy,p=f-K.xy;
 float l0=length(p),r=l0,rad=K.z;vec3 nv=vec3(0.,0.,1.);vec4 ex=vec4(0.);
 if(G.y<.999){
  // V: how the ball is pressed and grown. M: 1 when there is a body on the picture, how the edge of the ball trembles with a voice, how much
  // it is a body in the light and not only a light. SZ: the part of the picture that is used
  vec2 q=vec2(V.x*p.x+V.y*p.y,V.z*p.x+V.w*p.y)/rad;float lq=length(q),e=lq-1.,hi=1.-min(lq*lq,1.);vec2 gr=q;
  if(M.x>.0){vec2 z=p/rad,k=clamp(z,-LIM,LIM),uv=(.5+k/SPAN)*SZ;vec4 a=texture(S,uv);ex=texture(I,uv);e=a.r+length(z-k)+.6*max(0.,length(z)-1.25)*smoothstep(0.,.25,a.r);nv=normalize(a.gba);}
  else{
   if(M.y>.0005)e-=M.y*flow(clamp(q,-1.,1.)*.5+.5,2.).x*smoothstep(-.7,.0,e);
   vec2 w=vec2(V.x*gr.x+V.z*gr.y,V.y*gr.x+V.w*gr.y);nv=normalize(vec3(w,sqrt(max(hi,.0))+.02));
   ex=vec4(0.,2.*nv.z,1.,smoothstep(.10,-.26,.3*dot(nv,normalize(vec3(-.42,.72,.62)))-.06));
  }
  r=mix(max(0.,rad*(1.+e)),r,G.y);
 }
 float d=r/rad,aa=1.3/rad,up=p.y/max(l0,1.)*.5+.5,hx=(f.x-K.x)/R.x,in_=(1.-smoothstep(1.-aa,1.+aa,d))*K.w;
 // the ball shines only outwards. The horizon also a little inwards, it moves with the voice and goes out at the sides
 float y=(r-rad)/G.x;
 // the way round the ball, or along the horizon: a direction and not an angle, so there is no seam while one becomes the other
 vec2 dv=mix(p/max(l0,1.),vec2(sin(hx*4.4),cos(hx*4.4)),G.y);
 float run=TH<.001?1.:mix(1.,.14+1.25*pow(max(0.,.5+.5*dot(dv,vec2(sin(T*2.5),cos(T*2.5)))),2.2),TH);
 // F: the mark of an answer: how strong, how far it has gone out from the middle, how much it lifts the light
 float fl=F.x*mix(1.,1.-smoothstep(F.y-.34,F.y,abs(hx)-.05*clamp(y,0.,2.)),G.y),up_=F.z*fl;
 run=mix(run,1.,.85*fl);
 vec3 a_=mix(A,Q[0],fl),b_=mix(B,Q[1],fl),c_=mix(C,Q[2],fl),e_=mix(D,Q[3],fl);
 vec3 col=vec3(0.);float al=0.;
 // under a full ball nobody sees the light round it, and far away there is none
 if(in_<.999&&(y<9.||G.y>.001)){
  vec3 nm=flow(f/R,0.);
  if(G.y>.001)y+=G.y*(.05+.20*HR+.14*LV)*nm.z;
  float o=max(0.,y)+G.y*max(0.,-y)*3.4,sd=mix(1.,1.-.72*smoothstep(.12,.56,abs(hx)),G.y);
  if(o<6.){
  // the border of the light is not a circle: it breathes
  float w=o*(1.+(.9+.5*G.y)*nm.x*smoothstep(0.,.9,o)),e1=exp(-w*7.),e2=exp(-w*2.1),e3=exp(-w*.80);
  float br=mix(.62+.62*LV,.30+.75*HR,RG)*mix(.55+.45*up,1.,G.y)+.40*up_;
  float g=mix(e1*.36+e2*.30+e3*.16,e1*.44+e2*.30+e3*.13,G.y)*br*mix(1.,run,.35+.65*RG)*sd;
  // the line itself: as thin as a hair, so the eye sees where the card ends
  if(G.y>.001){float ln=y*G.x/(U*.0062);g+=G.y*exp(-ln*ln)*(.34+.30*LV+.34*HR+.3*up_)*sd*mix(1.,run,.6*RG);}
  // from the edge outwards: the light of the teacher, then its depth, and the second colour drifts through it
  vec3 m=clamp(vec3(e2*1.25,smoothstep(-.16,.30,nm.y+.16*dot(dv,vec2(cos(W*.12),sin(W*.12))))*smoothstep(.05,1.2,w)*.9,e1*.36),0.,1.),h=hue(A,B,C,D,m);
  float t=top(h);
  // the mark is laid over the light and not stirred into it: blue and yellow would give a white hole in the line on a light page
  if(fl>.002){vec3 z=hue(Q[0],Q[1],Q[2],Q[3],m);t=mix(t,top(z),fl);h=mix(h,z,fl);}
  // no more light than white can carry: above that the line would turn pale in its middle
  if(DK<.5)g=min(g*mix(.6,.92,G.y),.97/max(t,.01));
  col=h*g;al=t*g;
  }
 }
 if(in_>.001){
  float z=mix(sqrt(max(0.,1.-min(d,1.)*min(d,1.))),clamp(nv.z,0.,1.),max(M.x,M.z));vec2 s=p/rad,v=s*mix(1.05,.72,z);vec3 n=flow(v/2.2+.5,1.);
  // a quiet ball: one soft fall of the colours of the teacher from above, the flow only bends it a little and the voice lifts it
  float l=.52+.46*(s.y+n.x*.30)+n.z*.16+LV*.20;
  vec3 x=mix(mix(c_,b_,smoothstep(.02,.56,l)),a_,smoothstep(.46,1.05,l));
  x=mix(x,x*x,.20*smoothstep(.5,1.,dot(s,s))*(1.-l));
  x+=pow(1.-z,4.)*a_*(.04+.20*smoothstep(.3,1.,up));
  if(M.z>.001){
  // a body of glass with light in it: the light enters above on the left, gathers on the other side and runs along the edge
  vec3 L=normalize(vec3(-.42,.72,.62));float nz=clamp(nv.z,0.,1.),fr=pow(1.-nz,1.7),bk=pow(clamp(.5-.62*dot(nv.xy,L.xy),0.,1.),2.2),tp=clamp(dot(nv,L),0.,1.);
  vec3 g=flow(s*.27+.5+nv.xy*.05,1.);float in2=smoothstep(-.30,.42,g.x+.45*g.z+.10)*nz,sp=pow(max(0.,dot(reflect(-L,nv),vec3(0.,0.,1.))),60.);
  vec3 y;
  // a solid of living glass: deep where it is thick, light gathers on the side away from the lamp, creases stay dark, the edge catches the light
   float ao=ex.z,ss=ex.w,dp=1.-exp(-ex.y*.95),df=clamp(dot(nv,L)*.5+.5,0.,1.),f1=pow(1.-nz,2.6),f2=pow(1.-nz,6.);
   vec3 h1=normalize(L+vec3(0.,0.,1.)),h2=normalize(vec3(.55,-.35,.75)+vec3(0.,0.,1.));float s1=pow(max(0.,dot(nv,h1)),150.),s2=pow(max(0.,dot(nv,h1)),22.),s3=pow(max(0.,dot(nv,h2)),36.);
   float fw=smoothstep(-.45,.55,g.x+.45*g.z+.15);
   if(DK>.5){
    y=mix(c_*c_*.42,c_*.78,df*df)+mix(c_,b_,.6)*fw*dp*(.12+.40*nz*ss)+b_*ss*(.20+.40*bk+.24*(1.-dp))+mix(b_,e_,.4)*(1.-dp)*.20+b_*LV*.22;
    y*=mix(.30,1.,ao);y+=mix(b_,a_,.35+.5*up)*f1*(.30+.85*bk+.45*df)*mix(.5,1.,ao)+a_*f2*.50;
    y+=mix(a_,vec3(1.),.65)*(s1+s2*.10)+mix(b_,e_,.6)*s3*.34;
    y=mix(y,mix(b_*1.1,mix(a_,vec3(1.),.55),smoothstep(.15,.85,ex.x)),min(1.,ex.x*1.25)*.97);
   }else{
    vec3 w=mix(vec3(1.),a_,.55);y=mix(w,b_,clamp(.20+.42*dp+.34*(1.-df)+.16*fw-.30*ss,0.,1.));y=mix(y,mix(c_,b_,.30),clamp(.95*f1*(.45+.8*bk)+.55*(1.-ao),0.,.9));
    y=mix(y,vec3(1.),clamp(s1+s2*.32+.10*f2,0.,1.));y=mix(y,mix(mix(c_,b_,.45),c_*vec3(.42,.42,.72),smoothstep(.45,.95,ex.x)),ex.x*.94);
   }
  x=mix(x,y,M.z);
  }
  if(RG>.001){
  // listening: the light goes to the edge and moves there with the voice
  float wob=flow(s*.5+.5,2.).x*HR*.9,e=pow(clamp(1.-z+wob*.35*(1.-z),0.,1.),2.2);
  vec3 y=(DK>.5?x*.06:mix(vec3(1.),b_,.10))+e*mix(mix(b_,e_,smoothstep(-.25,.35,n.y+s.x*.35)),a_,.22+.34*up)*(.58+1.05*HR)*run;
  // on a light page the same ring is a pearl: white inside, the colours of the teacher along the edge
  if(DK<.5){vec3 k=mix(mix(b_,c_,.18),e_,smoothstep(-.42,.46,n.y*1.2+s.x*.55-s.y*.30));y=mix(mix(vec3(1.),mix(a_,e_,.35+.4*s.x),.10+.10*n.x),k,clamp(e*(.95+1.1*HR)*run,0.,1.));y+=(1.-y)*.55*smoothstep(.62,.0,length(s-vec2(-.34,.44)))*(1.-e);}
  x=mix(x,y,RG);
  }
  col=mix(col,clamp(x,0.,1.),in_);al=mix(al,1.,in_);
 }
 // no bands in the soft light
 if(al>.002){vec3 h=fract(f.xyx*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);col+=(fract((h.x+h.y)*h.z)+fract((h.x+h.z)*h.y)-1.)/255.;}
 o_=vec4(max(col,0.),clamp(al,0.,1.));
}`;
  const rgb = h => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const dark = () => document.documentElement.dataset.theme !== 'light';
  // What an answer does to the light: right, nearly right, wrong. How much of the mark is seen, how much brighter the light gets, and four
  // colours; on a light page they are deeper, white swallows the bright ones
  const MARK = {
    ok: [[0.9, 1, [0.86, 1, 0.91], [0.27, 0.93, 0.57], [0.05, 0.62, 0.34], [0.3, 0.85, 0.75]], [0.92, 0.7, [0.78, 0.96, 0.87], [0.2, 0.76, 0.52], [0.04, 0.56, 0.37], [0.2, 0.74, 0.66]]],
    near: [[0.9, 0.8, [1, 0.95, 0.83], [1, 0.75, 0.34], [0.9, 0.5, 0.1], [1, 0.66, 0.42]], [0.92, 0.9, [1, 0.94, 0.74], [0.98, 0.79, 0.16], [0.9, 0.6, 0.04], [1, 0.7, 0.28]]],
    no: [[0.86, 0.36, [1, 0.89, 0.87], [0.97, 0.42, 0.39], [0.72, 0.15, 0.2], [0.95, 0.45, 0.5]], [0.86, 0.6, [1, 0.86, 0.84], [0.93, 0.43, 0.4], [0.78, 0.22, 0.27], [0.92, 0.46, 0.52]]]
  }, SEEN = 2.4;
  const calm = calmMotion, GLASS = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' };
  // what each state looks like: speed of the light inside, ring instead of a full ball, light running round, lit edge
  const MOOD = { idle: [0.34, 1, 0, 0.22], wait: [0.4, 1, 1, 0.3], think: [0.5, 1, 1, 0.5], talk: [0.62, 0, 0, 0], hear: [0.42, 1, 0, 0.3], off: [0.08, 1, 0, 0], ball: [0.34, 0, 0, 0] };

  // the ball is drawn as small as it can be and still does not keep up: from the next page on the site is in its light mode
  const tell = () => { if (PREVIEW || Eco.on || Eco.no) return; store.set('eco', { at: Date.now() }); Eco.due = true; };
  class Orb {
    constructor(canvas, colors, o = {}) {
      this.c = canvas;
      this.mode = o.mode || 'idle';
      this.level = 0;
      this.v = { speed: 0.34, rg: (MOOD[this.mode] || MOOD.idle)[1], th: 0, hr: 0, lv: 0, fl: 0, sp: 0.1, up: 0 };
      this.dark = o.dark == null ? null : o.dark;
      // how long ago an answer was marked, and the colours of its mark
      this.age = SEEN;
      this.hue = MARK.ok[0].slice(2);
      this.t = Math.random() * 40;
      this.w = Math.random() * 40;
      // the light is soft, so it needs fewer pixels than the text over it: max is their number, half is every second frame
      this.scale = Math.min(o.max || window.innerWidth >= 900 ? 2 : 1.6, window.devicePixelRatio || 1);
      this.max = Math.min(o.max || 1.9e6, Eco.on ? 4e5 : 1e9);
      this.skip = !!o.half;
      this.slow = 0;
      this.n = 0;
      // how fine the bodies are drawn; a phone begins a little coarser
      this.fine = window.innerWidth < 900 ? 0.85 : 1; this.tn = 0;
      this.col = colors.slice(0, 4).map(rgb);
      this.want = this.col;
      // the body: its shape now, the one it goes to, and how it moves
      // feel: what it should be; now: the body on the picture, g how far it has grown, v how fast; act: a trick
      this.feel = ''; this.now = null; this.g = this.gv = 0; this.since = 0; this.act = null; this.eyes = EYES.slice(); this.more = [0, 0, 0, 0];
      this.body = { ...NONE }; this.bv = { ...NONE, k: 0 }; this.push = { q: 0, v: 0 }; this.drops = []; this.wob = this.vol = this.swirl = 0;
      this.on = false;
      this.seen = true;
      if (!this.setup()) return;
      this.ok = true;
      if (window.IntersectionObserver) { this.io = new IntersectionObserver(es => { this.seen = es[es.length - 1].isIntersecting; if (this.seen) this.start(); }); this.io.observe(canvas); }
      this.vis = () => { if (!Cover.rests(this.c)) this.start(); };
      for (const n of ['visibilitychange', 'cover']) document.addEventListener(n, this.vis);
      this.lit = () => { if (this.ready && this.ok && this.on) this.draw(); };
      document.addEventListener('theme', this.lit);
      window.addEventListener('resize', this.fresh = () => { this.cw = 0; }, { passive: true });
      canvas.parentElement && canvas.parentElement.classList.add('gl');
      this.start();
    }
    setup() {
      let gl;
      try { gl = this.c.getContext('webgl2', GLASS); } catch {}
      if (!gl) return false;
      this.gl = gl;
      Object.assign(this, { ready: false, veil: false, gone: false, cw: 0 });
      this.c.style.visibility = 'hidden';
      const box = this.c.parentElement;
      keepCard(this.c, () => { if (!this.ok) return false; this.stop(); this.gone = true; if (box) box.classList.remove('gl'); }, n => { if (!this.ok) return; this.c = n; if (!this.setup()) return this.fail(); if (this.io) { this.io.disconnect(); this.io.observe(n); } if (box) box.classList.add('gl'); this.start(); });
      this.sh = new Shaders(gl, [[VERT, FLOW, ['R', 'X', 'U', 'T', 'W']], [VERT, FRAG, ['R', 'K', 'G', 'U', 'T', 'W', 'LV', 'RG', 'HR', 'TH', 'DK', 'F', 'A', 'B', 'C', 'D', 'Q', 'N', 'S', 'I', 'SZ', 'M', 'V']]]);
      return true;
    }
    // true when the card is ready to draw
    prepare() {
      const gl = this.gl, made = this.sh.get();
      if (!made) { if (made === false && !gl.isContextLost()) this.fail(); return false; }
      [this.flow, this.look] = made;
      this.sh = null;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, SIDE * 3, SIDE, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null);
      const t = gl.getParameter(gl.TEXTURE_BINDING_2D);
      // the picture of the body, and the drawing of letters
      const soft = (at, w, h, a, b, type, data = null) => { gl.activeTexture(gl.TEXTURE0 + at); const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, a, w, h, 0, b, type, data); return x; };
      this.solid = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
      this.made = {}; this.cut = [0, 0];
      this.size = n => {
        if (this.box === n) return; this.box = n; for (const x of this.pics || []) gl.deleteTexture(x);
        this.pics = [1, 2, 4, 5].map((at, i) => soft(at, i < 2 ? n : n / 4, i < 2 ? n : n / 4, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT));
        this.fps = this.fps || [gl.createFramebuffer(), gl.createFramebuffer()];
        this.fps.forEach((f, k) => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, f);
          for (const i of [0, 1]) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, this.pics[k * 2 + i], 0);
          gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) this.solid = false;
        });
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0);
      };
      soft(1, 1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE); soft(2, 1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE); this.flat = soft(3, 1, 1, gl.R16F, gl.RED, gl.FLOAT); this.box = 0;
      gl.activeTexture(gl.TEXTURE0);
      this.fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.disable(gl.BLEND);
      gl.disable(gl.DITHER);
      return this.ready = true;
    }
    // without the card the light is a drawing made by the styles
    fail() { this.stop(); this.ok = false; if (this.c.parentElement) this.c.parentElement.classList.remove('gl'); }
    set(mode, level = 0) { if (mode !== this.mode) this.quiet = false; this.mode = mode; this.level = level; if (!this.on) this.start(); }
    // an answer has been marked: ok, near or no. The colour comes up in the middle, runs out to both ends of the line and melts away
    flash(k) {
      this.mark = (MARK[k] || MARK.ok)[(this.dark == null ? dark() : this.dark) ? 0 : 1]; this.age = 0;
      if (this.v.fl < 0.04) { this.hue = this.mark.slice(2); this.v.sp = calm() ? 1 : 0.16; }
      this.start();
    }
    // another teacher: the colours flow over
    colors(list) { this.want = list.slice(0, 4).map(rgb); this.start(); }
    // How it feels, what it is, or what it does: a name out of orb-forms.js, or up to four letters. sec: then it is a ball again. Nothing: a ball
    mood(name = '', sec = 0, on = false) {
      if (!on) { clearTimeout(this.next); this.asked = (this.asked || 0) + 1; }
      clearTimeout(this.back);
      name = String(name || '');
      if (this.plain() && name !== 'listen') name = '';
      if (!name || name === 'listen' || name === 'idle') { this.want3(name === 'listen' ? name : ''); return; }
      if (typeof OrbForms === 'undefined') { const n = this.asked; return void forms().then(() => { if (this.ok && n === this.asked) this.mood(name, sec, true); }, () => {}); }
      const { FORMS, FEEL, TRICK, SAME, TALES } = OrbForms;
      if (sec) this.back = setTimeout(() => this.mood(), sec * 1000);
      name = SAME[name] || name;
      if (TRICK[name]) { if (!calm()) this.act = { n: name, f: TRICK[name], t: 0, on: false }; return this.start(); }
      if (TALES[name]) {
        const [list, wait] = TALES[name], go = i => { if (!this.ok) return; this.mood(list[i] || '', 0, true); if (i < list.length) this.next = setTimeout(() => go(i + 1), wait * 1000); };
        return go(0);
      }
      if (!FEEL[name] && (!FORMS[name] || /^(?:word|face)$/.test(name))) name = linesOf(name) ? name.trim() : '';
      this.want3(name);
    }
    plain() { return Eco.on || Weak.on || this.ready && !this.solid; }
    want3(name) {
      if (name === this.feel) return;
      const f = typeof OrbForms !== 'undefined' && OrbForms.FEEL[name];
      this.feel = name; if (this.now && this.now.b === this.bodyOf(name)) this.since = 0;
      if (!calm()) this.push.v += f && f.kick || (name ? -2.2 : 1.6);
      this.start();
    }
    // the body of a name: a feeling is a ball with eyes, letters are one body with another drawing
    bodyOf(name) { return !name || name === 'listen' || typeof OrbForms === 'undefined' ? '' : OrbForms.FEEL[name] ? 'face' : OrbForms.FORMS[name] && name !== 'word' ? name : 'word'; }
    // the program of a body; it is made while the ball is still a ball
    prog(b) {
      if (!this.ready || !this.solid) return null;
      const m = this.made, x = m[b] || (m[b] = { sh: new Shaders(this.gl, [[VERT, BODY(OrbForms.FORMS[b]), ['P', 't', 'g', 'u', 'SW', 'WB', 'LS', 'ONE', 'GS', 'VP', 'E', 'L', 'X', 'DR', 'ND', 'LT', 'TX', 'LOW', 'L0', 'L1']]]) });
      if (x.sh) { const r = x.sh.get(); if (r === null) return null; x.sh = null; x.p = r && r[0]; }
      return x.p || null;
    }
    spill(n, up, wide) { if (calm()) return; for (let i = 0; i < n && this.drops.length < DROPS; i++) { const a = Math.random() * TAU, s = wide * (0.7 + 0.6 * Math.random()); this.drops.push({ p: [Math.cos(a) * 0.75, up > 0 ? -0.6 : 0.3 * Math.sin(a), Math.sin(a) * 0.75], v: [Math.cos(a) * s, up * (0.7 + 0.6 * Math.random()), Math.sin(a) * s], t: 0, s: 0.62 + 0.3 * Math.random(), r: 0.10 + 0.06 * Math.random() }); } }
    // One step of the life of the body: it leaves its shape, is a ball for a moment, and grows into the next one with a swing; it is wrung on the way
    alive(d) {
      const O = typeof OrbForms === 'undefined' ? null : OrbForms, b = this.body, p = this.push, quick = calm(), name = this.feel, to = this.bodyOf(name), a = this.act;
      this.since += d;
      const tf = a && a.f.f, own = tf && tf !== 'face', goal = own ? tf : to || (a ? 'face' : '');
      if (this.now && (this.now.b !== goal || goal === 'word' && this.now.x !== name)) {
        // away: fast, like something pulled in
        if (this.now.trick || quick) this.g = 0; else { this.now.full = false; this.gv = Math.min(this.gv, 0) - d * 20; this.g = Math.max(0, this.g + this.gv * d); }
        if (this.g <= 0) { this.g = this.gv = 0; this.now = null; }
      }
      if (!this.now && goal && this.prog(goal)) {
        const trick = own || goal === 'face' && !to;
        this.now = { b: goal, x: name, trick }; this.since = 0; this.g = trick || quick ? 1 : 0.0001; this.gv = trick ? 0 : 1.5;
        if (goal === 'word') { const { gl } = this; gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.flat); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, GRID, GRID, 0, gl.RED, gl.FLOAT, shapeOf(name)); gl.activeTexture(gl.TEXTURE0); }
        if (!trick) { this.eyes[7] = 0; this.spill(3, 0.6, 2.6); }
      }
      // the same program, but now it is a real body and not only a trick, or the other way round
      if (this.now && this.now.b === 'face') this.now.trick = !to;
      if (this.now && this.now.b === goal && !this.now.trick && !quick) for (let l = d; l > 0; l -= 0.012) { const h = Math.min(0.012, l); this.gv += (74 * (1 - this.g) - 8.2 * this.gv) * h; this.g += this.gv * h; }
      if (this.now && this.now.b === goal && this.g >= 1) this.now.full = true;
      if (Math.abs(this.g - 1) < 0.0015 && Math.abs(this.gv) < 0.02) this.g = 1;
      const open = Math.min(1, this.g), here = this.now && this.now.b === goal;
      this.swirl = this.now && !this.now.trick ? (here ? 1 : -1) * 2.7 * (1 - open) ** 2 : 0;
      const f = O && O.FEEL[name], kv = quick ? 1 : 1 - Math.exp(-d * 7);
      this.vol += ((name && name !== 'listen' || a ? 1 : 0) - this.vol) * kv;
      if (quick) { Object.assign(b, NONE); this.drops.length = 0; }
      // where the body should be now
      const t = quick ? 3.2 : this.since, live = f ? f.at(t) : to && O ? (O.POSE[to] || O.sway())(t) : (name === 'listen' ? LISTEN : REST)(this.t);
      const w = { ...NONE }; for (const n in NONE) if (live[n] != null) w[n] = live[n];
      let e = live.e || EYES, x = live.t || [0, 0, 0, 0], one = 0;
      this.flip = live.flip || 0; this.u = 0;
      if (a && (!own || this.now && this.now.b === tf) && (this.now || !this.solid)) {
        const u = this.u = Math.min(1, (a.t += d) / a.f.s), z = a.f.at(u), soft = own ? 1 : Math.min(1, u * 8, (1 - u) * 8);
        for (const n in NONE) if (z[n] != null) w[n] = n === 'k' ? w.k * z.k : (own ? 0 : w[n]) + z[n];
        if (z.e && this.now && this.now.b === 'face') { e = f ? e.map((v, i) => v + (z.e[i] - v) * soft) : z.e; one = z.one || 0; if (f) e[7] = 1; }
        else if (z.e) { w.ry += z.e[4]; w.rx -= z.e[5] - 0.1; }
        if (u >= 1) { this.act = null; this.push.v += 1.2; }
      } else if (a && (a.w = (a.w || 0) + d) > 4) this.act = null;
      if (quick) { Object.assign(b, w, { x: 0, y: 0, q: 0 }); }
      else {
        for (let l = d; l > 0; l -= 0.012) { const h = Math.min(0.012, l); p.v += (-190 * p.q - 11 * p.v) * h; p.q += p.v * h; }
        // a body has weight: it follows a little late and swings over. What turns goes the short way
        const hard = f && f.wild ? 60 : 17, wet = 0.72;
        for (const n in NONE) {
          if (/^(?:ry|rx|a)$/.test(n) && Math.abs(w[n] - b[n]) > Math.PI) b[n] += Math.round((w[n] - b[n]) / TAU) * TAU;
          for (let l = d; l > 0; l -= 0.006) { const h = Math.min(0.006, l), H = a || n === 'q' || n === 'y' ? Math.max(hard, 34) : hard; this.bv[n] += (H * H * (w[n] - b[n]) - 2 * wet * H * this.bv[n]) * h; b[n] += this.bv[n] * h; }
        }
        // it lands: small drops fly off
        if ((a && a.f.drops || f && f.drops) && w.q < -0.13) { if (!this.down) this.spill(3, 2.4, 1.9); this.down = true; } else if (w.q > -0.05) this.down = false;
      }
      const ke = quick ? 1 : 1 - Math.exp(-d * 22), shut = live.blink && !a ? (u => Math.max(0.10, Math.min(1, Math.abs(u - 2.7) / 0.10)))(t % 2.9) : 1;
      this.eyes = this.eyes.map((v, i) => v + ((i === 1 ? e[1] * shut : e[i]) - v) * (i === 1 && shut < 1 ? 1 : ke)); this.one = one;
      this.more = this.more.map((v, i) => v + (x[i] - v) * (quick ? 1 : 1 - Math.exp(-d * 9)));
      for (const o of this.drops) { o.t += d; for (let i = 0; i < 3; i++) { o.v[i] += (-9 * o.p[i] - (i === 1 ? 5 : 0)) * d; o.p[i] += o.v[i] * d; } }
      this.drops = this.drops.filter(o => o.t < o.s);
      this.wob += ((this.mode === 'talk' ? 0.2 * this.v.lv : this.mode === 'hear' ? 0.09 * this.v.hr : 0) - this.wob) * (1 - Math.exp(-d * 12));
    }
    // the picture of the body. r: its radius in points of the card
    solidOn(r) {
      const { gl, now, body: b } = this, x = now && this.prog(now.b); if (!x) return false;
      const n = 8 * Math.round(Math.max(48, Math.min(this.max < 5e5 ? 420 : 860, SPAN * r * this.fine)) / 8); this.size(Math.max(this.box || 0, n)); if (!this.solid) return false;
      const c = Math.cos, s = Math.sin, sy = Math.max(0.5, 1 + b.q + this.push.q), sx = b.k / Math.sqrt(sy), hy = b.k * sy, [ca, sa, cy, si, cx, sn] = [c(b.a), s(b.a), c(b.ry), s(b.ry), c(b.rx + Math.PI * this.flip), s(b.rx + Math.PI * this.flip)];
      // turned upright, then to the viewer, then leaning; at last pressed
      const R = [[cy, 0, si], [0, 1, 0], [-si, 0, cy]], X = [[1, 0, 0], [0, cx, -sn], [0, sn, cx]], Z = [[ca, sa, 0], [-sa, ca, 0], [0, 0, 1]], mul = (A, B) => A.map((_, i) => B[0].map((_, j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j])), M = mul(Z, mul(X, R)), S = [1 / sx, 1 / hy, 1 / sx];
      // columns of the way back: turned over, and each axis of the page divided by what it is pressed
      const I = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) I.push(M[j][i] * S[j]);
      const u = x.u, L = this.eyes, dr = new Float32Array(DROPS * 4);
      this.drops.forEach((o, k) => { for (let i = 0; i < 3; i++) dr[k * 4 + i] = I[i] * o.p[0] + I[3 + i] * o.p[1] + I[6 + i] * o.p[2]; dr[k * 4 + 3] = o.r * Math.sin(Math.min(1, o.t / o.s) * Math.PI); });
      gl.useProgram(x.p);
      gl.uniformMatrix3fv(u.P, false, I); gl.uniform1f(u.t, calm() ? 3.2 : this.since); gl.uniform1f(u.g, this.now.full ? 1 : Math.min(1, this.g)); gl.uniform1f(u.GS, this.now.full ? 1 + (this.g - 1) * 0.6 : 1); gl.uniform1f(u.u, this.u); gl.uniform1f(u.SW, this.swirl); gl.uniform1f(u.WB, this.wob * 0.55); gl.uniform1f(u.LS, Math.min(sx, hy)); gl.uniform1f(u.ONE, this.one || 0);
      gl.uniform4f(u.E, L[0], L[1], L[2], L[3]); gl.uniform4f(u.L, L[4], L[5], L[6], L[7]); gl.uniform4fv(u.X, this.more); gl.uniform4fv(u.DR, dr); gl.uniform1i(u.ND, this.drops.length); gl.uniform3f(u.LT, -0.42, 0.72, 0.62); gl.uniform1i(u.TX, 3);
      gl.uniform1i(u.L0, 4); gl.uniform1i(u.L1, 5);
      // while the sketch is made it may not be read
      for (const low of [1, 0]) {
        const k = low ? n / 4 : n;
        if (low) for (const at of [4, 5]) { gl.activeTexture(gl.TEXTURE0 + at); gl.bindTexture(gl.TEXTURE_2D, null); } else [2, 3].forEach(i => { gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_2D, this.pics[i]); });
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fps[low]); gl.viewport(0, 0, k, k); gl.uniform2f(u.VP, k, k); gl.uniform1i(u.LOW, low); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.activeTexture(gl.TEXTURE0); this.cut = [n / this.box, n / this.box];
      return true;
    }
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
      if (!this.ok || this.on || this.gone || !this.seen || Cover.rests(this.c)) return;
      this.on = true;
      this.last = 0;
      const step = now => { if (!this.on) return; this.id = requestAnimationFrame(step); if (!this.early(now)) this.frame(now); };
      this.id = requestAnimationFrame(step);
    }
    stop() { this.on = false; cancelAnimationFrame(this.id); }
    // sixty pictures a second are enough on any screen, and half of that while nobody speaks: the device stays cool. The light mode always takes half
    get lazy() { return this.quiet || Eco.on; }
    early(now) { const d = now - this.last; return !!this.last && d >= 0 && d < (this.lazy ? 29 : 10); }
    end() { clearTimeout(this.back); clearTimeout(this.next); this.stop(); this.ok = false; window.removeEventListener('resize', this.fresh); if (this.io) this.io.disconnect(); for (const n of ['visibilitychange', 'cover']) document.removeEventListener(n, this.vis); document.removeEventListener('theme', this.lit); const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    frame(now) {
      if (!this.c.isConnected) return this.end();
      // the first picture is the slow one, so it is drawn even before the light comes into sight
      if (!this.ready) { if (!this.prepare()) return; this.draw(); this.veil = true; const { gl } = this; unveil(gl, this.c, () => { this.veil = false; this.last = 0; if (this.ok && !this.gone && gl === this.gl) this.draw(); }); }
      if (!this.seen || Cover.rests(this.c)) return this.stop();
      if (this.veil) return;
      const dt = this.last ? Math.max(0, Math.min(0.1, (now - this.last) / 1000)) : 0.016;
      // a weak graphics card: fewer pixels first, then every second frame
      if (this.last && this.now) {
        // the bodies cost the most, so they give way first: drawn smaller, smaller again, and then not at all. The first moments of a new body do not count
        if (this.since > 0.5 && !this.drops.length) { this.tire = (this.tire || 0) + ((now - this.last > 25 ? 1 : 0) - (this.tire || 0)) * 0.04; if (this.tire > 0.55 && ++this.tn > 30) { this.tn = 0; this.tire = 0; if (this.fine > 0.5) this.fine *= 0.7; else { Weak.set(); this.act = null; this.mood(); } } }
      } else if (this.last && dt < 0.09) {
        this.slow += ((now - this.last > (this.lazy ? 48 : 24) ? 1 : 0) - this.slow) * 0.05;
        if (this.slow > 0.6 && ++this.n > 40) { this.n = 0; this.slow = 0; if (this.max > 2e5) this.max *= 0.55; else { this.skip = true; tell(); } }
      }
      this.last = now;
      if (this.skip && (this.odd = !this.odd)) return void (this.late = (this.late || 0) + dt);
      const d = dt + (this.late || 0), m = MOOD[this.mode] || MOOD.idle, v = this.v, k = 1 - Math.exp(-d * 5), kl = 1 - Math.exp(-d * (this.level > v.lv ? 16 : 6));
      this.late = 0;
      v.speed += (m[0] - v.speed) * k;
      this.alive(d);
      const full = this.act || this.feel && this.feel !== 'listen';
      v.rg += ((full ? 0 : m[1]) - v.rg) * (1 - Math.exp(-d * 7));
      v.th += (m[2] - v.th) * k;
      v.hr += (m[3] + (this.mode === 'hear' ? 0.7 * Math.min(1, this.level * 1.5) : 0) - v.hr) * (1 - Math.exp(-d * 11));
      this.age = Math.min(SEEN, this.age + d);
      if (this.mark) {
        const q = Math.max(0, Math.min(1, (this.age - 0.7) / (SEEN - 0.7))), s = 1 - q * q * (3 - 2 * q), kf = 1 - Math.exp(-d * 9);
        v.fl += (this.mark[0] * s - v.fl) * kf;
        v.up += (this.mark[1] * s - v.up) * kf;
        v.sp += (1 - v.sp) * (1 - Math.exp(-d * 3.4));
        this.hue = this.hue.map((c, i) => c.map((x, j) => x + (this.mark[i + 2][j] - x) * kf));
      }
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
      this.quiet = !this.from && !/^(?:talk|hear)$/.test(this.mode) && v.lv + v.fl < 0.01 && this.age >= SEEN && !this.act && !this.now && !this.bodyOf(this.feel) && Math.abs(this.push.v) < 0.02 && Math.abs((full ? 0 : m[1]) - v.rg) + Math.abs(m[2] - v.th) + Math.abs(m[3] - v.hr) < 0.02;
    }
    draw() {
      const { gl, v, c, flow, look } = this, u = look.u;
      // asked when it could have changed, and once in a second to be sure: to ask on every frame would make the browser lay the page each time
      if (!this.cw || !(this.k = (this.k || 0) + 1 & 63)) { this.cw = c.clientWidth; this.ch = c.clientHeight; }
      const { cw, ch } = this, k = Math.min(this.scale, Math.sqrt(this.max / Math.max(1, cw * ch))), w = Math.max(2, Math.round(cw * k)), h = Math.max(2, Math.round(ch * k));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const m = Math.min(cw, ch) / 2, at = this.at || { x: cw / 2, y: ch / 2, r: m * 0.7, g: m * 0.3, b: 1, h: 0 }, q = w / Math.max(1, cw);
      const far = (this.at ? 210 : m * 1.4) * q;
      const b = this.body, fl = 1 - at.h, big = at.r * (1 + (0.035 * v.lv + 0.02 * v.hr) * (1 - at.h)) * q, is = at.h < 0.999 && at.b > 0.001 && !!this.now && this.solidOn(big);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.viewport(0, 0, SIDE * 3, SIDE);
      gl.useProgram(flow.p);
      gl.uniform2f(flow.u.R, w, h); gl.uniform1f(flow.u.X, at.x * q / w); gl.uniform1f(flow.u.U, far); gl.uniform1f(flow.u.T, this.t); gl.uniform1f(flow.u.W, this.w);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.useProgram(look.p);
      gl.uniform2f(u.R, w, h);
      // pressed one way it grows the other, so it seems to weigh the same all the time
      const sy = Math.max(0.5, 1 + (b.q + this.push.q) * fl), z = 1 + (b.k - 1) * fl, sx = z / Math.sqrt(sy), zy = z * sy;
      gl.uniform4f(u.V, 1 / sx, 0, 0, 1 / zy);
      gl.uniform4f(u.M, is ? 1 : 0, this.wob, this.vol, 0);
      gl.uniform1i(u.S, 1); gl.uniform1i(u.I, 2); gl.uniform2f(u.SZ, this.cut[0], this.cut[1]);
      gl.uniform4f(u.K, (at.x + b.x * at.r * fl) * q, h - (at.y - b.y * at.r * fl) * q, big, at.b);
      gl.uniform2f(u.G, at.g * (1 + 0.22 * v.lv) * q, at.h);
      gl.uniform1f(u.U, far);
      gl.uniform1f(u.T, this.t);
      gl.uniform1f(u.W, this.w);
      gl.uniform1f(u.LV, v.lv);
      gl.uniform1f(u.RG, v.rg);
      gl.uniform3f(u.F, v.fl, v.sp, v.up);
      gl.uniform3fv(u.Q, this.hue.flat());
      gl.uniform1f(u.HR, v.hr);
      gl.uniform1f(u.TH, v.th);
      gl.uniform1f(u.DK, (this.dark == null ? dark() : this.dark) ? 1 : 0);
      ['A', 'B', 'C', 'D'].forEach((x, i) => gl.uniform3fv(u[x], this.col[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  Orb.forms = forms;
  window.Orb = Orb;
})();
