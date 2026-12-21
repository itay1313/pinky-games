(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, PIC = WordPics, KEY = 'pinky_words_v1', INK = '#4a1030';
const NFC = s => s.normalize('NFC'), strip = s => s.replace(/[\u0591-\u05C7]/g, '');
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = a => a[Math.random() * a.length | 0];

// Words. Chapters 1-2: one tile per letter, each with its own nikud. Chapter 3: the nikud form is what the voice reads, the plain form is what gets spelled.
const RAW = [
  ['dag', 1, 'דָּ ג'], ['yad', 1, 'יָ ד'], ['tsav', 1, 'צָ ב'], ['lev', 1, 'לֵ ב'], ['ner', 1, 'נֵ ר'], ['tof', 1, 'תֹּ ף'], ['ets', 1, 'עֵ ץ'],
  ['tut', 1, 'תּ וּ ת'], ['dov', 1, 'דֹּ ב'], ['pil', 1, 'פִּ י ל'], ['kelev', 1, 'כֶּ לֶ ב'], ['naal', 1, 'נַ עַ ל'], ['sefer', 1, 'סֵ פֶ ר'],
  ['yareach', 1, 'יָ רֵ חַ'], ['perach', 1, 'פֶּ רַ ח'], ['anan', 1, 'עָ נָ ן'], ['keter', 1, 'כֶּ תֶ ר'], ['gezer', 1, 'גֶּ זֶ ר'], ['bayit', 1, 'בַּ יִ ת'],
  ['shemesh', 1, 'שֶׁ מֶ שׁ'], ['kos', 1, 'כּ וֹ ס'], ['til', 1, 'טִ י ל'],
  ['chatul', 2, 'חָ ת וּ ל'], ['arnav', 2, 'אַ רְ נָ ב'], ['arye', 2, 'אַ רְ יֵ ה'], ['shual', 2, 'שׁ וּ עָ ל'], ['panda', 2, 'פַּ נְ דָּ ה'],
  ['kadur', 2, 'כַּ דּ וּ ר'], ['kochav', 2, 'כּ וֹ כָ ב'], ['uga', 2, 'ע וּ גָ ה'], ['balon', 2, 'בַּ לּ וֹ ן'], ['matos', 2, 'מָ ט וֹ ס'],
  ['sira', 2, 'סִ י רָ ה'], ['tapuach', 2, 'תַּ פּ וּ חַ'], ['banana', 2, 'בָּ נָ נָ ה'], ['shaon', 2, 'שָׁ ע וֹ ן'], ['mafteach', 2, 'מַ פְ תֵּ חַ'],
  ['pizza', 2, 'פִּ י צָ ה'], ['beitsa', 2, 'בֵּ י צָ ה'], ['parpar', 2, 'פַּ רְ פַּ ר'], ['tsipor', 2, 'צִ פּ וֹ ר', 'ציפור'], ['kise', 2, 'כִּ סֵּ א', 'כיסא'],
  ['matana', 2, 'מַ תָּ נָ ה'], ['kova', 2, 'כּ וֹ בַ ע'], ['keshet', 2, 'קֶ שֶׁ ת'], ['tapuz', 2, 'תַּ פּ וּ ז'],
  ['mechonit', 3, 'מְכוֹנִית', 'מכונית'], ['rakevet', 3, 'רַכֶּבֶת', 'רכבת'], ['ofanayim', 3, 'אוֹפַנַּיִם', 'אופניים'], ['glida', 3, 'גְּלִידָה', 'גלידה'],
  ['agvaniya', 3, 'עַגְבָנִיָּה', 'עגבנייה'], ['avatiach', 3, 'אֲבַטִּיחַ', 'אבטיח'], ['dvora', 3, 'דְּבוֹרָה', 'דבורה'], ['chilazon', 3, 'חִלָּזוֹן', 'חילזון'],
  ['mitriya', 3, 'מִטְרִיָּה', 'מטרייה'], ['iparon', 3, 'עִפָּרוֹן', 'עיפרון'], ['misparayim', 3, 'מִסְפָּרַיִם', 'מספריים'], ['mishkafayim', 3, 'מִשְׁקָפַיִם', 'משקפיים'],
  ['afifon', 3, 'עֲפִיפוֹן', 'עפיפון'], ['yanshuf', 3, 'יַנְשׁוּף', 'ינשוף'], ['karich', 3, 'כָּרִיךְ', 'כריך'], ['tsfardea', 3, 'צְפַרְדֵּעַ', 'צפרדע'],
  ['limon', 3, 'לִימוֹן', 'לימון'], ['mits', 3, 'מִיץ', 'מיץ'],
];
const WORDS = RAW.map(([id, ch, t, plain]) => { const say = NFC(t.replace(/ /g, '')); return { id, ch, say, tiles: ch < 3 ? t.split(' ').map(NFC) : null, plain: plain || strip(say) }; });
const BY = Object.fromEntries(WORDS.map(w => [w.id, w]));

const NAME = { 'א': 'אָלֶף', 'ב': 'בֵּית', 'ג': 'גִּימֶל', 'ד': 'דָּלֶת', 'ה': 'הֵא', 'ו': 'וָו', 'ז': 'זַיִן', 'ח': 'חֵית', 'ט': 'טֵית', 'י': 'יוֹד', 'כ': 'כַּף', 'ל': 'לָמֶד', 'מ': 'מֵם', 'נ': 'נוּן', 'ס': 'סָמֶךְ', 'ע': 'עַיִן', 'פ': 'פֵּא', 'צ': 'צָדִי', 'ק': 'קוֹף', 'ר': 'רֵישׁ', 'ש': 'שִׁין', 'ת': 'תָּו', 'ך': 'כַף סוֹפִית', 'ם': 'מֵם סוֹפִית', 'ן': 'נוּן סוֹפִית', 'ף': 'פֵא סוֹפִית', 'ץ': 'צָדִי סוֹפִית' };
const SOFT = { 'ב': 'וֵית', 'כ': 'כַף', 'פ': 'פֵא' }; // the same letter without a dagesh
const SAY = { build: 'בונים את המילה מהאותיות', read: 'קוראים את המילה ובוחרים תמונה', rush: 'מהר מהר! כמה מילים תספיקו?', time: 'נגמר הזמן!', record: 'שיא חדש!', well: 'כל הכבוד!', three: 'שלושה כוכבים! מושלם', endFinal: 'בסוף המילה כותבים אות סופית', midFinal: 'אות סופית באה רק בסוף המילה', almost: 'כמעט! נסו שוב' };
Object.keys(NAME).forEach(k => NAME[k] = NFC(NAME[k])); Object.keys(SOFT).forEach(k => SOFT[k] = NFC(SOFT[k]));
const nameOf = (t, nik) => { const b = t[0]; if (nik && SOFT[b] && !t.includes('\u05BC')) return SOFT[b]; return NAME[b]; };

// look-alike letters, and the final forms
const LOOK = { 'ב': 'כ', 'כ': 'ב', 'ד': 'ר', 'ר': 'ד', 'ה': 'ח', 'ח': 'ה', 'ו': 'ז', 'ז': 'ו', 'ס': 'ם', 'ם': 'ס', 'ת': 'ט', 'ט': 'ת', 'ע': 'א', 'א': 'ע', 'נ': 'ג', 'ג': 'נ', 'ן': 'ו', 'י': 'ו', 'צ': 'ע', 'ש': 'ע', 'מ': 'ט', 'ל': 'ך', 'פ': 'כ', 'ק': 'ה', 'ף': 'ך', 'ך': 'ר', 'ץ': 'צ' };
const FIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }, UNFIN = Object.fromEntries(Object.entries(FIN).map(([a, b]) => [b, a]));
const FINALS = 'ךםןףץ', VOWELS = ['\u05B8', '\u05B7', '\u05B4', '\u05B5', '\u05B6'];
function vowelFor(b, from) {
  if (FINALS.includes(b)) return '';
  if (b === 'ו') return rnd(['\u05BC', '\u05B9']);
  let m = from != null ? from.replace(/[\u05C1\u05C2]/g, '') : rnd(VOWELS);
  if (!'בגדכפת'.includes(b)) m = m.replace('\u05BC', '');
  if (/^[\u05BC]?$/.test(m)) m += rnd(VOWELS);
  return (b === 'ש' ? '\u05C1' : '') + m;
}
function decoys(target, lvl, n) {
  const bases = new Set(target.map(t => t[0])), out = [];
  const add = v => { if (out.length < n && !bases.has(v[0]) && !out.some(o => o[0] === v[0])) out.push(NFC(v)); };
  if (lvl === 3) {
    target.forEach((t, i) => { const last = i === target.length - 1; if (last && UNFIN[t]) add(UNFIN[t]); if (!last && FIN[t]) add(FIN[t]); });
    mix(target).forEach(t => LOOK[t] && add(LOOK[t]));
  } else if (lvl === 2) mix(target).forEach(t => { const b = LOOK[t[0]]; if (b && !FINALS.includes(b)) add(b + vowelFor(b, t.slice(1))); });
  for (const b of mix([...'אבגדהזחטילמנסעפקרשת'])) {
    if (lvl === 1 && [...bases].some(x => LOOK[x] === b)) continue;
    add(lvl === 3 ? b : b + vowelFor(b));
  }
  return out;
}

