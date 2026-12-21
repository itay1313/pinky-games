/* Surprise eggs: knock on an egg until a baby animal hatches wearing its shell,
   look after it, put three babies to bed, turn off the light. Everything is tap-only, for two-year-olds. */
(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, INK = A.INK, KEY = 'surprise_eggs_v1';
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const NS = 'http://www.w3.org/2000/svg';

// ---------- the babies: six animals, each in its usual colour and a rarer one from a golden egg ----------
const KINDS = Object.keys(A.KINDS);
const RARE = { cat: '#a9aabb', bunny: '#c9a07a', lion: '#fff0cf', elephant: '#ffb3c9', fox: '#f3efe8', panda: '#ffdf9e' };
const TILE = { cat: '#bfe8df', bunny: '#ffd0e0', lion: '#cfe6ff', elephant: '#ffe7a6', fox: '#d9f0c9', panda: '#ffd6b8' };
const BABIES = KINDS.flatMap(k => [{ id: k, k }, { id: k + '+', k, fur: RARE[k] }]);
const baby = id => BABIES.find(b => b.id === id);
const hello = b => `שלום, ${A.KINDS[b.k].name} ${b.k === 'panda' ? 'קטנה' : 'קטן'}!`;

const save = Object.assign({ found: [], nights: 0 }, P.store.get(KEY, {}) || {});
if (!Array.isArray(save.found)) save.found = [];
const keep = () => P.store.set(KEY, save);

// ---------- eggs ----------
const SHELLS = [['#fff6e6', '#ff8fb8'], ['#c4ece3', '#2bb3a3'], ['#ffe6a0', '#f0803c'], ['#d2e8ff', '#4fa8e8'], ['#ffd9e5', '#f0385b'], ['#e4f3cf', '#5e9f4b']];
const PATTERNS = ['dots', 'zig', 'hearts', 'stars'];
const EGG = 'M200 150C290 150 322 290 322 340C322 410 266 452 200 452C134 452 78 410 78 340C78 290 110 150 200 150Z';
const ZIG = [[50, 306], [80, 322], [110, 300], [140, 324], [170, 302], [200, 326], [230, 302], [260, 324], [290, 300], [320, 322], [350, 306]];
const zigPts = ZIG.map(p => p.join(' ')).join(' ');
let uid = 0;
function pattern(e) {
  const c = e.ink;
  if (e.pat === 'dots') return [[150, 210, 13], [236, 196, 10], [120, 290, 16], [200, 262, 12], [276, 270, 15], [160, 360, 15], [250, 352, 12], [110, 404, 10], [206, 420, 14], [296, 404, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
  if (e.pat === 'zig') return [236, 392].map(y => `<path d="M60 ${y}${[...Array(10)].map((_, i) => `L${80 + i * 28} ${y + (i % 2 ? -16 : 16)}`).join('')}" fill="none" stroke="${c}" stroke-width="16" stroke-linejoin="round"/>`).join('');
  if (e.pat === 'hearts') return [[160, 214, 13], [242, 240, 11], [120, 310, 14], [210, 300, 15], [290, 330, 12], [160, 392, 14], [250, 406, 13]].map(([x, y, s]) => `<path d="${A.heart(x, y, s)}" fill="${c}"/>`).join('');
  return [[168, 206, 15], [248, 236, 12], [124, 300, 16], [208, 296, 13], [286, 326, 15], [164, 390, 15], [252, 404, 12]].map(([x, y, r]) => `<path d="${A.star(x, y, r)}" fill="${c}"/>`).join('');
}
// the whole shell paint, clipped to the egg
function paint(e, id) {
  return `<g clip-path="url(#ec${id})"><rect x="60" y="140" width="280" height="320" fill="${e.bg}"/>${pattern(e)}` +
    `<path d="M262 156C340 224 346 430 214 456L340 456 340 150Z" fill="${INK}" opacity=".08"/>` +
    (e.gold ? `<g class="gold">${[[130, 250], [270, 200], [240, 380]].map(([x, y]) => `<path d="${A.star(x, y, 9)}" fill="#fff"/>`).join('')}</g>` : '') +
    `<ellipse cx="146" cy="228" rx="16" ry="34" transform="rotate(24 146 228)" fill="#fff" opacity=".55"/></g>`;
}
function defs(id) {
  return `<defs><clipPath id="ec${id}"><path d="${EGG}"/></clipPath><clipPath id="et${id}"><polygon points="${zigPts} 350 100 50 100"/></clipPath><clipPath id="eb${id}"><polygon points="${zigPts} 350 470 50 470"/></clipPath></defs>`;
}
const rim = (e, id, half) => `<g clip-path="url(#ec${id})"><polyline points="${zigPts}" fill="none" stroke="${e.gold ? '#fff6e6' : A.shade(e.bg, -.12)}" stroke-width="7" stroke-linejoin="round" clip-path="url(#e${half}${id})"/></g>`;
const topShell = (e, id) => `<g clip-path="url(#et${id})">${paint(e, id)}</g>${rim(e, id, 't')}`;
const bottomShell = (e, id) => `<g clip-path="url(#eb${id})">${paint(e, id)}</g>${rim(e, id, 'b')}`;
const CRACKS = ['M204 168l-12 24 16 14-10 22', 'M194 228l-30 12-14 26M208 228l28 10 12 28', `M50 306${ZIG.slice(1).map(p => 'L' + p.join(' ')).join('')}`];
function wholeEgg(e, taps = 0, id = ++uid) {
  let s = defs(id) + paint(e, id);
  for (let i = 0; i < Math.min(taps, 3); i++) s += `<path d="${CRACKS[i]}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#ec${id})"/>`;
  if (taps >= 4) s += `<ellipse cx="200" cy="300" rx="40" ry="21" fill="${INK}"/><g class="pe"><ellipse cx="186" cy="300" rx="6.5" ry="8.5" fill="#fff"/><ellipse cx="214" cy="300" rx="6.5" ry="8.5" fill="#fff"/></g>`;
  return s;
}

// ---------- drawing a baby, sitting in the bottom of its shell with the top as a hat ----------
const SPARK = '<circle cx="155" cy="171" r="3.4" fill="#fff"/><circle cx="231" cy="171" r="3.4" fill="#fff"/>';
function headOf(b, mood) {
  let h = A.head(b.k, { fur: b.fur, mood });
  if (b.k !== 'panda') h = h.replace('</g><g class="eh"', SPARK + '</g><g class="eh"');
  return h;
}
function hatOf(b, e, id) {
  const t = b.k === 'bunny' ? 'translate(262 -6) rotate(22) scale(.42)' : 'translate(210 84) rotate(-10) scale(.6)';
  return `<g class="hat"><g transform="${t} translate(-200 -312)">${topShell(e, id)}</g></g>`;
}
// head-local coordinates (centre 200,165): head plus hat, for the cribs, the album and the bed
const portrait = (b, e, mood, id = ++uid) => defs(id) + headOf(b, mood) + hatOf(b, e, id);
function babySVG(b, e, extra = '') {
  const id = ++uid, f = b.fur || A.KINDS[b.k].fur, paw = b.k === 'panda' ? INK : A.shade(f, -.06);
  return `<g class="bb born" id="bb">${defs(id)}` +
    `<g transform="translate(200 300) scale(.62) translate(-200 -318)">${A.body(b.k, { fur: b.fur })}</g>` +
    `<g class="hdw"><g transform="translate(200 236) scale(.92) translate(-200 -165)">${headOf(b)}${hatOf(b, e, id)}</g></g>` +
    bottomShell(e, id) + `<g id="blanket"></g>` +
    [146, 254].map(x => `<ellipse cx="${x}" cy="314" rx="23" ry="15" fill="${paw}"/><path d="M${x - 8} 306v9M${x} 304v10M${x + 8} 306v9" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity=".3"/>`).join('') +
    extra + '</g>';
}
const NEST_BACK = '<ellipse cx="200" cy="444" rx="156" ry="34" fill="#8a4720"/>';
const NEST_FRONT = '<path d="M44 444Q50 482 200 482Q350 482 356 444Q330 466 200 466Q70 466 44 444Z" fill="#a85a2c"/>' +
  '<path d="M60 452Q120 472 190 466M150 476Q240 478 320 456M84 462Q150 482 236 474" stroke="#c9733f" stroke-width="5" fill="none" stroke-linecap="round"/>';

// ---------- what a baby can need, and the thing that helps ----------
const ICON = {
  milk: '<path d="M43 8q7-6 14 0l2 12H41Z" fill="#ffc93c"/><rect x="36" y="18" width="28" height="9" rx="4" fill="#ff8fb8"/><rect x="31" y="26" width="38" height="66" rx="14" fill="#d7f0ff"/><rect class="m" x="35" y="40" width="30" height="48" rx="10" fill="#fff"/><path d="M38 48h9M38 60h9M38 72h9" stroke="#4fa8e8" stroke-width="3.5" stroke-linecap="round"/>',
  blanket: '<rect x="10" y="22" width="80" height="62" rx="12" fill="#ff8fb8"/><path d="M30 22v62M50 22v62M70 22v62M10 42h80M10 62h80" stroke="#fff6e6" stroke-width="5" opacity=".7"/><path d="M90 60Q72 66 64 84H78Q90 84 90 72Z" fill="#f06a96"/><path d="' + A.heart(32, 52, 9) + '" fill="#f0385b"/>',
  rattle: '<rect x="45" y="52" width="10" height="34" rx="5" fill="#2bb3a3"/><circle cx="50" cy="90" r="8" fill="none" stroke="#2bb3a3" stroke-width="6"/><circle cx="50" cy="34" r="26" fill="#ffc93c"/><path d="M28 24q22 10 44 0M26 40q24 10 48 0" stroke="#f0385b" stroke-width="6" fill="none"/><circle cx="40" cy="24" r="5" fill="#fff" opacity=".6"/>',
  hug: '<path d="' + A.heart(50, 54, 30) + '" fill="#f0385b"/><ellipse cx="34" cy="40" rx="8" ry="5" fill="#fff" opacity=".55" transform="rotate(-35 34 40)"/>',
};
const NEEDS = {
  milk: { ask: 'התינוק רעב', yay: 'יאמי!' },
  blanket: { ask: 'לתינוק קר', yay: 'חם ונעים!' },
  rattle: { ask: 'התינוק רוצה לשחק', yay: 'איזה כיף!' },
  hug: { ask: 'התינוק רוצה חיבוק', yay: 'חיבוק גדול!' },
};
const ORDER = ['milk', 'blanket', 'rattle', 'hug'];

// ---------- little sounds, all soft sine ----------
const S = {
  knock: () => { P.tone(560, .07, { type: 'sine', to: 380, vol: .13 }); P.hiss(.05, 3200, .04); },
  peep: () => { P.tone(1500, .09, { type: 'sine', to: 1900, vol: .07 }); P.tone(1700, .08, { type: 'sine', to: 2150, vol: .06, at: .13 }); },
  crack: () => P.hiss(.14, 3800, .08),
  giggle: () => [0, 1, 2, 3, 4].forEach(i => P.tone(880 + (i % 2) * 180 + i * 30, .07, { type: 'sine', to: 1000 + (i % 2) * 220, vol: .075, at: i * .1 })),
  gulp: () => P.tone(280, .13, { type: 'sine', to: 170, vol: .13 }),
  burp: () => P.tone(160, .3, { type: 'sine', to: 92, vol: .17 }),
  jingle: () => [0, 1, 2].forEach(i => P.tone(1700 + Math.random() * 800, .09, { type: 'sine', vol: .05, at: i * .05 })),
  kiss: () => P.tone(700, .1, { type: 'sine', to: 1400, vol: .1 }),
  wrap: () => { P.hiss(.4, 900, .05); P.tone(660, .5, { type: 'sine', vol: .06, at: .3 }); P.tone(990, .5, { type: 'sine', vol: .05, at: .42 }); },
  hm: () => P.tone(330, .2, { type: 'sine', to: 296, vol: .07 }),
  click: () => P.tone(1300, .03, { type: 'sine', vol: .12 }),
};
const PLAY_TUNE = [0, 4, 7, 4, 9, 7, 4, null, 5, 9, 12, 9, 7, null, 4, null];
const LULLABY = [7, null, 4, null, 5, null, 2, null, 4, null, 0, null, 2, 4, 0, null];

// ---------- floating hearts, notes and sparkles ----------
const FX = {
  heart: `<svg viewBox="0 0 40 40"><path d="${A.heart(20, 20, 14)}" fill="#f0385b"/></svg>`,
  pink: `<svg viewBox="0 0 40 40"><path d="${A.heart(20, 20, 14)}" fill="#ff8fb8"/></svg>`,
  note: '<svg viewBox="0 0 40 40"><path d="M16 30V8l16-4v20" fill="none" stroke="#4a1030" stroke-width="4"/><ellipse cx="11" cy="30" rx="7" ry="5.5" fill="#4a1030"/><ellipse cx="27" cy="25" rx="7" ry="5.5" fill="#4a1030"/></svg>',
  star: `<svg viewBox="0 0 40 40"><path d="${A.star(20, 21, 17)}" fill="#ffc93c"/></svg>`,
  bubble: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#fff" opacity=".7" stroke="#fff" stroke-width="2"/><circle cx="14" cy="14" r="4" fill="#fff"/></svg>',
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function screenAt(x, y) { const m = $('stage').getScreenCTM(); if (!m) return [innerWidth / 2, innerHeight / 2]; const p = new DOMPoint(x, y).matrixTransform(m); return [p.x, p.y]; }
function burst(kind, x, y, n = 6, spread = 90) {
  if (calm) return; const [sx, sy] = screenAt(x, y);
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i'); el.innerHTML = FX[kind]; el.style.left = sx + 'px'; el.style.top = sy + 'px'; $('fx').appendChild(el);
    const dx = (Math.random() - .5) * spread * 2, dy = -60 - Math.random() * spread * 1.4, s = .6 + Math.random() * .7;
    el.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 1 }, { transform: `translate(${dx * .6}px,${dy * .5}px) scale(${s})`, opacity: 1, offset: .4 }, { transform: `translate(${dx}px,${dy}px) scale(${s * .8})`, opacity: 0 }], { duration: 1100 + Math.random() * 600, delay: i * 60, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'backwards' }).onfinish = () => el.remove();
  }
}

