(function () {
'use strict';
const $ = id => document.getElementById(id), A = Animals, P = Pinky, KEY = 'pinky_orchestra_v1', INK = '#4a1030';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const save = Object.assign({ best: 0, tunes: [], done: {}, heart: {} }, P.store.get(KEY, {}));
if (!save.heart || typeof save.heart !== 'object') save.heart = {};
const keep = () => P.store.set(KEY, save);

// Five players, one note each of C major pentatonic (C D E G A): any order sounds friendly.
// Low on the left, high on the right, like a xylophone.
const BAND = [
  { k: 'elephant', c: '#ffc93c', f: 261.63, ins: 'horn' },
  { k: 'panda', c: '#f0385b', f: 293.66, ins: 'flute' },
  { k: 'fox', c: '#2bb3a3', f: 329.63, ins: 'marimba' },
  { k: 'bunny', c: '#4fa8e8', f: 392.00, ins: 'kalimba' },
  { k: 'cat', c: '#ff8fb8', f: 440.00, ins: 'bell' },
];
// Songs, as [player, beats]. Both are traditional and fit the five notes.
const C = 0, D = 1, E = 2, G = 3, Aa = 4;
const half = [[C, 1], [C, 1], [C, 1], [G, 1], [Aa, 1], [Aa, 1], [G, 2], [E, 1], [E, 1], [D, 1], [D, 1], [C, 4]];
// Some songs need an F instead of the A: then the cat sings F and the bunny G (C D E F G), still low to high.
const PENTA = [261.63, 293.66, 329.63, 392.00, 440.00], FIVE = [261.63, 293.66, 329.63, 349.23, 392.00];
const F5 = 3, G5 = 4; // in FIVE
const jon1 = [[G5, 1], [E, 1], [E, 2], [F5, 1], [D, 1], [D, 2], [C, 1], [D, 1], [E, 1], [F5, 1], [G5, 1], [G5, 1], [G5, 2]];
const jon2 = [[G5, 1], [E, 1], [E, 2], [F5, 1], [D, 1], [D, 2], [C, 1], [E, 1], [G5, 1], [G5, 1], [C, 4]];
const joy1 = [[E, 1], [E, 1], [F5, 1], [G5, 1], [G5, 1], [F5, 1], [E, 1], [D, 1], [C, 1], [C, 1], [D, 1], [E, 1]];
const SONGS = [
  { id: 'farm', name: 'לדוד משה הייתה חווה', notes: [...half, ...half] },
  { id: 'lamb', name: 'הכבשה של מרי', notes: [[E, 1], [D, 1], [C, 1], [D, 1], [E, 1], [E, 1], [E, 2], [D, 1], [D, 1], [D, 2], [E, 1], [G, 1], [G, 2], [E, 1], [D, 1], [C, 1], [D, 1], [E, 1], [E, 1], [E, 1], [E, 1], [D, 1], [D, 1], [E, 1], [D, 1], [C, 4]] },
  { id: 'jon', name: 'יונתן הקטן', tune: FIVE, notes: [...jon1, ...jon2, [D, 1], [D, 1], [D, 1], [D, 1], [D, 1], [E, 1], [F5, 2], [E, 1], [E, 1], [E, 1], [E, 1], [E, 1], [F5, 1], [G5, 2], ...jon2] },
  { id: 'joy', name: 'שיר השמחה', tune: FIVE, notes: [...joy1, [E, 1.5], [D, .5], [D, 2], ...joy1, [D, 1.5], [C, .5], [C, 2]] },
];
let pitch = PENTA; // what the band is tuned to right now

// ---------- sound: every animal is its own little instrument ----------
let muted = P.store.get('pinky_muted', false), bus = null, busCtx = null, noise = null;
function out(c) {
  if (bus && busCtx === c) return bus; busCtx = c;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = .003; comp.release.value = .25;
  const warm = c.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 5200; warm.Q.value = .5;
  // a small wooden room, made from decaying soft noise
  const n = c.sampleRate * 1.3 | 0, ir = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let s = 0; for (let i = 0; i < n; i++) { s += (Math.random() * 2 - 1 - s) * .3; d[i] = s * Math.pow(1 - i / n, 3.4); } }
  const rev = c.createConvolver(); rev.buffer = ir; const wet = c.createGain(); wet.gain.value = .3;
  bus = c.createGain(); bus.gain.value = .9; bus.connect(warm); warm.connect(comp); warm.connect(rev); rev.connect(wet).connect(comp); comp.connect(c.destination);
  noise = c.createBuffer(1, c.sampleRate / 2, c.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  return bus;
}
// one partial: sine or triangle, with a percussive or a breathed envelope
function part(c, dest, f, t, { type = 'sine', v = 1, a = .004, d = 1, len = 0, rel = .3, bend = 0, vib = 0 }) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type;
  if (bend) { o.frequency.setValueAtTime(f * bend, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); } else o.frequency.setValueAtTime(f, t);
  let end;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
  if (len) { g.gain.linearRampToValueAtTime(v * .72, t + a + .14); g.gain.setValueAtTime(v * .72, t + len); g.gain.exponentialRampToValueAtTime(.0001, t + len + rel); end = t + len + rel; }
  else { g.gain.exponentialRampToValueAtTime(.0001, t + d); end = t + d; }
  if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * vib, t + .35); l.connect(lg).connect(o.frequency); l.start(t); l.stop(end + .05); }
  o.connect(g).connect(dest); o.start(t); o.stop(end + .05);
}
function breath(c, dest, f, t, v, d) {
  const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.4;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(bp).connect(g).connect(dest); s.start(t, Math.random() * .3, d + .05);
}
const INS = {
  horn(c, o, f, t, v) { // elephant: a round, soft tuba
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .6; lp.frequency.setValueAtTime(350, t); lp.frequency.linearRampToValueAtTime(1500, t + .07); lp.frequency.exponentialRampToValueAtTime(650, t + .6); lp.connect(o);
    part(c, lp, f, t, { type: 'triangle', v: v * .8, a: .05, len: .38, rel: .35, vib: .005 });
    part(c, lp, f * 1.005, t, { type: 'triangle', v: v * .45, a: .06, len: .36, rel: .35 });
    part(c, o, f / 2, t, { v: v * .4, a: .06, len: .36, rel: .3 });
    breath(c, o, f * 3, t, v * .05, .09);
  },
  flute(c, o, f, t, v) { // panda: breathy wooden flute with a late vibrato
    part(c, o, f, t, { v: v * .7, a: .07, len: .42, rel: .28, vib: .008 });
    part(c, o, f * 2, t, { v: v * .1, a: .09, len: .38, rel: .2 });
    part(c, o, f * 3, t, { v: v * .03, a: .1, len: .3, rel: .15 });
    breath(c, o, f * 2.2, t, v * .09, .16);
  },
  marimba(c, o, f, t, v) { // fox: rosewood bar, a soft mallet
    part(c, o, f, t, { v: v, a: .003, d: .95 });
    part(c, o, f * 3.93, t, { v: v * .2, a: .002, d: .14 });
    part(c, o, f * 9.6, t, { v: v * .035, a: .001, d: .035 });
  },
  kalimba(c, o, f, t, v) { // bunny: a plucked metal tine
    part(c, o, f, t, { v: v * .9, a: .002, d: 1.5, bend: 1.012 });
    part(c, o, f * 2.01, t, { v: v * .12, a: .002, d: .5 });
    part(c, o, f * 5.85, t, { v: v * .13, a: .001, d: .12 });
    breath(c, o, 3400, t, v * .04, .03);
  },
  bell(c, o, f, t, v) { // cat: a little glass bell
    part(c, o, f, t, { v: v * .75, a: .004, d: 1.9 });
    part(c, o, f * 2, t, { v: v * .18, a: .004, d: 1.1 });
    part(c, o, f * 2.76, t, { v: v * .13, a: .003, d: .55 });
    part(c, o, f * 5.4, t, { v: v * .05, a: .002, d: .22 });
  },
};
function note(ins, f, vel = 1, at = 0) {
  if (muted) return; const c = P.unlock(); if (!c) return; const o = out(c);
  INS[ins](c, o, f, c.currentTime + .005 + at, .3 * vel);
}
function oops() { P.tone(330, .3, { type: 'sine', to: 247, vol: .08 }); P.tone(262, .34, { type: 'sine', to: 196, vol: .06, at: .16 }); }

