(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, INK = '#4a1030', KEY = 'pinky_letters_v1', NS = 'http://www.w3.org/2000/svg';
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STAR = (cls = '', i = 0) => `<svg viewBox="0 0 100 100" class="${cls}" style="--i:${i}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`;

/* ================= pictures (200 x 200 unless noted) ================= */
const face = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse cx="-19" cy="9" rx="6.5" ry="4" fill="#ff6f91" opacity=".5"/><ellipse cx="19" cy="9" rx="6.5" ry="4" fill="#ff6f91" opacity=".5"/><circle cx="-10" cy="0" r="5" fill="${INK}"/><circle cx="10" cy="0" r="5" fill="${INK}"/><circle cx="-8.4" cy="-1.8" r="1.8" fill="#fff"/><circle cx="11.6" cy="-1.8" r="1.8" fill="#fff"/><path d="M-5.5 7 Q0 12.5 5.5 7" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/></g>`;
const drop = (x, y, s = 1, c = '#4fa8e8') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 C3 -6 10 0 10 6 A10 10 0 0 1 -10 6 C-10 0 -3 -6 0 -14Z" fill="${c}"/>`;
const blob = (cs, r, c) => cs.map(([x, y, k = 1]) => `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${c}"/>`).join('');
const head = (k, o = {}, box = '50 10 300 300') => ({ box, svg: A.head(k, { mood: 'happy', ...o }) });
const PIC = {
  lion: () => head('lion', {}, '52 18 296 296'),
  cat: () => head('cat', {}, '60 14 280 280'),
  fox: () => head('fox', {}, '60 8 280 280'),
  elephant: () => head('elephant', {}, '4 0 392 330'),
  king: () => head('lion', { hat: 'crown' }, '48 0 304 304'),
  banana: () => `<path d="M46 50 C38 120 92 166 162 152 C172 150 172 137 160 136 C104 138 70 106 64 50 C62 38 48 38 46 50Z" fill="#ffd23f"/><path d="M64 50 C70 106 104 138 160 136 C148 147 118 149 96 138 C80 128 66 104 64 50Z" fill="#f2b705"/><path d="M47 52 L44 32 Q52 26 60 33 L63 50Z" fill="#8a6430"/><path d="M160 136 Q173 139 168 150 L161 152Z" fill="#5b3a1a"/>${face(76, 104, .85, -28)}`,
  icecream: () => `<path d="M62 100 L100 188 L138 100Z" fill="#e8a75e"/><path d="M64 104 L128 124 M73 124 L118 145 M82 145 L109 166 M136 104 L73 124 M127 124 L82 145 M118 145 L91 166" stroke="#c47f3a" stroke-width="4" stroke-linecap="round"/>${blob([[100, 92]], 40, '#ff8fb8')}<path d="M58 96 Q60 118 74 112 Q82 124 92 112 Q102 126 112 112 Q122 124 130 110 Q142 118 142 96Z" fill="#ff8fb8"/>${blob([[100, 50]], 30, '#fff0d0')}<path d="M70 56 Q74 72 86 66 Q96 76 104 66 Q114 76 122 64 Q130 70 130 56Z" fill="#fff0d0"/><path d="M100 22 Q104 8 116 4" stroke="#3f9c5a" stroke-width="4" fill="none" stroke-linecap="round"/>${blob([[100, 24]], 11, '#f0385b')}<circle cx="96" cy="20" r="3.5" fill="#fff" opacity=".7"/>${face(100, 94, .8)}<path d="M80 40 l4 -3 M112 34 l4 2 M92 30 l1 -5" stroke="#f0385b" stroke-width="4" stroke-linecap="round"/>`,
  fish: () => `<path d="M138 100 L184 64 Q174 100 184 136Z" fill="#f06a2b"/><path d="M70 66 Q102 34 128 68Z" fill="#f06a2b"/><ellipse cx="92" cy="100" rx="60" ry="42" fill="#ff8f3d"/><path d="M40 112 Q92 150 146 110 Q120 140 92 142 Q60 140 40 112Z" fill="#ffd0a1"/><path d="M110 66 Q124 100 110 134 M128 74 Q138 100 128 126" stroke="#f06a2b" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="62" cy="90" r="12" fill="#fff"/><circle cx="59" cy="90" r="6.5" fill="${INK}"/><circle cx="57" cy="87" r="2.2" fill="#fff"/><path d="M38 108 Q46 116 54 110" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="70" cy="108" rx="6" ry="3.6" fill="#ff6f91" opacity=".55"/><g fill="none" stroke="#4fa8e8" stroke-width="3.5"><circle cx="26" cy="64" r="7"/><circle cx="16" cy="42" r="5"/><circle cx="26" cy="24" r="3.5"/></g>`,
  mountain: () => `<circle cx="150" cy="58" r="24" fill="#ffc93c"/><path d="M8 170 L78 62 L150 170Z" fill="#6f9cc0"/><path d="M58 170 L124 80 L194 170Z" fill="#3f6f93"/><path d="M78 62 L97 91 L88 86 L79 95 L70 86 L60 90Z" fill="#fff"/><path d="M124 80 L141 103 L132 99 L124 108 L115 99 L107 103Z" fill="#fff"/><rect x="0" y="166" width="200" height="16" rx="8" fill="#7cc06a"/>`,
  rose: () => `<path d="M100 104 Q94 150 100 188" stroke="#3f9c5a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M98 152 Q70 130 54 146 Q76 164 98 152Z" fill="#4fb06a"/><path d="M100 132 Q128 114 144 126 Q126 146 100 132Z" fill="#4fb06a"/><path d="M58 66 Q54 30 100 28 Q146 30 142 66 Q140 112 100 114 Q60 112 58 66Z" fill="#f0385b"/><path d="M62 50 Q80 64 100 46 Q120 64 138 50" stroke="#b91c42" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 56 Q120 56 120 74 Q120 92 100 92 Q84 92 84 76 Q84 66 96 66 Q106 66 106 76" fill="none" stroke="#b91c42" stroke-width="6" stroke-linecap="round"/>`,
  caterpillar: () => `${[[168, 122, '#5aa84e'], [140, 112, '#7cc06a'], [112, 120, '#5aa84e'], [84, 112, '#7cc06a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y + 22}" r="5" fill="${INK}"/><circle cx="${x}" cy="${y}" r="23" fill="${c}"/><circle cx="${x - 6}" cy="${y - 8}" r="5" fill="#fff" opacity=".35"/>`).join('')}<path d="M36 76 Q28 52 18 48 M60 74 Q66 50 76 44" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="18" cy="47" r="6" fill="#f0385b"/><circle cx="76" cy="43" r="6" fill="#f0385b"/><circle cx="48" cy="102" r="32" fill="#8fd35f"/>${face(48, 102, .9)}`,
  lamb: () => `<rect x="76" y="140" width="12" height="32" rx="6" fill="${INK}"/><rect x="122" y="140" width="12" height="32" rx="6" fill="${INK}"/>${blob([[78, 92], [106, 78], [136, 90], [148, 118], [124, 140], [92, 140], [68, 120], [106, 110]], 29, '#e8dccd')}${blob([[78, 92], [106, 78], [136, 90], [148, 118], [124, 140], [92, 140], [68, 120], [106, 110]], 26, '#fff')}<ellipse cx="30" cy="96" rx="15" ry="7" transform="rotate(-25 30 96)" fill="#e9b796"/><ellipse cx="80" cy="92" rx="15" ry="7" transform="rotate(25 80 92)" fill="#e9b796"/><ellipse cx="54" cy="106" rx="25" ry="29" fill="#f6d6bd"/>${blob([[44, 80], [56, 76], [66, 82]], 10, '#fff')}${face(54, 108, .82)}`,
  backpack: () => `<path d="M78 50 Q78 22 100 22 Q122 22 122 50" stroke="#b91c42" stroke-width="10" fill="none"/><rect x="46" y="46" width="108" height="136" rx="30" fill="#f0385b"/><path d="M46 84 Q46 46 82 46 H118 Q154 46 154 84 V98 Q100 116 46 98Z" fill="#d62850"/><rect x="92" y="94" width="16" height="22" rx="4" fill="#ffc93c"/><rect x="66" y="124" width="68" height="46" rx="14" fill="#ffc93c"/><path d="M76 136 H124" stroke="#d99a00" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/><rect x="34" y="96" width="14" height="60" rx="7" fill="#b91c42"/><rect x="152" y="96" width="14" height="60" rx="7" fill="#b91c42"/>`,
  ball: () => `<circle cx="100" cy="104" r="72" fill="#fff"/><path d="M100 32 Q56 104 100 176 Q38 162 29 104 Q38 46 100 32Z" fill="#f0385b"/><path d="M100 32 Q144 104 100 176 Q162 162 171 104 Q162 46 100 32Z" fill="#2bb3a3"/><path d="M100 32 Q78 104 100 176 Q122 104 100 32Z" fill="#ffc93c"/><circle cx="100" cy="104" r="72" fill="none" stroke="#e8d9c3" stroke-width="3"/><circle cx="100" cy="36" r="8" fill="#fff"/><ellipse cx="64" cy="66" rx="14" ry="8" transform="rotate(-40 64 66)" fill="#fff" opacity=".55"/>`,
  lemon: () => `<path d="M112 54 Q132 22 162 30 Q144 60 112 54Z" fill="#4fb06a"/><circle cx="24" cy="110" r="11" fill="#ffd60a"/><circle cx="176" cy="110" r="11" fill="#ffd60a"/><ellipse cx="100" cy="110" rx="74" ry="56" fill="#ffe14d"/><path d="M34 126 Q100 184 166 126 Q150 160 100 166 Q50 160 34 126Z" fill="#f5c518"/><ellipse cx="66" cy="82" rx="16" ry="8" transform="rotate(-22 66 82)" fill="#fff" opacity=".55"/>${face(100, 114)}`,
  umbrella: () => `<path d="M100 22 V8" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M20 100 Q24 26 100 20 Q176 26 180 100 Q160 88 140 100 Q120 88 100 100 Q80 88 60 100 Q40 88 20 100Z" fill="#f0385b"/><path d="M100 20 Q70 40 60 100 Q80 88 100 100Z" fill="#ffc93c"/><path d="M100 20 Q170 28 180 100 Q160 88 140 100 Q130 40 100 20Z" fill="#ffc93c"/><path d="M100 100 V164 Q100 182 85 182 Q70 182 70 167" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>${drop(26, 140)}${drop(168, 150, .9)}${drop(176, 38, .7)}${drop(30, 34, .6)}`,
  candle: () => `<circle cx="100" cy="46" r="40" fill="#ffc93c" opacity=".25"/><rect x="74" y="78" width="52" height="96" rx="10" fill="#ff8fb8"/><path d="M80 120 L120 104 M80 146 L120 130 M80 170 L120 154" stroke="#ffb3d1" stroke-width="7" stroke-linecap="round"/><path d="M74 92 Q74 78 88 78 H112 Q126 78 126 92 V100 Q120 108 116 100 Q112 92 108 106 Q104 118 98 104 Q94 96 88 102 Q80 108 74 100Z" fill="#ffd1e3"/><path d="M100 78 V62" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M100 14 Q123 42 117 57 Q111 70 100 70 Q89 70 83 57 Q77 42 100 14Z" fill="#ffc93c"/><path d="M100 36 Q110 52 106 60 Q100 66 94 60 Q90 52 100 36Z" fill="#ff7a3d"/><ellipse cx="100" cy="177" rx="50" ry="11" fill="#d99a00"/>`,
  candy: () => `<path d="M60 100 L16 68 Q6 100 16 132Z" fill="#ffc93c"/><path d="M140 100 L184 68 Q194 100 184 132Z" fill="#ffc93c"/><path d="M28 84 L44 92 M28 116 L44 108 M172 84 L156 92 M172 116 L156 108" stroke="#d99a00" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="100" r="48" fill="#f0385b"/><path d="M100 100 m0 -7 a7 7 0 1 1 -7 7 a15 15 0 1 1 15 15 a24 24 0 1 1 -24 -24 a34 34 0 1 1 34 34" fill="none" stroke="#fff6e6" stroke-width="7" stroke-linecap="round"/><ellipse cx="80" cy="72" rx="10" ry="6" transform="rotate(-35 80 72)" fill="#fff" opacity=".6"/>`,
  cake: () => `<ellipse cx="100" cy="172" rx="82" ry="11" fill="#e3c9a4"/><rect x="36" y="96" width="128" height="74" rx="14" fill="#c9733f"/><rect x="36" y="134" width="128" height="10" fill="#fff0d6"/><path d="M36 112 Q36 92 56 92 H144 Q164 92 164 112 V118 Q156 128 148 118 Q140 108 132 124 Q124 136 116 120 Q108 108 100 122 Q92 134 84 118 Q76 106 68 122 Q60 132 52 118 Q44 108 36 120Z" fill="#ff8fb8"/><rect x="94" y="56" width="12" height="38" rx="4" fill="#2bb3a3"/><path d="M100 30 Q110 44 107 50 Q104 56 100 56 Q96 56 93 50 Q90 44 100 30Z" fill="#ffc93c"/><path d="M58 102 l5 -3 M80 100 l1 -5 M124 100 l5 2 M144 104 l3 -4" stroke="#fff6e6" stroke-width="4" stroke-linecap="round"/>${face(100, 156, .78)}`,
  turtle: () => `<ellipse cx="62" cy="146" rx="14" ry="20" fill="#7cc06a"/><ellipse cx="156" cy="146" rx="14" ry="20" fill="#7cc06a"/><path d="M176 122 L194 130 L176 136Z" fill="#7cc06a"/><circle cx="34" cy="112" r="26" fill="#8fd35f"/><path d="M48 132 Q52 46 114 46 Q176 46 180 132Z" fill="#3f9c5a"/><path d="M98 66 H130 L142 88 L130 110 H98 L86 88Z" fill="#5ab36f"/><path d="M78 76 L86 88 L76 108 H58 Q60 86 72 72Z" fill="#5ab36f"/><path d="M150 72 Q166 86 170 108 H152 L142 88Z" fill="#5ab36f"/><rect x="42" y="124" width="144" height="16" rx="8" fill="#2f7d45"/>${face(32, 110, .78)}`,
  rainbow: () => [['#f0385b', 80], ['#ffc93c', 66], ['#7cc06a', 52], ['#4fa8e8', 38]].map(([c, r]) => `<path d="M${100 - r} 150 A${r} ${r} 0 0 1 ${100 + r} 150" stroke="${c}" stroke-width="15" fill="none"/>`).join('') + [[28, 152], [172, 152]].map(([x, y]) => `<g transform="translate(${x} ${y})">${blob([[-16, 4], [0, -8], [16, 4], [0, 8, 1.1]], 14, '#e3d6c6')}${blob([[-16, 2], [0, -10], [16, 2], [0, 6, 1.1]], 12.5, '#fff')}</g>`).join(''),
  train: () => `<circle cx="60" cy="36" r="12" fill="#e8e0d6"/><circle cx="80" cy="22" r="9" fill="#e8e0d6"/><circle cx="96" cy="12" r="6" fill="#e8e0d6"/><rect x="46" y="60" width="22" height="36" rx="4" fill="${INK}"/><rect x="40" y="52" width="34" height="12" rx="5" fill="${INK}"/><rect x="26" y="92" width="112" height="56" rx="12" fill="#f0385b"/><rect x="98" y="54" width="62" height="94" rx="10" fill="#d62850"/><rect x="110" y="66" width="38" height="30" rx="8" fill="#bfe6ff"/><rect x="92" y="44" width="74" height="14" rx="7" fill="${INK}"/><path d="M28 130 L10 154 H34Z" fill="${INK}"/>${[54, 96, 136].map(x => `<circle cx="${x}" cy="154" r="18" fill="${INK}"/><circle cx="${x}" cy="154" r="6" fill="#ffc93c"/>`).join('')}<rect x="54" y="150" width="82" height="7" rx="3.5" fill="#ffc93c"/>${face(60, 116, .8)}`,
  apple: () => `<path d="M100 56 C70 38 28 52 30 100 C32 152 70 182 100 170 C130 182 168 152 170 100 C172 52 130 38 100 56Z" fill="#f0385b"/><path d="M100 56 Q96 38 106 26" stroke="#7a4a22" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M106 40 Q128 16 154 28 Q134 52 106 40Z" fill="#4fb06a"/><ellipse cx="62" cy="80" rx="14" ry="8" transform="rotate(-40 62 80)" fill="#fff" opacity=".5"/>${face(100, 114)}`,
  rain: () => `${blob([[64, 78], [100, 60], [138, 76]], 32, '#cfe0ee')}<rect x="34" y="74" width="134" height="40" rx="20" fill="#cfe0ee"/>${face(100, 90, .9)}${drop(58, 146)}${drop(100, 158)}${drop(142, 146)}${drop(78, 180, .8)}${drop(122, 182, .8)}`,
  balloon: () => `<path d="M100 146 Q90 160 104 172 Q116 184 100 198" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M92 146 L100 134 L108 146Z" fill="#b91c42"/><ellipse cx="100" cy="80" rx="54" ry="64" fill="#f0385b"/><ellipse cx="74" cy="50" rx="12" ry="20" transform="rotate(28 74 50)" fill="#fff" opacity=".45"/>${face(100, 86)}`,
  spoon: () => `<g transform="rotate(-32 100 100)"><rect x="91" y="88" width="18" height="102" rx="9" fill="#b7c3cf"/><ellipse cx="100" cy="56" rx="34" ry="44" fill="#b7c3cf"/><ellipse cx="100" cy="58" rx="26" ry="35" fill="#dbe3ea"/><ellipse cx="90" cy="44" rx="7" ry="12" fill="#fff" opacity=".7"/></g>`,
  tree: () => `<path d="M88 192 V118 H112 V192Z" fill="#9a6240"/><path d="M100 140 L80 120 M100 150 L122 128" stroke="#9a6240" stroke-width="8" stroke-linecap="round"/>${blob([[100, 74], [60, 100], [140, 100], [100, 118]], 40, '#3f9c5a')}${blob([[100, 70], [62, 96], [138, 96], [100, 112]], 36, '#4fb06a')}${blob([[78, 72], [126, 84], [96, 108], [146, 112], [56, 110]], 7, '#f0385b')}`,
};
const picSVG = (id, cls = 'o') => { const p = PIC[id](); return typeof p === 'string' ? `<svg class="${cls}" viewBox="0 0 200 200">${p}</svg>` : `<svg class="${cls}" viewBox="${p.box}">${p.svg}</svg>`; };

