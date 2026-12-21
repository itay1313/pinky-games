(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_hockey', KINDS = Object.keys(A.KINDS);
const save = Object.assign({ pets: ['bunny', 'panda'], help: [false, false], wins: [0, 0, 0] }, P.store.get(KEY, {}));
if (!Array.isArray(save.wins)) save.wins = [0, 0, 0]; while (save.wins.length < 4) save.wins.push(0);
const COL = [{ c: '#f0385b', d: '#b91c42', l: '#ffb3c2' }, { c: '#2bb3a3', d: '#1c8577', l: '#9fe0d2' }];
// rink in logical units: 560 wide, L long (grows with the screen's shape). Player 0 at the bottom (L), player 1 at the top (0).
const WL = 560, CR = 84, BW = 22, POCKET = 44, PR = 26, MR = [46, 64], GW = [214, 150], WIN = 5, MAXV = 1800, E_M = .92, E_W = .86;
const LEVELS = [
  { name: 'קל', sp: 240, re: .5, err: 64, home: 150, push: .4, face: { mood: 'happy' } },
  { name: 'בינוני', sp: 560, re: .16, err: 26, home: 118, push: .75, face: {} },
  { name: 'קשה', sp: 640, re: .12, err: 22, home: 112, push: 1, face: { glasses: 'shades' } },
  { name: 'אלופים', sp: 1250, re: .05, err: 8, home: 104, push: 1, predict: true, face: { glasses: 'shades', hat: 'crown' } },
];
const open = i => i < 3 || save.wins[2] > 0;
// keeps every match close: a computer that is far ahead eases off a little, one that is far behind tightens up
function grip() { if (!solo || !pl.length) return 1; const d = pl[1].score - pl[0].score; return d >= 2 ? .78 : d === 1 ? .92 : d <= -2 && lvl > 0 ? 1.1 : 1; }
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;

const cv = $('c'), g = cv.getContext('2d'), bgc = document.createElement('canvas'), bg = bgc.getContext('2d');
let W, H, dpr, L = 960, S = 1, CX = 0, CY = 0, rot = 0, portrait = true;
let shake = 0, freeze = 0, unlocked = false, st = 'menu', solo = false, lvl = 0, pl = [], puck = null, t = 0, count = 0, gt = 0, cheer = null, bits = [], lastSnd = 0, ai = { cool: 0, tx: WL / 2, ty: 120 }, watch = null, winner = -1, sayT = 0;
const flakes = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), r: R(1.2, 3.2), v: R(10, 26), w: R(0, 6) }));

// ---------- pictures ----------
const headBox = '62 -34 276 326';
const headImg = (k, o) => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(A.svg(A.head(k, o), headBox, 'width="276" height="326"')); return im; };
const heads = {}, bodies = {};
KINDS.forEach(k => { heads[k] = [headImg(k, {}), headImg(k, { mood: 'happy' })]; bodies[k] = A.image(k, { mood: 'happy', hat: 'party' }, 300); });
const ok = im => im && im.complete && im.naturalWidth;
const malletSVG = (k, i, extra = {}) => A.svg(`<circle cx="200" cy="215" r="178" fill="${COL[i].d}"/><circle cx="200" cy="200" r="178" fill="${COL[i].c}"/><circle cx="200" cy="200" r="138" fill="#fff6e6" opacity=".35"/><g transform="translate(200 200) scale(.92) translate(-200 -150)">${A.head(k, extra)}</g>`, '10 0 380 400');
const TROPHY = '<svg viewBox="0 0 24 24"><path d="M7 3h10v5a5 5 0 0 1-10 0Z" fill="#ffc93c"/><path d="M7 5H4q0 5 4 6M17 5h3q0 5-4 6" fill="none" stroke="#d99a00" stroke-width="1.8" stroke-linecap="round"/><path d="M10.5 13h3v3h-3Z M8 20q0-4 4-4t4 4Z" fill="#d99a00"/></svg>';
const helpIcon = (on, c) => `<svg viewBox="0 0 44 40"><rect x="2" y="3" width="40" height="7" rx="3.5" fill="#4a1030" opacity=".15"/><rect x="${on ? 15 : 10}" y="3" width="${on ? 14 : 24}" height="7" rx="3.5" fill="#4a1030"/><circle cx="22" cy="${on ? 25 : 28}" r="${on ? 14 : 9}" fill="${c}"/><circle cx="22" cy="${on ? 25 : 28}" r="${on ? 6 : 4}" fill="#fff6e6" opacity=".6"/></svg>`;
$('flakes').innerHTML = flakes.map(f => `<circle cx="${f.x * 100}%" cy="${f.y * 60}%" r="${f.r}" fill="#fff" opacity=".55"/>`).join('');

