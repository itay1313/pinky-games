(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'magic_memory_best_v1', KEY2 = 'magic_memory_v2';
const BG = { cat: '#8fe0c4', bunny: '#ff8fb8', lion: '#8fcdf5', elephant: '#ffd977', fox: '#b79ce8', panda: '#ffb45e' }, KINDS = Object.keys(A.KINDS);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rand = (a, b) => a + (Math.random() * (b - a + 1) | 0);
const STAR = (cls = '') => `<svg viewBox="0 0 100 100" class="${cls}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c" stroke="#d99a00" stroke-width="5" stroke-linejoin="round"/></svg>`;

// ---------- saved data (old shape: best[0..2] = { moves, secs } for the animal deck) ----------
const best = (() => { const b = P.store.get(KEY, {}); return b && typeof b === 'object' ? b : {}; })();
const prog = Object.assign({ total: 0, back: 0, deck: 'a', two: false, hint: false }, P.store.get(KEY2, {}) || {});
const keep = () => { P.store.set(KEY, best); P.store.set(KEY2, prog); };
const starsFor = (n, moves) => moves <= n * 1.5 ? 3 : moves <= n * 2.3 ? 2 : 1;
// players from before the star shelf keep the stars their old records earned
if (!P.store.get(KEY2, null)) prog.total = [0, 1, 2].reduce((t, l) => t + (best[l] && best[l].moves ? starsFor([3, 6, 10][l], best[l].moves) : 0), 0);

// ---------- card faces (all 100 × 118) ----------
const CARD = (bg, inner) => `<svg viewBox="0 0 100 118" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="118" fill="${bg}"/>${inner}</svg>`;
const PICBG = '#bfe8df', INK = '#4a1030';
const PIC = {
  house: '<rect x="61" y="30" width="9" height="20" fill="#a85a2c"/><path d="M20 58 L50 32 L80 58Z" fill="#f0385b" stroke="#f0385b" stroke-width="7" stroke-linejoin="round"/><rect x="27" y="56" width="46" height="36" fill="#fff6e6"/><rect x="44" y="68" width="13" height="24" rx="4" fill="#c9733f"/><rect x="31" y="63" width="9" height="10" rx="2" fill="#4fa8e8"/><rect x="61" y="63" width="9" height="10" rx="2" fill="#4fa8e8"/><rect x="14" y="91" width="72" height="6" rx="3" fill="#5aa84e"/>',
  sun: [...Array(8)].map((_, i) => { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); return `<path d="M${50 + c * 27} ${60 + s * 27}L${50 + c * 37} ${60 + s * 37}" stroke="#ffb000" stroke-width="6" stroke-linecap="round"/>`; }).join('') + `<circle cx="50" cy="60" r="21" fill="#ffc93c"/><circle cx="43" cy="57" r="2.6" fill="${INK}"/><circle cx="57" cy="57" r="2.6" fill="${INK}"/><path d="M43 65q7 6 14 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  tree: '<rect x="44" y="62" width="12" height="32" rx="4" fill="#a85a2c"/><circle cx="50" cy="44" r="20" fill="#3f9c5a"/><circle cx="35" cy="58" r="15" fill="#3f9c5a"/><circle cx="65" cy="58" r="15" fill="#3f9c5a"/><circle cx="43" cy="39" r="8" fill="#5aa84e"/><circle cx="40" cy="60" r="3.5" fill="#f0385b"/><circle cx="60" cy="46" r="3.5" fill="#f0385b"/><circle cx="62" cy="64" r="3.5" fill="#f0385b"/><rect x="22" y="92" width="56" height="6" rx="3" fill="#5aa84e"/>',
  fish: `<path d="M68 60 L88 45 Q84 60 88 75Z" fill="#f08a1c"/><ellipse cx="46" cy="60" rx="28" ry="19" fill="#ffb45e"/><path d="M48 60 q8 -10 0 -19 M58 62 q7 -9 0 -17" stroke="#f08a1c" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M44 44 q8 -12 18 -4Z" fill="#f08a1c"/><circle cx="31" cy="56" r="5" fill="#fff"/><circle cx="30" cy="56" r="2.6" fill="${INK}"/><path d="M20 64 q4 3 8 1" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="22" cy="34" r="4" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="30" cy="24" r="2.6" fill="none" stroke="#fff" stroke-width="2.2"/>`,
  star: `<path d="${A.star(50, 62, 34)}" fill="#ffc93c" stroke="#e6a400" stroke-width="3.5" stroke-linejoin="round"/><path d="${A.star(42, 54, 8)}" fill="#fff" opacity=".55"/>`,
  heart: `<path d="${A.heart(50, 64, 25)}" fill="#f0385b"/><ellipse cx="36" cy="52" rx="6" ry="4" fill="#fff" opacity=".5" transform="rotate(-35 36 52)"/>`,
  flower: '<path d="M50 66 V96" stroke="#3f9c5a" stroke-width="5" stroke-linecap="round"/><ellipse cx="61" cy="84" rx="10" ry="5" fill="#3f9c5a" transform="rotate(-30 61 84)"/>' + [...Array(6)].map((_, i) => { const a = i * Math.PI / 3; return `<circle cx="${(50 + Math.cos(a) * 15).toFixed(1)}" cy="${(48 + Math.sin(a) * 15).toFixed(1)}" r="11" fill="#ff8fb8"/>`; }).join('') + '<circle cx="50" cy="48" r="10" fill="#ffc93c"/>',
  moon: `<circle cx="48" cy="60" r="29" fill="#ffc93c"/><circle cx="63" cy="49" r="25" fill="${PICBG}"/><circle cx="31" cy="64" r="2.6" fill="${INK}"/><path d="M30 74q6 3 11 -2" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="${A.star(74, 76, 7)}" fill="#fff"/><path d="${A.star(80, 32, 5)}" fill="#fff"/>`,
  carrot: '<path d="M50 42 Q38 22 31 29 M50 42 Q49 18 52 18 M50 42 Q61 22 68 28" stroke="#3f9c5a" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M36 44 Q50 36 64 44 L53 96 Q50 102 47 96Z" fill="#ff8a3c"/><path d="M42 56 h7 M52 68 h6 M45 80 h6" stroke="#e0702a" stroke-width="3.5" stroke-linecap="round"/>',
  umbrella: `<path d="M50 30 v-6" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M16 62 A34 32 0 0 1 84 62 Q78 55 72 62 Q66 55 61 62 Q55 55 50 62 Q45 55 39 62 Q34 55 28 62 Q22 55 16 62Z" fill="#f0385b"/><path d="M50 30 Q38 44 39 62 M50 30 Q62 44 61 62" stroke="#b91c42" stroke-width="3" fill="none"/><path d="M50 62 V90 q0 8 -8 8 q-7 0 -7 -7" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
  apple: '<path d="M50 44 q2 -11 7 -15" stroke="#a85a2c" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="62" cy="34" rx="10" ry="5" fill="#3f9c5a" transform="rotate(-25 62 34)"/><path d="M50 46 C30 36 18 56 26 76 C32 92 44 96 50 90 C56 96 68 92 74 76 C82 56 70 36 50 46Z" fill="#e0233f"/><ellipse cx="35" cy="60" rx="5" ry="9" fill="#fff" opacity=".45" transform="rotate(20 35 60)"/>',
  candle: '<ellipse cx="50" cy="95" rx="24" ry="6" fill="#ffc93c"/><rect x="39" y="50" width="22" height="44" rx="4" fill="#fff6e6"/><path d="M39 62 l22 -8 M39 76 l22 -8 M39 90 l22 -8" stroke="#f0385b" stroke-width="4"/><path d="M50 50 v-4" stroke="#4a1030" stroke-width="2.4"/><path d="M50 46 c-9 -5 -8 -16 0 -28 c8 12 9 23 0 28Z" fill="#ffc93c"/><path d="M50 44 c-4 -2 -4 -8 0 -13 c4 5 4 11 0 13Z" fill="#f08a1c"/>',
};
// letter, word, letter name; a word always starts with its letter
const ABC = [
  ['house', 'ב', 'בית', 'בית'], ['sun', 'ש', 'שמש', 'שין'], ['tree', 'ע', 'עץ', 'עין'], ['fish', 'ד', 'דג', 'דלת'],
  ['star', 'כ', 'כוכב', 'כף'], ['heart', 'ל', 'לב', 'למד'], ['flower', 'פ', 'פרח', 'פא'], ['moon', 'י', 'ירח', 'יוד'],
  ['carrot', 'ג', 'גזר', 'גימל'], ['umbrella', 'מ', 'מטריה', 'מם'], ['apple', 'ת', 'תפוח', 'תו'], ['candle', 'נ', 'נר', 'נון'],
].map(([k, l, w, n]) => ({ k, l, w, n }));
const NUM_SAY = ['אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר'];
const TXT = (s, size, fill, y, font = 'Karantina', extra = '') => `<text x="50" y="${y}" text-anchor="middle" font-family="${font}" font-weight="700" font-size="${size}" fill="${fill}" ${extra}>${s}</text>`;
function tenFrame(n) {
  let s = '<rect x="3" y="31" width="94" height="56" rx="9" fill="#fff6e6"/>';
  for (let i = 0; i < 10; i++) { // fills from the right, the way the page reads
    const col = 4 - i % 5, row = i / 5 | 0, x = 7 + col * 17.6, y = 35 + row * 25;
    s += `<rect x="${x}" y="${y}" width="15.6" height="23" rx="4" fill="#ffe7a6"/>` + (i < n ? `<circle cx="${x + 7.8}" cy="${y + 11.5}" r="7" fill="#f0385b"/>` : '');
  }
  return s;
}
const HEB = "Fredoka, 'Arial Hebrew', Arial, sans-serif";
function face(c) {
  switch (c.t) {
    case 'an': return CARD(BG[c.o.k], `<g transform="scale(.3623) translate(-62 34)">${A.head(c.o.k, c.o)}</g>`);
    case 'dg': return CARD('#fff6e6', TXT(c.v, 92, '#f0385b', 92));
    case 'tf': return CARD('#ffd977', tenFrame(c.v));
    case 'ex': return CARD('#fff6e6', TXT(c.q, c.q.length > 4 ? 27 : 32, INK, 70, HEB, 'direction="ltr" unicode-bidi="bidi-override"'));
    case 'an2': return CARD('#ffd977', TXT(c.v, 72, '#f0385b', 84));
    case 'lt': return CARD('#fff6e6', TXT(c.a.l, 74, INK, 86, HEB));
    case 'pc': return CARD(PICBG, PIC[c.a.k]);
    case 'wd': return CARD('#fff6e6', TXT(c.a.w, c.a.w.length > 4 ? 25 : 31, INK, 70, HEB));
  }
}
const BACKS = [
  { c: '#f0385b', d: '#d62850', need: 0 }, { c: '#2bb3a3', d: '#239a8c', need: 6 }, { c: '#ffc93c', d: '#f0b020', need: 15 },
  { c: '#4fa8e8', d: '#3d93d2', need: 28 }, { c: '#4a1030', d: '#651c45', need: 45 },
];
function backSVG(i) {
  const b = BACKS[i] || BACKS[0], dots = `<g fill="${b.d}">${[...Array(20)].map((_, j) => `<circle cx="${(j % 4) * 28 + (j >> 2 & 1 ? 22 : 8)}" cy="${(j >> 2) * 26 + 8}" r="4.5"/>`).join('')}</g>`;
  const m = [
    `<g transform="translate(50 60) scale(.36) translate(-200 -71)">${A.HATS.bow.replace(/#f0385b/g, '#ffc93c').replace(/#b91c42|#d62850/g, '#d99a00')}</g>`,
    `<path d="${A.star(50, 60, 26)}" fill="#ffc93c" stroke="#fff6e6" stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="${A.heart(50, 62, 21)}" fill="#f0385b" stroke="#fff6e6" stroke-width="4"/>`,
    `<circle cx="47" cy="60" r="24" fill="#fff6e6"/><circle cx="59" cy="51" r="21" fill="${b.c}"/><path d="${A.star(70, 74, 6)}" fill="#ffc93c"/>`,
    `<g transform="translate(50 64) scale(.4) translate(-200 -55)">${A.HATS.crown}</g>`,
  ][i] || '';
  return `<svg viewBox="0 0 100 118" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="118" fill="${b.c}"/>${dots}${m}</svg>`;
}

// ---------- decks ----------
const plain = KINDS.map(k => ({ k }));
// hard animals are about noticing: the same animal twice in different outfits
const dressed = [{ k: 'cat', hat: 'crown' }, { k: 'cat', hat: 'party' }, { k: 'fox', glasses: 'shades' }, { k: 'fox', hat: 'wizard' }, { k: 'panda', hat: 'bow' }, { k: 'panda', glasses: 'heart' }, { k: 'bunny', hat: 'flowers' }, { k: 'bunny', glasses: 'star' }, { k: 'elephant', hat: 'straw' }, { k: 'lion', glasses: 'round' }];
const SIZES = [3, 6, 10], LVNAME = ['קל', 'בינוני', 'קשה'];
function exercises(n) {
  const out = [], used = new Set();
  while (out.length < n) {
    let q, v;
    if (out.length % 2) { const a = rand(2, 9), b = rand(2, 9); q = `${a}×${b}`; v = a * b; }
    else { const a = rand(4, 13), b = rand(3, 9); q = `${a}+${b}`; v = a + b; }
    if (used.has(v)) continue; used.add(v); out.push({ q, v });
  }
  return out;
}
const DECKS = {
  a: { name: 'חיות', pairs(l, n) { return mix(l === 2 ? dressed : plain).slice(0, n).map(o => [{ t: 'an', o }, { t: 'an', o }]); } },
  n: { name: 'מספרים', pairs(l, n) {
    if (l === 2) return exercises(n).map(e => [{ t: 'ex', q: e.q }, { t: 'an2', v: e.v }]);
    return mix([...Array(l ? 10 : 5)].map((_, i) => i + 1)).slice(0, n).map(v => [{ t: 'dg', v }, { t: 'tf', v }]);
  } },
  l: { name: 'אותיות', pairs(l, n) { return mix(ABC).slice(0, n).map(a => [{ t: l === 2 ? 'wd' : 'lt', a }, { t: 'pc', a }]); } },
};
const PREVIEW = {
  a: [[{ t: 'an', o: { k: 'bunny' } }], [{ t: 'an', o: { k: 'lion' } }, { t: 'an', o: { k: 'cat' } }], [{ t: 'an', o: dressed[2] }, { t: 'an', o: dressed[3] }]],
  n: [[{ t: 'dg', v: 3 }, { t: 'tf', v: 3 }], [{ t: 'dg', v: 8 }, { t: 'tf', v: 8 }], [{ t: 'ex', q: '6×7' }, { t: 'an2', v: 42 }]],
  l: [[{ t: 'lt', a: ABC[1] }, { t: 'pc', a: ABC[1] }], [{ t: 'lt', a: ABC[3] }, { t: 'pc', a: ABC[3] }], [{ t: 'wd', a: ABC[7] }, { t: 'pc', a: ABC[7] }]],
};
const bestKey = (d, l) => d === 'a' ? l : d + l;
const bestStars = (d, l) => { const b = best[bestKey(d, l)]; return b ? b.stars || starsFor(SIZES[l], b.moves) : 0; };

// ---------- menu ----------
const DECK_ICON = {
  a: face({ t: 'an', o: { k: 'panda' } }),
  n: face({ t: 'dg', v: 5 }), l: face({ t: 'lt', a: ABC[0] }),
};
const HEAD = (k, o = {}) => A.svg(A.head(k, { mood: 'happy', ...o }), '62 -34 276 326');
const PLAYERS = [{ k: 'bunny', hat: 'bow', c: '#ff8fb8' }, { k: 'fox', c: '#5cc9b8' }];
let gen = 0;
function menu() {
  gen++; P.stopMusic(); P.hush(); clearTimeout(tick); tick = 0; $('board').innerHTML = ''; hideHand();
  $('game').classList.add('hidden'); $('end').classList.add('hidden'); $('menu').classList.remove('hidden');
  $('decks').innerHTML = Object.keys(DECKS).map(d => `<button class="pill${prog.deck === d ? ' on' : ''}" data-d="${d}" aria-pressed="${prog.deck === d}">${DECK_ICON[d]}<span>${DECKS[d].name}</span></button>`).join('');
  $('who').innerHTML = `<button class="pill${prog.two ? '' : ' on'}" data-two="0" aria-pressed="${!prog.two}">${HEAD('bunny', { hat: 'bow' })}<span>לבד</span></button><button class="pill${prog.two ? ' on' : ''}" data-two="1" aria-pressed="${prog.two}"><span class="duo">${HEAD('bunny', { hat: 'bow' })}${HEAD('fox')}</span><span>שניים</span></button>`;
  const d = prog.deck;
  $('levels').innerHTML = [0, 1, 2].map(i => {
    const st = bestStars(d, i), b = best[bestKey(d, i)];
    const info = st ? `<span>${[0, 1, 2].map(j => STAR(j < st ? '' : 'off')).join('')}</span>${b ? `<span>${b.moves} מהלכים</span>` : ''}` : `${SIZES[i] * 2} קלפים`;
    return `<button class="lv" data-l="${i}"><span class="pv">${PREVIEW[d][i].map(face).join('')}</span><b>${LVNAME[i]}</b><small>${info}</small></button>`;
  }).join('');
  if (!BACKS[prog.back] || prog.total < BACKS[prog.back].need) prog.back = 0;
  $('shelf').innerHTML = `<div class="tot" aria-label="${prog.total} כוכבים">${STAR()}${prog.total}</div><div class="backs">${BACKS.map((b, i) => {
    const open = prog.total >= b.need;
    return `<button class="bk${open ? '' : ' lock'}${prog.back === i ? ' on' : ''}" data-b="${i}" aria-label="${open ? 'גב קלפים' : `נפתח ב־${b.need} כוכבים`}">${backSVG(i)}${open ? '' : `<i>${b.need}</i>`}</button>`;
  }).join('')}</div>`;
}
$('decks').addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; P.unlock(); P.sfx.tap(); prog.deck = b.dataset.d; keep(); menu(); });
$('who').addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; P.unlock(); P.sfx.tap(); prog.two = b.dataset.two === '1'; keep(); menu(); });
$('shelf').addEventListener('click', e => {
  const b = e.target.closest('.bk'); if (!b) return; P.unlock(); const i = +b.dataset.b;
  if (prog.total < BACKS[i].need) { P.tone(300, .14, { type: 'sine', to: 260, vol: .07 }); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], 320); return; }
  P.sfx.pop(); prog.back = i; keep(); menu();
});
$('levels').addEventListener('click', e => { const b = e.target.closest('.lv'); if (b) start(+b.dataset.l); });