/* ================= letters =================
   Print letters (כתב דפוס) as strokes, in the order and direction a first grade teacher shows them.
   Box: x 0..100 (right is where Hebrew starts), y 0..100 down, body from y 12 to y 90. */
const L = {
  'א': { n: 'אָלֶף', w: 'אַרְיֵה', d: 'אריה', p: 'lion', s: ['M20 12 L80 88', 'M78 12 C78 32 74 46 61 60', 'M40 37 C35 56 29 72 24 88'] },
  'ב': { n: 'בֵּית', w: 'בָּנָנָה', d: 'בננה', p: 'banana', s: ['M18 14 H72 Q80 14 80 22 V88', 'M92 88 H12'] },
  'ג': { n: 'גִּימֶל', w: 'גְּלִידָה', d: 'גלידה', p: 'icecream', s: ['M44 14 H60 Q68 14 68 22 V88', 'M67 58 L38 88'] },
  'ד': { n: 'דָּלֶת', w: 'דָּג', d: 'דג', p: 'fish', s: ['M86 14 H14', 'M75 14 V90'] },
  'ה': { n: 'הֵא', w: 'הַר', d: 'הר', p: 'mountain', s: ['M86 14 H14', 'M78 14 V90', 'M24 40 V90'] },
  'ו': { n: 'וָו', w: 'וֶרֶד', d: 'ורד', p: 'rose', s: ['M40 14 H54 Q60 14 60 20 V90'] },
  'ז': { n: 'זַיִן', w: 'זַחַל', d: 'זחל', p: 'caterpillar', s: ['M72 14 H36', 'M54 14 V90'] },
  'ח': { n: 'חֵית', w: 'חָתוּל', d: 'חתול', p: 'cat', s: ['M80 14 H20', 'M80 14 V90', 'M20 14 V90'] },
  'ט': { n: 'טֵית', w: 'טָלֶה', d: 'טלה', p: 'lamb', s: ['M22 12 V58 C22 80 34 90 52 90 C70 90 80 80 80 60 V30 C80 18 72 14 64 14 C56 14 52 20 52 30'] },
  'י': { n: 'יוֹד', w: 'יַלְקוּט', d: 'ילקוט', p: 'backpack', s: ['M40 14 H54 Q60 14 60 20 V46'] },
  'כ': { n: 'כָּף', w: 'כַּדּוּר', d: 'כדור', p: 'ball', s: ['M16 14 H66 Q82 14 82 30 V74 Q82 90 66 90 H16'] },
  'ל': { n: 'לָמֶד', w: 'לִימוֹן', d: 'לימון', p: 'lemon', s: ['M22 -28 V22 H70 Q80 22 80 32 V44 C80 66 66 80 44 90'] },
  'מ': { n: 'מֵם', w: 'מִטְרִיָּה', d: 'מטריה', p: 'umbrella', s: ['M18 14 L22 90', 'M19 30 L36 14 H70 Q82 14 82 26 V90 H44'] },
  'נ': { n: 'נוּן', w: 'נֵר', d: 'נר', p: 'candle', s: ['M36 14 H56 Q64 14 64 22 V90', 'M78 90 H24'] },
  'ס': { n: 'סָמֶךְ', w: 'סֻכָּרִיָּה', d: 'סוכריה', p: 'candy', s: ['M12 14 H64 C80 14 88 28 88 48 C88 74 72 90 52 90 C32 90 18 76 18 54 C18 36 22 22 32 14'] },
  'ע': { n: 'עַיִן', w: 'עוּגָה', d: 'עוגה', p: 'cake', s: ['M78 14 V56 C78 78 62 88 18 90', 'M26 14 L62 80'] },
  'פ': { n: 'פֵּא', w: 'פִּיל', d: 'פיל', p: 'elephant', s: ['M16 14 H66 Q82 14 82 30 V74 Q82 90 66 90 H16', 'M18 14 V44 H36'] },
  'צ': { n: 'צָדִי', w: 'צָב', d: 'צב', p: 'turtle', s: ['M22 12 L66 76 Q74 90 58 90 H16', 'M80 12 V28 C80 42 70 50 52 52'] },
  'ק': { n: 'קוֹף', w: 'קֶשֶׁת', d: 'קשת', p: 'rainbow', s: ['M16 14 H68 Q82 14 82 28 V90', 'M24 40 V136'] },
  'ר': { n: 'רֵישׁ', w: 'רַכֶּבֶת', d: 'רכבת', p: 'train', s: ['M14 14 H68 Q82 14 82 28 V90'] },
  'ש': { n: 'שִׁין', w: 'שׁוּעָל', d: 'שועל', p: 'fox', s: ['M82 14 V90 H24', 'M50 14 L80 62', 'M16 14 L24 90'] },
  'ת': { n: 'תָּו', w: 'תַּפּוּחַ', d: 'תפוח', p: 'apple', s: ['M80 14 H22', 'M80 14 V90', 'M28 14 V82 Q28 90 20 90 H12'] },
  'ך': { n: 'כָּף סוֹפִית', w: 'מֶלֶךְ', d: 'מלך', p: 'king', fin: 1, s: ['M14 14 H68 Q82 14 82 28 V140'] },
  'ם': { n: 'מֵם סוֹפִית', w: 'גֶּשֶׁם', d: 'גשם', p: 'rain', fin: 1, s: ['M20 14 V90', 'M20 14 H68 Q82 14 82 28 V90 H20'] },
  'ן': { n: 'נוּן סוֹפִית', w: 'בָּלוֹן', d: 'בלון', p: 'balloon', fin: 1, s: ['M40 14 H54 Q60 14 60 20 V140'] },
  'ף': { n: 'פֵּא סוֹפִית', w: 'כַּף', d: 'כף', p: 'spoon', fin: 1, s: ['M14 14 H68 Q82 14 82 28 V140', 'M16 14 V44 H34'] },
  'ץ': { n: 'צָדִי סוֹפִית', w: 'עֵץ', d: 'עץ', p: 'tree', fin: 1, s: ['M22 12 L52 52', 'M80 12 V28 C80 42 70 50 52 52 V140'] },
};
const AB = [...'אבגדהוזחטיכלמנסעפצקרשת'], FIN = [...'ךםןףץ'];
const TEACH = [...'ויזדרהחתבנגכפקלמסטעצאש'];
const line = ch => L[ch].fin ? `${L[ch].n}, בְּסוֹף הַמִּלָּה ${L[ch].w}` : `${L[ch].n} שֶׁל ${L[ch].w}`;
// the word in plain letters, with the letter we learn picked out
const wordHTML = ch => { const w = L[ch].d; return L[ch].fin ? `${w.slice(0, -1)}<u>${w.slice(-1)}</u>` : `<u>${w[0]}</u>${w.slice(1)}`; };
const SAY = { start: 'מתחילים מהנקודה האדומה', slow: 'לאט לאט, על הקו', which: 'באיזו אות זה מתחיל?', full: 'האלבום מלא! יש אותיות חדשות', rec: 'שיא חדש!', go: 'מוכנים? צאו!', praise: ['יופי!', 'מצוין!', 'כל הכבוד!'], easy: 'נוגעים באות, והגיר כותב', offer: 'קשה? לוחצים על היד, והגיר יעזור' };

