'use strict';
// A little work for every letter and for the first lesson of a guest. Whoever asks for one pays with a fraction of a second of
// counting: for one person it is nothing, for a flood it is a lot. See count in wire.js
const Toil = (() => {
  const K = [], H = [], fr = x => (x - Math.floor(x)) * 4294967296 | 0;
  for (let n = 2; K.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H.length < 8) H.push(fr(Math.sqrt(n))); K.push(fr(Math.cbrt(n))); } }
  const w = new Int32Array(64), k = Int32Array.from(K);
  // one block of SHA-256 over the state h
  const block = (h, m, o) => {
    for (let i = 0; i < 16; i++) w[i] = m[o + i * 4] << 24 | m[o + i * 4 + 1] << 16 | m[o + i * 4 + 2] << 8 | m[o + i * 4 + 3];
    for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + w[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10) | 0; }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], q = h[7];
    for (let i = 0; i < 64; i++) {
      const t = q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + (e & f ^ ~e & g) + k[i] + w[i] | 0, u = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & b ^ a & c ^ b & c) | 0;
      q = g; g = f; f = e; e = d + t | 0; d = c; c = b; b = a; a = t + u | 0;
    }
    h[0] = h[0] + a | 0; h[1] = h[1] + b | 0; h[2] = h[2] + c | 0; h[3] = h[3] + d | 0; h[4] = h[4] + e | 0; h[5] = h[5] + f | 0; h[6] = h[6] + g | 0; h[7] = h[7] + q | 0;
  };
  const en = new TextEncoder();
  return {
    // the number after which the hash of the text begins with this many zero bits; in small pieces, so nothing stops moving
    find(text, bits, signal) {
      const pre = en.encode(text), whole = pre.length >> 6 << 6, base = Int32Array.from(H), rest = pre.subarray(whole), m = new Uint8Array(192), h = new Int32Array(8);
      for (let o = 0; o < whole; o += 64) block(base, pre, o);
      let n = Math.floor(Math.random() * 1e6);
      return new Promise((ok, no) => {
        const go = () => {
          if (signal && signal.aborted) return no(new Error('old'));
          const end = performance.now() + 7;
          do {
            for (let r = 0; r < 60; r++) {
              const s = (n++).toString(36), len = rest.length + s.length, most = len + 9 > 64 ? len + 9 > 128 ? 192 : 128 : 64, all = (pre.length + s.length) * 8;
              m.fill(0); m.set(rest);
              for (let i = 0; i < s.length; i++) m[rest.length + i] = s.charCodeAt(i);
              m[len] = 128; m[most - 1] = all & 255; m[most - 2] = all >> 8 & 255; m[most - 3] = all >> 16 & 255;
              h.set(base);
              for (let o = 0; o < most; o += 64) block(h, m, o);
              if (Math.clz32(h[0]) >= bits) return ok(s);
            }
          } while (performance.now() < end);
          setTimeout(go, 0);
        };
        go();
      });
    }
  };
})();