const data = Object.assign({ stars: {}, rush: 0, got: [] }, P.store.get(KEY, {}) || {});
const save = () => P.store.set(KEY, data);
const collect = id => { if (!data.got.includes(id)) { data.got.push(id); save(); } };
const pic = id => `<svg viewBox="0 0 200 200" aria-hidden="true">${PIC[id]}</svg>`;
const starSvg = (on, i = 0) => `<svg viewBox="0 0 100 100" style="--i:${i}" class="${on ? '' : 'off'}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c" stroke="#ffc93c" stroke-width="6" stroke-linejoin="round"/></svg>`;
const SPEAK = '<svg viewBox="0 0 24 24"><path d="M3.5 9v6h4l5 4V5l-5 4h-4Z" fill="currentColor"/><path d="M15.5 9q2 3 0 6M18 6.5q4 5.5 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
$('hear').innerHTML = SPEAK; $('hear2').innerHTML = SPEAK;
const happyBunny = mood => A.svg(A.head('bunny', { glasses: 'round', mood }), '62 -60 276 330');

// letters on the wallpaper
$('wall').innerHTML = [...'אבגדהוזחטיכלמנסעפצקרשתםןץףך'].map((l, i) => `<i style="font-size:${60 + (i * 37) % 110}px;left:${(i * 53) % 100}%;top:${(i * 31) % 100}%;transform:translate(-50%,-50%) rotate(${(i * 47) % 50 - 25}deg)">${l}</i>`).join('');