/* ---- geometry: sample every stroke once ---- */
const meas = document.createElementNS(NS, 'svg'); meas.setAttribute('style', 'position:absolute;width:0;height:0;visibility:hidden'); document.body.appendChild(meas);
const GEO = {};
function geo(ch) {
  if (GEO[ch]) return GEO[ch];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const s = L[ch].s.map(d => {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); meas.appendChild(p);
    const len = p.getTotalLength(), n = Math.max(2, Math.ceil(len / 1.5)), pts = [];
    for (let i = 0; i <= n; i++) { const q = p.getPointAtLength(len * i / n); pts.push({ x: q.x, y: q.y }); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    p.remove();
    return { d, len, pts };
  });
  const bx = { x0, y0, x1, y1 };
  const vb = { x: Math.min(x0 - 14, -2), y: Math.min(y0 - 14, -2) }; vb.w = Math.max(x1 + 14, 102) - vb.x; vb.h = Math.max(y1 + 14, 102) - vb.y;
  // the eyes sit on the stroke nearest the top third of the letter
  const tx = (x0 + x1) / 2, ty = y0 + (y1 - y0) * .28; let eye = null, bd = 1e9;
  s.forEach(st => st.pts.forEach(q => { const d = Math.hypot(q.x - tx, (q.y - ty) * 1.4); if (d < bd) { bd = d; eye = q; } }));
  return (GEO[ch] = { s, vb, bx, eye });
}
const vbStr = g => `${g.vb.x} ${g.vb.y} ${g.vb.w} ${g.vb.h}`;
function letterSVG(ch, { w = 12, color = '#fff6e6', cls = 'lt' } = {}) {
  const g = geo(ch);
  return `<svg class="${cls}" viewBox="${vbStr(g)}"><g fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${g.s.map(s => `<path d="${s.d}"/>`).join('')}</g></svg>`;
}

