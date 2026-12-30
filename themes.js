'use strict';
/* MYRAA multi-theme & accessibility engine. Zero dependencies, strict CSP safe (no inline styles/eval). */
(() => {
  const STORAGE_KEYS = {
    theme: 'myraa.site.theme',
    size: 'myraa.site.textSize',
    lang: 'myraa.site.lang',
    motion: 'myraa.site.motion',
  };

  const THEMES = [
    { id: 'holo-mint', name: 'Holo Mint', short: 'Mint', desc: 'Flagship aurora glass', meta: '#070c14', scheme: 'dark', swatch: '#3ee6c4', swatch2: '#8b8cff' },
    { id: 'cyber-rose', name: 'Cyber Rose', short: 'Rose', desc: 'Pink, violet & cyan neon', meta: '#0e0714', scheme: 'dark', swatch: '#ff6bb5', swatch2: '#5ce6ff' },
    { id: 'solar-sunset', name: 'Solar Sunset', short: 'Sunset', desc: 'Warm amber & coral glass', meta: '#130b08', scheme: 'dark', swatch: '#ff9f43', swatch2: '#ff7a7a' },
    { id: 'neon-sky', name: 'Neon Sky', short: 'Sky', desc: 'Electric blue & teal', meta: '#050d1a', scheme: 'dark', swatch: '#38bdf8', swatch2: '#2dd4bf' },
    { id: 'clean-light', name: 'Clean Light', short: 'Light', desc: 'High-contrast daylight mode', meta: '#f3f7fc', scheme: 'light', swatch: '#096959', swatch2: '#4338ca' },
  ];

  const THEME_IDS = new Set(THEMES.map((t) => t.id));
  const reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  const I18N_HI = {
    'hero.kicker': 'Android beta ',
    'hero.title1': 'Meet',
    'hero.title2': 'MYRAA.',
    'hero.tagline': 'Baat karo. Dikhao. Saath mein banao.',
    'hero.intro': 'Standalone Android prerelease preview download karo — fresh install par PC ya QR pairing ki zaroorat nahi. Public cloud text chat beta mein live hai (provider capacity ke hisaab se). Voice aur media abhi enable nahi hue hain.',
    'hero.cta.download': 'APK Download Karo',
    'hero.cta.explore': 'Minds Dekho',
    'flow.1': 'APK install karo',
    'flow.2': 'MYRAA kholo',
    'flow.3': 'Preview explore karo',
    'models.title': 'Ek thread. Teen minds.',
    'models.sub': 'Public cloud text chat beta mein live hai. Deep aur Private jald aa rahe hain.',
    'models.fast.desc': 'Roz ke sawaal, reminders aur Hinglish baat-cheet ke liye.',
    'models.deep.desc': 'Project plan karo ya sources ke saath deep research karo.',
    'models.private.desc': 'Sirf adults (18+) ke liye alag space, age confirmation ke saath.',
    'showcase.title': 'Try karo — yahin, offline.',
    'showcase.sub': 'Live mood waveform dekho aur local browser sandbox test karo. Koi data bahar nahi jaata.',
    'showcase.voice.title': 'Voice aur Mood Visualizer',
    'showcase.voice.note': 'Mood waves ka visual preview · Public cloud voice (Sarvam) v2.21.19 beta mein off hai. Play button local Jarvis welcome WAV chalata hai.',
    'showcase.sandbox.title': 'Mini Offline Sandbox',
    'showcase.sandbox.badge': 'Preview · browser mein locally chalta hai',
    'showcase.sandbox.sub': 'Real offline commands try karo — time, date, math, Hinglish greeting, theme switch, ya study tip.',
    'standalone.title': 'Standalone Phone Edition.',
    'standalone.sub': 'PC band ho tab bhi phone par open hota hai. Fresh install par koi QR pairing nahi chahiye.',
    'standalone.cta': 'Verified APK Dekho',
    'everyone.title': 'Har umar ke liye bana hai.',
    'everyone.sub': 'Bacchon, students, creators aur elders — sabke liye simple, safe aur customizable.',
    'everyone.kids.title': 'Students & Kids',
    'everyone.kids.desc': 'Hinglish mein study plan, easy homework explanations, Drawing Board, 3D Memory Galaxy aur fun color themes.',
    'everyone.creators.title': 'Creators & Builders',
    'everyone.creators.desc': 'Ideas turant sketch karo, 5 themes mein kaam karo, MIT open-source stack aur optional BYOK flexibility ke saath.',
    'everyone.daily.title': 'Daily Productivity',
    'everyone.daily.desc': 'PC band hone par bhi quick answers, local math/notes aur cloud text beta — saaf privacy boundaries ke saath.',
    'everyone.elders.title': 'Elders & Accessibility',
    'everyone.elders.desc': 'Ek tap mein Clean Light mode, A+ bada text, Calm motion, >=44px touch buttons aur readable Hinglish/English copy.',
    'features.title': 'Asli kaam ke liye tayyar.',
    'features.sub': 'Standalone Android preview paired-PC version se alag hai. Public text chat aur cloud memory beta mein available hain. Voice, vision, Studio, Smart Home aur PC actions abhi public beta mein off hain.',
    'privacy.title': 'Kya private rehta hai?',
    'privacy.sub': 'Aapki baatein owner dashboard mein kabhi show nahi hoti.',
    'download.title': 'MYRAA Lo',
    'download.sub': 'Android prerelease cloud beta abhi available hai — desktop aur iOS jald aa rahe hain.',
    'faq.title': 'Jaldi jawab.',
  };

  const ORIGINALS = new Map();

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {}
  }

  function getThemeMeta(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  function resolveInitialTheme() {
    const saved = readStorage(STORAGE_KEYS.theme);
    return saved && THEME_IDS.has(saved) ? saved : 'holo-mint';
  }

  function resolveInitialSize() {
    return readStorage(STORAGE_KEYS.size) === 'large' ? 'large' : 'normal';
  }

  function resolveInitialLang() {
    return readStorage(STORAGE_KEYS.lang) === 'hi-en' ? 'hi-en' : 'en';
  }

  function resolveInitialMotion() {
    const saved = readStorage(STORAGE_KEYS.motion);
    if (saved === 'calm' || saved === 'full') return saved;
    return reduceMQ.matches ? 'calm' : 'full';
  }

  const state = {
    theme: resolveInitialTheme(),
    size: resolveInitialSize(),
    lang: resolveInitialLang(),
    motion: resolveInitialMotion(),
  };

  function isCalmEffective() {
    return state.motion === 'calm' || reduceMQ.matches;
  }

  function ensureMeta(name, initial) {
    let el = document.querySelector(`meta[name="${name}"]`);
    if (!el && document.head) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
      el.setAttribute('content', initial);
      document.head.appendChild(el);
    }
    return el;
  }

  function applyTheme(id, persist = true) {
    const theme = getThemeMeta(id);
    state.theme = theme.id;
    document.documentElement.dataset.theme = theme.id;
    const themeMeta = ensureMeta('theme-color', theme.meta);
    if (themeMeta) themeMeta.setAttribute('content', theme.meta);
    const schemeMeta = ensureMeta('color-scheme', theme.scheme);
    if (schemeMeta) schemeMeta.setAttribute('content', theme.scheme);
    if (persist) writeStorage(STORAGE_KEYS.theme, theme.id);
    syncControls();
    window.dispatchEvent(new CustomEvent('myraa:theme', { detail: { theme: theme.id, scheme: theme.scheme, meta: theme.meta } }));
  }

  function applySize(size, persist = true) {
    state.size = size === 'large' ? 'large' : 'normal';
    document.documentElement.dataset.textSize = state.size;
    if (persist) writeStorage(STORAGE_KEYS.size, state.size);
    syncControls();
    window.dispatchEvent(new CustomEvent('myraa:prefs', { detail: snapshot() }));
  }

  function applyMotion(mode, persist = true) {
    state.motion = mode === 'calm' ? 'calm' : 'full';
    document.documentElement.dataset.motion = state.motion;
    if (persist) writeStorage(STORAGE_KEYS.motion, state.motion);
    syncControls();
    window.dispatchEvent(new CustomEvent('myraa:prefs', { detail: snapshot() }));
  }

  function captureOriginals() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && !ORIGINALS.has(el)) {
        ORIGINALS.set(el, el.textContent);
      }
    });
  }

  function applyLang(lang, persist = true) {
    state.lang = lang === 'hi-en' ? 'hi-en' : 'en';
    document.documentElement.dataset.lang = state.lang;
    if (persist) writeStorage(STORAGE_KEYS.lang, state.lang);
    captureOriginals();
    ORIGINALS.forEach((orig, el) => {
      if (!el.isConnected) return;
      const key = el.getAttribute('data-i18n');
      if (state.lang === 'hi-en' && key && Object.prototype.hasOwnProperty.call(I18N_HI, key)) {
        el.textContent = I18N_HI[key];
      } else {
        el.textContent = orig;
      }
    });
    syncControls();
    window.dispatchEvent(new CustomEvent('myraa:prefs', { detail: snapshot() }));
  }

  function snapshot() {
    return {
      theme: state.theme,
      size: state.size,
      lang: state.lang,
      motion: state.motion,
      calm: isCalmEffective(),
    };
  }

  function announce(msg) {
    const live = document.getElementById('a11y-status');
    if (live) {
      live.textContent = '';
      requestAnimationFrame(() => { live.textContent = msg; });
    }
  }

  let menuOpen = false;

  function setMenuOpen(open, restoreFocus = false) {
    menuOpen = Boolean(open);
    const btn = document.getElementById('theme-btn');
    const menu = document.getElementById('theme-menu');
    if (btn) btn.setAttribute('aria-expanded', String(menuOpen));
    if (menu) menu.hidden = !menuOpen;
    if (!menuOpen && restoreFocus && btn) btn.focus();
  }

  function syncControls() {
    const meta = getThemeMeta(state.theme);
    const btn = document.getElementById('theme-btn');
    if (btn) {
      const lbl = btn.querySelector('.a11y-theme-name');
      if (lbl) lbl.textContent = meta.short;
      btn.setAttribute('aria-label', `Theme: ${meta.name}. Change theme`);
    }
    const dot = document.querySelector('#theme-btn .th-swatch');
    if (dot) dot.dataset.swatch = meta.id;

    document.querySelectorAll('[data-set-theme]').forEach((item) => {
      const active = item.getAttribute('data-set-theme') === state.theme;
      item.setAttribute('aria-checked', String(active));
      item.classList.toggle('is-active', active);
    });

    const sizeBtn = document.getElementById('size-btn');
    if (sizeBtn) {
      const isLarge = state.size === 'large';
      sizeBtn.setAttribute('aria-pressed', String(isLarge));
      sizeBtn.textContent = isLarge ? 'A+' : 'A';
      sizeBtn.setAttribute('aria-label', isLarge ? 'Text size: Large (switch to normal)' : 'Text size: Normal (switch to larger)');
    }

    const langBtn = document.getElementById('lang-btn');
    if (langBtn) {
      const isHi = state.lang === 'hi-en';
      langBtn.setAttribute('aria-pressed', String(isHi));
      langBtn.textContent = isHi ? 'Hinglish' : 'EN';
      langBtn.setAttribute('aria-label', isHi ? 'Copy language: Hinglish (switch to English)' : 'Copy language: English (switch to Hinglish)');
    }

    const motionBtn = document.getElementById('motion-btn');
    if (motionBtn) {
      const calm = isCalmEffective();
      motionBtn.setAttribute('aria-pressed', String(calm));
      motionBtn.textContent = calm ? 'Calm' : '60fps';
      motionBtn.setAttribute('aria-label', calm ? 'Motion: Calm (switch to 60fps)' : 'Motion: 60fps (switch to Calm)');
    }
  }

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function buildControlsMarkup(mount) {
    if (!mount || mount.querySelector('.a11y-pill')) return;
    const isLegal = Boolean(document.querySelector('main.legal'));

    const pill = makeEl('div', 'a11y-pill');
    pill.setAttribute('role', 'group');
    pill.setAttribute('aria-label', 'Theme and accessibility controls');

    const themeWrap = makeEl('div', 'theme-picker');
    const themeBtn = makeEl('button', 'pill-btn pill-theme');
    themeBtn.id = 'theme-btn';
    themeBtn.type = 'button';
    themeBtn.setAttribute('aria-haspopup', 'menu');
    themeBtn.setAttribute('aria-expanded', 'false');
    themeBtn.setAttribute('aria-controls', 'theme-menu');
    const sw = makeEl('span', 'th-swatch');
    sw.setAttribute('aria-hidden', 'true');
    const tName = makeEl('span', 'a11y-theme-name', getThemeMeta(state.theme).short);
    const caret = makeEl('span', 'pill-caret', '▾');
    caret.setAttribute('aria-hidden', 'true');
    themeBtn.append(sw, tName, caret);

    const menu = makeEl('div', 'theme-menu');
    menu.id = 'theme-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', 'Choose theme');
    menu.hidden = true;

    for (const t of THEMES) {
      const opt = makeEl('button', 'theme-opt');
      opt.type = 'button';
      opt.setAttribute('role', 'menuitemradio');
      opt.setAttribute('data-set-theme', t.id);
      opt.setAttribute('aria-checked', String(t.id === state.theme));
      const dot = makeEl('span', 'th-swatch');
      dot.dataset.swatch = t.id;
      dot.setAttribute('aria-hidden', 'true');
      const txtWrap = makeEl('span', 'th-opt-copy');
      txtWrap.append(makeEl('strong', '', t.name), makeEl('small', '', t.desc));
      const check = makeEl('span', 'th-check', '✓');
      check.setAttribute('aria-hidden', 'true');
      opt.append(dot, txtWrap, check);
      menu.appendChild(opt);
    }
    themeWrap.append(themeBtn, menu);
    pill.appendChild(themeWrap);

    const sizeBtn = makeEl('button', 'pill-btn', state.size === 'large' ? 'A+' : 'A');
    sizeBtn.id = 'size-btn';
    sizeBtn.type = 'button';
    pill.appendChild(sizeBtn);

    if (!isLegal) {
      const langBtn = makeEl('button', 'pill-btn', state.lang === 'hi-en' ? 'Hinglish' : 'EN');
      langBtn.id = 'lang-btn';
      langBtn.type = 'button';
      pill.appendChild(langBtn);
    }

    const motionBtn = makeEl('button', 'pill-btn', isCalmEffective() ? 'Calm' : '60fps');
    motionBtn.id = 'motion-btn';
    motionBtn.type = 'button';
    pill.appendChild(motionBtn);

    const live = makeEl('span', 'visually-hidden');
    live.id = 'a11y-status';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');

    mount.append(pill, live);
  }

  function wireControls() {
    const themeBtn = document.getElementById('theme-btn');
    const menu = document.getElementById('theme-menu');
    const sizeBtn = document.getElementById('size-btn');
    const langBtn = document.getElementById('lang-btn');
    const motionBtn = document.getElementById('motion-btn');

    if (themeBtn && menu) {
      themeBtn.addEventListener('click', () => {
        const next = !menuOpen;
        setMenuOpen(next);
        if (next) {
          const active = menu.querySelector('.theme-opt.is-active') || menu.querySelector('.theme-opt');
          if (active) active.focus();
        }
      });

      menu.addEventListener('click', (ev) => {
        const target = ev.target.closest && ev.target.closest('[data-set-theme]');
        if (!target) return;
        const id = target.getAttribute('data-set-theme');
        applyTheme(id, true);
        setMenuOpen(false, true);
        announce(`Theme changed to ${getThemeMeta(id).name}.`);
      });

      menu.addEventListener('keydown', (ev) => {
        const items = [...menu.querySelectorAll('.theme-opt')];
        const i = items.indexOf(document.activeElement);
        if (ev.key === 'Escape') {
          ev.preventDefault();
          setMenuOpen(false, true);
        } else if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          items[(i + 1) % items.length].focus();
        } else if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          items[(i - 1 + items.length) % items.length].focus();
        } else if (ev.key === 'Home') {
          ev.preventDefault();
          items[0].focus();
        } else if (ev.key === 'End') {
          ev.preventDefault();
          items[items.length - 1].focus();
        }
      });

      document.addEventListener('click', (ev) => {
        if (!menuOpen) return;
        if (!ev.target.closest || !ev.target.closest('.theme-picker')) setMenuOpen(false);
      });

      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && menuOpen) setMenuOpen(false, true);
      });
    }

    if (sizeBtn) {
      sizeBtn.addEventListener('click', () => {
        const next = state.size === 'large' ? 'normal' : 'large';
        applySize(next, true);
        announce(next === 'large' ? 'Larger text enabled.' : 'Normal text size enabled.');
      });
    }

    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const next = state.lang === 'hi-en' ? 'en' : 'hi-en';
        applyLang(next, true);
        announce(next === 'hi-en' ? 'Hinglish copy enabled for hero and highlights.' : 'English copy enabled.');
      });
    }

    if (motionBtn) {
      motionBtn.addEventListener('click', () => {
        if (reduceMQ.matches) {
          applyMotion('calm', true);
          announce('Your device prefers reduced motion, so Calm mode stays active.');
          return;
        }
        const next = state.motion === 'calm' ? 'full' : 'calm';
        applyMotion(next, true);
        announce(next === 'calm' ? 'Calm motion mode enabled.' : '60fps motion mode enabled.');
      });
    }
  }

  function matchThemeQuery(query) {
    const q = String(query || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!q) return null;
    if (q.includes('mint') || q.includes('holo') || q.includes('default')) return 'holo-mint';
    if (q.includes('rose') || q.includes('pink') || q.includes('cyber')) return 'cyber-rose';
    if (q.includes('sun') || q.includes('solar') || q.includes('amber') || q.includes('orange') || q.includes('coral')) return 'solar-sunset';
    if (q.includes('sky') || q.includes('blue') || q.includes('neon') || q.includes('teal')) return 'neon-sky';
    if (q.includes('light') || q.includes('clean') || q.includes('day') || q.includes('bright') || q.includes('white')) return 'clean-light';
    return null;
  }

  // Apply immediately before first paint to prevent FOUC.
  applyTheme(state.theme, false);
  applySize(state.size, false);
  applyMotion(state.motion, false);

  window.MYRAA_THEME = {
    list: () => THEMES.map((t) => ({ ...t })),
    get: snapshot,
    isCalm: isCalmEffective,
    set(id) {
      if (!THEME_IDS.has(id)) return false;
      applyTheme(id, true);
      announce(`Theme changed to ${getThemeMeta(id).name}.`);
      return true;
    },
    cycle() {
      const idx = THEMES.findIndex((t) => t.id === state.theme);
      const next = THEMES[(idx + 1) % THEMES.length];
      applyTheme(next.id, true);
      announce(`Theme changed to ${next.name}.`);
      return next;
    },
    resolve: matchThemeQuery,
    setSize(size) { applySize(size, true); },
    setLang(lang) { applyLang(lang, true); },
    setMotion(mode) { applyMotion(mode, true); },
  };

  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEYS.theme && ev.newValue && THEME_IDS.has(ev.newValue)) applyTheme(ev.newValue, false);
    if (ev.key === STORAGE_KEYS.size) applySize(ev.newValue === 'large' ? 'large' : 'normal', false);
    if (ev.key === STORAGE_KEYS.lang) applyLang(ev.newValue === 'hi-en' ? 'hi-en' : 'en', false);
    if (ev.key === STORAGE_KEYS.motion && (ev.newValue === 'calm' || ev.newValue === 'full')) applyMotion(ev.newValue, false);
  });

  if (reduceMQ.addEventListener) {
    reduceMQ.addEventListener('change', () => {
      if (reduceMQ.matches) state.motion = 'calm';
      syncControls();
      window.dispatchEvent(new CustomEvent('myraa:prefs', { detail: snapshot() }));
    });
  }

  function initDom() {
    const mount = document.querySelector('[data-a11y-mount]');
    if (mount) buildControlsMarkup(mount);
    wireControls();
    captureOriginals();
    if (state.lang === 'hi-en') applyLang('hi-en', false);
    else syncControls();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDom, { once: true });
  } else {
    initDom();
  }
})();
