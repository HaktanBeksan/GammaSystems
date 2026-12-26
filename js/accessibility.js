/* ==========================================================================
   GammaGames (GG) — Erişilebilirlik Merkezi (Accessibility Engine)
   Covers Vision, Color Vision Deficiency (CVD), Motor/Mobility & Hearing.
   Persists across all pages in localStorage ('gammagames_a11y_v1').
   Shortcut: Alt + A
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'gammagames_a11y_v1';

  const DEFAULTS = {
    textScale: 100,        // 100 | 115 | 130 | 145
    highContrast: false,
    readableSpacing: false,
    readingGuide: false,
    clickToRead: false,
    cvdMode: 'none',       // 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'monochrome'
    cvdShapes: false,
    largeTargets: false,
    reduceMotion: false,
    strongFocus: false,
    largeCursor: false,
    dwellClick: false,
    visualCaptions: false,
    visualFlash: false,
    longAlerts: false,
  };

  const LANG_TO_BCP47 = {
    tr: 'tr-TR', en: 'en-US', zh: 'zh-CN', hi: 'hi-IN', es: 'es-ES',
    fr: 'fr-FR', ar: 'ar-SA', bn: 'bn-BD', pt: 'pt-BR', ru: 'ru-RU', ur: 'ur-PK',
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULTS };
      return { ...DEFAULTS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULTS };
    }
  }

  let state = loadState();
  let panelOpen = false;
  let isSpeaking = false;
  const listeners = new Set();

  const accOpen = {
    vision: true,
    cvd: false,
    motor: false,
    hearing: false,
  };

  const t = (key) => (window.GAMMA_I18N ? window.GAMMA_I18N.t(key) : key);

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch { /* ignore */ }
  }

  function countActive() {
    let n = 0;
    if (state.textScale !== 100) n++;
    if (state.highContrast) n++;
    if (state.readableSpacing) n++;
    if (state.readingGuide) n++;
    if (state.clickToRead) n++;
    if (state.cvdMode !== 'none') n++;
    if (state.cvdShapes) n++;
    if (state.largeTargets) n++;
    if (state.reduceMotion) n++;
    if (state.strongFocus) n++;
    if (state.largeCursor) n++;
    if (state.dwellClick) n++;
    if (state.visualCaptions) n++;
    if (state.visualFlash) n++;
    if (state.longAlerts) n++;
    return n;
  }

  function isPresetActive(id) {
    if (id === 'vision') return state.textScale >= 115 && state.highContrast && state.readableSpacing;
    if (id === 'cvd') return state.cvdMode !== 'none' && state.cvdShapes;
    if (id === 'motor') return state.largeTargets && state.reduceMotion && state.strongFocus;
    if (id === 'hearing') return state.visualCaptions && state.visualFlash && state.longAlerts;
    return false;
  }

  function applyAttributes() {
    const html = document.documentElement;
    if (state.textScale !== 100) html.setAttribute('data-a11y-scale', String(state.textScale));
    else html.removeAttribute('data-a11y-scale');

    if (state.highContrast) html.setAttribute('data-a11y-contrast', 'high');
    else html.removeAttribute('data-a11y-contrast');

    if (state.readableSpacing) html.setAttribute('data-a11y-spacing', 'on');
    else html.removeAttribute('data-a11y-spacing');

    if (state.readingGuide) html.setAttribute('data-a11y-guide', 'on');
    else html.removeAttribute('data-a11y-guide');

    if (state.cvdMode !== 'none') html.setAttribute('data-a11y-cvd', state.cvdMode);
    else html.removeAttribute('data-a11y-cvd');

    if (state.cvdShapes) html.setAttribute('data-a11y-cvd-shapes', 'on');
    else html.removeAttribute('data-a11y-cvd-shapes');

    if (state.largeTargets) html.setAttribute('data-a11y-targets', 'on');
    else html.removeAttribute('data-a11y-targets');

    if (state.reduceMotion) html.setAttribute('data-a11y-motion', 'reduced');
    else html.removeAttribute('data-a11y-motion');

    if (state.strongFocus) html.setAttribute('data-a11y-focus', 'strong');
    else html.removeAttribute('data-a11y-focus');

    if (state.largeCursor) html.setAttribute('data-a11y-cursor', 'large');
    else html.removeAttribute('data-a11y-cursor');

    if (state.longAlerts) html.setAttribute('data-a11y-long-alerts', 'on');
    else html.removeAttribute('data-a11y-long-alerts');

    // Notify subscribers (scene3d, block-master-demo, ads-slot, etc.)
    listeners.forEach((fn) => {
      try { fn(state); } catch { /* ignore */ }
    });
  }

  /* ========================================================================
     Hidden SVG Daltonization / Color-Separation Matrices (for Real CVD Users)
     Shifts red/green or blue/yellow confusion channels into distinct contrast
     axes instead of simulating blindness!
     ======================================================================== */
  function injectSvgFilters() {
    if (document.getElementById('gamma-a11y-svg-defs')) return;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.id = 'gamma-a11y-svg-defs';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.innerHTML = `
      <defs>
        <!-- Protanopia Enhancement: separates reds into vivid amber/violet contrast vs cyan-greens -->
        <filter id="gamma-cvd-protanopia" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            0.85  0.15  0.00  0  0
            0.00  1.02 -0.02  0  0
            0.42 -0.42  1.00  0  0
            0.00  0.00  0.00  1  0" />
        </filter>
        <!-- Deuteranopia Enhancement: shifts green/red overlap toward distinct blue-cyan & warm-gold -->
        <filter id="gamma-cvd-deuteranopia" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            1.05 -0.05  0.00  0  0
            0.00  0.88  0.12  0  0
           -0.38  0.48  0.90  0  0
            0.00  0.00  0.00  1  0" />
        </filter>
        <!-- Tritanopia Enhancement: separates blue/yellow confusion into vivid crimson & cyan-teal -->
        <filter id="gamma-cvd-tritanopia" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="
            1.05  0.18 -0.23  0  0
            0.00  0.96  0.04  0  0
            0.00 -0.22  1.22  0  0
            0.00  0.00  0.00  1  0" />
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  /* ========================================================================
     Skip Link, Reading Guide, Visual Flash, Live Caption Bar & Dwell Ring
     ======================================================================== */
  let captionTimer = null;
  let flashTimer = null;

  function ensureHelperNodes() {
    // 1. Skip-to-content link (with programmatic <main> focus for keyboard users)
    const mainEl = document.querySelector('main');
    if (mainEl) {
      if (!mainEl.id) mainEl.id = 'main-content';
      if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1');
    }
    if (!document.getElementById('gamma-skip-link') && mainEl) {
      const skip = document.createElement('a');
      skip.id = 'gamma-skip-link';
      skip.className = 'gamma-skip-link';
      skip.href = `#${mainEl.id}`;
      skip.textContent = t('a11ySkipContent');
      skip.addEventListener('click', (e) => {
        e.preventDefault();
        mainEl.focus({ preventScroll: false });
        if (window.GAMMA_SCROLL) window.GAMMA_SCROLL.scrollTo(mainEl);
        else mainEl.scrollIntoView();
      });
      document.body.insertBefore(skip, document.body.firstChild);
    }

    // 2. Reading Guide Ruler
    if (!document.getElementById('gamma-reading-guide')) {
      const guide = document.createElement('div');
      guide.id = 'gamma-reading-guide';
      guide.className = 'a11y-reading-guide';
      guide.setAttribute('aria-hidden', 'true');
      document.body.appendChild(guide);
    }

    // 3. Visual Alert Edge Flash
    if (!document.getElementById('gamma-a11y-flash')) {
      const flash = document.createElement('div');
      flash.id = 'gamma-a11y-flash';
      flash.className = 'a11y-visual-flash';
      flash.setAttribute('aria-hidden', 'true');
      document.body.appendChild(flash);
    }

    // 4. Live Visual Caption Bar (Hearing Support)
    if (!document.getElementById('gamma-a11y-caption')) {
      const bar = document.createElement('div');
      bar.id = 'gamma-a11y-caption';
      bar.className = 'a11y-caption-bar';
      bar.setAttribute('role', 'status');
      bar.setAttribute('aria-live', 'polite');
      bar.innerHTML = `
        <span class="a11y-cc-badge" id="a11y-cc-tag">CC</span>
        <span class="a11y-cc-text" id="a11y-cc-text"></span>
        <button type="button" class="a11y-cc-close" id="a11y-cc-close" aria-label="Kapat">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      `;
      document.body.appendChild(bar);
      bar.querySelector('#a11y-cc-close')?.addEventListener('click', () => {
        bar.classList.remove('is-visible');
      });
    }

    // 5. Dwell-Click Progress Ring (Motor Support)
    if (!document.getElementById('gamma-dwell-ring')) {
      const ring = document.createElement('div');
      ring.id = 'gamma-dwell-ring';
      ring.className = 'a11y-dwell-ring';
      ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = `
        <svg viewBox="0 0 44 44">
          <circle class="a11y-dwell-bg" cx="22" cy="22" r="18"></circle>
          <circle class="a11y-dwell-fg" id="a11y-dwell-fg" cx="22" cy="22" r="18"></circle>
        </svg>
      `;
      document.body.appendChild(ring);
    }
  }

  function triggerVisualFlash() {
    if (!state.visualFlash) return;
    const el = document.getElementById('gamma-a11y-flash');
    if (!el) return;
    el.classList.add('is-flashing');
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => el.classList.remove('is-flashing'), 340);
  }

  function pushCaption(message, tag) {
    if (!state.visualCaptions || !message) return;
    ensureHelperNodes();
    const bar = document.getElementById('gamma-a11y-caption');
    const tagEl = document.getElementById('a11y-cc-tag');
    const textEl = document.getElementById('a11y-cc-text');
    if (!bar || !textEl) return;
    if (tagEl) tagEl.textContent = tag || 'CC';
    textEl.textContent = message;
    bar.classList.add('is-visible');
    if (captionTimer) clearTimeout(captionTimer);
    captionTimer = setTimeout(() => {
      bar.classList.remove('is-visible');
    }, state.longAlerts ? 8000 : 5200);
  }

  /* ========================================================================
     Web Speech API Read-Aloud (Vision & Screen-Reader Assist)
     ======================================================================== */
  let lastSpokenEl = null;
  let lastSpokenText = '';
  let lastSpokenAt = 0;
  let lastPointerDownAt = 0;

  document.addEventListener('pointerdown', () => {
    lastPointerDownAt = performance.now();
  }, { passive: true, capture: true });

  function clearSpeakingHighlight() {
    if (lastSpokenEl) {
      lastSpokenEl.classList.remove('a11y-speaking-el');
      lastSpokenEl = null;
    }
  }

  function stopSpeaking() {
    isSpeaking = false;
    clearSpeakingHighlight();
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    const readBtn = document.getElementById('a11y-read-page-btn');
    if (readBtn) {
      readBtn.classList.remove('is-speaking');
      const sp = readBtn.querySelector('span');
      if (sp) sp.textContent = t('a11yReadPage');
    }
  }

  function speakText(text, highlightEl, skipCaption) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const now = performance.now();
    if (clean === lastSpokenText && now - lastSpokenAt < 480) return;
    lastSpokenText = clean;
    lastSpokenAt = now;

    if (!('speechSynthesis' in window)) {
      if (!skipCaption && state.visualCaptions) pushCaption(clean, 'TTS');
      return;
    }
    stopSpeaking();
    try {
      const utter = new SpeechSynthesisUtterance(clean);
      const langCode = window.GAMMA_I18N ? window.GAMMA_I18N.getLang() : 'tr';
      utter.lang = LANG_TO_BCP47[langCode] || 'tr-TR';
      utter.rate = 0.98;
      if (highlightEl) {
        lastSpokenEl = highlightEl;
        highlightEl.classList.add('a11y-speaking-el');
      }
      isSpeaking = true;
      utter.onend = () => {
        isSpeaking = false;
        clearSpeakingHighlight();
        updateReadBtnUI();
      };
      utter.onerror = () => {
        isSpeaking = false;
        clearSpeakingHighlight();
        updateReadBtnUI();
      };
      window.speechSynthesis.speak(utter);
      updateReadBtnUI();
      if (!skipCaption && state.visualCaptions) pushCaption(clean.slice(0, 140), 'TTS');
    } catch { /* ignore */ }
  }

  function updateReadBtnUI() {
    const readBtn = document.getElementById('a11y-read-page-btn');
    if (!readBtn) return;
    readBtn.classList.toggle('is-speaking', isSpeaking);
    const sp = readBtn.querySelector('span');
    if (sp) sp.textContent = isSpeaking ? t('a11yStopReading') : t('a11yReadPage');
  }

  function readMainPage() {
    if (isSpeaking) {
      stopSpeaking();
      return;
    }
    const main = document.querySelector('main');
    if (!main) return;
    const chunks = [];
    main.querySelectorAll('h1, h2, h3, p').forEach((el) => {
      if (el.offsetParent === null) return;
      const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt.length > 2) chunks.push(txt);
    });
    const fullText = chunks.slice(0, 18).join('. ');
    if (fullText) speakText(fullText);
  }

  // Click/Focus-to-Read listener (deduped so pointer click never double-speaks!)
  document.addEventListener('click', (e) => {
    if (!state.clickToRead) return;
    if (e.target.closest('#gamma-a11y-panel, #gamma-a11y-fab')) return;
    const readable = e.target.closest('h1, h2, h3, h4, p, li, button, a, .pillar-card, .compact-game-card, .roadmap-callout');
    if (!readable) return;
    const label = readable.getAttribute('aria-label') || readable.textContent || '';
    const trimmed = label.replace(/\s+/g, ' ').trim().slice(0, 260);
    if (trimmed) speakText(trimmed, readable);
  }, true);

  document.addEventListener('focusin', (e) => {
    if (!state.clickToRead) return;
    // Skip mouse-triggered focusin so click handles it cleanly without stuttering
    if (performance.now() - lastPointerDownAt < 350) return;
    const el = e.target;
    if (!el || el === document.querySelector('main') || el.closest?.('#gamma-a11y-panel')) return;
    const label = el.getAttribute?.('aria-label') || el.textContent || el.getAttribute?.('placeholder') || '';
    const trimmed = label.replace(/\s+/g, ' ').trim().slice(0, 160);
    if (trimmed) speakText(trimmed, el);
  });

  /* ========================================================================
     Reading Guide Pointer Tracking & Hands-Free Dwell Click (1.2s)
     ======================================================================== */
  const DWELL_MS = 1200;
  const DWELL_CIRC = 113.1;
  const DWELL_SELECTOR = 'label.drawer-notif-row, a[href], button:not([disabled]), select, input[type="checkbox"], input[type="radio"], [role="button"], [role="menuitem"], .faq-question';
  const DWELL_TEXT_INPUT = 'input[type="text"], input[type="email"], input[type="password"], input[type="search"], textarea';

  let dwellTarget = null;
  let dwellStart = 0;
  let dwellRaf = null;
  let dwellLastClicked = null;
  let dwellCooldownUntil = 0;
  let pointerX = 0;
  let pointerY = 0;

  function resolveDwellTarget(node) {
    if (!node?.closest) return null;
    const rowLabel = node.closest('label.drawer-notif-row');
    if (rowLabel) return rowLabel;
    const txtIn = node.closest(DWELL_TEXT_INPUT);
    if (txtIn && document.activeElement !== txtIn) return txtIn;
    return node.closest(DWELL_SELECTOR);
  }

  function cancelDwell() {
    dwellTarget = null;
    if (dwellRaf) {
      cancelAnimationFrame(dwellRaf);
      dwellRaf = null;
    }
    const ring = document.getElementById('gamma-dwell-ring');
    const fg = document.getElementById('a11y-dwell-fg');
    ring?.classList.remove('is-active');
    if (fg) fg.style.strokeDashoffset = String(DWELL_CIRC);
  }

  function dwellTick(now) {
    if (!state.dwellClick || !dwellTarget || !document.contains(dwellTarget)) {
      cancelDwell();
      return;
    }
    const ring = document.getElementById('gamma-dwell-ring');
    const fg = document.getElementById('a11y-dwell-fg');
    const p = Math.min(1, (now - dwellStart) / DWELL_MS);
    if (ring && fg) {
      ring.style.left = `${pointerX}px`;
      ring.style.top = `${pointerY}px`;
      ring.classList.add('is-active');
      fg.style.strokeDashoffset = String((DWELL_CIRC * (1 - p)).toFixed(2));
    }
    if (p >= 1) {
      const targetToClick = dwellTarget;
      dwellLastClicked = targetToClick;
      dwellCooldownUntil = performance.now() + 1000;
      cancelDwell();
      try {
        if (targetToClick.matches?.(DWELL_TEXT_INPUT)) targetToClick.focus();
        else targetToClick.click();
      } catch { /* ignore */ }
      return;
    }
    dwellRaf = requestAnimationFrame(dwellTick);
  }

  document.addEventListener('pointermove', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;

    if (state.readingGuide) {
      const guide = document.getElementById('gamma-reading-guide');
      if (guide) guide.style.top = `${e.clientY}px`;
    }

    if (!state.dwellClick) {
      if (dwellTarget) cancelDwell();
      return;
    }

    const hit = resolveDwellTarget(e.target);
    if (!hit) {
      cancelDwell();
      return;
    }
    if (hit === dwellLastClicked && performance.now() < dwellCooldownUntil) {
      return;
    }
    if (hit !== dwellTarget) {
      dwellTarget = hit;
      dwellStart = performance.now();
      if (!dwellRaf) dwellRaf = requestAnimationFrame(dwellTick);
    }
  }, { passive: true });

  document.addEventListener('pointerleave', cancelDwell);

  /* ========================================================================
     Icons
     ======================================================================== */
  const a11yUniversalSvg = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="4.5" r="2"></circle>
      <path d="M5 9.5l7 1.5 7-1.5"></path>
      <path d="M12 11v5"></path>
      <path d="M8.5 21l3.5-5 3.5 5"></path>
    </svg>
  `;

  const eyeSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  `;

  const colorDropSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
    </svg>
  `;

  const handSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 11V6a2 2 0 0 0-4 0v4"></path>
      <path d="M14 10V4a2 2 0 0 0-4 0v6"></path>
      <path d="M10 10.5V6a2 2 0 0 0-4 0v8"></path>
      <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2a8 8 0 0 1-6.4-3.2L3.8 16a2 2 0 1 1 3.1-2.5L8 15"></path>
    </svg>
  `;

  const earSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"></path>
      <path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"></path>
    </svg>
  `;

  const speakerSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
    </svg>
  `;

  const accChevronSvg = `
    <svg class="drawer-acc-chevron" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  /* ========================================================================
     UI Render & Event Binding
     ======================================================================== */
  function openPanel() {
    window.GAMMA_NAV?.closeDrawer?.();
    window.GAMMA_NAV?.closeLangMenu?.();
    window.GAMMA_NAV?.closeNotifMenu?.();
    window.GAMMA_NAV?.closeAccountMenu?.();
    panelOpen = true;
    document.getElementById('gamma-a11y-panel')?.classList.add('is-open');
    document.getElementById('gamma-a11y-panel')?.setAttribute('aria-hidden', 'false');
    document.getElementById('gamma-a11y-backdrop')?.classList.add('is-open');
    document.getElementById('gamma-a11y-backdrop')?.setAttribute('aria-hidden', 'false');
    document.getElementById('gamma-a11y-fab')?.classList.add('is-open');
    document.getElementById('gamma-a11y-fab')?.setAttribute('aria-expanded', 'true');
  }

  function closePanel() {
    panelOpen = false;
    document.getElementById('gamma-a11y-panel')?.classList.remove('is-open');
    document.getElementById('gamma-a11y-panel')?.setAttribute('aria-hidden', 'true');
    document.getElementById('gamma-a11y-backdrop')?.classList.remove('is-open');
    document.getElementById('gamma-a11y-backdrop')?.setAttribute('aria-hidden', 'true');
    document.getElementById('gamma-a11y-fab')?.classList.remove('is-open');
    document.getElementById('gamma-a11y-fab')?.setAttribute('aria-expanded', 'false');
  }

  function renderUI() {
    injectSvgFilters();
    ensureHelperNodes();

    const prevScrollTop = document.querySelector('#gamma-a11y-panel .a11y-scroll')?.scrollTop || 0;

    const skip = document.getElementById('gamma-skip-link');
    if (skip) skip.textContent = t('a11ySkipContent');

    let mount = document.getElementById('gamma-a11y-mount');
    if (!mount) {
      mount = document.createElement('div');
      mount.id = 'gamma-a11y-mount';
      document.body.appendChild(mount);
    }

    const activeCnt = countActive();
    const visionCnt = (state.textScale !== 100 ? 1 : 0) + (state.highContrast ? 1 : 0) + (state.readableSpacing ? 1 : 0) + (state.readingGuide ? 1 : 0) + (state.clickToRead ? 1 : 0);
    const cvdCnt = (state.cvdMode !== 'none' ? 1 : 0) + (state.cvdShapes ? 1 : 0);
    const motorCnt = (state.largeTargets ? 1 : 0) + (state.reduceMotion ? 1 : 0) + (state.strongFocus ? 1 : 0) + (state.largeCursor ? 1 : 0) + (state.dwellClick ? 1 : 0);
    const hearingCnt = (state.visualCaptions ? 1 : 0) + (state.visualFlash ? 1 : 0) + (state.longAlerts ? 1 : 0);

    mount.innerHTML = `
      <button
        type="button"
        class="a11y-fab ${panelOpen ? 'is-open' : ''} ${activeCnt > 0 ? 'has-active' : ''}"
        id="gamma-a11y-fab"
        aria-label="${t('a11yTitle')} (Alt+A)"
        aria-expanded="${panelOpen}"
        aria-controls="gamma-a11y-panel"
        title="${t('a11yTitle')} (Alt+A)"
      >
        <span class="a11y-fab-icon">${a11yUniversalSvg}</span>
        <span class="a11y-fab-label">${t('a11yLabel')}</span>
        <span class="a11y-fab-badge" id="a11y-fab-badge" ${activeCnt === 0 ? 'hidden' : ''}>${activeCnt}</span>
      </button>

      <div class="a11y-backdrop ${panelOpen ? 'is-open' : ''}" id="gamma-a11y-backdrop" aria-hidden="${!panelOpen}"></div>

      <aside
        class="a11y-panel ${panelOpen ? 'is-open' : ''}"
        id="gamma-a11y-panel"
        role="dialog"
        aria-modal="false"
        aria-label="${t('a11yTitle')}"
        aria-hidden="${!panelOpen}"
      >
        <div class="a11y-head">
          <div class="a11y-head-left">
            <span class="a11y-fab-icon">${a11yUniversalSvg}</span>
            <span class="a11y-head-title">${t('a11yTitle')}</span>
          </div>
          <div class="a11y-head-actions">
            <button type="button" class="a11y-reset-btn" id="a11y-reset-btn" ${activeCnt === 0 ? 'disabled' : ''}>${t('a11yReset')}</button>
            <button type="button" class="modal-close" id="a11y-close-btn" aria-label="Kapat">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        </div>

        <div class="a11y-scroll">
          <div class="a11y-section-label">${t('a11yQuickProfiles')}</div>
          <div class="a11y-presets-grid">
            <button type="button" class="a11y-preset-btn ${isPresetActive('vision') ? 'active' : ''}" data-a11y-preset="vision" id="a11y-preset-vision">
              <span class="a11y-preset-ico">${eyeSvg}</span>
              <span class="a11y-preset-text">
                <strong>${t('a11yPresetVision')}</strong>
                <span>${t('a11yPresetVisionSub')}</span>
              </span>
            </button>
            <button type="button" class="a11y-preset-btn ${isPresetActive('cvd') ? 'active' : ''}" data-a11y-preset="cvd" id="a11y-preset-cvd">
              <span class="a11y-preset-ico">${colorDropSvg}</span>
              <span class="a11y-preset-text">
                <strong>${t('a11yPresetCvd')}</strong>
                <span>${t('a11yPresetCvdSub')}</span>
              </span>
            </button>
            <button type="button" class="a11y-preset-btn ${isPresetActive('motor') ? 'active' : ''}" data-a11y-preset="motor" id="a11y-preset-motor">
              <span class="a11y-preset-ico">${handSvg}</span>
              <span class="a11y-preset-text">
                <strong>${t('a11yPresetMotor')}</strong>
                <span>${t('a11yPresetMotorSub')}</span>
              </span>
            </button>
            <button type="button" class="a11y-preset-btn ${isPresetActive('hearing') ? 'active' : ''}" data-a11y-preset="hearing" id="a11y-preset-hearing">
              <span class="a11y-preset-ico">${earSvg}</span>
              <span class="a11y-preset-text">
                <strong>${t('a11yPresetHearing')}</strong>
                <span>${t('a11yPresetHearingSub')}</span>
              </span>
            </button>
          </div>

          <!-- 1. VISION -->
          <div class="drawer-acc-group ${accOpen.vision ? 'is-open' : ''}" data-a11y-group="vision">
            <button type="button" class="drawer-acc-trigger" id="a11y-acc-vision" data-a11y-acc="vision" aria-expanded="${accOpen.vision}">
              <span class="drawer-acc-left">
                <span class="drawer-acc-icon">${eyeSvg}</span>
                <span class="drawer-acc-title">${t('a11yCatVision')}</span>
              </span>
              <span class="drawer-acc-right">
                ${visionCnt > 0 ? `<span class="drawer-acc-pill is-active">${visionCnt}</span>` : ''}
                ${accChevronSvg}
              </span>
            </button>
            <div class="drawer-acc-panel">
              <div class="drawer-acc-inner">
                <div class="a11y-scale-block">
                  <div class="a11y-scale-head">
                    <span>${t('a11yTextSize')}</span>
                    <span class="a11y-scale-val">%${state.textScale}</span>
                  </div>
                  <div class="a11y-seg-row">
                    ${[100, 115, 130, 145]
                      .map((sc) => `<button type="button" class="a11y-seg-btn ${state.textScale === sc ? 'active' : ''}" data-a11y-scale="${sc}">%${sc}</button>`)
                      .join('')}
                  </div>
                </div>
                <div class="drawer-notif-list">
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yHighContrast')}</strong>
                      <span>${t('a11yHighContrastDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="highContrast" ${state.highContrast ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yReadableSpacing')}</strong>
                      <span>${t('a11yReadableSpacingDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="readableSpacing" ${state.readableSpacing ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yReadingGuide')}</strong>
                      <span>${t('a11yReadingGuideDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="readingGuide" ${state.readingGuide ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yClickToRead')}</strong>
                      <span>${t('a11yClickToReadDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="clickToRead" ${state.clickToRead ? 'checked' : ''} />
                  </label>
                </div>
                <button type="button" class="a11y-action-btn ${isSpeaking ? 'is-speaking' : ''}" id="a11y-read-page-btn">
                  ${speakerSvg}
                  <span>${isSpeaking ? t('a11yStopReading') : t('a11yReadPage')}</span>
                </button>
              </div>
            </div>
          </div>

          <!-- 2. COLOR VISION DEFICIENCY -->
          <div class="drawer-acc-group ${accOpen.cvd ? 'is-open' : ''}" data-a11y-group="cvd">
            <button type="button" class="drawer-acc-trigger" id="a11y-acc-cvd" data-a11y-acc="cvd" aria-expanded="${accOpen.cvd}">
              <span class="drawer-acc-left">
                <span class="drawer-acc-icon">${colorDropSvg}</span>
                <span class="drawer-acc-title">${t('a11yCatCvd')}</span>
              </span>
              <span class="drawer-acc-right">
                ${cvdCnt > 0 ? `<span class="drawer-acc-pill is-active">${cvdCnt}</span>` : ''}
                ${accChevronSvg}
              </span>
            </button>
            <div class="drawer-acc-panel">
              <div class="drawer-acc-inner">
                <div class="a11y-cvd-grid">
                  ${[
                    { id: 'none', name: t('a11yCvdNone'), desc: t('a11yCvdNoneSub') },
                    { id: 'protanopia', name: t('a11yCvdProtan'), desc: t('a11yCvdProtanSub') },
                    { id: 'deuteranopia', name: t('a11yCvdDeutan'), desc: t('a11yCvdDeutanSub') },
                    { id: 'tritanopia', name: t('a11yCvdTritan'), desc: t('a11yCvdTritanSub') },
                    { id: 'monochrome', name: t('a11yCvdMono'), desc: t('a11yCvdMonoSub') },
                  ]
                    .map(
                      (m) => `
                    <button type="button" class="a11y-cvd-btn ${state.cvdMode === m.id ? 'active' : ''}" data-a11y-cvd="${m.id}">
                      <strong>${m.name}</strong>
                      <span>${m.desc}</span>
                    </button>`
                    )
                    .join('')}
                </div>
                <div class="drawer-notif-list">
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yCvdShapes')}</strong>
                      <span>${t('a11yCvdShapesDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="cvdShapes" ${state.cvdShapes ? 'checked' : ''} />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 3. MOTOR & MOBILITY -->
          <div class="drawer-acc-group ${accOpen.motor ? 'is-open' : ''}" data-a11y-group="motor">
            <button type="button" class="drawer-acc-trigger" id="a11y-acc-motor" data-a11y-acc="motor" aria-expanded="${accOpen.motor}">
              <span class="drawer-acc-left">
                <span class="drawer-acc-icon">${handSvg}</span>
                <span class="drawer-acc-title">${t('a11yCatMotor')}</span>
              </span>
              <span class="drawer-acc-right">
                ${motorCnt > 0 ? `<span class="drawer-acc-pill is-active">${motorCnt}</span>` : ''}
                ${accChevronSvg}
              </span>
            </button>
            <div class="drawer-acc-panel">
              <div class="drawer-acc-inner">
                <div class="drawer-notif-list">
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yLargeTargets')}</strong>
                      <span>${t('a11yLargeTargetsDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="largeTargets" ${state.largeTargets ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yReduceMotion')}</strong>
                      <span>${t('a11yReduceMotionDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="reduceMotion" ${state.reduceMotion ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yStrongFocus')}</strong>
                      <span>${t('a11yStrongFocusDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="strongFocus" ${state.strongFocus ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yLargeCursor')}</strong>
                      <span>${t('a11yLargeCursorDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="largeCursor" ${state.largeCursor ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yDwellClick')}</strong>
                      <span>${t('a11yDwellClickDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="dwellClick" ${state.dwellClick ? 'checked' : ''} />
                  </label>
                </div>
              </div>
            </div>
          </div>

          <!-- 4. HEARING / DEAF & HARD OF HEARING -->
          <div class="drawer-acc-group ${accOpen.hearing ? 'is-open' : ''}" data-a11y-group="hearing">
            <button type="button" class="drawer-acc-trigger" id="a11y-acc-hearing" data-a11y-acc="hearing" aria-expanded="${accOpen.hearing}">
              <span class="drawer-acc-left">
                <span class="drawer-acc-icon">${earSvg}</span>
                <span class="drawer-acc-title">${t('a11yCatHearing')}</span>
              </span>
              <span class="drawer-acc-right">
                ${hearingCnt > 0 ? `<span class="drawer-acc-pill is-active">${hearingCnt}</span>` : ''}
                ${accChevronSvg}
              </span>
            </button>
            <div class="drawer-acc-panel">
              <div class="drawer-acc-inner">
                <div class="drawer-notif-list">
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yVisualCaptions')}</strong>
                      <span>${t('a11yVisualCaptionsDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="visualCaptions" ${state.visualCaptions ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yVisualFlash')}</strong>
                      <span>${t('a11yVisualFlashDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="visualFlash" ${state.visualFlash ? 'checked' : ''} />
                  </label>
                  <label class="drawer-notif-row">
                    <span class="drawer-notif-copy">
                      <strong>${t('a11yLongAlerts')}</strong>
                      <span>${t('a11yLongAlertsDesc')}</span>
                    </span>
                    <input type="checkbox" class="drawer-switch" data-a11y-toggle="longAlerts" ${state.longAlerts ? 'checked' : ''} />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="a11y-foot">
          <span>${t('a11yShortcutHint')}</span>
          <span>${activeCnt > 0 ? `${activeCnt} ${t('a11yActiveCount')}` : t('a11yAllDefault')}</span>
        </div>
      </aside>
    `;

    const nextScrollEl = document.querySelector('#gamma-a11y-panel .a11y-scroll');
    if (nextScrollEl && prevScrollTop > 0) {
      nextScrollEl.scrollTop = prevScrollTop;
    }

    bindEvents();
  }

  function applyAndRefresh(toastMsg) {
    saveState();
    applyAttributes();
    renderUI();
    if (toastMsg && window.showGammaToast) {
      window.showGammaToast(toastMsg);
    }
  }

  function bindEvents() {
    document.getElementById('gamma-a11y-fab')?.addEventListener('click', () => {
      if (panelOpen) closePanel();
      else openPanel();
    });

    const panel = document.getElementById('gamma-a11y-panel');
    if (!panel) return;

    panel.querySelector('#a11y-close-btn')?.addEventListener('click', closePanel);
    document.getElementById('gamma-a11y-backdrop')?.addEventListener('click', closePanel);

    panel.querySelector('#a11y-reset-btn')?.addEventListener('click', () => {
      stopSpeaking();
      cancelDwell();
      state = { ...DEFAULTS };
      document.getElementById('gamma-a11y-caption')?.classList.remove('is-visible');
      applyAndRefresh(t('a11yToastReset'));
    });

    // Quick Profiles (1-click toggleable presets)
    panel.querySelectorAll('button[data-a11y-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-a11y-preset');
        const already = isPresetActive(id);
        if (id === 'vision') {
          accOpen.vision = true;
          state.textScale = already ? 100 : 115;
          state.highContrast = !already;
          state.readableSpacing = !already;
          state.clickToRead = !already;
          if (already) stopSpeaking();
          applyAndRefresh(`${t('a11yPresetVision')}: ${already ? t('notifOff') : t('a11yEnabled')}`);
        } else if (id === 'cvd') {
          accOpen.cvd = true;
          state.cvdMode = already ? 'none' : 'deuteranopia';
          state.cvdShapes = !already;
          applyAndRefresh(`${t('a11yPresetCvd')}: ${already ? t('notifOff') : t('a11yCvdDeutan')}`);
        } else if (id === 'motor') {
          accOpen.motor = true;
          state.largeTargets = !already;
          state.reduceMotion = !already;
          state.strongFocus = !already;
          state.largeCursor = !already;
          applyAndRefresh(`${t('a11yPresetMotor')}: ${already ? t('notifOff') : t('a11yEnabled')}`);
        } else if (id === 'hearing') {
          accOpen.hearing = true;
          state.visualCaptions = !already;
          state.visualFlash = !already;
          state.longAlerts = !already;
          applyAndRefresh(`${t('a11yPresetHearing')}: ${already ? t('notifOff') : t('a11yEnabled')}`);
          if (!already) pushCaption(t('a11yCaptionWelcome'), 'CC');
          else document.getElementById('gamma-a11y-caption')?.classList.remove('is-visible');
        }
      });
    });

    // Collapsible category accordions
    panel.querySelectorAll('button[data-a11y-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-a11y-acc');
        if (!key) return;
        const next = !accOpen[key];
        accOpen[key] = next;
        const grp = btn.closest('.drawer-acc-group');
        grp?.classList.toggle('is-open', next);
        btn.setAttribute('aria-expanded', String(next));
      });
    });

    // Text scale buttons (scoped strictly to panel buttons!)
    panel.querySelectorAll('button[data-a11y-scale]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.getAttribute('data-a11y-scale') || '100', 10);
        state.textScale = val;
        applyAndRefresh(`${t('a11yTextSize')}: %${val}`);
      });
    });

    // Colorblind mode chips (scoped strictly to panel buttons!)
    panel.querySelectorAll('button[data-a11y-cvd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-a11y-cvd') || 'none';
        state.cvdMode = mode;
        state.cvdShapes = mode !== 'none';
        const label = btn.querySelector('strong')?.textContent || mode;
        applyAndRefresh(`${t('a11yCatCvd')}: ${label}`);
      });
    });

    // Individual toggle switches
    panel.querySelectorAll('input[data-a11y-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.getAttribute('data-a11y-toggle');
        if (!key) return;
        state[key] = chk.checked;
        if (key === 'clickToRead' && !chk.checked) stopSpeaking();
        if (key === 'dwellClick' && !chk.checked) cancelDwell();
        if (key === 'visualCaptions' && !chk.checked) {
          document.getElementById('gamma-a11y-caption')?.classList.remove('is-visible');
        }
        applyAndRefresh();
        if (key === 'visualCaptions' && chk.checked) {
          pushCaption(t('a11yCaptionWelcome'), 'CC');
        }
        if (key === 'visualFlash' && chk.checked) {
          triggerVisualFlash();
        }
      });
    });

    // Read Page Aloud button
    panel.querySelector('#a11y-read-page-btn')?.addEventListener('click', readMainPage);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && panelOpen) {
      closePanel();
    }
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      if (panelOpen) closePanel();
      else openPanel();
    }
  });

  // Apply persisted attributes immediately (before paint settles)
  applyAttributes();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderUI);
  } else {
    renderUI();
  }

  if (window.GAMMA_I18N) {
    window.GAMMA_I18N.onChange(renderUI);
  }

  window.GAMMA_A11Y = {
    open: openPanel,
    close: closePanel,
    getState: () => ({ ...state }),
    isReducedMotion: () => Boolean(state.reduceMotion),
    isCvdPaletteActive: () => state.cvdMode !== 'none',
    isCvdShapesActive: () => Boolean(state.cvdShapes),
    isCvdActive: () => state.cvdMode !== 'none' || Boolean(state.cvdShapes),
    getCvdMode: () => state.cvdMode,
    caption: pushCaption,
    flash: triggerVisualFlash,
    speak: speakText,
    stopSpeaking,
    onToast: (msg) => {
      if (state.visualCaptions) pushCaption(msg, t('a11yCcAlertTag'));
      if (state.visualFlash) triggerVisualFlash();
      if (state.clickToRead) speakText(msg, null, true);
      return state.longAlerts ? 6500 : 2800;
    },
    onChange: (fn) => listeners.add(fn),
  };
})();
