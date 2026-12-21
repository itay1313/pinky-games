(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_pipes_v1';
const KINDS = Object.keys(A.KINDS), NL = 30, PAGE = 10, M = 1.2; // M: room for the tap and the flowers, in cells
const save = P.store.get(KEY, null) || {}; save.stars = save.stars || {};

// [size, targets, share of spare cells holding a decoy pipe, fixed tiles, cracked tiles, scrambled tiles (-1 = all)]
const SPEC = [
  [3, 1, 0, 0, 0, 2], [3, 1, 0, 0, 0, 3], [3, 1, .6, 0, 0, 3], [3, 1, 1, 0, 0, 4], [4, 1, .6, 0, 0, 4],
  [4, 1, 1, 0, 0, -1], [4, 2, .7, 0, 0, -1], [4, 1, 1, 1, 0, -1], [4, 2, 1, 0, 0, -1], [4, 2, 1, 1, 0, -1],
  [5, 1, 1, 0, 0, -1], [5, 2, 1, 0, 0, -1], [5, 1, 1, 1, 1, -1], [5, 2, 1, 1, 0, -1], [5, 2, 1, 0, 1, -1],
  [5, 3, 1, 1, 0, -1], [5, 2, 1, 1, 1, -1], [5, 3, 1, 0, 1, -1], [5, 3, 1, 2, 1, -1], [5, 3, 1, 1, 2, -1],
  [6, 2, 1, 0, 0, -1], [6, 2, 1, 1, 1, -1], [6, 3, 1, 1, 0, -1], [6, 3, 1, 0, 1, -1], [6, 3, 1, 2, 1, -1],
  [6, 3, 1, 1, 2, -1], [6, 4, 1, 2, 1, -1], [6, 3, 1, 2, 2, -1], [6, 4, 1, 1, 2, -1], [6, 4, 1, 2, 2, -1],
];
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1]; // up, right, down, left
const EDGE = [[50, 0], [100, 50], [50, 100], [0, 50]];
const rotl = (m, k) => { k &= 3; return ((m << k) | (m >> (4 - k))) & 15; };
const BASES = [1, 5, 3, 7, 15]; // end, straight, corner, T, cross
const shapeOf = m => { for (const b of BASES) for (let k = 0; k < 4; k++) if (rotl(b, k) === m) return [b, k]; return [0, 0]; };
const bits = m => [0, 1, 2, 3].filter(d => m >> d & 1);
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const kindOf = i => KINDS[(i >> 1) % 6];
const PETALS = ['#f0385b', '#ff8fb8', '#ffc93c', '#ff7a45'];
const starsOf = i => save.stars[i] || 0;
const open = i => i === 0 || starsOf(i - 1) > 0;
const STAR = (cls = '', i = 0) => `<svg viewBox="0 0 100 100" class="${cls}" style="--i:${i}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`;