const CHAPTERS = [
  { c: 1, name: 'מילים קטנות', ill: () => pic('dag') + `<div class="mini"><span><i>${BY.dag.tiles[0]}</i><i>${BY.dag.tiles[1]}</i></span><span><i class="e"></i><i class="e"></i></span></div>` },
  { c: 2, name: 'מילים ארוכות', ill: () => pic('chatul') + `<div class="mini"><span>${BY.chatul.tiles.slice(0, 2).map(t => `<i>${t}</i>`).join('')}</span><span>${BY.chatul.tiles.slice(2).map(t => `<i>${t}</i>`).join('')}</span></div>` },
  { c: 3, name: 'בלי ניקוד', ill: () => pic('mechonit') + `<div class="mini"><span>${[...'מכו'].map(t => `<i>${t}</i>`).join('')}</span><span>${[...'נית'].map(t => `<i>${t}</i>`).join('')}</span></div>` },
  { c: 4, name: 'קוראים ובוחרים', ill: () => `<div class="mini" style="gap:8px"><span class="rw">${BY.tut.say}</span><span class="three">${pic('dag')}${pic('tut').replace('<svg', '<svg class="ok"')}${pic('bayit')}</span></div>` },
];
const CLOCK = '<svg viewBox="0 0 48 48"><circle cx="24" cy="27" r="17" fill="#fff6e6"/><circle cx="24" cy="27" r="17" fill="none" stroke="#4a1030" stroke-width="4"/><path d="M24 27V17M24 27l7 4" stroke="#f0385b" stroke-width="4" stroke-linecap="round"/><path d="M19 5h10M24 5v5" stroke="#4a1030" stroke-width="4" stroke-linecap="round"/></svg>';
const BOOK = '<svg viewBox="0 0 48 48"><path d="M6 10q9-4 18 2v28q-9-6-18-2Z" fill="#d9578a"/><path d="M42 10q-9-4-18 2v28q9-6 18-2Z" fill="#ff8fb8"/><path d="M24 12v28" stroke="#b8406f" stroke-width="3"/><path d="M33 8v14l3-2.5 3 2.5V9" fill="#f0385b"/></svg>';