/* ================= save data ================= */
const save = Object.assign({ stars: {}, best: {}, run: 0, sound: [0, 0] }, P.store.get(KEY, {}) || {});
const keep = () => P.store.set(KEY, save);
const learned = () => AB.filter(c => save.stars[c]).length;
const finOpen = () => learned() === AB.length;
const route = () => finOpen() ? [...TEACH, ...FIN] : TEACH;
function nextLetter(cur) {
  const r = route(), fresh = r.find(c => !save.stars[c] && c !== cur);
  return fresh || r[(r.indexOf(cur) + 1) % r.length];
}

/* ================= screens ================= */
const SCREENS = ['menu', 'album', 'trace', 'sound', 'end'];
function show(id) { SCREENS.forEach(s => $(s).classList.toggle('hidden', s !== id)); }
document.addEventListener('pointerdown', () => P.unlock(), { once: true });

/* ---- menu ---- */
const STOPWATCH = `<svg viewBox="0 0 120 120"><rect x="50" y="6" width="20" height="12" rx="4" fill="${INK}"/><path d="M92 24 l10 -10" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="68" r="46" fill="#ffc93c"/><circle cx="60" cy="68" r="36" fill="#fff"/><path d="M60 68 V44" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M60 68 L76 76" stroke="#f0385b" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="68" r="5" fill="${INK}"/><path d="M14 54 H2 M12 72 H0 M18 90 H6" stroke="#2bb3a3" stroke-width="6" stroke-linecap="round"/></svg>`;
function menu() {
  show('menu'); P.stopMusic(); tr.stop();
  $('teacher').innerHTML = A.draw('panda', { glasses: 'round', mood: 'happy' });
  const traceArt = `<svg viewBox="-8 -8 150 120"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#c9b9a6" stroke-width="3.5" stroke-dasharray="0 7">${L['א'].s.map(d => `<path d="${d}"/>`).join('')}</g><path d="${L['א'].s[0]}" stroke="#f0385b" stroke-width="11"/></g><circle cx="78" cy="12" r="7" fill="#ffc93c"/><g transform="translate(112 50) rotate(32)"><rect x="-8" y="-34" width="16" height="62" rx="5" fill="#ffc93c"/><rect x="-8" y="16" width="16" height="12" rx="4" fill="#fff6e6"/><rect x="-8" y="-34" width="16" height="16" rx="5" fill="#d99a00"/></g></svg>`;
  const soundArt = `<svg viewBox="0 0 170 120"><g transform="translate(64 10) scale(.5)">${PIC.apple()}</g><rect x="0" y="40" width="58" height="58" rx="14" fill="#24453d"/><g transform="translate(5 45) scale(.48)">${letterSVG('ת', { w: 12 }).replace(/<svg[^>]*>|<\/svg>/g, '')}</g><path d="M150 50 q10 12 0 24 M158 40 q18 22 0 44" stroke="#2bb3a3" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
  const n = learned(), sb = save.sound;
  $('modes').innerHTML =
    `<button class="mode" data-m="album" style="--i:0"><span class="art">${traceArt}</span><span class="tx"><b>כותבים אותיות</b><small>${n ? `${n} מתוך 22 באלבום` : 'מתחילים מהנקודה'}</small></span></button>` +
    `<div class="mode" role="button" tabindex="0" data-m="sound" style="--i:1"><span class="art">${soundArt}</span><span class="tx"><b>הצליל הראשון</b><small>${sb[0] || sb[1] ? `שיא: ${Math.max(sb[0], sb[1])} מתוך 8` : 'שומעים ובוחרים אות'}</small></span><button class="chip" data-m="hard" aria-label="הצליל הראשון, רמה קשה">קשה</button></div>` +
    `<button class="mode" data-m="speed" style="--i:2"><span class="art">${STOPWATCH}</span><span class="tx"><b>מרוץ כתיבה</b><small>${save.run ? `שיא: ${fmt(save.run)} שניות` : 'חמש אותיות מהר'}</small></span></button>`;
  doodles();
}
function doodles() {
  const spots = [['ב', '4%', '8%', 13], ['ש', '84%', '64%', 15], ['ג', '80%', '6%', 10], ['מ', '6%', '70%', 12], ['ל', '46%', '78%', 9]];
  $('doodles').innerHTML = spots.map(([c, x, y, s], i) => `<svg viewBox="${vbStr(geo(c))}" style="left:${x};top:${y};width:${s}vmin;--i:${i}"><g fill="none" stroke="#fff6e6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${L[c].s.map(d => `<path d="${d}" pathLength="1" style="--i:${i}"/>`).join('')}</g></svg>`).join('');
}
$('modes').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) return; P.unlock(); P.sfx.tap();
  const m = b.dataset.m; if (m === 'album') album(); else if (m === 'sound') sound(false); else if (m === 'hard') sound(true); else speed();
});

/* ---- album ---- */
let flashFull = false;
function album() {
  show('album'); tr.stop();
  P.music([0, null, 4, 7, null, 4, 9, null, 7, null, 4, 2, 0, null, null, null], { root: 330, beat: 300, vol: .013 });
  const open = finOpen(), nx = nextLetter(null), total = [...AB, ...FIN].reduce((t, c) => t + (save.stars[c] || 0), 0);
  $('aStars').innerHTML = `${STAR()}<span>${total}</span>`;
  const tile = (c, i) => {
    const st = save.stars[c] || 0, lock = L[c].fin && !open, r = ((c.charCodeAt(0) * 7) % 7 - 3) * .8;
    return `<button class="tile ${st ? 'got' : lock ? 'lock' : 'blank'}${L[c].fin ? ' fin' : ''}${!lock && c === nx ? ' next' : ''}" data-c="${c}" style="--i:${i};--r:${r}deg" aria-label="${L[c].n}"${lock ? ' disabled' : ''}>` +
      letterSVG(c, { w: st ? 11 : 9, color: st ? INK : '#fff6e6' }) +
      (st ? picSVG(L[c].p, 'obj') + `<span class="st">${[0, 1, 2].map(k => STAR(k < st ? '' : 'off')).join('')}</span>` : '') +
      (lock ? `<svg class="lk" viewBox="0 0 24 24" class="ico"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>` : '') + '</button>';
  };
  $('grid').innerHTML = [...AB, ...FIN].map(tile).join('');
  fitAlbum();
  if (flashFull) { flashFull = false; P.confetti(90); P.sfx.win(); setTimeout(() => P.say(SAY.full), 300); }
}
function fitAlbum() {
  const g = $('grid'), n = 27, w = g.clientWidth, h = g.clientHeight; if (!w) return;
  const gap = Math.max(8, Math.min(w, h) * .022); let top = [0, 6];
  for (let c = 3; c <= 14; c++) { const r = Math.ceil(n / c), s = Math.min((w - gap * (c - 1)) / c, (h - gap * (r - 1)) / r, 150); if (s > top[0]) top = [s, c]; }
  g.style.cssText = `--w:${top[0]}px;--gap:${gap}px;grid-template-columns:repeat(${top[1]},${top[0]}px)`;
}
$('grid').addEventListener('click', e => { const t = e.target.closest('.tile'); if (!t || t.disabled) return; P.sfx.tap(); learn(t.dataset.c); });
$('aBack').onclick = () => { P.sfx.tap(); menu(); };

