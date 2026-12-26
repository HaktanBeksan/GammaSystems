/* ==========================================================================
   GammaGames (GG) — Demo Hesap, Profil Resmi, Şifre, Hesap Silme & Bildirim Tercihleri
   (Tamamen tarayıcı içi yerel demo hesap — sunucuya veri göndermez)
   ========================================================================== */

(function () {
  const ACC_KEY = 'gammasystems_demo_account_v1';
  const NOTIF_KEY = 'gammagames_notif_prefs_v1';

  const DEFAULT_NOTIFS = {
    newGames: true,
    updates: true,
    roadmap: true,
  };

  const AVATAR_PRESETS = [
    { id: 'cobalt', bg: 'linear-gradient(135deg,#2563EB,#38BDF8)', color: '#FFFFFF' },
    { id: 'coral', bg: 'linear-gradient(135deg,#FF5E45,#FBBF24)', color: '#FFFFFF' },
    { id: 'emerald', bg: 'linear-gradient(135deg,#0F766E,#18C479)', color: '#FFFFFF' },
    { id: 'graphite', bg: 'linear-gradient(135deg,#1D1D1F,#52525B)', color: '#FFFFFF' },
    { id: 'sapphire', bg: 'linear-gradient(135deg,#0F2040,#2563EB)', color: '#FFFFFF' },
  ];

  const listeners = new Set();

  function loadAccount() {
    try {
      const raw = localStorage.getItem(ACC_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function loadNotifications() {
    const acc = loadAccount();
    if (acc && acc.notifications) {
      return { ...DEFAULT_NOTIFS, ...acc.notifications };
    }
    try {
      const raw = localStorage.getItem(NOTIF_KEY);
      return raw ? { ...DEFAULT_NOTIFS, ...JSON.parse(raw) } : { ...DEFAULT_NOTIFS };
    } catch {
      return { ...DEFAULT_NOTIFS };
    }
  }

  function saveNotifications(prefs) {
    const next = { ...DEFAULT_NOTIFS, ...prefs };
    try {
      localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
    } catch { /* ignore */ }
    const acc = loadAccount();
    if (acc) {
      acc.notifications = next;
      try {
        localStorage.setItem(ACC_KEY, JSON.stringify(acc));
      } catch { /* ignore */ }
    }
    notify();
  }

  function setNotification(key, value) {
    const cur = loadNotifications();
    cur[key] = Boolean(value);
    saveNotifications(cur);
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    toast(t('toastNotifSaved'));
  }

  function sendTestNotification() {
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    toast(t('toastNotifSent'));
  }

  function saveAccount(acc) {
    try {
      if (acc) {
        localStorage.setItem(ACC_KEY, JSON.stringify(acc));
        if (acc.notifications) {
          localStorage.setItem(NOTIF_KEY, JSON.stringify({ ...DEFAULT_NOTIFS, ...acc.notifications }));
        }
      } else {
        localStorage.removeItem(ACC_KEY);
      }
    } catch { /* ignore */ }
    notify();
  }

  function signOutAccount() {
    const cur = loadAccount();
    if (!cur) return;
    cur.signedIn = false;
    saveAccount(cur);
    activeAuthTab = 'login';
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    toast(t('toastSignedOut'));
  }

  function notify() {
    const acc = loadAccount();
    listeners.forEach((fn) => {
      try { fn(acc); } catch { /* ignore */ }
    });
  }

  function getInitials(name) {
    const clean = (name || 'GG').trim();
    const parts = clean.split(/\s+/);
    return (parts.length > 1 ? parts[0][0] + parts[1][0] : clean.slice(0, 2)).toUpperCase();
  }

  function renderAvatarHtml(acc, sizePx) {
    const sz = sizePx || 28;
    if (!acc || !acc.signedIn) {
      return `<svg width="${Math.round(sz * 0.65)}" height="${Math.round(sz * 0.65)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M5 20c0-3.8 3.1-6.5 7-6.5s7 2.7 7 6.5"/></svg>`;
    }
    if (acc.avatarDataUrl) {
      return `<img src="${acc.avatarDataUrl}" alt="${acc.name}" class="acc-avatar-img" style="width:${sz}px;height:${sz}px" />`;
    }
    const preset = AVATAR_PRESETS.find((p) => p.id === acc.avatarPreset) || AVATAR_PRESETS[0];
    return `<span class="acc-avatar-badge" style="width:${sz}px;height:${sz}px;background:${preset.bg};color:${preset.color};font-size:${Math.round(sz * 0.4)}px">${getInitials(acc.name)}</span>`;
  }

  function resizeImageToDataUrl(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        cb(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  let activeAuthTab = 'register';
  let activeSettingsTab = 'profile';
  let confirmingDelete = false;

  function toast(msg) {
    if (window.showGammaToast) window.showGammaToast(msg);
  }

  function renderModalContent() {
    const overlay = document.getElementById('gamma-account-modal');
    if (!overlay) return;
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    const acc = loadAccount();
    const body = overlay.querySelector('#gamma-account-body');

    if (!acc || !acc.signedIn) {
      body.innerHTML = `
        <div class="modal-header">
          <div>
            <div class="eyebrow" style="margin-bottom:4px">${t('accDemoBadge')}</div>
            <h3 class="card-title">${t('accSignInTitle')}</h3>
          </div>
          <button type="button" class="modal-close" id="acc-close-btn" aria-label="Kapat">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <p class="body-copy" style="font-size:0.88rem;margin-bottom:18px">${t('accSignInDesc')}</p>

        <div class="acc-tabs">
          <button type="button" class="acc-tab ${activeAuthTab === 'register' ? 'active' : ''}" data-auth-tab="register">${t('accTabRegister')}</button>
          <button type="button" class="acc-tab ${activeAuthTab === 'login' ? 'active' : ''}" data-auth-tab="login">${t('accTabLogin')}</button>
        </div>

        ${
          activeAuthTab === 'register'
            ? `<form id="acc-register-form" class="acc-form">
                <div class="field">
                  <label for="acc-reg-name">${t('accDisplayName')}</label>
                  <input id="acc-reg-name" type="text" required maxlength="32" placeholder="Gamma Oyuncusu" />
                </div>
                <div class="field">
                  <label for="acc-reg-email">${t('accEmail')}</label>
                  <input id="acc-reg-email" type="email" required placeholder="ornek@eposta.com" />
                </div>
                <div class="field">
                  <label for="acc-reg-pass">${t('accPassword')}</label>
                  <input id="acc-reg-pass" type="password" required minlength="4" placeholder="••••••" />
                </div>
                <label class="acc-check-row">
                  <input id="acc-reg-notif" type="checkbox" checked />
                  <span>${t('accNotifyOptIn')}</span>
                </label>
                <button type="submit" class="btn btn-primary" style="width:100%;margin-top:6px">${t('accCreateBtn')}</button>
              </form>`
            : `<form id="acc-login-form" class="acc-form">
                <div class="field">
                  <label for="acc-log-email">${t('accEmail')}</label>
                  <input id="acc-log-email" type="email" required value="${acc ? acc.email : ''}" placeholder="ornek@eposta.com" />
                </div>
                <div class="field">
                  <label for="acc-log-pass">${t('accPassword')}</label>
                  <input id="acc-log-pass" type="password" required placeholder="••••••" />
                </div>
                <button type="submit" class="btn btn-primary" style="width:100%;margin-top:6px">${t('accLoginBtn')}</button>
              </form>`
        }
      `;

      body.querySelector('#acc-close-btn').addEventListener('click', closeAccount);
      body.querySelectorAll('[data-auth-tab]').forEach((b) => {
        b.addEventListener('click', () => {
          activeAuthTab = b.getAttribute('data-auth-tab');
          renderModalContent();
        });
      });

      const regForm = body.querySelector('#acc-register-form');
      if (regForm) {
        regForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = body.querySelector('#acc-reg-name').value.trim();
          const email = body.querySelector('#acc-reg-email').value.trim();
          const password = body.querySelector('#acc-reg-pass').value;
          const notifyOn = body.querySelector('#acc-reg-notif').checked;
          if (password.length < 4) {
            toast(t('toastPassShort'));
            return;
          }
          saveAccount({
            name: name || 'Oyuncu',
            email,
            password,
            avatarPreset: 'cobalt',
            avatarDataUrl: '',
            signedIn: true,
            notifications: {
              newGames: notifyOn,
              updates: notifyOn,
              roadmap: notifyOn,
            },
          });
          activeSettingsTab = 'profile';
          toast(t('toastAccountCreated'));
          closeAccount();
        });
      }

      const logForm = body.querySelector('#acc-login-form');
      if (logForm) {
        logForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const email = body.querySelector('#acc-log-email').value.trim();
          const pass = body.querySelector('#acc-log-pass').value;
          const existing = loadAccount();
          if (existing && existing.email.toLowerCase() === email.toLowerCase() && existing.password === pass) {
            existing.signedIn = true;
            saveAccount(existing);
            toast(t('toastLoggedIn'));
            closeAccount();
          } else {
            toast(t('toastLoginError'));
          }
        });
      }
      return;
    }

    // SIGNED-IN ACCOUNT SETTINGS VIEW (Profile & Security — Notifications live in Settings Drawer!)
    if (activeSettingsTab !== 'profile' && activeSettingsTab !== 'security') {
      activeSettingsTab = 'profile';
    }

    body.innerHTML = `
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:14px">
          ${renderAvatarHtml(acc, 48)}
          <div>
            <div class="eyebrow" style="margin-bottom:2px">${t('accDemoBadge')}</div>
            <h3 class="card-title" style="font-size:1.15rem">${acc.name}</h3>
            <div style="font-size:0.8rem;color:var(--text-tertiary)">${acc.email}</div>
          </div>
        </div>
        <button type="button" class="modal-close" id="acc-close-btn" aria-label="Kapat">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="acc-tabs">
        <button type="button" class="acc-tab ${activeSettingsTab === 'profile' ? 'active' : ''}" data-set-tab="profile">${t('accProfileTab')}</button>
        <button type="button" class="acc-tab ${activeSettingsTab === 'security' ? 'active' : ''}" data-set-tab="security">${t('accSecurityTab')}</button>
      </div>

      ${
        activeSettingsTab === 'profile'
          ? `<form id="acc-profile-form" class="acc-form">
              <div class="field">
                <label>${t('accAvatarLabel')}</label>
                <div class="acc-avatar-picker">
                  <div class="acc-preset-row">
                    ${AVATAR_PRESETS.map(
                      (p) => `<button type="button" class="acc-preset-dot ${!acc.avatarDataUrl && acc.avatarPreset === p.id ? 'active' : ''}" data-avatar-preset="${p.id}" style="background:${p.bg}" aria-label="${p.id}"></button>`
                    ).join('')}
                  </div>
                  <div class="acc-photo-actions">
                    <label class="btn btn-secondary btn-sm" style="cursor:pointer">
                      ${t('accUploadPhoto')}
                      <input type="file" id="acc-photo-input" accept="image/*" hidden />
                    </label>
                    ${acc.avatarDataUrl ? `<button type="button" class="btn btn-secondary btn-sm" id="acc-remove-photo">${t('accRemovePhoto')}</button>` : ''}
                  </div>
                </div>
              </div>
              <div class="field">
                <label for="acc-edit-name">${t('accDisplayName')}</label>
                <input id="acc-edit-name" type="text" required maxlength="32" value="${acc.name}" />
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%">${t('accSaveProfile')}</button>
            </form>`
          : `<div class="acc-form">
              <form id="acc-pass-form" class="acc-form">
                <div class="field">
                  <label for="acc-cur-pass">${t('accCurrentPass')}</label>
                  <input id="acc-cur-pass" type="password" required />
                </div>
                <div class="field">
                  <label for="acc-new-pass">${t('accNewPass')}</label>
                  <input id="acc-new-pass" type="password" required minlength="4" />
                </div>
                <button type="submit" class="btn btn-secondary" style="width:100%">${t('accUpdatePassBtn')}</button>
              </form>

              <div class="acc-divider"></div>

              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
                <button type="button" class="btn btn-secondary btn-sm" id="acc-signout-btn">${t('accSignOutBtn')}</button>
              </div>

              <div class="acc-danger-box">
                <strong>${t('accDangerTitle')}</strong>
                <p>${t('accDangerDesc')}</p>
                ${
                  !confirmingDelete
                    ? `<button type="button" class="btn btn-danger btn-sm" id="acc-delete-init">${t('accDeleteBtn')}</button>`
                    : `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px">
                        <button type="button" class="btn btn-danger btn-sm" id="acc-delete-confirm">${t('accDeleteConfirm')}</button>
                        <button type="button" class="btn btn-secondary btn-sm" id="acc-delete-cancel">${t('accCancel')}</button>
                      </div>`
                }
              </div>
            </div>`
      }
    `;

    body.querySelector('#acc-close-btn').addEventListener('click', closeAccount);
    body.querySelectorAll('[data-set-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        activeSettingsTab = b.getAttribute('data-set-tab');
        confirmingDelete = false;
        renderModalContent();
      });
    });

    // Profile handlers
    body.querySelectorAll('[data-avatar-preset]').forEach((b) => {
      b.addEventListener('click', () => {
        const cur = loadAccount();
        if (!cur) return;
        cur.avatarPreset = b.getAttribute('data-avatar-preset');
        cur.avatarDataUrl = '';
        saveAccount(cur);
        renderModalContent();
      });
    });

    const photoInput = body.querySelector('#acc-photo-input');
    if (photoInput) {
      photoInput.addEventListener('change', () => {
        const file = photoInput.files?.[0];
        if (!file) return;
        resizeImageToDataUrl(file, (url) => {
          const cur = loadAccount();
          if (!cur) return;
          cur.avatarDataUrl = url;
          saveAccount(cur);
          toast(t('toastProfileSaved'));
          renderModalContent();
        });
      });
    }

    body.querySelector('#acc-remove-photo')?.addEventListener('click', () => {
      const cur = loadAccount();
      if (!cur) return;
      cur.avatarDataUrl = '';
      saveAccount(cur);
      renderModalContent();
    });

    body.querySelector('#acc-profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cur = loadAccount();
      if (!cur) return;
      cur.name = body.querySelector('#acc-edit-name').value.trim() || cur.name;
      saveAccount(cur);
      toast(t('toastProfileSaved'));
      renderModalContent();
    });

    // Security handlers
    body.querySelector('#acc-pass-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const cur = loadAccount();
      if (!cur) return;
      const curP = body.querySelector('#acc-cur-pass').value;
      const newP = body.querySelector('#acc-new-pass').value;
      if (curP !== cur.password) {
        toast(t('toastPassWrong'));
        return;
      }
      if (newP.length < 4) {
        toast(t('toastPassShort'));
        return;
      }
      cur.password = newP;
      saveAccount(cur);
      toast(t('toastPassUpdated'));
      renderModalContent();
    });

    body.querySelector('#acc-signout-btn')?.addEventListener('click', () => {
      signOutAccount();
      renderModalContent();
    });

    body.querySelector('#acc-delete-init')?.addEventListener('click', () => {
      confirmingDelete = true;
      renderModalContent();
    });

    body.querySelector('#acc-delete-cancel')?.addEventListener('click', () => {
      confirmingDelete = false;
      renderModalContent();
    });

    body.querySelector('#acc-delete-confirm')?.addEventListener('click', () => {
      confirmingDelete = false;
      saveAccount(null);
      activeAuthTab = 'register';
      toast(t('toastDeleted'));
      renderModalContent();
    });
  }

  function ensureModal() {
    let overlay = document.getElementById('gamma-account-modal');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'gamma-account-modal';
    overlay.className = 'modal-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `<div class="modal-card acc-modal-card" id="gamma-account-body"></div>`;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeAccount();
    });
    return overlay;
  }

  function openAccount(initialTab) {
    ensureModal();
    confirmingDelete = false;
    if (initialTab === 'profile' || initialTab === 'security') {
      activeSettingsTab = initialTab;
    } else if (initialTab === 'login' || initialTab === 'register') {
      activeAuthTab = initialTab;
    }
    renderModalContent();
    const overlay = document.getElementById('gamma-account-modal');
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function closeAccount() {
    const overlay = document.getElementById('gamma-account-modal');
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAccount();
  });

  if (window.GAMMA_I18N) {
    window.GAMMA_I18N.onChange(() => {
      const overlay = document.getElementById('gamma-account-modal');
      if (overlay && overlay.classList.contains('is-open')) renderModalContent();
    });
  }

  const FEED_READ_KEY = 'gammagames_notif_read_v1';
  const CUSTOM_FEED_KEY = 'gammagames_custom_notifs_v1';

  function loadReadIds() {
    try {
      const raw = localStorage.getItem(FEED_READ_KEY);
      return raw ? new Set(JSON.parse(raw)) : new Set();
    } catch {
      return new Set();
    }
  }

  function saveReadIds(set) {
    try {
      localStorage.setItem(FEED_READ_KEY, JSON.stringify(Array.from(set)));
    } catch { /* ignore */ }
  }

  function loadCustomFeed() {
    try {
      const raw = localStorage.getItem(CUSTOM_FEED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCustomFeed(items) {
    try {
      localStorage.setItem(CUSTOM_FEED_KEY, JSON.stringify(items.slice(0, 25)));
    } catch { /* ignore */ }
  }

  function pushFeedNotification(entry) {
    if (!entry || !entry.title) return;
    const list = loadCustomFeed();
    const id = entry.id || `custom-${Date.now()}`;
    list.unshift({
      id,
      category: entry.category || 'site',
      prefKey: entry.prefKey || 'updates',
      title: entry.title,
      desc: entry.desc || '',
      href: entry.href || '',
      action: entry.action || '',
      dateLabel: entry.dateLabel || '',
      isCustom: true,
    });
    saveCustomFeed(list);
    notify();
  }

  function getBuiltInFeed() {
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    return [
      {
        id: 'feed-bm-beta',
        category: 'game',
        prefKey: 'updates',
        title: t('notifFeedBmBetaTitle'),
        desc: t('notifFeedBmBetaDesc'),
        href: 'games/block-master.html#indir',
        tag: t('notifTagGame'),
      },
      {
        id: 'feed-bm-online',
        category: 'game',
        prefKey: 'updates',
        title: t('notifFeedBmOnlineTitle'),
        desc: t('notifFeedBmOnlineDesc'),
        href: 'games/block-master.html#guncellemeler',
        tag: t('notifTagGame'),
      },
      {
        id: 'feed-site-contact',
        category: 'site',
        prefKey: 'roadmap',
        title: t('notifFeedContactTitle'),
        desc: t('notifFeedContactDesc'),
        href: 'contact.html#geri-bildirim',
        tag: t('notifTagSite'),
      },
      {
        id: 'feed-site-a11y',
        category: 'site',
        prefKey: 'roadmap',
        title: t('notifFeedA11yTitle'),
        desc: t('notifFeedA11yDesc'),
        action: 'open-a11y',
        tag: t('notifTagSite'),
      },
      {
        id: 'feed-site-themes',
        category: 'site',
        prefKey: 'newGames',
        title: t('notifFeedThemesTitle'),
        desc: t('notifFeedThemesDesc'),
        action: 'open-drawer',
        tag: t('notifTagSite'),
      },
    ];
  }

  function getNotificationFeed() {
    const readSet = loadReadIds();
    const t = window.GAMMA_I18N ? window.GAMMA_I18N.t : (k) => k;
    const custom = loadCustomFeed().map((item) => ({
      ...item,
      tag: item.category === 'game' ? t('notifTagGame') : item.category === 'ticket' ? t('notifTagTicket') : t('notifTagSite'),
    }));
    const all = [...custom, ...getBuiltInFeed()];
    return all.map((item) => ({ ...item, read: readSet.has(item.id) }));
  }

  function getUnreadCount() {
    const acc = loadAccount();
    if (!acc || !acc.signedIn) return 0;
    return getNotificationFeed().filter((i) => !i.read).length;
  }

  function markNotificationRead(id) {
    if (!id) return;
    const readSet = loadReadIds();
    if (!readSet.has(id)) {
      readSet.add(id);
      saveReadIds(readSet);
      notify();
    }
  }

  function markAllNotificationsRead() {
    const readSet = loadReadIds();
    getNotificationFeed().forEach((i) => readSet.add(i.id));
    saveReadIds(readSet);
    notify();
  }

  window.GAMMA_ACCOUNT = {
    open: openAccount,
    close: closeAccount,
    signOut: signOutAccount,
    get: loadAccount,
    getNotifications: loadNotifications,
    setNotification,
    sendTestNotification,
    getNotificationFeed,
    getUnreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    pushFeedNotification,
    renderAvatarHtml,
    onChange: (fn) => listeners.add(fn),
  };
})();