// ---------- level generator: a seeded random tree from the tap to every target, then everything else is decoys ----------
function gen(li) {
  const [N, T, dec, fx, lk, wr] = SPEC[li];
  for (let at = 0; at < 400; at++) {
    const R = rng(li * 7919 + at * 104729 + 17), pick = a => a[R() * a.length | 0];
    const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const sr = li === 0 ? 1 : R() * N | 0, tg = []; let bad = false;
    for (let t = 0; t < T && !bad; t++) {
      let side = li >= 11 && t > 0 && R() < .4 ? 1 : 3;
      const room = sd => { const tk = tg.filter(x => x.side === sd).map(x => x.r).concat(sd === 1 ? [sr] : []); return [...Array(N).keys()].filter(r => tk.every(q => Math.abs(q - r) >= 2)); };
      if (li >= 11 && !room(side).length && room(4 - side).length) side = 4 - side;
      const c = side === 3 ? 0 : N - 1, taken = tg.filter(x => x.side === side).map(x => x.r).concat(side === 1 ? [sr] : []);
      let cand = room(side);
      if (!cand.length) cand = [...Array(N).keys()].filter(r => !taken.includes(r));
      if (!cand.length) { bad = true; break; }
      const r = li === 0 ? sr : pick(cand); tg.push({ r, c, side, i: r * N + c });
    }
    if (bad || new Set(tg.map(t => t.i)).size < T) continue;
    // random spanning tree (Kruskal on shuffled walls)
    const NN = N * N, up = [...Array(NN).keys()], find = x => up[x] === x ? x : (up[x] = find(up[x])), adj = Array.from({ length: NN }, () => []), walls = [];
    for (let i = 0; i < NN; i++) { if (i % N < N - 1) walls.push([i, i + 1]); if (i < NN - N) walls.push([i, i + N]); }
    for (const [a, b] of mix(walls)) { const fa = find(a), fb = find(b); if (fa !== fb) { up[fa] = fb; adj[a].push(b); adj[b].push(a); } }
    const s = sr * N + N - 1, prev = new Array(NN).fill(-1), q = [s]; prev[s] = s;
    while (q.length) { const x = q.shift(); for (const y of adj[x]) if (prev[y] < 0) { prev[y] = x; q.push(y); } }
    const sol = new Array(NN).fill(0), on = new Array(NN).fill(false);
    const link = (a, b) => { const d = b === a - N ? 0 : b === a + 1 ? 1 : b === a + N ? 2 : 3; sol[a] |= 1 << d; sol[b] |= 1 << ((d + 2) % 4); };
    on[s] = true; sol[s] |= 2;
    for (const t of tg) { let x = t.i; sol[x] |= 1 << t.side; on[x] = true; while (x !== s) { link(x, prev[x]); x = prev[x]; on[x] = true; } }
    const len = on.filter(Boolean).length;
    if (li === 0 && len !== 3) continue;
    if (li === 1 && (len < 4 || len > 5)) continue;
    if (li >= 4 && len < N + 1 + (li >= 10) + (li >= 20)) continue;
    const cells = [];
    for (let i = 0; i < NN; i++) {
      if (on[i]) { const [b] = shapeOf(sol[i]); cells.push({ b, k: 0, sol: sol[i], path: true }); }
      else if (R() < dec) cells.push({ b: pick([1, 5, 3, 3, 7]), k: R() * 4 | 0, path: false });
      else cells.push({ b: 0, k: 0, path: false });
    }
    const okKs = c => [0, 1, 2, 3].filter(k => rotl(c.b, k) === c.sol);
    const movable = mix(cells.map((c, i) => i).filter(i => cells[i].path && cells[i].b !== 15));
    movable.slice(0, fx).forEach(i => cells[i].fixed = true);
    const free = movable.filter(i => !cells[i].fixed);
    const spare = mix(cells.map((c, i) => i).filter(i => !cells[i].path)).sort((a, b) => nearPath(b) - nearPath(a));
    function nearPath(i) { const r = i / N | 0, c = i % N; return [0, 1, 2, 3].some(d => { const rr = r + DR[d], cc = c + DC[d]; return rr >= 0 && rr < N && cc >= 0 && cc < N && on[rr * N + cc]; }) ? 1 : 0; }
    spare.slice(0, lk).forEach(i => { cells[i].b = pick([5, 3]); cells[i].k = R() * 4 | 0; cells[i].leaky = true; });
    const nWrong = wr < 0 ? free.length : Math.min(wr, free.length);
    cells.forEach((c, i) => { if (c.path) c.k = pick(okKs(c)); });
    free.slice(0, nWrong).forEach(i => { const c = cells[i], ks = [0, 1, 2, 3].filter(k => rotl(c.b, k) !== c.sol); c.k = pick(ks); });
    cells.forEach(c => { c.turns = c.k; });
    const L = { li, N, sr, tg, cells, animal: li % 2 === 0 ? kindOf(li) : null };
    if (check(L, wet(L)).win) continue;
    L.par = cells.reduce((n, c) => n + (c.path ? Math.min(...okKs(c).map(k => (k - c.k + 4) % 4)) : 0), 0);
    return L;
  }
}

// which cells carry water right now (cracked pipes swallow it)
function wet(L) {
  const { N, cells } = L, m = i => rotl(cells[i].b, cells[i].k), s = L.sr * N + N - 1, out = new Map();
  if (!(m(s) & 2)) return out;
  out.set(s, { d: 0, from: 1 }); const q = [s];
  while (q.length) {
    const x = q.shift(); if (cells[x].leaky) continue; const r = x / N | 0, c = x % N;
    for (const d of bits(m(x))) {
      const rr = r + DR[d], cc = c + DC[d]; if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
      const y = rr * N + cc; if (out.has(y) || !(m(y) >> ((d + 2) % 4) & 1)) continue;
      out.set(y, { d: out.get(x).d + 1, from: (d + 2) % 4 }); q.push(y);
    }
  }
  return out;
}
function check(L, w) {
  const got = L.tg.map(t => w.has(t.i) && (rotl(L.cells[t.i].b, L.cells[t.i].k) >> t.side & 1) === 1);
  const leak = L.cells.some((c, i) => c.leaky && w.has(i));
  return { got, leak, win: got.every(Boolean) && !leak };
}

