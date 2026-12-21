(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_spelling_v1';

// word | nikud (how the voice reads it) | a few words of context | accepted variants
const W = s => s.trim().split('\n').map(l => { const [w, n, c, alt] = l.trim().split('|'); return { w, n, c, alt: alt ? alt.split(',') : [] }; });
/*DATA*/
const CH = [
  { name: 'מילים ראשונות', tag: 'כיתה א', glyph: 'אב', col: '#ffc93c', n: 8, first: true, words: W(`
    אבא|אַבָּא|אבא ואמא
    אמא|אִמָּא|אמא שלי
    דג|דָּג|דג שוחה בים
    גן|גַּן|הולכים לגן
    סוס|סוּס|סוס דוהר
    ים|יָם|שוחים בים
    עץ|עֵץ|עץ עם עלים
    בית|בַּיִת|הבית שלי
    ילד|יֶלֶד|ילד קטן
    כלב|כֶּלֶב|כלב נובח
    פרח|פֶּרַח|פרח אדום
    שמש|שֶׁמֶשׁ|שמש חמה
    ספר|סֵפֶר|קוראים ספר
    תפוח|תַּפּוּחַ|תפוח אדום
    חתול|חָתוּל|חתול אומר מיאו`) },
  { name: 'אותיות תאומות', tag: 'ט ת · כ ק · א ע', glyph: 'טת', col: '#2bb3a3', n: 10, words: W(`
    טוב|טוֹב|כמו ילד טוב
    תות|תּוּת|תות אדום ומתוק
    מטבח|מִטְבָּח|מבשלים במטבח
    קוף|קוֹף|קוף אוכל בננה
    כיסא|כִּסֵּא|יושבים על כיסא
    חלון|חַלּוֹן|מסתכלים מהחלון
    כדור|כַּדּוּר|בועטים בכדור
    ענן|עָנָן|ענן לבן בשמיים
    אוזן|אֹזֶן|שומעים עם האוזן
    סבתא|סַבְתָּא|סבתא אופה עוגה
    שמיכה|שְׂמִיכָה|שמיכה חמה
    ברווז|בַּרְוָז|ברווז שוחה באגם
    כוכב|כּוֹכָב|כוכב נוצץ בלילה
    עוגה|עוּגָה|עוגת יום הולדת
    טיול|טִיּוּל|יוצאים לטיול`) },
  { name: 'אותיות סופיות', tag: 'ך ם ן ף ץ', glyph: 'ךם', col: '#ff9a5c', n: 10, words: W(`
    מלך|מֶלֶךְ|מלך עם כתר
    דרך|דֶּרֶךְ|דרך ארוכה
    ארץ|אֶרֶץ|ארץ ישראל
    קיץ|קַיִץ|בקיץ חם
    חץ|חֵץ|חץ וקשת
    כף|כַּף|אוכלים מרק בכף
    חוף|חוֹף|חוף הים
    כנף|כָּנָף|לציפור יש כנף
    שעון|שָׁעוֹן|שעון מתקתק
    עיפרון|עִפָּרוֹן|כותבים בעיפרון
    גשם|גֶּשֶׁם|גשם יורד
    לחם|לֶחֶם|לחם טרי
    מים|מַיִם|שותים מים
    אדום|אָדֹם|אדום כמו תות
    שלום|שָׁלוֹם|שלום, מה שלומך?`) },
  { name: 'הרבה ועוד', tag: 'רבים וסיומות', glyph: 'ים', col: '#ff8fb8', n: 10, words: W(`
    ילדים|יְלָדִים|הילדים משחקים
    בתים|בָּתִּים|הרבה בתים ברחוב
    שולחנות|שֻׁלְחָנוֹת|שולחנות בכיתה
    ציפורים|צִפֳּרִים|ציפורים שרות
    עוגיות|עוּגִיּוֹת|עוגיות שוקולד
    מחברות|מַחְבָּרוֹת|מחברות בתיק
    תלמידים|תַּלְמִידִים|תלמידים בכיתה
    ידיים|יָדַיִם|שוטפים ידיים
    נעליים|נַעֲלַיִם|נועלים נעליים
    ביצים|בֵּיצִים|ביצים בקן
    חלונות|חַלּוֹנוֹת|פותחים חלונות
    שאלות|שְׁאֵלוֹת|שואלים שאלות
    מכתבים|מִכְתָּבִים|מכתבים בתיבת הדואר
    אחותי|אֲחוֹתִי|אחותי הקטנה
    כלבלבים|כְּלַבְלַבִּים|כלבלבים קטנים`) },
  { name: 'אלופי הכתיב', tag: 'רק לאמיצים', glyph: 'אל', col: '#fff6e6', n: 10, words: W(`
    אוטובוס|אוֹטוֹבּוּס|נוסעים באוטובוס
    מחשב|מַחְשֵׁב|משחקים במחשב
    תרנגול|תַּרְנְגוֹל|תרנגול קורא קוקוריקו
    מקרר|מְקָרֵר|החלב במקרר
    שוקולד|שׁוֹקוֹלָד|שוקולד מתוק
    טלוויזיה|טֶלֶוִיזְיָה|רואים טלוויזיה
    התעמלות|הִתְעַמְּלוּת|שיעור התעמלות
    אמבטיה|אַמְבַּטְיָה|מתרחצים באמבטיה
    צפרדע|צְפַרְדֵּעַ|צפרדע קופצת
    ספרייה|סִפְרִיָּה|ספרים בספרייה|ספריה
    הפתעה|הַפְתָּעָה|הפתעה ליום הולדת
    מטרייה|מִטְרִיָּה|מטרייה בגשם|מטריה
    אגרטל|אֲגַרְטָל|פרחים באגרטל
    עכביש|עַכָּבִישׁ|עכביש טווה קורים
    מזוודה|מִזְוָדָה|אורזים מזוודה`) },
];
const SAY = {
  hello: 'תקשיבו למילה ותכתבו אותה במקלדת',
  good: ['נכון!', 'מושלם!', 'איזה כישוף!', 'בדיוק ככה!', 'יפה מאוד!'],
  oops: ['כמעט! תסתכלו על התיקון', 'אופס, הנה התיקון. המילה עוד תחזור'],
  s5: 'חמש ברצף!', s10: 'עשר ברצף!', s15: 'רצף של קוסמים!',
  done: 'השיקוי מוכן!', wiz: 'יש קוסם חדש!',
  bee: 'מרוץ מילים! כמה תספיקו?', time: 'נגמר הזמן!', rec: 'שיא חדש!',
};
/*END*/
CH.forEach((c, i) => c.words.forEach(o => { o.ch = i; o.say = `${o.n}, ${o.c}`; }));
const BEE = CH.length, WIZ = ['cat', 'bunny', 'fox', 'panda', 'elephant', 'lion'];

const S = Object.assign({ stars: {}, m: {}, t: {}, bee: 0, wiz: 'cat', own: ['cat'], best: 0, hi: false }, P.store.get(KEY, {}));
const save = () => P.store.set(KEY, S);
const muted = () => P.store.get('pinky_muted', false);
const pick = a => a[Math.random() * a.length | 0];
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const starSvg = (on, s = '') => `<svg viewBox="0 0 100 100" class="${on ? '' : 'off'}" ${s}><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`;

// ---------- pictures ----------
const WAND = `<g class="wand"><path d="M296 338 L366 226" stroke="#4a1030" stroke-width="13" stroke-linecap="round"/><path d="M352 248 L366 226" stroke="#fff6e6" stroke-width="13" stroke-linecap="round"/><path d="${A.star(370, 218, 26)}" fill="#ffc93c"/></g>`;
const wizard = (k, mood) => A.svg(A.draw(k, { hat: 'wizard', mood }) + WAND, '0 -45 400 470', 'preserveAspectRatio="xMidYMax meet"');
const ING = [
  ['#ffc93c', `<path d="${A.star(0, 0, 26)}" fill="#ffc93c"/>`],
  ['#2bb3a3', '<path d="M0 -28L18 -8L10 26H-10L-18 -8Z" fill="#2bb3a3"/><path d="M0 -28L6 -8L0 26L-6 -8Z" fill="#8fe6da"/>'],
  ['#f0385b', `<path d="${A.heart(0, 2, 18)}" fill="#f0385b"/>`],
  ['#ff8fb8', '<path d="M0 -26Q20 2 14 14A15 15 0 0 1 -14 14Q-20 2 0 -26Z" fill="#ff8fb8"/><circle cx="-5" cy="8" r="4" fill="#fff" opacity=".7"/>'],
  ['#fff6e6', '<path d="M6 -25A26 26 0 1 0 24 12A20 20 0 1 1 6 -25Z" fill="#fff6e6"/>'],
  ['#7cc06a', '<path d="M-20 20Q-22 -18 22 -22Q20 18 -20 20Z" fill="#7cc06a"/><path d="M-17 17L15 -15" stroke="#3f8a3a" stroke-width="3" stroke-linecap="round"/>'],
  ['#f0385b', '<rect x="-7" y="-2" width="14" height="24" rx="6" fill="#fff6e6"/><path d="M-25 4Q-23 -22 0 -22Q23 -22 25 4Z" fill="#f0385b"/><circle cx="-9" cy="-9" r="4" fill="#fff6e6"/><circle cx="9" cy="-6" r="3" fill="#fff6e6"/>'],
  ['#ffb3d1', [0, 72, 144, 216, 288].map(a => `<circle cx="${(15 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(15 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="11" fill="#ffb3d1"/>`).join('') + '<circle r="8" fill="#ffc93c"/>'],
];
// the flask: neck 118..182, round body centred at 150,285 r118 (inside r106)
const FLASK = `<svg viewBox="0 0 300 430" preserveAspectRatio="xMidYMax meet"><defs><clipPath id="inner"><path d="M128 34H172V181A106 106 0 1 1 128 181Z"/></clipPath><clipPath id="liq"><rect id="liqR" x="0" y="400" width="300" height="40"/></clipPath></defs>
  <g class="flame"><path d="M150 430Q124 418 136 396Q142 408 150 396Q158 408 164 396Q176 418 150 430Z" fill="#f0385b"/><path d="M150 428Q138 420 144 408Q150 414 156 408Q162 420 150 428Z" fill="#ffc93c"/></g>
  <path d="M118 30H182V171A118 118 0 1 1 118 171Z" fill="#4f0f27" opacity=".55"/>
  <g clip-path="url(#inner)"><g id="bands"></g><ellipse id="surf" cx="150" cy="400" rx="0" ry="7" fill="#fff6e6" opacity=".45"/>
    <g clip-path="url(#liq)">${[[110, 3.2, 0], [175, 2.6, 1.1], [140, 3.6, 2], [195, 2.9, .5], [125, 3.1, 1.7]].map(([x, d, dl], i) => `<circle class="bub" cx="${x}" cy="${400 + i * 6}" r="${5 + i % 3 * 2}" fill="#fff6e6" opacity=".5" style="--d:${d}s;--dl:${dl}s"/>`).join('')}</g></g>
  <path d="M118 30H182V171A118 118 0 1 1 118 171Z" fill="none" stroke="#fff6e6" stroke-width="8" stroke-linejoin="round"/>
  <path d="M72 250A84 84 0 0 1 104 200" fill="none" stroke="#fff6e6" stroke-width="9" stroke-linecap="round" opacity=".6"/>
  <rect x="106" y="18" width="88" height="20" rx="10" fill="#fff6e6"/>
  <g id="drops"></g></svg>`;
const ICON = {
  speak: '<svg viewBox="0 0 24 24"><path d="M3.5 9.2v5.6h3.8l4.7 4V5.2l-4.7 4H3.5Z" fill="currentColor"/><path d="M15.4 8.8q2.2 3.2 0 6.4M18.2 6.2q4.2 5.8 0 11.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" class="ico" stroke-width="2.6"><path d="M21 6H9l-6 6 6 6h12Z"/><path d="M12.5 9.5l5 5m0-5l-5 5"/></svg>',
  loop: '<svg viewBox="0 0 24 24" class="ico" stroke-width="2.8"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18.5 2.5v4.5H14M5.5 21.5V17H10"/></svg>',
  flame: '<svg viewBox="0 0 24 24"><path d="M12 22c-4.4 0-7-3-7-6.6 0-4.2 3.6-6 4.2-10.4C12.6 7 13 9.6 12.6 11.6c1.4-.6 2.4-2 2.6-3.6 2.4 2.2 3.8 4.6 3.8 7.4C19 19 16.4 22 12 22Z" fill="#f0385b"/><path d="M12 22c-2 0-3.2-1.3-3.2-3 0-2 1.8-3 2.4-5 1.6 1.4 4 2.6 4 5 0 1.7-1.2 3-3.2 3Z" fill="#fff6e6"/></svg>',
  glass: '<svg viewBox="0 0 24 24" class="ico" stroke-width="2.4"><path d="M6 2.5h12M6 21.5h12M7.5 2.5v3q0 4 4.5 6.5 4.5 2.5 4.5 6.5v3M16.5 2.5v3q0 4-4.5 6.5-4.5 2.5-4.5 6.5v3"/></svg>',
  swap: '<svg viewBox="0 0 24 24" class="ico" stroke-width="2.8"><path d="M4 9h14l-4-4M20 15H6l4 4"/></svg>',
};

// shelf bottles, one shape per chapter (120 x 150 box), plus the hourglass for the race
const SHAPES = [
  'M48 12H72V58A44 44 0 1 1 48 58Z',
  'M38 14H82V122A22 22 0 0 1 38 122Z',
  'M30 30H90Q100 30 100 42V132Q100 144 88 144H32Q20 144 20 132V42Q20 30 30 30Z',
  'M48 12H72V56L106 134Q110 144 98 144H22Q10 144 14 134L48 56Z',
  'M50 10H70V48' + 'C112 30 120 86 60 144C0 86 8 30 50 48Z',
  'M24 10H96V20Q96 60 64 77Q96 94 96 134V144H24V134Q24 94 56 77Q24 60 24 20Z',
];
let uid = 0;
function bottle(i, frac, col) {
  const id = 'b' + i + '_' + (uid++);
  const top = i === 2 ? 30 : 14, lvl = 144 - frac * (144 - top - 4), gl = i < BEE ? CH[i].glyph : '';
  const cork = i === 2 ? '<rect x="40" y="16" width="40" height="16" rx="4" fill="#c9733f"/>' : i === BEE ? '<rect x="18" y="4" width="84" height="10" rx="5" fill="#c9733f"/><rect x="18" y="140" width="84" height="10" rx="5" fill="#c9733f"/>' : `<rect x="${i === 4 ? 46 : 44}" y="2" width="${i === 4 ? 28 : 32}" height="14" rx="4" fill="#c9733f"/>`;
  const fill = i === BEE ? `<rect x="0" y="${30 + 40 * (1 - frac)}" width="120" height="${40 * frac}" fill="${col}"/><rect x="0" y="${144 - 50 * frac - 6}" width="120" height="${50 * frac + 6}" fill="${col}"/>` : `<rect x="0" y="${lvl}" width="120" height="${150 - lvl}" fill="${col}"/>`;
  return `<svg viewBox="0 0 120 150"><defs><clipPath id="${id}"><path d="${SHAPES[i]}"/></clipPath></defs><path d="${SHAPES[i]}" fill="#4f0f27"/><path d="${SHAPES[i]}" fill="${col}" opacity=".14"/><g clip-path="url(#${id})">${fill}</g>
    <path d="${SHAPES[i]}" fill="none" stroke="#fff6e6" stroke-width="5" stroke-linejoin="round"/>${cork}
    ${gl ? `<text x="60" y="${i === 0 ? 116 : i === 4 ? 100 : 104}" text-anchor="middle" class="glyph" font-size="44" fill="${frac > .55 && i !== 2 ? '#4a1030' : '#fff6e6'}" direction="rtl">${gl}</text>` : ''}</svg>`;
}

// ---------- menu ----------
function menu() {
  stopAll(); show('menu');
  const mastered = i => CH[i].words.filter(o => S.m[o.w]).length;
  $('shelf').innerHTML = CH.map((c, i) => `<button class="bottle" data-c="${i}" aria-label="${c.name}">${bottle(i, mastered(i) / c.words.length, c.col)}<i class="plank"></i><b>${c.name}</b><span class="ss">${[0, 1, 2].map(k => starSvg(k < (S.stars[i] || 0))).join('')}</span></button>`).join('') +
    `<button class="bottle bee" data-c="${BEE}" aria-label="מרוץ מילים">${bottle(BEE, Math.min(1, S.bee / 20), '#ffc93c')}<i class="plank"></i><b>מרוץ מילים</b><span class="rec">${S.bee ? 'שיא ' + S.bee : ''}</span></button>`;
  paintHero();
  P.music([0, 4, 7, 11, 12, null, 7, null, 9, 7, 4, null, 2, 4, 7, null], { root: 294, beat: 300, vol: .014 });
}
function paintHero(pop) {
  const h = $('heroWiz'); h.innerHTML = wizard(S.wiz, 'happy') + (S.own.length > 1 ? `<span class="swap">${ICON.swap}</span><span class="cnt">${S.own.length}/6</span>` : '');
  if (pop) { h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); }
}
$('heroWiz').onclick = () => { if (S.own.length < 2) { P.sfx.pop(); return; } S.wiz = S.own[(S.own.indexOf(S.wiz) + 1) % S.own.length]; save(); paintHero(true); P.sfx.pop(); };
$('shelf').addEventListener('click', e => { const b = e.target.closest('.bottle'); if (!b) return; P.sfx.tap(); start(+b.dataset.c); });

