/* ==========================================================================
   GammaGames (GG) — İletişim Merkezi, Hata (200kr) & Çoklu Konu Öneri (100kr),
   Görsel Ekleme, Destek, Reklam & Talepler Kayıt/Yanıt Takibi
   ========================================================================== */

(function () {
  const TICKETS_KEY = 'gammagames_tickets_v1';
  const BUG_MAX = 200;
  const SUGG_MAX = 100;

  const t = (key) => (window.GAMMA_I18N ? window.GAMMA_I18N.t(key) : key);
  const toast = (msg) => { if (window.showGammaToast) window.showGammaToast(msg); };
  const escHtml = (str) =>
    String(str ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const GAME_TOPICS = [
    { id: 'blast', nameKey: 'topicGameBlast', descKey: 'topicGameBlastDesc' },
    { id: 'fall', nameKey: 'topicGameFall', descKey: 'topicGameFallDesc' },
    { id: 'duel', nameKey: 'topicGame1v1', descKey: 'topicGame1v1Desc' },
    { id: 'controls', nameKey: 'topicGameControls', descKey: 'topicGameControlsDesc' },
    { id: 'visuals', nameKey: 'topicGameVisuals', descKey: 'topicGameVisualsDesc' },
    { id: 'missions', nameKey: 'topicGameMissions', descKey: 'topicGameMissionsDesc' },
    { id: 'audio', nameKey: 'topicGameAudio', descKey: 'topicGameAudioDesc' },
    { id: 'perf', nameKey: 'topicGamePerf', descKey: 'topicGamePerfDesc' },
    { id: 'newmode', nameKey: 'topicGameNewMode', descKey: 'topicGameNewModeDesc' },
  ];

  const SITE_TOPICS = [
    { id: 'home', nameKey: 'topicSiteHome', descKey: 'topicSiteHomeDesc' },
    { id: 'demo', nameKey: 'topicSiteDemo', descKey: 'topicSiteDemoDesc' },
    { id: 'themes', nameKey: 'topicSiteThemes', descKey: 'topicSiteThemesDesc' },
    { id: 'a11y', nameKey: 'topicSiteA11y', descKey: 'topicSiteA11yDesc' },
    { id: 'account', nameKey: 'topicSiteAccount', descKey: 'topicSiteAccountDesc' },
    { id: 'search', nameKey: 'topicSiteSearch', descKey: 'topicSiteSearchDesc' },
    { id: 'mobile', nameKey: 'topicSiteMobile', descKey: 'topicSiteMobileDesc' },
    { id: 'feature', nameKey: 'topicSiteFeature', descKey: 'topicSiteFeatureDesc' },
  ];

  let activeTab = 'feedback';
  let ticketFilter = 'all';
  let lastCreatedTicketId = '';

  const fbState = {
    type: '',       // 'bug' | 'suggestion'
    target: '',     // 'site' | 'game'
    gameId: '',     // e.g. 'block-master'
    platform: '',   // 'Android' | 'iOS'
    bugText: '',
    bugImage: null, // { dataUrl, name }
    topicDdOpen: false,
    topics: [],     // [{ id, labelKey, text, image: { dataUrl, name } | null }]
  };

  let csPlatform = 'Android';

  /* ========================================================================
     LocalStorage Ticket Persistence
     ======================================================================== */
  function loadTickets() {
    try {
      const raw = localStorage.getItem(TICKETS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveTickets(list) {
    try {
      localStorage.setItem(TICKETS_KEY, JSON.stringify(list.slice(0, 40)));
      return true;
    } catch {
      toast(t('fbStorageWarn'));
      return false;
    }
  }

  function formatNow() {
    try {
      const lang = window.GAMMA_I18N ? window.GAMMA_I18N.getLang() : 'tr';
      return new Intl.DateTimeFormat(lang, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date());
    } catch {
      return new Date().toLocaleString();
    }
  }

  function makeTicketId() {
    return `GG-${Math.floor(1000 + Math.random() * 9000)}`;
  }

  /* ========================================================================
     Safe Client-Side Image Compression (keeps localStorage lean)
     ======================================================================== */
  function compressImageFile(file, cb) {
    if (!file || !file.type.startsWith('image/')) {
      toast(t('fbImgInvalid'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 480;
        let w = img.width;
        let h = img.height;
        if (w > maxSide || h > maxSide) {
          if (w >= h) {
            h = Math.round((h * maxSide) / w);
            w = maxSide;
          } else {
            w = Math.round((w * maxSide) / h);
            h = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, w);
        canvas.height = Math.max(1, h);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        cb({
          dataUrl: canvas.toDataURL('image/jpeg', 0.72),
          name: file.name || 'ekran-goruntusu.jpg',
        });
      };
      img.onerror = () => toast(t('fbImgInvalid'));
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ========================================================================
     Lightbox Preview Modal
     ======================================================================== */
  function openLightbox(src, caption) {
    const modal = document.getElementById('gamma-img-lightbox');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    if (!modal || !img) return;
    img.src = src;
    if (cap) cap.textContent = caption || '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    const modal = document.getElementById('gamma-img-lightbox');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  /* ========================================================================
     Section Tab Switching & Hash Routing
     ======================================================================== */
  function switchTab(tabName, syncUrlHash) {
    activeTab = tabName;
    document.querySelectorAll('.ctab-btn[data-ctab]').forEach((btn) => {
      const match = btn.getAttribute('data-ctab') === tabName;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', String(match));
    });
    document.querySelectorAll('.contact-panel[data-cpanel]').forEach((panel) => {
      panel.classList.toggle('is-active', panel.getAttribute('data-cpanel') === tabName);
    });
    if (syncUrlHash && window.history?.replaceState) {
      const hashMap = { feedback: '#geri-bildirim', support: '#destek', ads: '#reklam', tickets: '#talepler' };
      const targetHash = hashMap[tabName] || '#geri-bildirim';
      if (window.location.hash !== targetHash) {
        try { window.history.replaceState(null, '', targetHash); } catch { /* ignore */ }
      }
    }
    if (tabName === 'tickets') renderTickets();
  }

  function activateHash() {
    const h = (window.location.hash || '').toLowerCase();
    if (h === '#destek') {
      switchTab('support');
    } else if (h === '#reklam') {
      switchTab('ads');
    } else if (h === '#talepler') {
      switchTab('tickets');
    } else if (h === '#hata-bildir') {
      switchTab('feedback');
      selectFeedbackType('bug');
    } else if (h === '#oneri-gonder') {
      switchTab('feedback');
      selectFeedbackType('suggestion');
    } else {
      switchTab('feedback');
    }
  }

  /* ========================================================================
     Auto-Fill Signed-In Demo Account Name & Email
     ======================================================================== */
  function syncAccountPrefill() {
    const acc = window.GAMMA_ACCOUNT ? window.GAMMA_ACCOUNT.get() : null;
    if (!acc || !acc.signedIn) return;
    [
      ['fb-name', 'fb-email'],
      ['cs-name', 'cs-email'],
      ['ca-name', 'ca-email'],
    ].forEach(([nameId, emailId]) => {
      const nEl = document.getElementById(nameId);
      const eEl = document.getElementById(emailId);
      if (nEl && !nEl.value.trim() && acc.name) nEl.value = acc.name;
      if (eEl && !eEl.value.trim() && acc.email) eEl.value = acc.email;
    });
  }

  /* ========================================================================
     Feedback Builder State Transitions & Rendering
     ======================================================================== */
  function getSelectedGameObj() {
    const games = window.GAMMA_CONFIG?.games || [];
    return games.find((g) => g.id === fbState.gameId) || null;
  }

  function getTargetDisplayLabel() {
    if (fbState.target === 'site') return t('fbTargetSite');
    const game = getSelectedGameObj();
    return game ? `${game.name} (${game.stage || 'Beta'})` : t('fbTargetGame');
  }

  function getActiveTopicCatalog() {
    return fbState.target === 'game' ? GAME_TOPICS : SITE_TOPICS;
  }

  function isTargetReady() {
    return fbState.target === 'site' || (fbState.target === 'game' && Boolean(fbState.gameId));
  }

  function selectFeedbackType(type) {
    fbState.type = type;
    document.querySelectorAll('[data-fb-type]').forEach((btn) => {
      const match = btn.getAttribute('data-fb-type') === type;
      btn.classList.toggle('is-selected', match);
      btn.setAttribute('aria-pressed', String(match));
    });
    updateFeedbackVisibility();
  }

  function selectFeedbackTarget(target) {
    const changed = fbState.target !== target;
    fbState.target = target;
    if (changed) {
      fbState.gameId = '';
      fbState.topics = [];
      fbState.topicDdOpen = false;
    }
    document.querySelectorAll('[data-fb-target]').forEach((btn) => {
      const match = btn.getAttribute('data-fb-target') === target;
      btn.classList.toggle('is-selected', match);
      btn.setAttribute('aria-pressed', String(match));
    });
    if (target === 'game') renderGamePicker();
    updateFeedbackVisibility();
  }

  function selectGame(gameId) {
    const changed = fbState.gameId !== gameId;
    fbState.gameId = gameId;
    if (changed) {
      fbState.topics = [];
      fbState.topicDdOpen = false;
    }
    renderGamePicker();
    updateFeedbackVisibility();
  }

  function renderGamePicker() {
    const container = document.getElementById('fb-game-list');
    if (!container) return;
    const games = window.GAMMA_CONFIG?.games || [];
    container.innerHTML = games
      .map(
        (g) => `
      <button type="button" class="fb-game-card ${fbState.gameId === g.id ? 'is-selected' : ''}" data-fb-game="${escHtml(g.id)}" aria-pressed="${fbState.gameId === g.id}">
        <img src="./${escHtml(g.iconPath)}" alt="${escHtml(g.name)}" />
        <span class="fb-game-meta">
          <span class="fb-game-name">${escHtml(g.name)} <span class="beta-chip">${escHtml(g.stage || 'Beta')}</span></span>
          <span class="fb-game-genre">${escHtml(t('bmGenre'))}</span>
        </span>
        <span class="fb-game-check" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3.2 8.4L6.4 11.6L12.8 4.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
      </button>`
      )
      .join('');

    container.querySelectorAll('[data-fb-game]').forEach((btn) => {
      btn.addEventListener('click', () => selectGame(btn.getAttribute('data-fb-game') || ''));
    });
  }

  function updateFeedbackVisibility() {
    const stepTarget = document.getElementById('fb-step-target');
    const gamePicker = document.getElementById('fb-game-picker');
    const bugStage = document.getElementById('fb-bug-stage');
    const suggStage = document.getElementById('fb-sugg-stage');
    const contactStage = document.getElementById('fb-contact-stage');

    const hasType = Boolean(fbState.type);
    const ready = hasType && isTargetReady();

    stepTarget?.classList.toggle('is-hidden', !hasType);
    gamePicker?.classList.toggle('is-hidden', fbState.target !== 'game');

    bugStage?.classList.toggle('is-hidden', !(ready && fbState.type === 'bug'));
    suggStage?.classList.toggle('is-hidden', !(ready && fbState.type === 'suggestion'));
    contactStage?.classList.toggle('is-hidden', !ready);

    if (ready) {
      const targetText = getTargetDisplayLabel();
      const bugLbl = document.getElementById('fb-bug-target-label');
      const suggLbl = document.getElementById('fb-sugg-target-label');
      if (bugLbl) bugLbl.textContent = targetText;
      if (suggLbl) suggLbl.textContent = targetText;

      const submitBtn = document.getElementById('fb-submit-btn');
      if (submitBtn) {
        submitBtn.textContent = fbState.type === 'bug' ? t('fbSubmitBugBtn') : t('fbSubmitSuggBtn');
      }

      if (fbState.type === 'suggestion') {
        renderTopicDropdown();
        renderAddedTopics();
      }
      syncAccountPrefill();
    }
  }

  /* ========================================================================
     Bug Image Preview & Character Counter
     ======================================================================== */
  function updateBugCounter() {
    const ta = document.getElementById('fb-bug-text');
    const counter = document.getElementById('fb-bug-counter');
    if (!ta || !counter) return;
    if (ta.value.length > BUG_MAX) ta.value = ta.value.slice(0, BUG_MAX);
    fbState.bugText = ta.value;
    const len = ta.value.length;
    counter.textContent = `${len} / ${BUG_MAX}`;
    counter.classList.toggle('is-near', len >= 170 && len < BUG_MAX);
    counter.classList.toggle('is-max', len >= BUG_MAX);
  }

  function renderBugAttachment() {
    const box = document.getElementById('fb-bug-attach-preview');
    if (!box) return;
    if (!fbState.bugImage) {
      box.classList.add('is-hidden');
      box.innerHTML = '';
      return;
    }
    box.classList.remove('is-hidden');
    box.innerHTML = `
      <img src="${fbState.bugImage.dataUrl}" alt="${escHtml(fbState.bugImage.name)}" class="chat-attach-thumb" id="fb-bug-thumb-zoom" />
      <div class="chat-attach-info">
        <div class="chat-attach-name">${escHtml(fbState.bugImage.name)}</div>
        <div class="chat-attach-hint">${t('fbImgReadyHint')}</div>
      </div>
      <button type="button" class="chat-attach-remove" id="fb-bug-img-remove" aria-label="${t('fbRemoveImg')}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;
    box.querySelector('#fb-bug-thumb-zoom')?.addEventListener('click', () => {
      openLightbox(fbState.bugImage.dataUrl, fbState.bugImage.name);
    });
    box.querySelector('#fb-bug-img-remove')?.addEventListener('click', () => {
      fbState.bugImage = null;
      const inp = document.getElementById('fb-bug-img-input');
      if (inp) inp.value = '';
      renderBugAttachment();
    });
  }

  /* ========================================================================
     Multi-Topic Suggestion Dropdown & Per-Topic Mini Chat Boxes (100 chars)
     ======================================================================== */
  function setTopicDdOpen(open) {
    fbState.topicDdOpen = open;
    const btn = document.getElementById('fb-topic-dd-btn');
    const menu = document.getElementById('fb-topic-dd-menu');
    btn?.classList.toggle('is-open', open);
    btn?.setAttribute('aria-expanded', String(open));
    menu?.classList.toggle('is-open', open);
    menu?.setAttribute('aria-hidden', String(!open));
  }

  function renderTopicDropdown() {
    const menu = document.getElementById('fb-topic-dd-menu');
    const pill = document.getElementById('fb-topic-count-pill');
    if (!menu) return;

    const catalog = getActiveTopicCatalog();
    const addedIds = new Set(fbState.topics.map((item) => item.id));

    if (pill) {
      pill.textContent = String(fbState.topics.length);
      pill.classList.toggle('has-items', fbState.topics.length > 0);
    }

    menu.innerHTML = catalog
      .map((item) => {
        const isAdded = addedIds.has(item.id);
        return `
        <div class="topic-dd-row ${isAdded ? 'is-added' : ''}" role="option" aria-selected="${isAdded}">
          <div class="topic-dd-info">
            <div class="topic-dd-name">${escHtml(t(item.nameKey))}</div>
            <div class="topic-dd-desc">${escHtml(t(item.descKey))}</div>
          </div>
          <button
            type="button"
            class="topic-add-btn ${isAdded ? 'is-added' : ''}"
            data-toggle-topic="${escHtml(item.id)}"
            aria-label="${isAdded ? t('fbTopicAdded') : t('fbTopicAdd')}: ${escHtml(t(item.nameKey))}"
            title="${isAdded ? t('fbTopicAdded') : t('fbTopicAdd')}"
          >
            ${
              isAdded
                ? `<svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M3.2 8.4L6.4 11.6L12.8 4.8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
                : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`
            }
          </button>
        </div>`;
      })
      .join('');

    menu.querySelectorAll('[data-toggle-topic]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-toggle-topic');
        if (!id) return;
        const existsIdx = fbState.topics.findIndex((x) => x.id === id);
        if (existsIdx >= 0) {
          fbState.topics.splice(existsIdx, 1);
        } else {
          const def = catalog.find((c) => c.id === id);
          if (!def) return;
          fbState.topics.push({
            id: def.id,
            nameKey: def.nameKey,
            text: '',
            image: null,
          });
        }
        renderTopicDropdown();
        renderAddedTopics();
      });
    });
  }

  function renderAddedTopics() {
    const listEl = document.getElementById('fb-sugg-topics-list');
    if (!listEl) return;

    if (!fbState.topics.length) {
      listEl.innerHTML = `<div class="sugg-empty-hint">${escHtml(t('fbSuggEmptyHint'))}</div>`;
      return;
    }

    listEl.innerHTML = fbState.topics
      .map((item) => {
        const len = item.text.length;
        const cntCls = len >= SUGG_MAX ? 'is-max' : len >= 85 ? 'is-near' : '';
        return `
        <div class="sugg-topic-card" data-topic-card="${escHtml(item.id)}">
          <div class="sugg-topic-head">
            <span class="chat-target-pill">${escHtml(t(item.nameKey))}</span>
            <span class="sugg-topic-head-right">
              <span class="char-counter ${cntCls}" data-topic-counter="${escHtml(item.id)}">${len} / ${SUGG_MAX}</span>
              <button type="button" class="sugg-topic-remove" data-remove-topic="${escHtml(item.id)}" aria-label="${escHtml(t('fbTopicRemove'))}" title="${escHtml(t('fbTopicRemove'))}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </span>
          </div>
          <textarea
            class="sugg-topic-textarea"
            maxlength="${SUGG_MAX}"
            rows="2"
            data-topic-text="${escHtml(item.id)}"
            placeholder="${escHtml(t('fbSuggTopicPlaceholder'))}"
          >${escHtml(item.text)}</textarea>
          ${
            item.image
              ? `<div class="chat-attach-preview">
                  <img src="${item.image.dataUrl}" alt="${escHtml(item.image.name)}" class="chat-attach-thumb" data-topic-zoom="${escHtml(item.id)}" />
                  <div class="chat-attach-info">
                    <div class="chat-attach-name">${escHtml(item.image.name)}</div>
                    <div class="chat-attach-hint">${escHtml(t('fbImgReadyHint'))}</div>
                  </div>
                  <button type="button" class="chat-attach-remove" data-topic-img-remove="${escHtml(item.id)}" aria-label="${escHtml(t('fbRemoveImg'))}">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>`
              : ''
          }
          <div class="chat-composer-bar">
            <input type="file" accept="image/*" hidden data-topic-img-input="${escHtml(item.id)}" />
            <button type="button" class="attach-img-btn" data-topic-img-btn="${escHtml(item.id)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="3"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <span>${escHtml(t('fbAttachImg'))}</span>
            </button>
            <span class="chat-limit-note">${escHtml(t('fbSuggLimitHint'))}</span>
          </div>
        </div>`;
      })
      .join('');

    // Textarea input listeners (in-place counter update without rerendering DOM!)
    listEl.querySelectorAll('textarea[data-topic-text]').forEach((ta) => {
      ta.addEventListener('input', () => {
        const id = ta.getAttribute('data-topic-text');
        const entry = fbState.topics.find((x) => x.id === id);
        if (!entry) return;
        if (ta.value.length > SUGG_MAX) ta.value = ta.value.slice(0, SUGG_MAX);
        entry.text = ta.value;
        const cntEl = listEl.querySelector(`[data-topic-counter="${id}"]`);
        if (cntEl) {
          const l = entry.text.length;
          cntEl.textContent = `${l} / ${SUGG_MAX}`;
          cntEl.classList.toggle('is-near', l >= 85 && l < SUGG_MAX);
          cntEl.classList.toggle('is-max', l >= SUGG_MAX);
        }
      });
    });

    // Remove topic
    listEl.querySelectorAll('[data-remove-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-remove-topic');
        fbState.topics = fbState.topics.filter((x) => x.id !== id);
        renderTopicDropdown();
        renderAddedTopics();
      });
    });

    // Per-topic image upload
    listEl.querySelectorAll('[data-topic-img-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-topic-img-btn');
        const inp = listEl.querySelector(`input[data-topic-img-input="${id}"]`);
        inp?.click();
      });
    });

    listEl.querySelectorAll('input[data-topic-img-input]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const id = inp.getAttribute('data-topic-img-input');
        const file = inp.files?.[0];
        if (!file) return;
        compressImageFile(file, (imgObj) => {
          const entry = fbState.topics.find((x) => x.id === id);
          if (entry) {
            entry.image = imgObj;
            renderAddedTopics();
          }
        });
      });
    });

    // Per-topic image zoom & remove
    listEl.querySelectorAll('[data-topic-zoom]').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        const id = imgEl.getAttribute('data-topic-zoom');
        const entry = fbState.topics.find((x) => x.id === id);
        if (entry?.image) openLightbox(entry.image.dataUrl, entry.image.name);
      });
    });

    listEl.querySelectorAll('[data-topic-img-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-topic-img-remove');
        const entry = fbState.topics.find((x) => x.id === id);
        if (entry) {
          entry.image = null;
          renderAddedTopics();
        }
      });
    });
  }

  /* ========================================================================
     Tickets List & Demo Reply Flow (Talepler)
     ======================================================================== */
  function syncTicketBadge() {
    const badge = document.getElementById('tickets-tab-count');
    if (badge) badge.textContent = String(loadTickets().length);
  }

  function getTypeLabel(type) {
    if (type === 'bug') return t('fbTypeBug');
    if (type === 'suggestion') return t('fbTypeSuggestion');
    if (type === 'ads') return t('ticketsFilterAds');
    return t('navContactSupport');
  }

  function buildDemoReplyText(ticket) {
    if (ticket.type === 'bug') {
      return `${t('demoReplyBugPrefix')} (${ticket.targetLabel}). ${t('demoReplyBugBody')}`;
    }
    if (ticket.type === 'suggestion') {
      return `${t('demoReplySuggPrefix')} (${ticket.targetLabel}). ${t('demoReplySuggBody')}`;
    }
    if (ticket.type === 'ads') {
      return t('demoReplyAdsBody');
    }
    return t('demoReplySupBody');
  }

  function triggerDemoReply(ticketId) {
    const list = loadTickets();
    const ticket = list.find((x) => x.id === ticketId);
    if (!ticket) return;
    const replyBody = buildDemoReplyText(ticket);
    ticket.status = 'replied';
    ticket.replies = ticket.replies || [];
    ticket.replies.push({
      author: t('ticketStaffName'),
      createdAt: formatNow(),
      text: replyBody,
    });
    saveTickets(list);
    renderTickets();

    if (window.GAMMA_ACCOUNT?.pushFeedNotification) {
      window.GAMMA_ACCOUNT.pushFeedNotification({
        id: `ticket-reply-${ticket.id}-${Date.now()}`,
        category: 'ticket',
        title: `${t('notifTicketRepliedTitle')} #${ticket.id}`,
        desc: replyBody,
        href: 'contact.html#talepler',
        dateLabel: formatNow(),
      });
    }
    toast(`${t('toastDemoReplyAdded')} #${ticket.id}`);
  }

  function deleteTicket(ticketId) {
    const next = loadTickets().filter((x) => x.id !== ticketId);
    saveTickets(next);
    syncTicketBadge();
    renderTickets();
    toast(t('toastTicketDeleted'));
  }

  function renderTickets() {
    syncTicketBadge();
    const listEl = document.getElementById('tickets-list');
    if (!listEl) return;

    const all = loadTickets();
    const filtered = ticketFilter === 'all' ? all : all.filter((item) => item.type === ticketFilter);

    if (!filtered.length) {
      listEl.innerHTML = `
        <div class="tickets-empty">
          <h3>${escHtml(t('ticketsEmptyTitle'))}</h3>
          <p>${escHtml(t('ticketsEmptyDesc'))}</p>
          <div class="tickets-empty-actions">
            <button type="button" class="btn btn-primary btn-sm" id="empty-go-bug">${escHtml(t('fbTypeBug'))}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="empty-go-sugg">${escHtml(t('fbTypeSuggestion'))}</button>
          </div>
        </div>
      `;
      listEl.querySelector('#empty-go-bug')?.addEventListener('click', () => {
        switchTab('feedback');
        selectFeedbackType('bug');
      });
      listEl.querySelector('#empty-go-sugg')?.addEventListener('click', () => {
        switchTab('feedback');
        selectFeedbackType('suggestion');
      });
      return;
    }

    listEl.innerHTML = filtered
      .map((tk) => {
        const isReplied = tk.status === 'replied' || (tk.replies && tk.replies.length > 0);
        const statusCls = isReplied ? 'status-replied' : 'status-open';
        const statusTxt = isReplied ? t('ticketStatusReplied') : t('ticketStatusOpen');

        let contentHtml = '';
        if (tk.type === 'suggestion' && Array.isArray(tk.topics)) {
          contentHtml = `
            <div class="ticket-topics-stack">
              ${tk.topics
                .map(
                  (tp, idx) => `
                <div class="ticket-topic-entry">
                  <div class="ticket-topic-label">${escHtml(tp.label)}</div>
                  <div class="ticket-topic-text">${escHtml(tp.text)}</div>
                  ${
                    tp.image?.dataUrl
                      ? `<img src="${tp.image.dataUrl}" alt="${escHtml(tp.image.name || tp.label)}" class="ticket-img-thumb" data-tk-zoom="${escHtml(tk.id)}" data-tk-topic-idx="${idx}" />`
                      : ''
                  }
                </div>`
                )
                .join('')}
            </div>
          `;
        } else {
          contentHtml = `
            <div class="ticket-msg-box">${escHtml(tk.message || '')}</div>
            ${
              tk.image?.dataUrl
                ? `<div><img src="${tk.image.dataUrl}" alt="${escHtml(tk.image.name || 'Ekran görüntüsü')}" class="ticket-img-thumb" data-tk-zoom="${escHtml(tk.id)}" /></div>`
                : ''
            }
          `;
        }

        const repliesHtml =
          tk.replies && tk.replies.length
            ? `<div class="ticket-replies">
                ${tk.replies
                  .map(
                    (rp) => `
                  <div class="ticket-reply-box">
                    <div class="ticket-reply-head">
                      <span>${escHtml(rp.author || t('ticketStaffName'))}</span>
                      <span>${escHtml(rp.createdAt || '')}</span>
                    </div>
                    <div class="ticket-reply-body">${escHtml(rp.text)}</div>
                  </div>`
                  )
                  .join('')}
              </div>`
            : '';

        return `
        <article class="ticket-card ${tk.id === lastCreatedTicketId ? 'is-new' : ''}" data-ticket-id="${escHtml(tk.id)}">
          <div class="ticket-top">
            <div class="ticket-badges">
              <span class="ticket-id">#${escHtml(tk.id)}</span>
              <span class="ticket-chip type-${escHtml(tk.type)}">${escHtml(getTypeLabel(tk.type))}</span>
              ${tk.targetLabel ? `<span class="ticket-chip target-chip">${escHtml(tk.targetLabel)}</span>` : ''}
            </div>
            <span class="ticket-status ${statusCls}">${escHtml(statusTxt)}</span>
          </div>

          <div class="ticket-meta-strip">
            <span><strong>${escHtml(tk.name)}</strong> (${escHtml(tk.email)})</span>
            ${tk.platform ? `<span>${escHtml(t('ticketMetaPlatform'))}: <strong>${escHtml(tk.platform)}</strong></span>` : ''}
            ${tk.phoneModel ? `<span>${escHtml(t('ticketMetaModel'))}: <strong>${escHtml(tk.phoneModel)}</strong></span>` : ''}
          </div>

          ${contentHtml}
          ${repliesHtml}

          <div class="ticket-foot">
            <span class="ticket-date">${escHtml(tk.createdAt || '')}</span>
            <div class="ticket-foot-actions">
              ${
                !isReplied
                  ? `<button type="button" class="btn btn-secondary btn-sm" data-demo-reply="${escHtml(tk.id)}">${escHtml(t('ticketDemoReplyBtn'))}</button>`
                  : ''
              }
              <button type="button" class="ticket-del-btn" data-delete-ticket="${escHtml(tk.id)}">${escHtml(t('ticketDeleteBtn'))}</button>
            </div>
          </div>
        </article>`;
      })
      .join('');

    listEl.querySelectorAll('[data-demo-reply]').forEach((btn) => {
      btn.addEventListener('click', () => triggerDemoReply(btn.getAttribute('data-demo-reply')));
    });

    listEl.querySelectorAll('[data-delete-ticket]').forEach((btn) => {
      btn.addEventListener('click', () => deleteTicket(btn.getAttribute('data-delete-ticket')));
    });

    listEl.querySelectorAll('[data-tk-zoom]').forEach((imgEl) => {
      imgEl.addEventListener('click', () => {
        const tkId = imgEl.getAttribute('data-tk-zoom');
        const idxAttr = imgEl.getAttribute('data-tk-topic-idx');
        const tk = loadTickets().find((x) => x.id === tkId);
        if (!tk) return;
        if (idxAttr !== null && tk.topics?.[Number(idxAttr)]?.image) {
          const im = tk.topics[Number(idxAttr)].image;
          openLightbox(im.dataUrl, im.name || tk.topics[Number(idxAttr)].label);
        } else if (tk.image) {
          openLightbox(tk.image.dataUrl, tk.image.name || `#${tk.id}`);
        }
      });
    });
  }

  /* ========================================================================
     Form Submit Handlers
     ======================================================================== */
  function bindEvents() {
    // Top contact tabs
    document.querySelectorAll('.ctab-btn[data-ctab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-ctab') || 'feedback', true));
    });

    // Step 1: Bug vs Suggestion
    document.querySelectorAll('[data-fb-type]').forEach((btn) => {
      btn.addEventListener('click', () => selectFeedbackType(btn.getAttribute('data-fb-type') || ''));
    });

    // Step 2: Site vs Game
    document.querySelectorAll('[data-fb-target]').forEach((btn) => {
      btn.addEventListener('click', () => selectFeedbackTarget(btn.getAttribute('data-fb-target') || ''));
    });

    // Step 3A: Bug textarea & image
    document.getElementById('fb-bug-text')?.addEventListener('input', updateBugCounter);
    document.getElementById('fb-bug-img-btn')?.addEventListener('click', () => {
      document.getElementById('fb-bug-img-input')?.click();
    });
    document.getElementById('fb-bug-img-input')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      compressImageFile(file, (imgObj) => {
        fbState.bugImage = imgObj;
        renderBugAttachment();
      });
    });

    // Step 3B: Suggestion topic dropdown trigger
    document.getElementById('fb-topic-dd-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      setTopicDdOpen(!fbState.topicDdOpen);
    });
    document.getElementById('fb-topic-dd-menu')?.addEventListener('click', (e) => {
      e.stopPropagation();
    });
    document.addEventListener('click', (e) => {
      if (fbState.topicDdOpen && !e.target.closest('#fb-topic-dd-wrap')) {
        setTopicDdOpen(false);
      }
    });

    // Step 4: Platform Android/iOS toggle (Feedback form)
    document.querySelectorAll('[data-fb-platform]').forEach((btn) => {
      btn.addEventListener('click', () => {
        fbState.platform = btn.getAttribute('data-fb-platform') || '';
        document.querySelectorAll('[data-fb-platform]').forEach((b) => {
          const m = b.getAttribute('data-fb-platform') === fbState.platform;
          b.classList.toggle('active', m);
          b.setAttribute('aria-checked', String(m));
        });
      });
    });

    // Platform toggle (Support form)
    document.querySelectorAll('[data-cs-platform]').forEach((btn) => {
      btn.addEventListener('click', () => {
        csPlatform = btn.getAttribute('data-cs-platform') || 'Android';
        document.querySelectorAll('[data-cs-platform]').forEach((b) => {
          const m = b.getAttribute('data-cs-platform') === csPlatform;
          b.classList.toggle('active', m);
          b.setAttribute('aria-checked', String(m));
        });
      });
    });

    // Feedback form submit (Bug or Multi-Topic Suggestion)
    document.getElementById('fb-main-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!fbState.type || !isTargetReady()) {
        toast(t('fbErrSelectStep'));
        return;
      }

      const name = (document.getElementById('fb-name')?.value || '').trim();
      const email = (document.getElementById('fb-email')?.value || '').trim();
      const phoneModel = (document.getElementById('fb-phone-model')?.value || '').trim();

      if (fbState.type === 'bug') {
        const msg = (document.getElementById('fb-bug-text')?.value || '').trim();
        if (!msg) {
          toast(t('fbErrEmptyBug'));
          document.getElementById('fb-bug-text')?.focus();
          return;
        }
      } else {
        if (!fbState.topics.length) {
          toast(t('fbErrNoTopics'));
          setTopicDdOpen(true);
          return;
        }
        const emptyTopic = fbState.topics.find((tp) => !tp.text.trim());
        if (emptyTopic) {
          toast(t('fbErrEmptyTopic'));
          document.querySelector(`textarea[data-topic-text="${emptyTopic.id}"]`)?.focus();
          return;
        }
      }

      if (!name || !email || !email.includes('@')) {
        toast(t('fbErrContactFields'));
        (!name ? document.getElementById('fb-name') : document.getElementById('fb-email'))?.focus();
        return;
      }
      if (!fbState.platform) {
        toast(t('fbErrPlatform'));
        return;
      }

      const newTicket = {
        id: makeTicketId(),
        type: fbState.type,
        target: fbState.target,
        targetLabel: getTargetDisplayLabel(),
        name,
        email,
        platform: fbState.platform,
        phoneModel,
        createdAt: formatNow(),
        status: 'open',
        replies: [],
      };

      if (fbState.type === 'bug') {
        newTicket.message = (document.getElementById('fb-bug-text')?.value || '').trim().slice(0, BUG_MAX);
        newTicket.image = fbState.bugImage;
      } else {
        newTicket.topics = fbState.topics.map((tp) => ({
          id: tp.id,
          label: t(tp.nameKey),
          text: tp.text.trim().slice(0, SUGG_MAX),
          image: tp.image,
        }));
      }

      const list = loadTickets();
      list.unshift(newTicket);
      if (!saveTickets(list)) return;

      lastCreatedTicketId = newTicket.id;

      // Clean reset for next submission
      fbState.bugText = '';
      fbState.bugImage = null;
      fbState.topics = [];
      fbState.topicDdOpen = false;
      const bugTa = document.getElementById('fb-bug-text');
      if (bugTa) bugTa.value = '';
      const bugInp = document.getElementById('fb-bug-img-input');
      if (bugInp) bugInp.value = '';
      updateBugCounter();
      renderBugAttachment();
      renderTopicDropdown();
      renderAddedTopics();
      setTopicDdOpen(false);
      syncTicketBadge();

      toast(`${t('toastTicketCreated')} #${newTicket.id}`);
      ticketFilter = 'all';
      document.querySelectorAll('.tfilter-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-tfilter') === 'all');
      });
      switchTab('tickets');
    });

    // Support Form Submit
    document.getElementById('contact-support-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('cs-name')?.value || '').trim();
      const email = (document.getElementById('cs-email')?.value || '').trim();
      const phoneModel = (document.getElementById('cs-phone')?.value || '').trim();
      const topic = document.getElementById('cs-topic')?.value || 'Genel Destek';
      const msg = (document.getElementById('cs-msg')?.value || '').trim();
      if (!name || !email || !email.includes('@') || !msg) {
        toast(t('fbErrContactFields'));
        return;
      }

      const tk = {
        id: makeTicketId(),
        type: 'support',
        target: 'support',
        targetLabel: topic,
        name,
        email,
        platform: csPlatform,
        phoneModel,
        message: msg,
        createdAt: formatNow(),
        status: 'open',
        replies: [],
      };
      const list = loadTickets();
      list.unshift(tk);
      if (!saveTickets(list)) return;

      lastCreatedTicketId = tk.id;
      document.getElementById('cs-msg').value = '';
      syncTicketBadge();
      toast(`${t('toastTicketCreated')} #${tk.id}`);
      switchTab('tickets');
    });

    // Ads Form Submit
    document.getElementById('contact-ads-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('ca-name')?.value || '').trim();
      const email = (document.getElementById('ca-email')?.value || '').trim();
      const slot = document.getElementById('ca-slot')?.value || 'Reklam';
      const msg = (document.getElementById('ca-msg')?.value || '').trim();
      if (!name || !email || !email.includes('@') || !msg) {
        toast(t('fbErrContactFields'));
        return;
      }

      const tk = {
        id: makeTicketId(),
        type: 'ads',
        target: 'ads',
        targetLabel: slot,
        name,
        email,
        message: msg,
        createdAt: formatNow(),
        status: 'open',
        replies: [],
      };
      const list = loadTickets();
      list.unshift(tk);
      if (!saveTickets(list)) return;

      lastCreatedTicketId = tk.id;
      document.getElementById('ca-msg').value = '';
      syncTicketBadge();
      toast(`${t('toastTicketCreated')} #${tk.id}`);
      switchTab('tickets');
    });

    // Ticket category filters
    document.querySelectorAll('.tfilter-btn[data-tfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ticketFilter = btn.getAttribute('data-tfilter') || 'all';
        document.querySelectorAll('.tfilter-btn[data-tfilter]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-tfilter') === ticketFilter);
        });
        renderTickets();
      });
    });

    // Lightbox close
    document.getElementById('lightbox-close-btn')?.addEventListener('click', closeLightbox);
    document.getElementById('gamma-img-lightbox')?.addEventListener('click', (e) => {
      if (e.target.id === 'gamma-img-lightbox') closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        setTopicDdOpen(false);
      }
    });

    window.addEventListener('hashchange', activateHash);
  }

  function init() {
    bindEvents();
    syncTicketBadge();
    syncAccountPrefill();
    activateHash();
    updateBugCounter();

    if (window.GAMMA_I18N) {
      window.GAMMA_I18N.onChange(() => {
        if (fbState.target === 'game') renderGamePicker();
        updateFeedbackVisibility();
        if (activeTab === 'tickets') renderTickets();
      });
    }
    if (window.GAMMA_ACCOUNT) {
      window.GAMMA_ACCOUNT.onChange(syncAccountPrefill);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.GAMMA_CONTACT = { switchTab, activateHash, renderTickets };
})();
