#!/usr/bin/env python3
"""Deterministically generate all 50 campaign levels across 10 worlds + 10 bonus stages, validate every invariant, and save levels/campaign.json."""
import hashlib
import json
import os
import random
from collections import deque

REPO = "/home/antigravity/PopeyeBombMan"
OUT_PATH = os.path.join(REPO, "levels/campaign.json")

# Tile codes:
# '#' = Indestructible wall (border or inner pillar)
# '.' = Open floor
# 'S' = Destructible soft obstacle (crate/barrel/rock/etc.)

WORLDS_META = [
    {"id": 1, "key": "world_1", "en": "Sunny Harbor", "tr": "Güneşli Liman", "music": "world_1", "bg": "world_1_bg", "tiles": "world_1"},
    {"id": 2, "key": "world_2", "en": "Fishing Village", "tr": "Balıkçı Köyü", "music": "world_2", "bg": "world_2_bg", "tiles": "world_2"},
    {"id": 3, "key": "world_3", "en": "Pirate Docks", "tr": "Korsan Rıhtımı", "music": "world_3", "bg": "world_3_bg", "tiles": "world_3"},
    {"id": 4, "key": "world_4", "en": "Cargo Ship", "tr": "Kargo Gemisi", "music": "world_4", "bg": "world_4_bg", "tiles": "world_4"},
    {"id": 5, "key": "world_5", "en": "Tropical Island", "tr": "Tropik Ada", "music": "world_5", "bg": "world_5_bg", "tiles": "world_5"},
    {"id": 6, "key": "world_6", "en": "Underground Smuggler Caves", "tr": "Kaçakçı Mağaraları", "music": "world_6", "bg": "world_6_bg", "tiles": "world_6"},
    {"id": 7, "key": "world_7", "en": "Haunted Shipwreck", "tr": "Hayalet Gemi Enkazı", "music": "world_7", "bg": "world_7_bg", "tiles": "world_7"},
    {"id": 8, "key": "world_8", "en": "Frozen Harbor", "tr": "Donmuş Liman", "music": "world_8", "bg": "world_8_bg", "tiles": "world_8"},
    {"id": 9, "key": "world_9", "en": "Industrial Shipyard", "tr": "Endüstriyel Tersane", "music": "world_9", "bg": "world_9_bg", "tiles": "world_9"},
    {"id": 10, "key": "world_10", "en": "Pirate Fortress", "tr": "Korsan Kalesi", "music": "world_10", "bg": "world_10_bg", "tiles": "world_10"},
]

LEVEL_TITLES = [
    # World 1
    ("Morning Pier", "Sabah İskelesi"),
    ("Crate Wharf", "Sandık Rıhtımı"),
    ("Lighthouse Quay", "Fener Rıhtımı"),
    ("Bollard Lane", "Baba Yolu"),
    ("Harbor Watch", "Liman Gözcüsü"),
    # World 2
    ("Net Mender's Alley", "Ağcı Sokağı"),
    ("Smokehouse Row", "Tütsü Evi Sırası"),
    ("Barrel Market", "Fıçı Pazarı"),
    ("Salt Marsh Pier", "Tuzlu İskele"),
    ("Village Breakwater", "Köy Dalgakıranı"),
    # World 3
    ("Cutlass Cove", "Pala Koyu"),
    ("Rum Runner's Dock", "Kaçakçı Rıhtımı"),
    ("Black Flag Berth", "Kara Bayrak İskelesi"),
    ("Lantern Jetty", "Fenerli İskele"),
    ("Corsair Anchorage", "Korsan Demirleme Yeri"),
    # World 4
    ("Upper Deck", "Üst Güverte"),
    ("Container Corridor", "Konteyner Koridoru"),
    ("Midship Hold", "Orta Ambar"),
    ("Boiler Deck", "Kazan Güvertesi"),
    ("Captain's Bridge", "Kaptan Köprüsü"),
    # World 5
    ("Palm Lagoon", "Palmiye Lagünü"),
    ("Bamboo Maze", "Bambu Labirenti"),
    ("Coconut Ridge", "Hindistan Cevizi Sırtı"),
    ("Tiki Courtyard", "Tiki Avlusu"),
    ("Volcano Shore", "Volkan Kıyısı"),
    # World 6
    ("Crystal Grotto", "Kristal Mağara"),
    ("Tide Tunnel", "Gelgit Tüneli"),
    ("Smuggler's Vault", "Kaçakçı Kasası"),
    ("Echo Cavern", "Yankı Mağarası"),
    ("Deep Anchor Chamber", "Derin Çapa Odası"),
    # World 7
    ("Sunken Forecastle", "Batık Baş Güverte"),
    ("Barnacle Passage", "Midyeli Geçit"),
    ("Phantom Galley", "Hayalet Mutfak"),
    ("Cursed Quarterdeck", "Lanetli Kıça Güverte"),
    ("Captain's Ghost Hold", "Hayalet Kaptan Ambarı"),
    # World 8
    ("Frostbite Quay", "Buzul Rıhtımı"),
    ("Glacier Slipway", "Buzul Kızağı"),
    ("Icebreaker Basin", "Buzkıran Havuzu"),
    ("Blizzard Pier", "Tipi İskelesi"),
    ("Polar Lighthouse", "Kutup Feneri"),
    # World 9
    ("Iron Drydock", "Demir Kuru Havuz"),
    ("Riveted Foundry", "Perçinli Dökümhane"),
    ("Crane Walkway", "Vinç Yürüyüş Yolu"),
    ("Turbine Yard", "Türbin Sahası"),
    ("Steel Dreadnought", "Çelik Zırhlı"),
    # World 10
    ("Outer Ramparts", "Dış Surlar"),
    ("Cannon Bastion", "Topçu Burcu"),
    ("Powder Magazine", "Barut Deposu"),
    ("Admiral's Keep", "Amiral Kalesi"),
    ("Captain's Final Stand", "Kaptanın Son Direnişi"),
]

