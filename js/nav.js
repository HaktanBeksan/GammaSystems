/* ==========================================================================
   GammaSystems Shared Apple-Style Navigation, Hover Mega-Dropdowns & Theme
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

  /* 1. Restore saved main-site theme (safe on file:// protocol too) */
  const THEME_KEY = 'gammasystems_site_theme';
  const safeGetTheme = () => {
    try { return localStorage.getItem(THEME_KEY) || 'light'; } catch { return 'light'; }
  };
  const safeSetTheme = (val) => {
    try { localStorage.setItem(THEME_KEY, val); } catch { /* ignore on restricted file:// */ }
  };
  const savedTheme = safeGetTheme();
  if (!pageTheme) {
    document.documentElement.setAttribute('data-site-theme', savedTheme);
  }

  /* 2. Build Brand SVG Mark (Clean Geometric Gamma Cube) */
  const brandSvg = `
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" stroke="currentColor" stroke-width="1.9"/>
      <path d="M8.2 8.2H15.8M8.2 8.2V15.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="14.6" cy="14.6" r="2" fill="var(--accent)"/>
    </svg>
  `;

  const chevronSvg = `
    <svg class="nav-chevron" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 4.25L6 7.75L9.5 4.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  /* 3. Render Games List HTML inside "Oyunlarımız" Dropdown & Mobile Drawer (unique IDs) */
  const renderGamesCards = (prefix) =>
    cfg.games
      .map(
        (game) => `
      <li>
        <a href="${resolvePath(game.pagePath)}" class="dd-game-card" id="${prefix}-game-${game.id}">
          <img src="${resolvePath(game.iconPath)}" alt="${game.name} ikonu" class="dd-game-icon" />
          <div class="dd-game-info">
            <div class="dd-game-name">${game.name}</div>
            <div class="dd-game-meta">${game.genre}</div>
            <div class="dd-swatches" aria-label="${game.name} tema renkleri">
              ${game.themeSwatches.map((c) => `<span style="background:${c}"></span>`).join('')}
            </div>
          </div>
        </a>
      </li>`
      )
      .join('');

  const desktopGamesCardsHtml = renderGamesCards('dd');
  const mobileGamesCardsHtml = renderGamesCards('mob');

  /* 4. Right-Side Theme Control (Switchable on main site, Game Theme Badge on game pages) */
  const activeGame = cfg.games.find((g) => g.id === pageTheme);
  const rightThemeControl = activeGame
    ? `
      <div class="game-theme-badge" title="Aktif Oyun Teması: ${activeGame.themeName}">
        <span class="game-theme-dots">
          ${activeGame.themeSwatches.slice(0, 4).map((c) => `<span style="background:${c}"></span>`).join('')}
        </span>
        <span>${activeGame.name} Teması</span>
      </div>`
    : `
      <div class="theme-switcher" role="group" aria-label="Ana site teması">
        ${cfg.siteThemes
          .map(
            (t) => `
          <button
            type="button"
            class="theme-dot-btn ${savedTheme === t.id ? 'active' : ''}"
            data-set-theme="${t.id}"
            aria-pressed="${savedTheme === t.id}"
            title="${t.label} Tema"
          >
            <span class="theme-swatch-dot" style="background:${t.dot}"></span>
            <span class="theme-label">${t.label}</span>
          </button>`
          )
          .join('')}
      </div>`;

  /* 5. Inject Header, Backdrop, Curtain Dropdown, and Mobile Drawer */
  const navMount = document.getElementById('site-nav-mount');
  if (navMount) {
    navMount.innerHTML = `
      <header class="site-header" id="site-header">
        <div class="nav-inner">
          <a href="${resolvePath('index.html')}" class="brand-link" id="nav-brand">
            <span class="brand-mark">${brandSvg}</span>
            <span>${cfg.studioName}</span>
          </a>

          <nav aria-label="Ana gezinme">
            <ul class="nav-tabs" id="nav-tabs">
              <li class="nav-item">
                <a
                  href="${resolvePath('index.html')}"
                  class="nav-trigger ${currentPage === 'home' ? 'is-current' : ''}"
                  data-dropdown="home"
                  aria-expanded="false"
                  id="tab-home"
                >Anasayfa ${chevronSvg}</a>
              </li>
              <li class="nav-item">
                <a
                  href="${resolvePath('index.html#oyunlarimiz')}"
                  class="nav-trigger ${currentPage === 'games' ? 'is-current' : ''}"
                  data-dropdown="games"
                  aria-expanded="false"
                  id="tab-games"
                >Oyunlarımız ${chevronSvg}</a>
              </li>
              <li class="nav-item">
                <a
                  href="${resolvePath('about.html')}"
                  class="nav-trigger ${currentPage === 'about' ? 'is-current' : ''}"
                  data-dropdown="about"
                  aria-expanded="false"
                  id="tab-about"
                >Hakkımızda ${chevronSvg}</a>
              </li>
              <li class="nav-item">
                <a
                  href="${resolvePath('help.html')}"
                  class="nav-trigger ${currentPage === 'help' ? 'is-current' : ''}"
                  data-dropdown="help"
                  aria-expanded="false"
                  id="tab-help"
                >Yardım ${chevronSvg}</a>
              </li>
            </ul>
          </nav>

          <div class="nav-actions">
            ${rightThemeControl}
            <button
              type="button"
              class="mobile-menu-btn"
              id="mobile-menu-toggle"
              aria-label="Menüyü aç"
              aria-expanded="false"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <line x1="4" y1="7" x2="20" y2="7"></line>
                <line x1="4" y1="12" x2="20" y2="12"></line>
                <line x1="4" y1="17" x2="20" y2="17"></line>
              </svg>
            </button>
          </div>
        </div>
      </header>

      <div class="nav-backdrop" id="nav-backdrop" aria-hidden="true"></div>

      <div class="nav-curtain" id="nav-curtain" role="region" aria-label="Açılır menü">
        <div class="curtain-inner">
          <!-- ANASAYFA DROPDOWN -->
          <div class="dropdown-panel" data-panel="home">
            <div>
              <div class="dd-col-label">Anasayfa</div>
              <ul class="dd-list">
                <li><a class="dd-link-lg" href="${resolvePath('index.html')}">Genel Bakış</a></li>
                <li><a class="dd-link-lg" href="${resolvePath('index.html#oyunlarimiz')}">Öne Çıkan Oyun</a></li>
                <li><a class="dd-link-lg" href="${resolvePath('index.html#yaklasim')}">Tasarım Yapısı</a></li>
              </ul>
            </div>
            <div>
              <div class="dd-col-label">Hızlı Erişim</div>
              <ul class="dd-list">
                <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html')}">Block Master Sayfasına Git</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#indir')}">Block Master İndirme Seçenekleri</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('help.html')}">Yardım & İletişim</a></li>
              </ul>
            </div>
            <div>
              <div class="dd-note-box">
                <div class="dd-note-title">${cfg.studioName}</div>
                <div class="dd-note-text">Ana site teması üst menüden değiştirilebilir; her oyun sayfası ise oyunun kendi ana tema renkleriyle açılır.</div>
              </div>
            </div>
          </div>

          <!-- OYUNLARIMIZ DROPDOWN -->
          <div class="dropdown-panel" data-panel="games">
            <div>
              <div class="dd-col-label">Oyunlarımız</div>
              <ul class="dd-list">
                ${desktopGamesCardsHtml}
              </ul>
            </div>
            <div>
              <div class="dd-col-label">Block Master Kısayolları</div>
              <ul class="dd-list">
                <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#modlar')}">BLAST &amp; FALL Oyun Modları</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#duello')}">1v1 Bluetooth &amp; Yakın Ağ Düellosu</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#temalar')}">Oyun İçi Renk &amp; Blok Temaları</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('games/block-master.html#indir')}">İndir (Android, iOS, PWA)</a></li>
              </ul>
            </div>
            <div>
              <div class="dd-note-box">
                <div class="dd-note-title">Yeni Oyunlar Yolda</div>
                <div class="dd-note-text">Şu an katalogda ilk oyunumuz <strong>Block Master</strong> yer alıyor. Yeni projeler eklendikçe her biri kendi renk paletiyle burada listelenecek.</div>
              </div>
            </div>
          </div>

          <!-- HAKKIMIZDA DROPDOWN -->
          <div class="dropdown-panel" data-panel="about">
            <div>
              <div class="dd-col-label">GammaSystems</div>
              <ul class="dd-list">
                <li><a class="dd-link-lg" href="${resolvePath('about.html')}">Hakkımızda</a></li>
                <li><a class="dd-link-lg" href="${resolvePath('about.html#bilgiler')}">Stüdyo Bilgileri</a></li>
              </ul>
            </div>
            <div>
              <div class="dd-col-label">Bölümler</div>
              <ul class="dd-list">
                <li><a class="dd-link-sm" href="${resolvePath('about.html#bilgiler')}">Stüdyo Hikâyesi (Yakında)</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('about.html#bilgiler')}">Ekip Bilgileri (Yakında)</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('index.html#oyunlarimiz')}">Geliştirdiğimiz Oyunlar</a></li>
              </ul>
            </div>
            <div>
              <div class="dd-note-box">
                <div class="dd-note-title">Bilgiler Güncellenecek</div>
                <div class="dd-note-text">Hakkımızda bilgileri şu an için bilinçli olarak boş bırakılmıştır; gerçek stüdyo bilgileri paylaşıldığında eklenecektir.</div>
              </div>
            </div>
          </div>

          <!-- YARDIM DROPDOWN -->
          <div class="dropdown-panel" data-panel="help">
            <div>
              <div class="dd-col-label">Yardım &amp; Destek</div>
              <ul class="dd-list">
                <li><a class="dd-link-lg" href="${resolvePath('help.html')}">Yardım Merkezi</a></li>
                <li><a class="dd-link-lg" href="${resolvePath('help.html#sss')}">Sıkça Sorulan Sorular</a></li>
                <li><a class="dd-link-lg" href="${resolvePath('help.html#iletisim')}">İletişim</a></li>
              </ul>
            </div>
            <div>
              <div class="dd-col-label">Belgeler &amp; Gizlilik</div>
              <ul class="dd-list">
                <li><a class="dd-link-sm" href="${resolvePath('privacy-policy.html')}">Block Master Gizlilik Politikası</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('help.html#sss')}">Yerel Veri Sıfırlama</a></li>
                <li><a class="dd-link-sm" href="${resolvePath('help.html#iletisim')}">Demo İletişim E-postaları</a></li>
              </ul>
            </div>
            <div>
              <div class="dd-note-box">
                <div class="dd-note-title">Destek E-postası (Demo)</div>
                <div class="dd-note-text">${cfg.contacts.support.email}<br/>Tam sürüme geçildiğinde gerçek iletişim adresleriyle güncellenecektir.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MOBILE ACCORDION DRAWER -->
      <div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
        <div class="mobile-acc-item">
          <button type="button" class="mobile-acc-btn">Anasayfa ${chevronSvg}</button>
          <div class="mobile-acc-body">
            <ul class="dd-list">
              <li><a class="dd-link-sm" href="${resolvePath('index.html')}">Genel Bakış</a></li>
              <li><a class="dd-link-sm" href="${resolvePath('index.html#oyunlarimiz')}">Öne Çıkan Oyun</a></li>
              <li><a class="dd-link-sm" href="${resolvePath('index.html#yaklasim')}">Tasarım Yapısı</a></li>
            </ul>
          </div>
        </div>
        <div class="mobile-acc-item open">
          <button type="button" class="mobile-acc-btn">Oyunlarımız ${chevronSvg}</button>
          <div class="mobile-acc-body">
            <ul class="dd-list">${mobileGamesCardsHtml}</ul>
          </div>
        </div>
        <div class="mobile-acc-item">
          <button type="button" class="mobile-acc-btn">Hakkımızda ${chevronSvg}</button>
          <div class="mobile-acc-body">
            <ul class="dd-list">
              <li><a class="dd-link-sm" href="${resolvePath('about.html')}">Hakkımızda Sayfası</a></li>
              <li><a class="dd-link-sm" href="${resolvePath('about.html#bilgiler')}">Stüdyo Bilgileri (Yakında)</a></li>
            </ul>
          </div>
        </div>
        <div class="mobile-acc-item">
          <button type="button" class="mobile-acc-btn">Yardım ${chevronSvg}</button>
          <div class="mobile-acc-body">
            <ul class="dd-list">
              <li><a class="dd-link-sm" href="${resolvePath('help.html')}">Yardım Merkezi</a></li>
              <li><a class="dd-link-sm" href="${resolvePath('help.html#sss')}">Sıkça Sorulan Sorular</a></li>
              <li><a class="dd-link-sm" href="${resolvePath('help.html#iletisim')}">İletişim</a></li>
              <li><a class="dd-link-sm" href="${resolvePath('privacy-policy.html')}">Gizlilik Politikası</a></li>
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  /* 6. Inject Shared Footer */
  const footerMount = document.getElementById('site-footer-mount');
  if (footerMount) {
    footerMount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <a href="${resolvePath('index.html')}" class="brand-link">
                <span class="brand-mark">${brandSvg}</span>
                <span>${cfg.studioName}</span>
              </a>
              <p class="footer-brand-desc">Oyun geliştirme stüdyosu. Her oyun için sade, akıcı ve kendi dünyasına özgü deneyimler.</p>
            </div>
            <div>
              <div class="footer-col-title">Oyunlarımız</div>
              <ul class="footer-links">
                ${cfg.games.map((g) => `<li><a href="${resolvePath(g.pagePath)}">${g.name}</a></li>`).join('')}
                <li><a href="${resolvePath('games/block-master.html#indir')}">İndirme Merkezi</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-col-title">Stüdyo</div>
              <ul class="footer-links">
                <li><a href="${resolvePath('index.html')}">Anasayfa</a></li>
                <li><a href="${resolvePath('about.html')}">Hakkımızda</a></li>
              </ul>
            </div>
            <div>
              <div class="footer-col-title">Yardım</div>
              <ul class="footer-links">
                <li><a href="${resolvePath('help.html')}">Yardım Merkezi</a></li>
                <li><a href="${resolvePath('help.html#sss')}">Sıkça Sorulan Sorular</a></li>
                <li><a href="${resolvePath('help.html#iletisim')}">İletişim (Demo)</a></li>
                <li><a href="${resolvePath('privacy-policy.html')}">Gizlilik Politikası</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>&copy; ${cfg.year} ${cfg.studioName}. Tüm hakları saklıdır.</span>
            <span>İletişim (Demo): ${cfg.contacts.general.email}</span>
          </div>
        </div>
      </footer>
    `;
  }

  /* 7. Hover-Triggered Apple Mega-Dropdown Controller */
  const header = document.getElementById('site-header');
  const curtain = document.getElementById('nav-curtain');
  const backdrop = document.getElementById('nav-backdrop');
  const triggers = Array.from(document.querySelectorAll('.nav-trigger[data-dropdown]'));
  const panels = Array.from(document.querySelectorAll('.dropdown-panel[data-panel]'));

  let activeMenu = null;
  let closeTimer = null;

  function openMenu(name) {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    if (activeMenu === name) return;
    activeMenu = name;

    header?.classList.add('dropdown-open');
    curtain?.classList.add('is-open');
    backdrop?.classList.add('is-open');

    triggers.forEach((t) => {
      const isMatch = t.dataset.dropdown === name;
      t.classList.toggle('is-open', isMatch);
      t.setAttribute('aria-expanded', String(isMatch));
    });

    panels.forEach((p) => {
      p.classList.toggle('active', p.dataset.panel === name);
    });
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
    triggers.forEach((t) => {
      t.classList.remove('is-open');
      t.setAttribute('aria-expanded', 'false');
    });
    panels.forEach((p) => p.classList.remove('active'));
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('mouseenter', () => openMenu(trigger.dataset.dropdown));
    trigger.addEventListener('focus', () => openMenu(trigger.dataset.dropdown));
  });

  header?.addEventListener('mouseenter', () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  });
  header?.addEventListener('mouseleave', scheduleClose);

  curtain?.addEventListener('mouseenter', () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  });
  curtain?.addEventListener('mouseleave', scheduleClose);
  backdrop?.addEventListener('click', closeMenu);
  backdrop?.addEventListener('mouseenter', scheduleClose);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      closeMobileDrawer();
    }
  });

  /* 8. Main-Site Theme Switcher */
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-set-theme');
      if (!target) return;
      document.documentElement.setAttribute('data-site-theme', target);
      safeSetTheme(target);
      document.querySelectorAll('[data-set-theme]').forEach((b) => {
        const active = b.getAttribute('data-set-theme') === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
    });
  });

  /* 9. Mobile Drawer & Accordion */
  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function closeMobileDrawer() {
    mobileDrawer?.classList.remove('is-open');
    mobileDrawer?.setAttribute('aria-hidden', 'true');
    mobileBtn?.setAttribute('aria-expanded', 'false');
  }

  mobileBtn?.addEventListener('click', () => {
    const isOpen = mobileDrawer?.classList.toggle('is-open');
    mobileDrawer?.setAttribute('aria-hidden', String(!isOpen));
    mobileBtn?.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });

  document.querySelectorAll('.mobile-acc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.parentElement?.classList.toggle('open');
    });
  });
})();