// ---------- layout ----------
function safe() { const cs = getComputedStyle($('probe')); return ['Top', 'Right', 'Bottom', 'Left'].map(s => parseFloat(cs['padding' + s]) || 0); }
function layout() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = bgc.width = Math.round(W * dpr); cv.height = bgc.height = Math.round(H * dpr);
  const [st0, sr, sb, sl] = safe(), aw = W - sl - sr - 12, ah = H - st0 - sb - 12;
  portrait = ah >= aw; rot = portrait ? 0 : -Math.PI / 2;
  const long = portrait ? ah : aw, short = portrait ? aw : ah, wide = WL + BW * 2;
  const nL = clamp(long / short * wide - 2 * (BW + POCKET), 760, 1150);
  if (pl.length && Math.abs(nL - L) > .5) { const k = nL / L; pl.forEach(p => { p.y *= k; p.ty *= k; }); if (puck) puck.y *= k; ai.ty *= k; }
  L = nL; S = Math.min(long / (L + 2 * (BW + POCKET)), short / wide);
  CX = sl + 6 + aw / 2; CY = st0 + 6 + ah / 2;
  pl.forEach(p => { const [x, y] = clampM(p, p.x, p.y); p.x = p.tx = x; p.y = p.ty = y; });
  paintRink(); placeButtons();
}
function placeButtons() {
  const b = $('pause'), m = $('mute2'), half = 26, mid = toScreen(WL / 2, L / 2);
  if (portrait) { const [, sr, , sl] = safe(); b.style.cssText = `left:${Math.max(4, sl + 2)}px;top:${mid[1] - half}px`; m.style.cssText = `right:${Math.max(4, sr + 2)}px;top:${mid[1] - half}px`; }
  else { const [st0, , sb] = safe(); b.style.cssText = `left:${mid[0] - half}px;top:${Math.max(4, st0 + 2)}px`; m.style.cssText = `left:${mid[0] - half}px;bottom:${Math.max(4, sb + 2)}px`; }
}
function frame(c) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.translate(CX, CY); c.scale(S, S); c.rotate(rot); c.translate(-WL / 2, -L / 2); }
function toScreen(x, y) { x -= WL / 2; y -= L / 2; const c = Math.cos(rot), s = Math.sin(rot); return [CX + S * (x * c - y * s), CY + S * (x * s + y * c)]; }
function toLogical(sx, sy) { const u = (sx - CX) / S, v = (sy - CY) / S, c = Math.cos(-rot), s = Math.sin(-rot); return [u * c - v * s + WL / 2, u * s + v * c + L / 2]; }
const flip = i => portrait && !solo && i === 1;
const turn = i => -rot + (flip(i) ? Math.PI : 0);
// screen direction "down" in logical units, so every shadow falls the same way
const down = () => portrait ? [0, 1] : [-1, 0];

function rinkPath(c, k) { c.beginPath(); c.roundRect(-k, -k, WL + 2 * k, L + 2 * k, CR + k); }
function paintRink() {
  const c = bg; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#5fb3dc'; c.fillRect(0, 0, bgc.width, bgc.height);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? '#7cc4e4' : '#6dbbe0'; c.beginPath(); c.ellipse(rnd() * W, rnd() * H, 30 + rnd() * 90, 14 + rnd() * 30, 0, 0, 7); c.fill(); }
  frame(c); const [dx, dy] = down();
  // the snow bank, lit from above
  c.fillStyle = '#2c6f94'; c.save(); c.translate(dx * 10, dy * 10); rinkPath(c, BW + 4); c.fill(); c.restore();
  c.fillStyle = '#fff'; rinkPath(c, BW + 4); c.fill(); c.fillStyle = '#d3eefa'; rinkPath(c, BW * .45); c.fill();
  // goal pockets cut into the bank
  [1, 0].forEach(i => { const gw = goalW(i), x0 = WL / 2 - gw / 2, y0 = i ? -POCKET : L; c.fillStyle = COL[i].d; c.beginPath(); c.roundRect(x0, y0, gw, POCKET, i ? [18, 18, 0, 0] : [0, 0, 18, 18]); c.fill(); c.save(); c.clip(); c.strokeStyle = '#ffffff70'; c.lineWidth = 3; for (let k = -POCKET; k < gw + POCKET; k += 16) { c.beginPath(); c.moveTo(x0 + k, y0); c.lineTo(x0 + k + POCKET, y0 + POCKET); c.moveTo(x0 + k + POCKET, y0); c.lineTo(x0 + k, y0 + POCKET); c.stroke(); } c.restore(); });
  // ice
  c.save(); rinkPath(c, 0); c.fillStyle = '#eaf8fe'; c.fill(); c.clip();
  c.fillStyle = COL[1].c + '14'; c.fillRect(0, 0, WL, L / 2); c.fillStyle = COL[0].c + '10'; c.fillRect(0, L / 2, WL, L / 2);
  c.strokeStyle = '#ffffff'; c.lineCap = 'round';
  for (let i = 0; i < 38; i++) { c.globalAlpha = .5 + rnd() * .5; c.lineWidth = 1 + rnd() * 2.5; const x = rnd() * WL, y = rnd() * L, a = rnd() * 7, r = 60 + rnd() * 180; c.beginPath(); c.arc(x, y, r, a, a + .3 + rnd() * .7); c.stroke(); }
  c.globalAlpha = 1; c.fillStyle = '#cbe9f6'; for (let i = 0; i < 30; i++) { c.beginPath(); c.arc(rnd() * WL, rnd() * L, 1.5 + rnd() * 4, 0, 7); c.fill(); }
  // a big snowflake frozen under the centre
  c.save(); c.translate(WL / 2, L / 2); c.strokeStyle = '#c8e7f5'; c.lineWidth = 10; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -150); c.moveTo(0, -78); c.lineTo(-34, -112); c.moveTo(0, -78); c.lineTo(34, -112); c.moveTo(0, -120); c.lineTo(-20, -142); c.moveTo(0, -120); c.lineTo(20, -142); c.stroke(); } c.restore();
  c.strokeStyle = '#4fa8e866'; c.lineWidth = 6; c.beginPath(); c.arc(WL / 2, L / 2, 96, 0, 7); c.stroke();
  c.strokeStyle = '#f0385b99'; c.lineWidth = 8; c.setLineDash([26, 16]); c.beginPath(); c.moveTo(0, L / 2); c.lineTo(WL, L / 2); c.stroke(); c.setLineDash([]);
  [0, 1].forEach(i => { const gw = goalW(i), y = i ? 0 : L; c.fillStyle = COL[i].c + '22'; c.strokeStyle = COL[i].c + '88'; c.lineWidth = 5; c.beginPath(); c.arc(WL / 2, y, gw / 2 + 24, i ? 0 : Math.PI, i ? Math.PI : 7); c.fill(); c.stroke(); });
  c.restore();
  // posts
  [0, 1].forEach(i => { const gw = goalW(i), y = i ? 0 : L; [-1, 1].forEach(s => { c.fillStyle = '#d99a00'; c.beginPath(); c.arc(WL / 2 + s * gw / 2 + dx * 2, y + dy * 2, 11, 0, 7); c.fill(); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(WL / 2 + s * gw / 2, y, 11, 0, 7); c.fill(); }); });
}
const goalW = i => GW[pl[i] && pl[i].help ? 1 : 0];

