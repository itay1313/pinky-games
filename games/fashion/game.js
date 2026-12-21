(function () {
'use strict';
const $ = id => document.getElementById(id), P = Pinky, A = Animals, N = 720, pick = a => a[Math.random() * a.length | 0];
const COLORS = ['#4a1030', '#f0385b', '#ff8fb8', '#ff9a3c', '#ffc93c', '#5aa84e', '#2bb3a3', '#4fa8e8', '#9d7bd8', '#a86f42'];
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const TOOLS = [['thin', 'קו דק', ico('<circle cx="12" cy="12" r="2.5" fill="currentColor"/>')], ['thick', 'קו עבה', ico('<circle cx="12" cy="12" r="7" fill="currentColor"/>')], ['bucket', 'דלי צבע', ico('<path d="M5 11l7-7 8 8-7 7c-1 1-2.5 1-3.5 0L5 14.5c-1-1-1-2.5 0-3.5zM5 12h14M21 16c1 1.6 1.5 2.3 1.5 3.2a1.5 1.5 0 0 1-3 0c0-.9.5-1.6 1.5-3.2z"/>')], ['eraser', 'מחק', ico('<path d="M8 19h11M4.5 14.5l9-9c1-1 2-1 3 0l3 3c1 1 1 2 0 3L12 19H8.5l-4-4z M9 10l6 6"/>')], ['undo', 'ביטול', ico('<path d="M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-4"/>')], ['clear', 'דף חדש', ico('<path d="M6 3h8l5 5v13H6zM14 3v5h5M12.5 11.5v6M9.5 14.5h6"/>')], ['photo', 'צילום של ציור', ico('<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>')]];
const fillC = $('fill').getContext('2d', { willReadFrequently: true }), inkC = $('ink').getContext('2d', { willReadFrequently: true });
let strokes = [], color = COLORS[1], tool = 'thick', undo = [], photo = null, cur = null, word = null, sure = 0, list = [], taught = false, timer, said = '', idle;

// ---- the paper ---------------------------------------------------------------------------------------------------
$('colors').innerHTML = COLORS.map((c, i) => `<button class="cr" data-c="${c}" aria-label="צבע ${i + 1}"><svg viewBox="0 0 40 100" preserveAspectRatio="xMidYMin meet"><path d="M20 2L34 32V100H6V32Z" fill="#f7dda4"/><path d="M20 2L26 15H14Z" fill="${c}"/><path d="M6 32q4.7 7 9.3 0 4.7 7 9.4 0 4.6 7 9.3 0V100H6Z" fill="${c}"/><path d="M15.3 36V100M24.7 36V100" stroke="#fff" stroke-opacity=".25" stroke-width="2"/></svg></button>`).join('');
$('tools').innerHTML = TOOLS.map(t => `<button class="tool" data-t="${t[0]}" aria-label="${t[1]}">${t[2]}</button>`).join('');
function ui() { document.querySelectorAll('.cr').forEach(b => b.classList.toggle('on', b.dataset.c === color)); document.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.t === tool)); const blank = isBlank(); $('idea').style.opacity = blank ? 1 : 0; $('sew').style.opacity = blank ? .55 : 1; }
const isBlank = () => !strokes.length && !photo && !undo.filled;
function size() { const g = $('draw').getBoundingClientRect(), p = $('paper'); if (!g.width) return; p.style.width = p.style.height = '0px'; const wide = matchMedia('(orientation:landscape) and (min-width:560px)').matches, cs = getComputedStyle($('draw')), cols = cs.gridTemplateColumns.split(' ').map(parseFloat), rows = cs.gridTemplateRows.split(' ').map(parseFloat), gap = parseFloat(cs.rowGap), w = cols[0], h = wide ? rows[0] + rows[1] + gap : rows[1]; p.style.width = p.style.height = Math.max(120, Math.min(w, h) - 14) + 'px'; }
addEventListener('resize', size);
function path(c, s) { c.strokeStyle = c.fillStyle = s.c; c.lineWidth = s.w; c.lineCap = c.lineJoin = 'round'; const p = s.p; c.beginPath(); if (p.length < 3) { c.moveTo(p[0][0], p[0][1]); c.lineTo(p[p.length - 1][0] + .1, p[p.length - 1][1]); } else { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(p[p.length - 1][0], p[p.length - 1][1]); } c.stroke(); }
function paint() { inkC.clearRect(0, 0, N, N); strokes.forEach(s => path(inkC, s)); }
function keep() { undo.push({ s: strokes.map(s => ({ ...s, p: s.p.slice() })), f: fillC.getImageData(0, 0, N, N), photo, filled: undo.filled }); if (undo.length > 12) undo.shift(); }
const at = e => { const r = $('ink').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; };
function bucket(x, y) {
  x = Math.round(Math.max(0, Math.min(N - 1, x))); y = Math.round(Math.max(0, Math.min(N - 1, y))); const line = inkC.getImageData(0, 0, N, N).data;
  if (line[(y * N + x) * 4 + 3] > 120) { let best = null, bd = 1e9; strokes.forEach(s => s.p.forEach(p => { const d = Math.hypot(p[0] - x, p[1] - y); if (d <= bd) { bd = d; best = s; } })); if (best) { best.c = color; paint(); } return; }
  const on = new Uint8Array(N * N), st = [y * N + x]; on[st[0]] = 1; while (st.length) { const i = st.pop(), X = i % N; for (const j of [X ? i - 1 : -1, X < N - 1 ? i + 1 : -1, i - N, i + N]) if (j >= 0 && j < N * N && !on[j] && line[j * 4 + 3] < 120) { on[j] = 1; st.push(j); } }
  const img = fillC.getImageData(0, 0, N, N), d = img.data, n = parseInt(color.slice(1), 16); for (let i = 0; i < on.length; i++) { let v = on[i]; if (!v && line[i * 4 + 3]) for (let k = 1; k < 5 && !v; k++) v = on[i - k] || on[i + k] || on[i - k * N] || on[i + k * N]; if (v) { d[i * 4] = n >> 16; d[i * 4 + 1] = n >> 8 & 255; d[i * 4 + 2] = n & 255; d[i * 4 + 3] = 255; } }
  fillC.putImageData(img, 0, 0); undo.filled = true; P.tone(260, .25, { type: 'sine', to: 620, vol: .12 });
}
function erase(x, y) { const R = 34; strokes = strokes.flatMap(s => { const out = []; let run = []; s.p.forEach(p => { if (Math.hypot(p[0] - x, p[1] - y) < R + s.w / 2) { if (run.length) out.push({ ...s, p: run }); run = []; } else run.push(p); }); if (run.length) out.push({ ...s, p: run }); return out.filter(q => q.p.length > 1 || s.p.length === 1); }); fillC.save(); fillC.globalCompositeOperation = 'destination-out'; fillC.beginPath(); fillC.arc(x, y, R, 0, 7); fillC.fill(); fillC.restore(); paint(); }
const scratch = P.loop('bandpass', 2600, 1.2);
$('ink').addEventListener('pointerdown', e => { if (cur) return; e.preventDefault(); P.unlock(); clearTimeout(idle); $('ink').setPointerCapture(e.pointerId); const [x, y] = at(e); keep(); if (tool === 'bucket') { bucket(x, y); ui(); think(); return; } cur = { id: e.pointerId, x, y }; if (tool === 'eraser') erase(x, y); else { cur.s = { c: color, w: tool === 'thin' ? 11 : 24, p: [[x, y]] }; strokes.push(cur.s); path(inkC, cur.s); } ui(); });
$('ink').addEventListener('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = at(ev), d = Math.hypot(x - cur.x, y - cur.y); if (d < 3) continue; if (cur.s) { cur.s.p.push([x, y]); const q = cur.s.p; path(inkC, { ...cur.s, p: q.slice(-3) }); } else { for (let k = 1, n = Math.ceil(d / 20); k <= n; k++) erase(cur.x + (x - cur.x) * k / n, cur.y + (y - cur.y) * k / n); } scratch.set(.03, 2200 + d * 20); cur.x = x; cur.y = y; } });
const up = e => { if (!cur || e.pointerId !== cur.id) return; cur = null; scratch.set(0); paint(); ui(); think(); };
$('ink').addEventListener('pointerup', up); $('ink').addEventListener('pointercancel', up);
$('colors').addEventListener('click', e => { const b = e.target.closest('.cr'); if (!b) return; color = b.dataset.c; if (tool === 'eraser') tool = 'thick'; P.tone(380 + COLORS.indexOf(color) * 40, .07, { vol: .08 }); ui(); });
$('tools').addEventListener('click', e => { const b = e.target.closest('.tool'); if (!b) return; const t = b.dataset.t; P.unlock(); P.sfx.tap(); if (t === 'undo') { const u = undo.pop(); if (u) { strokes = u.s; photo = u.photo; undo.filled = u.filled; fillC.putImageData(u.f, 0, 0); paint(); ui(); think(); } } else if (t === 'clear') { if (!isBlank()) keep(); blank(); } else if (t === 'photo') $('file').click(); else { tool = t; ui(); } });
function blank() { strokes = []; photo = null; undo.filled = false; fillC.clearRect(0, 0, N, N); paint(); word = null; list = []; taught = false; said = ''; ui(); greet(); }

// a photo of a drawing on paper: drop the paper, keep the crayon. It never leaves the device.
$('file').addEventListener('change', async () => {
  const f = $('file').files[0]; $('file').value = ''; if (!f) return; let im; try { im = await createImageBitmap(f); } catch (_) { talk('את התמונה הזאת לא הצלחתי לפתוח'); return; } keep(); strokes = []; undo.filled = true; paint();
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }), k = Math.min(N / im.width, N / im.height) * .96; g.drawImage(im, (N - im.width * k) / 2, (N - im.height * k) / 2, im.width * k, im.height * k);
  const s = document.createElement('canvas'); s.width = s.height = 24; const h = s.getContext('2d'); h.drawImage(c, 0, 0, 24, 24); const lo = h.getImageData(0, 0, 24, 24).data, light = []; for (let i = 0; i < 576; i++) light.push(lo[i * 4 + 3] < 250 ? -1 : Math.max(lo[i * 4], lo[i * 4 + 1], lo[i * 4 + 2]));
  const paper = light.map((_, i) => { const v = [], X = i % 24, Y = i / 24 | 0; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const q = light[(Y + a) * 24 + X + b]; if (X + b >= 0 && X + b < 24 && q >= 0) v.push(q); } v.sort((a, b) => b - a); return v[v.length >> 3] || 255; });
  const img = g.getImageData(0, 0, N, N), d = img.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; if (!d[i + 3]) continue; const ref = paper[Math.min(23, y * 24 / N | 0) * 24 + Math.min(23, x * 24 / N | 0)], mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]), ink = Math.max((ref - mx) / ref * 3 - .45, (mx - mn) / (mx || 1) * 3.4 - .75); d[i + 3] = Math.max(0, Math.min(1, ink)) * 255; }
  fillC.clearRect(0, 0, N, N); fillC.putImageData(img, 0, 0); photo = small(img); ui(); think();
});
function small(img) { // photo → 28×28, with the line fattened or kept to the width the network knows
  const d = img.data, on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && d[(y * N + x) * 4 + 3] > 110; let a = N, b = N, c = 0, e = 0, area = 0, edge = 0; for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (on(x, y)) { let n = 0; for (const [p, q] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (on(x + p, y + q)) n++; if (!n) continue; area++; edge += 4 - n; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); }
  if (c <= a || !area) return null; const z = 24.5 / Math.max(c - a, e - b), w = area / edge * 2 * 2 * z, r = Math.max(.1, .78 - w / 2), out = new Float32Array(784);
  for (let y = b; y <= e; y += 2) for (let x = a; x <= c; x += 2) if (on(x, y)) { const X = 14 + (x - (a + c) / 2) * z, Y = 14 + (y - (b + e) / 2) * z; for (let v = Math.max(0, Y - r - 1 | 0); v <= Math.min(27, Y + r + 1); v++) for (let u = Math.max(0, X - r - 1 | 0); u <= Math.min(27, X + r + 1); u++) { const q = Math.min(1, r + .5 - Math.hypot(u + .5 - X, v + .5 - Y)); if (q > out[v * 28 + u]) out[v * 28 + u] = q; } } return out;
}

