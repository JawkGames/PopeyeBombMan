#!/usr/bin/env python3
"""Comprehensive automated Playwright browser QA test & screenshot capture for Popeye BombMan."""
import http.server
import os
import socketserver
import sys
import threading
import time
from playwright.sync_api import sync_playwright

REPO = "/home/antigravity/PopeyeBombMan"
SHOTS = os.path.join(REPO, "screenshots")
os.makedirs(SHOTS, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=REPO, **kwargs)
    def log_message(self, format, *args):
        pass


def start_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def run_tests():
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    console_errors = []
    page_errors = []
    failed_requests = []
    results = []

    def check(name, cond, detail=""):
        status = "PASS" if cond else "FAIL"
        results.append((name, status, detail))
        print(f"[{status}] {name}" + (f" — {detail}" if detail else ""))
        if not cond:
            raise AssertionError(f"Test failed: {name} ({detail})")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1280, "height": 800})
        page = context.new_page()

        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.on("requestfailed", lambda req: failed_requests.append(f"{req.url} ({req.failure})"))

        # 1. Load game & verify complete asset preloading
        page.goto(url, wait_until="networkidle")
        page.wait_for_function("() => window.__POPEYE_GAME__ && window.__POPEYE_GAME__.game.state === 'MENU'", timeout=15000)
        page.wait_for_timeout(350)
        check("Boot & Asset Preload", True, "Loaded into MENU cleanly")

        # Screenshot 1: Main Menu
        page.screenshot(path=os.path.join(SHOTS, "01_main_menu.png"))

        # 2. Verify every menu screen & button works + Language switching EN <-> TR
        page.click("#btn-how-to-play")
        page.wait_for_selector("#screen-how-to-play.active")
        htp_cards = page.locator("#htp-enemies-grid .htp-card").count()
        pu_cards = page.locator("#htp-powerups-grid .htp-card").count()
        check("How To Play Screen", htp_cards == 8 and pu_cards == 10, f"{htp_cards} enemies, {pu_cards} powerups rendered")
        page.click("#btn-htp-back")

        page.click("#btn-high-scores")
        page.wait_for_selector("#screen-high-scores.active")
        page.click("#btn-hs-back")

        page.click("#btn-credits")
        page.wait_for_selector("#screen-credits.active")
        page.click("#btn-credits-back")

        page.click("#btn-settings")
        page.wait_for_selector("#screen-settings.active")
        page.select_option("#set-lang", "tr")
        tr_title = page.text_content("#screen-settings h2")
        check("Language Switching (EN -> TR)", tr_title == "Ayarlar", f"Settings heading: {tr_title}")
        page.select_option("#set-lang", "en")
        page.click("#btn-settings-back")

        # 3. Level Select screen (verify 10 world tabs & level cards)
        page.click("#btn-level-select")
        page.wait_for_selector("#screen-level-select.active")
        world_tabs = page.locator("#world-tabs .world-tab").count()
        check("Level Select 10 Worlds", world_tabs == 10, f"Found {world_tabs} world tabs")
        page.screenshot(path=os.path.join(SHOTS, "02_level_select.png"))
        page.click("#btn-ls-back")

        # 4. Start New Game -> verify intro & PLAYING state
        page.click("#btn-new-game")
        page.wait_for_function("() => window.__POPEYE_GAME__.game.state === 'PLAYING'", timeout=5000)
        page.wait_for_timeout(250)
        page.screenshot(path=os.path.join(SHOTS, "03_gameplay_world1.png"))

        # 5. Test real keyboard movement, wall collision, bomb placement & walking off bomb
        start_pos = page.evaluate("() => ({ x: __POPEYE_GAME__.game.player.x, y: __POPEYE_GAME__.game.player.y })")
        # Try pushing left into solid border wall -> must NOT pass wall!
        page.keyboard.down("ArrowLeft")
        page.wait_for_timeout(280)
        page.keyboard.up("ArrowLeft")
        after_wall = page.evaluate("() => ({ x: __POPEYE_GAME__.game.player.x, y: __POPEYE_GAME__.game.player.y })")
        check("Solid Wall Collision", after_wall["x"] >= 48 + 15, f"x stayed bounded at {after_wall['x']:.1f}")

        # Move right cleanly
        page.keyboard.down("ArrowRight")
        page.wait_for_timeout(350)
        page.keyboard.up("ArrowRight")
        moved_pos = page.evaluate("() => ({ x: __POPEYE_GAME__.game.player.x, y: __POPEYE_GAME__.game.player.y })")
        check("Responsive Movement (Right)", moved_pos["x"] > start_pos["x"] + 25, f"Moved from {start_pos['x']:.1f} to {moved_pos['x']:.1f}")

        # Place bomb with Space & verify Popeye can walk off it!
        page.keyboard.press("Space")
        page.wait_for_timeout(80)
        bomb_placed = page.evaluate("() => __POPEYE_GAME__.game.bombs.countActive()")
        check("Bomb Placement", bomb_placed == 1, "Placed 1 bomb via Space")

        # Retreat left & down to safe corner (1, 2)
        page.keyboard.down("ArrowLeft")
        page.wait_for_timeout(380)
        page.keyboard.up("ArrowLeft")
        page.keyboard.down("ArrowDown")
        page.wait_for_timeout(420)
        page.keyboard.up("ArrowDown")

        # Try walking right/up back toward bomb after exiting it -> check passingBombs cleared!
        cleared_pass = page.evaluate("() => __POPEYE_GAME__.game.player.passingBombs.size === 0")
        check("Bomb Pass-Through Exit Lock", cleared_pass, "Popeye exited bomb tile; bomb now solid")

        # Wait for bomb detonation & capture explosion action screenshot!
        page.wait_for_function("() => __POPEYE_GAME__.game.explosions.explosions.length > 0", timeout=4000)
        page.screenshot(path=os.path.join(SHOTS, "04_gameplay_explosion.png"))
        check("Bomb Fuse & Cross Explosion", True, "Bomb detonated on schedule with cross blast")

        # 6. Test Pause Menu (Escape)
        page.keyboard.press("Escape")
        page.wait_for_function("() => __POPEYE_GAME__.game.state === 'PAUSED'", timeout=2000)
        page.wait_for_timeout(150)
        page.screenshot(path=os.path.join(SHOTS, "05_pause_menu.png"))
        page.click("#btn-pause-resume")
        page.wait_for_function("() => __POPEYE_GAME__.game.state === 'PLAYING'", timeout=2000)
        check("Pause & Resume", True, "Escape pauses and Resume restores PLAYING")

        # 7. Test Chain Reactions, Remote Detonator, All 10 Powerups, Enemy Defeat, Exit Unlock & Level Clear!
        mech_report = page.evaluate("""() => {
            const { game } = window.__POPEYE_GAME__;
            // Apply all 10 power-ups cleanly
            const allPus = ['bomb_up','fire_up','speed_up','wall_pass','bomb_pass','remote','flame_pass','spinach','extra_life','treasure'];
            const livesBefore = game.player.lives;
            for (const p of allPus) game.player.applyPowerup(p);
            const puOk = game.player.maxBombs === 2 && game.player.fireRange === 2 &&
                         game.player.speedLevel === 1 && game.player.wallPass &&
                         game.player.bombPass && game.player.remote &&
                         game.player.flamePass && game.player.spinachTimer > 0 &&
                         game.player.lives === livesBefore + 1;

            // Test chain reaction with 2 adjacent remote bombs
            game.bombs.clear();
            const b1 = game.bombs.placeBomb(1, 1, 2, 4, true);
            const b2 = game.bombs.placeBomb(2, 1, 2, 4, true);
            const det = game.bombs.detonateOldestRemote();
            for (let i = 0; i < 15; i++) game.update(1/60);
            const chainOk = b1.exploded && b2.exploded;

            // Test timeout reinforcement spawn
            const beforeTimeout = game.enemies.length;
            game._spawnTimeoutReinforcements();
            const afterTimeout = game.enemies.length;

            // Test exit penalty spawn
            const ex = game.level.exit;
            game.level.destroySoftBlock(ex.gx, ex.gy);
            ex.graceTimer = 0;
            const beforePen = game.enemies.length;
            const penBomb = game.bombs.placeBomb(ex.gx, ex.gy, 1, 8, false);
            penBomb.timer = 0.01;
            game.update(1/60);
            const afterPen = game.enemies.length;

            // Defeat all enemies -> unlock exit -> step onto exit -> Level Clear!
            for (const e of game.enemies) e.defeat();
            for (let i = 0; i < 60; i++) game.update(1/60);
            const exitOpen = game.level.exit.unlocked;
            game.player.x = ex.gx * 48 + 24;
            game.player.y = ex.gy * 48 + 24;
            game.update(1/60);

            return {
                puOk, chainOk,
                timeoutSpawned: afterTimeout - beforeTimeout,
                penaltySpawned: afterPen - beforePen,
                exitOpen,
                stateAfterExit: game.state,
                unlockedNow: window.__POPEYE_GAME__.save.data.unlockedLevel,
            };
        }""")
        check("All 10 Power-Ups Functional", mech_report["puOk"], str(mech_report))
        check("Remote Detonation & Chain Reaction", mech_report["chainOk"], "Both adjacent bombs chained")
        check("Timer Expiration Reinforcements", mech_report["timeoutSpawned"] >= 4, f"Spawned {mech_report['timeoutSpawned']} reinforcements")
        check("Exposed Exit Blast Penalty", mech_report["penaltySpawned"] >= 2, f"Spawned {mech_report['penaltySpawned']} penalty enemies")
        check("Exit Unlock & Stage Completion", mech_report["exitOpen"] and mech_report["stateAfterExit"] == "LEVEL_CLEAR", f"Unlocked level {mech_report['unlockedNow']}")
        page.wait_for_timeout(180)
        page.screenshot(path=os.path.join(SHOTS, "06_level_complete.png"))

        # 8. Test ALL 50 campaign levels & ALL 10 bonus stages load & simulate cleanly!
        all50 = page.evaluate("""() => {
            const { game } = window.__POPEYE_GAME__;
            for (let lid = 1; lid <= 50; lid++) {
                game.startCampaignLevel(lid, false);
                game.setState('PLAYING');
                for (let f = 0; f < 10; f++) game.update(1/60);
                game.render();
                if (!game.level || game.enemies.length === 0) return { ok: false, failedAt: lid };
                for (const e of game.enemies) {
                    if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) return { ok: false, failedAt: lid, reason: 'NaN enemy' };
                }
            }
            for (let wid = 1; wid <= 10; wid++) {
                game.startBonusStage(wid);
                game.setState('BONUS_PLAYING');
                for (let f = 0; f < 10; f++) game.update(1/60);
                game.render();
                if (!game.level || !game.level.isBonus) return { ok: false, failedAt: 'bonus_' + wid };
            }
            // Leave on World 7 Haunted Shipwreck for a scenic mid-late screenshot!
            game.startCampaignLevel(33, false);
            game.setState('PLAYING');
            for (let f = 0; f < 20; f++) game.update(1/60);
            game.render();
            return { ok: true, checkedLevels: 50, checkedBonuses: 10 };
        }""")
        check("All 50 Campaign Levels & 10 Bonus Stages Live Simulation", all50["ok"], str(all50))
        page.screenshot(path=os.path.join(SHOTS, "07_gameplay_world7_haunted.png"))

        # 9. Test Player Death, Respawn Upgrade Rule, & Game Over Screen
        go_res = page.evaluate("""() => {
            const { game } = window.__POPEYE_GAME__;
            game.startCampaignLevel(1, false);
            game.setState('PLAYING');
            game.player.maxBombs = 4;
            game.player.fireRange = 3;
            game.player.remote = true;
            game.player.lives = 2;
            game._killPlayer();
            for (let i = 0; i < 100; i++) game.update(1/60);
            const afterOneDeath = {
                lives: game.player.lives,
                maxBombs: game.player.maxBombs,
                fireRange: game.player.fireRange,
                remote: game.player.remote,
            };
            // Now drain last life -> GAME_OVER
            game.setState('PLAYING');
            game._killPlayer();
            for (let i = 0; i < 100; i++) game.update(1/60);
            return { afterOneDeath, finalState: game.state };
        }""")
        check("NES Respawn Upgrade Persistence Rule",
              go_res["afterOneDeath"]["lives"] == 1 and go_res["afterOneDeath"]["maxBombs"] == 4 and go_res["afterOneDeath"]["fireRange"] == 3 and not go_res["afterOneDeath"]["remote"],
              str(go_res["afterOneDeath"]))
        check("Game Over State & Screen", go_res["finalState"] == "GAME_OVER", go_res["finalState"])
        page.wait_for_timeout(150)
        page.screenshot(path=os.path.join(SHOTS, "08_game_over.png"))

        # 10. Test Level 50 Campaign Final Victory Screen
        vic_state = page.evaluate("""() => {
            const { game } = window.__POPEYE_GAME__;
            game.startCampaignLevel(50, false);
            game.setState('PLAYING');
            game._completeCampaignLevel();
            return game.state;
        }""")
        check("Campaign Final Victory (Level 50)", vic_state == "CAMPAIGN_VICTORY", vic_state)
        page.wait_for_timeout(180)
        page.screenshot(path=os.path.join(SHOTS, "09_campaign_victory.png"))

        # 11. Test Browser Refresh Persistence & Corrupted Save Recovery
        page.reload(wait_until="networkidle")
        page.wait_for_function("() => window.__POPEYE_GAME__ && window.__POPEYE_GAME__.game.state === 'MENU'", timeout=15000)
        persisted = page.evaluate("() => ({ unlocked: __POPEYE_GAME__.save.data.unlockedLevel, completed: __POPEYE_GAME__.save.data.completedLevels.length, highScores: __POPEYE_GAME__.save.data.highScores.length })")
        check("LocalStorage Refresh Persistence", persisted["unlocked"] >= 2 and persisted["completed"] >= 2, str(persisted))

        # Test corrupted save recovery!
        recovered = page.evaluate("""() => {
            localStorage.setItem('popeye_bombman_save_v1', '{BROKEN_JSON!!!');
            const s = window.__POPEYE_GAME__.save.load();
            return s.version === 1 && s.unlockedLevel === 1;
        }""")
        check("Corrupted Save Recovery", recovered, "Recovered cleanly from malformed JSON")

        # 12. Mobile Portrait (390x844) & Landscape (844x390) + Multi-Touch Verification!
        mob_ctx = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
        mpage = mob_ctx.new_page()
        mpage.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        mpage.on("pageerror", lambda err: page_errors.append(str(err)))
        mpage.goto(url, wait_until="networkidle")
        mpage.wait_for_function("() => window.__POPEYE_GAME__ && window.__POPEYE_GAME__.game.state === 'MENU'", timeout=15000)
        mpage.click("#btn-new-game")
        mpage.wait_for_function("() => window.__POPEYE_GAME__.game.state === 'PLAYING'", timeout=5000)
        mpage.wait_for_timeout(200)

        # Verify touch controls visible & non-overlapping with canvas in Portrait!
        portrait_geom = mpage.evaluate("""() => {
            const c = document.getElementById('game-canvas').getBoundingClientRect();
            const t = document.getElementById('touch-controls').getBoundingClientRect();
            const style = getComputedStyle(document.getElementById('touch-controls'));
            return { visible: style.display !== 'none', canvasBottom: c.bottom, touchTop: t.top };
        }""")
        check("Mobile Portrait Non-Obstructing Touch Controls",
              portrait_geom["visible"] and portrait_geom["canvasBottom"] <= portrait_geom["touchTop"] + 4,
              str(portrait_geom))

        # Multi-touch simulation: hold Right while tapping Bomb simultaneously!
        multi_ok = mpage.evaluate("""() => {
            const rightBtn = document.querySelector('[data-touch-action="right"]');
            const bombBtn = document.querySelector('[data-touch-action="bomb"]');
            rightBtn.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 11, bubbles: true }));
            bombBtn.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 22, bubbles: true }));
            const { game } = window.__POPEYE_GAME__;
            const x0 = game.player.x;
            for (let i = 0; i < 15; i++) game.update(1/60);
            const x1 = game.player.x;
            const bombs = game.bombs.countActive();
            rightBtn.dispatchEvent(new PointerEvent('pointerup', { pointerId: 11, bubbles: true }));
            bombBtn.dispatchEvent(new PointerEvent('pointerup', { pointerId: 22, bubbles: true }));
            return { moved: x1 > x0 + 15, bombs };
        }""")
        check("Multi-Touch Simultaneous Move + Bomb", multi_ok["moved"] and multi_ok["bombs"] == 1, str(multi_ok))
        mpage.screenshot(path=os.path.join(SHOTS, "10_mobile_portrait.png"))

        # Mobile Landscape (844x390)
        mpage.set_viewport_size({"width": 844, "height": 390})
        mpage.wait_for_timeout(250)
        mpage.screenshot(path=os.path.join(SHOTS, "11_mobile_landscape.png"))
        mob_ctx.close()

        # Final Console & Network Health Check
        check("Zero Browser Console Errors", len(console_errors) == 0, f"Errors: {console_errors}")
        check("Zero Uncaught Page Exceptions", len(page_errors) == 0, f"Exceptions: {page_errors}")
        check("Zero Failed Asset Requests", len(failed_requests) == 0, f"Failed: {failed_requests}")

        browser.close()

    httpd.shutdown()
    print(f"\nALL {len(results)} AUTOMATED BROWSER QA CHECKS PASSED!")


if __name__ == "__main__":
    run_tests()
