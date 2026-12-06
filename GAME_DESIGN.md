# POPEYE BOMBMAN — Game Design Document

**Title:** Popeye BombMan  
**Developer:** Jawk Games  
**Genre:** Classic Tactical Grid-Maze Arcade Action  
**Target Platform:** Desktop, Tablet, and Mobile Web Browsers (HTML5 Canvas + Web Audio API, 60 FPS)

---

## 1. Design Philosophy

**Popeye BombMan** is a faithful spiritual remake of the 1985 NES/Famicom Bomberman formula reimagined inside a vibrant vintage nautical cartoon universe starring Popeye the Sailor (based on his original 1929 comic appearance).

Core pillars:
- **Pure Tactical Bomb-Maze Play:** Careful bomb placement, escape-corner planning, chain reactions, enemy reading, and maze clearing remain the heart of every stage.
- **Immediate Arcade Feel:** Smooth 60Hz fixed-timestep movement, authentic NES-style corner correction (sliding cleanly around maze pillars), input buffering, and crisp grid-aligned bomb placement.
- **High-Contrast Readability:** Thick `#101E36` dark navy outlines, subtle alternating floor tones, consistent upper-left warm lighting, and clear silhouettes ensure the Bomberman grid is readable at a glance across all 10 worlds.

---

## 2. Core Mechanics

### Movement & Collision (`js/collision.js`, `js/player.js`)
- 4-directional grid movement with high-speed sub-stepping (`maxStep = 4px`) so high Sailor Boots speeds never tunnel through walls.
- **Corner Assist:** When pressing perpendicular to a corridor within `42%` of a tile center (`50%` in Accessibility Mode), Popeye smoothly guides around pillar edges instead of snagging.
- **Bomb Pass-Through on Placement:** Newly placed bombs allow Popeye to step off the occupied tile freely, then lock solid once Popeye exits that tile (unless **Bomb Pass** is active).
- **Horizontal Camera Scrolling (`js/camera.js`):** Stages widen smoothly from 21×13 (World 1 intro) up to the full classic **31×13** scrolling arenas (Worlds 4–10) viewed through a crisp 15×13 viewport (`720×624` logical pixels).

### Bomb & Explosion Rules (`js/bomb.js`, `js/explosion.js`)
- Bombs burn for **2.5 seconds** (or stay armed indefinitely until manually triggered oldest-first when **Remote Detonator** is active).
- Cross-shaped blasts extend in N/S/E/W up to `fireRange` tiles:
  - Blocked before entering permanent walls (`#`).
  - Destroys destructible obstacles (`S`) and **stops** that blast arm after breaking the obstacle.
  - Triggers nearby bombs in **chain reactions** (`65ms` stagger, `1.5x` score bonus).
  - Multi-kill combos within a single blast award classic **1× / 2× / 4× / 8×** score multipliers!
- **Classic Risk-Reward Penalties:**
  - Blasting an **already exposed Exit Hatch** summons 2–3 angry penalty enemies and relocks the exit until they are defeated.
  - Blasting an **already exposed Power-Up** destroys the item and summons 2 ambush enemies.
  - Letting the stage timer hit `0` unleashes 4 elite reinforcements (`Iron Crab` or `Phantom Captain`) far from Popeye!

---

## 3. Power-Up Progression (Classic NES Persistence Rules)

| Power-Up | Effect | Persistence Rule |
|---|---|---|
| **Bomb Capacity** | +1 simultaneous bomb (max 8) | **Permanent** across stages & lives |
| **Fire Power** | +1 blast tile range (max 8) | **Permanent** across stages & lives |
| **Sailor Boots** | Faster deck movement (3 tiers) | Persists across stages; lost on death |
| **Wall Pass** | Walk through destructible crates & barrels | Persists across stages; lost on death |
| **Bomb Pass** | Walk cleanly over placed bombs | Persists across stages; lost on death |
| **Remote Detonator** | Manually detonate bombs via `X`/`E` or Remote button | Persists across stages; lost on death |
| **Fireproof Vest** | Full immunity to bomb explosions | Persists across stages; lost on death |
| **Spinach Can** | 14 seconds golden invincibility + speed burst | Temporary instant boost |
| **Extra Life** | +1 additional sailor life (up to 9) | Instant life award |
| **Treasure Bonus** | +2,000 bonus doubloon points | Instant score bonus |

