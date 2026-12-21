(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_math_v1';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.random() * a.length | 0];
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const B = $('bubble'), W = $('work'), PAD = $('pad');

// ---------- saved progress ----------
const S = Object.assign({ coins: 0, st: {}, lv: {}, tb: {}, rush: 0, miss: [], seen: 0 }, P.store.get(KEY, {}) || {});
const save = () => P.store.set(KEY, S);

// ---------- voice: every line here is listed in lines.json ----------
const NUM = ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שֵׁשׁ', 'שבע', 'שמונה', 'תשע', 'עֶשֶׂר', 'אחת עשרה', 'שתים עשרה', 'שלוש עשרה', 'ארבע עשרה', 'חמש עשרה', 'שֵׁשׁ עשרה', 'שבע עשרה', 'שמונה עשרה', 'תשע עשרה', 'עשרים'];
const L = {
  hi: 'ברוכים הבאים לדוכן!', howMany: 'כמה יש פה?', together: 'בואו נספור ביחד', putIn: 'תשימו לי בסל', addIn: 'תוסיפו לסל', nowIn: 'כמה יש עכשיו בסל?',
  giveMe: 'תנו לי', left: 'כמה נשאר בסל?', fill: 'תמלאו את הקופסה', added: 'כמה הוספתם?', missing: 'כמה חסר?', more: 'איפה יש יותר?', less: 'איפה יש פחות?',
  pay: 'עזרו לי לשלם', tooMuch: 'קצת יותר מדי, תחזירו מטבע', bitMore: 'עוד קצת', tooMany: 'קצת יותר מדי', look: 'בואו נסתכל שוב',
  hint: 'כמעט! הנה רמז', rush: 'שעת עומס! מהר מהר', timeUp: 'נגמר הזמן!', record: 'שיא חדש!', closed: 'סגרנו את הדוכן להיום!',
  newDeco: 'יש קישוט חדש לדוכן!', newCust: 'לקוח חדש הגיע לשוק!', streak: 'איזה רצף!',
};
const PRAISE = ['יופי!', 'כל הכבוד!', 'מעולה!', 'בדיוק!', 'תודה רבה!'], BIGPRAISE = ['יופי!', 'מעולה!', 'בול!'];
let timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const clearLater = () => { timers.forEach(clearTimeout); timers = []; };
const sayN = n => { if (NUM[n]) P.say(NUM[n]); };
const talk = (list, gap = 1350) => list.forEach((x, i) => later(() => typeof x === 'number' ? sayN(x) : P.say(x), i * gap));

// ---------- drawings ----------
const FRUIT = {
  apple: '<path d="M50 28C38 18 10 22 10 52c0 24 20 42 32 40 4-1 6-3 8-3s4 2 8 3c12 2 32-16 32-40 0-30-28-34-40-24Z" fill="#e8384f"/><path d="M50 30q0-12 6-20" stroke="#6b3a1f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M55 20q11-14 27-10-10 14-27 10Z" fill="#3fa34d"/><ellipse cx="29" cy="46" rx="7" ry="12" transform="rotate(18 29 46)" fill="#fff" opacity=".45"/>',
  orange: '<circle cx="50" cy="55" r="38" fill="#ff9a1f"/><g fill="#ec860c"><circle cx="66" cy="62" r="2.4"/><circle cx="58" cy="76" r="2.4"/><circle cx="74" cy="48" r="2.4"/><circle cx="40" cy="78" r="2.4"/></g><path d="M50 19q10-13 24-9-8 12-24 9Z" fill="#3fa34d"/><circle cx="50" cy="19" r="3" fill="#b8640a"/><ellipse cx="35" cy="42" rx="8" ry="12" transform="rotate(25 35 42)" fill="#fff" opacity=".4"/>',
  pear: '<path d="M50 14c8 0 11 12 13 22 2 10 23 18 23 37 0 15-16 23-36 23S14 88 14 73c0-19 21-27 23-37 2-10 5-22 13-22Z" fill="#a8cf45"/><path d="M50 16q0-8 5-12" stroke="#6b3a1f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M54 12q10-8 20-2-10 8-20 2Z" fill="#3fa34d"/><ellipse cx="32" cy="66" rx="7" ry="12" transform="rotate(15 32 66)" fill="#fff" opacity=".4"/>',
  straw: '<path d="M50 94C28 84 12 62 14 42c2-12 16-14 36-10 20-4 34-2 36 10 2 20-14 42-36 52Z" fill="#f0384b"/><g fill="#ffe08a"><ellipse cx="34" cy="50" rx="2.4" ry="3.4"/><ellipse cx="50" cy="48" rx="2.4" ry="3.4"/><ellipse cx="66" cy="50" rx="2.4" ry="3.4"/><ellipse cx="42" cy="64" rx="2.4" ry="3.4"/><ellipse cx="58" cy="64" rx="2.4" ry="3.4"/><ellipse cx="50" cy="78" rx="2.4" ry="3.4"/></g><path d="M26 34q12-14 24-4 12-10 24 4-12 6-24 4-12 2-24-4Z" fill="#3fa34d"/><path d="M50 32V18" stroke="#3fa34d" stroke-width="5" stroke-linecap="round"/>',
  lemon: '<path d="M10 56C10 32 32 22 50 22s40 10 40 34-22 34-40 34S10 80 10 56Z" fill="#ffd93b"/><path d="M88 52l9-4-3 10ZM12 52l-9-4 3 10Z" fill="#f2c200"/><path d="M50 22q4-10 16-12-4 10-16 12Z" fill="#3fa34d"/><ellipse cx="34" cy="44" rx="10" ry="6" transform="rotate(-20 34 44)" fill="#fff" opacity=".45"/>',
};
const FK = Object.keys(FRUIT);
const fr = k => `<svg viewBox="0 0 100 100" aria-hidden="true">${FRUIT[k]}</svg>`;
const fruits = (f, n, cls = '', tag = 'button') => Array.from({ length: n }, (_, i) => `<${tag} class="fr pop ${cls}" style="--i:${i}"${tag === 'button' ? ' aria-label="פרי"' : ''}>${fr(f)}<i></i></${tag}>`).join('');
const STAR = (on = true, s = 20) => `<svg viewBox="0 0 100 100" class="${on ? '' : 'off'}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c" stroke="#d99a00" stroke-width="5" stroke-linejoin="round"/></svg>`;
const COIN_IC = '<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="18" fill="#d99a00"/><circle cx="20" cy="19" r="18" fill="#ffc93c"/><circle cx="20" cy="19" r="12.5" fill="none" stroke="#e6a800" stroke-width="3"/><text x="20" y="25" text-anchor="middle" font-size="16" font-weight="700" fill="#a86f00" font-family="Fredoka,sans-serif">₪</text></svg>';
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5L19.5 7"/></svg>';
const DEL = '<svg viewBox="0 0 24 24" fill="none" stroke="#4a1030" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5h12v14H8l-6-7Z"/><path d="M11 9l6 6m0-6l-6 6"/></svg>';
const BASKET = '<svg viewBox="0 0 100 100"><path d="M26 44Q50 0 74 44" stroke="#a86a2c" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="40" cy="38" r="12" fill="#e8384f"/><circle cx="58" cy="36" r="12" fill="#ff9a1f"/><path d="M8 42h84l-9 42q-2 10-12 10H29q-10 0-12-10Z" fill="#e3a866"/><path d="M8 42h84v9H8Z" fill="#b87838"/><path d="M28 56l4 32M50 56v32M72 56l-4 32M14 66h72M16 78h68" stroke="#c98a48" stroke-width="3.5"/></svg>';
const MORE = '<svg viewBox="0 0 100 100"><g transform="translate(0 4)">' + [[20, 70], [50, 70], [80, 70], [35, 44], [65, 44], [50, 18]].map(([x, y]) => `<g transform="translate(${x - 17} ${y - 17}) scale(.34)">${FRUIT.apple}</g>`).join('') + '</g></svg>';
const LESS = `<svg viewBox="0 0 100 100"><g transform="translate(33 50) scale(.34)">${FRUIT.apple}</g></svg>`;

function tenf(n, max = n) { // a ten-frame of dots: how a number looks before you can read it
  const frames = max > 10 ? 2 : 1; let s = '';
  for (let f = 0; f < frames; f++) {
    const oy = f * 52; s += `<rect x="1" y="${oy + 1}" width="102" height="42" rx="10" fill="#4a103010"/>`;
    for (let i = 0; i < 10; i++) { const k = f * 10 + i, x = 12 + (i % 5) * 20, y = oy + 12 + (i / 5 | 0) * 20; s += k < n ? `<circle cx="${x}" cy="${y}" r="8" fill="${k < 10 ? '#f0385b' : '#1c8577'}"/>` : `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#4a103030" stroke-width="2"/>`; }
  }
  return `<svg viewBox="0 0 104 ${frames * 44 + (frames - 1) * 8}" aria-hidden="true">${s}</svg>`;
}
const tagN = (n, max) => `<span class="ntag${(max || n) > 10 ? ' two' : ''}"><b>${n}</b>${tenf(n, max)}</span>`;
const numTile = v => `<b>${v}</b>${tenf(v)}`;
const frac = (a, b) => `<span class="frac"><i>${a}</i><i>${b}</i></span>`;

function coinSvg(v) {
  const r = { 1: 31, 2: 36, 5: 41, 10: 46 }[v]; let body;
  if (v === 5) { const pts = (rr, dy) => [...Array(12)].map((_, i) => { const a = (i + .5) / 12 * Math.PI * 2; return `${(50 + rr * Math.cos(a)).toFixed(1)},${(50 + dy + rr * Math.sin(a)).toFixed(1)}`; }).join(' '); body = `<polygon points="${pts(r, 4)}" fill="#8e99a8"/><polygon points="${pts(r, 0)}" fill="#dfe4eb"/><polygon points="${pts(r - 6, 0)}" fill="none" stroke="#b5bfcc" stroke-width="2.5"/>`; }
  else if (v === 10) body = `<circle cx="50" cy="54" r="${r}" fill="#8e99a8"/><circle cx="50" cy="50" r="${r}" fill="#dfe4eb"/><circle cx="50" cy="50" r="${r - 10}" fill="#ffc93c"/><circle cx="50" cy="50" r="${r - 15}" fill="none" stroke="#e6a800" stroke-width="2.5"/>`;
  else body = `<circle cx="50" cy="54" r="${r}" fill="#8e99a8"/><circle cx="50" cy="50" r="${r}" fill="#dfe4eb"/><circle cx="50" cy="50" r="${r - 6}" fill="none" stroke="#b5bfcc" stroke-width="2.5"/>`;
  const fs = { 1: 30, 2: 32, 5: 34, 10: 30 }[v];
  return `<svg viewBox="0 0 100 100">${body}<text x="50" y="${52 + fs * .18}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="${v === 10 ? '#8a5a00' : '#4f5a6b'}" font-family="Fredoka,sans-serif">${v}</text><text x="50" y="${50 + fs * .18 + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="${v === 10 ? '#8a5a00' : '#6b7686'}" font-family="Fredoka,sans-serif">₪</text></svg>`;
}

function pizza(n, k, o = {}) { // n slices; the first k are full (or o.sel when the player paints)
  const R = 52, c = 60; let s = '<circle cx="60" cy="62" r="58" fill="#e8d6bf"/><circle cx="60" cy="60" r="58" fill="#fff"/>', tops = '';
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n, full = o.sel ? o.sel.has(i) : i < k;
    const p = n === 1 ? `M60 8a52 52 0 1 1 0 104a52 52 0 1 1 0-104Z` : `M60 60L${(c + R * Math.cos(a0)).toFixed(2)} ${(c + R * Math.sin(a0)).toFixed(2)}A${R} ${R} 0 0 1 ${(c + R * Math.cos(a1)).toFixed(2)} ${(c + R * Math.sin(a1)).toFixed(2)}Z`;
    if (full) {
      s += `<path d="${p}" fill="#ffcf4d" stroke="#d98a2b" stroke-width="4" stroke-linejoin="round" data-i="${i}"/>`;
      const am = (a0 + a1) / 2, rr = n <= 2 ? 26 : 32; tops += `<circle cx="${(c + rr * Math.cos(am)).toFixed(1)}" cy="${(c + rr * Math.sin(am)).toFixed(1)}" r="${n > 6 ? 5.5 : 7}" fill="#e2463b"/>`;
      if (n <= 4) tops += `<circle cx="${(c + 18 * Math.cos(am + .5)).toFixed(1)}" cy="${(c + 18 * Math.sin(am + .5)).toFixed(1)}" r="4.5" fill="#e2463b"/><ellipse cx="${(c + 40 * Math.cos(am - .25)).toFixed(1)}" cy="${(c + 40 * Math.sin(am - .25)).toFixed(1)}" rx="5" ry="3" fill="#3fa34d"/>`;
    } else s += `<path d="${p}" fill="${o.tap ? '#fbf1e2' : '#fbf6ee'}" stroke="#c9b293" stroke-width="2.5" stroke-dasharray="6 5" data-i="${i}"/>`;
  }
  if (o.groups) for (let g = 0; g < o.groups; g++) { const a = -Math.PI / 2 + g * 2 * Math.PI / o.groups; tops += `<path d="M60 60L${(c + 56 * Math.cos(a)).toFixed(1)} ${(c + 56 * Math.sin(a)).toFixed(1)}" stroke="#1c8577" stroke-width="5" stroke-linecap="round"/>`; }
  return `<svg class="pz" viewBox="0 0 120 120">${s}<g class="top">${tops}</g></svg>`;
}

