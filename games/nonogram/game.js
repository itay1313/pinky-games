(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_nonogram_v1';

// Every picture is hand drawn on graph paper. Letters are colours, '.' is empty paper.
// Every puzzle is checked to be solvable line by line, with no guessing (see solver below).
// eyes: cells where the finished drawing gets a blinking eye.
const PUZ = [
{ id:'heart', name:'לב', say:'זה לב!', art:'.r.r./rrrrr/rrrrr/.rrr./..r..' },
{ id:'icecream', name:'גלידה', say:'זאת גלידה!', art:'.ppp./ppppp/yyyyy/.yyy./..y..' },
{ id:'tree', name:'עץ', say:'זה עץ!', art:'.ggg./ggggg/.ggg./..n../.nnn.' },
{ id:'mushroom', name:'פטרייה', say:'זאת פטרייה!', art:'.rrr./rwrwr/rrrrr/..c../.ccc.' },
{ id:'house', name:'בית', say:'זה בית!', art:'..r../.rrr./rrrrr/.bcn./.ccn.' },
{ id:'kitty', name:'חתול', say:'זה חתול!', eyes:[[2,1],[2,3]], art:'o...o/oo.oo/o.o.o/ooooo/.ooo.' },
{ id:'flower', name:'פרח', say:'זה פרח!', art:'.p.p./ppypp/.ppp./g.g.g/..g..' },
{ id:'boat', name:'סירה', say:'זאת סירה!', art:'..y../..yy./.yyy./nnnnn/.nnn.' },
{ id:'apple', name:'תפוח', say:'זה תפוח!', art:'...n.gg./...ngg../.rrrrrr./rrrrrrrr/rwrrrrrr/rrrrrrrr/.rrrrrr./..rrrr..' },
{ id:'bunny', name:'ארנב', say:'זה ארנב!', eyes:[[4,2],[4,5]], art:'.wp..pw./.wp..pw./.wp..pw./.wwwwww./ww.ww.ww/wwwppwww/.wwwwww./..wwww..' },
{ id:'umbrella', name:'מטרייה', say:'זאת מטרייה!', art:'...rr.../.rryyrr./rryyyyrr/rr.n..rr/...n..../...n..../n..n..../.nn.....' },
{ id:'fish', name:'דג', say:'זה דג!', eyes:[[3,5]], art:'..oo..../...ooo../o.ooooo./ooooo.oo/oooooooo/o.ooooo./...ooo../..oo....' },
{ id:'crown', name:'כתר', say:'זה כתר!', art:'r..rr..r/y..yy..y/yy.yy.yy/yyyyyyyy/yryybyry/yyyyyyyy/yyyyyyyy/rrrrrrrr' },
{ id:'star', name:'כוכב', say:'זה כוכב!', eyes:[[3,2],[3,5]], art:'...yy.../...yy.../yyyyyyyy/.y.yy.y./..yyyy../.yyyyyy./.yy..yy./yy....yy' },
{ id:'butterfly', name:'פרפר', say:'זה פרפר!', art:'pp....pp/pyp..pyp/pppkkppp/.ppkkpp./..pkkp../.ppkkpp./pyp..pyp/pp....pp' },
{ id:'duck', name:'ברווז', say:'זה ברווז!', eyes:[[1,2]], art:'..yy..../.y.yy.../ooyyy.../..yy...y/.yyyyyyy/.yyyyyyy/..yyyyy./llllllll' },
{ id:'rocket', name:'טיל', say:'זה טיל!', art:'....rr..../...rrrr.../...wwww.../...wbbw.../...wbbw.../...wwww.../..rwwwwr../.rrwwwwrr./.rr.oo.rr./....yy....' },
{ id:'whale', name:'לווייתן', say:'זה לווייתן!', eyes:[[4,2]], art:'...l.l..../....l...../..bbbbb.../.bbbbbbb.b/bb.bbbbbbb/bbbbbbbbb./bwwwwwbbb./.wwwwwbb../..bbbb..../llllllllll' },
{ id:'elephant', name:'פיל', say:'זה פיל!', eyes:[[2,3],[2,6]], art:'ss.ssss.ss/ssssssssss/sss.ss.sss/ssssssssss/ssssssssss/.ss.ss.ss./....ss..../....ss..../....ss..s./.....sss..' },
{ id:'cupcake', name:'קאפקייק', say:'זה קאפקייק!', art:'....r...../...pppp.../..pppppp../.pwpppwpp./pppppppppp/.nnnnnnnn./.ncnncnnc./.nnnnnnnn./..nnnnnn../..nnnnnn..' },
{ id:'penguin', name:'פינגווין', say:'זה פינגווין!', eyes:[[2,4],[2,6]], art:'...kkkk.../..kkkkkk../..kw.w.k../..kwoowk../.kkwwwwkk./kk.wwww.kk/kk.wwww.kk/...wwww.../...kkkk.../..oo..oo..' },
{ id:'owl', name:'ינשוף', say:'זה ינשוף!', eyes:[[4,2],[4,7]], art:'.n......n./.nn....nn./.nnnnnnnn./nwwwnnwwwn/nw.wnnw.wn/nwwwyywwwn/.nnnyynnn./.nccccccn./..cccccc../..yy..yy..' },
{ id:'turtle', name:'צב', say:'זה צב!', eyes:[[3,8]], art:'........../...GGGG.../..GgGGgG../.GGGgGGGgg/GgGGGgGGgg/GGgGGGgG.g/GGGGGGGG../gggggggg../.gg..gg.../.gg..gg...' },
{ id:'snail', name:'חילזון', say:'זה חילזון!', eyes:[[1,8]], art:'.......y.y/........y./..nnnn..yy/.noooon.yy/nonnnon.yy/nonoonn.yy/nonnnnn.yy/nnoooon.yy/.nnnnnnyyy/yyyyyyyyy.' },
{ id:'panda', name:'פנדה', say:'זאת פנדה!', eyes:[[5,3],[5,8]], art:'kkk......kkk/kkkwwwwwwkkk/kkwwwwwwwwkk/.wwwwwwwwww./wwkkwwwwkkww/wkk.kwwk.kkw/wwkkwwwwkkww/wwwwwkkwwwww/.wwwwkkwwww./.wwwkwwkwww./..wwwkkwww../....wwww....' },
{ id:'lion', name:'אריה', say:'זה אריה!', eyes:[[5,4],[5,7]], art:'...nn..nn.../.nnnnnnnnnn./.nnyyyyyynn./nnyyyyyyyynn/nyyyyyyyyyyn/nyyy.yy.yyyn/nyyyyyyyyyyn/nyyyykkyyyyn/nnyyyyyyyynn/.nnyy..yynn./.nnnyyyynnn./...nnnnnn...' },
{ id:'castle', name:'טירה', say:'זאת טירה!', art:'..r......r../..rr.....rr./.ss.s..s.ss./.ssss..ssss./.ssss..ssss./.ssss..ssss./s.s.ssss.s.s/ssssssssssss/ss.sssssss.s/ssssnnnnssss/ssssnnnnssss/ssssnnnnssss' },
{ id:'ladybug', name:'חיפושית', say:'זאת חיפושית!', eyes:[[1,5],[1,6]], art:'...k....k.../....kkkk..../...kk..kk.../..rrkkkkrr../.rkkrkkrkkr./rrkkrkkrkkrr/rrrrrkkrrrrr/rkkrrkkrrkkr/rkkrrkkrrkkr/.rrrrkkrrrr./..rrrkkrrr../....rkkr....' },
{ id:'fox', name:'שועל', say:'זה שועל!', eyes:[[5,3],[5,8]], art:'o..........o/oo........oo/oko......oko/okoo....ooko/oooooooooooo/ooo.oooo.ooo/ooooooooooo./wwooooooooww/.wwwoooowww./..wwwkkwww../...wwwwww.../.....ww.....' },
{ id:'octopus', name:'תמנון', say:'זה תמנון!', eyes:[[3,4],[3,7]], art:'....pppp..../..pppppppp../.pppppppppp./.ppp.pp.ppp./.pppppppppp./..pppppppp../.p.pp..pp.p./p..p.pp.p..p/p.p..pp..p.p/.p..p..p..p./..pp....pp../............' },
];
const COL = { k: '#3b2a3c', w: '#fffdf8', r: '#f0385b', p: '#ff8fb8', o: '#ff8a3d', y: '#ffc93c', g: '#5cbf60', G: '#2f8a4a', b: '#4f9be8', l: '#a5dcf8', n: '#a8693d', c: '#ffe0b5', s: '#a9b5c6' };
const INK = '#4a1030';
const SIZES = [5, 8, 10, 12];
PUZ.forEach(p => { p.rows = p.art.split('/'); p.n = p.rows.length; p.sol = p.rows.map(r => [...r].map(ch => ch !== '.')); p.rc = p.sol.map(clues); p.cc = p.sol[0].map((_, c) => clues(p.sol.map(r => r[c]))); p.total = p.sol.flat().filter(Boolean).length; });
const bySize = n => PUZ.filter(p => p.n === n);

const save = P.store.get(KEY, null) || {}; save.done = save.done || {}; save.tab = save.tab || 5;
const store = () => P.store.set(KEY, save);
const isOpen = p => { const l = bySize(p.n), i = l.indexOf(p); return i === 0 || !!save.done[l[i - 1].id]; };
const fmt = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
const STAR = (cls = '', i = 0) => `<svg viewBox="0 0 100 100" class="${cls}" style="--i:${i}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`;
const HAND = '<svg viewBox="0 0 64 64"><path d="M24 30 V9 a5 5 0 0 1 10 0 V26 l3 -1 a5 5 0 0 1 6 3 l1 1 a5 5 0 0 1 7 4 c2 0 5 2 5 6 v8 c0 9 -7 15 -16 15 h-4 c-6 0 -10 -3 -13 -8 l-8 -13 a5 5 0 0 1 8 -6Z" fill="#fff6e6" stroke="#4a1030" stroke-width="3.5" stroke-linejoin="round"/><path d="M37 26 v8 M44 29 v6" stroke="#4a1030" stroke-width="3" stroke-linecap="round"/></svg>';
const LOCK = '<svg class="lk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';

// ---------- line logic ----------
function clues(line) { const r = []; let c = 0; for (const v of line) { if (v) c++; else if (c) { r.push(c); c = 0; } } if (c) r.push(c); return r; }
// cells: 1 filled, 0 empty, -1 unknown. Returns what every arrangement agrees on, or null if none fits.
function lineSolve(clue, cells) {
  const n = cells.length, k = clue.length, memo = new Map(), can0 = Array(n).fill(false), can1 = Array(n).fill(false), seen = new Set();
  const fits = (i, j) => { const L = clue[j]; if (i + L > n) return false; for (let t = i; t < i + L; t++) if (cells[t] === 0) return false; return !(i + L < n && cells[i + L] === 1); };
  function ok(i, j) {
    const key = i * 64 + j; if (memo.has(key)) return memo.get(key); let r = false;
    if (j === k) { r = true; for (let t = i; t < n; t++) if (cells[t] === 1) { r = false; break; } }
    else if (i < n) r = (cells[i] !== 1 && ok(i + 1, j)) || (fits(i, j) && ok(Math.min(n, i + clue[j] + 1), j + 1));
    memo.set(key, r); return r;
  }
  function mark(i, j) {
    const key = i * 64 + j; if (seen.has(key)) return; seen.add(key);
    if (j === k) { for (let t = i; t < n; t++) can0[t] = true; return; } if (i >= n) return;
    if (cells[i] !== 1 && ok(i + 1, j)) { can0[i] = true; mark(i + 1, j); }
    const L = clue[j]; if (fits(i, j) && ok(Math.min(n, i + L + 1), j + 1)) { for (let t = i; t < i + L; t++) can1[t] = true; if (i + L < n) can0[i + L] = true; mark(Math.min(n, i + L + 1), j + 1); }
  }
  if (!ok(0, 0)) return null; mark(0, 0);
  return cells.map((c, i) => c !== -1 ? c : can0[i] && can1[i] ? -1 : can1[i] ? 1 : 0);
}
function solveAll(p) { // used by the test bot and to double check the data in the browser
  const N = p.n, g = Array.from({ length: N }, () => Array(N).fill(-1)); let ch = true;
  while (ch) { ch = false;
    for (let r = 0; r < N; r++) { const s = lineSolve(p.rc[r], g[r]); if (!s) return null; s.forEach((v, c) => { if (g[r][c] !== v) { g[r][c] = v; ch = true; } }); }
    for (let c = 0; c < N; c++) { const s = lineSolve(p.cc[c], g.map(x => x[c])); if (!s) return null; s.forEach((v, r) => { if (g[r][c] !== v) { g[r][c] = v; ch = true; } }); } }
  return g;
}

// ---------- drawing: pixels melt into a cartoon (blur + threshold per colour) ----------
let uid = 0;
function art(p, sig = .38, cls = '') {
  const N = p.n, id = 'g' + (++uid), by = {}; let out = '';
  p.rows.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '.') return; out += `<rect x="${c - .17}" y="${r - .17}" width="1.34" height="1.34"/>`; (by[ch] = by[ch] || []).push(`<rect x="${c - .01}" y="${r - .01}" width="1.02" height="1.02"/>`); }));
  const eyes = (p.eyes || []).map(([r, c]) => { const dark = p.rows[r][c] === 'k'; return `<g class="eye"><ellipse cx="${c + .5}" cy="${r + .55}" rx=".34" ry=".42" fill="${dark ? '#fff' : INK}"/><circle cx="${c + .6}" cy="${r + .42}" r="${dark ? .15 : .13}" fill="${dark ? INK : '#fff'}"/></g>`; }).join('');
    return `<svg viewBox="-.6 -.6 ${N + 1.2} ${N + 1.2}" class="${cls}" aria-label="${p.name}"><defs><filter id="${id}" x="-.2" y="-.2" width="1.4" height="1.4" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sig}"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -8"/></filter>` +
    `<filter id="${id}s" x="-.2" y="-.2" width="1.4" height="1.4" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sig}"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -8" result="s"/><feOffset in="s" dx="-.2" dy="-.24" result="o"/><feComposite in="s" in2="o" operator="out" result="rim"/><feColorMatrix in="rim" values=".8 0 0 0 0 0 .78 0 0 0 0 0 .84 0 0 0 0 0 1 0" result="d"/><feOffset in="s" dx=".16" dy=".2" result="o2"/><feComposite in="s" in2="o2" operator="out" result="lit"/><feColorMatrix in="lit" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .38 0" result="l"/><feMerge><feMergeNode in="s"/><feMergeNode in="d"/><feMergeNode in="l"/></feMerge></filter></defs>` +
    `<g filter="url(#${id})" fill="${INK}">${out}</g>` + Object.keys(by).map(ch => `<g filter="url(#${id}s)" fill="${COL[ch]}">${by[ch].join('')}</g>`).join('') + eyes + '</svg>';
}
const blank = p => `<svg viewBox="0 0 ${p.n} ${p.n}"><path d="${[...Array(p.n + 1).keys()].map(i => `M${i} 0V${p.n}M0 ${i}H${p.n}`).join('')}" stroke="#2b52c4" stroke-opacity=".16" stroke-width="${p.n / 90}"/><text x="${p.n / 2}" y="${p.n * .72}" text-anchor="middle" font-family="Karantina,sans-serif" font-weight="700" font-size="${p.n * .72}" fill="#2b52c4">?</text></svg>`;
const gridIcon = n => `<svg viewBox="0 0 44 44">${[...Array(n * n)].map((_, i) => { const s = 40 / n; return `<rect x="${2 + (i % n) * s + .6}" y="${2 + (i / n | 0) * s + .6}" width="${s - 1.2}" height="${s - 1.2}" rx="${s * .2}" fill="currentColor" opacity="${(i * 7 + (i / n | 0) * 3) % 5 < 2 ? .9 : .28}"/>`; }).join('')}</svg>`;