// ---- the tailor: looks at the paper after every line -------------------------------------------------------------
$('tailor').innerHTML = A.svg(A.head('cat', { glasses: 'round', mood: 'happy' }) , '70 -2 260 260'); const name = w => Looks.WORDS[w][0];
function talk(s, speak = true) { $('bubble').textContent = s; if (speak) P.say(s); }
function greet() { $('bubble').textContent = 'מה נצייר היום? כל ציור הופך לבגד.'; clearTimeout(idle); idle = setTimeout(suggest, 9000); }
function suggest() { if (!isBlank() || $('draw').classList.contains('hidden')) return; hop(); talk(`אולי ${pick(['חתול', 'דג', 'פרח', 'כוכב', 'פרפר', 'גלידה', 'קשת בענן', 'לב', 'כתר', 'שמש', 'ארנב', 'תות', 'גיטרה', 'איש שלג', 'ציפור'])}?`); }
function hop() { $('tailor').classList.add('hop'); setTimeout(() => $('tailor').classList.remove('hop'), 260); }
$('tailor').onclick = () => { P.unlock(); if (isBlank()) suggest(); else { hop(); if (word) P.say(name(word)); } };
function think() { clearTimeout(timer); if (!Brain.ready) return; timer = setTimeout(() => { if (taught && strokes.length) return; list = Brain.guess(strokes.map(s => s.p), Looks.allowed, photo); const top = list[0]; sure = top ? top.p : 0; word = sure > .3 ? top.name : null; chips(); if (word && sure > .5 && said !== word) { said = word; hop(); P.say(`${name(word)}?`); } }, 380); }
function chips() {
  const b = $('bubble'); if (isBlank()) { greet(); return; } if (!list.length) { b.textContent = 'איזה יופי! עוד קצת…'; return; }
  const show = list.filter((g, i) => !i || g.p > .04).slice(0, 3); b.innerHTML = `<span>${word ? (sure > .7 ? 'זה' : 'אולי') : 'מה זה? אולי'}</span>` + show.map(g => `<button class="chip ${g.name === word ? 'on' : ''}" data-w="${g.name}">${name(g.name)}</button>`).join('');
}
$('bubble').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const first = list[0] && list[0].name; word = b.dataset.w; sure = 1; said = word; P.sfx.good(); P.say(name(word)); if (word !== first) { const m = Brain.teach(word); if (m) P.store.set('studio_brain', m); } taught = true; chips(); });

