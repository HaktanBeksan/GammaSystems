/* ==========================================================================
   GammaSystems — Soft Scroll-Reveal, Download Hub, FAQ, Copy & Demo Form
   ========================================================================== */

(function () {
  const t = () => (window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k);

  /* 1. Ultra-Smooth Progressive Scroll Reveal (no abrupt popping) */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -12px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 2. Toast Feedback */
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
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2800);
  };

  /* 3. Copy-to-Clipboard Buttons (HTTPS + file:// fallback) */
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

  /* 4. FAQ Accordions */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item?.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(Boolean(isOpen)));
    });
  });

  /* 5. Support Demo Form */
  const supportForm = document.getElementById('gamma-support-form');
  if (supportForm) {
    supportForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.showGammaToast(t()('toastFormDemo'));
      supportForm.reset();
    });
  }

  /* 6. Compact Game Card Mobile Tap Support */
  document.querySelectorAll('.compact-game-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      card.classList.toggle('is-expanded');
    });
  });

  /* 7. Shared Download Modal & Native Direct APK Link Sync */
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
