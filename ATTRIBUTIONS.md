# Attributions, Public-Domain Sources & Licensing — Popeye BombMan

**Developer:** Jawk Games  
**Project:** Popeye BombMan  
**License:** MIT License (original source code, levels, artwork, and audio created for this repository)

---

## 1. Public-Domain Character Reference & Territorial Limitations

The playable sailor character in **Popeye BombMan** is inspired strictly by the original **1929 public-domain comic-strip incarnation of Popeye the Sailor**:

- **Source Work:** *Thimble Theatre* daily comic strip created by Elzie Crisler (E. C.) Segar, first featuring Popeye on **January 17, 1929** (and 1929 strips published during that calendar year).
- **Public-Domain Elements Used:** Classic vintage white sailor cap, pronounced square jutting chin, single squinting eye, corncob pipe, oversized muscular forearms with anchor tattoo, dark navy sailor tunic with red collar, and comedic confident sailor demeanor.
- **Excluded Protected Elements:** This game intentionally avoids copying later copyrighted character designs (such as post-1929 theatrical animation designs, later Fleischer/Famous Studios/King Features redesigns), protected franchise logos, copyrighted theme songs (*"I'm Popeye the Sailor Man"*, composed in 1933), or characters introduced after 1929 whose copyright status differs.
- **Territorial Limitations:** Works first published in the United States in 1929 entered the **United States public domain on January 1, 2025** (95 years after publication under 17 U.S.C. § 304). Copyright terms differ outside the United States (for example, jurisdictions applying life-of-the-author plus 70 years — E. C. Segar passed away in 1938, placing his works in the public domain in many life+70 jurisdictions since 2009, though specific national rules and trademark laws vary). Furthermore, trademark rights in names and logos are distinct from copyright; this project uses an original custom-designed game logo and does **not** claim endorsement by or affiliation with King Features Syndicate, Hearst Holdings, or any other rights holder.

---

## 2. Gameplay Inspiration Disclaimer

**Popeye BombMan** is an independent original tribute inspired by the classic tactical grid-maze bomb gameplay popularized in 1985 arcade/console games.

- **No Protected Materials Reused:** This project contains **zero** copied ROMs, source code, level layouts, sprites, tiles, music compositions, sound effects, or UI artwork from any third-party game.
- **No Affiliation:** Jawk Games and Popeye BombMan are not affiliated with, endorsed by, or sponsored by Nintendo, Hudson Soft, or Konami.

---

## 3. Original Assets Inventory (Created Independently for Popeye BombMan)

Every visual, audio, and level asset stored in this repository was generated from scratch specifically for this game:

| Category | Location | Creation Method |
|---|---|---|
| Popeye Sprite Sheet (70 frames) & 6 Facial Portraits | `assets/characters/` | Custom original HTML5 Canvas 2D vector art rendered to transparent PNG |
| 8 Original Nautical Cartoon Enemies (32 frames each) | `assets/enemies/` | Custom original HTML5 Canvas 2D vector art rendered to transparent PNG |
| Bombs, Explosions, Particles & 10 Animated Power-Ups | `assets/bombs/`, `assets/explosions/`, `assets/powerups/` | Custom original HTML5 Canvas 2D vector art rendered to transparent PNG |
| 10 World Tile Sets + Bonus Stage Tile Set | `assets/tiles/` | Custom original HTML5 Canvas 2D vector art rendered to PNG |
| Main Menu Panorama & Rounded App Icon | `assets/backgrounds/menu_bg.png`, `assets/icons/` | Original AI-assisted nautical cartoon art post-processed with Pillow for transparent rounded-square icons & favicons |
| Game Logo, 10+1 World Backgrounds, Loading, Victory, Game Over & Campaign Complete Scenes | `assets/logos/`, `assets/backgrounds/`, `assets/ui/` | Custom original HTML5 Canvas 2D illustrations & glass-dome touch UI rendered to PNG |
| 18 Retro Arcade Sound Effects | `assets/sounds/*.wav` | Synthesized procedurally via Python DSP (`tools/generate_audio.py`) |
| 15 Original Nautical Chiptune Music Tracks | `assets/music/*.json` | Original multi-channel compositions played via real-time Web Audio API synthesis (`js/audio.js`) |
| 50 Campaign Levels & 10 Bonus Stages | `levels/campaign.json` | Deterministically generated and structurally validated (`tools/generate_campaign.py`, `tests/validate_levels.py`) |

---

## 4. Runtime Dependencies

- **Runtime External Dependencies:** **None.** Zero CDN scripts, zero external fonts, zero remote APIs, zero third-party JS libraries required to run the game.
- **Development / QA Tools Used Locally:** Python 3, Pillow (image processing), Playwright + Chromium (asset rendering and automated browser QA testing).
