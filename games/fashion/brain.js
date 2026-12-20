// The studio's "brain": a small drawing-recognition network that runs inside the browser.
// Nothing is uploaded and nothing costs money. Weights: DoodleNet (trained on Google's Quick, Draw!),
// from ml5-data-and-models, MIT licence, squeezed here to 8 bits per weight.
const Brain = (() => {
  'use strict';
  const SHAPES = [[3, 3, 1, 16], [3, 3, 16, 16], [3, 3, 16, 32], [3, 3, 32, 32], [3, 3, 32, 64], [3, 3, 64, 64], [576, 512], [512, 345]];
  let W = null, names = null, seen = [], last = null;

  // file: for every layer, [scale f32][bias f32 × out] then, after all of those, the int8 kernels
  function load(buf, list) {
    names = list; let at = 0; const f = new Float32Array(buf, 0, SHAPES.reduce((a, s) => a + 1 + s[s.length - 1], 0)); W = [];
    for (const s of SHAPES) { const out = s[s.length - 1]; W.push({ s, k: f[at], b: f.subarray(at + 1, at + 1 + out) }); at += 1 + out; }
    let byte = at * 4; for (const l of W) { const n = l.s.reduce((a, b) => a * b), q = new Int8Array(buf, byte, n); l.w = new Float32Array(n); for (let i = 0; i < n; i++) l.w[i] = q[i] * l.k; byte += n; }
  }
  function conv(x, n, l) {
    const [, , ci, co] = l.s, y = new Float32Array(n * n * co), w = l.w;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const o = (r * n + c) * co; for (let k = 0; k < co; k++) y[o + k] = l.b[k];
      for (let a = 0; a < 3; a++) { const rr = r + a - 1; if (rr < 0 || rr >= n) continue;
        for (let b = 0; b < 3; b++) { const cc = c + b - 1; if (cc < 0 || cc >= n) continue; const p = (rr * n + cc) * ci, base = (a * 3 + b) * ci * co;
          for (let i = 0; i < ci; i++) { const v = x[p + i]; if (!v) continue; const q = base + i * co; for (let k = 0; k < co; k++) y[o + k] += v * w[q + k]; } } }
      for (let k = 0; k < co; k++) if (y[o + k] < 0) y[o + k] = 0;
    }
    return y;
  }
  function pool(x, n, c) { const m = n >> 1, y = new Float32Array(m * m * c); for (let r = 0; r < m; r++) for (let q = 0; q < m; q++) for (let k = 0; k < c; k++) { const i = (r * 2 * n + q * 2) * c + k; y[(r * m + q) * c + k] = Math.max(x[i], x[i + c], x[i + n * c], x[i + n * c + c]); } return y; }
  function dense(x, l) { const [ni, no] = l.s, y = Float32Array.from(l.b); for (let i = 0; i < ni; i++) { const v = x[i]; if (v) for (let k = 0, q = i * no; k < no; k++) y[k] += v * l.w[q + k]; } return y; }

  // 28×28, ink = 1 → probability per class
  function run(img) {
    let x = pool(conv(conv(img, 28, W[0]), 28, W[1]), 28, 16); x = pool(conv(conv(x, 14, W[2]), 14, W[3]), 14, 32); x = pool(conv(conv(x, 7, W[4]), 7, W[5]), 7, 64);
    const e = dense(x, W[6]).map(Math.tanh); run.e = e; x = dense(e, W[7]); const top = Math.max(...x); let sum = 0; x = x.map(v => Math.exp(v - top)); for (const v of x) sum += v; return x.map(v => v / sum);
  }
  const box = strokes => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of strokes) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
  // Redraw the strokes the way the training pictures were drawn: centred, same line weight, whatever crayon was used.
  function raster(strokes, pad = 16) {
    const [a, b, c, d] = box(strokes), k = 28 / (256 + pad * 2), z = 255 / Math.max(c - a, d - b, 1) * k, ox = 14 - (a + c) / 2 * z, oy = 14 - (b + d) / 2 * z, hw = 8 * k, img = new Float32Array(784);
    const seg = (x1, y1, x2, y2) => { const R = hw + .6; for (let y = Math.max(0, Math.floor(Math.min(y1, y2) - R)); y <= Math.min(27, Math.max(y1, y2) + R); y++) for (let x = Math.max(0, Math.floor(Math.min(x1, x2) - R)); x <= Math.min(27, Math.max(x1, x2) + R); x++) { const px = x + .5, py = y + .5, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L)) : 0, v = Math.min(1, hw + .5 - Math.hypot(px - x1 - t * dx, py - y1 - t * dy)); if (v > img[y * 28 + x]) img[y * 28 + x] = v; } };
    for (const s of strokes) for (let i = 0; i < Math.max(1, s.length - 1); i++) { const p = s[i], q = s[i + 1] || p; seg(p[0] * z + ox, p[1] * z + oy, q[0] * z + ox, q[1] * z + oy); }
    return img;
  }
  const len = s => s.reduce((a, p, i) => i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0, 0);
  // Colouring-in is a long line packed in a small box. The network never saw that, so look at the outline without it.
  const isScribble = s => { const [a, b, c, d] = box([s]); return len(s) > 5.2 * (c - a + d - b) && len(s) > 60; };

  // Hearts and dresses are not among the 345 classes and children draw them all the time: compare the outline itself.
  const N = 48;
  function profile(strokes) {
    const [a, b, c, d] = box(strokes), w = c - a || 1, h = d - b || 1, out = new Float32Array(N);
    for (const s of strokes) for (let i = 0; i < s.length; i++) { const p = s[i], q = s[i + 1] || p, n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.max(w, h) * 60)); for (let j = 0; j < n; j++) { const x = (p[0] + (q[0] - p[0]) * j / n - (a + c) / 2) / w * 2, y = (p[1] + (q[1] - p[1]) * j / n - (b + d) / 2) / h * 2, k = Math.floor((Math.atan2(y, x) / Math.PI / 2 + 1) % 1 * N); out[k] = Math.max(out[k], Math.hypot(x, y)); } }
    return { r: out, ratio: w / h };
  }
  const shape = pts => profile([[...pts, pts[0]]]).r;
  const heart = shape([...Array(60)].map((_, i) => { const t = i / 60 * Math.PI * 2; return [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; }));
  const dress = shape([[38, 0], [42, 12], [58, 12], [62, 0], [72, 4], [64, 38], [100, 100], [0, 100], [36, 38], [28, 4]]);
  const near = (p, q) => { let e = 0; for (let i = 0; i < N; i++) e += (p[i] - q[i]) ** 2; return Math.sqrt(e / N); };
  function outline(strokes) {
    const big = strokes.filter(s => len(s) > .25 * Math.max(...strokes.map(len))); if (!big.length || big.length > 4) return null; const { r, ratio } = profile(strokes);
    if (r.some(v => !v)) return null; const notch = Math.min(r[35], r[36]), lobes = Math.min(Math.max(r[31], r[32], r[33]), Math.max(r[38], r[39], r[40]));
    if (ratio > .6 && ratio < 1.8 && near(r, heart) < .16 && notch < lobes - .12) return 'heart'; if (ratio > .4 && ratio < 1.15 && near(r, dress) < .17) return 'dress'; return null;
  }
  // Learning: when a child corrects a guess we keep the network's "impression" of that drawing on this device.
  // Next time something gives nearly the same impression, the child's own word wins.
  const cos = (a, b) => { let s = 0, p = 0, q = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; p += a[i] * a[i]; q += b[i] * b[i]; } return s / Math.sqrt(p * q || 1); };
  function recall(e) { let top = null; for (const m of seen) { const c = cos(e, m.e); if (c > .86 && (!top || c > top.c)) top = { n: m.n, c }; } return top && { n: top.n, w: (top.c - .82) * 12 }; }
  function teach(n) { if (!last) return; seen.push({ n, e: Array.from(last, v => Math.round(v * 99)) }); if (seen.length > 40) seen.shift(); return seen; }
  // allowed: class → how likely a child is to mean it (missing = never offered)
  function guess(strokes, allowed, bitmap) {
    const views = []; if (bitmap) views.push(bitmap); if (strokes.length) { views.push(raster(strokes)); const lines = strokes.filter(s => !isScribble(s)); if (lines.length && lines.length < strokes.length) views.unshift(raster(lines)); }
    if (!views.length) return []; const sum = {}; let total = 0;
    let mine = null; last = null;
    views.forEach((v, i) => { const out = run(v); if (!i) { last = run.e; mine = recall(last); } out.forEach((p, k) => { const n = names[k]; if (allowed[n]) { const q = p * allowed[n] * (i ? .6 : 1); sum[n] = (sum[n] || 0) + q; total += q; } }); });
    if (mine && allowed[mine.n]) { const q = total * mine.w; sum[mine.n] = (sum[mine.n] || 0) + q; total += q; }
    const list = Object.entries(sum).map(([name, p]) => ({ name, p: p / total })).sort((a, b) => b.p - a.p).slice(0, 4), o = strokes.length && outline(strokes.filter(s => !isScribble(s)).length ? strokes.filter(s => !isScribble(s)) : strokes);
    if (o && (o === 'heart' || list[0].p < .75)) list.unshift({ name: o, p: .9 }); return list;
  }
  return { load, teach, remember: list => { seen = list || []; }, cos, run, raster, guess, outline, isScribble, box, get ready() { return !!W; } };
})();
if (typeof module !== 'undefined') module.exports = Brain;