// ---------- menu / album ----------
function menu() {
  stopGame(); ['game', 'end'].forEach(x => $(x).classList.add('hidden')); $('menu').classList.remove('hidden');
  const all = Object.keys(save.done).length; $('total').innerHTML = `<svg viewBox="0 0 24 24" class="ico"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18"/><circle cx="14" cy="10" r="2.4"/></svg>${all}/${PUZ.length}`;
  $('tabs').innerHTML = SIZES.map(n => { const l = bySize(n), d = l.filter(p => save.done[p.id]).length; return `<button class="tab${save.tab === n ? ' on' : ''}" data-n="${n}" role="tab" aria-selected="${save.tab === n}" aria-label="${n} על ${n}">${gridIcon(n)}<span>${n}×${n}</span><small>${d}/${l.length}</small></button>`; }).join('');
  const list = bySize(save.tab); let nextSet = false;
  $('album').innerHTML = list.map((p, i) => {
    const d = save.done[p.id], open = isOpen(p); let cls = 'pic', inner;
    if (d) inner = `<span class="tape"></span>${art(p)}<span class="tm">${fmt(d.t)}</span><span class="ss">${[0, 1, 2].map(j => STAR(j < d.s ? '' : 'off')).join('')}</span>`;
    else if (open) { inner = blank(p); if (!nextSet) { cls += ' next'; nextSet = true; } }
    else { cls += ' lock'; inner = LOCK; }
    return `<button class="${cls}" style="--i:${i}" data-id="${p.id}" aria-label="${d ? p.name : open ? 'ציור נסתר' : 'נעול'}"${!open ? ' aria-disabled="true"' : ''}>${inner}</button>`;
  }).join('');
}
$('tabs').addEventListener('click', e => { const t = e.target.closest('.tab'); if (!t) return; P.unlock(); save.tab = +t.dataset.n; store(); P.sfx.tap(); menu(); });
$('album').addEventListener('click', e => {
  const b = e.target.closest('.pic'); if (!b) return; P.unlock(); const p = PUZ.find(x => x.id === b.dataset.id);
  if (!isOpen(p)) { b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }], 360); P.tone(300, .12, { type: 'sine', to: 240, vol: .07 }); return; }
  start(p);
});
$('mascot').innerHTML = A.svg(A.head('panda', { glasses: 'round' }), '90 40 220 230');