function show(id) { ['menu', 'game', 'end', 'book'].forEach(s => $(s).classList.toggle('hidden', s !== id)); }
function menu() {
  stopAll(); show('menu');
  $('mbuddy').innerHTML = happyBunny('happy');
  $('blocks').innerHTML = BY.yad.tiles.concat(['!']).slice(0, 2).map((t, i) => `<i style="--i:${i};--r:${i ? 5 : -6}deg">${t}</i>`).join('');
  $('blocks').innerHTML = ['אָ', 'ב', 'ג'].map((t, i) => `<i style="--i:${i};--r:${[-6, 4, -3][i]}deg">${NFC(t)}</i>`).join('');
  $('chs').innerHTML = CHAPTERS.map((c, i) => { const s = data.stars[c.c] || 0; return `<button class="ch paper" style="--i:${i}" data-c="${c.c}" aria-label="${c.name}"><span class="num">${c.c}</span><div class="ill">${c.ill()}</div><b>${c.name}</b><span class="st">${[0, 1, 2].map(j => starSvg(j < s)).join('')}</span></button>`; }).join('');
  $('goRush').innerHTML = `${CLOCK}<span>מרוץ מילים<small>${data.rush ? `השיא: ${data.rush}` : 'דקה אחת, כמה שיותר מילים'}</small></span>`;
  $('goBook').innerHTML = `${BOOK}<span>האוסף שלי<small>${data.got.length} מתוך ${WORDS.length}</small></span>`;
}

// ---------- play ----------
let session = 0, mode, ch, list, wi, word, target, tiles, k, busy, miss, slotMiss, score, timers = [], rushLeft, rushLast, rushTimer, nik;
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
function stopAll() { session++; timers.forEach(clearTimeout); timers = []; clearInterval(rushTimer); rushTimer = null; P.stopMusic(); document.querySelectorAll('.fly,.spark').forEach(e => e.remove()); }
function pick(pool, n) { const has = w => data.got.includes(w.id); return mix([...mix(pool.filter(w => !has(w))), ...mix(pool.filter(has))].slice(0, n)); }

function start(c) {
  P.unlock(); stopAll(); ch = c; mode = c === 4 ? 'read' : c === 'rush' ? 'rush' : 'spell';
  const pool = c === 4 ? WORDS.filter(w => w.ch < 3) : c === 'rush' ? WORDS.filter(w => w.ch >= 2) : WORDS.filter(w => w.ch === c);
  list = c === 'rush' ? mix(pool) : pick(pool, c === 4 ? 8 : 6); wi = 0; miss = 0; score = 0;
  busy = true; target = null; word = null; ['tray', 'slots', 'pic', 'opts'].forEach(x => $(x).innerHTML = '');
  show('game');
  $('stage').classList.toggle('hidden', mode === 'read'); $('read').classList.toggle('hidden', mode !== 'read');
  $('rush').classList.toggle('hidden', mode !== 'rush'); $('prog').classList.toggle('hidden', mode === 'rush');
  $('prog').innerHTML = mode === 'rush' ? '' : list.map(() => '<i></i>').join('');
  $('buddy').innerHTML = happyBunny();
  P.music([0, null, 4, 7, 9, null, 7, 4, 5, null, 9, 12, 7, null, 4, 2], { root: 262, beat: 290, vol: .014 });
  if (mode === 'rush') {
    rushLeft = 60000; rushLast = performance.now(); $('score').lastElementChild.textContent = '0'; $('rush').classList.remove('hurry'); drawTimer();
    rushTimer = setInterval(rushTick, 100); P.say(SAY.rush); later(() => showWord(false), 1600); return;
  }
  mode === 'read' ? showRead(true) : showWord(true);
}
function markProg() { [...$('prog').children].forEach((d, i) => d.classList.toggle('cur', i === wi)); }

