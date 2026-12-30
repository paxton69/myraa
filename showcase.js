'use strict';
/* MYRAA interactive honest showcase: Voice & Mood Visualizer + Mini Offline Browser Sandbox.
   Zero external requests, zero eval(), DOM built with textContent only. */

/* ---------- 1. Voice & Mood Visualizer ---------- */
(() => {
  const canvas = document.getElementById('mood-canvas');
  const moodButtons = [...document.querySelectorAll('[data-mood]')];
  const playBtn = document.getElementById('mood-play');
  const moodQuote = document.getElementById('mood-quote');
  const moodStatus = document.getElementById('mood-status');
  const audio = document.getElementById('intro-audio');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const MOODS = {
    calm: {
      label: 'Calm',
      desc: 'Slow, steady wave for quiet planning',
      quote: '“Take a breath — let’s break your day into 3 easy steps.”',
      speed: 1.4,
      amp: 0.48,
      freq: 0.24,
      mix: 'calm',
    },
    focused: {
      label: 'Focused',
      desc: 'Crisp study-sprint cadence',
      quote: '“Study sprint ready: 25 min focus, 5 min stretch break.”',
      speed: 2.8,
      amp: 0.72,
      freq: 0.48,
      mix: 'focused',
    },
    cheerful: {
      label: 'Cheerful',
      desc: 'Upbeat playful rhythm',
      quote: '“Badiya! Aaj kya naya seekhein ya build karein?”',
      speed: 3.6,
      amp: 0.88,
      freq: 0.38,
      mix: 'cheerful',
    },
    friendly: {
      label: 'Friendly',
      desc: 'Warm everyday Hinglish & English tone',
      quote: '“Haan bolo — English mein ya Hinglish mein, I’m listening.”',
      speed: 2.2,
      amp: 0.64,
      freq: 0.31,
      mix: 'friendly',
    },
    night: {
      label: 'Night',
      desc: 'Gentle low-glow drift for late hours',
      quote: '“Quiet mode on. Want a calm recap of tomorrow’s plan?”',
      speed: 0.9,
      amp: 0.32,
      freq: 0.19,
      mix: 'night',
    },
  };

  let currentMood = 'calm';
  let visible = true;
  let audioPlaying = false;
  let rafId = 0;
  let w = 1;
  let h = 1;
  let dpr = 1;
  const startTime = performance.now();
  let palette = { a: '#3ee6c4', b: '#7cdbff', c: '#8b8cff', line: 'rgba(124,219,255,0.14)' };

  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let audioWired = false;

  const isCalm = () => (window.MYRAA_THEME ? window.MYRAA_THEME.isCalm() : false);

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    palette = {
      a: cs.getPropertyValue('--h-mint').trim() || '#3ee6c4',
      b: cs.getPropertyValue('--h-cyan').trim() || '#7cdbff',
      c: cs.getPropertyValue('--h-iris').trim() || '#8b8cff',
      line: cs.getPropertyValue('--h-line-2').trim() || 'rgba(124,219,255,0.14)',
    };
  }

  function wireAudioAnalyser() {
    if (audioWired || !audio) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      audioCtx = new AC();
      const source = audioCtx.createMediaElementSource(audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.82;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      audioWired = true;
    } catch {
      analyser = null;
      freqData = null;
      audioWired = true;
    }
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, canvas.clientWidth || 320);
    h = Math.max(1, canvas.clientHeight || 120);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function draw(now) {
    const m = MOODS[currentMood] || MOODS.calm;
    const calm = isCalm();
    const t = calm ? 1.8 : (now - startTime) / 1000;
    const bars = w < 380 ? 28 : 42;
    const padX = 14;
    const usableW = Math.max(10, w - padX * 2);
    const step = usableW / bars;
    const barW = Math.max(3, Math.min(7, step * 0.54));
    const midY = h / 2;
    const maxBarH = h * 0.78;

    ctx.clearRect(0, 0, w, h);

    // Subtle baseline hairline
    ctx.fillStyle = palette.line;
    ctx.fillRect(padX, Math.round(midY) - 0.5, usableW, 1);

    let liveBins = null;
    if (audioPlaying && analyser && freqData && audioCtx && audioCtx.state === 'running') {
      analyser.getByteFrequencyData(freqData);
      liveBins = freqData;
    }

    const grad = ctx.createLinearGradient(padX, 0, w - padX, 0);
    if (m.mix === 'night') {
      grad.addColorStop(0, palette.c);
      grad.addColorStop(0.5, palette.b);
      grad.addColorStop(1, palette.c);
    } else if (m.mix === 'cheerful') {
      grad.addColorStop(0, palette.a);
      grad.addColorStop(0.45, palette.c);
      grad.addColorStop(1, palette.b);
    } else if (m.mix === 'focused') {
      grad.addColorStop(0, palette.b);
      grad.addColorStop(0.5, palette.a);
      grad.addColorStop(1, palette.b);
    } else {
      grad.addColorStop(0, palette.a);
      grad.addColorStop(0.5, palette.b);
      grad.addColorStop(1, palette.c);
    }
    ctx.fillStyle = grad;

    for (let i = 0; i < bars; i++) {
      const p = bars === 1 ? 0.5 : i / (bars - 1);
      const envelope = Math.sin(p * Math.PI); // taper ends gracefully
      let level;
      if (liveBins) {
        const binIdx = Math.min(liveBins.length - 1, Math.floor(p * (liveBins.length * 0.75)));
        const raw = liveBins[binIdx] / 255;
        const synth = 0.14 + 0.16 * Math.abs(Math.sin(t * m.speed + i * m.freq));
        level = Math.max(0.1, Math.min(1, raw * 1.15 + synth * 0.5)) * (0.45 + 0.55 * envelope);
      } else {
        const wave1 = Math.sin(t * m.speed + i * m.freq);
        const wave2 = Math.sin(t * (m.speed * 0.63) - i * (m.freq * 1.7));
        const boost = audioPlaying ? 1.25 : 1;
        level = (0.2 + 0.8 * Math.abs(wave1 * 0.64 + wave2 * 0.36)) * m.amp * boost * (0.3 + 0.7 * envelope);
        level = Math.max(0.08, Math.min(0.98, level));
      }

      const bh = Math.max(5, level * maxBarH);
      const x = padX + i * step + (step - barW) / 2;
      const y = midY - bh / 2;
      const r = Math.min(barW / 2, bh / 2);

      if (ctx.roundRect) {
        ctx.beginPath();
        ctx.roundRect(x, y, barW, bh, r);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, barW, bh);
      }
    }
  }

  function loop(now) {
    rafId = 0;
    if (!visible || document.hidden || isCalm()) return;
    draw(now);
    rafId = requestAnimationFrame(loop);
  }

  function syncLoop() {
    if (visible && !document.hidden && !isCalm()) {
      if (!rafId) rafId = requestAnimationFrame(loop);
    } else {
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      draw(performance.now());
    }
  }

  function setMood(moodId) {
    if (!Object.prototype.hasOwnProperty.call(MOODS, moodId)) return;
    currentMood = moodId;
    const m = MOODS[moodId];
    moodButtons.forEach((btn) => {
      const on = btn.getAttribute('data-mood') === moodId;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    if (moodQuote) moodQuote.textContent = m.quote;
    if (moodStatus && !audioPlaying) moodStatus.textContent = `${m.label} · ${m.desc}`;
    draw(performance.now());
  }

  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => setMood(btn.getAttribute('data-mood')));
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      wireAudioAnalyser();
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      window.dispatchEvent(new CustomEvent('myraa:voice-toggle'));
    });
  }

  window.addEventListener('myraa:voice', (ev) => {
    audioPlaying = Boolean(ev.detail && ev.detail.playing);
    if (playBtn) {
      playBtn.textContent = audioPlaying ? 'Pause preview WAV' : 'Play welcome WAV';
      playBtn.classList.toggle('is-playing', audioPlaying);
    }
    if (moodStatus) {
      const m = MOODS[currentMood];
      moodStatus.textContent = audioPlaying
        ? `Playing welcome-preview.wav · ${m.label} wave`
        : `${m.label} · ${m.desc}`;
    }
    syncLoop();
  });

  window.addEventListener('myraa:theme', () => {
    readPalette();
    draw(performance.now());
  });
  window.addEventListener('myraa:prefs', syncLoop);
  document.addEventListener('visibilitychange', syncLoop);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      syncLoop();
    }, { threshold: 0.05 }).observe(canvas);
  }

  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(resize, 120);
  }, { passive: true });

  readPalette();
  setMood('calm');
  resize();
  syncLoop();
})();