// ---------- game state ----------
let G = null, timers = [], tick = null;
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
function stopGame() { timers.forEach(clearTimeout); timers = []; clearInterval(tick); tick = null; P.stopMusic(); hideHand(); if (G) G.over = true; }

function start(p) {
  stopGame(); P.unlock();
  const N = p.n;
  G = { p, N, st: Array.from({ length: N }, () => Array(N).fill(0)), // 0 empty, 1 filled, 2 x
    rowDone: Array(N).fill(false), colDone: Array(N).fill(false), filled: 0, mistakes: 0, hints: 3, used: 0, t: 0, last: performance.now(), over: false, mode: 'fill', tut: p === PUZ[0] && !save.tut ? 1 : 0, saidOops: false, saidX: false, idle: Date.now() };
  ['menu', 'end'].forEach(x => $(x).classList.add('hidden')); $('game').classList.remove('hidden');
  $('paper').className = ''; $('paper').querySelectorAll('#reveal,#name').forEach(x => x.remove());
  setMode('fill', true); build(); G.ox = undefined; fit(); paintStatus();
  // empty lines (clue 0) are done from the start
  for (let i = 0; i < N; i++) { if (!p.rc[i].length) lineDone('r', i, true); if (!p.cc[i].length) lineDone('c', i, true); }
  tick = setInterval(() => { if (!G || G.over) return; const now = performance.now(); if (!document.hidden) G.t += (now - G.last) / 1000; G.last = now; $('time').textContent = fmt(G.t); idleNudge(); }, 250);
  tune();
  if (G.tut) tutorial(); else if (N <= 8 && Object.keys(save.done).length < 4) P.say('המספר אומר כמה משבצות לצבוע'); else P.say('מה מסתתר פה?');
}
const tune = () => P.music([0, null, 4, null, 7, null, 4, null, 9, null, 7, null, 4, null, 2, null, 0, null, 4, null, 7, null, 12, null, 11, null, 7, null, 4, null, 2, null], { root: 262, beat: 330, vol: .012 });
function paintStatus() {
  $('hn').textContent = G.hints; $('hint').disabled = !G.hints;
  const s = stars(); $('mist').innerHTML = [0, 1, 2].map(i => STAR(i < s ? '' : 'off')).join('');
}
const stars = () => { const m = G.mistakes + G.used; return m === 0 ? 3 : m <= 3 ? 2 : 1; };

