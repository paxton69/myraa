'use strict';
/* MYRAA interactive browser showcase:
   1) Pro Voice & Frequency Deck (shared WebAudio FFT)
   2) Interactive 3D Rotating Knowledge Galaxy (pointer orbit + node focus)
   3) Local Offline Command Lab (zero network calls, zero eval) */

/* ---------- 1. Voice & Frequency Deck ---------- */
(() => {
  const canvas = document.getElementById('mood-canvas');
  const moodButtons = [...document.querySelectorAll('[data-mood]')];
  const playBtn = document.getElementById('mood-play');
  const playJarvisBtn = document.getElementById('mood-play-jarvis');
  const playMyraaBtn = document.getElementById('mood-play-myraa');
  const moodQuote = document.getElementById('mood-quote');
  const moodStatus = document.getElementById('mood-status');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const MOODS = {
    calm: { label: 'Calm', desc: 'Slow, steady wave for quiet planning', quote: '“Take a breath — let’s break your day into 3 easy steps.”', speed: 1.4, amp: 0.48, freq: 0.24, mix: 'calm' },
    focused: { label: 'Focused', desc: 'Crisp study & engineering cadence', quote: '“Sprint ready: Normal Core handles specs, docs, and verification cleanly.”', speed: 2.8, amp: 0.72, freq: 0.48, mix: 'focused' },
    cheerful: { label: 'Cheerful', desc: 'Warm expressive Hindi & English storytelling', quote: '“बहुत बढ़िया! चलो आज कुछ नया और शानदार बनाते हैं।”', speed: 3.6, amp: 0.88, freq: 0.38, mix: 'cheerful' },
    friendly: { label: 'Friendly', desc: 'Natural conversational Hinglish voice warmth', quote: '“हाँ बोलो — English mein ya Hindi में, MYRAA सुन रही है।”', speed: 2.2, amp: 0.64, freq: 0.31, mix: 'friendly' },
    night: { label: 'Night', desc: 'Gentle low-glow drift for late-hour focus', quote: '“Quiet HUD active. Zero distracting clutter, zero telemetry.”', speed: 0.9, amp: 0.32, freq: 0.19, mix: 'night' },
  };

  let currentMood = 'calm';
  let visible = true;
  let audioPlaying = false;
  let activePhase = 'jarvis';
  let rafId = 0;
  let w = 1, h = 1, dpr = 1;
  const startTime = performance.now();
  let palette = { a: '#3ee6c4', b: '#7cdbff', c: '#9ea0ff', line: 'rgba(124,219,255,0.14)' };

  const isCalm = () => (window.MYRAA_THEME ? window.MYRAA_THEME.isCalm() : false);

  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    palette = {
      a: cs.getPropertyValue('--h-mint').trim() || '#3ee6c4',
      b: cs.getPropertyValue('--h-cyan').trim() || '#7cdbff',
      c: cs.getPropertyValue('--h-iris').trim() || '#9ea0ff',
      line: cs.getPropertyValue('--h-line-2').trim() || 'rgba(124,219,255,0.14)',
    };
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
    const bars = w < 380 ? 30 : 46;
    const padX = 14;
    const usableW = Math.max(10, w - padX * 2);
    const step = usableW / bars;
    const barW = Math.max(3, Math.min(7, step * 0.54));
    const midY = h / 2;
    const maxBarH = h * 0.78;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = palette.line;
    ctx.fillRect(padX, Math.round(midY) - 0.5, usableW, 1);

    const liveBins = audioPlaying && window.MYRAA_AUDIO ? window.MYRAA_AUDIO.getSpectrum() : null;
    const grad = ctx.createLinearGradient(padX, 0, w - padX, 0);
    if (m.mix === 'night') {
      grad.addColorStop(0, palette.c); grad.addColorStop(0.5, palette.b); grad.addColorStop(1, palette.c);
    } else if (m.mix === 'cheerful') {
      grad.addColorStop(0, palette.a); grad.addColorStop(0.45, palette.c); grad.addColorStop(1, palette.b);
    } else if (m.mix === 'focused') {
      grad.addColorStop(0, palette.b); grad.addColorStop(0.5, palette.a); grad.addColorStop(1, palette.b);
    } else {
      grad.addColorStop(0, palette.a); grad.addColorStop(0.5, palette.b); grad.addColorStop(1, palette.c);
    }
    ctx.fillStyle = grad;

    for (let i = 0; i < bars; i++) {
      const p = bars === 1 ? 0.5 : i / (bars - 1);
      const envelope = Math.sin(p * Math.PI);
      let level;
      if (liveBins) {
        const binIdx = Math.min(liveBins.length - 1, Math.floor(p * (liveBins.length * 0.72)));
        const raw = liveBins[binIdx] / 255;
        const synth = 0.14 + 0.16 * Math.abs(Math.sin(t * m.speed + i * m.freq));
        level = Math.max(0.1, Math.min(1, raw * 1.18 + synth * 0.45)) * (0.45 + 0.55 * envelope);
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
        ctx.beginPath(); ctx.roundRect(x, y, barW, bh, r); ctx.fill();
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

  moodButtons.forEach((btn) => btn.addEventListener('click', () => setMood(btn.getAttribute('data-mood'))));

  playBtn?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('myraa:voice-toggle'));
  });
  playJarvisBtn?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('myraa:voice-play-step', { detail: { step: 0 } }));
  });
  playMyraaBtn?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('myraa:voice-play-step', { detail: { step: 1 } }));
  });

  window.addEventListener('myraa:voice', (ev) => {
    audioPlaying = Boolean(ev.detail && ev.detail.playing);
    activePhase = (ev.detail && ev.detail.phase) || 'jarvis';
    if (playBtn) {
      playBtn.textContent = audioPlaying ? 'Pause voice' : 'Play full intro';
      playBtn.classList.toggle('is-playing', audioPlaying);
    }
    if (moodStatus) {
      const m = MOODS[currentMood];
      moodStatus.textContent = audioPlaying
        ? `Playing ${activePhase === 'myraa' ? 'MYRAA (HI/Hinglish)' : 'Jarvis (EN)'} · ${m.label} FFT`
        : `${m.label} · ${m.desc}`;
    }
    syncLoop();
  });

  window.addEventListener('myraa:theme', () => { readPalette(); draw(performance.now()); });
  window.addEventListener('myraa:prefs', syncLoop);
  document.addEventListener('visibilitychange', syncLoop);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; syncLoop(); }, { threshold: 0.05 }).observe(canvas);
  }
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); }, { passive: true });
  readPalette();
  setMood('calm');
  resize();
  syncLoop();
})();

