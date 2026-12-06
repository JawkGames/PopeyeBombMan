// Complete asset manifest & preloader — ensures every generated sprite, tile, background, logo, and UI graphic is loaded via relative paths.

export class AssetLoader {
  constructor() {
    this.images = {};
    this.json = {};
  }

  async loadAll(onProgress) {
    const imageManifest = {
      // Character
      popeye: './assets/characters/popeye_sheet.png',
      popeye_expressions: './assets/characters/popeye_expressions.png',
      // 8 Distinct Enemies
      enemy_jelly_jumper: './assets/enemies/jelly_jumper_sheet.png',
      enemy_crabby: './assets/enemies/crabby_sheet.png',
      enemy_barrel_bandit: './assets/enemies/barrel_bandit_sheet.png',
      enemy_sea_ghost: './assets/enemies/sea_ghost_sheet.png',
      enemy_pirate_rat: './assets/enemies/pirate_rat_sheet.png',
      enemy_octo_sneaker: './assets/enemies/octo_sneaker_sheet.png',
      enemy_iron_crab: './assets/enemies/iron_crab_sheet.png',
      enemy_phantom_captain: './assets/enemies/phantom_captain_sheet.png',
      // Bombs, Explosions, Particles, Powerups
      bombs: './assets/bombs/bomb_sheet.png',
      explosions: './assets/explosions/explosion_sheet.png',
      particles: './assets/explosions/particles_sheet.png',
      powerups: './assets/powerups/powerups_sheet.png',
      // World Tilesets (10 Worlds + Bonus)
      tile_world_1: './assets/tiles/world_1.png',
      tile_world_2: './assets/tiles/world_2.png',
      tile_world_3: './assets/tiles/world_3.png',
      tile_world_4: './assets/tiles/world_4.png',
      tile_world_5: './assets/tiles/world_5.png',
      tile_world_6: './assets/tiles/world_6.png',
      tile_world_7: './assets/tiles/world_7.png',
      tile_world_8: './assets/tiles/world_8.png',
      tile_world_9: './assets/tiles/world_9.png',
      tile_world_10: './assets/tiles/world_10.png',
      tile_bonus_world: './assets/tiles/bonus_world.png',
      // Backgrounds & Screen Illustrations
      menu_bg: './assets/backgrounds/menu_bg.png',
      loading_bg: './assets/backgrounds/loading_bg.png',
      victory_illustration: './assets/backgrounds/victory_illustration.png',
      gameover_illustration: './assets/backgrounds/gameover_illustration.png',
      campaign_complete: './assets/backgrounds/campaign_complete.png',
      world_1_bg: './assets/backgrounds/world_1_bg.png',
      world_2_bg: './assets/backgrounds/world_2_bg.png',
      world_3_bg: './assets/backgrounds/world_3_bg.png',
      world_4_bg: './assets/backgrounds/world_4_bg.png',
      world_5_bg: './assets/backgrounds/world_5_bg.png',
      world_6_bg: './assets/backgrounds/world_6_bg.png',
      world_7_bg: './assets/backgrounds/world_7_bg.png',
      world_8_bg: './assets/backgrounds/world_8_bg.png',
      world_9_bg: './assets/backgrounds/world_9_bg.png',
      world_10_bg: './assets/backgrounds/world_10_bg.png',
      bonus_bg: './assets/backgrounds/bonus_bg.png',
      // Logos, Icons & UI
      logo: './assets/logos/popeye_bombman_logo.png',
      app_icon: './assets/icons/app_icon.png',
      popeye_emblem: './assets/icons/popeye_emblem.png',
      hud_icons: './assets/ui/hud_icons.png',
      wood_panel: './assets/ui/wood_panel.png',
      touch_up: './assets/ui/touch_up.png',
      touch_down: './assets/ui/touch_down.png',
      touch_left: './assets/ui/touch_left.png',
      touch_right: './assets/ui/touch_right.png',
      touch_bomb: './assets/ui/touch_bomb.png',
      touch_remote: './assets/ui/touch_remote.png',
      touch_pause: './assets/ui/touch_pause.png',
    };

    const jsonManifest = {
      campaign: './levels/campaign.json',
      popeyeAtlas: './assets/characters/popeye_sheet.json',
    };

    const total = Object.keys(imageManifest).length + Object.keys(jsonManifest).length;
    let loaded = 0;

    const tick = () => {
      loaded++;
      if (onProgress) onProgress(loaded / total, loaded, total);
    };

    const imgPromises = Object.entries(imageManifest).map(([key, src]) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          this.images[key] = img;
          tick();
          resolve();
        };
        img.onerror = () => reject(new Error(`Failed to load image asset: ${src}`));
        img.src = src;
      })
    );

    const jsonPromises = Object.entries(jsonManifest).map(async ([key, src]) => {
      const resp = await fetch(src);
      if (!resp.ok) throw new Error(`Failed to fetch JSON asset: ${src} (${resp.status})`);
      this.json[key] = await resp.json();
      tick();
    });

    await Promise.all([...imgPromises, ...jsonPromises]);
    return { images: this.images, json: this.json };
  }

  getImage(key) {
    return this.images[key];
  }

  getJson(key) {
    return this.json[key];
  }
}
