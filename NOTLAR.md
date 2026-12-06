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
- Yükleme (mobil optimizasyon): açılışta sadece çekirdek sprite'lar + `levels/index.json` iner; bölüm verisi `levels/stages/L<id>.json` / `B<dünya>.json`,
  zemin seti ve düşman görselleri bölüme girerken iner, sonraki bölüm oynarken önceden iner (js/assets.js). İnemeyen dosya 4 kez yeniden denenir.
  Ses/müzik arka planda iner (açılışı bekletmez). `levels/campaign.json` sadece kaynak: değişirse `python3 tools/bolumleri_bol.py` çalıştır.
  Sprite/zemin/arayüz görselleri kayıpsız webp.
- Kontrol: iki parçalı joystick (ilk basılan yer sabit taban, içteki top parmakla kayar; baskın eksene göre yürür; sol el ayarında sağ yarı). D-pad kaldırıldı.
- Köşe dönüşü: köşe payı yarım kare (CORNER_ASSIST 0.5); joystick/iki tuş çapraz tutulunca ikinci yön `prefer` olarak collision.js'e gider, ana yön kapalıysa o yöne kayarak köşeyi kendisi döner; animasyon gerçek gidilen yöne bakar.
- Arka plan: sekme/uygulama arka plana geçince ses motoru durur ve oyun otomatik duraklar (main.js visibilitychange, audio.setBackground).
- Patlama ateşi görünür kaldığı sürece öldürür; düşman gövdesi yanan kareye değince ölür (explosion.isBoxInLethalBlast).
- Patlama görünümü: kodla çizilen tek parça artı (yatay+dikey çubuk boydan boya), ortada yıldız sprite'ı üstte (explosion.js draw).
- Oyun bitti: kayıt (checkpoint) silinir. Uzun ödüllü reklam = öldüğün yerden aynen devam (game.reviveHere), kısa ödüllü geçiş = 1 canla bölüm başı (continueAfterAd), reklamsız = En Baştan Başla (startNewGame). Bedava "kaldığın yerden devam" yok.

- v1.3.7: Oyun bitti ekranında reklamsız seçenek artık oyunu 1. bölümden değil, ulaşılan dünyanın ilk bölümünden başlatıyor (game.restartWorld, puan sıfır, dünyaya uygun temel güçler).
- v1.3.8: Her bölüme gelişte sahip olunan kalıcı güçler save.levelPowers[bölüm] içine yazılıyor. Bölüm Seçimi'nden o bölüme girince ve 'Dünyanın Başından Başla'da bu güçlerle başlanıyor; hiç gelinmemiş bölümde temel güçler. Ölüp aynı bölüme dönünce (güç kaybı) kayıt üzerine yazılmıyor.
- v1.3.9: Ölüm/güç kuralı: uzun reklam = tüm güçler kalır, öldüğün yerden. Kısa reklam ve can kaybıyla bölüm baştan = bölüme gelindiğindeki güçler (levelPowers), bölüm içinde alınanlar gider. Reklamsız = dünyanın ilk bölümüne gelindiğindeki güçler (W1 = boş).
- v1.4.0 (görsel yenileme — ÖRNEK aşaması): Yeni çizim hattı `tools/cizim/` (lib.js ortak yardımcılar, karolar.js, dusmanlar.js, bombalar.js, index.html, uret.py). Her şey veriden üretilir: yeni dünya = `CZ.TEMALAR`'a kayıt, yeni düşman = `CZ.DUSMANLAR`'a kayıt + çizici; doğma/yenilme efektleri tüm düşmanlarda ortak. Çalıştırma: `python3 tools/cizim/uret.py`. Sayfalar 128 px hücreli (eskiler 64 px); oyun hücre boyunu görselden hesaplıyor (`cellOf`, `SHEET_COLS`), ikisi birlikte çalışır.
  - Yeni çizilenler: world_1 karoları, jelly_jumper, crabby, bombalar. Kalanlar (10 karo seti, 6 düşman, patlama, güç kutuları, arayüz) kullanıcı örneği onaylayınca yapılacak.
  - Tuval artık ekranın piksel yoğunluğunda çiziliyor (`renderScale`, en fazla `MAX_RENDER_SCALE`=2). Blokların zemine gölgesi ve seyrek zemin süsleri (karo sayfası satır 1, sütun 6-7) eklendi.
  - Popeye'ye dokunulmadı (64 px sayfa).