// ---- sewing ---------------------------------------------------------------------------------------------------------
const KINDS = [['auto', 'הפתעה', '<path d="M12 3l2.4 5.8L20 11l-5.6 2.2L12 19l-2.4-5.8L4 11l5.6-2.2z" fill="currentColor"/><path d="M19 16v5M16.5 18.5h5"/>'], ['dress', 'שמלה', '<path d="M9 3v4l-5 14h16L15 7V3M9 5c1 2 5 2 6 0M8.5 9h7"/>'], ['aline', 'חצאית', '<path d="M8 5h8l4 14H4zM8 8.5h8"/>'], ['pants', 'מכנסיים', '<path d="M7 3h10l2 18h-5l-2-11-2 11H5zM7 6.5h10"/>'], ['shorts', 'מכנסיים קצרים', '<path d="M6 6h12l2 12h-6.5L12 13l-1.5 5H4zM6 9h12"/>'], ['overalls', 'אוברול', '<path d="M8 3v5h8V3M7 11V8h10v3l1 10h-4.5L12 14l-1.5 7H6z"/>']];
let score = 4, idea = 0, kind = 'auto', doll = P.store.get('studio_doll', 0) || 0, look, print, tile, walkT = [], n = 0, saved = false, current = null;
$('kinds').innerHTML = KINDS.map(k => `<button class="opt" data-k="${k[0]}" aria-label="${k[1]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" style="padding:12%">${k[2]}</svg></button>`).join('');
$('dolls').innerHTML = Looks.DOLLS.map((_, i) => `<button class="opt" data-d="${i}" aria-label="דוגמן ${i + 1}"><svg viewBox="112 34 176 176">${Looks.draw({ doll: i, look: { base: '#8fe0c4', alt: '#f0385b', top: 'short', bot: 'aline', mode: 'giant', x: {} }, print: '', tile: '', uid: 'd' + i }).replace(/<image[^>]*>/g, '')}</svg></button>`).join('');
// cut the drawing out of the paper: once as a patch with a cream edge, once as a fabric tile
function cut() {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage($('fill'), 0, 0); g.drawImage($('ink'), 0, 0); const d = g.getImageData(0, 0, N, N).data; let a = N, b = N, x2 = 0, y2 = 0; for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) if (d[(y * N + x) * 4 + 3] > 60) { a = Math.min(a, x); x2 = Math.max(x2, x); b = Math.min(b, y); y2 = Math.max(y2, y); }
  if (x2 <= a || y2 <= b) return false; const w = x2 - a + 4, h = y2 - b + 4, S = 220, m = 12, z = (S - m * 2) / Math.max(w, h), o = document.createElement('canvas'); o.width = o.height = S; const q = o.getContext('2d'), dx = (S - w * z) / 2, dy = (S - h * z) / 2;
  for (let i = 0; i < 16; i++) q.drawImage(c, a, b, w, h, dx + Math.cos(i * .3927) * 8, dy + Math.sin(i * .3927) * 8, w * z, h * z); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff6e6'; q.fillRect(0, 0, S, S); q.globalCompositeOperation = 'source-over'; q.drawImage(c, a, b, w, h, dx, dy, w * z, h * z); print = o.toDataURL('image/png');
  const t = document.createElement('canvas'); t.width = t.height = 128; t.getContext('2d').drawImage(c, a, b, w, h, 0, 0, 128, 128); tile = t.toDataURL('image/png'); return true;
}
function dress(sew) {
  look = Looks.plan(word, idea, kind); $('show').style.background = look.scene[0]; $('scene').innerHTML = `<path d="M-400 560Q200 500 800 560V900H-400Z" fill="${look.scene[1]}"/>` + Looks.bits(look.scene); $('doll').innerHTML = Looks.draw({ doll, look, print, tile, uid: 'm' + n++ });
  document.querySelectorAll('#kinds .opt').forEach(b => b.classList.toggle('on', b.dataset.k === kind)); document.querySelectorAll('#dolls .opt').forEach(b => b.classList.toggle('on', +b.dataset.d === doll));
  if (sew) { const s = $('stage'); s.classList.remove('sew'); void s.offsetWidth; s.classList.add('sew'); for (let i = 0; i < 17; i++) P.tone(150 + (i % 2) * 26, .05, { at: i * .095, vol: .09 }); setTimeout(() => { s.classList.remove('sew'); P.sfx.good(); P.buzz(20); }, 1750); } else { twirl(); }
}
function twirl() { const s = $('stage'); s.classList.remove('twirl'); void s.offsetWidth; s.classList.add('twirl'); P.tone(420, .3, { to: 900, vol: .08 }); setTimeout(() => s.classList.remove('twirl'), 820); }
function line(s) { $('talk').textContent = s; P.say(s); }
$('sew').onclick = () => {
  P.unlock(); if (isBlank() || !cut()) { hop(); P.sfx.tap(); talk('קודם מציירים משהו, ואז תופרים'); return; } clearTimeout(timer); clearTimeout(idle);
  if (!taught && Brain.ready && !list.length) { list = Brain.guess(strokes.map(s => s.p), Looks.allowed, photo); word = list[0] && list[0].p > .3 ? list[0].name : null; }
  idea = 0; kind = 'auto'; saved = false; current = null; score = rich(); const fresh = found(word); $('draw').classList.add('hidden'); $('show').classList.remove('hidden'); dress(true); const th = word && Looks.WORDS[word][1]; setTimeout(() => line(!word ? `חליפה ${look.say}!` : th === 'wear' ? `${name(word)}, ${look.say}!` : `חליפת ${name(word)} ${look.say}!`), 1500); if (fresh) setTimeout(() => stamp(fresh), 3300); $('talk').textContent = 'תופרים…'; P.music([0, 4, 7, 4, 9, 7, 4, 2], { root: 349, beat: 250, vol: .013 });
};
$('more').onclick = () => { idea = (idea + 1) % 3; saved = false; current = null; dress(true); line(pick(['ואולי ככה?', 'הנה עוד רעיון', 'ומה עם זה?'])); };
$('kinds').addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b) return; kind = b.dataset.k; saved = false; current = null; dress(true); line(kind === 'auto' ? 'הפתעה!' : b.getAttribute('aria-label')); });
$('dolls').addEventListener('click', e => { const b = e.target.closest('.opt'); if (!b) return; doll = +b.dataset.d; P.store.set('studio_doll', doll); P.sfx.pop(); dress(false); });
$('doll').onclick = () => { if (!$('show').classList.contains('walk')) twirl(); };
function toDraw(fresh) { stopWalk(); P.stopMusic(); $('show').classList.add('hidden'); $('draw').classList.remove('hidden'); if (fresh) blank(); size(); }
$('back').onclick = () => toDraw(false); $('again').onclick = () => { undo = []; toDraw(true); };

