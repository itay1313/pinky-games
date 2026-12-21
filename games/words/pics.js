// Pictures for בונים מילים: one flat drawing per word, 200 x 200, no outlines, one light from the top left.
window.WordPics = (function () {
  const A = Animals, INK = '#4a1030';
  const mir = s => s + `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
  const ground = (y = 184, rx = 62) => `<ellipse cx="100" cy="${y}" rx="${rx}" ry="7" fill="#4a103016"/>`;
  const face = (x, y, s = 1, c = INK) => `<g fill="${c}"><circle cx="${x - 14 * s}" cy="${y}" r="${5 * s}"/><circle cx="${x + 14 * s}" cy="${y}" r="${5 * s}"/></g><path d="M${x - 7 * s} ${y + 9 * s} Q${x} ${y + 16 * s} ${x + 7 * s} ${y + 9 * s}" stroke="${c}" stroke-width="${3.6 * s}" fill="none" stroke-linecap="round"/><g fill="#ff6f96" opacity=".45"><ellipse cx="${x - 25 * s}" cy="${y + 9 * s}" rx="${7 * s}" ry="${4 * s}"/><ellipse cx="${x + 25 * s}" cy="${y + 9 * s}" rx="${7 * s}" ry="${4 * s}"/></g>`;
  const shine = (x, y, rx, ry, r = -30) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".45"/>`;
  const animal = k => ground(186, 70) + `<g transform="translate(100 104) scale(.4) translate(-200 -190)">${A.draw(k, { mood: 'happy' })}</g>`;

  const P = {
    // ---------- chapter 1 ----------
    dag: `<g fill="#bfe3f7"><circle cx="34" cy="60" r="8"/><circle cx="22" cy="36" r="5"/><circle cx="42" cy="22" r="3.5"/></g>
      <path d="M144 100 L184 64 Q194 60 192 72 L180 100 L192 128 Q194 140 184 136Z" fill="#e8662a"/>
      <path d="M78 66 Q100 34 132 66Z" fill="#e8662a"/>
      <ellipse cx="96" cy="102" rx="64" ry="44" fill="#ff8a3d"/>
      <path d="M108 62 Q122 102 108 142 M128 70 Q140 102 128 134" stroke="#ffab6b" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M82 112 Q96 136 114 118Z" fill="#e8662a"/>
      <circle cx="62" cy="92" r="13" fill="#fff"/><circle cx="58" cy="93" r="7" fill="${INK}"/><circle cx="56" cy="90" r="2.4" fill="#fff"/>
      <path d="M40 114 Q50 122 60 116" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>${shine(84, 78, 14, 6, -20)}`,
    yad: `<g fill="#ffcfa6">
      <rect x="56" y="48" width="23" height="80" rx="11.5"/><rect x="81" y="30" width="23" height="92" rx="11.5"/>
      <rect x="106" y="34" width="23" height="88" rx="11.5"/><rect x="131" y="52" width="21" height="76" rx="10.5"/>
      <rect x="54" y="90" width="98" height="88" rx="40"/>
      <rect x="40" y="94" width="25" height="68" rx="12.5" transform="rotate(-36 54 156)"/></g>
      <path d="M84 150 Q104 160 124 148" stroke="#f0a77a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g fill="#ffe3cc"><rect x="85" y="36" width="9" height="12" rx="4.5"/><rect x="110" y="40" width="9" height="12" rx="4.5"/><rect x="60" y="54" width="9" height="12" rx="4.5"/><rect x="135" y="58" width="8" height="11" rx="4"/></g>
      <rect x="50" y="170" width="106" height="18" rx="9" fill="#2bb3a3"/>`,
    tsav: ground(176, 78) + `<g fill="#8cc96b"><ellipse cx="58" cy="156" rx="17" ry="13"/><ellipse cx="140" cy="156" rx="17" ry="13"/><path d="M28 142 L10 150 L30 128Z"/></g>
      <circle cx="166" cy="112" r="26" fill="#9fd37a"/><circle cx="174" cy="104" r="5" fill="${INK}"/><path d="M170 122 Q178 126 186 120" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M28 146 Q26 62 98 60 Q170 62 170 146Z" fill="#4f9e44"/>
      <g fill="#6cbb5a"><path d="M98 76 L118 88 L118 112 L98 124 L78 112 L78 88Z"/><path d="M52 102 L66 96 L70 120 L58 136 L44 132 Q44 114 52 102Z"/><path d="M144 102 L130 96 L126 120 L138 136 L152 132 Q152 114 144 102Z"/></g>
      <rect x="22" y="138" width="154" height="14" rx="7" fill="#3f8a3a"/>${shine(64, 82, 16, 7, -40)}`,
    lev: `<path d="${A.heart(100, 112, 66)}" fill="#f0385b"/>${shine(66, 78, 16, 9, -40)}${face(100, 112, 1.1, '#7a1236')}`,
    ner: `<circle cx="100" cy="46" r="34" fill="#ffc93c" opacity=".22"/>${ground(176, 62)}
      <ellipse cx="100" cy="172" rx="56" ry="13" fill="#d99a00"/><ellipse cx="100" cy="168" rx="56" ry="13" fill="#ffc93c"/>
      <rect x="74" y="74" width="52" height="96" rx="10" fill="#ff8fb8"/><rect x="80" y="84" width="10" height="76" rx="5" fill="#ffb3d1"/>
      <path d="M74 84 Q74 72 86 72 H114 Q126 72 126 84 V96 Q120 104 114 96 Q108 88 104 104 Q98 116 92 100 Q86 90 80 98 Q74 102 74 92Z" fill="#ffd3e5"/>
      <path d="M100 60 V74" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M100 18 Q124 46 114 60 Q100 74 86 60 Q78 46 100 18Z" fill="#ffc93c"/><path d="M100 38 Q112 54 106 62 Q100 67 94 62 Q90 52 100 38Z" fill="#ff8a3d"/>`,
    tof: ground(180, 66) + `<path d="M40 94 V148 Q100 186 160 148 V94Z" fill="#f0385b"/>
      <path d="M40 102 L62 156 L84 106 L106 164 L128 106 L150 156 L160 116" stroke="#ffc93c" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M40 148 Q100 186 160 148" stroke="#b91c42" stroke-width="8" fill="none"/>
      <ellipse cx="100" cy="94" rx="60" ry="22" fill="#fff"/><ellipse cx="100" cy="94" rx="60" ry="22" fill="none" stroke="#b91c42" stroke-width="7"/>
      <path d="M34 26 L90 86 M166 26 L110 86" stroke="#c9733f" stroke-width="9" stroke-linecap="round"/><circle cx="32" cy="24" r="11" fill="#ffc93c"/><circle cx="168" cy="24" r="11" fill="#ffc93c"/>`,
    ets: ground(182, 64) + `<path d="M88 184 L92 110 H108 L112 184Z" fill="#9a6240"/><path d="M100 140 L122 120" stroke="#9a6240" stroke-width="9" stroke-linecap="round"/>
      <g fill="#4f9e44"><circle cx="100" cy="66" r="46"/><circle cx="62" cy="98" r="36"/><circle cx="138" cy="98" r="36"/><circle cx="100" cy="110" r="34"/></g>
      <g fill="#6cbb5a"><circle cx="86" cy="54" r="22"/><circle cx="54" cy="92" r="16"/></g>
      <g fill="#f0385b"><circle cx="122" cy="64" r="8"/><circle cx="74" cy="112" r="8"/><circle cx="140" cy="108" r="8"/><circle cx="104" cy="98" r="8"/></g>`,
    tut: `<path d="M100 178 C50 160 32 110 46 84 C60 62 140 62 154 84 C168 110 150 160 100 178Z" fill="#f0385b"/>
      <g fill="#ffe08a">${[[70, 96], [100, 92], [130, 96], [62, 126], [138, 126], [84, 150], [116, 150], [100, 168]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="4.5"/>`).join('')}</g>
      <path d="M100 74 L70 56 L88 74 L62 80 L100 88 L138 80 L112 74 L130 56Z" fill="#4f9e44"/><path d="M100 76 V54" stroke="#3f8a3a" stroke-width="7" stroke-linecap="round"/>
      ${shine(66, 100, 8, 16, 20)}${face(100, 124, 1, '#7a1236')}`,
    dov: `${mir('<circle cx="54" cy="54" r="25" fill="#a9703f"/><circle cx="56" cy="56" r="13" fill="#e6b689"/>')}
      <circle cx="100" cy="106" r="68" fill="#b97d47"/><ellipse cx="100" cy="134" rx="34" ry="26" fill="#f0d2ae"/>
      <ellipse cx="100" cy="122" rx="13" ry="9" fill="${INK}"/><path d="M100 130 V138 M88 140 Q100 150 112 140" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g fill="${INK}"><circle cx="74" cy="96" r="7.5"/><circle cx="126" cy="96" r="7.5"/></g><g fill="#fff"><circle cx="76" cy="93" r="2.4"/><circle cx="128" cy="93" r="2.4"/></g>
      <g fill="#ff6f96" opacity=".45"><ellipse cx="62" cy="122" rx="9" ry="5"/><ellipse cx="138" cy="122" rx="9" ry="5"/></g>`,
    pil: animal('elephant'),
    kelev: `${mir('<path d="M50 58 Q18 64 24 130 Q30 152 52 138 Q62 100 66 70Z" fill="#9a6240"/>')}
      <circle cx="100" cy="104" r="62" fill="#f2c48a"/><ellipse cx="128" cy="90" rx="24" ry="21" fill="#e0a663"/>
      <ellipse cx="100" cy="134" rx="36" ry="26" fill="#fff4e4"/>
      <path d="M92 146 Q100 172 108 146Z" fill="#ff8fb8"/>
      <ellipse cx="100" cy="122" rx="14" ry="10" fill="${INK}"/><path d="M100 130 V140 M88 140 Q94 146 100 140 Q106 146 112 140" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g fill="${INK}"><circle cx="76" cy="94" r="7.5"/><circle cx="126" cy="94" r="7.5"/></g><g fill="#fff"><circle cx="78" cy="91" r="2.4"/><circle cx="128" cy="91" r="2.4"/></g>`,
    naal: ground(166, 80) + `<path d="M24 140 Q20 100 44 96 L82 92 Q96 68 122 70 L134 72 Q150 106 176 114 Q188 120 184 140Z" fill="#f0385b"/>
      <path d="M118 72 L134 72 Q150 106 176 114 Q188 120 184 140 L150 140 Q150 110 118 72Z" fill="#d62850"/>
      <path d="M86 98 L110 90 M90 110 L116 100 M96 122 L122 112" stroke="#fff6e6" stroke-width="6" stroke-linecap="round"/>
      <path d="M18 138 H186 Q188 158 170 160 H34 Q16 158 18 138Z" fill="#fff"/><path d="M20 152 H186" stroke="#e5d6c2" stroke-width="5"/>
      <path d="${A.star(54, 120, 13)}" fill="#ffc93c"/>`,
    sefer: ground(182, 60) + `<rect x="46" y="32" width="112" height="140" rx="10" fill="#2bb3a3"/><rect x="54" y="158" width="104" height="16" rx="4" fill="#fff"/>
      <path d="M58 162 H154 M58 168 H154" stroke="#e5d6c2" stroke-width="2"/><rect x="46" y="32" width="18" height="140" rx="8" fill="#1c8577"/>
      <rect x="82" y="58" width="58" height="34" rx="7" fill="#fff6e6"/><path d="M92 70 H130 M92 80 H118" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="${A.star(111, 126, 16)}" fill="#ffc93c"/><path d="M132 168 V194 L139 188 L146 194 V168Z" fill="#f0385b"/>`,
    yareach: `<g fill="#ffc93c"><path d="${A.star(160, 40, 9)}"/><path d="${A.star(176, 96, 6)}"/><path d="${A.star(150, 160, 7)}"/></g>
      <path d="M112 24 A78 78 0 1 0 172 150 A64 64 0 0 1 112 24Z" fill="#ffc93c"/>
      <path d="M58 92 Q66 98 74 92 M88 104 Q96 110 104 104" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M72 128 Q82 136 92 128" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="56" cy="114" rx="8" ry="4.5" fill="#ff6f96" opacity=".45"/>${shine(60, 58, 8, 16, 30)}`,
    perach: `<path d="M100 118 Q94 150 100 188" stroke="#3f8a3a" stroke-width="8" fill="none" stroke-linecap="round"/>
      <path d="M98 164 Q66 136 54 154 Q72 176 98 168Z" fill="#4f9e44"/><path d="M102 150 Q136 124 148 142 Q128 164 102 156Z" fill="#6cbb5a"/>
      <g fill="#ff8fb8">${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(100 + 38 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(76 + 38 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="26"/>`).join('')}</g>
      <circle cx="100" cy="76" r="28" fill="#ffc93c"/>${face(100, 74, .8)}`,
    anan: `<g fill="#bcd4fb"><circle cx="66" cy="122" r="32"/><circle cx="104" cy="96" r="44"/><circle cx="142" cy="118" r="34"/><rect x="34" y="112" width="140" height="42" rx="21"/></g>
      <g fill="#d9e7ff"><circle cx="64" cy="116" r="28"/><circle cx="102" cy="90" r="40"/><circle cx="140" cy="112" r="30"/><rect x="36" y="106" width="134" height="38" rx="19"/></g>
      ${face(102, 116, 1.05)}`,
    keter: ground(170, 66) + `<path d="M38 152 L28 66 L68 108 L100 46 L132 108 L172 66 L162 152Z" fill="#ffc93c"/>
      <path d="M100 46 L132 108 L172 66 L162 152 H110Z" fill="#f5b414"/>
      <rect x="34" y="136" width="132" height="28" rx="8" fill="#d99a00"/>
      <circle cx="66" cy="150" r="8" fill="#2bb3a3"/><circle cx="100" cy="150" r="9" fill="#f0385b"/><circle cx="134" cy="150" r="8" fill="#2bb3a3"/>
      <g fill="#f0385b"><circle cx="28" cy="64" r="9"/><circle cx="100" cy="44" r="10"/><circle cx="172" cy="64" r="9"/></g>`,
    gezer: `<g transform="rotate(-32 100 104)"><g fill="#4f9e44"><ellipse cx="88" cy="34" rx="10" ry="26" transform="rotate(-24 88 50)"/><ellipse cx="100" cy="28" rx="10" ry="28"/><ellipse cx="112" cy="34" rx="10" ry="26" transform="rotate(24 112 50)"/></g>
      <path d="M70 64 Q100 50 130 64 L106 184 Q100 192 94 184Z" fill="#ff8a3d"/><path d="M100 54 Q124 56 130 64 L106 184 Q100 192 98 186Z" fill="#f2741f"/>
      <path d="M78 88 H92 M112 108 H124 M84 128 H96 M108 148 H116" stroke="#e8662a" stroke-width="5" stroke-linecap="round"/></g>`,
    bayit: `<ellipse cx="100" cy="182" rx="84" ry="10" fill="#7cc06a"/><rect x="124" y="42" width="20" height="40" rx="3" fill="#b91c42"/>
      <rect x="44" y="92" width="112" height="88" rx="6" fill="#ffd38a"/><rect x="44" y="92" width="112" height="14" fill="#f0c06a"/>
      <path d="M30 98 L100 34 L170 98 Q172 106 162 106 H38 Q28 106 30 98Z" fill="#f0385b"/>
      <path d="M86 180 V140 Q100 124 114 140 V180Z" fill="#9a6240"/><circle cx="107" cy="160" r="3.5" fill="#ffc93c"/>
      <g fill="#8fcdf5"><rect x="56" y="118" width="24" height="24" rx="4"/><rect x="120" y="118" width="24" height="24" rx="4"/></g>
      <path d="M68 118 V142 M56 130 H80 M132 118 V142 M120 130 H144" stroke="#fff6e6" stroke-width="4"/>`,
    shemesh: `<g fill="#ffb02e">${[...Array(12)].map((_, i) => `<path d="M100 10 L111 38 H89Z" transform="rotate(${i * 30} 100 100)"/>`).join('')}</g>
      <circle cx="100" cy="100" r="56" fill="#ffc93c"/>${shine(78, 76, 10, 16, 40)}${face(100, 100, 1.2)}`,
    kos: ground(184, 50) + `<path d="M54 40 H146 L133 174 Q132 182 122 182 H78 Q68 182 67 174Z" fill="#d6ecf9"/>
      <path d="M59.5 92 H140.5 L133 174 Q132 182 122 182 H78 Q68 182 67 174Z" fill="#6cc0ee"/>
      <ellipse cx="100" cy="92" rx="40.5" ry="7" fill="#9ad6f5"/>
      <path d="M72 56 L80 164" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
      <g fill="#fff" opacity=".8"><circle cx="112" cy="130" r="5"/><circle cx="122" cy="112" r="3.5"/><circle cx="104" cy="156" r="4"/></g>`,
    til: `<path d="M82 150 Q100 200 118 150Z" fill="#ffc93c"/><path d="M90 150 Q100 182 110 150Z" fill="#ff8a3d"/>
      ${mir('<path d="M74 112 L42 156 Q40 162 48 160 L80 148Z" fill="#b91c42"/>')}
      <path d="M100 14 Q142 50 130 150 H70 Q58 50 100 14Z" fill="#8fcdf5"/><path d="M100 14 Q142 50 130 150 H112 Q120 60 100 14Z" fill="#6cb6e6"/>
      <path d="M100 14 Q122 30 130 52 H70 Q78 30 100 14Z" fill="#f0385b"/>
      <circle cx="100" cy="92" r="17" fill="#fff6e6" stroke="#2a5bc4" stroke-width="7"/><rect x="70" y="138" width="60" height="12" rx="4" fill="#2a5bc4"/>`,

    // ---------- chapter 2 ----------
    chatul: animal('cat'), arnav: animal('bunny'), arye: animal('lion'), shual: animal('fox'), panda: animal('panda'),
    kadur: ground(182, 54) + `<circle cx="100" cy="104" r="68" fill="#2a5bc4"/><ellipse cx="100" cy="104" rx="46" ry="68" fill="#ffc93c"/><ellipse cx="100" cy="104" rx="20" ry="68" fill="#fff"/>
      <ellipse cx="100" cy="104" rx="68" ry="68" fill="none"/><path d="M32 104 A68 68 0 0 0 168 104" fill="#4a10301a"/><circle cx="100" cy="38" r="9" fill="#f0385b"/>${shine(64, 66, 12, 20, 40)}`,
    kochav: `<path d="${A.star(100, 108, 86)}" fill="#ffc93c" stroke="#ffc93c" stroke-width="14" stroke-linejoin="round"/>${shine(78, 80, 7, 14, 30)}${face(100, 112, 1.05)}`,
    uga: `<ellipse cx="100" cy="174" rx="76" ry="12" fill="#bcd4fb"/>
      <rect x="40" y="96" width="120" height="76" rx="12" fill="#ff8fb8"/><rect x="40" y="132" width="120" height="11" fill="#fff6e6"/><rect x="130" y="96" width="30" height="76" rx="12" fill="#f06f9c" opacity=".5"/>
      <path d="M40 108 Q40 90 56 90 H144 Q160 90 160 108 Q150 120 140 110 Q128 126 116 110 Q104 126 92 110 Q80 126 68 110 Q54 120 40 108Z" fill="#fff"/>
      <g stroke-width="5" stroke-linecap="round"><path d="M62 98 l6 -3" stroke="#2bb3a3"/><path d="M128 100 l7 2" stroke="#ffc93c"/><path d="M86 100 l5 4" stroke="#2a5bc4"/></g>
      <path d="M100 64 Q104 50 116 46" stroke="#3f8a3a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="100" cy="78" r="14" fill="#f0385b"/>${shine(94, 72, 3, 6, 30)}`,
    balon: `<path d="M100 140 Q86 160 104 174 Q118 186 100 198" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M90 148 L100 134 L110 148Z" fill="#b91c42"/><ellipse cx="100" cy="78" rx="52" ry="62" fill="#f0385b"/><path d="M128 28 Q160 60 146 110 Q132 136 104 140 Q148 110 128 28Z" fill="#d62850"/>${shine(78, 54, 10, 18, 30)}`,
    matos: `<path d="M92 98 L60 36 Q56 30 66 30 H80 L126 96Z" fill="#1c8577"/><path d="M30 92 L20 52 Q20 46 28 48 L58 88Z" fill="#1c8577"/>
      <path d="M22 108 Q22 86 52 86 H160 Q188 86 192 102 Q188 118 160 120 H52 Q22 120 22 108Z" fill="#2bb3a3"/>
      <path d="M164 88 Q182 90 188 100 H160Z" fill="#bfe3f7"/>
      <g fill="#fff6e6">${[70, 90, 110, 130, 150].map(x => `<circle cx="${x}" cy="100" r="6"/>`).join('')}</g>
      <path d="M92 110 L62 170 Q58 176 68 176 H82 L128 112Z" fill="#1c8577"/><path d="M38 108 H72" stroke="#f0385b" stroke-width="5" stroke-linecap="round"/>`,
    sira: `<path d="M106 34 Q156 80 152 124 H106Z" fill="#ffc93c"/><path d="M94 52 Q60 92 60 124 H94Z" fill="#2bb3a3"/>
      <rect x="96" y="24" width="8" height="108" rx="3" fill="#9a6240"/><path d="M104 24 L126 32 L104 40Z" fill="#f0385b"/>
      <path d="M26 128 H174 L152 168 H48Z" fill="#f0385b"/><path d="M34 140 H166" stroke="#fff6e6" stroke-width="6"/>
      <path d="M0 166 Q16 156 32 166 T64 166 T96 166 T128 166 T160 166 T192 166 T224 166 V200 H0Z" fill="#5fb3dc"/><path d="M0 182 Q16 174 32 182 T64 182 T96 182 T128 182 T160 182 T192 182 T224 182 V200 H0Z" fill="#3d97c9"/>`,
    tapuach: ground(182, 56) + `<path d="M100 66 C80 50 34 56 36 108 C38 154 74 182 100 170 C126 182 162 154 164 108 C166 56 120 50 100 66Z" fill="#f0385b"/>
      <path d="M100 66 C120 50 166 56 164 108 C162 154 126 182 100 170 C140 150 146 90 100 66Z" fill="#d62850"/>
      <path d="M100 68 Q98 46 108 32" stroke="#9a6240" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M106 46 Q130 24 150 38 Q130 60 106 46Z" fill="#4f9e44"/>${shine(64, 98, 9, 18, 20)}`,
    banana: `<path d="M44 56 Q46 164 162 150 Q172 148 168 138 Q86 138 66 54 Q64 44 54 44 Q42 46 44 56Z" fill="#ffd23f"/>
      <path d="M66 54 Q86 138 168 138 Q170 146 162 150 Q92 152 72 80Z" fill="#f2bb16"/>
      <ellipse cx="54" cy="44" rx="6" ry="9" fill="#9a6240"/><ellipse cx="168" cy="144" rx="5" ry="7" fill="#9a6240"/>${shine(56, 96, 5, 20, -10)}`,
    shaon: `${mir('<path d="M70 158 L54 182" stroke="#b91c42" stroke-width="10" stroke-linecap="round"/><circle cx="54" cy="52" r="22" fill="#ffc93c"/>')}
      <path d="M80 34 Q100 22 120 34" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="100" cy="108" r="64" fill="#f0385b"/><circle cx="100" cy="108" r="50" fill="#fff6e6"/>
      <g fill="${INK}">${[...Array(12)].map((_, i) => `<circle cx="${(100 + 40 * Math.cos(i * Math.PI / 6)).toFixed(1)}" cy="${(108 + 40 * Math.sin(i * Math.PI / 6)).toFixed(1)}" r="${i % 3 ? 2.5 : 4.5}"/>`).join('')}</g>
      <path d="M100 108 V76 M100 108 L124 116" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="108" r="6" fill="#f0385b"/>`,
    mafteach: `<g transform="rotate(-35 100 100)"><circle cx="58" cy="100" r="36" fill="#ffc93c"/><circle cx="58" cy="100" r="14" fill="#fff6e6"/>
      <rect x="86" y="91" width="92" height="18" rx="6" fill="#ffc93c"/><rect x="140" y="104" width="13" height="26" rx="3" fill="#ffc93c"/><rect x="162" y="104" width="13" height="18" rx="3" fill="#ffc93c"/>
      <path d="M90 104 H176" stroke="#d99a00" stroke-width="5"/><path d="M58 64 A36 36 0 0 1 94 100" stroke="#ffe08a" stroke-width="7" fill="none" stroke-linecap="round"/></g>`,
    pizza: `<path d="M100 188 L34 54 Q100 26 166 54Z" fill="#ffd166"/><path d="M100 188 L130 54 Q150 58 166 54Z" fill="#f5be45"/>
      <path d="M28 48 Q100 14 172 48 L166 64 Q100 34 34 64Z" fill="#d9883c"/>
      <g fill="#e04848"><circle cx="84" cy="82" r="13"/><circle cx="120" cy="96" r="12"/><circle cx="96" cy="128" r="11"/></g>
      <g fill="none" stroke="#4f9e44" stroke-width="5"><circle cx="72" cy="112" r="5"/><circle cx="112" cy="150" r="4"/><circle cx="130" cy="70" r="4"/></g>`,
    beitsa: ground(178, 48) + `<path d="M100 38 C140 38 158 98 156 126 C154 160 130 176 100 176 C70 176 46 160 44 126 C42 98 60 38 100 38Z" fill="#fff" stroke="#ecdcc3" stroke-width="4"/>
      <path d="M150 112 C150 150 128 170 100 172 C134 160 144 136 150 112Z" fill="#ecdcc3"/>${shine(76, 76, 8, 16, 25)}${face(100, 120, 1)}`,
    parpar: `${mir('<ellipse cx="62" cy="72" rx="40" ry="33" transform="rotate(-22 62 72)" fill="#ff8fb8"/><ellipse cx="70" cy="130" rx="30" ry="25" transform="rotate(20 70 130)" fill="#ffc93c"/><circle cx="54" cy="70" r="10" fill="#fff6e6"/><circle cx="66" cy="132" r="7" fill="#fff6e6"/>')}
      <ellipse cx="100" cy="106" rx="11" ry="52" fill="${INK}"/><circle cx="100" cy="52" r="14" fill="${INK}"/>
      <path d="M94 42 Q84 20 70 18 M106 42 Q116 20 130 18" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="70" cy="18" r="5" fill="${INK}"/><circle cx="130" cy="18" r="5" fill="${INK}"/>`,
    tsipor: `<path d="M84 160 L80 182 M108 160 L112 182" stroke="#ff8a3d" stroke-width="5" stroke-linecap="round"/>
      <path d="M46 106 L12 90 L20 126Z" fill="#2a8fc0"/><circle cx="100" cy="106" r="56" fill="#5fb3dc"/>
      <ellipse cx="114" cy="130" rx="32" ry="26" fill="#bfe3f7"/><path d="M64 98 Q98 88 112 118 Q82 144 58 118Z" fill="#3d97c9"/>
      <path d="M96 50 Q100 30 116 34 Q104 40 104 52Z" fill="#3d97c9"/>
      <circle cx="128" cy="88" r="8" fill="${INK}"/><circle cx="130" cy="85" r="2.6" fill="#fff"/><path d="M152 92 L182 102 L152 114Z" fill="#ffb02e"/>`,
    kise: `<g fill="#9a6240"><rect x="52" y="24" width="15" height="160" rx="6"/><rect x="133" y="24" width="15" height="160" rx="6"/></g>
      <g fill="#c9733f"><rect x="52" y="32" width="96" height="18" rx="7"/><rect x="52" y="64" width="96" height="14" rx="6"/></g>
      <rect x="38" y="108" width="124" height="24" rx="8" fill="#c9733f"/><rect x="44" y="94" width="112" height="20" rx="10" fill="#f0385b"/>
      <g fill="#a85a2c"><rect x="42" y="128" width="14" height="58" rx="5"/><rect x="144" y="128" width="14" height="58" rx="5"/></g>`,
    matana: ground(184, 64) + `<rect x="44" y="94" width="112" height="88" rx="8" fill="#d62850"/><rect x="36" y="72" width="128" height="30" rx="8" fill="#f0385b"/>
      <rect x="90" y="72" width="20" height="110" fill="#ffc93c"/><rect x="36" y="94" width="128" height="8" fill="#b91c42" opacity=".5"/>
      <ellipse cx="78" cy="58" rx="24" ry="14" transform="rotate(-24 78 58)" fill="#ffc93c"/><ellipse cx="122" cy="58" rx="24" ry="14" transform="rotate(24 122 58)" fill="#ffc93c"/>
      <circle cx="100" cy="66" r="10" fill="#d99a00"/>`,
    kova: `<ellipse cx="100" cy="146" rx="86" ry="24" fill="#e0ae5c"/><ellipse cx="100" cy="140" rx="86" ry="24" fill="#ffd38a"/>
      <path d="M52 140 Q52 62 100 60 Q148 62 148 140Z" fill="#ffd38a"/><path d="M118 64 Q148 72 148 140 H128 Q134 92 118 64Z" fill="#f0c06a"/>
      <path d="M53 116 Q100 128 147 116 L148 138 Q100 150 52 138Z" fill="#f0385b"/>
      <g fill="#fff6e6">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(126 + 8 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(128 + 8 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="6"/>`).join('')}</g><circle cx="126" cy="128" r="5" fill="#ffc93c"/>`,
    keshet: `${['#f0385b', '#ff8a3d', '#ffc93c', '#5fae4f', '#5fb3dc', '#2a5bc4'].map((c, i) => { const r = 84 - i * 12; return `<path d="M${100 - r} 150 A${r} ${r} 0 0 1 ${100 + r} 150" stroke="${c}" stroke-width="12.5" fill="none"/>`; }).join('')}
      ${mir('<g fill="#d9e7ff"><circle cx="22" cy="152" r="16"/><circle cx="42" cy="146" r="20"/><circle cx="62" cy="156" r="14"/><rect x="8" y="150" width="66" height="20" rx="10"/></g>')}`,
    tapuz: ground(182, 56) + `<circle cx="100" cy="110" r="64" fill="#ff9f1c"/><path d="M100 46 A64 64 0 0 1 100 174 A80 80 0 0 0 100 46Z" fill="#f28a0c"/>
      <g fill="#e8862a">${[[70, 90], [86, 130], [124, 84], [132, 128], [104, 150], [62, 126]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>
      <path d="M100 48 V36" stroke="#9a6240" stroke-width="6" stroke-linecap="round"/><path d="M102 42 Q126 20 146 34 Q124 56 102 42Z" fill="#4f9e44"/>${shine(70, 84, 9, 17, 30)}`,

    // ---------- chapter 3 ----------
    mechonit: ground(168, 84) + `<path d="M20 134 Q20 108 44 104 L64 102 L84 70 Q90 62 102 62 H134 Q146 62 152 72 L170 102 Q186 106 186 126 V140 Q186 148 178 148 H28 Q20 148 20 140Z" fill="#f0385b"/>
      <path d="M90 100 L104 74 H118 V100Z" fill="#bfe3f7"/><path d="M126 100 V74 H136 Q142 74 146 80 L158 100Z" fill="#bfe3f7"/>
      <path d="M122 104 V140" stroke="#b91c42" stroke-width="4"/><rect x="132" y="112" width="12" height="5" rx="2.5" fill="#b91c42"/>
      <ellipse cx="180" cy="116" rx="6" ry="8" fill="#ffc93c"/><rect x="20" y="118" width="10" height="12" rx="3" fill="#ff8a3d"/>
      ${[60, 150].map(x => `<circle cx="${x}" cy="148" r="22" fill="${INK}"/><circle cx="${x}" cy="148" r="9" fill="#d4d8e2"/>`).join('')}`,
    rakevet: ground(176, 86) + `<g fill="#d9e7ff"><circle cx="50" cy="34" r="11"/><circle cx="66" cy="20" r="14"/><circle cx="88" cy="14" r="10"/></g>
      <path d="M40 88 V60 H32 L38 48 H62 L68 60 H60 V88Z" fill="${INK}"/>
      <rect x="22" y="86" width="96" height="62" rx="14" fill="#f0385b"/><rect x="22" y="104" width="96" height="9" fill="#ffc93c"/>
      <rect x="114" y="56" width="66" height="92" rx="8" fill="#2bb3a3"/><rect x="106" y="44" width="82" height="18" rx="7" fill="#1c8577"/>
      <rect x="128" y="74" width="38" height="30" rx="6" fill="#bfe3f7"/><path d="M22 132 L8 154 H30Z" fill="${INK}"/>
      ${[[50, 154, 16], [90, 154, 16], [148, 150, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r * .4}" fill="#d4d8e2"/>`).join('')}`,
    ofanayim: `${[52, 148].map(x => `<circle cx="${x}" cy="134" r="36" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="${x}" cy="134" r="7" fill="${INK}"/>`).join('')}
      <path d="M52 134 L94 134 L76 76 Z M76 76 L132 76 L94 134 M132 76 L148 134" stroke="#2bb3a3" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M128 62 L132 76" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M118 60 Q130 52 146 58" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M60 68 Q76 60 92 68 Q76 76 60 68Z" fill="${INK}"/><path d="M76 72 V78" stroke="${INK}" stroke-width="6"/>
      <circle cx="94" cy="134" r="10" fill="#ffc93c"/>`,
    glida: `<path d="M66 100 L100 188 L134 100Z" fill="#e8a65a"/>
      <path d="M74 112 L118 150 M80 128 L110 154 M90 104 L128 134 M126 112 L82 150 M120 128 L90 154 M110 104 L72 134" stroke="#c9833f" stroke-width="4"/>
      <circle cx="80" cy="94" r="28" fill="#8fe0c4"/><circle cx="120" cy="94" r="28" fill="#ff8fb8"/><circle cx="100" cy="62" r="30" fill="#9a6240"/>
      <path d="M58 100 Q66 112 74 102 Q84 114 92 102 M108 102 Q116 114 126 102 Q134 112 142 100" stroke="#fff6e6" stroke-width="0"/>
      <circle cx="104" cy="30" r="11" fill="#f0385b"/><path d="M104 20 Q108 8 118 6" stroke="#3f8a3a" stroke-width="3.5" fill="none" stroke-linecap="round"/>${shine(88, 52, 6, 11, 30)}`,
    agvaniya: ground(180, 60) + `<ellipse cx="100" cy="114" rx="70" ry="60" fill="#e83a3a"/><path d="M150 72 Q176 100 166 138 Q150 170 108 174 Q156 140 150 72Z" fill="#c92a2a"/>
      <path d="M100 52 L84 40 L94 58 L70 60 L96 66 L86 82 L100 70 L114 82 L104 66 L130 60 L106 58 L116 40Z" fill="#4f9e44"/>
      <path d="M100 56 V38" stroke="#3f8a3a" stroke-width="6" stroke-linecap="round"/>${shine(66, 96, 9, 17, 25)}`,
    avatiach: `<g transform="translate(0 30)"><path d="M14 60 A86 86 0 0 0 186 60Z" fill="#4f9e44"/><path d="M26 60 A74 74 0 0 0 174 60Z" fill="#eaf5d2"/><path d="M34 60 A66 66 0 0 0 166 60Z" fill="#f0385b"/>
      <g fill="${INK}">${[[70, 76], [100, 84], [130, 76], [84, 104], [116, 104], [100, 72]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.5" ry="6"/>`).join('')}</g></g>`,
    dvora: `${mir('<ellipse cx="88" cy="58" rx="22" ry="32" transform="rotate(-24 88 58)" fill="#d6ecf9"/>')}
      <path d="M170 110 L190 104 L182 118Z" fill="${INK}"/><ellipse cx="108" cy="112" rx="64" ry="46" fill="#ffc93c"/>
      <path d="M94 67 Q100 66 110 66 V158 Q100 158 94 157Z M128 69 L144 74 V150 L128 155Z" fill="${INK}"/>
      <circle cx="54" cy="104" r="34" fill="#ffd23f"/><path d="M42 74 Q34 52 24 46 M62 72 Q66 50 76 42" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="24" cy="46" r="5" fill="${INK}"/><circle cx="76" cy="42" r="5" fill="${INK}"/>${face(52, 102, .9)}`,
    chilazon: `<path d="M18 162 Q18 144 46 144 H150 Q172 144 178 122 L190 126 Q190 166 150 166 H30 Q18 166 18 162Z" fill="#c9df9e"/>
      <path d="M176 124 L168 92 M184 124 L190 92" stroke="#c9df9e" stroke-width="7" stroke-linecap="round"/><circle cx="168" cy="90" r="7" fill="${INK}"/><circle cx="190" cy="90" r="7" fill="${INK}"/>
      <circle cx="94" cy="100" r="52" fill="#ff8a3d"/>
      <path d="M94 100 m-6 0 a6 6 0 1 1 12 0 a14 14 0 1 1 -26 0 a22 22 0 1 1 44 0 a32 32 0 1 1 -62 0" stroke="#c9581f" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M170 132 Q176 136 182 132" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    mitriya: `<path d="M100 100 V164 Q100 182 84 182 Q70 182 68 168" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M18 104 Q18 30 100 28 Q182 30 182 104 Q168 92 154 104 Q140 92 127 104 Q114 92 100 104 Q86 92 73 104 Q60 92 46 104 Q32 92 18 104Z" fill="#f0385b"/>
      <path d="M100 28 Q72 50 73 104 Q86 92 100 104 Q114 92 127 104 Q128 50 100 28Z" fill="#ffc93c"/>
      <path d="M100 28 V16" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
    iparon: `<g transform="rotate(-40 100 100)"><rect x="12" y="84" width="24" height="32" rx="8" fill="#ff8fb8"/><rect x="30" y="82" width="14" height="36" rx="2" fill="#c0c8d4"/>
      <rect x="42" y="84" width="100" height="32" fill="#ffc93c"/><rect x="42" y="84" width="100" height="10" fill="#ffdf7a"/><rect x="42" y="106" width="100" height="10" fill="#f0b414"/>
      <path d="M142 84 L184 100 L142 116Z" fill="#f2cf9e"/><path d="M170 94.6 L184 100 L170 105.4Z" fill="${INK}"/></g>`,
    misparayim: `<path d="M92 118 L132 22 Q138 16 140 26 L108 122Z" fill="#c0c8d4"/><path d="M108 118 L68 22 Q62 16 60 26 L92 122Z" fill="#d4d8e2"/>
      <path d="M96 116 L80 150 M104 116 L120 150" stroke="#f0385b" stroke-width="12" stroke-linecap="round"/>
      <circle cx="70" cy="164" r="22" fill="none" stroke="#f0385b" stroke-width="12"/><circle cx="130" cy="164" r="22" fill="none" stroke="#f0385b" stroke-width="12"/>
      <circle cx="100" cy="114" r="7" fill="${INK}"/>`,
    mishkafayim: `<path d="M30 92 L8 80 M170 92 L192 80" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
      <path d="M90 100 Q100 86 110 100" stroke="#2bb3a3" stroke-width="9" fill="none"/>
      ${[60, 140].map(x => `<circle cx="${x}" cy="106" r="34" fill="#d6ecf9" stroke="#2bb3a3" stroke-width="11"/><path d="M${x - 16} ${100} Q${x - 12} ${88} ${x} ${86}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('')}`,
    afifon: `<path d="M100 150 Q76 166 100 178 Q124 190 104 200" stroke="${INK}" stroke-width="3" fill="none"/>
      <path d="M92 164 L80 156 L82 170Z M108 182 L120 176 L120 190Z" fill="#f0385b"/>
      <path d="M100 18 L100 84 L44 84Z" fill="#f0385b"/><path d="M100 18 L156 84 L100 84Z" fill="#ffc93c"/><path d="M100 84 L156 84 L100 152Z" fill="#2bb3a3"/><path d="M100 84 L100 152 L44 84Z" fill="#2a5bc4"/>
      <path d="M100 18 V152 M44 84 H156" stroke="#fff6e6" stroke-width="3"/>`,
    yanshuf: `${mir('<path d="M50 48 L42 16 L80 38Z" fill="#8a5530"/><ellipse cx="46" cy="124" rx="16" ry="40" transform="rotate(14 46 124)" fill="#8a5530"/>')}
      <path d="M100 30 C150 30 164 80 162 120 C160 166 132 184 100 184 C68 184 40 166 38 120 C36 80 50 30 100 30Z" fill="#a9703f"/>
      <ellipse cx="100" cy="142" rx="40" ry="38" fill="#ecd0a8"/><path d="M84 134 l6 6 l6 -6 M104 134 l6 6 l6 -6 M94 152 l6 6 l6 -6" stroke="#c99a68" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      ${mir(`<circle cx="74" cy="86" r="24" fill="#fff6e6"/><circle cx="76" cy="88" r="12" fill="${INK}"/><circle cx="79" cy="84" r="3.6" fill="#fff"/>`)}
      <path d="M90 104 H110 L100 120Z" fill="#ffb02e"/><path d="M84 182 v6 M92 182 v6 M108 182 v6 M116 182 v6" stroke="#ffb02e" stroke-width="5" stroke-linecap="round"/>`,
    karich: ground(180, 76) + `<rect x="24" y="140" width="152" height="34" rx="14" fill="#d99a50"/><rect x="28" y="140" width="144" height="26" rx="12" fill="#f2c27a"/>
      <path d="M18 132 Q30 120 42 132 T66 132 T90 132 T114 132 T138 132 T162 132 T186 132 L184 144 H20Z" fill="#7cc06a"/>
      <g fill="#e83a3a"><ellipse cx="62" cy="128" rx="24" ry="8"/><ellipse cx="136" cy="128" rx="24" ry="8"/></g>
      <path d="M30 122 H170 L154 138 L140 124 L120 140 L100 124Z" fill="#ffd23f"/>
      <path d="M22 112 Q22 60 100 58 Q178 60 178 112 Q178 124 166 124 H34 Q22 124 22 112Z" fill="#f2c27a"/><path d="M40 70 Q100 50 160 70 Q178 84 178 104 Q140 70 40 70Z" fill="#d99a50" opacity=".5"/>
      <g fill="#fff6e6">${[[70, 84], [96, 78], [124, 86], [144, 98], [84, 100], [114, 104]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4"/>`).join('')}</g>`,
    tsfardea: `<ellipse cx="100" cy="176" rx="74" ry="12" fill="#4f9e44"/>
      <ellipse cx="100" cy="124" rx="74" ry="54" fill="#6cc04a"/><ellipse cx="100" cy="146" rx="46" ry="28" fill="#a8dc7c"/>
      ${mir(`<circle cx="62" cy="76" r="27" fill="#6cc04a"/><circle cx="62" cy="74" r="17" fill="#fff"/><circle cx="64" cy="76" r="9" fill="${INK}"/><circle cx="67" cy="72" r="3" fill="#fff"/><ellipse cx="44" cy="126" rx="10" ry="6" fill="#ff8fb8" opacity=".7"/>`)}
      <path d="M58 116 Q100 152 142 116" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    limon: ground(170, 66) + `<path d="M16 104 Q30 100 36 90 Q60 46 100 46 Q140 46 164 90 Q170 100 184 104 Q170 108 164 118 Q140 162 100 162 Q60 162 36 118 Q30 108 16 104Z" fill="#ffd23f"/>
      <path d="M164 90 Q170 100 184 104 Q170 108 164 118 Q140 162 100 162 Q150 130 164 90Z" fill="#f2bb16"/>
      <path d="M100 50 Q118 22 146 28 Q130 56 100 50Z" fill="#4f9e44"/>${shine(66, 78, 8, 18, 50)}`,
    mits: ground(184, 50) + `<path d="M118 70 L138 16 H158" stroke="#f0385b" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M54 50 H146 L133 174 Q132 182 122 182 H78 Q68 182 67 174Z" fill="#d6ecf9"/>
      <path d="M58.6 74 H141.4 L133 174 Q132 182 122 182 H78 Q68 182 67 174Z" fill="#ffa43a"/><ellipse cx="100" cy="74" rx="41.4" ry="7" fill="#ffc06e"/>
      <path d="M72 66 L80 166" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>
      <path d="M30 56 A30 30 0 0 1 90 56Z" fill="#ff9f1c" transform="rotate(-20 60 56)"/><path d="M36 56 A24 24 0 0 1 84 56Z" fill="#ffd27a" transform="rotate(-20 60 56)"/>`,
  };
  return P;
})();
