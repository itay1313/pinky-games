(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_moon', GOAL = 20000; // world px; 10 px = 1 m
const save = Object.assign({ coins: 0, own: ['cat'], pick: 'cat', best: 0, time: 0, trip: 1, solved: 0 }, P.store.get(KEY, {}));
if (!Array.isArray(save.own) || !save.own.length) save.own = ['cat']; if (!CREW_OK(save.pick)) save.pick = 'cat'; save.trip = Math.max(1, save.trip | 0);
const CREW = {
  cat: [0, 'חתול: קופץ בסטייל, וזה מספיק'], bunny: [40, 'ארנב: קופץ גבוה יותר מכולם'], fox: [90, 'שועל: מושך אליו כוכבים מרחוק'],
  panda: [160, 'פנדה: נופלת? מקבלת עוד הזדמנות אחת'], elephant: [240, 'פיל: העורבים פשוט מתרסקים עליו'], lion: [350, 'אריה: כל כוכב שווה שניים'],
};
function CREW_OK(k) { return ['cat', 'bunny', 'fox', 'panda', 'elephant', 'lion'].includes(k) && save.own.includes(k); }
document.querySelectorAll('.st').forEach(p => p.setAttribute('d', A.star(12, 12.5, 11)));
const imgs = {}; for (const k in CREW) imgs[k] = [A.image(k), A.image(k, { mood: 'happy' })];

const cv = $('c'), g = cv.getContext('2d');
let W, H, S, FW, OX, dpr;
function size() {
  dpr = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  if (innerWidth < innerHeight) { S = innerWidth / 400; } else S = innerHeight / 720;
  W = innerWidth / S; H = innerHeight / S; FW = Math.min(W, 460); OX = (W - FW) / 2;
}
addEventListener('resize', size); size();

const STOPS = [[0, '#9fdcf2', '#e4f6e8'], [.22, '#7cc4ee', '#ffe9b8'], [.42, '#f58a7a', '#ffd27a'], [.6, '#5b3a86', '#f0757a'], [.8, '#26254f', '#5b3a86'], [1, '#141433', '#26254f']];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`; };
const R = (a, b) => a + Math.random() * (b - a);
const sky = [...Array(70)].map(() => ({ x: Math.random(), y: Math.random(), r: R(1, 2.6), d: R(.03, .12) }));
const puffs = [...Array(7)].map((_, i) => ({ x: Math.random(), y: i / 7, s: R(.7, 1.5) }));

// one missing letter, the right one, and a letter that sounds the same
const WORDS = [['_וכב', 'כ', 'ק'], ['_ללית', 'ח', 'כ'], ['אס_רונאוט', 'ט', 'ת'], ['_מיים', 'ש', 'ס'], ['גלק_יה', 'ס', 'ש'], ['_נן', 'ע', 'א'], ['טלס_ופ', 'ק', 'כ'], ['יר_', 'ח', 'ך'], ['ר_יע', 'ק', 'כ'], ['מ_בורת', 'ע', 'א'], ['_בידה', 'כ', 'ק'], ['_מש', 'ש', 'ס'], ['_יל', 'ט', 'ת'], ['מ_וס', 'ט', 'ת'], ['שבי_', 'ט', 'ת'], ['מ_תש', 'כ', 'ק'], ['_שת', 'ק', 'כ'], ['_צפית', 'ת', 'ט'], ['_נפיים', 'כ', 'ק'], ['שקי_ה', 'ע', 'א'], ['זרי_ה', 'ח', 'כ'], ['_ננים', 'ע', 'א']];
// opposites: the word, its opposite, and a near miss
const OPP = [['גבוה', 'נמוך', 'רחב'], ['חם', 'קר', 'רטוב'], ['מהר', 'לאט', 'חזק'], ['יום', 'לילה', 'בוקר'], ['למעלה', 'למטה', 'בפנים'], ['גדול', 'קטן', 'ארוך'], ['שמח', 'עצוב', 'עייף'], ['פתוח', 'סגור', 'ריק'], ['קל', 'כבד', 'רך'], ['רחוק', 'קרוב', 'גבוה'], ['מלא', 'ריק', 'חדש'], ['חדש', 'ישן', 'נקי'], ['רטוב', 'יבש', 'קר'], ['ראשון', 'אחרון', 'שני'], ['חזק', 'חלש', 'גדול'], ['אור', 'חושך', 'צל']];
const RI = n => Math.floor(R(0, n)), pick = l => l[RI(l.length)];
const off = (a, list) => { for (let i = 0; i < 20; i++) { const b = a + pick(list); if (b !== a && b >= 0) return b; } return a + 1; };
// sums that grow with the trip: 0 = up to ten, 5 = times tables to twelve and division
function sum(tier) {
  let a, b, q, ans, miss;
  if (tier <= 0) { a = RI(6) + 1; b = RI(10 - a) + 1; if (Math.random() < .35 && a + b > 3) { q = `${a + b} − ${a}`; ans = b; } else { q = `${a} + ${b}`; ans = a + b; } miss = [-1, 1, 2, -2]; }
  else if (tier === 1) { a = RI(9) + 5; b = RI(8) + 3; if (Math.random() < .4) { q = `${a + b} − ${b}`; ans = a; } else { q = `${a} + ${b}`; ans = a + b; } miss = [-1, 1, -2, 2, 10, -10]; }
  else if (tier === 2) { const r = Math.random(); if (r < .35) { a = RI(6) * 10 + 13 + RI(6); b = RI(6) + 4; q = `${a} + ${b}`; ans = a + b; miss = [-10, 10, -1, 1]; } else if (r < .55) { a = (RI(5) + 2) * 10; b = (RI(4) + 1) * 10; q = `${a} + ${b}`; ans = a + b; miss = [-10, 10]; } else { a = pick([2, 5, 10]); b = RI(9) + 2; q = `${b} × ${a}`; ans = a * b; miss = [a, -a, 1, -1]; } }
  else if (tier === 3) { if (Math.random() < .65) { a = RI(8) + 2; b = RI(8) + 2; q = `${a} × ${b}`; ans = a * b; miss = [a, -a, b, -b, 1, -1]; } else { a = RI(50) + 40; b = RI(30) + 12; q = `${a} − ${b}`; ans = a - b; miss = [-10, 10, -1, 1]; } }
  else { const r = Math.random(); if (r < .35) { a = RI(6) + 4; b = RI(9) + 3; q = `${a * b} ÷ ${a}`; ans = b; miss = [-1, 1, 2]; } else if (r < .7) { a = RI(5) + 3; b = RI(6) + 3; const c = RI(9) + 1; q = `${a} × ${b} + ${c}`; ans = a * b + c; miss = [-1, 1, a, -a, -c]; } else { a = RI(4) + 9; b = RI(8) + 4; q = `${a} × ${b}`; ans = a * b; miss = [a, -a, b, -b, 10, -10]; } }
  return { q: q + ' = ?', a: String(ans), b: String(off(ans, miss)), ltr: true };
}
// what comes next: steps first, then doubling, growing gaps and squares
function series(tier) {
  let l, step; const r = Math.random();
  if (tier <= 1) { step = pick([1, 2, 5, 10]); const a = (RI(9) + 1) * (step >= 5 ? step : 1); l = [0, 1, 2, 3].map(i => a + i * step); }
  else if (tier === 2) { step = pick([3, 4, -2, -5, 6]); const a = step < 0 ? 30 + RI(20) : RI(9) + 1; l = [0, 1, 2, 3].map(i => a + i * step); }
  else if (r < .3) { const a = RI(4) + 1, m = tier > 3 && Math.random() < .5 ? 3 : 2; l = [0, 1, 2, 3].map(i => a * m ** i); step = l[3] - l[2]; }
  else if (r < .6) { const a = RI(5) + 1; l = [a, a + 1, a + 3, a + 6]; step = 4; }
  else if (r < .8) { const a = RI(3) + 1; l = [0, 1, 2, 3].map(i => (a + i) ** 2); step = l[3] - l[2]; }
  else { step = pick([7, 8, 9, 11, -3, -4]); const a = step < 0 ? 40 + RI(20) : RI(12) + 1; l = [0, 1, 2, 3].map(i => a + i * step); }
  const ans = l[3], b = off(ans, [1, -1, 2, -2, Math.abs(step), -Math.abs(step)]);
  return { q: l.slice(0, 3).join(', ') + ', ?', a: String(ans), b: String(b), ltr: true };
}
let riddles = [], wordT = 0, solved = 0, cage = null;
const FREE = { bunny: 280, fox: 540, panda: 800, elephant: 1060, lion: 1320 }; // meters where a friend waits in a bubble, halfway between riddles
const FREE_SAY = { bunny: 'חילצת את הארנב!', fox: 'חילצת את השועל!', panda: 'חילצת את הפנדה!', elephant: 'חילצת את הפיל!', lion: 'חילצת את האריה!' };
const tierOf = () => Math.min(4, save.trip - 1);
let floats = [], trail = [], zone = 0, banner = null, land = 0, shakeT = 0, hint = 0;
let st = 'menu', p, plats, items, crows, parts, cam, topY, coins, t = 0, clock, target, keys = {}, saved, chain, chainT, power, landed;

function reset() {
  const d = Math.min(4, save.trip - 1) / 4; solved = 0;
  floats = []; trail = []; zone = 0; banner = null; shakeT = 0; hint = save.best < 200 ? 4.5 : 0;
  power = save.pick; plats = [{ x: FW / 2, y: 0, w: 900, k: 'ground' }]; items = []; crows = []; parts = []; coins = 0; clock = 0; chain = 0; chainT = 0; saved = power === 'panda'; landed = false;
  p = { x: FW / 2, y: -10, vx: 0, vy: -900, sq: 0, boost: 0, hit: 0, dir: 1 }; cam = -H * .72; topY = 0; target = null; let x = FW / 2;
  for (let y = -105; y > -GOAL + 60;) {
    const q = -y / GOAL; { const step = R(-175, 175); x += x + step < 50 || x + step > FW - 50 ? -step : step; x = Math.max(50, Math.min(FW - 50, x)); }
    const r = Math.random(); let k = 'cloud';
    if (q > .12 - d * .08 && r < .1 + q * .2 + d * .06) k = 'move'; else if (q > .25 - d * .15 && r < .2 + q * .36 + d * .1) k = 'rain'; else if (r > .925 + d * .02) k = 'spring';
    plats.push({ x, y, bx: x, w: 92 - q * 22, k, ph: R(0, 6), sp: R(.9, 1.5 + q), a: 1 });
    if (Math.random() < .34) { const n = 3, dx = R(-30, 30); for (let i = 0; i < n; i++) items.push({ x: x + dx * (i + 1) * .5, y: y - 58 - i * 34, k: 'star' }); }
    else if (Math.random() < .035) items.push({ x: R(40, FW - 40), y: y - 70, k: 'balloon' });
    if (q > .18 - d * .1 && Math.random() < .05 + q * .09 + d * .05) crows.push({ x: R(60, FW - 60), y: y - 75, v: R(45, 80 + q * 70 + d * 40) * (Math.random() < .5 ? -1 : 1) });
    y -= R(72, 96 + q * 58 + d * 14);
  }
  const deck = [...WORDS].sort(() => Math.random() - .5), opp = [...OPP].sort(() => Math.random() - .5), base = tierOf(); wordT = 0; $('word').className = 'hidden';
  // a mixed bag: spelling, sums, opposites, and from the second trip on, number patterns. Later riddles in a run are a notch harder.
  const kinds = ['spell', 'sum', 'opp', save.trip > 1 ? 'seq' : 'sum'].sort(() => Math.random() - .5);
  riddles = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const y = -1500 - i * 2600, flip = Math.random() < .5, kd = kinds[i % 4], tier = Math.min(4, base + (i >= 3 ? 1 : 0)); let r;
    if (kd === 'spell') { const [w, a, b] = deck[i]; r = { q: w, a, b, full: w.replace('_', a), say: w.replace('_', a) }; }
    else if (kd === 'opp') { const [w, a, b] = opp[i]; r = { q: 'ההפך של ' + w, a, b, full: 'ההפך של ' + w + ': ' + a, say: 'ההפך של ' + w }; }
    else { r = kd === 'sum' ? sum(tier) : series(tier); r.full = r.q.replace('?', r.a); }
    return Object.assign(r, { y, kd, opts: [[flip ? r.a : r.b, FW * .25], [flip ? r.b : r.a, FW * .75]].map(([c, x]) => ({ c, x })) });
  });
  cage = null; const nxt = Object.keys(FREE).find(k => !save.own.includes(k));
  if (nxt) { const y = -FREE[nxt] * 10, q = plats.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) && b.k === 'cloud' ? b : a), plats[1]); cage = { k: nxt, x: Math.max(70, Math.min(FW - 70, q.x)), y: q.y - 150 }; }
  plats.push({ x: FW / 2, y: -GOAL, w: 2000, k: 'moon' });
}
reset();

const height = () => Math.max(0, Math.min(GOAL / 10, Math.round(-topY / 10)));
function burst(x, y, c, n = 8) { for (let i = 0; i < n; i++) { const a = R(0, 6.3), v = R(60, 220); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, c, l: 1, r: R(3, 7) }); } }
const say = (x, y, s) => floats.push({ x, y, s, l: 1 });
function word(r, text, cls) { const w = $('word'); if (w.textContent !== text) w.textContent = text; w.dir = r.ltr ? 'ltr' : 'rtl'; w.className = cls; }
const ZONES = [[300, 'מעל העצים!'], [700, 'איזו שקיעה!'], [1150, 'ערב טוב, כוכבים'], [1600, 'שלום, חלל!'], [1900, 'עוד רגע ירח!']];
const jumpV = () => (power === 'bunny' ? 905 : 840);

function step(dt) {
  t += dt; clock += dt; if (hint > 0) hint -= dt; if (shakeT > 0) shakeT -= dt; if (banner && (banner.l -= dt * .5) <= 0) banner = null;
  floats.forEach(f => { f.y -= 60 * dt; f.l -= dt * 1.2; }); floats = floats.filter(f => f.l > 0);
  if (zone < ZONES.length && -topY / 10 >= ZONES[zone][0]) { banner = { s: ZONES[zone][1], l: 1 }; zone++; [0, 4, 7, 12].forEach((n, i) => P.tone(392 * Math.pow(2, n / 12), .25, { at: i * .08, vol: .07 })); }
  if ((p.boost > 0 || p.vy < -950) && !landed) trail.push({ x: p.x, y: p.y - 20, l: 1 }); trail.forEach(q => { q.l -= dt * 2.6; }); trail = trail.filter(q => q.l > 0);
  if (landed) { p.sq *= .9; if (p.y === -GOAL && Math.random() < .03) { p.sq = .5; } return; }
  const k = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  let want = 0; if (k) { want = k * 430; target = null; } else if (target !== null) want = Math.max(-620, Math.min(620, (target - p.x) * 10));
  p.vx += (want - p.vx) * Math.min(1, dt * 14); p.x += p.vx * dt; if (Math.abs(p.vx) > 40) p.dir = Math.sign(p.vx);
  if (target === null) { if (p.x < -20) p.x = FW + 20; if (p.x > FW + 20) p.x = -20; } else p.x = Math.max(12, Math.min(FW - 12, p.x));
  if (p.boost > 0) { p.boost -= dt; p.vy += (-980 - p.vy) * dt * 6; if (p.boost <= 0) P.sfx.pop(); } else p.vy += 1620 * dt;
  const oy = p.y; p.y += p.vy * dt; p.sq *= Math.pow(.002, dt); if (p.hit > 0) p.hit -= dt; if (chainT > 0) chainT -= dt; else chain = 0;

  for (const q of plats) {
    if (q.k === 'move') q.x = q.bx + Math.sin(t * q.sp + q.ph) * 70, q.x = Math.max(40, Math.min(FW - 40, q.x));
    if (q.gone) { q.a -= dt * 2.5; q.y += 130 * dt; continue; }
    if (p.vy > 0 && (p.hit <= 0 || q.k === 'moon') && oy <= q.y + 2 && p.y >= q.y && Math.abs(p.x - q.x) < q.w / 2 + 20) {
      p.y = q.y; p.sq = 1; q.dip = 1; P.buzz(6);
      if (q.k === 'moon' || q.k === 'moonlet') { landed = true; p.vy = 0; return finish(true); }
      if (q.k === 'spring') { p.vy = -1330; P.tone(300, .3, { to: 1300, vol: .18 }); burst(p.x, p.y, '#ffc93c', 10); q.b = 1; }
      else { p.vy = -jumpV(); P.tone(250, .13, { to: 520, vol: .11 }); burst(p.x, p.y, '#ffffff', 4); if (q.k === 'rain') { q.gone = true; P.hiss(.2, 900, .06); } }
      break;
    }
  }
  for (const i of items) {
    if (i.got) continue; const dx = p.x - i.x, dy = p.y - 34 - i.y, d = Math.hypot(dx, dy);
    if (power === 'fox' && i.k === 'star' && d < 150) { i.x += dx * dt * 8; i.y += dy * dt * 8; }
    if (d < 46) {
      i.got = true;
      if (i.k === 'star') { coins += power === 'lion' ? 2 : 1; chain = Math.min(chain + 1, 12); chainT = 1.4; if (chain > 2) say(i.x, i.y - 16, '×' + chain); if (chain === 6) coins += 5; P.tone(560 * Math.pow(1.0595, chain * 2), .12, { vol: .12 }); burst(i.x, i.y, '#ffc93c', 6); }
      else { p.boost = 2.3; p.hit = 0; P.tone(320, .7, { to: 1200, vol: .16 }); }
    }
  }
  if (wordT > 0) wordT -= dt; let near = null;
  for (const r of riddles) {
    if (r.done) continue; if (p.y > r.y - 60 && p.y < r.y + 620) near = r;
    for (const o of r.opts) if (Math.abs(p.x - o.x) < (o.w || 66) / 2 + 22 && Math.abs(p.y - 34 - r.y) < 54) {
      r.done = true; wordT = 2.2; const good = o.c === r.a; word(r, r.full, good ? 'ok' : 'no');
      if (good) { solved++; coins += 10; p.boost = Math.max(p.boost, 1.1); p.hit = 0; burst(o.x, r.y, '#ffc93c', 22); P.sfx.win(); say(o.x, r.y, '+10'); } else { burst(o.x, r.y, '#fff6e6', 8); P.sfx.bad(); }
      break;
    }
  }
  if (wordT <= 0) { if (near) { if (!near.said) { near.said = true; if (near.say) P.say(near.say); P.tone(880, .15, { to: 1180, vol: .08 }); P.tone(1180, .15, { to: 1400, vol: .06, at: .12 }); } word(near, near.q, ''); } else $('word').className = 'hidden'; }
  if (cage && !cage.free && Math.hypot(p.x - cage.x, p.y - 40 - cage.y) < 70) {
    cage.free = 1; cage.t = 0; save.own.push(cage.k); P.store.set(KEY, save); p.boost = Math.max(p.boost, 1.2); p.hit = 0;
    burst(cage.x, cage.y, '#bfe9ff', 26); burst(cage.x, cage.y, '#ffc93c', 12); P.confetti(60); P.sfx.win(); P.say(FREE_SAY[cage.k]); banner = { s: 'חבר חדש: ' + A.KINDS[cage.k].name, l: 1 };
  }
  if (cage && cage.free) cage.t += dt;
  for (const c of crows) {
    if (c.dead) { c.vy = (c.vy || -200) + 1400 * dt; c.y += c.vy * dt; continue; }
    c.x += c.v * dt; if (c.x < 25 || c.x > FW - 25) c.v *= -1, c.x = Math.max(25, Math.min(FW - 25, c.x));
    if (Math.abs(p.x - c.x) < 44 && Math.abs(p.y - 32 - c.y) < 42 && p.hit <= 0) {
      if (p.boost > 0 || power === 'elephant' || (p.vy > 0 && oy < c.y + 8)) { c.dead = true; if (p.boost <= 0) p.vy = -960; coins += 3; burst(c.x, c.y, '#4a1030', 10); say(c.x, c.y - 20, '+3'); shakeT = .18; P.tone(200, .2, { to: 700, vol: .18 }); }
      else { p.hit = .55; p.vy = Math.max(p.vy, 160); shakeT = .3; P.sfx.bad(); burst(p.x, p.y - 30, '#f0385b', 8); P.buzz(40); }
    }
  }
  for (const q of parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; q.l -= dt * 1.8; } parts = parts.filter(q => q.l > 0);
  topY = Math.min(topY, p.y); const goal = Math.max(p.y - H * .52, -GOAL - H * .72); if (p.y < -GOAL - 260) { p.y = -GOAL - 260; p.boost = 0; p.vy = Math.max(p.vy, 0); } // never fly past the moon
  if (goal < cam) cam += (goal - cam) * Math.min(1, dt * 11);
  if (p.y > cam + H + 70) {
    if (saved) { saved = false; p.vy = -1400; p.hit = 0; p.y = cam + H + 60; burst(p.x, p.y - 60, '#2bb3a3', 24); P.sfx.good(); } else finish(false);
  }
  $('coins').textContent = coins; $('alt').textContent = height(); $('track').firstElementChild.style.height = Math.min(100, -topY / GOAL * 100) + '%';
}

// ---------- drawing ----------
const circ = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); };
function cloud(x, y, w, c, c2) {
  g.fillStyle = c2; g.beginPath(); g.roundRect(x - w / 2, y + 3, w, 22, 11); g.fill();
  g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y, w, 18, 9); circ(x - w * .22, y + 3, w * .16); circ(x + w * .08, y, w * .2); circ(x + w * .3, y + 5, w * .12); g.fill();
}
function drawBg() {
  const q = Math.max(0, Math.min(1, -(cam + H * .5) / GOAL)); let i = 0; while (i < STOPS.length - 2 && q > STOPS[i + 1][0]) i++;
  const [a, b] = [STOPS[i], STOPS[i + 1]], f = Math.max(0, Math.min(1, (q - a[0]) / (b[0] - a[0])));
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, mix(a[1], b[1], f)); gr.addColorStop(1, mix(a[2], b[2], f)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const n = Math.max(0, (q - .5) / .3); if (n > 0) { g.fillStyle = '#fff3c9'; for (const s of sky) { g.globalAlpha = Math.min(1, n) * (.5 + .5 * Math.sin(t * 2 + s.x * 40)); g.beginPath(); circ(s.x * W, (((s.y * H - cam * s.d) % H) + H) % H, s.r); g.fill(); } }
  g.globalAlpha = .3 * Math.max(0, 1 - q * 1.5); g.fillStyle = '#fff'; for (const c of puffs) { const y = (((c.y * (H + 200) - cam * .22) % (H + 200)) + H + 200) % (H + 200) - 100, x = c.x * W; g.beginPath(); circ(x, y, 34 * c.s); circ(x + 40 * c.s, y + 8, 26 * c.s); circ(x - 40 * c.s, y + 10, 24 * c.s); g.fill(); } g.globalAlpha = 1;
  // sun, then a moon that grows as you climb
  const sy = 130 - cam * .05 - H * .03; if (sy < H + 100) { g.fillStyle = '#ffc93c'; g.beginPath(); circ(W * .18, sy, 44); g.fill(); }
  if (q > .5 && q < .965) { g.globalAlpha = Math.min(1, (q - .5) * 8) * Math.min(1, (.965 - q) * 40); const r = 26 + (q - .5) * 150; g.fillStyle = '#fff3c9'; g.beginPath(); circ(W * .5, 150, r); g.fill(); g.fillStyle = '#ecd9a0'; g.beginPath(); circ(W * .5 - r * .35, 150 - r * .2, r * .2); circ(W * .5 + r * .3, 150 + r * .3, r * .26); circ(W * .5 + r * .25, 150 - r * .45, r * .12); g.fill(); g.globalAlpha = 1; }
}
function drawPlat(q) {
  q.dip = (q.dip || 0) * .9; const y = q.y - cam + q.dip * 9; if (y < -120 || y > H + 120) return;
  if (q.k === 'ground') { g.fillStyle = '#5aa84e'; g.beginPath(); g.ellipse(q.x, y + 330, W * .9 + 200, 330, 0, 0, 7); g.fill(); g.fillStyle = '#7cc06a'; g.beginPath(); g.ellipse(q.x, y + 345, W * .9 + 200, 330, 0, 0, 7); g.fill(); for (let i = -5; i < 6; i++) { const x = q.x + i * 76 + 22, yy = y + 46 + (i * i) % 5 * 8; g.fillStyle = i % 2 ? '#f0385b' : '#ffc93c'; g.beginPath(); for (let a = 0; a < 5; a++) circ(x + 7 * Math.cos(a * 1.257), yy + 7 * Math.sin(a * 1.257), 5.5); g.fill(); g.fillStyle = '#fff6e6'; g.beginPath(); circ(x, yy, 4.5); g.fill(); } return; }
  if (q.k === 'moon' || q.k === 'moonlet') { g.fillStyle = '#fff3c9'; g.beginPath(); g.ellipse(q.x, y + 700, W * .9 + 260, 700, 0, 0, 7); g.fill(); g.fillStyle = '#ecd9a0'; [[-150, 70, 40], [60, 110, 58], [170, 50, 24], [-40, 46, 16], [-250, 150, 50], [290, 150, 44]].forEach(([x, d, r]) => { g.beginPath(); g.ellipse(q.x + x, y + d, r, r * .36, 0, 0, 7); g.fill(); }); if (q.k === 'moonlet') return; g.fillStyle = '#4a1030'; g.fillRect(q.x + 92, y - 108, 6, 116); g.fillStyle = '#f0385b'; g.beginPath(); g.moveTo(q.x + 98, y - 108); g.quadraticCurveTo(q.x + 130, y - 118 + Math.sin(t * 3) * 6, q.x + 162, y - 102); g.lineTo(q.x + 162, y - 60); g.quadraticCurveTo(q.x + 130, y - 76 + Math.sin(t * 3) * 6, q.x + 98, y - 66); g.fill(); return; }
  g.globalAlpha = Math.max(0, q.a);
  if (q.k === 'rain') { cloud(q.x, y, q.w, '#8a8fb0', '#6c7196'); g.strokeStyle = '#6fc0f0'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = -1; i < 2; i++) { const d = (t * 60 + i * 9 + 20) % 22; g.moveTo(q.x + i * q.w * .28, y + 28 + d); g.lineTo(q.x + i * q.w * .28, y + 34 + d); } g.stroke(); }
  else if (q.k === 'spring') { q.b = (q.b || 0) * .9; const h = 26 - q.b * 16; cloud(q.x, y + 24, q.w, '#fff', '#dcecf5'); g.fillStyle = '#fff6e6'; g.fillRect(q.x - 11, y + 24 - h + 10, 22, h); g.fillStyle = '#f0385b'; g.beginPath(); g.ellipse(q.x, y + 24 - h + 12, 38, 22, 0, Math.PI, 0); g.fill(); g.fillStyle = '#fff6e6'; g.beginPath(); circ(q.x - 17, y + 24 - h + 4, 4.5); circ(q.x + 3, y + 24 - h - 1, 5.5); circ(q.x + 21, y + 24 - h + 5, 4); g.fill(); }
  else if (q.k === 'move') { cloud(q.x, y, q.w, '#ffc2d9', '#ff8fb8'); g.fillStyle = '#4a1030'; g.beginPath(); circ(q.x - 9, y + 9, 2.8); circ(q.x + 9, y + 9, 2.8); g.fill(); g.strokeStyle = '#4a1030'; g.lineWidth = 2.5; g.beginPath(); g.arc(q.x, y + 11, 4, .2, 2.9); g.stroke(); }
  else cloud(q.x, y, q.w, '#fff', '#dcecf5');
  g.globalAlpha = 1;
}
function drawRiddle(r) {
  if (r.done) return; const y = r.y - cam + Math.sin(t * 2) * 5; if (y < -60 || y > H + 60) return;
  const fs = r.kd === 'spell' ? 36 : r.kd === 'opp' ? 27 : 31; g.font = `600 ${fs}px Fredoka`; g.textAlign = 'center';
  for (const o of r.opts) {
    if (!o.w) o.w = Math.max(66, g.measureText(o.c).width + 34); const w = o.w, x = o.x - w / 2;
    g.fillStyle = '#d99a00'; g.beginPath(); g.roundRect(x, y - 29, w, 66, 33); g.fill(); g.fillStyle = '#ffc93c'; g.beginPath(); g.roundRect(x, y - 33, w, 66, 33); g.fill();
    g.fillStyle = '#fff6e6'; g.beginPath(); g.roundRect(x + 7, y - 26, w - 14, 52, 26); g.fill(); g.fillStyle = '#4a1030'; g.fillText(o.c, o.x, y + fs * .34);
  }
}
function drawCage() {
  if (!cage) return; const c = cage, im = imgs[c.k][c.free ? 1 : 0]; let y = c.y - cam + Math.sin(t * 1.8) * 8, x = c.x;
  if (c.free) { if (c.t > 2.5) return; y -= c.t * c.t * 120; x += Math.sin(c.t * 5) * 20; }
  if (y < -200 || y > H + 120) return;
  if (c.free) { g.save(); g.translate(x, y - 96); balloons(); g.restore(); }
  const r = 62 + Math.sin(t * 2.4) * 2; if (!c.free) { g.fillStyle = '#6fb6e070'; g.beginPath(); g.ellipse(x, y - 14, r, r * .98, 0, 0, 7); g.fill(); }
  if (im.complete) { const w = 74, h = w * 475 / 400, wob = c.free ? 1 : 1 + Math.sin(t * 6) * .04; g.save(); g.translate(x, y + 30); g.scale(wob, 2 - wob); g.drawImage(im, -w / 2, -h + 4, w, h); g.restore(); }
  if (c.free) return;
  g.strokeStyle = '#ffffffd0'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - 14, r, r * .98, 0, 0, 7); g.stroke();
  g.strokeStyle = '#ffb3d1aa'; g.lineWidth = 3; g.beginPath(); g.arc(x, y - 14, r - 6, .3, 1.3); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - r * .42, y - 14 - r * .45, 12, 7, -.7, 0, 7); g.fill();
  // a little wave so it reads as "come get me"
  if (Math.sin(t * 3) > .2) { g.font = '700 30px Karantina'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#4a1030'; g.strokeText('הצילו!', x, y - r - 26); g.fillStyle = '#fff3c9'; g.fillText('הצילו!', x, y - r - 26); }
}
// things to spot on the way up, far behind the clouds (they move at a third of the speed)
const SIGHTS = [[900, .8, 'balloon'], [1900, .2, 'kite'], [2900, .75, 'plane'], [3900, .22, 'balloon'], [4700, .7, 'sat'], [5400, .2, 'ringed'], [6100, .76, 'ufo'], [6500, .24, 'rocket']];
function scenery() {
  for (const [h, fx, k] of SIGHTS) {
    const y = H * .4 - h - cam * .33 - H * .24; if (y < -160 || y > H + 160) continue; const x = W * fx + Math.sin(t * .5 + h) * 22; g.save(); g.translate(x, y + Math.sin(t + h) * 7); g.globalAlpha = .92;
    const E = (x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
    if (k === 'balloon') { E(0, 0, 42, 48, '#f0385b'); E(0, 0, 25, 48, '#ffc93c'); E(0, 0, 9, 48, '#f0385b'); g.strokeStyle = '#4a1030'; g.lineWidth = 2; g.beginPath(); g.moveTo(-18, 42); g.lineTo(-10, 66); g.moveTo(18, 42); g.lineTo(10, 66); g.stroke(); g.fillStyle = '#b5713a'; g.beginPath(); g.roundRect(-13, 64, 26, 19, 5); g.fill(); }
    else if (k === 'kite') { g.rotate(.4); g.fillStyle = '#2bb3a3'; g.beginPath(); g.moveTo(0, -40); g.lineTo(28, 0); g.lineTo(0, 48); g.lineTo(-28, 0); g.fill(); g.fillStyle = '#ffc93c'; g.beginPath(); g.moveTo(0, -40); g.lineTo(28, 0); g.lineTo(0, 0); g.moveTo(0, 48); g.lineTo(-28, 0); g.lineTo(0, 0); g.fill(); g.strokeStyle = '#fff6e6'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 48); g.bezierCurveTo(30, 70, -30, 90, 6, 120 + Math.sin(t * 3) * 8); g.stroke(); }
    else if (k === 'plane') { E(0, 0, 52, 17, '#fff6e6'); g.fillStyle = '#f0385b'; g.beginPath(); g.moveTo(38, -6); g.lineTo(64, -34); g.lineTo(54, 4); g.moveTo(-8, 4); g.lineTo(24, 36); g.lineTo(18, 2); g.fill(); g.fillStyle = '#4fa8e8'; g.beginPath(); [-32, -16, 0, 16].forEach(x => circ(x, -4, 4.5)); g.fill(); }
    else if (k === 'sat') { g.rotate(t * .2); g.fillStyle = '#4fa8e8'; g.fillRect(-62, -14, 40, 28); g.fillRect(22, -14, 40, 28); E(0, 0, 19, 19, '#fff6e6'); E(0, 0, 8, 8, '#f0385b'); }
    else if (k === 'ringed') { E(0, 0, 34, 34, '#ff8fb8'); E(-10, -10, 9, 6, '#ffc2d9', -.6); g.strokeStyle = '#ffc93c'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 2, 58, 15, -.25, -.25, 3.4); g.stroke(); }
    else if (k === 'ufo') { E(0, -12, 24, 22, '#bfe9ff'); g.fillStyle = '#7cc06a'; g.beginPath(); circ(0, -13, 11); g.fill(); g.fillStyle = '#4a1030'; g.beginPath(); circ(-4, -14, 2.6); circ(4, -14, 2.6); g.fill(); E(0, 4, 48, 14, '#b79ce8'); g.fillStyle = '#ffc93c'; g.beginPath(); [-28, 0, 28].forEach(x => circ(x, 6, 4)); g.fill(); }
    else { g.rotate(.5); g.fillStyle = '#ffb000'; g.beginPath(); g.moveTo(-9, 34); g.lineTo(0, 60 + Math.sin(t * 30) * 8); g.lineTo(9, 34); g.fill(); g.fillStyle = '#f0385b'; g.beginPath(); g.moveTo(-14, 8); g.lineTo(-30, 38); g.lineTo(30, 38); g.lineTo(14, 8); g.fill(); g.fillStyle = '#fff6e6'; g.beginPath(); g.moveTo(0, -48); g.quadraticCurveTo(28, -10, 15, 36); g.lineTo(-15, 36); g.quadraticCurveTo(-28, -10, 0, -48); g.fill(); E(0, -6, 8, 8, '#4fa8e8'); }
    g.restore();
  }
}
const starP = new Path2D(A.star(0, 0, 14));
function drawItem(i) {
  if (i.got) return; const y = i.y - cam; if (y < -60 || y > H + 60) return; g.save(); g.translate(i.x, y);
  if (i.k === 'star') { g.scale(Math.cos(t * 3 + i.y) * .35 + .75, 1); g.fillStyle = '#ffb000'; g.fill(starP); g.scale(.6, .6); g.fillStyle = '#ffe08a'; g.fill(starP); }
  else { g.translate(0, Math.sin(t * 2) * 5); balloons(); }
  g.restore();
}
function balloons() { g.strokeStyle = '#4a1030'; g.lineWidth = 2; g.beginPath(); [-18, 0, 18].forEach(x => { g.moveTo(x, 4); g.lineTo(0, 44); }); g.stroke(); [[-20, 0, '#f0385b'], [20, -2, '#2bb3a3'], [0, -16, '#ffc93c']].forEach(([x, y, c]) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 17, 21, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff90'; g.beginPath(); g.ellipse(x - 6, y - 8, 3.5, 6, .5, 0, 7); g.fill(); }); }
function drawCrow(c) {
  const y = c.y - cam; if (y < -60 || y > H + 60) return; g.save(); g.translate(c.x, y); g.scale(c.v > 0 ? 1 : -1, c.dead ? -1 : 1); const f = Math.sin(t * 13 + c.ph0) || Math.sin(t * 13);
  g.fillStyle = '#4a1030'; g.beginPath(); g.ellipse(0, 0, 26, 20, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-20, -4); g.lineTo(-42, -12); g.lineTo(-38, 8); g.fill();
  g.fillStyle = '#7b3558'; g.beginPath(); g.moveTo(-12, -4); g.quadraticCurveTo(-18, -30 * f - 4, -32, -32 * f); g.quadraticCurveTo(-2, -16 * f, 10, -2); g.fill();
  g.fillStyle = '#ffc93c'; g.beginPath(); g.moveTo(22, -6); g.lineTo(42, 2); g.lineTo(21, 8); g.fill(); g.fillStyle = '#fff'; g.beginPath(); circ(12, -6, 7); g.fill(); g.fillStyle = '#4a1030'; g.beginPath(); circ(14, -5, 3.2); g.fill(); g.strokeStyle = '#4a1030'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, -16); g.lineTo(19, -10); g.stroke(); g.restore();
}
function drawPet() {
  const im = imgs[power][p.boost > 0 || landed || p.vy < -700 ? 1 : 0]; if (!im.complete) return; const w = 78, h = w * 475 / 400, sx = 1 + p.sq * .22 - Math.min(.1, Math.abs(p.vy) / 9000), sy = 1 - p.sq * .25 + Math.min(.12, Math.abs(p.vy) / 8000);
  g.save(); g.translate(p.x, p.y - cam); if (p.boost > 0) { g.save(); g.translate(0, -118); g.scale(1.25, 1.25); balloons(); g.restore(); }
  g.rotate(p.hit > 0 ? p.hit * 9 : p.vx * .0005); g.scale(sx * p.dir, sy); g.drawImage(im, -w / 2, -h + 5, w, h); g.restore();
}
function draw() {
  g.setTransform(dpr * S, 0, 0, dpr * S, 0, 0); if (st === 'menu') { cam = -GOAL; drawBg(); drawPlat({ x: W / 2, y: cam + H * .87, k: 'moonlet' }); return; }
  drawBg(); scenery(); g.save(); g.translate(OX + (shakeT > 0 ? Math.sin(t * 70) * 14 * shakeT : 0), shakeT > 0 ? Math.cos(t * 61) * 12 * shakeT : 0);
  plats.forEach(drawPlat); if (save.best > 30 && save.best < GOAL / 10 && st !== 'menu') { const y = -save.best * 10 - cam; if (y > 0 && y < H) { g.strokeStyle = '#fff6e6'; g.lineWidth = 3; g.setLineDash([10, 10]); g.beginPath(); g.moveTo(0, y); g.lineTo(FW, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff6e6'; g.font = '600 16px Fredoka'; g.textAlign = 'left'; g.fillText('השיא שלך', 8, y - 8); } }
  riddles.forEach(drawRiddle); drawCage(); items.forEach(drawItem); trail.forEach((q, i) => { g.globalAlpha = q.l * .55; g.fillStyle = ['#ffc93c', '#f0385b', '#2bb3a3', '#ff8fb8'][i % 4]; g.beginPath(); circ(q.x, q.y - cam, 15 * q.l); g.fill(); }); g.globalAlpha = 1; crows.forEach(drawCrow); if (st !== 'menu') drawPet();
  for (const q of parts) { g.globalAlpha = q.l; g.fillStyle = q.c; g.beginPath(); circ(q.x, q.y - cam, q.r); g.fill(); } g.globalAlpha = 1;
  for (const f of floats) { g.globalAlpha = Math.min(1, f.l * 2); g.font = '700 38px Karantina'; g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#4a1030'; g.strokeText(f.s, f.x, f.y - cam); g.fillStyle = '#ffc93c'; g.fillText(f.s, f.x, f.y - cam); } g.globalAlpha = 1;
  if (banner) { const a = Math.min(1, banner.l * 3, (1 - banner.l) * 8); g.globalAlpha = a; g.font = '700 74px Karantina'; g.textAlign = 'center'; g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = '#4a1030'; const y = H * .34 + (1 - a) * 24; g.strokeText(banner.s, FW / 2, y); g.fillStyle = '#fff3c9'; g.fillText(banner.s, FW / 2, y); g.globalAlpha = 1; }
  if (hint > 0 && st === 'play') { const x = FW / 2 + Math.sin(t * 3) * 80, y = H * .86; g.globalAlpha = Math.min(1, hint); g.strokeStyle = '#4a1030'; g.lineWidth = 5; g.lineCap = 'round'; g.setLineDash([2, 12]); g.beginPath(); g.moveTo(FW / 2 - 110, y); g.lineTo(FW / 2 + 110, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff6e6'; g.beginPath(); circ(x, y, 24); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 6, y - 7); g.lineTo(x - 13, y); g.lineTo(x - 6, y + 7); g.moveTo(x + 6, y - 7); g.lineTo(x + 13, y); g.lineTo(x + 6, y + 7); g.stroke(); g.globalAlpha = 1; }
  g.restore();
}
let prev = 0, acc = 0;
function loop(n) { const d = Math.min(.05, (n - prev) / 1000 || 0); prev = n; if (st === 'play' || st === 'won') { acc += d; while (acc > 1 / 120) { step(1 / 120); acc -= 1 / 120; if (st === 'over') break; } } else t += d; draw(); requestAnimationFrame(loop); }

// ---------- flow ----------
function play() { P.unlock(); reset(); st = 'play'; ['menu', 'end', 'paused'].forEach(i => $(i).classList.add('hidden')); $('hud').classList.remove('hidden'); $('track').classList.remove('hidden'); P.sfx.good(); P.music([0, 7, 12, 7, 4, 7, 11, 7, 5, 9, 12, 9, 2, 7, 11, 7], { root: 330, beat: 230, vol: .016 }); }
function finish(win) {
  P.stopMusic(); st = win ? 'won' : 'over'; const m = win ? GOAL / 10 : height(), rec = !win && m > save.best && save.best > 0, secs = Math.round(clock), bonus = win ? 50 : 0;
  const fast = win && (!save.time || secs < save.time); if (fast) save.time = secs; save.best = Math.max(save.best, m); save.coins += coins + bonus; save.solved = (save.solved || 0) + solved; const trip = save.trip; if (win) save.trip++; P.store.set(KEY, save);
  const time = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const asked = riddles.filter(r => r.done).length; $('e-r').textContent = asked ? `פתרת ${solved} מתוך ${asked} חידות` + (solved === asked && asked > 2 ? '. אלופה!' : '') : '';
  $('e-t').textContent = win ? (trip > 1 ? `מסע ${trip}: נחתנו!` : 'נחתנו על הירח!') : rec ? 'שיא חדש!' : m > GOAL / 10 * .8 ? 'אוי, כמעט ירח!' : 'בּוּם!';
  $('e-m').textContent = win ? `ב־${time(secs)} דקות${fast ? ', הכי מהר שלך' : ` (השיא: ${time(save.time)})`}` : `${m} מטר`;
  const nxt = Object.keys(CREW).find(k => !save.own.includes(k)); const need = nxt && CREW[nxt][0] - save.coins;
  $('e-p').textContent = `אספת ${coins + bonus} כוכבים. ` + (!nxt ? 'כל החיות כבר איתך.' : need > 0 ? `${A.KINDS[nxt].name} מחכה בבועה בגובה ${FREE[nxt]} מטר, או עוד ${need} כוכבים.` : 'יש מספיק לחיה חדשה!') + (win ? ` מסע ${save.trip} יהיה קשה יותר.` : '');
  if (win) setTimeout(() => P.say(solved >= 5 ? 'איזה מוח! נחתנו על הירח' : 'נחתנו על הירח!'), 300);
  if (win || rec) { P.confetti(win ? 110 : 50); P.sfx.win(); } else P.tone(400, .6, { type: 'sine', to: 90, vol: .16 });
  setTimeout(() => { if (st === 'won' || st === 'over') $('end').classList.remove('hidden'); }, win ? 1600 : 350); $('word').className = 'hidden'; $('hud').classList.add('hidden'); $('track').classList.add('hidden');
}
function menu() { st = 'menu'; P.stopMusic(); reset(); $('end').classList.add('hidden'); $('menu').classList.remove('hidden'); crew(); }
function crew() {
  $('trips').innerHTML = `מסע ${save.trip}` + [1, 2, 3, 4, 5].map(i => `<i class="${i < save.trip ? 'on' : ''}"></i>`).join('');
  $('bank').textContent = save.coins; $('power').textContent = CREW[save.pick][1];
  $('crew').innerHTML = Object.entries(CREW).map(([k, [c]]) => { const own = save.own.includes(k); return `<button data-k="${k}" class="${k === save.pick ? 'on' : ''} ${own ? '' : 'locked'} ${!own && save.coins >= c ? 'can' : ''}" aria-label="${A.KINDS[k].name}">${A.svg(A.draw(k), '0 -50 400 475', 'class="a"')}<b>${own ? A.KINDS[k].name : `${c}<svg viewBox="0 0 24 24"><path d="${A.star(12, 12, 11)}" fill="#ffb000"/></svg>`}</b></button>`; }).join('');
}
$('crew').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; P.unlock(); const k = b.dataset.k, c = CREW[k][0];
  if (!save.own.includes(k)) { if (save.coins < c) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); P.sfx.bad(); $('power').textContent = `חסרים ${c - save.coins} כוכבים. או שמחלצים בגובה ${FREE[k]} מטר`; return; } save.coins -= c; save.own.push(k); P.confetti(40); P.sfx.win(); } else P.sfx.tap();
  save.pick = k; P.store.set(KEY, save); crew();
});
const aim = e => { target = (e.clientX / S) - OX; };
cv.addEventListener('pointerdown', aim); cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'mouse') aim(e); });
addEventListener('keydown', e => { keys[e.code] = true; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if ((e.code === 'Space' || e.code === 'Enter') && e.target.tagName !== 'BUTTON') { if (st === 'menu') play(); else if (st === 'pause') resume(); else if (!$('end').classList.contains('hidden')) play(); } });
addEventListener('keyup', e => { keys[e.code] = false; });
const pause = () => { if (st === 'play') { st = 'pause'; keys = {}; $('paused').classList.remove('hidden'); } }, resume = () => { st = 'play'; $('paused').classList.add('hidden'); };
$('pause').onclick = pause; $('resume').onclick = resume; document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
$('go').onclick = play; $('again').onclick = play; $('home').onclick = menu; document.querySelectorAll('.mute').forEach(P.muteButton);
if (/^(localhost|127\.)/.test(location.hostname)) window.__moon = { step, draw, get s() { return { riddles, st, p, cam, plats, coins, h: height(), topY, cage, solved, save }; }, set cam(v) { cam = v; }, sum, series, reset, aim: x => { target = x; } };
crew(); requestAnimationFrame(loop);
})();
