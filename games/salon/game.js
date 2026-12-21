(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, NS = 'http://www.w3.org/2000/svg';
const ALBUM = 'pinky_salon_album';
const FURS = [null, '#ff8fb8', '#7ad3c2', '#8fc1ff', '#c6a5ea', '#ffd95c'];
const BGS = [['#8fd6cc', '#f0b182'], ['#ffc2d9', '#f0385b'], ['#ffd977', '#e98a3a'], ['#3b3a6f', '#26254f'], ['#a9d8f5', '#7cc06a'], ['#9fdcf2', '#f6d488'], ['#d6ecf7', '#fff6e6'], ['#c9ecb0', '#5aa84e'], ['#ffe9b8', '#ff8fb8']];
// the first five rooms are open from the start; one more opens every three baths
const FREE_BGS = 5, PER_BG = 3;
const SPA = 'pinky_salon', spa = Object.assign({ baths: 0, done: [], rounds: 0 }, P.store.get(SPA, {})); if (!Array.isArray(spa.done)) spa.done = [];
const openBgs = () => Math.min(BGS.length, FREE_BGS + Math.floor(spa.baths / PER_BG));
const PAINT = ['#ff8fb8', '#2bb3a3', '#ffc93c', '#4fa8e8', '#f0385b'], mess = {};
const messOf = k => mess[k] || (mess[k] = Math.random() < .45 ? 'paint' : 'mud');
const TOOL = {
  soap: '<rect x="8" y="24" width="84" height="52" rx="20" fill="#ffc93c"/><g fill="#d99a00"><circle cx="30" cy="42" r="6"/><circle cx="56" cy="56" r="7"/><circle cx="74" cy="38" r="5"/><circle cx="34" cy="62" r="4"/></g><g fill="#fff"><circle cx="22" cy="78" r="13"/><circle cx="46" cy="83" r="15"/><circle cx="72" cy="79" r="13"/></g>',
  rinse: '<path d="M58 40 Q84 44 84 96" fill="none" stroke="#f0385b" stroke-width="12" stroke-linecap="round"/><path d="M14 22 L52 10 Q68 26 62 44 L24 56Z" fill="#f0385b"/><path d="M10 24 Q4 42 20 58" stroke="#b91c42" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M8 66v12M22 70v14M-2 52v8" stroke="#4fa8e8" stroke-width="7" stroke-linecap="round"/>',
  dry: '<path d="M50 56 L62 94 Q64 98 70 97 L78 95 Q84 93 82 88 L72 52Z" fill="#1c8577"/><path d="M18 22 L62 14 Q92 14 92 38 Q92 62 62 62 L18 54Z" fill="#2bb3a3"/><rect x="6" y="18" width="15" height="40" rx="6" fill="#4a1030"/><circle cx="66" cy="38" r="12" fill="#fff6e6"/>',
};
const ORDER = ['soap', 'rinse', 'dry'];
const SAY = { soap: 'איזה לכלוך! משפשפים בסבון', rinse: 'עכשיו שוטפים את הקצף', dry: 'ברר, רטוב! מייבשים', dress: 'נקי ונוצץ! מה נלבש?' };
const inBody = (x, y) => ((x - 200) / 98) ** 2 + ((y - 165) / 86) ** 2 < 1 || ((x - 200) / 100) ** 2 + ((y - 315) / 90) ** 2 < 1;

let kind, look, phase, stamped = false, last = null, down = false, tab = 'hat', resting, wish = null, granted = 0;

function el(parent, html, life) {
  const g = document.createElementNS(NS, 'g'); g.innerHTML = html; parent.appendChild(g);
  if (life) setTimeout(() => g.remove(), life);
  return g;
}
const paintPet = () => { $('pet').innerHTML = A.draw(kind, look); };
const blob = (x, y, r, c = '#8a5a3c') => { let d = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = r * (.75 + Math.random() * .45); d += `<circle cx="${x + Math.cos(a) * q * .6}" cy="${y + Math.sin(a) * q * .6}" r="${q * .55}"/>`; } return `<g fill="${c}">${d}<circle cx="${x}" cy="${y}" r="${r * .7}"/></g><circle cx="${x - r * .2}" cy="${y - r * .2}" r="${r * .22}" fill="${A.shade(c, .2)}"/>`; };

// ---------- waiting room ----------
// ---------- waiting room ----------
// A round is all six animals. Washed ones wait clean and sparkly; the dirty ones still have their mud (or paint) on.
const STAR_SVG = c => `<svg viewBox="0 0 24 24"><path d="${A.star(12, 12.5, 11)}" fill="${c}"/></svg>`;
function room() {
  if (spa.done.length >= 6) { spa.done = []; P.store.set(SPA, spa); for (const k in mess) delete mess[k]; }
  $('card').innerHTML = Object.keys(A.KINDS).map(k => `<span class="${spa.done.includes(k) ? 'on' : ''}">${A.svg(A.head(k, { mood: spa.done.includes(k) ? 'happy' : undefined }), '90 60 220 220')}</span>`).join('') + (spa.rounds ? `<b>${STAR_SVG('#ffb000')}${spa.rounds}</b>` : '');
  $('line').innerHTML = '';
  Object.keys(A.KINDS).forEach((k, i) => {
    const b = document.createElement('button'), clean = spa.done.includes(k), m = messOf(k); b.className = 'guest'; b.style.animationDelay = i * .06 + 's'; b.setAttribute('aria-label', A.KINDS[k].name + (clean ? ', נקי' : ''));
    const spots = clean ? [[120, 40, 16], [300, 120, 12], [96, 250, 10]].map(([x, y, r], n) => `<path class="clean" style="animation-delay:${n * .5}s" d="${A.star(x, y, r)}" fill="#fff"/>`).join('')
      : [[150, 120, 20], [262, 205, 17], [160, 300, 22], [240, 350, 18]].map((s, n) => blob(...s, m === 'paint' ? PAINT[(n + i) % 5] : '#8a5a3c')).join('');
    b.innerHTML = A.svg(A.draw(k, clean ? { mood: 'happy' } : {}) + spots);
    b.onclick = () => { P.unlock(); P.sfx.good(); start(k); };
    $('line').appendChild(b);
  });
}
room();

