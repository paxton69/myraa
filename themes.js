'use strict';
/* MYRAA multi-theme, experience template & accessibility engine. Zero dependencies, strict CSP safe. */
(() => {
  const STORAGE_KEYS = {
    theme: 'myraa.site.theme',
    template: 'myraa.site.template',
    size: 'myraa.site.textSize',
    lang: 'myraa.site.lang',
    motion: 'myraa.site.motion',
  };

  const THEMES = [
    { id: 'holo-mint', name: 'Holo Mint', short: 'Mint', desc: 'Flagship aurora glass', meta: '#070c14', scheme: 'dark', swatch: '#3ee6c4', swatch2: '#8b8cff' },
    { id: 'obsidian-gold', name: 'Obsidian Gold', short: 'Gold', desc: 'Sovereign titanium & amber gold', meta: '#0a0906', scheme: 'dark', swatch: '#f6c453', swatch2: '#34d399' },
    { id: 'cyber-rose', name: 'Cyber Rose', short: 'Rose', desc: 'Pink, violet & glacier cyan', meta: '#0e0714', scheme: 'dark', swatch: '#ff6bb5', swatch2: '#5ce6ff' },
    { id: 'solar-sunset', name: 'Solar Sunset', short: 'Sunset', desc: 'Warm amber & coral glass', meta: '#130b08', scheme: 'dark', swatch: '#ff9f43', swatch2: '#ff7a7a' },
    { id: 'neon-sky', name: 'Neon Sky', short: 'Sky', desc: 'Electric sky & arctic teal', meta: '#050d1a', scheme: 'dark', swatch: '#38bdf8', swatch2: '#2dd4bf' },
    { id: 'clean-light', name: 'Clean Light', short: 'Light', desc: 'High-contrast daylight mode', meta: '#f3f7fc', scheme: 'light', swatch: '#096959', swatch2: '#035e8f' },
  ];

  const TEMPLATES = [
    { id: 'command', name: 'Command HUD', short: 'HUD', desc: '3D telemetry matrix & precision optics' },
    { id: 'creator', name: 'Creator Glass', short: 'Glass', desc: 'Deep prismatic blur & studio glow' },
    { id: 'elder', name: 'Elder Care A+', short: 'Elder', desc: 'Crisp high-legibility spacing & soft edges' },
    { id: 'stealth', name: 'Stealth Blade', short: 'Blade', desc: 'Sharp hardware bevels & carbon micro-grid' },
  ];

  const THEME_IDS = new Set(THEMES.map((t) => t.id));
  const TEMPLATE_IDS = new Set(TEMPLATES.map((t) => t.id));
  const reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  const I18N_HI = {
    'hero.kicker': 'MYRAA SUPER INTELLIGENCE · ACTIVE BUILD',
    'hero.title1': 'Meet',
    'hero.title2': 'MYRAA.',
    'hero.tagline': 'Do powerful engines. Ek asli super intelligence.',
    'hero.intro': 'Voice, 3D Memory Galaxy, Smart Glasses live AR aur touchless device control — sab ek jagah, Founder & CEO Faiz ke vision ke saath. Neeche pro voice introduction sunein aur live 3D demos try karein. Public download builds abhi under development hain.',
    'hero.cta.voice': 'Pro Voice Intro Sunein',
    'hero.cta.explore': '3D Stage Explore Karein',
    'nav.status': 'Under Dev',
    'flow.1': 'Jarvis & MYRAA Sunein',
    'flow.2': '3D & Templates Try Karein',
    'flow.3': 'Builds Under Development',
    'models.kicker': 'Two-Engine Architecture',
    'models.title': 'Ek thread. Do powerhouses.',
    'models.sub': 'Simple aur safe har roz ke kaam ke liye Normal Core, aur alag locked 18+ sandbox ke liye Private Vault — zero telemetry ke saath.',
    'models.core.title': 'MYRAA Core',
    'models.core.desc': 'Har din ke genius tasks: Hindi/Hinglish voice, files & PDF synthesis, 3D Knowledge Galaxy, family care aur smart device control.',
    'models.private.title': 'MYRAA Private',
    'models.private.desc': 'Alag isolated engine jahan deep, unfiltered 18+ conversations bilkul private aur sandboxed rehti hain — default mein locked.',
    'showcase.title': 'Live 3D Stage & Templates — yahin try karein.',
    'showcase.sub': '3D Knowledge Galaxy ghumayein, live themes aur UI templates switch karein, voice spectrum dekhein aur local sandbox chalayein — ek byte bhi bahar nahi jaata.',
    'showcase.voice.title': 'Pro Voice & Frequency Deck',
    'showcase.voice.note': 'Asli studio human voice waveforms ke saath sync hota hai — upar Commander Jarvis (EN) ya MYRAA (HI/Hinglish) seedhe play karein.',
    'showcase.galaxy.title': 'Interactive 3D Knowledge Galaxy',
    'showcase.galaxy.sub': '3D sphere ko drag karke ghumayein ya kisi bhi memory star par tap karke nodes inspect karein.',
    'showcase.sandbox.title': 'Local Browser Command Lab',
    'showcase.sandbox.badge': 'Offline · 0 Network Calls',
    'showcase.sandbox.sub': 'Local commands test karein — time, date, math, Hinglish greeting, theme switch, ya UI template toggle.',
    'standalone.title': 'Mobile, Desktop & AR Optics — ek unified brain.',
    'standalone.sub': '6 curated themes, 4 tactile UI templates, procedural optical textures aur zero third-party dependency architecture.',
    'standalone.cta': 'Build Status Dekhein',
    'everyone.title': 'Har umar ke liye design kiya gaya.',
    'everyone.sub': 'Bacchon aur students ke liye smart, creators ke liye futuristic, daily users ke liye fast, aur elders ke liye bilkul saaf.',
    'everyone.kids.title': 'Students & Kids',
    'everyone.kids.desc': 'Bite-size study plans, Hinglish samajh, 3D Knowledge Galaxy exploration aur vibrant themes.',
    'everyone.creators.title': 'Creators & Builders',
    'everyone.creators.desc': 'Creator Glass & Stealth Blade templates, 3D optical canvas, instant CSS themes aur tactile motion tuning.',
    'everyone.daily.title': 'Daily Command',
    'everyone.daily.desc': 'Voice intros, AR bill scan concept, quick calculations aur clean device-control workflows.',
    'everyone.elders.title': 'Elders & Accessibility',
    'everyone.elders.desc': 'Ek tap mein Clean Light mode, Elder Care A+ template, Bada Text (A+), Calm motion aur 44px touch targets.',
    'features.title': 'Asli next-gen action ke liye tayyar.',
    'features.sub': 'Niche interactive 3D modules aur prototypes try karein — Smart Glasses AR pay confirmation aur 3D Home Dome live test ke liye.',
    'privacy.title': 'Kya private rehta hai?',
    'privacy.sub': 'Aapki memory, vault aur conversations aapke control mein rehti hain.',
    'download.title': 'Builds · Under Development',
    'download.sub': 'Public download option filhal pause hai jab tak full offline neural voice aur unified packaging final stage paar na kar le.',
    'faq.title': 'Jaldi jawab.',
  };

  const ORIGINALS = new Map();

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch { return null; }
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

  function getTemplateMeta(id) {
    return TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];
  }

  function resolveInitialTheme() {
    const saved = readStorage(STORAGE_KEYS.theme);
    return saved && THEME_IDS.has(saved) ? saved : 'holo-mint';
  }

  function resolveInitialTemplate() {
    const saved = readStorage(STORAGE_KEYS.template);
    return saved && TEMPLATE_IDS.has(saved) ? saved : 'command';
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
    template: resolveInitialTemplate(),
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

  function applyTemplate(id, persist = true) {
    const tpl = getTemplateMeta(id);
    state.template = tpl.id;
    document.documentElement.dataset.template = tpl.id;
    if (persist) writeStorage(STORAGE_KEYS.template, tpl.id);
    syncControls();
    window.dispatchEvent(new CustomEvent('myraa:template', { detail: { template: tpl.id } }));
    window.dispatchEvent(new CustomEvent('myraa:prefs', { detail: snapshot() }));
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
      template: state.template,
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

  let openMenuKind = '';

  function setMenuState(kind, open, restoreFocus = false) {
    const configs = {
      theme: { btn: 'theme-btn', menu: 'theme-menu' },
      tpl: { btn: 'tpl-btn', menu: 'tpl-menu' },
    };
    if (open) {
      Object.keys(configs).forEach((k) => {
        if (k !== kind) setMenuState(k, false, false);
      });
      openMenuKind = kind;
    } else if (openMenuKind === kind) {
      openMenuKind = '';
    }
    const cfg = configs[kind];
    if (!cfg) return;
    const btn = document.getElementById(cfg.btn);
    const menu = document.getElementById(cfg.menu);
    if (btn) btn.setAttribute('aria-expanded', String(Boolean(open)));
    if (menu) menu.hidden = !open;
    if (!open && restoreFocus && btn) btn.focus();
  }

  function syncControls() {
    const meta = getThemeMeta(state.theme);
    const tBtn = document.getElementById('theme-btn');
    if (tBtn) {
      const lbl = tBtn.querySelector('.a11y-theme-name');
      if (lbl) lbl.textContent = meta.short;
      tBtn.setAttribute('aria-label', `Theme: ${meta.name}. Change theme`);
    }
    const dot = document.querySelector('#theme-btn .th-swatch');
    if (dot) dot.dataset.swatch = meta.id;

    document.querySelectorAll('[data-set-theme]').forEach((item) => {
      const active = item.getAttribute('data-set-theme') === state.theme;
      if (item.getAttribute('role') === 'menuitemradio') item.setAttribute('aria-checked', String(active));
      else item.setAttribute('aria-pressed', String(active));
      item.classList.toggle('is-active', active);
      item.classList.toggle('is-on', active);
    });

    const tplMeta = getTemplateMeta(state.template);
    const tplBtn = document.getElementById('tpl-btn');
    if (tplBtn) {
      const lbl = tplBtn.querySelector('.a11y-tpl-name');
      if (lbl) lbl.textContent = tplMeta.short;
      tplBtn.setAttribute('aria-label', `Template: ${tplMeta.name}. Change UI template`);
    }

    document.querySelectorAll('[data-set-template]').forEach((item) => {
      const active = item.getAttribute('data-set-template') === state.template;
      if (item.getAttribute('role') === 'menuitemradio') item.setAttribute('aria-checked', String(active));
      else item.setAttribute('aria-pressed', String(active));
      item.classList.toggle('is-active', active);
      item.classList.toggle('is-on', active);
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
    pill.setAttribute('aria-label', 'Theme, template, and accessibility controls');

    // 1. Theme picker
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

    // 2. Template picker
    if (!isLegal) {
      const tplWrap = makeEl('div', 'theme-picker');
      const tplBtn = makeEl('button', 'pill-btn pill-tpl');
      tplBtn.id = 'tpl-btn';
      tplBtn.type = 'button';
      tplBtn.setAttribute('aria-haspopup', 'menu');
      tplBtn.setAttribute('aria-expanded', 'false');
      tplBtn.setAttribute('aria-controls', 'tpl-menu');
      const tplName = makeEl('span', 'a11y-tpl-name', getTemplateMeta(state.template).short);
      const caret2 = makeEl('span', 'pill-caret', '▾');
      caret2.setAttribute('aria-hidden', 'true');
      tplBtn.append(tplName, caret2);

      const tplMenu = makeEl('div', 'theme-menu');
      tplMenu.id = 'tpl-menu';
      tplMenu.setAttribute('role', 'menu');
      tplMenu.setAttribute('aria-label', 'Choose interface template');
      tplMenu.hidden = true;

      for (const tp of TEMPLATES) {
        const opt = makeEl('button', 'theme-opt');
        opt.type = 'button';
        opt.setAttribute('role', 'menuitemradio');
        opt.setAttribute('data-set-template', tp.id);
        opt.setAttribute('aria-checked', String(tp.id === state.template));
        const txtWrap = makeEl('span', 'th-opt-copy');
        txtWrap.append(makeEl('strong', '', tp.name), makeEl('small', '', tp.desc));
        const check = makeEl('span', 'th-check', '✓');
        check.setAttribute('aria-hidden', 'true');
        opt.append(txtWrap, check);
        tplMenu.appendChild(opt);
      }
      tplWrap.append(tplBtn, tplMenu);
      pill.appendChild(tplWrap);
    }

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

  function wireMenu(kind, btnId, menuId, attr, onSelect) {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const next = openMenuKind !== kind;
      setMenuState(kind, next);
      if (next) {
        const active = menu.querySelector('.theme-opt.is-active') || menu.querySelector('.theme-opt');
        if (active) active.focus();
      }
    });

    menu.addEventListener('click', (ev) => {
      const target = ev.target.closest && ev.target.closest(`[${attr}]`);
      if (!target) return;
      onSelect(target.getAttribute(attr));
      setMenuState(kind, false, true);
    });

    menu.addEventListener('keydown', (ev) => {
      const items = [...menu.querySelectorAll('.theme-opt')];
      const i = items.indexOf(document.activeElement);
      if (ev.key === 'Escape') {
        ev.preventDefault();
        setMenuState(kind, false, true);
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
  }

  function wireControls() {
    wireMenu('theme', 'theme-btn', 'theme-menu', 'data-set-theme', (id) => {
      applyTheme(id, true);
      announce(`Theme changed to ${getThemeMeta(id).name}.`);
    });

    wireMenu('tpl', 'tpl-btn', 'tpl-menu', 'data-set-template', (id) => {
      applyTemplate(id, true);
      announce(`Interface template changed to ${getTemplateMeta(id).name}.`);
    });

    // Also wire inline template/theme preview chips in page sections
    document.addEventListener('click', (ev) => {
      const target = ev.target.closest && ev.target.closest('.tpl-chip[data-set-template], .theme-chip[data-set-theme]');
      if (!target) return;
      if (target.hasAttribute('data-set-template')) {
        const id = target.getAttribute('data-set-template');
        applyTemplate(id, true);
        announce(`Interface template changed to ${getTemplateMeta(id).name}.`);
      } else if (target.hasAttribute('data-set-theme')) {
        const id = target.getAttribute('data-set-theme');
        applyTheme(id, true);
        announce(`Theme changed to ${getThemeMeta(id).name}.`);
      }
    });

    document.addEventListener('click', (ev) => {
      if (!openMenuKind) return;
      if (!ev.target.closest || !ev.target.closest('.theme-picker')) {
        setMenuState(openMenuKind, false, false);
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && openMenuKind) setMenuState(openMenuKind, false, true);
    });

    const sizeBtn = document.getElementById('size-btn');
    if (sizeBtn) {
      sizeBtn.addEventListener('click', () => {
        const next = state.size === 'large' ? 'normal' : 'large';
        applySize(next, true);
        announce(next === 'large' ? 'Larger text enabled.' : 'Normal text size enabled.');
      });
    }

    const langBtn = document.getElementById('lang-btn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const next = state.lang === 'hi-en' ? 'en' : 'hi-en';
        applyLang(next, true);
        announce(next === 'hi-en' ? 'Hinglish copy enabled.' : 'English copy enabled.');
      });
    }

    const motionBtn = document.getElementById('motion-btn');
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
    if (q.includes('gold') || q.includes('obsidian') || q.includes('titanium')) return 'obsidian-gold';
    if (q.includes('rose') || q.includes('pink') || q.includes('cyber')) return 'cyber-rose';
    if (q.includes('sun') || q.includes('solar') || q.includes('amber') || q.includes('orange') || q.includes('coral')) return 'solar-sunset';
    if (q.includes('sky') || q.includes('blue') || q.includes('neon') || q.includes('teal')) return 'neon-sky';
    if (q.includes('light') || q.includes('clean') || q.includes('day') || q.includes('bright') || q.includes('white')) return 'clean-light';
    return null;
  }

  function matchTemplateQuery(query) {
    const q = String(query || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!q) return null;
    if (q.includes('hud') || q.includes('command')) return 'command';
    if (q.includes('creator') || q.includes('glass') || q.includes('studio')) return 'creator';
    if (q.includes('elder') || q.includes('care') || q.includes('clean') || q.includes('easy')) return 'elder';
    if (q.includes('stealth') || q.includes('blade') || q.includes('minimal') || q.includes('dark')) return 'stealth';
    return null;
  }

  applyTheme(state.theme, false);
  applyTemplate(state.template, false);
  applySize(state.size, false);
  applyMotion(state.motion, false);

  window.MYRAA_THEME = {
    list: () => THEMES.map((t) => ({ ...t })),
    templates: () => TEMPLATES.map((t) => ({ ...t })),
    get: snapshot,
    isCalm: isCalmEffective,
    set(id) {
      if (!THEME_IDS.has(id)) return false;
      applyTheme(id, true);
      announce(`Theme changed to ${getThemeMeta(id).name}.`);
      return true;
    },
    setTemplate(id) {
      if (!TEMPLATE_IDS.has(id)) return false;
      applyTemplate(id, true);
      announce(`Interface template changed to ${getTemplateMeta(id).name}.`);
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
    resolveTemplate: matchTemplateQuery,
    setSize(size) { applySize(size, true); },
    setLang(lang) { applyLang(lang, true); },
    setMotion(mode) { applyMotion(mode, true); },
  };

  window.addEventListener('storage', (ev) => {
    if (ev.key === STORAGE_KEYS.theme && ev.newValue && THEME_IDS.has(ev.newValue)) applyTheme(ev.newValue, false);
    if (ev.key === STORAGE_KEYS.template && ev.newValue && TEMPLATE_IDS.has(ev.newValue)) applyTemplate(ev.newValue, false);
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