# Classic NES Bomberman-faithful primary hidden power-up schedule across all 50 levels!
PRIMARY_POWERUPS = [
    # W1 (1-5)
    "fire_up", "bomb_up", "remote", "speed_up", "bomb_up",
    # W2 (6-10)
    "bomb_up", "fire_up", "remote", "wall_pass", "speed_up",
    # W3 (11-15)
    "bomb_up", "fire_up", "bomb_pass", "remote", "fire_up",
    # W4 (16-20)
    "wall_pass", "bomb_up", "flame_pass", "fire_up", "remote",
    # W5 (21-25)
    "bomb_pass", "remote", "bomb_up", "speed_up", "wall_pass",
    # W6 (26-30)
    "spinach", "fire_up", "bomb_up", "flame_pass", "remote",
    # W7 (31-35)
    "wall_pass", "remote", "bomb_pass", "spinach", "flame_pass",
    # W8 (36-40)
    "bomb_up", "remote", "fire_up", "wall_pass", "speed_up",
    # W9 (41-45)
    "bomb_pass", "remote", "flame_pass", "wall_pass", "spinach",
    # W10 (46-50)
    "fire_up", "bomb_up", "remote", "flame_pass", "spinach",
]

# Secondary nautical bonus items tucked in selected stages (keeps classic balance intact!)
SECONDARY_POWERUPS = {
    2: "treasure",
    4: "spinach",
    7: "treasure",
    9: "extra_life",
    12: "spinach",
    14: "treasure",
    17: "extra_life",
    19: "spinach",
    22: "treasure",
    24: "extra_life",
    27: "spinach",
    30: "extra_life",
    33: "treasure",
    35: "spinach",
    38: "extra_life",
    40: "treasure",
    43: "spinach",
    45: "extra_life",
    48: "treasure",
    49: "spinach",
    50: "extra_life",
}


