/* ==========================================================================
   GammaGames (GG) — Standart Boydan Boya Reklam & Stüdyo Vitrin Motoru
   Destekler:
     1. Anasayfa Sol & Sağ Boydan Boya Skyscraper Sütunları ([data-ad-rail])
     2. Sayfa İçi Tam Genişlik Yatay Vitrin Şeridi ([data-ad-slot])
   Gerçek harici reklam tanımlıysa onu, yoksa oyun/stüdyo haber ve görsellerini
   sade, profesyonel ve erişilebilir şekilde döndürür.
   ========================================================================== */

(function () {
  if (!window.GAMMA_CONFIG?.adSlots) return;

  const rootPrefix = document.documentElement.dataset.root || './';
  const resolvePath = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : rootPrefix + p);
  const adCfg = window.GAMMA_CONFIG.adSlots;
  const t = (k) => (window.GAMMA_I18N ? window.GAMMA_I18N.t(k) : k);

  /* Tall editorial skyscraper poster artworks tailored to full-height side columns */
  function renderRailArtwork(slide) {
    if (slide.visual === 'bm-beta') {
      return `
        <div class="rail-art rail-art-bm">
          <div class="rail-art-glow"></div>
          <img src="${resolvePath(slide.iconPath)}" alt="Block Master" class="rail-art-icon" width="58" height="58" />
          <div class="rail-art-bm-word" aria-hidden="true">
            <span>BLOCK</span>
            <span>MASTER</span>
          </div>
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
            <span style="background:#18C479"></span>
            <span class="empty"></span>
            <span style="background:#FF5E45"></span>
            <span style="background:#FBBF24"></span>
            <span style="background:#2563EB"></span>
            <span style="background:#38BDF8"></span>
            <span style="background:#FF5E45"></span>
            <span class="empty"></span>
          </div>
          <span class="rail-art-pill rail-pill-sky">BLAST &bull; FALL &bull; 1v1</span>
        </div>
      `;
    }
    if (slide.visual === 'bm-online') {
      return `
        <div class="rail-art rail-art-online" aria-hidden="true">
          <svg width="112" height="106" viewBox="0 0 112 106" fill="none">
            <circle cx="56" cy="53" r="40" stroke="#38BDF8" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="4 4"/>
            <path d="M26 70 C 42 26, 70 26, 86 70" stroke="#38BDF8" stroke-width="2.2" stroke-dasharray="4 4" stroke-linecap="round"/>
            <path d="M26 70 C 46 84, 66 84, 86 70" stroke="#18C479" stroke-width="1.8" stroke-opacity="0.75" stroke-linecap="round"/>
            <circle cx="26" cy="70" r="10" fill="#2563EB" stroke="#BAE6FD" stroke-width="1.8"/>
            <circle cx="56" cy="24" r="7" fill="#18C479" stroke="#D1FAE5" stroke-width="1.6"/>
            <circle cx="86" cy="70" r="10" fill="#FF5E45" stroke="#FED7AA" stroke-width="1.8"/>
          </svg>
          <span class="rail-art-pill rail-pill-emerald">ONLINE 1v1</span>
        </div>
      `;
    }
    if (slide.visual === 'gg-roadmap') {
      return `
        <div class="rail-art rail-art-studio" aria-hidden="true">
          <div class="rail-art-gg">GG</div>
          <div class="rail-art-vsteps">
            <span class="done"></span>
            <span class="vline"></span>
            <span class="active"></span>
            <span class="vline"></span>
            <span></span>
          </div>
          <span class="rail-art-pill rail-pill-neutral">GAMMAGAMES</span>
        </div>
      `;
    }
    if (slide.visual === 'gg-themes') {
      return `
        <div class="rail-art rail-art-themes" aria-hidden="true">
          <div class="rail-theme-stack">
            <span style="background:#F5F5F7"></span>
            <span style="background:#131518"></span>
            <span style="background:#E2F1F8"></span>
            <span style="background:#151026"></span>
            <span style="background:#F7E7DA"></span>
            <span style="background:#1D1814"></span>
            <span style="background:#F5E4EA"></span>
            <span style="background:#0F1B2E"></span>
          </div>
          <span class="rail-art-pill rail-pill-neutral">10 TEMA &bull; 11 DİL</span>
        </div>
      `;
    }
    return `
      <div class="rail-art rail-art-a11y" aria-hidden="true">
        <div class="rail-a11y-emblem">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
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
        <div class="${isRail ? 'ad-rail-inner' : 'promo-slot-card'}">
          <div class="ad-rail-top"><span class="ad-rail-kicker">${label}</span></div>
          <div class="external-ad-body">${adObj.html}</div>
        </div>
      `;
    }
    return `
      <a class="${isRail ? 'ad-rail-inner' : 'promo-slot-card'}" href="${adObj.href || '#'}" target="_blank" rel="noopener noreferrer sponsored">
        <div class="ad-rail-top"><span class="ad-rail-kicker">${label}</span></div>
        <div class="external-ad-body">
          ${adObj.imageUrl ? `<img src="${adObj.imageUrl}" alt="${adObj.alt || label}" class="external-ad-img" />` : ''}
        </div>
        ${adObj.title ? `<div class="ad-rail-title">${adObj.title}</div>` : ''}
      </a>
    `;
  }

  /* ========================================================================
     1. Full-Height Standard Left & Right Homepage Skyscraper Ad Columns
     ======================================================================== */
  const rails = Array.from(document.querySelectorAll('[data-ad-rail]'));
  rails.forEach((railEl) => {
    const side = railEl.getAttribute('data-ad-rail');
    const slotKey = side === 'right' ? 'home-right' : 'home-left';
    const hiddenClass = side === 'right' ? 'rail-right-hidden' : 'rail-left-hidden';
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
        document.documentElement.classList.add(hiddenClass);
        railEl.innerHTML = '';
        return;
      }
      railEl.classList.remove('is-dismissed');
      document.documentElement.classList.remove(hiddenClass);

      if (externalAd) {
        railEl.innerHTML = renderExternalAd(externalAd, true);
        return;
      }

      const slide = slides[idx % slides.length];
      const href = resolvePath(slide.href);
      const isAction = Boolean(slide.action);
      const chips = (slide.highlightKeys || []).map((k) => `<span class="ad-rail-chip">${t(k)}</span>`).join('');

      const transitionTarget =
        isAction || slide.externalDownload
          ? ''
          : slide.href.includes('block-master') && !slide.href.includes('#')
            ? 'data-card-transition="block-master"'
            : slide.href.includes('roadmap') && !slide.href.includes('#')
              ? 'data-card-transition="roadmap"'
              : '';

      railEl.innerHTML = `
        <div class="ad-rail-inner" data-rail-slide="${slide.id}">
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
            ${chips ? `<div class="ad-rail-highlights">${chips}</div>` : ''}
          </div>

          <div class="ad-rail-foot">
            ${
              isAction
                ? `<button type="button" class="ad-rail-cta-btn" data-rail-action="${slide.action}">${t(slide.ctaKey)} &rarr;</button>`
                : `<a
                    href="${href}"
                    ${transitionTarget}
                    ${slide.externalDownload ? `download="${slide.downloadName || 'BlockMaster-Beta.apk'}" rel="noopener noreferrer"` : ''}
                    class="ad-rail-cta-btn"
                  >${t(slide.ctaKey)} &rarr;</a>`
            }
            <div class="ad-rail-meta-row">
              <span class="ad-rail-brand-foot">GammaGames &bull; GG</span>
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
    if (side === 'right') {
      setTimeout(resetRailTimer, Math.round((adCfg.rotationIntervalMs || 7200) * 0.5));
    } else {
      resetRailTimer();
    }

    if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(renderRail);
  });

  /* ========================================================================
     2. Full-Bleed Horizontal Mid-Page Ad / Studio Showcase Band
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