/* ---------- 2. Interactive 3D Rotating Knowledge Galaxy ---------- */
(() => {
  const canvas = document.getElementById('galaxy-canvas');
  const tabs = [...document.querySelectorAll('[data-galaxy-node]')];
  const dTitle = document.getElementById('galaxy-node-title');
  const dDesc = document.getElementById('galaxy-node-desc');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const NODES = [
    { id: 'core', name: 'CORE MEMORY', x: 0, y: 0, z: 0, r: 16, col: 'a', desc: 'Unified per-user memory graph bridging voice, PDFs, AR scans & workspace state with zero cross-user telemetry.' },
    { id: 'ocr', name: 'PDF & OCR', x: 145, y: -72, z: 58, r: 10, col: 'b', desc: 'Reads slides, multi-page PDFs, handwriting & receipts — linking extracted concepts straight to memory stars.' },
    { id: 'glasses', name: 'Smart Glasses', x: -135, y: 65, z: -72, r: 10, col: 'a', desc: 'Live first-person binocular AR reticle + safe ₹500 capped voice-locked QR payment handoff.' },
    { id: 'home', name: 'Home Mesh', x: -148, y: -62, z: 82, r: 9.5, col: 'c', desc: 'Local Wi-Fi device relays and 44 live sensors toggled by natural Hindi/English speech or HUD.' },
    { id: 'pc', name: 'Remote PC', x: 56, y: -118, z: -102, r: 10, col: 'c', desc: 'Encrypted remote workstation commands triggered by touchless MYRAA Air pinch gestures.' },
    { id: 'voice', name: 'Realism Voice', x: 150, y: 78, z: -48, r: 9.5, col: 'a', desc: 'Studio dual-voice synthesis pairing Commander Jarvis (EN) and warm Hindi/Hinglish MYRAA.' },
    { id: 'private', name: '18+ Vault', x: 18, y: 120, z: 106, r: 10.5, col: 'd', desc: 'Locked unrestricted frontier engine isolated in its own encrypted sandbox with age gating.' },
  ];

  let selectedId = 'core';
  let yaw = 0.4, pitch = 0.22;
  let dragging = false, lastX = 0, lastY = 0, velYaw = 0;
  let visible = true, rafId = 0, w = 1, h = 1, dpr = 1;
  let pal = { a: '62,230,196', b: '124,219,255', c: '158,160,255', d: '245,184,75' };
  const t0 = performance.now();

  const isCalm = () => (window.MYRAA_THEME ? window.MYRAA_THEME.isCalm() : false);

  function readColors() {
    pal = {
      a: readRgb(' --h-mint-rgb', '62,230,196'),
      b: readRgb('--h-cyan-rgb', '124,219,255'),
      c: readRgb('--h-iris-rgb', '158,160,255'),
      d: readRgb('--h-warn-rgb', '245,184,75'),
    };
  }
  function readRgb(varName, fb) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(varName.trim()).trim();
    const parts = raw.split(/\s+/).map(Number);
    return parts.length === 3 && parts.every(Number.isFinite) ? parts.join(',') : fb;
  }

  function proj3D(x, y, z, cx, cy, yAng, pAng) {
    const cy1 = Math.cos(yAng), sy1 = Math.sin(yAng);
    const x1 = x * cy1 - z * sy1;
    const z1 = x * sy1 + z * cy1;
    const cp = Math.cos(pAng), sp = Math.sin(pAng);
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;
    const dist = 600;
    const sc = dist / (dist + z2);
    return { x: cx + x1 * sc, y: cy + y2 * sc, z: z2, s: sc };
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, canvas.clientWidth || 320);
    h = Math.max(1, canvas.clientHeight || 260);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function draw(now) {
    const t = isCalm() ? 1.5 : (now - t0) / 1000;
    if (!dragging && !isCalm()) {
      yaw += 0.0048 + velYaw;
      velYaw *= 0.92;
    }
    const cx = w / 2, cy = h / 2;
    const scale = Math.min(1.05, Math.max(0.68, w / 460));
    const light = document.documentElement.dataset.theme === 'clean-light';
    ctx.clearRect(0, 0, w, h);

    // Subtle 3D orbital equator ring
    ctx.strokeStyle = `rgba(${pal.b}, ${light ? 0.25 : 0.2})`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.16; a += 0.16) {
      const p = proj3D(Math.cos(a) * 185 * scale, 0, Math.sin(a) * 185 * scale, cx, cy, yaw, pitch);
      if (a === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    const projected = NODES.map((n) => ({ ...n, p: proj3D(n.x * scale, n.y * scale, n.z * scale, cx, cy, yaw, pitch) }))
      .sort((a, b) => b.p.z - a.p.z);
    const hub = projected.find((n) => n.id === 'core');

    // Links & moving energy impulses
    for (const n of projected) {
      if (n === hub) continue;
      const isSel = n.id === selectedId;
      ctx.strokeStyle = `rgba(${pal[n.col]}, ${isSel ? 0.78 : 0.32})`;
      ctx.lineWidth = (isSel ? 2.1 : 1.35) * n.p.s;
      ctx.beginPath();
      ctx.moveTo(hub.p.x, hub.p.y);
      ctx.lineTo(n.p.x, n.p.y);
      ctx.stroke();

      const pkt = (t * 0.65 + Math.abs(n.x) * 0.01) % 1;
      ctx.fillStyle = light ? '#096959' : '#ffffff';
      ctx.beginPath();
      ctx.arc(n.p.x + (hub.p.x - n.p.x) * pkt, n.p.y + (hub.p.y - n.p.y) * pkt, 2.5 * n.p.s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Nodes & smart collision-free labels
    for (const n of projected) {
      const isSel = n.id === selectedId;
      const r = n.r * n.p.s * scale * (isSel ? 1.24 : 1);
      const rgb = pal[n.col];
      const g = ctx.createRadialGradient(n.p.x, n.p.y, 1, n.p.x, n.p.y, r * 2.4);
      g.addColorStop(0, light ? `rgba(${rgb}, 0.95)` : '#ffffff');
      g.addColorStop(0.38, `rgba(${rgb}, 0.85)`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.p.x, n.p.y, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      if (isSel) {
        ctx.strokeStyle = `rgba(${rgb}, 0.95)`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(n.p.x, n.p.y, r * 1.45, 0, Math.PI * 2);
        ctx.stroke();
      }

      const nearHub = n !== hub && Math.hypot(n.p.x - hub.p.x, n.p.y - hub.p.y) < 56;
      if (!nearHub || isSel) {
        ctx.textAlign = 'center';
        ctx.fillStyle = light ? '#0c1726' : (isSel ? '#ffffff' : 'rgba(228,240,255,0.88)');
        ctx.font = `${isSel || n === hub ? 800 : 600} ${Math.round(12.5 * Math.max(0.84, n.p.s))}px "Segoe UI", system-ui, sans-serif`;
        const ly = n === hub ? n.p.y - r - 10 : n.p.y + r + 14;
        ctx.fillText(n.name, n.p.x, ly);
      }
    }
  }

  function selectNode(id) {
    const node = NODES.find((n) => n.id === id) || NODES[0];
    selectedId = node.id;
    tabs.forEach((btn) => {
      const on = btn.getAttribute('data-galaxy-node') === node.id;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-selected', String(on));
    });
    if (dTitle) dTitle.textContent = node.name;
    if (dDesc) dDesc.textContent = node.desc;
    draw(performance.now());
  }

  canvas.addEventListener('pointerdown', (ev) => {
    dragging = true;
    lastX = ev.clientX;
    lastY = ev.clientY;
    canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - lastX;
    const dy = ev.clientY - lastY;
    yaw += dx * 0.01;
    pitch = Math.max(-0.7, Math.min(0.7, pitch + dy * 0.008));
    velYaw = dx * 0.0025;
    lastX = ev.clientX;
    lastY = ev.clientY;
    draw(performance.now());
  });
  canvas.addEventListener('pointerup', (ev) => {
    dragging = false;
    if (canvas.hasPointerCapture(ev.pointerId)) canvas.releasePointerCapture(ev.pointerId);
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectNode(tab.getAttribute('data-galaxy-node')));
  });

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
  window.addEventListener('myraa:theme', () => { readColors(); draw(performance.now()); });
  window.addEventListener('myraa:prefs', syncLoop);
  document.addEventListener('visibilitychange', syncLoop);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; syncLoop(); }, { threshold: 0.05 }).observe(canvas);
  }
  window.addEventListener('resize', resize, { passive: true });
  readColors();
  selectNode('core');
  resize();
  syncLoop();
})();