// ---------- game ----------
function newPlayer(i) {
  const help = !!save.help[i] && !(solo && i === 1);
  return { i, kind: save.pets[i], help, r: MR[help ? 1 : 0], x: WL / 2, y: i ? L * .14 : L * .86, tx: WL / 2, ty: i ? L * .14 : L * .86, vx: 0, vy: 0, ox: 0, oy: 0, pid: null, touched: false, score: 0, sq: 0, cheer: 0, shrug: 0 };
}
function start(one, level) {
  P.unlock(); P.sfx.good(); solo = one; if (level !== undefined) lvl = level; P.store.set(KEY, save);
  pl = [newPlayer(0), newPlayer(1)]; puck = { x: WL / 2, y: L / 2, vx: 0, vy: 0, sq: 0, pop: 1, sx: WL / 2, sy: L / 2 }; bits = []; cheer = null; winner = -1;
  ai = { cool: 0, tx: WL / 2, ty: LEVELS[lvl].home }; watch = { x: puck.x, y: puck.y, t: 0 };
  ['menu', 'levels', 'end', 'paused'].forEach(s => $(s).classList.add('hidden')); ['pause', 'mute2'].forEach(s => $(s).classList.remove('hidden'));
  layout(); st = 'count'; count = 2.55; P.say('מתחילים!'); music();
}
const music = () => P.music([0, 4, 7, 12, 11, 7, 4, null, 5, 9, 12, 9, 7, 4, 2, null], { root: 330, beat: 230, vol: .013 });

