/* ==========================================================================
   GammaGames (GG) — Site İçi Anlık Arama (Apple Spotlight Tarzı)
   ========================================================================== */

(function () {
  const rootPrefix = document.documentElement.dataset.root || './';
  const resolvePath = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : rootPrefix + p);

  function buildSearchIndex() {
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    return [
      {
        title: 'Block Master (Beta)',
        desc: t('bmShortDesc'),
        tag: t('navGames'),
        href: resolvePath('games/block-master.html'),
        keywords: 'block master oyun beta blast fall 1v1 puzzle bulmaca arcade indir apk',
      },
      {
        title: `${t('demoEyebrow')} — Block Master`,
        desc: t('demoLead'),
        tag: 'Block Master',
        href: resolvePath('games/block-master.html#canli-demo'),
        keywords: 'canlı demo oyna blast fall 1v1 önizleme oynanış',
      },
      {
        title: t('newsSectionEyebrow'),
        desc: t('newsSectionTitle'),
        tag: t('navHome'),
        href: resolvePath('index.html#bilgilendirme'),
        keywords: 'haberler bilgilendirme duyuru güncelleme rehber newsroom briefing',
      },
      {
        title: `${t('dlDirectTitle')} — ${t('btnDirectDownload')}`,
        desc: t('dlDirectDesc'),
        tag: t('navDownloads'),
        href: resolvePath('games/block-master.html#indir'),
        keywords: 'apk indir download android beta kurulum',
      },
      {
        title: t('bmUpd1Title'),
        desc: t('bmUpd1Desc'),
        tag: t('navUpcomingUpdates'),
        href: resolvePath('games/block-master.html#guncellemeler'),
        keywords: 'internet çevrimiçi online uzak mesafe çok oyunculu multiplayer 1v1 güncelleme',
      },
      {
        title: `${t('navNextSteps')} — ${t('nsSubUpdates')}`,
        desc: t('nsSubUpdatesDesc'),
        tag: t('navNextSteps'),
        href: resolvePath('roadmap.html#oyun-guncellemeleri'),
        keywords: 'sıradaki adımlarımız oyun güncellemeleri yeni modlar çevrimiçi',
      },
      {
        title: `${t('navNextSteps')} — ${t('nsSubNewGames')}`,
        desc: t('nsSubNewGamesDesc'),
        tag: t('navNextSteps'),
        href: resolvePath('roadmap.html#yeni-oyunlarimiz'),
        keywords: 'yeni oyunlarımız prototip gelecek planlarımız',
      },
      {
        title: `${t('navNextSteps')} — ${t('nsSubCompany')}`,
        desc: t('nsSubCompanyDesc'),
        tag: t('navNextSteps'),
        href: resolvePath('roadmap.html#firma-gelecegi'),
        keywords: 'firma geleceği gammagames gg stüdyo platform',
      },
      {
        title: t('navAbout'),
        desc: t('aboutLead'),
        tag: 'GammaGames',
        href: resolvePath('about.html'),
        keywords: 'hakkımızda stüdyo ekip vizyon gammagames gg',
      },
      {
        title: t('navFaq'),
        desc: t('helpLead'),
        tag: t('navHelp'),
        href: resolvePath('help.html#sss'),
        keywords: 'yardım sss sıkça sorulan sorular veri sıfırla satın alma dil',
      },
      {
        title: t('contactTitle'),
        desc: 'iletisim@gammagames.demo • destek@gammagames.demo',
        tag: t('navContact'),
        href: resolvePath('contact.html#destek'),
        keywords: 'iletişim mail e-posta destek demo',
      },
      {
        title: t('navContactFeedback'),
        desc: t('fbLead'),
        tag: t('navContact'),
        href: resolvePath('contact.html#geri-bildirim'),
        keywords: 'hata bildir bug öneri suggestion geri bildirim resim ekran görüntüsü ios android',
      },
      {
        title: t('navContactAds'),
        desc: t('adsSecLead'),
        tag: t('navContact'),
        href: resolvePath('contact.html#reklam'),
        keywords: 'reklam sponsorluk iş birliği banner skyscraper advertising',
      },
      {
        title: t('navContactTickets'),
        desc: t('ticketsLead'),
        tag: t('navContact'),
        href: resolvePath('contact.html#talepler'),
        keywords: 'talepler kayıtlar cevap yanıt destek kaydı ticket',
      },
      {
        title: t('drawerNotifSection'),
        desc: t('notifSearchDesc'),
        tag: t('drawerNotifSection'),
        action: 'open-notifs',
        keywords: 'bildirimler gelişmeler haberler duyurular notifications updates',
      },
      {
        title: t('navPrivacy'),
        desc: 'Block Master Gizlilik Politikası / Privacy Policy',
        tag: t('navDocs'),
        href: resolvePath('privacy-policy.html'),
        keywords: 'gizlilik politikası privacy policy gdpr veri silme',
      },
      {
        title: `${t('navAccount')} — ${t('accMenuProfile')}`,
        desc: t('accSignInDesc'),
        tag: t('navAccount'),
        action: 'open-account',
        keywords: 'hesap profil şifre avatar sil demo giriş kayıt account profile security',
      },
      {
        title: t('drawerTitle'),
        desc: `${t('drawerSiteThemes')} • ${t('drawerGameThemes')} • ${t('drawerNotifSection')}`,
        tag: t('navMenu'),
        action: 'open-drawer',
        keywords: 'tema renk koyu aydınlık oyun teması bildirim notification ayarlar settings',
      },
      {
        title: t('drawerLanguage'),
        desc: 'Türkçe • English • 中文 • Español • Français • العربية (11)',
        tag: '11',
        action: 'open-lang',
        keywords: 'dil language türkçe english español français arabic chinese hindi',
      },
      {
        title: t('a11yTitle'),
        desc: t('a11ySearchDesc'),
        tag: t('a11yLabel'),
        action: 'open-a11y',
        keywords: 'erişilebilirlik accessibility görme işitme motor renk körü protanopi deuteranopi tritanopi kontrast sesli oku altyazı dwell',
      },
    ];
  }

  function ensureModal() {
    let overlay = document.getElementById('gamma-search-modal');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'gamma-search-modal';
    overlay.className = 'modal-overlay search-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="modal-card search-card">
        <div class="search-input-row">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="20" y1="20" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="search" id="gamma-search-input" autocomplete="off" data-i18n-placeholder="searchPlaceholder" placeholder="Oyun, canlı demo, Beta indir, 1v1, SSS ara..." />
          <button type="button" class="modal-close" id="gamma-search-close" aria-label="Kapat">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="search-results" id="gamma-search-results"></div>
        <div class="search-footer">
          <span data-i18n="searchTitle">Sitede Ara</span>
          <span data-i18n="searchHint">ESC ile kapat</span>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const input = overlay.querySelector('#gamma-search-input');
    const closeBtn = overlay.querySelector('#gamma-search-close');
    const resultsEl = overlay.querySelector('#gamma-search-results');

    function renderResults(query) {
      const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
      const q = (query || '').trim().toLowerCase();
      const index = buildSearchIndex();
      const matches = q
        ? index.filter((item) =>
            `${item.title} ${item.desc} ${item.tag} ${item.keywords}`.toLowerCase().includes(q)
          )
        : index.slice(0, 6);

      if (!matches.length) {
        resultsEl.innerHTML = `<div class="search-empty">${t('searchNoResults')}</div>`;
        return;
      }

      resultsEl.innerHTML = matches
        .map((item) =>
          item.action
            ? `<button type="button" class="search-result-item" data-search-action="${item.action}">
                <div class="search-res-main">
                  <span class="search-res-title">${item.title}</span>
                  <span class="search-res-desc">${item.desc}</span>
                </div>
                <span class="search-res-tag">${item.tag}</span>
              </button>`
            : `<a class="search-result-item" href="${item.href}">
                <div class="search-res-main">
                  <span class="search-res-title">${item.title}</span>
                  <span class="search-res-desc">${item.desc}</span>
                </div>
                <span class="search-res-tag">${item.tag}</span>
              </a>`
        )
        .join('');

      resultsEl.querySelectorAll('[data-search-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.getAttribute('data-search-action');
          closeSearch();
          if (act === 'open-account' && window.GAMMA_ACCOUNT) window.GAMMA_ACCOUNT.open();
          if (act === 'open-notifs' && window.GAMMA_NAV) window.GAMMA_NAV.openNotifMenu();
          if (act === 'open-drawer' && window.GAMMA_NAV) window.GAMMA_NAV.openDrawer();
          if (act === 'open-lang' && window.GAMMA_NAV) window.GAMMA_NAV.openLangMenu();
          if (act === 'open-a11y' && window.GAMMA_A11Y) window.GAMMA_A11Y.open();
        });
      });

      resultsEl.querySelectorAll('a.search-result-item').forEach((a) => {
        a.addEventListener('click', () => closeSearch());
      });
    }

    input.addEventListener('input', () => renderResults(input.value));
    closeBtn.addEventListener('click', closeSearch);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeSearch();
    });

    overlay._render = () => renderResults(input.value);
    overlay._focus = () => {
      input.value = '';
      renderResults('');
      setTimeout(() => input.focus(), 40);
    };

    if (window.GAMMA_I18N) window.GAMMA_I18N.apply();
    return overlay;
  }

  function openSearch() {
    const overlay = ensureModal();
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    overlay._focus();
  }

  function closeSearch() {
    const overlay = document.getElementById('gamma-search-modal');
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    } else if (e.key === 'Escape') {
      closeSearch();
    }
  });

  if (window.GAMMA_I18N) {
    window.GAMMA_I18N.onChange(() => {
      const overlay = document.getElementById('gamma-search-modal');
      if (overlay && overlay._render) overlay._render();
    });
  }

  window.GAMMA_SEARCH = { open: openSearch, close: closeSearch };
})();