/* ================= tracing engine ================= */
const CHALKS = ['#fff6e6', '#ffc93c', '#ff8fb8', '#8fe8d6'];
let chalk = P.store.get('pinky_letters_chalk', 1);
let easy = !!P.store.get('pinky_letters_easy', false), easyTold = false;
const TOL = 11, TOL_OFF = 20, OFF_BUDGET = 14, START_R = 16, AHEAD = 6;
const board = $('board'), cv = $('ink'), cx = cv.getContext('2d');
const scratch = P.loop('bandpass', 1500, .6);
let grain = null;
function grainPattern() { // chalk texture: punch tiny holes in the line
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  for (let i = 0; i < 170; i++) { g.fillStyle = `rgba(0,0,0,${.2 + Math.random() * .5})`; g.beginPath(); g.arc(Math.random() * 64, Math.random() * 64, .4 + Math.random() * .9, 0, 7); g.fill(); }
  return cx.createPattern(c, 'repeat');
}
const tr = {
  T: null, fit: null, comet: null, idle: 0, auto: 0,
  start(ch, mode) {
    const g = geo(ch); cancelAnimationFrame(this.auto); this.auto = 0; $('easy').classList.remove('offer');
    this.T = { ch, g, mode, k: 0, prog: 0, segs: g.s.map(() => []), active: false, carry: false, pid: null, last: null, off: 0, slips: 0, misses: 0, tick: 0, done: false, t0: 0 };
    $('alive').classList.remove('on'); $('alive').innerHTML = ''; cv.classList.remove('gone'); $('sticker').className = 'hidden';
    this.layout(); this.guide(); this.draw(); this.dots();
    if (mode === 'learn') { setTimeout(() => this.T && this.T.ch === ch && this.cometGo(), 700); }
  },
  stop() { this.T = null; cancelAnimationFrame(this.auto); this.auto = 0; cancelAnimationFrame(this.comet); this.comet = null; scratch.set(0); clearTimeout(this.idle); },
  layout() {
    const T = this.T; if (!T) return; const r = board.getBoundingClientRect(), dpr = Math.min(2.5, devicePixelRatio || 1), vb = T.g.vb;
    const s = Math.min(r.width / vb.w, r.height / vb.h), ox = (r.width - vb.w * s) / 2 - vb.x * s, oy = (r.height - vb.h * s) / 2 - vb.y * s;
    this.fit = { s, ox, oy, r, dpr }; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    ['guide', 'mark', 'alive'].forEach(id => { $(id).setAttribute('viewBox', vbStr(T.g)); });
    grain = grainPattern();
  },
  toL(e) { const f = this.fit, r = board.getBoundingClientRect(); return { x: (e.clientX - r.left - f.ox) / f.s, y: (e.clientY - r.top - f.oy) / f.s }; },
  // guide: a soft fat ghost, dotted centre lines, the glowing start dot and a small arrow
  guide() {
    const T = this.T, g = T.g;
    const strokes = g.s.map((s, i) => i < T.k ? '' : `<path d="${s.d}" stroke="#fff6e6" stroke-width="${i === T.k ? 3.8 : 3}" stroke-dasharray="0 6.5" opacity="${i === T.k ? .95 : .35}"/>`).join('');
    $('guide').innerHTML = `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#ffffff" stroke-opacity=".08" stroke-width="16">${g.s.map(s => `<path d="${s.d}"/>`).join('')}</g>${strokes}</g>`;
    $('mark').innerHTML = `<path class="arrow" d="M-4 -6 L3 0 L-4 6" fill="none" stroke="#ffc93c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g class="dot"><circle r="10" fill="#ffc93c" opacity=".35"/><circle class="ring" r="7"/><circle r="6.4" fill="#f0385b" stroke="#fff6e6" stroke-width="2.2"/><circle r="1.9" cx="-1.8" cy="-1.8" fill="#fff" opacity=".8"/></g><circle class="comet" r="3.4" fill="#fff6e6" opacity="0"/>` +
      `<g class="pen" opacity="0"><g transform="rotate(-28)"><rect x="-4" y="-30" width="8" height="30" rx="3" fill="${CHALKS[chalk]}" stroke="#0f221d" stroke-opacity=".35" stroke-width="1"/><rect x="-4" y="-30" width="8" height="9" rx="3" fill="#0f221d" opacity=".18"/><rect x="-2.6" y="-27" width="2" height="22" rx="1" fill="#fff" opacity=".45"/></g></g>`;
    this.marker();
  },
  marker() {
    const T = this.T; if (!T || T.k >= T.g.s.length) return; const pts = T.g.s[T.k].pts, p = pts[T.prog], q = pts[Math.min(pts.length - 1, T.prog + 13)], q2 = pts[Math.min(pts.length - 1, T.prog + 15)];
    const dot = $('mark').querySelector('.dot'), ar = $('mark').querySelector('.arrow'); if (!dot) return;
    dot.setAttribute('transform', `translate(${p.x} ${p.y})`); const a = Math.atan2(q2.y - q.y, q2.x - q.x) * 180 / Math.PI;
    ar.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${a || 0})`); ar.style.display = T.prog + 15 < pts.length ? '' : 'none';
    const hide = T.active && !T.carry; dot.style.opacity = hide ? 0 : 1; ar.style.opacity = hide ? 0 : '';
  },
  // a little light runs along the stroke to show the way
  cometGo() {
    const T = this.T; if (!T || T.done || T.active || T.mode !== 'learn' || document.hidden) return; cancelAnimationFrame(this.comet);
    const c = $('mark').querySelector('.comet'), pts = T.g.s[T.k].pts, from = T.prog, dur = Math.max(700, (pts.length - from) * 1.5 * 16), t0 = performance.now(), k = T.k;
    const f = now => { const TT = this.T; if (!TT || TT.k !== k || TT.active) { c && c.setAttribute('opacity', 0); return; } const u = Math.min(1, (now - t0) / dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, p = pts[Math.round(from + (pts.length - 1 - from) * e)];
      c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('opacity', u < .9 ? 1 : (1 - u) * 10); if (u < 1) this.comet = requestAnimationFrame(f); else this.comet = null; };
    this.comet = requestAnimationFrame(f); this.later();
  },
  later() { clearTimeout(this.idle); this.idle = setTimeout(() => this.cometGo(), 4500); },
  dots() {
    const T = this.T; if (T.mode !== 'learn') return;
    $('tMid').innerHTML = `<div class="sdots">${T.g.s.map((_, i) => `<i class="${i < T.k ? 'on' : ''}"></i>`).join('')}</div>`;
  },
  draw() {
    const T = this.T, f = this.fit; if (!T || !f) return; const c = cx, col = CHALKS[chalk];
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(f.dpr * f.s, 0, 0, f.dpr * f.s, f.dpr * f.ox, f.dpr * f.oy); c.lineCap = c.lineJoin = 'round';
    const path = (seg, dx = 0, dy = 0) => { c.beginPath(); c.moveTo(seg[0].x + dx, seg[0].y + dy); if (seg.length === 1) c.lineTo(seg[0].x + dx + .01, seg[0].y + dy); for (let i = 1; i < seg.length; i++) c.lineTo(seg[i].x + dx, seg[i].y + dy); c.stroke(); };
    const segs = T.segs.flat().filter(s => s.length);
    c.strokeStyle = '#0f221d66'; c.lineWidth = 12; segs.forEach(s => path(s, .8, 1.6));
    c.strokeStyle = col; c.lineWidth = 11.5; segs.forEach(s => path(s));
    c.strokeStyle = '#ffffff'; c.globalAlpha = .45; c.lineWidth = 3.6; segs.forEach(s => path(s, -2, -2)); c.globalAlpha = 1;
    if (grain) { c.save(); c.setTransform(f.dpr, 0, 0, f.dpr, 0, 0); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .3; c.fillStyle = grain; c.fillRect(0, 0, cv.width, cv.height); c.restore(); }
  },
  down(e) {
    const T = this.T; if (!T || T.done || T.k >= T.g.s.length || (T.pid !== null && T.pid !== e.pointerId)) return;
    if (T.mode === 'speed' && !T.t0) return;
    if (easy && T.mode === 'learn') { if (!this.auto) this.autoStroke(); return; }
    const p = this.toL(e), S = T.g.s[T.k];
    // the dot, or any bit of this stroke already drawn (a child who goes back to the very start is right too)
    let j = -1, bd = START_R; for (let i = T.prog; i >= 0; i--) { const d = Math.hypot(p.x - S.pts[i].x, p.y - S.pts[i].y); if (d <= bd) { bd = d; j = i; } if (i < T.prog - 14) break; }
    if (j >= 0) {
      if (j < T.prog) { T.prog = j; T.tick = Math.floor(j / (S.pts.length - 1) * 7); }
      T.active = true; T.carry = false; T.pid = e.pointerId; T.last = p; T.off = 0; T.cur = [p]; T.seg0 = T.prog; T.travel = 0; T.back = 0; T.pq = p; T.segs[T.k].push(T.cur);
      try { board.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
      P.tone(520, .06, { type: 'sine', vol: .06 }); clearTimeout(this.idle); this.marker(); this.draw();
    } else {
      T.misses++; const d = $('mark').querySelector('.dot'); d.classList.remove('no'); void d.getBBox(); d.classList.add('no');
      P.tone(330, .12, { type: 'sine', to: 280, vol: .07 });
      if (T.mode === 'learn' && (T.misses === 2 || T.misses % 5 === 0)) P.say(SAY.start);
      this.cometGo(); this.offer();
    }
  },
  move(e) {
    const T = this.T; if (!T || !T.active || e.pointerId !== T.pid) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (evs.length ? evs : [e]).forEach(ev => this.feed(this.toL(ev)));
    this.marker(); this.draw();
  },
  feed(p) {
    const T = this.T; if (!T || !T.active) return; const a = T.last, dist = Math.hypot(p.x - a.x, p.y - a.y), n = Math.max(1, Math.ceil(dist / 1.2));
    scratch.set(Math.min(.05, dist * .004), 1100 + Math.min(1400, dist * 90));
    for (let i = 1; i <= n && T.active; i++) this.step({ x: a.x + (p.x - a.x) * i / n, y: a.y + (p.y - a.y) * i / n }, dist / n);
    T.last = p;
  },
  step(q, len) {
    const T = this.T;
    if (T.carry) { // finished a stroke without lifting: pick up the next one if the finger reaches its start
      const P0 = T.g.s[T.k].pts[0]; if (Math.hypot(q.x - P0.x, q.y - P0.y) <= START_R * .8) { T.carry = false; T.off = 0; T.cur = [q]; T.segs[T.k].push(T.cur); T.seg0 = 0; T.travel = 0; T.back = 0; T.pq = q; } return;
    }
    const S = T.g.s[T.k], pts = S.pts, gap = S.len / (pts.length - 1), lo = Math.max(0, T.prog - AHEAD), hi = Math.min(pts.length - 1, T.prog + AHEAD);
    let dmin = 1e9, far = -1; // progress follows the point of the line nearest the finger, never jumps ahead of it
    for (let i = lo; i <= hi; i++) { const d = Math.hypot(q.x - pts[i].x, q.y - pts[i].y); if (d < dmin) { dmin = d; far = i; } }
    // scribbling back and forth inside the line is not tracing: the pen has to travel about as far as the progress it makes
    T.travel += len; if (T.travel > (T.prog - T.seg0) * gap * 2 + 18) return this.slip();
    // and it has to move forward along the line, not back and forth
    const ta = pts[Math.max(0, T.prog - 2)], tb = pts[Math.min(pts.length - 1, T.prog + 3)], tl = Math.hypot(tb.x - ta.x, tb.y - ta.y) || 1;
    const along = ((q.x - T.pq.x) * (tb.x - ta.x) + (q.y - T.pq.y) * (tb.y - ta.y)) / tl; T.pq = q;
    T.back = along < 0 ? T.back - along : Math.max(0, T.back - along * .5); if (T.back > (S.len >= 100 ? 10 : 8)) return this.slip();
    if (dmin <= TOL) {
      T.off = Math.max(0, T.off - len * .5); T.cur.push(q);
      if (far > T.prog) { T.prog = far; const tk = Math.floor(T.prog / (pts.length - 1) * 7); if (tk > T.tick) { T.tick = tk; P.tone(523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][tk] / 12), .1, { type: 'sine', vol: .05 }); } }
      // a short stroke ends when the finger lifts at the end: a scribble that runs on past it is not a trace
      if (T.prog >= pts.length - 3 && S.len >= 100) { if (this.cutCorner()) return this.slip(); this.strokeDone(); }
    } else {
      // short strokes (ו, י, ז) are over in a moment, so they get less room to wander off and cut the corner
      const sh = S.len < 100; T.off += len;
      if (dmin <= (sh ? 15 : TOL_OFF) && T.off <= (sh ? 8 : OFF_BUDGET)) T.cur.push(q); else this.slip();
    }
  },
  // a short stroke counts only if the pen really went the whole way round, not a shortcut across it
  cutCorner() {
    const T = this.T, S = T.g.s[T.k]; if (S.len >= 100) return false;
    return T.travel < (T.prog - T.seg0) * S.len / (S.pts.length - 1) * .88;
  },
  slip() { // went off the line: keep the good part, wiggle the dot, try again from there
    const T = this.T, pts = T.g.s[T.k].pts; T.active = false; T.pid = null; scratch.set(0);
    const near = q => pts.some(p => Math.hypot(q.x - p.x, q.y - p.y) <= TOL), gain = (T.prog - T.seg0) * T.g.s[T.k].len / (pts.length - 1);
    if (gain < 20 || T.g.s[T.k].len < 60) { T.prog = T.seg0; T.tick = Math.floor(T.prog / (pts.length - 1) * 7); T.segs[T.k] = T.segs[T.k].filter(s => s !== T.cur); T.cur = []; } // a short wild try leaves nothing behind, and short strokes are done in one go
    while (T.cur.length && !near(T.cur[T.cur.length - 1])) T.cur.pop();
    T.slips++; P.tone(300, .16, { type: 'sine', to: 220, vol: .08 }); P.buzz(15);
    if (T.mode === 'learn' && (T.slips === 1 || T.slips % 4 === 0)) P.say(SAY.slow);
    const d = $('mark').querySelector('.dot'); this.marker(); this.draw(); d.classList.remove('no'); void d.getBBox(); d.classList.add('no'); this.later(); this.offer();
  },
  // three slips on one letter: the easy button lights up and asks to be pressed
  offer() {
    const T = this.T; if (easy || !T || T.mode !== 'learn' || T.offered || T.slips + T.misses < 3) return;
    T.offered = true; $('easy').classList.add('offer'); setTimeout(() => { if (this.T === T && !easy) P.say(SAY.offer); }, 500);
  },
  // easy mode: one tap, and the chalk writes the next stroke by itself
  autoStroke() {
    const T = this.T; if (!T || T.done || T.k >= T.g.s.length) return; T.used = true; clearTimeout(this.idle); cancelAnimationFrame(this.comet);
    const k = T.k, pts = T.g.s[k].pts, from = T.prog, n = pts.length - 1 - from, dur = Math.min(1500, Math.max(650, n * 20)), t0 = performance.now();
    const pen = $('mark').querySelector('.pen'), comet = $('mark').querySelector('.comet'); comet && comet.setAttribute('opacity', 0);
    T.cur = [pts[from]]; T.segs[k].push(T.cur); T.active = true; T.carry = false; this.marker();
    P.tone(520, .06, { type: 'sine', vol: .06 });
    const f = now => {
      if (this.T !== T) { scratch.set(0); return; }
      const u = Math.min(1, (now - t0) / dur), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, i = from + Math.round(n * e);
      while (T.prog < i) { T.prog++; T.cur.push(pts[T.prog]); }
      const tk = Math.floor(T.prog / (pts.length - 1) * 7); if (tk > T.tick) { T.tick = tk; P.tone(523 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, tk)] / 12), .1, { type: 'sine', vol: .05 }); }
      const p = pts[T.prog]; if (pen) { pen.setAttribute('transform', `translate(${p.x} ${p.y})`); pen.setAttribute('opacity', u < 1 ? 1 : 0); }
      scratch.set(u < 1 ? .035 : 0, 1500); this.draw();
      if (u < 1) { this.auto = requestAnimationFrame(f); return; }
      this.auto = 0; T.active = false; this.strokeDone(true);
    };
    this.auto = requestAnimationFrame(f);
  },
  up(e) {
    const T = this.T; if (!T || e.pointerId !== T.pid) return; scratch.set(0);
    const was = T.active && !T.carry; T.active = false; T.carry = false; T.pid = null;
    const S = T.k < T.g.s.length && T.g.s[T.k], n = S && S.pts.length - 1; // lifting a hair before the end is fine
    if (was && S && (T.prog >= n * .9 || (n - T.prog) * S.len / n <= 6)) { if (this.cutCorner()) { T.active = true; T.pid = e.pointerId; return this.slip(); } this.strokeDone(true); }
    this.marker(); if (!T.done) this.later();
  },
  strokeDone(lifted) {
    const T = this.T, S = T.g.s[T.k], end = S.pts[S.pts.length - 1];
    T.cur && T.cur.push(end); this.burst(end, 5); P.sfx.pop(); P.buzz(10);
    T.k++; T.prog = 0; T.tick = 0; T.off = 0;
    if (T.k >= T.g.s.length) { T.active = false; T.pid = null; scratch.set(0); this.draw(); return this.letterDone(); }
    if (!lifted && T.active) T.carry = true;
    this.guide(); this.dots(); this.draw();
    if (!T.active) setTimeout(() => this.cometGo(), 300);
  },
  burst(p, n) {
    const f = this.fit; for (let i = 0; i < n; i++) {
      const s = document.createElement('div'), a = Math.random() * 6.28, r = 30 + Math.random() * 50; s.className = 'spark';
      s.style.cssText = `left:${f.ox + p.x * f.s}px;top:${f.oy + p.y * f.s}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px;animation-delay:${i * 25}ms`;
      s.innerHTML = `<svg viewBox="0 0 100 100"><path d="${A.star(50, 53, 46)}" fill="${['#ffc93c', '#fff6e6', CHALKS[chalk]][i % 3]}"/></svg>`;
      board.appendChild(s); setTimeout(() => s.remove(), 900 + i * 25);
    }
  },
  // the finished letter wakes up: paint, eyes, a squashy bounce
  alive() {
    const T = this.T, g = T.g, col = CHALKS[chalk], e = g.eye, sw = 13;
    $('alive').innerHTML = `<g class="body"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#0f221d" stroke-opacity=".35" stroke-width="${sw}" transform="translate(1 2)">${g.s.map(s => `<path d="${s.d}"/>`).join('')}</g><g stroke="${col}" stroke-width="${sw}">${g.s.map(s => `<path d="${s.d}"/>`).join('')}</g><g stroke="#fff" stroke-opacity=".5" stroke-width="3.6" transform="translate(-2 -2)">${g.s.map(s => `<path d="${s.d}"/>`).join('')}</g></g>` +
      `<g transform="translate(${e.x} ${e.y})"><g class="eyes"><circle cx="-6.2" r="5.6" fill="#fff" stroke="${INK}" stroke-width="1.2"/><circle cx="6.2" r="5.6" fill="#fff" stroke="${INK}" stroke-width="1.2"/><circle cx="-5.6" cy=".8" r="3" fill="${INK}"/><circle cx="6.8" cy=".8" r="3" fill="${INK}"/><circle cx="-4.6" cy="-.4" r="1" fill="#fff"/><circle cx="7.8" cy="-.4" r="1" fill="#fff"/></g></g></g>`;
    cv.classList.add('gone'); $('guide').innerHTML = $('mark').innerHTML = ''; requestAnimationFrame(() => $('alive').classList.add('on'));
    const b = g.bx; for (let i = 0; i < 3; i++) setTimeout(() => this.T && this.burst({ x: b.x0 + Math.random() * (b.x1 - b.x0), y: b.y0 + Math.random() * (b.y1 - b.y0) }, 6), i * 180);
  },
  letterDone() {
    const T = this.T; T.done = true; clearTimeout(this.idle); cancelAnimationFrame(this.comet);
    if (T.mode === 'learn') learnDone(T); else speedDone(T);
  },
};
board.addEventListener('pointerdown', e => { e.preventDefault(); tr.down(e); });
board.addEventListener('pointermove', e => tr.move(e));
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => board.addEventListener(t, e => tr.up(e)));
document.addEventListener('visibilitychange', () => { if (document.hidden) { scratch.set(0); cancelAnimationFrame(tr.comet); if (run) run.hidAt = performance.now(); } else if (run && run.hidAt) { run.paused += performance.now() - run.hidAt; run.hidAt = 0; } });
let rz = 0;
addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (tr.T) { tr.layout(); tr.draw(); } if (!$('album').classList.contains('hidden')) fitAlbum(); }); });