def enemy_roster_for_level(level_num: int) -> list[str]:
    """Faithful NES Bomberman-style progressive enemy mix across all 50 levels."""
    rosters = {
        # World 1: Sunny Harbor
        1:  ["jelly_jumper"]*5,
        2:  ["jelly_jumper"]*4 + ["crabby"]*2,
        3:  ["jelly_jumper"]*3 + ["crabby"]*3,
        4:  ["jelly_jumper"]*2 + ["crabby"]*4,
        5:  ["jelly_jumper"]*2 + ["crabby"]*4 + ["barrel_bandit"]*1,
        # World 2: Fishing Village
        6:  ["jelly_jumper"]*2 + ["crabby"]*3 + ["barrel_bandit"]*2,
        7:  ["crabby"]*4 + ["barrel_bandit"]*3,
        8:  ["jelly_jumper"]*2 + ["crabby"]*2 + ["barrel_bandit"]*4,
        9:  ["crabby"]*3 + ["barrel_bandit"]*4 + ["sea_ghost"]*1,
        10: ["crabby"]*2 + ["barrel_bandit"]*4 + ["sea_ghost"]*2,
        # World 3: Pirate Docks
        11: ["crabby"]*2 + ["barrel_bandit"]*3 + ["sea_ghost"]*2 + ["pirate_rat"]*1,
        12: ["barrel_bandit"]*4 + ["sea_ghost"]*2 + ["pirate_rat"]*2,
        13: ["crabby"]*2 + ["barrel_bandit"]*2 + ["sea_ghost"]*3 + ["pirate_rat"]*2,
        14: ["barrel_bandit"]*3 + ["sea_ghost"]*3 + ["pirate_rat"]*3,
        15: ["barrel_bandit"]*2 + ["sea_ghost"]*3 + ["pirate_rat"]*3 + ["octo_sneaker"]*1,
        # World 4: Cargo Ship
        16: ["crabby"]*2 + ["barrel_bandit"]*3 + ["pirate_rat"]*3 + ["octo_sneaker"]*2,
        17: ["barrel_bandit"]*3 + ["sea_ghost"]*2 + ["pirate_rat"]*3 + ["octo_sneaker"]*2,
        18: ["sea_ghost"]*3 + ["pirate_rat"]*4 + ["octo_sneaker"]*3,
        19: ["barrel_bandit"]*4 + ["pirate_rat"]*3 + ["octo_sneaker"]*3,
        20: ["sea_ghost"]*3 + ["pirate_rat"]*3 + ["octo_sneaker"]*3 + ["iron_crab"]*1,
        # World 5: Tropical Island
        21: ["jelly_jumper"]*2 + ["barrel_bandit"]*3 + ["octo_sneaker"]*4 + ["pirate_rat"]*2,
        22: ["crabby"]*2 + ["sea_ghost"]*3 + ["octo_sneaker"]*4 + ["pirate_rat"]*2,
        23: ["barrel_bandit"]*3 + ["sea_ghost"]*3 + ["octo_sneaker"]*3 + ["iron_crab"]*2,
        24: ["pirate_rat"]*4 + ["octo_sneaker"]*4 + ["iron_crab"]*2,
        25: ["sea_ghost"]*3 + ["pirate_rat"]*3 + ["octo_sneaker"]*3 + ["iron_crab"]*2,
        # World 6: Smuggler Caves
        26: ["barrel_bandit"]*3 + ["sea_ghost"]*3 + ["pirate_rat"]*3 + ["iron_crab"]*2,
        27: ["sea_ghost"]*4 + ["pirate_rat"]*3 + ["octo_sneaker"]*2 + ["iron_crab"]*2,
        28: ["pirate_rat"]*4 + ["octo_sneaker"]*3 + ["iron_crab"]*3 + ["sea_ghost"]*1,
        29: ["barrel_bandit"]*3 + ["sea_ghost"]*3 + ["iron_crab"]*3 + ["octo_sneaker"]*2,
        30: ["sea_ghost"]*3 + ["pirate_rat"]*3 + ["iron_crab"]*4 + ["phantom_captain"]*1,
        # World 7: Haunted Shipwreck
        31: ["sea_ghost"]*5 + ["pirate_rat"]*3 + ["octo_sneaker"]*2 + ["iron_crab"]*2,
        32: ["sea_ghost"]*4 + ["octo_sneaker"]*3 + ["iron_crab"]*3 + ["phantom_captain"]*1,
        33: ["sea_ghost"]*5 + ["pirate_rat"]*2 + ["iron_crab"]*3 + ["phantom_captain"]*2,
        34: ["sea_ghost"]*4 + ["pirate_rat"]*3 + ["octo_sneaker"]*2 + ["phantom_captain"]*2,
        35: ["sea_ghost"]*4 + ["iron_crab"]*4 + ["phantom_captain"]*3,
        # World 8: Frozen Harbor
        36: ["barrel_bandit"]*3 + ["octo_sneaker"]*4 + ["iron_crab"]*3 + ["phantom_captain"]*2,
        37: ["crabby"]*2 + ["pirate_rat"]*3 + ["iron_crab"]*4 + ["phantom_captain"]*2,
        38: ["sea_ghost"]*3 + ["octo_sneaker"]*3 + ["iron_crab"]*4 + ["phantom_captain"]*2,
        39: ["barrel_bandit"]*2 + ["pirate_rat"]*3 + ["iron_crab"]*4 + ["phantom_captain"]*3,
        40: ["octo_sneaker"]*3 + ["sea_ghost"]*2 + ["iron_crab"]*4 + ["phantom_captain"]*3,
        # World 9: Industrial Shipyard
        41: ["pirate_rat"]*3 + ["octo_sneaker"]*3 + ["iron_crab"]*4 + ["phantom_captain"]*2,
        42: ["barrel_bandit"]*3 + ["sea_ghost"]*3 + ["iron_crab"]*4 + ["phantom_captain"]*3,
        43: ["pirate_rat"]*3 + ["sea_ghost"]*2 + ["iron_crab"]*5 + ["phantom_captain"]*3,
        44: ["octo_sneaker"]*3 + ["pirate_rat"]*2 + ["iron_crab"]*5 + ["phantom_captain"]*3,
        45: ["sea_ghost"]*3 + ["iron_crab"]*5 + ["phantom_captain"]*4,
        # World 10: Pirate Fortress
        46: ["pirate_rat"]*3 + ["octo_sneaker"]*2 + ["iron_crab"]*5 + ["phantom_captain"]*3,
        47: ["sea_ghost"]*3 + ["pirate_rat"]*2 + ["iron_crab"]*5 + ["phantom_captain"]*4,
        48: ["octo_sneaker"]*2 + ["sea_ghost"]*2 + ["iron_crab"]*5 + ["phantom_captain"]*5,
        49: ["pirate_rat"]*2 + ["sea_ghost"]*2 + ["iron_crab"]*6 + ["phantom_captain"]*4,
        50: ["sea_ghost"]*2 + ["iron_crab"]*6 + ["phantom_captain"]*6,
    }
    return rosters[level_num]


