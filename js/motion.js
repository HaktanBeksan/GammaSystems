/* ==========================================================================
   GammaSystems Soft Scroll-Reveal, FAQ Accordion, Copy & Download Modal
   ========================================================================== */

(function () {
  /* 1. Scroll Reveal Observer */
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
      { threshold: 0.05, rootMargin: '0px 0px -10px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* 2. Toast Helper */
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
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2600);
  };

  /* 3. Copy-to-Clipboard Buttons (Demo Emails — works on both HTTPS and file://) */
  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy-text') || '';
      try {
        await navigator.clipboard.writeText(val);
        window.showGammaToast(`Kopyalandı: ${val}`);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = val;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          window.showGammaToast(`Kopyalandı: ${val}`);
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
      window.showGammaToast('Demo form kaydedildi — tam sürümde destek e-postasına iletilecek.');
      supportForm.reset();
    });
  }

  /* 6. Shared Download Modal Logic */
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

    // <a> bağlantısıysa href bilgisini site-config.js ile otomatik eşle
    if (btn.tagName === 'A' && entry?.url && entry.url.trim() !== '') {
      btn.setAttribute('href', entry.url);
      if (entry.isDirectFile) {
        btn.setAttribute('download', '');
      }
    }

    btn.addEventListener('click', (e) => {
      if (!entry) return;

      // Gerçek mağaza/dosya bağlantısı tanımlanmışsa doğrudan yönlendir veya indir
      if (entry.url && entry.url.trim() !== '') {
        if (entry.isDirectFile) {
          window.showGammaToast(`${game.name} indirme başlatılıyor...`);
          // Yerel <a> etiketi zaten doğrudan indirmeyi başlatır; çift indirmeyi önle
          if (btn.tagName === 'A') {
            return;
          }
          const link = document.createElement('a');
          link.href = entry.url;
          link.rel = 'noopener noreferrer';
          link.setAttribute('download', '');
          document.body.appendChild(link);
          link.click();
          link.remove();
        } else {
          if (btn.tagName === 'A') {
            return;
          }
          window.open(entry.url, '_blank', 'noopener,noreferrer');
        }
        return;
      }

      // Henüz canlı link girilmemişse şeffaf indirme bilgi modalını aç
      e.preventDefault();
      if (modal && modalTitle && modalStatus && modalBody) {
        modalTitle.textContent = `${game.name} — ${entry.platform}`;
        modalStatus.textContent = entry.status;
        modalBody.textContent = entry.details;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
      }
    });
  });
})();