function build() {
  const { p, N } = G;
  $('grid').innerHTML = Array.from({ length: N * N }, (_, i) => `<div class="c" data-i="${i}"></div>`).join('');
  $('rc').innerHTML = p.rc.map((cl, r) => `<div class="clue r" data-r="${r}">${(cl.length ? cl : [0]).map(v => `<span>${v}</span>`).join('')}</div>`).join('');
  $('cc').innerHTML = p.cc.map((cl, c) => `<div class="clue cl" data-c="${c}">${(cl.length ? cl : [0]).map(v => `<span>${v}</span>`).join('')}</div>`).join('');
  G.cells = [...$('grid').children]; G.rcl = [...$('rc').children]; G.ccl = [...$('cc').children];
}

// biggest cell size that fits the stage with its clues, no scrolling.
// A 12x12 board on a narrow phone would get cells too small for a finger, so it zooms in: the board shows a window
// with the clues pinned to its edges, a little map in the tool row, and the window glides when you drag the clues.
let L = {};
const MIN_CELL = 26;
function fit(full) {
  if (!G) return; const st = $('stage'), W = st.clientWidth, H = st.clientHeight; if (!W || !H) return;
  const { p, N } = G, ccMax = Math.max(...p.cc.map(c => Math.max(1, c.length))), wide = n => n >= 10;
  const font = s => Math.max(12, Math.min(34, s * .52));
  const rcW = s => { const f = font(s); return Math.max(...p.rc.map(c => (c.length ? c : [0]).reduce((a, v) => a + f * (wide(v) ? 1.2 : .78), 0))); };
  const dims = s => { const f = font(s), pad = Math.max(8, Math.min(18, s * .35)), g5 = N > 5 ? Math.max(2, s * .07) : 0; return { pad, g5, gw: N * s + Math.floor((N - 1) / 5) * g5, cw: rcW(s) + f * .35, chh: ccMax * f * 1.08 + f * .25 }; };
  let s = 72, D;
  for (; s >= 10; s -= .5) { D = dims(s); if (D.pad * 2 + D.gw + D.cw <= W - 6 && D.pad * 2 + D.chh + D.gw <= H - 14) break; }
  let zoom = false;
  if (!full && N >= 10 && s < MIN_CELL && !G.over) {
    for (let z = 31; z >= MIN_CELL; z -= .5) { const d = dims(z); if (W - 6 - d.pad * 2 - d.cw >= z * 6.2 && H - 14 - d.pad * 2 - d.chh >= z * 6.2) { s = z; D = d; zoom = true; break; } }
  }
  const { pad, g5, gw, cw, chh } = D, f = font(s), xs = [...Array(N).keys()].map(i => i * s + Math.floor(i / 5) * g5);
  // the window is a whole number of cells wide, so no sliver of a cell peeks in at its edge
  const span = k => Math.max(...xs.slice(0, N - k + 1).map((x, i) => xs[i + k - 1] + s - x));
  const cells = avail => { let k = N; while (k > 1 && span(k) > avail) k--; return span(k); };
  const vw = zoom ? cells(W - 6 - pad * 2 - cw) : gw, vh = zoom ? cells(H - 14 - pad * 2 - chh) : gw;
  if (zoom && vw >= gw && vh >= gw) zoom = false;
  L = { s, pad, g5, gw, xs, gx: pad, gy: pad + chh, f, cw, chh, vw, vh, zoom, ox: 0, oy: 0 };
  const pw = pad * 2 + vw + cw, ph = pad * 2 + chh + vh, paper = $('paper');
  Object.assign(paper.style, { width: pw + 'px', height: ph + 'px', left: (W - pw) / 2 + 'px', top: Math.max(4, (H - ph) / 2 - 3) + 'px' });
  paper.style.setProperty('--s', s + 'px'); paper.classList.toggle('zoom', zoom); paper.classList.remove('glide');
  const grid = $('grid'); Object.assign(grid.style, { left: L.gx + 'px', top: L.gy + 'px', width: gw + 'px', height: gw + 'px' });
  const inset = Math.max(1, s * .07);
  G.cells.forEach((el, i) => { const r = i / N | 0, c = i % N; el.style.cssText = `left:${xs[c] + inset}px;top:${xs[r] + inset}px;width:${s - inset * 2}px;height:${s - inset * 2}px;--s:${s}px`; });
  G.rcl.forEach((el, r) => { el.style.cssText = `left:${L.gx + vw + f * .3}px;top:${L.gy + xs[r]}px;height:${s}px;font-size:${f}px`; [...el.children].forEach(sp => { sp.style.minWidth = (wide(+sp.textContent) ? f * 1.2 : f * .78) + 'px'; }); });
  G.ccl.forEach((el, c) => { el.style.cssText = `left:${L.gx + xs[c]}px;top:${pad}px;width:${s}px;height:${chh - f * .25}px;font-size:${f}px`; [...el.children].forEach(sp => { sp.style.height = f * 1.08 + 'px'; }); });
  Object.assign($('cc').style, { width: L.gx + gw + 'px', height: pad + chh + 'px' });
  Object.assign($('rc').style, { width: pw + 'px', height: L.gy + gw + 'px' });
  // grid lines, heavier every five cells
  const ln = $('lines'); Object.assign(ln.style, { left: L.gx + 'px', top: L.gy + 'px', width: gw + 'px', height: gw + 'px' }); ln.setAttribute('viewBox', `0 0 ${gw} ${gw}`);
  let thin = '', thick = '';
  for (let i = 0; i <= N; i++) { const v = i === N ? gw : xs[i] - (i % 5 === 0 && i ? g5 / 2 : 0); const d = `M${v} 0V${gw}M0 ${v}H${gw}`; if (i % 5 === 0 || i === N) thick += d; else thin += d; }
  ln.innerHTML = `<path d="${thin}" stroke="${'#d9d2c6'}" stroke-width="1.2"/><path d="${thick}" stroke="#b9ad9b" stroke-width="${Math.max(1.6, g5 * .7)}"/>`;
  $('hlr').style.cssText = `left:${L.gx - 3}px;width:${vw + cw + 6}px;height:${s}px`;
  $('hlc').style.cssText = `top:${pad - 3}px;height:${chh + vh + 3}px;width:${s}px`;
  $('map').classList.toggle('hidden', !zoom); $('map').classList.toggle('tool', zoom);
  // keep the window where it was across a resize; a new board starts at the top right, where Hebrew readers look first
  if (zoom) pan(G.ox !== undefined ? G.ox : gw - vw, G.oy || 0); else ['grid', 'lines', 'cc', 'rc'].forEach(id => { $(id).style.transform = $(id).style.clipPath = ''; });
  if (zoom && !save.zoomTip) { save.zoomTip = true; store(); later(() => { if (G && !G.over) { P.say('גוררים את המספרים כדי לזוז בלוח'); $('map').classList.add('pulse'); } }, 1800); }
  const rv = $('reveal'); if (rv) placeReveal(rv);
  if (handAt) showHand(handAt);
}
// settle on a cell edge (or the far edge of the board)
const snap = (v, max) => { if (v >= max - 1) return max; let b = 0; L.xs.forEach(x => { if (x <= max && Math.abs(x - v) < Math.abs(b - v)) b = x; }); return b; };
function pan(ox, oy, glide, free) {
  if (!L.zoom) return; const { gw, vw, vh, gx, gy } = L;
  ox = Math.max(0, Math.min(gw - vw, ox)); oy = Math.max(0, Math.min(gw - vh, oy));
  if (!free) { ox = snap(ox, gw - vw); oy = snap(oy, gw - vh); }
  const x = L.ox = Math.round(ox), y = L.oy = Math.round(oy); G.ox = x; G.oy = y;
  $('paper').classList.toggle('glide', !!glide);
  ['grid', 'lines'].forEach(id => { const el = $(id).style; el.transform = `translate(${-x}px,${-y}px)`; el.clipPath = `inset(${y}px ${gw - x - vw}px ${gw - y - vh}px ${x}px)`; });
  Object.assign($('cc').style, { transform: `translateX(${-x}px)`, clipPath: `inset(0px ${gw - x - vw}px 0px ${gx + x}px)` });
  Object.assign($('rc').style, { transform: `translateY(${-y}px)`, clipPath: `inset(${gy + y}px 0px ${gw - y - vh}px 0px)` });
  drawMap();
}
// bring a cell into the window (hints, and a drag that runs past the edge)
function reveal(r, c, glide = true) {
  if (!L.zoom) return; let { ox, oy } = L; const x = L.xs[c], y = L.xs[r], s = L.s;
  if (x < ox) ox = x; else if (x + s > ox + L.vw) ox = x + s - L.vw;
  if (y < oy) oy = y; else if (y + s > oy + L.vh) oy = y + s - L.vh;
  if (ox !== L.ox || oy !== L.oy) pan(ox, oy, glide);
}
const inView = (r, c) => !L.zoom || (L.xs[c] + L.s > L.ox + 1 && L.xs[c] < L.ox + L.vw - 1 && L.xs[r] + L.s > L.oy + 1 && L.xs[r] < L.oy + L.vh - 1);
function drawMap() {
  if (!L.zoom || !G) return; const { N } = G, k = 52 / L.gw;
  let cells = ''; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (G.st[r][c] === 1) cells += `<rect x="${L.xs[c] * k}" y="${L.xs[r] * k}" width="${L.s * k}" height="${L.s * k}"/>`;
  $('map').innerHTML = `<svg viewBox="-2 -2 56 56"><rect x="-1" y="-1" width="54" height="54" rx="4" fill="#fff6e6"/><g fill="#2b52c4">${cells}</g><rect x="${L.ox * k}" y="${L.oy * k}" width="${L.vw * k}" height="${L.vh * k}" rx="2" fill="#ffc93c33" stroke="#f0385b" stroke-width="2.4"/></svg>`;
}
// drag the clue strips (or the map) to move the window
(function () {
  let d = null;
  const go = (e, kind) => { if (!L.zoom || !G || G.over) return; e.preventDefault(); P.unlock(); G.idle = Date.now(); d = { id: e.pointerId, kind, x: e.clientX, y: e.clientY, ox: L.ox, oy: L.oy, el: e.currentTarget }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } if (kind === 'map') mapTo(e, true); };
  const mapTo = (e, glide, free) => { const b = $('map').querySelector('svg').getBoundingClientRect(), k = L.gw / (b.width * 52 / 56); pan(((e.clientX - b.left) - b.width * 2 / 56) * k - L.vw / 2, ((e.clientY - b.top) - b.height * 2 / 56) * k - L.vh / 2, glide, free); };
  const move = e => { if (!d || e.pointerId !== d.id) return; if (d.kind === 'map') return mapTo(e, false, true); if (d.kind === 'cc') pan(d.ox - (e.clientX - d.x), L.oy, false, true); else pan(L.ox, d.oy - (e.clientY - d.y), false, true); };
  const up = e => { if (d && e.pointerId === d.id) { d = null; $('map').classList.remove('pulse'); pan(L.ox, L.oy, true); } };
  [['cc', 'cc'], ['rc', 'rc'], ['map', 'map']].forEach(([id, kind]) => { const el = $(id); el.addEventListener('pointerdown', e => go(e, kind)); el.addEventListener('pointermove', move); ['pointerup', 'pointercancel'].forEach(t => el.addEventListener(t, up)); });
})();
addEventListener('resize', () => { fit(G && G.over); });

