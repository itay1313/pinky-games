(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_bakery_v1';
const KINDS = Object.keys(A.KINDS);
const FLAV = { straw: '#ff8fb8', choc: '#a0603c', van: '#fbe2a8', mint: '#8fe0c4' }, FL = Object.keys(FLAV);
const FLAV_NAME = { straw: 'שכבת תות', choc: 'שכבת שוקולד', van: 'שכבת וניל', mint: 'שכבת מנטה' };
const FROST = { cream: '#fffaf0', pink: '#ff6f9f', choc: '#5c2e1f', lemon: '#ffc93c' }, FR = Object.keys(FROST);
const FROST_NAME = { cream: 'קצפת לבנה', pink: 'ציפוי ורוד', choc: 'ציפוי שוקולד', lemon: 'ציפוי לימון' };
const TOPS = ['cherry', 'candle', 'sprinkles', 'star'], CAP = { cherry: 4, candle: 6, sprinkles: 1, star: 1 };
const TOP_NAME = { cherry: 'דובדבן', candle: 'נר', sprinkles: 'סוכריות צבעוניות', star: 'כוכב' };
// after the hats, the coin jar keeps paying out: glasses for the customers
const PRIZES = [['hat', 'bow', 3], ['hat', 'party', 8], ['hat', 'flowers', 15], ['hat', 'crown', 24], ['hat', 'straw', 34], ['hat', 'wizard', 46], ['glasses', 'heart', 58], ['glasses', 'star', 72], ['glasses', 'shades', 88], ['glasses', 'round', 105]];
const PRIZE_BOX = { hat: '110 -48 180 156', glasses: '110 96 180 140' };
const prizeArt = ([t, k]) => t === 'hat' ? A.HATS[k] : A.GLASSES[k];
const FL_WORD = { straw: 'תות', choc: 'שוקולד', van: 'וניל', mint: 'מנטה' }, WHERE = { 2: ['למטה', 'למעלה'], 3: ['למטה', 'באמצע', 'למעלה'] };
// Orders grow over the day. l = layers, k = extra topping kinds, c = candle range, ch = cherry range
const PLAN = [
  [{ l: 1, k: 0 }, { l: 1, k: 1 }, { l: 2, k: 1, ch: [1, 2] }, { l: 2, k: 0, c: [2, 3] }, { l: 3, k: 2, ch: [1, 2] }, { l: 2, k: 1, c: [3, 4] }],
  [{ l: 2, k: 0, c: [2, 4] }, { l: 2, k: 2, ch: [2, 3] }, { l: 3, k: 1, c: [3, 5] }, { l: 3, k: 2, ch: [2, 4] }, { l: 3, k: 1, c: [4, 6] }, { l: 3, k: 3, c: [3, 6], ch: [1, 3] }],
  // written orders: the customer hands over a note, so reading is the whole trick
  [{ l: 1, k: 1, ch: [1, 2] }, { l: 2, k: 0, c: [2, 4] }, { l: 2, k: 2, ch: [2, 3] }, { l: 3, k: 1, c: [3, 5] }, { l: 3, k: 2, ch: [1, 4] }, { l: 3, k: 2, c: [3, 6], ch: [1, 3] }],
];
const DAY = 6;
const HELLO = ['אפשר עוגה בבקשה?', 'שלום! אני רוצה עוגה כזאת', 'תכינו לי את העוגה הזאת?'];
const YUM = ['יאמי! בדיוק מה שרציתי', 'איזו עוגה יפה!', 'תודה! זאת העוגה הכי טעימה', 'וואו! בדיוק כמו בבועה'];
const save = Object.assign({ coins: 0, best: {}, days: 0 }, P.store.get(KEY, {}) || {});
if (!save.best || typeof save.best !== 'object') save.best = {}; save.coins = +save.coins || 0;
const keep = () => P.store.set(KEY, save);
const pick = a => a[Math.random() * a.length | 0], rand = (a, b) => a + (Math.random() * (b - a + 1) | 0);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ell = f => Math.sqrt(Math.max(0, 1 - f * f));
const starPath = (x, y, r) => A.star(x, y, r);
const STAR_ICON = `<svg viewBox="0 0 100 100"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`;

// ---------- cake drawing (origin = middle of the plate, y grows down) ----------
const LW = [232, 196, 162], LH = 56;
function layer(c, w, yb, h = LH) {
  const rx = w / 2, ry = w * .12, yt = yb - h, ym = yt + h * .46;
  return `<path d="M${-rx} ${yt}V${yb}A${rx} ${ry} 0 0 0 ${rx} ${yb}V${yt}Z" fill="${A.shade(c, -.08)}"/>` +
    `<path d="M${-rx} ${yb - 12}A${rx} ${ry} 0 0 0 ${rx} ${yb - 12}V${yb}A${rx} ${ry} 0 0 1 ${-rx} ${yb}Z" fill="${A.shade(c, -.25)}" opacity=".45"/>` +
    `<path d="M${-rx} ${ym}A${rx} ${ry} 0 0 0 ${rx} ${ym}v9A${rx} ${ry} 0 0 1 ${-rx} ${ym + 9}Z" fill="#fff6e6"/>` +
    `<path d="M${-rx + 12} ${yt + 10}V${yb - 6}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28"/>` +
    `<ellipse cy="${yt}" rx="${rx}" ry="${ry}" fill="${A.shade(c, .2)}"/>`;
}
const DRIP = [16, 7, 25, 11, 21, 6, 27, 12, 9];
function frosting(c, w, yt) {
  const rx = w / 2 + 5, ry = w * .12 + 3, n = DRIP.length, s = 2 * rx / n, e = x => yt + ry * ell(x / rx);
  let d = `M${-rx} ${yt}`;
  for (let j = 0; j < n; j++) {
    const x0 = -rx + j * s, x1 = x0 + s, xm = x0 + s / 2, L = e(xm) + DRIP[j];
    d += `L${x0.toFixed(1)} ${(e(x0) + 3).toFixed(1)}C${(x0 + s * .2).toFixed(1)} ${(e(x0) + 3).toFixed(1)} ${(xm - s * .45).toFixed(1)} ${L.toFixed(1)} ${xm.toFixed(1)} ${L.toFixed(1)}C${(xm + s * .45).toFixed(1)} ${L.toFixed(1)} ${(x1 - s * .2).toFixed(1)} ${(e(x1) + 3).toFixed(1)} ${x1.toFixed(1)} ${(e(x1) + 3).toFixed(1)}`;
  }
  const edge = c === FROST.cream ? '#ecd9c4' : A.shade(c, -.12);
  return `<path d="${d}L${rx} ${yt}Z" fill="${edge}"/><ellipse cy="${yt}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${-rx * .35}" cy="${yt - ry * .3}" rx="${rx * .28}" ry="${ry * .26}" fill="#fff" opacity=".4"/>`;
}
const cherry = (x, y) => `<path d="M${x} ${y - 11}q3 -16 15 -21" stroke="#3f9c5a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="13" fill="#e0233f"/><circle cx="${x - 4.5}" cy="${y - 4.5}" r="4" fill="#fff" opacity=".55"/>`;
const candle = (x, y) => `<rect x="${x - 6}" y="${y - 44}" width="12" height="44" rx="3" fill="#fff6e6"/><path d="M${x - 6} ${y - 34}l12 -7M${x - 6} ${y - 20}l12 -7M${x - 6} ${y - 6}l12 -7" stroke="#2bb3a3" stroke-width="3.5"/><path d="M${x} ${y - 44}v-5" stroke="#4a1030" stroke-width="2.2"/><g class="flame"><path d="M${x} ${y - 48}c-8 -4 -7 -14 0 -25c7 11 8 21 0 25Z" fill="#ffc93c"/><path d="M${x} ${y - 50}c-3 -2 -3 -7 0 -11c3 4 3 9 0 11Z" fill="#f08a1c"/></g>`;
const starTop = (x, y) => `<path d="${starPath(x, y - 27, 28)}" fill="#ffc93c" stroke="#e6a400" stroke-width="3" stroke-linejoin="round"/><path d="${starPath(x - 6, y - 33, 7)}" fill="#fff" opacity=".5"/>`;
const SPR = (() => { let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; const C = ['#f0385b', '#2bb3a3', '#ffc93c', '#4fa8e8', '#fff']; return [...Array(26)].map((_, i) => { const a = r() * 6.283, d = Math.sqrt(r()); return { u: Math.cos(a) * d, v: Math.sin(a) * d, a: r() * 180 | 0, c: C[i % 5] }; }); })();
const sprinkles = (rx, ry, yt) => SPR.map(p => `<rect x="-5" y="-2" width="10" height="4" rx="2" fill="${p.c}" transform="translate(${(p.u * rx * .8).toFixed(1)} ${(yt + p.v * ry * .72).toFixed(1)}) rotate(${p.a})"/>`).join('');
const PLATE = '<ellipse cy="10" rx="148" ry="25" fill="#d8bfa8"/><ellipse cy="3" rx="148" ry="23" fill="#fff"/><ellipse cy="3" rx="126" ry="16" fill="#f5ebe1"/>';
const STAND = '<path d="M-30 12 L-20 60 H20 L30 12Z" fill="#e6d0bd"/><ellipse cy="64" rx="62" ry="12" fill="#cdb49c"/><ellipse cy="61" rx="58" ry="9" fill="#f1e4d6"/>' + PLATE;

function cake(sp, fresh) {
  const n = sp.layers.length; if (!n) return '';
  let s = '';
  sp.layers.forEach((c, i) => { s += `<g data-part="L${i}"${fresh === 'L' + i ? ' class="drop"' : ''}>${layer(FLAV[c], LW[i], -i * LH)}</g>`; });
  const w = LW[n - 1], rx = w / 2, ry = w * .12, T = sp.tops; let yt = -n * LH;
  if (sp.frost) { s += `<g data-part="F"${fresh === 'F' ? ' class="pour"' : ''}>${frosting(FROST[sp.frost], w, yt)}</g>`; yt -= 3; }
  const one = (k, j, inner) => fresh === 'T' + k + j ? `<g class="popin">${inner}</g>` : inner;
  const part = (k, inner) => inner ? `<g data-part="T${k}">${inner}</g>` : '';
  if (T.sprinkles) s += part('sprinkles', one('sprinkles', 0, sprinkles(rx, ry, yt)));
  // back row: the star in the middle, candles to its sides
  let xs = [];
  if (T.candle) {
    const nc = T.candle;
    if (T.star) { const l = Math.ceil(nc / 2), r = nc - l; for (let i = 0; i < l; i++) xs.push(l > 1 ? -.74 + i * .46 / (l - 1) : -.45); for (let i = 0; i < r; i++) xs.push(r > 1 ? .28 + i * .46 / (r - 1) : .45); }
    else for (let i = 0; i < nc; i++) xs.push(nc > 1 ? -.7 + i * 1.4 / (nc - 1) : 0);
  }
  s += part('candle', xs.map((f, j) => one('candle', j, candle(f * rx, yt - ry * .3 * ell(f)))).join(''));
  if (T.star) s += part('star', one('star', 0, starTop(0, yt - ry * .2)));
  const fx = [0, -.42, .42, -.74];
  s += part('cherry', [...Array(T.cherry)].map((_, j) => one('cherry', j, cherry(fx[j] * rx, yt + ry * .5 * ell(fx[j]) - 9))).join(''));
  return s;
}
const blank = () => ({ layers: [], frost: null, tops: { cherry: 0, candle: 0, sprinkles: 0, star: 0 } });

// ---------- icons ----------
const ic = (box, inner) => `<svg viewBox="${box}">${inner}</svg>`;
const ICON = {
  layers: Object.fromEntries(FL.map(k => [k, ic('-60 -52 120 104', layer(FLAV[k], 104, 34, 50))])),
  frost: Object.fromEntries(FR.map(k => [k, ic('-60 -48 120 96', layer('#e9cfa6', 92, 40, 40) + frosting(FROST[k], 92, 0) + `<path d="M-18 -2 q-4 -18 18 -24 q22 6 18 24Z" fill="${FROST[k]}" stroke="${k === 'cream' ? '#ecd9c4' : A.shade(FROST[k], -.12)}" stroke-width="3"/>`)])),
  tops: {
    cherry: ic('-40 -52 80 80', `<g transform="scale(1.9)">${cherry(-3, 4)}</g>`),
    candle: ic('-40 -80 80 86', `<g transform="scale(1.1)">${candle(0, 0)}</g>`),
    sprinkles: ic('-56 -40 112 80', `<ellipse rx="52" ry="30" fill="#fff6e6" stroke="#f0dcc6" stroke-width="3"/>${sprinkles(64, 40, 0)}`),
    star: ic('-40 -66 80 76', `<g transform="scale(1.3)">${starTop(0, 0)}</g>`),
  },
};
const TAB_ICON = {
  layers: ic('-60 -70 120 132', layer(FLAV.straw, 110, 50, 34) + layer(FLAV.van, 92, 16, 34) + layer(FLAV.choc, 74, -18, 30)),
  frost: ic('-60 -52 120 96', frosting(FROST.pink, 92, -6) + '<path d="M-22 -8 q-4 -22 22 -30 q26 8 22 30Z" fill="#ff6f9f"/>'),
  tops: ic('-40 -52 80 80', `<g transform="scale(1.9)">${cherry(-3, 4)}</g>`),
};

// ---------- scene layout (two layouts: wide and tall) ----------
const LAY = {
  wide: { W: 1000, H: 560, top: 410, stand: [300, 344], cust: [770, .7], bub: [535, 165, .8], jar: [930] },
  tall: { W: 600, H: 940, top: 690, stand: [222, 624], cust: [440, .66], bub: [292, 200, .94], jar: [550] },
};
let L = LAY.wide;
const CLOUD = [[0, 0, 122], [-96, -18, 84], [96, -18, 84], [-58, -92, 76], [60, -92, 76], [0, -112, 70], [-104, 58, 64], [104, 58, 64], [0, 88, 86], [-50, 70, 70], [50, 70, 70]];
const CLOUD_S = [[0, 0, 56], [-40, 10, 40], [40, 10, 40], [-20, -34, 38], [24, -36, 36], [0, 34, 40]].map(c => c.map(v => v * 1.3));

function paintBg() {
  const { W, top } = L;
  $('bg').innerHTML = `<rect x="-3000" y="-3000" width="${W + 6000}" height="${top + 3000}" fill="#ffd0b5"/>` +
    [...Array(60)].map((_, i) => `<rect x="${-1500 + i * 70}" y="-3000" width="26" height="${top + 3000}" fill="#ffc6a6"/>`).join('') +
    (L === LAY.wide ? `<g transform="translate(96 90)"><rect x="-58" y="-6" width="116" height="10" rx="5" fill="#a85a2c"/>${[-34, 0, 34].map((x, i) => `<g transform="translate(${x} -6) scale(.17)">${layer([FLAV.straw, FLAV.mint, FLAV.choc][i], 150, 0, 60)}${frosting(FROST.cream, 150, -60)}${cherry(0, -76)}</g>`).join('')}</g>` : '');
  $('counter').innerHTML = `<rect x="-3000" y="${top}" width="${W + 6000}" height="3000" fill="#c9733f"/>` +
    [...Array(90)].map((_, i) => `<rect x="${-3000 + i * 90}" y="${top + 34}" width="8" height="3000" fill="#b5622f"/>`).join('') +
    `<rect x="-3000" y="${top + 22}" width="${W + 6000}" height="12" fill="#a85a2c"/><rect x="-3000" y="${top - 6}" width="${W + 6000}" height="30" rx="8" fill="#fff1e2"/><rect x="-3000" y="${top + 16}" width="${W + 6000}" height="8" fill="#ecd4bb"/>`;
}
function layout() {
  const st = $('stage'), w = st.clientWidth, h = st.clientHeight; if (!w || !h) return;
  const nl = w / h > 1.02 ? LAY.wide : LAY.tall; const changed = nl !== L || !$('bg').firstChild; L = nl;
  $('scene').setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
  if (changed) paintBg();
  $('standArt').setAttribute('transform', `translate(${L.stand[0]} ${L.stand[1]})`);
  $('jar').setAttribute('transform', `translate(${L.jar[0]} ${L.top + 4})`);
  $('bub').setAttribute('transform', `translate(${L.bub[0]} ${L.bub[1]}) scale(${L.bub[2]})`);
  placeCust(); placeCake();
  if (changed && mode === 2 && bubState === 'open' && order) paintNote();
}
new ResizeObserver(layout).observe($('stage'));
$('standArt').innerHTML = STAND;

// ---------- game state ----------
let mode = 0, idx = -1, order, kind, hat, specs, acts = [], tab = 'layers', state = 'idle', fixes = 0, peeks = 0;
let walkDX = 900, cakeT = 0, carry = false, bubState = 'none', bubOpened = 0, closeT = 0, gen = 0, served = [], dayCoins = 0, coinsAtStart = 0, saidRemember = false;
// frames come from requestAnimationFrame, with a slow timer as a backstop so the story never stalls
const tween = (ms, fn, ease = t => 1 - Math.pow(1 - t, 3)) => { const g = gen; return new Promise(res => {
  const t0 = performance.now(); let done = false, raf, to;
  const f = () => { cancelAnimationFrame(raf); clearTimeout(to); if (g !== gen || done) return; const p = Math.min(1, (performance.now() - t0) / ms); fn(ease(p)); if (p < 1) { raf = requestAnimationFrame(f); to = setTimeout(f, 100); } else { done = true; res(); } };
  f(); }); };
const wait = ms => { const g = gen; return new Promise(res => setTimeout(() => { if (g === gen) res(); }, ms)); };
const built = () => { const b = blank(); acts.forEach(a => { if (a.t === 'L') b.layers.push(a.k); else if (a.t === 'F') b.frost = a.k; else b.tops[a.k]++; }); return b; };
const unlocked = (c, t = 'hat') => PRIZES.filter(p => c >= p[2] && p[0] === t).map(p => p[1]);
const prizesAt = c => PRIZES.filter(p => c >= p[2]);

function placeCust() { const s = L.cust[1]; $('cust').setAttribute('transform', `translate(${L.cust[0] + walkDX - 200 * s} ${L.top - 340 * s}) scale(${s})`); }
function placeCake() {
  const [sx, sy] = L.stand, hx = L.cust[0] - 10 + (carry ? walkDX : 0), hy = L.top - 26, t = cakeT;
  const x = sx + (hx - sx) * t, y = sy + (hy - sy) * t - Math.sin(Math.PI * t) * 90, s = 1 - .28 * t;
  $('cakeG').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`);
}
function paintCust(mood) { $('cust').innerHTML = `<g class="who">${A.draw(kind, { mood, hat, glasses: specs })}</g>`; }
function paintCake(fresh) {
  const b = built();
  $('cakeG').innerHTML = `<g class="ci" transform="translate(0 -8)">${cake(b, fresh)}</g>`;
  $('bell').classList.toggle('ready', b.layers.length > 0 && state === 'build');
  $('bell').classList.toggle('go', state === 'build' && mode !== 1 && !diff(order, b));
  if (mode === 2 && bubState === 'open') ticks(b);
  nextTab(b);
}
const paintJar = bump => { $('jar').innerHTML = jarArt(save.coins, bump); };
function jarArt(n, bump) {
  const c = Math.min(n, 15);
  let coins = ''; for (let i = 0; i < c; i++) coins += `<ellipse cx="${((i % 3) - 1) * 17 + (Math.floor(i / 3) % 2 ? 6 : 0)}" cy="${-14 - Math.floor(i / 3) * 9}" rx="13" ry="5" fill="#ffc93c" stroke="#d99a00" stroke-width="2"/>`;
  return `<g class="${bump ? 'jarbump' : ''}"><path d="M-36 -100h72v10q12 8 12 22v58q0 10 -10 10h-76q-10 0 -10 -10v-58q0 -14 12 -22Z" fill="#dff2fa" opacity=".7"/>${coins}<path d="M-30 -60v40" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><rect x="-42" y="-112" width="84" height="16" rx="6" fill="#f0385b"/><rect x="-27" y="-82" width="54" height="30" rx="10" fill="#fff6e6"/><text y="-60" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="22" fill="#4a1030">${n}</text></g>`;
}
function paintBubble(st, ring) {
  bubState = st; const g = $('bub'); g.classList.toggle('peekable', st === 'closed');
  if (st === 'none') { g.innerHTML = ''; return; }
  if (mode === 2 && st === 'open') return paintNote(ring);
  const C = st === 'open' ? CLOUD : CLOUD_S, cl = (f, dy) => C.map(([x, y, r]) => `<circle cx="${x}" cy="${y + dy}" r="${r}" fill="${f}"/>`).join('');
  const trail = st === 'open' ? [[160, 130, 20], [188, 162, 12]] : [[100, 74, 16], [126, 102, 10]];
  const tr = f => trail.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');
  const T = order.tops, h = order.layers.length * LH + (T.candle ? 82 : T.star ? 60 : T.cherry ? 36 : T.sprinkles ? 20 : 8) + 20, k = Math.min(.82, 250 / (h + 40));
  const inner = st === 'open' ? `<g class="oc" transform="translate(0 ${((h - 30) * k / 2 + 6).toFixed(1)}) scale(${k.toFixed(3)})">${PLATE}<g transform="translate(0 -8)">${cake(order)}</g></g>` :
    `<text y="40" text-anchor="middle" font-family="Karantina,sans-serif" font-weight="700" font-size="136" fill="#4a1030">?</text>`;
  g.innerHTML = `<g class="bin pop">${cl('#a85a2c33', 9)}${tr('#a85a2c33')}${cl('#fff', 0)}${tr('#fff')}${inner}</g>`;
  if (ring) { const p = g.querySelector(`[data-part="${ring}"]`); if (p) { const b = (ring === 'F' ? p.querySelector('ellipse') : p).getBBox(), m = 14; p.parentNode.insertAdjacentHTML('beforeend', `<rect class="ring" x="${b.x - m}" y="${b.y - m}" width="${b.width + m * 2}" height="${b.height + m * 2}" rx="22"/>`); } }
}
// ---------- written orders ----------
function noteLines(o) {
  const out = [], T = o.tops, n = o.layers.length;
  o.layers.forEach((k, i) => out.push({ t: n === 1 ? `שכבת ${FL_WORD[k]}` : `${WHERE[n][i]}: ${FL_WORD[k]}`, ok: b => b.layers[i] === k, part: 'L' + i }));
  out.push({ t: FROST_NAME[o.frost], ok: b => b.frost === o.frost, part: 'F' });
  if (T.candle) out.push({ t: T.candle === 1 ? 'נר אחד' : `${T.candle} נרות`, ok: b => b.tops.candle === T.candle, part: 'Tcandle' });
  if (T.cherry) out.push({ t: T.cherry === 1 ? 'דובדבן אחד' : `${T.cherry} דובדבנים`, ok: b => b.tops.cherry === T.cherry, part: 'Tcherry' });
  if (T.sprinkles) out.push({ t: 'סוכריות צבעוניות', ok: b => b.tops.sprinkles > 0, part: 'Tsprinkles' });
  if (T.star) out.push({ t: 'כוכב למעלה', ok: b => b.tops.star > 0, part: 'Tstar' });
  return out;
}
const NOTE_LH = 50;
function paintNote(ring) {
  const ls = noteLines(order), h = ls.length * NOTE_LH + 70, top = 0, wide = L === LAY.wide, k = Math.min(wide ? 1.15 : 1, (wide ? 440 : 360) / h), esc = t => t.replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');
  const rows = ls.map((l, i) => { const y = top + 62 + i * NOTE_LH; return `<g data-line="${i}"><path d="M-150 ${y + 12}H150" stroke="#f0385b" stroke-opacity=".18" stroke-width="2"/><text x="140" y="${y}" direction="rtl" text-anchor="start" font-family="Fredoka,sans-serif" font-weight="600" font-size="34" fill="#4a1030">${esc(l.t)}</text>${ring === l.part && !l.ok(built()) ? `<rect class="ring" x="-168" y="${y - 36}" width="336" height="${NOTE_LH + 4}" rx="16"/>` : ''}<g class="tick"></g></g>`; }).join('');
  $('bub').innerHTML = `<g class="bin pop"><g transform="translate(${wide ? -40 : 0} -172) scale(${k.toFixed(3)}) rotate(-2.5)"><rect x="-170" y="${top + 6}" width="340" height="${h}" rx="10" fill="#a85a2c33"/><rect x="-170" y="${top}" width="340" height="${h}" rx="10" fill="#fffdf6"/><path d="M-126 ${top}V${top + h}" stroke="#f0385b" stroke-opacity=".35" stroke-width="2.5"/><rect x="-46" y="${top - 16}" width="92" height="30" rx="5" fill="#ffc93c" opacity=".9" transform="rotate(3)"/>${rows}</g></g>`;
  ticks(built());
}
function ticks(b) {
  noteLines(order).forEach((l, i) => { const g = $('bub').querySelector(`[data-line="${i}"] .tick`); if (!g) return; const on = l.ok(b), y = +g.parentNode.querySelector('text').getAttribute('y');
    if (on && !g.firstChild) { g.innerHTML = `<g class="popin"><circle cx="-148" cy="${y - 10}" r="16" fill="#2bb3a3"/><path d="M-156 ${y - 10}l6 6 11 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; P.tone(880, .12, { type: 'sine', to: 1320, vol: .05, at: .15 }); }
    else if (!on && g.firstChild) g.innerHTML = ''; });
}
function paintDay() {
  $('day').innerHTML = [...Array(DAY)].map((_, i) => { const s = served[i]; return `<div class="slot${i === idx && !s ? ' now' : ''}">${s ? A.svg(A.head(s.kind, { mood: 'happy', hat: s.hat, glasses: s.specs }), '40 -50 320 320') + `<b>${STAR_ICON.repeat(s.stars)}</b>` : ''}</div>`; }).join('');
}