// ---------- state ----------
let gen = 0, phase = 'menu', night = [], egg = null, cur = null, needs = [], busy = false, newFound = [], hinted = false;
const later = (ms, fn) => { const g = gen; return setTimeout(() => { if (g === gen) fn(); }, ms); };
const show = id => { ['menu', 'game', 'end'].forEach(x => $(x).classList.toggle('hidden', x !== id)); document.body.classList.toggle('playing', id === 'game'); };
document.querySelectorAll('.mute').forEach(P.muteButton);

// ---------- menu ----------
let heroEgg = null;
function menu() {
  gen++; phase = 'menu'; P.stopMusic(); P.hush(); document.body.classList.remove('night'); show('menu');
  heroEgg = { bg: '#fff6e6', ink: '#ff8fb8', pat: 'hearts' };
  $('heroEgg').innerHTML = `<svg viewBox="60 140 280 345">${NEST_BACK}<g class="egg">${wholeEgg(heroEgg)}</g>${NEST_FRONT}</svg>`;
  const n = save.found.length;
  $('count').textContent = `${n} מתוך ${BABIES.length}`;
  $('tiles').innerHTML = BABIES.map(b => {
    const got = save.found.includes(b.id);
    const art = got ? `<svg viewBox="0 -70 400 340">${portrait(b, eggFor(b), 'happy')}</svg>`
      : `<svg viewBox="60 140 280 320"><path d="${EGG}" fill="#f7cdb6"/><text x="200" y="350" text-anchor="middle" font-family="Karantina,sans-serif" font-weight="700" font-size="150" fill="#fff6e6">?</text></svg>`;
    return `<button class="tile${got ? ' got' : ''}" style="--c:${TILE[b.k]}" data-b="${b.id}" aria-label="${got ? A.KINDS[b.k].name : 'עוד לא בקע'}">${art}</button>`;
  }).join('');
}
function eggFor(b) { // a fixed egg per baby for the album, so the hat never changes colour
  if (b.fur) return { bg: '#ffe08a', ink: '#fff6e6', pat: 'stars', gold: true };
  const i = KINDS.indexOf(b.k); return { bg: SHELLS[i][0], ink: SHELLS[i][1], pat: PATTERNS[i % 4] };
}
$('tiles').addEventListener('click', e => {
  const t = e.target.closest('.tile'); if (!t) return; P.unlock();
  t.classList.remove('wig'); void t.offsetWidth; t.classList.add('wig');
  if (t.classList.contains('got')) { S.giggle(); P.say(hello(baby(t.dataset.b))); } else S.knock();
});
$('heroEgg').addEventListener('click', () => start());
$('go').addEventListener('click', () => start());