/* ---------- 2. Mini Offline MYRAA Sandbox ---------- */
(() => {
  const form = document.getElementById('sandbox-form');
  const input = document.getElementById('sandbox-input');
  const log = document.getElementById('sandbox-log');
  const clearBtn = document.getElementById('sandbox-clear');
  const chips = [...document.querySelectorAll('[data-sandbox-cmd]')];
  if (!form || !input || !log) return;

  const MAX_MSGS = 12;
  const TIPS = [
    'Study sprint: try 25 minutes of single-task focus, then 5 minutes away from screens.',
    'Sunlight tip: tap Clean Light in the top bar for high-contrast reading outdoors.',
    'Elders & comfort: tap A+ in the top bar to enlarge text cleanly without breaking layout.',
    'Privacy habit: verify every APK download with its published SHA-256 checksum.',
    'Quick math: you can type "18% of 500" or "(24 + 16) * 3" right in this local preview.',
    'Calm tip: tap Calm in the top bar to pause moving backgrounds and ambient animations.',
  ];
  let tipIndex = 0;

  /* Safe recursive-descent math parser (no eval, no Function). */
  function safeMath(raw) {
    const clean = raw.trim().replace(/^calc\s+/i, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    // Friendly percentage helper: e.g. "18% of 500"
    const pctMatch = clean.match(/^([0-9]+(?:\.[0-9]+)?)\s*%\s*of\s*(-?[0-9]+(?:\.[0-9]+)?)$/i);
    if (pctMatch) {
      const pct = Number(pctMatch[1]);
      const base = Number(pctMatch[2]);
      const val = (pct / 100) * base;
      return Number.isFinite(val) ? { ok: true, value: formatNum(val), expr: `${pct}% of ${base}` } : null;
    }
    if (!/^[0-9+\-*/().%\s^]+$/.test(clean) || !/[0-9]/.test(clean) || clean.length > 64) {
      return null;
    }

    const tokens = [];
    let i = 0;
    while (i < clean.length) {
      const ch = clean[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        let num = '';
        let dots = 0;
        while (i < clean.length && /[0-9.]/.test(clean[i])) {
          if (clean[i] === '.') dots++;
          if (dots > 1) return null;
          num += clean[i++];
        }
        const n = Number(num);
        if (!Number.isFinite(n)) return null;
        tokens.push({ t: 'num', v: n });
        continue;
      }
      if ('+-*/()%^'.includes(ch)) {
        tokens.push({ t: 'op', v: ch });
        i++;
        continue;
      }
      return null;
    }

    let pos = 0;
    let depth = 0;
    const peek = () => tokens[pos];
    const eat = () => tokens[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        const op = eat().v;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parsePow();
      while (peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/' || peek().v === '%')) {
        const op = eat().v;
        const right = parsePow();
        if ((op === '/' || op === '%') && right === 0) throw new Error('div0');
        left = op === '*' ? left * right : op === '/' ? left / right : left % right;
      }
      return left;
    }
    function parsePow() {
      const base = parseUnary();
      if (peek() && peek().t === 'op' && peek().v === '^') {
        eat();
        const exp = parsePow();
        if (Math.abs(exp) > 100) throw new Error('range');
        return Math.pow(base, exp);
      }
      return base;
    }
    function parseUnary() {
      if (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        const op = eat().v;
        return op === '-' ? -parseUnary() : parseUnary();
      }
      return parsePrimary();
    }
    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error('eof');
      if (tok.t === 'num') { eat(); return tok.v; }
      if (tok.t === 'op' && tok.v === '(') {
        if (++depth > 20) throw new Error('depth');
        eat();
        const val = parseExpr();
        depth--;
        if (!peek() || peek().t !== 'op' || peek().v !== ')') throw new Error('paren');
        eat();
        return val;
      }
      throw new Error('tok');
    }

    try {
      const res = parseExpr();
      if (pos !== tokens.length || !Number.isFinite(res)) return null;
      return { ok: true, value: formatNum(res), expr: clean };
    } catch (err) {
      if (err && err.message === 'div0') return { ok: false, error: 'Cannot divide by zero.' };
      return null;
    }
  }

  function formatNum(n) {
    if (Number.isInteger(n) && Math.abs(n) < 1e12) return String(n);
    return Number(n.toPrecision(10)).toString();
  }

  function secureInt(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return arr[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function isHinglish() {
    return window.MYRAA_THEME && window.MYRAA_THEME.get().lang === 'hi-en';
  }

  function respond(raw) {
    const text = raw.trim();
    const q = text.toLowerCase();
    const hi = isHinglish();

    if (!text) return 'Type a local command like "time", "24 * 7 + 12", "namaste", or "theme cyber rose".';

    if (q === 'clear' || q === 'reset') {
      log.replaceChildren();
      return hi ? 'Preview chat saaf ho gaya. Koi bhi offline command try karo!' : 'Cleared local preview log. Try another offline command.';
    }

    if (q === 'help' || q === '?' || q === 'commands') {
      return 'Try: time · date · 24 * 7 + 12 · 18% of 500 · namaste · theme rose/sunset/sky/light/mint · big text · calm mode · tip · coin · dice · galaxy · byok';
    }

    if (/^(time|samay|what time|clock)\b/.test(q)) {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now);
      return hi ? `Abhi aapke device par samay hai: ${fmt}.` : `Local device time is ${fmt}.`;
    }

    if (/^(date|tarikh|today|day)\b/.test(q)) {
      const now = new Date();
      const fmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(now);
      return hi ? `Aaj ki tarikh hai: ${fmt}.` : `Today is ${fmt}.`;
    }

    if (/^(namaste|kaise ho|kya haal|hinglish|hello|hi|hey|good morning|good evening)\b/.test(q)) {
      const useHi = hi || /^(namaste|kaise ho|kya haal|hinglish)/.test(q);
      return useHi
        ? 'Namaste! Main MYRAA ka local browser preview hoon. Math, time, date, theme switch, ya quick tip try karo — koi network call nahi hota.'
        : 'Hello! This is MYRAA’s offline browser preview — try time, date, math, a live theme switch, or a study tip. Everything runs right in your browser.';
    }

    if (q.startsWith('theme')) {
      const arg = q.replace(/^theme\s*/, '').trim();
      const api = window.MYRAA_THEME;
      if (!api) return 'Theme engine is not loaded.';
      if (!arg || arg === 'next' || arg === 'cycle') {
        const next = api.cycle();
        return hi ? `Theme switch ho gaya: ${next.name}!` : `Switched live theme to ${next.name}.`;
      }
      const id = api.resolve(arg);
      if (id && api.set(id)) {
        const meta = api.list().find((t) => t.id === id);
        return hi ? `Theme set ho gaya: ${meta.name}.` : `Switched live theme to ${meta.name}.`;
      }
      return 'Available themes: Holo Mint, Cyber Rose, Solar Sunset, Neon Sky, Clean Light.';
    }

    if (/big text|large text|font large|a\+/.test(q)) {
      window.MYRAA_THEME?.setSize('large');
      return hi ? 'Bada text (A+) on ho gaya!' : 'Turned on larger text (A+) for comfortable reading.';
    }

    if (/normal text|font normal|small text|reset text/.test(q)) {
      window.MYRAA_THEME?.setSize('normal');
      return hi ? 'Normal text size wapas aa gaya.' : 'Restored normal text size (A).';
    }

    if (/calm mode|motion calm|stop motion|reduce motion/.test(q)) {
      window.MYRAA_THEME?.setMotion('calm');
      return hi ? 'Calm motion mode on — animations pause ho gaye.' : 'Enabled Calm mode — ambient animations paused.';
    }

    if (/60fps|motion full|full motion|resume motion/.test(q)) {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return 'Your OS requests reduced motion, so Calm mode remains active.';
      }
      window.MYRAA_THEME?.setMotion('full');
      return hi ? '60fps motion mode wapas on!' : 'Enabled 60fps smooth motion mode.';
    }

    if (/tip|study|idea|focus/.test(q)) {
      const tip = TIPS[tipIndex % TIPS.length];
      tipIndex++;
      return tip;
    }

    if (/coin|flip|toss/.test(q)) {
      const side = secureInt(2) === 0 ? 'Heads' : 'Tails';
      return hi ? `Coin toss: ${side}! (local browser randomness)` : `Flipped a local coin: ${side}.`;
    }

    if (/dice|roll/.test(q)) {
      const n = secureInt(6) + 1;
      return hi ? `Dice roll: ${n}!` : `Rolled a local die: ${n}.`;
    }

    if (/galaxy|draw|offline|phone|mit|byok/.test(q)) {
      return 'Standalone Phone Edition runs without a PC: 5 themes, 3D Memory Galaxy, Drawing Board, local Android voice/device actions where supported, MIT open-source stack, and optional BYOK. Public cloud voice & Studio remain disabled in v2.21.19 beta.';
    }

    const math = safeMath(text);
    if (math) {
      return math.ok ? `${math.expr} = ${math.value} (computed locally)` : math.error;
    }

    return hi
      ? 'Yeh offline browser preview hai — live AI server call nahi hota. "help", "time", "18% of 500", "namaste", ya "theme sunset" try karo.'
      : 'That is outside this offline browser preview (no AI server call is made here). Try "help", "time", "24 * 7 + 12", "18% of 500", "namaste", or "theme sunset".';
  }

  function appendMsg(role, text) {
    const item = document.createElement('div');
    item.className = `sb-msg sb-${role}`;
    const who = document.createElement('span');
    who.className = 'sb-who';
    who.textContent = role === 'user' ? 'You' : 'MYRAA Preview';
    const body = document.createElement('span');
    body.className = 'sb-text';
    body.textContent = text;
    item.append(who, body);
    log.appendChild(item);
    while (log.children.length > MAX_MSGS) {
      log.removeChild(log.firstElementChild);
    }
    log.scrollTop = log.scrollHeight;
  }

  function runCommand(text) {
    const clean = text.trim().slice(0, 120);
    if (!clean) return;
    appendMsg('user', clean);
    const reply = respond(clean);
    appendMsg('bot', reply);
  }

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const val = input.value;
    if (!val.trim()) { input.focus(); return; }
    input.value = '';
    runCommand(val);
  });

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-sandbox-cmd') || '';
      runCommand(cmd);
      input.focus();
    });
  });

  clearBtn?.addEventListener('click', () => {
    log.replaceChildren();
    appendMsg('bot', 'Ready! This sandbox runs 100% locally in your browser with zero network calls. Type "help" or tap a quick chip.');
  });

  if (!log.children.length) {
    appendMsg('bot', 'Ready! Try a safe offline command like "time", "24 * 7 + 12", "namaste", or "theme cyber rose". Zero data leaves your browser.');
  }
})();
