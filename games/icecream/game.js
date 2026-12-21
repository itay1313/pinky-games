(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_icecream', KINDS = Object.keys(A.KINDS);
const old = P.store.get(KEY, {}) || {}, save = Object.assign({ pets: ['bunny', 'fox'], fast: [false, true], best: [0, 0], total: 0, cone: 0, hint: false }, old);
if (!Array.isArray(save.best)) save.best = [0, 0]; if (!Array.isArray(save.pets)) save.pets = ['bunny', 'fox']; if (!Array.isArray(save.fast)) save.fast = [false, true];
if (old.total === undefined && Array.isArray(old.best)) { save.total = (+old.best[0] || 0) + (+old.best[1] || 0); if (old.best.some(b => b > 0)) save.hint = true; } // players from before the cone shelf
// cones unlock with every scoop ever stacked
const CONES = [
  { need: 0, f: '#e8a557', l: '#c47f35', r: '#f5bd73' },
  { need: 30, f: '#e8a557', l: '#c47f35', r: '#6b3a2a', dip: '#8a5240' },
  { need: 75, f: '#ff9cc0', l: '#e8649a', r: '#ffd0e0' },
  { need: 140, f: '#e8a557', l: '#c47f35', r: '#fff6e6', dip: '#fff6e6', sp: true },
  { need: 220, f: '#ffc93c', l: '#e6a400', r: '#fff1b0', star: true },
];
const SPR = [['#f0385b', -30, 10, .6], ['#2bb3a3', -12, 18, -.5], ['#4fa8e8', 6, 9, 1.1], ['#ffc93c', 22, 17, .2], ['#f0385b', 34, 8, -.9], ['#2bb3a3', -2, 26, .9]];
const coneOK = i => CONES[i] && save.total >= CONES[i].need;
if (!coneOK(save.cone)) save.cone = 0;
function coneSVG(i, scoop = true) {
  const c = CONES[i], id = 'cc' + i + (scoop ? 's' : '');
  let lines = ''; for (let k = -8; k < 9; k++) lines += `M${k * 19} 0L${k * 19 + 70} 140M${k * 19} 0L${k * 19 - 70} 140`;
  const dip = c.dip ? `<path d="M-46 0H46V22Q38 34 30 22Q22 36 12 24Q2 38 -8 24Q-18 36 -26 22Q-34 34 -46 22Z" fill="${c.dip}"/>` + (c.sp ? SPR.map(([col, x, y, r]) => `<rect x="-6" y="-2.2" width="12" height="4.4" rx="2.2" fill="${col}" transform="translate(${x} ${y}) rotate(${r * 57})"/>`).join('') : '') : '';
  const star = c.star ? `<path d="${A.star(0, 62, 14)}" fill="#fff6e6"/>` : '';
  const top = scoop ? `<path d="M-46 -2A46 46 0 0 1 46 -2Q36 10 26 0Q16 12 6 0Q-4 12 -14 0Q-24 12 -34 0Q-40 8 -46 -2Z" fill="#ff8fb8"/><ellipse cx="-20" cy="-26" rx="9" ry="5" fill="#fff" opacity=".5" transform="rotate(-35 -20 -26)"/>` : '';
  return `<svg viewBox="-52 ${scoop ? -52 : -14} 104 ${scoop ? 196 : 158}"><clipPath id="${id}"><path d="M-44 0L44 0L12 122Q0 138 -12 122Z"/></clipPath><g clip-path="url(#${id})"><rect x="-50" y="0" width="100" height="140" fill="${c.f}"/><path d="${lines}" stroke="${c.l}" stroke-width="4"/>${dip}${star}</g><rect x="-50" y="-8" width="100" height="20" rx="10" fill="${c.r}"/>${top}</svg>`;
}
const RACE = 12, GAP = 50, RAD = 50, FL = [['#ff8fb8', '#e8649a'], ['#8fe0c4', '#57bd9c'], ['#fff1d6', '#ecd2a0'], ['#8a5240', '#693a2c'], ['#b79ce8', '#9274cf'], ['#ffb45e', '#ec9134'], ['#8fcdf5', '#5faee0']];
const cv = $('c'), g = cv.getContext('2d'); let W, H, dpr, count = 0, st = 'menu', sides = [], solo = false, t = 0, totalAtStart = 0, passed = false, said = {}, hintOn = false;
const once = (k, line) => { if (said[k]) return; said[k] = 1; P.say(line); };
const imgs = {}; KINDS.forEach(k => imgs[k] = [A.image(k), A.image(k, { mood: 'happy' })]);
const R = (a, b) => a + Math.random() * (b - a);

function size() {
  dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
  sides.forEach((s, i) => { s.w = solo ? W : W / 2; s.x = solo ? W / 2 : W * (i ? .25 : .75); s.S = Math.min(H / 700, s.w / 310); s.h = H / s.S; place(s); });
}
const place = s => { if (s.el && s.w) s.el.style.left = s.x + Math.min(s.w / 2 - s.el.offsetWidth / 2 - 8, 125 * s.S) + 'px'; };
addEventListener('resize', size);

function start(one) {
  P.unlock(); P.sfx.good(); solo = one; P.store.set(KEY, save); $('scores').innerHTML = '';
  totalAtStart = save.total; passed = false; said = {}; hintOn = !save.hint;
  sides = (one ? [0] : [0, 1]).map(i => ({ i, kind: save.pets[i], fast: save.fast[i], tower: [], falling: [], bits: [], cam: 0, combo: 0, lives: 3, cool: one ? .3 : 2.6, ph: i * 1.6, wob: 0, wv: 0, eat: 0, eaten: 0, look: 0, tops: [], happy: 0, text: null, cherry: 0 }));
  sides.forEach(s => { s.el = document.createElement('div'); s.el.className = 'score'; $('scores').appendChild(s.el); next(s); score(s); });
  size(); st = 'play'; count = one ? 0 : 2.6; P.music([0, 4, 7, 4, 9, 7, 4, null, 2, 5, 9, 5, 7, 4, 2, null], { root: 392, beat: 210, vol: .014 }); $('menu').classList.add('hidden'); $('prize').classList.add('hidden');
  setTimeout(() => { if (st === 'play') P.say(hintOn ? 'לוחצים כשהכדור מעל המגדל' : 'בונים מגדל!'); }, one ? 300 : 2700); $('end').classList.add('hidden'); $('back').classList.remove('hidden');
}
const HEADS = {}; const head = k => HEADS[k] || (HEADS[k] = A.svg(A.head(k, { mood: 'happy' }), '62 -34 276 326'));
const score = s => { s.el.innerHTML = head(s.kind) + '<span>' + s.tower.length + (solo ? '' : `<small>/${RACE}</small>`) + '</span>'; place(s); s.el.classList.remove('bump'); void s.el.offsetWidth; s.el.classList.add('bump'); };
function next(s) { let f; do f = Math.random() * FL.length | 0; while (f === s.last); s.last = f; s.held = { f, face: Math.random() < .45, sp: Math.random() < .5 }; s.drop = null; }
const speed = s => (s.fast ? 2.5 : 1.35) + Math.min(s.fast ? 2 : .9, s.tower.length * (solo ? .055 : .05));
const swing = s => Math.sin(s.ph) * Math.min(120, s.w / s.S / 2 - 52);
const base = s => s.h - 150;               // top of the cone
const topAt = (s, n) => base(s) - 18 - n * GAP; // centre of scoop n
const top = s => (s.tower.length ? s.tower[s.tower.length - 1].x : 0);

function tap(s) { if (st !== 'play' || count > 0 || s.drop || s.cool > 0) return; if (hintOn) { hintOn = false; save.hint = true; P.store.set(KEY, save); } s.drop = { x: swing(s), y: 175 - s.cam, v: 120 }; P.tone(620, .1, { to: 380, vol: .1 }); }
function land(s) {
  const d = s.drop, dx = d.x - top(s), ok = s.fast ? 52 : 70, perfect = Math.abs(dx) < (s.fast ? 9 : 15), y = topAt(s, s.tower.length);
  if (Math.abs(dx) > ok) return false;
  if (perfect) { d.x = top(s); s.combo++; s.text = { s: s.combo > 2 ? 'וואו!' : 'בול!', y, a: 1.2 }; bits(s, d.x, y, ['#ffc93c', '#fff', '#f0385b'], 16); [0, 4, 7].forEach((n, i) => P.tone(440 * Math.pow(1.0595, Math.min(12, s.combo * 2) + n), .16, { at: i * .05 })); }
  else { s.combo = 0; d.x = top(s) + dx * (s.fast ? .85 : .6); P.tone(260, .12, { type: 'sine', to: 170, vol: .2 }); bits(s, d.x, y + 20, [FL[s.held.f][0]], 6); }
  s.wv += perfect ? 0 : dx * 5; P.buzz(perfect ? 18 : 9); s.tower.push({ ...s.held, x: Math.max(-70, Math.min(70, d.x)), q: 1 }); s.happy = .8; next(s); score(s); if (s.tower.length % 5 === 0) { shower(s); }
  save.total++; const n = s.tower.length;
  if (solo) {
    const b = save.best[s.fast ? 1 : 0];
    if (b >= 3 && n === b + 1 && !passed) { passed = true; s.text = { s: 'שיא חדש!', y, a: 1.8 }; P.confetti(40); P.say('שיא חדש!'); }
    else if (n === 10) once(10, 'איזה מגדל גבוה!'); else if (n === 20) once(20, 'עד העננים!'); else if (n === 32) once(32, 'עד הכוכבים!');
    // five perfect drops in a row bring a lost cherry back
    if (perfect) { if (++s.cherry >= 5 && s.lives < 3) { s.cherry = 0; s.lives++; s.text = { s: '+1', y, a: 1.6 }; s.pop = 1; P.say('דובדבן בונוס!'); [784, 988, 1319].forEach((f, i) => P.tone(f, .18, { type: 'sine', at: .15 + i * .07, vol: .09 })); } }
    else s.cherry = 0;
  }
  if (!solo && s.tower.length >= RACE) finish(s); return true;
}
const COLORS = ['#f0385b', '#ffc93c', '#2bb3a3', '#fff', '#4fa8e8'];
function shower(s) { s.text = { s: s.tower.length + '!', y: topAt(s, s.tower.length), a: 1.4 }; for (let i = 0; i < 46; i++) s.bits.push({ x: R(-120, 120), y: topAt(s, s.tower.length) - R(160, 420), vx: R(-20, 20), vy: R(40, 160), c: COLORS[i % 5], l: 1.7, r: R(3, 5), stick: 1, a: R(0, 3) }); s.tower.forEach((k, i) => setTimeout(() => { k.sp = true; k.q = .8; P.tone(523 * Math.pow(2, i / 12), .09, { vol: .06 }); }, 300 + i * 45)); }
function miss(s) {
  s.falling.push({ ...s.held, x: s.drop.x, y: s.drop.y, v: s.drop.v, vx: (s.drop.x - top(s)) * 2.4, r: 0 }); P.sfx.bad(); s.combo = 0; s.cherry = 0; s.cool = .5; next(s);
  if (solo) { s.lives--; if (s.lives <= 0) finish(s); }
  else if (s.fast && s.tower.length > 1) { const l = s.tower.pop(); s.falling.push({ ...l, y: topAt(s, s.tower.length), v: -150, vx: l.x > 0 ? 130 : -130, r: 0 }); score(s); }
}
// the winner eats the tower, scoop by scoop, from the top
function eat(s, dt) {
  s.eat += dt; if (s.eat < .9 || !s.tower.length) return; s.eat = .9 - Math.min(.16, 1.5 / s.full); const k = s.tower.pop(), y = topAt(s, s.tower.length); s.eaten++; s.happy = .5;
  bits(s, k.x, y, FL[k.f], 9); P.hiss(.06, 900, .12); P.tone(300 + s.eaten * 22, .09, { type: 'sine', to: 520 + s.eaten * 22, vol: .12 }); if (!s.tower.length) { s.text = { s: 'יאמי!', y: base(s) - 60, a: 2 }; P.sfx.win(); }
}
function bits(s, x, y, c, n) { for (let i = 0; i < n; i++) s.bits.push({ x, y, vx: R(-220, 220), vy: R(-280, 40), c: c[i % c.length], l: 1, r: R(3, 7) }); }
function step(s, dt) {
  s.ph += dt * speed(s); if (s.cool > 0) s.cool -= dt; if (s.happy > 0) s.happy -= dt;
  const want = Math.max(0, (s.tower.length - 4) * GAP); s.cam += (want - s.cam) * Math.min(1, dt * 5); s.tower.forEach(k => k.q *= Math.pow(.003, dt)); s.wv += (-s.wob * 95 - s.wv * 3.2) * dt; s.wob += s.wv * dt; s.look += ((s.drop ? s.drop.x : swing(s)) / 120 - s.look) * Math.min(1, dt * 6);
  if (s.won && st === 'end') eat(s, dt);
  if (s.drop) { s.drop.v += 1900 * dt; s.drop.y += s.drop.v * dt; const y = topAt(s, s.tower.length); if (s.drop.y >= y) { if (!land(s)) miss(s); } }
  s.falling.forEach(f => { f.v += 1500 * dt; f.y += f.v * dt; f.x += f.vx * dt; f.r += f.vx * dt * .02; }); s.falling = s.falling.filter(f => f.y < s.h + 200);
  if (s.pop > 0) s.pop -= dt * 1.5; s.bits.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 600 * dt; b.l -= dt * 1.6; }); s.bits = s.bits.filter(b => b.l > 0); if (s.text && (s.text.a -= dt * 1.4) <= 0) s.text = null;
}