// skip-counting array: rows of dots with running totals, the last one hidden
function arr(rows, cols, o = {}) {
  const d = 20, lw = o.cols ? 0 : 46, w = cols * d + lw, h = rows * d + (o.cols ? 26 : 0); let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<circle cx="${c * d + 10}" cy="${r * d + 10}" r="7.6" fill="${(o.cols ? c : r) % 2 ? '#1c8577' : '#f0385b'}"/>`;
  if (o.cols) for (let c = 0; c < cols; c++) s += `<text x="${c * d + 10}" y="${rows * d + 19}" text-anchor="middle" font-size="${cols > 7 ? 10 : 12}" font-weight="700" fill="#4a1030" font-family="Fredoka,sans-serif">${(c + 1) * rows}</text>`;
  else for (let r = 0; r < rows; r++) s += `<text x="${cols * d + 8}" y="${r * d + 15}" font-size="14" font-weight="700" fill="${r === rows - 1 ? '#1c8577' : '#4a1030'}" font-family="Fredoka,sans-serif">${r === rows - 1 && o.hide ? '?' : (r + 1) * cols}</text>`;
  return `<svg viewBox="-2 -2 ${w + 4} ${h + 4}">${s}</svg>`;
}
function blocks(n, cross = 0) { // base-ten sticks and cubes
  const t = n / 10 | 0, u = n % 10; let s = '', x = 0;
  for (let i = 0; i < t; i++, x += 14) { s += `<rect x="${x}" y="0" width="11" height="70" rx="2" fill="#1c8577"/>`; for (let j = 1; j < 10; j++) s += `<path d="M${x} ${j * 7}h11" stroke="#11594f" stroke-width="1.2"/>`; }
  x += 6; for (let i = 0; i < u; i++) s += `<rect x="${x + (i % 2) * 10}" y="${64 - (i / 2 | 0) * 10}" width="8" height="8" rx="1.5" fill="#f0385b"/>`;
  const w = x + (u ? 20 : 0); return `<svg viewBox="-2 -2 ${w + 4} 76" style="height:76px">${s}</svg>`;
}

// ---------- what you can unlock ----------
const flower = (x, y, c, r = 7) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + r * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + r * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="${(r * .72).toFixed(1)}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${(r * .5).toFixed(1)}" fill="#ffc93c"/>`;
const flagRow = (x0, x1, y, sag, n) => { let s = `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" stroke="#4a1030" stroke-width="2.5" fill="none"/>`; const C = ['#f0385b', '#ffc93c', '#2bb3a3', '#fff6e6', '#ff8fb8']; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t), w = (x1 - x0) / n * .38; s += `<path d="M${(x - w).toFixed(1)} ${yy.toFixed(1)}h${(w * 2).toFixed(1)}l${(-w).toFixed(1)} ${(w * 2).toFixed(1)}Z" fill="${C[i % 5]}"/>`; } return s; };
const ITEM = {
  pot: `<path d="M50 60V30M50 52Q36 46 30 30M50 50Q64 44 70 28" stroke="#3fa34d" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 44q-8-2-10-10 8 0 10 10ZM60 42q8-2 10-10-8 0-10 10Z" fill="#3fa34d"/>${flower(50, 24, '#f0385b', 9)}${flower(29, 29, '#ff8fb8', 7)}${flower(71, 27, '#fff6e6', 7)}<path d="M26 60h48l-7 34H33Z" fill="#d9773c"/><rect x="22" y="56" width="56" height="11" rx="5" fill="#bf5f2a"/>`,
  flags: flagRow(2, 98, 30, 14, 6),
  scale: `<rect x="30" y="86" width="40" height="9" rx="4" fill="#8c5a2b"/><rect x="47" y="26" width="6" height="62" fill="#d9a92e"/><circle cx="50" cy="24" r="6" fill="#d9a92e"/><path d="M12 30H88" stroke="#d9a92e" stroke-width="6" stroke-linecap="round"/><path d="M14 30L5 56M14 30l9 26M86 30l-9 26M86 30l9 26" stroke="#8c5a2b" stroke-width="2"/><g transform="translate(6 34) scale(.17)">${FRUIT.apple}</g><g transform="translate(72 34) scale(.17)">${FRUIT.orange}</g><path d="M1 56h26q-13 13-26 0ZM73 56h26q-13 13-26 0Z" fill="#f0c74e"/>`,
  lamps: '<path d="M50 0v14" stroke="#4a1030" stroke-width="3"/><rect x="34" y="12" width="32" height="9" rx="4" fill="#b91c42"/><path d="M32 21h36q10 26 0 52H32q-10-26 0-52Z" fill="#f0385b"/><ellipse cx="50" cy="47" rx="11" ry="16" fill="#ffc93c" opacity=".8"/><path d="M40 24q-6 23 0 46M60 24q6 23 0 46" stroke="#b91c42" stroke-width="2.5" fill="none"/><rect x="34" y="72" width="32" height="9" rx="4" fill="#b91c42"/><path d="M46 81h8l-4 12Z" fill="#ffc93c"/>',
  sign: `<path d="${A.star(50, 52, 46)}" fill="#ffc93c" stroke="#d99a00" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="54" r="15" fill="#f0385b"/><circle cx="50" cy="54" r="7" fill="#fff6e6"/>`,
  till: '<rect x="22" y="12" width="44" height="22" rx="5" fill="#4a1030"/><rect x="28" y="17" width="32" height="12" rx="3" fill="#8fe0c4"/><path d="M12 40h76l-6 40H18Z" fill="#ffc93c"/><path d="M12 40h76" stroke="#d99a00" stroke-width="5"/><g fill="#fff6e6"><circle cx="30" cy="52" r="4"/><circle cx="42" cy="52" r="4"/><circle cx="54" cy="52" r="4"/><circle cx="30" cy="64" r="4"/><circle cx="42" cy="64" r="4"/><circle cx="54" cy="64" r="4"/></g><rect x="64" y="48" width="14" height="20" rx="3" fill="#f0385b"/><rect x="8" y="80" width="84" height="14" rx="5" fill="#d99a00"/><rect x="40" y="84" width="20" height="5" rx="2" fill="#a86f00"/>',
  balloons: '<path d="M30 98Q36 74 30 52M50 98q-2-30 4-52M70 98q-6-24 2-44" stroke="#4a1030" stroke-width="2" fill="none"/><ellipse cx="30" cy="36" rx="16" ry="20" fill="#f0385b"/><ellipse cx="54" cy="26" rx="17" ry="21" fill="#ffc93c"/><ellipse cx="74" cy="42" rx="15" ry="19" fill="#2bb3a3"/><g fill="#fff" opacity=".55"><ellipse cx="24" cy="28" rx="4" ry="7"/><ellipse cx="48" cy="18" rx="4" ry="7"/><ellipse cx="69" cy="34" rx="4" ry="6"/></g>',
};
const UNL = [
  { at: 15, id: 'pot', name: 'עציץ פרחים' },
  { at: 35, id: 'flags', name: 'דגלונים צבעוניים' },
  { at: 60, id: 'scale', name: 'מאזניים' },
  { at: 90, id: 'fox', name: 'השועל במשקפי שמש', cust: { k: 'fox', glasses: 'shades' } },
  { at: 125, id: 'lamps', name: 'פנסים אדומים' },
  { at: 165, id: 'sign', name: 'שלט כוכב' },
  { at: 210, id: 'panda', name: 'הפנדה עם הכתר', cust: { k: 'panda', hat: 'crown' } },
  { at: 260, id: 'till', name: 'קופה זהובה' },
  { at: 320, id: 'eleph', name: 'הפיל עם כובע הקש', cust: { k: 'elephant', hat: 'straw' } },
  { at: 390, id: 'balloons', name: 'בלונים' },
  { at: 470, id: 'bunny', name: 'הארנבת עם הפרחים', cust: { k: 'bunny', hat: 'flowers', glasses: 'heart' } },
  { at: 560, id: 'wizard', name: 'החתול הקוסם', cust: { k: 'cat', hat: 'wizard', glasses: 'star' } },
];
const has = id => S.coins >= UNL.find(u => u.id === id).at;
const thumb = u => u.cust ? A.svg(A.head(u.cust.k, { ...u.cust, mood: 'happy' }), '30 -70 340 360') : `<svg viewBox="0 0 100 100">${ITEM[u.id]}</svg>`;

