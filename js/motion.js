/* ==========================================================================
   GammaGames (GG) — Silky Inertial Smooth Scroll, Large-Card Page Transitions,
   Scroll-Driven Full-Screen Intro Stage, Scroll-Reveal, Download Hub & Forms
   ========================================================================== */

(function () {
  const t = () => (window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k);
  const TRANSITION_STORAGE_KEY = 'gamma_card_transition';

  /* ========================================================================
     1. Silky Inertial Smooth Scroll (Mouse Wheel + Smooth Anchor Glide)
     ======================================================================== */
  const smoothScrollApi = (function initSmoothScroll() {
    document.documentElement.classList.add('has-smooth-scroll');

    let currentY = window.scrollY || 0;
    let targetY = currentY;
    let wheelRaf = null;
    let lastTs = 0;
    let progRaf = null;

    function maxScrollY() {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function getElementTargetY(el) {
      if (!el) return 0;
      const navH = 62;
      const rect = el.getBoundingClientRect();
      return Math.max(0, Math.min(maxScrollY(), rect.top + window.scrollY - navH));
    }

    function cancelProgrammatic() {
      if (progRaf) {
        cancelAnimationFrame(progRaf);
        progRaf = null;
      }
    }

    function stopWheelLoop() {
      if (wheelRaf) {
        cancelAnimationFrame(wheelRaf);
        wheelRaf = null;
      }
      lastTs = 0;
    }

    function syncFromWindow() {
      if (!wheelRaf && !progRaf) {
        currentY = window.scrollY || 0;
        targetY = currentY;
      }
    }

    function hasScrollableAncestor(startEl, deltaY) {
      let node = startEl;
      while (node && node !== document.body && node !== document.documentElement) {
        if (node.nodeType === 1) {
          const style = window.getComputedStyle(node);
          const ov = style.overflowY;
          if ((ov === 'auto' || ov === 'scroll' || ov === 'overlay') && node.scrollHeight > node.clientHeight + 2) {
            const atTop = node.scrollTop <= 0;
            const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
            if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) {
              return true;
            }
          }
        }
        node = node.parentNode;
      }
      return false;
    }

    function wheelTick(now) {
      if (!lastTs) lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      // Frame-rate independent exponential silky damping (responsive & smooth)
      const alpha = 1 - Math.exp(-6.6 * dt);
      currentY += (targetY - currentY) * alpha;

      if (Math.abs(targetY - currentY) < 0.35) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        stopWheelLoop();
        return;
      }

      window.scrollTo(0, currentY);
      wheelRaf = requestAnimationFrame(wheelTick);
    }

    window.addEventListener(
      'wheel',
      (e) => {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
        if (window.GAMMA_A11Y?.isReducedMotion?.()) return;
        if (document.documentElement.classList.contains('is-card-exiting')) return;
        if (document.querySelector('.modal-overlay.is-open, .settings-drawer.is-open, .a11y-panel.is-open')) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) return;

        let raw = e.deltaY;
        if (e.deltaMode === 1) raw *= 36;
        else if (e.deltaMode === 2) raw *= window.innerHeight * 0.85;

        if (hasScrollableAncestor(e.target, raw)) return;

        e.preventDefault();
        cancelProgrammatic();

        if (!wheelRaf) {
          currentY = window.scrollY || 0;
          targetY = currentY;
        }

        // Clamp extreme wheel spikes so rapid mouse ticks glide gently
        const clamped = Math.max(-220, Math.min(220, raw));
        targetY = Math.max(0, Math.min(maxScrollY(), targetY + clamped * 1.12));

        if (!wheelRaf) {
          lastTs = 0;
          wheelRaf = requestAnimationFrame(wheelTick);
        }
      },
      { passive: false }
    );

    window.addEventListener('scroll', syncFromWindow, { passive: true });
    window.addEventListener('touchstart', () => {
      cancelProgrammatic();
      stopWheelLoop();
    }, { passive: true });
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        cancelProgrammatic();
        stopWheelLoop();
      }
    }, { passive: true });

    function scrollTo(target, durationMs = 740) {
      cancelProgrammatic();
      stopWheelLoop();

      const destY = typeof target === 'number'
        ? Math.max(0, Math.min(maxScrollY(), target))
        : getElementTargetY(target);

      if (window.GAMMA_A11Y?.isReducedMotion?.()) {
        currentY = targetY = destY;
        window.scrollTo(0, destY);
        return;
      }

      const startY = window.scrollY || 0;
      const dist = destY - startY;
      if (Math.abs(dist) < 2) {
        currentY = targetY = destY;
        return;
      }

      const startTime = performance.now();
      function step(now) {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / durationMs);
        // Silky cubic ease-in-out glide
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const nextY = startY + dist * eased;
        currentY = targetY = nextY;
        window.scrollTo(0, nextY);
        if (p < 1) {
          progRaf = requestAnimationFrame(step);
        } else {
          progRaf = null;
        }
      }
      progRaf = requestAnimationFrame(step);
    }

    // Intercept same-page hash links for silky anchor gliding
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link || link.hasAttribute('data-card-transition')) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const targetEl = document.querySelector(hash);
      if (!targetEl) return;
      e.preventDefault();
      scrollTo(targetEl, 720);
      if (history.replaceState) {
        try { history.replaceState(null, '', hash); } catch { /* ignore */ }
      }
    });

    return { scrollTo, sync: syncFromWindow };
  })();

  window.GAMMA_SCROLL = smoothScrollApi;

  /* ========================================================================
     1b. Top Scroll Progress Hairline & Floating Back-to-Top Pill
     ======================================================================== */
  (function initScrollChrome() {
    let backBtn = document.getElementById('gamma-back-top');
    if (!backBtn) {
      backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.id = 'gamma-back-top';
      backBtn.className = 'back-top-btn';
      backBtn.setAttribute('aria-label', t()('backToTopLabel'));
      backBtn.setAttribute('title', t()('backToTopLabel'));
      backBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 15l-6-6-6 6"/>
        </svg>
      `;
      document.body.appendChild(backBtn);
      backBtn.addEventListener('click', () => {
        smoothScrollApi.scrollTo(0, 720);
      });
    }

    function syncBackBtnLabel() {
      const lbl = t()('backToTopLabel');
      backBtn.setAttribute('aria-label', lbl);
      backBtn.setAttribute('title', lbl);
    }
    if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(syncBackBtnLabel);

    function updateScrollChrome() {
      const doc = document.documentElement;
      const maxY = Math.max(1, doc.scrollHeight - window.innerHeight);
      const y = window.scrollY || 0;
      const ratio = Math.max(0, Math.min(1, y / maxY));
      const fill = document.getElementById('scroll-progress-fill');
      if (fill) fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      backBtn.classList.toggle('is-visible', y > 460);
    }

    updateScrollChrome();
    window.addEventListener('scroll', updateScrollChrome, { passive: true });
    window.addEventListener('resize', updateScrollChrome, { passive: true });
  })();

  /* ========================================================================
     2. Large-Card Full-Screen Portal Transitions (Main/Card Boxes Only!)
        Strictly excludes top navigation bar tabs & dropdowns.
     ======================================================================== */
  (function initCardTransitions() {
    let isTransitioning = false;
    const rootPrefix = document.documentElement.dataset.root || './';
    const canHoverDesktop = () =>
      window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function clearPortalArtifacts() {
      isTransitioning = false;
      document.documentElement.classList.remove('is-card-exiting');
      const existing = document.getElementById('gamma-card-portal');
      if (existing) existing.remove();
    }

    window.addEventListener('pageshow', clearPortalArtifacts);

    function buildPortalInner(targetType) {
      const tr = t();
      if (targetType === 'block-master') {
        return `
          <div class="portal-inner">
            <img src="${rootPrefix}assets/images/block-master-icon.png" alt="Block Master" class="portal-bm-icon" width="78" height="78" />
            <div class="portal-bm-wordmark">
              <span class="bm-word-a">BLOCK</span>
              <span class="bm-word-b">MASTER</span>
            </div>
            <div class="portal-bm-sub">${tr('bmPageSub')} &bull; ${tr('bmStage')}</div>
          </div>
        `;
      }
      return `
        <div class="portal-inner">
          <div class="portal-roadmap-eyebrow">GammaGames &bull; GG</div>
          <div class="portal-roadmap-title">${tr('navNextSteps')}</div>
          <div class="portal-roadmap-sub">${tr('roadmapTitle')}</div>
        </div>
      `;
    }

    function buildIntroHref(href, targetType) {
      if (!href || href.includes('#')) return href;
      const sep = href.includes('?') ? '&' : '?';
      return `${href}${sep}intro=${encodeURIComponent(targetType)}`;
    }

    function launchCardTransition(sourceCard, targetType, href) {
      if (!href) return;
      if (isTransitioning || window.GAMMA_A11Y?.isReducedMotion?.()) {
        window.location.href = href;
        return;
      }

      isTransitioning = true;
      const rect = sourceCard
        ? sourceCard.getBoundingClientRect()
        : { top: window.innerHeight * 0.35, left: window.innerWidth * 0.2, width: window.innerWidth * 0.6, height: 180 };
      const computedRadius = sourceCard ? window.getComputedStyle(sourceCard).borderRadius || '22px' : '22px';

      const portal = document.createElement('div');
      portal.id = 'gamma-card-portal';
      portal.className = `gamma-card-portal ${targetType === 'block-master' ? 'portal-bm' : 'portal-roadmap'}`;
      portal.setAttribute('aria-hidden', 'true');
      portal.style.top = `${rect.top}px`;
      portal.style.left = `${rect.left}px`;
      portal.style.width = `${rect.width}px`;
      portal.style.height = `${rect.height}px`;
      portal.style.borderRadius = computedRadius;
      portal.innerHTML = buildPortalInner(targetType);

      document.body.appendChild(portal);
      document.documentElement.classList.add('is-card-exiting');

      // Persist transition handoff in BOTH sessionStorage and URL query (?intro=...) for https:// AND local file://
      try {
        sessionStorage.setItem(
          TRANSITION_STORAGE_KEY,
          JSON.stringify({ target: targetType, ts: Date.now() })
        );
      } catch { /* ignore */ }

      const destHref = buildIntroHref(href, targetType);

      // Force layout before expanding to full screen
      void portal.offsetWidth;

      requestAnimationFrame(() => {
        portal.classList.add('is-fullscreen');
      });

      setTimeout(() => {
        window.location.href = destHref;
      }, 660);
    }

    document.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      // Never intercept links inside top header, mega-dropdown, drawer, or footer
      if (e.target.closest('.site-header, .nav-curtain, .settings-drawer, .site-footer')) return;

      // Case A: Explicit large-card transition link
      const transLink = e.target.closest('a[data-card-transition]');
      if (transLink) {
        const targetType = transLink.getAttribute('data-card-transition');
        const href = transLink.getAttribute('href');
        if (targetType && href && !href.startsWith('#')) {
          e.preventDefault();
          const card = transLink.closest('.compact-game-card, .roadmap-callout, .promo-slot-card, .empty-state-card') || transLink;
          launchCardTransition(card, targetType, href);
          return;
        }
      }

      // Case B: Clicking the Block Master compact card directly
      const bmCard = e.target.closest('.compact-game-card');
      if (bmCard && !e.target.closest('a, button')) {
        const openLink = bmCard.querySelector('a[data-card-transition="block-master"]');
        if (canHoverDesktop()) {
          if (openLink) {
            e.preventDefault();
            launchCardTransition(bmCard, 'block-master', openLink.getAttribute('href'));
          }
        } else {
          // On touch devices: first tap reveals details smoothly; second tap opens with full-screen transition
          if (!bmCard.classList.contains('is-expanded')) {
            bmCard.classList.add('is-expanded');
          } else if (openLink) {
            e.preventDefault();
            launchCardTransition(bmCard, 'block-master', openLink.getAttribute('href'));
          }
        }
        return;
      }

      // Case C: Clicking anywhere on the Roadmap callout card
      const roadmapCard = e.target.closest('.roadmap-callout');
      if (roadmapCard && !e.target.closest('a, button')) {
        const link = roadmapCard.querySelector('a[data-card-transition="roadmap"]');
        if (link) {
          e.preventDefault();
          launchCardTransition(roadmapCard, 'roadmap', link.getAttribute('href'));
        }
      }
    });

    // Keyboard Enter support for large interactive cards
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      if (e.target.matches('.compact-game-card')) {
        const openLink = e.target.querySelector('a[data-card-transition="block-master"]');
        if (openLink) {
          e.preventDefault();
          launchCardTransition(e.target, 'block-master', openLink.getAttribute('href'));
        }
      } else if (e.target.matches('.roadmap-callout')) {
        const link = e.target.querySelector('a[data-card-transition="roadmap"]');
        if (link) {
          e.preventDefault();
          launchCardTransition(e.target, 'roadmap', link.getAttribute('href'));
        }
      }
    });
  })();

  /* ========================================================================
     3. Scroll-Driven Full-Screen Page Intro Stage (Destination Arrival)
        Shows full-screen themed title first; scrolling down reveals page info.
     ======================================================================== */
  (function initPageIntroStage() {
    const html = document.documentElement;
    const stage = document.getElementById('page-intro-stage');
    if (!stage || !html.classList.contains('has-card-intro')) return;

    // Consume one-shot transition flags so manual reloads later open normally
    try {
      sessionStorage.removeItem(TRANSITION_STORAGE_KEY);
    } catch { /* ignore */ }
    if (window.location.search.includes('intro=') && history.replaceState) {
      try {
        const cleanUrl = window.location.pathname + window.location.hash;
        history.replaceState(null, '', cleanUrl);
      } catch { /* ignore on strict file:// */ }
    }

    // Ensure arrival begins cleanly at the very top of the full-screen cover
    if (window.scrollY > 2) {
      window.scrollTo(0, 0);
      smoothScrollApi.sync();
    }

    const scrollCueBtn = document.getElementById('page-intro-scroll-btn');

    function updateIntroProgress() {
      const stageH = stage.offsetHeight || window.innerHeight;
      const y = window.scrollY || 0;
      const fadeSpan = Math.max(220, stageH * 0.62);
      const p = Math.max(0, Math.min(1, y / fadeSpan));

      // Content softly illuminates as user scrolls down out of the full-screen cover
      const revStart = stageH * 0.08;
      const revSpan = Math.max(200, stageH * 0.54);
      const rev = Math.max(0, Math.min(1, (y - revStart) / revSpan));

      html.style.setProperty('--intro-p', p.toFixed(4));
      html.style.setProperty('--intro-reveal', rev.toFixed(4));
      html.classList.toggle('intro-scrolled', y > 24);
      html.classList.toggle('intro-done', rev >= 0.995);
    }

    updateIntroProgress();
    window.addEventListener('scroll', updateIntroProgress, { passive: true });
    window.addEventListener('resize', updateIntroProgress, { passive: true });

    scrollCueBtn?.addEventListener('click', () => {
      const targetY = Math.max(0, stage.offsetHeight - 54);
      smoothScrollApi.scrollTo(targetY, 780);
    });
  })();

  /* ========================================================================
     4. Ultra-Smooth Progressive Scroll Reveal (no abrupt popping)
     ======================================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.classList.add('is-visible');
            // Clear entrance delay once visible so hover transitions respond with zero lag
            setTimeout(() => target.classList.add('is-revealed-done'), 820);
            io.unobserve(target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 90px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => {
      el.classList.add('is-visible', 'is-revealed-done');
    });
  }

  /* ========================================================================
     5. Toast Feedback
     ======================================================================== */
  let toastTimer = null;
  window.showGammaToast = function (msg) {
    let el = document.getElementById('gamma-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'gamma-toast';
      el.className = 'toast-pill';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    const duration = window.GAMMA_A11Y?.onToast ? window.GAMMA_A11Y.onToast(msg) : 2800;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), duration);
  };

  /* ========================================================================
     6. Copy-to-Clipboard Buttons (HTTPS + file:// fallback)
     ======================================================================== */
  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy-text') || '';
      const prefix = t()('toastCopied');
      try {
        await navigator.clipboard.writeText(val);
        window.showGammaToast(`${prefix} ${val}`);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          window.showGammaToast(`${prefix} ${val}`);
        } catch {
          window.showGammaToast(val);
        }
        ta.remove();
      }
    });
  });

  /* ========================================================================
     7. FAQ Accordions
     ======================================================================== */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item?.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(Boolean(isOpen)));
    });
  });

  /* ========================================================================
     8. Support Demo Form
     ======================================================================== */
  const supportForm = document.getElementById('gamma-support-form');
  if (supportForm) {
    supportForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.showGammaToast(t()('toastFormDemo'));
      supportForm.reset();
    });
  }

  /* ========================================================================
     9. Shared Download Modal & Native Direct APK Link Sync
     ======================================================================== */
  const modal = document.getElementById('download-modal');
  const modalTitle = document.getElementById('dl-modal-title');
  const modalStatus = document.getElementById('dl-modal-status');
  const modalBody = document.getElementById('dl-modal-body');
  const modalCloseBtn = document.getElementById('dl-modal-close');

  function closeModal() {
    modal?.classList.remove('is-open');
    modal?.setAttribute('aria-hidden', 'true');
  }

  modalCloseBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  document.querySelectorAll('[data-download-key]').forEach((btn) => {
    const gameId = btn.getAttribute('data-game-id') || 'block-master';
    const dlKey = btn.getAttribute('data-download-key');
    const game = window.GAMMA_CONFIG?.games.find((g) => g.id === gameId);
    const entry = game?.downloads?.[dlKey];

    if (btn.tagName === 'A' && entry?.url && entry.url.trim() !== '') {
      btn.setAttribute('href', entry.url);
      if (entry.isDirectFile) btn.setAttribute('download', entry.downloadName || 'BlockMaster-Beta.apk');
    }

    btn.addEventListener('click', (e) => {
      if (!entry) return;
      const tr = t();

      if (entry.url && entry.url.trim() !== '') {
        if (entry.isDirectFile) {
          window.showGammaToast(`${game.name} ${tr('toastDownloading')}`);
          if (btn.tagName === 'A') return;
          const link = document.createElement('a');
          link.href = entry.url;
          link.rel = 'noopener noreferrer';
          link.setAttribute('download', entry.downloadName || 'BlockMaster-Beta.apk');
          document.body.appendChild(link);
          link.click();
          link.remove();
        } else {
          if (btn.tagName === 'A') return;
          window.open(entry.url, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      e.preventDefault();
      if (modal && modalTitle && modalStatus && modalBody) {
        modalTitle.textContent = `${game.name} — ${tr(entry.platformKey)}`;
        modalStatus.textContent = tr(entry.statusKey);
        modalBody.textContent = tr(entry.detailsKey);
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
      }
    });
  });
})();