function showWord(first) {
  session++; document.querySelectorAll('.fly').forEach(e => e.remove()); word = list[wi % list.length]; nik = mode === 'spell' && ch < 3;
  target = nik ? word.tiles : [...word.plain];
  const lvl = nik ? ch : 3, n = mode === 'rush' ? 3 : lvl === 1 ? 1 : lvl === 2 ? (target.length >= 4 ? 3 : 2) : Math.min(5, 12 - target.length);
  tiles = mix([...target, ...decoys(target, lvl, n)]); k = 0; slotMiss = 0; busy = false;
  $('pic').innerHTML = pic(word.id); $('buddy').innerHTML = happyBunny();
  const card = $('card'); card.classList.remove('in', 'cheer'); void card.offsetWidth; card.classList.add('in');
  $('slots').innerHTML = target.map((_, i) => `<div class="slot${i ? '' : ' next'}"></div>`).join('');
  $('tray').innerHTML = tiles.map((v, i) => `<button class="tile" style="--i:${i}" data-v="${v}" aria-label="${nameOf(v, nik)}"><span>${v}</span></button>`).join('');
  markProg(); fit();
  if (first) { P.say(SAY.build); later(() => sayWord(), 2700); } else later(() => sayWord(), 300);
}
function sayWord() { P.say(word.say); const h = mode === 'read' ? $('hear2') : $('hear'); h.classList.remove('talk'); void h.offsetWidth; h.classList.add('talk'); }

function fit() {
  if ($('game').classList.contains('hidden')) return;
  const R = document.documentElement.style;
  if (mode === 'read') {
    const r = $('read'), W = r.clientWidth, H = r.clientHeight; if (!W || !word) return;
    const len = strip(word.say).length, o = Math.max(80, Math.min(260, (W - 28) / 3.12, H * .5));
    R.setProperty('--o', o + 'px'); R.setProperty('--og', Math.max(10, o * .1) + 'px');
    R.setProperty('--wf', Math.max(40, Math.min(H * .2, 140, (W - 80) / (len * .75 + 1.8))) + 'px'); return;
  }
  const st = $('stage'), W = st.clientWidth, H = st.clientHeight; if (!W || !target) return;
  const land = W > H * 1.15; st.classList.toggle('land', land);
  const n = target.length, m = tiles.length, aw = land ? W * .56 : W - 8;
  const s = Math.min(104, aw / (n * 1.13 + .5), land ? H * .26 : H * .13);
  const rem = land ? H - s * 1.7 - 20 : H - s * 1.7 - 30, share = land ? 1 : .5;
  let best = null; // how many tiles per row gives the biggest tiles
  for (let per = Math.min(m, 7); per >= Math.ceil(m / 3); per--) {
    const rows = Math.ceil(m / per), t = Math.min(96, aw / (per * 1.18 + .1), rem * share / (rows * 1.36));
    if (!best || t > best.t + .5) best = { per, rows, t };
  }
  const { per, rows, t } = best;
  const p = land ? Math.min(W * .38, H * .9) : Math.max(90, Math.min(W * .82, rem - rows * t * 1.36 - 10, 400));
  R.setProperty('--s', s + 'px'); R.setProperty('--t', t + 'px'); R.setProperty('--p', p + 'px'); R.setProperty('--per', per);
  // on a short phone the sums above can run a little past the bottom: shrink the picture, then the tiles, until it all fits
  // (layout boxes, not getBoundingClientRect: the tiles are mid deal animation, moved down by a transform)
  const over = () => { const b = st.clientHeight, top = el => { let y = 0; for (let e = el; e && e !== st; e = e.offsetParent) y += e.offsetTop; return y; }; return Math.max(0, ...[...$('tray').children, ...$('slots').children, $('card')].map(e => top(e) + e.offsetHeight - b)); };
  let pp = p, tt = t, ss = s;
  for (let i = 0; i < 12; i++) {
    const o = over(); if (o < 1) break;
    if (pp > 72) pp = Math.max(72, pp - o - 2); else { tt *= .93; ss *= .95; }
    R.setProperty('--p', pp + 'px'); R.setProperty('--t', tt + 'px'); R.setProperty('--s', ss + 'px');
  }
}
addEventListener('resize', () => fit());