function stall() {
  const put = (id, x, y, s) => has(id) ? `<g transform="translate(${x} ${y}) scale(${s})">${ITEM[id]}</g>` : '';
  const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
  let s = '<ellipse cx="320" cy="312" rx="300" ry="14" fill="#c4581c"/>';
  s += '<rect x="72" y="56" width="16" height="256" rx="5" fill="#b87838"/><rect x="552" y="56" width="16" height="256" rx="5" fill="#b87838"/>';
  s += put('balloons', 548, 34, .9);
  s += at(248, 96, .36, A.draw('cat', { mood: 'happy', neck: 'bowtie' }));
  // awning
  s += '<path d="M48 44L80 16H560L592 44Z" fill="#e8b23a"/>';
  for (let i = 0; i < 14; i++) s += `<rect x="${52 + i * 38.3}" y="42" width="38.3" height="42" fill="${i % 2 ? '#ffc93c' : '#fff6e6'}"/><path d="M${52 + i * 38.3} 84a19.15 19.15 0 0 0 38.3 0Z" fill="${i % 2 ? '#ffc93c' : '#fff6e6'}"/>`;
  s += '<rect x="48" y="38" width="544" height="8" rx="4" fill="#d99a00"/>';
  if (has('flags')) s += flagRow(92, 548, 108, 16, 12);
  s += put('lamps', 100, 98, .5) + put('lamps', 490, 98, .5);
  s += put('sign', 284, -14, .72);
  // counter
  s += '<rect x="56" y="206" width="528" height="104" rx="10" fill="#e3a866"/><rect x="50" y="196" width="540" height="18" rx="7" fill="#c98a48"/>';
  for (let x = 122; x < 584; x += 66) s += `<path d="M${x} 216V306" stroke="#d29554" stroke-width="4"/>`;
  const crate = (x, f) => `<rect x="${x}" y="160" width="104" height="38" rx="6" fill="#b87838"/><path d="M${x + 6} 172h92M${x + 6} 186h92" stroke="#9c642c" stroke-width="3"/>` + [0, 1, 2, 3].map(i => at(x + 2 + i * 24, 130, .3, FRUIT[f])).join('') + [0, 1, 2].map(i => at(x + 14 + i * 24, 116, .3, FRUIT[f])).join('');
  s += crate(84, 'apple') + crate(452, 'orange');
  s += put('till', 196, 140, .58) + put('scale', 380, 134, .62);
  s += put('pot', -6, 226, .9);
  const cs = [['fox', 98], ['panda', 418], ['eleph', 196], ['bunny', 318], ['wizard', 520]];
  cs.forEach(([id, x]) => { const u = UNL.find(v => v.id === id); if (has(id)) s += at(x, 216, .25, A.draw(u.cust.k, { ...u.cust, mood: 'happy' })); });
  return s;
}

