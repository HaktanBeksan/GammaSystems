/* ==========================================================================
   GammaGames (GG) — Apple Frosted Navbar, Hover Mega-Dropdowns,
   Dedicated Top-Bar 11-Language Popover & Compact Collapsible Settings Drawer
   Top Navigation Tabs:
     Anasayfa | Oyunlarımız | Hakkımızda | Yardım | Sıradaki Adımlarımız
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

  /* Clean Apple-grade GG Monogram Brand Mark & Icons */
  const brandSvg = `
    <span class="gg-badge" aria-hidden="true">${cfg.studioShort || 'GG'}</span>
  `;

  const chevronSvg = `
    <svg class="nav-chevron" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 4.25L6 7.75L9.5 4.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const accChevronSvg = `
    <svg class="drawer-acc-chevron" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const searchSvg = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <line x1="20" y1="20" x2="16.65" y2="16.65"></line>
    </svg>
  `;

  const globeSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M3.6 9h16.8M3.6 15h16.8"></path>
      <path d="M12 3a14.5 14.5 0 0 0 0 18 14.5 14.5 0 0 0 0-18Z"></path>
    </svg>
  `;

  const menuSvg = `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <line x1="4" y1="7" x2="20" y2="7"></line>
      <line x1="4" y1="12" x2="20" y2="12"></line>
      <line x1="4" y1="17" x2="20" y2="17"></line>
    </svg>
  `;

  const paletteIconSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="13.5" cy="6.5" r="1"></circle>
      <circle cx="17.5" cy="10.5" r="1"></circle>
      <circle cx="8.5" cy="7.5" r="1"></circle>
      <circle cx="6.5" cy="12.5" r="1"></circle>
      <path d="M12 2a10 10 0 0 0 0 20 1.8 1.8 0 0 0 1.8-1.8c0-.46-.18-.89-.46-1.22-.27-.32-.44-.74-.44-1.18a1.8 1.8 0 0 1 1.8-1.8H17a5 5 0 0 0 5-5c0-4.97-4.48-9-10-9Z"></path>
    </svg>
  `;

  const gameIconSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="18" height="10" rx="5"></rect>
      <path d="M7.5 12h3M9 10.5v3"></path>
      <circle cx="15.5" cy="11" r="0.8" fill="currentColor"></circle>
      <circle cx="17.5" cy="13" r="0.8" fill="currentColor"></circle>
    </svg>
  `;

  const bellIconSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
    </svg>
  `;

  const userIconSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="4"></circle>
      <path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5"></path>
    </svg>
  `;

  const shieldIconSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"></path>
    </svg>
  `;

  const signOutIconSvg = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
      <polyline points="16 17 21 12 16 7"></polyline>
      <line x1="21" y1="12" x2="9" y2="12"></line>
    </svg>
  `;

  const checkSvg = `
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.2 8.4L6.4 11.6L12.8 4.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const escHtml = (str) =>
    String(str ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  let drawerOpen = false;
  let langMenuOpen = false;
  let notifMenuOpen = false;
  let notifFilter = 'all';
  let accountMenuOpen = false;
  let suppressNavRerender = false;
  const drawerAccState = {
    nav: false,
    siteThemes: false,
    gameThemes: false,
    notifications: false,
  };

  function getActiveThemeMeta(t) {
    const siteMatch = cfg.siteThemes.find((th) => th.id === activeSiteTheme);
    if (siteMatch) {
      return {
        isGame: false,
        name: t(siteMatch.nameKey),
        dot: siteMatch.dot,
        accent: siteMatch.accent,
      };
    }
    const gameMatch = cfg.games.find((g) => g.themeId === activeSiteTheme);
    if (gameMatch) {
      return {
        isGame: true,
        name: gameMatch.name,
        dot: gameMatch.themeSwatches[0] || '#0B1528',
        accent: gameMatch.themeSwatches[2] || '#FF5E45',
      };
    }
    const fallback = cfg.siteThemes[0];
    return {
      isGame: false,
      name: t(fallback.nameKey),
      dot: fallback.dot,
      accent: fallback.accent,
    };
  }

  function renderNavAndFooter() {
    if (suppressNavRerender) return;
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    const langs = window.GAMMA_I18N ? window.GAMMA_I18N.LANGUAGES : [{ code: 'tr', name: 'Türkçe', short: 'TR' }];
    const curLang = window.GAMMA_I18N ? window.GAMMA_I18N.getLang() : 'tr';
    const curLangInfo = window.GAMMA_I18N ? window.GAMMA_I18N.getLangInfo() : { short: 'TR', name: 'Türkçe' };
    const acc = window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.get() : null;
    const signedIn = Boolean(acc && acc.signedIn);
    if (!signedIn) accountMenuOpen = false;
    const avatarHtml = window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.renderAvatarHtml(acc, 24) : '';
    const popAvatarHtml = signedIn && window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.renderAvatarHtml(acc, 34) : '';
    const notifs = window.GAMMA_ACCOUNT
      ? window.GAMMA_ACCOUNT.getNotifications()
      : { newGames: true, updates: true, roadmap: true };
    const activeNotifCount = [notifs.newGames, notifs.updates, notifs.roadmap].filter(Boolean).length;
    const notifBadgeText = activeNotifCount > 0 ? `${activeNotifCount}/3` : t('notifOff');
    const feedItems = signedIn && window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.getNotificationFeed() : [];
    const unreadCount = signedIn && window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.getUnreadCount() : 0;
    const filteredFeed = feedItems.filter((item) => {
      if (notifFilter === 'game') return item.category === 'game';
      if (notifFilter === 'site') return item.category === 'site' || item.category === 'ticket';
      return true;
    });
    const activeThemeMeta = getActiveThemeMeta(t);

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
                  <a href="${resolvePath('contact.html')}" class="nav-trigger ${currentPage === 'contact' ? 'is-current' : ''}" data-dropdown="contact" aria-expanded="false" id="tab-contact">
                    ${t('navContact')} ${chevronSvg}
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

              <!-- DEDICATED TOP-BAR 11-LANGUAGE MENU (SEPARATED FROM SETTINGS DRAWER) -->
              <div class="nav-lang-wrap" id="nav-lang-wrap">
                <button
                  type="button"
                  class="nav-lang-btn ${langMenuOpen ? 'is-open' : ''}"
                  id="nav-lang-btn"
                  aria-label="${t('drawerLanguage')}"
                  aria-haspopup="menu"
                  aria-expanded="${langMenuOpen}"
                  title="${t('drawerLanguage')} (${curLangInfo.name})"
                >
                  ${globeSvg}
                  <span class="nav-lang-chip">${curLangInfo.short}</span>
                  ${chevronSvg}
                </button>

                <div
                  class="lang-popover ${langMenuOpen ? 'is-open' : ''}"
                  id="lang-popover"
                  role="menu"
                  aria-label="${t('drawerLanguage')}"
                  aria-hidden="${!langMenuOpen}"
                >
                  <div class="lang-popover-head">
                    <span>${t('drawerLanguage')}</span>
                    <span class="lang-count-pill">${langs.length}</span>
                  </div>
                  <div class="lang-popover-grid">
                    ${langs
                      .map(
                        (l) => `
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked="${curLang === l.code}"
                        class="lang-opt-btn ${curLang === l.code ? 'active' : ''}"
                        data-pick-lang="${l.code}"
                      >
                        <span class="lang-opt-name">${l.name}</span>
                        <span class="lang-opt-meta">${curLang === l.code ? checkSvg : l.short}</span>
                      </button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>

              <!-- DEDICATED NOTIFICATIONS TAB / POPOVER (SHOWS UPDATES FOR REGISTERED USERS, SIGN-IN GATE FOR GUESTS) -->
              <div class="nav-notif-wrap" id="nav-notif-wrap">
                <button
                  type="button"
                  class="nav-icon-btn nav-notif-btn ${notifMenuOpen ? 'is-open' : ''}"
                  id="nav-notif-btn"
                  aria-label="${t('drawerNotifSection')}"
                  aria-haspopup="menu"
                  aria-expanded="${notifMenuOpen}"
                  title="${t('drawerNotifSection')}"
                >
                  ${bellIconSvg}
                  ${signedIn && unreadCount > 0 ? `<span class="nav-notif-badge" id="nav-notif-badge">${unreadCount > 9 ? '9+' : unreadCount}</span>` : ''}
                </button>

                <div
                  class="notif-popover ${notifMenuOpen ? 'is-open' : ''}"
                  id="notif-popover"
                  role="region"
                  aria-label="${t('drawerNotifSection')}"
                  aria-hidden="${!notifMenuOpen}"
                >
                  ${
                    !signedIn
                      ? `<div class="notif-guest-box" id="notif-guest-box">
                          <div class="notif-guest-icon">${bellIconSvg}</div>
                          <div class="notif-guest-title">${t('notifGuestTitle')}</div>
                          <p class="notif-guest-desc">${t('notifGuestDesc')}</p>
                          <div class="notif-guest-actions">
                            <button type="button" class="btn btn-primary btn-sm" id="notif-guest-signin-btn">${t('notifGuestCta')}</button>
                            <button type="button" class="btn btn-secondary btn-sm" id="notif-guest-register-btn">${t('accTabRegister')}</button>
                          </div>
                        </div>`
                      : `<div class="notif-pop-head">
                          <div class="notif-pop-title-row">
                            <span>${t('drawerNotifSection')}</span>
                            ${unreadCount > 0 ? `<span class="notif-unread-pill">${unreadCount}</span>` : ''}
                          </div>
                          ${unreadCount > 0 ? `<button type="button" class="notif-mark-all-btn" id="notif-mark-all-btn">${t('notifMarkAllRead')}</button>` : ''}
                        </div>
                        <div class="notif-filter-row" role="tablist">
                          <button type="button" role="tab" aria-selected="${notifFilter === 'all'}" class="notif-filter-btn ${notifFilter === 'all' ? 'active' : ''}" data-notif-filter="all">${t('nsFilterAll')}</button>
                          <button type="button" role="tab" aria-selected="${notifFilter === 'game'}" class="notif-filter-btn ${notifFilter === 'game' ? 'active' : ''}" data-notif-filter="game">${t('navGames')}</button>
                          <button type="button" role="tab" aria-selected="${notifFilter === 'site'}" class="notif-filter-btn ${notifFilter === 'site' ? 'active' : ''}" data-notif-filter="site">${t('notifTabSite')}</button>
                        </div>
                        <div class="notif-feed-list" id="notif-feed-list">
                          ${
                            filteredFeed.length
                              ? filteredFeed
                                  .map(
                                    (item) => `
                                <button type="button" class="notif-feed-item ${item.read ? 'is-read' : 'is-unread'}" data-notif-id="${escHtml(item.id)}" data-notif-href="${escHtml(item.href || '')}" data-notif-action="${escHtml(item.action || '')}">
                                  <span class="notif-feed-dot" aria-hidden="true"></span>
                                  <span class="notif-feed-body">
                                    <span class="notif-feed-meta">
                                      <span class="notif-feed-tag tag-${escHtml(item.category || 'site')}">${escHtml(item.tag || '')}</span>
                                      ${item.dateLabel ? `<span class="notif-feed-date">${escHtml(item.dateLabel)}</span>` : ''}
                                    </span>
                                    <span class="notif-feed-title">${escHtml(item.title)}</span>
                                    <span class="notif-feed-desc">${escHtml(item.desc)}</span>
                                  </span>
                                </button>`
                                  )
                                  .join('')
                              : `<div class="notif-feed-empty">${t('notifEmpty')}</div>`
                          }
                        </div>`
                  }
                </div>
              </div>

              <!-- TOP-BAR ACCOUNT BUTTON (OPENS AUTH WHEN SIGNED OUT, DROPDOWN ACCOUNT SETTINGS WHEN SIGNED IN) -->
              <div class="nav-account-wrap" id="nav-account-wrap">
                <button
                  type="button"
                  class="nav-account-btn ${signedIn ? 'is-signed-in' : ''} ${signedIn && accountMenuOpen ? 'is-open' : ''}"
                  id="nav-account-btn"
                  aria-label="${t('navAccount')}"
                  aria-haspopup="${signedIn ? 'menu' : 'dialog'}"
                  aria-expanded="${signedIn ? accountMenuOpen : false}"
                  title="${signedIn ? escHtml(acc.name) : t('navAccount')}"
                >
                  ${avatarHtml}
                  <span class="nav-account-name">${signedIn ? escHtml(acc.name) : t('navAccount')}</span>
                  ${signedIn ? chevronSvg : ''}
                </button>

                ${
                  signedIn
                    ? `<div
                        class="account-popover ${accountMenuOpen ? 'is-open' : ''}"
                        id="account-popover"
                        role="menu"
                        aria-label="${t('navAccount')}"
                        aria-hidden="${!accountMenuOpen}"
                      >
                        <div class="acc-pop-head">
                          ${popAvatarHtml}
                          <div class="acc-pop-user">
                            <div class="acc-pop-name">${escHtml(acc.name)}</div>
                            <div class="acc-pop-email">${escHtml(acc.email)}</div>
                          </div>
                        </div>
                        <div class="acc-pop-list">
                          <button type="button" class="acc-pop-item" role="menuitem" id="acc-pop-profile">
                            <span class="acc-pop-icon">${userIconSvg}</span>
                            <span>${t('accMenuProfile')}</span>
                          </button>
                          <button type="button" class="acc-pop-item" role="menuitem" id="acc-pop-security">
                            <span class="acc-pop-icon">${shieldIconSvg}</span>
                            <span>${t('accMenuSecurity')}</span>
                          </button>
                          <button type="button" class="acc-pop-item" role="menuitem" id="acc-pop-notifs">
                            <span class="acc-pop-icon">${bellIconSvg}</span>
                            <span>${t('drawerNotifSection')}</span>
                            ${unreadCount > 0 ? `<span class="acc-pop-badge">${unreadCount}</span>` : ''}
                          </button>
                          <div class="acc-pop-divider"></div>
                          <button type="button" class="acc-pop-item acc-pop-danger" role="menuitem" id="acc-pop-signout">
                            <span class="acc-pop-icon">${signOutIconSvg}</span>
                            <span>${t('accSignOutBtn')}</span>
                          </button>
                        </div>
                      </div>`
                    : ''
                }
              </div>

              <button type="button" class="nav-hamburger-btn" id="nav-drawer-toggle" aria-label="${t('drawerTitle')}" aria-expanded="${drawerOpen}" title="${t('drawerTitle')}">
                ${menuSvg}
              </button>
            </div>
          </div>
          <div class="scroll-progress-track" aria-hidden="true">
            <div class="scroll-progress-fill" id="scroll-progress-fill"></div>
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
                  <li><a class="dd-link-lg" href="${resolvePath('index.html#bilgilendirme')}">${t('newsSectionEyebrow')}</a></li>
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
                  <li><a class="dd-link-lg" href="${resolvePath('contact.html')}">${t('navContact')}</a></li>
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

            <!-- İLETİŞİM -->
            <div class="dropdown-panel" data-panel="contact">
              <div>
                <div class="dd-col-label">${t('navContact')}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-lg" href="${resolvePath('contact.html#destek')}" id="dd-contact-support">${t('navContactSupport')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('contact.html#geri-bildirim')}" id="dd-contact-feedback">${t('navContactFeedback')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('contact.html#reklam')}" id="dd-contact-ads">${t('navContactAds')}</a></li>
                  <li><a class="dd-link-lg" href="${resolvePath('contact.html#talepler')}" id="dd-contact-tickets">${t('navContactTickets')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-col-label">${t('navQuickAccess')}</div>
                <ul class="dd-list">
                  <li><a class="dd-link-sm" href="${resolvePath('contact.html#hata-bildir')}">${t('fbTypeBug')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('contact.html#oneri-gonder')}">${t('fbTypeSuggestion')}</a></li>
                  <li><a class="dd-link-sm" href="${resolvePath('contact.html#talepler')}">${t('ticketsNavCta')}</a></li>
                </ul>
              </div>
              <div>
                <div class="dd-note-box">
                  <div class="dd-note-title">${t('ddContactNoteTitle')}</div>
                  <div class="dd-note-text">${t('ddContactNoteDesc')}</div>
                </div>
              </div>
            </div>

            <!-- SIRADAKİ ADIMLARIMIZ -->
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

        <!-- COMPACT COLLAPSIBLE RIGHT SETTINGS DRAWER (NO LANGUAGES HERE — MOVED TO TOP MENU!) -->
        <div class="drawer-backdrop ${drawerOpen ? 'is-open' : ''}" id="drawer-backdrop" aria-hidden="${!drawerOpen}"></div>
        <aside class="settings-drawer ${drawerOpen ? 'is-open' : ''}" id="settings-drawer" aria-hidden="${!drawerOpen}" aria-label="${t('drawerTitle')}">
          <div class="drawer-head">
            <span class="drawer-title">${t('drawerTitle')}</span>
            <button type="button" class="modal-close" id="drawer-close-btn" aria-label="Kapat">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="drawer-scroll">
            <!-- Mobile-only Collapsible Navigation Group -->
            <div class="drawer-acc-group drawer-mobile-nav ${drawerAccState.nav ? 'is-open' : ''}" data-acc-group="nav">
              <button type="button" class="drawer-acc-trigger" data-drawer-acc="nav" aria-expanded="${drawerAccState.nav}">
                <span class="drawer-acc-left">
                  <span class="drawer-acc-title">${t('drawerNavSection')}</span>
                </span>
                <span class="drawer-acc-right">
                  <span class="drawer-acc-pill">${cfg.studioShort}</span>
                  ${accChevronSvg}
                </span>
              </button>
              <div class="drawer-acc-panel">
                <div class="drawer-acc-inner">
                  <div class="drawer-nav-links">
                    <a href="${resolvePath('index.html')}">${t('navHome')}</a>
                    <a href="${resolvePath('games/block-master.html')}">Block Master (Beta)</a>
                    <a href="${resolvePath('about.html')}">${t('navAbout')}</a>
                    <a href="${resolvePath('help.html')}">${t('navHelp')}</a>
                    <a href="${resolvePath('contact.html')}">${t('navContact')}</a>
                    <a class="drawer-sub-link" href="${resolvePath('contact.html#destek')}">&rsaquo; ${t('navContactSupport')}</a>
                    <a class="drawer-sub-link" href="${resolvePath('contact.html#geri-bildirim')}">&rsaquo; ${t('navContactFeedback')}</a>
                    <a class="drawer-sub-link" href="${resolvePath('contact.html#reklam')}">&rsaquo; ${t('navContactAds')}</a>
                    <a class="drawer-sub-link" href="${resolvePath('contact.html#talepler')}">&rsaquo; ${t('navContactTickets')}</a>
                    <a href="${resolvePath('roadmap.html')}">${t('navNextSteps')}</a>
                    <a class="drawer-sub-link" href="${resolvePath('roadmap.html#oyun-guncellemeleri')}">&rsaquo; ${t('nsSubUpdates')}</a>
                    <a class="drawer-sub-link" href="${resolvePath('roadmap.html#yeni-oyunlarimiz')}">&rsaquo; ${t('nsSubNewGames')}</a>
                    <a class="drawer-sub-link" href="${resolvePath('roadmap.html#firma-gelecegi')}">&rsaquo; ${t('nsSubCompany')}</a>
                  </div>
                </div>
              </div>
            </div>

            <!-- 1. COLLAPSIBLE: SİSTEM TEMALARI (Click to expand/collapse color themes) -->
            <div class="drawer-acc-group ${drawerAccState.siteThemes ? 'is-open' : ''}" data-acc-group="siteThemes">
              <button type="button" class="drawer-acc-trigger" id="acc-site-themes-btn" data-drawer-acc="siteThemes" aria-expanded="${drawerAccState.siteThemes}">
                <span class="drawer-acc-left">
                  <span class="drawer-acc-icon">${paletteIconSvg}</span>
                  <span class="drawer-acc-title">${t('drawerSiteThemes')}</span>
                </span>
                <span class="drawer-acc-right">
                  ${
                    !activeThemeMeta.isGame
                      ? `<span class="drawer-acc-preview">
                          <span class="drawer-mini-swatch" style="background:${activeThemeMeta.dot}"></span>
                          <span class="drawer-mini-swatch" style="background:${activeThemeMeta.accent}"></span>
                          <span class="drawer-acc-val">${activeThemeMeta.name}</span>
                        </span>`
                      : `<span class="drawer-acc-pill">${cfg.siteThemes.length}</span>`
                  }
                  ${accChevronSvg}
                </span>
              </button>
              <div class="drawer-acc-panel">
                <div class="drawer-acc-inner">
                  ${pageTheme ? `<p class="drawer-hint">${t('drawerGamePageLock')}</p>` : ''}
                  <div class="drawer-theme-grid">
                    ${cfg.siteThemes
                      .map(
                        (th) => `
                      <button type="button" class="drawer-theme-btn ${activeSiteTheme === th.id ? 'active' : ''}" data-pick-theme="${th.id}" data-theme-label="${t(th.nameKey)}">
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
              </div>
            </div>

            <!-- 2. COLLAPSIBLE: OYUN TEMALARI (Directly beneath Sistem Temaları) -->
            <div class="drawer-acc-group ${drawerAccState.gameThemes ? 'is-open' : ''}" data-acc-group="gameThemes">
              <button type="button" class="drawer-acc-trigger" id="acc-game-themes-btn" data-drawer-acc="gameThemes" aria-expanded="${drawerAccState.gameThemes}">
                <span class="drawer-acc-left">
                  <span class="drawer-acc-icon">${gameIconSvg}</span>
                  <span class="drawer-acc-title">${t('drawerGameThemes')}</span>
                </span>
                <span class="drawer-acc-right">
                  ${
                    activeThemeMeta.isGame
                      ? `<span class="drawer-acc-preview">
                          <span class="drawer-mini-swatch" style="background:${activeThemeMeta.dot}"></span>
                          <span class="drawer-mini-swatch" style="background:${activeThemeMeta.accent}"></span>
                          <span class="drawer-acc-val">${activeThemeMeta.name}</span>
                        </span>`
                      : `<span class="drawer-acc-pill">${cfg.games.length}</span>`
                  }
                  ${accChevronSvg}
                </span>
              </button>
              <div class="drawer-acc-panel">
                <div class="drawer-acc-inner">
                  <p class="drawer-hint">${t('drawerGameThemesHint')}</p>
                  <div class="drawer-game-theme-list">
                    ${cfg.games
                      .map(
                        (g) => `
                      <button type="button" class="drawer-game-theme-btn ${activeSiteTheme === g.themeId ? 'active' : ''}" data-pick-theme="${g.themeId}" data-theme-label="${g.name}">
                        <img src="${resolvePath(g.iconPath)}" alt="${g.name}" width="30" height="30" />
                        <div style="text-align:start;flex:1;min-width:0">
                          <div class="drawer-game-name">${g.name}</div>
                          <div class="dd-swatches" style="margin-top:3px">
                            ${g.themeSwatches.map((c) => `<span style="background:${c}"></span>`).join('')}
                          </div>
                        </div>
                        ${activeSiteTheme === g.themeId ? `<span class="drawer-check">${checkSvg}</span>` : ''}
                      </button>`
                      )
                      .join('')}
                  </div>
                </div>
              </div>
            </div>

            <!-- 3. COLLAPSIBLE: BİLDİRİMLER (Stays compact inside Settings Drawer; Account Settings moved under top-bar Account button) -->
            <div class="drawer-acc-group ${drawerAccState.notifications ? 'is-open' : ''}" data-acc-group="notifications">
              <button type="button" class="drawer-acc-trigger" id="acc-notifs-btn" data-drawer-acc="notifications" aria-expanded="${drawerAccState.notifications}">
                <span class="drawer-acc-left">
                  <span class="drawer-acc-icon">${bellIconSvg}</span>
                  <span class="drawer-acc-title">${t('drawerNotifSection')}</span>
                </span>
                <span class="drawer-acc-right">
                  <span class="drawer-acc-pill ${activeNotifCount > 0 ? 'is-active' : ''}" id="drawer-notif-pill">${notifBadgeText}</span>
                  ${accChevronSvg}
                </span>
              </button>
              <div class="drawer-acc-panel">
                <div class="drawer-acc-inner">
                  <div class="drawer-notif-list">
                    <label class="drawer-notif-row">
                      <span class="drawer-notif-copy">
                        <strong>${t('accNotifNewGames')}</strong>
                        <span>${t('accNotifNewGamesDesc')}</span>
                      </span>
                      <input type="checkbox" class="drawer-switch" data-drawer-notif="newGames" ${notifs.newGames ? 'checked' : ''} />
                    </label>
                    <label class="drawer-notif-row">
                      <span class="drawer-notif-copy">
                        <strong>${t('accNotifUpdates')}</strong>
                        <span>${t('accNotifUpdatesDesc')}</span>
                      </span>
                      <input type="checkbox" class="drawer-switch" data-drawer-notif="updates" ${notifs.updates ? 'checked' : ''} />
                    </label>
                    <label class="drawer-notif-row">
                      <span class="drawer-notif-copy">
                        <strong>${t('accNotifRoadmap')}</strong>
                        <span>${t('accNotifRoadmapDesc')}</span>
                      </span>
                      <input type="checkbox" class="drawer-switch" data-drawer-notif="roadmap" ${notifs.roadmap ? 'checked' : ''} />
                    </label>
                  </div>
                  <button type="button" class="drawer-notif-test-btn" id="drawer-test-notif">
                    ${bellIconSvg}
                    <span>${t('accTestNotif')}</span>
                  </button>
                </div>
              </div>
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
                <div class="footer-col-title">${t('navHelp')} &amp; ${t('navContact')}</div>
                <ul class="footer-links">
                  <li><a href="${resolvePath('about.html')}">${t('navAbout')}</a></li>
                  <li><a href="${resolvePath('help.html#sss')}">${t('navFaq')}</a></li>
                  <li><a href="${resolvePath('contact.html#geri-bildirim')}">${t('navContactFeedback')}</a></li>
                  <li><a href="${resolvePath('contact.html#reklam')}">${t('navContactAds')}</a></li>
                  <li><a href="${resolvePath('contact.html#talepler')}">${t('navContactTickets')}</a></li>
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

  function openLangMenu() {
    closeNotifMenu();
    closeAccountMenu();
    langMenuOpen = true;
    document.getElementById('lang-popover')?.classList.add('is-open');
    document.getElementById('lang-popover')?.setAttribute('aria-hidden', 'false');
    document.getElementById('nav-lang-btn')?.classList.add('is-open');
    document.getElementById('nav-lang-btn')?.setAttribute('aria-expanded', 'true');
  }

  function closeLangMenu() {
    langMenuOpen = false;
    document.getElementById('lang-popover')?.classList.remove('is-open');
    document.getElementById('lang-popover')?.setAttribute('aria-hidden', 'true');
    document.getElementById('nav-lang-btn')?.classList.remove('is-open');
    document.getElementById('nav-lang-btn')?.setAttribute('aria-expanded', 'false');
  }

  function openNotifMenu() {
    closeLangMenu();
    closeAccountMenu();
    closeDrawer();
    window.GAMMA_A11Y?.close?.();
    notifMenuOpen = true;
    document.getElementById('notif-popover')?.classList.add('is-open');
    document.getElementById('notif-popover')?.setAttribute('aria-hidden', 'false');
    document.getElementById('nav-notif-btn')?.classList.add('is-open');
    document.getElementById('nav-notif-btn')?.setAttribute('aria-expanded', 'true');
  }

  function closeNotifMenu() {
    notifMenuOpen = false;
    document.getElementById('notif-popover')?.classList.remove('is-open');
    document.getElementById('notif-popover')?.setAttribute('aria-hidden', 'true');
    document.getElementById('nav-notif-btn')?.classList.remove('is-open');
    document.getElementById('nav-notif-btn')?.setAttribute('aria-expanded', 'false');
  }

  function openAccountMenu() {
    closeLangMenu();
    closeNotifMenu();
    accountMenuOpen = true;
    document.getElementById('account-popover')?.classList.add('is-open');
    document.getElementById('account-popover')?.setAttribute('aria-hidden', 'false');
    document.getElementById('nav-account-btn')?.classList.add('is-open');
    document.getElementById('nav-account-btn')?.setAttribute('aria-expanded', 'true');
  }

  function closeAccountMenu() {
    accountMenuOpen = false;
    document.getElementById('account-popover')?.classList.remove('is-open');
    document.getElementById('account-popover')?.setAttribute('aria-hidden', 'true');
    document.getElementById('nav-account-btn')?.classList.remove('is-open');
    document.getElementById('nav-account-btn')?.setAttribute('aria-expanded', 'false');
  }

  function openDrawer() {
    closeLangMenu();
    closeNotifMenu();
    closeAccountMenu();
    window.GAMMA_A11Y?.close?.();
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
      closeLangMenu();
      closeNotifMenu();
      closeAccountMenu();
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
      closeLangMenu();
      closeNotifMenu();
      closeAccountMenu();
      closeDrawer();
      window.GAMMA_SEARCH?.open();
    });

    document.getElementById('nav-lang-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMenu();
      closeNotifMenu();
      closeAccountMenu();
      closeDrawer();
      if (langMenuOpen) closeLangMenu();
      else openLangMenu();
    });

    document.getElementById('lang-popover')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.getElementById('nav-notif-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMenu();
      closeLangMenu();
      closeAccountMenu();
      closeDrawer();
      if (notifMenuOpen) closeNotifMenu();
      else openNotifMenu();
    });

    document.getElementById('notif-popover')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.getElementById('notif-guest-signin-btn')?.addEventListener('click', () => {
      closeNotifMenu();
      window.GAMMA_ACCOUNT?.open('login');
    });

    document.getElementById('notif-guest-register-btn')?.addEventListener('click', () => {
      closeNotifMenu();
      window.GAMMA_ACCOUNT?.open('register');
    });

    document.getElementById('notif-mark-all-btn')?.addEventListener('click', () => {
      window.GAMMA_ACCOUNT?.markAllNotificationsRead();
    });

    document.querySelectorAll('[data-notif-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.getAttribute('data-notif-filter') || 'all';
        if (notifFilter === next) return;
        notifFilter = next;
        renderNavAndFooter();
      });
    });

    document.querySelectorAll('.notif-feed-item[data-notif-id]').forEach((itemBtn) => {
      itemBtn.addEventListener('click', () => {
        const id = itemBtn.getAttribute('data-notif-id');
        const href = itemBtn.getAttribute('data-notif-href') || '';
        const action = itemBtn.getAttribute('data-notif-action') || '';
        closeNotifMenu();
        if (id) window.GAMMA_ACCOUNT?.markNotificationRead(id);
        if (action === 'open-a11y') {
          window.GAMMA_A11Y?.open();
        } else if (action === 'open-drawer') {
          openDrawer();
        } else if (href) {
          const targetUrl = resolvePath(href);
          window.location.href = targetUrl;
          if (currentPage === 'contact' && href.startsWith('contact.html')) {
            setTimeout(() => window.GAMMA_CONTACT?.activateHash?.(), 20);
          }
        }
      });
    });

    document.getElementById('nav-account-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMenu();
      closeLangMenu();
      closeNotifMenu();
      closeDrawer();
      const curAcc = window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.get() : null;
      if (curAcc && curAcc.signedIn) {
        if (accountMenuOpen) closeAccountMenu();
        else openAccountMenu();
      } else {
        window.GAMMA_ACCOUNT?.open();
      }
    });

    document.getElementById('account-popover')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.getElementById('acc-pop-profile')?.addEventListener('click', () => {
      closeAccountMenu();
      window.GAMMA_ACCOUNT?.open('profile');
    });

    document.getElementById('acc-pop-security')?.addEventListener('click', () => {
      closeAccountMenu();
      window.GAMMA_ACCOUNT?.open('security');
    });

    document.getElementById('acc-pop-notifs')?.addEventListener('click', () => {
      closeAccountMenu();
      openNotifMenu();
    });

    document.getElementById('acc-pop-signout')?.addEventListener('click', () => {
      closeAccountMenu();
      window.GAMMA_ACCOUNT?.signOut();
    });

    document.getElementById('nav-drawer-toggle')?.addEventListener('click', () => {
      closeMenu();
      closeLangMenu();
      closeNotifMenu();
      closeAccountMenu();
      if (drawerOpen) closeDrawer();
      else openDrawer();
    });

    document.getElementById('drawer-close-btn')?.addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop')?.addEventListener('click', closeDrawer);

    // Collapsible accordion toggles inside settings drawer
    document.querySelectorAll('[data-drawer-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-drawer-acc');
        if (!key) return;
        const nextOpen = !drawerAccState[key];
        drawerAccState[key] = nextOpen;
        const group = btn.closest('.drawer-acc-group');
        group?.classList.toggle('is-open', nextOpen);
        btn.setAttribute('aria-expanded', String(nextOpen));
      });
    });

    // Notification toggles inside settings drawer (smooth in-place switch + live badge sync)
    document.querySelectorAll('[data-drawer-notif]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.getAttribute('data-drawer-notif');
        if (!key || !window.GAMMA_ACCOUNT) return;
        suppressNavRerender = true;
        try {
          window.GAMMA_ACCOUNT.setNotification(key, chk.checked);
        } finally {
          suppressNavRerender = false;
        }
        const latest = window.GAMMA_ACCOUNT.getNotifications();
        const cnt = [latest.newGames, latest.updates, latest.roadmap].filter(Boolean).length;
        const pill = document.getElementById('drawer-notif-pill');
        if (pill) {
          const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
          pill.textContent = cnt > 0 ? `${cnt}/3` : t('notifOff');
          pill.classList.toggle('is-active', cnt > 0);
        }
      });
    });

    document.getElementById('drawer-test-notif')?.addEventListener('click', () => {
      window.GAMMA_ACCOUNT?.sendTestNotification();
    });

    // Theme picker buttons (Site + Game themes)
    document.querySelectorAll('[data-pick-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-pick-theme');
        const label = btn.getAttribute('data-theme-label') || chosen;
        if (!chosen) return;
        activeSiteTheme = chosen;
        safeSetTheme(chosen);
        if (!pageTheme) {
          document.documentElement.setAttribute('data-site-theme', chosen);
        }
        renderNavAndFooter();
        if (window.showGammaToast && window.GAMMA_I18N) {
          window.showGammaToast(`${window.GAMMA_I18N.t('toastThemeChanged')} ${label}`);
        }
      });
    });

    // Dedicated top-bar language picker buttons
    document.querySelectorAll('[data-pick-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-pick-lang');
        if (code && window.GAMMA_I18N) {
          closeLangMenu();
          window.GAMMA_I18N.setLang(code);
          const info = window.GAMMA_I18N.getLangInfo(code);
          if (window.showGammaToast) {
            window.showGammaToast(`${window.GAMMA_I18N.t('toastLangChanged')} ${info.name}`);
          }
        }
      });
    });
  }

  document.addEventListener('click', (e) => {
    if (langMenuOpen && !e.target.closest('#nav-lang-wrap')) {
      closeLangMenu();
    }
    if (notifMenuOpen && !e.target.closest('#nav-notif-wrap')) {
      closeNotifMenu();
    }
    if (accountMenuOpen && !e.target.closest('#nav-account-wrap')) {
      closeAccountMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeLangMenu();
      closeNotifMenu();
      closeAccountMenu();
    }
  });

  renderNavAndFooter();

  if (window.GAMMA_I18N) window.GAMMA_I18N.onChange(renderNavAndFooter);
  if (window.GAMMA_ACCOUNT) window.GAMMA_ACCOUNT.onChange(renderNavAndFooter);

  window.GAMMA_NAV = {
    openDrawer,
    closeDrawer,
    openLangMenu,
    closeLangMenu,
    openNotifMenu,
    closeNotifMenu,
    openAccountMenu,
    closeAccountMenu,
  };
})();
