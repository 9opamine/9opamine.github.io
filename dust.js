'use strict';
// A panel that falls to dust, the way a deleted message does in Telegram. Its picture is cut into grains; a wave goes over them from
// the left to the right, and every grain it has reached flies off, is carried up, grows small and goes out. Until then the grains
// lie so close that the picture is whole, so nobody sees the panel being replaced.
//   Dust.prepare()       the graphics card gets ready while there is time
//   Dust.blow([a, …])    the elements fall to dust as one picture, the first of them is the whole panel; false when that cannot be done
(() => {
  const VERT = `#version 300 es
precision highp float;precision highp int;
uniform vec4 R;uniform vec2 V;uniform ivec2 N;uniform float G,T,D;
flat out vec2 c;flat out vec3 g;
uvec4 rnd(uvec4 v){v=v*1664525u+1013904223u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;v^=v>>16u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;return v;}
void main(){
 int i=gl_VertexID;ivec2 q=ivec2(i%N.x,i/N.x);
 vec4 r=vec4(rnd(uvec4(uint(q.x),uint(q.y),7u,uint(i)))>>8u)/16777216.;
 vec2 p=(vec2(q)+.5)*G;
 // the wave reaches the right edge after .72 s; a ragged front, not a straight one
 float t=max(0.,T-p.x/R.z*.72-r.x*.16-.05*sin(p.y*.045+p.x*.01)),life=.75+r.y*.75,a=min(t/life,1.);
 float w=6.2831853*r.z,s=(26.+58.*r.w)*D;
 vec2 d=vec2(cos(w),sin(w))*s*(1.-exp(-t*2.1))/1.25+vec2(26.*D*t*t,-74.*D*t*t);
 // the air between them turns a little
 float k=min(t*1.6,1.);
 d+=k*vec2(sin(p.y*.031/D+t*2.3+r.x*1.6),cos(p.x*.027/D+t*1.9+r.y*1.6))*11.*D*t;
 vec2 z=(R.xy+p+d)/V;
 gl_Position=vec4(z.x*2.-1.,1.-z.y*2.,0.,1.);
 gl_PointSize=G*mix(1.,.34+.3*r.w,smoothstep(0.,.55,a));
 c=vec2(q);g=vec3(step(1e-4,t),1.-smoothstep(.42,1.,a),smoothstep(0.,.4,a));
}`, FRAG = `#version 300 es
precision highp float;
flat in vec2 c;flat in vec3 g;uniform vec4 R;uniform float G,L;uniform sampler2D pic;out vec4 o;
void main(){
 vec2 q=gl_PointCoord;
 vec4 x=g.x>0.?textureLod(pic,(c+.5)*G/R.zw,0.):texelFetch(pic,ivec2(c*G+floor(q*G)),0);
 if(g.x>0.){x+=(1.-x.a)*L*g.z*step(.004,x.a)*vec4(1.);x*=g.y*mix(1.,1.-smoothstep(.30,.5,length(q-.5)),g.z);}
 o=x;
}`;

  // ---------- the picture of a panel: its grounds, words, marks and balls, drawn by hand as they stand on the screen ----------
  const shape = e => {
    const n = k => +e.getAttribute(k) || 0, p = new Path2D(e.tagName === 'path' ? e.getAttribute('d') : undefined);
    if (e.tagName === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, 7);
    else if (e.tagName === 'ellipse') p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 7);
    else if (e.tagName === 'line') { p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); }
    else if (e.tagName === 'rect') p.roundRect(n('x'), n('y'), n('width'), n('height'), n('rx') || n('ry'));
    else if (/^poly/.test(e.tagName)) { const a = e.getAttribute('points').trim().split(/[\s,]+/).map(Number); for (let i = 0; i < a.length; i += 2) p[i ? 'lineTo' : 'moveTo'](a[i], a[i + 1]); if (e.tagName === 'polygon') p.closePath(); }
    return p;
  };
  function draw(g, el) {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    if (!r.width || !r.height || s.visibility === 'hidden' || s.opacity === '0') return;
    if (el.tagName === 'svg') {
      const v = el.viewBox.baseVal, k = Math.min(r.width / v.width, r.height / v.height);
      g.save();
      g.translate(r.left + (r.width - v.width * k) / 2, r.top + (r.height - v.height * k) / 2); g.scale(k, k); g.translate(-v.x, -v.y);
      g.lineCap = g.lineJoin = 'round';
      for (const e of el.querySelectorAll('path,circle,ellipse,line,rect,polyline,polygon')) {
        const c = getComputedStyle(e), p = shape(e);
        g.globalAlpha = +c.opacity;
        if (c.fill !== 'none') { g.fillStyle = c.fill; g.fill(p); }
        if (c.stroke !== 'none') { g.strokeStyle = c.stroke; g.lineWidth = parseFloat(c.strokeWidth) || 1; g.stroke(p); }
      }
      g.restore();
      return;
    }
    const round = Math.min(parseFloat(s.borderTopLeftRadius) * (/%$/.test(s.borderTopLeftRadius) ? r.width / 100 : 1) || 0, r.width / 2, r.height / 2);
    g.beginPath(); g.roundRect(r.left, r.top, r.width, r.height, round);
    if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { g.fillStyle = s.backgroundColor; g.fill(); }
    // the ball of a teacher: the same slope of light as in the styles
    if (el.matches('.sph')) {
      const a = 155 * Math.PI / 180, x = Math.sin(a), y = -Math.cos(a), l = (Math.abs(x) * r.width + Math.abs(y) * r.height) / 2, mx = r.left + r.width / 2, my = r.top + r.height / 2, h = g.createLinearGradient(mx - x * l, my - y * l, mx + x * l, my + y * l);
      ['--o1', '--o2', '--o3', '--o4'].forEach((k, i) => h.addColorStop([0, 0.42, 0.7, 1][i], s.getPropertyValue(k).trim() || '#888'));
      g.fillStyle = h; g.fill();
    }
    for (const n of el.childNodes) {
      if (n.nodeType === 1) { draw(g, n); continue; }
      if (n.nodeType !== 3 || !n.data.trim()) continue;
      // letter by letter: so the spacing and the line breaks are those of the page
      g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      g.fillStyle = s.color; g.textBaseline = 'alphabetic';
      const m = g.measureText('Hg'), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent, a = document.createRange();
      let i = 0;
      for (const ch of n.data) {
        a.setStart(n, i); a.setEnd(n, i += ch.length);
        const b = a.getBoundingClientRect();
        if (ch.trim() && b.width) g.fillText(ch, b.left, b.top + (b.height - up - down) / 2 + up);
      }
    }
  }

  let kit = null;
  const make = () => {
    const c = document.createElement('canvas'), gl = c.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    return gl ? { c, gl, sh: new Shaders(gl, [[VERT, FRAG, ['R', 'V', 'N', 'G', 'T', 'D', 'L', 'pic']]]) } : null;
  };
  window.Dust = {
    prepare() { if (!kit && !calmMotion()) try { kit = make(); } catch { kit = null; } },
    blow(els) {
      const k = kit; kit = null;
      els = els.filter(Boolean);
      if (!k || !els.length || calmMotion()) return false;
      const { c, gl } = k, D = Math.min(3, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight, r = els[0].getBoundingClientRect(), x = Math.floor(r.left * D), y = Math.floor(r.top * D), w = Math.ceil(r.right * D) - x, h = Math.ceil(r.bottom * D) - y, G = Math.max(2, Math.round(Math.max(1.9, Math.sqrt(r.width * r.height / 42000)) * D));
      let done = null;
      // here there is no more time to wait: a card that is not ready yet is asked all the same
      for (let i = 0; i < 4 && done === null; i++) done = k.sh.get();
      if (!done || w < 8 || h < 8) { const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return false; }
      const p = document.createElement('canvas'), g = p.getContext('2d');
      p.width = w; p.height = h;
      g.setTransform(D, 0, 0, D, -x, -y);
      for (const e of els) draw(g, e);
      c.width = Math.round(W * D); c.height = Math.round(H * D);
      c.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;z-index:95;pointer-events:none`;
      c.setAttribute('aria-hidden', 'true');
      const [{ p: prog, u }] = done, N = [Math.ceil(w / G), Math.ceil(h / G)];
      gl.useProgram(prog);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      gl.viewport(0, 0, c.width, c.height);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform4f(u.R, x, y, w, h); gl.uniform2f(u.V, c.width, c.height); gl.uniform2i(u.N, N[0], N[1]);
      gl.uniform1f(u.G, G); gl.uniform1f(u.D, D); gl.uniform1f(u.L, Theme.now === 'dark' ? 0.3 : 0); gl.uniform1i(u.pic, 0);
      let t = 0, last = 0, n = 0;
      const put = () => { gl.uniform1f(u.T, t); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N[0] * N[1]); };
      put();
      document.body.append(c);
      for (const e of els) e.style.visibility = 'hidden';
      const step = now => {
        // the page that comes takes a long frame or two: the wave does not jump ahead in them
        t += last ? Math.min(n++ < 4 ? 0.034 : 0.12, (now - last) / 1000) : 0; last = now;
        if (t > 2.5 || gl.isContextLost()) { c.remove(); const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); return; }
        put();
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      return true;
    }
  };
})();