// ---------- keyboard ----------
const ROWS = [['ק', 'ר', 'א', 'ט', 'ו', 'ן', 'ם', 'פ', 'del'], ['ש', 'ד', 'ג', 'כ', 'ע', 'י', 'ח', 'ל', 'ך', 'ף'], ['ז', 'ס', 'ב', 'ה', 'נ', 'מ', 'צ', 'ת', 'ץ']];
$('kb').innerHTML = ROWS.map(r => `<div class="row">${r.map(k => k === 'del' ? `<button class="key wide" data-k="del" aria-label="מחיקה">${ICON.back}</button>` : `<button class="key" data-k="${k}">${k}</button>`).join('')}</div>`).join('');
const keyEl = k => $('kb').querySelector(`[data-k="${k}"]`);
function hit(k) { const el = keyEl(k); if (!el) return; el.classList.add('hit'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('hit'), 140); }
$('kb').addEventListener('pointerdown', e => { const b = e.target.closest('.key'); if (!b) return; e.preventDefault(); P.unlock(); press(b.dataset.k); });
// physical keyboard: Hebrew layout, or the same keys on an English layout
const CODE = { KeyE: 'ק', KeyR: 'ר', KeyT: 'א', KeyY: 'ט', KeyU: 'ו', KeyI: 'ן', KeyO: 'ם', KeyP: 'פ', KeyA: 'ש', KeyS: 'ד', KeyD: 'ג', KeyF: 'כ', KeyG: 'ע', KeyH: 'י', KeyJ: 'ח', KeyK: 'ל', KeyL: 'ך', Semicolon: 'ף', KeyZ: 'ז', KeyX: 'ס', KeyC: 'ב', KeyV: 'ה', KeyB: 'נ', KeyN: 'מ', KeyM: 'צ', Comma: 'ת', Period: 'ץ' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || $('game').classList.contains('hidden')) return;
  if (e.key === 'Enter') { if (!$('go').classList.contains('hidden')) { e.preventDefault(); cont(); } else if (phase === 'type') { e.preventDefault(); check(); } return; }
  if (phase !== 'type') return;
  let k = /^[\u05d0-\u05ea]$/.test(e.key) ? e.key : CODE[e.code];
  if (e.key === 'Backspace') k = 'del';
  if (e.code === 'Space') { e.preventDefault(); sayWord(); return; }
  if (!k) return; e.preventDefault(); press(k);
});