// ---------- the activities ----------
const BASE = [{ k: 'lion' }, { k: 'bunny' }, { k: 'cat' }, { k: 'elephant' }, { k: 'panda' }, { k: 'fox' }, { k: 'bunny', hat: 'bow' }, { k: 'lion', hat: 'party' }];
const custPool = () => BASE.concat(UNL.filter(u => u.cust && S.coins >= u.at).map(u => u.cust));
const ICON = {
  count: `<svg class="ic" viewBox="0 0 140 90">${[0, 1, 2].map(i => `<g transform="translate(${8 + i * 42} 22) scale(.42)">${FRUIT.apple}</g><circle cx="${44 + i * 42}" cy="24" r="11" fill="#1c8577"/><text x="${44 + i * 42}" y="29" text-anchor="middle" font-size="14" font-weight="700" fill="#fff" font-family="Fredoka">${i + 1}</text>`).join('')}</svg>`,
  basket: `<svg class="ic" viewBox="0 0 140 90"><g transform="translate(34 -4) scale(.92)">${BASKET.slice(28, -6)}</g><path d="M14 30h18M23 21v18" stroke="#1c8577" stroke-width="6" stroke-linecap="round"/></svg>`,
  ten: `<svg class="ic" viewBox="0 0 140 90"><rect x="8" y="14" width="124" height="62" rx="12" fill="#ecd6b6"/>${[...Array(10)].map((_, i) => `<rect x="${14 + (i % 5) * 24}" y="${20 + (i / 5 | 0) * 28}" width="20" height="22" rx="5" fill="#fff3e0"/>` + (i < 7 ? `<g transform="translate(${14 + (i % 5) * 24} ${21 + (i / 5 | 0) * 28}) scale(.2)">${FRUIT.apple}</g>` : '')).join('')}</svg>`,
  cmp: `<svg class="ic" viewBox="0 0 140 90">${[[22, 66], [46, 66], [34, 44], [58, 66], [46, 44], [40, 22]].map(([x, y]) => `<g transform="translate(${x - 14} ${y - 14}) scale(.28)">${FRUIT.orange}</g>`).join('')}<g transform="translate(96 52) scale(.28)">${FRUIT.orange}</g><path d="M76 36l12 8-12 8" stroke="#1c8577" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  coins: `<svg class="ic" viewBox="0 0 140 90"><g transform="translate(6 18) scale(.64)">${coinSvg(10).slice(28, -6)}</g><g transform="translate(52 26) scale(.56)">${coinSvg(5).slice(28, -6)}</g><g transform="translate(92 34) scale(.46)">${coinSvg(1).slice(28, -6)}</g></svg>`,
  tables: `<svg class="ic" viewBox="0 0 140 90">${[...Array(18)].map((_, i) => `<circle cx="${18 + (i % 6) * 13}" cy="${28 + (i / 6 | 0) * 14}" r="5" fill="${(i / 6 | 0) % 2 ? '#1c8577' : '#f0385b'}"/>`).join('')}<text x="122" y="64" text-anchor="end" font-size="34" font-weight="700" fill="#4a1030" font-family="Fredoka" direction="ltr">×</text><text x="112" y="40" font-size="20" font-weight="700" fill="#1c8577" font-family="Fredoka">7</text></svg>`,
  divide: `<svg class="ic" viewBox="0 0 140 90">${[0, 1, 2].map(i => `<g transform="translate(${6 + i * 44} 30) scale(.5)">${BASKET.slice(28, -6)}</g>`).join('')}<circle cx="70" cy="10" r="5" fill="#1c8577"/><rect x="52" y="17" width="36" height="6" rx="3" fill="#1c8577"/><circle cx="70" cy="30" r="5" fill="#1c8577"/></svg>`,
  mental: `<svg class="ic" viewBox="0 0 140 90"><rect x="6" y="22" width="56" height="42" rx="10" fill="#ffc93c"/><rect x="78" y="22" width="56" height="42" rx="10" fill="#ffc93c"/><text x="34" y="52" text-anchor="middle" font-size="24" font-weight="700" fill="#4a1030" font-family="Fredoka">38</text><text x="106" y="52" text-anchor="middle" font-size="24" font-weight="700" fill="#4a1030" font-family="Fredoka">27</text><path d="M63 43h14M70 36v14" stroke="#1c8577" stroke-width="5" stroke-linecap="round"/></svg>`,
  pizza: `<svg class="ic" viewBox="0 0 140 90"><g transform="translate(26 -1) scale(.76)">${pizza(4, 3).slice(41, -6)}</g></svg>`,
  rush: '<svg class="ic" viewBox="0 0 140 90"><rect x="62" y="2" width="16" height="10" rx="3" fill="#4a1030"/><circle cx="70" cy="50" r="36" fill="#f0385b"/><circle cx="70" cy="50" r="28" fill="#fff6e6"/><path d="M70 50V30M70 50l12 8" stroke="#4a1030" stroke-width="5" stroke-linecap="round"/><path d="M18 34h22M10 50h24M18 66h22" stroke="#ffc93c" stroke-width="6" stroke-linecap="round"/></svg>',
};

let G = null, track = 'L';
function near(ans, lo, hi, k = 3) { const s = new Set([ans]); let n = 0; while (s.size < k && n++ < 60) { const v = ans + pick([-2, -1, 1, 2, -1, 1, 3]); if (v >= lo && v <= hi) s.add(v); } return [...s].sort((a, b) => a - b); }

// fit n equal squares into a box, largest size that leaves no scroll
function fitBox(el, n, max = 130, cols = null) {
  if (!el || !el.isConnected) return; el.style.maxHeight = el.style.maxWidth = ''; const cs = getComputedStyle(el);
  const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), gap = parseFloat(cs.rowGap) || 6;
  if (w <= 0 || h <= 0) return; let best = [0, 1];
  for (let c = 1; c <= n; c++) { if (cols && !cols.includes(c)) continue; const r = Math.ceil(n / c), extra = el.classList.contains('t20') && r > 2 ? 12 : 0; const s = Math.min((w - gap * (c - 1)) / c, (h - gap * (r - 1) - extra) / r, max); if (s > best[0]) best = [s, c]; }
  const sz = Math.max(18, Math.floor(best[0])), c = best[1], r = Math.ceil(n / c), pw = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), ph = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  el.style.setProperty('--s', sz + 'px'); el.style.gridTemplateColumns = `repeat(${c}, var(--s))`;
  // hug the fruit, so a crate never looks half empty
  el.style.maxHeight = Math.ceil(r * sz + gap * (r - 1) + ph + (el.classList.contains('t20') && r > 2 ? 12 : 0) + Math.min(60, sz * .5)) + 'px';
  if (!el.classList.contains('pick')) el.style.maxWidth = Math.ceil(c * sz + gap * (c - 1) + pw + Math.min(80, sz)) + 'px';
}
function fit(el, n, max, cols) { G.fits.push(() => fitBox(el, n, max, cols)); }
function fitBubble() { const e = B.querySelector('.eq') || B.querySelector('.word'); if (!e) return; e.style.fontSize = ''; const max = $('stage').clientWidth - $('cust').offsetWidth - 80, w = e.scrollWidth; if (w > max) e.style.fontSize = Math.max(14, parseFloat(getComputedStyle(e).fontSize) * max / w) + 'px'; }
function relayout() { if (!G) return; fitBubble(); const narrow = W.clientHeight > W.clientWidth * 1.15; W.classList.toggle('col', narrow && W.dataset.flex === '1'); G.fits.forEach(f => f()); }

function bubble(html) { B.innerHTML = html; }
function eqH(parts, lit) { return `<div class="eq${lit ? ' lit' : ''}" dir="ltr">${parts.map(x => x === '?' ? '<span class="slot" id="ans">?</span>' : String(x)[0] === '<' ? x : /^[+−×÷=]$/.test(x) ? `<b class="op">${x}</b>` : `<b>${x}</b>`).join('')}</div>`; }
function fillAns(v) { const a = $('ans'); if (a) { a.textContent = v; a.classList.add('good', 'typed'); } }

function padNone() { PAD.className = 'none'; PAD.innerHTML = ''; PAD.onclick = null; }
function tiles(vals, label, ok, o = {}) {
  PAD.className = o.wait ? 'wait' : ''; PAD.innerHTML = vals.map((v, i) => `<button class="tile" style="--i:${i}" data-i="${i}">${label(v)}</button>`).join('');
  PAD.onclick = e => {
    const t = e.target.closest('.tile'); if (!t || G.lock || t.disabled) return; const v = vals[t.dataset.i];
    P.sfx.tap(); if (track === 'L' && typeof v === 'number') sayN(v);
    if (ok(v)) { t.classList.add('yes'); fillAns(typeof v === 'number' ? v : ''); right(); } else { t.classList.add('no'); t.disabled = true; wrong(); }
  };
}
const readyTiles = () => { PAD.classList.add('ready'); P.tone(660, .12, { type: 'sine', to: 990, vol: .08 }); };
function goBtn(html, fn, calm) { PAD.className = ''; PAD.innerHTML = `<button class="gob${calm ? ' calm' : ''}" id="gob" aria-label="מוכן">${html}</button>`; PAD.onclick = e => { const b = e.target.closest('#gob'); if (b && !G.lock) { b.classList.remove('sq'); void b.offsetWidth; b.classList.add('sq'); P.sfx.tap(); fn(); } }; }
function keypad(ok) {
  PAD.className = 'kp'; G.typed = ''; G.kpOk = ok;
  PAD.innerHTML = `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'del', 0, 'ok'].map(k => `<button class="key ${k === 'del' ? 'del' : k === 'ok' ? 'ok' : ''}" data-k="${k}" aria-label="${k === 'del' ? 'למחוק' : k === 'ok' ? 'לבדוק' : k}">${k === 'del' ? DEL : k === 'ok' ? CHECK : k}</button>`).join('')}</div>`;
  PAD.onclick = e => { const b = e.target.closest('.key'); if (b) press(b.dataset.k, b); };
}
function press(k, el) {
  if (!G || G.lock || !G.kpOk || $('game').classList.contains('hidden')) return;
  if (el) { el.classList.add('dn'); setTimeout(() => el.classList.remove('dn'), 110); }
  const a = $('ans'); if (!a) return;
  if (k === 'del') { G.typed = G.typed.slice(0, -1); P.tone(420, .06, { type: 'sine', vol: .07 }); }
  else if (k === 'ok') { if (!G.typed) return; check(); return; }
  else if (G.typed.length < 3) { G.typed = (G.typed === '0' ? '' : G.typed) + k; P.tone(480 + G.typed.length * 70, .07, { type: 'sine', vol: .08 }); }
  a.textContent = G.typed || '?'; a.classList.toggle('typed', !!G.typed);
  if (G.typed.length && G.typed.length === String(G.q.ans).length) setTimeout(() => { if (G && G.typed.length === String(G.q.ans).length && !G.lock) check(); }, 160);
}
function check() {
  const v = +G.typed, a = $('ans');
  if (G.kpOk(v)) { fillAns(v); right(); }
  else { G.typed = ''; a.classList.remove('no'); void a.offsetWidth; a.classList.add('no'); setTimeout(() => { if (a.isConnected && !G.typed) { a.textContent = '?'; a.classList.remove('typed'); } }, 380); wrong(); }
}
addEventListener('keydown', e => {
  if (!G || $('game').classList.contains('hidden') || PAD.className !== 'kp') return;
  if (/^[0-9]$/.test(e.key)) press(e.key, PAD.querySelector(`[data-k="${e.key}"]`));
  else if (e.key === 'Backspace') { e.preventDefault(); press('del', PAD.querySelector('[data-k="del"]')); }
  else if (e.key === 'Enter') { e.preventDefault(); press('ok', PAD.querySelector('[data-k="ok"]')); }
});

// motion helpers
function squash(el) { el.classList.remove('sq', 'pop'); void el.offsetWidth; el.classList.add('sq'); }
function burst(el, n = 10, colors = ['#ffc93c', '#f0385b', '#fff6e6', '#2bb3a3']) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !el) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.className = 'spark'; s.style.cssText = `left:${x - 6}px;top:${y - 6}px;background:${colors[i % colors.length]}`; document.body.appendChild(s); const a = i / n * Math.PI * 2 + Math.random() * .4, d = 50 + Math.random() * 60; s.animate([{ transform: 'scale(1)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(0)` }], { duration: 600 + Math.random() * 200, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => s.remove(); }
}
function fly(el, to, done) { // FLIP a fruit into another container
  const a = el.getBoundingClientRect(); to.appendChild(el); const b = el.getBoundingClientRect();
  const dx = a.left - b.left, dy = a.top - b.top, s = a.width / (b.width || 1);
  el.classList.remove('pop', 'nudge', 'cnt'); el.querySelector('i').textContent = '';
  el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${s})` }, { transform: `translate(${dx * .45}px,${dy * .45 - 50}px) scale(1.15)`, offset: .5 }, { transform: 'none' }], { duration: 430, easing: 'cubic-bezier(.3,.7,.4,1)' }).onfinish = () => done && done();
  P.tone(500 + Math.random() * 120, .1, { type: 'sine', to: 800, vol: .07 });
}
function flyTo(el, target, done) { // fly into a customer's mouth and vanish
  const a = el.getBoundingClientRect(), b = target.getBoundingClientRect(), dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height * .6 - (a.top + a.height / 2);
  const c = el.cloneNode(true); c.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;z-index:20;pointer-events:none;margin:0`; document.body.appendChild(c); el.classList.add('gone');
  c.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) scale(1.1)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.25)`, opacity: .2 }], { duration: 560, easing: 'ease-in' }).onfinish = () => { c.remove(); done && done(); };
}
function coinToBar() {
  const dot = document.querySelector('.pd.now') || document.querySelector('.pd:not(.on)'); if (!dot) return; const a = B.getBoundingClientRect(), b = dot.getBoundingClientRect();
  const c = document.createElement('div'); c.className = 'fly'; c.innerHTML = COIN_IC; c.style.left = a.left + a.width / 2 - 20 + 'px'; c.style.top = a.top + 'px'; document.body.appendChild(c);
  c.animate([{ transform: 'scale(.4)' }, { transform: `translate(${(b.left - a.left - a.width / 2 + 8) * .5}px,-40px) scale(1.2)`, offset: .45 }, { transform: `translate(${b.left - a.left - a.width / 2 + 8}px,${b.top - a.top - 6}px) scale(.6)` }], { duration: 650, easing: 'cubic-bezier(.4,.1,.4,1)' }).onfinish = () => c.remove();
}

const count = box => box ? box.querySelectorAll('.fr:not(.gone)').length : 0;
function countTap(b, q) {
  if (b.classList.contains('cnt')) { squash(b); return; }
  q.cnt = (q.cnt || 0) + 1; b.classList.add('cnt'); b.querySelector('i').textContent = q.cnt; squash(b); sayN(q.cnt); P.tone(330 + q.cnt * 22, .09, { type: 'sine', vol: .07 });
}
function countAll(box, q, then) { // the shop counts with you, out loud
  if (!box) return; G.lock = true; const all = [...box.querySelectorAll('.fr:not(.gone)')], gap = all.length > 10 ? 760 : 660;
  all.forEach(b => { b.classList.remove('cnt'); b.querySelector('i').textContent = ''; }); q.cnt = 0; P.say(L.together);
  all.forEach((b, i) => later(() => countTap(b, q), 1500 + i * gap));
  later(() => { G.lock = false; then && then(); }, 1600 + all.length * gap);
}

const ACT = {
  // ----- little ones -----
  count: { track: 'L', name: 'סופרים', levels: 4, n: 6,
    make(lv) { const r = [[2, 6], [3, 10], [6, 15], [10, 20]][lv]; return { n: rnd(r[0], r[1]), f: pick(FK) }; },
    show(p, q) {
      q.ans = p.n; bubble(`<span class="mini">${fr(p.f)}</span><b class="qm">?</b>`);
      W.innerHTML = `<div class="crate" id="c1">${fruits(p.f, p.n)}</div>`; const c = $('c1');
      fit(c, p.n, 130, p.n > 10 ? [5, 10] : p.n > 5 ? [2, 3, 4, 5] : null);
      c.onclick = e => { const b = e.target.closest('.fr'); if (b && !G.lock) countTap(b, q); };
      tiles(near(p.n, 1, 20), numTile, v => v === p.n); q.voice = [L.howMany];
    },
    hint(p, q) { countAll($('c1'), q); },
  },
  basket: { track: 'L', name: 'ממלאים סל', levels: 5, n: 6,
    make(lv) {
      const t = pick([['out'], ['out', 'add'], ['add', 'add', 'out'], ['sub', 'add'], ['add', 'sub', 'sub']][lv]), f = pick(FK), big = lv >= 4;
      if (t === 'out') return { t, f, n: rnd(2, lv ? 10 : 6) };
      if (t === 'add') { const a = rnd(1, big ? 9 : 6), b = rnd(1, Math.min(big ? 8 : 5, (big ? 15 : 10) - a)); return { t, f, a, b }; }
      const a = rnd(3, big ? 14 : 10), b = rnd(1, Math.min(a - 1, big ? 7 : 5)); return { t, f, a, b };
    },
    show(p, q) {
      if (p.t === 'out') {
        q.ans = p.n; bubble(`${tagN(p.n)}<span class="mini">${BASKET}</span>`); W.dataset.flex = '1';
        W.innerHTML = `<div class="crate" id="c1">${fruits(p.f, Math.min(p.n + 3, 13))}</div><div class="bwrap"><div class="basket" id="c2"></div><div class="live${G.lv ? ' off' : ''}" id="live">${tenf(0, 10)}</div></div>`;
        const c1 = $('c1'), c2 = $('c2'), cap = Math.min(p.n + 3, 13), live = () => { $('live').innerHTML = tenf(count(c2), Math.max(10, count(c2))); };
        fit(c1, cap, 110); fit(c2, cap, 110);
        c1.onclick = e => { const b = e.target.closest('.fr'); if (!b || G.lock) return; fly(b, c2); sayN(count(c2)); live(); };
        c2.onclick = e => { const b = e.target.closest('.fr'); if (!b || G.lock) return; fly(b, c1); sayN(count(c2)); live(); };
        goBtn(BASKET + CHECK, () => { if (count(c2) === p.n) { right(); } else { q.short = count(c2) < p.n; wrong(); } });
        q.voice = [L.putIn, p.n];
      } else {
        const add = p.t === 'add'; q.ans = add ? p.a + p.b : p.a - p.b; W.dataset.flex = '1';
        bubble(eqH([tagN(p.a, add ? Math.max(p.a, p.b) : p.a), add ? '+' : '−', tagN(p.b, add ? Math.max(p.a, p.b) : p.a), '=', '?'], 1));
        W.innerHTML = (add ? `<div class="crate" id="c1">${fruits(p.f, p.b, 'nudge')}</div>` : '') + `<div class="basket" id="c2">${fruits(p.f, p.a, add ? '' : 'nudge')}</div>`;
        const c1 = $('c1'), c2 = $('c2'), cap = add ? p.a + p.b : p.a; if (c1) fit(c1, cap, 110); fit(c2, cap, add ? 110 : 120);
        q.moved = 0; const done = () => { q.open = true; readyTiles(); c2.querySelectorAll('.nudge').forEach(x => x.classList.remove('nudge')); later(() => P.say(add ? L.nowIn : L.left), 700); };
        if (add) c1.onclick = e => { const b = e.target.closest('.fr'); if (!b || G.lock) return; fly(b, c2); q.moved++; sayN(q.moved); if (q.moved === p.b) done(); };
        c2.onclick = e => {
          const b = e.target.closest('.fr'); if (!b || G.lock || b.classList.contains('gone')) return;
          if (q.open) return countTap(b, q);
          if (!add && q.moved < p.b) { q.moved++; sayN(q.moved); flyTo(b, $('cust'), () => { const c = $('cust'); c.classList.remove('munch'); void c.offsetWidth; c.classList.add('munch'); P.tone(300, .12, { type: 'sine', to: 200, vol: .08 }); }); if (q.moved === p.b) later(done, 600); }
          else squash(b);
        };
        tiles(near(q.ans, 0, 20), numTile, v => v === q.ans, { wait: true }); q.voice = [add ? L.addIn : L.giveMe, p.b];
      }
    },
    hint(p, q) {
      if (p.t === 'out') { $('live').classList.remove('off'); P.say(q.short ? L.bitMore : L.tooMany); $('bubble').querySelector('.ntag').classList.add('sq'); }
      else countAll($('c2'), q);
    },
  },
  ten: { track: 'L', name: 'משלימים לעשר', levels: 4, n: 6,
    make(lv) { if (lv === 3) return { T: 20, k: rnd(11, 18), fill: true }; return { T: 10, k: lv === 0 ? rnd(5, 9) : rnd(1, 9), fill: lv < 2 }; },
    show(p, q) {
      const m = p.T - p.k; q.ans = m; q.added = 0;
      bubble(eqH([tagN(p.k, p.T), '+', '?', '=', String(p.T)], 1));
      W.innerHTML = `<div class="tbox${p.T > 10 ? ' t20' : ''}" id="c1">${[...Array(p.T)].map((_, i) => `<button class="cell" data-i="${i}" aria-label="תא">${i < p.k ? fr('apple') : ''}</button>`).join('')}</div>`;
      const c = $('c1'); fit(c, p.T, 96, [5]);
      if (p.fill) c.onclick = e => {
        const b = e.target.closest('.cell'); if (!b || G.lock || b.innerHTML || q.added >= m) return;
        b.innerHTML = fr('pear'); b.classList.add('new', 'add'); q.added++; sayN(p.k + q.added); P.tone(400 + q.added * 50, .1, { type: 'sine', vol: .08 });
        if (q.added === m) { burst(c, 12); later(() => { readyTiles(); P.say(L.added); }, 900); }
      };
      tiles(near(m, 1, p.T - 1), numTile, v => v === m, { wait: p.fill }); q.voice = [p.fill ? L.fill : L.missing];
    },
    hint(p, q) { // count the added (or the empty) cells one by one
      const cells = [...$('c1').children].slice(p.k); G.lock = true; P.say(L.together);
      cells.forEach((c, i) => later(() => { c.classList.add('glow'); sayN(i + 1); P.tone(440 + i * 40, .1, { type: 'sine', vol: .08 }); }, 1500 + i * 700));
      later(() => { cells.forEach(c => c.classList.remove('glow')); G.lock = false; }, 2300 + cells.length * 700);
    },
  },
  cmp: { track: 'L', name: 'איפה יותר?', levels: 4, n: 6,
    make(lv) { let a, b; const hi = lv === 3 ? 20 : 10; do { a = rnd(1, hi); b = rnd(1, hi); } while (a === b || (lv === 0 && Math.abs(a - b) < 3) || (lv === 1 && Math.abs(a - b) > 2) || (lv === 3 && Math.abs(a - b) > 6)); return { a, b, more: Math.random() < .5, f: pick(FK), g: pick(FK), mode: [0, 0, 1, 2][lv], dig: rnd(0, 1) }; },
    show(p, q) {
      const best = p.more ? Math.max(p.a, p.b) : Math.min(p.a, p.b); q.ans = best; W.dataset.flex = '1';
      bubble(`<span class="mini">${p.more ? MORE : LESS}</span><b class="word">${p.more ? 'יותר' : 'פחות'}</b>`);
      const side = (n, f, i) => { const digit = p.mode === 2 || (p.mode === 1 && i === p.dig); return `<button class="crate pick" id="c${i + 1}" data-v="${n}" aria-label="ארגז">${digit ? `<span class="bigdig">${n}</span>` : fruits(f, n, '', 'span')}</button>`; };
      W.innerHTML = side(p.a, p.f, 0) + side(p.b, p.g, 1); const mx = Math.max(p.a, p.b);
      [$('c1'), $('c2')].forEach(c => { if (c.querySelector('.fr')) fit(c, mx, 100); });
      W.onclick = e => {
        const c = e.target.closest('.pick'); if (!c || G.lock) return; P.sfx.tap();
        if (+c.dataset.v === best) { c.classList.add('yes'); right(); } else { c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); wrong(); }
      };
      padNone(); q.voice = [p.more ? L.more : L.less];
    },
    hint(p) { // line them up one to one: the extras stand out
      const row = (n, f, i, other) => `<button class="crate pick" id="c${i + 1}" data-v="${n}" style="flex:1 1 0">${Array.from({ length: n }, (_, j) => `<span class="fr ${j >= other ? 'glow' : ''}">${fr(f)}<i></i></span>`).join('')}</button>`;
      W.dataset.flex = ''; W.classList.add('col');
      W.innerHTML = row(p.a, p.f, 0, p.b) + row(p.b, p.f, 1, p.a); const mx = Math.max(p.a, p.b), cols = mx > 10 ? [Math.ceil(mx / 2)] : [mx];
      G.fits = [() => W.classList.add('col')]; [$('c1'), $('c2')].forEach(c => { c.style.justifyContent = 'start'; fit(c, mx, 90, cols); }); relayout();
      P.say(L.look);
    },
  },
  coins: { track: 'L', name: 'משלמים', levels: 4, n: 6,
    make(lv) { const D = [[[1], 2, 5], [[1, 2], 3, 8], [[1, 2, 5], 5, 10], [[1, 2, 5, 10], 6, 10]][lv]; return { c: D[0], price: rnd(D[1], D[2]), f: pick(FK) }; },
    show(p, q) {
      q.ans = p.price; q.paid = [];
      bubble(`<span class="mini">${fr(p.f)}</span><span class="price" dir="ltr"><b>${p.price}</b><small>₪</small></span>`);
      W.innerHTML = '<div style="display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;width:100%"><div class="meter" id="meter"></div><div class="tray" id="tray"></div></div>';
      const meter = $('meter'), tray = $('tray');
      const paint = () => {
        const sum = q.paid.reduce((a, b) => a + b, 0), n = Math.max(p.price, sum); let s = '', at = 0; meter.style.setProperty('--d', Math.max(18, Math.min(34, (Math.min(innerWidth, 640) - 90) / Math.min(n, 10) - 10)) + 'px');
        q.paid.forEach((v, ci) => { for (let j = 0; j < v; j++, at++) s += `<i class="f ${at >= p.price ? 'x' : ci % 2 ? 'b' : 'a'}"></i>`; });
        for (; at < p.price; at++) s += '<i></i>';
        meter.innerHTML = s + `<b>${sum}</b>`; return sum;
      };
      const sizeTray = () => { const k = Math.max(4, q.paid.length + 1), w = tray.clientWidth - 24, h = tray.clientHeight - 24; let best = 30; for (let c = 1; c <= k; c++) { const r = Math.ceil(k / c), s = Math.min((w - 8 * (c - 1)) / c, (h - 8 * (r - 1)) / r, 90); best = Math.max(best, s); } tray.style.setProperty('--cs', Math.floor(best) + 'px'); };
      G.fits.push(sizeTray); paint();
      PAD.className = 'coins'; PAD.innerHTML = p.c.map((v, i) => `<button class="cbtn" style="--i:${i}" data-v="${v}" aria-label="${v} שקלים">${coinSvg(v)}</button>`).join('');
      PAD.onclick = e => {
        const b = e.target.closest('.cbtn'); if (!b || G.lock) return; const v = +b.dataset.v; q.paid.push(v);
        const c = document.createElement('button'); c.className = 'cn'; c.dataset.v = v; c.setAttribute('aria-label', 'להחזיר מטבע'); c.innerHTML = coinSvg(v); tray.appendChild(c); sizeTray();
        const a = b.getBoundingClientRect(), z = c.getBoundingClientRect(); c.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.width / z.width})` }, { transform: 'translateY(-30px) scale(1.1)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.4,1)' });
        P.tone(1200, .08, { type: 'sine', vol: .07 }); P.tone(1600, .12, { type: 'sine', vol: .05, at: .05 });
        const sum = paint(); sayN(sum);
        if (sum === p.price) { G.lock = true; later(right, 650); }
        else if (sum > p.price) { later(() => { tray.classList.remove('no'); void tray.offsetWidth; tray.classList.add('no'); if (!q.over) { q.over = 1; wrong(); } else P.say(L.tooMuch); }, 500); }
      };
      tray.onclick = e => { const c = e.target.closest('.cn'); if (!c || G.lock) return; const i = [...tray.children].indexOf(c); q.paid.splice(i, 1); c.remove(); P.tone(700, .1, { type: 'sine', to: 400, vol: .07 }); sizeTray(); sayN(paint()); };
      q.voice = [L.pay, p.price];
    },
    hint() { P.say(L.tooMuch); },
  },

  // ----- big ones -----
  tables: { track: 'B', name: 'לוח הכפל', levels: 1, n: 10,
    init(G) {
      if (G.opt === 'mix') { G.list = mixFacts(12); }
      else G.list = mix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(k => Math.random() < .5 ? [G.opt, k] : [k, G.opt]);
      G.total = G.list.length; G.pi = 0;
    },
    make(lv, G) { const [a, b] = G.list[G.pi++ % G.list.length]; return { a, b, f: pick(FK) }; },
    show(p, q) {
      q.ans = p.a * p.b; q.key = fkey(p.a, p.b); bubble(eqH([p.a, '×', p.b, '=', '?']));
      W.innerHTML = `<div class="crates" id="c1">${Array.from({ length: p.a }, (_, i) => `<span class="mc" style="--i:${i}">${fr(p.f)}<b>${p.b}</b></span>`).join('')}</div>`;
      const c = $('c1'); G.fits.push(() => { const w = W.clientWidth, h = W.clientHeight; let best = 30; for (let k = 1; k <= p.a; k++) { const r = Math.ceil(p.a / k), s = Math.min((w - 8 * (k - 1)) / k, (h - 10) / r / 1.25, 84); best = Math.max(best, s); } c.style.setProperty('--s', Math.floor(best) + 'px'); });
      keypad(v => v === q.ans);
    },
    hint(p) { W.innerHTML = `<div class="hintbox">${arr(p.a, p.b, { hide: true })}</div>`; },
  },
  divide: { track: 'B', name: 'חילוק', levels: 3, n: 10,
    make(lv) { const b = rnd(2, lv ? 10 : 5), a = rnd(lv ? 2 : 1, 10); return { b, a, c: a * b, miss: lv >= 2 && Math.random() < .5, f: pick(FK) }; },
    show(p, q) {
      q.ans = p.a; q.key = fkey(p.a, p.b); bubble(eqH(p.miss ? [p.b, '×', '?', '=', p.c] : [p.c, '÷', p.b, '=', '?']));
      W.innerHTML = `<div class="crates" id="c1">${Array.from({ length: p.b }, (_, i) => `<span class="mc" style="--i:${i}">${fr(p.f)}<b>?</b></span>`).join('')}</div>`;
      const c = $('c1'); G.fits.push(() => { const w = W.clientWidth, h = W.clientHeight; let best = 30; for (let k = 1; k <= p.b; k++) { const r = Math.ceil(p.b / k), s = Math.min((w - 8 * (k - 1)) / k, (h - 10) / r / 1.25, 84); best = Math.max(best, s); } c.style.setProperty('--s', Math.floor(best) + 'px'); });
      keypad(v => v === p.a);
    },
    hint(p) { W.innerHTML = `<div class="hintbox">${arr(p.b, p.a, { cols: true })}<div class="ht">${p.b} × <em>?</em> = ${p.c}</div></div>`; },
  },
  mental: { track: 'B', name: 'חשבון בראש', levels: 6, n: 10,
    make(lv) {
      let a, b, op = '+', ok = false;
      for (let n = 0; n < 200 && !ok; n++) {
        const t = lv === 5 ? pick([3, 4, 4, 6]) : lv; op = t === 2 || t === 4 || t === 6 ? '−' : '+';
        if (t === 0) { if (Math.random() < .5) { a = rnd(11, 88); b = rnd(1, 9); ok = a % 10 + b < 10; } else { a = rnd(1, 8) * 10; b = rnd(1, 9 - a / 10) * 10; ok = true; } }
        else if (t === 1) { a = rnd(11, 78); b = rnd(11, 88 - a); ok = a % 10 + b % 10 < 10 && b >= 10; }
        else if (t === 2) { a = rnd(25, 99); b = rnd(11, a - 10); ok = a % 10 >= b % 10; }
        else if (t === 3) { a = rnd(15, 79); b = rnd(12, 99 - a); ok = a % 10 + b % 10 >= 10 && b >= 10; }
        else if (t === 4) { a = rnd(31, 99); b = rnd(12, a - 10); ok = a % 10 < b % 10; }
        else { a = rnd(3, 10) * 10; b = rnd(11, a - 5); ok = b % 10 > 0; }
      }
      return { a, b, op };
    },
    show(p, q) {
      q.ans = p.op === '+' ? p.a + p.b : p.a - p.b; bubble(eqH([p.a, p.op, p.b, '=', '?']));
      W.innerHTML = `<div class="bags"><span class="bag" style="animation-delay:.05s">${fr(pick(FK))}<b>${p.a}</b></span><span class="opb">${p.op}</span><span class="bag" style="animation-delay:.15s">${fr(pick(FK))}<b>${p.b}</b></span></div>`;
      keypad(v => v === q.ans);
    },
    hint(p) {
      const T = x => x - x % 10, u = x => x % 10;
      const text = p.op === '+' ? `${T(p.a)} + ${T(p.b)} = <em>${T(p.a) + T(p.b)}</em> &nbsp;&nbsp; ${u(p.a)} + ${u(p.b)} = <em>${u(p.a) + u(p.b)}</em>`
        : `${p.a} − ${T(p.b)} = <em>${p.a - T(p.b)}</em> &nbsp;&nbsp; ${p.a - T(p.b)} − ${u(p.b)} = <em>?</em>`;
      W.innerHTML = `<div class="hintbox"><div style="display:flex;gap:16px;align-items:center;direction:ltr">${blocks(p.a)}${p.op === '+' ? '<b style="font-size:34px">+</b>' + blocks(p.b) : ''}</div><div class="ht">${text}</div></div>`;
    },
  },
  pizza: { track: 'B', name: 'שברים בפיצה', levels: 4, n: 8,
    make(lv) {
      const t = pick([['name', 'big'], ['name', 'big', 'eq'], ['big', 'eq', 'name'], ['big', 'eq', 'eq', 'big']][lv]);
      if (t === 'name') { const n = lv ? pick([3, 4, 5, 6, 8]) : pick([2, 3, 4]); return { t, n, k: rnd(1, n - 1) }; }
      if (t === 'eq') { const [a, b, m] = pick(lv < 2 ? [[1, 2, 4], [1, 2, 6], [1, 2, 8]] : [[1, 2, 4], [1, 2, 6], [1, 2, 8], [1, 3, 6], [2, 3, 6], [1, 4, 8], [3, 4, 8], [1, 3, 9], [2, 4, 8]]); return { t, a, b, m }; }
      let f1, f2; const D = lv >= 2 ? [2, 3, 4, 5, 6, 8] : [3, 4, 6, 8];
      for (let n = 0; n < 200; n++) {
        if (lv === 0) { const d = pick(D); f1 = [rnd(1, d - 1), d]; f2 = [rnd(1, d - 1), d]; }
        else if (lv === 1) { f1 = [1, pick([2, 3, 4, 6, 8])]; f2 = [1, pick([2, 3, 4, 6, 8])]; }
        else { const d1 = pick(D), d2 = pick(D); f1 = [rnd(1, d1 - 1), d1]; f2 = [rnd(1, d2 - 1), d2]; }
        if (Math.abs(f1[0] / f1[1] - f2[0] / f2[1]) > (lv >= 2 ? .07 : .01)) break;
      }
      return { t, f1, f2, sym: lv >= 2 };
    },
    show(p, q) {
      W.dataset.flex = '';
      if (p.t === 'name') {
        q.ans = p.k + '/' + p.n; bubble('<b class="word">כמה פיצה נשארה?</b>');
        W.innerHTML = `<div class="pzw" style="max-width:min(100%,62vh)">${pizza(p.n, p.k)}</div>`;
        const opts = [[p.k, p.n]]; const cand = mix([[p.n - p.k, p.n], [p.k, p.n + (p.n < 8 ? 1 : -1)], [Math.min(p.k + 1, p.n), p.n], [p.n, p.k], [Math.max(1, p.k - 1), p.n]]);
        cand.forEach(c => { if (opts.length < 3 && c[0] > 0 && !opts.some(o => o[0] * c[1] === c[0] * o[1])) opts.push(c); });
        tiles(mix(opts), o => frac(o[0], o[1]), o => o[0] === p.k && o[1] === p.n);
      } else if (p.t === 'big') {
        const v1 = p.f1[0] / p.f1[1], v2 = p.f2[0] / p.f2[1]; q.ans = v1 > v2 ? 0 : 1;
        bubble('<b class="word">איפה יש יותר פיצה?</b>'); W.dataset.flex = '1';
        const card = (f, i) => `<button class="pzw pick" id="c${i + 1}" data-i="${i}">${p.sym ? `${frac(f[0], f[1]).replace('frac', 'frac solo')}` : pizza(f[1], f[0]) + frac(f[0], f[1])}</button>`;
        W.innerHTML = card(p.f1, 0) + card(p.f2, 1);
        W.onclick = e => { const c = e.target.closest('.pick'); if (!c || G.lock) return; P.sfx.tap(); if (+c.dataset.i === q.ans) { c.classList.add('yes'); right(); } else { c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); wrong(); } };
        padNone();
      } else {
        q.ans = p.a * p.m / p.b; q.sel = new Set(); W.dataset.flex = '1';
        bubble(eqH([frac(p.a, p.b), '=', `<span class="frac"><i><span class="slot" id="ans">?</span></i><i>${p.m}</i></span>`]));
        const draw = groups => { $('mine').innerHTML = pizza(p.m, 0, { sel: q.sel, tap: true, groups }); };
        W.innerHTML = `<div class="pzw">${pizza(p.b, p.a)}${frac(p.a, p.b)}</div><b class="eqs">=</b><div class="pzw" id="mine"></div>`; draw();
        $('mine').onclick = e => { const s = e.target.closest('[data-i]'); if (!s || G.lock) return; const i = +s.dataset.i; q.sel.has(i) ? q.sel.delete(i) : q.sel.add(i); draw(q.groups); P.tone(q.sel.has(i) ? 620 : 420, .08, { type: 'sine', vol: .08 }); const a = $('ans'); a.textContent = q.sel.size || '?'; a.classList.toggle('typed', q.sel.size > 0); };
        goBtn(CHECK, () => { if (q.sel.size === q.ans) { fillAns(q.ans); right(); } else wrong(); }, 1);
        q.draw = draw;
      }
    },
    hint(p, q) {
      if (p.t === 'name') { const pz = W.querySelector('.pz'); if (pz) pz.querySelectorAll('path[data-i]').forEach((s, i) => later(() => { s.style.transformOrigin = '60px 60px'; s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 400 }); P.tone(500 + i * 40, .08, { type: 'sine', vol: .07 }); }, i * 260)); }
      else if (p.t === 'big') { W.querySelectorAll('.pick').forEach((c, i) => { const f = i ? p.f2 : p.f1; c.innerHTML = pizza(f[1], f[0]) + frac(f[0], f[1]); }); }
      else { q.groups = p.b; q.draw(p.b); }
    },
  },
  rush: { track: 'B', name: 'שעת עומס', levels: 1, n: 0 },
};
const fkey = (a, b) => Math.min(a, b) + 'x' + Math.max(a, b);
function mixFacts(n) {
  const out = mix(S.miss).slice(0, 4).map(k => { const [a, b] = k.split('x').map(Number); return Math.random() < .5 ? [a, b] : [b, a]; });
  const w = []; for (let t = 2; t <= 10; t++) for (let i = 0; i < 4 - (S.tb[t] || 0); i++) w.push(t); if (!w.length) for (let t = 2; t <= 10; t++) w.push(t);
  while (out.length < n) { const t = pick(w), k = rnd(2, 10), f = Math.random() < .5 ? [t, k] : [k, t]; if (!out.some(o => o[0] === f[0] && o[1] === f[1])) out.push(f); }
  return mix(out);
}
const addMiss = k => { if (k && !S.miss.includes(k)) { S.miss.push(k); if (S.miss.length > 24) S.miss.shift(); } };
const dropMiss = k => { const i = S.miss.indexOf(k); if (i >= 0) S.miss.splice(i, 1); };

