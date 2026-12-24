/* ==========================================================================
   GammaSystems — Merkezi Site & Oyun Kataloğu Yapılandırması
   Yeni oyun eklemek veya gerçek mağaza/indirme linklerini ve e-postaları
   tanımlamak için yalnızca bu dosyayı güncellemeniz yeterlidir.
   ========================================================================== */

window.GAMMA_CONFIG = {
  studioName: 'GammaSystems',
  year: 2026,

  // İdarelik demo iletişim bilgileri — tam sürüme geçerken gerçek adreslerle değiştirin
  contacts: {
    general: {
      label: 'Genel İletişim',
      email: 'iletisim@gammasystems.demo',
      note: 'Demo e-posta — tam sürümde güncellenecek',
    },
    support: {
      label: 'Oyuncu Desteği',
      email: 'destek@gammasystems.demo',
      note: 'Demo e-posta — teknik destek ve geri bildirimler için',
    },
    privacy: {
      label: 'Gizlilik & Veri Talepleri',
      email: 'gizlilik@gammasystems.demo',
      note: 'Demo e-posta — gizlilik politikası ve veri hakları için',
    },
  },

  // Ana site için değiştirilebilir tema seçenekleri
  siteThemes: [
    { id: 'light', label: 'Aydınlık', dot: '#F5F5F7' },
    { id: 'dark', label: 'Gece', dot: '#16181D' },
    { id: 'warm', label: 'Sıcak Taş', dot: '#EAE5DA' },
  ],

  // Oyun Kataloğu — Her oyun kendi sayfasına ve kendi ana tema renklerine sahiptir
  games: [
    {
      id: 'block-master',
      name: 'Block Master',
      version: '1.0.0',
      genre: 'Blok Bulmaca • Arcade • 1v1 Düello',
      shortDesc: 'BLAST ve FALL modları, sunucusuz 1v1 Bluetooth düellosu ve 8 farklı blok temasıyla taktil mobil bulmaca oyunu.',
      pagePath: 'games/block-master.html',
      iconPath: 'assets/images/block-master-icon.png',
      themeName: 'Block Master — Safir & Mercan',
      themeSwatches: ['#0F2040', '#2563EB', '#FF5E45', '#FBBF24', '#18C479'],

      // Gerçek mağaza veya doğrudan indirme linkleri hazır olduğunda URL alanlarını doldurun.
      // URL boş ('') bırakıldığında buton sahte kırık linke gitmez; indirme bilgi penceresini açar.
      downloads: {
        androidPlay: {
          platform: 'Android — Google Play',
          status: 'Yayın Hazırlığında',
          buttonLabel: 'Google Play ile İndir',
          url: '', // Örn: 'https://play.google.com/store/apps/details?id=com.blockmaster.puzzle'
          isDirectFile: false,
          details: 'Block Master (v1.0.0) Capacitor Android projesi hazır durumda. Google Play Store kapalı test ve canlı yayın bağlantısı aktif olduğunda bu buton sizi doğrudan mağaza sayfasına yönlendirecektir.',
        },
        iosAppStore: {
          platform: 'iOS — App Store',
          status: 'Yayın Hazırlığında',
          buttonLabel: 'App Store ile İndir',
          url: '', // Örn: 'https://apps.apple.com/app/id0000000000'
          isDirectFile: false,
          details: 'Block Master, native iOS (Xcode / Capacitor 9 Swift) ve Apple MultipeerConnectivity (Bluetooth + Yakın Wi-Fi 1v1) desteğiyle hazırlanmıştır. App Store yayını açıldığında bu buton doğrudan mağazaya yönlendirir.',
        },
        directDownload: {
          platform: 'Doğrudan İndirme (APK / PWA)',
          status: 'Kurulum Paketi / Web',
          buttonLabel: 'Doğrudan İndir',
          url: '', // Örn: '../downloads/BlockMaster-v1.0.0.apk' veya canlı PWA URL'si
          isDirectFile: true,
          details: 'İmzalı Android APK paketi veya canlı Web PWA sürümü sunucuya yüklendiğinde bu buton üzerinden doğrudan indirme veya tarayıcıda tam ekran PWA kurulumu başlatılacaktır.',
        },
      },
    },
  ],
};