// ---------- drawing ----------
function pipe(b, leaky) {
  let d = '', col = '', cap = '';
  for (const k of bits(b)) {
    const [x, y] = EDGE[k]; d += `M50 50L${x} ${y}`;
    col += k % 2 ? `<rect class="col" x="${k === 1 ? 88 : 4}" y="26" width="8" height="48" rx="2"/>` : `<rect class="col" x="26" y="${k === 0 ? 4 : 88}" width="48" height="8" rx="2"/>`;
  }
  if (b === 1) cap = '<circle cx="50" cy="50" r="25" class="poc"/><circle cx="50" cy="50" r="20" class="pbc"/><circle cx="50" cy="50" r="8" fill="#dcc29a" stroke="#5a3217" stroke-width="3"/>';
  const crack = leaky ? '<path class="crack" d="M38 34 l9 10 -7 7 10 10 M58 36 l-4 7" style="stroke-width:5"/><g class="spray"><circle cx="50" cy="50" r="5" style="--x:-30px;--y:-34px"/><circle cx="50" cy="50" r="4" style="--x:32px;--y:-28px"/><circle cx="50" cy="50" r="6" style="--x:4px;--y:-44px"/></g>' : '';
  return `<path d="${d}" class="po"/><circle cx="50" cy="50" r="22" class="poc"/><path d="${d}" class="pb"/><circle cx="50" cy="50" r="17" class="pbc"/>${col}<path d="${d}" class="ch"/><circle cx="50" cy="50" r="6" class="chc"/>${cap}${crack}`;
}
const BOLTS = '<svg viewBox="0 0 100 100"><g fill="#7d6f60">' + [[15, 15], [85, 15], [15, 85], [85, 85]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5"/>`).join('') + '</g><g stroke="#c9bcaa" stroke-width="2">' + [[15, 15], [85, 15], [15, 85], [85, 85]].map(([x, y]) => `<path d="M${x - 3} ${y - 3}l6 6"/>`).join('') + '</g></svg>';
const SPROUT = '<svg viewBox="0 0 100 100"><path d="M50 70 V52" stroke="#3e8a3a" stroke-width="4" stroke-linecap="round"/><path d="M50 56 q-14 0 -16 -12 q12 -1 16 10Z M50 54 q12 -2 15 -14 q-12 0 -15 12Z" fill="#4fa046"/><ellipse cx="50" cy="71" rx="12" ry="4" fill="#3d7a33" opacity=".5"/></svg>';
const HAND = '<svg viewBox="0 0 64 64"><path d="M24 30 V9 a5 5 0 0 1 10 0 V26 l3 -1 a5 5 0 0 1 6 3 l1 1 a5 5 0 0 1 7 4 c2 0 5 2 5 6 v8 c0 9 -7 15 -16 15 h-4 c-6 0 -10 -3 -13 -8 l-8 -13 a5 5 0 0 1 8 -6Z" fill="#fff6e6" stroke="#4a1030" stroke-width="3.5" stroke-linejoin="round"/><path d="M37 26 v8 M44 29 v6" stroke="#4a1030" stroke-width="3" stroke-linecap="round"/></svg>';

function stub(x1, y1, x2, y2, cls = '') { const d = `M${x1} ${y1}L${x2} ${y2}`; return `<path d="${d}" class="po"/><path d="${d}" class="pb"/><path d="${d}" class="ch"/><path d="${d}" class="sfl ${cls}" pathLength="50"/>`; }
function flowerArt(pc) {
  return `<svg x="-50" y="-50" width="100" height="100" viewBox="0 0 100 100" overflow="visible" style="--pc:${pc}">
    <path d="M50 42 C50 30 49 22 50 12" stroke="#3e8a3a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M50 34 q-15 -1 -19 -12 q13 -1 19 8Z M50 28 q14 -3 17 -13 q-12 1 -17 9Z" fill="#4fa046"/>
    <g class="fh" style="transform-origin:50px 32px"><g class="pets" style="transform-origin:50px 6px">${[0, 1, 2, 3, 4, 5].map(j => `<ellipse class="pet" cx="50" cy="-6" rx="8" ry="11.5" transform="rotate(${j * 60} 50 6)"/>`).join('')}</g>
      <circle cx="50" cy="6" r="8.5" fill="#ffc93c" stroke="#d99a00" stroke-width="2"/><circle cx="47" cy="4.5" r="1.5" fill="#4a1030"/><circle cx="53" cy="4.5" r="1.5" fill="#4a1030"/>
      <path class="ms" d="M47.5 10 h5" stroke="#4a1030" stroke-width="1.6" stroke-linecap="round"/><path class="mh" d="M46.5 8.5 q3.5 4 7 0" stroke="#4a1030" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
    <rect x="26" y="40" width="48" height="10" rx="4" fill="#c45f2d"/><path d="M30 50 H70 L65 74 Q64 78 60 78 H40 Q36 78 35 74Z" fill="#d9733f"/><path d="M37 56 h26" stroke="#e8935f" stroke-width="3" stroke-linecap="round"/>
    <g class="bub"><circle cx="80" cy="-16" r="13" fill="#fff"/><circle cx="68" cy="-2" r="3.5" fill="#fff"/><path d="M80 -25 q7 9 7 13 a7 7 0 0 1 -14 0 q0 -4 7 -13Z" fill="#3fa9f5"/></g></svg>`;
}
function animalArt(kind, happy) {
  const pd = A.shade(A.KINDS[kind].fur, -.13);
  return `<svg x="-50" y="-50" width="100" height="100" viewBox="0 0 100 100" overflow="visible"><g class="ani">
    <g transform="translate(50 16) scale(.28) translate(-200 -165)">${A.head(kind, happy ? { mood: 'happy' } : {})}</g>
    <path d="M36 42 H64 L60 74 Q59 78 55 78 H45 Q41 78 40 74Z" fill="#eef9ff" stroke="#4a1030" stroke-width="2.5" stroke-linejoin="round"/>
    <rect class="cw" x="41" y="52" width="18" height="23" rx="3" fill="#5bb8f5"/><path d="M41 47 v20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <ellipse cx="35" cy="60" rx="8.5" ry="7" fill="${pd}"/><ellipse cx="65" cy="60" rx="8.5" ry="7" fill="${pd}"/></g>
    <g class="bub"><circle cx="86" cy="-30" r="13" fill="#fff"/><circle cx="76" cy="-16" r="3.5" fill="#fff"/><path d="M86 -39 q7 9 7 13 a7 7 0 0 1 -14 0 q0 -4 7 -13Z" fill="#3fa9f5"/></g></svg>`;
}
const TAP = '<svg x="-50" y="-50" width="100" height="100" viewBox="0 0 100 100" overflow="visible"><rect x="45" y="18" width="10" height="20" fill="#8a5a12"/><circle cx="50" cy="50" r="26" fill="#e7b54a" stroke="#8a5a12" stroke-width="3"/><circle cx="50" cy="50" r="17" fill="#f6d27a"/><path d="M50 38 q9 11 9 16 a9 9 0 0 1 -18 0 q0 -5 9 -16Z" fill="#3fa9f5"/>' +
  '<g class="wheel"><circle cx="50" cy="16" r="16" fill="none" stroke="#f0385b" stroke-width="6"/><path d="M35 16H65M50 1V31" stroke="#f0385b" stroke-width="5"/><circle cx="50" cy="16" r="6" fill="#b91c42"/></g></svg>';

// ---------- game state ----------
let L = null, cell = 60, off = 0, ox = 0, oy = 0, taps = 0, hints = 0, lock = false, timers = [], said = {}, idle = 0, handAt = -1, lastGot = [], lastLeak = false;
const board = $('board'), stage = $('stage'), later = (f, ms) => timers.push(setTimeout(f, ms));
const water = P.loop('bandpass', 700, .8);
const disp = i => { const N = L.N, r = i / N | 0, c = i % N; return off ? [r, N - 1 - c] : [c, r]; };

function start(li, fresh) {
  P.unlock(); timers.forEach(clearTimeout); timers = []; water.set(0);
  L = gen(li); taps = 0; hints = li < 10 ? 3 : 2; lock = false; said = {}; lastGot = L.tg.map(() => false); lastLeak = false;
  ['menu', 'end'].forEach(x => $(x).classList.add('hidden')); $('game').classList.remove('hidden');
  $('lvl').innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 21V11" stroke="#3e8a3a" stroke-width="2.6" stroke-linecap="round"/><path d="M12 13C6 13 4 9 4 5c5 0 8 3 8 8ZM12 11c0-4 3-7 8-7 0 4-3 7-8 7Z" fill="#4fa046"/></svg><span>רמה</span> ${li + 1}`;
  const N = L.N;
  board.innerHTML = '<div class="frame"></div>' + L.cells.map((c, i) => !c.b ? `<div class="tile empty">${SPROUT}</div>` :
    `<button class="tile${c.fixed ? ' fixed' : ''}${c.leaky ? ' leaky' : ''}" data-i="${i}" aria-label="${c.fixed ? 'צינור תקוע' : c.leaky ? 'צינור סדוק' : 'צינור'}">${c.fixed ? BOLTS : ''}<svg viewBox="0 0 100 100" class="sp">${pipe(c.b, c.leaky)}<g class="fl"></g></svg>${c.leaky ? '<svg viewBox="0 0 100 100"><circle class="drip" cx="50" cy="62" r="4.5"/></svg>' : ''}</button>`).join('') +
    '<div class="box" id="src"></div>' + L.tg.map((t, j) => `<div class="box tg" id="t${j}"></div>`).join('') + '<div id="fx"></div>';
  [...board.querySelectorAll('.tile')].forEach((el, i) => { if (L.cells[i].b) L.cells[i].el = el; });
  L.tg.forEach((t, j) => { t.el = $('t' + j); t.pc = PETALS[(li + j) % 4]; t.ani = j === 0 && L.animal; });
  layout(); refresh(false); meter();
  const intro = li === 0 ? 'לוחצים על צינור והוא מסתובב' : fresh && li > 2 ? 'רמה חדשה!' : L.animal ? 'מישהו פה צמא! בואו נביא מים' : 'צריך להביא מים לפרחים';
  later(() => P.say(intro), 350);
  if (li < 3) later(showHand, 1400);
  idle = Date.now();
  P.music([0, null, 4, 7, null, 9, 7, null, 4, null, 2, 4, 5, null, 4, null], { root: 330, beat: 290, vol: .014 });
}

function boxSVG(dd, inner, flowOut, big) {
  // dd: which way the box sits from its cell, on screen. Units: one cell = 100.
  const h = dd % 2 === 1, vw = h ? M * 100 : 100, vh = h ? 100 : M * 100, cx = vw / 2, cy = vh / 2;
  const e = [[50, vh], [0, 50], [50, 0], [vw, 50]][dd];
  const s = flowOut ? stub(cx, cy, e[0], e[1]) : stub(e[0], e[1], cx, cy);
  return `<svg viewBox="0 0 ${vw} ${vh}">${s}<g transform="translate(${cx} ${cy}) scale(${big || 1})">${inner}</g></svg>`;
}
function paintBox(t) {
  const N = L.N, dd = (t.side + off) % 4;
  t.el.innerHTML = t.ani ? boxSVG(dd, animalArt(t.ani, t.el.classList.contains('done')), false, 1.3) : boxSVG(dd, flowerArt(t.pc), false, 1.08);
}
function place(el, i, dd) {
  const [x, y] = disp(i), w = dd % 2 ? M * cell : cell, h = dd % 2 ? cell : M * cell;
  const l = ox + (dd === 1 ? (x + 1) * cell : dd === 3 ? x * cell - w : x * cell), t = oy + (dd === 2 ? (y + 1) * cell : dd === 0 ? y * cell - h : y * cell);
  el.style.cssText = `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;
}
function layout() {
  if (!L || $('game').classList.contains('hidden')) return;
  const W = stage.clientWidth, H = stage.clientHeight, N = L.N; if (!W || !H) return;
  // on narrow phones the board runs edge to edge with a thin frame, so tiles stay big enough for small fingers
  const fp = W < 460 ? .06 : .14, ch = Math.min(W / (N + 2 * M), H / (N + .4)), cv = Math.min(W / (N + 2 * fp + .02), H / (N + 2 * M + .5));
  const was = off; off = cv > ch * 1.05 ? 3 : 0; cell = Math.floor(Math.min(off ? cv : ch, 124));
  ox = Math.round((W - N * cell) / 2); oy = Math.round((H - N * cell) / 2 + (off ? cell * .2 : 0));
  board.style.setProperty('--cell', cell + 'px'); board.classList.add('nt');
  const f = board.querySelector('.frame'), p = cell * fp; f.style.cssText = `left:${ox - p}px;top:${oy - p}px;width:${N * cell + 2 * p}px;height:${N * cell + 2 * p}px`;
  L.cells.forEach((c, i) => { const el = board.children[i + 1], [x, y] = disp(i); el.style.cssText = `left:${ox + x * cell}px;top:${oy + y * cell}px;width:${cell}px;height:${cell}px`; spin(c); });
  const s = $('src'), sdd = (1 + off) % 4; place(s, L.sr * N + N - 1, sdd); s.innerHTML = boxSVG(sdd, TAP, true); s.classList.add('wet');
  L.tg.forEach(t => { place(t.el, t.i, (t.side + off) % 4); paintBox(t); });
  if (handAt >= 0) showHand(handAt);
  board.offsetWidth; board.classList.remove('nt');
}
const spin = c => { if (c.el) c.el.querySelector('.sp').style.transform = `rotate(${(c.turns - (off ? 1 : 0)) * 90}deg)`; };
new ResizeObserver(() => { layout(); drawMap(); }).observe(document.body);

function refresh(sound) {
  const w = wet(L), r = check(L, w); let fresh = 0;
  L.cells.forEach((c, i) => { if (!c.el) return; const on = w.has(i); if (on && !c.wet) fresh++; c.wet = on; c.el.classList.toggle('wet', on); if (c.leaky) c.el.classList.toggle('leak', on); });
  L.tg.forEach((t, j) => { t.el.classList.toggle('wet', r.got[j]); t.el.classList.toggle('perk', r.got[j] && !r.win); });
  if (sound) {
    if (fresh) for (let j = 0; j < Math.min(fresh, 4); j++) P.tone(360 + j * 90, .14, { type: 'sine', to: 620 + j * 90, vol: .06, at: .12 + j * .07 });
    r.got.forEach((g, j) => { if (g && !lastGot[j] && !r.win) { P.sfx.good(); burstAt(L.tg[j].el, '#5bb8f5', 10); } });
    if (r.leak && !lastLeak) { P.hiss(.5, 3200, .07); if (!said.leak) { said.leak = 1; P.say('אוי, נזילה! סובבו את הצינור הסדוק'); } }
  }
  lastGot = r.got; lastLeak = r.leak;
  return r;
}

function turn(i, counted) {
  const c = L.cells[i]; c.turns++; c.k = c.turns & 3; spin(c);
  c.el.classList.remove('pop'); c.el.offsetWidth; c.el.classList.add('pop');
  P.tone(820 + Math.random() * 120, .035, { type: 'triangle', vol: .07 }); P.tone(260, .06, { type: 'sine', to: 200, vol: .08 }); P.hiss(.05, 3400, .035);
  if (counted) { taps++; meter(); }
  const r = refresh(true);
  if (r.win) { lock = true; later(pour, 330); }
  return r.win;
}
board.addEventListener('click', e => {
  const el = e.target.closest('.tile'); if (!el || !el.dataset.i || lock) return; const i = +el.dataset.i, c = L.cells[i];
  idle = Date.now(); hideHand();
  if (c.fixed) { el.classList.remove('no'); el.offsetWidth; el.classList.add('no'); P.tone(150, .14, { type: 'sine', to: 110, vol: .12 }); P.buzz(15); if (!said.fixed) { said.fixed = 1; P.say('הצינור הזה תקוע במקום'); } return; }
  turn(i, true);
});

const thresholds = () => [L.par, Math.ceil(L.par * 1.6) + 1];
const starCount = () => { const [a, b] = thresholds(); return taps <= a ? 3 : taps <= b ? 2 : 1; };
function meter() {
  $('taps').textContent = taps; const n = starCount();
  $('mst').innerHTML = [0, 1, 2].map(i => STAR(i < n ? '' : 'off')).join('');
  $('hn').textContent = hints; $('hint').disabled = hints <= 0;
}

// ---------- hints and the pointing hand ----------
function wrongCell() {
  // follow the intended pipes out from the tap, the first one that's off gets fixed
  const N = L.N, s = L.sr * N + N - 1, seen = new Set([s]), q = [s];
  while (q.length) {
    const x = q.shift(), c = L.cells[x];
    if (!c.fixed && rotl(c.b, c.k) !== c.sol) return x;
    const r = x / N | 0, cc = x % N;
    for (const d of bits(c.sol)) { const rr = r + DR[d], c2 = cc + DC[d], y = rr * N + c2; if (rr >= 0 && rr < N && c2 >= 0 && c2 < N && !seen.has(y)) { seen.add(y); q.push(y); } }
  }
  return L.cells.findIndex(c => c.leaky && c.wet);
}
function showHand(at) {
  const i = at >= 0 ? at : wrongCell(); if (i < 0 || lock) return hideHand(); handAt = i;
  let h = board.querySelector('.hand'); if (!h) { h = document.createElement('div'); h.className = 'hand'; h.innerHTML = HAND; board.appendChild(h); }
  const [x, y] = disp(i); h.style.left = ox + (x + .5) * cell + 'px'; h.style.top = oy + (y + .5) * cell + 'px';
}
function hideHand() { handAt = -1; const h = board.querySelector('.hand'); if (h) h.remove(); }
setInterval(() => { if (L && !lock && L.li < 3 && handAt < 0 && !document.hidden && !$('game').classList.contains('hidden') && Date.now() - idle > 7000) showHand(); }, 1000);

$('hint').onclick = () => {
  if (lock || hints <= 0) return; const i = wrongCell(); if (i < 0) return;
  const c = L.cells[i]; hints--; meter(); hideHand(); idle = Date.now(); P.say('רמז קטן');
  let n;
  if (c.leaky) { n = 1; for (; n < 4; n++) { const k0 = c.k; c.k = (c.turns + n) & 3; const dry = !wet(L).has(i); c.k = k0; if (dry) break; } }
  else n = Math.min(...[0, 1, 2, 3].filter(k => rotl(c.b, k) === c.sol).map(k => (k - c.k + 4) % 4));
  lock = true; burstAt(c.el, '#ffc93c', 12);
  for (let j = 0; j < n; j++) later(() => { const won = turn(i, false); if (j === n - 1 && !won) lock = false; }, 250 + j * 300);
};

// ---------- water! ----------
function pour() {
  hideHand(); lock = true; const w = wet(L), N = L.N;
  L.tg.forEach(t => t.el.classList.remove('perk'));
  let far = 0; w.forEach(v => far = Math.max(far, v.d));
  const step = Math.max(120, Math.min(260, 2800 / (far + 4)));
  $('src').classList.add('open'); P.say('יש! המים זורמים'); water.set(.05, 900);
  anim($('src').querySelector('.sfl'), 0, step);
  w.forEach((v, i) => {
    const c = L.cells[i], k = c.k, t0 = (v.d + 1) * step, g = c.el.querySelector('.fl'); let s = '';
    const arm = (d, inward, t) => { const [x, y] = EDGE[(d - k + 4) & 3]; return `<path d="${inward ? `M${x} ${y}L50 50` : `M50 50L${x} ${y}`}" pathLength="50" style="animation-delay:${t}ms;animation-duration:${step / 2}ms"/>`; };
    s += arm(v.from, true, t0);
    if (c.b !== 1) { s += `<circle cx="50" cy="50" r="6" style="animation-delay:${t0 + step / 2}ms"/>`; for (const d of bits(rotl(c.b, k))) if (d !== v.from) s += arm(d, false, t0 + step / 2); }
    g.innerHTML = s;
    if (v.d % 2 === 0) later(() => P.tone(300 + Math.min(v.d, 20) * 22, .12, { type: 'sine', to: 520 + Math.min(v.d, 20) * 22, vol: .035 }), t0);
  });
  let end = 0;
  L.tg.forEach((t, j) => {
    const t1 = (w.get(t.i).d + 2) * step; end = Math.max(end, t1 + step);
    anim(t.el.querySelector('.sfl'), t1, step);
    later(() => { t.el.classList.add('done'); if (t.ani) paintBox(t); [523, 659, 784].forEach((f, n) => P.tone(f * (1 + j * .12), .2, { type: 'sine', at: n * .07, vol: .1 })); burstAt(t.el, t.pc || '#5bb8f5', 14); P.buzz(20); }, t1 + step);
  });
  later(() => { water.set(0); P.confetti(70); P.sfx.win(); }, end + 300);
  later(win, end + 1500);
}
function anim(el, t, dur) { if (el) el.style.animation = `flow ${dur}ms linear ${t}ms forwards`; }
function burstAt(el, col, n) {
  const fx = $('fx'), b = board.getBoundingClientRect(), r = el.getBoundingClientRect(), x = r.left + r.width / 2 - b.left, y = r.top + r.height / 2 - b.top;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'pt'; p.style.cssText = `left:${x}px;top:${y}px;background:${col}`; fx.appendChild(p);
    const a = Math.random() * 6.283, d = cell * (.35 + Math.random() * .5);
    p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - cell * .2}px) scale(.3)`, opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => p.remove();
  }
}