// ---------- screens ----------
const screens = ['menu', 'hub', 'tables', 'game', 'end'];
const show = id => screens.forEach(s => $(s).classList.toggle('hidden', s !== id));
const purse = () => { ['purse1', 'purse2'].forEach(id => $(id).innerHTML = COIN_IC + `<span>${S.coins}</span>`); };

function menu() {
  stopAll(); show('menu'); purse(); $('stall').innerHTML = stall();
  const little = `<svg viewBox="0 0 200 150"><ellipse cx="100" cy="140" rx="40" ry="6" fill="#4a10301a"/><g transform="translate(70 70) scale(.17)">${A.draw('bunny', { mood: 'happy' })}</g><g transform="translate(18 74) scale(.36)">${FRUIT.apple}</g><g transform="translate(144 82) scale(.3)">${FRUIT.straw}</g></svg>`;
  const big = `<svg viewBox="0 0 200 150"><ellipse cx="100" cy="146" rx="80" ry="6" fill="#4a10301a"/><g transform="translate(26 -8) scale(.37)">${A.draw('elephant', { mood: 'happy', hat: 'straw' })}</g></svg>`;
  $('tracks').innerHTML = `<button class="tr" data-t="L">${little}<b>1 2 3</b><small>ספירה וכסף</small></button><button class="tr" data-t="B">${big}<b>7 × 8</b><small>כפל ושברים</small></button>`;
  const nx = UNL.find(u => S.coins < u.at), prev = UNL.filter(u => S.coins >= u.at).pop();
  if (nx) { const from = prev ? prev.at : 0, pct = Math.round((S.coins - from) / (nx.at - from) * 100); $('next').innerHTML = `<span class="th">${thumb(nx)}</span><span class="tx">עוד ${nx.at - S.coins} מטבעות: ${nx.name}<span class="meterbar"><i style="width:${pct}%"></i></span></span>`; $('next').classList.remove('hidden'); }
  else { $('next').innerHTML = `<span class="th">${thumb(UNL[UNL.length - 1])}</span><span class="tx">הדוכן הכי יפה בשוק!</span>`; }
}
$('tracks').addEventListener('click', e => { const b = e.target.closest('.tr'); if (!b) return; P.unlock(); P.sfx.pop(); if (!greeted) { greeted = true; P.say(L.hi); } hub(b.dataset.t); });
let greeted = false;