function start(k) {
  kind = k; stamped = false; look = { hat: null, glasses: null, neck: null, fur: null, bg: 0 }; $('fx').innerHTML = '';
  paintPet(); dirty();
  scene(0);
  $('tub').classList.remove('away');
  $('tub').innerHTML = '<path d="M28 330 H372 Q372 448 304 448 H96 Q28 448 28 330Z" fill="#fff6e6"/><path d="M28 330 H372 Q371 352 367 370 H33 Q29 352 28 330Z" fill="#ffdfe9"/><rect x="10" y="316" width="380" height="28" rx="14" fill="#f0385b"/><ellipse cx="110" cy="452" rx="26" ry="14" fill="#ffc93c"/><ellipse cx="290" cy="452" rx="26" ry="14" fill="#ffc93c"/>';
  $('room').classList.add('hidden'); $('spa').classList.remove('hidden'); $('shot').classList.add('hidden'); $('snap').classList.add('hidden'); $('wish').classList.add('hidden'); wish = null; granted = 0;
  $('dress').classList.add('hidden'); $('tools').classList.remove('hidden');
  setPhase('soap');
}
function scene(i) {
  const [wall, floor] = BGS[i];
  $('spa').style.background = `linear-gradient(${wall} 0 72%, ${floor} 72%)`;
  $('decor').innerHTML = decor(i) + '<ellipse cx="200" cy="420" rx="170" ry="24" fill="#4a1030" opacity=".14"/>';
}
const SPOTS = [[-20, 20], [20, 120], [-30, 230], [400, 10], [440, 120], [395, 225]];
function decor(i) {
  const flower = (x, y, r, c) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + r * Math.cos(a / 57.3)).toFixed(1)}" cy="${(y + r * Math.sin(a / 57.3)).toFixed(1)}" r="${r * .8}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .7}" fill="#ffc93c"/>`;
  const flake = (x, y, r) => `<g stroke="#fff" stroke-width="3.4" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M${(x - r * Math.cos(a / 57.3)).toFixed(1)} ${(y - r * Math.sin(a / 57.3)).toFixed(1)}L${(x + r * Math.cos(a / 57.3)).toFixed(1)} ${(y + r * Math.sin(a / 57.3)).toFixed(1)}"/>`).join('')}</g>`;
  if (i === 5) return '<circle cx="-6" cy="10" r="46" fill="#ffc93c"/><circle cx="-6" cy="10" r="34" fill="#ffd95c"/>' + [[380, 60], [420, 170], [-10, 190]].map(([x, y]) => `<path d="M${x - 30} ${y} q15 -14 30 0 t30 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`).join('');
  if (i === 6) return SPOTS.map(([x, y], n) => flake(x, y, 10 + n % 3 * 4)).join('') + [[60, 60], [350, 80], [100, 250], [300, 260]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('');
  if (i === 7) return SPOTS.map(([x, y], n) => flower(x, y, 9 + n % 3 * 3, ['#ff8fb8', '#fff6e6', '#f0385b'][n % 3])).join('');
  if (i === 8) return '<g fill="none" stroke-width="14" opacity=".75"><path d="M-40 260 A240 240 0 0 1 440 260" stroke="#f0385b"/><path d="M-26 260 A226 226 0 0 1 426 260" stroke="#ffc93c"/><path d="M-12 260 A212 212 0 0 1 412 260" stroke="#2bb3a3"/></g>';
  const dots = i === 3 ? '#fff6e6' : '#ffffff';
  return SPOTS.map(([x, y], n) =>
    i === 3 ? `<path d="${A.star(x, y, 12 + n % 3 * 4)}" fill="#ffc93c"/>` : i === 1 ? `<path d="${A.heart(x, y, 15)}" fill="${dots}" opacity=".7"/>` : `<circle cx="${x}" cy="${y}" r="${12 + n % 3 * 7}" fill="${dots}" opacity=".45"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#fff"/>`).join('');
}

// ---------- washing ----------
// Mud and water are painted on two sheets (head, body) cut to the animal's outline,
// so a sponge wipes exactly where it passes and the head can turn with its mud on.
const PX = 1.4, SX = 60, SY = 70, CW = 520, CH = 540, NECK_Y = 248;
const suds = $('suds'), air = $('air'), cs = suds.getContext('2d'), ca = air.getContext('2d');
const R = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const scrub = P.loop('bandpass', 1500, 1.1), water = P.loop('lowpass', 1400, .4), wind = P.loop('bandpass', 420, .5);
let mud, wet, foam = [], airB = [], drops = [], drips = [], tubFoam = 0, tilt = 0, tiltTo = 0, lean = 0, shake = 0, speedNow = 0, toolA = 0, toolS = 0, dir = 0, tool = { x: 320, y: 150 }, idle = 0, auto = null, clock = 0, ready = false, giggleAt = 0, VS = 1, VX = 0, VY = 0, dpr = 1;