// ---------- drawing ----------
const MOUTH = k => k === 'elephant'
  ? '<g class="mouth"><ellipse cx="166" cy="218" rx="12" ry="14" fill="#7b1f3f"/><ellipse cx="166" cy="225" rx="7" ry="5" fill="#ff8fa6"/></g>'
  : `<g class="mouth"><path d="M182 209 Q200 203 218 209 Q219 238 200 240 Q181 238 182 209Z" fill="#7b1f3f"/><path d="M189 231 Q200 222 211 231 Q207 239 200 239 Q193 239 189 231Z" fill="#ff8fa6"/>${k === 'bunny' ? '<path d="M193 207 h14 v10 q0 3 -3 3 h-8 q-3 0 -3 -3Z" fill="#fff"/>' : ''}</g>`;
const NOTE = ['<path d="M14 44 q-10 1 -11 -6 q0 -8 11 -9 q5 0 7 2 V4 q12 3 16 12 q3 7 -2 14 q1 -9 -9 -12 V36 q0 7 -12 8Z"/>', '<path d="M8 44 q-8 0 -8 -6 q0 -6 9 -7 q3 0 5 1 V8 L40 2 V34 q0 6 -9 7 q-8 0 -8 -6 q0 -6 9 -7 q3 0 5 1 V14 L17 19 V38 q0 6 -9 6Z"/>'];
const noteSvg = (c, i) => `<svg viewBox="-3 -2 46 50"><g fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round">${NOTE[i]}</g></svg>`;
const star = (on, i) => `<svg viewBox="0 0 100 100" style="--i:${i}" class="${on ? '' : 'off'}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c"/></svg>`;