function spark(x, y, n = 10, spread = 110) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#ffc93c', '#fff6e6', '#f0385b', '#2bb3a3'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('div'); s.className = 'spark'; s.style.left = x + 'px'; s.style.top = y + 'px';
    s.innerHTML = `<svg viewBox="0 0 40 40" width="26" height="26"><path d="${A.star(20, 21, 18)}" fill="${cols[i % 4]}"/></svg>`; document.body.appendChild(s);
    const a = i / n * Math.PI * 2 + Math.random() * .5, d = spread * (.6 + Math.random() * .6);
    s.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(${.6 + Math.random() * .7}) rotate(${Math.random() * 300}deg)`, opacity: 0 }], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => s.remove();
  }
}
const NOTES = [0, 2, 4, 5, 7, 9, 11, 12, 14];
// run cb when the animation ends, or after its duration if the page never paints it (hidden tab)
function then(a, ms, cb) { let once = false; const run = session, go = () => { if (!once && run === session) { once = true; cb(); } }; a.onfinish = go; later(go, ms + 120); }
function place(el) {
  if (busy || el.classList.contains('used') || k >= target.length) { el.classList.remove('drag'); el.style.transform = ''; return; }
  const slot = $('slots').children[k], v = el.dataset.v, want = target[k], ok = v === want;
  busy = true; P.sfx.tap();
  const r = el.getBoundingClientRect(), sr = slot.getBoundingClientRect();
  const f = el.cloneNode(true); f.classList.remove('hint', 'drag', 'no'); f.classList.add('fly');
  f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform:none`;
  document.body.appendChild(f); el.classList.add('used'); el.classList.remove('drag'); el.style.transform = '';
  const dx = sr.left + sr.width / 2 - (r.left + r.width / 2), dy = sr.top + sr.height / 2 - (r.top + r.height / 2), sc = sr.width / r.width;
  if (ok) {
    then(f.animate([{ transform: 'none' }, { transform: `translate(${dx * .8}px,${dy * .8 - 26}px) scale(${sc * 1.12}) rotate(-8deg)`, offset: .65 }, { transform: `translate(${dx}px,${dy}px) scale(${sc})` }], { duration: 320, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'forwards' }), 320, () => {
      f.remove(); slot.textContent = v; slot.className = 'slot full';
      P.tone(523 * Math.pow(2, NOTES[Math.min(k, 8)] / 12), .16, { type: 'sine', vol: .12 }); P.hiss(.04, 3200, .05); P.buzz(12);
      spark(sr.left + sr.width / 2, sr.top + sr.height / 2, 5, 50);
      k++; slotMiss = 0; document.querySelectorAll('.tile.hint').forEach(t => t.classList.remove('hint'));
      if (k === target.length) return done();
      $('slots').children[k].classList.add('next'); busy = false;
    });
  } else {
    miss++; slotMiss++;
    then(f.animate([{ transform: 'none' }, { transform: `translate(${dx * .72}px,${dy * .72}px) scale(${sc}) rotate(10deg)`, offset: .4 }, { transform: `translate(${dx * .6}px,${dy * .6 + 8}px) scale(${sc * .95}) rotate(-12deg)`, offset: .55 }, { transform: 'none' }], { duration: 640, easing: 'ease-in-out' }), 640, () => {
      f.remove(); el.classList.remove('used'); el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); busy = false;
    });
    later(() => { slot.animate([{ transform: 'none' }, { transform: 'translateX(-8%) rotate(-5deg)' }, { transform: 'translateX(8%) rotate(5deg)' }, { transform: 'none' }], { duration: 320 }); P.tone(300, .22, { type: 'sine', to: 200, vol: .09 }); }, 250);
    const b = v[0], w = want[0];
    if (UNFIN[w] === b) later(() => P.say(SAY.endFinal), 500);
    else if (FINALS.includes(b) && UNFIN[b] === w) later(() => P.say(SAY.midFinal), 500);
    else if (slotMiss >= 2 || (mode === 'spell' && ch === 1)) {
      const h = [...$('tray').children].find(t => !t.classList.contains('used') && t.dataset.v === want);
      if (h && slotMiss >= 2) h.classList.add('hint');
      if (slotMiss >= 2) later(() => P.say(nameOf(want, nik)), 500);
    }
  }
}
function done() {
  busy = true; const card = $('card'); card.classList.remove('in', 'cheer'); void card.offsetWidth; card.classList.add('cheer');
  $('buddy').innerHTML = happyBunny('happy');
  [...$('slots').children].forEach((s, i) => { s.style.setProperty('--i', i); s.classList.add('wave'); });
  later(() => { sayWord(); P.sfx.good(); }, 150);
  const r = $('pic').getBoundingClientRect(); spark(r.left + r.width / 2, r.top + r.height / 2, 14, r.width * .7); P.buzz(30);
  collect(word.id);
  if (mode === 'rush') { score++; const s = $('score'); s.lastElementChild.textContent = score; s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); wi++; later(() => rushLeft > 0 && showWord(false), 1100); return; }
  fillProg(); wi++; later(() => wi >= list.length ? end() : showWord(false), 2000);
}
function fillProg() { const d = $('prog').children[wi]; if (d) { d.classList.add('on'); d.innerHTML = pic(word.id); } }