// ---------- input: tap, drag along a straight line, right click for X ----------
let stroke = null;
const cellAt = (x, y) => { const pick = v => { let k = -1; for (let i = 0; i < G.N; i++) if (v >= L.xs[i] - L.g5 / 2) k = i; return Math.max(0, Math.min(G.N - 1, k)); }; return [pick(y), pick(x)]; };
const local = e => { const b = $('grid').getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
$('grid').addEventListener('pointerdown', e => {
  if (!G || G.over || G.lock) return; e.preventDefault(); P.unlock(); G.idle = Date.now();
  const [r, c] = cellAt(...local(e)), st = G.st[r][c], xm = G.mode === 'x' || e.button === 2; if (!inView(r, c)) return;
  const act = xm ? (st === 0 ? 'x' : st === 2 ? 'clear' : 'none') : (st === 1 ? 'none' : 'fill');
  stroke = { id: e.pointerId, r0: r, c0: c, axis: null, act, last: [r, c], n: 0 };
  try { $('grid').setPointerCapture(e.pointerId); } catch (_) { /* old browsers */ }
  hot(r, c); apply(r, c);
});
$('grid').addEventListener('pointermove', e => {
  if (!G || G.over) return; const [r, c] = cellAt(...local(e));
  if (!stroke || stroke.id !== e.pointerId) { if (e.pointerType === 'mouse') hot(r, c); return; }
  let tr = r, tc = c;
  if (!stroke.axis) { if (r === stroke.r0 && c === stroke.c0) return; stroke.axis = Math.abs(r - stroke.r0) > Math.abs(c - stroke.c0) ? 'c' : 'r'; }
  if (stroke.axis === 'r') tr = stroke.r0; else tc = stroke.c0;
  if (L.zoom && !inView(tr, tc)) { // past the edge: step one cell at a time, and the window follows
    const now = performance.now(), [lr0, lc0] = stroke.last; if (now - (stroke.edge || 0) < 140) return; stroke.edge = now;
    tr = lr0 + Math.sign(tr - lr0); tc = lc0 + Math.sign(tc - lc0); reveal(tr, tc);
  }
  const [lr, lc] = stroke.last; if (tr === lr && tc === lc) return;
  const dr = Math.sign(tr - lr), dc = Math.sign(tc - lc); let cr = lr, cc = lc;
  while ((cr !== tr || cc !== tc) && stroke.act !== 'none') { cr += dr; cc += dc; apply(cr, cc); }
  stroke.last = [tr, tc]; hot(tr, tc);
});
const endStroke = e => { if (stroke && (!e || stroke.id === e.pointerId)) stroke = null; if (!e || e.pointerType !== 'mouse') hot(-1, -1); };
$('grid').addEventListener('pointerup', endStroke); $('grid').addEventListener('pointercancel', endStroke);
$('grid').addEventListener('pointerleave', e => { if (!stroke && e.pointerType === 'mouse') hot(-1, -1); });
$('grid').addEventListener('contextmenu', e => e.preventDefault());

function hot(r, c) {
  const on = r >= 0 && !G.over; $('hlr').classList.toggle('on', on); $('hlc').classList.toggle('on', on);
  if (on) { $('hlr').style.top = L.gy + L.xs[r] - L.oy + 'px'; $('hlc').style.left = L.gx + L.xs[c] - L.ox + 'px'; }
  G.rcl.forEach((el, i) => el.classList.toggle('hot', i === r)); G.ccl.forEach((el, i) => el.classList.toggle('hot', i === c));
}

const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];
function apply(r, c) {
  const { p, N } = G, el = G.cells[r * N + c], st = G.st[r][c];
  if (stroke.act === 'fill') {
    if (st === 1) return;
    if (p.sol[r][c]) {
      G.st[r][c] = 1; el.className = 'c f'; G.filled++;
      P.tone(392 * Math.pow(2, PENTA[Math.min(12, stroke.n++)] / 12), .14, { type: 'sine', vol: .07 }); P.hiss(.03, 3200, .02);
      checkLines(r, c); if (G.tut) tutStep(); if (L.zoom) drawMap();
      if (G.filled === p.total) win();
    } else mistake(r, c, el);
  } else if (stroke.act === 'x' && st === 0) {
    G.st[r][c] = 2; el.className = 'c x ax'; el.style.setProperty('--d', '0s'); P.tone(300 - stroke.n++ * 6, .05, { type: 'triangle', to: 220, vol: .05 });
    if (!G.saidX && G.N <= 8) { G.saidX = true; P.say('איקס אומר: פה אין כלום'); }
  } else if (stroke.act === 'clear' && st === 2) { G.st[r][c] = 0; el.className = 'c'; P.tone(240, .04, { type: 'triangle', vol: .04 }); }
}
function mistake(r, c, el) {
  G.mistakes++; stroke.act = 'none'; G.st[r][c] = 2; el.className = 'c x bad'; void el.offsetWidth; later(() => el.classList.add('calm'), 60);
  P.tone(330, .16, { type: 'sine', to: 262, vol: .08 }); P.buzz(25); paintStatus();
  const pal = $('pal'); pal.classList.remove('tilt', 'hop'); void pal.offsetWidth; pal.classList.add('tilt');
  if (!G.saidOops) { G.saidOops = true; P.say('אופס, לא שם'); }
}
function checkLines(r, c) {
  const { p, N } = G;
  if (!G.rowDone[r] && p.sol[r].every((v, i) => !v || G.st[r][i] === 1)) lineDone('r', r);
  if (!G.colDone[c] && p.sol.every((row, i) => !row[c] || G.st[i][c] === 1)) lineDone('c', c);
}
function lineDone(kind, k, quiet) {
  const { N } = G; (kind === 'r' ? G.rowDone : G.colDone)[k] = true;
  const el = (kind === 'r' ? G.rcl : G.ccl)[k]; el.classList.add('done');
  let d = 0;
  for (let i = 0; i < N; i++) { const r = kind === 'r' ? k : i, c = kind === 'r' ? i : k; if (G.st[r][c] === 0) { G.st[r][c] = 2; const x = G.cells[r * N + c]; x.className = 'c x ax'; x.style.setProperty('--d', (d++ * .035) + 's'); } }
  if (quiet) return;
  el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping');
  [784, 988, 1175].forEach((f, i) => P.tone(f, .14, { type: 'sine', at: .05 + i * .06, vol: .05 }));
  const pal = $('pal'); pal.classList.remove('hop', 'tilt'); void pal.offsetWidth; pal.classList.add('hop');
  setPal(true); later(() => setPal(false), 900);
  sparks(kind, k);
}
function sparks(kind, k) {
  const paper = $('paper'), cols = ['#ffc93c', '#2bb3a3', '#f0385b', '#2b52c4'];
  const box = kind === 'r' ? G.rcl[k] : G.ccl[k], x0 = parseFloat(box.style.left) + box.offsetWidth / 2 - (kind === 'c' ? L.ox : 0), y0 = parseFloat(box.style.top) + box.offsetHeight / 2 - (kind === 'r' ? L.oy : 0);
  for (let i = 0; i < 7; i++) { const s = document.createElement('i'); s.className = 'spark'; s.style.cssText = `left:${x0}px;top:${y0}px;background:${cols[i % 4]}`; paper.appendChild(s);
    const a = Math.random() * Math.PI * 2, d = 20 + Math.random() * 30; s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 550, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove(); }
}
function setPal(happy) { $('pal').innerHTML = A.svg(A.head('panda', { glasses: 'round', mood: happy ? 'happy' : '' }), '90 40 220 230'); }

