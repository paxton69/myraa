(() => {
  const audio = document.getElementById('intro-audio');
  const deck = document.querySelector('.voice-deck');
  const status = document.getElementById('intro-status');
  const caption = document.getElementById('intro-caption');
  const toggle = document.getElementById('intro-toggle');
  const hudVoice = document.querySelector('#hud-voice span:last-child');
  if (!audio || !deck || !status || !caption) return;

  // Only the original welcome line: the older recording contains outdated QR and live-feature claims.
  const sequence = [{phase:'jarvis',src:'audio/welcome-preview.wav',hud:'JARVIS · GUIDE',status:'Jarvis · System guide',beats:[[0,'“Good day, and welcome to MYRAA. I am Jarvis, your guide across this platform.”']]}];

  let index = 0;
  let waiting = false;
  let finished = false;
  let handoffTimer = 0;
  let generation = 0;
  let pausedByUser = false;

  audio.volume = 0.82;

  function activeBeat(step, seconds) {
    let text = step.beats[0][1];
    for (let i = 0; i < step.beats.length; i++) {
      if (seconds >= step.beats[i][0]) text = step.beats[i][1];
    }
    return text;
  }

  function syncState(playing) {
    const step = sequence[index];
    deck.dataset.phase = step.phase;
    deck.classList.toggle('is-playing', playing);
    deck.classList.toggle('is-armed', waiting && !playing);
    document.body.dataset.voicePhase = playing ? step.phase : 'idle';
    document.body.classList.toggle('voice-live', playing);
    if (hudVoice) hudVoice.textContent = playing ? step.hud : (finished ? 'INTRO · COMPLETE' : 'VOICE · SOON');
    window.dispatchEvent(new CustomEvent('myraa:voice', { detail: { phase: step.phase, playing } }));
  }

  function loadStep(i) {
    index = i;
    const step = sequence[index];
    caption.textContent = step.beats[0][1];
    deck.dataset.phase = step.phase;
    deck.style.setProperty('--vp', '0');
    if (!audio.getAttribute('src') || audio.getAttribute('src') !== step.src) {
      audio.src = step.src;
    }
  }

  async function playCurrent() {
    if (finished || pausedByUser || document.hidden) return;
    const current = generation;
    waiting = false;
    syncState(false);
    try {
      await audio.play();
    } catch (error) {
      if (current !== generation) return;
      if (error && error.name === 'NotAllowedError') {
        waiting = true;
        status.textContent = 'Tap anywhere to hear the intro';
      } else {
        status.textContent = 'Voice offline';
      }
      syncState(false);
    }
  }

  function startSequence() {
    clearTimeout(handoffTimer);
    generation++;
    finished = false;
    loadStep(0);
    status.textContent = 'Activating Jarvis…';
    void playCurrent();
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
        status.textContent = 'Connecting MYRAA…';
        void playCurrent();
      }, 420);
      return;
    }
    finished = true;
    status.textContent = 'Introduction complete';
    if (toggle) { toggle.hidden = false; toggle.textContent = 'Replay intro'; }
    syncState(false);
  });

  audio.addEventListener('error', () => {
    waiting = false;
    status.textContent = 'Voice offline';
    syncState(false);
  });

  function togglePlayback() {
    if (finished) { pausedByUser = false; startSequence(); return; }
    if (pausedByUser || audio.paused) {
      pausedByUser = false;
      clearTimeout(handoffTimer);
      void playCurrent();
      return;
    }
    pausedByUser = true;
    waiting = false;
    audio.pause();
    if (toggle) toggle.textContent = 'Resume intro';
    status.textContent = 'Introduction paused';
  }

  toggle?.addEventListener('click', togglePlayback);
  window.addEventListener('myraa:voice-toggle', togglePlayback);

  for (const eventName of ['click', 'keydown']) {
    document.addEventListener(eventName, (event) => {
      const target = event.target;
      if (target === toggle || (target && target.closest && target.closest('[data-voice-control]'))) return;
      if (!waiting || finished || pausedByUser) return;
      clearTimeout(handoffTimer);
      void playCurrent();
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
      void playCurrent();
    }
  });

  startSequence();
})();