function petSVG(b, i) {
  const side = A.shade(b.c, -.3), dots = [62, 112, 162, 238, 288, 338].map(x => `<circle cx="${x}" cy="${(443 + 38 * Math.sqrt(1 - ((x - 200) / 165) ** 2)).toFixed(1)}" r="7"/>`).join('');
  return `<svg viewBox="15 -128 370 633" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path class="lamp" d="M150 -128 H250 L385 424 H15Z" fill="#fff6e6"/>
    <path d="M35 424 V462 A165 38 0 0 0 365 462 V424Z" fill="${side}"/><g fill="#fff6e6" opacity=".8">${dots}</g>
    <ellipse class="top" cx="200" cy="424" rx="165" ry="38" fill="${b.c}"/><ellipse cx="200" cy="424" rx="134" ry="27" fill="${A.shade(b.c, .2)}"/>
    <path class="arrow" d="M172 -124 H228 Q237 -124 231 -116 L206 -84 Q200 -77 194 -84 L169 -116 Q163 -124 172 -124Z" fill="#ffc93c" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <g class="idle" style="animation-delay:${(-i * .53).toFixed(2)}s"><g class="who">${A.body(b.k)}<g class="hd">${A.head(b.k)}${MOUTH(b.k)}</g></g></g></svg>`;
}
function lionSVG() {
  let body = A.body('lion', { neck: 'bowtie' }); const k = body.lastIndexOf('<ellipse cx="118" cy="308"'); if (k > 0) body = body.slice(0, k) + body.slice(body.indexOf('/>', k) + 2); // free the baton arm
  return `<svg viewBox="-40 -150 520 660" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <path d="M76 440 H324 L310 506 H90Z" fill="#b91c42"/><rect x="58" y="414" width="284" height="34" rx="14" fill="#f0385b"/><path d="${A.star(200, 474, 20)}" fill="#ffc93c"/>
    <g class="idle" id="lionIdle"><g class="who" id="lion">${body}<g class="hd">${A.head('lion')}${MOUTH('lion')}</g>
    <g transform="rotate(36 272 296)"><g id="arm"><path d="M272 230 L272 80" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M272 230 L272 80" stroke="#fff6e6" stroke-width="8" stroke-linecap="round"/><circle cx="272" cy="78" r="9" fill="#f0385b"/><ellipse cx="272" cy="264" rx="23" ry="44" fill="${A.shade('#ffc94d', -.13)}"/></g></g></g></g></svg>`;
}
const BARN = '<svg viewBox="0 0 200 150"><path d="M30 72 L100 24 L170 72 V142 H30Z" fill="#f0385b"/><path d="M20 78 L100 20 L180 78" stroke="#fff6e6" stroke-width="11" fill="none" stroke-linejoin="round" stroke-linecap="round"/><rect x="76" y="90" width="48" height="52" fill="#fff6e6"/><path d="M80 94 L120 138 M120 94 L80 138" stroke="#f0385b" stroke-width="6"/><rect x="86" y="48" width="28" height="24" rx="4" fill="#ffc93c"/><path d="M0 142 H200" stroke="#3d8b4f" stroke-width="10"/></svg>';
const LAMB = '<svg viewBox="0 0 200 150"><g fill="' + INK + '"><rect x="62" y="104" width="12" height="34" rx="6"/><rect x="128" y="104" width="12" height="34" rx="6"/></g><g fill="#fff">' + [[60, 80, 26], [86, 64, 28], [118, 64, 28], [142, 82, 24], [100, 96, 32], [70, 100, 22], [132, 102, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('') + '</g><ellipse cx="46" cy="70" rx="20" ry="24" fill="' + INK + '"/><ellipse cx="30" cy="58" rx="12" ry="6" transform="rotate(-30 30 58)" fill="' + INK + '"/><circle cx="40" cy="66" r="5" fill="#fff"/><circle cx="54" cy="66" r="5" fill="#fff"/><circle cx="58" cy="42" r="11" fill="#fff"/><path d="M0 140 H200" stroke="#3d8b4f" stroke-width="10"/></svg>';
const TREE = '<svg viewBox="0 0 200 150"><path d="M92 142 V84 q0-6 -8-12 M108 142 V80 q0-8 10-14" stroke="#8b5a35" stroke-width="12" fill="none" stroke-linecap="round"/><g fill="#3e8a3a"><circle cx="70" cy="58" r="34"/><circle cx="130" cy="54" r="36"/><circle cx="100" cy="34" r="32"/></g><g fill="#4fa046"><circle cx="82" cy="46" r="20"/><circle cx="124" cy="40" r="18"/></g><path d="M112 70 q18 12 36 0 q-2 14 -18 15 q-16 -1 -18 -15Z" fill="#c99f6a" stroke="#8b5a35" stroke-width="3"/><circle cx="124" cy="64" r="8" fill="#ffc93c"/><circle cx="138" cy="63" r="8" fill="#ffc93c"/><path d="M129 64 l-5 2 4 2Z M143 63 l-5 2 4 2Z" fill="#f0385b"/><g fill="' + INK + '"><circle cx="122" cy="62" r="1.6"/><circle cx="136" cy="61" r="1.6"/></g><path d="M0 142 H200" stroke="#3d8b4f" stroke-width="10"/></svg>';
const SUN = '<svg viewBox="0 0 200 150"><g stroke="#ffc93c" stroke-width="9" stroke-linecap="round">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => { const a = k * Math.PI / 5; return `<path d="M${(100 + Math.cos(a) * 50).toFixed(1)} ${(66 + Math.sin(a) * 50).toFixed(1)} L${(100 + Math.cos(a) * 64).toFixed(1)} ${(66 + Math.sin(a) * 64).toFixed(1)}"/>`; }).join('') + '</g><circle cx="100" cy="66" r="38" fill="#ffc93c"/><circle cx="86" cy="60" r="4.5" fill="' + INK + '"/><circle cx="114" cy="60" r="4.5" fill="' + INK + '"/><path d="M84 74 q16 16 32 0" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="78" cy="74" r="6" fill="#ff8fb8" opacity=".7"/><circle cx="122" cy="74" r="6" fill="#ff8fb8" opacity=".7"/><path d="M0 142 H200" stroke="#3d8b4f" stroke-width="10"/></svg>';
const PICS = { farm: BARN, lamb: LAMB, jon: TREE, joy: SUN };
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 C5 15.5 2.5 12.5 2.5 8.6 A4.6 4.6 0 0 1 12 6.4 A4.6 4.6 0 0 1 21.5 8.6 C21.5 12.5 19 15.5 12 20.5Z" fill="#f0385b"/><path d="M13.4 8 v6.2 a2 2 0 1 1 -1.4 -1.9 V8 q2.6 .5 3.4 2.2" fill="none" stroke="#fff6e6" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const mini = n => [0, 1, 2].map(i => `<svg viewBox="0 0 100 100" class="${i < n ? '' : 'off'}"><path d="${A.star(50, 53, 46)}" fill="#ffc93c" stroke="${INK}" stroke-width="6"/></svg>`).join('');
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const head = (k, x, y, s, o) => at(x, y, s, `<g transform="translate(-200 -165)">${A.head(k, o)}</g>`);
const flyNote = (x, y, s, c, i, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><g fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round">${NOTE[i]}</g></g>`;
const disc = (tune, n) => {
  const cnt = [0, 0, 0, 0, 0]; tune.forEach(([i]) => cnt[i]++); const top = cnt.indexOf(Math.max(...cnt)), b = BAND[top];
  return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="${INK}"/><g fill="none" stroke="#7b3558" stroke-width="2"><circle cx="60" cy="60" r="50"/><circle cx="60" cy="60" r="43"/></g><circle cx="60" cy="60" r="34" fill="${b.c}"/>${head(b.k, 60, 62, .27, { mood: 'happy' })}<path d="M86 22 a46 46 0 0 1 14 18" stroke="#fff6e6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/>${n === 0 ? `<circle cx="104" cy="16" r="13" fill="#f0385b"/><path d="${A.star(104, 17, 8)}" fill="#fff6e6"/>` : ''}</svg>`;
};
const ICON = {
  rec: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="9" fill="currentColor"/></svg>',
  stop: '<svg viewBox="0 0 32 32"><rect x="8" y="8" width="16" height="16" rx="4" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 32 32"><path d="M23 16 L11 8.5 Q9 7.5 9 10 V22 Q9 24.5 11 23.5Z" fill="' + INK + '" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"/></svg>',
  box: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="' + INK + '"/><circle cx="16" cy="16" r="9" fill="none" stroke="#7b3558" stroke-width="1.6"/><circle cx="16" cy="16" r="5.5" fill="#f0385b"/><circle cx="16" cy="16" r="1.8" fill="#fff6e6"/></svg>',
};

// ---------- the yard ----------
const band = $('band'), pod = $('pod'), panel = $('panel'), fx = $('fx');
band.innerHTML = BAND.map((b, i) => `<button class="pet" data-i="${i}" aria-label="${A.KINDS[b.k].name}">${petSVG(b, i)}</button>`).join('');
pod.innerHTML = lionSVG() + '<div id="tape"></div>';
const cells = [...band.children], who = cells.map(c => c.querySelector('.who')), hd = cells.map(c => c.querySelector('.hd'));
const lion = $('lion'), arm = $('arm'), lionHd = pod.querySelector('.hd');
arm.style.transformOrigin = '272px 296px';

function fit() { // one row of five, or three over two: whichever draws the animals bigger
  const w = band.clientWidth, h = band.clientHeight; if (!w || !h) return;
  const row = Math.min(w / 5 / 370, h / 633), grid = Math.min(w / 3 / 370, h / 2 / 633); band.classList.toggle('row', row >= grid * .98);
}
addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(band);

const SQUASH = [{ transform: 'none' }, { transform: 'scale(1.14,.82)', offset: .16 }, { transform: 'translateY(-34px) scale(.9,1.12)', offset: .42 }, { transform: 'scale(1.05,.95)', offset: .72 }, { transform: 'none' }];
const TILT = [{ transform: 'none' }, { transform: 'rotate(-7deg) translateY(-6px)', offset: .3 }, { transform: 'rotate(3deg)', offset: .7 }, { transform: 'none' }];
const singT = [];
function sing(i, vel = 1) {
  const b = BAND[i], cell = cells[i]; note(b.ins, pitch[i], vel);
  cell.classList.add('sing'); clearTimeout(singT[i]); singT[i] = setTimeout(() => cell.classList.remove('sing'), 460);
  if (!RM) { who[i].animate(SQUASH, { duration: 540, easing: 'cubic-bezier(.3,.7,.4,1)' }); hd[i].animate(TILT, { duration: 540, easing: 'ease-out' }); }
  sparkle(i);
}
function sparkle(i) {
  if (RM || fx.childElementCount > 36) return; const r = hd[i].getBoundingClientRect(); if (!r.width) return;
  const s = Math.max(24, Math.min(60, r.width * .3)), n = document.createElement('div'), dx = (Math.random() - .5) * s * 2.2;
  n.className = 'nt'; n.innerHTML = noteSvg(BAND[i].c, Math.random() < .6 ? 0 : 1);
  n.style.cssText = `left:${r.left + r.width * (.25 + Math.random() * .5) - s / 2}px;top:${r.top + r.height * .1 - s}px;width:${s}px;height:${s * 1.1}px`; fx.appendChild(n);
  n.animate([{ transform: 'translate(0,10px) scale(.3)', opacity: 0 }, { transform: `translate(${dx * .25}px,-${s * .6}px) scale(1.12) rotate(${dx / 4}deg)`, opacity: 1, offset: .22 }, { transform: `translate(${dx}px,-${s * 2.8}px) scale(.9) rotate(${-dx / 3}deg)`, opacity: 0 }], { duration: 1150, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => n.remove();
}
function beat(big) { if (!RM) arm.animate([{ transform: 'none' }, { transform: `rotate(${big ? 30 : 20}deg)`, offset: .3 }, { transform: 'rotate(-14deg)', offset: .7 }, { transform: 'none' }], { duration: 380, easing: 'ease-in-out' }); }
function lionHop() { if (!RM) lion.animate(SQUASH, { duration: 600, easing: 'cubic-bezier(.3,.7,.4,1)' }); }
function lionHmm() { if (!RM) lionHd.animate([{ transform: 'none' }, { transform: 'rotate(9deg)', offset: .3 }, { transform: 'rotate(7deg)', offset: .7 }, { transform: 'none' }], { duration: 900 }); }
function chord(v = .55) { [0, 2, 3].forEach((i, j) => setTimeout(() => sing(i, v), j * 70)); lionHop(); }

// timers that a mode owns, so leaving or hiding the page stops everything at once
let timers = [];
const later = (fn, ms) => { const id = setTimeout(() => { timers = timers.filter(x => x !== id); fn(); }, ms); timers.push(id); return id; };
const cancel = () => { timers.forEach(clearTimeout); timers = []; };

// ---------- input: pointerdown for no delay, each finger on its own ----------
let mode = null, phase = 'idle';
band.addEventListener('pointerdown', e => { const b = e.target.closest('.pet'); if (!b) return; e.preventDefault(); hit(+b.dataset.i); });
band.addEventListener('click', e => { const b = e.target.closest('.pet'); if (b && e.detail === 0) hit(+b.dataset.i); }); // keyboard
document.addEventListener('pointerdown', () => P.unlock(), { capture: true, passive: true });
function hit(i) {
  if (mode === 'free') return freeHit(i);
  if (mode === 'simon') return simonHit(i);
  if (mode === 'song') return songHit(i);
}

// ---------- free play with a recorder ----------
let rec = null, recStart = 0, playing = false, saidHi = false;
function freePanel() {
  const n = save.tunes.length;
  panel.innerHTML = `<button class="ctl rec${rec ? ' on' : ''}" id="bRec" aria-label="${rec ? 'עצירת הקלטה' : 'הקלטה'}">${rec ? ICON.stop : ICON.rec}</button>` +
    (n ? `<button class="ctl play" id="bPlay" aria-label="${playing ? 'עצירה' : 'לנגן את השיר'}">${playing ? ICON.stop.replace('currentColor', INK) : ICON.play}</button><button class="ctl" id="bBox" aria-label="השירים שלנו">${ICON.box}<span class="count">${n}</span></button>` : '');
  $('bRec').onclick = () => rec ? stopRec(true) : startRec();
  if (n) { $('bPlay').onclick = () => playing ? stopPlay() : playTune(save.tunes[0]); $('bBox').onclick = openBox; }
}
function freeHit(i) {
  sing(i); P.buzz(6);
  if (rec) { const now = performance.now(); if (!rec.length) { recStart = now; later(() => stopRec(true), 30000); } rec.push([i, Math.round(now - recStart)]); $('tape').insertAdjacentHTML('beforeend', `<i style="--c:${BAND[i].c}"></i>`); if (rec.length >= 40) stopRec(true); }
}
function startRec() { stopPlay(); cancel(); rec = []; $('tape').innerHTML = ''; P.say('מקליטים! תנגנו משהו'); P.tone(880, .12, { type: 'sine', vol: .08 }); freePanel(); }
function stopRec(keepIt) {
  const t = rec; rec = null; cancel(); $('tape').innerHTML = '';
  if (keepIt && t && t.length >= 2) { save.tunes.unshift(t); save.tunes = save.tunes.slice(0, 8); keep(); P.say('שיר חדש!'); P.sfx.good(); freePanel(); const p = $('bPlay'); if (p) p.classList.add('fresh'); }
  else freePanel();
}
function playTune(t) {
  if (rec) stopRec(true); cancel(); playing = true; freePanel(); band.classList.add('dance'); P.say('ועכשיו כולם ביחד');
  let when = 1500, prev = 0;
  t.forEach(([i, ms], j) => { const d = ms - prev, gap = !j || d < 45 ? 0 : Math.max(110, Math.min(1100, d)); prev = ms; when += gap; later(() => { sing(i); beat(j % 4 === 0); }, when); });
  later(() => { chord(.5); stopPlay(); }, when + 700);
}
function stopPlay() { if (!playing) return; playing = false; cancel(); band.classList.remove('dance'); freePanel(); }
function openBox() {
  stopPlay(); $('discs').innerHTML = save.tunes.map((t, i) => `<button class="disc" data-t="${i}" style="--i:${i}" aria-label="שיר ${i + 1}">${disc(t, i)}</button>`).join('');
  $('box').classList.remove('hidden'); P.sfx.pop();
}
$('discs').addEventListener('click', e => { const d = e.target.closest('.disc'); if (!d) return; $('box').classList.add('hidden'); playTune(save.tunes[+d.dataset.t]); });
$('boxClose').onclick = () => { $('box').classList.add('hidden'); P.sfx.tap(); };

// ---------- follow me: the lion conducts a growing tune ----------
let seq = [], pos = 0, tries = 2, done = 0, firstRound = true;
function simonPanel() { panel.innerHTML = `<b class="len" id="len">${seq.length}</b><div id="dots"></div>`; dots(); }
function dots(show) {
  const d = $('dots'); if (!d) return; $('len').textContent = seq.length;
  d.innerHTML = seq.map((n, j) => `<i class="${j < (show ?? pos) ? 'on' : ''}" style="--c:${BAND[n].c}"></i>`).join('');
}
function addNote() { let n; do n = Math.random() * 5 | 0; while (seq.length >= 2 && n === seq[seq.length - 1] && n === seq[seq.length - 2]); seq.push(n); }
function startSimon() { seq = []; pos = 0; tries = 2; done = 0; firstRound = true; addNote(); simonPanel(); phase = 'wait'; later(() => { P.say('תקשיבו טוב'); later(showSeq, 1500); }, 500); }
function showSeq() {
  phase = 'show'; pos = 0; band.classList.remove('your'); dots(0); const gap = Math.max(430, 900 - seq.length * 40);
  seq.forEach((n, j) => later(() => { sing(n); beat(j === 0); dots(j + 1); }, j * gap));
  later(() => { phase = 'input'; pos = 0; dots(); band.classList.add('your'); if (firstRound) { P.say('עכשיו אתם'); firstRound = false; } }, seq.length * gap + 250);
}
function simonHit(i) {
  if (phase !== 'input') { if (!RM) cells[i].querySelector('.idle').animate([{ transform: 'none' }, { transform: 'translateY(-6px)' }, { transform: 'none' }], 200); return; }
  sing(i); P.buzz(6);
  if (i === seq[pos]) {
    pos++; dots();
    if (pos < seq.length) return;
    phase = 'wait'; done = seq.length; band.classList.remove('your'); tries = 2;
    const wow = [5, 8, 12, 16, 20].includes(done);
    later(() => chord(), 380); if (wow) later(() => P.say('וואו, איזה זיכרון!'), 900);
    addNote(); later(() => { dots(0); showSeq(); }, wow ? 2900 : 1600);
  } else {
    phase = 'wait'; band.classList.remove('your'); tries--;
    later(() => { oops(); lionHmm(); cells[seq[pos]].classList.add('nudge'); later(() => cells.forEach(c => c.classList.remove('nudge')), 450); }, 300);
    if (tries > 0) later(() => { P.say('אופס, שוב פעם'); later(showSeq, 1700); }, 800);
    else later(endSimon, 1500);
  }
}
function endSimon() {
  phase = 'end'; const rec2 = done > save.best; if (rec2) { save.best = done; keep(); }
  const s = done >= 8 ? 3 : done >= 5 ? 2 : 1;
  showEnd(done >= 5 ? 'איזה זיכרון!' : 'כל הכבוד!', s, `${done} צלילים ברצף${rec2 && done > 1 ? ', שיא חדש!' : save.best ? `. השיא: ${save.best}` : ''}`, rec2 && done > 1 ? 'שיא חדש!' : 'כל הכבוד!');
}

// ---------- songs: the next one to play glows ----------
let song = null, heart = false, miss = 0, helps = 0, hintT = 0;
function songPanel() { panel.innerHTML = `<span class="songpic">${PICS[song.id]}</span><div class="prog"><i id="prog"></i></div>`; }
function glowNext() {
  cells.forEach(c => c.classList.remove('glow')); clearTimeout(hintT);
  if (phase === 'input' && pos < song.notes.length) {
    const want = cells[song.notes[pos][0]];
    // by heart: only the first note lights up; after that a light comes on only if the player waits a while
    if (!heart || pos === 0) want.classList.add('glow');
    else { const at = pos; hintT = later(() => { if (phase === 'input' && pos === at) { helps++; want.classList.add('glow'); } }, 2600); }
  }
  const p = $('prog'); if (p) p.style.width = pos / song.notes.length * 100 + '%';
}
function startSong(s, byHeart) {
  song = s; heart = !!byHeart; miss = 0; helps = 0; pitch = s.tune || PENTA; pos = 0; songPanel(); phase = 'wait'; glowNext();
  later(() => { P.say(heart ? 'עכשיו בעל פה! מי זוכר?' : 'תלחצו על מי שזוהר'); phase = 'input'; glowNext(); }, 500);
}
function songHit(i) {
  if (phase !== 'input') return;
  const want = song.notes[pos][0];
  if (i !== want) { sing(i, .45); if (heart) miss++; cells[want].classList.add('nudge'); later(() => cells[want].classList.remove('nudge'), 420); return; }
  sing(i); P.buzz(6); if (pos % 4 === 0) beat(); pos++; glowNext();
  if (pos >= song.notes.length) { phase = 'show'; cells.forEach(c => c.classList.remove('glow')); later(() => { chord(); P.say('ועכשיו כולם ביחד'); }, 500); later(finale, 2400); }
}
function finale() { // the whole band plays it in time, with a soft bass underneath
  band.classList.add('dance'); const step = .36; let b = 0;
  song.notes.forEach(([n, len], j) => {
    later(() => { sing(n); beat(b % 4 === 0); }, b * step * 1000);
    if (b % 2 === 0) { const root = song.tune ? [130.81, 196, 130.81, 174.61, 196][n] : (n === D || n === G) ? 196 : 130.81; later(() => note('horn', root, .55), b * step * 1000); }
    b += len;
  });
  later(() => { band.classList.remove('dance'); chord(.6); songDone(); }, b * step * 1000);
  later(songEnd, b * step * 1000 + 900);
}
// a song by heart earns 3 stars when played clean, fewer when the lights had to help
const heartStars = () => helps === 0 && miss <= 2 ? 3 : helps <= 3 && miss <= 6 ? 2 : 1;
function songDone() { save.done[song.id] = true; if (heart) save.heart[song.id] = Math.max(save.heart[song.id] || 0, heartStars()); keep(); }
function songEnd() {
  if (heart) showEnd(heartStars() === 3 ? 'בעל פה!' : 'שיר שלם!', heartStars(), song.name, heartStars() === 3 ? 'ניגנתם בעל פה!' : 'כל הכבוד!');
  else showEnd('שיר שלם!', 3, song.name, 'כל הכבוד!');
}

// ---------- screens ----------
function show(id) { ['menu', 'pick', 'game', 'end'].forEach(x => $(x).classList.toggle('hidden', x !== id && !(id === 'end' && x === 'game'))); }
function reset() { cancel(); clearTimeout(hintT); P.hush(); pitch = PENTA; rec = null; playing = false; phase = 'idle'; band.classList.remove('dance', 'your'); cells.forEach(c => c.classList.remove('glow', 'nudge', 'sing')); $('tape').innerHTML = ''; $('box').classList.add('hidden'); }
function menu() {
  reset(); mode = null; show('menu'); const nDone = SONGS.filter(s => save.done[s.id]).length;
  const cards = [
    { m: 'free', name: 'מנגנים חופשי', sub: save.tunes.length ? `${save.tunes.length} שירים שמורים` : 'ואפשר גם להקליט', pic: head('bunny', 120, 150, .62, { mood: 'happy' }) + head('cat', 286, 160, .62) + flyNote(196, 36, 1.3, '#4fa8e8', 0, -12) + flyNote(330, 30, 1.1, '#ff8fb8', 1, 10) + flyNote(54, 46, 1, '#ffc93c', 0, 8) },
    { m: 'simon', name: 'חזרו אחריי', sub: save.best ? `שיא: ${save.best} צלילים` : 'כמה צלילים תזכרו?', pic: at(0, 0, 1, `<g transform="translate(330 70) rotate(36)"><path d="M0 0 V-110" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M0 0 V-110" stroke="#fff6e6" stroke-width="7" stroke-linecap="round"/><circle cy="-112" r="8" fill="#f0385b"/></g>`) + head('lion', 200, 120, .62, { mood: 'happy' }) + BAND.map((b, i) => `<circle cx="${110 + i * 45}" cy="232" r="15" fill="${b.c}" stroke="${INK}" stroke-width="4"/>`).join('') },
    { m: 'songs', name: 'שירים', sub: nDone ? `${nDone} מתוך ${SONGS.length}` : 'שירים שכולם מכירים', pic: at(10, 50, 1.05, BARN.replace(/<\/?svg[^>]*>/g, '')) + at(196, 74, .95, LAMB.replace(/<\/?svg[^>]*>/g, '')) },
  ];
  $('modes').innerHTML = cards.map((c, i) => `<button class="card" data-m="${c.m}" style="--i:${i}"><svg viewBox="0 0 400 250">${c.pic}</svg><span><b>${c.name}</b><small>${c.sub}</small></span></button>`).join('');
}
$('modes').addEventListener('click', e => { const c = e.target.closest('.card'); if (!c) return; P.unlock(); P.sfx.tap(); go(c.dataset.m); });
function go(m) {
  reset();
  if (m === 'songs') {
    show('pick');
    $('songs').innerHTML = SONGS.map((s, i) => { const d = save.done[s.id], h = save.heart[s.id] || 0;
      return `<div class="card song" style="--i:${i}"><button class="go" data-s="${i}"><svg viewBox="0 0 200 150">${PICS[s.id].replace(/<\/?svg[^>]*>/g, '')}${d ? `<path d="${A.star(176, 22, 18)}" fill="#ffc93c" stroke="${INK}" stroke-width="3"/>` : ''}</svg><span><b>${s.name}</b><small class="${d ? 'done' : ''}">${h ? `<i class="mini">${mini(h)}</i>` : d ? 'ניגנתם אותו!' : ''}</small></span></button>` +
        (d ? `<button class="heart" data-h="${i}" aria-label="לנגן בעל פה">${HEART}<span>בעל פה</span></button>` : '') + '</div>'; }).join('');
    return;
  }
  mode = m; show('game'); fit();
  if (m === 'free') { freePanel(); if (!saidHi) { saidHi = true; later(() => P.say('בואו ננגן!'), 300); } later(() => chord(.45), 400); }
  if (m === 'simon') startSimon();
}
$('songs').addEventListener('click', e => { const c = e.target.closest('.go, .heart'); if (!c) return; P.unlock(); P.sfx.tap(); reset(); mode = 'song'; show('game'); fit(); const h = c.dataset.h !== undefined; startSong(SONGS[+(h ? c.dataset.h : c.dataset.s)], h); });
$('pickBack').onclick = menu;
$('back').onclick = () => { P.sfx.tap(); menu(); };
function showEnd(title, stars, text, voice) {
  phase = 'end'; band.classList.remove('dance', 'your');
  $('party').innerHTML = ['elephant', 'lion', 'bunny'].map((k, i) => A.svg(A.draw(k, { mood: 'happy', hat: ['party', 'crown', 'flowers'][i], neck: k === 'lion' ? 'bowtie' : undefined }), '0 -60 400 485', `style="--i:${i}"`)).join('');
  $('eT').textContent = title; $('stars').innerHTML = [0, 1, 2].map(i => star(i < stars, i)).join(''); $('eP').textContent = text;
  show('end'); P.confetti(80); P.sfx.win(); later(() => P.say(voice), 500);
}
$('again').onclick = () => { P.sfx.tap(); if (mode === 'song') { const h = heart; reset(); show('game'); startSong(song, h); } else go(mode); };
$('home').onclick = () => { P.sfx.tap(); menu(); };

// stop on a hidden tab; pick the tune back up when it returns
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (rec) stopRec(true); stopPlay(); P.hush();
    if (mode === 'simon' && (phase === 'show' || phase === 'wait')) { cancel(); phase = 'paused'; }
    if (mode === 'song' && phase === 'show') { cancel(); phase = 'paused'; }
  } else if (phase === 'paused') {
    if (mode === 'simon') later(showSeq, 700);
    if (mode === 'song') { band.classList.remove('dance'); songDone(); songEnd(); }
  }
});

document.querySelectorAll('.mute').forEach(b => { P.muteButton(b); b.addEventListener('click', () => { muted = P.store.get('pinky_muted', false); }); });
menu();
if (/^(localhost|127\.)/.test(location.hostname)) window.__orch = { get seq() { return seq; }, get phase() { return phase; }, get pos() { return pos; }, get song() { return song; }, get heart() { return heart; }, get mode() { return mode; }, hit, save };
})();
