/* ==========================================================================
   GammaGames (GG) — Apple Frosted Navbar, Hover Mega-Dropdowns & Settings Drawer
   Top Navigation Tabs:
     Anasayfa | Oyunlarımız | Hakkımızda | Yardım | Sıradaki Adımlarımız
   Sıradaki Adımlarımız dropdown contains its 3 structured sub-sections:
     Oyun Güncellemeleri | Yeni Oyunlarımız | Firma Geleceği
   ========================================================================== */

(function () {
  const cfg = window.GAMMA_CONFIG;
  const rootPrefix = document.documentElement.dataset.root || './';
  const currentPage = document.documentElement.dataset.page || 'home';
  const pageTheme = document.documentElement.dataset.pageTheme || '';

  const resolvePath = (path) => {
    if (!path) return '#';
    if (/^(https?:|mailto:|#)/.test(path)) return path;
    return rootPrefix + path;
  };

  /* 1. Safe Main-Site Theme Storage (never overrides dedicated game pages) */
  const THEME_KEY = 'gammagames_site_theme';
  const safeGetTheme = () => {
    try { return localStorage.getItem(THEME_KEY) || 'light'; } catch { return 'light'; }
  };
  const safeSetTheme = (val) => {
    try { localStorage.setItem(THEME_KEY, val); } catch { /* ignore */ }
  };

  let activeSiteTheme = safeGetTheme();
  if (!pageTheme) {
    document.documentElement.setAttribute('data-site-theme', activeSiteTheme);
  }

  /* Clean Apple-grade GG Monogram Brand Mark */
  const brandSvg = `
    <span class="gg-badge" aria-hidden="true">${cfg.studioShort || 'GG'}</span>
  `;

  const chevronSvg = `
    <svg class="nav-chevron" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 4.25L6 7.75L9.5 4.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const searchSvg = `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <line x1="20" y1="20" x2="16.65" y2="16.65"></line>
    </svg>
  `;

  const menuSvg = `
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <line x1="4" y1="7" x2="20" y2="7"></line>
      <line x1="4" y1="12" x2="20" y2="12"></line>
      <line x1="4" y1="17" x2="20" y2="17"></line>
    </svg>
  `;

  let drawerOpen = false;

  function renderNavAndFooter() {
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    const langs = window.GAMMA_I18N ? window.GAMMA_I18N.LANGUAGES : [{ code: 'tr', name: 'Türkçe', short: 'TR' }];
    const curLang = window.GAMMA_I18N ? window.GAMMA_I18N.getLang() : 'tr';
    const curLangInfo = window.GAMMA_I18N ? window.GAMMA_I18N.getLangInfo() : { short: 'TR' };
    const acc = window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.get() : null;
    const avatarHtml = window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.renderAvatarHtml(acc, 24) : '';

    const renderGamesCards = (prefix) =>
      cfg.games
        .map(
          (game) => `
        <li>
          <a href="${resolvePath(game.pagePath)}" class="dd-game-card" id="${prefix}-game-${game.id}">
            <img src="${resolvePath(game.iconPath)}" alt="${game.name}" class="dd-game-icon" />
            <div class="dd-game-info">
              <div class="dd-game-name">${game.name} <span class="beta-chip">${game.stage || 'Beta'}</span></div>
              <div class="dd-game-meta">${t('bmGenre')}</div>
            </div>
          </a>
        </li>`
        )
        .join('');

    const navMount = document.getElementById('site-nav-mount');
    if (navMount) {
      navMount.innerHTML = `
        <header class="site-header" id="site-header">
          <div class="nav-inner">
            <a href="${resolvePath('index.html')}" class="brand-link" id="nav-brand">
              ${brandSvg}
              <span>${cfg.studioName}</span>
            </a>

            <nav aria-label="Ana gezinme">
              <ul class="nav-tabs" id="nav-tabs">
                <li class="nav-item">
                  <a href="${resolvePath('index.html')}" class="nav-trigger ${currentPage === 'home' ? 'is-current' : ''}" data-dropdown="home" aria-expanded="false" id="tab-home">
                    ${t('navHome')} ${chevronSvg}
                  </a>
                </li>
                <li class="nav-item">
                  <a href="${resolvePath('index.html#oyunlarimiz')}" class="nav-trigger ${currentPage === 'games' ? 'is-current' : ''}" data-dropdown="games" aria-expanded="false" id="tab-games">
                    ${t('navGames')} ${chevronSvg}
                  </a>
                </li>
                <li class="nav-item">
                  <a href="${resolvePath('about.html')}" class="nav-trigger ${currentPage === 'about' ? 'is-current' : ''}" data-dropdown="about" aria-expanded="false" id="tab-about">
                    ${t('navAbout')} ${chevronSvg}
                  </a>
                </li>
                <li class="nav-item">
                  <a href="${resolvePath('help.html')}" class="nav-trigger ${currentPage === 'help' ? 'is-current' : ''}" data-dropdown="help" aria-expanded="false" id="tab-help">
                    ${t('navHelp')} ${chevronSvg}
                  </a>
                </li>
                <li class="nav-item">
                  <a href="${resolvePath('roadmap.html')}" class="nav-trigger ${currentPage === 'roadmap' ? 'is-current' : ''}" data-dropdown="nextsteps" aria-expanded="false" id="tab-nextsteps">
                    ${t('navNextSteps')} ${chevronSvg}
                  </a>
                </li>
              </ul>
            </nav>

            <div class="nav-actions">
              <button type="button" class="nav-icon-btn" id="nav-search-btn" aria-label="${t('navSearchLabel')}" title="${t('navSearchLabel')} (Ctrl+K)">
                ${searchSvg}
              </button>

              <button type="button" class="nav-account-btn" id="nav-account-btn" aria-label="${t('navAccount')}" title="${t('navAccount')}">
                ${avatarHtml}
                <span class="nav-account-name">${acc && acc.signedIn ? acc.name : t('navAccount')}</span>
              </button>

              <button type="button" class="nav-hamburger-btn" id="nav-drawer-toggle" aria-label="${t('navMenu')}" aria-expanded="${drawerOpen}" title="${t('drawerTitle')}">
                <span class="nav-lang-chip">${curLangInfo.short}</span>
                ${menuSvg}
              </button>
            </div>
          </div>
        </header>

        <div class="nav-backdrop" id="nav-backdrop" aria-hidden="true"></div>

        <!-- FULL-WIDTH APPLE HOVER MEGA-DROPDOWN -->
        <div class="nav-curtain" id="nav-curtain" role="region" aria-label="Açılır menü">
          <div class="curtain-inner">
            <!-- ANASAYFA -->
            <div class="dropdown-panel" data-panel="home">
              <div>
                <div class="dd-col-label">${t('navHome')}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-lg" href="${resolvePath('index.html')}">${t('navOverview')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('index.html#oyunlarimiz')}">${t('navFeatured')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('index.html#yaklasim')}">${t('navApproach')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-col-label">${t('navQuickAccess')}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html')}">${t('navGamePage')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#canli-demo')}">${t('navLiveDemo')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#indir')}">${t('navDownloads')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-note-box">
                  <div class="dd-note-title">${cfg.studioName} (${cfg.studioShort})</div>
                  <div class="dd-note-text">${t('ddHomeNoteDesc')}</div>
                </div>
              </div>
            </div>

            <!-- OYUNLARIMIZ -->
            <div class="dropdown-panel" data-panel="games">
              <div>
                <div class="dd-col-label">${t('navGames')}</div>
                <ul class="dd-list">
                  ${renderGamesCards('dd')}
                </ul>
              </div>
              <div>
                <div class="dd-col-label">Block Master</div>
                <ul class="dd-list">
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#canli-demo')}">${t('navLiveDemo')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#modlar')}">${t('navModes')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#duello')}">${t('nav1v1')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#guncellemeler')}">${t('navUpcomingUpdates')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#indir')}">${t('navDownloads')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-note-box">
                  <div class="dd-note-title">${t('ddGamesNoteTitle')}</div>
                  <div class="dd-note-text">${t('ddGamesNoteDesc')}</div>
                </div>
              </div>
            </div>

            <!-- HAKKIMIZDA -->
            <div class="dropdown-panel" data-panel="about">
              <div>
                <div class="dd-col-label">${cfg.studioName}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-lg" href="${resolvePath('about.html')}">${t('navAbout')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('about.html#bilgiler')}">${t('navStudioInfo')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-col-label">${t('navQuickAccess')}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-sm" href="${resolvePath('index.html#oyunlarimiz')}">${t('navGames')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('roadmap.html#firma-gelecegi')}">${t('nsSubCompany')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-note-box">
                  <div class="dd-note-title">${t('ddAboutNoteTitle')}</div>
                  <div class="dd-note-text">${t('ddAboutNoteDesc')}</div>
                </div>
              </div>
            </div>

            <!-- YARDIM -->
            <div class="dropdown-panel" data-panel="help">
              <div>
                <div class="dd-col-label">${t('navHelp')}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-lg" href="${resolvePath('help.html')}">${t('navHelpCenter')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('help.html#sss')}">${t('navFaq')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('help.html#iletisim')}">${t('navContact')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-col-label">${t('navDocs')}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-sm" href="${resolvePath('privacy-policy.html')}">${t('navPrivacy')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#indir')}">${t('navDownloads')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-note-box">
                  <div class="dd-note-title">${t('ddSupportNoteTitle')}</div>
                  <div class="dd-note-text">${cfg.contacts.support.email}<br/>${t('ddSupportNoteDesc')}</div>
                </div>
              </div>
            </div>

            <!-- SIRADAKİ ADIMLARIMIZ (Dedicated Top-Level Menu with 3 Divided Sub-Tabs!) -->
            <div class="dropdown-panel" data-panel="nextsteps">
              <div>
                <div class="dd-col-label">${t('navNextSteps')}</div>
                <a href="${resolvePath('roadmap.html#oyun-guncellemeleri')}" class="dd-roadmap-card" id="dd-ns-updates">
                  <div class="dd-note-title">${t('nsSubUpdates')} &rarr;</div>
                  <div class="dd-note-text">${t('nsSubUpdatesDesc')}</div>
                </a>
              </div>
              <div>
                <div class="dd-col-label">${t('navGames')}</div>
                <a href="${resolvePath('roadmap.html#yeni-oyunlarimiz')}" class="dd-roadmap-card" id="dd-ns-newgames">
                  <div class="dd-note-title">${t('nsSubNewGames')} &rarr;</div>
                  <div class="dd-note-text">${t('nsSubNewGamesDesc')}</div>
                </a>
              </div>
              <div>
                <div class="dd-col-label">${cfg.studioName} (${cfg.studioShort})</div>
                <a href="${resolvePath('roadmap.html#firma-gelecegi')}" class="dd-roadmap-card" id="dd-ns-company">
                  <div class="dd-note-title">${t('nsSubCompany')} &rarr;</div>
                  <div class="dd-note-text">${t('nsSubCompanyDesc')}</div>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT HAMBURGER SETTINGS & THEME DRAWER -->
        <div class="drawer-backdrop ${drawerOpen ? 'is-open' : ''}" id="drawer-backdrop" aria-hidden="${!drawerOpen}"></div>
        <aside class="settings-drawer ${drawerOpen ? 'is-open' : ''}" id="settings-drawer" aria-hidden="${!drawerOpen}" aria-label="${t('drawerTitle')}">
          <div class="drawer-head">
            <span class="drawer-title">${t('drawerTitle')}</span>
            <button type="button" class="modal-close" id="drawer-close-btn" aria-label="Kapat">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="drawer-scroll">
            <div class="drawer-section drawer-mobile-nav">
              <div class="drawer-label">${cfg.studioName} (${cfg.studioShort})</div>
              <div class="drawer-nav-links">
                <a href="${resolvePath('index.html')}">${t('navHome')}</a>
                <a href="${resolvePath('games/block-master.html')}">Block Master (Beta)</a>
                <a href="${resolvePath('about.html')}">${t('navAbout')}</a>
                <a href="${resolvePath('help.html')}">${t('navHelp')}</a>
                <a href="${resolvePath('roadmap.html')}">${t('navNextSteps')}</a>
                <a class="drawer-sub-link" href="${resolvePath('roadmap.html#oyun-guncellemeleri')}">&rsaquo; ${t('nsSubUpdates')}</a>
                <a class="drawer-sub-link" href="${resolvePath('roadmap.html#yeni-oyunlarimiz')}">&rsaquo; ${t('nsSubNewGames')}</a>
                <a class="drawer-sub-link" href="${resolvePath('roadmap.html#firma-gelecegi')}">&rsaquo; ${t('nsSubCompany')}</a>
              </div>
            </div>

            <div class="drawer-section">
              <div class="drawer-label">${t('drawerSiteThemes')}</div>
              ${pageTheme ? `<p class="drawer-hint">${t('drawerGamePageLock')}</p>` : ''}
              <div class="drawer-theme-grid">
                ${cfg.siteThemes
                  .map(
                    (th) => `
                  <button type="button" class="drawer-theme-btn ${activeSiteTheme === th.id ? 'active' : ''}" data-pick-theme="${th.id}">
                    <span class="drawer-theme-swatches">
                      <span style="background:${th.dot}"></span>
                      <span style="background:${th.accent}"></span>
                    </span>
                    <span>${t(th.nameKey)}</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="drawer-section">
              <div class="drawer-label">${t('drawerGameThemes')}</div>
              <p class="drawer-hint">${t('drawerGameThemesHint')}</p>
              <div class="drawer-game-theme-list">
                ${cfg.games
                  .map(
                    (g) => `
                  <button type="button" class="drawer-game-theme-btn ${activeSiteTheme === g.themeId ? 'active' : ''}" data-pick-theme="${g.themeId}">
                    <img src="${resolvePath(g.iconPath)}" alt="${g.name}" width="32" height="32" />
                    <div style="text-align:start;flex:1;min-width:0">
                      <div style="font-weight:600;font-size:0.88rem">${g.name}</div>
                      <div class="dd-swatches" style="margin-top:4px">
                        ${g.themeSwatches.map((c) => `<span style="background:${c}"></span>`).join('')}
                      </div>
                    </div>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="drawer-section">
              <div class="drawer-label">${t('drawerLanguage')}</div>
              <div class="drawer-lang-grid">
                ${langs
                  .map(
                    (l) => `
                  <button type="button" class="drawer-lang-btn ${curLang === l.code ? 'active' : ''}" data-pick-lang="${l.code}">
                    <span>${l.name}</span>
                  </button>`
                  )
                  .join('')}
              </div>
            </div>

            <div class="drawer-section">
              <div class="drawer-label">${t('drawerAccountSection')}</div>
              <button type="button" class="btn btn-secondary" id="drawer-open-account" style="width:100%">
                ${acc && acc.signedIn ? `${acc.name} — ${t('accProfileTab')}` : t('accSignInTitle')}
              </button>
            </div>
          </div>
        </aside>
      `;

      bindNavEvents();
    }

    const footerMount = document.getElementById('site-footer-mount');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a href="${resolvePath('index.html')}" class="brand-link">
                  ${brandSvg}
                  <span>${cfg.studioName}</span>
                </a>
                <p class="footer-brand-desc">${t('footerDesc')}</p>
              </div>
              <div>
                <div class="footer-col-title">${t('navGames')}</div>
                <ul class="footer-links">
                  ${cfg.games.map((g) => `<li><a href="${resolvePath(g.pagePath)}">${g.name} (${g.stage || 'Beta'})</a></li>`).join('')}
                  <li><a href="${resolvePath('games/block-master.html#canli-demo')}">${t('navLiveDemo')}</a></li>
                  <li><a href="${resolvePath('games/block-master.html#indir')}">${t('navDownloads')}</a></li>
                </ul>
              </div>
              <div>
                <div class="footer-col-title">${t('navNextSteps')}</div>
                <ul class="footer-links">
                  <li><a href="${resolvePath('roadmap.html#oyun-guncellemeleri')}">${t('nsSubUpdates')}</a></li>
                  <li><a href="${resolvePath('roadmap.html#yeni-oyunlarimiz')}">${t('nsSubNewGames')}</a></li>
                  <li><a href="${resolvePath('roadmap.html#firma-gelecegi')}">${t('nsSubCompany')}</a></li>
                </ul>
              </div>
              <div>
                <div class="footer-col-title">${t('navHelp')}</div>
                <ul class="footer-links">
                  <li><a href="${resolvePath('about.html')}">${t('navAbout')}</a></li>
                  <li><a href="${resolvePath('help.html#sss')}">${t('navFaq')}</a></li>
                  <li><a href="${resolvePath('help.html#iletisim')}">${t('navContact')}</a></li>
                  <li><a href="${resolvePath('privacy-policy.html')}">${t('navPrivacy')}</a></li>
                </ul>
              </div>
            </div>
            <div class="footer-bottom">
              <span>&copy; ${cfg.year} ${cfg.studioName} (${cfg.studioShort}). ${t('footerRights')}</span>
              <span>${t('footerDemoContact')} ${cfg.contacts.general.email}</span>
            </div>
          </div>
        </footer>
      `;
    }
  }

  function openDrawer() {
    drawerOpen = true;
    document.getElementById('settings-drawer')?.classList.add('is-open');
    document.getElementById('settings-drawer')?.setAttribute('aria-hidden', 'false');
    document.getElementById('drawer-backdrop')?.classList.add('is-open');
    document.getElementById('drawer-backdrop')?.setAttribute('aria-hidden', 'false');
    document.getElementById('nav-drawer-toggle')?.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    drawerOpen = false;
    document.getElementById('settings-drawer')?.classList.remove('is-open');
    document.getElementById('settings-drawer')?.setAttribute('aria-hidden', 'true');
    document.getElementById('drawer-backdrop')?.classList.remove('is-open');
    document.getElementById('drawer-backdrop')?.setAttribute('aria-hidden', 'true');
    document.getElementById('nav-drawer-toggle')?.setAttribute('aria-expanded', 'false');
  }

  function bindNavEvents() {
    const header = document.getElementById('site-header');
    const curtain = document.getElementById('nav-curtain');
    const backdrop = document.getElementById('nav-backdrop');
    const triggers = Array.from(document.querySelectorAll('.nav-trigger[data-dropdown]'));
    const panels = Array.from(document.querySelectorAll('.dropdown-panel[data-panel]'));

    let activeMenu = null;
    let closeTimer = null;

    function openMenu(name) {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      if (activeMenu === name) return;
      activeMenu = name;
      header?.classList.add('dropdown-open');
      curtain?.classList.add('is-open');
      backdrop?.classList.add('is-open');
      triggers.forEach((tr) => {
        const match = tr.dataset.dropdown === name;
        tr.classList.toggle('is-open', match);
        tr.setAttribute('aria-expanded', String(match));
      });
      panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === name));
    }

    function scheduleClose() {
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(closeMenu, 145);
    }

    function closeMenu() {
      activeMenu = null;
      header?.classList.remove('dropdown-open');
      curtain?.classList.remove('is-open');
      backdrop?.classList.remove('is-open');
      triggers.forEach((tr) => {
        tr.classList.remove('is-open');
        tr.setAttribute('aria-expanded', 'false');
      });
      panels.forEach((p) => p.classList.remove('active'));
    }

    triggers.forEach((tr) => {
      tr.addEventListener('mouseenter', () => openMenu(tr.dataset.dropdown));
      tr.addEventListener('focus', () => openMenu(tr.dataset.dropdown));
    });

    header?.addEventListener('mouseenter', () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    });
    header?.addEventListener('mouseleave', scheduleClose);
    curtain?.addEventListener('mouseenter', () => {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    });
    curtain?.addEventListener('mouseleave', scheduleClose);
    backdrop?.addEventListener('click', closeMenu);
    backdrop?.addEventListener('mouseenter', scheduleClose);

    document.getElementById('nav-search-btn')?.addEventListener('click', () => {
      closeMenu();
      closeDrawer();
      window.GAMMA_SEARCH?.open();
    });

    document.getElementById('nav-account-btn')?.addEventListener('click', () => {
      closeMenu();
      closeDrawer();
      window.GAMMA_ACCOUNT?.open();
    });

    document.getElementById('nav-drawer-toggle')?.addEventListener('click', () => {
      closeMenu();
      if (drawerOpen) closeDrawer();
      else openDrawer();
    });

    document.getElementById('drawer-close-btn')?.addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop')?.addEventListener('click', closeDrawer);

    document.getElementById('drawer-open-account')?.addEventListener('click', () => {
      closeDrawer();
      window.GAMMA_ACCOUNT?.open();
    });

    document.querySelectorAll('[data-pick-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-pick-theme');
        if (!chosen) return;
        activeSiteTheme = chosen;
        safeSetTheme(chosen);
        if (!pageTheme) {
          document.documentElement.setAttribute('data-site-theme', chosen);
        }
        document.querySelectorAll('[data-pick-theme]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-pick-theme') === chosen);
        });
      });
    });

    document.querySelectorAll('[data-pick-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-pick-lang');
        if (code && window.GAMMA_I18N) {
          window.GAMMA_I18N.setLang(code);
        }
      });
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });

  renderNavAndFooter();

  if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(renderNavAndFooter);
  if (window.GAMMA_ACCOUNT) window.GAMMA_ACCOUNT.onChange(renderNavAndFooter);

  window.GAMMA_NAV = { openDrawer, closeDrawer };
})();