// drag or tap a tile
let drag = null;
$('tray').addEventListener('pointerdown', e => {
  const t = e.target.closest('.tile'); if (!t || busy || t.classList.contains('used') || drag) return;
  P.unlock(); drag = { t, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }; try { t.setPointerCapture(e.pointerId); } catch (er) { /* fine */ }
});
$('tray').addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 10) return; drag.moved = true;
  drag.t.classList.add('drag'); drag.t.style.transform = `translate(${dx}px,${dy}px) scale(1.12) rotate(${Math.max(-12, Math.min(12, dx * .04))}deg)`;
});
function lift(e, cancel) {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null;
  if (!d.moved) { if (!cancel) place(d.t); return; }
  const sr = $('slots').getBoundingClientRect(), pr = $('card').getBoundingClientRect(), x = e.clientX, y = e.clientY;
  const near = (r, m) => x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m;
  if (!cancel && (near(sr, 50) || near(pr, 0))) place(d.t); else { d.t.classList.remove('drag'); d.t.style.transform = ''; }
}
$('tray').addEventListener('pointerup', e => lift(e)); $('tray').addEventListener('pointercancel', e => lift(e, true));
$('tray').addEventListener('click', e => { const t = e.target.closest('.tile'); if (t && e.detail === 0) place(t); }); // keyboard
$('tray').addEventListener('contextmenu', e => e.preventDefault());
$('hear').onclick = () => { P.unlock(); if (word) sayWord(); };
$('pic').addEventListener('click', () => word && sayWord());

// ---------- read it ----------
let answered;
function showRead(first) {
  word = list[wi]; busy = false; answered = false;
  const pool = WORDS.filter(w => w.ch < 3 && w.id !== word.id), same = mix(pool.filter(w => w.plain[0] === word.plain[0]));
  const others = []; if (same.length && Math.random() < .7) others.push(same[0]);
  for (const w of mix(pool)) { if (others.length >= 2) break; if (!others.includes(w)) others.push(w); }
  const opts = mix([word, ...others]);
  const wc = $('wcard'); wc.style.animation = 'none'; void wc.offsetWidth; wc.style.animation = '';
  $('wtext').textContent = word.say;
  $('opts').innerHTML = opts.map((o, i) => `<button class="opt" style="--i:${i}" data-id="${o.id}" aria-label="תמונה ${i + 1}">${pic(o.id)}</button>`).join('');
  markProg(); fit();
  if (first) P.say(SAY.read);
}
$('opts').addEventListener('click', e => {
  const o = e.target.closest('.opt'); if (!o || busy || o.disabled) return; P.unlock();
  if (o.dataset.id === word.id) {
    busy = true; o.classList.add('yes'); [...$('opts').children].forEach(x => x !== o && x.classList.add('fade'));
    sayWord(); P.sfx.good(); P.buzz(30); collect(word.id); fillProg();
    const r = o.getBoundingClientRect(); spark(r.left + r.width / 2, r.top + r.height / 2, 14, r.width * .8);
    wi++; later(() => wi >= list.length ? end() : showRead(false), 1900);
  } else {
    miss++; o.disabled = true; o.classList.add('no'); P.tone(300, .22, { type: 'sine', to: 200, vol: .09 }); P.say(SAY.almost);
  }
});
$('hear2').onclick = () => { P.unlock(); if (word) sayWord(); };

