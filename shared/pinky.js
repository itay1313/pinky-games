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
  // Quiet music-box background. notes: semitones from root, null = rest.
  let tune = null;
  function music(notes, { root = 262, beat = 300, vol = .022 } = {}) {
    stopMusic(); let i = 0;
    tune = setInterval(() => { if (document.hidden) return; const n = notes[i++ % notes.length]; if (n !== null) { const f = root * Math.pow(2, n / 12); tone(f, .7, { type: 'sine', vol }); tone(f * 2, .3, { type: 'sine', vol: vol * .35 }); } }, beat);
  }
  function stopMusic() { clearInterval(tune); tune = null; }
  const buzz = (ms) => { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(ms); };

  const sfx = {
    tap: () => tone(520, .07, { vol: .1 }),
    pop: () => tone(380 + Math.random() * 300, .08, { type: 'sine', to: 900, vol: .1 }),
    good: () => [660, 880].forEach((f, i) => tone(f, .14, { at: i * .08 })),
    bad: () => tone(230, .25, { type: 'sine', to: 110, vol: .16 }),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, { at: i * .1, vol: .15 })),
  };

  // Spoken Hebrew, for players who don't read yet. Silent when the device has no Hebrew voice.
  function say(text) {
    if (muted || !('speechSynthesis' in window)) return;
    const v = speechSynthesis.getVoices().find(v => /^(he|iw)/i.test(v.lang)); if (!v) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .95; u.pitch = 1.15; speechSynthesis.speak(u);
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  const ICON = {
    on: '<path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    off: '<path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  };
  function muteButton(el) {
    const paint = () => { el.innerHTML = `<svg viewBox="0 0 24 24">${muted ? ICON.off : ICON.on}</svg>`; el.setAttribute('aria-label', muted ? 'להפעיל צלילים' : 'להשתיק צלילים'); };
    el.addEventListener('click', () => { muted = !muted; store.set('pinky_muted', muted); if (muted && window.speechSynthesis) speechSynthesis.cancel(); paint(); sfx.tap(); });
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

  return { loop, music, stopMusic, buzz, store, tone, hiss, sfx, say, muteButton, confetti, unlock: ctx };
})();