function clampM(p, x, y) {
  const r = p.r; x = clamp(x, r, WL - r); y = p.i ? clamp(y, r, L / 2 - r * .8) : clamp(y, L / 2 + r * .8, L - r);
  const ccx = x < CR ? CR : x > WL - CR ? WL - CR : null, ccy = y < CR ? CR : y > L - CR ? L - CR : null;
  if (ccx !== null && ccy !== null) { const dx = x - ccx, dy = y - ccy, d = hyp(dx, dy), m = CR - r; if (d > m) { x = ccx + dx / d * m; y = ccy + dy / d * m; } }
  return [x, y];
}
function aiThink() {
  const c = LEVELS[lvl], q = grip(), err = c.err / q, p = pl[1], gx = WL / 2, my = puck.y < L / 2 + 4, gw = goalW(1);
  if (my && !(lvl === 0 && hyp(puck.vx, puck.vy) > 650)) {
    const ax = gx + R(-1, 1) * (err * 2 + 40), ay = L + 60; let dx = ax - puck.x, dy = ay - puck.y; const d = hyp(dx, dy); dx /= d; dy /= d;
    const reach = p.r + PR + 10, bx = puck.x - dx * reach, by = puck.y - dy * reach;
    if (by < p.r + 4) return [puck.x, puck.y]; // pinned against our wall: just push it out
    if (p.y < puck.y - 6 && hyp(p.x - bx, p.y - by) < 70) return [puck.x + dx * 160 * c.push, puck.y + dy * 160 * c.push];
    if (p.y > puck.y - 12) return [puck.x + (p.x < puck.x ? -1 : 1) * (reach + 24), puck.y - reach * .6];
    return [bx, by];
  }
  let px = puck.x;
  if (c.predict && q > .8 && puck.vy < -40) { const tt = (c.home - puck.y) / puck.vy, span = WL - 2 * PR; let x = puck.x - PR + puck.vx * tt; x = ((x % (2 * span)) + 2 * span) % (2 * span); px = PR + (x > span ? 2 * span - x : x); }
  return [gx + clamp(px - gx, -gw / 2, gw / 2) * (lvl ? .85 : .5) + R(-1, 1) * err, c.home + (lvl === 0 ? Math.sin(t * 1.3) * 30 : 0)];
}
function moveMallets(dt) {
  if (solo) { const c = LEVELS[lvl]; ai.cool -= dt; if (ai.cool <= 0 && st !== 'count') { ai.cool = c.re / grip(); [ai.tx, ai.ty] = aiThink(); } pl[1].tx = ai.tx; pl[1].ty = ai.ty; }
  pl.forEach(p => {
    const [tx, ty] = clampM(p, p.tx, p.ty), sp = (solo && p.i === 1 ? LEVELS[lvl].sp * grip() : 7000) * dt;
    let dx = tx - p.x, dy = ty - p.y; const d = hyp(dx, dy); if (d > sp) { dx *= sp / d; dy *= sp / d; }
    p.ox = p.x; p.oy = p.y; p.nx = p.x + dx; p.ny = p.y + dy;
    const vx = dx / dt, vy = dy / dt, v = hyp(vx, vy), k = v > 2600 ? 2600 / v : 1; p.vx = vx * k; p.vy = vy * k;
    p.sq *= Math.pow(.002, dt); if (p.cheer > 0) p.cheer -= dt; if (p.shrug > 0) p.shrug -= dt;
  });
}
function physics(dt) {
  const move = Math.max(hyp(puck.vx, puck.vy) * dt, ...pl.map(p => hyp(p.nx - p.ox, p.ny - p.oy))), n = clamp(Math.ceil(move / 7), 1, 24), h = dt / n;
  for (let k = 1; k <= n; k++) {
    pl.forEach(p => { p.x = p.ox + (p.nx - p.ox) * k / n; p.y = p.oy + (p.ny - p.oy) * k / n; });
    if (puck.gone) continue;
    puck.x += puck.vx * h; puck.y += puck.vy * h;
    pl.forEach(hit); walls();
    if (puck.y < -PR * .7) return goal(0);
    if (puck.y > L + PR * .7) return goal(1);
  }
  if (puck.gone) return;
  const f = Math.pow(.72, dt); puck.vx *= f; puck.vy *= f; puck.sq *= Math.pow(.001, dt);
  if (!isFinite(puck.x + puck.y + puck.vx + puck.vy) || puck.x < -60 || puck.x > WL + 60 || puck.y < -POCKET - 60 || puck.y > L + POCKET + 60) reset();
  // never stuck: if it has barely moved for a while, give it a gentle push toward the middle
  watch.t += st === 'count' ? -watch.t : dt; if (hyp(puck.x - watch.x, puck.y - watch.y) > 34) watch = { x: puck.x, y: puck.y, t: 0 };
  else if (watch.t > 2.6) { const dx = WL / 2 - puck.x, dy = (puck.y < L / 2 ? L * .32 : L * .68) - puck.y, d = hyp(dx, dy) || 1; puck.vx = dx / d * 320; puck.vy = dy / d * 320; sparkle(puck.x, puck.y, ['#fff', '#ffc93c'], 10); P.tone(700, .12, { type: 'sine', to: 1000, vol: .06 }); watch = { x: puck.x, y: puck.y, t: 0 }; }
}
function hit(p) {
  const dx = puck.x - p.x, dy = puck.y - p.y, d = hyp(dx, dy) || .01, min = p.r + PR; if (d >= min) return;
  const nx = d > .02 ? dx / d : 0, ny = d > .02 ? dy / d : (p.i ? 1 : -1);
  puck.x = p.x + nx * min; puck.y = p.y + ny * min;
  const vn = (puck.vx - p.vx) * nx + (puck.vy - p.vy) * ny; if (vn >= 0) return;
  puck.vx -= (1 + E_M) * vn * nx; puck.vy -= (1 + E_M) * vn * ny; cap();
  const imp = -vn; if (imp > 1150 && freeze <= 0) { freeze = .05; shake = Math.max(shake, .18); }
  if (imp > 120) { puck.sq = Math.min(1, imp / 1400); puck.ang = Math.atan2(ny, nx); p.sq = Math.min(1, imp / 1600); }
  if (imp > 60 && t - lastSnd > .05) { lastSnd = t; const q = Math.min(1, imp / 1500); P.tone(300 + q * 420, .09, { type: 'sine', to: 180 + q * 300, vol: .07 + q * .1 }); P.hiss(.05, 3200, .02 + q * .04); if (q > .55) P.buzz(8); }
  if (imp > 500) sparkle(puck.x - nx * PR, puck.y - ny * PR, ['#fff', '#bfe6f5', COL[p.i].l], Math.min(14, imp / 90 | 0));
}
const cap = () => { const v = hyp(puck.vx, puck.vy); if (v > MAXV) { puck.vx *= MAXV / v; puck.vy *= MAXV / v; } };
function walls() {
  const r = PR, gt0 = goalW(1) / 2, gb = goalW(0) / 2, mx = WL / 2; let bump = 0;
  const reflect = (nx, ny) => { const vn = puck.vx * nx + puck.vy * ny; if (vn < 0) { puck.vx -= (1 + E_W) * vn * nx; puck.vy -= (1 + E_W) * vn * ny; bump = Math.max(bump, -vn); } };
  if (puck.y < 0 || puck.y > L) { const gw = puck.y < 0 ? gt0 : gb; puck.x = clamp(puck.x, mx - gw + r, mx + gw - r); }
  else {
    const ccx = puck.x < CR ? CR : puck.x > WL - CR ? WL - CR : null, ccy = puck.y < CR ? CR : puck.y > L - CR ? L - CR : null;
    if (ccx !== null && ccy !== null) { const dx = puck.x - ccx, dy = puck.y - ccy, d = hyp(dx, dy), m = CR - r; if (d > m) { puck.x = ccx + dx / d * m; puck.y = ccy + dy / d * m; reflect(-dx / d, -dy / d); } }
    if (puck.x < r) { puck.x = r; reflect(1, 0); } if (puck.x > WL - r) { puck.x = WL - r; reflect(-1, 0); }
    if (puck.y < r && Math.abs(puck.x - mx) > gt0) { puck.y = r; reflect(0, 1); }
    if (puck.y > L - r && Math.abs(puck.x - mx) > gb) { puck.y = L - r; reflect(0, -1); }
  }
  [[mx - gt0, 0], [mx + gt0, 0], [mx - gb, L], [mx + gb, L]].forEach(([x, y]) => { const dx = puck.x - x, dy = puck.y - y, d = hyp(dx, dy), m = r + 11; if (d < m && d > 0) { puck.x = x + dx / d * m; puck.y = y + dy / d * m; reflect(dx / d, dy / d); } });
  if (bump > 80 && t - lastSnd > .05) { lastSnd = t; P.tone(170 + Math.min(bump, 1500) * .12, .07, { type: 'triangle', to: 120, vol: .04 + Math.min(bump, 1500) / 1500 * .06 }); }
}
function reset() { puck = { x: WL / 2, y: L / 2, vx: 0, vy: 0, sq: 0, pop: 1 }; P.sfx.pop(); watch = { x: puck.x, y: puck.y, t: 0 }; }
function sparkle(x, y, c, n, sp = 1) { for (let i = 0; i < n; i++) { const a = R(0, 7), v = R(80, 420) * sp; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: c[i % c.length], l: 1, r: R(3, 7) }); } }