function trayChalks() {
  $('tray').innerHTML = CHALKS.map((c, i) => `<button class="chalk${i === chalk ? ' on' : ''}" data-i="${i}" aria-label="צבע ${i + 1}"><svg viewBox="0 0 60 60"><g transform="rotate(-62 30 30)"><rect x="6" y="21" width="48" height="18" rx="6" fill="${c}"/><rect x="6" y="21" width="48" height="6" rx="3" fill="#fff" opacity=".35"/><rect x="40" y="21" width="14" height="18" rx="6" fill="#000" opacity=".1"/></g></svg></button>`).join('');
}
$('tray').addEventListener('click', e => {
  const c = e.target.closest('.chalk'); if (c) { chalk = +c.dataset.i; P.store.set('pinky_letters_chalk', chalk); P.tone(600 + chalk * 90, .08, { type: 'sine', vol: .08 }); $('tray').querySelectorAll('.chalk').forEach((b, i) => b.classList.toggle('on', i === chalk)); tr.draw(); return; }
  const a = e.target.closest('[data-a]'); if (!a) return; P.sfx.tap();
  if (a.dataset.a === 'again') learn(tr.T ? tr.T.ch : cur); else learn(nextLetter(cur));
});
$('tBack').onclick = () => { P.sfx.tap(); tr.stop(); run = null; mode === 'speed' ? menu() : album(); };