---

## 4. Enemy Roster (8 Original Nautical Archetypes)

| # | Enemy | Speed (tiles/s) | Passes Soft Blocks | Score | Rating | AI Behavior |
|---|---|---|---|---|---|---|
| 1 | **Jelly Jumper** | 1.40 | No | 100 | ★ | Calm patrol with gentle semi-random turns |
| 2 | **Crabby** | 1.95 | No | 200 | ★★ | Brisk intersection decider; steers toward Popeye on sightlines |
| 3 | **Barrel Bandit** | 2.60 | No | 400 | ★★★ | High-speed corridor runner with aggressive nearby lunges |
| 4 | **Sea Ghost** | 1.55 | **Yes** | 1,000 | ★★★★ | Phases directly through crates to stalk Popeye |
| 5 | **Pirate Rat** | 2.35 | No | 800 | ★★★★ | BFS shortest-path pursuer that actively flees bomb blast lines |
| 6 | **Octo Sneaker** | 2.25 | No | 600 | ★★★ | Unpredictable sudden turns & mid-corridor feints |
| 7 | **Iron Crab** | 3.05 | No | 2,000 | ★★★★★ | Armored blazing-fast late-game predator with bomb awareness |
| 8 | **Phantom Captain** | 3.25 | **Yes** | 4,000 | ★★★★★ | Elite ghost admiral: soft-wall phasing + deep BFS hunt + bomb evasion |

---

## 5. 50-Level Campaign & 10 Bonus Stages

| World | Stages | Environment | Obstacles | Original Music Track |
|---|---|---|---|---|
| 1 | 1–5 | Sunny Harbor | Cargo Crates | *Sunny Harbor Jig* (148 BPM) |
| 2 | 6–10 | Fishing Village | Fish Barrels | *Fishing Village Reel* (144 BPM) |
| 3 | 11–15 | Pirate Docks | Rum Barrels | *Pirate Docks Shanty* (150 BPM) |
| 4 | 16–20 | Cargo Ship | Freight Crates | *Cargo Ship March* (146 BPM) |
| 5 | 21–25 | Tropical Island | Bamboo Crates | *Tropical Island Breeze* (154 BPM) |
| 6 | 26–30 | Underground Smuggler Caves | Crystal Boulders | *Smuggler Caves Echo* (138 BPM) |
| 7 | 31–35 | Haunted Shipwreck | Cursed Crates | *Haunted Shipwreck Waltz* (142 BPM) |
| 8 | 36–40 | Frozen Harbor | Frosted Barrels | *Frozen Harbor Chime* (146 BPM) |
| 9 | 41–45 | Industrial Shipyard | Hazard Supply Boxes | *Industrial Shipyard Drive* (156 BPM) |
| 10 | 46–50 | Pirate Fortress | Reinforced Crates | *Pirate Fortress Finale* (162 BPM) |

**Bonus Stages (`bonus_1`–`bonus_10`):** Triggered automatically upon clearing every 5th stage (Stages 5, 10, 15, ..., 45) and replayable from Level Select once unlocked! Popeye becomes invulnerable for 35 frantic seconds on a golden Treasure Bonus deck with continuous enemy waves and `1.5x` score multipliers.

---

## 6. Accessibility & Controls

- **Desktop:** Arrow Keys / WASD, `Space` (Bomb), `X`/`E` (Remote Detonate), `Esc`/`P` (Pause), `F` (Fullscreen), `M` (Mute) — all remappable via Settings!
- **Mobile & Tablet:** Transparent glass-dome multi-touch D-Pad, large Bomb button, Remote Detonator button, and Pause button with customizable size, opacity, left-handed layout, and vibration toggle.
- **Accessibility Mode (Optional):** Preserves the authentic default classic experience while offering an optional toggle granting +60s stage timers, 5 starting lives, gentler 0.84× enemy speed, and wider corner assist.
- **Localization:** Full **English** (default) and **Turkish** UI translations.