// ---------- a round ----------
let mode = 0, queue = [], cur = null, typed = [], phase = 'off', N = 0, solved = 0, firstOk = 0, streak = 0, bestRun = 0, level = 0, timers = [], idleT = 0, beeLeft = 0, beeClock = 0, beeScore = 0, lastTick = 0;
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
function stopAll() { timers.forEach(clearTimeout); timers = []; clearTimeout(idleT); clearInterval(beeClock); phase = 'off'; P.hush(); }
function show(id) { ['menu', 'game', 'end'].forEach(s => $(s).classList.toggle('hidden', s !== id)); }

function start(c) {
  stopAll(); P.stopMusic(); mode = c; show('game');
  solved = firstOk = streak = bestRun = level = 0; typed = [];
  $('wiz').innerHTML = wizard(S.wiz) + '<button id="say" aria-label="להשמיע שוב">' + ICON.speak + '</button>';
  $('say').onclick = () => { P.unlock(); sayWord(); };
  $('flask').innerHTML = FLASK; setLevel(0);
  $('streak').classList.add('hidden'); $('go').classList.add('hidden'); $('kb').classList.remove('dim');
  if (c === BEE) {
    queue = mix(CH.slice(1).flatMap(x => x.words)); N = 0; beeScore = 0; beeLeft = 60; paintScore();
    $('clock').classList.remove('hidden', 'low'); paintClock();
    lastTick = performance.now(); beeClock = setInterval(beeTick, 100);
    P.say(SAY.bee); later(next, 2300);
  } else {
    const ch = CH[c], ws = ch.words;
    // words that tripped the player before come first, then new ones, then the ones already mastered
    const trouble = mix(ws.filter(o => S.t[o.w] && !S.m[o.w])), fresh = mix(ws.filter(o => !S.t[o.w] && !S.m[o.w])), known = mix(ws.filter(o => S.m[o.w]));
    queue = [...trouble, ...fresh, ...known].slice(0, ch.n).map(o => ({ o, back: false })); queue = mix(queue);
    N = queue.length; $('clock').classList.add('hidden');
    $('dots').innerHTML = queue.map(() => `<i style="--c:${ch.col}"></i>`).join('');
    if (!S.hi) { S.hi = true; save(); P.say(SAY.hello); later(next, 2900); } else later(next, 500);
  }
}
function next() {
  if (mode !== BEE && !queue.length) return finish();
  if (mode === BEE && beeLeft <= 0) return finish();
  const q = queue.shift(); if (mode === BEE) queue.push(q);
  cur = mode === BEE ? q : q.o; cur.back = mode === BEE ? false : q.back;
  typed = []; phase = 'type'; paintTiles(); $('note').innerHTML = ''; $('go').classList.add('hidden'); $('kb').classList.remove('dim');
  $('wiz').classList.remove('hop', 'sad'); $('wiz').firstElementChild.classList.remove('smile');
  const old = $('stage-again'); if (old) old.remove();
  if (cur.back) $('wiz').insertAdjacentHTML('beforeend', `<span class="again" id="stage-again">${ICON.loop}שוב</span>`);
  sayWord(); idle();
}
function sayWord() {
  if (!cur || phase === 'off') return; const b = $('say');
  b.classList.remove('talk'); void b.offsetWidth; b.classList.add('talk');
  if (muted()) { // no sound: flash the word instead, like a teacher holding up a card
    if (b.querySelector('.peek')) return;
    b.insertAdjacentHTML('beforeend', `<span class="peek">${mode < BEE && CH[mode].first ? cur.n : cur.w}</span>`); later(() => { const p = b.querySelector('.peek'); if (p) p.remove(); }, 1400);
  } else P.say(cur.say);
}
function paintTiles(res) {
  const t = $('tiles'), first = mode < BEE && CH[mode].first;
  if (res) { t.innerHTML = res; return; }
  let h = typed.map(k => `<span class="tile"><span>${k}</span></span>`).join('');
  if (first) for (let i = typed.length; i < cur.w.length; i++) h += `<span class="tile slot${i === typed.length ? ' now' : ''}"></span>`;
  if (!first || typed.length >= cur.w.length) h += '<span class="tile caret"></span>';
  t.innerHTML = h;
  const c = $('check'); c.disabled = !typed.length; c.classList.toggle('ready', first ? typed.length >= cur.w.length : typed.length >= cur.w.length && !c.disabled);
}
function press(k) {
  if (phase !== 'type') return; hit(k); idle();
  if (k === 'del') { if (!typed.length) return; typed.pop(); P.tone(300, .07, { type: 'sine', to: 220, vol: .08 }); }
  else { if (typed.length >= cur.w.length + 3) { P.tone(200, .1, { type: 'sine', vol: .06 }); return; } typed.push(k); P.tone(520 + typed.length * 40, .07, { type: 'sine', vol: .08 }); P.hiss(.03, 3200, .02); }
  paintTiles();
}
$('check').onclick = () => { P.unlock(); check(); };