function win() {
  P.stopMusic(); const li = L.li, n = starCount(); if (n > starsOf(li)) { save.stars[li] = n; P.store.set(KEY, save); }
  const k = L.animal || kindOf(li);
  $('party').innerHTML = `<svg class="f" viewBox="-60 -70 120 140" style="--i:1"><g class="done">${flowerArt(PETALS[li % 4])}</g></svg>` + A.svg(A.draw(k, { mood: 'happy', hat: 'flowers' }), '0 -60 400 485', 'style="--i:0"') + `<svg class="f" viewBox="-60 -70 120 140" style="--i:2"><g class="done">${flowerArt(PETALS[(li + 2) % 4])}</g></svg>`;
  $('stars').innerHTML = [0, 1, 2].map(i => STAR(i < n ? '' : 'off', i)).join('');
  $('eh').textContent = li === NL - 1 ? 'כל הגינה פורחת!' : 'כל הכבוד!';
  $('sum').textContent = taps <= L.par ? `${taps} סיבובים. אי אפשר פחות!` : `${taps} סיבובים. אפשר גם ב־${L.par}`;
  $('go-next').classList.toggle('hidden', li >= NL - 1);
  $('end').classList.remove('hidden');
  later(() => P.say(n === 3 ? 'שלושה כוכבים! מושלם' : 'כל הכבוד!'), 500);
}