function paintEasy() { const b = $('easy'); b.classList.toggle('on', easy); b.setAttribute('aria-pressed', easy); }
$('easy').onclick = () => {
  easy = !easy; P.store.set('pinky_letters_easy', easy); P.sfx.tap(); paintEasy(); $('easy').classList.remove('offer');
  const T = tr.T; if (!T || T.done || T.mode !== 'learn') return;
  if (easy) { easyTold = true; P.say(SAY.easy); if (T.active && !tr.auto) { T.active = false; T.pid = null; scratch.set(0); } tr.marker(); tr.later(); } else tr.marker();
};

/* ---- learn mode ---- */
let cur = 'ו', mode = 'learn';
function learn(ch) {
  mode = 'learn'; cur = ch; show('trace'); trayChalks(); $('tray').classList.remove('hidden'); $('easy').classList.remove('hidden'); paintEasy();
  if (easy && !easyTold) { easyTold = true; setTimeout(() => { if (tr.T && tr.T.ch === ch && easy && !tr.T.used) P.say(SAY.easy); }, 1500); }
  P.music([0, null, 4, null, 7, null, 4, null, 5, null, 9, null, 7, null, null, null], { root: 262, beat: 340, vol: .011 });
  requestAnimationFrame(() => { tr.start(ch, 'learn'); setTimeout(() => P.say(L[ch].n), 250); });
}
function learnDone(T) {
  const st = T.used ? 2 : T.slips === 0 && T.misses <= 2 ? 3 : T.slips <= 2 ? 2 : 1, ch = T.ch, before = finOpen();
  save.stars[ch] = Math.max(save.stars[ch] || 0, st); keep(); if (!before && finOpen()) flashFull = true;
  setTimeout(() => {
    if (tr.T !== T) return; tr.alive(); P.sfx.win(); P.confetti(40);
    $('tMid').innerHTML = `<div class="bstars">${[0, 1, 2].map(i => STAR(i < st ? '' : 'off', i)).join('')}</div>`;
    setTimeout(() => { if (tr.T !== T) return; P.say(line(ch)); const s = $('sticker'); s.innerHTML = picSVG(L[ch].p, 'o') + `<b>${wordHTML(ch)}</b>`; s.className = 'on'; P.tone(700, .2, { type: 'sine', to: 1100, vol: .08 }); }, 700);
    setTimeout(() => {
      if (tr.T !== T) return;
      $('tray').innerHTML = `<div class="acts in"><button class="round" data-a="again" style="--i:0" aria-label="עוד פעם"><svg viewBox="0 0 24 24" class="ico" stroke-width="2.8"><path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M17.5 2.5v4h-4"/></svg></button><button class="big" data-a="next" style="--i:1" aria-label="האות הבאה">${letterSVG(nextLetter(ch), { w: 13, color: '#fff', cls: '' })}<svg viewBox="0 0 24 24" class="ico" stroke-width="3"><path d="M15 5l-7 7 7 7"/></svg></button></div>`;
      if (flashFull) { flashFull = false; P.confetti(90); setTimeout(() => P.say(SAY.full), 2400); }
    }, 1500);
  }, 220);
}