// ---------- a night: three eggs ----------
function start() {
  P.unlock(); gen++; night = []; newFound = []; P.sfx.good(); document.body.classList.remove('night');
  show('game'); cribs(); nextEgg(true);
  P.music(PLAY_TUNE, { root: 330, beat: 330, vol: .013 });
}
function chooseBaby() {
  const taken = night.map(n => n.b.id), open = BABIES.filter(b => !taken.includes(b.id) && !night.some(n => n.b.k === b.k));
  const fresh = open.filter(b => !save.found.includes(b.id));
  // golden eggs stay rare until the normal one of that animal is known
  const fair = l => l.filter(b => !b.fur || save.found.includes(b.k));
  const pool = fair(fresh).length && Math.random() < .8 ? fair(fresh) : fair(open).length ? fair(open) : open;
  return pick(pool);
}
function nextEgg(first) {
  phase = 'egg'; busy = false;
  const b = chooseBaby(), [bg, ink] = pick(SHELLS);
  cur = b; egg = b.fur ? { bg: '#ffe08a', ink: '#fff6e6', pat: 'stars', gold: true, taps: 0 } : { bg, ink, pat: pick(PATTERNS), taps: 0 };
  drawEgg(true); tray();
  later(first ? 500 : 900, () => P.say(first ? 'מי מסתתר בביצה? תקישו עליה!' : egg.gold ? 'ביצת זהב!' : 'עוד ביצה!'));
}
function drawEgg(roll) {
  const hand = !hinted && !save.nights && egg.taps === 0 ? `<g class="hand"><path transform="translate(290 360) scale(1.4)" d="M24 30V10a5 5 0 0 1 10 0v16l13 3a7 7 0 0 1 5 8l-3 14a10 10 0 0 1-10 8H29a10 10 0 0 1-8-4l-9-12a5 5 0 0 1 8-6l4 4Z" fill="#fff6e6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></g>` : '';
  $('stage').innerHTML = NEST_BACK + `<g class="eggg${roll ? ' rollin' : ''}" id="egg">${wholeEgg(egg, egg.taps)}</g>` + NEST_FRONT + hand;
}
$('stage').addEventListener('pointerdown', e => {
  if (phase === 'egg' && e.target.closest('#egg')) knock();
  else if (phase === 'care' && e.target.closest('#bb')) tickle();
  else if (phase === 'bed' && e.target.closest('.sleeper')) { S.giggle(); const s = e.target.closest('.sleeper'); s.classList.remove('squish'); void s.getBBox(); s.classList.add('squish'); }
});

