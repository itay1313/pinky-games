// The Pinky animal family. Every animal shares one head and body geometry,
// so any hat, pair of glasses or scarf fits all of them.
// Animals.draw(kind, opts) returns SVG markup for a 400 x 420 box
// (bunny ears reach up to about y = -45).
window.Animals = (function () {
  const INK = '#4a1030';
  const KINDS = {
    cat:      { name: 'חתול',  fur: '#f7a14a', belly: '#ffe6c4' },
    bunny:    { name: 'ארנב',  fur: '#f3e3d7', belly: '#ffffff' },
    lion:     { name: 'אריה',  fur: '#ffc94d', belly: '#fff0c2' },
    elephant: { name: 'פיל',   fur: '#8fb4d9', belly: '#c9def0' },
    fox:      { name: 'שועל',  fur: '#ee6b3b', belly: '#fff1e0' },
    panda:    { name: 'פנדה',  fur: '#fffaf2', belly: '#ffffff' },
  };

  function shade(hex, k) { // k < 0 darker, k > 0 lighter
    const n = parseInt(hex.slice(1), 16), to = k < 0 ? 0 : 255, a = Math.abs(k);
    return '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * (1 - a) + to * a).toString(16).padStart(2, '0')).join('');
  }
  const mirror = (s) => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;

  function ears(kind, f, d) {
    if (kind === 'cat') return mirror(`<path d="M112 120 L108 38 Q110 26 122 32 L188 82Z" fill="${f}"/><path d="M126 100 L124 58 L160 84Z" fill="#ff9db5"/>`);
    if (kind === 'fox') return mirror(`<path d="M108 124 L96 24 Q98 12 110 20 L188 84Z" fill="${f}"/><path d="M104 62 L96 24 Q98 12 110 20 L140 44Z" fill="${INK}"/>`);
    if (kind === 'bunny') return mirror(`<g transform="rotate(-9 150 90)"><rect x="122" y="-42" width="56" height="160" rx="28" fill="${f}"/><rect x="137" y="-20" width="26" height="120" rx="13" fill="#ffb3c6"/></g>`);
    if (kind === 'elephant') return mirror(`<path d="M130 112 C70 60 12 96 18 168 C22 226 80 246 124 214Z" fill="${d}"/><path d="M122 130 C84 96 42 118 44 166 C46 204 84 216 116 198Z" fill="#f7b3c4"/>`);
    const c = kind === 'panda' ? INK : f;
    return mirror(`<circle cx="126" cy="94" r="35" fill="${c}"/><circle cx="126" cy="96" r="18" fill="${kind === 'panda' ? '#7b3558' : shade(f, -.2)}"/>`);
  }

  function tail(kind, f, d) {
    if (kind === 'cat') return `<path d="M272 372 C350 376 356 310 330 276" fill="none" stroke="${d}" stroke-width="28" stroke-linecap="round"/>`;
    if (kind === 'fox') return `<path d="M260 380 C340 400 384 330 350 244 C310 262 276 310 260 350Z" fill="${d}"/><path d="M350 244 C322 256 306 272 294 290 Q330 300 361 288 Q360 264 350 244Z" fill="#fff1e0"/>`;
    if (kind === 'lion') return `<path d="M268 376 C340 384 352 330 342 300" fill="none" stroke="${d}" stroke-width="16" stroke-linecap="round"/><circle cx="341" cy="288" r="24" fill="#c25a1f"/>`;
    return '';
  }

  function face(kind, mood) {
    const happy = mood === 'happy';
    const patch = kind === 'panda' ? mirror(`<ellipse cx="159" cy="166" rx="27" ry="32" transform="rotate(24 159 166)" fill="${INK}"/>`) : '';
    const eyeInk = kind === 'panda' ? '#fff' : INK;
    const open = kind === 'panda'
      ? mirror('<circle cx="162" cy="165" r="13" fill="#fff"/>') + `<circle cx="164" cy="165" r="8" fill="${INK}"/><circle cx="236" cy="165" r="8" fill="${INK}"/><circle cx="167" cy="161" r="3" fill="#fff"/><circle cx="239" cy="161" r="3" fill="#fff"/>`
      : `<circle cx="162" cy="165" r="12.5" fill="${INK}"/><circle cx="238" cy="165" r="12.5" fill="${INK}"/><circle cx="166" cy="160" r="4.5" fill="#fff"/><circle cx="242" cy="160" r="4.5" fill="#fff"/>`;
    const shut = mirror(`<path d="M149 169 Q162 152 175 169" fill="none" stroke="${eyeInk}" stroke-width="6.5" stroke-linecap="round"/>`);
    let muzzle;
    if (kind === 'elephant') {
      muzzle = `<path d="M180 180 C178 220 182 246 206 252 C226 256 238 244 234 230 C230 220 220 226 219 218 C217 204 220 192 220 180Z" fill="#a9c8e6"/><path d="M185 203 h28 M187 219 h26" stroke="#7ba2ca" stroke-width="5" stroke-linecap="round"/><path d="M158 208 Q166 220 178 216" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
    } else {
      const pad = kind === 'lion' || kind === 'panda' ? '<ellipse cx="200" cy="205" rx="40" ry="28" fill="#fff" opacity=".75"/>' : '';
      const noseC = kind === 'cat' || kind === 'bunny' ? '#f0385b' : INK;
      muzzle = pad + `<path d="M188 187 h24 q4 0 1 5 l-9 10 q-4 4 -8 0 l-9 -10 q-3 -5 1 -5Z" fill="${noseC}"/><path d="M200 200 v8 M177 205 Q183 222 200 209 Q217 222 223 205" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
      if (kind === 'bunny') muzzle += '<path d="M192 214 h16 v13 q0 4 -4 4 h-8 q-4 0 -4 -4Z" fill="#fff" stroke="#e2cfc4" stroke-width="2"/>';
      if (kind === 'cat') muzzle += mirror(`<path d="M128 190 L84 182 M128 203 L86 209" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`);
    }
    return patch + mirror('<ellipse cx="130" cy="199" rx="18" ry="12" fill="#ff6f91" opacity=".45"/>') +
      `<g class="eo"${happy ? ' display="none"' : ''}>${open}</g><g class="eh"${happy ? '' : ' display="none"'}>${shut}</g>` + muzzle;
  }

  const HATS = {
    crown: '<path d="M142 86 L132 22 L168 50 L200 8 L232 50 L268 22 L258 86 Q200 100 142 86Z" fill="#ffc93c"/><path d="M142 86 L139 68 Q200 82 261 68 L258 86 Q200 100 142 86Z" fill="#f29f05"/><circle cx="200" cy="52" r="10" fill="#f0385b"/><circle cx="164" cy="64" r="6" fill="#2bb3a3"/><circle cx="236" cy="64" r="6" fill="#2bb3a3"/>',
    party: '<path d="M146 88 L200 -34 L254 88 Q200 104 146 88Z" fill="#2bb3a3"/><path d="M158 60 L184 2 L198 34 L170 92Z M214 94 L206 -20 L242 60 L246 88Z" fill="#ffc93c" opacity=".9"/><circle cx="200" cy="-36" r="18" fill="#f0385b"/>',
    flowers: '<path d="M118 100 Q200 50 282 100" fill="none" stroke="#3f9c5a" stroke-width="12" stroke-linecap="round"/>' +
      [[126, 94, '#f0385b'], [162, 76, '#ffc93c'], [200, 69, '#ff8fb8'], [238, 76, '#ffc93c'], [274, 94, '#f0385b']].map(([x, y, c]) =>
        [0, 72, 144, 216, 288].map(a => `<circle cx="${x + 12 * Math.cos(a * Math.PI / 180)}" cy="${y + 12 * Math.sin(a * Math.PI / 180)}" r="10" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="8" fill="#fff6e6"/>`).join(''),
    wizard: '<path d="M150 84 Q176 20 226 -38 Q224 -8 240 12 Q250 46 254 84Z" fill="#3b3a8f"/><ellipse cx="200" cy="86" rx="98" ry="20" fill="#2c2b73"/><path d="M152 78 Q200 94 254 78 L252 62 Q200 78 160 62Z" fill="#ffc93c"/><path d="M206 18 l5 11 12 1 -9 8 3 12 -11 -6 -10 6 3 -12 -9 -8 12 -1Z" fill="#ffc93c"/>',
    bow: '<path d="M200 70 Q160 18 128 40 Q118 76 136 102 Q170 104 200 70Z M200 70 Q240 18 272 40 Q282 76 264 102 Q230 104 200 70Z" fill="#f0385b"/><path d="M190 72 Q160 60 140 66 M210 72 Q240 60 260 66" stroke="#b91c42" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="200" cy="71" r="17" fill="#d62850"/>',
    straw: '<ellipse cx="200" cy="90" rx="122" ry="22" fill="#eabf6a"/><path d="M138 86 Q140 22 200 22 Q260 22 262 86 Q200 102 138 86Z" fill="#f6d488"/><path d="M138 86 L140 66 Q200 82 260 66 L262 86 Q200 102 138 86Z" fill="#2bb3a3"/>',
  };
  const star = (x, y, r) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .55 : r; p += (i ? 'L' : 'M') + (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); } return p + 'Z'; };
  const heart = (x, y, s) => `M${x} ${y + s} C${x - s * 1.7} ${y - s * .1} ${x - s * .8} ${y - s * 1.3} ${x} ${y - s * .45} C${x + s * .8} ${y - s * 1.3} ${x + s * 1.7} ${y - s * .1} ${x} ${y + s}Z`;
  const frames = (d1, d2, c, lens) => `<path d="M186 162 Q200 154 214 162" fill="none" stroke="${c}" stroke-width="8"/><path d="${d1} ${d2}" fill="${lens}" fill-opacity=".45" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`;
  const GLASSES = {
    star: frames(star(160, 166, 38), star(240, 166, 38), '#ffb000', '#fff3b0'),
    heart: frames(heart(160, 163, 30), heart(240, 163, 30), '#f0385b', '#ffb3c6'),
    round: frames('M132 166 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0', 'M212 166 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0', '#4a1030', '#d7f3ff'),
    shades: '<path d="M124 148 H276 L270 176 Q266 192 246 192 H226 Q212 192 206 164 H194 Q188 192 174 192 H154 Q134 192 130 176Z" fill="#4a1030"/><path d="M142 156 l16 0 -14 24Z M222 156 l16 0 -14 24Z" fill="#fff" opacity=".35"/>',
  };
  const NECK = {
    bowtie: '<path d="M200 262 L150 236 Q142 262 150 290Z M200 262 L250 236 Q258 262 250 290Z" fill="#2bb3a3"/><circle cx="200" cy="262" r="14" fill="#1c8577"/>',
    scarf: '<path d="M126 240 Q200 282 274 240 L280 262 Q200 306 120 262Z" fill="#f0385b"/><path d="M226 272 L262 262 L274 340 L238 346Z" fill="#d62850"/><path d="M148 251 l-5 22 M176 260 l-3 24 M206 263 l2 24 M240 305 l30 -5 M243 324 l30 -5" stroke="#ffc93c" stroke-width="7"/>',
    pearls: [...Array(11)].map((_, i) => { const t = (i - 5) / 5; return `<circle cx="${200 + t * 68}" cy="${278 - t * t * 34}" r="9.5" fill="#fff6e6" stroke="#e8c9b0" stroke-width="2"/>`; }).join('') + `<path d="${heart(200, 298, 13)}" fill="#f0385b"/>`,
    bandana: '<path d="M126 240 Q200 280 274 240 Q268 268 200 330 Q132 268 126 240Z" fill="#3b7dd8"/><g fill="#fff"><circle cx="168" cy="272" r="6"/><circle cx="200" cy="284" r="6"/><circle cx="232" cy="272" r="6"/><circle cx="200" cy="308" r="5"/></g>',
  };

  function head(kind, o = {}) {
    const k = KINDS[kind], f = o.fur || k.fur, d = shade(f, -.13);
    let s = '';
    if (kind === 'lion') for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2; s += `<circle cx="${(200 + 98 * Math.cos(a)).toFixed(1)}" cy="${(166 + 92 * Math.sin(a)).toFixed(1)}" r="36" fill="${i % 2 ? '#d96c26' : '#c25a1f'}"/>`; }
    s += ears(kind, f, d) + `<ellipse cx="200" cy="165" rx="100" ry="88" fill="${f}"/>`;
    if (kind === 'fox') s += mirror('<path d="M101 172 C120 176 160 186 203 206 L203 253 C150 253 104 222 101 172Z" fill="#fff1e0"/>');
    if (kind === 'cat') s += `<path d="M200 79 v32 M174 82 l5 24 M226 82 l-5 24" stroke="${shade(f, -.25)}" stroke-width="10" stroke-linecap="round"/>`;
    s += face(kind, o.mood);
    if (o.glasses) s += `<g class="acc">${GLASSES[o.glasses]}</g>`;
    if (o.hat) s += `<g class="acc">${HATS[o.hat]}</g>`;
    return s;
  }

  function body(kind, o = {}) {
    const k = KINDS[kind], f = o.fur || k.fur, d = shade(f, -.13);
    const limb = kind === 'panda' ? INK : d;
    const belly = o.fur ? shade(f, .6) : k.belly;
    return `<g class="an-tail">${tail(kind, f, d)}</g>` +
      `<ellipse cx="200" cy="318" rx="92" ry="92" fill="${f}"/><ellipse cx="200" cy="334" rx="58" ry="62" fill="${belly}"/>` +
      mirror(`<ellipse cx="146" cy="392" rx="42" ry="24" fill="${limb}"/><ellipse cx="140" cy="394" rx="17" ry="10" fill="#ffb3c6" opacity=".8"/>`) +
      mirror(`<ellipse cx="118" cy="308" rx="23" ry="46" transform="rotate(20 118 308)" fill="${limb}"/>`) +
      (o.neck ? `<g class="acc"${kind === 'lion' ? ' transform="translate(0 22)"' : ''}>${NECK[o.neck]}</g>` : '');
  }
  const draw = (kind, o = {}) => body(kind, o) + `<g class="an-head">${head(kind, o)}</g>`;

  const svg = (inner, box = '0 -50 400 475', attrs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${attrs}>${inner}</svg>`;

  // raster copy for canvas games
  function image(kind, o, w = 320) {
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(draw(kind, o), '0 -50 400 475', `width="${w}" height="${w * 475 / 400}"`));
    return im;
  }
  return { KINDS, HATS, GLASSES, NECK, INK, draw, head, body, svg, image, shade, star, heart };
})();
