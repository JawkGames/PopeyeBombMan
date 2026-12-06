# Popeye BombMan — proje notları

- Motor: Phaser yok; saf JavaScript + Canvas 2D (ES modülleri, derleme adımı yok).
- Sürüm: `js/config.js` → `META.surum` (her değişiklikte artır).
- Reklam (AdMob, Android): kimlikler `js/config.js` → `AD_CONFIG`; modül `js/ads.js`
  (uygulamada @capacitor-community/admob, tarayıcıda "TEST" perdesiyle simülasyon).
  - Geçiş: bölüm sonu Sonraki / Tekrar / Bonus sonrası (en az 60 sn arayla, ödüllü reklamdan sonra 45 sn sessiz).
  - Ödüllü (uzun): güç bölüm boyunca, bölüm puanını 2 katla, oyun bittiğinde +1 canla devam.
  - Ödüllü geçiş (kısa): güç belli süre.
- Güçlendirmeler: tek tablo `BOOST_SPECS` (config.js); mantık `js/boosts.js` (ikonlar kodla çizilir).
  Menü: HUD'daki şimşek, dokunmatik şimşek butonu veya klavyede B.
- Yükleme ekranı: `assets/backgrounds/cover.webp` siyah-beyazdan soldan sağa renklenir, dolunca direkt ana menü.
- Uygulama/tarayıcı tespiti: `js/platform.js` (uygulamada tam ekran butonları gizli).
- Android: Capacitor 8 + AdMob, paket `com.jawk.popeyebombman`, yatay (sensorLandscape), tam ekran.
  `mobil` dalına gönderince GitHub Actions derler (`.github/workflows/derle.yml`, `scripts/hazirla.js`);
  APK + AAB "son" sürüm sayfasına yüklenir. İkonlar `android-res/` (bombalı Popeye ikonu, şeffaf köşeli).
- Oyun alanı tam ekran: yükseklik hep 13 kare, genişlik ekran oranına göre (game.js `_syncView`); arka plan süsü yok.
  Yatayda dokunmatik tuşlar oyunun üstünde; kamera kenarlarda tuş payı kadar taşar (camera.js pad).
- Bölüm sonu / oyun bitti / kampanya sahneleri: `python3 tools/sahne_ciz.py` (ikon rozetini kullanır: tools/kaynak/popeye_rozet.png).
