'use strict';
// The bodies the light of the teacher can take: real solids, each one a distance function in the language of the card, with parts that move by
// themselves (wings beat, a tail sways, petals open). orb.js asks for this file when the first body is needed, and looks at them from any side.
// In a body: p is the place, y up, z to the viewer, one is the radius of the ball; t seconds since it began, g how far it has grown (it swings a
// little over 1); ink is what shines on it: eyes, windows, a flame
const OrbForms = (() => {
  const LIB = `
float ink;
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sph(vec3 p,float r){return length(p)-r;}
float ell(vec3 p,vec3 r){float k=length(p/r),l=length(p/(r*r));return k*(k-1.)/max(l,.001);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cone(vec3 p,vec3 a,vec3 b,float r,float q){vec3 c=b-a,e=p-a;float l=max(dot(c,c),1e-6),k=r-q,m=max(l-k*k,1e-6),i=1./l,y=dot(e,c),z=y-l;vec3 w=e*l-c*y;float x2=dot(w,w),y2=y*y*l,z2=z*z*l,f=sign(k)*k*k*x2;
if(sign(z)*m*z2>f)return sqrt(x2+z2)*i-q;if(sign(y)*m*y2<f)return sqrt(x2+y2)*i-r;return (sqrt(x2*m*i)+y*k)*i-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/max(dot(c,c),1e-6),0.,1.))-r;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float cyl(vec3 p,float r,float h,float k){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+k;return min(max(d.x,d.y),0.)+length(max(d,0.))-k;}
float ext(float d,float z,float h,float k){vec2 w=vec2(d,abs(z)-h)+k;return min(max(w.x,w.y),0.)+length(max(w,0.))-k;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
vec2 rep(vec2 p,float n){float a=6.2831853/n,b=atan(p.x,p.y);b=mod(b+a*.5,a)-a*.5;return length(p)*vec2(sin(b),cos(b));}
float on(float d){return smoothstep(.014,-.014,d);}
// eyes: open, and shut for a moment now and then
float bl(float t){float u=mod(t+.6,3.4);return clamp(abs(u-3.1)/.09,.08,1.);}
float ov(vec2 p,vec2 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);}
float seg(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,c=b-a;return length(q-c*clamp(dot(q,c)/dot(c,c),0.,1.))-r;}
// a star of five, with edges: o its tip, h how thick
float star(vec3 p,float o,float h){p.xy=rep(p.xy,5.);p.x=abs(p.x);p.z=abs(p.z);vec3 T=vec3(0,o,0),n=normalize(cross(vec3(0,0,h)-T,vec3(.2645,.364,0)*o/.95-T));return dot(p-T,n);}
float pop(float t,float a){float u=max(0.,t-a);return u<=0.?0.:1.-exp(-u*6.)*cos(u*13.);}
`;
  // ---------- the bodies ----------
  const FORMS = {
    heart: `p.z*=1.12;p.y-=.02;vec3 q=vec3(abs(p.x),p.yz);float d=cone(q,vec3(.41,.29,0),vec3(.0,-.74,0),.54,.15),e=cone(vec3(-q.x,q.yz),vec3(.41,.29,0),vec3(.0,-.74,0),.54,.15);return smin(d,e,.24);`,
    cat: `float sw=sin(t*1.3);vec3 h=p-vec3(0,.38,.10);h.xz*=rt(.42*sin(t*.63));h.xy*=rt(.13*sin(t*.9+1.));vec3 e=vec3(abs(h.x),h.yz);
      float d=ell(h,vec3(.62,.52,.50)),tw=pow(max(0.,sin(t*2.1)),24.)*.12*step(0.,h.x);
      float ear=cone(e,vec3(.34,.30,0),vec3(.47+tw,.74-tw*.5,-.02),.21,.035);ear=smax(ear,-cone(e,vec3(.35,.32,.17),vec3(.46+tw,.66,.13),.12,.02),.04);d=smin(d,ear,.09);
      d=smin(d,ell(e-vec3(.10,-.17,.44),vec3(.14,.11,.12)),.05);
      d=smin(d,cone(p,vec3(0,-.72,-.02),vec3(0,.0,0),.50+.012*sin(t*2.),.27),.11);
      vec3 b=vec3(abs(p.x),p.yz);d=smin(d,cone(b,vec3(.17,-.55,.36),vec3(.18,-1.08,.44),.13,.145),.07);d=smin(d,ell(b-vec3(.40,-.98,.10),vec3(.22,.20,.36)),.09);
      vec3 a=vec3(.30,-1.02,-.38);float tl=1e3;for(int i=1;i<9;i++){float f=float(i)/8.;vec3 c=vec3(.42+.42*f+.20*sin(t*1.7-f*2.6)*f,-1.02+.95*f*f+.05*f,-.36+.12*sin(t*1.1+f)*f);tl=min(tl,cap(p,a,c,.092));a=c;}d=smin(d,tl,.08);
      float o=bl(t);vec2 q=vec2(e.x-.235,(h.y-.02)/o);ink=step(0.,h.z)*max(on(ov(q,vec2(.095,.135)))*(1.-on(ov(q-vec2(-.0+.03*sin(t*.63)*sign(h.x),0),vec2(.028,.10)))),on(ov(h.xy-vec2(0,-.115),vec2(.052,.034))));return d;`,
    fish: `p.x+=.1;float w=smoothstep(-.7,1.1,p.x);p.z+=.26*sin(p.x*2.6-t*6.5)*w;float d=ell(p-vec3(-.15,0,0),vec3(.84,.52,.36));
      vec3 q=vec3(p.x-.72,abs(p.y),p.z);q.xy*=rt(-.70);d=smin(d,ell(q-vec3(.30,.0,0),vec3(.46,.20,.060)),.12);
      vec3 f=p-vec3(-.10,.44+.03*sin(t*3.),0);f.xy*=rt(-.38);d=smin(d,ell(f,vec3(.36,.22,.05)),.10);
      vec3 s=vec3(p.xy,abs(p.z))-vec3(-.28,-.14,.27);s.yz*=rt(.7+.35*sin(t*5.));s.xy*=rt(-.5);d=smin(d,ell(s-vec3(.16,0,0),vec3(.24,.12,.035)),.05);
      for(int i=0;i<3;i++){float u=fract(t*.42+float(i)*.37);d=min(d,sph(p-vec3(-1.05-.06*sin(u*9.+float(i)),.0+u*1.15,.05),.075*sin(u*3.14)));}
      vec2 e=p.xy-vec2(-.60,.12);ink=max(on(length(e)-.105)*(1.-on(length(e+vec2(.015,0))-.05)),.38*smoothstep(.72,1.,sin(p.x*15.+4.*abs(p.y)))*smoothstep(-.42,-.2,p.x)*smoothstep(.62,.3,p.x));return d*.8;`,
    butterfly: `float b=.10+.86*(.5+.5*sin(t*6.6)),o=clamp(g,0.,1.15);vec3 q=vec3(abs(p.x),p.yz);float d=cone(p,vec3(0,.36,0),vec3(0,-.62,0),.125,.055);d=smin(d,sph(p-vec3(0,.50,.02),.135),.05);
      vec3 a=q;a.xz*=rt(-b);a.z-=.10*a.x*a.x;vec3 u=a-vec3(.10,.10,0);u.xy*=rt(.62);float w1=ell(u-vec3(.56*o,.0,0),vec3(.66*o,.40*o,.050));
      a=q;a.xz*=rt(-b*.86-.05);vec3 l=a-vec3(.06,-.12,0);l.xy*=rt(-.72);float w2=ell(l-vec3(.40*o,0,0),vec3(.48*o,.31*o,.045));d=smin(d,smin(w1,w2,.07),.05);
      d=smin(d,cone(q,vec3(.04,.58,.04),vec3(.26,.98,.10),.032,.022),.03);d=min(d,sph(q-vec3(.27,1.0,.10),.05));
      ink=.75*max(on(length((u.xy-vec2(.80,.0)*o)*vec2(1.,1.2))-.13),max(on(length(u.xy-vec2(.44,.02)*o)-.085),on(length(l.xy-vec2(.56,.0)*o)-.09)))*step(.12,q.x);return d*.75;`,
    rocket: `float d=ell(p-vec3(0,.12,0),vec3(.44,1.12,.44));d=smax(d,-(p.y+.62),.08);d=min(d,cyl(p-vec3(0,-.68,0),.25,.09,.04));
      vec3 q=p;q.xz=rep(p.xz*rt(t*1.2),3.);float f=ext(max(max(q.y+.42-(.62-q.z)*.9-.0,-(q.y+.98-(q.z-.3)*-.35)),max(q.z-.80,.22-q.z)),q.x,.055,.045);d=smin(d,f,.05);
      vec3 w=p;w.xz*=rt(t*1.2);float a=length(w.xy-vec2(0,.42)),b=step(0.,w.z);d=min(d,length(vec2(a-.20,w.z-.385))-.048);
      float n=t<.75?.35+.2*sin(t*40.):1.+.22*sin(t*31.)+.14*sin(t*47.);float fl=cone(p,vec3(0,-.80,0),vec3(.03*sin(t*23.),-.88-.62*n,0),.19,.02);
      ink=max(on(a-.155)*b*.95,smoothstep(.03,-.02,fl));return min(d,fl)*.85;`,
    ghost: `float dn=clamp(.22-p.y,0.,1.6);p.x+=.17*sin(dn*2.4-t*2.6)*dn;p.z+=.10*cos(dn*2.1-t*2.1)*dn;float a=atan(p.x,p.z),r=length(p.xz);
      float d=length(vec2(r,max(p.y-.22,0.)))-(.74+.07*dn+.065*dn*sin(a*6.+t*1.5));float hem=-.86+.13*sin(a*6.+t*1.5+1.)+.06*sin(a*3.-t*2.);
      d=smax(d,hem-p.y,.12);d=smax(d,-(length(vec3(p.x,max(p.y+.35,0.),p.z))-.52),.10);
      for(int i=0;i<2;i++){float s=i<1?-1.:1.;vec3 h=p-vec3(s*.74,-.05,.18);h.xy*=rt(s*(.7+.5*sin(t*2.3+s)));d=smin(d,ell(h-vec3(s*.10,0,0),vec3(.25,.13,.13)),.13);}
      vec2 e=vec2(abs(p.x)-.235,(p.y-.34)/bl(t));ink=step(0.,p.z)*max(on(ov(e,vec2(.095,.155))),on(ov(p.xy-vec2(0,.02+.0*t),vec2(.075,.085+.035*sin(t*1.9)))));return d*.72;`,
    whale: `p.y+=.10;p.xz*=rt(.0);float w=smoothstep(0.,1.2,p.x);p.y-=.42*w*w+.10*w*sin(t*2.6);float d=ell(p-vec3(-.22,-.05,0),vec3(.86,.60,.62));d=smin(d,cone(p,vec3(.2,.0,0),vec3(1.10,.16,0),.42,.09),.24);
      vec3 q=vec3(p.xy,abs(p.z))-vec3(1.10,.20,.05);q.xz*=rt(-.75);q.xy*=rt(.20+.25*sin(t*2.6-.8));d=smin(d,ell(q-vec3(.10,0,.20),vec3(.18,.06,.32)),.09);
      vec3 f=vec3(p.xy,abs(p.z))-vec3(-.18,-.34,.52);f.yz*=rt(-.55+.3*sin(t*2.));f.xy*=rt(-.4);d=smin(d,ell(f-vec3(.10,0,.18),vec3(.17,.055,.30)),.06);
      for(int i=0;i<7;i++){float u=fract(t*.75+float(i)*.143),s=float(i)*2.4;vec3 c=vec3(-.32+cos(s)*.42*u,.52+1.75*u-1.75*u*u,sin(s)*.42*u);d=smin(d,sph(p-c,.085*(1.-u*.55)*smoothstep(0.,.1,u)),.05);}
      vec2 e=vec2(p.x+.62,(p.y-.05)/bl(t));ink=max(on(length(e)-.070),.30*smoothstep(.6,1.,sin(p.y*34.+p.x*4.))*smoothstep(-.22,-.32,p.y)*smoothstep(.35,.0,p.x));return d*.78;`,
    planet: `float d=sph(p,.70);vec3 r=p;r.xy*=rt(.30);r.yz*=rt(.24+.05*sin(t*.7));float a=length(r.xz),k=clamp(g,0.,1.1);float ring=ext(abs(a-1.13*k)-.24,r.y,.028,.026);ring=smax(ring,-(abs(a-1.17*k)-.022),.02);d=min(d,ring);
      float o=t*1.15;vec3 m=vec3(cos(o)*1.45,.50*sin(o),sin(o)*1.35);d=min(d,sph(p-m,.135));float b=r.y+.05*sin(atan(p.x,p.z)*3.+t*.9)+.03*sin(atan(p.x,p.z)*5.-t);ink=(a<.80&&length(p)<.80)?.34*smoothstep(.35,.9,sin(b*17.))+.6*on(length(vec3(p-vec3(sin(t*.5),-.18,cos(t*.5))*.70)*vec3(1,1.7,1))-.16):0.;return d;`,
    sun: `float d=sph(p,.62);vec3 q=p;q.xy*=rt(t*.24);float i=floor((atan(q.x,q.y)+.2618)/.5236);q.xy=rep(q.xy,12.);float a=mod(i,2.),l=(a>.5?.16:.32)+.09*sin(t*2.6+i*1.7);float o=clamp(g,0.,1.2);d=smin(d,cone(q,vec3(0,.86*o,0),vec3(0,(1.0+l)*o,0),.105,.045),.03);
      vec2 e=vec2(abs(p.x)-.20,p.y-.06);e.y+=e.x*e.x*4.;ink=step(0.,p.z)*max(on(seg(e,vec2(-.085,0),vec2(.085,0),.032)),on(seg(vec2(p.x,p.y+.20-p.x*p.x*1.8),vec2(-.13,0),vec2(.13,0),.026)));return d*.85;`,
    moon: `float d=smax(sph(p,1.0),-ell(p-vec3(.52,.20,0),vec3(.80,.80,1.5)),.09);d=smax(d,-sph(p-vec3(-.86,.22,.52),.17),.05);d=smax(d,-sph(p-vec3(-.50,-.72,.52),.14),.05);
      vec3 s=p-vec3(.42,.10+.05*sin(t*1.2),.05);s.xy*=rt(.16*sin(t*1.2));d=min(d,cap(s,vec3(0,.20,0),vec3(-.0,.98,-.0),.010));s.xz*=rt(t*1.1);float st=star(s,.30,.13)-.02;
      vec2 e=p.xy-vec2(-.62,.12);e.y-=e.x*e.x*4.-.03;ink=st<d+.01?.95:p.z>0.?on(seg(e,vec2(-.09,0),vec2(.09,0),.024)):0.;return min(d,st)*.85;`,
    star: `float d=star(p,1.24,.46)-.07;d=smax(d,length(p)-1.20,.10);ink=.45*smoothstep(.07,0.,abs(p.x+p.y*.6-mod(t*1.3,5.4)+1.9));return d*.92;`,
    cloud: `float d=1e3,s=0.;for(int i=0;i<6;i++){float f=float(i);vec3 c=vec3(i<1?-.72:i<2?-.32:i<3?.20:i<4?.68:i<5?.0:-.05,i<1?-.10:i<2?.24:i<3?.36:i<4?-.04:-.05,i==4?.34:i==5?-.36:.0);float r=(i<1?.36:i<2?.46:i<3?.52:i<4?.40:.46)+.030*sin(t*1.7+f*1.9);d=smin(d,sph(p-c-vec3(0,.02*sin(t*1.3+f),0),r),.13);}
      d=smax(d,-(p.y+.40),.20);for(int i=0;i<5;i++){float f=float(i),u=fract(t*.95+f*.37);vec3 c=vec3(-.62+f*.31,-.52-.95*u*u,.18*sin(f*4.));float r=.062*smoothstep(0.,.15,u)*smoothstep(1.,.85,u);d=min(d,cone(p,c,c+vec3(0,.15,0),r,r*.15));}
      vec2 e=vec2(abs(p.x)-.19,(p.y-.04)/bl(t));ink=step(0.,p.z)*on(ov(e,vec2(.05,.09)));return d*.9;`,
    bolt: `vec2 q=p.xy;q=q.x*.0+q;vec2 v[6]=vec2[6](vec2(.22,1.18),vec2(-.62,-.16),vec2(-.06,-.10),vec2(-.24,-1.18),vec2(.64,.22),vec2(.06,.16));float d=dot(q-v[0],q-v[0]),s=1.;for(int i=0,j=5;i<6;j=i,i++){vec2 e=v[j]-v[i],w=q-v[i],b=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(b,b));bvec3 c=bvec3(q.y>=v[i].y,q.y<v[j].y,e.x*w.y>e.y*w.x);if(all(c)||all(not(c)))s*=-1.;}
      d=s*sqrt(d);float f=pow(max(0.,sin(t*2.3)),18.)+.6*pow(max(0.,sin(t*2.3+.35)),30.);ink=.85*f*smoothstep(-.02,-.16,d);d=ext(d-.03,p.z,.24-.16*smoothstep(-.18,.03,d),.10);
      for(int i=0;i<4;i++){float a=float(i)*1.57+floor(t*2.3/6.283)*1.3+.5,u=fract(t*2.3/6.283);d=min(d,sph(p-vec3(cos(a)*(.5+1.1*u),-.3+sin(a)*(.5+1.*u),.3),.07*smoothstep(.25,.3,u)*smoothstep(.75,.4,u)));}return d*.8;`,
    umbrella: `float o=clamp(g,0.,1.15);vec3 q=p-vec3(0,-.10,0);float a=atan(q.x,q.z),c=cos(a*8.),r=mix(.45,1.10,o);vec3 s=q/vec3(r,.98,r);float l=length(s);float d=(abs(l-1.)-.032)*.55;d-=.012*smoothstep(.8,1.,c);float rim=.10+.085*c-.10*(1.-o);d=smax(d,rim-q.y*1.,.04);
      d=min(d,cap(p,vec3(0,1.02,0),vec3(0,-.86,0),.042));d=min(d,sph(p-vec3(0,1.02,0),.075));vec3 h=p-vec3(.17,-.86,0);float hk=length(vec2(length(h.xy)-.17,h.z))-.055;d=min(d,p.y<-.86?hk:1e3);
      for(int i=0;i<5;i++){float f=float(i),u=fract(t*.8+f*.41);float A=f*2.5;vec3 b=vec3(cos(A)*.62,1.62-.72*u,sin(A)*.62);float w=smoothstep(.86,1.,u);b.y=max(b.y,.0);d=min(d,cone(p,b,b+vec3(0,.12*(1.-w),0),.05*smoothstep(0.,.1,u)*(1.-w),.01));}ink=.30*smoothstep(.86,1.,-c)*step(rim,q.y);return d*.8;`,
    snow: `vec3 q=p;q.xy=rep(p.xy,6.);q.x=abs(q.x);float o=clamp(g*1.3,0.,1.1);float d=cap(q,vec3(0),vec3(0,1.08*o,0),.072);d=smin(d,cap(q,vec3(0,.70,0),vec3(.27*o,.98*o,0),.056),.04);d=smin(d,cap(q,vec3(0,.40,0),vec3(.21*o,.62*o,0),.052),.04);d=min(d,sph(q-vec3(0,1.12*o,0),.095));float h=max(q.y,q.x*.5+q.y*.866)-.25;d=smin(d,ext(h,q.z,.09,.05),.05);
      for(int i=0;i<4;i++){float f=float(i),u=fract(t*.23+f*.27);d=min(d,sph(p-vec3(sin(f*2.+u*5.)*1.15,1.3-2.6*u,.5*cos(f*3.)),.052*sin(u*3.14)));}ink=.8*on(length(p.xy)-.10);return d;`,
    tree: `float d=cyl(p-vec3(0,-1.0,0),.14,.20,.05);float a=atan(p.x,p.z);for(int i=0;i<3;i++){float f=float(i),k=pop(t,.12*f);vec3 q=p-vec3(.03*sin(t*1.4-f)*f,-.80+f*.52,0);float r=(.80-f*.18)*k,h=.86;float pl=1.+.075*cos(a*9.+f*1.5)*smoothstep(h,0.,q.y);
      float c=(length(q.xz)/pl-r*(1.-clamp(q.y/h,0.,1.)))*.66;c=smax(c,-q.y-.05*cos(a*9.+f*1.5),.07);d=smin(d,smax(c,q.y-h,.02),.03);}
      vec3 s=p-vec3(.05*sin(t*1.4-2.),1.16,0);s.xz*=rt(t*1.6);float st=star(s,.27,.11)-.02;float bb=1e3;ink=0.;
      for(int i=0;i<7;i++){float f=float(i),A=f*2.4+.3,y=-.70+f*.24;float r=(.78-f*.095);float b=sph(p-vec3(sin(A)*r,y,cos(A)*r),.078*pop(t,.4+.06*f));if(b<bb){bb=b;ink=.45+.55*sin(t*3.+f*2.);}}
      ink=st<min(d,bb)+.01?1.:bb<d+.01?max(0.,ink):0.;return min(min(d,bb),st)*.85;`,
    gift: `float j=mod(t,3.2),u=clamp((j-1.1)/1.7,0.,1.),h=sin(u*3.14159)*step(1.1,j);float d=box(p-vec3(0,-.40,0),vec3(.72,.56,.72),.07);d=smax(d,-box(p-vec3(0,.12,0),vec3(.60,.42,.60),.05),.04);
      float hg=1.75*smoothstep(0.,.75,h);vec3 l=p-vec3(0,.17,-.74);l.yz*=rt(hg);l-=vec3(0,.10,.74);float ld=box(l,vec3(.80,.135,.80),.05);vec3 b=vec3(abs(l.x),l.yz)-vec3(.24,.33,0);b.xy*=rt(.55);float bow=length(vec2(length(b.xy*vec2(.85,1.25))-.17,b.z*.75))-.062;bow=min(bow,sph(l-vec3(0,.19,0),.105));
      vec3 sp=p-vec3(0,-.12+1.05*h,.05);sp.xz*=rt(t*3.);float c=h>.01?star(sp,.40*smoothstep(0.,.4,h),.17)-.03:1e3;d=min(min(d,c),min(ld,bow*.8));float rb=min(abs(p.x),abs(p.z)),rl=min(abs(l.x),abs(l.z));ink=c<d+.01?1.:bow*.8<d+.01?.42:ld<d+.01?.42*on(rl-.11):.42*on(rb-.11);return d*.85;`,
    crown: `float a=atan(p.x,p.z),r=length(p.xz);vec3 q=p;q.xz=rep(p.xz,5.);float o=clamp(g,0.,1.2);float fl=r-(.74+.16*(p.y+.5));float pk=.10+.62*o*(1.-abs(fract(a/6.2831853*5.)-.5)*0.)*0.;float s=abs(fract(a/6.2831853*5.+.5)-.5)*2.;float top=mix(.62,-.10,pow(s,.85));
      float d=max(abs(fl)-.052,0.)*.9-.018;d=smax(d,p.y-top*o,.04);d=smax(d,-(p.y+.62),.04);vec3 e=p-vec3(0,-.56,0);d=min(d,tor(e,.74,.085));d=min(d,tor(p-vec3(0,-.24,0),.785,.035));d=min(d,sph(q-vec3(0,.70*o,.955),.115));vec3 k=p;k.xz=rep(p.xz*rt(.6283),5.);
      ink=max(on(length(vec2(q.x,p.y+.40)*vec2(1.,1.25))-.085),on(sph(q-vec3(0,.70,.955),.13))*(.55+.45*sin(t*3.+floor(a/1.2566+.5)*2.)));return d*.8;`,
    gem: `vec3 q=p;q.y+=.08;q.xz=rep(q.xz,8.);q.x=abs(q.x);float y=q.y;float d=y-.50;d=max(d,dot(q-vec3(0,.16,1.02),normalize(vec3(0,.80,.72))));vec2 k=vec2(.3827,.9239);float z=dot(q.xz,k);d=max(d,dot(vec2(z,y)-vec2(1.03,.16),normalize(vec2(.60,1.0))));d=max(d,dot(vec2(q.z,y)-vec2(1.04,.10),normalize(vec2(1.,-.86))));d=max(d,dot(vec2(z,y)-vec2(1.02,.02),normalize(vec2(1.,-.93))));
      ink=.9*pow(max(0.,sin(t*1.7+p.x*2.-p.y*2.)),40.);return d-.02;`,
    ring: `vec3 q=p-vec3(0,-.26,0);float d=length(vec2(length(q.xy)-.74,q.z*.82))-.115;vec3 c=p-vec3(0,.78,0);c.xz*=rt(.39);vec3 k=c;k.xz=rep(k.xz,8.);float m=c.y-.20;m=max(m,dot(vec2(k.z,c.y)-vec2(.40,.05),normalize(vec2(.75,1.))));m=max(m,dot(vec2(k.z,c.y)-vec2(.40,.02),normalize(vec2(1.,-.95))));vec3 h=c;h.xz=abs(h.xz);d=smin(d,cap(h,vec3(.0,-.36,.0),vec3(.27,.06,.27),.042),.05);ink=m<d+.01?.30+.7*pow(max(0.,sin(t*2.+p.x*3.-p.y*3.)),16.):0.;return min(d,m-.015)*.9;`,
    gear: `vec3 a=p-vec3(-.30,.24,0);float s=t*.9;vec2 q=rep(a.xy*rt(s),10.);float r=length(a.xy);float d=smax(r-.72,-1e3,.01);d=smin(d,max(abs(q.x)-.115-.18*(.80-q.y),abs(q.y-.74)-.14),.03);d=max(d,-(r-.27));vec2 h=rep(a.xy*rt(s),5.);d=max(d,-(length(h-vec2(0,.49))-.105));d=ext(d,p.z,.20,.05);
      vec3 b=p-vec3(.66,-.66,0);q=rep(b.xy*rt(-s*10./6.+.30),6.);r=length(b.xy);float e=smin(r-.38,max(abs(q.x)-.105-.18*(.46-q.y),abs(q.y-.42)-.12),.03);e=max(e,-(r-.14));e=ext(e,p.z,.20,.05);ink=.0;return min(d,e)*.85;`,
    spiral: `float s=.32+.09*sin(t*4.2)*exp(-mod(t,2.6)*1.1)*2.,y=p.y;float a=atan(p.z,p.x)/6.2831853,n=clamp(floor(y/s-a+.5),-3.,2.);float r=length(p.xz);float f=(n+a)*s;float d=length(vec2(r-.66,y-f))-.115;float f2=(n+a+1.)*s;d=min(d,n<1.5?length(vec2(r-.66,y-f2))-.115:1e3);ink=.8*pow(.5+.5*sin((n+a)*1.6-t*4.),60.);return d*.8;`,
    endless: `bool f=p.x<0.;if(f)p.xy=-p.xy;float d=1e3,S=0.;vec3 a=vec3(0,0,-.20);for(int i=1;i<22;i++){float s=-1.5707963+3.1415927*float(i)/21.;vec3 b=vec3(1.20*cos(s),.56*sin(2.*s),.20*sin(s)),q=p-a,c=b-a;float h=clamp(dot(q,c)/dot(c,c),0.,1.),e=length(q-c*h);if(e<d){d=e;S=s-(1.-h)*.1495997;}a=b;}
      float x=mod((f?3.1415927-S:S)-t*1.9,6.2831853);x=min(x,6.2831853-x);ink=.95*smoothstep(.42,.12,x);return d-.165-.035*smoothstep(.6,0.,x);`,
    cup: `vec3 q=p-vec3(-.10,-.20,0);float r=.56+.10*q.y-.20*smoothstep(-.2,-.62,q.y);float d=cyl(q,.66,.56,.08);d=smax(d,(length(q.xz)-r-.07)*.9,.05);d=smax(d,-max(length(q.xz)-r+.02,.20-q.y-.0-.02*sin(q.x*6.+t*2.)),.04);vec3 h=q-vec3(.66,.0,0);d=min(d,smax(length(vec2(length(h.xy*vec2(1.,.92))-.27,h.z))-.078,-(h.x+.08),.03));
      d=min(d,cyl(p-vec3(-.10,-.90,0),.86,.045,.04));d=smin(d,cyl(p-vec3(-.10,-.80,0),.36,.06,.03),.05);ink=.35*on(length(q.xz)-r)*step(.12,q.y)*step(q.y,.30);
      for(int i=0;i<2;i++){float f=float(i),v=clamp((p.y-.34)/1.05,0.,1.);vec2 c=vec2(-.28+f*.36+.13*sin(p.y*5.2-t*2.1+f*2.)*(.3+v),.07*cos(p.y*4.-t*1.7+f));float s=length(p.xz-c)-.092*sin(v*3.14159)*(.8+.25*sin(p.y*7.-t*3.+f));s=max(s*.8,max(.36-p.y,p.y-1.39));if(s<d)ink=.55;d=min(d,s);}return d*.8;`,
    plane: `float d=cone(p,vec3(-.95,.0,0),vec3(1.0,.10,0),.215,.075);d=smin(d,ell(p-vec3(-.72,.03,0),vec3(.46,.235,.235)),.08);vec3 q=vec3(p.xy,abs(p.z));float s=q.z;vec3 w=q-vec3(-.02+.55*s,-.06+.12*s,0);d=smin(d,box(w-vec3(0,0,.62),vec3(.30-.17*clamp(s,0.,1.2),.030,.60),.028),.06);d=smin(d,cap(q,vec3(.10,-.17,.46),vec3(.42,-.17,.46),.095),.03);
      w=q-vec3(.88+.50*s,.11,0);d=smin(d,box(w-vec3(0,0,.22),vec3(.13,.024,.22),.022),.04);vec3 f=p-vec3(.80+.42*(p.y-.1),.38,0);d=smin(d,box(f,vec3(.16-.12*(p.y-.1),.29,.026),.024),.04);
      float n=on(length(vec2(mod(p.x+.09,.18)-.09,p.y-.075)*vec2(1.,.85))-.036)*step(-.62,p.x)*step(p.x,.66)*step(.1,abs(p.z));float c=on(box(p-vec3(-1.0,.13,0),vec3(.11,.055,.3),.03));ink=max(n,c);
      for(int i=0;i<3;i++){float u=fract(t*.9+float(i)*.33);vec3 b=vec3(1.05+.85*u,.0,0);d=min(d,length(vec2(length(p-b-vec3(0,0,sign(p.z)*.46)),0.))-.07*sin(u*3.14159)*(1.-u*.4));}return d*.75;`,
    note: `float b=abs(sin(t*3.1)),k=.07*sin(t*3.1);p.xy*=rt(.0);p.x+=k*(p.y+.7);vec3 a=p-vec3(-.46,-.72,0),c=p-vec3(.52,-.56,0);a.xy*=rt(-.38);c.xy*=rt(-.38);float d=min(ell(a,vec3(.33,.235,.235)),ell(c,vec3(.33,.235,.235)));d=smin(d,cap(p,vec3(-.21,-.66,0),vec3(-.21,.72,0),.062),.05);d=smin(d,cap(p,vec3(.77,-.50,0),vec3(.77,.88,0),.062),.05);vec3 m=p-vec3(.28,.72,0);m.y-=m.x*.163;d=smin(d,box(m,vec3(.55,.15,.075),.05),.03);
      for(int i=0;i<3;i++){float u=fract(t*.5+float(i)*.33),f=float(i)*2.3;d=min(d,sph(p-vec3(-.9+.45*float(i)*1.7*u-.2,.0+1.15*u,.4*cos(f)),.075*sin(u*3.14159)));}ink=0.;return d*.85;`,
    bulb: `float d=sph(p-vec3(0,.32,0),.76);d=smin(d,cone(p,vec3(0,-.05,0),vec3(0,-.52,0),.42,.33),.28);vec3 q=p-vec3(0,-.78,0);float a=atan(q.x,q.z)/6.2831853;float th=length(q.xz)-.30-.030*sin((q.y/.135+a)*6.2831853);d=min(d,smax(th*.7,abs(q.y)-.24,.05));d=smin(d,sph(p-vec3(0,-1.02,0),.15),.05);
      float w=t<.9?step(.5,fract(sin(floor(t*13.))*43.7))*.8:.86+.14*sin(t*4.);vec2 k=vec2(abs(p.x),p.y);float f=min(seg(k,vec2(.13,-.40),vec2(.25,.26),.022),seg(vec2(k.x,p.y-.30-.075*sin(p.x*38.)),vec2(0,0),vec2(.25,0),.026));ink=p.y>-.5&&p.z>0.?max(on(f),.55*w*exp(-length(p.xy-vec2(0,.3))*4.2))*max(.35,w):0.;return d*.9;`,
    book: `float o=clamp(g,0.,1.1);vec3 q=vec3(abs(p.x),p.yz);float a=.24+.05*sin(t*1.1)+1.25*(1.-min(o,1.));vec3 b=q;b.xz*=rt(-a);float cv=.10*sin(clamp(b.x/.98,0.,1.)*3.0);float d=box(b-vec3(.50,0,cv+.02),vec3(.50,.68,.095),.035);d=min(d*.85,box(b-vec3(.53,0,-.115),vec3(.56,.75,.030),.025));d=min(d,cyl(p-vec3(0,0,-.10),.075,.75,.03));
      float u=smoothstep(.15,.85,fract(t*.42)),A=mix(-a-.12,a+.12-3.14159,u);vec3 f=p;f.xz*=rt(A+.0);f.z-=.26*sin(u*3.14159)*f.x*(1.-f.x);d=min(d,box(f-vec3(.48,0,.115*(1.-2.*u)*0.),vec3(.46,.64,.013),.012)*.7);
      float l=on(abs(fract(p.y*5.2)-.5)-.13)*step(abs(p.y),.50)*step(.16,b.x)*step(b.x,.84-.2*step(.75,fract(floor(p.y*5.2)*.37)))*step(.02,b.z);ink=.55*l;return d*.8;`,
    bubble: `vec3 q=p-vec3(0,.12,0);float d=box(q,vec3(1.02,.66,.34),.33);d=smin(d,cone(p,vec3(-.36,-.34,0),vec3(-.70,-.98,.0),.24,.035),.12);ink=0.;for(int i=0;i<3;i++){float f=float(i),u=max(0.,sin(t*4.4-f*.85));float b=sph(q-vec3(-.46+.46*f,.17*u*u,.30+.10*u),.145);if(b<d+.02)ink=1.;d=min(d,b);}return d;`,
    glass: `float y=abs(p.y),r=length(p.xz),R=.085+.56*smoothstep(.0,.80,y);float d=smax((r-R)*.72,y-.92,.06);d=min(d,cyl(vec3(p.x,y-1.0,p.z),.76,.085,.05));vec3 q=p;q.xz=rep(p.xz,3.);d=min(d,cap(q,vec3(0,-1.,.68),vec3(0,1.,.68),.048));float u=fract(t/4.6),v=clamp(u/.78,0.,1.);float tp=.72*(1.-v)*1.-.02,bt=-.90+.62*v-.35*r*v;
      ink=r<.66&&y<.9&&d>-.2?(p.y>0.?smoothstep(.015,-.015,p.y-tp):max(smoothstep(.015,-.015,p.y-bt),on(r-.10)*step(v,.99))):0.;ink*=.72*step(r,R+.05);return d;`,
    house: `float d=box(p-vec3(0,-.38,0),vec3(.70,.54,.60),.05);vec3 q=p-vec3(0,.16,0);float r=max(dot(vec2(abs(q.x),q.y)-vec2(0,.80),vec2(.66,.751)),-q.y);d=min(d,ext(r,p.z,.74,.05));d=smin(d,box(p-vec3(.42,.72,-.12),vec3(.12,.30,.12),.03),.02);
      for(int i=0;i<4;i++){float u=fract(t*.38+float(i)*.25);d=smin(d,sph(p-vec3(.42+.30*u+.08*sin(u*8.+t),1.05+.66*u,-.12),.145*sin(u*3.14159)*(.5+.6*u)),.05);}
      vec2 w=vec2(abs(p.x)-.38,p.y+.22);float wn=max(on(max(abs(w.x),abs(w.y))-.135)*(1.-on(min(abs(w.x),abs(w.y))-.018)),on(length(p.xy-vec2(0,.42))-.115));float dr=on(max(abs(p.x)-.13,abs(p.y+.62)-.26));ink=step(.5,p.z)*max(wn*(.78+.22*sin(t*2.)),dr*.4);return d*.9;`,
    apple: `float a=atan(p.x,p.z);vec3 o=p;p.y+=.06;float R=length(p.xz)*(1.+.035*cos(a*5.)*smoothstep(.1,-.8,p.y))*(1.-.13*smoothstep(.2,-.9,p.y)*-1.);float d=length(vec2(R-.36,p.y*.92))-.60;if(R<.36)d=max(d,-.4);p=o;
      float u=mod(t,5.2),b=smoothstep(1.4,1.52,u)*(1.-smoothstep(4.3,5.,u)),c=smoothstep(2.3,2.42,u)*(1.-smoothstep(4.3,5.,u));if(b>.01){vec3 k=p-vec3(1.02,.22,.30);d=smax(d,-(sph(k,.46*b)+.018*sin(k.y*26.)),.03);}if(c>.01){vec3 k=p-vec3(.90,-.26,.52);d=smax(d,-(sph(k,.42*c)+.018*sin(k.y*26.)),.03);}
      d=smin(d,cone(p,vec3(0,.30,0),vec3(.10,.94,0),.045,.062),.03);vec3 l=p-vec3(.08,.70,0);l.xy*=rt(.62+.16*sin(t*2.2));l.yz*=rt(.9+.35*sin(t*1.7));l.y-=.12*sin(clamp(l.x/.7,0.,1.)*3.14);d=smin(d,ell(l-vec3(.36,0,0),vec3(.38,.05,.20)),.03);ink=0.;return d*.85;`,
    mushroom: `float k=1.+.05*sin(t*2.4);vec3 q=p-vec3(-.16,.18*k,0);float d=ell(q,vec3(.86/k,.68*k,.86/k));d=smax(d,-(q.y+.06+.10*length(q.xz)),.13);d=smax(d,-ell(q-vec3(0,-.20,0),vec3(.62,.24,.62)),.05);d=smin(d,cone(p,vec3(-.16,.12,0),vec3(-.14,-.90,0),.21,.31),.07);
      float s=pop(t,.45);vec3 r=(p-vec3(.72,-.68,.18))/max(s,.05);r.x+=.10*sin(t*2.4+1.);float e=ell(r-vec3(0,.16,0),vec3(.38,.31,.38));e=smax(e,-(r.y-.12),.06);e=smin(e,cone(r,vec3(0,.12,0),vec3(0,-.34,0),.10,.14),.04);
      ink=0.;vec3 n=normalize(q/vec3(.86,.68,.86));for(int i=0;i<6;i++){float f=float(i),A=f*1.9+.2;ink=max(ink,on(length(n-normalize(vec3(sin(A),.55+.45*sin(f*2.7),cos(A))))-.20+.05*sin(f*3.)));}ink*=.85*step(.02,q.y);return min(d,e*max(s,.05))*.85;`,
    sprout: `float o=clamp(t*1.3,0.,1.),s=.13*sin(t*1.5);float y=clamp((p.y+1.05)/1.35,0.,1.);p.x-=s*y*y+.08*sin(y*3.);float H=-1.05+1.35*o;float d=cone(p,vec3(0,-1.05,0),vec3(0,H,0),.105,.062);
      for(int i=0;i<2;i++){float f=i<1?1.:-1.,k=pop(t,.45+.18*float(i));if(k>.02){vec3 l=p-vec3(0,H-.05-.16*float(i),0);l.x*=f;l.xy*=rt(.60+.13*sin(t*1.5+f));l.yz*=rt(.75);l/=k;l.y-=.20*sin(clamp(l.x/1.,0.,1.)*3.1);l.y+=.55*l.z*l.z;d=smin(d,ell(l-vec3(.50,0,0),vec3(.62,.065,.36))*k,.05);}}
      vec3 e=p-vec3(0,-1.06,0);d=smin(d,ell(e,vec3(.62,.15,.5)),.07);ink=0.;return d*.75;`,
    flower: `float sw=.10*sin(t*1.3);float y=clamp((p.y+1.15)/1.4,0.,1.);p.x-=sw*y*y;float d=cone(p,vec3(0,-1.2,-.12),vec3(0,.15,-.12),.055,.062);vec3 l=vec3(abs(p.x),p.y+.80,p.z+.12);l.xy*=rt(.62);l.y-=.10*sin(clamp(l.x/.6,0.,1.)*3.14);d=smin(d,ell(l-vec3(.30,0,0),vec3(.31,.040,.13)),.04);
      vec3 c=p-vec3(0,.30,0);c.yz*=rt(-.10);float o=min(1.12,pop(t,.12))*(.93+.07*sin(t*1.7));vec3 q=c;q.xy*=rt(.10*sin(t*.8));vec3 a=q;a.xy=rep(q.xy,8.);a.yz*=rt((1.-o)*1.45+.18);a.z-=.30*a.y*a.y-.06;float pt=ell(a-vec3(0,.53,0),vec3(.215,.41,.060));a=q;a.xy=rep(q.xy*rt(.3927),8.);a.yz*=rt((1.-o)*1.45+.55);a.z-=.25*a.y*a.y;pt=smin(pt,ell(a-vec3(0,.42,.04),vec3(.165,.31,.055)),.03);
      float m=ell(c-vec3(0,0,.12),vec3(.215,.215,.16));ink=m<min(pt,d)+.02?.85:0.;return min(smin(d,pt,.03),m)*.75;`,
    drop: `float w=.045*sin(t*5.)*(.4+.6*exp(-t));p.y+=.0;vec3 q=p*vec3(1.+w,1.-w,1.+w);float d=cone(q,vec3(0,-.30,0),vec3(.0,.98,0),.70,.02);d=smin(d,sph(q-vec3(0,-.30,0),.70),.2);for(int i=0;i<2;i++){float u=fract(t*.42+float(i)*.5);d=min(d,tor(p-vec3(0,-1.22,0),.25+1.0*u,.050*sin(u*3.14159)));}ink=0.;return d;`,
    eye: `float o=bl(t*.9);float d=sph(p,.86);float a=mix(.12,1.02,o),c=-mix(.10,.92,o);float sh=abs(length(p)-.955)-.055;vec2 u=vec2(p.y,p.z);float up=dot(u,vec2(-cos(a),sin(a))),dn=dot(u,vec2(cos(c),-sin(c)));float l1=smax(sh,up,.03),l2=smax(sh,dn,.03);d=min(d,min(l1,l2));
      float s=t*.9;vec2 k=vec2(.42*sin(floor(s)*2.4)*1.,.16*cos(floor(s)*3.7)),k0=vec2(.42*sin(floor(s-1.)*2.4),.16*cos(floor(s-1.)*3.7));k=mix(k0,k,smoothstep(0.,.16,fract(s)));vec3 q=p;q.xz*=rt(k.x);q.yz*=rt(-k.y);float r=length(q.xy);float an=atan(q.y,q.x);
      ink=q.z>0.&&length(p)<.90?(on(r-.40)*(1.-on(r-.175-.02*sin(t*1.3)))*(.62+.25*sin(an*22.)*smoothstep(.18,.34,r)))+on(length(q.xy-vec2(-.13,.14))-.06):0.;return d;`,
    paw: `float s=max(0.,sin(t*2.2));p.yz*=rt(-.12*s);vec3 q=vec3(abs(p.x),p.yz);float d=ell(p-vec3(0,-.42,0),vec3(.60,.46,.36));d=smin(d,ell(q-vec3(.36,-.58,0),vec3(.30,.30,.32)),.12);d=smin(d,ell(q-vec3(.27,.46+.05*s,.03+.12*s),vec3(.215,.31,.24)),.02);d=smin(d,ell(q-vec3(.80,.08+.04*s,.03+.12*s),vec3(.19,.27,.22)),.02);ink=0.;return d;`,
    check: `float a=clamp(t*4.5,0.,1.),b=clamp(t*4.5-1.,0.,1.);vec3 A=vec3(-.86,.04,0),B=vec3(-.24,-.62,0),C=vec3(.92,.78,0);b=b*b*(3.-2.*b)*(1.+.10*exp(-t*3.)*sin(t*16.));float d=cap(p,A,mix(A,B,a),.20);if(b>0.)d=smin(d,cap(p,B,mix(B,C,b),.20),.06);for(int i=0;i<5;i++){float u=clamp((t-.42)*1.5,0.,1.),f=float(i)*1.05-.7;d=min(d,sph(p-C-vec3(cos(f),sin(f),.25*sin(f*5.))*.62*u,.085*sin(u*3.14159)));}ink=.8*smoothstep(.45,0.,abs(p.x+p.y*.5-mod(t*1.5,4.)+1.6))*.8;return d;`,
    square: `float s=t*.62,i=floor(s),f=smoothstep(.10,.62,fract(s)),A=1.5707963*f;int k=int(mod(i,3.));vec3 q=p;if(k==0){if(q.y>.265)q.xz*=rt(A);}else if(k==1){if(q.x<-.265)q.yz*=rt(A);}else{if(q.y<-.265)q.xz*=rt(-A);}vec3 c=clamp(floor(q/.53+.5),-1.,1.);vec3 l=q-c*.53;float d=box(l,vec3(.250),.075);ink=.0;return min(d,box(p,vec3(.70),.1)+.06)*.62;`,
    triangle: `float d=1e3;ink=0.;for(int i=0;i<4;i++){float f=float(i),u=.5+.5*sin(t*1.5-f*.7);vec3 q=p-vec3(0,-.62+f*.44+f*.07*u,0);q.xz*=rt(.32*sin(t*.9-f*.5)*(1.+f*.3));float r=.86-f*.235;float y=clamp(q.y,-.16,.16);vec2 a=abs(q.xz);float w=max(a.x,a.y)-(r-(y+.16)*.55);float e=max(w*.85,abs(q.y)-.16)-.03;if(e<d&&i==3)ink=.55+.35*sin(t*2.);d=min(d,e);}return d*.85;`,
    // letters: a drawing made round and thick
    word: `vec2 k=clamp(p.xy,-1.66,1.66);float e=texture(TX,vec2(.5+k.x/3.4,.5-k.y/3.4)).r+length(p.xy-k);ink=0.;p.z+=.07*sin(p.x*2.2-t*2.4);return ext(e-.01,p.z,.20-.09*smoothstep(-.12,.02,e),.085)*.8;`,
    // the mind at work: drops of thought walk round and through each other
    think: `float d=sph(p,.70+.03*sin(t*1.7));for(int i=0;i<4;i++){float f=float(i),a=t*(1.05+.18*f)+f*1.7;vec3 c=vec3(cos(a),.62*sin(a*1.3+f*2.),sin(a))*(.60+.20*sin(t*.8+f*1.4));d=smin(d,sph(p-c,.33-.035*f),.42);}ink=0.;return d;`,
    // ---------- a ball with eyes: every feeling is this one, told apart by how it looks and moves ----------
    // E: half the width and the height of an eye, how it slants, how it is bent; L: where it looks, how far the eyes are apart, how much of them
    // is seen; X: thorns, a tear, a bubble of sleep, how it melts
    face: `float r=length(p),d=r-1.;
      if(X.w>.01){float m=X.w;vec3 q=p-vec3(0,-.42*m,0);float a=atan(q.x,q.z);d=mix(d,ell(q,vec3(1.+.30*m,1.-.44*m,1.+.30*m)),min(1.,m*1.5));d=smin(d,length(vec2(max(length(p.xz)-(1.28+.09*sin(a*3.+t*.6))*m,0.),p.y+.95))-.085*m,.30*m+.01);}
      if(X.x>.01){vec3 q=abs(p);float h=.8506508,k=.5257311;vec3 v=normalize(p);vec3 b=vec3(0,h,k);float c=0.,w=0.;vec3 s=q/max(r,.01);
       float c1=dot(s,vec3(0,k,h)),c2=dot(s,vec3(k,h,0)),c3=dot(s,vec3(h,0,k)),c4=max(dot(s,vec3(.57735)),max(dot(s,vec3(0,.934172,.356822)),max(dot(s,vec3(.934172,.356822,0)),dot(s,vec3(.356822,0,.934172)))));c=max(max(c1,c2),c3);c=max(c,c4);
       float a=acos(clamp(c,-1.,1.)),u=.5+.5*sin(t*8.+dot(v,vec3(5.,7.,4.)));float e=pow(max(0.,1.-a/.335),1.75)*(.36+.13*u)*X.x*smoothstep(.96,.74,s.z*step(0.,p.z)*L.w);d-=e;d*=mix(1.,.52,min(1.,X.x));}
      vec3 f=p;f.xz*=rt(L.x);f.yz*=rt(-L.y);float sd=sign(f.x);
      if(X.y>.01){float u=fract(t*.38);vec3 c=vec3(L.z*1.02,-.10-.85*u*u,.0);c.z=sqrt(max(.02,1.02-c.x*c.x-c.y*c.y));float s=.125*X.y*smoothstep(0.,.2,u)*smoothstep(1.,.9,u);d=smin(d,cone(f,c,c+vec3(-.01,.17,.0),s,s*.12),.035);}
      if(X.z>.01){float u=.5+.5*sin(t*1.5-1.2);float s=(.06+.25*u)*X.z;d=min(d,sph(f-vec3(.34+s*.60,-.42+s*.10,.88+s*.45),s));}
      vec2 q=vec2(abs(f.x)-L.z,f.y-.10+.40*X.w);vec2 z=E.xy;if(ONE>.01&&sd<0.)z=vec2(.09,.15);else{q*=rt(-E.z);q.y+=E.w*(q.x*q.x*4.-.07);}float k=min(z.x,z.y);float e=length(max(abs(q)-z+k,0.))-k;ink=f.z>0.?max(on(e),.26*exp(-max(e,0.)*13.))*L.w:0.;
      if(X.y>.01&&abs(d)<.02&&d<length(p)-1.-.02)ink=max(ink,.5*X.y);return d;`,
    // ---------- tricks: a ball at the beginning and at the end, u from 0 to 1 ----------
    twins: `float s=smoothstep(0.,.22,u)*smoothstep(1.,.76,u),a=u*u*(3.-2.*u)*12.566;vec3 c=vec3(cos(a),.32*sin(a*.5),sin(a))*.80*s;float r=mix(1.,.70,s);ink=0.;return smin(sph(p-c,r),sph(p+c,r),.02+.55*s);`,
    comet: `float s=smoothstep(0.,.16,u)*smoothstep(1.,.84,u);float d=sph(p,mix(1.,.80,s));ink=0.;for(int i=0;i<6;i++){float f=float(i),v=max(0.,u-f*.0085),e=v*v*(3.-2.*v),a=e*12.566-.6;float R=1.36*smoothstep(0.,.20,v)*smoothstep(1.,.80,v);vec3 c=vec3(cos(a)*R,sin(a)*R*.34,sin(a)*R*.94);c.xy*=rt(.42);d=smin(d,sph(p-c,(.28-.034*f)*s),.14);}return d;`,
    splash: `float a=atan(p.x,p.z),h=smoothstep(.0,.17,u),b=smoothstep(.17,.24,u),e=smoothstep(.62,.95,u);float y0=-.55*h*(1.-e);float f=h*(1.-e);float d=ell(p-vec3(0,y0,0),vec3(1.+.42*f,max(.12,1.-.80*f),1.+.42*f));
      float v=clamp((u-.17)/.58,0.,1.),up=4.*v*(1.-v);vec3 q=p;q.xz=rep(p.xz,9.);float R=.55+.62*sin(v*2.2);float w=smoothstep(0.,.1,v)*smoothstep(1.,.86,v);if(w>.01){d=smin(d,tor(p-vec3(0,y0+.12+.42*up,0),R*.92,.075*w),.30);float i=floor(a/.6981+.5);float hh=.62+.28*sin(i*2.4);d=smin(d,sph(q-vec3(0,y0+.2+1.18*up*hh,R*1.12),.115*w),.13);d=smin(d,cone(q,vec3(0,y0+.12+.35*up,R*.93),vec3(0,y0+.2+1.0*up*hh,R*1.10),.07*w,.045*w),.06);
      d=smin(d,cone(p,vec3(0,y0,0),vec3(0,y0+1.35*smoothstep(.35,.7,v)*smoothstep(1.,.75,v),0),.20,.13),.22);}ink=0.;return d*.75;`,
    donut: `float s=smoothstep(0.,.25,u)*smoothstep(1.,.75,u);float a=u*u*(3.-2.*u)*12.566;vec3 q=p;q.yz*=rt(a);float T=tor(q,.80,.40);ink=0.;return mix(length(p)-1.,T,s);`,
    vortex: `float s=smoothstep(0.,.28,u)*smoothstep(1.,.74,u);float a=u*22.;vec3 q=p;float n=clamp((p.y+1.35)/2.7,0.,1.);q.xz-=vec2(sin(p.y*2.4+u*17.),cos(p.y*2.4+u*17.))*.17*s*(1.-n*.5);q.xz*=rt(a+p.y*3.6*s);float R=mix(.10,.98,n*n*.75+n*.25);float an=atan(q.x,q.z);float t0=(length(q.xz)-R*(1.+.22*cos(an*3.)))*.55;t0=smax(t0,max(p.y-1.12-.15*sin(atan(p.x,p.z)*2.+u*24.)*s,-p.y-1.30),.22);t0=smax(t0,-(length(vec3(p.x,(p.y-1.42)*.8,p.z))-.66),.10);ink=0.;return mix(length(p)-1.,t0,s)*mix(1.,.72,s);`,
    ferro: `float r=length(p);vec3 s=abs(p)/max(r,.01);float h=.8506508,k=.5257311;float c=max(max(dot(s,vec3(0,k,h)),dot(s,vec3(k,h,0))),dot(s,vec3(h,0,k)));c=max(c,max(dot(s,vec3(.57735)),max(dot(s,vec3(0,.934172,.356822)),max(dot(s,vec3(.934172,.356822,0)),dot(s,vec3(.356822,0,.934172))))));
      float y=p.y/max(r,.01),w=u*3.4-1.7;float A=exp(-pow((y-w*1.05)/.42,2.))+exp(-pow((y+w*1.05-1.6)/.46,2.))*.0;float a=acos(clamp(c,-1.,1.));ink=0.;return (r-.96-.04*(1.-A)-.50*A*pow(max(0.,1.-a/.335),1.6)+.03*A)*.55;`,
    juggle: `float s=smoothstep(0.,.18,u)*smoothstep(1.,.82,u);float d=1e3;ink=0.;for(int i=0;i<3;i++){float v=fract(u*2.6+float(i)/3.),a=v*2.;bool b=a>1.;float w=fract(a);float x=(b?1.:-1.)*mix(-.86,.86,smoothstep(0.,1.,w)),y=-.62+1.62*4.*w*(1.-w)*.82;vec3 c=vec3(x,y,(b?.32:-.32)*sin(w*3.14159))*s;d=smin(d,sph(p-c,mix(.98,.50,s)),mix(.05,.26,s));}return d;`
  };
  // ---------- how they move ----------
  // ry turned round the upright axis, rx nodding to the viewer, a leaning, x and y in radii, q stretched, k size
  const w = (t, f, p = 0) => Math.sin(t * f * Math.PI * 2 + p), PI = Math.PI;
  const ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const beat = t => { const u = t * 1.05 % 1, p = x => Math.exp(-(((u - x) / 0.055) ** 2)); return p(0.12) + 0.6 * p(0.33); };
  const sway = (a = 0.45, f = 0.14, rx = 0.16) => t => ({ ry: a * w(t, f, 0.6), rx: rx + 0.05 * w(t, f * 1.3), y: 0.035 * w(t, 0.27) });
  const turn = (s = 0.7, rx = 0.2) => t => ({ ry: t * s, rx, y: 0.04 * w(t, 0.25) });
  const POSE = {
    heart: t => ({ ry: 0.55 * w(t, 0.16), k: 1.02 + 0.12 * beat(t), q: 0.03 * beat(t), a: 0.05 * w(t, 0.21) }),
    cat: t => ({ ry: -0.35 + 0.12 * w(t, 0.1), rx: 0.12, k: 0.98 }),
    fish: t => ({ ry: 0.5 * w(t, 0.13), x: -0.12 * w(t, 0.13, 1.2), y: 0.10 * w(t, 0.31), a: 0.10 * w(t, 0.31, 1.4), rx: 0.14 }),
    butterfly: t => ({ rx: 0.62 + 0.10 * w(t, 0.3), ry: 0.42 * w(t, 0.17), a: 0.16 * w(t, 0.21), y: 0.10 * w(t, 1.05, 2.4) + 0.12 * w(t, 0.23), x: 0.14 * w(t, 0.17, 1) }),
    rocket: t => t < 0.75 ? { q: -0.10 * ease(t * 2), x: 0.022 * w(t, 19), y: -0.06, a: -0.12, rx: 0.1 } : { y: 0.26 * ease((t - 0.75) / 0.7) + 0.05 * w(t, 0.45), x: 0.012 * w(t, 13) + 0.05 * w(t, 0.2), a: -0.30 + 0.07 * w(t, 0.27), rx: 0.18, q: 0.10 * Math.exp(-(t - 0.75) * 2.5), k: 0.9 },
    ghost: t => ({ ry: 0.42 * w(t, 0.13), x: 0.16 * w(t, 0.13, 1), y: 0.05 + 0.08 * w(t, 0.29), a: 0.08 * w(t, 0.13, 1.4), rx: 0.05 }),
    whale: t => ({ ry: 0.42 + 0.35 * w(t, 0.09), y: -0.10 + 0.09 * w(t, 0.21), a: 0.10 * w(t, 0.21, 1.2), rx: 0.16, k: 0.92 }),
    planet: t => ({ rx: 0.16, a: 0.06 * w(t, 0.1), y: 0.03 * w(t, 0.2), k: 0.98 }), sun: t => ({ ry: 0.42 * w(t, 0.13), rx: 0.08, k: 1 + 0.02 * w(t, 0.4) }),
    moon: t => ({ ry: 0.34 * w(t, 0.1), a: 0.08 * w(t, 0.15), y: 0.04 * w(t, 0.2) }), star: t => ({ ry: 0.7 * w(t, 0.17), a: 0.12 * w(t, 0.24), y: 0.07 * Math.abs(w(t, 0.42)), rx: 0.05 }),
    cloud: t => ({ x: 0.09 * w(t, 0.1), y: 0.12 + 0.03 * w(t, 0.24), ry: 0.36 * w(t, 0.1, 1), rx: 0.10 }), bolt: t => ({ ry: 0.75 * w(t, 0.19), a: 0.05 * w(t, 0.31), rx: 0.05 }),
    umbrella: t => ({ a: -0.22 + 0.12 * w(t, 0.19), ry: t * 0.5, rx: 0.12, y: 0.05 * w(t, 0.19, 1), k: 0.95 }), snow: t => ({ a: t * 0.32, ry: 0.7 * w(t, 0.15), rx: 0.12 }), tree: t => ({ ry: t * 0.35, rx: 0.14, y: 0.02, k: 0.96 }),
    gift: t => { const j = t % 3.2; return { ry: 0.55 + 0.12 * w(t, 0.12), rx: 0.36, y: 0.02 - (j > 0.75 && j < 1.12 ? 0.08 * Math.sin((j - 0.75) / 0.37 * PI) : 0), q: j > 0.75 && j < 1.12 ? -0.14 * Math.sin((j - 0.75) / 0.37 * PI) : j > 1.12 && j < 1.6 ? 0.08 * Math.sin((j - 1.12) / 0.48 * PI) : 0, a: j < 0.75 ? 0.035 * w(j, 7) * j : 0, k: 0.94 }; },
    crown: t => ({ ry: t * 0.6, rx: 0.34, a: 0.05 * w(t, 0.17), y: 0.04 * w(t, 0.25) }), gem: turn(0.85, 0.30), ring: t => ({ ry: t * 0.9, rx: 0.16, y: 0.03 * w(t, 0.25) }),
    gear: t => ({ ry: -0.42 + 0.22 * w(t, 0.1), rx: 0.22 }), spiral: t => ({ ry: t * 0.8, a: 0.38 + 0.08 * w(t, 0.2), rx: 0.28, q: 0.08 * w(t, 0.67) * Math.exp(-(t % 2.6) * 1.1) }), endless: t => ({ ry: 0.55 * w(t, 0.14), rx: 0.38 * w(t, 0.11, 1), a: 0.08 * w(t, 0.2) }),
    cup: t => ({ ry: -0.42 + 0.2 * w(t, 0.11), rx: 0.34, y: -0.08, k: 0.92 }), plane: t => ({ ry: 0.62 + 0.30 * w(t, 0.12), rx: 0.42 + 0.16 * w(t, 0.12, 1.5), a: -0.16 + 0.12 * w(t, 0.16), x: 0.10 * w(t, 0.12, 2), y: 0.07 * w(t, 0.22), k: 0.96 }),
    note: t => ({ y: 0.10 * Math.abs(w(t, 0.49)) - 0.04, q: 0.05 * Math.abs(w(t, 0.49)) - 0.03, a: 0.09 * w(t, 0.49), ry: 0.6 * w(t, 0.13) }), bulb: t => ({ ry: 0.4 * w(t, 0.13), a: 0.10 * w(t, 0.21), rx: 0.08, y: t < 0.9 ? 0 : 0.05 * Math.exp(-(t - 0.9) * 3), k: t < 0.9 ? 0.96 : 1 + 0.10 * Math.exp(-(t - 0.9) * 5) }),
    book: t => ({ rx: 0.62 + 0.06 * w(t, 0.15), ry: 0.22 * w(t, 0.1), y: 0.05 * w(t, 0.21), k: 1 }), bubble: t => ({ ry: 0.42 * w(t, 0.13), rx: 0.05, y: 0.03 * w(t, 0.3), a: 0.03 * w(t, 0.2) }),
    glass: t => { const n = Math.floor(t / 4.6), u = t / 4.6 - n; return { a: 0, rx: 0.15, ry: 0.5 + t * 0.25, flip: ease((u - 0.82) / 0.16), y: 0.10 * Math.sin(Math.max(0, Math.min(1, (u - 0.82) / 0.16)) * PI), k: 0.92 }; },
    house: t => ({ ry: 0.62 * w(t, 0.09, 0.5), rx: 0.24, y: -0.08, k: 0.95, q: 0.012 * w(t, 0.5) }), apple: t => ({ ry: t < 1.2 ? 0 : 0.35 * w(t, 0.1), rx: 0.20, a: 0.06 * w(t, 0.2) - 0.10 * Math.exp(-((((t % 5.2) - 1.55) / 0.12) ** 2)) - 0.10 * Math.exp(-((((t % 5.2) - 2.45) / 0.12) ** 2)) }),
    mushroom: t => ({ ry: 0.4 * w(t, 0.12), rx: 0.10, a: 0.04 * w(t, 0.38) }), sprout: t => ({ ry: 0.5 * w(t, 0.12), rx: 0.22 }), flower: t => ({ ry: 0.42 * w(t, 0.13), rx: -0.08, y: 0 }),
    drop: t => ({ rx: 0.24, y: 0.06 + 0.05 * w(t, 0.3), ry: 0 }), eye: t => ({ ry: 0.14 * w(t, 0.2), rx: 0.03 }), paw: t => ({ ry: 0.42 * w(t, 0.14), rx: 0.05, y: 0.05 * w(t, 0.35), a: 0.10 * w(t, 0.35) }),
    check: t => ({ ry: 0.55 * w(Math.max(0, t - 0.5), 0.17), rx: 0.05, k: 1 + 0.10 * Math.exp(-(((t - 0.45) / 0.12) ** 2)) }), square: t => ({ ry: 0.6 + t * 0.35, rx: 0.42, y: 0.03 * w(t, 0.24) }), triangle: t => ({ ry: 0.5 + t * 0.4, rx: 0.26, y: -0.02 }),
    word: t => ({ ry: 0.42 * w(t, 0.18, 0.4), rx: 0.10 * w(t, 0.13), y: 0.03 * w(t, 0.25) }), think: t => ({ ry: t * 0.4, rx: 0.2, k: 0.96, y: 0.03 * w(t, 0.21) })
  };
  // ---------- feelings ----------
  // e: the eyes (E and L of the body «face»): [half width, height, slant, bend, look sideways, look up, half the distance, seen]; x: thorns, tear,
  // bubble, melting. at(t) says how it changes; blink: how it looks when it does not blink by itself
  const eye = (a, b, c, d, x, y, g = 0.29, s = 1) => [a * 1.18, b * 1.18, c, d * 0.9, x, y, g * 1.08, s], look = (t, list, s) => { const i = Math.floor(t / s), u = ease((t / s - i) / 0.22), n = list.length, a = list[(i + n - 1) % n], b = list[i % n]; return i ? a.map((v, k) => v + (b[k] - v) * u) : b; };
  const hop = (t, f = 1.25) => { const u = t * f % 1, air = u > 0.24 ? Math.sin((u - 0.24) / 0.76 * PI) : 0, dn = u < 0.24 ? Math.sin(u / 0.24 * PI) : 0; return { air, dn, u }; };
  const FEEL = {
    joy: { drops: 1, at: t => { const h = hop(t), s = Math.floor(t * 1.25) % 2 ? 1 : -1; return { e: eye(0.135, 0.050, 0, 1.0, 0, 0.12 + 0.1 * h.air), y: -0.10 + 0.42 * h.air, q: 0.12 * h.air * (1 - h.air) * 2 - 0.24 * h.dn, a: 0.14 * s * h.air, k: 0.98 }; } },
    laugh: { at: t => { const on = 0.4 + 0.6 * Math.max(0, w(t, 0.3)); return { e: eye(0.145, 0.046, -0.32, 1.1, 0, 0.12 + 0.12 * on), rx: -0.22 * on, y: 0.06 * on * Math.abs(w(t, 2.4)), q: 0.085 * on * w(t, 4.8), a: 0.12 * on * w(t, 1.2), k: 1.02 }; } },
    wow: { kick: 6, at: t => ({ e: eye(0.115 + 0.02 * Math.exp(-t * 3), 0.175 + 0.05 * Math.exp(-t * 3), 0, 0, 0, 0.12, 0.31), q: 0.10 + 0.10 * Math.exp(-t * 2.4), y: 0.06 + 0.14 * Math.exp(-t * 2.4), rx: -0.08, k: 1 + 0.02 * w(t, 0.7) }) },
    proud: { kick: 3, at: t => ({ e: eye(0.135, 0.042, 0.16, -0.55, 0.1 * w(t, 0.1), 0.26, 0.29), q: 0.07 + 0.02 * w(t, 0.3), k: 1 + 0.10 * ease(t * 1.4), y: 0.07 * ease(t * 1.4), rx: -0.24, a: 0.05 * w(t, 0.16) }) },
    dance: { drops: 1, at: t => { const b = t * 1.95, i = Math.floor(b), u = b - i, e = Math.sin(Math.min(1, u * 1.35) * PI), s = i % 2 ? 1 : -1, r = i % 8 > 5; return { e: eye(0.13, 0.050, 0, 1.0, 0.3 * s, 0.12), x: 0.26 * s * ease(u * 2.4) - 0.26 * s * (1 - ease(u * 2.4)), a: 0.30 * s * e, y: 0.16 * e - 0.05, q: 0.13 * e - 0.10 * (1 - e), ry: r ? ease(u) * PI * 2 : 0 }; } },
    curious: { at: t => { const l = look(t, [[0.46, 0.20, 0.24], [-0.46, 0.05, -0.24], [0.1, 0.38, 0.05], [-0.3, -0.25, -0.14]], 1.15); return { e: eye(0.088, 0.145, 0, 0, l[0], l[1]), x: 0.18 * l[0], a: l[2], q: 0.07, y: 0.10 * l[1], blink: 1 }; } },
    sly: { at: t => { const l = look(t, [[0.4, 0.02], [-0.4, 0.02], [-0.34, 0.06], [0.4, 0]], 1.3); return { e: eye(0.145, 0.052, 0.20, -0.25, l[0], l[1] + 0.04), a: 0.10 * l[0], x: 0.10 * l[0], q: -0.05, y: -0.03 }; } },
    shy: { at: t => { const p = ease(((t % 4.2) - 1.8) / 0.35) * (1 - ease(((t % 4.2) - 3.1) / 0.3)); return { e: eye(0.075, 0.105 - 0.02 * p, -0.12, 0, 0.52 - 0.36 * p, -0.30 + 0.34 * p, 0.25), k: 0.84, x: 0.16 - 0.06 * p, y: -0.14 + 0.03 * p, a: 0.18, q: -0.05 + 0.02 * w(t, 0.4), blink: 1 }; } },
    fear: { kick: 7, wild: 1, at: t => { const l = look(t, [[-0.45, 0.1], [0.5, 0.05], [0.1, 0.25]], 0.62); return { e: eye(0.085, 0.165, -0.18, 0, l[0], l[1], 0.27), k: 0.74 + 0.012 * w(t, 1.7), x: 0.016 * w(t, 12.3), y: -0.06 + 0.008 * w(t, 15.1), q: 0.09, a: 0.018 * w(t, 11) }; } },
    frown: { at: t => ({ e: eye(0.135, 0.068, 0.34, -0.10, 0.18 * w(t, 0.13), -0.04, 0.27), q: -0.13 + 0.02 * w(t, 0.4), y: -0.12, rx: 0.14, k: 1.02, a: 0.03 * w(t, 0.2) }) },
    angry: { kick: 6, wild: 1, at: t => { const p = Math.max(0, w(t, 0.42)) ** 3; return { e: eye(0.145, 0.082, 0.52, -0.05, 0, 0.0, 0.29), x: 0.010 * w(t, 11.1) + 0.006 * w(t, 15.7), y: 0.008 * w(t, 13.3), k: 0.84 + 0.07 * p, rx: 0.08 + 0.10 * p, t: [0.72 + 0.42 * p, 0, 0, 0] }; } },
    sad: { at: t => ({ e: eye(0.098, 0.125, -0.42, 0, -0.10 + 0.12 * w(t, 0.09), -0.24, 0.27), y: -0.12 - 0.03 * w(t, 0.16), q: -0.05 + 0.03 * w(t, 0.16), rx: 0.18, a: 0.08 * w(t, 0.09), k: 0.94, t: [0, ease(t - 0.6), 0, 0], blink: 1 }) },
    bored: { at: t => { const r = 0.32 * w(t, 0.09); return { e: eye(0.125, 0.052, 0, 0, r, -0.10 + 0.08 * w(t, 0.13), 0.29), t: [0, 0, 0, ease(t / 1.6)], q: 0.015 * w(t, 0.16), y: 0.14 }; } },
    sleep: { at: t => ({ e: eye(0.125, 0.034, 0, -1.0, 0.0, -0.16, 0.28), q: -0.10 + 0.045 * w(t, 0.24, 2.2), k: 0.96 + 0.025 * w(t, 0.24, 2.2), y: -0.12, a: 0.13 + 0.03 * w(t, 0.12), rx: 0.10, t: [0, 0, ease(t - 0.7), 0] }) }
  };
  // ---------- tricks ----------
  // f: the body, or «face» with at(u); s: seconds
  const TRICK = {
    wink: { s: 1.9, f: 'face', at: u => { const o = ease(u * 9) * (1 - ease((u - 0.86) / 0.14)), l = u < 0.42 ? ease((u - 0.12) / 0.1) - 2 * ease((u - 0.27) / 0.1) : -(1 - ease((u - 0.40) / 0.08)), c = ease((u - 0.52) / 0.05) * (1 - ease((u - 0.72) / 0.06)); return { e: eye(0.09 + 0.045 * c, 0.15 * (1 - 0.70 * c), 0, c, 0.42 * l, 0.12, 0.29, o), a: 0.16 * c, y: 0.05 * c, q: -0.05 * c, one: c }; } },
    ball: { s: 2.1, drops: 1, at: u => { const T = [0, 0.42, 0.72, 0.90, 1], H = [0.95, 0.46, 0.18, 0.05]; let i = 0; while (i < 3 && u > T[i + 1]) i++; const v = (u - T[i]) / (T[i + 1] - T[i]), h = H[i] * 4 * v * (1 - v), sp = Math.abs(1 - 2 * v), edge = Math.exp(-((Math.min(v, 1 - v) / 0.09) ** 2)) * (u > 0.02 && u < 0.99 ? 1 : 0); return { y: h * 0.62, q: 0.12 * sp * H[i] - 0.34 * edge * Math.sqrt(H[i]) }; } },
    splash: { s: 1.9, f: 'splash', at: u => ({ rx: 0.30 * Math.sin(u * PI), y: u < 0.10 ? 0.25 * Math.sin(u / 0.10 * PI) : 0 }) }, twins: { s: 2.2, f: 'twins', at: u => ({ rx: 0.42 * Math.sin(u * PI) }) },
    comet: { s: 2.8, f: 'comet', at: u => ({ rx: 0.25 * Math.sin(u * PI) }) }, donut: { s: 2.0, f: 'donut', at: u => ({ ry: 0.7 * Math.sin(u * PI), rx: 0.2 * Math.sin(u * PI), y: 0.16 * Math.sin(u * PI) }) },
    vortex: { s: 2.3, f: 'vortex', at: u => ({ rx: 0.14 * Math.sin(u * PI), q: 0.06 * Math.sin(u * PI), x: 0.10 * Math.sin(u * PI * 4) * Math.sin(u * PI) }) }, ferro: { s: 1.9, f: 'ferro', at: u => ({ ry: 1.1 * ease(u), k: 0.98 }) }, juggle: { s: 2.9, f: 'juggle', at: u => ({ ry: 0.32 * Math.sin(u * PI * 2), rx: 0.12 * Math.sin(u * PI) }) },
    yes: { s: 1.25, f: 'face', at: u => { const o = ease(u * 8) * (1 - ease((u - 0.84) / 0.16)), n = Math.sin(u * PI * 4) * (1 - u); return { e: eye(0.13, 0.050, 0, 1, 0, 0.10 - 0.42 * n, 0.29, o), y: -0.09 * n, q: -0.07 * n }; } },
    no: { s: 1.35, f: 'face', at: u => { const o = ease(u * 8) * (1 - ease((u - 0.84) / 0.16)), n = Math.sin(u * PI * 5) * (1 - u * 0.8); return { e: eye(0.115, 0.062, 0.12, 0, 0.68 * n, 0.04, 0.29, o), x: 0.07 * n, a: -0.05 * n }; } },
    jump: { s: 0.95, drops: 1, at: u => { const air = Math.max(0, Math.sin((u - 0.18) / 0.56 * PI)) * (u > 0.18 && u < 0.74 ? 1 : 0); return { y: 0.52 * air, q: u < 0.18 ? -0.26 * Math.sin(u / 0.18 * PI) : u < 0.74 ? 0.14 * Math.abs(Math.cos((u - 0.18) / 0.56 * PI)) : -0.26 * Math.sin((u - 0.74) / 0.26 * PI) * (1 - (u - 0.74) / 0.4) }; } }
  };
  // other names of the same thing
  const SAME = { love: 'heart', smile: 'joy', drops: 'splash', puddle: 'bored', blink: 'wink', flip: 'donut', spin: 'vortex', sneeze: 'splash', bow: 'yes' };
  // small stories: one body becomes the next one
  const TALES = {
    count: [['3', '2', '1', 'go!'], 1.0], bloom: [['drop', 'sprout', 'flower', 'butterfly'], 2.1], weather: [['sun', 'cloud', 'bolt', 'umbrella', 'sun'], 1.9], night: [['sun', 'moon', 'star', 'sleep'], 2.0],
    idea: [['think', 'gear', 'bulb', 'wow'], 1.9], trip: [['house', 'plane', 'cloud', 'planet', 'rocket'], 2.0], sea: [['drop', 'fish', 'whale'], 2.4], winter: [['snow', 'tree', 'gift', 'heart'], 2.3], abc: [['A', 'B', 'C', 'joy'], 1.1]
  };
  return { LIB, FORMS, POSE, FEEL, TRICK, SAME, TALES, sway };
})();