function goal(i) {
  const p = pl[i], o = pl[1 - i], fast = hyp(puck.vx, puck.vy) > 1250; p.score++; puck.gone = true; puck.vx = puck.vy = 0;
  const gy = i ? L : 0; sparkle(WL / 2, gy, ['#ffc93c', '#fff', COL[i].c], 34, 1.4);
  p.cheer = 2.2; o.shrug = 1.8; cheer = { i, t: 0 }; P.buzz(30); shake = fast ? .5 : .35;
  [0, 4, 7, 12].forEach((n, k) => P.tone(523 * Math.pow(2, n / 12), .22, { type: 'sine', at: k * .07, vol: .12 }));
  if (p.score >= WIN) { st = 'won'; gt = 2.8; winner = i; P.stopMusic(); setTimeout(P.sfx.win, 250); P.confetti(solo && i === 1 ? 40 : 110); P.say(solo && i === 1 ? 'איזה משחק!' : 'ניצחון!'); return; }
  st = 'goal'; gt = 1.8; P.say(p.score === WIN - 1 ? 'נקודה אחרונה!' : fast ? 'איזה גול!' : 'גול!');
}
function faceoff() {
  const i = 1 - cheer.i; // the one who let it in serves
  puck = { x: WL / 2, y: i ? L * .27 : L * .73, vx: 0, vy: 0, sq: 0, pop: 1 }; watch = { x: puck.x, y: puck.y, t: 0 };
  pl.forEach(p => { const d = hyp(p.x - puck.x, p.y - puck.y), m = p.r + PR + 6; if (d < m) { p.y = p.i ? Math.max(p.r, puck.y - m) : Math.min(L - p.r, puck.y + m); p.ty = p.y; } });
  P.tone(660, .1, { type: 'sine', to: 880, vol: .08 }); st = 'play'; cheer = null;
}
function showEnd() {
  st = 'end'; const w = pl[winner], o = pl[1 - winner], youWon = !solo || winner === 0;
  unlocked = false;
  if (solo && winner === 0) { unlocked = lvl === 2 && !save.wins[2]; save.wins[lvl]++; P.store.set(KEY, save); }
  $('winner').innerHTML = A.svg(A.draw(w.kind, { mood: 'happy', hat: 'crown' }), '0 -60 400 485', 'class="hi"') + A.svg(A.draw(o.kind, { mood: 'happy', hat: o.kind === w.kind ? 'bow' : null }), '0 -60 400 485', 'class="lo"');
  $('e-t').textContent = !solo ? `${A.KINDS[w.kind].name} ניצח!` : youWon ? 'ניצחת!' : 'איזה משחק!';
  const sub = unlocked ? 'נפתחה רמת האלופים!' : solo ? (youWon ? `כבר ${save.wins[lvl]} ניצחונות ברמה ${LEVELS[lvl].name}` : 'עוד סיבוב, והפעם זה שלך') : 'משחק מעולה, לשתיכן';
  $('e-p').innerHTML = `${w.score} : ${o.score}<small>${sub}</small>`;
  $('end').classList.remove('hidden'); ['pause', 'mute2'].forEach(s => $(s).classList.add('hidden'));
  clearTimeout(sayT); sayT = setTimeout(() => { if (st === 'end') P.say(unlocked ? 'נפתחה רמת האלופים!' : 'עוד סיבוב?'); }, 1600);
}

