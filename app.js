'use strict';
/* MYRAA public site. Zero third-party frameworks, strict CSP compliant, DOM built safely via textContent. */

/* ---------- Build status gate: downloads paused & under development ---------- */
(() => {
  const box = document.getElementById('android-release');
  if (!box) return;
  box.replaceChildren();

  const ver = document.createElement('strong');
  ver.textContent = 'Active Build Track · Hardening';
  box.appendChild(ver);

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'button subtle';
  btn.disabled = true;
  btn.textContent = 'Under Development';
  box.appendChild(btn);

  const note = document.createElement('p');
  note.className = 'quiet small';
  note.textContent = 'Dual-core routing & studio voice packaging finalizing.';
  box.appendChild(note);
})();

/* ---------- Early-access notifications: POST {email, consent:true} to /v1/waitlist ---------- */
(() => {
  const form = document.getElementById('waitlist');
  if (!form) return;
  const email = document.getElementById('wl-email');
  const consent = document.getElementById('wl-consent');
  const submit = document.getElementById('wl-submit');
  const status = document.getElementById('wl-status');
  const emailOk = (v) => v.length >= 6 && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const say = (msg, kind) => {
    status.textContent = msg;
    status.className = 'wl-status' + (kind ? ' ' + kind : '');
  };
  let busy = false;
  const sync = () => {
    submit.disabled = busy || !consent.checked || !emailOk(email.value.trim());
  };
  email.addEventListener('input', sync);
  consent.addEventListener('change', sync);
  sync();
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const v = email.value.trim();
    if (!emailOk(v)) { say('Enter a valid email address.', 'warn'); email.focus(); return; }
    if (!consent.checked) { say('Tick the consent box to join.', 'warn'); consent.focus(); return; }
    busy = true;
    sync();
    say('Joining...');
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 10000);
      const r = await fetch('/v1/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: v, consent: true }),
        credentials: 'omit',
        cache: 'no-store',
        signal: ctl.signal,
      });
      clearTimeout(t);
      let data = null;
      try { data = await r.json(); } catch {}
      if (r.ok && data && data.ok === true) {
        say('Added to early access release notifications.', 'ok');
        form.reset();
      } else if (r.status === 429) say('Too many attempts. Try later.', 'warn');
      else if (r.status === 400) say('Invalid email. Check and try again.', 'warn');
      else say('Waitlist notifications unlock on build launch.', 'warn');
    } catch {
      say('Waitlist notifications unlock on build launch.', 'warn');
    } finally {
      busy = false;
      sync();
    }
  });
})();

/* ---------- Core helpers ---------- */
const mm = (q) => (window.matchMedia ? window.matchMedia(q) : { matches: false });
const reduceMQ = mm('(prefers-reduced-motion: reduce)');
const fineMQ = mm('(hover: hover) and (pointer: fine)');
const isCalm = () => (window.MYRAA_THEME ? window.MYRAA_THEME.isCalm() : reduceMQ.matches);

function readRgbTriplet(varName, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  const parts = raw.split(/\s+/).map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return parts.map((n) => Math.max(0, Math.min(255, Math.round(n))));
  }
  return fallback;
}
function isLightTheme() {
  return document.documentElement.dataset.theme === 'clean-light';
}

const Tick = (() => {
  const fns = new Set();
  let raf = 0;
  const run = (now) => {
    raf = 0;
    for (const f of fns) {
      try { f(now); } catch { fns.delete(f); }
    }
    if (fns.size) raf = requestAnimationFrame(run);
  };
  return {
    add(f) { fns.add(f); if (!raf) raf = requestAnimationFrame(run); },
    del(f) { fns.delete(f); },
  };
})();