function hub(t) {
  if (t) track = t; stopAll(); show('hub'); purse(); $('hubT').textContent = track === 'L' ? 'מה מוכרים?' : 'מה פותרים?';
  const ids = Object.keys(ACT).filter(k => ACT[k].track === track);
  $('acts').innerHTML = ids.map((id, i) => {
    const a = ACT[id]; let meta;
    if (id === 'tables') { const n = Object.values(S.tb).filter(v => v >= 3).length; meta = `${STAR(n > 0)}<span class="cn9">${n} / 9</span>`; }
    else if (id === 'rush') meta = S.rush ? `שיא: ${S.rush}` : 'דקה אחת';
    else meta = `<span class="st3">${[0, 1, 2].map(j => STAR(j < (S.st[id] || 0))).join('')}</span>` + (a.levels > 1 ? `<span class="pips">${[...Array(a.levels)].map((_, j) => `<i class="${j <= (S.lv[id] || 0) ? 'on' : ''}"></i>`).join('')}</span>` : '');
    return `<button class="act" style="--i:${i}" data-a="${id}">${ICON[id]}<b>${a.name}</b><span class="meta">${meta}</span></button>`;
  }).join('');
}
$('acts').addEventListener('click', e => { const b = e.target.closest('.act'); if (!b) return; P.unlock(); P.sfx.pop(); const id = b.dataset.a; if (id === 'tables') tablesMenu(); else if (id === 'rush') startRush(); else start(id); });
$('hubBack').onclick = () => { P.sfx.tap(); menu(); };