// align what was typed with the word (edit distance), so a missing ו shows as missing, not as six wrong letters
function diff(a, b) {
  const n = a.length, m = b.length, d = [...Array(n + 1)].map((_, i) => [...Array(m + 1)].map((_, j) => i ? (j ? 0 : i) : j));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
  const ops = []; let i = n, j = m;
  while (i || j) {
    if (i && j && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) { ops.unshift(a[i - 1] === b[j - 1] ? { op: 'ok', t: a[i - 1] } : { op: 'sub', t: a[i - 1], c: b[j - 1], j: j - 1 }); i--; j--; }
    else if (j && d[i][j] === d[i][j - 1] + 1) { ops.unshift({ op: 'ins', c: b[j - 1], j: j - 1 }); j--; }
    else { ops.unshift({ op: 'del', t: a[i - 1] }); i--; }
  }
  return ops;
}
const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const TWINS = ['טת', 'כק', 'חכ', 'חך', 'אע', 'סש', 'בו', 'סשׂ'];
const L = c => `<b>${c}</b>`;
function hint(ops, w) {
  const e = ops.find(o => o.op !== 'ok'); if (!e) return '';
  if (e.op === 'sub') {
    const { t, c } = e;
    if (FIN[c] === t) return `בסוף מילה כותבים ${L(c)}, אות סופית`;
    if (FIN[t] === c) return `${L(t)} סופית באה רק בסוף מילה. כאן כותבים ${L(c)}`;
    if (TWINS.some(p => p.includes(t) && p.includes(c))) {
      if (c === 'ש' && t === 'ס') return `כאן זו ${L('שׂ')}: ש שנשמעת כמו ס`;
      if (c === 'ב' && t === 'ו') return `כאן זו ${L('ב')} בלי דגש, שנשמעת כמו ו`;
      if (c === 'ו' && t === 'ב') return `כאן הצליל ו נכתב באות ${L('ו')}`;
      return `${t} או ${c}? נשמעות אותו דבר. במילה הזאת כותבים ${L(c)}`;
    }
    return `כאן כותבים ${L(c)}, לא ${t}`;
  }
  if (e.op === 'ins') {
    const { c, j } = e;
    if (c === 'ו' && (w[j - 1] === 'ו' || w[j + 1] === 'ו')) return `ו שנשמעת וְ באמצע מילה כותבים פעמיים: ${L('וו')}`;
    if (c === 'י' && (w[j - 1] === 'י' || w[j + 1] === 'י')) return `י שנשמעת יְ באמצע מילה כותבים פעמיים: ${L('יי')}`;
    if (c === 'ו') return `חסרה ${L('ו')}. הצלילים אוֹ ואוּ נכתבים עם ו`;
    if (c === 'י') return `חסרה ${L('י')}. הצליל אִי נכתב עם י`;
    if (j === w.length - 1 && 'אהע'.includes(c)) return `בסוף המילה יש ${L(c)}, גם אם כמעט לא שומעים אותה`;
    if ('אע'.includes(c)) return `חסרה ${L(c)}. היא שקטה, אבל היא שם`;
    return `חסרה כאן ${L(c)}`;
  }
  return `האות ${L(e.t)} מיותרת כאן`;
}