// ---------- tray ----------
['layers', 'frost', 'tops'].forEach(t => $('tabs').insertAdjacentHTML('beforeend', `<button class="tab" data-t="${t}" aria-label="${{ layers: 'שכבות', frost: 'ציפוי', tops: 'קישוטים' }[t]}">${TAB_ICON[t]}</button>`));
function showTab(t) {
  tab = t; document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  const keys = t === 'layers' ? FL : t === 'frost' ? FR : TOPS, names = t === 'layers' ? FLAV_NAME : t === 'frost' ? FROST_NAME : TOP_NAME;
  $('items').innerHTML = keys.map((k, i) => `<button class="it" data-k="${k}" style="--i:${i}" aria-label="${names[k]}">${ICON[t][k]}</button>`).join('');
}
function nextTab(b) {
  let n = null;
  if (mode !== 1 && state === 'build' && order) {
    if (b.layers.length < order.layers.length) n = 'layers'; else if (!b.frost) n = 'frost'; else if (TOPS.some(k => b.tops[k] < order.tops[k])) n = 'tops';
  }
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('next', x.dataset.t === n));
}
$('tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; P.sfx.tap(); showTab(b.dataset.t); });
$('items').addEventListener('click', e => {
  const b = e.target.closest('.it'); if (!b) return;
  b.classList.remove('sq'); void b.offsetWidth; b.classList.add('sq');
  if (state === 'build') act(tab, b.dataset.k);
});
function wobble() { const c = $('cakeG').firstChild; if (!c) return; c.classList.remove('wob'); void c.getBBox; requestAnimationFrame(() => c.classList.add('wob')); P.tone(300, .14, { type: 'sine', to: 260, vol: .07 }); }
function act(t, k) {
  const b = built(), go = () => setTimeout(() => state === 'build' && t === tab && showTab(t === 'layers' ? 'frost' : 'tops'), 650);
  if (t === 'layers') {
    if (b.layers.length >= 3) return wobble();
    acts.push({ t: 'L', k }); paintCake('L' + b.layers.length);
    const f = 520 + b.layers.length * 120; P.tone(f, .2, { type: 'sine', to: f * .55, vol: .06 }); P.tone(150, .18, { type: 'triangle', to: 90, vol: .18, at: .3 }); setTimeout(() => P.hiss(.1, 500, .05), 300); P.buzz(15);
    if (b.layers.length + 1 === 3 || (mode === 0 && b.layers.length + 1 === order.layers.length)) go();
  } else if (!b.layers.length) {
    wobble(); document.querySelector('.tab[data-t="layers"]').classList.add('next'); return;
  } else if (t === 'frost') {
    if (b.frost === k) return wobble();
    acts.push({ t: 'F', k }); paintCake('F'); P.hiss(.45, 900, .06); P.tone(260, .45, { type: 'sine', to: 520, vol: .05 });
    if (mode === 1 || TOPS.some(x => order.tops[x])) go();
  } else {
    if (b.tops[k] >= CAP[k]) return wobble();
    acts.push({ t: 'T', k }); paintCake('T' + k + b.tops[k]);
    if (k === 'cherry') P.sfx.pop();
    else if (k === 'candle') { P.tone(700 + b.tops.candle * 90, .12, { type: 'sine', to: 1200, vol: .08 }); P.hiss(.22, 4200, .025); }
    else if (k === 'sprinkles') [0, 1, 2, 3, 4, 5].forEach(i => P.tone(1400 + Math.random() * 900, .05, { type: 'sine', vol: .04, at: i * .04 }));
    else [784, 988, 1175, 1568].forEach((f, i) => P.tone(f, .2, { type: 'sine', vol: .07, at: i * .06 }));
  }
  if (mode === 1 && bubState === 'open') schedClose();
}
$('undo').addEventListener('click', () => {
  if (state !== 'build') return;
  if (!acts.length) return wobble();
  acts.pop(); paintCake(); P.tone(520, .14, { type: 'sine', to: 300, vol: .07 }); P.hiss(.12, 1600, .04);
});

// busy days: the bubble closes once you start, tap it to peek again
function schedClose(ms) {
  clearTimeout(closeT);
  closeT = setTimeout(() => {
    if (state !== 'build' || bubState !== 'open') return; paintBubble('closed'); P.hiss(.15, 1800, .04);
    if (!saidRemember) { saidRemember = true; P.say('זוכרים מה הזמנתי?'); }
  }, ms || Math.max(0, bubOpened + 3200 - Date.now()) + 500);
}
function peek() {
  if (state !== 'build' || bubState !== 'closed') return;
  peeks++; P.sfx.pop(); paintBubble('open'); bubOpened = Date.now(); schedClose(2600);
}
$('bub').addEventListener('pointerdown', peek);
$('cust').addEventListener('pointerdown', () => {
  if (state !== 'build') return;
  if (bubState === 'closed') return peek();
  const c = $('cust'); c.classList.remove('giggle'); void c.getBBox(); c.classList.add('giggle'); setTimeout(() => c.classList.remove('giggle'), 450);
  P.tone(660, .1, { type: 'sine', to: 880, vol: .07 }); P.tone(880, .1, { type: 'sine', to: 1100, vol: .07, at: .1 });
});

// ---------- the day ----------
function makeOrder(i) {
  const p = PLAN[mode][i], layers = Array.from({ length: p.l }, () => pick(FL));
  if (p.l > 1 && layers.every(c => c === layers[0])) layers[0] = pick(FL.filter(c => c !== layers[1]));
  const o = blank(); o.layers = layers; o.frost = pick(FR);
  if (p.c) o.tops.candle = rand(...p.c);
  shuffle(['cherry', 'sprinkles', 'star']).slice(0, p.k).forEach(k => { o.tops[k] = k === 'cherry' ? rand(...(p.ch || [1, 2])) : 1; });
  return o;
}
function diff(o, b) {
  for (let i = 0; i < Math.max(o.layers.length, b.layers.length); i++) if (o.layers[i] !== b.layers[i]) return { part: 'L' + Math.min(i, o.layers.length - 1), tab: 'layers' };
  if (o.frost !== b.frost) return { part: 'F', tab: 'frost' };
  for (const k of TOPS) if (o.tops[k] !== b.tops[k]) return { part: o.tops[k] ? 'T' + k : 'F', tab: 'tops', k };
  return null;
}
async function arrive() {
  idx++; state = 'walk'; acts = []; fixes = 0; peeks = 0; cakeT = 0; carry = false; clearTimeout(closeT);
  order = makeOrder(idx);
  const last = served.map(s => s.kind); kind = pick(KINDS.filter(k => !last.slice(-2).includes(k)));
  const hs = unlocked(save.coins), gs = unlocked(save.coins, 'glasses'); hat = hs.length && Math.random() < .65 ? pick(hs) : undefined;
  specs = gs.length && Math.random() < .4 ? pick(gs) : undefined;
  paintCust(); paintCake(); paintBubble('none'); paintDay(); showTab('layers');
  walkDX = 900; placeCust(); placeCake(); $('cust').classList.add('walking');
  [0, 1, 2, 3].forEach(i => P.tone(330 + (i % 2) * 60, .06, { type: 'sine', vol: .04, at: i * .26 }));
  await tween(1100, p => { walkDX = 900 * (1 - p); placeCust(); });
  $('cust').classList.remove('walking');
  await wait(150);
  paintBubble('open'); bubOpened = Date.now(); P.hiss(.2, 2400, .04); P.tone(520, .2, { type: 'sine', to: 780, vol: .06 });
  P.say(mode === 2 ? 'הנה הפתק שלי' : pick(HELLO)); state = 'build'; paintCake();
}
$('bell').addEventListener('click', async () => {
  if (state !== 'build') return;
  const b = built(), bell = $('bell');
  bell.classList.remove('ding'); void bell.offsetWidth; bell.classList.add('ding');
  P.tone(1568, 1, { type: 'sine', vol: .12 }); P.tone(3951, .35, { type: 'sine', vol: .03 });
  if (!b.layers.length) { wobble(); document.querySelector('.tab[data-t="layers"]').classList.add('next'); return; }
  state = 'judge'; clearTimeout(closeT); paintCake();
  await wait(380);
  const d = diff(order, b);
  if (d) return oops(d);
  happy();
});
async function oops(d) {
  fixes++; const c = $('cust'); c.classList.remove('tilt'); void c.getBBox(); c.classList.add('tilt');
  P.tone(392, .22, { type: 'sine', to: 370, vol: .08 }); P.tone(330, .32, { type: 'sine', vol: .08, at: .2 });
  paintBubble('open', d.part); bubOpened = Date.now();
  P.say(mode === 2 ? 'כמעט! תקראו שוב את הפתק' : d.k === 'candle' ? 'בואו נספור את הנרות' : 'כמעט! תסתכלו בבועה');
  showTab(d.tab); document.querySelectorAll('.tab').forEach(x => x.classList.toggle('next', x.dataset.t === d.tab));
  state = 'build'; $('bell').classList.add('ready');
  await wait(1500); c.classList.remove('tilt');
  if (mode === 1) schedClose(2400);
}
async function happy() {
  state = 'leave'; const stars = Math.max(1, 3 - fixes - (mode === 1 ? Math.max(0, peeks - 1) : 0));
  const coins = 1 + (fixes ? 0 : 1) + (mode ? 1 : 0);
  paintCust('happy'); $('cust').classList.add('hop'); paintBubble('none'); $('bell').classList.remove('ready', 'go');
  P.sfx.good(); P.say(pick(YUM)); P.confetti(36); P.buzz(30);
  served[idx] = { kind, hat, specs, stars }; paintDay();
  await tween(650, p => { cakeT = p; placeCake(); }, t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  carry = true;
  for (let i = 0; i < coins; i++) setTimeout(() => flyCoin(), i * 260);
  await wait(1400);
  $('cust').classList.remove('hop'); $('cust').classList.add('walking');
  await tween(1000, p => { walkDX = 1100 * p; placeCust(); placeCake(); }, t => t * t);
  $('cust').classList.remove('walking');
  carry = false; cakeT = 0; acts = []; paintCake(); placeCake();
  if (idx >= DAY - 1) return endDay();
  arrive();
}
function flyCoin() {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); $('fx').appendChild(g);
  g.innerHTML = `<circle r="17" fill="#ffc93c" stroke="#d99a00" stroke-width="4"/><path d="${A.star(0, 1, 10)}" fill="#fff3c4"/>`;
  const x0 = L.cust[0] - 40, y0 = L.top - 150;
  P.tone(988, .08, { type: 'sine', vol: .08 });
  tween(700, p => { const x1 = L.jar[0], y1 = L.top - 100; g.setAttribute('transform', `translate(${x0 + (x1 - x0) * p} ${y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * 140}) scale(${1 - p * .3})`); }, t => t).then(() => {
    g.remove(); save.coins++; dayCoins++; keep(); paintJar(true); P.tone(1319, .25, { type: 'sine', vol: .1 }); P.tone(1760, .3, { type: 'sine', vol: .05, at: .06 });
  });
  setTimeout(() => g.isConnected && g.remove(), 3000);
}
function endDay() {
  state = 'idle'; P.stopMusic();
  const total = served.reduce((a, s) => a + s.stars, 0), rate = total >= 17 ? 3 : total >= 12 ? 2 : 1, rec = total > (save.best[mode] || 0);
  if (rec) save.best[mode] = total; save.days++; keep();
  $('party').innerHTML = served.map((s, i) => A.svg(A.head(s.kind, { mood: 'happy', hat: s.hat, glasses: s.specs }), '40 -50 320 320', `style="--i:${i}"`)).join('');
  $('stars').innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 100 100" style="--i:${i}" class="${i < rate ? '' : 'off'}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`).join('');
  $('sum').innerHTML = `${total} כוכבים ו־${dayCoins} מטבעות לצנצנת${rec ? '<br><b>שיא חדש!</b>' : ''}`;
  const before = prizesAt(coinsAtStart).length, fresh = prizesAt(save.coins).slice(before), pz = fresh[fresh.length - 1];
  $('newhat').classList.toggle('hidden', !pz);
  if (pz) { const [t, k] = pz, who = pick(KINDS); $('newhat').innerHTML = A.svg(A.head(who, { mood: 'happy', [t]: k }), '40 -50 320 320') + `<span>${t === 'hat' ? 'כובע חדש ללקוחות!' : 'משקפיים חדשים ללקוחות!'}</span>`; }
  $('end').classList.remove('hidden'); P.confetti(90); P.sfx.win(); P.say('איזה יום! כל הלקוחות יצאו מרוצים');
  if (pz) setTimeout(() => { if (!$('end').classList.contains('hidden')) P.say(pz[0] === 'hat' ? 'יש כובע חדש!' : 'יש משקפיים חדשים!'); }, 3400);
}
function start(m) {
  P.unlock(); gen++; mode = m; idx = -1; served = []; dayCoins = 0; coinsAtStart = save.coins; saidRemember = false; state = 'idle'; clearTimeout(closeT);
  ['menu', 'end'].forEach(x => $(x).classList.add('hidden')); $('game').classList.remove('hidden');
  layout(); paintJar(); paintDay();
  P.music([0, 4, 7, 4, 9, 7, 4, null, 5, 9, 12, 9, 7, null, 4, 2], { root: 262, beat: 250, vol: .015 });
  P.say('המאפייה פתוחה!');
  wait(900).then(arrive);
}

// ---------- menu ----------
function menu() {
  gen++; state = 'idle'; clearTimeout(closeT); P.stopMusic(); P.hush();
  ['game', 'end'].forEach(x => $(x).classList.add('hidden')); $('menu').classList.remove('hidden');
  const pics = [blank(), blank()];
  pics[0].layers = ['straw']; pics[0].frost = 'cream'; pics[0].tops.cherry = 1;
  pics[1].layers = ['choc', 'van', 'straw']; pics[1].frost = 'pink'; pics[1].tops.candle = 4; pics[1].tops.star = 1;
  const NOTE_PIC = `<g transform="rotate(-5) translate(0 -110)"><rect x="-112" y="-150" width="224" height="300" rx="10" fill="#a85a2c33" transform="translate(0 8)"/><rect x="-112" y="-150" width="224" height="300" rx="10" fill="#fffdf6"/><rect x="-36" y="-166" width="72" height="28" rx="5" fill="#ffc93c"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${-70 + (i % 2) * 34}" y="${-104 + i * 50}" width="${150 - (i % 2) * 34}" height="16" rx="8" fill="#4a1030" opacity=".75"/><circle cx="-90" cy="${-96 + i * 50}" r="11" fill="${i < 3 ? '#2bb3a3' : '#f0dcc6'}"/>`).join('')}</g>`;
  $('modes').innerHTML = ['יום רגיל', 'יום עמוס', 'הזמנות בכתב'].map((name, i) => `<button class="md" data-m="${i}"><svg viewBox="-160 -290 320 360">${i === 2 ? NOTE_PIC : `${STAND}<g transform="translate(0 -8)">${cake(pics[i])}</g>`}</svg><b>${name}</b><small>${save.best[i] ? STAR_ICON + save.best[i] : ''}</small></button>`).join('');
  const got = prizesAt(save.coins).length, sil = s => s.replace(/(fill|stroke)="#[0-9a-fA-F]{6}"/g, '$1="#4a1030"');
  // six at a time: the shelf slides along as the jar fills
  const from = Math.max(0, Math.min(PRIZES.length - 6, got - 3)), show = PRIZES.slice(from, from + 6);
  $('shelf').innerHTML = `<svg class="jar" viewBox="-56 -120 112 126" aria-label="${save.coins} מטבעות">${jarArt(save.coins)}</svg><div class="hats">${show.map(p => `<div class="hat">${save.coins >= p[2] ? `<svg viewBox="${PRIZE_BOX[p[0]]}">${prizeArt(p)}</svg>` : `<svg viewBox="${PRIZE_BOX[p[0]]}"><g opacity=".2">${sil(prizeArt(p))}</g></svg><i>${p[2]}</i>`}</div>`).join('')}</div>`;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('.md'); if (b) start(+b.dataset.m); });
$('again').onclick = () => start(mode); $('home').onclick = menu; $('back').onclick = menu;
document.querySelectorAll('.mute').forEach(P.muteButton);
document.addEventListener('visibilitychange', () => { if (document.hidden) P.hush(); });
menu();
})();
