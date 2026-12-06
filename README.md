# POPEYE BOMBMAN

<p align="center">
  <img src="./assets/logos/popeye_bombman_logo.png" alt="Popeye BombMan — Developed by Jawk Games" width="540">
</p>

**Developed by Jawk Games**

A complete, browser-ready spiritual remake of classic 1985 tactical maze-bomb arcade gameplay starring **Popeye the Sailor** (inspired strictly by his original 1929 public-domain comic strip appearance) across **50 unique campaign stages**, **10 distinct nautical worlds**, and **10 bonus stages**.

Play directly in your desktop, tablet, or mobile web browser — **no installation, no backend server, no build step, and zero external runtime CDN dependencies**.

---

## Play Online

- **Play Now (Githack Development URL):** https://raw.githack.com/JawkGames/PopeyeBombMan/main/index.html
- **GitHub Repository:** https://github.com/JawkGames/PopeyeBombMan

---

## Screenshots

| Main Menu | World 1 — Sunny Harbor |
|---|---|
| ![Main Menu](./screenshots/01_main_menu.png) | ![World 1 Gameplay](./screenshots/03_gameplay_world1.png) |

| World 7 — Haunted Shipwreck | Mobile Portrait Touch Controls |
|---|---|
| ![World 7 Haunted Shipwreck](./screenshots/07_gameplay_world7_haunted.png) | ![Mobile Portrait](./screenshots/10_mobile_portrait.png) |

---

## Key Features

- **50 Hand-Curated & Validated Campaign Levels** spanning **10 distinct worlds**:
  1. Sunny Harbor (Stages 1–5)
  2. Fishing Village (Stages 6–10)
  3. Pirate Docks (Stages 11–15)
  4. Cargo Ship (Stages 16–20)
  5. Tropical Island (Stages 21–25)
  6. Underground Smuggler Caves (Stages 26–30)
  7. Haunted Shipwreck (Stages 31–35)
  8. Frozen Harbor (Stages 36–40)
  9. Industrial Shipyard (Stages 41–45)
  10. Pirate Fortress (Stages 46–50)
- **10 Bonus Stages:** Invulnerable frantic score bonanzas unlocked at the end of every world!
- **Authentic Tactical Bomb-Maze Mechanics:**
  - Smooth 60 FPS fixed-timestep simulation with NES-style corner assist and input buffering.
  - Horizontal camera scrolling across classic wide arenas (up to 31×13 tiles).
  - Cross-shaped blasts stopped by destructible blocks, chain reactions, multi-kill combo multipliers (`1×/2×/4×/8×`), exposed exit/item blast penalties, and timer-expiration elite reinforcements.
- **10 Nautical Power-Ups:** Bomb Capacity, Fire Power, Sailor Boots, Wall Pass, Bomb Pass, Remote Detonator, Fireproof Vest, Spinach Can (temporary golden invincibility), Extra Life, and Treasure Bonus.
- **8 Original Nautical Cartoon Enemies:** Jelly Jumper, Crabby, Barrel Bandit, Sea Ghost (phases through crates), Pirate Rat (BFS hunter + bomb avoidance), Octo Sneaker, Iron Crab, and Phantom Captain.
- **Original Art & Audio:** Complete 70-frame Popeye sprite sheet + 6 expressions, 8 enemy sprite sheets, 10+1 world tile sets & backdrops, handcrafted nautical wood/brass UI, glass-dome touch buttons, 18 original WAV sound effects, and 15 original nautical chiptune tracks synthesized live via Web Audio API.
- **Persistent Saves & Localization:** LocalStorage campaign checkpoints, best scores, 3-star ratings, corrupted-save recovery, customizable controls, accessibility mode, and full **English (default)** & **Turkish** translations.

---

## Controls

### Desktop
| Key | Action |
|---|---|
| `Arrow Keys` / `WASD` | Move Popeye (Up / Down / Left / Right) |
| `Space` | Place Bomb |
| `X` or `E` | Manual Remote Detonation (when Remote Detonator is active) |
| `Escape` or `P` | Pause / Resume |
| `F` | Toggle Fullscreen |
| `M` | Mute / Unmute Audio |

*All desktop keys can be freely remapped in **Settings**.*

### Mobile & Tablet
- **Glass-Dome D-Pad:** Hold continuously to steer in 4 directions.
- **Bomb & Remote Buttons:** Full **multi-touch** support allows moving and placing/detonating bombs simultaneously.
- Customize button size, opacity, left-handed layout, and vibration in **Settings**.

---

## Running Locally

Serve the repository root with any static HTTP server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/` in your browser.

---

## Automated Testing

Run structural validation across all 50 campaign stages and 10 bonus stages:

```bash
python3 tests/validate_levels.py
```

Run the automated Playwright Chromium end-to-end test suite:

```bash
python3 tests/e2e_browser_test.py
```

---

## Documentation

- [Game Design Document](./GAME_DESIGN.md)
- [Attributions & Public-Domain Notices](./ATTRIBUTIONS.md)
- [QA Test Report](./TEST_REPORT.md)
- [License](./LICENSE)
