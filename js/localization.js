// Full English (default) and Turkish localization system for Popeye BombMan.

const STRINGS = {
  en: {
    gameTitle: 'POPEYE BOMBMAN',
    developerCredit: 'Developed by Jawk Games',
    loading: 'Loading Nautical Arsenal...',
    readyToSail: 'All Hands Ready!',
    // Main Menu
    newGame: 'New Game',
    continueGame: 'Continue',
    levelSelect: 'Level Select',
    howToPlay: 'How to Play',
    settings: 'Settings',
    highScores: 'High Scores',
    credits: 'Credits',
    fullscreen: 'Fullscreen',
    back: 'Back',
    // HUD
    world: 'World',
    stage: 'Stage',
    score: 'Score',
    highScore: 'Best',
    time: 'Time',
    lives: 'Lives',
    enemies: 'Foes',
    bombs: 'Bombs',
    fire: 'Blast',
    speed: 'Speed',
    bonusStage: 'BONUS STAGE',
    invulnerable: 'SPINACH POWER!',
    remoteReady: 'REMOTE READY',
    // Pause
    paused: 'PAUSED',
    resume: 'Resume',
    restartLevel: 'Restart Stage',
    mainMenu: 'Main Menu',
    // Stage Intro / Clear / Bonus / Game Over / Victory
    getReady: 'GET READY, SAILOR!',
    stageComplete: 'STAGE COMPLETE!',
    bonusComplete: 'BONUS COMPLETE!',
    scoreEarned: 'Stage Score',
    timeBonus: 'Time Bonus',
    enemiesDefeated: 'Enemies Defeated',
    starsEarned: 'Stars Earned',
    nextLevel: 'Next Stage',
    playBonus: 'Play Bonus Stage!',
    replay: 'Replay',
    gameOver: 'GAME OVER',
    finalScore: 'Final Score',
    highestLevel: 'Highest Stage Reached',
    retry: 'Retry Stage',
    continueCheckpoint: 'Continue Voyage',
    campaignVictory: 'CAMPAIGN COMPLETE!',
    victorySubtitle: 'You conquered all 50 stages across the Seven Seas!',
    totalScore: 'Total Campaign Score',
    totalStars: 'Total Stars',
    stagesCleared: 'Stages Cleared',
    playAgain: 'New Voyage',
    // Level Select
    selectStage: 'Select World & Stage',
    worldProgress: 'World Progress',
    locked: 'Locked',
    bonusLabel: 'Bonus Stage',
    best: 'Best',
    // Settings
    audioSettings: 'Audio',
    musicVolume: 'Music Volume',
    sfxVolume: 'SFX Volume',
    displaySettings: 'Display & Gameplay',
    language: 'Language',
    screenShake: 'Screen Shake',
    reducedMotion: 'Reduced Motion',
    accessibilityMode: 'Accessibility Mode (Extra Time & Lives)',
    touchSettings: 'Mobile Touch Controls',
    touchSize: 'Button Size',
    touchOpacity: 'Button Opacity',
    leftHanded: 'Left-Handed Layout',
    vibration: 'Haptic Vibration',
    keyBindings: 'Desktop Key Remapping',
    pressAnyKey: 'Press a key...',
    resetKeys: 'Reset Default Keys',
    dangerZone: 'Save Data',
    resetProgress: 'Reset All Progress',
    resetConfirmTitle: 'Reset All Progress?',
    resetConfirmBody: 'This will erase all unlocked levels, stars, checkpoints, and high scores. Are you sure?',
    confirm: 'Yes, Reset',
    cancel: 'Cancel',
    keyLabels: {
      up: 'Move Up',
      down: 'Move Down',
      left: 'Move Left',
      right: 'Move Right',
      bomb: 'Place Bomb',
      remote: 'Remote Detonate',
      pause: 'Pause / Resume',
      fullscreen: 'Toggle Fullscreen',
      mute: 'Mute Audio',
    },
    // High Scores
    noHighScores: 'No high scores yet. Sail into Stage 1 to set a record!',
    rank: '#',
    stageCol: 'Stage',
    scoreCol: 'Score',
    dateCol: 'Date',
    // How to Play
    htpRulesTitle: 'Classic Rules',
    htpRules: [
      'Move through the harbor maze and place bombs to blast wooden crates and defeat every enemy.',
      'Always plan an escape corner before placing a bomb — your own blasts hurt unless protected!',
      'Find hidden nautical power-ups and the concealed Exit Hatch beneath destructible obstacles.',
      'Defeat ALL enemies to unlock the glowing Exit Hatch, then step inside to clear the stage.',
      'Watch out! Bombing an exposed Exit or Power-Up summons angry penalty enemies. Running out of time unleashes elite reinforcements!',
    ],
    htpControlsTitle: 'Controls',
    htpDesktop: 'Desktop: Arrow Keys / WASD to Move • Space to Bomb • X / E to Remote Detonate • Esc to Pause • F Fullscreen • M Mute',
    htpMobile: 'Mobile / Tablet: Use the transparent glass-dome D-Pad to steer continuously while tapping Bomb or Detonate simultaneously (full multi-touch supported).',
    htpPowerupsTitle: 'Nautical Power-Ups',
    htpEnemiesTitle: 'Enemy Roster',
    // Powerup Names & Descriptions
    powerups: {
      bomb_up:    { name: 'Bomb Capacity',   desc: '+1 simultaneous bomb (persists across stages & lives).' },
      fire_up:    { name: 'Fire Power',      desc: '+1 blast tile range (persists across stages & lives).' },
      speed_up:   { name: 'Sailor Boots',    desc: 'Faster walking speed across decks.' },
      wall_pass:  { name: 'Wall Pass',       desc: 'Walk directly through destructible crates & barrels.' },
      bomb_pass:  { name: 'Bomb Pass',       desc: 'Walk cleanly over placed bombs.' },
      remote:     { name: 'Remote Detonator',desc: 'Detonate your bombs manually with X / E or Remote button.' },
      flame_pass: { name: 'Fireproof Vest',  desc: 'Complete immunity to bomb explosions!' },
      spinach:    { name: 'Spinach Can',     desc: 'Temporary golden invincibility to bombs & enemies!' },
      extra_life: { name: 'Extra Life',      desc: 'Grants +1 additional sailor life!' },
      treasure:   { name: 'Treasure Bonus',  desc: 'Awards +2,000 bonus doubloon points!' },
    },
    enemiesInfo: {
      jelly_jumper:    { name: 'Jelly Jumper',    desc: 'Slow bouncy jelly with gentle semi-random turns.' },
      crabby:          { name: 'Crabby',          desc: 'Brisk harbor crab that changes course at junctions.' },
      barrel_bandit:   { name: 'Barrel Bandit',   desc: 'Fast, aggressive pirate dashing down corridors.' },
      sea_ghost:       { name: 'Sea Ghost',       desc: 'Phases straight through crates and soft obstacles!' },
      pirate_rat:      { name: 'Pirate Rat',      desc: 'Clever hunter that tracks Popeye and dodges bombs.' },
      octo_sneaker:    { name: 'Octo Sneaker',    desc: 'Sneaky cephalopod with unpredictable sudden feints.' },
      iron_crab:       { name: 'Iron Crab',       desc: 'Armored high-speed menace in late-campaign stages.' },
      phantom_captain: { name: 'Phantom Captain', desc: 'Elite ghostly maze navigator that phases through blocks.' },
    },
    // Floating callouts
    exitFound: 'EXIT FOUND!',
    exitUnlocked: 'EXIT UNLOCKED!',
    exitPenalty: 'EXIT BLASTED! FOES INCOMING!',
    itemDestroyed: 'ITEM BLASTED! AMBUSH!',
    hurryUp: 'HURRY UP!',
    timesUp: 'TIME UP! REINFORCEMENTS!',
    extraLifeUp: '1-UP!',
    spinachShout: 'SPINACH POWER!',
    comboText: 'COMBO!',
    // Credits
    creditsBody: [
      'Popeye BombMan is an original browser arcade game created by Jawk Games.',
      'Inspired by the timeless tactical maze gameplay of classic 1985 arcade bomb-maze games, featuring Popeye the Sailor based strictly on his original 1929 Thimble Theatre public-domain comic appearance (United States public domain as of January 1, 2025).',
      'All game code, 50 campaign levels, 10 bonus stages, character animations, 8 original enemy designs, 10 world themes, UI artwork, sound effects, and 15 nautical chiptune compositions were created independently for this project.',
      'Not affiliated with Nintendo, Hudson Soft, Konami, or King Features Syndicate. See ATTRIBUTIONS.md for complete public-domain & territorial notices.',
    ],
  },

  tr: {
    gameTitle: 'POPEYE BOMBMAN',
    developerCredit: 'Jawk Games tarafından geliştirildi',
    loading: 'Denizci Cephaneliği Yükleniyor...',
    readyToSail: 'Yelkenler Fora!',
    // Main Menu
    newGame: 'Yeni Oyun',
    continueGame: 'Devam Et',
    levelSelect: 'Bölüm Seçimi',
    howToPlay: 'Nasıl Oynanır',
    settings: 'Ayarlar',
    highScores: 'Yüksek Skorlar',
    credits: 'Yapımcılar',
    fullscreen: 'Tam Ekran',
    back: 'Geri',
    // HUD
    world: 'Dünya',
    stage: 'Bölüm',
    score: 'Skor',
    highScore: 'Rekor',
    time: 'Süre',
    lives: 'Can',
    enemies: 'Düşman',
    bombs: 'Bomba',
    fire: 'Menzil',
    speed: 'Hız',
    bonusStage: 'BONUS BÖLÜMÜ',
    invulnerable: 'ISPANAK GÜCÜ!',
    remoteReady: 'KUMANDA AKTİF',
    // Pause
    paused: 'DURAKLATILDI',
    resume: 'Devam Et',
    restartLevel: 'Bölümü Yenile',
    mainMenu: 'Ana Menü',
    // Stage Intro / Clear / Bonus / Game Over / Victory
    getReady: 'HAZIR OL DENİZCİ!',
    stageComplete: 'BÖLÜM TAMAMLANDI!',
    bonusComplete: 'BONUS TAMAMLANDI!',
    scoreEarned: 'Bölüm Skoru',
    timeBonus: 'Süre Bonusu',
    enemiesDefeated: 'Yenilen Düşman',
    starsEarned: 'Kazanılan Yıldız',
    nextLevel: 'Sonraki Bölüm',
    playBonus: 'Bonus Bölümünü Oyna!',
    replay: 'Tekrar Oyna',
    gameOver: 'OYUN BİTTİ',
    finalScore: 'Son Skor',
    highestLevel: 'Ulaşılan En Yüksek Bölüm',
    retry: 'Tekrar Dene',
    continueCheckpoint: 'Kaldığın Yerden Devam',
    campaignVictory: 'SEFER TAMAMLANDI!',
    victorySubtitle: 'Yedi Denizdeki 50 bölümün tamamını fethettin!',
    totalScore: 'Toplam Sefer Skoru',
    totalStars: 'Toplam Yıldız',
    stagesCleared: 'Geçilen Bölümler',
    playAgain: 'Yeni Sefer',
    // Level Select
    selectStage: 'Dünya ve Bölüm Seç',
    worldProgress: 'Dünya İlerlemesi',
    locked: 'Kilitli',
    bonusLabel: 'Bonus Bölümü',
    best: 'En İyi',
    // Settings
    audioSettings: 'Ses',
    musicVolume: 'Müzik Seviyesi',
    sfxVolume: 'Efekt Seviyesi',
    displaySettings: 'Görüntü ve Oynanış',
    language: 'Dil',
    screenShake: 'Ekran Sarsıntısı',
    reducedMotion: 'Azaltılmış Hareket',
    accessibilityMode: 'Erişilebilirlik Modu (Ekstra Süre ve Can)',
    touchSettings: 'Mobil Dokunmatik Kontroller',
    touchSize: 'Tuş Boyutu',
    touchOpacity: 'Tuş Şeffaflığı',
    leftHanded: 'Solak Yerleşim',
    vibration: 'Titreşim',
    keyBindings: 'Masaüstü Tuş Atamaları',
    pressAnyKey: 'Bir tuşa basın...',
    resetKeys: 'Varsayılan Tuşlar',
    dangerZone: 'Kayıt Verisi',
    resetProgress: 'Tüm İlerlemeyi Sıfırla',
    resetConfirmTitle: 'İlerleme Sıfırlansın mı?',
    resetConfirmBody: 'Tüm açılmış bölümler, yıldızlar, kayıt noktaları ve yüksek skorlar silinecek. Emin misiniz?',
    confirm: 'Evet, Sıfırla',
    cancel: 'Vazgeç',
    keyLabels: {
      up: 'Yukarı',
      down: 'Aşağı',
      left: 'Sola',
      right: 'Sağa',
      bomb: 'Bomba Bırak',
      remote: 'Uzaktan Patlat',
      pause: 'Duraklat / Devam',
      fullscreen: 'Tam Ekran',
      mute: 'Sesi Kapat / Aç',
    },
    // High Scores
    noHighScores: 'Henüz kayıtlı skor yok. İlk rekor için Bölüm 1 ile yelken aç!',
    rank: '#',
    stageCol: 'Bölüm',
    scoreCol: 'Skor',
    dateCol: 'Tarih',
    // How to Play
    htpRulesTitle: 'Klasik Kurallar',
    htpRules: [
      'Liman labirentinde ilerle, bombalar yerleştirerek ahşap sandıkları parçala ve tüm düşmanları yen.',
      'Bomba bırakmadan önce her zaman kaçış köşesi planla — koruman yoksa kendi patlaman sana da zarar verir!',
      'Kırılabilir engellerin altındaki gizli güçlendirmeleri ve saklı Çıkış Kapağını keşfet.',
      'Parlayan Çıkış Kapağını açmak için TÜM düşmanları yen, ardından kapaktan geçerek bölümü bitir.',
      'Dikkat! Açığa çıkmış Çıkışı veya Güçlendirmeyi patlatmak öfkeli düşmanlar çağırır. Süre dolarsa elit takviyeler gelir!',
    ],
    htpControlsTitle: 'Kontroller',
    htpDesktop: 'Masaüstü: Ok Tuşları / WASD Hareket • Boşluk Bomba • X / E Uzaktan Patlat • Esc Duraklat • F Tam Ekran • M Sessiz',
    htpMobile: 'Mobil / Tablet: Şeffaf cam kubbe yön tuşlarıyla kesintisiz hareket ederken aynı anda Bomba veya Patlat tuşuna basabilirsiniz (çoklu dokunmatik destekli).',
    htpPowerupsTitle: 'Denizci Güçlendirmeleri',
    htpEnemiesTitle: 'Düşman Kadrosu',
    powerups: {
      bomb_up:    { name: 'Bomba Kapasitesi', desc: 'Aynı anda +1 fazla bomba (bölümler ve canlar arası kalıcı).' },
      fire_up:    { name: 'Ateş Gücü',        desc: '+1 kare patlama menzili (kalıcı).' },
      speed_up:   { name: 'Denizci Çizmesi',  desc: 'Güvertede daha hızlı hareket.' },
      wall_pass:  { name: 'Duvar Geçişi',     desc: 'Kırılabilir sandık ve fıçıların içinden geç.' },
      bomb_pass:  { name: 'Bomba Geçişi',     desc: 'Yerleştirilmiş bombaların üzerinden geç.' },
      remote:     { name: 'Uzaktan Kumanda',  desc: 'Bombaları X / E veya Kumanda tuşuyla elle patlat.' },
      flame_pass: { name: 'Yanmaz Yelek',     desc: 'Bomba patlamalarına karşı tam koruma!' },
      spinach:    { name: 'Ispanak Konservesi', desc: 'Geçici altın yenilmezlik!' },
      extra_life: { name: 'Ekstra Can',       desc: '+1 ekstra denizci canı kazandırır!' },
      treasure:   { name: 'Hazine Bonusu',    desc: '+2.000 ekstra hazine puanı kazandırır!' },
    },
    enemiesInfo: {
      jelly_jumper:    { name: 'Zıplayan Denizanası', desc: 'Yavaş, yarı rastgele dönen sevimli denizanası.' },
      crabby:          { name: 'Yengeç',              desc: 'Kavşaklarda yön değiştiren çevik liman yengeci.' },
      barrel_bandit:   { name: 'Fıçı Haydutu',        desc: 'Koridorlarda hızla koşan agresif korsan.' },
      sea_ghost:       { name: 'Deniz Hayaleti',      desc: 'Sandıkların ve kırılabilir engellerin içinden geçer!' },
      pirate_rat:      { name: 'Korsan Faresi',       desc: 'Popeye\'ı aktif takip eden ve bombalardan kaçan kurnaz avcı.' },
      octo_sneaker:    { name: 'Sinsi Ahtapot',       desc: 'Beklenmedik ani yön değişiklikleri yapar.' },
      iron_crab:       { name: 'Demir Yengeç',        desc: 'İleri bölümlerin hızlı zırhlı tehdidi.' },
      phantom_captain: { name: 'Hayalet Kaptan',      desc: 'Engellerden geçen elit labirent avcısı.' },
    },
    exitFound: 'ÇIKIŞ BULUNDU!',
    exitUnlocked: 'ÇIKIŞ AÇILDI!',
    exitPenalty: 'ÇIKIŞ PATLATILDI! PUSU!',
    itemDestroyed: 'EŞYA PATLATILDI! PUSU!',
    hurryUp: 'ACELE ET!',
    timesUp: 'SÜRE DOLDU! TAKVİYELER!',
    extraLifeUp: '+1 CAN!',
    spinachShout: 'ISPANAK GÜCÜ!',
    comboText: 'KOMBO!',
    creditsBody: [
      'Popeye BombMan, Jawk Games tarafından geliştirilmiş özgün bir tarayıcı arcade oyunudur.',
      '1985 klasik taktik bomba-labirent oyun felsefesinden esinlenerek, Popeye the Sailor karakterinin yalnızca 1929 Thimble Theatre kamu malı çizgi roman görünümüne dayanarak tasarlanmıştır (1 Ocak 2025 itibarıyla ABD kamu malı).',
      'Tüm kaynak kodlar, 50 ana bölüm, 10 bonus bölümü, karakter animasyonları, 8 özgün düşman tasarımı, 10 dünya teması, arayüz grafikleri, ses efektleri ve 15 denizci chiptune müziği bu proje için bağımsız olarak üretilmiştir.',
      'Nintendo, Hudson Soft, Konami veya King Features Syndicate ile resmi bir bağlantısı yoktur. Ayrıntılar için ATTRIBUTIONS.md dosyasına bakın.',
    ],
  },
};

export class Localization {
  constructor(lang = 'en') {
    this.lang = STRINGS[lang] ? lang : 'en';
  }

  setLanguage(lang) {
    if (STRINGS[lang]) this.lang = lang;
  }

  getLanguage() {
    return this.lang;
  }

  t(key) {
    const parts = key.split('.');
    let cur = STRINGS[this.lang];
    for (const p of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, p)) {
        cur = cur[p];
      } else {
        // Fallback to English
        let fb = STRINGS.en;
        for (const q of parts) fb = fb?.[q];
        return fb ?? key;
      }
    }
    return cur;
  }

  pick(localizedObj) {
    if (!localizedObj) return '';
    if (typeof localizedObj === 'string') return localizedObj;
    return localizedObj[this.lang] || localizedObj.en || '';
  }
}