function tablesMenu() {
  stopAll(); show('tables'); const nxt = [2, 3, 4, 5, 6, 7, 8, 9, 10].find(t => (S.tb[t] || 0) < 3);
  $('tgrid').innerHTML = [2, 3, 4, 5, 6, 7, 8, 9, 10].map((t, i) => `<button class="tb${t === nxt ? ' next' : ''}" style="--i:${i}" data-t="${t}" aria-label="לוח ${t}"><b>×${t}</b><span class="st3">${[0, 1, 2].map(j => STAR(j < (S.tb[t] || 0))).join('')}</span></button>`).join('')
    + `<button class="tb all" style="--i:9" data-t="mix"><svg viewBox="0 0 24 24" fill="none" stroke="#4a1030" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h4l10 10h4M3 17h4l10-10h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg><b>הכול ביחד</b></button>`;
}
$('tgrid').addEventListener('click', e => { const b = e.target.closest('.tb'); if (!b) return; P.sfx.pop(); start('tables', b.dataset.t === 'mix' ? 'mix' : +b.dataset.t); });
$('tbBack').onclick = () => { P.sfx.tap(); hub(); };

// ---------- a round ----------
function start(act, opt) {
  P.unlock(); stopAll(); const a = ACT[act];
  G = { act, opt, lv: Math.min(S.lv[act] || 0, a.levels - 1), total: a.n, done: 0, wrong: 0, first: 0, again: [], extra: 0, fits: [], lock: false, rush: false };
  if (a.init) a.init(G);
  show('game'); paintProg(); next();
  P.music(track === 'L' ? [0, 4, 7, 4, 9, 7, 4, null, 5, 9, 12, 9, 7, 4, 2, null] : [0, 7, 4, 7, 2, 7, 5, 7, 4, 9, 7, 12, 9, 7, 4, null], { root: track === 'L' ? 330 : 294, beat: track === 'L' ? 250 : 220, vol: .015 });
}
function paintProg() {
  if (G.rush) return;
  $('prog').innerHTML = [...Array(G.total)].map((_, i) => `<i class="pd ${i < G.done ? 'on' : ''} ${i === G.done ? 'now' : ''}"></i>`).join('');
}
function next() {
  clearLater(); if (!G) return; G.lock = false; G.fits = []; G.kpOk = null; W.onclick = null; W.dataset.flex = ''; W.className = '';
  if (!G.rush && G.done >= G.total) return finish();
  let p, re = false; const left = G.total - G.done;
  const i = G.again.findIndex(x => x.due <= G.done || left <= G.again.length);
  if (i >= 0) { p = G.again.splice(i, 1)[0].p; re = true; } else { const mk = () => G.rush ? rushMake() : ACT[G.act].make(G.lv, G), sig = x => JSON.stringify(x, (k, v) => k === 'f' || k === 'g' ? undefined : v), old = G.q && sig(G.q.p); p = mk(); for (let n = 0; n < 6 && sig(p) === old && !ACT[G.act].init; n++) p = mk(); }
  G.q = { p, tries: 0, re, act: G.rush ? p.act : G.act };
  if (!G.rush) paintProg();
  custIn(); ACT[G.q.act].show(p, G.q); relayout();
  if (G.q.voice && track === 'L' && (G.done < 2 || G.q.voice.length > 1)) later(() => talk(G.q.voice), 450);
}
function custIn() {
  const pool = custPool(); let c; do c = pick(pool); while (pool.length > 1 && c === G.cu); G.cu = c; drawCust(false);
  const el = $('cust'); el.className = ''; void el.offsetWidth; el.classList.add('in'); P.tone(520, .08, { type: 'sine', vol: .06 }); P.tone(780, .1, { type: 'sine', vol: .06, at: .08 });
}
function drawCust(happy) { $('cust').innerHTML = A.svg(A.head(G.cu.k, { ...G.cu, mood: happy ? 'happy' : undefined }), '30 -70 340 360'); }
function replay() { if (G && G.q && G.q.voice && !G.lock) { clearLater(); talk(G.q.voice); B.classList.remove('pulse'); void B.offsetWidth; B.classList.add('pulse'); } }
$('cust').onclick = replay; B.onclick = replay;

