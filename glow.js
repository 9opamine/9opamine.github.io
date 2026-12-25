'use strict';
// The living panel of the sign-in: a card of light on the screen, drawn by the graphics card on one canvas under the words.
// It is a silk with slow folds: deep in the hollows, blue on the slopes, white on the crests. The student may choose another colour of
// it, or the light as it was at first, where all the colours run into one another (Lit in core.js). It takes other colours when something
// happens, and a teacher brings colours of their own. In it
// floats the sign of the school as a piece of glass, and it can melt into the ball of a teacher. The light answers: it
// brightens with every letter, runs round the card while the server thinks, turns green when the way is open. Without WebGL2
// the styles paint a still picture and nothing is missing.
// Two steps, so that a phone does it at full speed: the flow of the colours is soft, so it is worked out in a small picture,
// and the large one only takes the colours from there and draws the edges and the glass.
(() => {
  const VERT = '#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  // the small picture. Of the silk (NW 1 and 2) it holds how high every point lies and which way its colour leans; of the light of many
  // colours the colours themselves, in their round, folded by a slow stream. They are mixed as the eye sees them (OKLab), so nothing turns
  // grey on the way from one to another
  const FLOW = `#version 300 es
precision highp float;
uniform vec3 K[8];uniform vec2 N,G;uniform float W,NW;out vec4 o;
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx)*2.-1.;}
float gn(vec3 p){vec3 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1)),f-vec3(1)),u.x),u.y),u.z);}
vec3 round_(float x){x=fract(x)*8.;float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(K[int(i)],K[int(mod(i+1.,8.))],f);}
// the silk before it is folded: two streams bend a third one
float cloth(vec2 u,float t,out float lean){
 vec2 a=vec2(gn(vec3(u*.74,t)),gn(vec3(u*.74+vec2(5.2,1.3),t+4.))),
 b=vec2(gn(vec3(u*.60+a*1.25+vec2(1.7,9.2),t*.8)),gn(vec3(u*.60+a*1.25+vec2(8.3,2.8),t*.8+7.)));lean=b.y;
 return gn(vec3(u*.46+b*1.45,t*.6+2.))*.84+b.x*.46+a.y*.20+dot(u,vec2(.050,.066));}
void main(){
 vec2 u=(gl_FragCoord.xy/G-.5)*N;float t=W*.13;
 if(NW>.5){
  float h,q,e=.03,s=cloth(u,t,h);vec2 g=(vec2(cloth(u+vec2(e,0.),t,q),cloth(u+vec2(0.,e),t,q))-s)/e;
  // how high a fold is, and how the light of one lamp lies on its slope
  float v=pow(.5-.5*cos(6.2831853*(s*1.1+W*.020)),2.)*.86+(dot(normalize(vec3(-g*1.3,1.)),vec3(-.528,.624,.576))-.52)*.35;
  o=vec4(clamp(v*.7+.15,0.,1.),clamp(h*.9+.5,0.,1.),0.,1.);return;
 }
 vec2 a=vec2(gn(vec3(u*.74,t)),gn(vec3(u*.74+vec2(5.2,1.3),t+4.))),
 b=vec2(gn(vec3(u*.60+a*1.25+vec2(1.7,9.2),t*.8)),gn(vec3(u*.60+a*1.25+vec2(8.3,2.8),t*.8+7.)));
 float s=gn(vec3(u*.46+b*1.45,t*.6+2.))*.84+b.x*.46+a.y*.20+dot(u,vec2(.050,.066))+W*.022;
 vec3 c=round_(s);
 c.x+=.07*gn(vec3(u*1.05+a*1.2,t*1.1+3.));
 vec3 l=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.2914855480*c.z);l=l*l*l;
 c=clamp(vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.7076147010))),0.,1.);
 o=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`;
  const FRAG = `#version 300 es
precision highp float;
uniform vec2 R,V;uniform float S,Q,W,T,DK,HIT,RUN,FL;uniform vec4 P,L;uniform vec3 F,A,B,C,D;uniform highp sampler2D sd,fd,wd;out vec4 o;
// the words: of each line where it has run to, how long one word is, which one it is and how far it is written; and the word before it
uniform vec4 U[14],O[14],Y,G;uniform vec3 Z;
// J: a tongue of the card that lies over the chosen row of a list, both are one drop; I: its corners, how softly they flow together, and
// how round the card is
uniform vec4 J;uniform vec3 I;
// N: a round place cut out of the upper right corner, the picture of the student lies in it: its middle, how far from it the middles of the
// two shoulders beside it stand, and how much of all this is there; M: how round the shoulders are, and where they stand
uniform vec4 N;uniform vec3 M;
// NW: 0 the light of many colours, 1 the silk, deep in the middle, 2 a pale silk, for dark words; K: its colours from the hollow to the
// crest; E: how much of the light comes in over the left side, the lower, the right and the upper one; H: how far the colours lean, and
// how deep it stays under the upper edge, where a line of words may stand
uniform float NW;uniform vec3 K[8];uniform vec4 E;uniform vec2 H;
float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}
float box(vec2 p){float a=rb(p,P.zw*.5,Q);
 if(N.w>.001){vec2 q=p-N.xy;if(q.x>q.y)q=q.yx;vec2 v=q+vec2(M.y,-M.z);a=mix(a,(v.x>0.&&v.y*M.y+v.x*M.z>=0.?length(v):max(a+M.x,N.z-length(q)))-M.x,N.w);}
 if(J.z<1.)return a;float b=rb(p-J.xy,J.zw*.5,I.x),h=max(I.y-abs(a-b),0.)/I.y;return min(a,b)-h*h*I.y*.25;}
// the light that falls in over the four sides and dies out after k: no folds on the diagonals, a little more in the corners
float side(vec2 p,vec2 b,float k){vec2 h=max(b-abs(p),-3.*k);return 1.-exp(-(exp(-h.x/k)+exp(-h.y/k))*1.55);}
float fall(vec2 p,float k){
 float a=side(p,P.zw*.5,k);
 if(I.z>.001){float r=min(P.z,P.w)*.5;a=mix(a,1.-exp(-exp((dot(p,p)-r*r)/(2.*r*k))*1.7),I.z);}
 if(J.z>1.)a=min(a,side(p-J.xy,J.zw*.5,k));
 if(N.w>.001)a=1.-(1.-a)*exp(-exp(-max(length(p-N.xy)-N.z+M.x,0.)/k)*1.55*N.w);
 return a;}
vec3 hue(float x,float h){x=clamp(x,0.,1.)*7.;float i=min(floor(x),6.),w=h*H.x,s=sin(w),k=cos(w);vec3 c=mix(K[int(i)],K[int(i)+1],x-i);c.yz=vec2(c.y*k-c.z*s,c.y*s+c.z*k);
 vec3 l=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.2914855480*c.z);l=l*l*l;
 c=clamp(vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.7076147010))),0.,1.);
 return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
// the silk at a point; m: how much of its height is taken away, more: how much is given to it
vec3 silk(vec2 p,float m,float more){vec2 t=texture(fd,p/(P.zw*1.5)+.5).rg;float v=(t.r-.15)/.7;v=NW<1.5?v*mix(1.,.34,m):1.-(1.-v)*mix(1.,.40,m);return hue(v+more,smoothstep(.36,.76,t.g));}
// how far a point is from the light that comes in over the sides: the reach goes with the size of the card, so it is the same picture in
// any form. A round card has it all along its edge, the tongue and the card are one
float deep(vec2 p,vec2 b){vec2 k=vec2(clamp(P.z*.17,34.,230.),clamp(P.w*.19,24.,170.));vec4 h=exp(min(-vec4(b+p,b-p)/k.xyxy,vec4(2.)));return exp(-dot(h,E))+(1.-exp(-dot(h,E)))*H.y*exp(-pow(max(b.y-p.y,0.)/46.,2.));}
float hollow(vec2 p){float a=deep(p,P.zw*.5);
 if(I.z>.001){float r=min(P.z,P.w)*.5;a=mix(a,exp(-exp((dot(p,p)-r*r)/(r*r*.52))*(1.05+.55*dot(p,vec2(.8,.6))/r)),I.z);}
 if(J.z>1.)a=max(a,deep(p-J.xy,J.zw*.5));
 return a;}
vec3 mesh(vec2 p){return NW>.5?silk(p,.25,0.):texture(fd,p/(P.zw*1.5)+.5).rgb;}
// how much of a letter is at a point. Y: the top of the first line, the height of a line, how many, how strong; G: the panel in front
float pen(vec2 p){
 float j=(Y.x-p.y)/Y.y;int i=int(floor(j));
 if(Y.w<.004||j<0.||i>=int(Y.z))return 0.;
 float x=p.x/P.z+.5,e=U[i].w*1.24-.12;vec4 w=x<e?U[i]:O[i];
 if(w.z<0.)return 0.;
 float m=textureLod(wd,vec2(fract((p.x-w.x)/w.y)*w.y*Z.x,(w.z+fract(j))*Z.y),0.).r*Y.w*smoothstep(.0,.10,abs(x-e));
 if(G.z>0.){vec2 q=(abs(p-G.xy)-G.zw)*vec2(1.,3.);m*=smoothstep(0.,14.,min(max(q.x,q.y),0.)+length(max(q,0.)));}
 return m;}
// the light of the card at a point
vec3 lit(vec2 p,float z){
 vec2 u=p/(240.*z);
 float n=sin(u.x*2.1+W*.33+sin(u.y*2.3-W*.27)*1.3)*.5,m=sin(u.y*1.5-W*.21+sin(u.x*1.7+W*.19)*1.2)*.5,run=1.;
 // it runs round the card while the server thinks
 if(RUN>.001)run=mix(1.,.40+1.6*pow(.5+.5*cos(atan(p.y/P.w,p.x/P.z)-T*2.6),3.),RUN);
 if(NW>.5){
  float w=pen(p)*Z.z,m=hollow(p);
  vec3 y=silk(p,m,NW<1.5?(run-1.)*.28+HIT*.07+w*.34:(1.-run)*.10-HIT*.05-w*.5);
  return mix(y,mix(y,vec3(1.),.6),exp(-max(0.,-box(p))/1.2)*(NW<1.5?.34:.75));
 }
 vec3 c=mesh(p);
 if(DK>.5){
  float k=(1.+.42*n+.35*HIT)*z,g=(fall(p,13.*k)*.36+fall(p,44.*k)*.56+fall(p,112.*k)*.36*(1.+.6*m))*run*(1.+.35*HIT+.25*FL);
  // where the light grows weak it gets deeper, not dirtier: orange goes to ember, not to brown. It never goes out: the middle of a large
  // card stays a deep blue, not a black hole
  vec3 y=pow(c,vec3(2.2))*vec3(.42,.29,.47)*(1.-.5*min(g,1.))+pow(c,vec3(1.1+1.5*exp(-g*2.4)))*g*1.06+mix(c,vec3(1.),.5)*exp(-max(0.,-box(p))/1.5)*.34*run;
  return mix(y,c*(.62+.55*g)+.04,pen(p)*Z.z);
 }
 // on paper: the strongest behind the glass, paler at the edges
 float has=smoothstep(.10,.5,L.z);
 vec2 v=(p-vec2(0.,L.y)*has)/(P.zw*mix(.62,.52,has));
 float r=length(v)*(1.+.30*n)-.10*HIT,g=exp(-r*r*1.05)*mix(.70,1.,has)*(1.+.2*HIT);
 vec3 x=mix(mix(vec3(1.),c,.66),c,clamp(g,0.,1.));
 x=mix(x,c,.6*fall(p,18.*z)*RUN*run*.6);
 float w=pen(p);if(w>0.)x=mix(x,c*c*mix(vec3(1.),c,.5),w*Z.z);
 return x+(1.-x)*exp(-max(0.,-box(p))/1.3)*.75;}
// studio lights seen in the glass
float env(vec3 r){return smoothstep(.80,.99,dot(r,normalize(vec3(-.42+V.x,.62+V.y,.66))))*.95+smoothstep(.86,.995,dot(r,normalize(vec3(.60+V.x,-.30+V.y,.74))))*.42+smoothstep(.2,.9,r.y)*.22;}
// how far a point is from the edge of the glass, in its own units: exact and soft. L.w turns the sign into a ball
vec2 form(vec2 q){vec2 uv=vec2(q.x,-q.y)/vec2(208.,192.)+.5,s=(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.)?texture(sd,uv).rg:vec2(-40.);return mix(s,vec2(52.-length(q)),L.w);}
void main(){
 vec2 f=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/S,p=vec2(f.x-P.x,P.y-f.y);
 float al=1.-smoothstep(-.5/S,.5/S,box(p));
 if(al<=0.){o=vec4(0.);return;}
 float z=clamp(min(P.z,P.w)/360.,.62,2.3),seen=smoothstep(.10,.34,L.z),in_=0.,sh=0.;
 vec2 q=(p-L.xy)/max(L.z,.01),s=vec2(-40.);
 bool near=seen>.001&&abs(q.x)<150.&&abs(q.y)<150.;
 if(near){s=form(q);float aa=.75/(S*L.z);in_=smoothstep(-aa,aa,s.x)*seen;sh=smoothstep(-26.,10.,form(q+vec2(0.,7.)).x)*seen;}
 vec3 c=vec3(0.);
 if(in_<.999){c=lit(p,z);if(sh>0.)c*=mix(vec3(1.),DK>.5?vec3(.70):mix(vec3(.88),mesh(p),.22),sh);}
 if(in_>.001){
  float H=mix(15.,52.,L.w);
  vec2 e=vec2(1.4,0.),g=vec2(form(q+e.xy).y-form(q-e.xy).y,form(q+e.yx).y-form(q-e.yx).y)/2.8;
  float k=clamp(max(0.,s.y+.6)/H,0.,1.),h=sqrt(max(0.,1.-(1.-k)*(1.-k))),sl=(1.-k)/max(h,.30);
  vec3 n=normalize(vec3(-g*sl*1.2,1.)),x;
  float fr=pow(1.-n.z,1.35),lo=smoothstep(40.,-52.,q.y+n.y*26.);
  // through the glass: the light behind it is bent
  vec2 b=n.xy*L.z*96.;
  vec3 m=mesh(p*1.2+b*1.25),y=lit(p+b,z);
  if(DK>.5)x=mix(y*1.1,m*.86,.56)+m*fr*.85+mix(m,vec3(1.),.5)*lo*.30;
  else{x=mix(y,m,.60+.35*fr);x=mix(x,x*x*1.04,.36*(1.-lo));x+=(1.-x)*lo*.34;}
  if(L.w>.01){ // the ball: one soft fall of the colours of the teacher from above, it hardly moves
   vec2 d=q/52.;float i=.52+.46*(d.y+.10*cos(W*.17+d.x*1.9))+.10*sin(d.x*2.3+W*.24)+HIT*.12;
   vec3 l=mix(mix(C,B,smoothstep(.02,.56,i)),A,smoothstep(.46,1.05,i));
   l=mix(l,l*l,.20*smoothstep(.5,1.,dot(d,d))*(1.-i));l=mix(l,F,FL*.45);
   x=mix(x,l,L.w);
  }
  x+=(1.-x*.5)*env(normalize(vec3(n.xy*1.25,n.z)))*(DK>.5?.80:.95)*smoothstep(0.,.16,1.-n.z)*(1.-L.w);
  // a hair of light along the edge
  x+=exp(-s.x*s.x/.9)*(.22+.40*smoothstep(-.3,1.,-g.y))*(DK>.5?.9:.8)*(1.-.7*L.w);
  c=mix(c,x,in_);
 }
 // no bands in the soft light
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)+fract(sin(dot(gl_FragCoord.xy,vec2(39.346,11.135)))*24634.6345)-1.)/212.;
 o=vec4(clamp(c,0.,1.)*al,al);
}`;
  // a colour as the eye sees it: lightness and two hues
  const lab = h => {
    const n = parseInt(String(h).slice(1), 16), [r, g, b] = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  // the round of the school: blue in many shades, and two or three guests in it. Every colour stands next to one it goes well
  // with. In the dark there are no pale and yellow ones, they would turn brown there
  const two = x => x.map(l => l.map(lab));
  const ALL = two([['#76c1ff', '#4c9bff', '#3c69ff', '#7086ff', '#cda2ff', '#7192ff', '#38a6ff', '#70dbf7'], ['#1f8cff', '#2c5cff', '#2534e6', '#4447ff', '#8d4cf2', '#3550ff', '#0d84ff', '#17aef0']]);
  // The silk, from its hollow to its crest, by day and by night; lean: to which side the hue goes in the folds, blue to the sky, green to the
  // sea, amber to the gold. By day the page is white, so the silk is dark there: graphite instead of
  // black, and it ends before white. steel is pale by day, dark words stand on it
  const SILK = Object.fromEntries(Object.entries({
    blue: ['#0b0f18 #182033 #213a80 #1f55ff #4a9dff #8fceff #c8e5fb #e6f2fc', '#00030b #041038 #0927ab #1650ff #3b97ff #83ceff #d2f0ff #ffffff'],
    steel: ['#7f9fd6 #86b0ee #9dc4f4 #b3cdec #bcc6d4 #ccd3dd #dbe0e8 #eceff4', '#030406 #0f131a #252d3b #46556d #7489a6 #a9bacf #dbe4ee #ffffff'],
    green: ['#08110f #12241f #0f5140 #0a9468 #35c78f #86e3bb #c3f2da #e4faee', '#000504 #04201a #06533f #0a9468 #2fce94 #83ecc0 #cffae5 #ffffff'],
    amber: ['#120c09 #2a1a13 #7a2c0e #e0561a #ff8f3a #ffbf70 #ffe0b0 #fff1da', '#050201 #240d05 #7a2408 #e24d12 #ff8a30 #ffbe68 #ffe6bd #ffffff'],
    // other moments. work: the homework, deeper and calmer. done: all of it is made. no: it is not right
    work: ['#0a0f1a #141e36 #1b3f86 #1c70d8 #45a6e8 #93d3f2 #c8e9f6 #e6f5fb', '#00040a #03152e #06438c #0b78dc #38aef0 #8adcf7 #d3f4fd #ffffff'],
    done: ['#07120e #10281f #0c5c41 #08a267 #3bd28e #92ecbd #c9f7dd #e8fcf1', '#000503 #03231a #045c40 #06a566 #2cda90 #88f3c1 #d3fde8 #ffffff'],
    no: ['#160a0b #331418 #841a2a #e0323f #ff6f63 #ffaa98 #ffd6c9 #ffeee8', '#060102 #2a080c #86121f #e42a36 #ff6a5a #ffac96 #ffdccf #ffffff']
  }).map(([k, v]) => [k, v.map(x => Object.assign(x.split(' ').map(lab), { lean: { green: 0.3, done: 0.3, amber: 0.16, no: 0.2 }[k] || -0.32 }))]));
  // One even colour: all the folds of the silk have it, so nothing is seen to flow. The colours of somebody give their own deep one
  const EVEN = { blue: ['#1a43e6', '#1a43e6'], steel: ['#d9dfe7', '#2b323d'], green: ['#0b7257', '#0b7257'], amber: ['#bb4a10', '#bb4a10'], aura: ['#cfccfa', '#3d32cf'], done: ['#0a7a50', '#0a7a50'], no: ['#c42c3a', '#c42c3a'] };
  const even = ({ is, day, name, way }) => { const o = Array.isArray(is) && way < 2 ? is[2] : (EVEN[is] || EVEN[name] || EVEN.blue)[day ? 0 : 1], c = [...lab(o)]; if (Array.isArray(is) && c[0] > 0.52) { const k = 0.52 / c[0]; c[0] = 0.52; c[1] *= k; c[2] *= k; } return Object.assign(Array.from({ length: 8 }, () => c), { lean: 0 }); };
  // the silk of four colours of somebody: pale, bright, deep and one more
  const weave = (o, day) => { const [a, b, c] = o.map(lab), to = (x, l, k) => [l, x[1] * k, x[2] * k], half = (x, y) => over(x, y, 0.5); return [to(c, day ? 0.17 : 0.09, 0.14), to(c, day ? 0.25 : 0.19, 0.42), to(c, Math.min(c[0], 0.42), 0.86), to(c, Math.min(c[0], 0.6), 1), half(c, b), b, half(b, a), day ? a : to(a, 0.97, 0.4)]; };
  // other colours for other moments. work: the homework. done: all of it is made
  const MOOD = {
    work: two([['#c4b4ff', '#9a7eff', '#7b62ff', '#a57bff', '#f59fd8', '#a98bff', '#8590ff', '#93c0ff'], ['#6f4bff', '#4d36ef', '#7a3dff', '#a43ce8', '#d545ab', '#6d3af2', '#4650ff', '#2f7dff']])
  };
  // with a teacher every colour leans to the nearest one of theirs, and the far ones stay: all of them are always there
  const roundOf = list => {
    const all = ALL[Theme.now === 'dark' ? 1 : 0], own = (list || []).map(lab), like = (a, b) => (a[1] * b[1] + a[2] * b[2]) / Math.max(1e-4, Math.hypot(a[1], a[2]) * Math.hypot(b[1], b[2]));
    return list ? all.map(c => { const n = own.reduce((x, y) => like(c, y) > like(c, x) ? y : x), k = Math.max(0, like(c, n)) ** 2 * 0.7; return c.map((x, i) => x + (n[i] - x) * k * (i ? 1 : 0.35)); }) : all;
  };
  // the colours of a teacher alone, there and back again: the whole light is theirs. In the dark the palest one stays out
  const ring = list => { const o = list.map(lab), d = Theme.now === 'dark', mix = (a, b) => over(a, b, 0.5), [a, b, c, e] = d ? [mix(o[1], o[2]), o[1], o[2], o[3]] : o; return [a, b, mix(b, c), c, mix(c, e), e, mix(e, b), b]; };
  // the light when the way is open, and when it is not: many shades of green, many of red
  const YES = [['#c3f7cf', '#4fe08d', '#2bcfae', '#5fd6ff', '#86efc6', '#3fd97f', '#aef3dc', '#93dcff'], ['#39d98a', '#12b981', '#18c9b0', '#1fb2ff', '#2fe0a0', '#22c55e', '#38e0c8', '#2f8cff']].map(x => x.map(lab));
  const NO = [['#ffc7b8', '#ff7a6b', '#ff5c7d', '#ff9a6e', '#ff6262', '#ffab8f', '#ff7396', '#ffd2c4'], ['#ff6a4d', '#ff3b52', '#f02a6b', '#ff5a36', '#ff3040', '#ff7a45', '#e8307c', '#ff4a4a']].map(x => x.map(lab));
  MOOD.done = YES;
  // a colour on its way to another one: the hue turns, always round by blue and violet, so on the way it is never grey or muddy
  const CUT = 1.92, turn = c => { const h = Math.atan2(c[2], c[1]) - CUT; return h < 0 ? h + Math.PI * 2 : h; };
  const over = (a, b, k) => { const p = Math.hypot(a[1], a[2]), c = p + (Math.hypot(b[1], b[2]) - p) * k, h = turn(a) + (turn(b) - turn(a)) * k + CUT; return [a[0] + (b[0] - a[0]) * k, c * Math.cos(h), c * Math.sin(h)]; };
  const rgb = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => v / 255); };
  // how far each point of the sign is from its edge ("TinySDF" of Mapbox, BSD): exact, and softened for the slope of the glass
  // put: draws the sign round the middle
  function* relief(put) {
    const k = 1.5, w = 208 * k, h = 192 * k, c = document.createElement('canvas'), line = new Float64Array(1024), knot = new Float64Array(1025), low = new Uint16Array(1024), a = new Float64Array(w * h), b = new Float64Array(w * h);
    c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.setTransform(k, 0, 0, k, 104 * k, 96 * k); put(x);
    const px = x.getImageData(0, 0, w, h).data;
    yield;
    for (let i = 0; i < w * h; i++) { if (i % 9e3 === 0) yield; const v = px[i * 4 + 3] / 255; a[i] = v === 1 ? 0 : v === 0 ? 1e20 : Math.max(0, 0.5 - v) ** 2; b[i] = v === 0 ? 0 : v === 1 ? 1e20 : Math.max(0, v - 0.5) ** 2; }
    const sweep = (g, from, step, n) => {
      low[0] = 0; knot[0] = -1e20; knot[1] = 1e20; line[0] = g[from];
      for (let q = 1, j = 0, s = 0; q < n; q++) { line[q] = g[from + q * step]; do { const r = low[j]; s = (line[q] - line[r] + q * q - r * r) / (q - r) / 2; } while (s <= knot[j] && --j > -1); low[++j] = q; knot[j] = s; knot[j + 1] = 1e20; }
      for (let q = 0, j = 0; q < n; q++) { while (knot[j + 1] < q) j++; const r = low[j]; g[from + q * step] = line[r] + (q - r) * (q - r); }
    };
    for (const g of [a, b]) { for (let i = 0; i < w; i++) { if (i % 24 === 0) yield; sweep(g, i, w, h); } for (let j = 0; j < h; j++) { if (j % 24 === 0) yield; sweep(g, j * w, 1, w); } }
    let q = new Float32Array(w * h), z = new Float32Array(w * h);
    const two = new Float32Array(w * h * 2);
    for (let i = 0; i < w * h; i++) { if (i % 9e3 === 0) yield; two[i * 2] = q[i] = (Math.sqrt(b[i]) - Math.sqrt(a[i])) / k; }
    // five neighbours together, along the lines and then across them: the sum goes along, so it is counted once
    for (let t = 0; t < 3; t++) for (const [n, m, s, u] of [[w, h, 1, w], [h, w, w, 1]]) {
      for (let l = 0; l < m; l++) { if (l % 24 === 0) yield; const o = l * u, at = i => q[o + Math.min(n - 1, Math.max(0, i)) * s]; let v = 3 * at(0) + at(1) + at(2); for (let i = 0; i < n; i++) { z[o + i * s] = v / 5; v += at(i + 3) - at(i - 2); } }
      [q, z] = [z, q];
    }
    for (let i = 0; i < w * h; i++) two[i * 2 + 1] = q[i];
    return { w, h, two };
  }
  // it is counted in small pieces, one in a frame: all at once a slow phone would stand still for a tenth of a second, and people see
  // that, because they scroll the page just then. True when it is ready
  const made = {}, work = {}, school = x => { x.translate(-96.2, -85); x.fill(new Path2D(MARK)); };
  const cook = (ms, key = '', put = school) => {
    if (made[key]) return made[key];
    const w = work[key] = work[key] || relief(put);
    for (const by = performance.now() + ms; ;) { const x = w.next(); if (x.done) { delete work[key]; return made[key] = x.value; } if (performance.now() > by) return null; }
  };

  const SMALL = 176;
  // the card and the glass move as weights on springs: [how strong, how much it is held]
  const HOLD = { k: [190, 19], mo: [120, 20], tl: [130, 21], n: [150, 22] }, FIRM = [210, 27], LAZY = [46, 13.4], LEAD = [420, 35], TAIL = [190, 25], KEYS = ['x', 'y', 'w', 'h', 'r', 'lx', 'ly', 'k', 'mo', 'tl', 'ta', 'tb', 'n'];
  class Glow {
    // colors: four of a teacher, or nothing for all of them
    constructor(canvas, colors) {
      this.own = colors || null;
      this.is = '';
      this.ball = this.ballTo = (colors || teacher().o).map(rgb);
      this.look();
      this.col = this.want = this.now();
      this.lean = this.want.lean || 0;
      this.at = this.to = null;
      this.v = {};
      // it begins where the still picture of it was taken (--lt and --lw in kit.css), so the one goes over into the other
      this.w = 21;
      this.t = 0;
      this.hot = this.run = this.fl = this.slow = this.n = 0;
      this.wish = { run: 0, fl: 0 };
      this.f = [0.18, 0.86, 0.5];
      this.sun = [0, 0]; this.sunTo = [0, 0];
      this.most = 3e6;
      // how large the folds of the stream are
      this.zoom = 1;
      // the sign that is made of glass now, and the one that comes after it
      this.key = ''; this.next = null;
      if (!this.take(canvas)) { const b = this.box(); if (b) b.classList.add('nogl'); return; }
      this.ok = true;
      this.vis = () => { if (!Cover.rests(canvas)) this.start(); };
      // another theme is there at once, from silk to silk the colours flow over
      this.lit = () => { const { way, day } = this; this.look(); this.want = this.now(); if (way !== this.way || day !== this.day) { this.col = this.want; this.lean = this.want.lean || 0; } if (this.ready && this.at) { this.draw(); this.start(); } };
      window.addEventListener('resize', this.fresh = () => { this.cw = 0; }, { passive: true });
      this.touch = !mouse();
      // on a computer the lights of the studio follow the hand a little
      this.hand = e => { if (e.pointerType === 'mouse') this.sunTo = [(e.clientX / window.innerWidth - 0.5) * 0.7, (0.5 - e.clientY / window.innerHeight) * 0.6]; };
      for (const n of ['visibilitychange', 'cover']) document.addEventListener(n, this.vis);
      document.addEventListener('theme', this.lit);
      window.addEventListener('pointermove', this.hand, { passive: true });
      this.start();
    }
    // the canvas and the card that draws on it
    take(c) {
      this.c = c;
      this.gl = null;
      try { this.gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); } catch {}
      if (!this.gl) return false;
      this.sh = new Shaders(this.gl, [[VERT, FLOW, ['K', 'N', 'G', 'W', 'NW'], ['p']], [VERT, FRAG, ['R', 'V', 'S', 'Q', 'W', 'T', 'DK', 'HIT', 'RUN', 'FL', 'P', 'L', 'F', 'A', 'B', 'C', 'D', 'sd', 'fd', 'wd', 'U', 'O', 'Y', 'G', 'Z', 'J', 'I', 'N', 'M', 'NW', 'K', 'E', 'H'], ['p']]]);
      Object.assign(this, { ready: false, veil: false, gone: false, type: null, wd: null, fw: 0, fh: 0, cw: 0 });
      c.style.visibility = 'hidden';
      keepCard(c, () => { if (!this.ok) return false; this.stop(); this.gone = true; const b = this.box(); if (b) b.classList.remove('gl'); }, n => { if (this.ok) { if (this.take(n)) this.start(); else this.fail(); } });
      return true;
    }
    prepare() {
      const q = this.next, m = q ? cook(6, q.key, q.put) : cook(6, this.key);
      if (!m) return false;
      const { gl } = this, done = this.sh.get();
      if (!done) { if (done === false && !gl.isContextLost()) this.fail(); return false; }
      [this.flow, this.card] = done; this.sh = null;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const tex = (n, ...a) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ...a); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, n === 1 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, n === 1 ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
      tex(0, gl.RG16F, m.w, m.h, 0, gl.RG, gl.FLOAT, m.two);
      if (q) { this.key = q.key; this.next = null; }
      const small = tex(1, gl.RGB10_A2, SMALL, SMALL, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null);
      this.fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small, 0);
      gl.useProgram(this.card.p);
      gl.uniform1i(this.card.u.sd, 0); gl.uniform1i(this.card.u.fd, 1); gl.uniform1i(this.card.u.wd, 2);
      return this.ready = true;
    }
    // the page is told that the light is drawn, wherever in it the canvas stands now
    box() { return this.c.closest('.cab') || this.c.parentElement; }
    fail() { this.stop(); this.ok = false; const b = this.box(); if (b) { b.classList.remove('gl'); b.classList.add('nogl'); } }
    // x, y: the middle of the card, w, h, r: its size and corners; lx, ly: the middle of the glass from the middle of the card,
    // k: its size (0 hides it), mo: 1 when it is a ball; tl: how far a tongue of the card reaches out to the left, ta, tb: where it begins
    // and ends from above; n: 1 when the upper right corner makes room for a round thing, c: { r, gap, turn } the radius of the thing, how far
    // the light stays away from it, how round it turns into the edges. All in CSS pixels
    place({ c, ...o }, now) {
      const to = { ta: o.y, tb: o.y, ...this.to, tl: 0, n: 0, ...o };
      if (c) this.cut = c;
      this.cw = 0;
      if (this.at && this.at.tl < 1 && to.tl) { this.at.ta = to.ta; this.at.tb = to.tb; }
      if (this.to && KEYS.every(k => Math.abs(to[k] - this.to[k]) < 0.01)) return;
      this.to = to;
      if (!this.at || now || calmMotion()) { this.at = { ...to }; this.v = {}; }
      // the frames right after a change of the page are long ones: the light does not jump ahead in them
      else this.easy = 3;
      this.start();
    }
    get still() { return !!this.at && ['x', 'y', 'w', 'h', 'tl'].every(k => Math.abs(this.at[k] - this.to[k]) < 1.5); }
    // for a while the card goes to its place slowly
    soft(ms) { this.lazy = performance.now() + ms; }
    // the canvas has been laid elsewhere on the page: the light stays where it is seen
    shift(d) { this.due = true; if (d && this.at) for (const o of [this.at, this.to]) if (o) { o.y += d; o.ta += d; o.tb += d; } }
    // the list under the tongue is scrolled
    slide(d) { for (const o of [this.at, this.to]) if (o) { o.ta += d; o.tb += d; } this.start(); }
    hit(v = 1) { this.hot = Math.min(1.4, this.hot + 0.55 * v); if (this.v) this.v.k = (this.v.k || 0) + 0.5 * v; this.start(); }
    wait(on) { this.wish.run = on ? 1 : 0; this.start(); }
    // a voice is heard: the ball moves with it
    voice(v) { this.loud = v; if (v) { this.hot = Math.max(this.hot, v * 0.55); this.start(); } }
    // ok: the way is open; bad: it is not
    flash(bad) { this.f = bad ? [1, 0.25, 0.22] : [0.16, 0.84, 0.48]; this.wish.fl = 1; this.hold = bad ? 0.45 : 1.3; this.want = this.flat ? even({ is: bad ? 'no' : 'done', day: this.day }) : this.way ? SILK[bad ? 'no' : 'done'][this.day ? 0 : 1] : (bad ? NO : YES)[Theme.now === 'dark' ? 1 : 0]; this.start(); }
    // which light it is: the one the student has chosen, or the one that is shown for a choice
    look() { const x = this.as || Lit.now; this.day = Theme.now !== 'dark'; this.flat = !this.as && Lit.flat; const pale = this.day && (x === 'steel' || this.flat && x === 'aura'); this.way = x === 'aura' && !this.flat ? 0 : pale ? 2 : 1; this.name = x; }
    // what the light looks like while nothing happens
    now() {
      if (this.flat) return even(this);
      const { is, day } = this, k = day ? 0 : 1;
      if (this.way) return Array.isArray(is) ? this.way > 1 ? SILK.steel[k] : weave(is, day) : this.way > 1 ? SILK.steel[k] : (is !== 'work' || this.name === 'blue' ? SILK[is] || SILK[this.name] : SILK[this.name])[k];
      return this.round();
    }
    round() { return Array.isArray(this.is) ? ring(this.is) : MOOD[this.is] ? MOOD[this.is][Theme.now === 'dark' ? 1 : 0] : roundOf(this.own); }
    colors(list) { this.own = list || null; if (list) this.ballTo = list.map(rgb); this.want = this.now(); this.start(); }
    // the ball alone takes the colours of a teacher, the light stays
    dye(list) { this.ballTo = list.map(rgb); this.start(); }
    // Another sign of glass: its name, and what draws it round the middle, about 120 wide. The one that is there melts away first. No name:
    // the mark of the school
    sign(key = '', put) { if (key === (this.next ? this.next.key : this.key)) return; this.next = key === this.key ? null : { key, put }; this.start(); }
    // another moment, another light: a name of MOOD, or the colours of a teacher, or nothing for the usual blue
    mood(x = '') { if (String(x) === String(this.is)) return; this.is = x; this.want = this.now(); this.start(); }
    // Words written in the light itself. list: what is written, one after another; at: { y, h } the place for them, from the middle of
    // the card; lines: how many lines it is divided into; run: they go from edge to edge like a running line, else one word stands
    // in the middle, not wider than w; gap: { x, y, w, h } the panel in front of them. An empty list takes them away
    write(list, at) {
      if (at) this.page = { lines: 1, ...at };
      this.text = list.slice(0, 16);
      this.start();
    }
    // out of sight it rests
    rest(on) { this.off = on; if (on) this.stop(); else this.start(); }
    start() { this.due = true; if (!this.ok || this.on || this.off || this.gone || Cover.rests(this.c)) return; this.on = true; this.last = 0; const step = now => { if (!this.on) return; this.id = requestAnimationFrame(step); if (!this.early(now)) this.frame(now); }; this.id = requestAnimationFrame(step); }
    stop() { this.on = false; cancelAnimationFrame(this.id); }
    // Not every frame of the screen is needed: sixty a second are enough on any of them, and while the light only flows, half of that. It
    // is as smooth to the eye, and the device stays cool and has its strength for the page. due: something has just been asked of the
    // light, this frame counts
    early(now) { const d = now - this.last; return !this.due && !!this.last && d >= 0 && d < (this.quiet ? 29 : 10); }
    end() {
      this.stop();
      if (!this.ok) return;
      this.ok = false;
      window.removeEventListener('resize', this.fresh);
      for (const n of ['visibilitychange', 'cover']) document.removeEventListener(n, this.vis); document.removeEventListener('theme', this.lit); window.removeEventListener('pointermove', this.hand);
      const x = this.gl.getExtension('WEBGL_lose_context'); if (x) setTimeout(() => x.loseContext(), 60);
    }
    frame(now) {
      if (!this.c.isConnected) return this.end();
      if (!this.at) return;
      if (!this.ready) {
        if (!this.prepare()) return;
        // the first picture is made behind the scenes
        this.draw(); this.veil = true;
        const { gl } = this; unveil(gl, this.c, () => { this.veil = false; this.last = 0; if (!this.ok || this.gone || gl !== this.gl) return; this.draw(); setTimeout(() => { const b = this.ok && !this.gone && this.box(); if (b) b.classList.add('gl'); }, 420); });
      }
      if (Cover.rests(this.c)) return this.stop();
      if (this.veil) return;
      if (!this.cw || ++this.age > 60) this.measure();
      const dt = this.last ? Math.min(this.easy-- > 0 ? 0.02 : 0.3, (now - this.last) / 1000) : 0.016;
      // a weak graphics card gets fewer pixels
      if (this.last && dt < 0.09) { this.slow += ((now - this.last > (this.quiet ? 48 : 24) ? 1 : 0) - this.slow) * 0.05; if (this.slow > 0.6 && ++this.n > 40) { this.n = this.slow = 0; if (this.most > 2e5) this.most *= 0.6; } }
      this.last = now;
      const { at, to, v } = this;
      if (this.next) this.turn();
      for (const k of KEYS) {
        const goal = k !== 'k' ? to[k] : this.next && to.mo < 0.5 && !calmMotion() ? 0 : this.loud ? to.k * (1 + this.loud * 0.17) : to.k;
        if (at[k] === goal && !v[k]) continue;
        const [s, d] = k === 'ta' ? goal < at[k] ? LEAD : TAIL : k === 'tb' ? goal > at[k] ? LEAD : TAIL : HOLD[k] || (this.lazy > now ? LAZY : FIRM), n = Math.max(2, Math.ceil(dt / 0.01)), e = k === 'k' || k === 'mo' ? 0.0008 : 0.05;
        for (let i = 0; i < n; i++) { v[k] = (v[k] || 0) + ((goal - at[k]) * s - (v[k] || 0) * d) * dt / n; at[k] += v[k] * dt / n; }
        if (Math.abs(goal - at[k]) < e && Math.abs(v[k]) < e * 8) { at[k] = goal; v[k] = 0; }
      }
      const q = dt, ease = r => 1 - Math.exp(-q * r);
      if (!calmMotion()) this.w += q * (1 + this.hot * 2.2 + this.run * 1.4);
      this.t += q;
      this.hot *= Math.exp(-q * 5.2);
      this.run += (this.wish.run - this.run) * ease(5);
      this.fl += (this.wish.fl - this.fl) * ease(this.wish.fl ? 9 : 3);
      if (this.wish.fl && (this.hold -= q) < 0) { this.wish.fl = 0; this.want = this.now(); }
      this.sun = this.sun.map((x, i) => x + (this.sunTo[i] - x) * ease(4));
      if (this.col !== this.want) { const k = ease(this.wish.fl ? 9 : 3.6); this.lean += ((this.want.lean || 0) - this.lean) * k; this.col = this.col.map((c, i) => over(c, this.want[i], k)); if (this.col.every((c, i) => c.every((x, j) => Math.abs(x - this.want[i][j]) < 0.003))) this.col = this.want; }
      if (this.ball !== this.ballTo) { const k = ease(6); this.ball = this.ball.map((c, i) => c.map((x, j) => x + (this.ballTo[i][j] - x) * k)); if (this.ball.every((c, i) => c.every((x, j) => Math.abs(x - this.ballTo[i][j]) < 0.003))) this.ball = this.ballTo; }
      const busy = this.lines(q), even = !this.wish.run && !this.wish.fl && !busy && !this.next && this.run + this.fl + this.hot < 0.01 && this.col === this.want && this.ball === this.ballTo && KEYS.every(k => at[k] === to[k]);
      this.draw();
      this.due = false;
      this.quiet = even && (this.touch || at.k < 0.01) && !(this.type && this.page.run);
      // whoever asked for less movement gets a still picture
      if (calmMotion() && even) this.stop();
    }
    // the glass takes its next form while nobody sees it: it has melted away, or it is a ball
    turn() {
      const { gl, at, next: x } = this, m = cook(5, x.key, x.put);
      if (!m || (at.k > 0.05 && at.mo < 0.99 && !calmMotion())) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, m.w, m.h, 0, gl.RG, gl.FLOAT, m.two);
      this.key = x.key; this.next = null;
    }
    // the lines of words: each is written from left to right over what was there, and all the time it runs a little
    lines(dt) {
      const { page: g, text, gl } = this, T = this.type;
      if (!g || !text) return false;
      const S = this.c.width / Math.max(1, this.cw), key = [g.lines, Math.round(g.h * S), g.run ? 1 : 0, g.run ? 0 : Math.round(g.w * S)].join();
      // other lines, or other sizes: the old ones go out first
      if (!T || T.key !== key) {
        if (T && T.on > 0.004) { T.on = calmMotion() ? 0 : Math.max(0, T.on - dt * 4); return true; }
        if (!text.length) return false;
        if (!document.fonts.check('700 40px Studella', text.join(''))) { if (!this.font) this.font = document.fonts.load('700 40px Studella', text.join('')).then(() => { this.font = null; this.start(); }, () => { this.font = null; this.text = []; }); return false; }
        this.compose(key, S);
        return true;
      }
      // the running lines go out all at once, a single word is wiped away
      if (!text.length && g.run) { T.on = calmMotion() ? 0 : Math.max(0, T.on - dt * 4.5); if (!T.on) this.type = null; return true; }
      T.on = Math.min(1, T.on + dt * 6);
      Object.assign(T, { y: g.y, gap: g.gap });
      let busy = T.on < 1;
      T.rows.forEach((r, i) => {
        const word = text.length ? text[(i + (g.from || 0)) % text.length] : '', aim = r.next == null ? r.a.x : r.next;
        if (word !== aim) r.next = word;
        if (r.next === r.a.x) r.next = null;
        if (r.p < 1) { r.p = calmMotion() ? 1 : Math.min(1, r.p + dt * (r.next != null || !r.a.x ? 3 : g.run ? 1.25 : 2.3)); busy = true; }
        else if (r.next != null && (r.wait = (r.wait == null ? i * 0.07 : r.wait) - dt) <= 0) { r.b = r.a; r.a = this.word(r.next, i); r.p = 0; r.next = r.wait = null; busy = true; }
        if (g.run && !calmMotion()) { const d = dt * T.pace * (i % 2 ? 1 : -1); r.a.o += d; r.b.o += d; }
      });
      return busy;
    }
    // a sheet for the words of these lines, each word on a strip of its own
    compose(key, S) {
      const { gl, page: g } = this, h = g.h / g.lines, n = g.run ? 16 : 4, row = Math.max(8, Math.ceil(h * S)), most = gl.getParameter(gl.MAX_TEXTURE_SIZE), w = Math.min(most, 4096, Math.max(512, Math.ceil(g.run ? row * 9 : g.w * S + 8)));
      const T = this.type = { key, S, row, w, n, h, on: 0, y: g.y, gap: g.gap, pace: g.pace || h * 0.24, slot: Array(n).fill(null), use: 0, c: document.createElement('canvas'), rows: [] };
      gl.activeTexture(gl.TEXTURE2);
      if (this.wd) gl.deleteTexture(this.wd);
      gl.bindTexture(gl.TEXTURE_2D, this.wd = gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, row * n, 0, gl.RED, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      T.c.width = w; T.c.height = row;
      T.g = T.c.getContext('2d', { alpha: false });
      const none = { x: '', o: 0, p: 1, s: -1 };
      T.rows = Array.from({ length: Math.min(14, g.lines) }, () => ({ a: none, b: none, p: 1, next: null, wait: null }));
    }
    // a word on its strip: { x, o where it stands, p how far to the next one, s which strip }
    word(x, i) {
      const { gl, page: g, type: T } = this, { S, row, w } = T, c = T.g;
      if (!x) return { x: '', o: 0, p: 1, s: -1 };
      let s = T.slot.findIndex(z => z && z.x === x);
      if (s < 0) {
        const held = new Set(T.rows.flatMap(r => [r.a.s, r.b.s]));
        s = T.slot.indexOf(null);
        if (s < 0) s = T.slot.map((z, k) => [held.has(k) ? 1e9 : z.n, k]).sort((a, b) => a[0] - b[0])[0][1];
        // capitals fill the line, with the same small gap over and under them
        let px = row / (g.run ? 0.86 : 0.98);
        const put = () => { c.font = `700 ${px}px Studella, system-ui, sans-serif`; if ('letterSpacing' in c) c.letterSpacing = -px * 0.035 + 'px'; return c.measureText(x).width; };
        let long = put();
        const room = g.run ? w * 0.9 : Math.min(w - 8, g.w * S);
        if (long > room) { px *= room / long; long = put(); }
        c.fillStyle = '#000'; c.fillRect(0, 0, w, row);
        c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
        c.fillText(x, 2, row / 2 + px * 0.35);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, this.wd);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, row * s, gl.RED, gl.UNSIGNED_BYTE, T.c);
        T.slot[s] = { x, long: long / S, gap: px * 0.26 / S };
      }
      const z = T.slot[s];
      z.n = ++T.use;
      const W = this.to.w;
      return g.run ? { x, s, p: z.long + z.gap, o: -W / 2 - (i * 0.37 % 1) * (z.long + z.gap) } : { x, s, p: W * 3, o: -z.long / 2 };
    }
    // The stream is drawn small and stretched over the card. A long low card has many folds side by side: it gets more points across
    grain(x, y) {
      const { gl } = this, n = v => Math.max(96, Math.min(480, Math.ceil(v * 2.25) * 16)), a = n(x), b = n(y), [w, h] = a > SMALL || b > SMALL ? [a, b] : [SMALL, SMALL];
      if (this.fw !== w || this.fh !== h) { this.fw = w; this.fh = h; gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB10_A2, w, h, 0, gl.RGBA, gl.UNSIGNED_INT_2_10_10_10_REV, null); }
      return [w, h];
    }
    // How large the canvas is: asked when it could have changed, and once in a second to be sure. To ask on every frame would make the
    // browser lay the page each time
    measure() { this.cw = this.c.clientWidth; this.ch = this.c.clientHeight; this.age = 0; }
    draw() {
      const { gl, c, at, flow, card } = this, u = card.u;
      if (!this.cw) this.measure();
      const W = this.cw, H = this.ch;
      if (!W || !H || !at) return;
      // as many pixels as the largest card needs, not the whole window
      const S = Math.min(this.touch ? 2 : 2.4, window.devicePixelRatio || 1, Math.max(0.7, Math.sqrt(this.most / Math.max(1, this.to.w * this.to.h)))), w = Math.round(W * S), h = Math.round(H * S);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const th = at.tb - at.ta, soft = Math.max(1, th * 0.95), out = at.tl > 0.5 && th > 1, deep = Math.min(at.w / 2, at.r + soft), pad = 2, x0 = Math.floor((at.x - at.w / 2 - (out ? at.tl : 0) - pad) * S), y0 = Math.floor(h - (at.y + at.h / 2 + pad) * S), x1 = Math.ceil((at.x + at.w / 2 + pad) * S), y1 = Math.ceil(h - (at.y - at.h / 2 - pad) * S);
      gl.disable(gl.SCISSOR_TEST);
      // the flow, a little wider than the card: the glass bends the light from beside it
      // the folds of the silk go with the whole card, so a long low one has a few large ones and not many small
      const unit = c => Math.max(0.62, Math.min(2.3, (this.way ? Math.sqrt(c.w * c.h) * 0.9 : Math.min(c.w, c.h)) / 360)) * 160 * this.zoom, z = unit(at), [fw, fh] = this.grain(this.to.w / unit(this.to), this.to.h / unit(this.to));
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
      gl.viewport(0, 0, fw, fh);
      gl.useProgram(flow.p);
      gl.uniform2f(flow.u.G, fw, fh); gl.uniform2f(flow.u.N, at.w / z, at.h / z); gl.uniform1f(flow.u.W, this.w); gl.uniform1f(flow.u.NW, this.way); gl.uniform3fv(flow.u.K, this.col.flat());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.useProgram(card.p);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(Math.max(0, x0), Math.max(0, y0), Math.max(0, Math.min(w, x1) - Math.max(0, x0)), Math.max(0, Math.min(h, y1) - Math.max(0, y0)));
      const fl = Math.sin(this.w * 0.42), slow = Math.cos(this.w * 0.31);
      gl.uniform2f(u.R, w, h); gl.uniform1f(u.S, S); gl.uniform1f(u.Q, Math.min(at.r, at.w / 2, at.h / 2));
      gl.uniform4f(u.P, at.x, at.y, at.w, at.h); gl.uniform4f(u.L, at.lx, at.ly + fl * 2.2, at.k, Math.max(0, Math.min(1, at.mo)));
      gl.uniform2f(u.V, this.sun[0] + slow * 0.16, this.sun[1] + fl * 0.10);
      const less = Math.min(at.w, at.h), one = x => Math.max(0, Math.min(1, x));
      gl.uniform4f(u.J, (deep - at.tl - at.w) / 2, at.y - (at.ta + at.tb) / 2, out ? at.tl + deep : 0, th);
      gl.uniform3f(u.I, th / 2, soft, one((Math.min(at.r * 2, less) / less - 0.7) / 0.3) * one(1 - Math.abs(at.w - at.h) / less * 1.5));
      const k = this.cut || { r: 0, gap: 0, turn: 0 }, on = k.r ? one(at.n) : 0, far = k.r + k.gap + k.turn, up = k.r - k.turn;
      gl.uniform4f(u.N, at.w / 2 - k.r, at.h / 2 - k.r, far, on > 0.001 ? on : 0); gl.uniform3f(u.M, k.turn, Math.sqrt(Math.max(0, far * far - up * up)), up);
      gl.uniform1f(u.W, this.w); gl.uniform1f(u.T, this.t); gl.uniform1f(u.DK, this.way === 1 || !this.day ? 1 : 0); gl.uniform1f(u.NW, this.way); gl.uniform3fv(u.K, this.col.flat()); gl.uniform4f(u.E, 0.8, 0.42, 1.3, 0.75); gl.uniform2f(u.H, this.lean, this.way === 1 ? 0.85 : 0); gl.uniform1f(u.HIT, Math.min(1.1, this.hot)); gl.uniform1f(u.RUN, this.run); gl.uniform1f(u.FL, this.fl);
      gl.uniform3f(u.F, ...this.f);
      const T = this.type;
      gl.uniform4f(u.Y, T ? -T.y + T.h * T.rows.length / 2 : 0, T ? T.h : 1, T ? T.rows.length : 0, T ? T.on : 0);
      if (T && T.on > 0) {
        const list = k => { const x = new Float32Array(56); T.rows.forEach((r, i) => { const z = r[k]; x.set([z.o, z.p, z.s, k === 'a' ? r.p : 0], i * 4); }); return x; }, q = T.gap;
        gl.uniform4fv(u.U, list('a')); gl.uniform4fv(u.O, list('b'));
        gl.uniform4f(u.G, q ? q.x : 0, q ? -q.y : 0, q ? q.w / 2 : 0, q ? q.h / 2 : 0);
        gl.uniform3f(u.Z, T.S / T.w, 1 / T.n, this.page.ink || 1);
      }
      ['A', 'B', 'C', 'D'].forEach((n, i) => gl.uniform3f(u[n], ...this.ball[i]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  window.Glow = Glow;
})();