function update(dt) {
  if (shake > 0) shake = Math.max(0, shake - dt);
  if (st === 'menu' || st === 'pause' || !pl.length || dt <= 0) return;
  if (freeze > 0) { freeze -= dt; return; }
  if (st !== 'end') {
    if (st === 'count') { const a = Math.ceil(count / .85); count -= dt; if (Math.ceil(count / .85) !== a) P.tone(count > 0 ? 520 : 1040, .2, { type: 'sine', vol: .12 }); if (count <= 0) st = 'play'; }
    moveMallets(dt);
    if (st === 'goal' || st === 'won') { pl.forEach(p => { p.x = p.nx; p.y = p.ny; }); cheer.t += dt; gt -= dt; if (gt <= 0) st === 'goal' ? faceoff() : showEnd(); }
    else physics(dt);
  }
  if (puck && puck.pop > 0) puck.pop -= dt * 2.5;
  if (puck && !puck.gone && hyp(puck.vx, puck.vy) > 1250 && Math.random() < .5) sparkle(puck.x, puck.y, ['#ffc93c', '#fff'], 1, .3);
  bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= Math.pow(.05, dt); b.vy *= Math.pow(.05, dt); b.l -= dt * 1.5; }); bits = bits.filter(b => b.l > 0);
}

// ---------- drawing ----------
function drawMallet(p) {
  const [dx, dy] = down(), r = p.r, sq = p.sq, a = turn(p.i);
  g.fillStyle = '#2c6f9433'; g.beginPath(); g.ellipse(p.x + dx * 9, p.y + dy * 9, r * 1.02, r * 1.02, 0, 0, 7); g.fill();
  g.save(); g.translate(p.x, p.y); g.scale(1 + sq * .14, 1 + sq * .14);
  g.fillStyle = COL[p.i].d; g.beginPath(); g.arc(dx * 5, dy * 5, r, 0, 7); g.fill();
  g.fillStyle = COL[p.i].c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.fillStyle = '#fff6e655'; g.beginPath(); g.arc(0, 0, r * .74, 0, 7); g.fill();
  g.rotate(a + (p.shrug > 0 ? Math.sin(p.shrug * 9) * .22 * Math.min(1, p.shrug) : 0));
  const im = heads[p.kind][p.cheer > 0 ? 1 : 0], hw = r * 1.55, hh = hw * 326 / 276, bounce = p.cheer > 0 ? -Math.abs(Math.sin(t * 11)) * r * .2 : 0, lift = p.shrug > 0 ? -Math.min(1, p.shrug) * r * .12 : 0;
  if (ok(im)) g.drawImage(im, -hw * .5, -hh * .61 + bounce + lift + r * .1, hw, hh);
  g.restore();
}
function drawPuck() {
  if (!puck || puck.gone) return; const [dx, dy] = down(), v = hyp(puck.vx, puck.vy), pop = puck.pop > 0 ? 1 + Math.sin(puck.pop * Math.PI) * .35 : 1;
  if (v > 500) { g.strokeStyle = v > 1200 ? '#ffc93c' : '#ffffff'; g.globalAlpha = Math.min(.7, (v - 500) / 1200); g.lineWidth = PR * 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(puck.x, puck.y); g.lineTo(puck.x - puck.vx * .06, puck.y - puck.vy * .06); g.stroke(); g.globalAlpha = 1; }
  g.fillStyle = '#2c6f9440'; g.beginPath(); g.arc(puck.x + dx * 6, puck.y + dy * 6, PR, 0, 7); g.fill();
  g.save(); g.translate(puck.x, puck.y); g.rotate(puck.ang || 0); g.scale((1 - puck.sq * .28) * pop, (1 + puck.sq * .18) * pop);
  g.fillStyle = '#2a0a1c'; g.beginPath(); g.arc(dx * 3, dy * 3, PR, 0, 7); g.fill();
  g.fillStyle = '#4a1030'; g.beginPath(); g.arc(0, 0, PR, 0, 7); g.fill();
  g.strokeStyle = '#ffc93c'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, PR * .62, 0, 7); g.stroke();
  g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(-PR * .35, -PR * .4, PR * .28, PR * .14, -.6, 0, 7); g.fill();
  g.restore();
}
function drawScore(p) {
  const y = p.i ? L * .3 : L * .7; g.save(); g.translate(WL / 2, y); g.rotate(turn(p.i));
  g.font = '700 190px Karantina'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = COL[p.i].c + '30'; g.fillText(p.score, 0, -8);
  for (let k = 0; k < WIN; k++) { const x = (k - (WIN - 1) / 2) * 34, on = k < p.score; g.beginPath(); g.arc(x, -104, on ? 11 : 8, 0, 7); if (on) { g.fillStyle = '#ffc93c'; g.fill(); } else { g.fillStyle = '#ffffffcc'; g.fill(); g.strokeStyle = COL[p.i].c + '66'; g.lineWidth = 3; g.stroke(); } }
  g.restore();
}
function drawHint(p) { // pulsing ring until a finger takes the mallet
  if (p.touched || (solo && p.i === 1)) return; const k = (t * 1.4) % 1;
  g.strokeStyle = COL[p.i].c; g.globalAlpha = 1 - k; g.lineWidth = 6; g.beginPath(); g.arc(p.x, p.y, p.r + 10 + k * 50, 0, 7); g.stroke(); g.globalAlpha = 1;
  g.save(); g.translate(p.x, p.y); g.rotate(turn(p.i)); const b = Math.sin(t * 5) * 8; g.translate(p.r * .9 + 18, p.r * .6 + b);
  g.fillStyle = '#fff6e6'; g.strokeStyle = '#4a1030'; g.lineWidth = 4; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-6, 0); g.lineTo(-6, -34); g.arc(0, -34, 6, Math.PI, 0); g.lineTo(6, -10); g.lineTo(22, -6); g.quadraticCurveTo(30, -4, 28, 8); g.lineTo(24, 28); g.lineTo(-4, 28); g.lineTo(-16, 8); g.quadraticCurveTo(-18, 0, -6, 0); g.fill(); g.stroke(); g.restore();
}
function drawCheer() {
  if (!cheer) return; const i = cheer.i, p = pl[i], ct = cheer.t, dur = st === 'won' ? 2.8 : 1.8, im = bodies[p.kind];
  const k = Math.min(1, ct / .35), ease = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2), fade = Math.min(1, (dur - ct) * 3), y = i ? L * .25 : L * .75;
  g.save(); g.globalAlpha = Math.max(0, fade); g.translate(WL / 2, y); g.rotate(turn(i)); g.scale(ease, ease);
  const hop = -Math.abs(Math.sin(ct * 9)) * 26, w = Math.min(260, L * .26), h = w * 475 / 400;
  if (ok(im)) { g.save(); g.translate(0, hop + h * .32); g.rotate(Math.sin(ct * 9) * .06); g.drawImage(im, -w / 2, -h, w, h); g.restore(); }
  g.font = '700 120px Karantina'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#4a1030';
  const txt = st === 'won' ? 'ניצחון!' : 'גול!'; g.strokeText(txt, 0, -h * .74); g.fillStyle = '#ffc93c'; g.fillText(txt, 0, -h * .74);
  g.restore();
}
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (st === 'menu' || !pl.length) { g.clearRect(0, 0, cv.width, cv.height); return; }
  g.drawImage(bgc, 0, 0);
  frame(g); pl.forEach(drawScore);
  bits.forEach(b => { g.globalAlpha = Math.max(0, b.l); g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  drawPuck(); pl.forEach(drawMallet); if (st === 'count' || st === 'play') pl.forEach(drawHint); drawCheer();
  // light snowfall over everything, in screen space
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#ffffff'; g.globalAlpha = .55;
  flakes.forEach(f => { const y = ((f.y * H + t * f.v) % (H + 10)) - 5, x = f.x * W + Math.sin(t * .8 + f.w) * 8; g.beginPath(); g.arc(x, y, f.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  if (st === 'count' && count > 0) { const n = Math.ceil(count / .85), f = 1 - (count % .85) / .85, sz = Math.round(Math.min(W, H) * .42 * (1.25 - f * .25)); g.font = `700 ${sz}px Karantina`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = Math.max(10, sz * .07); g.strokeStyle = '#4a1030'; g.globalAlpha = Math.min(1, (1 - f) * 4); g.strokeText(n, CX, CY); g.fillStyle = '#ffc93c'; g.fillText(n, CX, CY); g.globalAlpha = 1; g.textBaseline = 'alphabetic'; }
}
let prev = 0;
let shook = false;
function loop(now) {
  const dt = Math.min(.033, (now - prev) / 1000 || 0); prev = now;
  if (!document.hidden) {
    t += dt; update(dt); draw();
    if (shake > 0 && !RM) { const a = Math.min(1, shake * 3) * 9; cv.style.transform = `translate(${R(-a, a).toFixed(1)}px,${R(-a, a).toFixed(1)}px)`; shook = true; }
    else if (shook) { cv.style.transform = ''; shook = false; }
  }
  requestAnimationFrame(loop);
}

// ---------- input ----------
function own(e) { const [x, y] = toLogical(e.clientX, e.clientY); return { x, y, i: solo ? 0 : (y > L / 2 ? 0 : 1) }; }
const live = () => st === 'count' || st === 'play' || st === 'goal' || st === 'won';
cv.addEventListener('pointerdown', e => {
  if (!live()) return; e.preventDefault(); P.unlock(); const o = own(e), p = pl[o.i];
  p.pid = e.pointerId; p.touched = true; p.tx = o.x; p.ty = o.y; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
});
cv.addEventListener('pointermove', e => {
  if (!live()) return; const p = pl.find(q => q.pid === e.pointerId);
  if (p) { const o = own(e); p.tx = o.x; p.ty = o.y; }
  else if (solo && e.pointerType === 'mouse' && pl[0].pid === null) { const o = own(e); pl[0].tx = o.x; pl[0].ty = o.y; pl[0].touched = true; }
});
const up = e => pl.forEach(p => { if (p.pid === e.pointerId) p.pid = null; });
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
document.addEventListener('visibilitychange', () => { pl.forEach(p => p.pid = null); if (document.hidden && !test.keep && (st === 'play' || st === 'count')) pause(); });
addEventListener('resize', () => { layout(); });

// ---------- screens ----------
let before = 'play'; const test = { keep: false };
function pause() { if (!live()) return; before = st; st = 'pause'; P.stopMusic(); $('paused').classList.remove('hidden'); }
function resume() { if (st !== 'pause') return; P.sfx.tap(); st = before; $('paused').classList.add('hidden'); if (before !== 'won') music(); }
function menu() {
  st = 'menu'; P.stopMusic(); clearTimeout(sayT); pl = []; puck = null; ['end', 'paused', 'levels', 'pause', 'mute2'].forEach(s => $(s).classList.add('hidden')); $('menu').classList.remove('hidden'); seats();
}
function seats() {
  $('seats').innerHTML = [0, 1].map(i => `<div class="seat ${i ? 'b' : ''}"><button class="pet" data-i="${i}" aria-label="להחליף חיה, עכשיו ${A.KINDS[save.pets[i]].name}">${malletSVG(save.pets[i], i)}</button><button class="help" data-h="${i}" aria-pressed="${!!save.help[i]}">${helpIcon(save.help[i], COL[i].c)}<span>עזרה לקטנה</span></button></div>`).join('');
}
$('seats').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; P.unlock();
  if (b.dataset.h !== undefined) { const i = +b.dataset.h; save.help[i] = !save.help[i]; save.help[i] ? P.tone(520, .14, { type: 'sine', to: 780, vol: .1 }) : P.tone(600, .12, { type: 'sine', to: 400, vol: .08 }); }
  else { const i = +b.dataset.i; let n = KINDS.indexOf(save.pets[i]); do n = (n + 1) % KINDS.length; while (KINDS[n] === save.pets[1 - i]); save.pets[i] = KINDS[n]; P.sfx.pop(); }
  P.store.set(KEY, save); seats();
});
function levels() {
  P.unlock(); P.sfx.tap(); $('menu').classList.add('hidden'); $('levels').classList.remove('hidden'); const k = save.pets[1];
  $('lvls').innerHTML = LEVELS.map((l, i) => !open(i) ? `<button class="lv lock" data-l="${i}" aria-label="רמת האלופים, נעולה"><svg class="face" viewBox="0 -30 400 330"><g opacity=".28" transform="translate(200 150) scale(.82) translate(-200 -165)">${A.head(k, l.face)}</g><g transform="translate(200 140)" fill="none" stroke="#4a1030" stroke-width="16" stroke-linecap="round"><rect x="-46" y="-6" width="92" height="74" rx="16" fill="#fff6e6"/><path d="M-26 -6 v-22 a26 26 0 0 1 52 0 v22"/></g></svg><b>${l.name}</b><small>מנצחים בקשה</small></button>` : `<button class="lv" data-l="${i}"><svg class="face" viewBox="0 -30 400 330">${i === 0 ? '<g fill="#2c6f94" font-family="Karantina" font-weight="700"><text x="300" y="40" font-size="60">z</text><text x="335" y="0" font-size="44">z</text></g>' : ''}<g transform="translate(200 150) scale(.82) translate(-200 -165)">${A.head(k, l.face)}</g>${i >= 2 ? `<path d="${A.star(330, 40, 26)}" fill="#ffc93c"/><path d="${A.star(68, 70, 16)}" fill="#ffc93c"/>` : ''}${i === 3 ? `<path d="${A.star(300, 270, 18)}" fill="#ffc93c"/><path d="${A.star(90, 250, 22)}" fill="#ffc93c"/>` : ''}</svg><b>${l.name}</b><small>${save.wins[i] ? TROPHY + save.wins[i] : ''}</small></button>`).join('');
}
$('lvls').addEventListener('click', e => {
  const b = e.target.closest('.lv'); if (!b) return;
  if (b.classList.contains('lock')) { b.animate([{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], 360); P.tone(200, .14, { type: 'sine', to: 160, vol: .1 }); P.say('קודם מנצחים ברמה קשה'); return; }
  start(true, +b.dataset.l);
});
$('two').onclick = () => start(false); $('one').onclick = levels; $('lv-back').onclick = () => { P.sfx.tap(); menu(); };
$('again').onclick = () => start(solo); $('home').onclick = menu; $('pause').onclick = () => { P.sfx.tap(); pause(); }; $('resume').onclick = resume; $('quit').onclick = menu;
document.querySelectorAll('.mute').forEach(P.muteButton);
if (document.fonts && document.fonts.load) document.fonts.load('700 60px Karantina');
if (/^(localhost|127\.)/.test(location.hostname)) window.__hockey = { test, get pl() { return pl; }, get puck() { return puck; }, set puck(v) { puck = v; }, get st() { return st; }, get L() { return L; }, toScreen, toLogical, update, goal, start, tick(n, fn) { for (let i = 0; i < n; i++) { if (fn) fn(i); t += 1 / 60; update(1 / 60); } draw(); return st; } };
layout(); seats(); requestAnimationFrame(loop);
})();