- v1.5.0 (görsel yenileme — TAMAMI, hacimli çizim): Tüm oyun içi görseller `tools/cizim/` hattıyla yeniden çizildi; Popeye dahil.
  - Kalite katmanı: `lib.js` içinde `CZ.kutle` (Path2D kütle = dolgu + yumuşak iç gölge + iç ışık + kontur), `CZ.icIsik`, `CZ.doku`, `CZ.serit`, `CZ.goz`. Yeni çizimlerde düz dolgu yerine hep `kutle` kullanılır.
  - Dosyalar: `karolar.js` (11 tema; zemin: tas/tahta/kum/buz/metal, duvar: blok/celik/ahsap/kaya/buz, kırılır: sandik/fici/kaya/buz), `dusmanlar.js` (8 düşman, 6 çizici; iron_crab = yengec + zırh paleti, phantom_captain = hayalet + kaptan), `popeye.js` (parametrik iskelet, `KARELER` listesi → 64 kare + atlas JSON + 6 HUD portresi), `efektler.js` (bomba, patlama çekirdeği, parçacık, 10 güç kutusu), `arayuz.js` (16 HUD ikonu, 3 dokunmatik tuş).
  - Üretim: `python3 tools/cizim/uret.py` (seçenekler: `--sadece karo,dusman,popeye,efekt,arayuz`, `--onizleme KLASOR`, `--yazma`).
  - Sayfa boyları: karo/düşman/bomba/güç/Popeye 128 px hücre, patlama 1x4 (128), parçacık 8x1 (64), HUD 16x1 (96), tuşlar 256. Oyun hücreyi görselden hesaplar (`SHEET_COLS`, `cellOf`).
  - Duvar süsleri (çapa/fener/simit/kurukafa) artık bloğun üst yüzüne oturuyor (`level.js`, süs boyu 0.6 karo, merkez y = 0.35 karo).
  - Güçlendirme ikonları (boosts.js) 2 kat çözünürlükte basılıyor.
  - Dokunulmayanlar: logo, menü arka planı / kapak, zafer-oyun bitti-kampanya sonu resimleri (kullanıcının verdiği ikondan üretiliyor), eski `tools/gen_*.html` + `render_assets.py` (artık yalnızca logo/panel için).