/* ---- speed mode: five letters, a clock, a best time for each letter ---- */
let run = null;
const fmt = ms => (ms / 1000).toFixed(1);
function speed() {
  mode = 'speed'; show('trace'); $('tray').classList.add('hidden'); $('easy').classList.add('hidden');
  const pool = mix(AB).slice(0, 5); run = { pool, i: 0, times: [], recs: [], paused: 0, hidAt: 0 };
  P.music([0, 4, 7, 12, 7, 4, 0, null, 2, 5, 9, 14, 9, 5, 2, null], { root: 294, beat: 190, vol: .012 });
  speedLetter(true);
}
function speedLetter(first) {
  const R = run; if (!R) return; const ch = R.pool[R.i];
  $('tMid').innerHTML = `<span class="pill" id="timer"><svg viewBox="0 0 24 24" class="ico"><circle cx="12" cy="13" r="8"/><path d="M12 13V9M10 3h4"/></svg><span id="tt">0.0</span></span><span class="pill">${R.i + 1}/5</span>`;
  requestAnimationFrame(() => {
    tr.start(ch, 'speed'); const T = tr.T;
    const go = () => { if (tr.T !== T) return; T.t0 = performance.now(); R.paused = 0; tick(); };
    if (first) { P.say(SAY.go); count(3, go); } else go();
  });
}
function count(n, done) {
  const T = tr.T; if (!T || !run) return; if (!n) { $('cd').innerHTML = ''; P.tone(880, .25, { type: 'sine', vol: .12 }); return done(); }
  $('cd').innerHTML = `<span>${n}</span>`; P.tone(440, .15, { type: 'sine', vol: .1 }); setTimeout(() => { if (tr.T === T) count(n - 1, done); }, 800);
}
function tick() {
  const T = tr.T; if (!T || T.mode !== 'speed' || T.done || !run) return; const el = $('tt');
  if (el && !document.hidden) el.textContent = fmt(performance.now() - T.t0 - run.paused);
  requestAnimationFrame(tick);
}
function speedDone(T) {
  const R = run; if (!R) return; const ms = performance.now() - T.t0 - R.paused, ch = T.ch, rec = !save.best[ch] || ms < save.best[ch];
  R.times.push(ms); R.recs.push(rec); if (rec) { save.best[ch] = Math.round(ms); keep(); }
  $('tt').textContent = fmt(ms); if (rec) { $('timer').classList.add('rec'); P.tone(988, .2, { type: 'sine', vol: .1, at: .1 }); }
  tr.alive(); P.sfx.good();
  setTimeout(() => { if (run !== R) return; R.i++; if (R.i < R.pool.length) speedLetter(false); else speedEnd(); }, 1100);
}
function speedEnd() {
  const R = run, total = R.times.reduce((a, b) => a + b, 0), rec = !save.run || total < save.run; if (rec) { save.run = Math.round(total); keep(); }
  tr.stop(); const st = total < 30000 ? 3 : total < 55000 ? 2 : 1;
  $('times').innerHTML = R.pool.map((c, i) => `<span class="${R.recs[i] ? 'rec' : ''}">${letterSVG(c, { w: 13, color: R.recs[i] ? INK : '#fff6e6', cls: '' })}${fmt(R.times[i])}</span>`).join('');
  end(st, rec ? `${fmt(total)} שניות. שיא חדש!` : `${fmt(total)} שניות. השיא: ${fmt(save.run)}`, () => speed());
  if (rec) setTimeout(() => P.say(SAY.rec), 900); run = null;
}

/* ================= first sound ================= */
// letters that sound the same are never the wrong answers on the easy level
const ALIKE = [['א', 'ע', 'ה'], ['כ', 'ק'], ['ט', 'ת'], ['ח', 'כ'], ['ב', 'ו'], ['ס', 'ש']];
const alike = (a, b) => ALIKE.some(g => g.includes(a) && g.includes(b));
let Q = null;
function sound(hard) {
  show('sound'); tr.stop();
  Q = { hard, list: mix(AB).slice(0, 8), i: 0, first: 0, tries: 0, lock: false, res: [] };
  P.music([0, null, 7, null, 4, null, 7, null, 2, null, 7, null, 5, null, 4, null], { root: 349, beat: 320, vol: .012 });
  ask();
}
function ask() {
  const ch = Q.list[Q.i], n = Q.hard ? 4 : 3; Q.tries = 0; Q.lock = false;
  let others = mix(AB.filter(c => c !== ch && !alike(c, ch)));
  if (Q.hard) { const twin = mix(AB.filter(c => c !== ch && alike(c, ch)))[0]; if (twin) others = [twin, ...others]; }
  Q.opts = mix([ch, ...others.slice(0, n - 1)]);
  $('qdots').innerHTML = Q.list.map((_, i) => `<i class="${i < Q.i ? (Q.res[i] ? 'ok' : 'meh') : i === Q.i ? 'now' : ''}"></i>`).join('');
  $('pic').innerHTML = `<div class="card in">${picSVG(L[ch].p)}<b>${wordHTML(ch)}</b><button class="round" id="speak" aria-label="לשמוע שוב"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>`;
  $('opts').innerHTML = Q.opts.map((c, i) => `<button class="opt" data-c="${c}" style="--i:${i}" aria-label="${L[c].n}">${letterSVG(c, { w: 12, cls: '' })}</button>`).join('');
  setTimeout(() => { if (Q && Q.list[Q.i] === ch) P.say(Q.i === 0 ? SAY.which : L[ch].w); }, 450);
  if (Q.i === 0) setTimeout(() => { if (Q && Q.i === 0) P.say(L[ch].w); }, 2300);
}
$('pic').addEventListener('click', e => { if (e.target.closest('#speak') && Q) { P.sfx.tap(); P.say(L[Q.list[Q.i]].w); } });
$('opts').addEventListener('click', e => {
  const b = e.target.closest('.opt'); if (!b || !Q || Q.lock) return; const ch = Q.list[Q.i];
  if (b.dataset.c === ch) {
    Q.lock = true; Q.res[Q.i] = Q.tries === 0; if (!Q.tries) Q.first++;
    b.classList.add('ok'); const card = $('pic').querySelector('.card'); card.classList.remove('in'); card.classList.add('yay');
    P.sfx.good(); P.buzz(20); P.say(line(ch)); const r = b.getBoundingClientRect(); popStars(r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(() => { if (!Q) return; Q.i++; if (Q.i < Q.list.length) ask(); else soundEnd(); }, 2300);
  } else {
    Q.tries++; b.classList.add('no'); P.tone(330, .16, { type: 'sine', to: 260, vol: .09 }); P.buzz(12);
    setTimeout(() => { if (Q && Q.list[Q.i] === ch) P.say(L[ch].w); }, 450);
  }
});
function popStars(x, y) {
  for (let i = 0; i < 7; i++) { const s = document.createElement('div'), a = Math.random() * 6.28, r = 50 + Math.random() * 60; s.className = 'spark'; s.style.cssText = `position:fixed;z-index:9;left:${x}px;top:${y}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px`; s.innerHTML = STAR(); document.body.appendChild(s); setTimeout(() => s.remove(), 900); }
}
$('sBack').onclick = () => { P.sfx.tap(); Q = null; menu(); };
function soundEnd() {
  const k = Q.hard ? 1 : 0, n = Q.first, rec = n > (save.sound[k] || 0); if (rec) { save.sound[k] = n; keep(); }
  const st = n >= 8 ? 3 : n >= 6 ? 2 : 1, hard = Q.hard; $('times').innerHTML = '';
  end(st, `${n} מתוך 8 בניסיון הראשון${rec && n ? '. שיא חדש!' : ''}`, () => sound(hard)); Q = null;
}

/* ================= end ================= */
let againFn = null;
function end(st, text, again) {
  P.stopMusic(); againFn = again;
  $('party').innerHTML = mix(Object.keys(A.KINDS)).slice(0, 3).map((k, i) => A.svg(A.draw(k, { mood: 'happy', hat: ['party', 'crown', 'flowers'][i] }), '0 -60 400 485', `style="--i:${i}"`)).join('');
  $('stars').innerHTML = [0, 1, 2].map(i => STAR(i < st ? '' : 'off', i)).join(''); $('sum').textContent = text;
  $('end').classList.remove('hidden'); P.confetti(80); P.sfx.win(); setTimeout(() => P.say(SAY.praise[st - 1]), 600);
}
$('again').onclick = () => { P.sfx.tap(); $('end').classList.add('hidden'); againFn && againFn(); };
$('home').onclick = () => { P.sfx.tap(); menu(); };

document.querySelectorAll('.mute').forEach(P.muteButton);
if (/[?&]test\b/.test(location.search)) window.PinkyTest = { tr, learn, geo, L, save };
menu();
})();