// ---------- garden map ----------
let page = 0;
function menu() {
  timers.forEach(clearTimeout); timers = []; water.set(0); P.stopMusic(); hideHand(); L = null;
  ['game', 'end'].forEach(x => $(x).classList.add('hidden')); $('menu').classList.remove('hidden');
  let cur = 0; while (cur < NL - 1 && starsOf(cur)) cur++; page = Math.floor(cur / PAGE); drawMap(true);
}
function smooth(p) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; }
  return d;
}
function drawMap(anim) {
  if ($('menu').classList.contains('hidden')) return;
  const box = $('map'), W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
  let g = null; for (const c of [2, 3, 4, 5]) { const r = Math.ceil(PAGE / c), s = Math.min(W / c, H / r); if (!g || s > g.s * 1.02) g = { c, r, s }; }
  const size = Math.max(56, Math.min(g.s * .58, 104)), R = rng(page * 31 + 5), pts = [];
  for (let j = 0; j < PAGE; j++) {
    const row = Math.floor(j / g.c), col = j % g.c, inRow = Math.min(g.c, PAGE - row * g.c), cw = W / g.c, x0 = (W - inRow * cw) / 2;
    const k = row % 2 ? inRow - 1 - col : col; // snake, starting on the right
    pts.push([W - x0 - (k + .5) * cw + (R() - .5) * cw * .22, (row + .5) * H / g.r + (R() - .5) * H / g.r * .16]);
  }
  let cur = 0; while (cur < NL - 1 && starsOf(cur)) cur++;
  const d = smooth(pts);
  box.innerHTML = `<svg class="path" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#4f8c3f" stroke-width="${size * .5}" stroke-linecap="round" transform="translate(0 ${size * .06})"/><path d="${d}" fill="none" stroke="#c99f6a" stroke-width="${size * .44}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#dcb985" stroke-width="${size * .12}" stroke-linecap="round" stroke-dasharray="${size * .1} ${size * .3}"/></svg>` +
    pts.map(([x, y], j) => {
      const i = page * PAGE + j, st = starsOf(i), on = open(i), cls = !on ? 'lock' : i === cur && !st ? 'cur' : st ? 'done' : '';
      return `<button class="stone ${cls}" data-l="${i}" style="left:${x}px;top:${y}px;--s:${size}px;--i:${anim ? j : 0};${anim ? '' : 'animation:none'}" aria-label="רמה ${i + 1}${on ? '' : ', נעולה'}">` +
        (on ? `<b>${i + 1}</b>` : `<svg class="lk ico" viewBox="0 0 24 24" style="stroke-width:2.6"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`) +
        (st ? `<span class="ss">${[0, 1, 2].map(n => STAR(n < st ? '' : 'off')).join('')}</span>` : '') +
        (cls === 'cur' ? A.svg(A.head(kindOf(i), { mood: 'happy' }), '62 -50 276 330', 'class="pal"') : '') + '</button>';
    }).join('');
  $('dots').innerHTML = [0, 1, 2].map(p => `<i class="${p === page ? 'on' : ''}"></i>`).join('');
  $('prev').disabled = page === 0; $('next').disabled = page === NL / PAGE - 1;
  const tot = Object.values(save.stars).reduce((a, b) => a + b, 0);
  $('total').innerHTML = STAR() + `<span>${tot}/${NL * 3}</span>`;
}
$('map').addEventListener('click', e => {
  const b = e.target.closest('.stone'); if (!b) return; P.unlock(); const i = +b.dataset.l;
  if (!open(i)) { b.style.animation = 'nope .35s'; setTimeout(() => b.style.animation = 'none', 400); P.tone(200, .14, { type: 'sine', to: 160, vol: .1 }); return; }
  P.sfx.pop(); start(i, !starsOf(i));
});
$('prev').onclick = () => { if (page > 0) { page--; P.sfx.tap(); drawMap(true); } };
$('next').onclick = () => { if (page < NL / PAGE - 1) { page++; P.sfx.tap(); drawMap(true); } };
$('back').onclick = menu; $('to-map').onclick = menu;
$('again').onclick = () => start(L.li, false);
$('go-next').onclick = () => { const n = L.li + 1; start(n, !starsOf(n)); };
document.addEventListener('visibilitychange', () => { if (document.hidden) water.set(0); });
addEventListener('pointerdown', () => P.unlock(), { once: true });
document.querySelectorAll('.mute').forEach(P.muteButton);
menu();
// test hook for the lead: Pipes.solve() fixes every tile
window.Pipes = { gen, wet, check, start, get level() { return L; }, solve() { if (!L) return; L.cells.forEach((c, i) => { if (c.path && !c.fixed) { while (rotl(c.b, c.k) !== c.sol) { c.turns++; c.k = c.turns & 3; } spin(c); } }); const r = refresh(true); if (r.win) { lock = true; later(pour, 330); } } };
})();