/* ---------- Interactive Bento demos: Air Gestures + AR Optics + 3D Smart Home Dome ---------- */
(() => {
  // 1. MYRAA Air gesture cycler
  const demo = document.getElementById('air-demo');
  const airReadout = document.getElementById('air-readout');
  const AIR_INFO = {
    pinch: 'Air Pinch · Instant left-click & file grab (0ms latency)',
    scroll: 'V-Pose · Smooth natural two-finger vertical scroll',
    swipe: 'Horizon Swipe · Live audio gain & media scrub',
    draw: 'Air Draw · Spatial vector strokes to Drawing Board',
  };
  if (demo) {
    const pills = [...demo.querySelectorAll('.air-pill')];
    let timer = 0, idx = 0, stoppedByUser = false;
    const activate = (n) => {
      idx = (n + pills.length) % pills.length;
      pills.forEach((p, i) => {
        const on = i === idx;
        p.classList.toggle('is-on', on);
        p.setAttribute('aria-pressed', String(on));
        if (on && airReadout) {
          const g = p.getAttribute('data-gesture') || 'pinch';
          airReadout.textContent = AIR_INFO[g] || AIR_INFO.pinch;
        }
      });
    };
    const stop = () => { if (timer) { clearInterval(timer); timer = 0; } };
    const start = () => {
      if (timer || stoppedByUser || isCalm() || !pills.length) return;
      timer = setInterval(() => {
        if (!document.hidden && !isCalm()) activate(idx + 1);
      }, 2500);
    };
    pills.forEach((p, i) => {
      p.setAttribute('aria-pressed', String(i === 0));
      p.addEventListener('click', () => {
        stoppedByUser = true;
        stop();
        activate(i);
      });
    });
    window.addEventListener('myraa:prefs', () => { if (isCalm()) stop(); else start(); });
    if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', () => { if (isCalm()) stop(); else start(); });
    start();
  }

  // 2. Smart Glasses Live AR Optics interactive prototype
  const arDemo = document.getElementById('ar-demo');
  const arBtn = document.getElementById('ar-pay-btn');
  const arStatus = document.getElementById('ar-status');
  if (arDemo && arBtn && arStatus) {
    let paid = false;
    const syncAR = () => {
      arDemo.classList.toggle('is-paid', paid);
      arBtn.setAttribute('aria-pressed', String(paid));
      arBtn.textContent = paid ? 'Reset AR Scan' : 'Say “Confirm Pay”';
      arStatus.textContent = paid ? 'PAID ₹120 ✓ · Safe Pool Active · Main Vault Isolated' : 'CAFE RECEIPT #409 · ₹120 · Voice Wait';
    };
    arBtn.addEventListener('click', () => {
      paid = !paid;
      syncAR();
    });
    syncAR();
  }

  // 3. Smart Home 3D Volumetric Architectural Dome Canvas
  const homeCanvas = document.getElementById('home-3d-canvas');
  const homeToggle = document.getElementById('demo-light');
  if (homeCanvas && homeCanvas.getContext) {
    const ctx = homeCanvas.getContext('2d', { alpha: true });
    let w = 1, h = 1, dpr = 1, visible = true, last = 0;
    const t0 = performance.now();

    function resizeHome() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, homeCanvas.clientWidth || 120);
      h = Math.max(1, homeCanvas.clientHeight || 88);
      homeCanvas.width = Math.round(w * dpr);
      homeCanvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawHome(performance.now());
    }

    function drawHome(now) {
      const on = Boolean(homeToggle && homeToggle.checked);
      const t = isCalm() ? 1.2 : (now - t0) / 1000;
      const mint = readRgbTriplet('--h-mint-rgb', [62, 230, 196]).join(',');
      const cyan = readRgbTriplet('--h-cyan-rgb', [124, 219, 255]).join(',');
      const cx = w / 2, cy = h * 0.62;
      const rx = Math.min(w * 0.4, 52), ry = Math.min(h * 0.42, 34);
      ctx.clearRect(0, 0, w, h);

      // Ambient glow when active
      if (on) {
        const g = ctx.createRadialGradient(cx, cy - 10, 2, cx, cy - 10, rx * 1.35);
        g.addColorStop(0, 'rgba(255, 214, 128, 0.55)');
        g.addColorStop(0.55, `rgba(${mint}, 0.18)`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy - 10, rx * 1.35, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3D wireframe dome ribs
      for (let i = 0; i < 4; i++) {
        const yaw = t * 0.45 + (i * Math.PI) / 4;
        ctx.strokeStyle = on ? `rgba(255, 212, 122, 0.72)` : `rgba(${cyan}, 0.36)`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let a = -Math.PI; a <= 0.12; a += 0.2) {
          const x3 = Math.cos(a) * rx;
          const y3 = Math.sin(a) * ry;
          const px = cx + x3 * Math.cos(yaw);
          const py = cy + y3 + Math.sin(yaw) * x3 * 0.22;
          if (a === -Math.PI) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Base orbital ellipse
      ctx.strokeStyle = on ? `rgba(${mint}, 0.82)` : `rgba(${cyan}, 0.35)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, rx * 0.24, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Core node
      ctx.fillStyle = on ? '#ffd27e' : `rgba(${cyan}, 0.65)`;
      ctx.beginPath();
      ctx.arc(cx, cy - 8, on ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
    }

    function loop(now) {
      if (now - last >= 20) {
        last = now;
        drawHome(now);
      }
    }
    const run = () => {
      if (visible && !document.hidden && !isCalm()) Tick.add(loop);
      else Tick.del(loop);
    };
    homeToggle?.addEventListener('change', () => drawHome(performance.now()));
    window.addEventListener('myraa:theme', () => drawHome(performance.now()));
    window.addEventListener('myraa:prefs', () => { run(); drawHome(performance.now()); });
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; run(); }).observe(homeCanvas);
    window.addEventListener('resize', resizeHome, { passive: true });
    resizeHome();
    run();
  }
})();

/* ---------- Hero Starfield ---------- */
(() => {
  const canvas = document.getElementById('starfield');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const stage = document.querySelector('.orb-stage');
  const orb = document.getElementById('orb');
  let w = 0, h = 0, dpr = 1, stars = [], dust = [], visible = true, last = 0, t0 = performance.now();
  let cx = 0, cy = 0, wide = true, light = false;
  let palette = ['255,255,255', '62,230,196', '124,219,255', '158,160,255'];
  let dustRgb = '255,255,255';
  const rand = (a, b) => a + Math.random() * (b - a);

  function refreshPalette() {
    light = isLightTheme();
    const a = readRgbTriplet('--h-mint-rgb', [62, 230, 196]);
    const b = readRgbTriplet('--h-cyan-rgb', [124, 219, 255]);
    const c = readRgbTriplet('--h-iris-rgb', [158, 160, 255]);
    dustRgb = light ? '12,23,38' : '255,255,255';
    palette = light
      ? [a.join(','), b.join(','), c.join(','), '100,116,139']
      : ['255,255,255', a.join(','), b.join(','), c.join(',')];
    for (let i = 0; i < stars.length; i++) stars[i].c = palette[i % palette.length];
  }
  function build() {
    const n = Math.min(340, Math.round((w * h) / 2900));
    stars = [];
    dust = [];
    for (let i = 0; i < n; i++) {
      const arm = i % 3;
      const r = Math.pow(Math.random(), 0.72);
      const spread = rand(-0.35, 0.35) * (1 - r * 0.5);
      stars.push({ r, a: arm * ((2 * Math.PI) / 3) + r * 4.2 + spread, s: rand(0.7, 1.75), c: palette[i % palette.length], tw: rand(0, 6.28), tws: rand(0.6, 1.8), base: rand(0.35, 0.9) });
    }
    for (let i = 0; i < Math.round(n * 0.38); i++) {
      dust.push({ x: Math.random(), y: Math.random(), s: rand(0.5, 1.2), tw: rand(0, 6.28), tws: rand(0.3, 1.2), base: rand(0.14, 0.48) });
    }
  }
  function measure() {
    const cr = canvas.getBoundingClientRect();
    wide = w > 960;
    if (stage && orb) {
      const sr = stage.getBoundingClientRect();
      cx = sr.left - cr.left + sr.width / 2;
      cy = sr.top - cr.top + sr.height / 2;
    } else {
      cx = wide ? w * 0.72 : w * 0.5;
      cy = wide ? h * 0.5 : h * 0.28;
    }
  }
  function resize() {
    dpr = Math.min(1.75, window.devicePixelRatio || 1);
    w = Math.max(1, canvas.clientWidth || 1);
    h = Math.max(1, canvas.clientHeight || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    measure();
    build();
    draw(performance.now());
  }
  function draw(now) {
    const still = isCalm();
    const t = still ? 3 : (now - t0) / 1000;
    const lightMul = light ? 0.34 : 1;
    ctx.clearRect(0, 0, w, h);
    for (const d of dust) {
      const a = d.base * lightMul * (0.6 + 0.4 * Math.sin(d.tw + t * d.tws));
      ctx.fillStyle = 'rgba(' + dustRgb + ',' + a.toFixed(3) + ')';
      ctx.fillRect(d.x * w, d.y * h, d.s, d.s);
    }
    const R = Math.max(w, h) * (wide ? 0.55 : 0.72);
    const rot = still ? 0 : t * 0.018;
    for (const s of stars) {
      const ang = s.a + rot * (1.4 - s.r);
      const x = cx + Math.cos(ang) * s.r * R;
      const y = cy + Math.sin(ang) * s.r * R * 0.42;
      if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;
      const a = s.base * (light ? 0.48 : 1) * (0.65 + 0.35 * Math.sin(s.tw + t * s.tws));
      ctx.fillStyle = 'rgba(' + s.c + ',' + a.toFixed(3) + ')';
      ctx.fillRect(x, y, s.s, s.s);
    }
  }
  function loop(now) {
    if (now - last >= 16) { last = now; draw(now); }
  }
  const run = () => { if (visible && !document.hidden && !isCalm()) Tick.add(loop); else Tick.del(loop); };
  let rt = 0;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); }, { passive: true });
  document.addEventListener('visibilitychange', run);
  window.addEventListener('myraa:theme', () => { refreshPalette(); draw(performance.now()); });
  window.addEventListener('myraa:prefs', () => { run(); draw(performance.now()); });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; run(); }).observe(canvas);
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', () => { run(); draw(performance.now()); });
  window.addEventListener('load', measure, { once: true });
  refreshPalette();
  resize();
  run();
})();

/* ---------- WebGL 3D Dual-Core Holographic Sphere ---------- */
(() => {
  const cv = document.getElementById('orb-gl');
  const orb = document.getElementById('orb');
  const stage = document.querySelector('.orb-stage');
  const hudCore = document.querySelector('#hud-core-chip span:last-child');
  const btnNormal = document.getElementById('core-mode-normal');
  const btnPrivate = document.getElementById('core-mode-private');
  if (!cv || !orb) return;

  let gl = null;
  try {
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
  } catch {}
  if (!gl) { cv.remove(); return; }

  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;
uniform vec2 uRes;uniform float uTime;uniform float uEnergy;uniform float uLight;uniform float uPrivate;
uniform vec3 uColA;uniform vec3 uColB;uniform vec3 uColC;uniform vec3 uColD;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 holo(float t){
 t=fract(t)*3.;
 vec3 cA=mix(uColA,vec3(.96,.42,.70),uPrivate);
 vec3 cB=mix(uColB,vec3(.98,.72,.28),uPrivate);
 vec3 cC=mix(uColC,vec3(.88,.34,.58),uPrivate);
 vec3 cD=mix(uColD,vec3(1.0,.82,.52),uPrivate);
 return t<1.?mix(cA,cB,t):t<2.?mix(cB,cC,t-1.):mix(cC,cD,t-2.);
}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y)*2.78;
 float r=length(uv);if(r>1.38){gl_FragColor=vec4(0.);return;}
 float z=sqrt(max(0.,1.-r*r));vec3 n=normalize(vec3(uv,z+1e-4));
 float fres=pow(1.-z,2.1);
 float flow=noise(n.xy*1.6+uTime*(.08+.06*uPrivate))+.5*noise(n.yx*3.2-uTime*.14);
 float bands=.5+.5*sin((flow*3.2+z*6.5-uTime*.72)*3.14159);
 float lit=.55+.45*max(0.,dot(n,normalize(vec3(-.35,.45,.8))));
 vec3 col=holo(flow*.34+fres*.72+uv.y*.12+uTime*.035)*(.24+.76*z)*lit;
 col=mix(col,holo(flow+.35+uTime*.06),bands*.22*z);
 col+=holo(fres+uTime*.05)*fres*mix(1.28,.85,uLight);
 col+=pow(max(0.,dot(n,normalize(vec3(-.4,.5,.75)))),24.)*mix(.9,.65,uLight);
 col+=mix(vec3(.6,1.,.95),vec3(1.,1.,1.),uLight)*pow(z,6.)*.24;
 col*=(.975+.025*sin(gl_FragCoord.y*1.2+uTime*3.))*(1.+uEnergy*.42*sin(uTime*7.+r*10.));
 float a=smoothstep(1.01,.985,r);float hl=smoothstep(1.38,1.,r)*(1.-a);hl*=hl;
 vec3 hc=holo(atan(uv.y,uv.x)*.159+uTime*.04)*hl*mix(.46+.44*uEnergy,.22+.2*uEnergy,uLight);
 gl_FragColor=vec4(col*a+hc,a+hl*mix(.36,.22,uLight));
}`;

  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VS);
  const fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { cv.remove(); return; }
  const pr = gl.createProgram();
  gl.attachShader(pr, vs);
  gl.attachShader(pr, fs);
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(pr, 'uRes');
  const uTime = gl.getUniformLocation(pr, 'uTime');
  const uEnergy = gl.getUniformLocation(pr, 'uEnergy');
  const uLight = gl.getUniformLocation(pr, 'uLight');
  const uPrivate = gl.getUniformLocation(pr, 'uPrivate');
  const uColA = gl.getUniformLocation(pr, 'uColA');
  const uColB = gl.getUniformLocation(pr, 'uColB');
  const uColC = gl.getUniformLocation(pr, 'uColC');
  const uColD = gl.getUniformLocation(pr, 'uColD');
  gl.clearColor(0, 0, 0, 0);

  function syncThemeColors() {
    const norm = (arr) => arr.map((v) => v / 255);
    const a = norm(readRgbTriplet('--h-mint-rgb', [62, 230, 196]));
    const b = norm(readRgbTriplet('--h-cyan-rgb', [124, 219, 255]));
    const c = norm(readRgbTriplet('--h-iris-rgb', [158, 160, 255]));
    const d = norm(readRgbTriplet('--h-violet-rgb', [180, 140, 255]));
    gl.uniform3f(uColA, a[0], a[1], a[2]);
    gl.uniform3f(uColB, b[0], b[1], b[2]);
    gl.uniform3f(uColC, c[0], c[1], c[2]);
    gl.uniform3f(uColD, d[0], d[1], d[2]);
    gl.uniform1f(uLight, isLightTheme() ? 1 : 0);
  }

  let visible = true, energy = 0, hoverTarget = 0, privVal = 0, targetPriv = 0, ready = false, dead = false, last = 0, voicePlaying = false;
  const t0 = performance.now();

  function setCoreMode(isPrivate) {
    targetPriv = isPrivate ? 1 : 0;
    if (btnNormal && btnPrivate) {
      btnNormal.classList.toggle('is-on', !isPrivate);
      btnNormal.setAttribute('aria-selected', String(!isPrivate));
      btnPrivate.classList.toggle('is-on', isPrivate);
      btnPrivate.setAttribute('aria-selected', String(isPrivate));
    }
    if (stage) stage.classList.toggle('is-private-core', isPrivate);
    if (hudCore) hudCore.textContent = isPrivate ? '18+ PRIVATE VAULT' : 'NORMAL CORE · READY';
    if (isCalm()) frame(performance.now());
  }

  btnNormal?.addEventListener('click', () => setCoreMode(false));
  btnPrivate?.addEventListener('click', () => setCoreMode(true));
  window.addEventListener('myraa:set-core', (ev) => setCoreMode(Boolean(ev.detail && ev.detail.private)));

  function size() {
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    const px = Math.round(Math.max(1, orb.clientWidth) * dpr);
    if (cv.width !== px) { cv.width = px; cv.height = px; }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uRes, cv.width, cv.height);
  }
  function frame(now) {
    if (dead) return;
    const t = isCalm() ? 3 : ((now - t0) / 1000) % 1000;
    const audioEnergy = voicePlaying && window.MYRAA_AUDIO ? window.MYRAA_AUDIO.getEnergy() : 0;
    const targetE = Math.max(hoverTarget, audioEnergy);
    energy += (targetE - energy) * 0.12;
    privVal += (targetPriv - privVal) * (isCalm() ? 1 : 0.08);
    gl.uniform1f(uTime, t);
    gl.uniform1f(uEnergy, energy);
    gl.uniform1f(uPrivate, privVal);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!ready) { ready = true; orb.classList.add('gl-on'); }
  }
  function loop(now) { if (now - last >= 16) { last = now; frame(now); } }
  const run = () => { if (!dead && visible && !document.hidden && !isCalm()) Tick.add(loop); else Tick.del(loop); };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; Tick.del(loop); orb.classList.remove('gl-on'); cv.remove(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { size(); if (isCalm()) frame(performance.now()); }).observe(orb);
  document.addEventListener('visibilitychange', run);
  window.addEventListener('myraa:theme', () => { syncThemeColors(); frame(performance.now()); });
  window.addEventListener('myraa:prefs', () => { run(); frame(performance.now()); });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; run(); }).observe(orb);
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', () => { run(); frame(performance.now()); });

  const cta = document.querySelector('.hero-actions .button');
  if (cta) {
    cta.addEventListener('pointerenter', () => { hoverTarget = 0.85; });
    cta.addEventListener('pointerleave', () => { hoverTarget = 0; });
  }
  window.addEventListener('myraa:voice', (e) => {
    voicePlaying = Boolean(e.detail && e.detail.playing);
  });
  syncThemeColors();
  size();
  frame(performance.now());
  run();
})();