// ---- catwalk ---------------------------------------------------------------------------------------------------------
$('crowd').innerHTML = ['bunny', 'lion', 'panda', 'fox'].map((k, i) => `<div class="fan"><b class="card"></b>${A.svg(A.head(k, { mood: 'happy' }), '62 -34 276 326', `style="--i:${i}"`)}</div>`).join('');
const HEART = `<svg viewBox="0 0 24 24"><path d="M12 21C4 15 1.5 10.5 3.5 6.8 5.3 3.6 9.6 3.4 12 6.6c2.4-3.2 6.7-3 8.5.2 2 3.7-.5 8.2-8.5 14.2z" fill="#f0385b"/></svg>`;
// the judges: more colours and a filled-in drawing earn more hearts, never fewer than three
function rich() { if (photo) return 4; const c = new Set(strokes.map(s => s.c)).size; return 3 + (c >= 2 ? 1 : 0) + (c >= 4 || undo.filled ? 1 : 0); }
function judge() {
  const b = current ? (current.rich || 4) : score, cards = [...document.querySelectorAll('#crowd .card')], h = cards.map(() => b), j = Math.random() * 4 | 0; if (h[j] < 5) h[j]++;
  cards.forEach(c => c.classList.remove('up')); cards.forEach((c, i) => { c.innerHTML = HEART + h[i]; walkT.push(setTimeout(() => { c.classList.add('up'); P.tone(523 * Math.pow(2, (h[i] + i) / 12), .18, { type: 'triangle', vol: .08 }); }, 700 + i * 320)); });
  return h.reduce((a, v) => a + v, 0);
}
function stopWalk() { walkT.forEach(clearTimeout); walkT = []; $('show').classList.remove('walk', 'posed'); document.querySelectorAll('#crowd .card').forEach(c => c.classList.remove('up')); }
function flash() { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); P.hiss(.05, 5200, .1); }
$('walk').onclick = () => {
  P.unlock(); stopWalk(); $('stage').classList.remove('sew', 'twirl'); $('talk').textContent = ''; $('show').classList.add('walk'); P.music([0, 0, 12, 0, 7, 0, 10, 7], { root: 220, beat: 180, vol: .03 }); const on = (ms, f) => walkT.push(setTimeout(f, ms)); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!calm) [1500, 2900, 4500, 4900].forEach(m => on(m, flash)); on(4450, () => { $('show').classList.add('posed'); P.stopMusic(); P.sfx.win(); P.confetti(90); const total = judge(); line(pick(['איזה סטייל!', 'מהמם!', 'בראבו!', 'וואו!'])); if (total >= 20) on(2400, () => line('ציון מושלם!')); keepLook(); });
};
function keepLook() { if (saved || current) return; saved = true; const all = P.store.get('studio_closet', []) || []; all.unshift({ look, doll, print, tile, word, rich: score }); P.store.set('studio_closet', all.slice(0, 16)); }
$('save').onclick = () => {
  flash(); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1360" viewBox="0 0 400 680"><rect width="400" height="680" fill="${look.scene[0]}"/><path d="M0 570Q200 530 400 570V680H0Z" fill="${look.scene[1]}"/>${Looks.bits(look.scene)}<g transform="translate(0 22)">${Looks.draw({ doll, look, print, tile, uid: 'sv' })}</g></svg>`, im = new Image();
  im.onload = async () => { const c = document.createElement('canvas'); c.width = 800; c.height = 1360; const g = c.getContext('2d'); g.drawImage(im, 0, 0); await new Promise(r => setTimeout(r, 180)); g.drawImage(im, 0, 0); c.toBlob(async b => { if (!b) return; const f = new File([b], 'studio.png', { type: 'image/png' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'studio.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }); };
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
};

// ---- worlds: every theme the tailor knows is a world to find, with its own backdrop ------------------------------------
const WORLD = {}; for (const [w, v] of Object.entries(Looks.WORDS)) (WORLD[v[1]] = WORLD[v[1]] || []).push(w); WORLD.magic = [];
const sceneOf = th => Looks.plan(WORLD[th][0]).scene, worlds = () => { const o = P.store.get('studio_worlds', {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; };
function globe(th, on) {
  if (!on) return `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="#ffffff59" stroke="#4a103026" stroke-width="3" stroke-dasharray="7 6"/><text x="50" y="68" text-anchor="middle" font-family="Karantina" font-weight="700" font-size="54" fill="#4a103059">?</text></svg>`;
  const sc = sceneOf(th); // the world's own backdrop, seen through a round window
  return `<svg viewBox="0 0 100 100"><clipPath id="g-${th}"><circle cx="50" cy="50" r="47"/></clipPath><g clip-path="url(#g-${th})"><rect width="100" height="100" fill="${sc[0]}"/><g transform="translate(50 44) scale(1.9) translate(-360 -60)">${Looks.bits(sc)}</g><path d="M-10 74Q50 60 110 74V110H-10Z" fill="${sc[1]}"/></g><circle cx="50" cy="50" r="47" fill="none" stroke="#fff6e6" stroke-width="5"/></svg>`;
}
// remember what was sewn; returns the world when it is a new one
function found(w) { const th = w ? Looks.WORDS[w][1] : 'magic', all = worlds(), fresh = !all[th]; const l = all[th] = Array.isArray(all[th]) ? all[th] : []; if (w && !l.includes(w)) l.push(w); P.store.set('studio_worlds', all); return fresh ? th : null; }
function stamp(th) { if ($('show').classList.contains('hidden') || $('show').classList.contains('walk')) return; const s = $('stamp'); s.innerHTML = globe(th, true) + '<b>עולם חדש!</b>'; s.classList.remove('hidden', 'go'); void s.offsetWidth; s.classList.add('go'); P.sfx.win(); P.confetti(40); P.say('גילינו עולם חדש!'); clearTimeout(stamp.t); stamp.t = setTimeout(() => s.classList.add('hidden'), 2900); }
function paintWorlds() { const all = worlds(), keys = Object.keys(WORLD); $('wcount').textContent = `${keys.filter(k => all[k]).length} מתוך ${keys.length}`; $('globes').innerHTML = keys.map(k => `<button data-w="${k}" aria-label="${all[k] ? 'עולם שגיליתי' : 'עולם שעוד לא גיליתי'}">${globe(k, !!all[k])}</button>`).join(''); $('wname').textContent = 'לוחצים על עולם ושומעים מה מצאתם בו'; }
$('globes').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const th = b.dataset.w, mine = worlds()[th], pool = WORLD[th]; P.sfx.pop(); b.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  if (mine) { const w = mine.length ? pick(mine) : null; $('wname').textContent = w ? mine.map(name).join(' · ') : 'ציור קסם שאין לו שם'; P.say(w ? name(w) : 'הפתעה!'); }
  else if (pool.length) { const w = pick(pool); $('wname').textContent = `אולי ${name(w)}?`; P.say(`${name(w)}?`); }
  else { $('wname').textContent = 'ציור שהחתול לא מכיר'; P.say('הפתעה!'); } });

// ---- wardrobe ---------------------------------------------------------------------------------------------------------
$('open').onclick = () => { P.unlock(); P.sfx.tap(); clearTimeout(idle); const all = P.store.get('studio_closet', []) || []; $('empty').style.display = all.length ? 'none' : ''; paintWorlds(); $('rail').innerHTML = all.map((o, i) => `<button data-i="${i}" style="background:${o.look.scene[0]}" aria-label="בגד ${i + 1}"><svg viewBox="30 0 340 640">${Looks.draw({ ...o, uid: 'c' + i })}</svg></button>`).join(''); $('closet').classList.remove('hidden'); };
$('shut').onclick = () => $('closet').classList.add('hidden');
$('rail').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const o = (P.store.get('studio_closet', []) || [])[b.dataset.i]; ({ doll, print, tile } = o); word = o.word; current = o; score = o.rich || 4; idea = 0; kind = 'auto'; $('closet').classList.add('hidden'); $('draw').classList.add('hidden'); $('show').classList.remove('hidden'); dress(false); look = o.look; $('doll').innerHTML = Looks.draw({ ...o, uid: 'm' + n++ }); $('talk').textContent = ''; taught = true; });

document.querySelectorAll('.mute').forEach(P.muteButton); ui(); size(); greet(); document.fonts?.ready.then(size);
Promise.all([fetch('doodle.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject()), fetch('names.json').then(r => r.json())]).then(([b, l]) => { Brain.load(b, l); Brain.remember(P.store.get('studio_brain', [])); if (!isBlank()) think(); }).catch(() => {}); // no network: everything still works, only without guessing
if (location.hostname === 'localhost') window.__st = { draw: s => { blank(); keep(); strokes = s; paint(); ui(); think(); }, get s() { return { word, sure, list, look, strokes: strokes.length }; } };
})();