/* ---------- 3. Local Browser Command Lab ---------- */
(() => {
  const form = document.getElementById('sandbox-form');
  const input = document.getElementById('sandbox-input');
  const log = document.getElementById('sandbox-log');
  const clearBtn = document.getElementById('sandbox-clear');
  const chips = [...document.querySelectorAll('[data-sandbox-cmd]')];
  if (!form || !input || !log) return;

  const MAX_MSGS = 12;
  const TIPS = [
    'Two-engine setup: Normal Core handles daily work, while Private Vault keeps 18+ depth strictly sandboxed.',
    'Try switching templates via "template stealth" or "template elder" right in this local lab!',
    'Clean Light + A+ + Calm mode work together for high-contrast glare-free elder accessibility.',
    'Everything executed in this command lab runs purely inside your browser memory.',
    'Drag the 3D Knowledge Galaxy next to this console or click stars to inspect node isolation.',
  ];
  let tipIndex = 0;

  function safeMath(raw) {
    const clean = raw.trim().replace(/^calc\s+/i, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    const pctMatch = clean.match(/^([0-9]+(?:\.[0-9]+)?)\s*%\s*of\s*(-?[0-9]+(?:\.[0-9]+)?)$/i);
    if (pctMatch) {
      const pct = Number(pctMatch[1]), base = Number(pctMatch[2]);
      const val = (pct / 100) * base;
      return Number.isFinite(val) ? { ok: true, value: formatNum(val), expr: `${pct}% of ${base}` } : null;
    }
    if (!/^[0-9+\-*/().%\s^]+$/.test(clean) || !/[0-9]/.test(clean) || clean.length > 64) return null;

    const tokens = [];
    let i = 0;
    while (i < clean.length) {
      const ch = clean[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        let num = '', dots = 0;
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
      if ('+-*/()%^'.includes(ch)) { tokens.push({ t: 'op', v: ch }); i++; continue; }
      return null;
    }
    let pos = 0, depth = 0;
    const peek = () => tokens[pos], eat = () => tokens[pos++];
    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().t === 'op' && (peek().v === '+' || peek().v === '-')) {
        const op = eat().v, right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }
    function parseTerm() {
      let left = parsePow();
      while (peek() && peek().t === 'op' && (peek().v === '*' || peek().v === '/' || peek().v === '%')) {
        const op = eat().v, right = parsePow();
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

    if (!text) return 'Try "time", "24 * 7 + 12", "namaste", "theme gold", or "template creator".';

    if (q === 'clear' || q === 'reset') {
      log.replaceChildren();
      return hi ? 'Local console clean ho gaya. Koi bhi offline command try karein!' : 'Cleared local preview log. Try another offline command.';
    }

    if (q === 'help' || q === '?') {
      return 'Try: time · date · 18% of 500 · namaste · theme gold/rose/sky/light · template hud/glass/elder/stealth · core · private · coin · dice · tip';
    }

    if (/^(time|samay|what time|clock)\b/.test(q)) {
      const fmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date());
      return hi ? `Abhi aapke device par samay hai: ${fmt}.` : `Local device time is ${fmt}.`;
    }

    if (/^(date|tarikh|today|day)\b/.test(q)) {
      const fmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
      return hi ? `Aaj ki tarikh hai: ${fmt}.` : `Today is ${fmt}.`;
    }

    if (/^(namaste|kaise ho|kya haal|hinglish|hello|hi|hey)\b/.test(q)) {
      const useHi = hi || /^(namaste|kaise ho|kya haal|hinglish)/.test(q);
      return useHi
        ? 'Namaste! Main MYRAA ka local browser preview hoon — Normal Core aur Private Vault ke saath 3D Galaxy & templates test kar sakte ho.'
        : 'Hello! Explore live themes, UI templates, 3D Knowledge Galaxy, and local calculations here — zero data leaves your device.';
    }

    if (q.startsWith('theme')) {
      const arg = q.replace(/^theme\s*/, '').trim();
      const api = window.MYRAA_THEME;
      if (!api) return 'Theme engine unavailable.';
      if (!arg || arg === 'next' || arg === 'cycle') {
        const next = api.cycle();
        return hi ? `Theme switch ho gaya: ${next.name}!` : `Switched live theme to ${next.name}.`;
      }
      const id = api.resolve(arg);
      if (id && api.set(id)) {
        const meta = api.list().find((t) => t.id === id);
        return hi ? `Theme set: ${meta.name}.` : `Switched live theme to ${meta.name}.`;
      }
      return 'Themes: Holo Mint, Obsidian Gold, Cyber Rose, Solar Sunset, Neon Sky, Clean Light.';
    }

    if (q.startsWith('template') || q.startsWith('tpl')) {
      const arg = q.replace(/^(template|tpl)\s*/, '').trim();
      const api = window.MYRAA_THEME;
      const id = api && api.resolveTemplate(arg);
      if (id && api.setTemplate(id)) {
        const meta = api.templates().find((t) => t.id === id);
        return hi ? `Interface template switch: ${meta.name}!` : `Switched live UI template to ${meta.name}.`;
      }
      return 'Templates: hud (Command HUD), glass (Creator Glass), elder (Elder Care A+), stealth (Stealth Blade).';
    }

    if (q === 'core' || q === 'normal') {
      window.dispatchEvent(new CustomEvent('myraa:set-core', { detail: { private: false } }));
      return 'Hero 3D Orb switched to Normal Core (Guarded Super Engine).';
    }
    if (q === 'private' || q === 'vault' || q === '18+') {
      window.dispatchEvent(new CustomEvent('myraa:set-core', { detail: { private: true } }));
      return 'Hero 3D Orb switched to 18+ Private Vault (Isolated Engine).';
    }

    if (/download|apk|status|build/.test(q)) {
      return hi ? 'Abhi sabhi APK aur desktop installer builds under development hain. Yahan 3D demo aur voice intro explore karein!' : 'Public download builds are currently paused under development while voice and dual-engine packaging harden.';
    }

    if (/tip|study|idea|focus/.test(q)) {
      const tip = TIPS[tipIndex % TIPS.length];
      tipIndex++;
      return tip;
    }

    if (/coin|flip|toss/.test(q)) return `Flipped local coin: ${secureInt(2) === 0 ? 'Heads' : 'Tails'}.`;
    if (/dice|roll/.test(q)) return `Rolled local die: ${secureInt(6) + 1}.`;

    const math = safeMath(text);
    if (math) return math.ok ? `${math.expr} = ${math.value} (computed locally)` : math.error;

    return hi
      ? 'Yeh local command lab 100% browser mein chalta hai. Try: "theme gold", "template glass", "18% of 500", ya "private".'
      : 'Local sandbox command not matched (0 external calls). Try "theme gold", "template glass", "18% of 500", or "private".';
  }

  function appendMsg(role, text) {
    const item = document.createElement('div');
    item.className = `sb-msg sb-${role}`;
    const who = document.createElement('span');
    who.className = 'sb-who';
    who.textContent = role === 'user' ? 'You' : 'MYRAA Lab';
    const body = document.createElement('span');
    body.className = 'sb-text';
    body.textContent = text;
    item.append(who, body);
    log.appendChild(item);
    while (log.children.length > MAX_MSGS) log.removeChild(log.firstElementChild);
    log.scrollTop = log.scrollHeight;
  }

  function runCommand(text) {
    const clean = text.trim().slice(0, 120);
    if (!clean) return;
    appendMsg('user', clean);
    appendMsg('bot', respond(clean));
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
      runCommand(chip.getAttribute('data-sandbox-cmd') || '');
      input.focus();
    });
  });

  clearBtn?.addEventListener('click', () => {
    log.replaceChildren();
    appendMsg('bot', 'Ready! Zero network calls. Try "theme gold", "template stealth", "private", or "18% of 500".');
  });

  if (!log.children.length) {
    appendMsg('bot', 'Ready! Try "theme gold", "template glass", "18% of 500", or "namaste" — runs locally in your browser.');
  }
})();