function setMode(m, quiet) {
  if (G) G.mode = m; $('tFill').classList.toggle('on', m === 'fill'); $('tX').classList.toggle('on', m === 'x');
  $('tFill').setAttribute('aria-pressed', m === 'fill'); $('tX').setAttribute('aria-pressed', m === 'x');
  if (!quiet) P.tone(m === 'x' ? 330 : 523, .08, { type: 'sine', vol: .08 });
}
$('tFill').onclick = () => setMode('fill'); $('tX').onclick = () => setMode('x');

// ---------- hints: reveal a cell that line logic can already prove ----------
$('hint').onclick = () => {
  if (!G || G.over || !G.hints) return; P.unlock(); G.idle = Date.now(); const { p, N } = G;
  const known = G.st.map((row, r) => row.map((v, c) => v === 1 ? 1 : v === 2 && (G.rowDone[r] || G.colDone[c]) ? 0 : -1));
  const cand = [];
  for (let r = 0; r < N; r++) { const s = lineSolve(p.rc[r], known[r]); if (s) s.forEach((v, c) => { if (v === 1 && G.st[r][c] !== 1) cand.push([r, c, 'r']); }); }
  for (let c = 0; c < N; c++) { const s = lineSolve(p.cc[c], known.map(x => x[c])); if (s) s.forEach((v, r) => { if (v === 1 && G.st[r][c] !== 1) cand.push([r, c, 'c']); }); }
  if (!cand.length) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (p.sol[r][c] && G.st[r][c] !== 1) cand.push([r, c, 'r']);
  if (!cand.length) return;
  const [r, c, k] = cand[Math.random() * cand.length | 0];
  G.hints--; G.used++; paintStatus(); P.say('הנה רמז'); P.tone(880, .3, { type: 'sine', to: 1320, vol: .07 });
  const clue = k === 'r' ? G.rcl[r] : G.ccl[c]; clue.classList.remove('ping'); void clue.offsetWidth; clue.classList.add('ping');
  reveal(r, c); stroke = { act: 'fill', n: 4 }; apply(r, c); stroke = null;
  const el = G.cells[r * N + c]; el.classList.add('hintme'); later(() => el.classList.remove('hintme'), 1200);
};
function idleNudge() { if (G.N <= 8 && !G.tut && G.hints && Date.now() - G.idle > 14000) { G.idle = Date.now(); const h = $('hint'); h.classList.remove('nudge'); void h.offsetWidth; h.classList.add('nudge'); } }

