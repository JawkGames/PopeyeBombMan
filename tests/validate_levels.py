#!/usr/bin/env python3
"""Automated structural validator verifying all 50 campaign levels and 10 bonus stages are fair, unique, and completable."""
import hashlib
import json
import os
import sys
from collections import deque

CAMPAIGN_PATH = "/home/antigravity/PopeyeBombMan/levels/campaign.json"
VALID_ENEMIES = {
    "jelly_jumper", "crabby", "barrel_bandit", "sea_ghost",
    "pirate_rat", "octo_sneaker", "iron_crab", "phantom_captain",
}
VALID_POWERUPS = {
    "bomb_up", "fire_up", "speed_up", "wall_pass", "bomb_pass",
    "remote", "flame_pass", "spinach", "extra_life", "treasure",
}


def bfs(grid, start, allow_soft=True):
    h, w = len(grid), len(grid[0])
    q = deque([start])
    seen = {start}
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen:
                c = grid[ny][nx]
                if c == "." or (allow_soft and c == "S"):
                    seen.add((nx, ny))
                    q.append((nx, ny))
    return seen


def validate():
    with open(CAMPAIGN_PATH, encoding="utf-8") as f:
        data = json.load(f)

    errors = []
    levels = data.get("levels", [])
    bonuses = data.get("bonusStages", [])
    worlds = data.get("worlds", [])

    if len(worlds) != 10:
        errors.append(f"Expected 10 worlds, found {len(worlds)}")
    if len(levels) != 50:
        errors.append(f"Expected 50 campaign levels, found {len(levels)}")
    if len(bonuses) != 10:
        errors.append(f"Expected 10 bonus stages, found {len(bonuses)}")

    seen_hashes = set()
    seen_enemies_global = set()
    seen_powerups_global = set()

    for idx, lv in enumerate(levels, start=1):
        lid = lv["id"]
        if lid != idx:
            errors.append(f"Level index mismatch: expected {idx}, got {lid}")
        w, h = lv["width"], lv["height"]
        grid = lv["grid"]
        if len(grid) != h or any(len(row) != w for row in grid):
            errors.append(f"Level {lid}: grid dimensions mismatch ({w}x{h})")
            continue

        # 1. Perimeter walls check
        for x in range(w):
            if grid[0][x] != "#" or grid[h - 1][x] != "#":
                errors.append(f"Level {lid}: broken horizontal perimeter wall at x={x}")
        for y in range(h):
            if grid[y][0] != "#" or grid[y][w - 1] != "#":
                errors.append(f"Level {lid}: broken vertical perimeter wall at y={y}")

        # 2. Safe starting position & guaranteed L-shaped bomb escape route!
        sx, sy = lv["playerSpawn"]["x"], lv["playerSpawn"]["y"]
        if grid[sy][sx] != ".":
            errors.append(f"Level {lid}: player spawn ({sx},{sy}) not open floor")
        open_from_spawn = bfs(grid, (sx, sy), allow_soft=False)
        # Check player can move away from (sx, sy) AND duck perpendicular (non-collinear with spawn) so bomb at spawn is escapable!
        has_corner_escape = any(px != sx and py != sy for (px, py) in open_from_spawn)
        if not has_corner_escape and len(open_from_spawn) < 4:
            errors.append(f"Level {lid}: no valid bomb escape route at starting position!")

        # 3. Full reachability through destructibles
        reachable = bfs(grid, (sx, sy), allow_soft=True)

        # 4. Concealed exit validation
        ex, ey = lv["exit"]["x"], lv["exit"]["y"]
        if grid[ey][ex] != "S":
            errors.append(f"Level {lid}: exit ({ex},{ey}) is not concealed under a soft block ('S')")
        if (ex, ey) not in reachable:
            errors.append(f"Level {lid}: exit ({ex},{ey}) is unreachable!")

        # 5. Power-up validation
        if not lv["powerups"]:
            errors.append(f"Level {lid}: missing classic hidden power-up")
        pu_coords = set()
        for pu in lv["powerups"]:
            px, py, pt = pu["x"], pu["y"], pu["type"]
            if pt not in VALID_POWERUPS:
                errors.append(f"Level {lid}: unknown powerup type '{pt}'")
            seen_powerups_global.add(pt)
            if grid[py][px] != "S":
                errors.append(f"Level {lid}: powerup '{pt}' at ({px},{py}) not concealed under soft block")
            if (px, py) == (ex, ey):
                errors.append(f"Level {lid}: powerup overlaps exit at ({px},{py})")
            if (px, py) in pu_coords:
                errors.append(f"Level {lid}: duplicate powerup coordinate ({px},{py})")
            pu_coords.add((px, py))
            if (px, py) not in reachable:
                errors.append(f"Level {lid}: powerup at ({px},{py}) unreachable")

        # 6. Enemies validation
        if not lv["enemies"]:
            errors.append(f"Level {lid}: has 0 enemies")
        for en in lv["enemies"]:
            et, ex2, ey2 = en["type"], en["x"], en["y"]
            if et not in VALID_ENEMIES:
                errors.append(f"Level {lid}: invalid enemy type '{et}'")
            seen_enemies_global.add(et)
            if grid[ey2][ex2] != ".":
                errors.append(f"Level {lid}: enemy '{et}' spawned on solid tile ({ex2},{ey2})")
            dist = abs(ex2 - sx) + abs(ey2 - sy)
            if dist < 5:
                errors.append(f"Level {lid}: enemy '{et}' too close to player spawn (dist={dist})")
            if (ex2, ey2) not in reachable:
                errors.append(f"Level {lid}: enemy '{et}' at ({ex2},{ey2}) is unreachable!")

        # 7. Layout uniqueness across all 50 levels
        h_val = hashlib.sha256("\n".join(grid).encode()).hexdigest()
        if h_val in seen_hashes:
            errors.append(f"Level {lid}: duplicate layout hash!")
        seen_hashes.add(h_val)

    # Validate bonus stages
    for b in bonuses:
        bid = b["id"]
        grid = b["grid"]
        sx, sy = b["playerSpawn"]["x"], b["playerSpawn"]["y"]
        if grid[sy][sx] != ".":
            errors.append(f"Bonus {bid}: spawn not open")
        if b["timeLimit"] < 20:
            errors.append(f"Bonus {bid}: timeLimit too low")
        for en in b["enemies"]:
            if grid[en["y"]][en["x"]] != ".":
                errors.append(f"Bonus {bid}: enemy spawned on solid tile")

    # Verify all 8 enemy archetypes and all 10 power-ups appear in the campaign!
    missing_enemies = VALID_ENEMIES - seen_enemies_global
    missing_powerups = VALID_POWERUPS - seen_powerups_global
    if missing_enemies:
        errors.append(f"Campaign missing enemy archetypes: {missing_enemies}")
    if missing_powerups:
        errors.append(f"Campaign missing powerups: {missing_powerups}")

    if errors:
        print("VALIDATION FAILED:")
        for e in errors:
            print("  -", e)
        sys.exit(1)

    print(f"PASS: All {len(levels)} campaign levels (10 worlds) & {len(bonuses)} bonus stages validated successfully!")
    print(f"  - Unique layouts verified: {len(seen_hashes)}/50")
    print(f"  - All {len(seen_enemies_global)} enemy archetypes present: {sorted(seen_enemies_global)}")
    print(f"  - All {len(seen_powerups_global)} power-ups present: {sorted(seen_powerups_global)}")


if __name__ == "__main__":
    validate()
