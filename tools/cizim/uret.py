#!/usr/bin/env python3
"""v2 görselleri üretir: tools/cizim/index.html içindeki her canvas'ı assets altına webp olarak yazar.
Kullanım: python3 tools/cizim/uret.py [--sadece karo,dusman,popeye,efekt,arayuz] [--onizleme KLASOR] [--yazma]"""
import argparse, base64, io, json, os, subprocess
from PIL import Image
from playwright.sync_api import sync_playwright

BURASI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(BURASI))
SABIT = {
    "bomb_sheet": "assets/bombs/bomb_sheet.webp", "explosion_sheet": "assets/explosions/explosion_sheet.webp",
    "particles_sheet": "assets/explosions/particles_sheet.webp", "powerups_sheet": "assets/powerups/powerups_sheet.webp",
    "popeye_sheet": "assets/characters/popeye_sheet.webp", "popeye_expressions": "assets/characters/popeye_expressions.webp",
    "hud_icons": "assets/ui/hud_icons.webp", "boost_icons": "tools/kaynak/boost_icons.webp", "sound_states": "assets/ui/sound_states.webp",
"cover": "assets/backgrounds/cover.webp", "logo": "assets/logos/popeye_bombman_logo.webp",
    "victory_illustration": "assets/backgrounds/victory_illustration.webp", "gameover_illustration": "assets/backgrounds/gameover_illustration.webp",
    "campaign_complete": "assets/backgrounds/campaign_complete.webp",
}

def hedef(cid):
    if cid.startswith("tile_"): return f"assets/tiles/{cid[5:]}.webp"
    if cid.startswith("enemy_"): return f"assets/enemies/{cid[6:]}_sheet.webp"
    if cid.startswith("touch_"): return f"assets/ui/{cid}.webp"
    if cid.startswith("menu_"): return f"assets/backgrounds/{cid}.webp"
    return SABIT[cid]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--sadece"); ap.add_argument("--onizleme"); ap.add_argument("--yazma", action="store_true")
    a = ap.parse_args()
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        # güçlendirme sırası ve renkleri oyunun kendi tablosundan (tek kaynak: js/config.js BOOST_SPECS)
        boosts = subprocess.run(["node", "--input-type=module", "-e", f"import('{REPO}/js/config.js').then(m=>console.log(JSON.stringify(Object.values(m.BOOST_SPECS).map(s=>[s.id,s.color]))))"], capture_output=True, text=True).stdout.strip()
        pg.add_init_script(f"window.__BOOSTS__ = {boosts};")
        pg.on("pageerror", lambda e: print("SAYFA HATASI:", e))
        pg.goto(f"file://{BURASI}/index.html" + (f"?sadece={a.sadece}" if a.sadece else ""))
        pg.wait_for_function("window.__HAZIR__ === true", timeout=600000)
        for h in pg.evaluate("window.__HATA__"): print("HATA:", h[:600])
        for cid in pg.evaluate("CZ.sayfalar"):
            url = pg.evaluate("(id) => document.getElementById(id).toDataURL('image/png')", cid)
            im = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1])))
            if not a.yazma:
                yol = os.path.join(REPO, hedef(cid))
                im.save(yol, "WEBP", quality=92, method=6)
                print(f"{hedef(cid)}  {im.size}  {os.path.getsize(yol):,} B")
                if cid == "boost_icons":  # oyun ikonları tek tek dosyadan okur (canvas toDataURL yok)
                    klasor = os.path.join(REPO, "assets/ui/boost"); os.makedirs(klasor, exist_ok=True)
                    h = im.size[1]
                    for i in range(im.size[0] // h):
                        im.crop((i * h, 0, (i + 1) * h, h)).save(os.path.join(klasor, f"{i}.webp"), "WEBP", quality=92, method=6)
                    print(f"assets/ui/boost/*.webp  {im.size[0] // h} adet")
            if a.onizleme:
                os.makedirs(a.onizleme, exist_ok=True)
                zemin = Image.new("RGBA", im.size, (58, 70, 96, 255)); zemin.alpha_composite(im)
                zemin.convert("RGB").save(os.path.join(a.onizleme, cid + ".png"))
        atlas = pg.evaluate("window.__POPEYE_ATLAS__ || null")
        if atlas and not a.yazma:
            with open(os.path.join(REPO, "assets/characters/popeye_sheet.json"), "w") as f: json.dump(atlas, f, indent=1)
            print("assets/characters/popeye_sheet.json")
        for aid, veri in (pg.evaluate("window.__ATLASLAR__ || {}") if not a.yazma else {}).items():
            with open(os.path.join(REPO, f"assets/backgrounds/{aid}.json"), "w") as f: json.dump(veri, f, separators=(",", ":"))
            print(f"assets/backgrounds/{aid}.json")
        b.close()

if __name__ == "__main__":
    main()