function sheet() { const c = document.createElement('canvas'); c.width = CW * PX; c.height = CH * PX; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(PX, 0, 0, PX, SX * PX, SY * PX); return { c, g, cells: [] }; }
const outline = (inner) => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(A.svg(inner, `-${SX} -${SY} ${CW} ${CH}`, `width="${CW * PX}" height="${CH * PX}"`)); });
let shapes = null;
function cut(s, im) { s.g.save(); s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.globalCompositeOperation = 'destination-in'; if (im) s.g.drawImage(im, 0, 0, s.c.width, s.c.height); s.g.restore(); }
function measure(s) { // coarse grid of how much is left, for progress
  const d = s.g.getImageData(0, 0, s.c.width, s.c.height).data; s.cells = [];
  for (let y = 66; y < 322; y += 16) for (let x = -SX + 8; x < CW - SX; x += 16) { const a = d[(Math.round((y + SY) * PX) * s.c.width + Math.round((x + SX) * PX)) * 4 + 3]; if (a > 40) s.cells.push({ x, y, v: 1 }); }
}
function splat(g, x, y, r, c) {
  const n = 9, p = [...Array(n)].map((_, i) => { const a = i / n * TAU, q = r * R(.9, 1.2); return [x + Math.cos(a) * q, y + Math.sin(a) * q * .85]; });
  const shape = (k, dx, dy) => { g.beginPath(); p.forEach((c, i) => { const m = p[(i + 1) % n], X = v => x + (v - x) * k + dx, Y = v => y + (v - y) * k + dy; if (!i) g.moveTo((X(p[n - 1][0]) + X(c[0])) / 2, (Y(p[n - 1][1]) + Y(c[1])) / 2); g.quadraticCurveTo(X(c[0]), Y(c[1]), (X(c[0]) + X(m[0])) / 2, (Y(c[1]) + Y(m[1])) / 2); }); g.fill(); };
  const [c0, c1, c2, c3] = c ? [A.shade(c, -.18), c, A.shade(c, .35), A.shade(c, -.08)] : ['#6e4429', '#8f5d3b', '#b58259', '#80512f'];
  g.fillStyle = c0; shape(1.06, 0, 2); g.fillStyle = c1; shape(.94, 0, -1); g.fillStyle = c1; for (let i = 0; i < 2; i++) { const X = x + R(-.5, .5) * r, L = r * R(.9, 1.5); g.beginPath(); g.roundRect(X - 5, y, 10, L, 5); g.fill(); } g.fillStyle = c2; g.beginPath(); g.ellipse(x - r * .35, y - r * .35, r * .26, r * .13, -.5, 0, TAU); g.fill();
  for (let i = 0; i < 4; i++) { const a = R(0, TAU), q = r * R(1.15, 1.5); g.fillStyle = c3; g.beginPath(); g.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, R(2, 5), 0, TAU); g.fill(); }
}
async function dirty() {
  const me = kind; ready = false; foam = []; airB = []; drops = []; drips = []; tubFoam = 0; shake = 0; auto = null;
  shapes = await Promise.all([outline(A.head(kind)), outline(A.body(kind))]); if (kind !== me) return;
  mud = [sheet(), sheet()]; wet = [sheet(), sheet()];
  [[[126, 112, 34], [196, 88, 26], [266, 124, 36], [112, 186, 26], [286, 198, 30], [176, 216, 22], [236, 226, 22], [150, 150, 16]], [[140, 290, 34], [200, 262, 26], [262, 286, 34], [188, 318, 30], [120, 330, 24], [280, 330, 26]]].forEach((l, i) => {
    const s = mud[i], paint = messOf(kind) === 'paint'; if (!paint) { const dust = s.g.createLinearGradient(0, 30, 0, 95); dust.addColorStop(0, 'rgba(122,82,52,0)'); dust.addColorStop(1, 'rgba(122,82,52,.32)'); s.g.fillStyle = dust; s.g.fillRect(-SX, -SY, CW, CH); } l.forEach((q, n) => splat(s.g, q[0] + R(-8, 8), q[1] + R(-6, 6), q[2], paint ? PAINT[(n * 2 + i) % 5] : null)); cut(s, shapes[i]); measure(s);
  });
  ready = true;
}
const left = (l) => { let n = 0, t = 0; l.forEach(s => s.cells.forEach(c => { n += c.v; t++; })); return t ? n / t : 0; };
function toHead(x, y) { const a = -tilt, dx = x - 200, dy = y - NECK_Y; return [200 + dx * Math.cos(a) - dy * Math.sin(a), NECK_Y + dx * Math.sin(a) + dy * Math.cos(a)]; }
function wipe(l, x, y, r, k) { // take paint off under the tool, harder in the middle
  l.forEach((s, i) => {
    const [hx, hy] = i ? [x, y] : toHead(x, y), g = s.g, gr = g.createRadialGradient(hx, hy, 0, hx, hy, r); gr.addColorStop(0, `rgba(0,0,0,${k})`); gr.addColorStop(.55, `rgba(0,0,0,${k * .8})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, r, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
    s.cells.forEach(c => { if (c.v > 0) { const d = Math.hypot(c.x - hx, c.y - hy) / r; if (d < 1) { c.v *= 1 - k * (d < .55 ? .9 : (1 - d) * 1.8); if (c.v < .12) c.v = 0; } } });
  });
}
function soak(x, y, r) { wet.forEach((s, i) => { const [hx, hy] = i ? [x, y] : toHead(x, y), g = s.g; g.fillStyle = 'rgba(52,96,160,.06)'; g.beginPath(); g.arc(hx, hy, r, 0, TAU); g.fill(); cut(s, shapes[i]); }); }

function setPhase(p) {
  phase = p; idle = 0; auto = null; P.say(p === 'soap' && messOf(kind) === 'paint' ? 'אוי, צבע בכל מקום! משפשפים בסבון' : SAY[p]); hush();
  $('tools').innerHTML = ORDER.map((t, i) => `<button class="tool ${t === p ? 'now' : ''} ${ORDER.indexOf(p) > i || p === 'dress' ? 'done' : ''}" data-t="${t}" aria-label="${{ soap: 'סבון', rinse: 'מקלחת', dry: 'פן' }[t]}"><svg viewBox="-4 0 104 100">${TOOL[t]}</svg></button>`).join('');
  stage.classList.toggle('tooling', p !== 'dress'); toolS = 0;
  if (p === 'dry') { wet.forEach((s, i) => { s.g.clearRect(-SX, -SY, CW, CH); s.g.fillStyle = 'rgba(52,96,160,.24)'; s.g.fillRect(-SX, -SY, CW, CH); for (let n = 0; n < 34; n++) { const x = R(90, 310), y = R(60, 340), q = R(3.5, 8); s.g.fillStyle = 'rgba(120,190,240,.9)'; s.g.beginPath(); s.g.moveTo(x, y - q * 1.9); s.g.quadraticCurveTo(x + q * 1.5, y, x, y + q); s.g.quadraticCurveTo(x - q * 1.5, y, x, y - q * 1.9); s.g.fill(); s.g.fillStyle = '#fff'; s.g.beginPath(); s.g.arc(x - q * .3, y, q * .28, 0, TAU); s.g.fill(); } cut(s, shapes[i]); measure(s); }); foam = []; }
  if (p === 'dress') {
    // a proper wet-dog shake, then out of the tub
    shake = .9; for (let i = 0; i < 46; i++) drops.push({ x: 200 + R(-90, 90), y: R(80, 320), vx: R(-420, 420), vy: R(-380, 20), r: R(2.5, 6), l: 1, fly: 1 });
    for (let i = 0; i < 9; i++) P.hiss(.05, 1500 + i * 120, .05); P.tone(170, .7, { type: 'sine', to: 240, vol: .1 }); $('pet').classList.add('smile');
    setTimeout(() => { if (phase !== 'dress') return; $('tub').classList.add('away'); tubFoam = 0; $('pet').classList.add('hop'); sparkle(14); P.sfx.win(); setTimeout(() => $('pet').classList.remove('hop', 'smile'), 1000); }, 950);
    const { gift, full } = stamp(), k = kind;
    setTimeout(() => {
      if (phase !== 'dress' || kind !== k) return; $('tools').classList.add('hidden'); $('dress').classList.remove('hidden'); $('snap').classList.remove('hidden'); tab = gift ? 'bg' : 'hat'; wardrobe(); layout();
      // good news first, one line at a time, then the animal asks for something
      let at = 300; const later = (fn, wait) => { setTimeout(() => { if (phase === 'dress' && kind === k) fn(); }, at); at += wait; };
      if (full) later(() => { P.confetti(120); P.sfx.win(); P.say('כולם נקיים! איזה ספא!'); }, 2600);
      if (gift) later(() => { const n = $('items').querySelector(`[data-v="${openBgs() - 1}"]`); if (n) { n.classList.add('new'); n.scrollIntoView({ inline: 'center', block: 'nearest' }); } P.sfx.good(); P.say('רקע חדש במתנה!'); }, 2400);
      if (at > 300) later(makeWish, 0); else makeWish();
    }, 1900);
  }
}
// every finished bath counts: a stamp on the card, and every third bath opens a new room
function stamp() {
  if (stamped) return {}; stamped = true; const before = openBgs(); spa.baths++;
  if (!spa.done.includes(kind)) spa.done.push(kind);
  const full = spa.done.length >= 6; if (full) spa.rounds++;
  P.store.set(SPA, spa);
  return { gift: openBgs() > before, full };
}
function hush() { scrub.set(0); water.set(0); wind.set(0); }
function sparkle(n) { for (let i = 0; i < n; i++) setTimeout(() => el($('fx'), `<path class="tw" d="${A.star(80 + Math.random() * 240, 40 + Math.random() * 340, 12 + Math.random() * 12)}" fill="#fff"/>`, 850), i * 60); }
const progress = v => { const t = document.querySelector('.tool.now'); if (t) t.style.setProperty('--p', Math.min(100, Math.round(v * 108))); };

function addFoam(x, y, r) {
  const hx = toHead(x, y), onHead = ((hx[0] - 200) / 112) ** 2 + ((hx[1] - 160) / 102) ** 2 < 1, onBody = ((x - 200) / 112) ** 2 + ((y - 315) / 98) ** 2 < 1; if (!onHead && !onBody) return;
  if (onHead && ((hx[0] - 200) / 66) ** 2 + ((hx[1] - 184) / 42) ** 2 < 1) return; // the face stays visible
  const q = onHead ? hx : [x, y]; let near = 0, big = null; for (const f of foam) if (f.h === onHead && Math.hypot(f.x - q[0], f.y - q[1]) < 17) { near++; if (!big || f.to < big.to) big = f; }
  if (near > 4 || foam.length > 330) { if (big) big.to = Math.min(25, big.to + 1.2); return; }
  foam.push({ x: q[0], y: q[1], h: onHead, r: 1, to: r, ph: R(0, TAU), hue: Math.random() * 3 | 0, sl: R(1.5, 5), v: 0 });
}
function bubble(x, y, r = R(8, 22)) { if (airB.length < 16) airB.push({ x, y, r, s: 0, vx: R(-12, 12), vy: R(-46, -24), ph: R(0, TAU) }); }
function popAir(b) { b.dead = true; P.tone(700 + Math.random() * 700, .07, { type: 'sine', to: 1700, vol: .09 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; drops.push({ x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, r: 2.6, l: .5, fly: 1, c: '#fff' }); } P.buzz(8); }

// one stretch of movement with the tool in hand
function rub(x0, y0, x1, y1) {
  if (!ready || !TOOL[phase]) return; const dist = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(dist / 9));
  for (let i = 1; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    if (phase === 'soap') {
      wipe(mud, x, y, 44, .12); if (inBody(x, y)) { for (let k = 0; k < 2; k++) addFoam(x + R(-36, 36), y + R(-26, 28), Math.random() < .25 ? R(13, 20) : R(6, 12)); if (Math.random() < .05) bubble(x, y - 20); if (Math.random() < .1 && left(mud) > .15) drips.push({ x: x + R(-20, 20), y: y + 20, v: 20, c: messOf(kind) === 'paint' ? PAINT[Math.random() * 5 | 0] : '#8f5d3b', l: 1 }); if (Math.random() < .12) P.tone(R(500, 1100), .04, { type: 'sine', to: 1500, vol: .025 }); }
    } else if (phase === 'dry') wipe(wet, x, y, 52, .08);
  }
  if (phase === 'soap' && Math.random() < dist / 260) P.tone(R(900, 1200), .07, { type: 'sine', to: R(1300, 1700), vol: .03 }); // squeaky clean
  if (inBody(x1, y1) && clock > giggleAt) { giggleAt = clock + R(2.2, 4); [0, .11, .22].forEach((d, i) => P.tone(780 + i * 60, .08, { type: 'triangle', to: 1050, at: d, vol: .05 })); }
}
// the last bits give way on their own while the tool keeps moving, so nobody gets stuck on a missed corner
function soften(l) { if (left(l) > .4 || !speedNow) return; l.forEach(s => { s.g.globalCompositeOperation = 'destination-out'; s.g.fillStyle = 'rgba(0,0,0,.03)'; s.g.fillRect(-SX, -SY, CW, CH); s.g.globalCompositeOperation = 'source-over'; s.cells.forEach(c => { c.v *= .985; }); }); }
function nextIfDone() {
  if (phase === 'soap') { const l = left(mud); progress(1 - l); if (l < .1) { mud.forEach(s => { s.g.clearRect(-SX, -SY, CW, CH); s.cells = []; }); P.sfx.good(); setPhase('rinse'); } }
  else if (phase === 'rinse') { const l = foam.reduce((a, f) => a + f.r, 0) / (startFoam || 1); progress(1 - l); if (l < .04) { P.sfx.good(); setPhase('dry'); } }
  else if (phase === 'dry') { const l = left(wet); progress(1 - l); if (l < .12) { wet.forEach(s => s.g.clearRect(-SX, -SY, CW, CH)); setPhase('dress'); } }
}
let startFoam = 0, spot = null;
function dirtiest() { if (!ready) return null; if (phase === 'rinse') { const f = foam.reduce((a, b) => (!a || b.y < a.y ? b : a), null); return f && { x: f.x, y: f.y - 60 }; } return (phase === 'soap' ? mud : wet).flatMap(s => s.cells).reduce((a, c) => (!a || c.v > a.v ? c : a), null); }

function tick(dt) {
  clock += dt; const using = (down || auto) && TOOL[phase], on = using && inBody(tool.x, tool.y + (phase === 'rinse' ? 60 : 0));
  // "show me" hand: after a pause the tool demonstrates on its own, ghosted
  idle = using || !TOOL[phase] ? 0 : idle + dt; const demo = idle > 2.2;
  if (demo) { const a = clock * 2.4; if (!spot || Math.floor(a / 6) !== spot.n) spot = { ...(dirtiest() || { x: 200, y: 190 }), n: Math.floor(a / 6) }; tool.x = spot.x + Math.sin(a) * 46; tool.y = spot.y + Math.sin(a * .5) * 16; } else spot = null;
  if (auto) { // pressing the tool button scrubs the dirtiest spot
    auto.t -= dt; const a = clock * 13, nx = auto.x + Math.cos(a) * 34, ny = auto.y + Math.sin(a * 1.3) * 24; rub(tool.x, tool.y, nx, ny); speedNow = 500; tool.x = nx; tool.y = ny; if (auto.t <= 0) auto = null;
  }
  speedNow *= Math.pow(.02, dt); toolS = Math.min(1, toolS + dt * 5);
  if (using && speedNow > 60 && phase !== 'rinse') soften(phase === 'soap' ? mud : wet);
  const v = Math.min(1, speedNow / 700);
  scrub.set(phase === 'soap' && on ? .015 + v * .11 : 0, 900 + v * 1500 + Math.sin(clock * 30) * 250); water.set(phase === 'rinse' && using ? .09 : 0, 1500 + Math.sin(clock * 5) * 200); wind.set(phase === 'dry' && using ? .16 : 0, 380 + v * 260);

  tiltTo = on && tool.y < 260 ? Math.max(-.13, Math.min(.13, (200 - tool.x) / 700 * (phase === 'dry' ? 1.6 : -1))) : Math.sin(clock * 1.3) * .015;
  if (on && phase === 'soap') tiltTo += Math.sin(clock * 16) * .012 * v; tilt += (tiltTo - tilt) * Math.min(1, dt * 7); lean += ((on ? (200 - tool.x) * .03 * v : 0) - lean) * Math.min(1, dt * 8);
  if (shake > 0) { shake -= dt; tilt = Math.sin(clock * 46) * .16 * Math.min(1, shake * 3); lean = Math.sin(clock * 46 + 1) * 7 * Math.min(1, shake * 3); if (shake <= 0) lean = 0; }
  if (phase !== 'dress' || shake > 0) $('pet').classList.toggle('smile', !!on || shake > 0);

  if (phase === 'rinse' && (using || demo)) {
    for (let i = 0; i < (demo ? 1 : 4); i++) drops.push({ x: tool.x + R(-34, 34), y: tool.y + 26, vx: R(-14, 14), vy: R(330, 430), r: R(2.4, 4.4), l: 1, hit: R(30, 150) });
    if (using) { soak(tool.x + R(-24, 24), tool.y + R(40, 160), 30); for (const f of foam) { const p = f.h ? fromHead(f.x, f.y) : [f.x, f.y], dx = Math.abs(p[0] - tool.x), dy = p[1] - tool.y; if (dx < 58 && dy > 0 && dy < 250) { f.v += (1 - dx / 70) * 620 * dt; f.to -= dt * 9 * (1 - dx / 80); } } }
  }
  if (phase === 'dry' && using && Math.random() < dt * 26) drops.push({ x: tool.x + R(-30, 30), y: tool.y + R(-30, 30), vx: (tool.x > 200 ? -1 : 1) * R(160, 330), vy: R(-130, 20), r: R(2, 4), l: .8, fly: 1 });

  for (const f of foam) { f.r += (f.to - f.r) * Math.min(1, dt * 11); f.y += (f.sl * (phase === 'soap' ? .35 : 0) + f.v) * dt; f.v *= Math.pow(.12, dt); if (f.y > 350 && !f.h) { f.gone = true; tubFoam = Math.min(1, tubFoam + .006); } if (f.h && f.y > 262) { const p = fromHead(f.x, f.y); f.h = false; f.x = p[0]; f.y = p[1]; } if (f.to < 2) f.gone = true; }
  foam = foam.filter(f => !f.gone); if (phase === 'soap') { startFoam = foam.reduce((a, f) => a + f.r, 0); tubFoam = Math.min(.5, startFoam / 5200); }
  for (const b of airB) { b.s = Math.min(1, b.s + dt * 4); b.x += (b.vx + Math.sin(clock * 1.8 + b.ph) * 16) * dt; b.y += b.vy * dt; if (b.y < -60) b.dead = true; } airB = airB.filter(b => !b.dead);
  for (const d of drops) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 700 * dt; if (d.fly) d.l -= dt * 1.5; else { d.hit -= d.vy * dt; if (d.hit <= 0 && inBody(d.x, d.y)) { d.fly = 1; d.l = .45; d.vx = R(-130, 130); d.vy = R(-170, -50); d.r *= .7; } else if (d.y > 335) d.l = 0; } } drops = drops.filter(d => d.l > 0);
  for (const d of drips) { d.y += d.v * dt; d.v += 60 * dt; if (d.y > 335) d.l = 0; } drips = drips.filter(d => d.l > 0);
  if (ready) nextIfDone();
}
const fromHead = (x, y) => { const dx = x - 200, dy = y - NECK_Y; return [200 + dx * Math.cos(tilt) - dy * Math.sin(tilt), NECK_Y + dx * Math.sin(tilt) + dy * Math.cos(tilt)]; };

// ---------- drawing the suds ----------
const PASTEL = ['#e3f3ff', '#ffeaf4', '#eefcf4'];
function drawFoam(g, list) { // one shape first (shadow, then white), then single bubbles on top of it
  const at = list.map(f => { const w = Math.sin(clock * 2.2 + f.ph) * .7; return [f.x + w, f.y, f.r * (1 + Math.sin(clock * 3 + f.ph) * .03)]; });
  g.fillStyle = '#b9d9ec'; g.beginPath(); at.forEach(([x, y, r]) => { g.moveTo(x + r + 2, y + 3); g.arc(x, y + 3, r + 2, 0, TAU); }); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); at.forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }); g.fill();
  list.forEach((f, i) => { const [x, y, r] = at[i]; if (r < 4) return; g.fillStyle = PASTEL[f.hue]; g.beginPath(); g.arc(x + r * .1, y + r * .14, r * .78, 0, TAU); g.fill(); if (r > 7) { g.strokeStyle = 'rgba(140,190,222,.55)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, r * .88, .25, 1.9); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * .32, y - r * .36, r * .27, r * .17, -.7, 0, TAU); g.fill(); });
}
function headSpace(g, fn) { g.save(); g.translate(200, NECK_Y); g.rotate(tilt); g.translate(-200, -NECK_Y); fn(); g.restore(); }
function paintSuds() {
  const g = cs; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, suds.width, suds.height); if (!ready) return; g.setTransform(VS * dpr, 0, 0, VS * dpr, VX * dpr, VY * dpr); g.translate(lean, 0);
  const put = (s) => g.drawImage(s.c, -SX, -SY, CW, CH);
  if (phase === 'soap') { put(mud[1]); headSpace(g, () => put(mud[0])); } else if (phase === 'rinse' || phase === 'dry') { put(wet[1]); headSpace(g, () => put(wet[0])); }
  for (const d of drips) { g.fillStyle = d.c; g.beginPath(); g.ellipse(d.x, d.y, 3.5, 8, 0, 0, TAU); g.fill(); }
  drawFoam(g, foam.filter(f => !f.h)); headSpace(g, () => drawFoam(g, foam.filter(f => f.h)));
}
function drawTool(g) {
  if (!TOOL[phase] || !ready) return; const ghost = idle > 2.2, v = Math.min(1, speedNow / 700); if (!down && !auto && !ghost && idle === 0) return;
  g.save(); g.globalAlpha = ghost ? .62 : 1; g.translate(tool.x, tool.y); const pop = .6 + .4 * toolS; g.scale(pop, pop);
  if (phase === 'soap') {
    const sq = (down || auto ? .9 : 1) - Math.sin(clock * 24) * .05 * v; g.rotate(Math.sin(clock * 12) * .1 * v + dir * .12); g.scale(1 / sq, sq);
    g.fillStyle = '#d99a00'; g.beginPath(); g.roundRect(-52, -30, 104, 66, 24); g.fill(); g.fillStyle = '#ffc93c'; g.beginPath(); g.roundRect(-52, -36, 104, 62, 24); g.fill();
    g.fillStyle = '#eaae14'; [[-30, -14, 8, 6], [-4, -22, 6, 5], [22, -12, 9, 7], [2, 2, 7, 6], [-22, 8, 6, 5], [36, 4, 5, 5]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }); g.fillStyle = '#ffe08a'; g.beginPath(); g.roundRect(-36, -32, 50, 7, 4); g.fill();
    drawFoam(g, [-44, -24, -2, 20, 42].map((x, i) => ({ x, y: 30 + (i % 2) * 5, r: 13 + (i * 7) % 5, ph: i * 2, hue: i % 3 })));
  } else if (phase === 'rinse') {
    g.strokeStyle = '#b91c42'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, -20); g.quadraticCurveTo(24, -80, 96, -92); g.stroke(); g.strokeStyle = '#f0385b'; g.lineWidth = 9; g.stroke();
    g.fillStyle = '#f0385b'; g.beginPath(); g.moveTo(-14, -26); g.lineTo(18, -26); g.lineTo(46, 12); g.lineTo(-42, 12); g.closePath(); g.fill(); g.fillStyle = '#fff6e6'; g.beginPath(); g.roundRect(-48, 8, 100, 14, 7); g.fill(); g.fillStyle = '#4fa8e8'; for (let i = -3; i < 4; i++) { g.beginPath(); g.arc(i * 12 + 2, 16, 2.6, 0, TAU); g.fill(); }
  } else {
    const side = tool.x > 200 ? 1 : -1; g.scale(side, 1); g.translate(62, 0); g.rotate(Math.sin(clock * 40) * .012);
    if (down || auto || ghost) { g.strokeStyle = '#ffffffcc'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const p = (clock * 1.9 + i / 4) % 1, y = (i - 1.5) * 15; g.globalAlpha = (ghost ? .4 : .85) * Math.sin(p * Math.PI); g.beginPath(); g.moveTo(-48 - p * 70, y); g.quadraticCurveTo(-62 - p * 70, y - 9, -76 - p * 70, y); g.quadraticCurveTo(-90 - p * 70, y + 9, -104 - p * 70, y); g.stroke(); } g.globalAlpha = ghost ? .62 : 1; }
    g.fillStyle = '#1c8577'; g.beginPath(); g.roundRect(4, 14, 26, 66, 11); g.fill(); g.fillStyle = '#2bb3a3'; g.beginPath(); g.moveTo(-38, -20); g.lineTo(14, -32); g.arc(20, 0, 33, -1.7, 1.7); g.lineTo(-38, 20); g.closePath(); g.fill(); g.fillStyle = '#4a1030'; g.beginPath(); g.roundRect(-48, -24, 14, 48, 6); g.fill(); g.fillStyle = '#fff6e6'; g.beginPath(); g.arc(22, 0, 13, 0, TAU); g.fill(); g.fillStyle = '#f0385b'; g.beginPath(); g.arc(22, 0, 6, 0, TAU); g.fill();
  }
  g.restore();
}
function paintAir() {
  const g = ca; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, air.width, air.height); g.setTransform(VS * dpr, 0, 0, VS * dpr, VX * dpr, VY * dpr);
  if (tubFoam > .02 && TOOL[phase]) drawFoam(g, [...Array(15)].map((_, i) => ({ x: 36 + i * 23.5, y: 322 - ((i * 37) % 11) * tubFoam, r: (11 + (i * 53) % 12) * Math.min(1, tubFoam * 2.2), ph: i, hue: i % 3 })));
  for (const d of drops) { g.globalAlpha = Math.min(1, d.l * 2); g.fillStyle = d.c || '#6cc0f2'; g.beginPath(); if (d.fly) g.arc(d.x, d.y, d.r, 0, TAU); else g.ellipse(d.x, d.y, d.r * .8, d.r * 3.2, -d.vx * .002, 0, TAU); g.fill(); } g.globalAlpha = 1;
  for (const b of airB) { const r = b.r * b.s, w = 1 + Math.sin(clock * 4 + b.ph) * .05; g.save(); g.translate(b.x, b.y); g.scale(w, 2 - w); const gr = g.createRadialGradient(-r * .2, -r * .2, r * .2, 0, 0, r); gr.addColorStop(0, 'rgba(255,255,255,.08)'); gr.addColorStop(.72, 'rgba(190,235,255,.22)'); gr.addColorStop(.88, 'rgba(255,170,215,.5)'); gr.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-r * .38, -r * .42, r * .24, r * .14, -.7, 0, TAU); g.fill(); g.beginPath(); g.arc(r * .4, r * .42, r * .08, 0, TAU); g.fill(); g.restore(); }
  drawTool(g);
}
function pose() { const h = $('pet').querySelector('.an-head'); if (h) h.setAttribute('transform', `rotate(${(tilt * 57.3).toFixed(2)} 200 ${NECK_Y})`); $('pet').setAttribute('transform', `translate(${lean.toFixed(1)} 0)`); }

// ---------- input ----------
const stage = $('stage');
function layout() {
  const tall = innerWidth < innerHeight, vb = tall ? [-12, -70, 424, 540] : [-60, -70, 520, 540]; [stage, $('front')].forEach(x => x.setAttribute('viewBox', vb.join(' ')));
  const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; dpr = Math.min(devicePixelRatio || 1, 2); $('front').style.height = h + 'px';
  [suds, air].forEach(c => { c.style.height = h + 'px'; c.width = w * dpr; c.height = h * dpr; }); VS = Math.min(w / vb[2], h / vb[3]); VX = (w - vb[2] * VS) / 2 - vb[0] * VS; VY = h - vb[3] * VS - vb[1] * VS;
}
new ResizeObserver(layout).observe(stage);
const pos = e => { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left - VX) / VS, y: (e.clientY - r.top - VY) / VS }; };
const hold = (p, touch) => { tool.x = p.x; tool.y = p.y - (touch ? (phase === 'rinse' ? 70 : 14) : phase === 'rinse' ? 40 : 0); };
const hitAir = p => { for (const b of airB) if (Math.hypot(b.x - p.x, b.y - p.y) < b.r + 14) { popAir(b); return true; } return false; };
stage.addEventListener('pointerdown', e => {
  P.unlock(); const p = pos(e); if (hitAir(p) && !inBody(p.x, p.y)) return; down = true; auto = null; try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  if (phase === 'dress') { if (inBody(p.x, p.y)) tickle(); return; } hold(p, e.pointerType === 'touch'); last = { ...tool }; toolS = .5; rub(tool.x, tool.y, tool.x, tool.y);
});
stage.addEventListener('pointermove', e => {
  const p = pos(e); if (!down) { if (e.pointerType === 'mouse' && TOOL[phase]) { idle = 1e-3; hold(p); } return; } if (phase === 'dress' || !last) return; hitAir(p);
  hold(p, e.pointerType === 'touch'); const d = Math.hypot(tool.x - last.x, tool.y - last.y); dir += (Math.sign(tool.x - last.x) - dir) * .3; speedNow = Math.min(1400, speedNow * .7 + d * 22); rub(last.x, last.y, tool.x, tool.y); last = { ...tool }; if (d > 12) P.buzz(5);
});
['pointerup', 'pointercancel'].forEach(t => stage.addEventListener(t, () => { down = false; last = null; hush(); }));
$('tools').addEventListener('click', e => {
  if (!e.target.closest('.now') || !ready) return; P.unlock(); const c = dirtiest();
  if (c) auto = { x: c.x, y: c.y, t: .9 };
});
function tickle() { P.tone(700, .1, { to: 1100 }); P.tone(800, .1, { to: 1250, at: .12 }); const c = $('pet').classList; c.remove('hop'); void $('pet').getBoundingClientRect(); c.add('hop', 'smile'); clearTimeout(resting); resting = setTimeout(() => c.remove('hop', 'smile'), 700); }
let before = 0;
function frame(n) { const dt = Math.min(.04, (n - before) / 1000 || 0); before = n; if (phase) { tick(dt); paintSuds(); paintAir(); pose(); } requestAnimationFrame(frame); }
requestAnimationFrame(frame);
P.music([0, null, 7, 4, null, 9, 7, null, 5, null, 9, 12, null, 7, 4, null], { beat: 340 });
if (/^(localhost|127\.)/.test(location.hostname)) window.__spa = { tick, paintSuds, paintAir, pose, get s() { return { phase, ready, foam: foam.length, mud: mud && left(mud), wet: wet && left(wet), tubFoam }; }, get map() { return { VS, VX, VY }; } };

// ---------- dressing up ----------
const TABS = { hat: A.HATS, glasses: A.GLASSES, neck: A.NECK, fur: FURS, bg: BGS };
const BOX = { hat: '70 -60 260 190', glasses: '110 110 180 110', neck: '105 225 190 130' };
const ICONS = { hat: `<svg viewBox="125 -8 150 115">${A.HATS.crown}</svg>`, glasses: `<svg viewBox="${BOX.glasses}">${A.GLASSES.heart}</svg>`, neck: `<svg viewBox="${BOX.neck}">${A.NECK.bowtie}</svg>`,
  fur: '<svg viewBox="0 0 100 100"><path d="M38 8 h24 v20 h-24Z" fill="#4a1030"/><rect x="24" y="26" width="52" height="66" rx="14" fill="#ff8fb8"/><circle cx="50" cy="60" r="16" fill="#fff6e6"/></svg>',
  bg: '<svg viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="72" rx="10" fill="#a9d8f5"/><circle cx="70" cy="34" r="10" fill="#ffc93c"/><path d="M8 70 L36 44 L58 68 L70 58 L92 76 Q92 86 82 86 H18 Q8 86 8 76Z" fill="#5aa84e"/></svg>' };
const TAB_NAME = { hat: 'כובעים', glasses: 'משקפיים', neck: 'צעיפים', fur: 'צבע פרווה', bg: 'רקע' };
const NONE = '<svg viewBox="0 0 24 24" fill="none" stroke="#c9b495" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/></svg>';
function wardrobe() {
  $('tabs').innerHTML = Object.keys(TABS).map(t => `<button data-tab="${t}" class="${t === tab ? 'on' : ''}" aria-label="${TAB_NAME[t]}">${ICONS[t]}</button>`).join('');
  let h;
  if (tab === 'fur') h = FURS.map((c, i) => `<button data-v="${i}" class="${look.fur === c ? 'on' : ''}" aria-label="צבע ${i + 1}"><span class="swatch" style="background:${c || A.KINDS[kind].fur}"></span></button>`);
  else if (tab === 'bg') h = BGS.map((c, i) => `<button data-v="${i}" class="${look.bg === i ? 'on' : ''} ${i >= openBgs() ? 'lock' : ''}" aria-label="רקע ${i + 1}${i >= openBgs() ? ', נעול' : ''}"><span class="swatch" style="border-radius:12px;background:linear-gradient(${c[0]} 65%,${c[1]} 65%)"></span></button>`);
  else h = [`<button data-v="" class="${look[tab] ? '' : 'on'}" aria-label="בלי">${NONE}</button>`, ...Object.entries(TABS[tab]).map(([k, s], i) => `<button data-v="${k}" class="${look[tab] === k ? 'on' : ''}" aria-label="${TAB_NAME[tab]} ${i + 1}"><svg viewBox="${BOX[tab]}">${s}</svg></button>`)];
  $('items').innerHTML = h.join('');
}
$('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.tab; P.sfx.tap(); wardrobe(); $('items').scrollLeft = 0; });
$('items').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v;
  if (b.classList.contains('lock')) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); P.sfx.bad(); P.say('עוד כמה מקלחות והרקע הזה נפתח'); return; }
  if (tab === 'fur') look.fur = FURS[v]; else if (tab === 'bg') { look.bg = +v; scene(look.bg); } else look[tab] = v || null;
  paintPet(); tickle(); checkWish(); $('items').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
});

// ---------- wishes: the animal pictures (and says) what it would like to wear ----------
const SPOKEN = { hat: { crown: 'כתר', party: 'כובע מסיבה', flowers: 'זר פרחים', wizard: 'כובע של קוסם', bow: 'סרט אדום', straw: 'כובע קש' }, glasses: { star: 'משקפי כוכבים', heart: 'משקפי לבבות', round: 'משקפיים עגולים', shades: 'משקפי שמש' }, neck: { bowtie: 'פפיון', scarf: 'צעיף', pearls: 'שרשרת פנינים', bandana: 'בנדנה כחולה' }, fur: ['', 'פרווה ורודה', 'פרווה ירוקה', 'פרווה כחולה', 'פרווה סגולה', 'פרווה צהובה'] };
function makeWish() {
  if (granted >= 3) { wish = null; $('wish').classList.add('hidden'); return; }
  const t = ['hat', 'fur', 'glasses', 'neck'].filter(t => !wish || t !== wish.t)[Math.random() * (wish ? 3 : 4) | 0];
  const opts = (t === 'fur' ? FURS.map((_, i) => i).slice(1) : Object.keys(TABS[t])).filter(v => (t === 'fur' ? FURS[v] : v) !== look[t] && !(t === 'fur' && kind === 'lion' && v === 5));
  wish = { t, v: opts[Math.random() * opts.length | 0] };
  const w = t === 'fur' ? `<svg class="w" viewBox="0 0 100 70"><circle cx="50" cy="36" r="27" fill="${FURS[wish.v]}"/></svg>` : `<svg class="w" viewBox="${BOX[t]}">${TABS[t][wish.v]}</svg>`;
  $('wish').innerHTML = '<svg viewBox="-4 0 136 108"><path d="M22 78 a20 20 0 0 1 -6 -38 a26 26 0 0 1 36 -28 a30 30 0 0 1 48 14 a24 24 0 0 1 -4 52Z" fill="#fff"/><circle cx="30" cy="90" r="7" fill="#fff"/><circle cx="17" cy="100" r="4" fill="#fff"/></svg>' + w;
  $('wish').setAttribute('aria-label', 'בקשה: ' + SPOKEN[t][wish.v]); const c = $('wish').classList; c.remove('hidden', 'in'); void $('wish').offsetWidth; c.add('in'); askWish();
}
const askWish = () => wish && P.say('אפשר בבקשה ' + SPOKEN[wish.t][wish.v] + '?');
$('wish').onclick = () => { P.sfx.pop(); askWish(); };
function checkWish() {
  if (!wish || (wish.t === 'fur' ? look.fur !== FURS[wish.v] : look[wish.t] !== wish.v)) return;
  granted++; $('wish').classList.add('hidden'); P.confetti(24); sparkle(8); P.sfx.win(); P.say(granted < 3 ? 'תודה! בדיוק מה שרציתי' : 'וואו, עכשיו הכול מושלם! מצלמים?');
  const k = kind; setTimeout(() => { if (phase === 'dress' && kind === k) makeWish(); }, 2400);
}

// ---------- photos ----------
const picture = p => { const b = BGS[p.bg] ? p.bg : 0; return A.svg(`<rect x="-20" y="-60" width="440" height="500" fill="${BGS[b][0]}"/><rect x="-20" y="360" width="440" height="90" fill="${BGS[b][1]}"/>` + decor(b) + A.draw(p.kind, { ...p, mood: 'happy' }), '-20 -60 440 500'); };
$('snap').onclick = () => {
  $('flash').classList.remove('go'); void $('flash').offsetWidth; $('flash').classList.add('go');
  P.hiss(.08, 5000, .12); P.tone(1400, .05); const p = { kind, ...look };
  P.store.set(ALBUM, [p, ...P.store.get(ALBUM, [])].slice(0, 24));
  $('shot-pic').innerHTML = picture(p); $('shot').classList.remove('hidden'); P.confetti(50); setTimeout(P.sfx.win, 200); P.say('איזה יופי!');
};
$('more').onclick = () => $('shot').classList.add('hidden');
const toRoom = () => { phase = null; hush(); room(); $('shot').classList.add('hidden'); $('spa').classList.add('hidden'); $('room').classList.remove('hidden'); P.sfx.tap(); };
$('next').onclick = toRoom; $('back').onclick = toRoom;
$('album-btn').onclick = () => { const l = P.store.get(ALBUM, []); $('wall').innerHTML = l.length ? l.map(p => `<div class="photo">${picture(p)}</div>`).join('') : '<p>עוד אין כאן תמונות. מקלחים, מלבישים ומצלמים!</p>'; $('album').classList.remove('hidden'); P.sfx.tap(); };
$('album-x').onclick = () => $('album').classList.add('hidden');
document.querySelectorAll('.mute').forEach(P.muteButton);
})();
