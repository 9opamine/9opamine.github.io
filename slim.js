// The voice between the page and our server, packed. As the teacher sends it, it takes 512 thousand bits a second: more than a weak mobile
// line gives, and some hundred megabytes for a lesson. Here every sample is foretold from the sixteen before it and only the difference goes
// along, rounded to a step that follows the loudness. The error has the shape of the voice itself and lies under it, where nobody hears it.
// Each piece can be read without the others. The server has this file, too (server/build.py): both sides must do the same sums in the same order.
const Slim = (() => {
  const ORD = 16, N = 320, BITS = [6, 6, 5, 5, 5, 5, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
  const STEPS = [1, 2, 3, 4, 5, 6, 7, 8, 10, 13, 17, 23, 31, 41, 54, 72, 96, 127, 169, 225, 300, 398, 530, 705, 937, 1246, 1658, 2205, 2932, 3900, 5187, 6899];
  // a filter is kept as sixteen places on a curve that is dense near one, where a small difference is heard
  const CURVE = BITS.map(b => { const h = 1 << (b - 1); return Array.from({ length: 2 * h }, (_, q) => { const t = (q - h + 0.5) / h; return 0.995 * t * (3 - t * t) / 2; }); });
  const weights = ks => { const a = new Float64Array(ORD), b = new Float64Array(ORD); for (let i = 0; i < ORD; i++) { b.set(a); a[i] = ks[i]; for (let j = 0; j < i; j++) a[j] = b[j] - ks[i] * b[i - 1 - j]; } return a; };
  const cap = v => v > 32767 ? 32767 : v < -32768 ? -32768 : v, fold = v => v < 0 ? -2 * v - 1 : 2 * v;
  class Bits {
    constructor(u) { this.u = u || new Uint8Array(2048); this.n = 0; }
    put(v, b) {
      if (this.n + b > this.u.length * 8) { const u = new Uint8Array(this.u.length * 2); u.set(this.u); this.u = u; }
      for (let i = b - 1; i >= 0; i--, this.n++) if (v >> i & 1) this.u[this.n >> 3] |= 128 >> (this.n & 7);
    }
    get(b) { let v = 0; for (; b; b--, this.n++) v = v << 1 | this.u[this.n >> 3] >> (7 - (this.n & 7)) & 1; return v; }
  }
  // how many samples there are in a piece
  const count = u => u.length > 2 ? u[0] << 16 | u[1] << 8 | u[2] : 0;
  // fine: 2.5 cannot be told from the voice itself, 1 is for a line that hardly holds
  const pack = (x, fine = 2.5) => {
    // out: what the other side will have; off: how far that is from the voice
    const n = x.length, o = new Bits(), out = new Float64Array(n + ORD), off = new Float64Array(n + ORD), w = new Float64Array(2 * N), R = new Float64Array(ORD + 1), c = new Float64Array(ORD), b = new Float64Array(ORD), e = new Int32Array(N);
    o.put(n, 24);
    for (let a = 0; a < n; a += N) {
      const z = Math.min(n, a + N), lo = Math.max(0, a - N / 2), m = Math.min(n, z + N / 2) - lo;
      let quiet = true;
      for (let i = a; i < z && quiet; i++) quiet = x[i] < 16 && x[i] > -16;
      if (quiet) { o.put(0, 1); for (let i = a; i < z; i++) off[i + ORD] = -x[i]; continue; }
      for (let i = 0; i < m; i++) w[i] = x[lo + i] * Math.sin(Math.PI * (i + 0.5) / m);
      for (let j = 0; j <= ORD; j++) { let s = 0; for (let i = j; i < m; i++) s += w[i] * w[i - j]; R[j] = s; }
      // the filter that foretells best; noise: what the rounding adds to the samples it will have to work with
      let at = null;
      const solve = noise => {
        let E = R[0] * 1.0005 + noise * m / 2 + 1;
        c.fill(0); at = [];
        for (let i = 0; i < ORD; i++) {
          let s = R[i + 1], q = 0;
          for (let j = 0; j < i; j++) s -= c[j] * R[i - j];
          const k = s / E, C = CURVE[i];
          b.set(c); c[i] = k; for (let j = 0; j < i; j++) c[j] = b[j] - k * b[i - 1 - j];
          E *= 1 - k * k;
          for (let j = 1; j < C.length; j++) if (Math.abs(C[j] - k) < Math.abs(C[q] - k)) q = j;
          at.push(q);
        }
        return Math.sqrt(E / m * 2);
      };
      const want = Math.max(5, solve(0) / (1.35 * fine));
      let step = 0, cost = 1e9, k = 0;
      while (step < 31 && STEPS[step + 1] <= want) step++;
      const S = STEPS[step], lim = 6 * S;
      solve(S * S / 12);
      const A = weights(at.map((q, i) => CURVE[i][q])), F = A.map((v, j) => v * 0.8 ** (j + 1));
      for (let i = a; i < z; i++) {
        let p = 0, f = 0;
        for (let j = 0; j < ORD; j++) { p += A[j] * out[i + ORD - 1 - j]; f += F[j] * off[i + ORD - 1 - j]; }
        const v = Math.round((x[i] + (f > lim ? lim : f < -lim ? -lim : f) - p) / S);
        e[i - a] = v; out[i + ORD] = cap(Math.round(p + v * S)); off[i + ORD] = out[i + ORD] - x[i];
      }
      // small numbers take few bits: k of them as they are, the rest as a row of ones
      for (let t = 0; t < 8; t++) { let s = 0; for (let i = 0; i < z - a; i++) { const h = fold(e[i]) >> t; s += h > 19 ? 40 : h + 1 + t; } if (s < cost) { cost = s; k = t; } }
      o.put(1, 1); o.put(step, 5); at.forEach((q, i) => o.put(q, BITS[i])); o.put(k, 3);
      for (let i = 0; i < z - a; i++) { const u = fold(e[i]), h = u >> k; if (h > 19) { o.put(0xfffff, 20); o.put(u, 20); } else { o.put((1 << h + 1) - 2, h + 1); if (k) o.put(u & (1 << k) - 1, k); } }
    }
    return o.u.slice(0, o.n + 7 >> 3);
  };
  const open = u => {
    const n = count(u), o = new Bits(u), out = new Float64Array(n + ORD), x = new Int16Array(n);
    o.n = 24;
    for (let a = 0; a < n; a += N) {
      if (!o.get(1)) continue;
      const S = STEPS[o.get(5)], A = weights(BITS.map((b, i) => CURVE[i][o.get(b)])), k = o.get(3), z = Math.min(n, a + N);
      for (let i = a; i < z; i++) {
        let p = 0, h = 0;
        for (let j = 0; j < ORD; j++) p += A[j] * out[i + ORD - 1 - j];
        while (h < 20 && o.get(1)) h++;
        const w = h > 19 ? o.get(20) : h << k | o.get(k);
        x[i] = out[i + ORD] = cap(Math.round(p + (w & 1 ? -(w + 1) / 2 : w / 2) * S));
      }
    }
    return x;
  };
  return { pack, open, count };
})();