// ---------- play ----------
let lv = 0, deck = 'a', two = false, first = null, lock = false, moves = 0, done = 0, started = 0, n = 0, cards = [], cur = 0, score = [0, 0], streak = 0, bestStreak = 0, saidStreak = false, tick = 0, timed = false;
const later = (ms, fn) => { const g = gen; return setTimeout(() => { if (g === gen) fn(); }, ms); };
function fit() { // biggest cards that fit, no scrolling
  const b = $('board'), cnt = n * 2, w = b.clientWidth, h = b.clientHeight; if (!w || !cnt) return; let top = [0, 2]; const gap = Math.max(8, Math.min(w, h) * .02);
  for (let c = 2; c <= cnt; c++) { if (cnt % c) continue; const r = cnt / c, s = Math.min((w - gap * (c - 1)) / c, (h - gap * (r - 1) - 10) / r / 1.18, 210); if (s > top[0]) top = [s, c]; }
  b.style.cssText = `--w:${top[0]}px;--gap:${gap}px;grid-template-columns:repeat(${top[1]},${top[0]}px)`;
}
addEventListener('resize', () => { fit(); placeHand(); });
const fmt = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
const CARD_IC = '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="12" height="16" rx="3" fill="#f0385b" transform="rotate(-10 9 12)"/><rect x="9" y="4" width="12" height="16" rx="3" fill="#ffc93c" transform="rotate(8 15 12)"/></svg>';
const CLOCK_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#4a1030" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9.5 2.5h5"/></svg>';
function chip(bump) {
  const secs = started ? Math.round((Date.now() - started) / 1000) : 0;
  $('chip').innerHTML = `${CARD_IC}<span>${moves}</span>${timed ? `<span class="tm">${CLOCK_IC}${fmt(secs)}</span>` : ''}`;
  if (bump) { const c = $('chip'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
}
function players() {
  $('pls').innerHTML = PLAYERS.map((p, i) => `<div class="pl p${i}${cur === i ? ' on' : ''}" id="pl${i}">${HEAD(p.k, p)}<span>${score[i]}</span></div>`).join('');
}
function start(i) {
  P.unlock(); gen++; lv = i; deck = prog.deck; two = prog.two; n = SIZES[i]; timed = lv === 2 && !two;
  const pairs = DECKS[deck].pairs(lv, n);
  cards = mix(pairs.flatMap((p, j) => p.map(c => ({ ...c, p: j })))); n = pairs.length;
  first = null; moves = 0; done = 0; lock = true; started = 0; cur = 0; score = [0, 0]; streak = 0; bestStreak = 0; saidStreak = false;
  clearTimeout(tick); hideHand();
  $('found').innerHTML = ''; $('found').style.setProperty('--n', n);
  $('found').classList.toggle('hidden', two); $('pls').classList.toggle('hidden', !two); $('chip').classList.toggle('hidden', two);
  if (two) players(); else chip();
  ['menu', 'end'].forEach(x => $(x).classList.add('hidden')); $('game').classList.remove('hidden');
  const back = backSVG(prog.back);
  $('board').innerHTML = cards.map((c, j) => `<button class="card" style="--i:${j}" data-j="${j}" aria-label="קלף ${j + 1}"><span class="in"><span class="f">${back}</span><span class="f front">${face(c)}</span></span></button>`).join(''); fit();
  cards.forEach((_, j) => P.tone(300 + j * 24, .06, { type: 'sine', at: j * .045, vol: .05 }));
  // everybody gets a quick look before the cards turn over
  const all = [...$('board').children];
  later(600 + cards.length * 45, () => {
    all.forEach(c => c.classList.add('up')); P.hiss(.15, 2400, .05); P.say('תסתכלו טוב טוב');
    later(1400 + n * 190, () => {
      all.forEach(c => c.classList.remove('up')); P.hiss(.15, 1800, .06); lock = false; started = Date.now();
      if (timed) { const t = () => { chip(); tick = later(1000, t); }; t(); }
      if (two) later(450, () => turnBanner());
      if (!prog.hint) later(500, showHand);
    });
  });
  P.music([0, null, 4, null, 7, null, 12, null, 9, null, 7, null, 4, null, 2, null], { root: 294, beat: 260, vol: .016 });
}

// first game ever: a hand shows where to tap
let hand = null;
function showHand() {
  if (prog.hint || hand) return;
  hand = document.createElement('div'); hand.className = 'hand';
  hand.innerHTML = '<svg viewBox="0 0 64 64"><path d="M24 30V10a5 5 0 0 1 10 0v16l13 3a7 7 0 0 1 5 8l-3 14a10 10 0 0 1-10 8H29a10 10 0 0 1-8-4l-9-12a5 5 0 0 1 8-6l4 4Z" fill="#fff6e6" stroke="#4a1030" stroke-width="3.5" stroke-linejoin="round"/></svg>';
  document.body.appendChild(hand); placeHand(); P.say('לוחצים על קלף והוא מתהפך');
}
function placeHand() { if (!hand) return; const c = $('board').children[Math.min(1, cards.length - 1)]; if (!c) return; const r = c.getBoundingClientRect(); hand.style.left = (r.left + r.width * .45) + 'px'; hand.style.top = (r.top + r.height * .5) + 'px'; }
function hideHand() { if (hand) { hand.remove(); hand = null; } }

function sayFlip(c) {
  if (two && lv === 2) return;
  if (c.t === 'an' && lv === 0) P.say(A.KINDS[c.o.k].name);
  else if ((c.t === 'dg' || c.t === 'tf') && lv < 2) P.say(NUM_SAY[c.v - 1]);
  else if (c.t === 'lt') P.say('האות ' + c.a.n);
  else if (c.t === 'pc' && lv < 2) P.say(c.a.w);
}
$('board').addEventListener('click', e => {
  const el = e.target.closest('.card'); if (!el || lock || el.classList.contains('up')) return;
  if (hand) { hideHand(); prog.hint = true; keep(); }
  const c = cards[el.dataset.j];
  el.classList.add('up'); P.hiss(.07, 2600, .05); P.tone(440, .08, { type: 'sine', to: 620, vol: .08 }); el.setAttribute('aria-label', label(c)); sayFlip(c);
  if (!first) { first = el; return; }
  const a = first; first = null; moves++; if (!two) chip(true);
  lock = true;
  if (cards[a.dataset.j].p === c.p) later(330, () => match(a, el, c));
  else later(820, () => miss(a, el));
});
const label = c => c.t === 'an' ? A.KINDS[c.o.k].name : c.t === 'lt' ? c.a.l : c.t === 'pc' || c.t === 'wd' ? c.a.w : c.t === 'ex' ? c.q : String(c.v);
function match(a, b, c) {
  [a, b].forEach(x => x.classList.add('ok')); done++; streak++; bestStreak = Math.max(bestStreak, streak);
  [0, 4, 7, 12].forEach((s, i) => P.tone(440 * Math.pow(2, (s + done) / 12), .16, { type: 'sine', at: i * .06, vol: .1 })); P.buzz(20);
  [a, b].forEach(x => burst(x)); later(700, () => [a, b].forEach(x => { x.classList.remove('ok'); x.classList.add('done'); }));
  if (two) { score[cur]++; players(); const p = $('pl' + cur); p.classList.add('got'); }
  else $('found').insertAdjacentHTML('beforeend', face(cards.find(x => x.p === c.p)));
  // what the pair teaches gets said out loud
  let spoke = true;
  if (c.a) P.say(`המילה ${c.a.w} מתחילה באות ${c.a.n}`); else if (c.t === 'an' && lv > 0) P.say(A.KINDS[c.o.k].name); else spoke = false;
  if (streak >= 3) { popText(streak > 3 ? 'רצף ' + streak + '!' : 'רצף!', b); if (!saidStreak && !spoke) { saidStreak = true; P.say('איזה זיכרון!'); } }
  lock = false;
  if (done === n) { lock = true; later(1000, win); }
}
function miss(a, b) {
  streak = 0; [a, b].forEach(x => x.classList.add('no')); P.tone(240, .18, { type: 'sine', to: 180, vol: .1 });
  later(420, () => {
    [a, b].forEach(x => { x.classList.remove('up', 'no'); x.setAttribute('aria-label', 'קלף'); });
    if (two) { cur = 1 - cur; players(); turnBanner(); later(500, () => { lock = false; }); } else lock = false;
  });
}
function turnBanner() {
  const p = PLAYERS[cur], t = document.createElement('div'); t.className = 'turn';
  t.innerHTML = `<div style="background:${p.c}">${HEAD(p.k, p)}<span>התור שלי!</span></div>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 1150);
  [0, 1].forEach(i => P.tone(cur ? 523 + i * 136 : 659 - i * 136, .12, { type: 'sine', at: i * .1, vol: .08 }));
}
function burst(el) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, C = ['#ffc93c', '#f0385b', '#fff6e6', '#2bb3a3'];
  for (let i = 0; i < 8; i++) {
    const s = document.createElement('div'); s.className = 'spark'; s.style.left = x + 'px'; s.style.top = y + 'px';
    s.innerHTML = `<svg viewBox="0 0 100 100"><path d="${A.star(50, 53, 46)}" fill="${C[i % 4]}"/></svg>`; document.body.appendChild(s);
    const ang = i / 8 * Math.PI * 2 + Math.random() * .4, d = r.width * (.6 + Math.random() * .35);
    s.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px,${Math.sin(ang) * d}px) scale(1) rotate(${90 + Math.random() * 180}deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(ang) * d * 1.15}px,${Math.sin(ang) * d * 1.15 + 20}px) scale(.4)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => s.remove();
    setTimeout(() => s.isConnected && s.remove(), 1500);
  }
}
function popText(txt, el) {
  const r = el.getBoundingClientRect(), t = document.createElement('div'); t.className = 'pop'; t.textContent = txt;
  t.style.left = (r.left + r.width / 2) + 'px'; t.style.top = r.top + 'px'; document.body.appendChild(t);
  t.animate([{ transform: 'translate(50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(50%,-90%) scale(1.1)', opacity: 1, offset: .3 }, { transform: 'translate(50%,-160%) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => t.remove();
  setTimeout(() => t.isConnected && t.remove(), 1600);
}

function win() {
  P.stopMusic(); clearTimeout(tick); tick = 0;
  const secs = Math.round((Date.now() - started) / 1000), before = prog.total;
  let earned, title = 'כל הכבוד!', sum, line = 'כל הכבוד!';
  if (two) {
    const w = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1; earned = 1;
    $('party').innerHTML = (w < 0 ? PLAYERS : [PLAYERS[w]]).map((p, i) => A.svg(A.draw(p.k, { mood: 'happy', hat: w < 0 ? p.hat : 'crown' }), '0 -60 400 485', `style="--i:${i}"`)).join('');
    title = w < 0 ? 'תיקו!' : 'ניצחון!'; line = w < 0 ? 'תיקו! שניכם אלופים' : w ? 'הירוק ניצח!' : 'הוורוד ניצח!';
    sum = `<span style="color:#ff8fb8">${score[0]}</span> מול <span style="color:#5cc9b8">${score[1]}</span> זוגות`;
    $('stars').innerHTML = '';
  } else {
    const s = starsFor(n, moves), k = bestKey(deck, lv), old = best[k];
    const rec = !old || moves < old.moves || (moves === old.moves && secs < (old.secs || 1e9));
    if (rec) best[k] = { moves, secs, stars: Math.max(s, old ? old.stars || 0 : 0) }; else if ((old.stars || 0) < s) old.stars = s;
    earned = s;
    $('party').innerHTML = mix(KINDS).slice(0, 3).map((kk, i) => A.svg(A.draw(kk, { mood: 'happy', hat: ['party', 'crown', 'flowers'][i] }), '0 -60 400 485', `style="--i:${i}"`)).join('');
    $('stars').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 100 100" style="--i:${i}" class="${i < s ? '' : 'off'}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`).join('');
    sum = `${moves} מהלכים${timed ? ` · ${fmt(secs)}` : ''}${rec && old ? '<br><b>שיא חדש!</b>' : old ? `. השיא: ${best[k].moves}` : ''}`;
    if (rec && old) line = 'שיא חדש!';
  }
  prog.total += earned; keep();
  const fresh = BACKS.map((b, i) => i).filter(i => BACKS[i].need > before && BACKS[i].need <= prog.total);
  $('newback').classList.toggle('hidden', !fresh.length);
  if (fresh.length) { const i = fresh[fresh.length - 1]; prog.back = i; keep(); $('newback').innerHTML = backSVG(i) + '<span>גב חדש לקלפים!</span>'; }
  $('etitle').textContent = title; $('sum').innerHTML = sum;
  $('end').classList.remove('hidden'); P.confetti(80); P.sfx.win(); P.say(line);
  if (fresh.length) later(2600, () => P.say('גב חדש לקלפים!'));
}
$('again').onclick = () => start(lv); $('home').onclick = menu; $('back').onclick = menu;
document.querySelectorAll('.mute').forEach(P.muteButton);
document.addEventListener('visibilitychange', () => { if (document.hidden) P.hush(); });
if (/^(localhost|127\.)/.test(location.hostname)) window.__mem = { get cards() { return cards; }, get st() { return { moves, done, lock, cur, score, n }; } };
menu();
})();
