(() => {
  'use strict';
  const audio = document.getElementById('intro-audio');
  const deck = document.querySelector('.voice-deck');
  const status = document.getElementById('intro-status');
  const caption = document.getElementById('intro-caption');
  const toggle = document.getElementById('intro-toggle');
  const heroPlayBtn = document.getElementById('hero-play-intro');
  const hudVoice = document.querySelector('#hud-voice span:last-child');
  const stepBtns = [...document.querySelectorAll('[data-voice-step]')];
  const eqBars = [...document.querySelectorAll('.voice-eq i')];
  if (!audio || !deck || !status || !caption) return;

  const sequence = [
    {
      phase: 'jarvis',
      src: 'audio/jarvis-intro.wav',
      hud: 'JARVIS · COMMAND',
      status: 'Jarvis · English Guide',
      beats: [
        [0.0, '“Good day. Welcome to MYRAA Super Intelligence — engineered under Founder & CEO Faiz.”'],
        [5.65, '“One unified thread powering two elite engines: Normal Core for daily speed, and an isolated 18+ Private Vault.”'],
        [12.11, '“Explore live 3D Galaxy memory, wearable optics, and touchless control below. Handing over to MYRAA…”'],
      ],
    },
    {
      phase: 'myraa',
      src: 'audio/myraa-intro.wav',
      hud: 'MYRAA · SUPER AI',
      status: 'MYRAA · Hinglish Voice',
      beats: [
        [0.0, '“नमस्ते, मैं मायरा हूँ — आम चैट बॉट नहीं, आपकी असली सुपर इंटेलिजेंस।”'],
        [5.96, '“PDF पढ़कर 3D Galaxy में जोड़ना हो, Smart Glasses से लाइव AR देखना हो, या इशारे से PC & Lights चलाना हो…”'],
        [14.21, '“अभी हमारे डाउनलोड बिल्ड्स अंडर डेवलपमेंट हैं — तब तक नीचे लाइव 3D स्टेज और थीम्स ज़रूर एक्सप्लोर करें।”'],
      ],
    },
  ];

  // Allow live beats override if exposed or patched
  window.__MYRAA_SET_VOICE_BEATS__ = (idx, beats) => {
    if (sequence[idx] && Array.isArray(beats) && beats.length) sequence[idx].beats = beats;
  };

  let index = 0;
  let waiting = false;
  let finished = false;
  let handoffTimer = 0;
  let generation = 0;
  let pausedByUser = false;
  let eqRaf = 0;

  audio.volume = 0.86;

  // Shared single-source WebAudio analyser (never double-wraps <audio>)
  const AudioBridge = (() => {
    let ctx = null;
    let analyser = null;
    let bins = null;
    let wired = false;

    function wire() {
      if (wired) {
        if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
        return Boolean(analyser);
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { wired = true; return false; }
      try {
        ctx = new AC();
        const src = ctx.createMediaElementSource(audio);
        analyser = ctx.createAnalyser();
        analyser.fftSize = 128;
        analyser.smoothingTimeConstant = 0.78;
        src.connect(analyser);
        analyser.connect(ctx.destination);
        bins = new Uint8Array(analyser.frequencyBinCount);
        wired = true;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        return true;
      } catch {
        analyser = null;
        bins = null;
        wired = true;
        return false;
      }
    }

    function getSpectrum() {
      if (!analyser || !bins || !ctx || ctx.state !== 'running' || audio.paused) return null;
      analyser.getByteFrequencyData(bins);
      return bins;
    }

    function getEnergy() {
      const s = getSpectrum();
      if (!s) return audio.paused ? 0 : 0.45;
      let sum = 0;
      const n = Math.min(24, s.length);
      for (let i = 0; i < n; i++) sum += s[i];
      return Math.min(1, sum / (n * 145));
    }

    return { wire, getSpectrum, getEnergy };
  })();

  window.MYRAA_AUDIO = AudioBridge;

  function isCalm() {
    return window.MYRAA_THEME ? window.MYRAA_THEME.isCalm() : false;
  }

  function updateEqBars() {
    eqRaf = 0;
    const playing = !audio.paused && !audio.ended;
    if (!playing || document.hidden || isCalm()) {
      for (let i = 0; i < eqBars.length; i++) {
        eqBars[i].style.transform = '';
      }
      return;
    }
    const spec = AudioBridge.getSpectrum();
    const now = performance.now() / 1000;
    for (let i = 0; i < eqBars.length; i++) {
      let lv;
      if (spec) {
        const bIdx = Math.min(spec.length - 1, Math.floor((i / eqBars.length) * (spec.length * 0.65)));
        lv = 0.2 + (spec[bIdx] / 255) * 0.92;
      } else {
        lv = 0.3 + 0.55 * Math.abs(Math.sin(now * 6.4 + i * 0.55));
      }
      eqBars[i].style.transform = `scaleY(${Math.min(1.08, Math.max(0.2, lv)).toFixed(3)})`;
    }
    eqRaf = requestAnimationFrame(updateEqBars);
  }

  function activeBeat(step, seconds) {
    let text = step.beats[0][1];
    for (let i = 0; i < step.beats.length; i++) {
      if (seconds >= step.beats[i][0]) text = step.beats[i][1];
    }
    return text;
  }

  function syncStepPills() {
    const activePhase = sequence[index].phase;
    stepBtns.forEach((b) => {
      const idx = Number(b.getAttribute('data-voice-step'));
      const on = idx === index;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    deck.dataset.phase = activePhase;
  }

  function syncState(playing) {
    const step = sequence[index];
    syncStepPills();
    deck.classList.toggle('is-playing', playing);
    deck.classList.toggle('is-armed', waiting && !playing);
    document.body.dataset.voicePhase = playing ? step.phase : 'idle';
    document.body.classList.toggle('voice-live', playing);
    if (hudVoice) hudVoice.textContent = playing ? step.hud : (finished ? 'VOICE · READY' : 'JARVIS · MYRAA');
    if (playing && !eqRaf && !isCalm()) eqRaf = requestAnimationFrame(updateEqBars);
    if (!playing && eqRaf) { cancelAnimationFrame(eqRaf); eqRaf = 0; updateEqBars(); }
    window.dispatchEvent(new CustomEvent('myraa:voice', { detail: { phase: step.phase, index, playing } }));
  }

  function loadStep(i) {
    index = Math.max(0, Math.min(sequence.length - 1, i));
    const step = sequence[index];
    caption.textContent = step.beats[0][1];
    syncStepPills();
    deck.style.setProperty('--vp', '0');
    if (audio.getAttribute('src') !== step.src) {
      audio.src = step.src;
      audio.load();
    }
  }

  async function playCurrent(fromGesture = false) {
    if (finished || pausedByUser || document.hidden) return;
    if (fromGesture) AudioBridge.wire();
    const current = generation;
    waiting = false;
    syncState(false);
    try {
      await audio.play();
    } catch (error) {
      if (current !== generation) return;
      if (error && error.name === 'NotAllowedError') {
        waiting = true;
        status.textContent = 'Tap Play or anywhere to hear Jarvis & MYRAA';
        if (toggle) { toggle.hidden = false; toggle.textContent = 'Play intro'; }
      } else {
        status.textContent = 'Voice audio idle';
      }
      syncState(false);
    }
  }

  function startSequence(startAt = 0, fromGesture = false) {
    clearTimeout(handoffTimer);
    generation++;
    finished = false;
    pausedByUser = false;
    loadStep(startAt);
    status.textContent = startAt === 0 ? 'Starting Jarvis…' : 'Starting MYRAA…';
    void playCurrent(fromGesture);
  }

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration || !Number.isFinite(audio.duration)) return;
    const ratio = Math.min(1, Math.max(0, audio.currentTime / audio.duration));
    const step = sequence[index];
    deck.style.setProperty('--vp', ratio.toFixed(4));
    const line = activeBeat(step, audio.currentTime);
    if (caption.textContent !== line) caption.textContent = line;
  });

  audio.addEventListener('playing', () => {
    const step = sequence[index];
    waiting = false;
    if (toggle) { toggle.hidden = false; toggle.textContent = 'Pause intro'; }
    status.textContent = step.status;
    syncState(true);
  });

  audio.addEventListener('pause', () => {
    if (!audio.ended) syncState(false);
  });

  audio.addEventListener('ended', () => {
    const current = generation;
    deck.style.setProperty('--vp', '1');
    syncState(false);
    if (index + 1 < sequence.length) {
      status.textContent = 'Handing over to MYRAA…';
      deck.dataset.phase = 'handoff';
      loadStep(index + 1);
      waiting = true;
      handoffTimer = setTimeout(() => {
        if (current !== generation) return;
        status.textContent = 'Activating MYRAA voice…';
        void playCurrent(true);
      }, 360);
      return;
    }
    finished = true;
    status.textContent = 'Introduction complete';
    if (toggle) { toggle.hidden = false; toggle.textContent = 'Replay intro'; }
    syncState(false);
  });

  audio.addEventListener('error', () => {
    waiting = false;
    status.textContent = 'Voice file unavailable';
    syncState(false);
  });

  function togglePlayback(fromGesture = true) {
    if (fromGesture) AudioBridge.wire();
    if (finished) { startSequence(0, fromGesture); return; }
    if (waiting || pausedByUser || audio.paused) {
      pausedByUser = false;
      clearTimeout(handoffTimer);
      void playCurrent(fromGesture);
      return;
    }
    pausedByUser = true;
    waiting = false;
    audio.pause();
    if (toggle) toggle.textContent = 'Resume intro';
    status.textContent = 'Introduction paused';
  }

  toggle?.addEventListener('click', () => togglePlayback(true));
  heroPlayBtn?.addEventListener('click', () => {
    startSequence(0, true);
    deck.scrollIntoView({ behavior: isCalm() ? 'auto' : 'smooth', block: 'nearest' });
  });

  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetIdx = Number(btn.getAttribute('data-voice-step') || 0);
      startSequence(targetIdx, true);
    });
  });

  window.addEventListener('myraa:voice-toggle', () => togglePlayback(true));
  window.addEventListener('myraa:voice-play-step', (ev) => {
    const idx = Number(ev.detail && ev.detail.step ? ev.detail.step : 0);
    startSequence(idx, true);
  });

  for (const eventName of ['click', 'keydown']) {
    document.addEventListener(eventName, (event) => {
      const target = event.target;
      if (target && target.closest && target.closest('[data-voice-control], #intro-toggle, #hero-play-intro, [data-voice-step]')) return;
      if (!waiting || finished || pausedByUser) return;
      clearTimeout(handoffTimer);
      void playCurrent(true);
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !finished && !pausedByUser) {
      clearTimeout(handoffTimer);
      audio.pause();
      waiting = true;
      status.textContent = 'Introduction paused';
      syncState(false);
    } else if (!document.hidden && waiting && !pausedByUser) {
      void playCurrent(false);
    }
  });

  // Load initial Jarvis caption without intrusive auto-play error spam
  loadStep(0);
  if (toggle) { toggle.hidden = false; toggle.textContent = 'Play intro'; }
  status.textContent = 'Ready · Jarvis (EN) → MYRAA (HI)';
  waiting = true;
  syncState(false);
})();