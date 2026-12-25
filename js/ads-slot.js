/* ==========================================================================
   GammaGames (GG) — Geleceğe Hazır Reklam & Stüdyo Haber/Vitrin Motoru
   Destekler:
     1. Anasayfa Sol & Sağ Sabit Kenar Şeritleri ([data-ad-rail="left"|"right"])
     2. Sayfa İçi Yatay Vitrin Şeridi ([data-ad-slot="..."])
   Harici reklam tanımlıysa onu, yoksa oyun ve site haberlerini uyumlu özel
   görsellerle sakin ve profesyonel biçimde döndürür.
   ========================================================================== */

(function () {
  if (!window.GAMMA_CONFIG?.adSlots) return;

  const rootPrefix = document.documentElement.dataset.root || './';
  const resolvePath = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : rootPrefix + p);
  const adCfg = window.GAMMA_CONFIG.adSlots;
  const t = (k) => (window.GAMMA_I18N ? window.GAMMA_I18N.t(k) : k);

  /* Crisp curated mini-artwork headers for each house news/game card */
  function renderRailArtwork(slide) {
    if (slide.visual === 'bm-beta') {
      return `
        <div class="rail-art rail-art-bm">
          <div class="rail-art-glow"></div>
          <img src="${resolvePath(slide.iconPath)}" alt="Block Master" class="rail-art-icon" width="44" height="44" />
          <span class="rail-art-pill">BETA v1.1.1</span>
        </div>
      `;
    }
    if (slide.visual === 'bm-demo') {
      return `
        <div class="rail-art rail-art-demo" aria-hidden="true">
          <div class="rail-mini-grid">
            <span style="background:#FF5E45"></span>
            <span style="background:#FBBF24"></span>
            <span class="empty"></span>
            <span style="background:#38BDF8"></span>
            <span style="background:#FF5E45"></span>
            <span style="background:#18C479"></span>
            <span style="background:#18C479"></span>
            <span style="background:#2563EB"></span>
            <span class="empty"></span>
            <span style="background:#FBBF24"></span>
            <span style="background:#38BDF8"></span>
            <span style="background:#2563EB"></span>
          </div>
          <span class="rail-art-pill rail-pill-sky">BLAST &bull; FALL &bull; 1v1</span>
        </div>
      `;
    }
    if (slide.visual === 'bm-online') {
      return `
        <div class="rail-art rail-art-online" aria-hidden="true">
          <svg width="86" height="48" viewBox="0 0 86 48" fill="none">
            <path d="M18 30 C 32 10, 54 10, 68 30" stroke="#38BDF8" stroke-width="2" stroke-dasharray="3 3" stroke-linecap="round"/>
            <path d="M18 30 C 34 38, 52 38, 68 30" stroke="#18C479" stroke-width="1.6" stroke-opacity="0.7" stroke-linecap="round"/>
            <circle cx="18" cy="30" r="7" fill="#2563EB" stroke="#BAE6FD" stroke-width="1.6"/>
            <circle cx="43" cy="14" r="5" fill="#18C479" stroke="#D1FAE5" stroke-width="1.4"/>
            <circle cx="68" cy="30" r="7" fill="#FF5E45" stroke="#FED7AA" stroke-width="1.6"/>
          </svg>
          <span class="rail-art-pill rail-pill-emerald">ONLINE 1v1</span>
        </div>
      `;
    }
    if (slide.visual === 'gg-roadmap') {
      return `
        <div class="rail-art rail-art-studio" aria-hidden="true">
          <div class="rail-art-gg">GG</div>
          <div class="rail-art-steps">
            <span class="done"></span>
            <span class="line"></span>
            <span class="active"></span>
            <span class="line"></span>
            <span></span>
          </div>
        </div>
      `;
    }
    if (slide.visual === 'gg-themes') {
      return `
        <div class="rail-art rail-art-themes" aria-hidden="true">
          <div class="rail-orbs">
            <span style="background:#0071E3"></span>
            <span style="background:#0F766E"></span>
            <span style="background:#D95B26"></span>
            <span style="background:#C92A57"></span>
            <span style="background:#A78BFA"></span>
            <span style="background:#F59E0B"></span>
          </div>
          <span class="rail-art-pill rail-pill-neutral">10+ TEMA &bull; 11 DİL</span>
        </div>
      `;
    }
    return `
      <div class="rail-art rail-art-a11y" aria-hidden="true">
        <div class="rail-a11y-emblem">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="4.5" r="2"></circle>
            <path d="M5 9.5l7 1.5 7-1.5"></path>
            <path d="M12 11v5"></path>
            <path d="M8.5 21l3.5-5 3.5 5"></path>
          </svg>
        </div>
        <span class="rail-art-pill rail-pill-neutral">ALT + A</span>
      </div>
    `;
  }

  function renderExternalAd(adObj, isRail) {
    const label = adObj.label || t('adBadge');
    if (adObj.html) {
      return `
        <div class="${isRail ? 'ad-rail-card' : 'promo-slot-card'}">
          <div class="ad-rail-top"><span class="promo-slot-badge">${label}</span></div>
          <div class="external-ad-body">${adObj.html}</div>
        </div>
      `;
    }
    return `
      <a class="${isRail ? 'ad-rail-card' : 'promo-slot-card'}" href="${adObj.href || '#'}" target="_blank" rel="noopener noreferrer sponsored">
        <div class="ad-rail-top"><span class="promo-slot-badge">${label}</span></div>
        ${adObj.imageUrl ? `<img src="${adObj.imageUrl}" alt="${adObj.alt || label}" class="external-ad-img" />` : ''}
        ${adObj.title ? `<div class="ad-rail-title">${adObj.title}</div>` : ''}
      </a>
    `;
  }

  /* ========================================================================
     1. Left & Right Minimal Homepage Side Rails
     ======================================================================== */
  const rails = Array.from(document.querySelectorAll('[data-ad-rail]'));
  rails.forEach((railEl) => {
    const side = railEl.getAttribute('data-ad-rail');
    const slotKey = side === 'right' ? 'home-right' : 'home-left';
    const slides = side === 'right' ? (adCfg.rightRailSlides || []) : (adCfg.leftRailSlides || []);
    const externalAd = adCfg.adNetworkEnabled ? adCfg.externalAds?.[slotKey] : null;
    if (!externalAd && !slides.length) return;

    let idx = 0;
    let paused = false;
    let dismissed = false;
    let timer = null;

    function renderRail() {
      if (dismissed) {
        railEl.classList.add('is-dismissed');
        railEl.innerHTML = '';
        return;
      }
      railEl.classList.remove('is-dismissed');

      if (externalAd) {
        railEl.innerHTML = renderExternalAd(externalAd, true);
        return;
      }

      const slide = slides[idx % slides.length];
      const href = resolvePath(slide.href);
      const isAction = Boolean(slide.action);

      const transitionTarget =
        isAction || slide.externalDownload
          ? ''
          : slide.href.includes('block-master') && !slide.href.includes('#')
            ? 'data-card-transition="block-master"'
            : slide.href.includes('roadmap') && !slide.href.includes('#')
              ? 'data-card-transition="roadmap"'
              : '';

      railEl.innerHTML = `
        <div class="ad-rail-card" data-rail-slide="${slide.id}">
          <div class="ad-rail-top">
            <span class="ad-rail-kicker">${t('adRailLabel')}</span>
            <button type="button" class="rail-dismiss-btn" aria-label="${t('adRailHide')}" title="${t('adRailHide')}">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          ${renderRailArtwork(slide)}

          <div class="ad-rail-body">
            <div class="ad-rail-tag" style="color:${slide.accent}">${t(slide.badgeKey)}</div>
            <div class="ad-rail-title">${t(slide.titleKey)}</div>
            <p class="ad-rail-desc">${t(slide.descKey)}</p>
          </div>

          <div class="ad-rail-foot">
            ${
              isAction
                ? `<button type="button" class="ad-rail-cta" data-rail-action="${slide.action}">${t(slide.ctaKey)} &rarr;</button>`
                : `<a
                    href="${href}"
                    ${transitionTarget}
                    ${slide.externalDownload ? `download="${slide.downloadName || 'BlockMaster-Beta.apk'}" rel="noopener noreferrer"` : ''}
                    class="ad-rail-cta"
                  >${t(slide.ctaKey)} &rarr;</a>`
            }
            <div class="ad-rail-dots" role="tablist" aria-label="${t('adRailLabel')}">
              ${slides
                .map(
                  (_, i) =>
                    `<button type="button" class="rail-dot ${i === idx ? 'active' : ''}" data-rail-idx="${i}" aria-label="Haber ${i + 1}"></button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      railEl.querySelector('.rail-dismiss-btn')?.addEventListener('click', () => {
        dismissed = true;
        if (timer) clearInterval(timer);
        renderRail();
      });

      railEl.querySelector('[data-rail-action]')?.addEventListener('click', (e) => {
        const act = e.currentTarget.getAttribute('data-rail-action');
        if (act === 'open-drawer') window.GAMMA_NAV?.openDrawer?.();
        if (act === 'open-a11y') window.GAMMA_A11Y?.open?.();
      });

      railEl.querySelectorAll('[data-rail-idx]').forEach((dot) => {
        dot.addEventListener('click', () => {
          idx = Number(dot.getAttribute('data-rail-idx')) || 0;
          renderRail();
          resetRailTimer();
        });
      });
    }

    function resetRailTimer() {
      if (timer) clearInterval(timer);
      if (externalAd || dismissed) return;
      const baseMs = adCfg.rotationIntervalMs || 7200;
      timer = setInterval(() => {
        if (paused || dismissed || window.GAMMA_A11Y?.isReducedMotion?.()) return;
        idx = (idx + 1) % slides.length;
        renderRail();
      }, baseMs);
    }

    railEl.addEventListener('mouseenter', () => { paused = true; });
    railEl.addEventListener('mouseleave', () => { paused = false; });
    railEl.addEventListener('focusin', () => { paused = true; });
    railEl.addEventListener('focusout', () => { paused = false; });

    renderRail();
    // Stagger right rail so left and right never change simultaneously
    if (side === 'right') {
      setTimeout(resetRailTimer, Math.round((adCfg.rotationIntervalMs || 7200) * 0.5));
    } else {
      resetRailTimer();
    }

    if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(renderRail);
  });

  /* ========================================================================
     2. Inline Horizontal Ad / Studio Showcase Strip (Responsive Fallback + Mid)
     ======================================================================== */
  const slots = Array.from(document.querySelectorAll('[data-ad-slot]'));
  const slides = adCfg.houseSlides || [];

  slots.forEach((slotEl) => {
    const slotKey = slotEl.getAttribute('data-ad-slot') || 'home-mid';
    const externalAd = adCfg.adNetworkEnabled ? adCfg.externalAds?.[slotKey] : null;
    if (!externalAd && !slides.length) return;

    let idx = 0;
    let paused = false;
    let timer = null;

    function render() {
      if (externalAd) {
        slotEl.innerHTML = renderExternalAd(externalAd, false);
        return;
      }

      const slide = slides[idx % slides.length];
      const href = resolvePath(slide.href);

      const iconHtml = slide.iconPath
        ? `<img src="${resolvePath(slide.iconPath)}" alt="" class="promo-slot-icon" width="44" height="44" />`
        : `<span class="promo-slot-mark" aria-hidden="true">
            <span class="gg-monogram-sm">GG</span>
           </span>`;

      const transitionTarget = slide.externalDownload
        ? ''
        : slide.href.includes('block-master') && !slide.href.includes('#')
          ? 'data-card-transition="block-master"'
          : slide.href.includes('roadmap') && !slide.href.includes('#')
            ? 'data-card-transition="roadmap"'
            : '';

      slotEl.innerHTML = `
        <div class="promo-slot-card">
          <div class="promo-slot-left">
            ${iconHtml}
            <div class="promo-slot-copy">
              <div class="promo-slot-meta">
                <span class="promo-slot-badge">${t('adBadge')}</span>
                <span class="promo-slot-subtag" style="color:${slide.accent}">${t(slide.badgeKey)}</span>
              </div>
              <div class="promo-slot-title">${t(slide.titleKey)}</div>
              <div class="promo-slot-desc">${t(slide.descKey)}</div>
            </div>
          </div>
          <div class="promo-slot-right">
            <a
              href="${href}"
              ${transitionTarget}
              ${slide.externalDownload ? `download="${slide.downloadName || 'BlockMaster-Beta.apk'}" rel="noopener noreferrer"` : ''}
              class="btn btn-secondary btn-sm promo-slot-cta"
            >${t(slide.ctaKey)}</a>
            <div class="promo-slot-dots" role="tablist" aria-label="Vitrin slaytları">
              ${slides
                .map(
                  (_, i) =>
                    `<button type="button" class="promo-dot ${i === idx ? 'active' : ''}" data-slide-idx="${i}" aria-label="Slayt ${i + 1}"></button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `;

      slotEl.querySelectorAll('[data-slide-idx]').forEach((dot) => {
        dot.addEventListener('click', () => {
          idx = Number(dot.getAttribute('data-slide-idx')) || 0;
          render();
          resetTimer();
        });
      });
    }

    function resetTimer() {
      if (timer) clearInterval(timer);
      if (externalAd) return;
      timer = setInterval(() => {
        if (paused || window.GAMMA_A11Y?.isReducedMotion?.()) return;
        idx = (idx + 1) % slides.length;
        render();
      }, adCfg.rotationIntervalMs || 7200);
    }

    slotEl.addEventListener('mouseenter', () => { paused = true; });
    slotEl.addEventListener('mouseleave', () => { paused = false; });

    render();
    resetTimer();

    if (window.GAMMA_I18N) {
      window.GAMMA_I18N.onChange(render);
    }
  });
})();
