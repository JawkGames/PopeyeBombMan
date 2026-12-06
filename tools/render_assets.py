#!/usr/bin/env python3
"""Render all HTML5 Canvas art generators via headless Chromium (Playwright) into crisp transparent PNG assets."""
import base64
import json
import os
from playwright.sync_api import sync_playwright

REPO = "/home/antigravity/PopeyeBombMan"
TOOLS = os.path.join(REPO, "tools")

def save_canvas(page, selector: str, out_path: str):
    data_url = page.evaluate(
        """(sel) => {
            const c = document.querySelector(sel);
            if (!c) throw new Error('Canvas not found: ' + sel);
            return c.toDataURL('image/png');
        }""",
        selector,
    )
    b64 = data_url.split(",", 1)[1]
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "wb") as f:
        f.write(base64.b64decode(b64))
    print(f"Exported {os.path.relpath(out_path, REPO)} ({os.path.getsize(out_path):,} bytes)")

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1400, "height": 900})

        # 1. Popeye sprite sheet & expressions
        page.goto(f"file://{os.path.join(TOOLS, 'gen_sprites_popeye.html')}")
        page.wait_for_function("window.__READY__ === true")
        save_canvas(page, "#sheet", os.path.join(REPO, "assets/characters/popeye_sheet.png"))
        save_canvas(page, "#expr", os.path.join(REPO, "assets/characters/popeye_expressions.png"))
        atlas = page.evaluate("window.__POPEYE_ATLAS__")
        with open(os.path.join(REPO, "assets/characters/popeye_sheet.json"), "w") as f:
            json.dump(atlas, f, indent=2)
        print("Exported assets/characters/popeye_sheet.json")

        # 2. All 8 Enemies
        page.goto(f"file://{os.path.join(TOOLS, 'gen_sprites_enemies.html')}")
        page.wait_for_function("window.__READY__ === true")
        enemy_ids = page.evaluate("window.__ENEMY_IDS__")
        for eid in enemy_ids:
            save_canvas(page, f"#enemy_{eid}", os.path.join(REPO, f"assets/enemies/{eid}_sheet.png"))

        # 3. Bombs, Explosions, Particles, Powerups, 10 Worlds + Bonus Tilesets
        page.goto(f"file://{os.path.join(TOOLS, 'gen_sprites_world_and_fx.html')}")
        page.wait_for_function("window.__READY__ === true")
        save_canvas(page, "#bomb_sheet", os.path.join(REPO, "assets/bombs/bomb_sheet.png"))
        save_canvas(page, "#explosion_sheet", os.path.join(REPO, "assets/explosions/explosion_sheet.png"))
        save_canvas(page, "#particles_sheet", os.path.join(REPO, "assets/explosions/particles_sheet.png"))
        save_canvas(page, "#powerups_sheet", os.path.join(REPO, "assets/powerups/powerups_sheet.png"))
        world_ids = page.evaluate("window.__WORLD_IDS__")
        for wid in world_ids:
            save_canvas(page, f"#tile_{wid}", os.path.join(REPO, f"assets/tiles/{wid}.png"))

        # 4. Logo, Touch Controls, HUD Icons, Wood Panel, World Backgrounds & Illustrations
        page.goto(f"file://{os.path.join(TOOLS, 'gen_branding_ui_scenes.html')}")
        page.wait_for_function("window.__READY__ === true")
        save_canvas(page, "#logo", os.path.join(REPO, "assets/logos/popeye_bombman_logo.png"))
        save_canvas(page, "#hud_icons", os.path.join(REPO, "assets/ui/hud_icons.png"))
        save_canvas(page, "#wood_panel", os.path.join(REPO, "assets/ui/wood_panel.png"))
        touch_ids = page.evaluate("window.__TOUCH_IDS__")
        for tid in touch_ids:
            save_canvas(page, f"#{tid}", os.path.join(REPO, f"assets/ui/{tid}.png"))
        bg_ids = page.evaluate("window.__BG_IDS__")
        for bid in bg_ids:
            save_canvas(page, f"#{bid}", os.path.join(REPO, f"assets/backgrounds/{bid}.png"))

        browser.close()
    print("ALL VISUAL ASSETS GENERATED SUCCESSFULLY!")

if __name__ == "__main__":
    main()