def build_base_grid(width: int, height: int, pattern: int) -> list[list[str]]:
    """Build classic Bomberman indestructible grid with subtle architectural variety per pattern."""
    grid = [["." for _ in range(width)] for _ in range(height)]
    # Perimeter walls
    for x in range(width):
        grid[0][x] = "#"
        grid[height - 1][x] = "#"
    for y in range(height):
        grid[y][0] = "#"
        grid[y][width - 1] = "#"
    # Classic Bomberman inner pillars at (even x, even y)
    for y in range(2, height - 1, 2):
        for x in range(2, width - 1, 2):
            grid[y][x] = "#"

    # Subtle architectural tweaks (never closing off connectivity or safe spawn!)
    mid_x = width // 2
    if pattern == 1:
        # Open central harbor courtyard (remove 2 center pillars)
        if mid_x % 2 == 0:
            grid[6][mid_x] = "."
    elif pattern == 2:
        # Wide cargo bays on flanks
        if width >= 25:
            grid[4][6] = "."
            grid[8][width - 7] = "."
    elif pattern == 3:
        # Twin courtyard plazas
        if width >= 27:
            grid[6][8] = "."
            grid[6][width - 9] = "."
    elif pattern == 4:
        # Fortress inner bastion corners (keep all paths connected!)
        if width >= 29:
            grid[4][mid_x if mid_x % 2 == 0 else mid_x - 1] = "."
            grid[8][mid_x if mid_x % 2 == 0 else mid_x - 1] = "."
    return grid


def bfs_reachable(grid, start, pass_soft=True):
    h, w = len(grid), len(grid[0])
    q = deque([start])
    seen = {start}
    while q:
        cx, cy = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen:
                cell = grid[ny][nx]
                if cell == "." or (pass_soft and cell == "S"):
                    seen.add((nx, ny))
                    q.append((nx, ny))
    return seen