// ---------- first puzzle: a hand shows the rule ----------
let handAt = null, handAnim = null;
function showHand(at) {
  handAt = at; let h = $('paper').querySelector('.hand'); if (!h) { h = document.createElement('div'); h.className = 'hand'; h.innerHTML = HAND; $('paper').appendChild(h); }
  const { s, xs, gx, gy } = L, pt = (r, c) => [gx + xs[c] + s * .5, gy + xs[r] + s * .55];
  const [a, b] = [pt(at[0], at[1]), pt(at[2], at[3])];
  if (handAnim) handAnim.cancel();
  h.style.left = '0px'; h.style.top = '0px';
  handAnim = h.animate([
    { transform: `translate(${a[0] + 14}px,${a[1] + 22}px)`, opacity: 0 },
    { transform: `translate(${a[0]}px,${a[1]}px) scale(1)`, opacity: 1, offset: .15 },
    { transform: `translate(${a[0]}px,${a[1]}px) scale(.86)`, offset: .25 },
    { transform: `translate(${b[0]}px,${b[1]}px) scale(.86)`, offset: .7 },
    { transform: `translate(${b[0]}px,${b[1]}px) scale(1)`, opacity: 1, offset: .82 },
    { transform: `translate(${b[0] + 14}px,${b[1] + 22}px)`, opacity: 0 }], { duration: 2200, iterations: Infinity, easing: 'ease-in-out' });
}
function hideHand() { handAt = null; if (handAnim) handAnim.cancel(); handAnim = null; const h = $('paper').querySelector('.hand'); if (h) h.remove(); document.querySelectorAll('.clue.tut').forEach(x => x.classList.remove('tut')); }
function tutorial() {
  // heart: rows 1 and 2 are full (clue 5). Show one, let them do it, then the next.
  P.say('יש פה ציור נסתר. בואו נגלה אותו!');
  later(() => { if (G.tut !== 1) return; G.rcl[1].classList.add('tut'); showHand([1, 4, 1, 0]); P.say('המספר אומר כמה משבצות לצבוע'); }, 2600);
  later(() => { if (G.tut === 1 && !G.rowDone[1]) P.say('חמש? צובעים את כל השורה!'); }, 5600);
}
function tutStep() {
  if (G.tut === 1 && G.rowDone[1]) {
    G.tut = 2; hideHand(); P.say('יופי! עוד שורה'); if (!G.rowDone[2]) { G.rcl[2].classList.add('tut'); later(() => { if (G.tut === 2) showHand([2, 4, 2, 0]); }, 500); } else tutStep();
  } else if (G.tut === 2 && G.rowDone[2]) {
    G.tut = 0; hideHand(); save.tut = true; store(); later(() => { if (!G.over) P.say('עכשיו אתם!'); }, 1300);
  }
}

