// Shared helpers for the built-in games: sound, speech, saved data, confetti.
window.Pinky = (function () {
  let ac = null;
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  let muted = store.get('pinky_muted', false);

  function ctx() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, dur = .12, { type = 'triangle', vol = .14, to = f, at = 0 } = {}) {
    if (muted) return; const c = ctx(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .03);
  }
  let noiseBuf = null;
  function hiss(dur = .12, freq = 2500, vol = .05) {
    if (muted) return; const c = ctx(); if (!c) return;
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * .5, dur);
  }
  // A continuous sound (scrubbing, water, dryer). Call set(volume, brightness) as it changes.
  function loop(type, freq, q = .8) {
    let g, f, s;
    return {
      set(vol, fr) {
        if (muted) vol = 0; if (!g) { if (!vol) return; const c = ctx(); if (!c) return; hiss(.01, 1000, .0002);
          s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true; f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; g = c.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(c.destination); s.start(); }
        const t = ac.currentTime; g.gain.setTargetAtTime(vol, t, .05); if (fr) f.frequency.setTargetAtTime(fr, t, .04);
      },
    };
  }
  // Background music: a soft wooden mallet (two sine partials, quick attack, long ring) over a slow bass,
  // through a warm filter and a short echo. notes: semitones from root, null = rest.
  let tune = null, bus = null;
  function room() {
    const c = ctx(); if (!c) return null; if (bus) return bus;
    const warm = c.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 2200; warm.Q.value = .4;
    const echo = c.createDelay(1), back = c.createGain(), wet = c.createGain(); echo.delayTime.value = .27; back.gain.value = .28; wet.gain.value = .22;
    bus = c.createGain(); bus.connect(warm); warm.connect(c.destination); warm.connect(echo); echo.connect(back).connect(echo); echo.connect(wet).connect(c.destination);
    return bus;
  }
  function mallet(f, t, vol, ring = 1.1) {
    const c = ac, out = room(); if (!out) return; const g = c.createGain(); g.connect(out);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + ring);
    [[1, 1], [4.01, .12], [2, .25]].forEach(([m, v]) => { const o = c.createOscillator(), h = c.createGain(); o.type = 'sine'; o.frequency.value = f * m; h.gain.setValueAtTime(v, t); if (m > 2) h.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(h).connect(g); o.start(t); o.stop(t + ring + .05); });
  }
  function music(notes, { root = 262, beat = 300, vol = .022 } = {}) {
    stopMusic(); if (!ctx()) return; let i = 0, next = ac.currentTime + .1; const step = beat / 1000, loud = vol * 4.2;
    // look ahead and schedule on the audio clock, so the beat never wobbles
    tune = setInterval(() => {
      if (document.hidden) { next = ac.currentTime + .1; return; }
      while (next < ac.currentTime + .25) {
        if (!muted) {
          const n = notes[i % notes.length]; if (n !== null) mallet(root * Math.pow(2, n / 12), next, loud * (i % 4 ? .8 : 1), Math.min(1.6, step * 3.2));
          if (i % 4 === 0) mallet(root / 2 * Math.pow(2, (i / 4 % 2 ? 7 : 0) / 12), next, loud * .7, step * 3.6);
        }
        i++; next += step;
      }
    }, 60);
  }
  function stopMusic() { clearInterval(tune); tune = null; }
  function stopMusicNow() { stopMusic(); }
  const buzz = (ms) => { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); };

  const sfx = {
    tap: () => tone(520, .07, { type: 'sine', vol: .1 }),
    pop: () => tone(380 + Math.random() * 300, .08, { type: 'sine', to: 900, vol: .1 }),
    good: () => [660, 880].forEach((f, i) => tone(f, .18, { type: 'sine', at: i * .08, vol: .13 })),
    bad: () => [392, 330].forEach((f, i) => tone(f, .2, { type: 'sine', at: i * .12, vol: .1 })),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, { type: 'sine', at: i * .1, vol: .13 })),
  };

  // Spoken Hebrew, for players who don't read yet. Silent when the device has no Hebrew voice.
  // Every line the games say is recorded ahead of time with a natural voice (tools/voice.sh) as /voice/<key>.mp3.
  // A line that has no clip falls back to the device's best Hebrew voice, at its natural pitch.
  const key = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  let voice = null;
  function hush() { if (voice) { voice.pause(); voice = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function robot(text) {
    if (!('speechSynthesis' in window)) return;
    const all = speechSynthesis.getVoices().filter(v => /^(he|iw)/i.test(v.lang)); if (!all.length) return;
    const v = all.find(v => /natural|neural|enhanced|premium|google/i.test(v.name)) || all[0];
    const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1; u.pitch = 1; speechSynthesis.speak(u);
  }
  function say(text) {
    if (muted || !text) return; hush(); text = String(text).trim();
    const a = new Audio('/voice/' + key(text) + '.mp3'); voice = a; a.volume = .95;
    a.onerror = () => { if (voice === a) { voice = null; robot(text); } };
    a.play().catch(e => { if (e && e.name === 'NotAllowedError') return; });
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  const ICON = {
    on: '<path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    off: '<path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  };
  function muteButton(el) {
    const paint = () => { el.innerHTML = `<svg viewBox="0 0 24 24">${muted ? ICON.off : ICON.on}</svg>`; el.setAttribute('aria-label', muted ? 'להפעיל צלילים' : 'להשתיק צלילים'); };
    el.addEventListener('click', () => { muted = !muted; store.set('pinky_muted', muted); if (muted) { hush(); stopMusicNow(); } paint(); sfx.tap(); });
    paint();
  }

  function confetti(n = 60) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#f0385b', '#ffc93c', '#2bb3a3', '#ff8fb8', '#fff6e6'];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'confetti';
      s.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % 5]};width:${8 + Math.random() * 8}px;height:${8 + Math.random() * 12}px;border-radius:${i % 3 ? 2 : 50}${i % 3 ? 'px' : '%'};animation-duration:${1.8 + Math.random() * 1.8}s;animation-delay:${Math.random() * .5}s`;
      document.body.appendChild(s); setTimeout(() => s.remove(), 4300);
    }
  }
  // Escape inside a game closes it, even though the keyboard focus is in the iframe
  if (parent !== window) addEventListener('keydown', e => { if (e.key === 'Escape') parent.postMessage('pinky:close', location.origin); });
  // Opened straight from a search result or a shared link: give a way back to all the other games
  else if (/^\/games\//.test(location.pathname)) addEventListener('DOMContentLoaded', () => {
    const a = document.createElement('a'); a.href = '/'; a.className = 'pinky-home'; a.setAttribute('aria-label', 'לכל המשחקים של Pinky');
    a.innerHTML = '<svg viewBox="115 20 170 100" aria-hidden="true"><path d="M200 70Q160 18 128 40 118 76 136 102 170 104 200 70ZM200 70Q240 18 272 40 282 76 264 102 230 104 200 70Z" fill="#f0385b"/><circle cx="200" cy="71" r="17" fill="#b91c42"/></svg><span>Pinky</span>';
    document.body.appendChild(a);
    // once the child starts playing it steps aside, so it can never catch a tap meant for the game
    addEventListener('pointerdown', (e) => { if (!a.contains(e.target)) { a.classList.add('away'); setTimeout(() => a.remove(), 300); } }, { once: true, capture: true });
  });

  return { loop, music, stopMusic, buzz, store, tone, hiss, sfx, say, hush, muteButton, confetti, unlock: ctx };
})();