def generate_campaign_level(level_num: int, used_hashes: set[str]) -> dict:
    world_id = (level_num - 1) // 5 + 1
    stage_in_world = (level_num - 1) % 5 + 1
    world_meta = WORLDS_META[world_id - 1]

    # Classic NES-style horizontal scroll width scaling cleanly up to authentic 31x13!
    if level_num <= 2:
        width = 21
    elif level_num <= 5:
        width = 25
    elif level_num <= 10:
        width = 27
    elif level_num <= 15:
        width = 29
    else:
        width = 31
    height = 13

    # Soft block density scales thoughtfully from ~32% early to ~44% mid/late
    soft_density = min(0.45, 0.31 + (level_num - 1) * 0.0028)
    enemy_types = enemy_roster_for_level(level_num)

    # Deterministic per-level RNG with retry bump if hash collision ever occurred
    for attempt in range(25):
        rng = random.Random(1929000 + level_num * 7919 + attempt * 131)
        pattern = (level_num + world_id) % 5
        grid = build_base_grid(width, height, pattern)

        # Safe starting zone: Popeye starts at (1, 1). Guarantee L-shaped bomb escape!
        # Clear (1,1), (2,1), (3,1), (1,2), (1,3) so player can ALWAYS drop a bomb on turn 1 & duck around a corner!
        safe_tiles = {(1, 1), (2, 1), (3, 1), (1, 2), (1, 3)}

        # Populate destructible soft obstacles ('S')
        candidates = []
        for y in range(1, height - 1):
            for x in range(1, width - 1):
                if grid[y][x] == "." and (x, y) not in safe_tiles:
                    candidates.append((x, y))
        rng.shuffle(candidates)
        target_soft = int(len(candidates) * soft_density)
        soft_tiles = []
        for (x, y) in candidates[:target_soft]:
            grid[y][x] = "S"
            soft_tiles.append((x, y))

        # Ensure full reachability from (1,1) through floor+soft
        reachable = bfs_reachable(grid, (1, 1), pass_soft=True)
        soft_reachable = [p for p in soft_tiles if p in reachable]

        # Choose concealed Exit tile beneath a reachable soft block far enough from spawn
        exit_candidates = [p for p in soft_reachable if abs(p[0] - 1) + abs(p[1] - 1) >= 8]
        rng.shuffle(exit_candidates)
        if not exit_candidates:
            continue
        exit_pos = exit_candidates[0]

        # Choose hidden classic power-up tile(s) beneath distinct reachable soft blocks
        pu_candidates = [p for p in soft_reachable if p != exit_pos and abs(p[0] - 1) + abs(p[1] - 1) >= 4]
        rng.shuffle(pu_candidates)
        if len(pu_candidates) < 2:
            continue

        powerups = [{"x": pu_candidates[0][0], "y": pu_candidates[0][1], "type": PRIMARY_POWERUPS[level_num - 1]}]
        if level_num in SECONDARY_POWERUPS:
            powerups.append({"x": pu_candidates[1][0], "y": pu_candidates[1][1], "type": SECONDARY_POWERUPS[level_num]})

        # Place enemies on open floor tiles at Manhattan distance >= 6 from spawn with spacing!
        open_far = [
            (x, y)
            for y in range(1, height - 1)
            for x in range(1, width - 1)
            if grid[y][x] == "." and (x, y) in reachable and (abs(x - 1) + abs(y - 1) >= 6)
        ]
        # Prefer enemies that have at least 1 adjacent open floor tile so they aren't stuck in a 1x1 box immediately
        open_mobile = [
            (x, y)
            for (x, y) in open_far
            if any(grid[y + dy][x + dx] == "." for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        ]
        rng.shuffle(open_mobile)
        rng.shuffle(open_far)
        pool = open_mobile + [p for p in open_far if p not in set(open_mobile)]

        enemies = []
        occupied = set()
        for etype in enemy_types:
            picked = None
            # Try well-spaced tile first
            for p in pool:
                if p not in occupied and all(abs(p[0] - ox) + abs(p[1] - oy) >= 3 for (ox, oy) in occupied):
                    picked = p
                    break
            if picked is None:
                for p in pool:
                    if p not in occupied:
                        picked = p
                        break
            if picked is None:
                break
            occupied.add(picked)
            enemies.append({"type": etype, "x": picked[0], "y": picked[1]})

        if len(enemies) < len(enemy_types):
            continue

        grid_strings = ["".join(row) for row in grid]
        h_val = hashlib.sha256("\n".join(grid_strings).encode()).hexdigest()
        if h_val in used_hashes:
            continue
        used_hashes.add(h_val)

        # Score targets for 1 / 2 / 3 stars
        enemy_scores = {
            "jelly_jumper": 100, "crabby": 200, "barrel_bandit": 400, "octo_sneaker": 600,
            "pirate_rat": 800, "sea_ghost": 1000, "iron_crab": 2000, "phantom_captain": 4000,
        }
        base_enemy_pts = sum(enemy_scores[e["type"]] for e in enemies)
        time_limit = 200 if level_num <= 25 else (210 if level_num <= 40 else 220)
        star1 = max(500, base_enemy_pts)
        star2 = int(base_enemy_pts * 1.45 + 900)
        star3 = int(base_enemy_pts * 1.85 + 1600)

        title_en, title_tr = LEVEL_TITLES[level_num - 1]
        return {
            "id": level_num,
            "world": world_id,
            "stage": stage_in_world,
            "title": {"en": title_en, "tr": title_tr},
            "theme": world_meta["key"],
            "music": world_meta["music"],
            "background": world_meta["bg"],
            "tileset": world_meta["tiles"],
            "width": width,
            "height": height,
            "timeLimit": time_limit,
            "playerSpawn": {"x": 1, "y": 1},
            "exit": {"x": exit_pos[0], "y": exit_pos[1]},
            "powerups": powerups,
            "enemies": enemies,
            "starThresholds": [star1, star2, star3],
            "grid": grid_strings,
        }
    raise RuntimeError(f"Failed to generate valid level {level_num}")


def generate_bonus_stage(world_id: int) -> dict:
    """Create a classic high-energy Bonus Stage after every 5th level (10 total!)."""
    width, height = 19, 13
    grid = build_base_grid(width, height, 0)
    # Remove a few center pillars for frantic bomb-chain fun!
    for cx in (6, 10, 12):
        grid[6][cx] = "."
    enemy_pool_by_world = [
        ["jelly_jumper", "crabby"],
        ["crabby", "barrel_bandit"],
        ["barrel_bandit", "sea_ghost"],
        ["barrel_bandit", "pirate_rat"],
        ["octo_sneaker", "pirate_rat"],
        ["sea_ghost", "pirate_rat"],
        ["sea_ghost", "iron_crab"],
        ["octo_sneaker", "iron_crab"],
        ["iron_crab", "phantom_captain"],
        ["iron_crab", "phantom_captain"],
    ]
    pool = enemy_pool_by_world[world_id - 1]
    rng = random.Random(88000 + world_id * 97)
    spawns = []
    open_tiles = [
        (x, y)
        for y in range(1, height - 1)
        for x in range(1, width - 1)
        if grid[y][x] == "." and abs(x - 1) + abs(y - 1) >= 4
    ]
    rng.shuffle(open_tiles)
    for i in range(10):
        tx, ty = open_tiles[i]
        spawns.append({"type": pool[i % len(pool)], "x": tx, "y": ty})

    return {
        "id": f"bonus_{world_id}",
        "afterLevel": world_id * 5,
        "world": world_id,
        "title": {
            "en": f"World {world_id} Treasure Bonus!",
            "tr": f"Dünya {world_id} Hazine Bonusu!",
        },
        "theme": "bonus_world",
        "music": "bonus",
        "background": "bonus_bg",
        "tileset": "bonus_world",
        "width": width,
        "height": height,
        "timeLimit": 35,
        "isBonus": True,
        "playerSpawn": {"x": 1, "y": 1},
        "enemyTypes": pool,
        "maxSimultaneousEnemies": 10 + min(4, world_id // 2),
        "enemies": spawns,
        "grid": ["".join(row) for row in grid],
    }


def main():
    used_hashes = set()
    levels = [generate_campaign_level(i, used_hashes) for i in range(1, 51)]
    bonuses = [generate_bonus_stage(w) for w in range(1, 11)]

    campaign = {
        "version": 1,
        "game": "Popeye BombMan",
        "developer": "Jawk Games",
        "totalLevels": len(levels),
        "totalBonusStages": len(bonuses),
        "worlds": WORLDS_META,
        "levels": levels,
        "bonusStages": bonuses,
    }
    os.makedirs(os.path.dirname(OUT_PATH), exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(campaign, f, indent=2, ensure_ascii=False)
    print(f"Generated {len(levels)} campaign levels and {len(bonuses)} bonus stages -> {OUT_PATH} ({os.path.getsize(OUT_PATH):,} bytes)")


if __name__ == "__main__":
    main()
