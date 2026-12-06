#!/usr/bin/env python3
"""v2 görselleri üretir: tools/cizim/index.html içindeki her canvas'ı assets altına webp olarak yazar.
Kullanım: python3 tools/cizim/uret.py [onizleme_klasoru]"""
import base64, io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright

BURASI = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(BURASI))

def hedef(cid):
    if cid.startswith("tile_"): return f"assets/tiles/{cid[5:]}.webp"
    if cid.startswith("enemy_"): return f"assets/enemies/{cid[6:]}_sheet.webp"
    return {"bomb_sheet": "assets/bombs/bomb_sheet.webp"}[cid]

def main():
    onizleme = sys.argv[1] if len(sys.argv) > 1 else None
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        pg.goto(f"file://{BURASI}/index.html")
        pg.wait_for_function("window.__HAZIR__ === true")
        for cid in pg.evaluate("CZ.sayfalar"):
            url = pg.evaluate("(id) => document.getElementById(id).toDataURL('image/png')", cid)
            im = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1])))
            yol = os.path.join(REPO, hedef(cid))
            im.save(yol, "WEBP", quality=92, method=6, exact=False)
            print(f"{hedef(cid)}  {im.size}  {os.path.getsize(yol):,} B")
            if onizleme:
                os.makedirs(onizleme, exist_ok=True)
                zemin = Image.new("RGBA", im.size, (58, 70, 96, 255)); zemin.alpha_composite(im)
                zemin.convert("RGB").save(os.path.join(onizleme, cid + ".png"))
        b.close()

if __name__ == "__main__":
    main()
