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
  // A shape is a small picture of distances to its edge, in radii of the ball: whatever can be drawn, a word too, becomes light, and two
  // pictures are mixed point by point, so each shape flows into each other one
  const GRID = 160, SPAN = 3.4, TAU = Math.PI * 2;
  const dots = (g, n, f) => { g.beginPath(); for (let i = 0; i < n; i++) { const [a, r] = f(i), x = Math.sin(a) * r, y = -Math.cos(a) * r; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
  // soft corners: the line around the shape is round
  const soft = (g, w) => { g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.fill(); g.stroke(); };
  const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const cut = (g, f) => { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); };
  const poly = (g, list, w) => { g.beginPath(); list.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (w) soft(g, w); else g.fill(); };
  const line = (g, w, list) => { g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); list.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const oval = (g, x, y, a, b, t = 0) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); };
  const path = (g, d, w) => { const p = new Path2D(d); g.lineWidth = w || 0.01; g.lineJoin = g.lineCap = 'round'; g.fill(p); if (w) g.stroke(p); };
  const wire = (g, d, w) => { g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(new Path2D(d)); };
  const FORMS = {
    cat: g => { oval(g, 0, 0.18, 0.92, 0.8); for (const k of [-1, 1]) poly(g, [[k * 0.8, -0.86], [k * 0.86, 0], [k * 0.22, -0.42]], 0.14); cut(g, () => { oval(g, -0.34, 0.1, 0.09, 0.17); oval(g, 0.34, 0.1, 0.09, 0.17); wire(g, 'M-.2 .5Q-.1 .62 0 .5Q.1 .62 .2 .5', 0.07); }); },
    fish: g => { path(g, 'M-1.02 0C-.7-.72 .3-.78 .66-.06L1.18-.56C1.08-.2 1.08.2 1.18.56L.66.06C.3.78-.7.72-1.02 0Z', 0.1); cut(g, () => disc(g, -0.56, -0.12, 0.1)); },
    butterfly: g => { for (const k of [-1, 1]) { oval(g, k * 0.58, -0.34, 0.6, 0.46, k * -0.6); oval(g, k * 0.44, 0.46, 0.4, 0.38, k * 0.5); } line(g, 0.17, [[0, -0.5], [0, 0.66]]); wire(g, 'M0-.55Q-.08-.95-.32-1.02M0-.55Q.08-.95.32-1.02', 0.07); },
    rocket: g => { path(g, 'M0-1.3C.52-.86.5-.1.38.5L-.38.5C-.5-.1-.52-.86 0-1.3Z', 0.06); for (const k of [-1, 1]) path(g, `M${k * 0.42}-.02L${k * 0.84}.44L${k * 0.8}.82L${k * 0.38}.5Z`, 0.08); path(g, 'M-.22.76Q0 .66.22.76Q.16 1.08 0 1.34Q-.16 1.08-.22.76Z', 0.03); cut(g, () => disc(g, 0, -0.42, 0.18)); },
    ghost: g => { path(g, 'M-.8.86L-.8-.2C-.8-1.3.8-1.3.8-.2L.8.86Q.62 1.06.53.84Q.4.6.27.84Q.13 1.08 0 .84Q-.13.6-.27.84Q-.4 1.08-.53.84Q-.62.66-.8.86Z', 0.08); cut(g, () => { oval(g, -0.28, -0.26, 0.11, 0.17); oval(g, 0.28, -0.26, 0.11, 0.17); oval(g, 0, 0.14, 0.1, 0.12); }); },
    tree: g => { poly(g, [[0, -1.24], [0.5, -0.56], [-0.5, -0.56]], 0.12); poly(g, [[0, -0.86], [0.72, 0.06], [-0.72, 0.06]], 0.12); poly(g, [[0, -0.36], [0.92, 0.72], [-0.92, 0.72]], 0.12); line(g, 0.3, [[0, 0.8], [0, 1.02]]); },
    snow: g => { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); line(g, 0.13, [[0, 0], [0, -1.16]]); line(g, 0.11, [[-0.3, -1.0], [0, -0.72], [0.3, -1.0]]); line(g, 0.1, [[-0.2, -0.58], [0, -0.4], [0.2, -0.58]]); g.restore(); } },
    gift: g => { g.fillRect(-0.98, -0.42, 1.96, 0.42); g.fillRect(-0.84, 0.09, 1.68, 0.86); wire(g, 'M0-.48C-.2-1.1-.86-1.02-.62-.62Q-.4-.42 0-.48C.2-1.1.86-1.02.62-.62Q.4-.42 0-.48', 0.13); cut(g, () => { g.fillRect(-0.17, -0.5, 0.07, 1.6); g.fillRect(0.1, -0.5, 0.07, 1.6); }); },
    crown: g => { poly(g, [[-0.86, 0.36], [-1.02, -0.6], [-0.46, -0.1], [0, -0.92], [0.46, -0.1], [1.02, -0.6], [0.86, 0.36]], 0.12); line(g, 0.2, [[-0.8, 0.72], [0.8, 0.72]]); },
    cup: g => { path(g, 'M-.86-.2L.5-.2L.46.38Q.4.92-.18.92Q-.76.92-.82.38Z', 0.1); wire(g, 'M.56.0C1.14-.12 1.1.62.42.56', 0.14); wire(g, 'M-.46-.54Q-.62-.74-.46-.9Q-.3-1.06-.46-1.24M.04-.54Q-.12-.74.04-.9Q.2-1.06.04-1.24', 0.11); },
    plane: g => { path(g, 'M0-1.24Q.17-1.02.17-.5L1.2.26L1.2.5L.17.2L.12.78L.44 1.04L.44 1.2L0 1.08L-.44 1.2L-.44 1.04L-.12.78L-.17.2L-1.2.5L-1.2.26L-.17-.5Q-.17-1.02 0-1.24Z', 0.09); },
    note: g => { oval(g, -0.52, 0.72, 0.34, 0.26, -0.3); oval(g, 0.62, 0.5, 0.34, 0.26, -0.3); line(g, 0.14, [[-0.25, 0.66], [-0.25, -0.76], [0.89, -1.0], [0.89, 0.42]]); poly(g, [[-0.25, -0.82], [0.89, -1.06], [0.89, -0.66], [-0.25, -0.42]], 0.08); },
    bulb: g => { path(g, 'M-.34.5C-.36.2-.78.0-.78-.46C-.78-1.5.78-1.5.78-.46C.78.0.36.2.34.5Z', 0.08); line(g, 0.15, [[-0.28, 0.76], [0.28, 0.76]]); line(g, 0.15, [[-0.18, 1.02], [0.18, 1.02]]); cut(g, () => wire(g, 'M-.14.56L-.24-.1L0 .06L.24-.1L.14.56', 0.07)); },
    book: g => { path(g, 'M-.05-.52C-.4-.84-.86-.8-1.16-.68L-1.16.62C-.86.5-.4.48-.05.8Z', 0.08); path(g, 'M.05-.52C.4-.84.86-.8 1.16-.68L1.16.62C.86.5.4.48.05.8Z', 0.08); cut(g, () => wire(g, 'M-.9-.36Q-.6-.42-.32-.26M-.9.04Q-.6-.02-.32.14M.9-.36Q.6-.42.32-.26M.9.04Q.6-.02.32.14', 0.07)); },
    eye: g => { path(g, 'M-1.22 0C-.6-.92.6-.92 1.22 0C.6.92-.6.92-1.22 0Z', 0.06); cut(g, () => disc(g, 0, 0, 0.5)); disc(g, 0, 0, 0.36); cut(g, () => disc(g, 0.12, -0.12, 0.1)); },
    bubble: g => { path(g, 'M-.76-.84L.76-.84Q1.1-.84 1.1-.5L1.1.2Q1.1.54.76.54L-.1.54L-.56 1.02L-.52.54L-.76.54Q-1.1.54-1.1.2L-1.1-.5Q-1.1-.84-.76-.84Z', 0.06); cut(g, () => { for (const x of [-0.5, 0, 0.5]) disc(g, x, -0.15, 0.13); }); },
    glass: g => { path(g, 'M-.66-.92L.66-.92C.66-.34.1-.2.1 0C.1.2.66.34.66.92L-.66.92C-.66.34-.1.2-.1 0C-.1-.2-.66-.34-.66-.92Z', 0.06); line(g, 0.17, [[-0.82, -1.12], [0.82, -1.12]]); line(g, 0.17, [[-0.82, 1.12], [0.82, 1.12]]); cut(g, () => poly(g, [[-0.4, -0.78], [0.4, -0.78], [0.32, -0.54], [-0.32, -0.54]])); },
    gem: g => { poly(g, [[-0.6, -0.76], [0.6, -0.76], [1.08, -0.2], [0, 1.02], [-1.08, -0.2]], 0.08); cut(g, () => { wire(g, 'M-1.1-.2L1.1-.2M-.42-.2L0 .9L.42-.2L0-.76L-.42-.2', 0.055); }); },
    ring: g => { disc(g, 0, 0, 1.06); cut(g, () => disc(g, 0, 0, 0.5)); },
    planet: g => { g.rotate(-0.36); g.lineWidth = 0.13; g.beginPath(); g.ellipse(0, 0.02, 1.36, 0.38, 0, 0, TAU); g.stroke(); cut(g, () => { g.beginPath(); g.arc(0, 0, 0.82, Math.PI, TAU); g.lineTo(0.82, 0.06); g.lineTo(-0.82, 0.06); g.fill(); }); g.save(); g.beginPath(); g.rect(-2, -2, 4, 2.04); g.clip(); disc(g, 0, 0, 0.74); g.restore(); disc(g, 0, 0, 0.74); cut(g, () => { g.lineWidth = 0.27; g.beginPath(); g.ellipse(0, 0.02, 1.36, 0.38, 0, 0.3, Math.PI - 0.3); g.stroke(); }); g.lineWidth = 0.13; g.beginPath(); g.ellipse(0, 0.02, 1.36, 0.38, 0, 0, Math.PI); g.stroke(); },
    gear: g => { disc(g, 0, 0, 0.82); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); poly(g, [[-0.17, -0.7], [-0.12, -1.08], [0.12, -1.08], [0.17, -0.7]], 0.1); g.restore(); } cut(g, () => disc(g, 0, 0, 0.36)); },
    spiral: g => { g.lineWidth = 0.19; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 130; i++) { const a = i / 130 * TAU * 2.6, q = 0.05 + 1.08 * i / 130; if (i) g.lineTo(Math.cos(a) * q, Math.sin(a) * q); else g.moveTo(q, 0); } g.stroke(); },
    endless: g => wire(g, 'M0 0C.36-.62 1.18-.7 1.18 0C1.18.7.36.62 0 0C-.36-.62-1.18-.7-1.18 0C-1.18.7-.36.62 0 0Z', 0.27),
    umbrella: g => { path(g, 'M-1.12.02C-1.06-1.34 1.06-1.34 1.12.02Q.9-.2.74.02Q.56-.2.37.02Q.18-.2 0 .02Q-.18-.2-.37.02Q-.56-.2-.74.02Q-.9-.2-1.12.02Z', 0.06); wire(g, 'M0-1.02L0-1.16M0 0L0 .82Q0 1.08.2 1.08Q.4 1.08.4.84', 0.13); },
    apple: g => { path(g, 'M0-.42C-.3-.7-.98-.6-.94.12C-.9.72-.5 1.08-.22 1.0Q0 .92.22 1.0C.5 1.08.9.72.94.12C.98-.6.3-.7 0-.42Z', 0.06); path(g, 'M.08-.62Q.12-1.14.62-1.14Q.58-.64.08-.62Z', 0.04); },
    mushroom: g => { path(g, 'M-1.06.08C-1.06-1.34 1.06-1.34 1.06.08Q0 .34-1.06.08Z', 0.1); path(g, 'M-.32.38Q0 .44.32.38L.4.94Q0 1.12-.4.94Z', 0.08); cut(g, () => { disc(g, -0.42, -0.36, 0.18); disc(g, 0.18, -0.62, 0.14); disc(g, 0.56, -0.2, 0.15); }); },
    paw: g => { path(g, 'M0-.1C.4-.1.74.4.7.68C.64 1.06.3.86 0 .86C-.3.86-.64 1.06-.7.68C-.74.4-.4-.1 0-.1Z', 0.1); for (const [x, y, a] of [[-0.88, -0.1, -0.4], [-0.34, -0.62, -0.12], [0.34, -0.62, 0.12], [0.88, -0.1, 0.4]]) oval(g, x, y, 0.22, 0.31, a); },
    smile: g => { oval(g, -0.42, -0.42, 0.17, 0.27); oval(g, 0.42, -0.42, 0.17, 0.27); wire(g, 'M-.82.22Q0 1.12.82.22', 0.24); },
    sprout: g => { wire(g, 'M0 1.0Q.04.4 0-.04', 0.15); path(g, 'M0-.02C-.9.04-1.06-.44-1.02-.76C-.4-.8 0-.56 0-.02Z', 0.06); path(g, 'M.02.3C.7.36.96-.02.98-.34C.46-.36.06-.16.02.3Z', 0.06); },
    drops: g => { for (let i = 0; i < 9; i++) disc(g, Math.sin(i * TAU / 9) * (i % 2 ? 1.02 : 1.2), Math.cos(i * TAU / 9) * (i % 2 ? 1.02 : 1.2), i % 3 ? 0.17 : 0.25); disc(g, 0, 0, 0.3); },
    puddle: g => { oval(g, 0, 0.72, 1.24, 0.24); oval(g, -0.24, 0.6, 0.6, 0.24); },
    sly: g => { line(g, 0.2, [[-0.74, -0.5], [-0.24, -0.34]]); line(g, 0.2, [[0.74, -0.5], [0.24, -0.34]]); wire(g, 'M-.62.42Q.3.86.86.08', 0.22); },
    square: g => { g.beginPath(); g.rect(-0.66, -0.66, 1.32, 1.32); soft(g, 0.36); },
    triangle: g => { dots(g, 3, i => [i * TAU / 3, 1.0]); g.translate(0, 0.16); soft(g, 0.36); },
    sun: g => { disc(g, 0, 0, 0.62); g.lineWidth = 0.15; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, z = i % 2 ? 1.1 : 1.24; g.beginPath(); g.moveTo(Math.sin(a) * 0.88, Math.cos(a) * 0.88); g.lineTo(Math.sin(a) * z, Math.cos(a) * z); g.stroke(); } },
    moon: g => { disc(g, -0.05, 0, 1.02); g.globalCompositeOperation = 'destination-out'; disc(g, 0.44, -0.2, 0.84); },
    star: g => { dots(g, 10, i => [i * TAU / 10, i % 2 ? 0.5 : 1.12]); soft(g, 0.16); },
    heart: g => { g.beginPath(); g.moveTo(0, 0.92); g.bezierCurveTo(-1.5, -0.1, -0.95, -1.15, 0, -0.52); g.bezierCurveTo(0.95, -1.15, 1.5, -0.1, 0, 0.92); g.closePath(); soft(g, 0.14); },
    drop: g => { g.beginPath(); g.moveTo(0, -1.22); g.bezierCurveTo(0.2, -0.6, 0.8, -0.25, 0.8, 0.32); g.arc(0, 0.32, 0.8, 0, Math.PI); g.bezierCurveTo(-0.8, -0.25, -0.2, -0.6, 0, -1.22); g.closePath(); soft(g, 0.06); },
    cloud: g => { for (const [x, y, r] of [[-0.68, 0.22, 0.44], [-0.22, -0.18, 0.58], [0.42, -0.04, 0.5], [0.78, 0.28, 0.38]]) disc(g, x, y, r); g.beginPath(); g.rect(-0.68, 0.1, 1.46, 0.56); g.fill(); },
    bolt: g => { g.beginPath(); [[0.22, -1.2], [-0.62, 0.16], [-0.06, 0.16], [-0.24, 1.2], [0.62, -0.24], [0.06, -0.24]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); soft(g, 0.13); },
    flower: g => { for (let i = 0; i < 6; i++) disc(g, Math.sin(i * TAU / 6) * 0.6, Math.cos(i * TAU / 6) * 0.6, 0.46); disc(g, 0, 0, 0.6); },
    check: g => { g.lineWidth = 0.4; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(-0.8, 0.08); g.lineTo(-0.24, 0.62); g.lineTo(0.84, -0.58); g.stroke(); },
    house: g => { g.beginPath(); [[0, -1.02], [1, -0.16], [0.7, -0.16], [0.7, 0.8], [-0.7, 0.8], [-0.7, -0.16], [-1, -0.16]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); soft(g, 0.16); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.rect(-0.2, 0.24, 0.4, 0.8); g.fill(); },
    // a thought rolls about
    pebble: g => { dots(g, 90, i => { const a = i * TAU / 90; return [a, 0.94 + 0.09 * Math.sin(a * 2 + 0.6) + 0.06 * Math.sin(a * 3)]; }); g.fill(); },
    // displeasure: the light sinks down and the top is pressed flat, like a brow
    heavy: g => { g.beginPath(); g.moveTo(-0.62, -0.46); g.lineTo(0.62, -0.46); g.bezierCurveTo(1.12, -0.46, 1.2, 0.02, 1.0, 0.36); g.bezierCurveTo(0.74, 0.84, -0.74, 0.84, -1.0, 0.36); g.bezierCurveTo(-1.2, 0.02, -1.12, -0.46, -0.62, -0.46); g.closePath(); soft(g, 0.1); },
    lens: g => { g.scale(1.16, 0.7); disc(g, 0, 0, 1); }
  };
  const word = x => g => { const n = [...x].length; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 100px "Golos Text", Inter, Arial, sans-serif'; const m = g.measureText(x), h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, k = Math.min(2.9 / m.width, (n > 1 ? 1.7 : 2.1) / h); g.scale(k, k); g.fillText(x, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); };
  // the distance to the edge for every point of a drawing (Felzenszwalb and Huttenlocher), the half-covered points at the edge count in part
  function far1(f, at, step, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 0; q < n; q++) d[q] = f[at + q * step];
    for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = (d[q] - d[p] + q * q - p * p) / (q - p) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; const p = v[j]; f[at + q * step] = d[p] + (q - p) * (q - p); }
  }
  const BALL = new Float32Array(GRID * GRID * 2), LAG = new Float32Array(GRID * GRID), drawn = new Map();
  for (let i = 0; i < LAG.length; i++) { const x = ((i % GRID + 0.5) / GRID - 0.5) * SPAN, y = ((Math.floor(i / GRID) + 0.5) / GRID - 0.5) * SPAN; BALL[i * 2] = Math.hypot(x, y) - 1; BALL[i * 2 + 1] = Math.max(0, 1 - x * x - y * y); LAG[i] = 0.5 + 0.25 * Math.sin(x * 1.7 + y * 1.1) + 0.25 * Math.sin(y * 2.1 - x * 0.8 + 1); }
  function shapeOf(name) {
    if (!name) return BALL;
    if (drawn.has(name)) return drawn.get(name);
    // drawn twice as large, so the edge has no steps
    const c = document.createElement('canvas'), n = GRID, N = n * 2; c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.translate(n, n); g.scale(N / SPAN, N / SPAN);
    (FORMS[name] || word(name))(g);
    const a = g.getImageData(0, 0, N, N).data, out = new Float64Array(N * N), inn = new Float64Array(N * N), d = new Float64Array(N), z = new Float64Array(N + 1), v = new Uint16Array(N), res = new Float32Array(n * n * 2);
    for (let i = 0; i < N * N; i++) { const p = a[i * 4 + 3] / 255, e = 0.5 - p; out[i] = p >= 1 ? 0 : p <= 0 ? 1e20 : e > 0 ? e * e : 0; inn[i] = p <= 0 ? 0 : p >= 1 ? 1e20 : e < 0 ? e * e : 0; }
    for (const f of [out, inn]) { for (let x = 0; x < N; x++) far1(f, x, N, N, d, v, z); for (let y = 0; y < N; y++) far1(f, y * N, 1, N, d, v, z); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let q = 0; for (const k of [0, 1, N, N + 1]) { const m = y * 2 * N + x * 2 + k; q += Math.sqrt(out[m]) - Math.sqrt(inn[m]); } res[(y * n + x) * 2] = q / 4 * SPAN / N; }
    // the thickness: like a skin blown up from inside, so there is no crease; for a circle this is a ball. Over-relaxed, a few milliseconds
    const u = new Float32Array(n * n), hh = 4 * (SPAN / n) ** 2, ins = []; let top = 1e-6;
    for (let i = n; i < n * n - n; i++) if (res[i * 2] < 0) ins.push(i);
    for (let t = 0; t < 140; t++) for (const i of ins) u[i] += 1.93 * ((u[i - 1] + u[i + 1] + u[i - n] + u[i + n] + hh) / 4 - u[i]);
    for (const i of ins) top = Math.max(top, u[i]);
    for (let i = 0; i < n * n; i++) res[i * 2 + 1] = Math.max(0, u[i] / top);
    // the steps of the small picture are rubbed out
    for (let k = 0; k < 2; k++) for (const st of [2, n * 2]) { const o = res.slice(); for (let i = st; i < n * n * 2 - st; i += 2) res[i] = (o[i - st] + 2 * o[i] + o[i + st]) / 4; }
    if (drawn.size > 80) drawn.delete(drawn.keys().next().value);
    drawn.set(name, res);
    return res;
  }
  // ---------- how it feels ----------
  // f: the shape. The colours are always those of the teacher. full: a full light also while nobody speaks. live(t): what the body does
  // all the time: q pressed or stretched, x and y in radii, a turned, k size. kick: the push at the beginning
  const wave = (t, f, p = 0) => Math.sin(t * f * TAU + p);
  const hop = t => { const u = t * 1.15 % 1, up = Math.max(0, Math.sin(u * TAU)), down = Math.max(0, -Math.sin(u * TAU)); return { y: 0.2 * up, q: 0.09 * up - 0.13 * down * down }; };
  const FEEL = {
    '': { live: t => ({ q: 0.012 * wave(t, 0.16), k: 1 + 0.008 * wave(t, 0.16, 1) }) },
    listen: { live: t => ({ k: 1.05, a: 0.02 * wave(t, 0.1), q: 0.02 + 0.01 * wave(t, 0.22), y: 0.03 }) },
    think: { f: 'pebble', live: t => ({ a: t * 0.75, k: 0.97 + 0.015 * wave(t, 0.3), x: 0.05 * wave(t, 0.17), y: 0.04 * wave(t, 0.23) }) },
    joy: { full: 1, kick: -3, live: hop },
    sun: { f: 'sun', full: 1, live: t => ({ a: t * 0.16, k: 1.06 + 0.02 * wave(t, 0.35) }) },
    wow: { full: 1, kick: 6, live: t => ({ k: 1.1 + 0.2 * Math.exp(-t * 2.5), q: 0.13 + 0.02 * wave(t, 0.7), y: 0.08 + 0.02 * wave(t, 0.5) }) },
    frown: { f: 'heavy', full: 1, live: t => ({ y: -0.07, x: 0.006 * wave(t, 6.1), k: 1 + 0.02 * wave(t, 0.5), q: 0.02 * wave(t, 0.5) }) },
    angry: { full: 1, spike: 1, kick: 5, live: t => ({ x: 0.012 * wave(t, 9.1) + 0.007 * wave(t, 13.7), y: 0.01 * wave(t, 11.3), k: 0.92 + 0.05 * Math.max(0, wave(t, 1.9)) }), wild: 1 },
    sad: { f: 'drop', full: 1, live: t => ({ y: -0.1 - 0.05 * wave(t, 0.14), q: 0.03 * wave(t, 0.28), k: 0.9, a: 0.04 * wave(t, 0.14, 1) }) },
    love: { f: 'heart', full: 1, live: t => ({ k: 1.05 * beat(t), y: 0.03 * wave(t, 0.25), a: 0.06 * wave(t, 0.2) }) },
    laugh: { full: 1, wild: 1, live: t => { const on = 0.35 + 0.65 * Math.max(0, wave(t, 0.33)); return { q: 0.1 * on * wave(t, 5.2), y: 0.05 * on * Math.abs(wave(t, 2.6)), a: 0.09 * on * wave(t, 1.3), k: 1.03 }; } },
    fear: { full: 1, wild: 1, spike: 0.1, kick: 6, live: t => ({ k: 0.66 + 0.03 * wave(t, 0.7), x: 0.02 * wave(t, 12.3), y: -0.05 + 0.008 * wave(t, 15), q: 0.05 }) },
    shy: { full: 1, live: t => ({ k: 0.76, x: 0.26 + 0.03 * wave(t, 0.3), y: -0.16, a: 0.3, q: -0.09 + 0.02 * wave(t, 0.5) }) },
    proud: { full: 1, kick: 3, live: t => ({ k: Math.min(1.2, 0.95 + t * 0.35) + 0.015 * wave(t, 0.3), y: 0.08, q: 0.05 }) },
    curious: { full: 1, live: t => { const u = Math.floor(t / 1.5) % 2 ? 1 : -1; return { x: 0.2 * u, a: 0.24 * u, q: 0.12, y: 0.06, k: 1.02 }; } },
    bored: { f: 'puddle', live: t => ({ q: 0.05 * wave(t, 0.18), k: 1 }) },
    sly: { f: 'sly', full: 1, live: t => ({ x: 0.12 * Math.round(wave(t, 0.22)), a: 0.05 * wave(t, 0.22), k: 1 }) },
    dance: { full: 1, live: t => { const b = t * 1.9, i = Math.floor(b) % 4, u = b % 1, e = Math.sin(Math.min(1, u * 1.5) * Math.PI); return { x: [0.22, -0.22, 0.12, -0.12][i], a: [0.26, -0.26, 0.5, -0.5][i] * e, y: 0.13 * e, q: 0.12 * e - 0.06 }; } },
    sleep: { f: 'lens', live: t => ({ y: -0.2, q: 0.05 * wave(t, 0.13), k: 0.9 + 0.03 * wave(t, 0.13) }) }
  };
  // how a shape lives, unless it only floats
  const beat = t => { const u = t * 1.1 % 1, p = x => Math.exp(-(((u - x) / 0.055) ** 2)); return 1 + 0.13 * p(0.12) + 0.08 * p(0.34); };
  const blink = t => { const u = t % 3.1; return u > 2.86 ? Math.max(0.07, Math.abs(u - 2.98) / 0.12) : 1; };
  const OWN = {
    heart: t => ({ k: 1.02 * beat(t) }),
    butterfly: t => ({ w: 0.56 + 0.44 * Math.abs(wave(t, 0.85)), y: 0.12 * wave(t, 0.42), x: 0.12 * wave(t, 0.21), a: 0.16 * wave(t, 0.21, 1) }),
    eye: t => ({ h: blink(t), x: 0.09 * Math.round(wave(t, 0.23)), k: 1.04 }),
    smile: t => ({ h: 1, a: 0.07 * wave(t, 0.4), y: 0.04 * Math.abs(wave(t, 0.8)) }),
    cat: t => ({ a: 0.13 * wave(t, 0.25) * Math.abs(wave(t, 0.12)), y: 0.02 * wave(t, 0.5) }),
    fish: t => ({ x: 0.15 * wave(t, 0.2), y: 0.07 * wave(t, 0.33), a: 0.1 * wave(t, 0.9), w: 1 + 0.06 * wave(t, 1.8) }),
    rocket: t => t < 0.9 ? { x: 0.025 * wave(t, 17), y: -0.1, q: -0.05 } : { y: -0.1 + 0.5 * Math.min(1, ((t - 0.9) / 1.1) ** 2) + 0.03 * wave(t, 0.8), x: 0.008 * wave(t, 15), q: 0.05, a: 0.05 * wave(t, 0.3), k: 0.94 },
    ghost: t => ({ x: 0.16 * wave(t, 0.17), y: 0.09 * wave(t, 0.31), a: 0.1 * wave(t, 0.17, 1.4), q: 0.03 * wave(t, 0.62) }),
    snow: t => ({ a: t * 0.35, y: 0.05 * wave(t, 0.2) }), gear: t => ({ a: t * 0.8 }), spiral: t => ({ a: -t * 2.2, k: 1 + 0.03 * wave(t, 0.4) }),
    ring: t => ({ w: 0.3 + 0.75 * Math.abs(Math.cos(t * 1.5)) }), gem: t => ({ w: 0.55 + 0.45 * Math.abs(Math.cos(t * 1.1)), y: 0.03 * wave(t, 0.3) }),
    planet: t => ({ a: 0.09 * wave(t, 0.12), y: 0.03 * wave(t, 0.2) }), plane: t => ({ a: 0.32 * wave(t, 0.16), x: -0.18 * wave(t, 0.16, 0.7), y: 0.06 * wave(t, 0.3) }),
    note: t => ({ y: 0.12 * Math.abs(wave(t, 0.95)), a: 0.13 * wave(t, 0.95) }), cup: t => ({ q: 0.012 * wave(t, 0.4) }), bulb: t => ({ k: 1.03 + 0.03 * wave(t, 0.8), a: 0.05 * wave(t, 0.3) }),
    glass: t => { const u = t % 3.4; return { a: Math.PI * (Math.floor(t / 3.4) + Math.min(1, Math.max(0, (u - 2.5) / 0.8)) ** 2) }; },
    gift: t => { const u = t % 2.2; return u > 1.5 ? { a: 0.09 * wave(u, 5) * (2.2 - u), q: 0.05 } : {}; }, bubble: t => ({ k: 1 + 0.03 * Math.max(0, wave(t, 1.4)), y: 0.02 * wave(t, 0.7) }),
    umbrella: t => ({ a: 0.18 * wave(t, 0.22), y: 0.08 * wave(t, 0.16) }), mushroom: t => ({ q: 0.06 * wave(t, 0.8) }), sprout: t => ({ a: 0.1 * wave(t, 0.35), k: Math.min(1, 0.55 + t * 0.4) }), tree: t => ({ a: 0.03 * wave(t, 0.3) }),
    star: t => ({ a: 0.2 * wave(t, 0.25), k: 1.03 + 0.05 * Math.max(0, wave(t, 1.3)) }), bolt: t => ({ x: 0.014 * wave(t, 13), k: 1.04 }), endless: t => ({ a: 0.12 * wave(t, 0.2), q: 0.05 * wave(t, 0.4) }), paw: t => ({ q: -0.08 * Math.max(0, wave(t, 0.7)), a: 0.08 * wave(t, 0.35) }), crown: t => ({ y: 0.05 + 0.03 * wave(t, 0.3), a: 0.05 * wave(t, 0.2) })
  };
  // one movement and back: yes, no, a wink of the whole body, a small jump
  const MOVE = {
    yes: [0.95, u => ({ y: -0.13 * Math.sin(u * TAU * 2) * (1 - u), q: -0.05 * Math.sin(u * TAU * 2) * (1 - u) })],
    no: [0.95, u => ({ x: 0.17 * Math.sin(u * TAU * 2.5) * (1 - u), a: -0.1 * Math.sin(u * TAU * 2.5) * (1 - u) })],
    blink: [0.42, u => ({ h: 1 - 0.93 * Math.sin(u * Math.PI) ** 2 })],
    flip: [0.95, u => { const e = u * u * (3 - 2 * u); return { a: -TAU * e, y: 0.32 * Math.sin(u * Math.PI), q: 0.06 * Math.sin(u * TAU) }; }],
    spin: [1.1, u => { const e = u * u * (3 - 2 * u); return { w: Math.max(0.08, Math.abs(Math.cos(e * TAU * 1.5))) }; }],
    sneeze: [1.25, u => u < 0.62 ? { k: 1 + 0.16 * (u / 0.62) ** 2, q: 0.13 * (u / 0.62), a: -0.14 * u, y: 0.1 * u } : { k: 1 - 0.2 * Math.exp(-(u - 0.62) * 9), x: 0.09 * wave(u, 9) * Math.exp(-(u - 0.62) * 9), q: -0.22 * Math.exp(-(u - 0.62) * 9) }],
    bow: [1.3, u => ({ a: 0.42 * Math.sin(u * Math.PI) ** 2, y: -0.15 * Math.sin(u * Math.PI) ** 2, q: -0.08 * Math.sin(u * Math.PI) ** 2 })],
    jump: [0.8, u => ({ y: 0.34 * Math.max(0, Math.sin((u - 0.18) / 0.64 * Math.PI)), q: u < 0.18 ? -0.22 * Math.sin(u / 0.18 * Math.PI / 2) : u < 0.82 ? 0.14 * Math.sin((u - 0.18) / 0.64 * Math.PI) : -0.16 * Math.sin((1 - u) / 0.18 * Math.PI) })]
  };
  const NONE = { q: 0, x: 0, y: 0, a: 0, k: 1, w: 1, h: 1 }, MULTI = /^[kwh]$/;
  // small stories: one shape becomes the next one
  const TALES = {
    count: [['3', '2', '1', 'go!'], 0.95], bloom: [['drop', 'sprout', 'flower', 'butterfly'], 1.5], weather: [['sun', 'cloud', 'bolt', 'umbrella', 'sun'], 1.35], night: [['sun', 'moon', 'star', 'sleep'], 1.6],
    idea: [['think', 'gear', 'bulb', 'wow'], 1.4], trip: [['house', 'plane', 'cloud', 'planet', 'rocket'], 1.5], burst: [['drops'], 0.62], winter: [['snow', 'tree', 'gift', 'love'], 1.5], abc: [['A', 'B', 'C', 'smile'], 0.95]
  };
  const FRAG = `#version 300 es
precision highp float;
#define LIM ${(SPAN / 2 - 0.02).toFixed(3)}
#define SPAN ${SPAN.toFixed(3)}
#define GRD ${GRID.toFixed(1)}
uniform vec2 R;uniform vec4 K,V,M;uniform vec2 G;uniform float T,W,LV,RG,HR,TH,DK,U;uniform vec3 A,B,C,D,F,Q[4];uniform highp sampler2D N,S;out vec4 o_;
vec3 flow(vec2 k,float i){k=clamp(k,0.,1.)*${SIDE - 1}.+.5;return texture(N,vec2(k.x+i*${SIDE}.,k.y)/vec2(${SIDE * 3}.,${SIDE}.)).rgb*2.-1.;}
float top(vec3 c){return max(c.r,max(c.g,c.b));}
// on a light page the horizon has deeper colours: it is thin, and white swallows it
vec3 hue(vec3 a,vec3 b,vec3 c,vec3 e,vec3 m){vec3 h=mix(mix(mix(c,b,m.x),e,m.y),a,m.z);return DK<.5?mix(h,h*h*1.05,.55*G.y):h;}
void main(){
 // K: the middle, the radius and how much of the ball itself is seen; G: how far the light reaches, and 1 when it is a horizon
 vec2 f=gl_FragCoord.xy,p=f-K.xy;
 float l0=length(p),r=l0,rad=K.z;vec3 nv=vec3(0.,0.,1.);
 if(G.y<.999){
  // V: how the body is pressed, turned and grown. M: how much it is another shape than a ball, how its edge trembles with a voice, how much
  // it is a body in the light and not only a light, and how long its thorns are
  vec2 q=vec2(V.x*p.x+V.y*p.y,V.z*p.x+V.w*p.y)/rad;float lq=length(q),e=lq-1.,hi=1.-min(lq*lq,1.);vec2 gr=q;
  if(M.x>.0){
   vec2 k=clamp(q,-LIM,LIM),h=vec2(SPAN/GRD,0.);vec2 uv=vec2(.5+k.x/SPAN,.5-k.y/SPAN);vec2 a=texture(S,uv).rg;
   e=a.r+length(q-k);hi=a.g*smoothstep(-.005,.075,-e)+max(0.,-e)*.15;h/=SPAN;
   gr=-vec2(texture(S,uv+h.xy).g-texture(S,uv-h.xy).g,texture(S,uv-h.yx).g-texture(S,uv+h.yx).g)*GRD/SPAN*.25;
  }
  if(M.w>.002){
   // thorns of a liquid in a magnet: each has its own height, and it changes
   float a=atan(q.y,q.x),h=pow(1.-abs(sin(a*7.5+.35*sin(a*2.+T*.9))),1.7)*(.62+.38*sin(a*3.-T*2.6)*sin(a*2.+T*1.7))+.10*sin(a*4.+T*3.1),k=1.+M.w*.42*h;
   e-=k-1.;hi=mix(hi,1.-min(lq*lq/k/k,1.),min(1.,M.w*1.6));
   float da=.02,h2=pow(1.-abs(sin((a+da)*7.5+.35*sin((a+da)*2.+T*.9))),1.7);gr+=vec2(-q.y,q.x)/max(lq,.1)*clamp((h-h2)/da*.10,-1.,1.)*M.w*smoothstep(.45,1.,lq);
  }
  if(M.y>.0005)e-=M.y*flow(clamp(q,-1.,1.)*.5+.5,2.).x*smoothstep(-.7,.0,e);
  // back from the turned shape to the page: the light always comes from the same side
  vec2 w=vec2(V.x*gr.x+V.z*gr.y,V.y*gr.x+V.w*gr.y);nv=normalize(vec3(w,sqrt(max(hi,.0))+.06));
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
  float z=mix(sqrt(max(0.,1.-min(d,1.)*min(d,1.))),nv.z,M.z);vec2 s=p/rad,v=s*mix(1.05,.72,z);vec3 n=flow(v/2.2+.5,1.);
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
  if(DK>.5){
   y=c_*(.24+.30*tp)+mix(c_,b_,.55)*in2*(.62+.5*LV)+mix(b_,e_,.35)*bk*(.34+.85*fr)+mix(b_,a_,.30+.5*up)*fr*(.62+.35*LV);
   y+=a_*pow(1.-nz,4.5)*.55+mix(a_,vec3(1.),.5)*sp*.38;
  }else{
   // on a light page a clear stone: white where the light comes in, full colour where it gathers
   vec3 w=mix(vec3(1.),a_,.40);y=mix(w,b_,clamp(.10+.30*in2+.62*bk+.55*fr-.16*tp,0.,1.));y=mix(y,mix(c_,b_,.25),clamp(1.3*fr*(.40+.9*bk)+.22*bk,0.,.92));
   y=mix(y,vec3(1.),sp*.75);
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
      this.max = o.max || 1.9e6;
      this.skip = !!o.half;
      this.slow = 0;
      this.n = 0;
      this.col = colors.slice(0, 4).map(rgb);
      this.want = this.col;
      // the body: its shape now, the one it goes to, and how it moves
      this.feel = ''; this.form = { from: BALL, to: BALL, now: new Float32Array(BALL), q: 1, ball: true, fresh: false };
      this.body = { ...NONE }; this.push = { q: 0, v: 0 }; this.since = 0; this.act = null; this.wob = this.vol = this.spike = 0;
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
      this.sh = new Shaders(gl, [[VERT, FLOW, ['R', 'X', 'U', 'T', 'W']], [VERT, FRAG, ['R', 'K', 'G', 'U', 'T', 'W', 'LV', 'RG', 'HR', 'TH', 'DK', 'F', 'A', 'B', 'C', 'D', 'Q', 'N', 'S', 'M', 'V']]]);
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
      // the shape, on a place of its own
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, GRID, GRID, 0, gl.RG, gl.FLOAT, this.form.now);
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
    // How it feels, or what it is: a name of FEEL, of FORMS, or up to four letters. sec: then it is a ball again. Nothing: a ball at once
    mood(name = '', sec = 0, on = false) {
      if (!on) clearTimeout(this.next);
      clearTimeout(this.back);
      if (sec) this.back = setTimeout(() => this.mood(), sec * 1000);
      name = String(name || '');
      if (MOVE[name]) { if (!calm()) this.act = { f: MOVE[name], t: 0 }; return this.start(); }
      if (TALES[name]) {
        const [list, wait] = TALES[name], go = i => { if (!this.ok) return; this.mood(list[i] || '', 0, true); if (i < list.length) this.next = setTimeout(() => go(i + 1), wait * 1000); };
        return go(0);
      }
      if (!FEEL[name] && !FORMS[name]) name = [...name.trim()].slice(0, 4).join('');
      if (name === this.feel) return;
      const f = FEEL[name], o = this.form, to = shapeOf(f ? f.f : name);
      this.feel = name; this.since = 0;
      if (o.to !== to) { o.from = new Float32Array(o.now); o.to = to; o.q = calm() ? 0.999 : 0; }
      if (!calm()) this.push.v += f && f.kick || (name ? -2.6 : 2);
      this.start();
    }
    // the shape flows, not everywhere at once; then what the body does, and the push it was given, dies away like in something soft
    alive(d) {
      const o = this.form, f = FEEL[this.feel] || {}, b = this.body, p = this.push;
      if (o.q < 1) {
        o.q = Math.min(1, o.q + d / 0.75);
        const { from, to, now } = o, q = o.q * 1.45;
        for (let i = 0, j = 0; j < now.length; i++, j += 2) { const u = Math.max(0, Math.min(1, q - 0.45 * LAG[i])), e = u * u * (3 - 2 * u); now[j] = from[j] + (to[j] - from[j]) * e; now[j + 1] = from[j + 1] + (to[j + 1] - from[j + 1]) * e; }
        o.fresh = true; o.ball = o.q === 1 && to === BALL;
      }
      const kv = calm() ? 1 : 1 - Math.exp(-d * 6);
      this.vol += ((this.feel && (!FEEL[this.feel] || f.full) ? 1 : 0) - this.vol) * kv;
      this.spike += ((f.spike || 0) - this.spike) * kv;
      if (calm()) { Object.assign(b, NONE); return; }
      this.since += d;
      for (let left = d; left > 0; left -= 0.012) { const h = Math.min(0.012, left); p.v += (-190 * p.q - 11 * p.v) * h; p.q += p.v * h; }
      const w = { ...NONE, ...(f.live || OWN[this.feel] || (this.feel ? t => ({ a: 0.03 * wave(t, 0.2), k: 1.04 + 0.012 * wave(t, 0.3), y: 0.02 * wave(t, 0.24) }) : FEEL[''].live))(this.since) }, k = 1 - Math.exp(-d * (f.wild ? 60 : 12));
      if (this.act) { const a = this.act, u = Math.min(1, (a.t += d) / a.f[0]), x = a.f[1](u); for (const n in x) if (MULTI.test(n)) w[n] *= x[n]; else w[n] += x[n]; if (u === 1) { this.act = null; if (Math.abs(b.a) > Math.PI) b.a -= Math.round(b.a / TAU) * TAU; } }
      // what turns goes back the short way
      if (Math.abs(w.a - b.a) > Math.PI) b.a += Math.round((w.a - b.a) / TAU) * TAU;
      for (const n in NONE) b[n] += (w[n] - b[n]) * (this.act && n !== 'x' || n === 'w' || n === 'h' ? Math.max(k, 1 - Math.exp(-d * 45)) : k);
      this.wob += ((this.mode === 'talk' ? 0.2 * this.v.lv : this.mode === 'hear' ? 0.09 * this.v.hr : 0) - this.wob) * k;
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
    // sixty pictures a second are enough on any screen, and half of that while nobody speaks: the device stays cool
    early(now) { const d = now - this.last; return !!this.last && d >= 0 && d < (this.quiet ? 29 : 10); }
    end() { clearTimeout(this.back); clearTimeout(this.next); this.stop(); this.ok = false; window.removeEventListener('resize', this.fresh); if (this.io) this.io.disconnect(); for (const n of ['visibilitychange', 'cover']) document.removeEventListener(n, this.vis); document.removeEventListener('theme', this.lit); const x = this.gl && this.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    frame(now) {
      if (!this.c.isConnected) return this.end();
      // the first picture is the slow one, so it is drawn even before the light comes into sight
      if (!this.ready) { if (!this.prepare()) return; this.draw(); this.veil = true; const { gl } = this; unveil(gl, this.c, () => { this.veil = false; this.last = 0; if (this.ok && !this.gone && gl === this.gl) this.draw(); }); }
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
      this.alive(d);
      const full = (FEEL[this.feel] || { full: 1 }).full;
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
      this.quiet = !this.from && !/^(?:talk|hear)$/.test(this.mode) && v.lv + v.fl < 0.01 && this.age >= SEEN && !this.act && this.form.q === 1 && Math.abs(this.push.v) < 0.02 && !/^(?:joy|angry|wow|laugh|fear|dance|butterfly|spiral|gear|ring|gem|fish|note|rocket|bolt|eye)$/.test(this.feel) && Math.abs((full ? 0 : m[1]) - v.rg) + Math.abs(m[2] - v.th) + Math.abs(m[3] - v.hr) < 0.02;
    }
    draw() {
      const { gl, v, c, flow, look } = this, u = look.u;
      // asked when it could have changed, and once in a second to be sure: to ask on every frame would make the browser lay the page each time
      if (!this.cw || !(this.k = (this.k || 0) + 1 & 63)) { this.cw = c.clientWidth; this.ch = c.clientHeight; }
      const { cw, ch } = this, k = Math.min(this.scale, Math.sqrt(this.max / Math.max(1, cw * ch))), w = Math.max(2, Math.round(cw * k)), h = Math.max(2, Math.round(ch * k));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const m = Math.min(cw, ch) / 2, at = this.at || { x: cw / 2, y: ch / 2, r: m * 0.7, g: m * 0.3, b: 1, h: 0 }, q = w / Math.max(1, cw);
      const far = (this.at ? 210 : m * 1.4) * q;
      if (this.form.fresh) { this.form.fresh = false; gl.activeTexture(gl.TEXTURE1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, GRID, GRID, gl.RG, gl.FLOAT, this.form.now); gl.activeTexture(gl.TEXTURE0); }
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
      const b = this.body, fl = 1 - at.h, sy = Math.max(0.5, 1 + (b.q + this.push.q) * fl), z = 1 + (b.k - 1) * fl, sx = z / Math.sqrt(sy) * (1 + (b.w - 1) * fl), zy = z * sy * (1 + (b.h - 1) * fl), ca = Math.cos(b.a), sa = Math.sin(b.a);
      gl.uniform4f(u.V, ca / sx, sa / zy, -sa / sx, ca / zy);
      gl.uniform4f(u.M, this.form.ball ? 0 : 1, this.wob * (1 - this.spike), this.vol, this.spike);
      gl.uniform1i(u.S, 1);
      gl.uniform4f(u.K, (at.x + b.x * at.r * fl) * q, h - (at.y - b.y * at.r * fl) * q, at.r * (1 + (0.035 * v.lv + 0.02 * v.hr) * (1 - at.h)) * q, at.b);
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
  Orb.feels = Object.keys(FEEL).filter(Boolean); Orb.forms = Object.keys(FORMS); Orb.moves = Object.keys(MOVE); Orb.tales = Object.keys(TALES);
  window.Orb = Orb;
})();
