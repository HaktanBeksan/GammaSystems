/* ==========================================================================
   GammaGames (GG) — Merkezi Site, Oyun Kataloğu, Tema ve Reklam Yapılandırması
   ========================================================================== */

window.GAMMA_CONFIG = {
  studioName: 'GammaGames',
  studioShort: 'GG',
  year: 2026,

  // İdarelik demo iletişim adresleri (tam sürümde gerçek adreslerle güncellenecek)
  contacts: {
    general: { email: 'iletisim@gammagames.demo' },
    support: { email: 'destek@gammagames.demo' },
    privacy: { email: 'gizlilik@gammagames.demo' },
  },

  // Ana sayfa için 5 standart site teması (oyun sayfalarını etkilemez)
  siteThemes: [
    { id: 'light', nameKey: 'themeLight', dot: '#F5F5F7', accent: '#0071E3' },
    { id: 'dark', nameKey: 'themeDark', dot: '#131518', accent: '#2997FF' },
    { id: 'warm', nameKey: 'themeWarm', dot: '#EAE5DA', accent: '#0A66C2' },
    { id: 'nordic', nameKey: 'themeNordic', dot: '#0F1B2E', accent: '#38BDF8' },
    { id: 'sage', nameKey: 'themeSage', dot: '#DCE8E2', accent: '#0F766E' },
  ],

  // Geleceğe hazır reklam / stüdyo vitrin döngüsü
  adSlots: {
    adNetworkEnabled: false,
    rotationIntervalMs: 6500,
    houseSlides: [
      {
        id: 'bm-beta',
        badgeKey: 'adHouseGame',
        titleKey: 'adSlideBmTitle',
        descKey: 'adSlideBmDesc',
        ctaKey: 'btnDirectDownload',
        href: 'https://github.com/HaktanBeksan/GammaSystems/releases/download/Oyun/BlockMaster-debug.2.apk',
        externalDownload: true,
        downloadName: 'BlockMaster-Beta.apk',
        iconPath: 'assets/images/block-master-icon.png',
        accent: '#FF5E45',
      },
      {
        id: 'bm-demo',
        badgeKey: 'adHouseFeature',
        titleKey: 'adSlideModesTitle',
        descKey: 'adSlideModesDesc',
        ctaKey: 'btnLiveDemo',
        href: 'games/block-master.html#canli-demo',
        externalDownload: false,
        iconPath: 'assets/images/block-master-icon.png',
        accent: '#38BDF8',
      },
      {
        id: 'gg-next',
        badgeKey: 'adHouseStudio',
        titleKey: 'adSlideRoadmapTitle',
        descKey: 'adSlideRoadmapDesc',
        ctaKey: 'navNextSteps',
        href: 'roadmap.html',
        externalDownload: false,
        iconPath: '',
        accent: '#0071E3',
      },
    ],
  },

  // Aktif Oyun Kataloğu
  games: [
    {
      id: 'block-master',
      themeId: 'game-block-master',
      name: 'Block Master',
      stage: 'Beta',
      pagePath: 'games/block-master.html',
      iconPath: 'assets/images/block-master-icon.png',
      themeSwatches: ['#0F2040', '#2563EB', '#FF5E45', '#FBBF24'],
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
          downloadName: 'BlockMaster-Beta.apk',
          isDirectFile: true,
          detailsKey: 'dlDirectModal',
        },
      },
    },
  ],
};