// ---------- rush ----------
function drawTimer() { $('tbar').style.transform = `scaleX(${Math.max(0, rushLeft / 60000)})`; }
function rushTick() {
  const now = performance.now(), dt = now - rushLast; rushLast = now;
  if (document.hidden || $('game').classList.contains('hidden')) return;
  const before = Math.ceil(rushLeft / 1000); rushLeft -= Math.min(dt, 1100); drawTimer();
  const after = Math.ceil(rushLeft / 1000);
  if (after <= 10 && after !== before && after > 0) { $('rush').classList.add('hurry'); P.tone(880, .06, { type: 'sine', vol: .06 }); }
  if (rushLeft <= 0) { clearInterval(rushTimer); rushTimer = null; busy = true; P.say(SAY.time); later(end, 1400); }
}

// ---------- end ----------
function end() {
  stopAll(); show('end');
  $('party').innerHTML = mix(['cat', 'bunny', 'lion', 'fox', 'panda', 'elephant']).slice(0, 3).map((k, i) => A.svg(A.draw(k, { mood: 'happy', hat: ['party', 'crown', 'flowers'][i] }), '0 -60 400 485', `style="--i:${i}"`)).join('');
  if (mode === 'rush') {
    const rec = score > (data.rush || 0); if (rec) { data.rush = score; save(); }
    $('etitle').textContent = rec && score ? 'שיא חדש!' : 'נגמר הזמן!'; $('big').classList.remove('hidden'); $('big').textContent = score; $('stars').innerHTML = '';
    $('sum').textContent = score === 1 ? 'מילה אחת' : `${score} מילים` + (rec || !data.rush ? '' : `. השיא: ${data.rush}`);
    if (rec && score) { P.confetti(90); P.sfx.win(); later(() => P.say(SAY.record), 300); } else P.sfx.good();
    return;
  }
  const n = list.length, s = mode === 'read' ? (miss === 0 ? 3 : miss <= 2 ? 2 : 1) : (miss <= 1 ? 3 : miss <= 4 ? 2 : 1);
  data.stars[ch] = Math.max(data.stars[ch] || 0, s); save();
  $('etitle').textContent = 'כל הכבוד!'; $('big').classList.add('hidden');
  $('stars').innerHTML = [0, 1, 2].map(i => starSvg(i < s, i)).join('');
  $('sum').textContent = `${data.got.length} מתוך ${WORDS.length} מילים באוסף`;
  P.confetti(80); P.sfx.win(); P.say(s === 3 ? SAY.three : SAY.well);
}

// ---------- collection ----------
function book() {
  stopAll(); show('book'); $('bcount').textContent = `${data.got.length}/${WORDS.length}`;
  $('shelf').innerHTML = [1, 2, 3].map(c => `<h3><i>${c}</i>${CHAPTERS[c - 1].name}</h3><div class="grid">${WORDS.filter(w => w.ch === c).map(w => { const got = data.got.includes(w.id); return `<button class="cell${got ? '' : ' no'}" data-id="${w.id}" ${got ? `aria-label="${w.plain}"` : 'aria-label="עוד לא נאסף"'}>${pic(w.id)}<span>${got ? (c < 3 ? w.say : w.plain) : ''}</span></button>`; }).join('')}</div>`).join('');
}
$('shelf').addEventListener('click', e => {
  const c = e.target.closest('.cell'); if (!c) return; P.unlock();
  if (c.classList.contains('no')) { c.animate([{ transform: 'none' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 300 }); P.sfx.tap(); return; }
  c.classList.remove('boing'); void c.offsetWidth; c.classList.add('boing'); P.say(BY[c.dataset.id].say);
});

$('chs').addEventListener('click', e => { const b = e.target.closest('.ch'); if (b) start(+b.dataset.c); });
$('goRush').onclick = () => start('rush'); $('goBook').onclick = () => { P.unlock(); book(); };
$('again').onclick = () => start(ch); $('home').onclick = menu; $('back').onclick = menu; $('bback').onclick = menu;
document.addEventListener('visibilitychange', () => { if (!document.hidden) rushLast = performance.now(); });
document.querySelectorAll('.mute').forEach(P.muteButton); menu();
})();