/* ---------- Parallax + Holo Tilt + Scroll Reveal + Progress ---------- */
(() => {
  if (fineMQ.matches) {
    const hero = document.querySelector('.hero');
    const orb = document.getElementById('orb');
    if (hero && orb) {
      let rect = null, raf = 0, x = 0, y = 0;
      hero.addEventListener('pointerenter', () => { rect = hero.getBoundingClientRect(); }, { passive: true });
      hero.addEventListener('pointermove', (e) => {
        if (isCalm()) return;
        if (!rect) rect = hero.getBoundingClientRect();
        x = (e.clientX - rect.left) / rect.width - 0.5;
        y = (e.clientY - rect.top) / rect.height - 0.5;
        if (!raf) raf = requestAnimationFrame(() => {
          raf = 0;
          if (isCalm()) return;
          orb.style.setProperty('--px', (x * 2).toFixed(3));
          orb.style.setProperty('--py', (y * 2).toFixed(3));
        });
      }, { passive: true });
      hero.addEventListener('pointerleave', () => { rect = null; orb.style.setProperty('--px', '0'); orb.style.setProperty('--py', '0'); });
      window.addEventListener('scroll', () => { rect = null; }, { passive: true });
      window.addEventListener('myraa:prefs', () => {
        if (isCalm()) { orb.style.setProperty('--px', '0'); orb.style.setProperty('--py', '0'); }
      });
    }
    let el = null, trect = null, traf = 0, px = 0, py = 0;
    const reset = (c) => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); };
    addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('.h-tilt');
      if (t !== el) { if (el) reset(el); el = t; trect = t ? t.getBoundingClientRect() : null; }
    }, { passive: true });
    addEventListener('pointermove', (e) => {
      if (!el || e.pointerType === 'touch' || isCalm()) return;
      px = e.clientX;
      py = e.clientY;
      if (!traf) traf = requestAnimationFrame(() => {
        traf = 0;
        if (!el || !trect || isCalm()) return;
        const x = Math.min(1, Math.max(0, (px - trect.left) / trect.width));
        const y = Math.min(1, Math.max(0, (py - trect.top) / trect.height));
        el.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - y) * 6).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
    }, { passive: true });
    window.addEventListener('scroll', () => { if (el) trect = el.getBoundingClientRect(); }, { passive: true });
    window.addEventListener('myraa:prefs', () => { if (isCalm() && el) reset(el); });
  }

  if ('IntersectionObserver' in window) {
    const sections = [...document.querySelectorAll('main > .section')];
    const groups = sections.map((s) => [...s.querySelectorAll(':scope > .section-head > *, :scope > .grid > *, :scope > .faq > *, :scope > .standalone-panel, :scope > .early-access-strip')]);
    const revealAll = () => document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));
    const vh = window.innerHeight || 800;
    if (!isCalm()) {
      const io = new IntersectionObserver((es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          io.unobserve(e.target);
          (groups[sections.indexOf(e.target)] || []).forEach((el, i) => {
            el.style.setProperty('--rvd', Math.min(i, 6) * 45 + 'ms');
            el.classList.add('in');
          });
        }
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
      sections.forEach((s, i) => {
        if (s.getBoundingClientRect().top < vh * 0.92) return;
        for (const el of groups[i]) el.classList.add('rv');
        io.observe(s);
      });
      document.documentElement.classList.add('rv-on');
      window.addEventListener('beforeprint', () => document.documentElement.classList.remove('rv-on'));
      window.addEventListener('hashchange', revealAll);
      window.addEventListener('myraa:prefs', () => { if (isCalm()) revealAll(); });
      let st = 0;
      const checkScroll = () => {
        st = 0;
        const h = window.innerHeight || 800;
        for (const s of sections) {
          if (s.getBoundingClientRect().top < h * 0.98) {
            (groups[sections.indexOf(s)] || []).forEach((el) => el.classList.add('in'));
          }
        }
      };
      window.addEventListener('scroll', () => { if (!st) st = setTimeout(checkScroll, 180); }, { passive: true });
      setTimeout(revealAll, 4500);
    }

    const links = [...document.querySelectorAll('.nav-links a[href^="#"]')];
    if (links.length) {
      const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
      const setNav = (id) => links.forEach((a) => {
        const on = a === byId.get(id);
        a.classList.toggle('is-on', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      const navIo = new IntersectionObserver((es) => {
        for (const e of es) if (e.isIntersecting) setNav(e.target.id);
      }, { rootMargin: '-45% 0px -50% 0px' });
      document.querySelectorAll('main > section[id]').forEach((s) => navIo.observe(s));
      const hero = document.querySelector('.hero');
      if (hero) new IntersectionObserver((es) => { if (es[0].isIntersecting) setNav(''); }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
    }

    const featIo = new IntersectionObserver((es) => {
      for (const e of es) e.target.classList.toggle('is-play', e.isIntersecting);
    }, { rootMargin: '-25% 0px -25% 0px' });
    document.querySelectorAll('.feature').forEach((c) => featIo.observe(c));
  }

  const root = document.documentElement;
  let sraf = 0;
  const upd = () => {
    sraf = 0;
    const max = Math.max(1, root.scrollHeight - window.innerHeight);
    root.style.setProperty('--scroll', Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4));
  };
  window.addEventListener('scroll', () => { if (!sraf) sraf = requestAnimationFrame(upd); }, { passive: true });
  window.addEventListener('resize', () => { if (!sraf) sraf = requestAnimationFrame(upd); }, { passive: true });
  upd();
})();
