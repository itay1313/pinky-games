/* Pinky: catalog, doors, favourites, player, and one nosy flamingo */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id), A = Animals, P = Pinky;
  const FAV_KEY = 'pinky_favs_v1', RECENT_KEY = 'pinky_recent_v1';
  const list = (k) => { const v = P.store.get(k, []); return Array.isArray(v) ? v : []; };
  const game = (id) => GAMES.find(g => g.id === id);
  let favs = list(FAV_KEY), recent = list(RECENT_KEY), door = 'all';

  const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C5 15.5 2.5 12 2.5 8.5A5 5 0 0 1 12 6.5a5 5 0 0 1 9.5 2C21.5 12 19 15.5 12 21Z"/></svg>';
  const face = (k, x, s, o) => `<g transform="translate(${x} 100) scale(${s}) translate(-200 -165)">${A.head(k, o)}</g>`;
  const DOORS = [
    { key: 'all', label: 'הכול', art: `<path d="${A.star(100, 104, 72)}" fill="#ffc93c"/><g fill="#4a1030"><circle cx="82" cy="98" r="7"/><circle cx="118" cy="98" r="7"/></g><path d="M88 114 q12 14 24 0" stroke="#4a1030" stroke-width="6" fill="none" stroke-linecap="round"/>` },
    { key: 'little', label: 'לקטנים', art: face('bunny', 100, .56, { hat: 'bow', mood: 'happy' }) },
    { key: 'big', label: 'לגדולים', art: face('fox', 100, .66, { glasses: 'shades' }) },
    { key: 'duo', label: 'בשניים', art: face('cat', 58, .44) + face('panda', 146, .44, { mood: 'happy' }) },
    { key: 'fav', label: 'אהובים', art: `<path d="${A.heart(100, 98, 54)}" fill="#f0385b"/><ellipse cx="66" cy="74" rx="13" ry="8" transform="rotate(-40 66 74)" fill="#fff" opacity=".6"/>` },
  ];

  const cover = (g) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${COVERS[g.id] || ''}</svg>`;
  const inDoor = (g) => door === 'all' || (door === 'fav' ? favs.includes(g.id) : g.who.includes(door));

  function card(g, i) {
    const on = favs.includes(g.id);
    return `<article class="card" style="--bg:${g.bg};--ink:${g.ink};--i:${i}">
      <a class="play" href="#play=${g.id}" data-id="${g.id}"><span class="cover">${cover(g)}</span>
      <span class="info"><strong>${g.title}</strong><span>${g.line}</span></span></a>
      <span class="age">${g.age}</span>${g.isNew ? '<span class="new">חדש!</span>' : ''}
      <button class="fav${on ? ' on' : ''}" data-fav="${g.id}" aria-pressed="${on}" aria-label="${g.title}: משחק אהוב">${HEART}</button></article>`;
  }
  function render() {
    $('doors').innerHTML = DOORS.map(d => `<button class="door${d.key === door ? ' on' : ''}" data-door="${d.key}" aria-pressed="${d.key === door}"><svg viewBox="0 0 200 200" aria-hidden="true">${d.art}</svg><span>${d.label}</span></button>`).join('');
    const games = GAMES.filter(inDoor);
    // two shelves: games that teach something first, then the ones that are just for fun
    const shelves = [['לומדים תוך כדי משחק', 'אותיות, מילים, חשבון וחשיבה', games.filter(g => g.learn), 'learn'], ['רק בשביל הכיף', '', games.filter(g => !g.learn), '']].filter(s => s[2].length);
    let i = 0;
    $('grid').classList.add('drawn');
    $('grid').innerHTML = shelves.map(([t, sub, list, cls]) => `<section class="shelf ${cls}"><header class="shelf-head"><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</header><div class="cards">${list.map(g => card(g, i++)).join('')}</div></section>`).join('');
    $('empty').classList.toggle('hidden', games.length > 0);
    renderRecent();
  }
  function renderRecent() {
    const r = recent.map(game).filter(Boolean).slice(0, 4);
    $('recent').classList.toggle('hidden', !r.length || door !== 'all');
    $('recent-row').innerHTML = r.map(g => `<a href="#play=${g.id}" data-id="${g.id}"><span>${cover(g)}</span>${g.title}</a>`).join('');
  }
  const setDoor = (d) => { door = d; P.sfx.tap(); render(); };
  $('doors').addEventListener('click', (e) => { const b = e.target.closest('[data-door]'); if (!b) return; setDoor(b.dataset.door); document.querySelector(`[data-door="${door}"]`).focus({ preventScroll: true }); });
  $('show-all').addEventListener('click', () => setDoor('all'));

  document.querySelector('main').addEventListener('click', (e) => {
    const f = e.target.closest('[data-fav]');
    if (f) {
      const id = f.dataset.fav, on = !favs.includes(id);
      favs = on ? [...favs, id] : favs.filter(x => x !== id); P.store.set(FAV_KEY, favs);
      on ? P.sfx.good() : P.sfx.tap();
      if (door === 'fav') render(); else { f.classList.toggle('on', on); f.setAttribute('aria-pressed', on); }
      return;
    }
    const a = e.target.closest('[data-id]'); if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); P.sfx.good();
    const g = game(a.dataset.id);
    if (!g.embed) { remember(g); window.open(g.url, '_blank', 'noopener'); return; }
    opener = a.dataset.id; history.pushState({ play: g.id }, '', '#play=' + g.id); sync();
  });

  // ---------- player: the address bar is the source of truth, so the phone's back button closes a game ----------
  let opener = null, current = null;
  const remember = (g) => { recent = [g.id, ...recent.filter(x => x !== g.id)].slice(0, 8); P.store.set(RECENT_KEY, recent); renderRecent(); };
  function sync() {
    const m = /^#play=([\w-]+)$/.exec(location.hash), g = m && game(m[1]);
    if (g && g.embed) { if (current !== g.id) open(g); } else if (current) close();
  }
  function open(g) {
    current = g.id; remember(g);
    $('player-title').textContent = g.title;
    const kinds = Object.keys(A.KINDS); $('spin-pet').innerHTML = A.head(kinds[Math.random() * kinds.length | 0], { mood: 'happy' });
    $('player-spin').classList.remove('hidden');
    const old = $('player-frame'); if (old) old.remove();
    // a fresh iframe each time: changing src on an old one would add entries to the back button
    const f = document.createElement('iframe'); f.id = 'player-frame'; f.title = g.title; f.allow = 'fullscreen; autoplay; accelerometer; gyroscope; gamepad';
    f.onload = () => { $('player-spin').classList.add('hidden'); f.focus(); }; f.src = g.url; $('player-stage').appendChild(f);
    $('player').classList.remove('hidden'); document.body.style.overflow = 'hidden'; document.querySelectorAll('header,main,footer').forEach(x => { x.inert = true; });
    $('player-close').focus({ preventScroll: true });
  }
  function close() {
    current = null; $('player').classList.add('hidden'); const f = $('player-frame'); if (f) f.remove();
    document.body.style.overflow = ''; document.querySelectorAll('header,main,footer').forEach(x => { x.inert = false; });
    if (document.fullscreenElement) document.exitFullscreen();
    const back = opener && document.querySelector(`#grid [data-id="${opener}"]`); if (back) back.focus({ preventScroll: true });
  }
  function leave() { if (!current) return; if (history.state && history.state.play) history.back(); else { history.replaceState(null, '', location.pathname); sync(); } }
  addEventListener('popstate', sync); addEventListener('hashchange', sync);
  $('player-close').addEventListener('click', leave);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(); });
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'pinky:close') leave(); });
  if (!document.fullscreenEnabled) $('player-full').style.visibility = 'hidden';
  $('player-full').addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : $('player').requestFullscreen(); });

  // ---------- the flamingo looks at whatever you point at ----------
  const fl = $('flamingo-svg'), neck = $('neck'), head = $('f-head'), pupil = $('f-pupil'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, hx = 0, hy = 0, raf = 0;
  function pose() {
    const x = 132 + hx * 34, y = 92 + hy * 26;
    neck.setAttribute('d', `M140 290 C${70 - hx * 8} 250 ${88 + hx * 10} ${206 + hy * 8} ${150 + hx * 14} 184 C${214 + hx * 20} ${160 + hy * 10} ${206 + hx * 24} ${76 + hy * 20} ${x + 8} ${y}`);
    head.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(hy * 14 - hx * 6).toFixed(1)})`);
    pupil.setAttribute('cx', (-12 + tx * 5).toFixed(1)); pupil.setAttribute('cy', (-6 + ty * 4).toFixed(1));
  }
  function ease() { hx += (tx - hx) * .09; hy += (ty - hy) * .09; pose(); raf = Math.abs(tx - hx) + Math.abs(ty - hy) > .004 ? requestAnimationFrame(ease) : 0; }
  addEventListener('pointermove', (e) => {
    if (calm || current) return; const r = fl.getBoundingClientRect(); if (r.bottom < 0) return;
    const c = (v) => Math.max(-1, Math.min(1, v)); tx = c((e.clientX - r.left - r.width * .3) / 420); ty = c((e.clientY - r.top - r.height * .17) / 380); if (!raf) raf = requestAnimationFrame(ease);
  }, { passive: true });
  $('flamingo').addEventListener('click', () => { const c = $('flamingo').classList; c.remove('giggle'); void fl.getBoundingClientRect(); c.add('giggle'); [620, 760, 700, 900].forEach((f, i) => P.tone(f, .09, { to: f * 1.35, at: i * .1 })); setTimeout(() => c.remove('giggle'), 900); });

  pose(); render(); sync();
})();