- v1.6.0: Logo, menü arka planı, kapak (yükleme ekranı), kazanma / oyun bitti / kampanya sonu resimleri de yeni hatla çizildi: `tools/cizim/sahneler.js` (oyunun kendi çizicileriyle: `CZ.popeyeCiz`, `CZ.dusmanCiz`, `CZ.bombaCiz`, `CZ.kirilirCiz`, `CZ.kupaCiz`; serbest tuval `CZ.tuval`). Logo yazısı Lilita One (OFL, `tools/cizim/font/`, yalnızca üretimde). Eski yapay zekâ menü resmi ve kapak `tools/kaynak/menu_bg_eski.webp`, `cover_eski.webp` olarak saklı (geri almak = bu dosyaları assets/backgrounds'a kopyalamak). `tools/sahne_ciz.py` artık kullanılmıyor.
  - Ses düğmesi 3 durumlu: 1. basış müziği kapatır, 2. basış efektleri de kapatır, 3. basış hepsini açar (`audio.cycleSoundMode`, `audio.soundMode`; ayarlar: `muted`, `musicOff`; `ui.cycleSound`; görsel `assets/ui/sound_states.webp`, 3 kare). Klavye M tuşu da aynı döngü.
  - Mağaza ekran görüntüleri yeni görünümle yeniden alındı (1920x1080, 7 adet).
  - Not: `uret.py` tam üretim ~2 dk sürer; `CZ.icIsik` çerçevesi (`CZ.CERCEVE`) büyüdükçe yavaşlar, sahnelerde tuval kadar büyütülür.
- v1.6.1: Kamera yakınlaştırıldı. Görünen yükseklik `config.js VIEW_ROWS = 6.5` karo; tüm bölümlerde aynı. 1. bölüm referans alındı (13 satırın yarısı, geniş ekranda bölümün ~1/4'ü). Kamera artık dikeyde de Popeye'yi takip ediyor (`camera.js _clampY`). Tuval keskinliği üst sınırı `MAX_RENDER_SCALE = 3`.
- v1.6.2: Reklam güçlendirme ikonları (15 + güçlendirme düğmesi) yeni hacimli tarzda: `assets/ui/boost_icons.webp`, `tools/cizim/efektler.js` (GUCLENDIRME). Sıra/renk `js/config.js BOOST_SPECS`'ten okunuyor (`uret.py` node ile çeker); oyunda `boosts.js setBoostSheet` + `boostIconURL` sayfadan keser. Eski düz kod çizimleri silindi. Kullanılmayan eski görseller silindi: wood_panel, touch_up/down/left/right. Uygulama ikonu, Play ikonu ve 1024x500 görsel kullanıcının isteğiyle aynen kalıyor. Eski üreticiler (`tools/render_assets.py`, `tools/gen_*.html`, `tools/sahne_ciz.py`) artık kullanılmıyor; çalıştırılırsa yeni görsellerin üstüne eskileri yazar.
- v1.7.0: 16 dil (her oyunda kullanılan set): en, tr, es, fr, de, pt (BR), ru, id, vi, ja, zh, ko, hi, ar, bn, ur.
  - Liste tek yerde: `js/lang/index.js` (kod, yerel ad, bayrak, rtl). Metinler `js/lang/<kod>.js`; İngilizce hep yüklü, seçilen dil gerektiğinde indirilir; eksik anahtar İngilizceden gelir.
  - Dünya/bölüm adları: `js/lang/titles.js` (İngilizce liste + `makeTitles`); her dil dosyası `titles` ile verir, `i18n.pick` önce JSON'daki dil, sonra bu tablo.
  - Açılışta cihaz dili (listede yoksa İngilizce), kayıtlı seçim önce gelir. Dil seçimi: menüdeki bayraklı dil düğmesi ve Ayarlar > Dil, ikisi de bayraklı açılır pencere (`ui.openLanguagePicker`).
  - Arapça ve Urduca: yazı blokları sağdan sola (`body.rtl`), oyun düzeni aynı.
  - Kontrol: `node scripts/dil-kontrol.mjs` (eksik/fazla anahtar, dizi uzunluğu, bölüm adı).
  - Play mağaza metinleri ayrı .md olarak kullanıcıya verildi (repoda değil).
- v1.7.1: Büyük görsellerde pipo yok: menü sahnesi, kapak, kazanma ve kampanya sonu resimleri, HUD portreleri (pipo: false). Oyun içi küçük Popeye karesindeki pipo kullanıcının isteğiyle kalıyor. Play içerik derecelendirmesinde tütün = Hayır kalıyor (kullanıcı kararı).
- v1.7.2: Oyun içi Popeye'ın bekleme karesinde pipodan duman yerine sabun baloncuğu çıkıyor.
- v1.7.3: 'Tainted canvas' hatası düzeltildi: güçlendirme ikonları artık canvas+toDataURL ile kesilmiyor; uret.py sayfayı assets/ui/boost/<sıra>.webp dosyalarına bölüyor, oyun bunları doğrudan kullanıyor. Tam sayfa tools/kaynak/boost_icons.webp'de.
- v1.8.0: Canlı menü sahnesi (js/menuScene.js). Akan deniz ve parıltılar, demirli ve zincirli salınan gemiler, dönen fener ışığı, parlayan ve ışın saçan güneş, kayan bulutlar, kanat çırpan martılar, fitili kıvılcım saçan bomba. Popeye bekleme, göz kırpma, başparmak, el sallama, ıspanak yiyip kas yapma ve gülme hareketlerini yapar. Yengeç sandık ile Popeye arasında gidip gelir; Popeye'ın yanında bize bakıp kıskaç şaklatır, Popeye de ona bakar. Denizanası da gidip gelir ve bize bakıp zıplar. Sahne parçaları yeniden çizildi (ada, fener balkonlu, evler, ağaçlar, gemiler, iskele, uzak adalar). tools/cizim üretir: assets/backgrounds/menu_sahne + menu_karakter (.webp + .json). Kapak aynı parçalarla durağan çizilir. menu_bg.webp kaldırıldı.
- v1.8.1: Ana menüde logo ve buton paneli üst şeride (gökyüzüne) alındı: logo fenerin sağında, panel dil düğmesinin solunda. Gemiler, deniz ve karakterler açıkta kalıyor. Telefonda butonlar küçültüldü.
- v1.8.2: Menüde logo üstte, panel altında ve ikisi ortada. Yüksek skorlar, yapımcılar ve tam ekran düğmeleri panelden kalktı; tam ekran sağ üstte dil düğmesinin altında küçük ikon oldu (uygulamada gizli). Kırmızı gemi sağa alındı (x 445). Yengeç Popeye'ın yanında ona dönüp kıskacını uzatarak şaklatıyor (dusmanlar.js yengece o.uzat seçeneği). Oyun içinde tam ekran düğmesi ses düğmesinin soluna alındı; uygulamada gizlenince boşluk kalmıyor.
- v1.8.3: Menü logosu ve paneli büyüdü, ekranın %20'sinden başlıyor; boyutlar vh/vw ile ekranla birlikte ölçekleniyor. Küçük sarı gemi adanın arka sağına alındı (adanın arkasında çizilir).
- v1.8.4: Menü logosu panelden geniş (40vw), menü biraz yukarıdan başlıyor (14vh).