// ---------- win: colours flip in, then the pixels melt into a drawing ----------
function placeReveal(rv) {
  if (rv.classList.contains('mid')) { // once the clues are gone the drawing moves to the middle of the paper
    const pp = $('paper'), w = pp.offsetWidth, h = pp.offsetHeight, S = Math.min(w, h) - 12;
    Object.assign(rv.style, { left: (w - S) / 2 + 'px', top: (h - S) / 2 - 6 + 'px', width: S + 'px', height: S + 'px' }); return;
  }
  const pad = L.gw / G.N * .6; Object.assign(rv.style, { left: L.gx - pad + 'px', top: L.gy - pad + 'px', width: L.gw + pad * 2 + 'px', height: L.gw + pad * 2 + 'px' });
}
function win() {
  const { p, N } = G; G.over = true; G.lock = true; stroke = null; clearInterval(tick); P.stopMusic(); hideHand(); hot(-1, -1);
  const secs = Math.max(1, Math.round(G.t)), s = stars();
  const paper = $('paper');
  if (L.zoom) { fit(true); paper.animate([{ transform: 'scale(1.18)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); }
  G.cells.forEach((el, i) => { const r = i / N | 0, c = i % N; if (p.sol[r][c]) { el.style.setProperty('--pc', COL[p.rows[r][c]]); el.style.setProperty('--d', ((r + c) * 32) + 'ms'); } });
  paper.classList.add('win');
  for (let i = 0; i < 2 * N - 1; i += 2) P.tone(523 * Math.pow(2, PENTA[Math.min(12, i / 2 | 0)] / 12), .16, { type: 'sine', at: i * .032, vol: .06 });
  const wait = (2 * N - 1) * 32 + 550;
  later(() => {
    paper.insertAdjacentHTML('beforeend', art(p, .02).replace('<svg ', '<svg id="reveal" '));
    const rv = $('reveal'); placeReveal(rv); void rv.offsetWidth; rv.classList.add('on');
    const blurs = rv.querySelectorAll('feGaussianBlur'), t0 = performance.now();
    const melt = now => { const k = Math.min(1, (now - t0) / 750); blurs.forEach(b => b.setAttribute('stdDeviation', (.02 + .36 * (1 - Math.pow(1 - k, 3))).toFixed(3))); if (k < 1 && !document.hidden) requestAnimationFrame(melt); else blurs.forEach(b => b.setAttribute('stdDeviation', '.38')); };
    requestAnimationFrame(melt);
    later(() => { G.cells.forEach(el => { el.style.transition = 'opacity .3s'; el.style.opacity = 0; }); }, 300);
    later(() => { rv.classList.add('mid'); placeReveal(rv); }, 820);
    later(() => { rv.classList.add('boing'); P.hiss(.2, 1400, .05); [659, 784, 988, 1319].forEach((f, i) => P.tone(f, .22, { type: 'sine', at: i * .08, vol: .09 })); }, 1450);
    later(() => { paper.insertAdjacentHTML('beforeend', `<div id="name">${p.name}</div>`); P.say(p.say); P.confetti(40); }, 1700);
  }, wait);
  later(() => endScreen(p, secs, s), wait + 3800);
}
function endScreen(p, secs, s) {
  const prev = save.done[p.id], rec = prev && secs < prev.t;
  save.done[p.id] = { t: prev ? Math.min(prev.t, secs) : secs, s: Math.max(prev ? prev.s : 0, s) }; store();
  $('endpic').innerHTML = art(p) + `<span class="tag">${p.name}</span>`;
  $('eh').textContent = s === 3 ? 'מושלם!' : 'כל הכבוד!';
  $('stars').innerHTML = [0, 1, 2].map(i => STAR(i < s ? '' : 'off', i)).join('');
  $('sum').textContent = `${fmt(secs)}${rec ? ' · שיא חדש!' : prev ? ` · השיא: ${fmt(prev.t)}` : ''}`;
  const nx = nextPuzzle(p); $('go-next').classList.toggle('hidden', !nx);
  $('end').classList.remove('hidden'); P.sfx.win(); P.confetti(70);
  later(() => { if (rec) P.say('שיא חדש!'); else if (s === 3) P.say('שלושה כוכבים!'); else P.say('כל הכבוד!'); }, 900);
  if (Object.keys(save.done).length === PUZ.length && !prev) later(() => P.say('גיליתם את כל הציורים!'), 2600);
}
function nextPuzzle(p) {
  const l = bySize(p.n), i = l.indexOf(p);
  const same = l.slice(i + 1).find(x => !save.done[x.id]) || l.find(x => !save.done[x.id]); if (same) return same;
  for (const n of SIZES) { if (n <= p.n) continue; const q = bySize(n).find(x => !save.done[x.id] && isOpen(x)); if (q) return q; }
  return l[i + 1] || null;
}
$('go-next').onclick = () => { const nx = nextPuzzle(G.p); if (nx) { save.tab = nx.n; store(); start(nx); } else menu(); };
$('to-album').onclick = () => { save.tab = G.p.n; store(); menu(); };
$('again').onclick = () => start(G.p);
$('back').onclick = () => { P.sfx.tap(); menu(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { P.hush(); P.stopMusic(); stroke = null; } else if (G) { G.last = performance.now(); if (!G.over && !$('game').classList.contains('hidden')) tune(); } });

document.querySelectorAll('.mute').forEach(P.muteButton); setPal(false); menu();

// test hooks for the bot (no effect on play)
window.__nono = { PUZ, solveAll, lineSolve, get G() { return G; }, start: id => start(PUZ.find(p => p.id === id)), apply: (r, c, act = 'fill') => { stroke = { act, n: 0 }; apply(r, c); stroke = null; }, save };
})();