function check() {
  if (phase !== 'type' || !typed.length) return;
  phase = 'check'; clearTimeout(idleT); glow(null); P.hush();
  const t = typed.join(''), ok = t === cur.w || cur.alt.includes(t), ops = ok ? typed.map(x => ({ op: 'ok', t: x })) : diff(typed, [...cur.w]);
  paintTiles(ops.map((o, i) => `<span class="tile" style="--i:${i}"><span>${o.op === 'ins' ? o.c : o.t}</span></span>`).join(''));
  $('check').disabled = true; $('check').classList.remove('ready');
  const els = [...$('tiles').children], step = mode === BEE ? 70 : 120;
  els.forEach((el, i) => later(() => {
    const o = ops[i]; el.classList.add('flip');
    later(() => {
      el.classList.add(o.op === 'ok' ? 'ok' : o.op === 'sub' ? 'bad' : o.op === 'del' ? 'extra' : 'miss');
      if (o.op === 'sub') el.insertAdjacentHTML('beforeend', `<b class="fix">${o.c}</b>`);
      if (o.op === 'ok') P.tone(560 + i * 50, .09, { type: 'sine', vol: .07 }); else P.tone(300, .12, { type: 'triangle', to: 260, vol: .07 });
    }, 150);
  }, i * step));
  later(() => ok ? good() : bad(ops), els.length * step + 320);
}
function good() {
  phase = 'good'; const ch = mode < BEE ? CH[mode] : null;
  [...$('tiles').children].forEach(el => el.classList.add('win'));
  P.sfx.good(); P.buzz(18);
  const w = $('wiz'); w.classList.remove('hop'); void w.offsetWidth; w.classList.add('hop'); w.firstElementChild.classList.add('smile');
  streak++; bestRun = Math.max(bestRun, streak); paintStreak();
  if (mode === BEE) { beeScore++; beeLeft += 2; paintClock(true); paintScore(); }
  else {
    if (!cur.back) { firstOk++; S.m[cur.w] = 1; delete S.t[cur.w]; }
    solved++; save();
    const d = $('dots').children[solved - 1]; if (d) d.classList.add('on');
  }
  drop();
  const line = streak === 5 ? SAY.s5 : streak === 10 ? SAY.s10 : streak === 15 ? SAY.s15 : mode === BEE ? null : pick(SAY.good);
  if (line) P.say(line);
  if (ch && ch.first) $('note').innerHTML = `<span class="nik">${cur.n}</span>`;
  later(next, mode === BEE ? 900 : ch && ch.first ? 2200 : 1600);
}
function bad(ops) {
  phase = 'fix'; streak = 0; paintStreak();
  P.sfx.bad(); const w = $('wiz'); w.classList.remove('sad'); void w.offsetWidth; w.classList.add('sad');
  const f = $('flask'); f.classList.remove('slosh'); void f.offsetWidth; f.classList.add('slosh');
  const first = mode < BEE && CH[mode].first;
  $('note').innerHTML = `<span class="nik">${first ? cur.n : cur.w}</span><span class="hint">${hint(ops, cur.w)}</span>`;
  if (mode === BEE) { later(next, 2300); return; }
  if (!cur.back) { S.t[cur.w] = (S.t[cur.w] || 0) + 1; delete S.m[cur.w]; save(); }
  // spaced repetition: the word comes back two words later, and the round ends only once it is right
  queue.splice(Math.min(2, queue.length), 0, { o: cur, back: true });
  P.say(pick(SAY.oops));
  $('kb').classList.add('dim'); later(() => { if (phase === 'fix') $('go').classList.remove('hidden'); }, 500);
}
function cont() { if (phase !== 'fix') return; P.sfx.tap(); phase = 'wait'; $('go').classList.add('hidden'); next(); }
$('go').onclick = cont;

