/* ==========================================================================
   GammaSystems — Rahatsız Etmeyen, Geleceğe Hazır Reklam / Stüdyo Vitrin Şeridi
   Aktif harici reklam yoksa site ile uyumlu oyun & stüdyo kartlarını yumuşakça döndürür.
   ========================================================================== */

(function () {
  const slots = Array.from(document.querySelectorAll('[data-ad-slot]'));
  if (!slots.length || !window.GAMMA_CONFIG?.adSlots) return;

  const rootPrefix = document.documentElement.dataset.root || './';
  const resolvePath = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : rootPrefix + p);

  const adCfg = window.GAMMA_CONFIG.adSlots;
  const slides = adCfg.houseSlides || [];
  if (!slides.length) return;

  slots.forEach((slotEl) => {
    let idx = 0;
    let paused = false;
    let timer = null;

    function render() {
      const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
      const slide = slides[idx % slides.length];
      const href = resolvePath(slide.href);

      const iconHtml = slide.iconPath
        ? `<img src="${resolvePath(slide.iconPath)}" alt="" class="promo-slot-icon" width="44" height="44" />`
        : `<span class="promo-slot-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" stroke-width="1.9"/>
              <path d="M8.2 8.2H15.8M8.2 8.2V15.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
              <circle cx="14.6" cy="14.6" r="2" fill="${slide.accent}"/>
            </svg>
           </span>`;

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
              ${slide.externalDownload ? 'download="BlockMaster-debug.2.apk" rel="noopener noreferrer"' : ''}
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
      timer = setInterval(() => {
        if (!paused) {
          idx = (idx + 1) % slides.length;
          render();
        }
      }, adCfg.rotationIntervalMs || 6500);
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
