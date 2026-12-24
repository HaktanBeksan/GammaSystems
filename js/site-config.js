/* ==========================================================================
   GammaSystems — Merkezi Site, Oyun Kataloğu, Tema ve Reklam Yapılandırması
   ========================================================================== */

window.GAMMA_CONFIG = {
  studioName: 'GammaSystems',
  year: 2026,

  // İdarelik demo iletişim adresleri (tam sürümde gerçek adreslerle güncellenecek)
  contacts: {
    general: {
      email: 'iletisim@gammasystems.demo',
    },
    support: {
      email: 'destek@gammasystems.demo',
    },
    privacy: {
      email: 'gizlilik@gammasystems.demo',
    },
  },

  // Ana sayfa için 5 standart site teması (oyun sayfalarını etkilemez)
  siteThemes: [
    { id: 'light', nameKey: 'themeLight', dot: '#F5F5F7', accent: '#0071E3' },
    { id: 'dark', nameKey: 'themeDark', dot: '#131518', accent: '#2997FF' },
    { id: 'warm', nameKey: 'themeWarm', dot: '#EAE5DA', accent: '#0A66C2' },
    { id: 'nordic', nameKey: 'themeNordic', dot: '#0F1B2E', accent: '#38BDF8' },
    { id: 'sage', nameKey: 'themeSage', dot: '#DCE8E2', accent: '#0F766E' },
  ],

  // Gelecekte dış reklam ağı bağlamak için hazır yapılandırma
  // adNetworkEnabled: false iken site ile uyumlu oyun & stüdyo döngüsü gösterilir
  adSlots: {
    adNetworkEnabled: false,
    rotationIntervalMs: 6500,
    houseSlides: [
      {
        id: 'bm-apk',
        badgeKey: 'adHouseGame',
        titleKey: 'adSlideBmTitle',
        descKey: 'adSlideBmDesc',
        ctaKey: 'btnDirectDownload',
        href: 'https://github.com/HaktanBeksan/GammaSystems/releases/download/Oyun/BlockMaster-debug.2.apk',
        externalDownload: true,
        iconPath: 'assets/images/block-master-icon.png',
        accent: '#FF5E45',
      },
      {
        id: 'bm-play',
        badgeKey: 'adHouseFeature',
        titleKey: 'adSlideModesTitle',
        descKey: 'adSlideModesDesc',
        ctaKey: 'btnViewGame',
        href: 'games/block-master.html',
        externalDownload: false,
        iconPath: 'assets/images/block-master-icon.png',
        accent: '#38BDF8',
      },
      {
        id: 'gs-roadmap',
        badgeKey: 'adHouseStudio',
        titleKey: 'adSlideRoadmapTitle',
        descKey: 'adSlideRoadmapDesc',
        ctaKey: 'navRoadmap',
        href: 'roadmap.html',
        externalDownload: false,
        iconPath: '',
        accent: '#0071E3',
      },
    ],
  },

  // Aktif Oyun Kataloğu — Oyun Temaları menüsü buradan otomatik beslenir
  games: [
    {
      id: 'block-master',
      themeId: 'game-block-master',
      name: 'Block Master',
      version: '1.0.0',
      pagePath: 'games/block-master.html',
      iconPath: 'assets/images/block-master-icon.png',
      themeSwatches: ['#0F2040', '#2563EB', '#FF5E45', '#FBBF24'],
      // Oyun içi oynanışa odaklı temel 4 özellik (gereksiz kozmetik/tema detayı yok)
      coreFeatureKeys: ['bmFeatBlast', 'bmFeatFall', 'bmFeat1v1', 'bmFeatQuests'],
      downloads: {
        androidPlay: {
          platformKey: 'dlAndroidTitle',
          statusKey: 'statusPreparing',
          url: '',
          isDirectFile: false,
          detailsKey: 'dlAndroidModal',
        },
        iosAppStore: {
          platformKey: 'dlIosTitle',
          statusKey: 'statusPreparing',
          url: '',
          isDirectFile: false,
          detailsKey: 'dlIosModal',
        },
        directDownload: {
          platformKey: 'dlDirectTitle',
          statusKey: 'statusReadyApk',
          url: 'https://github.com/HaktanBeksan/GammaSystems/releases/download/Oyun/BlockMaster-debug.2.apk',
          isDirectFile: true,
          detailsKey: 'dlDirectModal',
        },
      },
    },
  ],
};