function paintStreak() {
  const s = $('streak'); s.classList.toggle('hidden', streak < 2); s.innerHTML = ICON.flame + streak;
  if (streak >= 2) { s.classList.remove('hot'); void s.offsetWidth; s.classList.add('hot'); }
}
// ch1 only: after a quiet moment the next key glows. A wrong start lights the delete key.
function idle() {
  clearTimeout(idleT); glow(null);
  if (mode >= BEE || !CH[mode].first) return;
  idleT = setTimeout(() => {
    if (phase !== 'type') return; const w = cur.w, ok = typed.every((k, i) => w[i] === k);
    glow(!ok ? 'del' : typed.length < w.length ? w[typed.length] : null);
  }, cur.back ? 3000 : 6000);
}
function glow(k) { $('kb').querySelectorAll('.glow').forEach(e => e.classList.remove('glow')); if (k) { const el = keyEl(k); if (el) el.classList.add('glow'); } }

// ---------- the potion ----------
const BOT = 391, TOP = 110;
function setLevel(n) {
  const total = mode === BEE ? 10 : N || 1, h = (BOT - TOP) / total;
  level = n; const y = BOT - n * h, bands = $('bands');
  if (n === 0) bands.innerHTML = '';
  else { const c = ING[(n - 1) % ING.length][0]; bands.insertAdjacentHTML('beforeend', `<rect class="band" x="0" y="${(y).toFixed(1)}" width="300" height="${(h + 1).toFixed(1)}" fill="${c}"/>`); }
  $('liqR').setAttribute('y', y); $('liqR').setAttribute('height', 440 - y);
  const surf = $('surf'), half = y < 181 ? 22 : Math.sqrt(Math.max(0, 106 * 106 - (y - 285) ** 2));
  surf.setAttribute('cy', y); surf.setAttribute('rx', n ? half : 0);
}
function drop() {
  const g = $('drops'); if (!g) return; const k = level % ING.length;
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = ING[k][1]; g.appendChild(el);
  const total = mode === BEE ? 10 : N, y = BOT - (level + 1) * (BOT - TOP) / total;
  el.animate([{ transform: 'translate(150px,-70px) rotate(-30deg) scale(1.4)' }, { transform: `translate(150px,${y}px) rotate(160deg) scale(.8)` }], { duration: 650, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
  // a timer, not onfinish: the level must rise even if the animation never gets to play
  later(() => {
    el.remove(); P.tone(240, .25, { type: 'sine', to: 520, vol: .1 }); P.hiss(.15, 1400, .05);
    if (mode === BEE && level >= 10) { const f = $('flask'); f.classList.remove('boom'); void f.offsetWidth; f.classList.add('boom'); setLevel(0); }
    setLevel(level + 1);
    for (let i = 0; i < 7; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); s.setAttribute('r', 4 + Math.random() * 5); s.setAttribute('fill', ING[k][0]); g.appendChild(s);
      const dx = (Math.random() - .5) * 120, up = 40 + Math.random() * 60, yy = Math.max(30, y - 10);
      s.animate([{ transform: `translate(150px,${yy}px)` }, { transform: `translate(${150 + dx * .6}px,${yy - up}px)`, offset: .45 }, { transform: `translate(${150 + dx}px,${yy - up * .3}px)`, opacity: 0 }], { duration: 650, easing: 'ease-out', fill: 'forwards' });
      setTimeout(() => s.remove(), 700);
    }
  }, 650);
}

// ---------- the race ----------
const paintScore = () => { $('dots').innerHTML = `<span class="pill score"><svg viewBox="0 0 100 100"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>${beeScore}</span>`; };
function paintClock(plus) {
  const c = $('clock'), s = Math.max(0, Math.ceil(beeLeft));
  c.innerHTML = ICON.glass + s; c.classList.toggle('low', s <= 10);
  if (plus) { c.classList.remove('plus'); void c.offsetWidth; c.classList.add('plus'); }
}
function beeTick() {
  const now = performance.now(), dt = (now - lastTick) / 1000; lastTick = now;
  if (document.hidden || phase !== 'type') return; // the clock only runs while you can type
  const was = Math.ceil(beeLeft); beeLeft -= dt; if (Math.ceil(beeLeft) !== was) { paintClock(); if (beeLeft <= 5 && beeLeft > 0) P.tone(880, .05, { type: 'sine', vol: .05 }); }
  if (beeLeft <= 0) { beeLeft = 0; paintClock(); phase = 'off'; clearInterval(beeClock); clearTimeout(idleT); P.say(SAY.time); later(finish, 1600); }
}

// ---------- the end ----------
function finish() {
  stopAll(); show('end'); const art = $('endArt'), nw = $('newWiz'); nw.classList.add('hidden');
  if (mode === BEE) {
    const rec = beeScore > S.bee; if (rec) { S.bee = beeScore; save(); }
    art.innerHTML = `<span class="j">${wizard(S.wiz, 'happy')}</span>`;
    $('endTitle').textContent = !beeScore ? 'נגמר הזמן!' : beeScore === 1 ? 'מילה אחת!' : `${beeScore} מילים!`;
    $('stars').innerHTML = ''; $('sum').textContent = rec && beeScore ? 'שיא חדש! אף פעם לא כתבתם כל כך מהר' : `השיא שלכם: ${S.bee} · הרצף הכי ארוך: ${bestRun}`;
    if (rec && beeScore) { P.confetti(90); P.sfx.win(); later(() => P.say(SAY.rec), 300); } else P.sfx.good();
  } else {
    const ch = CH[mode], st = firstOk >= N * .9 ? 3 : firstOk >= N * .6 ? 2 : 1;
    S.stars[mode] = Math.max(S.stars[mode] || 0, st); S.best = Math.max(S.best, bestRun);
    let gift = null; if (st >= 2 && !S.own.includes(WIZ[mode + 1])) { gift = WIZ[mode + 1]; S.own.push(gift); S.wiz = gift; }
    save();
    art.innerHTML = `<span class="j">${wizard(S.wiz, 'happy')}</span><span style="animation-delay:.2s" class="j">${bottle(mode, 1, ch.col)}</span>`;
    $('endTitle').textContent = 'השיקוי מוכן!';
    $('stars').innerHTML = [0, 1, 2].map(i => starSvg(i < st, `style="--i:${i}"`)).join('');
    $('sum').textContent = `${firstOk} מתוך ${N} נכתבו נכון כבר בפעם הראשונה` + (bestRun >= 3 ? ` · רצף ${bestRun}` : '');
    if (gift) { nw.innerHTML = A.svg(A.head(gift, { hat: 'wizard', mood: 'happy' }), '40 -50 320 320') + `קוסם חדש הצטרף: ${A.KINDS[gift].name}`; nw.classList.remove('hidden'); }
    P.confetti(80); P.sfx.win(); later(() => P.say(gift ? SAY.wiz : SAY.done), 300);
  }
  P.music([0, 4, 7, 12, 7, 4, 9, null, 5, 9, 12, null, 7, 11, 14, null], { root: 330, beat: 230, vol: .014 });
}
$('again').onclick = () => { P.sfx.tap(); start(mode); };
$('home').onclick = () => { P.sfx.tap(); menu(); };
$('back').onclick = () => { P.sfx.tap(); menu(); };

addEventListener('pointerdown', () => P.unlock(), { once: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) P.hush(); else lastTick = performance.now(); });
document.querySelectorAll('.mute').forEach(P.muteButton);
menu();
})();