function knock() {
  if (busy) return; P.unlock(); hinted = true; egg.taps++;
  const t = egg.taps; S.knock(); if (t >= 2) S.crack(); if (t >= 3) later(160, S.peep);
  burst(egg.gold ? 'star' : 'pink', 200 + (Math.random() - .5) * 120, 240, 2, 50);
  if (t >= 5) return hatch();
  drawEgg(false); const g = $('egg'); g.classList.add('knock');
  if (t === 2) P.say('עוד קצת!'); if (t === 4) P.say('מישהו מציץ!');
}
function hatch() {
  busy = true; phase = 'hatching'; P.hiss(.25, 2600, .09); P.sfx.win(); P.buzz(30);
  needs = mix(ORDER).slice(0, 2);
  $('stage').innerHTML = NEST_BACK + babySVG(cur, egg) + NEST_FRONT + '<g id="props"></g><g id="bubble"></g>';
  burst('star', 200, 300, 10, 150); later(350, () => burst('heart', 200, 200, 6, 110));
  if (!save.found.includes(cur.id)) { save.found.push(cur.id); newFound.push(cur.id); keep(); }
  later(700, () => { S.giggle(); joy(1400); P.say(hello(cur)); });
  later(2600, () => { $('bb').classList.remove('born'); phase = 'care'; busy = false; ask(); });
}
function joy(ms) { const b = $('bb'); if (!b) return; b.classList.add('joy'); later(ms, () => { const x = $('bb'); if (x && !x.dataset.sleepy) x.classList.remove('joy'); }); }
function tickle() {
  if (busy) return; S.giggle(); joy(900);
  const h = document.querySelector('#bb .hdw'); h.classList.remove('tickle', 'no'); void h.getBBox(); h.classList.add('tickle');
  burst('pink', 200, 230, 3, 70);
}