function right() {
  const q = G.q; G.lock = true; clearLater();
  if (G.rush) return rushRight();
  if (!q.tries) { G.first++; dropMiss(q.key); }
  G.done++; drawCust(true); const c = $('cust'); c.className = ''; void c.offsetWidth; c.classList.add('hop');
  P.sfx.good(); P.buzz(15); burst(B, 12); coinToBar();
  later(() => { paintProg(); }, 620);
  later(() => P.say(pick(track === 'L' ? PRAISE : BIGPRAISE)), track === 'L' ? 650 : 150);
  later(next, track === 'L' ? 2000 : 1250);
}
function wrong() {
  const q = G.q; q.tries++; G.wrong++; addMiss(q.key);
  if (G.rush) return rushWrong();
  if (q.tries === 1 && !q.re && G.extra < 4) { G.again.push({ p: q.p, due: G.done + 2 }); G.extra++; G.total++; paintProg(); const d = $('prog').lastElementChild; if (d) d.classList.add('add'); }
  P.tone(392, .2, { type: 'sine', vol: .08 }); P.tone(330, .24, { type: 'sine', vol: .07, at: .12 });
  const c = $('cust'); c.className = ''; void c.offsetWidth; c.classList.add('tilt');
  later(() => { if (track === 'B') P.say(L.hint); ACT[q.act].hint && ACT[q.act].hint(q.p, q); }, 450);
}

function finish() {
  G.lock = true; P.stopMusic(); clearLater(); const a = ACT[G.act], w = G.wrong, stars = w <= 1 ? 3 : w <= 3 ? 2 : 1;
  if (G.act === 'tables') { if (G.opt !== 'mix') S.tb[G.opt] = Math.max(S.tb[G.opt] || 0, stars); }
  else S.st[G.act] = Math.max(S.st[G.act] || 0, stars);
  let lvMsg = '';
  if (a.levels > 1) { const lv = S.lv[G.act] || 0; if (w <= 1 && lv < a.levels - 1) { S.lv[G.act] = lv + 1; lvMsg = ' · עלית שלב!'; } else if (w >= Math.ceil(G.total * .6) && lv > 0) S.lv[G.act] = lv - 1; }
  const earned = G.first + stars * 2;
  endScreen({ title: 'סגרנו את הדוכן!', stars, sum: `${G.first} מתוך ${G.done} בפעם הראשונה${lvMsg}`, earned, voice: L.closed });
}
function endScreen(o) {
  const before = S.coins; S.coins += o.earned; save(); const got = UNL.filter(u => before < u.at && S.coins >= u.at);
  $('endT').textContent = o.title; $('sum').textContent = o.sum;
  $('stars').innerHTML = [0, 1, 2].map(i => STAR(i < o.stars).replace('<svg', `<svg style="--i:${i}"`)).join('');
  $('earn').innerHTML = `${COIN_IC}<span>+${o.earned}</span>`;
  const pool = mix(custPool()).slice(0, 3); $('party').innerHTML = pool.map((c, i) => A.svg(A.draw(c.k, { ...c, mood: 'happy' }), '0 -70 400 495', `style="--i:${i}"`)).join('');
  const nu = got[got.length - 1]; $('newit').classList.toggle('hidden', !nu);
  if (nu) $('newit').innerHTML = `${thumb(nu)}<span><small>${nu.cust ? 'לקוח חדש בשוק' : 'חדש בדוכן'}</small>${nu.name}</span>`;
  show('end'); P.confetti(o.stars * 30); P.sfx.win(); P.say(o.voice);
  if (nu) setTimeout(() => { if (!$('end').classList.contains('hidden')) { P.say(nu.cust ? L.newCust : L.newDeco); P.confetti(50); } }, 2600);
}
$('again').onclick = () => { P.sfx.tap(); if (G && G.rush) startRush(); else if (G) start(G.act, G.opt); };
$('home').onclick = () => { P.sfx.tap(); if (G && G.act === 'tables') tablesMenu(); else hub(); };
$('back').onclick = () => { P.sfx.tap(); const t = G && G.act === 'tables'; stopAll(); t ? tablesMenu() : hub(); };
function stopAll() { clearLater(); P.stopMusic(); P.hush(); if (G) { G.lock = true; clearInterval(G.tick); } }

// ---------- rush hour: one minute, mixed questions, combos ----------
function startRush() {
  P.unlock(); stopAll(); track = 'B';
  G = { act: 'rush', rush: true, left: 60, score: 0, streak: 0, maxStreak: 0, good: 0, wrong: 0, fits: [], again: [], lock: false, done: 0, total: 1e9 };
  show('game');
  $('prog').innerHTML = '<div class="clock" id="clock"><i id="tbar"></i></div><b class="score" id="score">0</b>';
  P.say(L.rush); next();
  P.music([0, 4, 7, 12, 7, 4, 9, 7, 5, 9, 12, 9, 7, 4, 2, 4], { root: 330, beat: 170, vol: .014 });
  let last = performance.now();
  G.tick = setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000; last = now; if (document.hidden || !G || !G.rush) return;
    const before = Math.ceil(G.left); G.left = Math.max(0, G.left - dt); const sec = Math.ceil(G.left);
    $('tbar').style.transform = `scaleX(${G.left / 60})`; $('clock').classList.toggle('late', G.left <= 10);
    if (sec < before && sec <= 5 && sec > 0) P.tone(880, .06, { type: 'sine', vol: .06 });
    if (G.left <= 0) rushEnd();
  }, 100);
}
function rushMake() {
  const d = Math.min(4, G.good / 4 | 0), r = Math.random();
  if (S.miss.length && r < .25) { const [a, b] = pick(S.miss).split('x').map(Number); return Math.random() < .3 && a > 1 ? { act: 'divide', b: a, a: b, c: a * b, f: pick(FK) } : { act: 'tables', a, b, f: pick(FK) }; }
  const T = [[2, 3, 4, 5, 10], [2, 3, 4, 5, 6, 9, 10], [3, 4, 6, 7, 8, 9], [6, 7, 8, 9], [4, 6, 7, 8, 9, 12]][d].filter(x => x <= 10);
  if (r < .55) { const t = pick(T), k = rnd(2, d < 2 ? 6 : 10); return { act: 'tables', a: Math.random() < .5 ? t : k, b: Math.random() < .5 ? k : t, f: pick(FK) }; }
  if (r < .75 && d >= 1) { const b = pick(T), a = rnd(2, 10); return { act: 'divide', b, a, c: a * b, f: pick(FK) }; }
  return { act: 'mental', ...ACT.mental.make([0, 1, 3, 4, 5][d]) };
}
function rushRight() {
  const q = G.q; G.good++; G.streak++; G.maxStreak = Math.max(G.maxStreak, G.streak); if (!q.tries) dropMiss(q.key);
  const mult = 1 + Math.min(4, G.streak / 3 | 0), pts = 10 * mult; G.score += pts; $('score').textContent = G.score;
  const r = B.getBoundingClientRect(), pl = document.createElement('b'); pl.className = 'plus'; pl.textContent = '+' + pts; pl.style.left = r.left + r.width / 2 - 30 + 'px'; pl.style.top = r.top + 'px'; document.body.appendChild(pl); setTimeout(() => pl.remove(), 950);
  [0, 4, 7].forEach((n, i) => P.tone(523 * Math.pow(2, (n + Math.min(G.streak, 12)) / 12), .12, { type: 'sine', vol: .09, at: i * .05 }));
  drawCust(true); burst(B, 8); comboPaint(); const cb = $('combo'); if (cb) squash(cb); if (G.streak && G.streak % 5 === 0) { P.say(L.streak); P.confetti(24); }
  later(next, 420);
}
function rushWrong() {
  G.streak = 0; comboPaint(); P.tone(330, .2, { type: 'sine', vol: .08 }); const c = $('cust'); c.className = ''; void c.offsetWidth; c.classList.add('tilt');
  later(() => ACT[G.q.act].hint(G.q.p, G.q), 300);
}
function rushEnd() {
  clearInterval(G.tick); G.lock = true; P.stopMusic(); clearLater();
  const rec = G.score > (S.rush || 0); if (rec) S.rush = G.score; const stars = G.score >= 400 ? 3 : G.score >= 180 ? 2 : 1;
  endScreen({ title: 'נגמר הזמן!', stars, sum: `${G.score} נקודות · ${G.good} תשובות · רצף הכי ארוך ${G.maxStreak}` + (rec ? ' · שיא חדש!' : ` · השיא: ${S.rush}`), earned: Math.max(2, Math.round(G.score / 25)), voice: rec ? L.record : L.timeUp });
}
// rush hour shows the combo on the stage
const comboPaint = () => { if (!G || !G.rush) return; let el = $('combo'); if (!el) { el = document.createElement('div'); el.id = 'combo'; W.appendChild(el); } const m = 1 + Math.min(4, G.streak / 3 | 0); el.textContent = '×' + m; el.classList.toggle('hidden', m < 2); };

// ---------- housekeeping ----------
let rz; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { if (G && !$('game').classList.contains('hidden')) relayout(); }); });
document.addEventListener('visibilitychange', () => { if (document.hidden) P.hush(); });
document.querySelectorAll('.mute').forEach(P.muteButton);
new MutationObserver(() => comboPaint()).observe(W, { childList: true });
if (/^(localhost|127\.)/.test(location.hostname)) window.__math = { get G() { return G; }, S, ACT, start, startRush, menu, hub, finish: () => finish(), set left(v) { if (G) G.left = v; } };
menu();
})();