// ---------- drawing ----------
const hex = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number);
const mixC = (a, b, k) => { if (k <= 0) return a; const A_ = hex(a), B = hex(b); return `rgb(${A_.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const CLOUDS = [...Array(16)].map((_, i) => ({ n: 11 + i * 2.6, x: ((i * 151) % 260) - 130, w: 60 + (i * 37) % 50 }));
const SKYSTARS = [...Array(60)].map((_, i) => ({ n: 22 + i * .55, x: ((i * 97) % 300) - 150, r: 2 + (i * 13) % 4 }));
function skyArt(s, hw, night) {
  const lo = -s.cam - 80, hi = -s.cam + s.h + 80;
  if (night > 0) { g.fillStyle = '#fff6e6'; SKYSTARS.forEach((p, i) => { const y = topAt(s, p.n) - 40; if (y < lo || y > hi) return; g.globalAlpha = night * (.5 + .5 * Math.sin(t * 3 + i)); g.fill(new Path2D(A.star(p.x * hw / 150, y, p.r * 2))); }); g.globalAlpha = 1; }
  g.fillStyle = night > .5 ? '#ffffff30' : '#ffffffd0';
  CLOUDS.forEach(c => { const y = topAt(s, c.n) - 30, x = c.x * hw / 150 + Math.sin(t * .3 + c.n) * 12; if (y < lo || y > hi) return; g.beginPath(); g.ellipse(x, y, c.w, c.w * .34, 0, 0, 7); g.arc(x - c.w * .3, y - c.w * .18, c.w * .3, 0, 7); g.arc(x + c.w * .2, y - c.w * .26, c.w * .38, 0, 7); g.fill(); });
}
function scoop(k, x, y, sq = 0, rot = 0) {
  const [c, d] = FL[k.f]; g.save(); g.translate(x, y); g.rotate(rot); g.scale(1 + sq * .2, 1 - sq * .26);
  g.fillStyle = d; g.beginPath(); g.arc(0, 0, RAD, Math.PI, 0); for (let i = 0; i < 5; i++) { const w = RAD * 2 / 5, r = RAD - i * w; g.quadraticCurveTo(r - w * .05, 17 + (i % 2) * 7, r - w / 2, 17 + (i % 2) * 7); g.quadraticCurveTo(r - w * .95, 17 + (i % 2) * 7, r - w, 6); } g.closePath(); g.fill();
  g.fillStyle = c; g.beginPath(); g.arc(0, 0, RAD, Math.PI, 0); for (let i = 0; i < 5; i++) { const w = RAD * 2 / 5, r = RAD - i * w; g.quadraticCurveTo(r, 10 + (i % 2) * 6, r - w / 2, 10 + (i % 2) * 6); g.quadraticCurveTo(r - w, 10 + (i % 2) * 6, r - w, 0); } g.closePath(); g.fill();
  g.fillStyle = '#ffffff80'; g.beginPath(); g.ellipse(-22, -29, 11, 6, -.7, 0, 7); g.fill();
  if (k.sp) [['#f0385b', -28, -10, .6], ['#ffc93c', 8, -38, 1.2], ['#2bb3a3', 30, -16, -.5], ['#fff', 20, -32, .1], ['#4fa8e8', -8, -24, -.8]].forEach(([c, a, b, r]) => { g.save(); g.translate(a, b); g.rotate(r); g.fillStyle = c; g.beginPath(); g.roundRect(-6, -2.2, 12, 4.4, 2.2); g.fill(); g.restore(); });
  if (k.face) { g.fillStyle = g.strokeStyle = k.f === 3 ? '#fff6e6' : '#4a1030'; g.beginPath(); g.arc(-13, -10, 3.6, 0, 7); g.arc(13, -10, 3.6, 0, 7); g.fill(); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(0, -8, 5, .3, 2.84); g.stroke(); g.fillStyle = '#f0385b55'; g.beginPath(); g.ellipse(-24, -3, 5.5, 3.6, 0, 0, 7); g.ellipse(24, -3, 5.5, 3.6, 0, 0, 7); g.fill(); }
  g.restore();
}
function drawSide(s) {
  g.save(); g.beginPath(); g.rect(solo ? 0 : s.x - s.w / 2, 0, s.w, H); g.clip();
  // the higher the tower, the further from the shop: sky, then clouds, then stars
  const lv = s.cam / GAP, sky = Math.max(0, Math.min(1, (lv - 5) / 9)), night = Math.max(0, Math.min(1, (lv - 22) / 10));
  g.fillStyle = mixC(mixC(solo ? '#ffc2d9' : s.i ? '#a5e3d6' : '#ffc2d9', '#9fd8f6', sky), '#26365f', night); g.fillRect(s.x - s.w / 2, 0, s.w, H);
  g.translate(s.x, 0); g.scale(s.S, s.S); const hw = s.w / s.S / 2 + 2;
  // wallpaper scrolls with the tower
  g.fillStyle = `rgba(255,255,255,${(.33 * (1 - sky)).toFixed(3)})`; if (sky < 1) for (let y = -1; y < s.h / 90 + 1; y++) for (let x = -Math.ceil(hw / 90); x <= hw / 90; x++) { g.beginPath(); g.arc(x * 90 + (y & 1 ? 45 : 0), y * 90 + (s.cam * .5) % 180, 8, 0, 7); g.fill(); }
  g.save(); g.translate(0, s.cam);
  if (sky > 0) skyArt(s, hw, night);
  const im = imgs[s.kind][s.happy > 0 ? 1 : 0], pw = 190, ph = pw * 475 / 400, cx = Math.min(hw - 70, 105);
  g.fillStyle = s.i && !solo ? '#1c8577' : '#f0385b'; g.fillRect(-hw, s.h - 58, hw * 2, 900); g.fillStyle = '#fff6e6'; g.fillRect(-hw, s.h - 70, hw * 2, 16);
  if (im.complete) { g.save(); g.translate(-cx, s.h - 66); const b = s.happy > 0 ? Math.abs(Math.sin(t * 12)) * 12 : 0; g.rotate(s.look * .07); if (s.eaten) g.scale(1 + s.eaten * .014, 1 + s.eaten * .004); g.drawImage(im, -pw / 2 * .8, -ph * .8 - b, pw * .8, ph * .8); g.restore(); g.fillStyle = s.i && !solo ? '#1c8577' : '#f0385b'; }
  // cone
  const by = base(s), C = CONES[save.cone] || CONES[0]; g.save(); g.beginPath(); g.moveTo(-44, by); g.lineTo(44, by); g.lineTo(12, by + 122); g.quadraticCurveTo(0, by + 138, -12, by + 122); g.closePath(); g.fillStyle = C.f; g.fill(); g.clip(); g.strokeStyle = C.l; g.lineWidth = 4; g.beginPath(); for (let i = -8; i < 9; i++) { g.moveTo(i * 19, by); g.lineTo(i * 19 + 70, by + 140); g.moveTo(i * 19, by); g.lineTo(i * 19 - 70, by + 140); } g.stroke();
  if (C.dip) { g.fillStyle = C.dip; g.beginPath(); g.moveTo(-46, by); g.lineTo(46, by); g.lineTo(46, by + 22); [[38, 34, 30, 22], [22, 36, 12, 24], [2, 38, -8, 24], [-18, 36, -26, 22], [-34, 34, -46, 22]].forEach(([a, b, c, d]) => g.quadraticCurveTo(a, by + b, c, by + d)); g.closePath(); g.fill();
    if (C.sp) SPR.forEach(([c, x, y, r]) => { g.save(); g.translate(x, by + y); g.rotate(r); g.fillStyle = c; g.beginPath(); g.roundRect(-6, -2.2, 12, 4.4, 2.2); g.fill(); g.restore(); }); }
  if (C.star) { g.fillStyle = '#fff6e6'; g.fill(new Path2D(A.star(0, by + 62, 14))); }
  g.restore();
  g.fillStyle = C.r; g.beginPath(); g.roundRect(-50, by - 8, 100, 20, 10); g.fill();
  // best height so far, in solo: a little flag to beat
  if (solo && st === 'play') { const b = save.best[s.fast ? 1 : 0]; if (b >= 3 && !passed) { const fy = topAt(s, b - 1) - 52; g.strokeStyle = night > .5 ? '#fff6e6' : '#4a1030'; g.globalAlpha = .55; g.lineWidth = 4; g.setLineDash([2, 14]); g.lineCap = 'round'; g.beginPath(); g.moveTo(-hw, fy); g.lineTo(hw, fy); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; const fx = hw - 44; g.lineWidth = 5; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 62); g.stroke(); g.fillStyle = '#f0385b'; g.beginPath(); g.moveTo(fx, fy - 62); g.lineTo(fx - 38, fy - 50); g.lineTo(fx, fy - 38); g.closePath(); g.fill(); g.fillStyle = '#ffc93c'; g.fill(new Path2D(A.star(fx - 14, fy - 50, 7))); } }
  const n = s.tower.length; s.tower.forEach((k, i) => { const sway = Math.sin(t * 1.8 + i * .12) * Math.max(0, i - 2) * .9 + Math.max(-30, Math.min(30, s.wob)) * Math.pow((i + 1) / n, 1.6); scoop(k, k.x + sway, topAt(s, i), k.q); });
  if (n && st === 'end' && s.won) { const k = s.tower[n - 1]; g.fillStyle = '#f0385b'; g.beginPath(); g.arc(k.x, topAt(s, n - 1) - 60, 15, 0, 7); g.fill(); }
  if (s.drop) scoop(s.held, s.drop.x, s.drop.y);
  s.falling.forEach(f => scoop(f, f.x, f.y, 0, f.r));
  s.bits.forEach(b => { g.globalAlpha = b.l; g.fillStyle = b.c; g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
  if (s.text) { g.globalAlpha = Math.min(1, s.text.a * 2); g.fillStyle = '#b91c42'; g.font = '700 58px Karantina'; g.textAlign = 'center'; g.fillText(s.text.s, 0, s.text.y - 62 - (1.2 - s.text.a) * 30); g.globalAlpha = 1; }
  g.restore();
  if (st === 'play' && !s.drop) { const x = swing(s); if (!s.fast) { const ok = Math.abs(x - top(s)) < 34, y1 = topAt(s, n) + s.cam - 40; g.strokeStyle = ok ? '#1c8577' : '#ffffffd0'; g.lineWidth = ok ? 7 : 5; g.lineCap = 'round'; g.setLineDash([1, 17]); g.beginPath(); g.moveTo(x, 220); g.lineTo(x, y1); g.stroke(); g.setLineDash([]); if (ok) { g.lineWidth = 5; g.beginPath(); g.ellipse(top(s), y1 + 36, 58 + Math.sin(t * 10) * 3, 15, 0, 0, 7); g.stroke(); } } g.strokeStyle = '#4a1030'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 112); g.stroke(); g.globalAlpha = s.cool > 0 ? .3 : 1; scoop(s.held, x, 175); g.globalAlpha = 1; g.fillStyle = '#4a1030'; g.beginPath(); g.arc(x, 138, 36, Math.PI, 0); g.fill(); g.fillStyle = '#7b3558'; g.beginPath(); g.roundRect(x - 40, 133, 80, 10, 5); g.fill();
    if (hintOn && count <= 0) { const ok = Math.abs(x - top(s)) < 30, hy = 300 + Math.sin(t * 8) * (ok ? 14 : 4); g.save(); g.translate(30, hy); g.globalAlpha = ok ? 1 : .55; g.scale(1.6, 1.6); g.fillStyle = '#fff6e6'; g.strokeStyle = '#4a1030'; g.lineWidth = 3.5; g.lineJoin = 'round'; const hp = new Path2D('M-8 4V-16a5 5 0 0 1 10 0V0l13 3a7 7 0 0 1 5 8l-3 14a10 10 0 0 1-10 8H-3a10 10 0 0 1-8-4l-9-12a5 5 0 0 1 8-6l4 4Z'); g.fill(hp); g.stroke(hp); g.restore(); g.globalAlpha = 1; } }
  if (solo) for (let i = 0; i < 3; i++) { g.globalAlpha = i < s.lives ? 1 : .25; const x = hw - 34 - i * 36, y = 205; if (s.pop > 0 && i === s.lives - 1) { g.save(); g.translate(x, y); g.scale(1 + s.pop * .6, 1 + s.pop * .6); g.translate(-x, -y); } g.strokeStyle = '#3f9c5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - 20, x + 13, y - 25); g.stroke(); g.fillStyle = '#f0385b'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = '#ffffff90'; g.beginPath(); g.arc(x - 4, y - 4, 3, 0, 7); g.fill(); g.globalAlpha = 1; if (s.pop > 0 && i === s.lives - 1) g.restore(); }
  g.restore();
}
function draw() { g.setTransform(dpr, 0, 0, dpr, 0, 0); if (st === 'menu') { g.clearRect(0, 0, W, H); return; } sides.forEach(drawSide); if (!solo) { g.fillStyle = '#fff6e6'; g.fillRect(W / 2 - 4, 0, 8, H); } if (count > 0) { const n = Math.ceil(count / .85), f = 1 - (count % .85) / .85; g.font = `700 ${Math.round(Math.min(W, H) * .5 * (1.25 - f * .25))}px Karantina`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#4a1030'; g.strokeText(n, W / 2, H * .46); g.fillStyle = '#ffc93c'; g.fillText(n, W / 2, H * .46); g.textBaseline = 'alphabetic'; } }
let prev = 0; function loop(n) { const dt = document.hidden ? 0 : Math.min(.033, (n - prev) / 1000 || 0); prev = n; t += dt; if (count > 0) { const a = Math.ceil(count / .85); count -= dt; if (Math.ceil(count / .85) !== a) P.tone(count > 0 ? 520 : 1040, .2, { vol: .14 }); } if (st !== 'menu') sides.forEach(s => step(s, dt)); draw(); requestAnimationFrame(loop); }

// ---------- flow ----------
function finish(s) {
  st = 'end'; P.stopMusic(); let title, sub, n = s.tower.length; s.won = true; s.full = n; s.text = null;
  if (solo) { const i = s.fast ? 1 : 0, rec = n > save.best[i]; if (rec) { save.best[i] = n; P.store.set(KEY, save); } title = rec && n ? 'שיא חדש!' : 'איזה מגדל!'; sub = `${n} כדורים. השיא: ${save.best[i]}`; if (rec && n) P.confetti(90); }
  else { const o = sides[1 - s.i], d = n - o.tower.length; title = 'ניצחון מתוק!'; sub = d === 1 ? 'וואו, זה היה צמוד! כדור אחד הפריד ביניכם' : `${n} כדורים מול ${o.tower.length}`; P.confetti(110); }
  P.store.set(KEY, save); P.say(solo ? (title === 'שיא חדש!' ? 'שיא חדש!' : 'איזה מגדל!') : 'ניצחון מתוק!');
  const fresh = CONES.map((c, i) => i).filter(i => CONES[i].need > totalAtStart && CONES[i].need <= save.total), nx = CONES.findIndex(c => c.need > save.total);
  if (fresh.length) { save.cone = fresh[fresh.length - 1]; P.store.set(KEY, save); $('prize').innerHTML = coneSVG(save.cone) + '<span>גביע חדש!</span>'; setTimeout(() => { if (st === 'end') P.say('גביע חדש!'); }, 3800 + Math.min(n * 60, 1500)); }
  else if (nx > 0) { const a = CONES[nx - 1].need, b = CONES[nx].need; $('prize').innerHTML = `<svg viewBox="-52 -14 104 158" style="opacity:.35">${coneSVG(nx, false).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><span class="bar2"><b style="width:${Math.round((save.total - a) / (b - a) * 100)}%"></b></span><span style="font-variant-numeric:tabular-nums">${save.total}/${b}</span>`; }
  $('prize').classList.toggle('hidden', !fresh.length && nx < 0);
  P.sfx.win(); $('winner').innerHTML = A.svg(A.draw(s.kind, { mood: 'happy', hat: solo ? 'party' : 'crown' })); $('e-t').textContent = title; $('e-p').textContent = sub;
  setTimeout(() => { if (st === 'end') $('end').classList.remove('hidden'); }, 2600 + Math.min(n * 60, 1500));
}
function menu() { st = 'menu'; P.stopMusic(); P.hush(); P.store.set(KEY, save); shelf(); sides = []; $('scores').innerHTML = ''; $('end').classList.add('hidden'); $('back').classList.add('hidden'); $('menu').classList.remove('hidden'); seats(); }
const SNAIL = '<svg viewBox="0 0 100 80"><path d="M6 70 Q6 60 20 60 H70 Q76 60 76 48 V34 Q76 22 86 22 Q96 22 96 36 V56 Q94 72 78 72 H12Z" fill="#ffb45e"/><circle cx="40" cy="40" r="28" fill="#f0385b"/><path d="M40 40 m0 -1 a8 8 0 1 1 -8 8 a16 16 0 1 1 24 8" fill="none" stroke="#ffd5de" stroke-width="5" stroke-linecap="round" transform="translate(2 -6)"/><path d="M82 24 L78 8 M92 24 L96 8" stroke="#ffb45e" stroke-width="4" stroke-linecap="round"/><circle cx="87" cy="34" r="3.5" fill="#4a1030"/></svg>';
const ROCKET = '<svg viewBox="0 0 100 80"><g transform="rotate(35 50 40)"><path d="M50 -4 Q72 16 68 52 H32 Q28 16 50 -4Z" fill="#fff"/><path d="M50 -4 Q62 6 66 20 H34 Q38 6 50 -4Z" fill="#f0385b"/><circle cx="50" cy="32" r="8" fill="#4fa8e8"/><path d="M32 36 L18 58 L34 54Z M68 36 L82 58 L66 54Z" fill="#f0385b"/><path d="M38 54 H62 L50 82Z" fill="#ffb000"/></g></svg>';
function seats() { $('seats').innerHTML = [0, 1].map(i => `<div class="seat ${i ? 'b' : ''}"><button class="pet" data-i="${i}" aria-label="להחליף חיה, עכשיו ${A.KINDS[save.pets[i]].name}">${A.svg(A.draw(save.pets[i], { hat: i ? null : 'bow' }))}</button><div class="speed">${[SNAIL, ROCKET].map((v, f) => `<button data-i="${i}" data-f="${f}" class="${+save.fast[i] === f ? 'on' : ''}" aria-label="${f ? 'מהיר' : 'רגוע'}" aria-pressed="${+save.fast[i] === f}">${v}</button>`).join('')}</div></div>`).join(''); }
const SCOOP_IC = '<svg viewBox="-50 -52 100 110"><path d="M-30 0L30 0L4 54Q0 58 -4 54Z" fill="#e8a557"/><path d="M-46 -2A46 46 0 0 1 46 -2Q36 10 26 0Q16 12 6 0Q-4 12 -14 0Q-24 12 -34 0Q-40 8 -46 -2Z" fill="#ff8fb8"/></svg>';
function shelf() {
  if (!coneOK(save.cone)) save.cone = 0;
  $('shelf').innerHTML = `<div class="tot" aria-label="${save.total} כדורים">${SCOOP_IC}${save.total}</div><div class="cones">${CONES.map((c, i) => `<button class="cn${coneOK(i) ? '' : ' lock'}${save.cone === i ? ' on' : ''}" data-c="${i}" aria-label="${coneOK(i) ? 'גביע' : `נפתח ב־${c.need} כדורים`}">${coneSVG(i, false)}${coneOK(i) ? '' : `<i>${c.need}</i>`}</button>`).join('')}</div>`;
}
$('shelf').addEventListener('click', e => { const b = e.target.closest('.cn'); if (!b) return; P.unlock(); const i = +b.dataset.c; if (!coneOK(i)) { P.tone(300, .14, { type: 'sine', to: 260, vol: .07 }); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }], 320); return; } P.sfx.pop(); save.cone = i; P.store.set(KEY, save); shelf(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) P.hush(); });
$('seats').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; P.unlock(); P.sfx.pop(); const i = +b.dataset.i; if (b.dataset.f !== undefined) save.fast[i] = b.dataset.f === '1'; else { let n = KINDS.indexOf(save.pets[i]); do n = (n + 1) % KINDS.length; while (KINDS[n] === save.pets[1 - i]); save.pets[i] = KINDS[n]; } P.store.set(KEY, save); seats(); });
cv.addEventListener('pointerdown', e => { e.preventDefault(); if (!sides.length) return; tap(solo ? sides[0] : sides[e.clientX > W / 2 ? 0 : 1]); });
addEventListener('keydown', e => { if (e.repeat || st !== 'play') return; if (solo) { if (/Space|Enter|Key/.test(e.code)) { e.preventDefault(); tap(sides[0]); } } else if (e.code === 'KeyL' || e.code === 'Enter') tap(sides[0]); else if (e.code === 'KeyA' || e.code === 'Space') { e.preventDefault(); tap(sides[1]); } });
$('two').onclick = () => start(false); $('one').onclick = () => start(true); $('again').onclick = () => start(solo); $('home').onclick = menu; $('back').onclick = menu; document.querySelectorAll('.mute').forEach(P.muteButton);
if (/^(localhost|127\.)/.test(location.hostname)) window.__ice = { step, draw, tap, swing, top, get sides() { return sides; }, get st() { return st; }, set count(v) { count = v; } };
size(); seats(); shelf(); requestAnimationFrame(loop);
})();