// the need shows as a thought bubble, and the baby says so
function ask() {
  const n = needs[0], bb = $('bb');
  bb.classList.toggle('shiver', n === 'blanket');
  $('bubble').innerHTML = `<g class="bub"><circle cx="258" cy="200" r="9" fill="#fff6e6"/><circle cx="276" cy="178" r="14" fill="#fff6e6"/><circle cx="326" cy="118" r="58" fill="#fff6e6"/><g transform="translate(286 78) scale(.8)">${ICON[n]}</g></g>`;
  P.say(NEEDS[n].ask); tray();
}
function tray() {
  const t = $('tray');
  if (phase === 'bed' || phase === 'dark') { t.classList.remove('off'); t.innerHTML = `<button id="lamp" class="${phase === 'bed' ? 'glow' : ''}" aria-label="לכבות את האור">${LAMP(phase === 'bed')}</button>`; return; }
  t.innerHTML = ORDER.map(k => `<button class="item" data-k="${k}" aria-label="${{ milk: 'בקבוק', blanket: 'שמיכה', rattle: 'רעשן', hug: 'חיבוק' }[k]}"><svg viewBox="0 0 100 100">${ICON[k]}</svg></button>`).join('');
  t.classList.toggle('off', phase !== 'care' || busy);
}
$('tray').addEventListener('click', e => {
  if (e.target.closest('#lamp')) return lightsOut();
  const b = e.target.closest('.item'); if (!b || phase !== 'care' || busy) return; P.unlock();
  const k = b.dataset.k;
  if (k !== needs[0]) {
    S.hm(); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
    const h = document.querySelector('#bb .hdw'); h.classList.remove('no', 'tickle'); void h.getBBox(); h.classList.add('no');
    const bu = document.querySelector('.bub'); if (bu) { bu.classList.remove('wig'); void bu.getBBox(); bu.classList.add('wig'); }
    return;
  }
  busy = true; tray(); P.sfx.tap();
  fly(b, k, () => give(k));
});
function fly(from, k, done) {
  const r = from.getBoundingClientRect(), [tx, ty] = screenAt(...({ milk: [220, 270], blanket: [200, 370], rattle: [254, 290], hug: [200, 240] })[k]);
  const el = document.createElement('div'); el.className = 'fly'; el.innerHTML = `<svg viewBox="0 0 100 100">${ICON[k]}</svg>`;
  el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(el);
  const dx = tx - r.left - r.width / 2, dy = ty - r.top - r.height / 2;
  const a = el.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${dx * .5}px,${dy * .5 - 80}px) scale(1.2) rotate(-12deg)` }, { transform: `translate(${dx}px,${dy}px) scale(.8)` }], { duration: calm ? 10 : 560, easing: 'cubic-bezier(.4,0,.3,1)' });
  a.onfinish = () => { el.remove(); done(); };
}
function give(k) {
  const bb = $('bb'), props = $('props'); $('bubble').innerHTML = ''; bb.classList.remove('shiver');
  if (k === 'milk') {
    props.innerHTML = `<g class="prop"><g transform="translate(205 274) rotate(-130) scale(1.15) translate(-50 -9)">${ICON.milk.replace('class="m"', 'class="milk"')}</g></g>`;
    bb.classList.add('joy'); [0, 1, 2, 3, 4].forEach(i => later(250 + i * 420, S.gulp));
    later(2300, () => { props.innerHTML = ''; S.burp(); burst('bubble', 206, 272, 3, 40); });
    later(2700, () => { S.giggle(); done(k); });
  } else if (k === 'blanket') {
    $('blanket').innerHTML = `<g class="blk"><path d="M80 332Q92 312 120 318Q140 306 160 318Q180 306 200 318Q220 306 240 318Q260 306 280 318Q308 312 320 332L322 380Q300 450 200 452Q100 450 78 380Z" fill="#ff8fb8"/><path d="M120 320L114 446M160 318L158 452M200 318V452M240 318L242 452M280 320L286 446M82 360H318M80 400H320" stroke="#fff6e6" stroke-width="7" opacity=".6"/><path d="${A.heart(200, 384, 14)}" fill="#f0385b"/></g>`;
    S.wrap(); bb.classList.add('joy'); later(900, () => { burst('heart', 200, 340, 5, 90); done(k); });
  } else if (k === 'rattle') {
    props.innerHTML = `<g class="prop"><g transform="translate(258 312) rotate(-24) scale(.9) translate(-50 -96)"><g class="rat">${ICON.rattle}</g></g></g>`;
    bb.classList.add('joy'); [...Array(8)].forEach((_, i) => later(i * 230, S.jingle)); later(300, S.giggle);
    [0, 1, 2].forEach(i => later(200 + i * 600, () => burst('note', 280, 230, 2, 70)));
    later(2200, () => { props.innerHTML = ''; done(k); });
  } else {
    bb.classList.add('joy', 'squish'); [0, 1, 2].forEach(i => later(i * 260, S.kiss));
    burst('heart', 200, 250, 12, 150); P.buzz(20);
    later(1300, () => { bb.classList.remove('squish'); done(k); });
  }
}
function done(k) {
  P.say(NEEDS[k].yay); P.sfx.good(); needs.shift();
  later(1300, () => {
    const bb = $('bb'); if (bb) bb.classList.remove('joy');
    if (needs.length) { busy = false; ask(); return; }
    toCrib();
  });
}
function toCrib() {
  busy = true; phase = 'leaving'; tray();
  const bb = $('bb'); bb.dataset.sleepy = 1; bb.classList.add('joy');
  P.say('עכשיו לעריסה!');
  later(1100, () => { bb.classList.add('leave'); P.tone(500, .5, { type: 'sine', to: 900, vol: .07 }); });
  later(1900, () => {
    night.push({ b: cur, e: egg }); cribs(night.length - 1); P.sfx.pop();
    if (night.length < 3) nextEgg(false); else bed();
  });
}
function cribs(popAt = -1) {
  $('cribs').innerHTML = [0, 1, 2].map(i => {
    const n = night[i], inner = n ? `<g transform="translate(60 56) scale(.27) translate(-200 -165)">${portrait(n.b, n.e, 'happy')}</g>` : '';
    return `<div class="crib${i === popAt ? ' pop' : ''}"><svg viewBox="0 -12 120 112">${inner}<path d="M8 62H112L104 88Q102 96 92 96H28Q18 96 16 88Z" fill="${n ? '#a85a2c' : '#e9b394'}"/><path d="M14 74H106M18 86H102" stroke="${n ? '#c9733f' : '#f3c6ac'}" stroke-width="4"/></svg></div>`;
  }).join('');
}

// ---------- bedtime: all three in one big basket, then lights out ----------
const LAMP = on => `<svg viewBox="0 0 100 100"><rect x="44" y="52" width="12" height="32" fill="#a85a2c"/><ellipse cx="50" cy="88" rx="24" ry="7" fill="#a85a2c"/>${on ? '<circle cx="50" cy="44" r="30" fill="#ffc93c" opacity=".35"/>' : ''}<path d="M28 52L36 14H64L72 52Z" fill="${on ? '#ffc93c' : '#8a7fb5'}"/><path d="M36 14H64" stroke="#fff6e6" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg>`;
function bed() {
  phase = 'bed'; busy = false;
  const spots = [[110, 262, -8], [200, 250, 0], [290, 262, 8]];
  $('stage').innerHTML = `<g class="sway"><path d="M30 318H370L352 430Q346 456 316 456H84Q54 456 48 430Z" fill="#a85a2c"/>` +
    night.map((n, i) => { const [x, y, r] = spots[i]; return `<g class="sleeper bb" style="transform-origin:${x}px ${y + 60}px"><g transform="translate(${x} ${y}) rotate(${r}) scale(.58) translate(-200 -165)">${portrait(n.b, n.e)}</g></g>`; }).join('') +
    `<path d="M40 338Q70 318 100 334Q130 318 160 334Q190 318 220 334Q250 318 280 334Q310 318 340 334Q362 326 368 344L352 430Q346 456 316 456H84Q54 456 48 430Z" fill="#ff8fb8"/><path d="M80 334V452M140 330V456M200 330V456M260 330V456M320 334V452M46 380H356M50 420H350" stroke="#fff6e6" stroke-width="7" opacity=".55"/>` +
    `<path d="M30 318H370" stroke="#8a4720" stroke-width="12" stroke-linecap="round"/></g><g id="zs"></g>`;
  tray(); P.say('התינוקות עייפים. מכבים את האור?');
}
function lightsOut() {
  if (phase !== 'bed') return; phase = 'dark'; S.click(); P.stopMusic(); tray();
  document.body.classList.add('night'); stars();
  document.querySelectorAll('.sleeper').forEach(s => s.classList.add('joy'));
  $('zs').innerHTML = [[150, 230], [236, 212], [322, 230]].map(([x, y], i) => `<text class="zz" x="${x}" y="${y}" font-family="Karantina,sans-serif" font-weight="700" font-size="44" fill="#fff6e6" style="animation-delay:${i * .8}s">z</text>`).join('');
  later(900, () => P.music(LULLABY, { root: 262, beat: 560, vol: .017 }));
  later(1500, () => P.say('לילה טוב, תינוקות'));
  save.nights++; keep();
  later(7000, end);
}
function stars() {
  document.querySelectorAll('.twinkle').forEach(s => s.remove());
  for (let i = 0; i < 18; i++) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('class', 'twinkle');
    s.innerHTML = `<path d="${A.star(10, 10, 9)}" fill="#ffe7a6"/>`;
    s.style.cssText = `left:${Math.random() * 96}vw;top:${Math.random() * 55}vh;animation-delay:${Math.random() * 1.8}s`;
    document.body.appendChild(s);
  }
}
function end() {
  phase = 'end'; show('end');
  $('slept').innerHTML = night.map((n, i) => `<div style="--i:${i}"><svg viewBox="0 -70 400 340">${portrait(n.b, n.e, 'happy')}</svg>${newFound.includes(n.b.id) ? '<b>חדש באלבום!</b>' : ''}</div>`).join('');
  $('eP').textContent = `באלבום: ${save.found.length} מתוך ${BABIES.length}`;
  if (newFound.length) later(600, () => P.say('חדש באלבום!'));
}
function leave() { document.querySelectorAll('.twinkle').forEach(s => s.remove()); document.querySelectorAll('.fly').forEach(f => f.remove()); }
$('again').addEventListener('click', () => { leave(); start(); });
$('home').addEventListener('click', () => { leave(); P.sfx.tap(); menu(); });
$('back').addEventListener('click', () => { leave(); P.sfx.tap(); menu(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && phase !== 'menu' && parent === window) { leave(); menu(); } });

menu();
})();
